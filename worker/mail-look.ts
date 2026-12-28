// The look of every email golidee.com sends (owner 2026-12-24), the same as Studio's (golide-content-engine worker/mail.js):
// wordmark, white card, a real signature, a warm paper foot with the sites that list us.
export const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const INK = "#16181d", SITE = "https://golidee.com";
const LISTED = [["PeerPush", "https://peerpush.com/p/golide"], ["SaaSHub", "https://www.saashub.com/golide"], ["Turbo0", "https://turbo0.com/item/golide"], ["SitePatent", "https://sitepatent.com/"]];

/** The dark footer row, 600 wide: where we are listed, who we are, and the way out. */
export const footerRow = (why: string, unsub: string) => `<tr><td class="gp" bgcolor="#fbf6e9" style="background:#fbf6e9;border-top:1px solid #ece2c8;padding:24px 40px 26px;font-family:${FONT}">
<div style="font-size:12px;line-height:1.4;color:#6b6552;margin:0 0 9px">Find GOLIDE on</div>${LISTED.map(([name, url]) =>
  `<a href="${url}" style="display:inline-block;margin:0 6px 7px 0;padding:7px 12px;border:1px solid #e3d6b3;border-radius:8px;background:#ffffff;font-size:13px;line-height:1;font-weight:600;color:${INK};text-decoration:none"><span style="color:#8a6410">&#10003;</span>&nbsp;${name}</a>`).join("")}
<div style="margin:14px 0 0;font-size:12px;line-height:1.6;color:#6b6552">${why}<br>GOLIDE, Lusaka, Zambia${unsub ? ` &middot; <a href="${unsub}" style="color:#6b6552">Unsubscribe</a>` : ""}</div></td></tr>`;

const SOFT = "#5f6470", LINE = "#ece8dc";
export const safe = (v: unknown) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** The big line an email opens with. */
export const h = (t: string) => `<h1 style="margin:0 0 12px;font-size:30px;line-height:1.15;letter-spacing:-.6px;font-weight:600">${t}</h1>`;
export const small = (t: string) => `<p style="margin:0;font-size:13px;line-height:1.6;color:${SOFT}">${t}</p>`;
/** Facts in two columns, a line between them; `total` makes the last one the sum. */
export const facts = (rows: [string, string][], total = false) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.map(([k, v], i) => { const sum = total && i === rows.length - 1;
  return `<tr><td style="padding:12px 14px 12px 0;${i ? `border-top:1px ${sum ? "solid #cfc3a0" : `solid ${LINE}`};` : ""}font-size:${sum ? 17 : 15}px;line-height:1.5;color:${sum ? INK : SOFT};${sum ? "font-weight:600" : ""}">${k}</td><td align="right" style="padding:12px 0;${i ? `border-top:1px ${sum ? "solid #cfc3a0" : `solid ${LINE}`};` : ""}font-size:${sum ? 17 : 15}px;line-height:1.5;font-weight:${sum ? 600 : 500}">${v}</td></tr>`; }).join("")}</table>`;
/** Numbers in a grid, 3 a row. */
export const figures = (list: [string, string][]) => { const rows: [string, string][][] = []; for (let i = 0; i < list.length; i += 3) rows.push(list.slice(i, i + 3));
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0 22px;border-top:1px solid ${LINE}">${rows.map((r) => `<tr>${r.map(([k, v]) => `<td width="33%" valign="top" style="padding:16px 8px 16px 0;border-bottom:1px solid ${LINE}"><div style="font-size:26px;line-height:1.2;font-weight:600;letter-spacing:-.5px">${v}</div><div style="margin-top:3px;font-size:13px;line-height:1.4;color:${SOFT}">${k}</div></td>`).join("")}</tr>`).join("")}</table>`; };
export const p = (t: string) => `<p style="line-height:1.6;margin:0 0 16px">${t}</p>`;
export const btn = (href: string, label: string) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 20px"><tr><td bgcolor="#e9c46a" style="background:#e9c46a;border-radius:10px"><a href="${href}" style="display:inline-block;padding:14px 22px;font-size:15px;line-height:1;font-weight:600;color:#1a1407;text-decoration:none">${label}</a></td></tr></table>`;

export const shell = (body: string, who: { name: string; role: string; address: string }, why: string, unsub: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<style>@media (max-width:620px){.gp{padding-left:22px!important;padding-right:22px!important}.go{padding:0!important}.gc{border-radius:0!important;border-left:0!important;border-right:0!important}}</style></head>
<body style="margin:0;padding:0;background:#f1f0ec;font-family:${FONT}" bgcolor="#f1f0ec">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f1f0ec" style="background:#f1f0ec"><tr><td class="go" align="center" style="padding:32px 12px">
<table role="presentation" class="gc" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;border-radius:16px;overflow:hidden;border:1px solid #e8e6df;font-family:${FONT}">
<tr><td class="gp" bgcolor="#ffffff" style="background:#ffffff;padding:28px 40px 0"><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/email/wordmark-dark.png" height="22" alt="GOLIDE" style="display:block;border:0;height:22px;width:auto;font-size:18px;font-weight:600;letter-spacing:4px;color:${INK}"></a></td></tr>
<tr><td class="gp" bgcolor="#ffffff" style="background:#ffffff;padding:30px 40px 38px;font-size:16px;line-height:1.6;color:${INK}">${body}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0"><tr><td valign="top" width="44" style="padding-right:14px"><img src="${SITE}/brand/favicon.png" width="44" height="44" alt="" style="display:block;border:0;border-radius:11px"></td>
<td valign="middle" style="font-size:14px;line-height:1.5;color:#5f6470"><strong style="font-size:15px;font-weight:600;color:${INK}">${who.name}</strong><br>${who.role}<br><a href="${SITE}" style="color:#8a6410;text-decoration:none">golidee.com</a> &nbsp;&middot;&nbsp; <a href="mailto:${who.address}" style="color:#5f6470;text-decoration:none">${who.address}</a></td></tr></table></td></tr>
${footerRow(why, unsub)}</table></td></tr></table></body></html>`;
