import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

/* Pre-registration for FSC MMA Mind season one (/register): a launch-email list.

   POST /api/prereg            { email, age: true }  save a sign-up, returns { ok, existing }
   GET  /api/prereg?export=csv team export (browser asks for a password: any user name,
                               password = the PREREG_EXPORT_KEY environment variable in Netlify)

   Pre-registering doesn't hold a season one place: people get one email when season one goes live,
   and places are given out when they sign up then.
   One record per email address (case-insensitive), so signing up twice keeps the first record.
   Stored in Netlify Blobs, store "fsc-prereg": u/<sha256 of email> = the sign-up.
   Records from the earlier flow (saved places, AIR Kit) stay in the same store and export with the rest. */

const store = () => getStore({ name: "fsc-prereg", consistency: "strong" });
const okEmail = (e: string) => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const clip = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const json = (b: unknown, status = 200) =>
  Response.json(b, { status, headers: { "cache-control": "no-store" } });

async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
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
  rows.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  const cols = ["email", "over_18", "signed_up_at", "first_name", "season_reminders", "flow"];
  const lines = [cols.join(",")].concat(
    rows.map((r) =>
      [r.email, r.age === false ? "no" : "yes", r.at, r.fn ?? "", r.mkt ? "yes" : "no",
        r.flow ?? (r.src === "air" ? "AIR Kit (earlier)" : "saved place (earlier)")]
        .map(csvCell).join(",")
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
    return json({ ok: true });
  }
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad request" }, 400); }
  if (b?.hp) return json({ ok: true }); // bot filled the hidden field: pretend it worked

  const email = clip(b?.email, 254).toLowerCase();
  if (!okEmail(email)) return json({ error: "email" }, 400);
  if (b?.age !== true) return json({ error: "age" }, 400);

  const s = store();
  const key = `u/${await sha(email)}`;
  if (await s.get(key, { type: "json" })) return json({ ok: true, existing: true });

  const rec = { email, age: true, flow: "launch email", at: new Date().toISOString() };
  // onlyIfNew: if the same email arrived twice at once, the first one wins
  const r: any = await s.setJSON(key, rec, { onlyIfNew: true } as any);
  if (r && r.modified === false) return json({ ok: true, existing: true });
  return json({ ok: true });
};

export const config: Config = { path: "/api/prereg", method: ["GET", "POST"] };
