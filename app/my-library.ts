import { env } from "cloudflare:workers";
import { TOOLS, WORKFLOWS } from "./ai/data";

// What a member keeps, on every device (owner 2026-12-29): saved tools, saved workflows and the steps they finished. One small row a person;
// only names we know get in, so it can never hold anything else.
export type Library = { tools: string[]; flows: string[]; runs: Record<string, number[]> };
const TOOL = new Set(TOOLS.map((t) => t.id)), FLOW = new Map(WORKFLOWS.map((w) => [w.slug, w.steps.length]));
const list = (v: unknown, ok: (x: string) => boolean) => [...new Set(Array.isArray(v) ? v.map(String).filter(ok) : [])];
export function clean(v: unknown): Library {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>, runs: Library["runs"] = {};
  for (const [slug, steps] of Object.entries((o.runs && typeof o.runs === "object" ? o.runs : {}) as Record<string, unknown>)) {
    const n = FLOW.get(slug), done = n && Array.isArray(steps) ? [...new Set(steps.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < n))].sort((a, b) => a - b) : [];
    if (done.length) runs[slug] = done;
  }
  return { tools: list(o.tools, (x) => TOOL.has(x)), flows: list(o.flows, (x) => FLOW.has(x)), runs };
}
const table = () => env.DB.prepare("CREATE TABLE IF NOT EXISTS golide_library (user_id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL)").run();
export async function getLibrary(userId: string): Promise<Library> {
  await table();
  const row = await env.DB.prepare("SELECT data FROM golide_library WHERE user_id = ?1").bind(userId).first<{ data: string }>();
  try { return clean(JSON.parse(row?.data || "{}")); } catch { return clean({}); }
}
export async function saveLibrary(userId: string, value: unknown) {
  await table();
  await env.DB.prepare("INSERT INTO golide_library (user_id, data, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at").bind(userId, JSON.stringify(clean(value)), Date.now()).run();
}
