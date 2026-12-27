import { RESUME_CONTENT } from "./resume";

// Everything the home page says about Guravaiah lives here, in data/resume.js (experience, education,
// skills) and in catalog/source/site.json (email and profile links). Components hold no personal text.
// Project facts come from each repository's README, so check that README before changing a claim.

const GITHUB = "https://github.com/gurava947";

export const PORTFOLIO = {
  // What search engines and link previews show for the home page.
  page: {
    title: "Guravaiah Kukka — MERN Stack Developer",
    description: "Guravaiah Kukka, MERN Stack Developer Intern at NxtWave. Live apps, experience, skills, projects and certificates.",
  },
  // The handle at the side of the home page: the id of a section and its name.
  sections: [
    { id: "stack", label: "App layers" },
    { id: "about", label: "About me" },
    { id: "projects", label: "Projects" },
    { id: "skills", label: "Skills" },
    { id: "experience", label: "Experience" },
    { id: "achievements", label: "Course results" },
    { id: "collections", label: "Library" },
    { id: "featured", label: "First look" },
    { id: "contact", label: "Contact" },
  ],
  hero: {
    role: "MERN Stack Developer Intern at NxtWave",
    name: ["Guravaiah", "Kukka"],
    statement: "I build web apps end to end, from the React screen to the database behind it.",
    // The line that types itself. Each phrase describes a project further down the page.
    typedLabel: "Recently built:",
    typed: [
      "a messaging app with live calls",
      "certificates you can check by QR code",
      "a Python editor that runs in the browser",
    ],
    // Shown when the lights write the name.
    lightsHint: "{count} lights, one for each project. Tap one to open it.",
    primaryAction: "See my projects",
    resumeAction: "Resume",
    // The numbers themselves are counted from the catalogue, never typed in.
    stats: [
      { id: "builds", label: "practice builds in the library" },
      { id: "live", label: "apps with a live demo" },
      { id: "certificates", label: "course certificates" },
    ],
    flowTitle: "Choose an app",
  },

  stackTitle: "Every layer of an app",
  stackNote: "What I use from the screen down to the server, and where I used it.",
  // Top layer first. `project` must match a title in `projects` below, and `form` is the 3D shape.
  stack: [
    {
      id: "interface",
      form: "brackets",
      label: "Interface",
      tools: ["React", "TypeScript", "CSS"],
      detail: "Responsive screens for desktop and phone, with light and dark themes.",
      project: "InChat",
    },
    {
      id: "api",
      form: "cube",
      label: "API",
      tools: ["Node.js", "Express"],
      detail: "The server checks the sign-in on every request and limits how often one address can ask.",
      project: "InChat",
    },
    {
      id: "realtime",
      form: "bubble",
      label: "Real time",
      tools: ["Supabase Realtime", "WebRTC", "Socket.IO"],
      detail: "Live messages, and calls that go from device to device.",
      project: "InChat",
    },
    {
      id: "data",
      form: "database",
      label: "Data",
      tools: ["PostgreSQL", "Supabase"],
      detail: "Certificate records protected by Row Level Security, with a log of each publish and revoke.",
      project: "Certificate Management System",
    },
    {
      id: "delivery",
      form: "infinity",
      label: "Delivery",
      tools: ["Docker", "GitHub Actions", "Vercel"],
      detail: "A pipeline builds and tests each change, and Docker runs the whole app on one server.",
      project: "InChat",
    },
  ],

  about: {
    title: "About me",
    paragraphs: [
      "I am a MERN stack developer intern at NxtWave in Hyderabad. I work on responsive web applications and practical developer tools.",
      "My own projects are where I go deeper: real-time messaging, sign-in and access rules, running code in the browser, and automated deployment.",
    ],
    focusTitle: "What I am working on now",
    focus: [
      "Full-stack applications with clear boundaries between interface, API and data",
      "Accessibility, error handling, testing and deployment",
      "Python and AI features that solve a specific problem",
    ],
    status: "Open to full-stack engineer roles",
  },

  projectsTitle: "Projects",
  projectsNote: "Each one is live now. Open it, or see how it works.",
  projectHowAction: "How it works",
  projectHowTitle: "How {title} works",
  // `art` picks the drawing in components/home/ProjectArt.jsx: chat, certificate,
  // code, form, wallet or library. Only projects that are live belong here. `source` is left out when the
  // code is not public.
  projects: [
    {
      art: "chat",
      title: "InChat",
      summary: "A messaging app with chats, groups, voice and video calls, posts and stories.",
      flow: [
        { name: "React app", note: "Chats, calls, posts and stories. It can be installed on a phone." },
        { name: "Express API", note: "Checks the sign-in on every request." },
        { name: "PostgreSQL", note: "Keeps accounts, messages and groups. Photos and videos go to private S3 storage." },
        { name: "Supabase Realtime", note: "Brings new messages and calls to the other person straight away." },
      ],
      points: [
        "Calls go from device to device over WebRTC.",
        "Photos and videos stay in private storage and open through links that expire.",
        "Two-step sign-in, and a list of signed-in devices.",
      ],
      tools: ["React", "TypeScript", "Express", "PostgreSQL", "Supabase", "WebRTC"],
      live: "https://barth-in-chat-app.vercel.app",
      source: `${GITHUB}/BarthInChatApp`,
    },
    {
      art: "certificate",
      title: "Certificate Management System",
      short: "Certificates",
      status: "Prototype, uses sample data",
      summary: "An editor for creating certificates, publishing them and checking them with a QR code.",
      flow: [
        { name: "React editor", note: "Create a certificate and publish it." },
        { name: "Supabase Auth", note: "Signs the editor in." },
        { name: "Edge Function", note: "Signs the record on the server, so the key never reaches the browser." },
        { name: "PostgreSQL", note: "Stores it behind Row Level Security and logs each publish and revoke." },
      ],
      points: [
        "Anyone can scan the QR code to look up a published certificate.",
        "Records are signed on the server, so the signing key never reaches the browser.",
        "A certificate can be active, revoked or expired.",
      ],
      tools: ["React", "TypeScript", "Supabase", "PostgreSQL", "Row Level Security"],
      live: "https://certifacte-chi.vercel.app",
      source: `${GITHUB}/certifacte`,
    },
    {
      art: "code",
      title: "Coding Playground",
      short: "Playground",
      summary: "Write, run and test Python 3.10 and JavaScript in the browser, with nothing to install.",
      flow: [
        { name: "Code editor", note: "Write Python 3.10 or JavaScript. It saves as you go." },
        { name: "Pyodide or JS sandbox", note: "Python runs through WebAssembly. JavaScript runs in an isolated frame." },
        { name: "Test cases", note: "Your own cases check the output." },
        { name: "Submission history", note: "The last 50 submissions can be restored." },
      ],
      points: [
        "Python runs through WebAssembly. JavaScript runs in an isolated frame.",
        "Code and test cases save automatically.",
        "The last 50 submissions can be restored.",
      ],
      tools: ["React", "TypeScript", "Pyodide", "Express"],
      live: "https://python-playground-chi.vercel.app",
      source: `${GITHUB}/python-playground`,
    },
    {
      art: "form",
      title: "Good Hands Candidate Information System",
      short: "Good Hands",
      status: "Prototype, uses sample data",
      summary: "A joining form for facility-management staff, with a signature, a printed copy and a list of records.",
      flow: [
        { name: "Candidate form", note: "Personal, family, work and contact details. The draft saves in the browser." },
        { name: "Signature pad", note: "The candidate signs on the screen." },
        { name: "Print preview", note: "Lays the record out for paper." },
        { name: "Records", note: "Search by name, employee number or qualification." },
      ],
      points: [
        "An unfinished form is still there after the page is closed.",
        "Records can be shown as a table or as cards.",
        "Everything stays in the visitor's own browser.",
      ],
      tools: ["React", "TypeScript", "Tailwind CSS", "Vite"],
      live: "https://good-hands-candidate-information-sy.vercel.app",
    },
    {
      art: "wallet",
      title: "Digital Card Wallet",
      short: "Card Wallet",
      status: "Prototype, uses sample cards",
      summary: "A wallet that keeps ID, bank and other cards in one place, with their numbers masked.",
      flow: [
        { name: "Card form", note: "Add a card, or change one that is there." },
        { name: "Browser storage", note: "The cards are kept in the visitor's own browser." },
        { name: "Masked cards", note: "Only the last four digits of a number show." },
        { name: "Dashboard", note: "Charts of the cards in the wallet." },
      ],
      points: [
        "Cards can be marked as favourites or put in the archive.",
        "Each card can carry a QR code.",
        "Reading a card from a photo is written, but not connected in the live demo.",
      ],
      tools: ["React", "TypeScript", "Tailwind CSS", "D3"],
      live: "https://card-wallet-ai.vercel.app",
    },
    {
      art: "library",
      title: "Practice.folio",
      status: "This website",
      summary: "The site you are on, with a searchable library of my practice builds that run in the page.",
      flow: [
        { name: "Project sources", note: "My practice builds, each in its own folder." },
        { name: "Catalogue build", note: "Turns them into short summaries and full records." },
        { name: "Static data", note: "The list loads only the summaries." },
        { name: "React app", note: "Loads the full record when a project opens, and runs it in the page." },
      ],
      points: [
        "Only short summaries load for the list. Full details load when a project opens.",
        "Speed limits and a security audit run on every pull request.",
        "Python exercises have their own automated tests.",
      ],
      tools: ["React", "Vite", "Express", "SQLite", "GitHub Actions"],
      source: `${GITHUB}/Gurava-portfolio`,
    },
  ],

  repositoriesTitle: "More on GitHub",
  repositories: [
    { name: "App", summary: "InChat for two accounts on one computer, with SQLite", language: "TypeScript", url: `${GITHUB}/App` },
    { name: "responsive-portfolio", summary: "Responsive design builds, exported as a static site", language: "JavaScript", url: `${GITHUB}/responsive-portfolio` },
    { name: "static-portfolio", summary: "Static web design builds", language: "JavaScript", url: `${GITHUB}/static-portfolio` },
  ],
  repositoriesAction: "All repositories",

  skillsTitle: "Skills",
  skillsNote: "Grouped by where they sit in an app, with the projects that use them.",
  skillsGlobeHint: "Drag the globe, or tap a skill to find its group.",
  skillEvidence: {
    Frontend: ["InChat", "Coding Playground", "Practice.folio"],
    Backend: ["InChat", "Coding Playground"],
    Data: ["Certificate Management System", "InChat"],
    "Tools and delivery": ["InChat", "Practice.folio"],
  },
  skillGroups: RESUME_CONTENT.skillGroups,

  timelineTitle: "Experience and education",
  timeline: [
    {
      kind: "Work",
      title: RESUME_CONTENT.experience.title,
      place: `${RESUME_CONTENT.experience.company}, ${RESUME_CONTENT.experience.location}`,
      dates: RESUME_CONTENT.experience.dates,
      points: RESUME_CONTENT.experience.highlights,
    },
    ...RESUME_CONTENT.education.map((item) => ({
      kind: "Education",
      title: item.qualification,
      place: item.institution,
      dates: item.dates,
      points: [item.focus],
    })),
  ],

  achievementsTitle: "Course results",
  achievementsNote: "Exam scores from my NxtWave Intensive certificates. Open one to see the certificate.",
  achievementsAction: "All certificates",

  library: {
    title: "The whole library, one light each",
    note: "Tap a light to open its project, or pick a shelf.",
  },

  game: {
    title: "Take a break: knock my name down",
    note: "Every brick is one of the {count} projects. Hit one to see which.",
    start: "Start the game",
    again: "Play again",
    pause: "Pause",
    resume: "Carry on",
    stop: "Stop",
    help: "Slide your finger or mouse to move. On a keyboard, use the left and right arrow keys, and Space to pause.",
    hit: "{hit} of {count}. Last one: {title}",
    won: "All {count} down. Well played.",
    lost: "{hit} of {count} down. Another go?",
  },

  contact: {
    callout: "Let's build",
    title: "Hiring for a full-stack role?",
    text: "Email is the quickest way to reach me. I am also happy to talk about code reviews and working together.",
    place: { name: "Hyderabad", timeZone: "Asia/Kolkata" },
    writeAction: "Write to me",
    copyAction: "Copy email address",
    copied: "Email address copied",
    copyFailed: "Could not copy. Select the address above instead.",
  },
};
