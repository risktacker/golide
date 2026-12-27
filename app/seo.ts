import type { Metadata } from "next";

/** What Google shows of a description: whole words, cut at a sentence or a comma where one is near. */
export function brief(text: string, max = 158) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1), stop = Math.max(cut.lastIndexOf(". ") + 1, 0);
  if (stop > max * 0.6) return cut.slice(0, stop);
  const comma = cut.lastIndexOf(", "), end = comma > max * 0.75 ? comma : cut.lastIndexOf(" ");
  return cut.slice(0, end).replace(/[,;:.\s]+$/, "") + ".";
}

/** The year in a title. Read while a page is asked for, never at the top of a file: on Cloudflare the clock there stands at 1970. */
export const thisYear = () => Math.max(2026, new Date().getUTCFullYear());

/** Title, description, address and share card of a page in one (27 Dec 2026: 83 pages were shared without a picture, because a page's own openGraph
 *  replaces the layout's whole one). A long title goes without "| GOLIDE", so Google shows all of it. */
export function seo(title: string, description: string, path: string, image = "/share.webp"): Metadata {
  const d = brief(description), images = [{ url: image, alt: title }];
  return { title: title.length > 53 ? { absolute: title } : title, description: d, alternates: { canonical: path },
    openGraph: { type: "website", siteName: "GOLIDE", url: path, title, description: d, images }, twitter: { card: "summary_large_image", title, description: d, images: [image] } };
}
