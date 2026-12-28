// The films on show (owner 2026-12-25: "a page for these films, at least 8 of them as a showcase in how we create"). Made on our own
// for real products; each one's own page (/films/<name>) stays the unlisted link its founder gets. Names, cover and film come from storage.
/** What a company buys after it has seen its sample (owner 2026-12-27). Said here once: the film pages, Studio work and Services read it. */
export const VIDEOS = [
  { name: "Short", length: "About 1 minute", priceUsd: 29 },
  { name: "Full video", length: "Up to 5 minutes", priceUsd: 49 },
] as const;
export const FILMS = [
  { name: "filix", product: "Filix", about: "The Finder alternative for Mac with folders side by side" },
  { name: "add-to-sheets", product: "Add to Sheets", about: "Save anything on a web page to Google Sheets without leaving it" },
  { name: "control-for-mac", product: "Control", about: "Your Mac on your iPhone, reshaped to fit the screen" },
  { name: "posy", product: "posy", about: "A 3D pot of flowers that says a feeling and never wilts" },
  { name: "echoes", product: "Echoes", about: "Call any phone, and each side hears their own language" },
  { name: "tickabee", product: "Tickabee", about: "Posts drafted, ticked and scheduled in one place" },
  { name: "storepanes", product: "StorePanes", about: "App Store and Google Play screenshots in every size from one design" },
  { name: "littlepost", product: "LittlePost", about: "A real photo postcard printed and mailed from your phone" },
  { name: "tidy-pane", product: "Tidy Pane", about: "Mac windows that arrange themselves" },
  { name: "own-page", product: "own.page", about: "One link pasted, a whole link-in-bio page built" },
  { name: "tinct", product: "Tinct", about: "A landing page for every ad, in your own brand" },
  { name: "hidetherest", product: "HideTheRest", about: "Covers the distracting part of any Mac window" },
] as const;
