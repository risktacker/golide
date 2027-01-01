// GOLIDE AI tools and workflows (owner 2026-12-10, modelled on how Futurepedia organises its directory and workflow
// library; every word here is ours). Tools are organised into real workflows: which tool does which step, so a reader
// finds the right tool in the place it is used. `ref` is an optional partner (affiliate) link: when set, the tool's
// button uses it and is marked sponsored; when empty, the official site is linked.

export type Tool = {
  id: string; name: string; url: string; ref?: string;
  category: Category; does: string; bestFor: string; free: boolean;
  ours?: boolean;      // made by GOLIDE: said so wherever it stands beside other tools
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
  { id: "notebooklm", name: "NotebookLM (Gemini Notebook)", url: "https://notebooklm.google.com", category: "Chat & research", free: true,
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
  // owner 1 Jan 2027: GoClip is open and takes OpusClip's place. /go/opusclip still works (app/go), the links already shared keep earning
  { id: "goclip", name: "GoClip", url: "https://golidee.com/goclip", category: "Video", free: false, ours: true,
    does: "Finds the strongest moments in a long video, cuts them to vertical and edits every clip with captions and motion graphics.", bestFor: "Long videos into clips that are already edited" },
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
  { id: "cursor", name: "Cursor (Grok Build)", url: "https://grok.com", category: "Building & code", free: true,
    does: "The Cursor AI code editor, now part of SpaceX's Grok Build: writes, explains and changes code across your project.", bestFor: "Coding with an AI pair" },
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
  { id: "ideogram", name: "Ideogram", url: "https://ideogram.ai", category: "Images & design", free: false,
    does: "Makes images from text and is strong at putting readable words inside the picture.", bestFor: "Posters and images with text" },
  { id: "firefly", name: "Adobe Firefly", url: "https://firefly.adobe.com", category: "Images & design", free: true,
    does: "Adobe's image and video generator, built into Photoshop and Express.", bestFor: "Designers already in Adobe" },
  { id: "photoroom", name: "Photoroom", url: "https://www.photoroom.com", category: "Images & design", free: true,
    does: "Removes backgrounds and makes clean product photos from a phone picture.", bestFor: "Product photos for shops" },
  { id: "synthesia", name: "Synthesia", url: "https://www.synthesia.io", category: "Video", free: true,
    does: "Makes training and explainer videos with AI presenters from a script.", bestFor: "Training and company videos" },
  { id: "veed", name: "VEED", url: "https://www.veed.io", category: "Video", free: true,
    does: "An online video editor with subtitles, translations and AI clean-up.", bestFor: "Quick edits in the browser" },
  { id: "kling", name: "Kling", url: "https://klingai.com", category: "Video", free: true,
    does: "Generates short video clips from text or an image with realistic motion.", bestFor: "AI video shots" },
  { id: "murf", name: "Murf", url: "https://murf.ai", category: "Voice & audio", free: true,
    does: "Studio-quality AI voiceovers with control over pace, pitch and emphasis.", bestFor: "Narration for training and ads" },
  { id: "jasper", name: "Jasper", url: "https://www.jasper.ai", category: "Writing", free: false,
    does: "AI writing for marketing teams with brand voice and campaign templates.", bestFor: "Marketing copy at scale" },
  { id: "copilot-gh", name: "GitHub Copilot", url: "https://github.com/features/copilot", category: "Building & code", free: true,
    does: "Suggests and writes code inside your editor and answers questions about your code.", bestFor: "Daily coding help" },
  { id: "replit", name: "Replit", url: "https://replit.com", category: "Building & code", free: true,
    does: "Build, run and host apps in the browser with an AI agent that writes the code.", bestFor: "Apps without installing anything" },
  { id: "bolt", name: "Bolt", url: "https://bolt.new", category: "Building & code", free: true,
    does: "Builds full web apps from a prompt in the browser, ready to deploy.", bestFor: "Fast app prototypes" },
  { id: "v0", name: "v0", url: "https://v0.app", category: "Building & code", free: true,
    does: "Vercel's AI that turns a description into web interfaces and apps.", bestFor: "Clean web UI fast" },
  { id: "framer", name: "Framer", url: "https://www.framer.com", category: "Building & code", free: true,
    does: "Design and publish websites visually, with AI to start a page from a prompt.", bestFor: "Good-looking sites without code" },
  { id: "fireflies", name: "Fireflies.ai", url: "https://fireflies.ai", category: "Productivity", free: true,
    does: "Joins meetings, transcribes them and makes the notes searchable.", bestFor: "Searchable meeting notes" },
  { id: "motion", name: "Motion", url: "https://www.usemotion.com", category: "Productivity", free: false,
    does: "Plans your day automatically from your tasks, meetings and deadlines.", bestFor: "Auto-planned calendars" },
  { id: "beautiful-ai", name: "Beautiful.ai", url: "https://www.beautiful.ai", category: "Presentations", free: false,
    does: "Slides that lay themselves out as you add content, so decks stay clean.", bestFor: "Polished team decks" },
];

export type Step = { title: string; tool: string; how: string; prompt?: string; tip?: string };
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
      { title: "Pick a topic people search", tool: "perplexity", how: "Ask what people are asking about your niche this month, with sources, and pick one question to answer.", tip: "Pick a question with a clear answer; vague topics make vague videos.", prompt: "List the 10 most asked questions about [niche] this month. For each, give the source link and how often it seems to come up." },
      { title: "Write the script", tool: "claude", how: "Give Claude the question and your sources and ask for a spoken script with a strong first line.",
        prompt: "Write a 4-minute YouTube script answering: [question]. Use only these facts: [sources]. Open with the result, speak like a friend explaining, one idea per paragraph.", tip: "Read it out loud once; any sentence you trip on, cut in half." },
      { title: "Record the voice", tool: "elevenlabs", how: "Paste the script and choose one natural voice; keep the same voice for every video.", tip: "Keep one voice for the whole channel so viewers recognise you." },
      { title: "Build the visuals", tool: "canva", how: "Make one clean visual per paragraph: real screenshots, simple diagrams and key numbers.", tip: "One idea per picture. If a visual needs a caption to make sense, it is the wrong visual." },
      { title: "Edit and caption", tool: "capcut", how: "Lay the voice down first, cut the visuals to it and add auto captions.", tip: "Cut every pause over half a second; attention drops on silence." },
      { title: "Make the thumbnail", tool: "canva", how: "One subject, three words at most, a face or object reacting to the result.", tip: "Test it at phone size: if you cannot read it in one second, simplify." },
    ] },
  { slug: "long-video-to-shorts", title: "Turn one long video into ten Shorts", role: "Creator", minutes: 45, level: "Beginner",
    summary: "Cut the best moments of a long video into vertical clips with captions for Shorts, Reels and TikTok.",
    outcome: "A week of Shorts from one video", steps: [
      { title: "Find the clips", tool: "goclip", how: "Upload the long video or paste its Google Drive link. GoClip picks the strongest moments and gives them back vertical, with captions and motion graphics.", tip: "Pick clips that make sense with no context; viewers on Shorts never saw the long video." },
      { title: "Check each hook", tool: "claude", how: "Paste each clip's first line and ask for a sharper opening line that matches what is said.", tip: "The first two seconds decide the view. Start with the result, not the setup.", prompt: "Here is the first line of a Short: [line]. Write 5 sharper openings that promise the same payoff in under 10 words." },
      { title: "Add the hook", tool: "capcut", how: "Add the new hook as on-screen text and trim anything you do not want. The captions are already on the clip.", tip: "Keep captions in the middle third so the app's buttons never cover them." },
      { title: "Plan the posting", tool: "notion", how: "Put each clip on a board with its caption, platform and date.", tip: "Post the strongest clip first; it brings viewers for the rest." },
    ] },
  { slug: "research-report-with-sources", title: "Research a topic and write a sourced report", role: "Student", minutes: 60, level: "Beginner",
    summary: "Gather real sources, understand them and write a clear report you can defend.",
    outcome: "A report with every claim sourced", steps: [
      { title: "Collect sources", tool: "perplexity", how: "Ask your question and open the sources it cites; keep the ones from official or academic sites.", tip: "Prefer official, government and academic sources; note the date of each.", prompt: "Find 8 reliable sources on [topic]. Only official, academic or major news sites. Give title, date and link for each." },
      { title: "Study them", tool: "notebooklm", how: "Upload the sources and ask it to explain the main findings and where the sources disagree.", tip: "Ask where the sources disagree; that is where your report gets interesting.", prompt: "From these sources, list the 5 main findings and any points where sources disagree, quoting each." },
      { title: "Draft the report", tool: "claude", how: "Give Claude your notes and ask for a structured draft that cites each source.",
        prompt: "Write a report on [topic] from these notes. Every claim must name its source in brackets. Sections: background, findings, disagreements, conclusion.", tip: "Write the conclusion first in one sentence; build the report to prove it." },
      { title: "Clean the writing", tool: "grammarly", how: "Run the final draft through for grammar and clarity.", tip: "Accept clarity fixes; question style fixes that change your meaning." },
    ] },
  { slug: "landing-page-without-code", title: "Launch a landing page without code", role: "Founder", minutes: 90, level: "Beginner",
    summary: "Write the offer, build the page and connect the sign-up form in one sitting.",
    outcome: "A live page that collects sign-ups", steps: [
      { title: "Sharpen the offer", tool: "claude", how: "Describe your product and who it is for; ask for the headline, three benefits and one call to action.", tip: "One page, one offer, one button. Extra choices lower sign-ups.", prompt: "My product: [product]. Audience: [who]. Write a headline under 10 words, 3 benefits in plain words, and one call to action." },
      { title: "Build the page", tool: "lovable", how: "Paste the copy and describe the look; keep editing in chat until it reads right on a phone.", tip: "Check it on your phone before anything else; most visitors will be on one.", prompt: "Build a one-page landing page with this copy: [copy]. Style: [colours, mood]. Mobile first, one sign-up form." },
      { title: "Make the images", tool: "canva", how: "Create the hero image and a social preview image in your brand colours.", tip: "Use a real product or screenshot over a generic picture whenever you can." },
      { title: "Send sign-ups to a list", tool: "zapier", how: "Connect the form so every sign-up lands in your email list or sheet.", tip: "Send yourself a test sign-up before you share the page." },
    ] },
  { slug: "build-an-app-with-claude-code", title: "Build your first app with Claude Code", role: "Founder", minutes: 60, level: "Beginner",
    summary: "Describe the app in plain words and let Claude Code build, run and fix it in your folder.",
    outcome: "A working app on your computer", steps: [
      { title: "Plan it in plain words", tool: "claude", how: "Ask Claude to turn your idea into a short list of screens and what each one does.", tip: "Keep the first version to one screen. Add the rest after it works.", prompt: "Turn this app idea into a list of screens and what each does, smallest first version only: [idea]." },
      { title: "Build it", tool: "claude-code", how: "Open a new folder, start Claude Code and paste the plan; approve the changes it shows you.",
        prompt: "Build a simple web app from this plan: [plan]. Keep it to one page, explain each file you create, and run it when done.", tip: "Approve changes one at a time and read what each one does." },
      { title: "Fix what breaks", tool: "claude-code", how: "Paste any error back in and ask it to find and fix the cause.", tip: "Paste the whole error, not a summary of it.", prompt: "This error appeared: [error]. Find the cause, explain it in one sentence and fix it." },
      { title: "Present it", tool: "gamma", how: "Turn the app's purpose and screenshots into a short deck to show people.", tip: "Show the app working in the second slide, not the last." },
    ] },
  { slug: "automate-lead-follow-up", title: "Automate lead follow-up", role: "Marketer", minutes: 60, level: "Intermediate",
    summary: "Every new lead gets a personal reply and lands on your board without you touching it.",
    outcome: "No lead waits for an answer", steps: [
      { title: "Catch the lead", tool: "zapier", how: "Start the automation when a form is submitted or an email arrives.", tip: "Test with a fake lead before switching it on." },
      { title: "Write the reply", tool: "chatgpt", how: "Add an AI step that drafts a short personal reply from what the lead wrote.", tip: "Keep a human check on replies until you trust the drafts.", prompt: "Write a short, warm reply to this enquiry: [message]. Answer their question, suggest one next step, under 80 words." },
      { title: "Track it", tool: "notion", how: "Add the lead to a database with status, source and the next follow-up date.", tip: "Every lead needs a next follow-up date, or it gets forgotten." },
    ] },
  { slug: "content-calendar-in-an-hour", title: "Plan a month of content in an hour", role: "Marketer", minutes: 60, level: "Beginner",
    summary: "Turn one theme into a month of posts with hooks, captions and visuals planned.",
    outcome: "A month of posts ready to make", steps: [
      { title: "Find the questions", tool: "perplexity", how: "Ask what your audience is asking this month and list the top ten questions.", tip: "Real questions from forums and comments beat guessed topics.", prompt: "What are people asking about [topic] this month on forums, Reddit and YouTube comments? List 10 with links." },
      { title: "Write the posts", tool: "claude", how: "Ask for one post per question: hook, three points, call to action.", tip: "One idea per post. If it needs two, make two posts.", prompt: "For each question, write a post: a hook under 10 words, 3 short points, one call to action: [questions]." },
      { title: "Design the set", tool: "canva", how: "Make one template and fill it for every post so the month looks like one brand.", tip: "Make the template once; changing it every post wastes the hour." },
      { title: "Schedule", tool: "notion", how: "Put every post on a calendar with its date and platform.", tip: "Batch-schedule the whole month in one sitting." },
    ] },
  { slug: "pitch-deck-in-a-day", title: "Make an investor pitch deck in a day", role: "Founder", minutes: 180, level: "Intermediate",
    summary: "From the story to a designed deck with real numbers and a clean narrative.",
    outcome: "A deck ready to send", steps: [
      { title: "Shape the story", tool: "claude", how: "Give your notes and ask for the deck outline: problem, solution, market, traction, team, ask.", tip: "Investors remember the problem and the traction; lead with both.", prompt: "From these notes, outline a 10-slide pitch deck: problem, solution, market, traction, business model, team, ask: [notes]." },
      { title: "Check the market numbers", tool: "perplexity", how: "Find each market figure with its source; never guess a number.", tip: "Never guess a number; a wrong figure ends the meeting.", prompt: "Find the market size for [market] with the source and year for each figure. Official or research sources only." },
      { title: "Design the deck", tool: "gamma", how: "Paste the outline and pick a clean theme; edit each slide to one idea.", tip: "One idea per slide, readable from the back of a room." },
      { title: "Practise the talk", tool: "chatgpt", how: "Use voice mode and ask it to play a tough investor asking questions.", tip: "Answer the hardest question out loud three times before the meeting.", prompt: "Act as a sceptical investor. Ask me 10 hard questions about [startup], one at a time, and rate each answer." },
    ] },
  { slug: "meeting-notes-to-actions", title: "Turn meetings into actions automatically", role: "Operations", minutes: 30, level: "Beginner",
    summary: "Every meeting ends with a summary and tasks on the right board.",
    outcome: "Nothing agreed gets lost", steps: [
      { title: "Record and transcribe", tool: "otter", how: "Let it join the call and write the transcript and summary.", tip: "Tell everyone the meeting is recorded at the start." },
      { title: "Pull out the tasks", tool: "claude", how: "Paste the summary and ask for a task list with owner and due date for each.", tip: "Every task needs one owner and one date.", prompt: "From this meeting summary, list every task with one owner and a due date. Flag any task with no owner: [summary]." },
      { title: "Send them to the board", tool: "make", how: "Create the tasks in your project board automatically from the list.", tip: "Run it on one meeting first and check every task landed." },
    ] },
  { slug: "client-deliverables-faster", title: "Deliver client work twice as fast", role: "Freelancer", minutes: 90, level: "Intermediate",
    summary: "A repeatable system for briefs, drafts and polished deliverables.",
    outcome: "More clients, same hours", steps: [
      { title: "Standard brief", tool: "notion", how: "Keep one brief template that every client fills before work starts.", tip: "A brief that takes clients 5 minutes saves you an hour of back-and-forth." },
      { title: "First draft", tool: "claude", how: "Feed the brief and ask for the first version in your house style.", tip: "Give it two past examples of your best work as the style to follow.", prompt: "Using this brief and these examples of my style, write the first draft: [brief] [examples]." },
      { title: "Visual assets", tool: "canva", how: "Use a brand kit per client so designs stay on brand.", tip: "Keep each client's colours and fonts in their own brand kit." },
      { title: "Hand-off video", tool: "descript", how: "Record a short walkthrough of the work and trim it by editing the text.", tip: "Under 3 minutes: what you did, why, and what they do next." },
    ] },
  { slug: "podcast-from-notes", title: "Make a podcast episode from your notes", role: "Creator", minutes: 75, level: "Beginner",
    summary: "Turn notes into a script, a natural voice and a clean episode.",
    outcome: "An episode without a studio", steps: [
      { title: "Script it", tool: "claude", how: "Ask for a conversational script from your notes, about 10 minutes long.", tip: "Write it the way you talk; read it out loud before voicing.", prompt: "Turn these notes into a 10-minute conversational podcast script with a strong opening and 3 clear segments: [notes]." },
      { title: "Voice it", tool: "elevenlabs", how: "Generate the narration with one consistent voice.", tip: "Use the same voice and settings every episode." },
      { title: "Edit it", tool: "descript", how: "Remove mistakes by deleting words in the transcript and add music.", tip: "Remove filler words, then listen once at normal speed." },
      { title: "Intro music", tool: "suno", how: "Make a short intro track in your show's mood.", tip: "Keep the intro under 10 seconds." },
    ] },
  { slug: "self-hosted-ai-agent", title: "Run your own AI agent on a schedule", role: "Operations", minutes: 120, level: "Advanced",
    summary: "An agent that checks sources every morning and sends you what matters.",
    outcome: "A daily brief you never write", steps: [
      { title: "Install the builder", tool: "n8n", how: "Start n8n on your computer or a small server and create a new workflow with a schedule trigger.", tip: "Start on your own computer; move to a server once it works." },
      { title: "Add the sources", tool: "n8n", how: "Add steps that read your feeds, inbox or sheets.", tip: "Start with three sources; add more once the brief is useful." },
      { title: "Let AI judge", tool: "claude", how: "Add an AI step that keeps only what matters to you and writes it as a short brief.",
        prompt: "From these items, keep only what affects [your goal]. Write a 5-line brief, most important first.", tip: "Tell it exactly what matters to you, or it will guess." },
      { title: "Deliver it", tool: "n8n", how: "Send the brief to your email or chat every morning.", tip: "Send it at the same time every day so it becomes a habit." },
    ] },
];

export const toolById = (id: string) => TOOLS.find((t) => t.id === id);
// Every outbound tool link goes through /go/<id>: the click is logged and the affiliate link (if approved) is used.
export const toolLink = (t: Tool, src = "") => `/go/${t.id}${src ? `?src=${encodeURIComponent(src)}` : ""}`;
// Partners first, everything else in the order it already had.
export const partnersFirst = <T extends { id: string }>(list: T[], partners: string[]) =>
  [...list.filter((t) => partners.includes(t.id)), ...list.filter((t) => !partners.includes(t.id))];
export const minutes = (m: number) => (m >= 60 ? `${Math.round(m / 6) / 10} h` : `${m} min`);

// Comparisons people search for, each with its own page.
export const PAIRS: [string, string][] = [["chatgpt", "claude"], ["claude", "gemini"], ["chatgpt", "gemini"], ["chatgpt", "perplexity"],
  ["midjourney", "ideogram"], ["canva", "firefly"], ["capcut", "descript"], ["runway", "kling"], ["heygen", "synthesia"],
  ["elevenlabs", "murf"], ["claude-code", "cursor"], ["lovable", "bolt"], ["bolt", "v0"], ["replit", "lovable"],
  ["zapier", "make"], ["make", "n8n"], ["otter", "fireflies"], ["gamma", "beautiful-ai"], ["notion", "motion"], ["copilot-gh", "cursor"]];
export const pairSlug = ([a, b]: [string, string]) => `${a}-vs-${b}`;

/** The workflow a free account gets whole, prompts too, as the taste of Pro (owner 2026-12-29). */
export const FREE_FLOW = "build-an-app-with-claude-code";
