import s from "./listed-on.module.css";

// Where GOLIDE is listed (owner 2026-12-24: out of the footer, under the search box, faded and moving, in our colours).
// Honest wording: these are directories that list us, not customers. A new listing is one line here.
const PLACES = [
  { name: "SitePatent", href: "https://sitepatent.com/?utm_source=golidee.com&utm_medium=badge", rel: "nofollow noopener noreferrer", d: "M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3zm-1 13l5.5-5.5-1.4-1.4L11 12.2 8.9 10l-1.4 1.4L11 15z" },
  { name: "PeerPush", href: "https://peerpush.com/p/golide", rel: "noopener", d: "M12 3l8 8h-5v4H9v-4H4l8-8zM5 18h14v3H5v-3z" },
  { name: "SaaSHub", href: "https://www.saashub.com/golide?utm_source=badge&utm_campaign=badge&utm_content=golide&badge_variant=color&badge_kind=approved", rel: "noopener noreferrer", d: "M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm14 0l4 4-4 4-4-4 4-4z" },
  { name: "Turbo0", href: "https://turbo0.com/item/golide", rel: "noopener noreferrer", d: "M13.5 2L4 14h6.5L9 22l10-13h-6.8L13.5 2z" },
];

export default function ListedOn() {
  const row = (copy: number) => <ul key={copy} aria-hidden={copy ? true : undefined}>
    {PLACES.map((p) => <li key={p.name}><a href={p.href} target="_blank" rel={p.rel} tabIndex={copy ? -1 : undefined}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={p.d} fillRule="evenodd" /></svg>{p.name}</a></li>)}
  </ul>;
  return <div className={s.wrap}><p>Listed on</p><div className={s.track}><div className={s.move}>{[0, 1, 2, 3].map(row)}</div></div></div>;
}
