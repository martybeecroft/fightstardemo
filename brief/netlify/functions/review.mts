import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

const DOCS = new Set(["site", "brief"]);
const KINDS = new Set(["c", "e", "i"]);
const LIMIT: Record<string, number> = { c: 20_000, e: 100_000, i: 4_000_000 };
const clean = (s: unknown) => String(s ?? "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 100);
const store = () => getStore({ name: "fsc-review", consistency: "strong" });

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  if (req.method === "GET") {
    const doc = url.searchParams.get("doc") || "";
    if (!DOCS.has(doc)) return Response.json({ error: "unknown doc" }, { status: 400 });
    const s = store();
    const { blobs } = await s.list({ prefix: `${doc}/` });
    const out: Record<string, unknown[]> = { c: [], e: [], i: [] };
    await Promise.all(
      blobs.map(async (b) => {
        const k = b.key.split("/")[1];
        const v = await s.get(b.key, { type: "json" });
        if (v && out[k]) out[k].push(v);
      })
    );
    return Response.json(out, { headers: { "cache-control": "no-store" } });
  }
  if (req.method === "POST") {
    let body: any;
    try { body = await req.json(); } catch { return Response.json({ error: "bad json" }, { status: 400 }); }
    const doc = String(body?.doc || "");
    if (!DOCS.has(doc) || !Array.isArray(body?.ops) || body.ops.length > 500)
      return Response.json({ error: "bad request" }, { status: 400 });
    const s = store();
    let saved = 0, removed = 0;
    for (const op of body.ops) {
      const k = String(op?.k || ""), id = clean(op?.id);
      if (!KINDS.has(k) || !id) continue;
      const key = `${doc}/${k}/${id}`;
      if (op.v === null) { await s.delete(key); removed++; continue; }
      const json = JSON.stringify(op.v);
      if (json.length > LIMIT[k]) return Response.json({ error: `item too large: ${k}/${id}` }, { status: 413 });
      await s.setJSON(key, { ...op.v, id, savedAt: new Date().toISOString() });
      saved++;
    }
    return Response.json({ ok: true, saved, removed });
  }
  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = { path: "/api/review", method: ["GET", "POST"] };
