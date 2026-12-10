// GOLIDE AI tools and workflows (owner 2026-12-10, modelled on how Futurepedia organises its directory and workflow
// library; every word here is ours). Tools are organised into real workflows: which tool does which step, so a reader
// finds the right tool in the place it is used. `ref` is an optional partner (affiliate) link: when set, the tool's
// button uses it and is marked sponsored; when empty, the official site is linked.

export type Tool = {
  id: string; name: string; url: string; ref?: string;
  category: Category; does: string; bestFor: string; free: boolean;
};
export type Category = "Chat & research" | "Writing" | "Images & design" | "Video" | "Voice & audio" | "Building & code"
  | "Automation" | "Productivity" | "Presentations";
export const CATEGORIES: Category[] = ["Chat & research", "Writing", "Images & design", "Video", "Voice & audio",
  "Building & code", "Automation", "Productivity", "Presentations"];

export const TOOLS: Tool[] = [
  { id: "claude", name: "Claude", url: "https://claude.ai", category: "Chat & research", free: true,
    does: "An AI assistant for long documents, writing, analysis and building files, pages and small apps in the chat.", bestFor: "Long reading, careful writing and analysis" },
  { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com", category: "Chat & research", free: true,
    does: "OpenAI's assistant for questions, writing, images and quick research, with voice on the phone.", bestFor: "Everyday questions and quick drafts" },
  { id: "gemini", name: "Gemini", url: "https://gemini.google.com", category: "Chat & research", free: true,
    does: "Google's assistant, connected to Gmail, Docs and Drive when you allow it.", bestFor: "Work that lives in Google apps" },
  { id: "perplexity", name: "Perplexity", url: "https://www.perplexity.ai", category: "Chat & research", free: true,
    does: "An answer engine that searches the web and shows the sources behind each answer.", bestFor: "Research you need to check" },
  { id: "notebooklm", name: "NotebookLM", url: "https://notebooklm.google.com", category: "Chat & research", free: true,
    does: "Answers only from the files and links you give it, and can turn them into an audio overview.", bestFor: "Studying your own documents" },
  { id: "grammarly", name: "Grammarly", url: "https://www.grammarly.com", category: "Writing", free: true,
    does: "Checks spelling, grammar and tone as you type in the browser, email and documents.", bestFor: "Clean, clear everyday writing" },
  { id: "canva", name: "Canva", url: "https://www.canva.com", category: "Images & design", free: true,
    does: "Design with templates: posts, thumbnails, flyers and slides, with AI tools for images and text.", bestFor: "Fast graphics without a designer" },
  { id: "midjourney", name: "Midjourney", url: "https://www.midjourney.com", category: "Images & design", free: false,
    does: "Makes detailed images from a written description, with strong control over style.", bestFor: "Striking concept art and visuals" },
  { id: "capcut", name: "CapCut", url: "https://www.capcut.com", category: "Video", free: true,
    does: "A video editor for phone and desktop with auto captions, templates and quick cuts for Shorts and Reels.", bestFor: "Short vertical videos" },
  { id: "descript", name: "Descript", url: "https://www.descript.com", category: "Video", free: true,
    does: "Edit video and podcasts by editing the transcript, like a document.", bestFor: "Talking videos and podcasts" },
  { id: "opusclip", name: "OpusClip", url: "https://www.opus.pro", category: "Video", free: true,
    does: "Finds the strongest moments in a long video and cuts them into captioned Shorts.", bestFor: "Turning long videos into clips" },
  { id: "runway", name: "Runway", url: "https://runwayml.com", category: "Video", free: true,
    does: "Generates and edits video with AI: new shots from text or images, and effects on your own footage.", bestFor: "AI video shots and effects" },
  { id: "heygen", name: "HeyGen", url: "https://www.heygen.com", category: "Video", free: true,
    does: "Makes presenter videos with AI avatars and translates videos into other languages.", bestFor: "Explainer videos without filming" },
  { id: "elevenlabs", name: "ElevenLabs", url: "https://elevenlabs.io", category: "Voice & audio", free: true,
    does: "Natural AI voices for narration, voiceovers and dubbing in many languages.", bestFor: "Voiceovers that sound human" },
  { id: "suno", name: "Suno", url: "https://suno.com", category: "Voice & audio", free: true,
    does: "Writes and sings full songs from a short description.", bestFor: "Music for content and fun" },
  { id: "claude-code", name: "Claude Code", url: "https://www.claude.com/product/claude-code", category: "Building & code", free: false,
    does: "An AI that works in your project folder: reads files, writes code, runs commands and builds apps from plain words.", bestFor: "Building real apps and sites" },
  { id: "cursor", name: "Cursor", url: "https://cursor.com", category: "Building & code", free: true,
    does: "A code editor with AI that writes, explains and changes code across your project.", bestFor: "Coding with an AI pair" },
  { id: "lovable", name: "Lovable", url: "https://lovable.dev", category: "Building & code", free: true,
    does: "Builds a working web app from a description, with a live preview you keep editing in chat.", bestFor: "App prototypes without code" },
  { id: "zapier", name: "Zapier", url: "https://zapier.com", category: "Automation", free: true,
    does: "Connects thousands of apps so one event starts actions in others, with AI steps inside.", bestFor: "No-code automations" },
  { id: "make", name: "Make", url: "https://www.make.com", category: "Automation", free: true,
    does: "A visual builder for automations with branches, filters and AI steps.", bestFor: "Bigger, visual automations" },
  { id: "n8n", name: "n8n", url: "https://n8n.io", category: "Automation", free: true,
    does: "Open-source workflow automation you can host yourself, with AI agent steps.", bestFor: "Automations you own and control" },
  { id: "notion", name: "Notion", url: "https://www.notion.so", category: "Productivity", free: true,
    does: "Notes, docs, task boards and databases in one workspace, with AI to write and summarise.", bestFor: "One place for plans and notes" },
  { id: "otter", name: "Otter.ai", url: "https://otter.ai", category: "Productivity", free: true,
    does: "Records and transcribes meetings, then writes the summary and action items.", bestFor: "Meeting notes" },
  { id: "gamma", name: "Gamma", url: "https://gamma.app", category: "Presentations", free: true,
    does: "Turns an outline or a document into a designed deck, page or document.", bestFor: "Decks in minutes" },
];

export type Step = { title: string; tool: string; how: string; prompt?: string };
export type Workflow = {
  slug: string; title: string; role: Role; summary: string; minutes: number; level: "Beginner" | "Intermediate" | "Advanced";
  outcome: string; steps: Step[];
};
export type Role = "Creator" | "Founder" | "Marketer" | "Student" | "Freelancer" | "Operations";
export const ROLES: Role[] = ["Creator", "Founder", "Marketer", "Student", "Freelancer", "Operations"];

export const WORKFLOWS: Workflow[] = [
  { slug: "faceless-youtube-video", title: "Make a faceless YouTube video", role: "Creator", minutes: 120, level: "Intermediate",
    summary: "From a topic to a finished video with a voiceover, visuals and captions, without showing your face.",
    outcome: "Publish without filming", steps: [
      { title: "Pick a topic people search", tool: "perplexity", how: "Ask what people are asking about your niche this month, with sources, and pick one question to answer." },
      { title: "Write the script", tool: "claude", how: "Give Claude the question and your sources and ask for a spoken script with a strong first line.",
        prompt: "Write a 4-minute YouTube script answering: [question]. Use only these facts: [sources]. Open with the result, speak like a friend explaining, one idea per paragraph." },
      { title: "Record the voice", tool: "elevenlabs", how: "Paste the script and choose one natural voice; keep the same voice for every video." },
      { title: "Build the visuals", tool: "canva", how: "Make one clean visual per paragraph: real screenshots, simple diagrams and key numbers." },
      { title: "Edit and caption", tool: "capcut", how: "Lay the voice down first, cut the visuals to it and add auto captions." },
      { title: "Make the thumbnail", tool: "canva", how: "One subject, three words at most, a face or object reacting to the result." },
    ] },
  { slug: "long-video-to-shorts", title: "Turn one long video into ten Shorts", role: "Creator", minutes: 45, level: "Beginner",
    summary: "Cut the best moments of a long video into vertical clips with captions for Shorts, Reels and TikTok.",
    outcome: "A week of Shorts from one video", steps: [
      { title: "Find the clips", tool: "opusclip", how: "Upload the long video and let it suggest the strongest 30-60 second moments." },
      { title: "Check each hook", tool: "claude", how: "Paste each clip's first line and ask for a sharper opening line that matches what is said." },
      { title: "Polish and caption", tool: "capcut", how: "Reframe to 9:16, fix captions and add the new hook as on-screen text." },
      { title: "Plan the posting", tool: "notion", how: "Put each clip on a board with its caption, platform and date." },
    ] },
  { slug: "research-report-with-sources", title: "Research a topic and write a sourced report", role: "Student", minutes: 60, level: "Beginner",
    summary: "Gather real sources, understand them and write a clear report you can defend.",
    outcome: "A report with every claim sourced", steps: [
      { title: "Collect sources", tool: "perplexity", how: "Ask your question and open the sources it cites; keep the ones from official or academic sites." },
      { title: "Study them", tool: "notebooklm", how: "Upload the sources and ask it to explain the main findings and where the sources disagree." },
      { title: "Draft the report", tool: "claude", how: "Give Claude your notes and ask for a structured draft that cites each source.",
        prompt: "Write a report on [topic] from these notes. Every claim must name its source in brackets. Sections: background, findings, disagreements, conclusion." },
      { title: "Clean the writing", tool: "grammarly", how: "Run the final draft through for grammar and clarity." },
    ] },
  { slug: "landing-page-without-code", title: "Launch a landing page without code", role: "Founder", minutes: 90, level: "Beginner",
    summary: "Write the offer, build the page and connect the sign-up form in one sitting.",
    outcome: "A live page that collects sign-ups", steps: [
      { title: "Sharpen the offer", tool: "claude", how: "Describe your product and who it is for; ask for the headline, three benefits and one call to action." },
      { title: "Build the page", tool: "lovable", how: "Paste the copy and describe the look; keep editing in chat until it reads right on a phone." },
      { title: "Make the images", tool: "canva", how: "Create the hero image and a social preview image in your brand colours." },
      { title: "Send sign-ups to a list", tool: "zapier", how: "Connect the form so every sign-up lands in your email list or sheet." },
    ] },
  { slug: "build-an-app-with-claude-code", title: "Build your first app with Claude Code", role: "Founder", minutes: 60, level: "Beginner",
    summary: "Describe the app in plain words and let Claude Code build, run and fix it in your folder.",
    outcome: "A working app on your computer", steps: [
      { title: "Plan it in plain words", tool: "claude", how: "Ask Claude to turn your idea into a short list of screens and what each one does." },
      { title: "Build it", tool: "claude-code", how: "Open a new folder, start Claude Code and paste the plan; approve the changes it shows you.",
        prompt: "Build a simple web app from this plan: [plan]. Keep it to one page, explain each file you create, and run it when done." },
      { title: "Fix what breaks", tool: "claude-code", how: "Paste any error back in and ask it to find and fix the cause." },
      { title: "Present it", tool: "gamma", how: "Turn the app's purpose and screenshots into a short deck to show people." },
    ] },
  { slug: "automate-lead-follow-up", title: "Automate lead follow-up", role: "Marketer", minutes: 60, level: "Intermediate",
    summary: "Every new lead gets a personal reply and lands on your board without you touching it.",
    outcome: "No lead waits for an answer", steps: [
      { title: "Catch the lead", tool: "zapier", how: "Start the automation when a form is submitted or an email arrives." },
      { title: "Write the reply", tool: "chatgpt", how: "Add an AI step that drafts a short personal reply from what the lead wrote." },
      { title: "Track it", tool: "notion", how: "Add the lead to a database with status, source and the next follow-up date." },
    ] },
  { slug: "content-calendar-in-an-hour", title: "Plan a month of content in an hour", role: "Marketer", minutes: 60, level: "Beginner",
    summary: "Turn one theme into a month of posts with hooks, captions and visuals planned.",
    outcome: "A month of posts ready to make", steps: [
      { title: "Find the questions", tool: "perplexity", how: "Ask what your audience is asking this month and list the top ten questions." },
      { title: "Write the posts", tool: "claude", how: "Ask for one post per question: hook, three points, call to action." },
      { title: "Design the set", tool: "canva", how: "Make one template and fill it for every post so the month looks like one brand." },
      { title: "Schedule", tool: "notion", how: "Put every post on a calendar with its date and platform." },
    ] },
  { slug: "pitch-deck-in-a-day", title: "Make an investor pitch deck in a day", role: "Founder", minutes: 180, level: "Intermediate",
    summary: "From the story to a designed deck with real numbers and a clean narrative.",
    outcome: "A deck ready to send", steps: [
      { title: "Shape the story", tool: "claude", how: "Give your notes and ask for the deck outline: problem, solution, market, traction, team, ask." },
      { title: "Check the market numbers", tool: "perplexity", how: "Find each market figure with its source; never guess a number." },
      { title: "Design the deck", tool: "gamma", how: "Paste the outline and pick a clean theme; edit each slide to one idea." },
      { title: "Practise the talk", tool: "chatgpt", how: "Use voice mode and ask it to play a tough investor asking questions." },
    ] },
  { slug: "meeting-notes-to-actions", title: "Turn meetings into actions automatically", role: "Operations", minutes: 30, level: "Beginner",
    summary: "Every meeting ends with a summary and tasks on the right board.",
    outcome: "Nothing agreed gets lost", steps: [
      { title: "Record and transcribe", tool: "otter", how: "Let it join the call and write the transcript and summary." },
      { title: "Pull out the tasks", tool: "claude", how: "Paste the summary and ask for a task list with owner and due date for each." },
      { title: "Send them to the board", tool: "make", how: "Create the tasks in your project board automatically from the list." },
    ] },
  { slug: "client-deliverables-faster", title: "Deliver client work twice as fast", role: "Freelancer", minutes: 90, level: "Intermediate",
    summary: "A repeatable system for briefs, drafts and polished deliverables.",
    outcome: "More clients, same hours", steps: [
      { title: "Standard brief", tool: "notion", how: "Keep one brief template that every client fills before work starts." },
      { title: "First draft", tool: "claude", how: "Feed the brief and ask for the first version in your house style." },
      { title: "Visual assets", tool: "canva", how: "Use a brand kit per client so designs stay on brand." },
      { title: "Hand-off video", tool: "descript", how: "Record a short walkthrough of the work and trim it by editing the text." },
    ] },
  { slug: "podcast-from-notes", title: "Make a podcast episode from your notes", role: "Creator", minutes: 75, level: "Beginner",
    summary: "Turn notes into a script, a natural voice and a clean episode.",
    outcome: "An episode without a studio", steps: [
      { title: "Script it", tool: "claude", how: "Ask for a conversational script from your notes, about 10 minutes long." },
      { title: "Voice it", tool: "elevenlabs", how: "Generate the narration with one consistent voice." },
      { title: "Edit it", tool: "descript", how: "Remove mistakes by deleting words in the transcript and add music." },
      { title: "Intro music", tool: "suno", how: "Make a short intro track in your show's mood." },
    ] },
  { slug: "self-hosted-ai-agent", title: "Run your own AI agent on a schedule", role: "Operations", minutes: 120, level: "Advanced",
    summary: "An agent that checks sources every morning and sends you what matters.",
    outcome: "A daily brief you never write", steps: [
      { title: "Install the builder", tool: "n8n", how: "Start n8n on your computer or a small server and create a new workflow with a schedule trigger." },
      { title: "Add the sources", tool: "n8n", how: "Add steps that read your feeds, inbox or sheets." },
      { title: "Let AI judge", tool: "claude", how: "Add an AI step that keeps only what matters to you and writes it as a short brief.",
        prompt: "From these items, keep only what affects [your goal]. Write a 5-line brief, most important first." },
      { title: "Deliver it", tool: "n8n", how: "Send the brief to your email or chat every morning." },
    ] },
];

export const toolById = (id: string) => TOOLS.find((t) => t.id === id);
export const toolLink = (t: Tool) => t.ref || t.url;
