import { env } from "cloudflare:workers";
import { recordLead } from "./golide-growth";

// Who signs up, who signs in and who downloads (owner 2026-12-01: "sign up or log in to download... just a database,
// little space"). Three small D1 tables, created on first use like golide_auth_sessions. One row per person in
// golide_users, one row per sign-in in golide_auth_events, one row per download in golide_downloads.

export type AuthMethod = "password" | "google" | "password-reset";
export type DownloadRow = { item: string; block_id: string; source: string; created_at: number };
export type UserRow = { user_id: string; email: string; display_name: string; first_seen_at: number; last_login_at: number; login_count: number };

let ready: Promise<void> | null = null;

function ensureTables() {
  ready ??= env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_users (
      user_id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL,
      display_name TEXT NOT NULL,
      signup_method TEXT NOT NULL,
      first_seen_at INTEGER NOT NULL,
      last_login_at INTEGER NOT NULL,
      login_count INTEGER NOT NULL DEFAULT 0
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_auth_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      kind TEXT NOT NULL,
      method TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS golide_auth_events_at ON golide_auth_events (created_at)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_downloads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      item TEXT NOT NULL,
      block_id TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS golide_downloads_user ON golide_downloads (user_id, created_at)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS golide_downloads_at ON golide_downloads (created_at)"),
    // Page views and block plays (step 2, 2026-12-01). visitor is a one-way hash of ip + browser + day: it counts
    // unique visitors per day without cookies and cannot be followed across days.
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kind TEXT NOT NULL,
      host TEXT NOT NULL DEFAULT '',
      path TEXT NOT NULL DEFAULT '',
      block_id TEXT NOT NULL DEFAULT '',
      referrer TEXT NOT NULL DEFAULT '',
      visitor TEXT NOT NULL DEFAULT '',
      user_id TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS golide_events_at ON golide_events (created_at, kind)"),
  ]).then(() => undefined, (error) => { ready = null; throw error; });
  return ready;
}

export function countryOf(request: Request) {
  return (request.headers.get("cf-ipcountry") || "").slice(0, 2).toUpperCase();
}

// Called from createGolideSession on every sign-in, before the new session row is written. The first time a person is seen is their sign-up; people who
// signed in before this table existed get their first-seen date from their oldest session and count as a login.
export async function recordSignIn(user: { id: string; email: string; displayName: string }, method: AuthMethod, country: string, goclip = false) {
  await ensureTables();
  const now = Date.now();
  const existing = await env.DB.prepare("SELECT user_id FROM golide_users WHERE user_id = ?1").bind(user.id).first();
  let kind: "signup" | "login" = "login";
  if (!existing) {
    const earlier = await env.DB.prepare("SELECT MIN(created_at) AS at FROM golide_auth_sessions WHERE user_id = ?1")
      .bind(user.id).first<{ at: number | null }>();
    kind = earlier?.at ? "login" : "signup";
    await env.DB.prepare(`INSERT INTO golide_users (user_id, email, display_name, signup_method, first_seen_at, last_login_at, login_count)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1)`)
      .bind(user.id, user.email, user.displayName, kind === "signup" ? method : "before-records", earlier?.at || now, now).run();
  } else {
    await env.DB.prepare("UPDATE golide_users SET email = ?2, display_name = ?3, last_login_at = ?4, login_count = login_count + 1 WHERE user_id = ?1")
      .bind(user.id, user.email, user.displayName, now).run();
  }
  await env.DB.prepare("INSERT INTO golide_auth_events (user_id, email, kind, method, country, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
    .bind(user.id, user.email, kind, method, country, now).run();
  // Every account is a lead too (one CRM in /admin/business); a sign-up starts the 7-day emails. Who came for GoClip gets GoClip's own emails instead
  // (worker/goclip-mail.ts), never both.
  if (kind === "signup") await recordLead({ email: user.email, name: user.displayName, source: `signup/${method}`, country, ...(goclip ? { offer: "goclip" } : {}) }).catch(() => undefined);
}

export async function recordDownload(user: { id: string; email: string }, item: string, blockId: string, source: string, country: string) {
  await ensureTables();
  await env.DB.prepare("INSERT INTO golide_downloads (user_id, email, item, block_id, source, country, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)")
    .bind(user.id, user.email, item, blockId, source, country, Date.now()).run();
}

export async function getAccountRecord(userId: string) {
  await ensureTables();
  const [user, downloads] = await Promise.all([
    env.DB.prepare("SELECT user_id, email, display_name, first_seen_at, last_login_at, login_count FROM golide_users WHERE user_id = ?1").bind(userId).first<UserRow>(),
    env.DB.prepare("SELECT item, block_id, source, created_at FROM golide_downloads WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 200").bind(userId).all<DownloadRow>(),
  ]);
  return { user, downloads: downloads.results || [] };
}

export type TrackedEvent = { kind: "view" | "play" | "outbound"; host: string; path: string; blockId: string; referrer: string; visitor: string; userId: string; country: string };
export async function recordEvent(e: TrackedEvent) {
  await ensureTables();
  await env.DB.prepare("INSERT INTO golide_events (kind, host, path, block_id, referrer, visitor, user_id, country, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)")
    .bind(e.kind, e.host, e.path, e.blockId, e.referrer, e.visitor, e.userId, e.country, Date.now()).run();
}

// Everything the admin stats page shows, for the last `days` days, bucketed by Lusaka day.
const DAY = "date(created_at / 1000, 'unixepoch', '+2 hours')";
export async function getStats(days = 30) {
  await ensureTables();
  const since = Date.now() - days * 86400000;
  const q = <T>(sql: string) => env.DB.prepare(sql).bind(since).all<T>().then((r) => r.results || []);
  const [views, plays, downloads, auth, pages, referrers, blocksPlayed, blocksTaken, countries, users] = await Promise.all([
    q<{ day: string; n: number; u: number }>(`SELECT ${DAY} AS day, COUNT(*) AS n, COUNT(DISTINCT visitor) AS u FROM golide_events WHERE kind = 'view' AND created_at >= ?1 GROUP BY day`),
    q<{ day: string; n: number }>(`SELECT ${DAY} AS day, COUNT(*) AS n FROM golide_events WHERE kind = 'play' AND created_at >= ?1 GROUP BY day`),
    q<{ day: string; n: number }>(`SELECT ${DAY} AS day, COUNT(*) AS n FROM golide_downloads WHERE created_at >= ?1 GROUP BY day`),
    q<{ day: string; kind: string; n: number }>(`SELECT ${DAY} AS day, kind, COUNT(*) AS n FROM golide_auth_events WHERE created_at >= ?1 GROUP BY day, kind`),
    q<{ host: string; path: string; n: number; u: number }>(`SELECT host, path, COUNT(*) AS n, COUNT(DISTINCT visitor) AS u FROM golide_events WHERE kind = 'view' AND created_at >= ?1 GROUP BY host, path ORDER BY n DESC LIMIT 25`),
    q<{ referrer: string; n: number }>(`SELECT referrer, COUNT(*) AS n FROM golide_events WHERE kind = 'view' AND referrer <> '' AND created_at >= ?1 GROUP BY referrer ORDER BY n DESC LIMIT 15`),
    q<{ block_id: string; n: number }>(`SELECT block_id, COUNT(*) AS n FROM golide_events WHERE kind = 'play' AND created_at >= ?1 GROUP BY block_id ORDER BY n DESC LIMIT 22`),
    q<{ block_id: string; n: number }>(`SELECT block_id, COUNT(*) AS n FROM golide_downloads WHERE created_at >= ?1 GROUP BY block_id ORDER BY n DESC LIMIT 22`),
    q<{ country: string; n: number }>(`SELECT country, COUNT(DISTINCT visitor) AS n FROM golide_events WHERE kind = 'view' AND created_at >= ?1 GROUP BY country ORDER BY n DESC LIMIT 15`),
    env.DB.prepare(`SELECT u.user_id, u.email, u.display_name, u.signup_method, u.first_seen_at, u.last_login_at, u.login_count,
      (SELECT COUNT(*) FROM golide_downloads d WHERE d.user_id = u.user_id) AS downloads
      FROM golide_users u ORDER BY u.first_seen_at DESC LIMIT 300`).all<UserRow & { signup_method: string; downloads: number }>().then((r) => r.results || []),
  ]);
  return { views, plays, downloads, auth, pages, referrers, blocksPlayed, blocksTaken, countries, users };
}

export async function getUserActivity(userId: string) {
  await ensureTables();
  const [user, downloads, logins] = await Promise.all([
    env.DB.prepare("SELECT user_id, email, display_name, first_seen_at, last_login_at, login_count FROM golide_users WHERE user_id = ?1").bind(userId).first<UserRow>(),
    env.DB.prepare("SELECT item, block_id, source, country, created_at FROM golide_downloads WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 200").bind(userId).all<DownloadRow & { country: string }>(),
    env.DB.prepare("SELECT kind, method, country, created_at FROM golide_auth_events WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 200").bind(userId).all<{ kind: string; method: string; country: string; created_at: number }>(),
  ]);
  return { user, downloads: downloads.results || [], logins: logins.results || [] };
}
