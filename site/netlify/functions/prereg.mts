import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

/* Pre-registration for FSC MMA Mind season one (/register).

   POST /api/prereg            save a sign-up, returns { ok, place, wait, existing }
   GET  /api/prereg            public count: { taken, cap }
   GET  /api/prereg?export=csv team export (browser asks for a password: any user name,
                               password = the PREREG_EXPORT_KEY environment variable in Netlify)

   One record per email address (case-insensitive), so signing up twice returns the first place.
   Stored in Netlify Blobs, store "fsc-prereg": u/<sha256 of email> = the sign-up, meta/count = places given out. */

const CAP = 10_000;
const store = () => getStore({ name: "fsc-prereg", consistency: "strong" });
const okEmail = (e: string) => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const clip = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const json = (b: unknown, status = 200) =>
  Response.json(b, { status, headers: { "cache-control": "no-store" } });

async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function count(s: ReturnType<typeof store>) {
  const c = (await s.get("meta/count", { type: "json" })) as { n?: number } | null;
  return c?.n ?? 0;
}

/* Hand out the next place. Uses a conditional write so two sign-ups at the same moment
   can't get the same number; retries a few times if another write got there first. */
async function nextPlace(s: ReturnType<typeof store>) {
  for (let i = 0; i < 8; i++) {
    const cur = await s.getWithMetadata("meta/count", { type: "json" });
    const n = ((cur?.data as { n?: number } | undefined)?.n ?? 0) + 1;
    const opts = cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true };
    const r = await s.setJSON("meta/count", { n }, opts as any);
    if (r.modified !== false) {
      // second guard: each place number can only be claimed once
      const c = await s.setJSON(`p/${n}`, { at: Date.now() }, { onlyIfNew: true });
      if (c.modified !== false) return n;
      continue;
    }
    await new Promise((ok) => setTimeout(ok, 20 + Math.random() * 60));
  }
  throw new Error("busy");
}

const csvCell = (v: unknown) => {
  let t = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; // stop spreadsheet formulas
  return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

async function exportCsv(req: Request) {
  const key = Netlify.env.get("PREREG_EXPORT_KEY");
  if (!key) return new Response("Export isn't set up yet: add PREREG_EXPORT_KEY in Netlify.", { status: 503 });
  const auth = req.headers.get("authorization") || "";
  const pass = auth.startsWith("Basic ") ? atob(auth.slice(6)).split(":").slice(1).join(":") : "";
  if (pass !== key)
    return new Response("Password needed", {
      status: 401,
      headers: { "www-authenticate": 'Basic realm="FSC MMA Mind sign-ups", charset="UTF-8"' },
    });
  const s = store();
  const { blobs } = await s.list({ prefix: "u/" });
  const rows = (await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })))).filter(Boolean) as any[];
  rows.sort((a, b) => (a.place ?? 1e9) - (b.place ?? 1e9) || String(a.at).localeCompare(String(b.at)));
  const cols = ["place", "waitlist", "email", "first_name", "season_reminders", "signed_in_with", "air_id", "signed_up_at"];
  const lines = [cols.join(",")].concat(
    rows.map((r) =>
      [r.place ?? "", r.wait ? "yes" : "no", r.email, r.fn, r.mkt ? "yes" : "no", r.src, r.airId ?? "", r.at].map(csvCell).join(",")
    )
  );
  return new Response(lines.join("\n") + "\n", {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="fsc-mma-mind-signups-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}

export default async (req: Request) => {
  const url = new URL(req.url);
  if (req.method === "GET") {
    if (url.searchParams.get("export") === "csv") return exportCsv(req);
    return json({ taken: await count(store()), cap: CAP });
  }
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad request" }, 400); }
  if (b?.hp) return json({ ok: true, place: null, wait: false }); // bot filled the hidden field: pretend it worked

  const email = clip(b?.email, 254).toLowerCase();
  const fn = clip(b?.fn, 30);
  if (!okEmail(email)) return json({ error: "email" }, 400);
  if (!fn) return json({ error: "name" }, 400);
  if (b?.age !== true || b?.terms !== true) return json({ error: "consent" }, 400);
  const src = b?.src === "air" ? "air" : "email";

  const s = store();
  const key = `u/${await sha(email)}`;
  const had = (await s.get(key, { type: "json" })) as any;
  if (had) return json({ ok: true, existing: true, place: had.place ?? null, wait: !!had.wait, fn: had.fn });

  let place: number | null = null, wait = false;
  try {
    const n = await count(s);
    if (n >= CAP) wait = true;
    else { place = await nextPlace(s); if (place > CAP) { place = null; wait = true; } }
  } catch { return json({ error: "busy" }, 503); }

  const rec = {
    email, fn, mkt: b?.mkt === true, wait, place, src,
    airId: src === "air" ? clip(b?.airId, 100) || null : null,
    at: new Date().toISOString(),
  };
  // onlyIfNew: if the same email arrived twice at once, the first one wins
  const r: any = await s.setJSON(key, rec, { onlyIfNew: true } as any);
  if (r && r.modified === false) {
    const first = (await s.get(key, { type: "json" })) as any;
    return json({ ok: true, existing: true, place: first?.place ?? null, wait: !!first?.wait, fn: first?.fn });
  }
  return json({ ok: true, place, wait });
};

export const config: Config = { path: "/api/prereg", method: ["GET", "POST"] };
