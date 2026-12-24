// Which links open a new tab (owner 2026-12-24: "do what professionals do"). One rule, one place:
//   new tab  = a product with its own screen that you go back and forth from (Studio, GoClip, the business desk), and any other
//              company's site (a tool, YouTube, Whop, Amazon, Fiverr).
//   same tab = every page of golidee.com itself, and always sign-in and checkout, so Back works and nobody loses their place.
// Spread it on a link: <a href={x} {...newTab(x)}>.
const OWN_SCREEN = /^(https:\/\/(www\.)?golidee\.com)?\/(goclip|goclip\/app|studio-work|admin\/business|admin\/partners)\/?([?#].*)?$/;
export function opensNewTab(href: string) {
  if (OWN_SCREEN.test(href)) return true;
  return /^https?:\/\//.test(href) && !/^https:\/\/(www\.)?golidee\.com(\/|$)/.test(href);
}
export function newTab(href: string): { target?: "_blank"; rel?: string } {
  return opensNewTab(href) ? { target: "_blank", rel: "noopener" } : {};
}
