import { env } from "cloudflare:workers";
import { headers } from "next/headers";

// The free 3D blocks, read from the same blocks.json the content engine exports into public/free/.
export type BlockArgs = { kind?: string; name?: string; inputs?: Record<string, string | number | string[]>; colors?: Record<string, string> };
export type FreeBlock = { id: string; group: string; name: string; use: string; args?: BlockArgs };
export const GROUPS = [
  { key: "glass", title: "Glass devices", lead: "Real devices in clear glass; one part lifts out and is named." },
  { key: "hero", title: "Hero objects", lead: "Solid objects that move on the word, for ideas with a picture." },
  { key: "metaphor", title: "Idea metaphors", lead: "An idea as a moving picture instead of a text card." },
] as const;
export const KIND: Record<string, string> = { glass: "Glass device", hero: "Hero object", metaphor: "Idea metaphor" };

export async function loadBlocks(): Promise<FreeBlock[]> {
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") || "https"}://${h.get("host") || "golidee.com"}`;
  const res = await env.ASSETS.fetch(new Request(new URL("/free/blocks.json", origin)));
  if (!res.ok) throw new Error(`blocks.json missing from this deploy (${res.status})`);
  const { blocks } = await res.json() as { blocks: FreeBlock[] };
  // args: a metaphor's example words and colours, the starting point of Make it yours on its page
  return blocks.map(({ id, group, name, use, args }) => ({ id, group, name, use, args: args || {} }));
}
