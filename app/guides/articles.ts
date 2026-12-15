import { env } from "cloudflare:workers";

// Daily articles (operating plan, step 22). Stored in D1 so the daily scheduled task can publish without a deploy.
// body is a small Markdown subset: #/##/### headings, paragraphs, - and 1. lists, **bold**, [text](url), > tips.
export type Article = { slug: string; title: string; description: string; body: string; tools: string; published_at: number; updated_at: number };

let ready: Promise<unknown> | null = null;
const ensure = () => (ready ??= env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_articles (
  slug TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL, body TEXT NOT NULL,
  tools TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'published', published_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`).run()
  .catch((e) => { ready = null; throw e; }));

export async function listArticles(limit = 200) {
  await ensure();
  return (await env.DB.prepare("SELECT slug, title, description, tools, published_at, updated_at FROM golide_articles WHERE status = 'published' ORDER BY published_at DESC LIMIT ?1").bind(limit).all<Omit<Article, "body">>()).results || [];
}
export async function getArticle(slug: string) {
  await ensure();
  return env.DB.prepare("SELECT * FROM golide_articles WHERE slug = ?1 AND status = 'published'").bind(slug).first<Article>();
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function inline(s: string) {
  return esc(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]+)\)/g, (_m, t, u) => {
      const go = u.startsWith("/go/");
      return `<a href="${u}"${go || u.startsWith("http") ? ` target="_blank" rel="${go ? "sponsored nofollow noopener" : "noopener"}"` : ""}>${t}</a>`;
    });
}
export function renderBody(md: string) {
  const out: string[] = []; let list: "ul" | "ol" | null = null; let para: string[] = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd();
    let m;
    if (!line.trim()) { flush(); continue; }
    if ((m = line.match(/^(#{1,3})\s+(.*)$/))) { flush(); const n = Math.min(3, m[1].length + 1); out.push(`<h${n}>${inline(m[2])}</h${n}>`); continue; }
    if ((m = line.match(/^>\s?(.*)$/))) { flush(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); continue; }
    if ((m = line.match(/^[-*]\s+(.*)$/)) || (m = line.match(/^\d+\.\s+(.*)$/))) {
      const kind = /^\d/.test(line) ? "ol" : "ul";
      if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; }
      if (list !== kind) { if (list) out.push(`</${list}>`); out.push(`<${kind}>`); list = kind; }
      out.push(`<li>${inline(m[1])}</li>`); continue;
    }
    if (list) { out.push(`</${list}>`); list = null; }
    para.push(line.trim());
  }
  flush();
  return out.join("\n");
}
