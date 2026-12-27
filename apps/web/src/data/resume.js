export const RESUME_CONTENT = {
  name: "Guravaiah Kukka",
  // The line under the name on the PDF. Job sites compare it with the title of the job.
  title: "MERN Stack Developer",
  headline: "MERN Stack Developer Intern | Open to Full-Stack Engineer Roles",
  summary: "MERN stack developer intern at NxtWave who builds web applications from the React.js interface to the PostgreSQL database. Built and deployed a real-time messaging app with voice and video calls, a certificate management system and a Python and JavaScript playground that runs in the browser. Works with TypeScript, Node.js, Express.js, REST APIs, SQL, Docker and GitHub Actions.",
  skills: [
    "React.js",
    "TypeScript",
    "Node.js",
    "Express.js",
    "REST APIs",
    "HTML/CSS",
    "Git/GitHub",
    "API testing",
    "Vercel",
    "Python",
    "Pyodide",
    "JavaScript",
    "Socket.IO",
    "Redis",
    "WebRTC",
    "Next.js (App Router)",
    "Supabase",
    "PostgreSQL",
    "SQL",
    "Row-Level Security (RLS)",
    "Docker",
    "Kubernetes",
    "Nginx",
    "CI/CD",
    "GitHub Actions",
    "Supabase Auth",
    "MongoDB (learning)",
  ],
  // The same skills, grouped for the home page. resume.test.js keeps the two lists in step.
  skillGroups: [
    { label: "Frontend", skills: ["React.js", "TypeScript", "JavaScript", "HTML/CSS", "Next.js (App Router)"] },
    { label: "Backend", skills: ["Node.js", "Express.js", "REST APIs", "Socket.IO", "WebRTC", "Python", "Pyodide"] },
    { label: "Data", skills: ["SQL", "PostgreSQL", "Supabase", "Supabase Auth", "Row-Level Security (RLS)", "Redis", "MongoDB (learning)"] },
    { label: "Tools and delivery", skills: ["Git/GitHub", "API testing", "GitHub Actions", "CI/CD", "Docker", "Kubernetes", "Nginx", "Vercel"] },
  ],
  experience: {
    title: "MERN Stack Developer Intern",
    company: "NxtWave",
    location: "Hyderabad, Telangana, India",
    workMode: "Hybrid",
    dates: "December 2024 - Present",
    highlights: [
      "Building responsive web applications using HTML5, CSS3, JavaScript, and React.js.",
      "Gaining hands-on experience in full-stack web development and practical developer tools.",
    ],
  },
  // The first three are the ones on the one-page PDF. `points` say what was built, and come from the README
  // of each project.
  projects: [
    {
      title: "InChat - Real-Time Messaging App",
      description: "A messaging app with chats, groups, media, voice notes, stories, and voice and video calls.",
      points: [
        "Built one-to-one and group chats, media sharing, stories, and voice and video calls over WebRTC.",
        "Deployed an Express.js API on PostgreSQL with private media storage and live updates through Supabase Realtime.",
        "Added two-step sign-in and a list of signed-in devices.",
      ],
      technologies: ["React.js", "TypeScript", "Node.js", "Express.js", "PostgreSQL", "Supabase", "WebRTC", "Socket.IO"],
      links: [
        { label: "Live demo", url: "https://barth-in-chat-app.vercel.app/" },
        { label: "Source code", url: "https://github.com/gurava947/BarthInChatApp" },
      ],
    },
    {
      title: "Certificate Management System - Prototype",
      description: "An editor for creating certificates, publishing them and checking them with a QR code.",
      points: [
        "Built an editor that creates certificates, publishes them and lets anyone look one up with a QR code.",
        "Stored records in PostgreSQL behind Row-Level Security, with a log of each publish and revoke.",
      ],
      technologies: ["React.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS"],
      links: [
        { label: "Live demo", url: "https://certifacte-chi.vercel.app/" },
        { label: "Source code", url: "https://github.com/gurava947/certifacte" },
      ],
    },
    {
      title: "Python and JavaScript Coding Playground",
      description: "A code editor that runs and tests Python 3.10 and JavaScript in the browser.",
      points: [
        "Ran Python 3.10 in the browser through WebAssembly, and JavaScript in an isolated frame.",
        "Added test cases, live error checks, autosave and a history of the last 50 submissions.",
      ],
      technologies: ["React.js", "TypeScript", "Python", "Pyodide", "Express.js"],
      links: [
        { label: "Live demo", url: "https://python-playground-chi.vercel.app/" },
        { label: "Source code", url: "https://github.com/gurava947/python-playground" },
      ],
    },
    {
      title: "Good Hands Candidate Information System - Prototype",
      description: "A joining form for facility-management staff, with a signature, a printed copy and a list of records.",
      points: [
        "Built a joining form with a signature pad, a print preview and drafts that save by themselves.",
        "Added a searchable list of records, shown as a table or as cards.",
      ],
      technologies: ["React.js", "TypeScript", "Tailwind CSS", "Vite"],
      links: [
        { label: "Live demo", url: "https://good-hands-candidate-information-sy.vercel.app/" },
      ],
    },
    {
      title: "Digital Card Wallet - Prototype",
      dates: "July 2026 - Present",
      description: "A wallet that keeps ID, bank and other cards in one place, with their numbers masked.",
      points: [
        "Built a wallet for ID, bank and other cards, with masked numbers and a QR code for each card.",
        "Added favourites, an archive and charts of the cards in the wallet.",
      ],
      technologies: ["React.js", "TypeScript", "Tailwind CSS", "D3"],
      links: [
        { label: "Live demo", url: "https://card-wallet-ai.vercel.app/" },
      ],
    },
    {
      title: "Practice.folio - This Portfolio",
      description: "A searchable library of practice builds that run in the page, with course certificates.",
      points: [
        "Built a searchable library of Python, responsive and static web projects that run in the page.",
        "Set speed limits, tests and a security audit that run on every pull request.",
      ],
      technologies: ["React.js", "Vite", "Express.js", "SQLite", "GitHub Actions"],
      links: [
        { label: "Live demo", url: "https://guravaportfolio.vercel.app/" },
        { label: "Source code", url: "https://github.com/gurava947/Gurava-portfolio" },
      ],
    },
  ],
  education: [
    {
      qualification: "Bachelor of Computer Applications (BCA)",
      focus: "Computer Programming, Specific Applications",
      institution: "Dr. R.C. Reddy Degree College",
      dates: "August 2021 - 2026",
    },
    {
      qualification: "Intermediate",
      focus: "MPC (Mathematics, Physics, Chemistry)",
      institution: "Sri Srinivasa Junior College",
      dates: "April 2017 - April 2020",
    },
  ],
};
