// Search wording for the free 3D blocks (owner 2026-12-01: "SEO means search engine optimization ... use words people
// and vendors use when looking"). Our internal names (Glass Laptop, Hero objects, Idea metaphors, "3D block") are not
// what anyone types; this is. Vocabulary taken from the pages that rank for these searches (IconScout, Meshy,
// CGTrader, Sketchfab): "free 3D icons", "free [object] 3D model", "3D illustration", "animated", "GLB", "exploded
// view", "for presentations, websites and videos". Only the eight hero objects ship as .glb files in the kit, so only
// they say GLB. Kept on the website side (not in the exported blocks.json) so a content-engine export never resets it.
export type BlockSeo = { title: string; h1: string; description: string; alt: string; keywords: string[] };

const VIDEO = "for explainer videos, presentations and websites";
const LIVE = "Plays live in your browser (three.js). Free download.";

export const BLOCK_SEO: Record<string, BlockSeo> = {
  "glass-laptop": { title: "Free Laptop 3D Model, Animated Glass Laptop", h1: "Laptop 3D model, animated",
    description: `Free animated 3D laptop in clear glass ${VIDEO}. The screen, keyboard and trackpad lift out with labels. ${LIVE}`,
    alt: "Animated 3D laptop model in clear glass", keywords: ["laptop 3D model", "free laptop 3D model", "3D laptop", "laptop 3D icon", "animated laptop", "exploded view laptop"] },
  "glass-phone": { title: "Free Smartphone 3D Model, Animated Exploded View", h1: "Smartphone 3D model, exploded view",
    description: `Free animated 3D smartphone in an exploded view ${VIDEO}: display, logic board and battery separate with labels. ${LIVE}`,
    alt: "Animated 3D smartphone exploded view", keywords: ["smartphone 3D model", "phone 3D model", "exploded view phone", "3D phone icon", "free phone 3D model"] },
  "glass-server": { title: "Free Server Rack 3D Model, Animated Data Center Icon", h1: "Server rack 3D model, animated",
    description: `Free animated 3D server rack in clear glass ${VIDEO} about hosting, cloud and data centers. ${LIVE}`,
    alt: "Animated 3D server rack model", keywords: ["server rack 3D model", "server 3D icon", "data center 3D", "3D server illustration"] },
  "glass-chip": { title: "Free Computer Chip 3D Model, Animated CPU Microchip", h1: "Computer chip 3D model, animated",
    description: `Free animated 3D microchip (CPU) in clear glass ${VIDEO} about AI, hardware and computing. ${LIVE}`,
    alt: "Animated 3D computer chip model", keywords: ["chip 3D model", "CPU 3D model", "microchip 3D icon", "AI chip 3D", "processor 3D"] },
  "glass-battery": { title: "Free Battery 3D Model, Animated Battery Icon", h1: "Battery 3D model, animated",
    description: `Free animated 3D battery in clear glass ${VIDEO} about energy, power and charging. ${LIVE}`,
    alt: "Animated 3D battery model", keywords: ["battery 3D model", "battery 3D icon", "energy 3D icon", "charging animation"] },
  "hero-robot": { title: "Free Robot 3D Model (GLB), Animated AI Robot", h1: "Robot 3D model (GLB), animated",
    description: `Free animated 3D robot, GLB file included, ${VIDEO} about AI and automation. Parts are labelled as it moves. ${LIVE}`,
    alt: "Animated 3D robot model", keywords: ["robot 3D model", "free robot 3D model", "AI robot 3D", "robot GLB", "3D robot icon"] },
  "hero-padlock": { title: "Free Padlock 3D Model (GLB), Animated Security Lock Icon", h1: "Padlock 3D model (GLB), animated",
    description: `Free animated 3D padlock, GLB file included, ${VIDEO} about security, privacy and passwords. ${LIVE}`,
    alt: "Animated 3D padlock security icon", keywords: ["padlock 3D model", "lock 3D icon", "security 3D icon", "padlock GLB", "cyber security 3D"] },
  "hero-shield": { title: "Free Shield 3D Model (GLB), Animated Security Shield Icon", h1: "Shield 3D model (GLB), animated",
    description: `Free animated 3D shield, GLB file included, ${VIDEO} about protection, security and trust. ${LIVE}`,
    alt: "Animated 3D security shield icon", keywords: ["shield 3D model", "shield 3D icon", "security shield 3D", "protection icon 3D"] },
  "hero-cloud": { title: "Free Cloud 3D Icon (GLB), Animated Cloud Computing", h1: "Cloud 3D icon (GLB), animated",
    description: `Free animated 3D cloud, GLB file included, ${VIDEO} about cloud computing, storage and SaaS. ${LIVE}`,
    alt: "Animated 3D cloud computing icon", keywords: ["cloud 3D icon", "cloud computing 3D", "cloud 3D model", "cloud GLB"] },
  "hero-database": { title: "Free Database 3D Icon (GLB), Animated Data Storage", h1: "Database 3D icon (GLB), animated",
    description: `Free animated 3D database, GLB file included, ${VIDEO} about data, storage and analytics. ${LIVE}`,
    alt: "Animated 3D database icon", keywords: ["database 3D icon", "data storage 3D", "database 3D model", "big data 3D"] },
  "hero-brain": { title: "Free Brain 3D Model (GLB), Animated AI Brain Icon", h1: "Brain 3D model (GLB), animated",
    description: `Free animated 3D brain, GLB file included, ${VIDEO} about AI, learning and ideas. ${LIVE}`,
    alt: "Animated 3D brain icon", keywords: ["brain 3D model", "AI brain 3D", "brain 3D icon", "brain GLB", "machine learning 3D"] },
  "hero-key": { title: "Free Key 3D Model (GLB), Animated Key Icon", h1: "Key 3D model (GLB), animated",
    description: `Free animated 3D key, GLB file included, ${VIDEO} about access, passwords and solutions. ${LIVE}`,
    alt: "Animated 3D key icon", keywords: ["key 3D model", "key 3D icon", "access key 3D", "key GLB"] },
  "hero-globe": { title: "Free Globe 3D Model (GLB), Animated Network Globe", h1: "Globe 3D model (GLB), animated",
    description: `Free animated 3D globe with network points, GLB file included, ${VIDEO} about global business and the internet. ${LIVE}`,
    alt: "Animated 3D globe network icon", keywords: ["globe 3D model", "earth 3D icon", "network globe 3D", "global 3D icon", "globe GLB"] },
  "metaphor-scales": { title: "Free Balance Scale 3D Animation, Comparison Concept", h1: "Balance scale 3D animation",
    description: `Free animated 3D balance scale that weighs two things, ${VIDEO} comparing options, pros and cons or price plans. ${LIVE}`,
    alt: "Animated 3D balance scale comparison", keywords: ["balance scale 3D", "scales 3D icon", "comparison animation", "pros and cons animation", "justice scale 3D"] },
  "metaphor-unlock": { title: "Free Unlock 3D Animation, Padlock Opening", h1: "Unlock 3D animation, padlock opening",
    description: `Free animated 3D padlock that opens on cue, ${VIDEO} about unlocking features, access and results. ${LIVE}`,
    alt: "Animated 3D padlock opening", keywords: ["unlock animation", "padlock opening 3D", "unlock icon 3D", "lock open animation"] },
  "metaphor-magnify": { title: "Free Magnifying Glass 3D Animation, Search Concept", h1: "Magnifying glass 3D animation",
    description: `Free animated 3D magnifying glass that finds what was hidden, ${VIDEO} about search, research and insights. ${LIVE}`,
    alt: "Animated 3D magnifying glass search", keywords: ["magnifying glass 3D", "search 3D icon", "magnifier animation", "research 3D icon"] },
  "metaphor-funnel": { title: "Free Sales Funnel 3D Animation, Funnel Diagram", h1: "Sales funnel 3D animation",
    description: `Free animated 3D funnel, many things in and one out, ${VIDEO} about sales funnels, marketing and filtering. ${LIVE}`,
    alt: "Animated 3D sales funnel diagram", keywords: ["sales funnel 3D", "funnel animation", "marketing funnel 3D", "funnel diagram", "3D funnel icon"] },
  "metaphor-stack": { title: "Free Layer Stack 3D Animation, Stacked Layers Diagram", h1: "Layer stack 3D animation",
    description: `Free animated 3D stack of layers that build on each other, ${VIDEO} about tech stacks, architecture and growth. ${LIVE}`,
    alt: "Animated 3D stacked layers diagram", keywords: ["layers 3D animation", "tech stack diagram 3D", "stacked layers icon", "3D layers"] },
  "metaphor-gauge": { title: "Free Gauge 3D Animation, Speedometer KPI Meter", h1: "Gauge 3D animation, speedometer",
    description: `Free animated 3D gauge whose needle swings to the number, ${VIDEO} about KPIs, scores, speed and performance. ${LIVE}`,
    alt: "Animated 3D gauge speedometer", keywords: ["gauge 3D", "speedometer animation", "KPI meter 3D", "performance gauge icon", "dashboard gauge"] },
  "metaphor-transform": { title: "Free Transformation 3D Animation, Before and After", h1: "Transformation 3D animation, before and after",
    description: `Free animated 3D transformation where one thing becomes another, ${VIDEO} showing before and after or change. ${LIVE}`,
    alt: "Animated 3D before and after transformation", keywords: ["transformation animation", "before and after animation", "morph animation 3D", "change concept 3D"] },
  "metaphor-iceberg": { title: "Free Iceberg 3D Animation, Iceberg Model Diagram", h1: "Iceberg 3D animation",
    description: `Free animated 3D iceberg, what shows above and what hides under the water, ${VIDEO} using the iceberg model. ${LIVE}`,
    alt: "Animated 3D iceberg model diagram", keywords: ["iceberg 3D", "iceberg model", "iceberg diagram", "iceberg animation", "hidden iceberg concept"] },
  "metaphor-cycle": { title: "Free Cycle Diagram 3D Animation, Process Loop", h1: "Cycle diagram 3D animation",
    description: `Free animated 3D cycle where steps loop back to the start, ${VIDEO} about processes, workflows and feedback loops. ${LIVE}`,
    alt: "Animated 3D cycle diagram process loop", keywords: ["cycle diagram 3D", "process loop animation", "circular process 3D", "workflow cycle"] },
};

// Group headings people would search for (the site's own words stay as the short card names).
export const GROUP_SEO: Record<string, { title: string; lead: string }> = {
  glass: { title: "3D device models (exploded view)", lead: "Laptop, smartphone, server, chip and battery in clear glass. One part lifts out with its label." },
  hero: { title: "3D icons (GLB included)", lead: "Robot, padlock, shield, cloud, database, brain, key and globe. Animated, with the GLB model file in the kit." },
  metaphor: { title: "3D business concept animations", lead: "Balance scale, funnel, gauge, iceberg, cycle and more: an idea as a moving picture instead of a text slide." },
};

export const seoFor = (id: string, name: string, use: string): BlockSeo =>
  BLOCK_SEO[id] || { title: `Free ${name} 3D animation`, h1: `${name} 3D animation`, description: `${use} ${LIVE}`, alt: `Animated 3D ${name.toLowerCase()}`, keywords: [`${name} 3D`] };
