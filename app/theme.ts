// One theme for everything on golidee.com (owner 2026-12-24: a page that opens in a new tab "should carry the same theme").
// The choice lives in a cookie for the whole domain, so Studio (its own subdomain) and GoClip read the same one.
export const THEME_KEY = "golide-theme";
const SHARED = "function(t){document.cookie='golide-theme='+t+';path=/;max-age=31536000;SameSite=Lax'+(/(^|\\.)golidee\\.com$/.test(location.hostname)?';domain=.golidee.com;Secure':'')}";
/** Runs before the first paint: cookie, else this browser's older saved choice, else light. */
export const THEME_BOOT = `try{var s=${SHARED},m=document.cookie.match(/(?:^|; )golide-theme=(light|dark)/),t=m?m[1]:localStorage.getItem('golide-theme')==='dark'?'dark':'light';if(!m)s(t);if(t==='dark'){document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')}`;
export function readTheme(): "light" | "dark" | "" {
  return (document.cookie.match(/(?:^|; )golide-theme=(light|dark)/)?.[1] as "light" | "dark" | undefined) || "";
}
export function applyTheme(t: "light" | "dark") {
  document.documentElement.dataset.theme = t;
  document.documentElement.classList.toggle("dark", t === "dark");
}
export function saveTheme(t: "light" | "dark") {
  applyTheme(t);
  document.cookie = `golide-theme=${t};path=/;max-age=31536000;SameSite=Lax${/(^|\.)golidee\.com$/.test(location.hostname) ? ";domain=.golidee.com;Secure" : ""}`;
  try { localStorage.setItem(THEME_KEY, t); } catch {}
}
