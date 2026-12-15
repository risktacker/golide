// Category hub pages (operating plan, step 21): one page per job people search for, "best AI <x> tools".
export const HUBS = [
  { slug: "ai-video-tools", category: "Video", title: "Best AI Video Tools", job: "editing, clipping and generating video" },
  { slug: "ai-coding-tools", category: "Building & code", title: "Best AI Coding and App Builder Tools", job: "building apps and websites, with or without code" },
  { slug: "ai-chat-and-research-tools", category: "Chat & research", title: "Best AI Chat and Research Tools", job: "research, answers with sources and everyday writing" },
  { slug: "ai-image-and-design-tools", category: "Images & design", title: "Best AI Image and Design Tools", job: "images, graphics and design" },
  { slug: "ai-voice-tools", category: "Voice & audio", title: "Best AI Voice and Audio Tools", job: "voiceovers, podcasts and music" },
  { slug: "ai-automation-tools", category: "Automation", title: "Best AI Automation Tools", job: "connecting apps and automating work" },
  { slug: "ai-productivity-tools", category: "Productivity", title: "Best AI Productivity Tools", job: "notes, meetings and planning" },
  { slug: "ai-presentation-and-writing-tools", category: ["Presentations", "Writing"], title: "Best AI Presentation and Writing Tools", job: "slides, documents and polished writing" },
] as const;
export const hubBySlug = (s: string) => HUBS.find((h) => h.slug === s);
export const inHub = (cat: string, h: (typeof HUBS)[number]) => (Array.isArray(h.category) ? (h.category as readonly string[]).includes(cat) : h.category === cat);
