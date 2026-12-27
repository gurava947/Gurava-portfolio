export const RESUME_CONTENT = {
  name: "Guravaiah (Gurava k) Kukka",
  headline: "MERN Stack Developer Intern | Open to Full-Stack Engineer Roles",
  summary: "MERN Stack Developer Intern at NxtWave focused on building responsive web applications and practical developer tools. Works with React.js, TypeScript, Node.js, Express.js, REST APIs, HTML/CSS, Git/GitHub, API testing, and Vercel. Recent project work also includes Pyodide, Socket.IO, Redis, and WebRTC.",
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
  projects: [
    {
      title: "Practice.folio - Web Projects & Python Practice Portfolio",
      description: "A live React/Vite catalog of Python practice, responsive builds, and static web projects, with runnable previews and course certificates.",
      technologies: ["React", "Vite"],
      links: [
        { label: "Live demo", url: "https://guravaportfolio.vercel.app/" },
        { label: "Source code", url: "https://github.com/gurava947/Gurava-portfolio" },
      ],
    },
    {
      title: "Python & JavaScript Coding Playground",
      description: "A browser coding playground with Python 3.10 via Pyodide and sandboxed JavaScript, test cases, live diagnostics, autosave, and submission tracking.",
      technologies: ["Python 3.10", "Pyodide", "JavaScript"],
      links: [
        { label: "Live demo", url: "https://python-playground-chi.vercel.app/" },
      ],
    },
    {
      title: "InChat - Real-Time Messaging App",
      description: "A real-time messaging app with chats, groups, media, voice notes, stories, and voice and video calls.",
      technologies: ["React/Vite", "TypeScript", "Node.js/Express", "PostgreSQL", "Supabase", "WebRTC"],
      links: [
        { label: "Live demo", url: "https://barth-in-chat-app.vercel.app/" },
      ],
    },
    {
      title: "AI-Powered Digital Card Wallet - Prototype",
      dates: "July 2026 - Present",
      description: "AI-powered digital-card-management prototype.",
      technologies: ["React", "TypeScript", "Tailwind CSS"],
      links: [
        { label: "Live demo", url: "https://card-wallet-ai.vercel.app/" },
      ],
    },
    {
      title: "Certificate Management System - Demo Prototype",
      description: "A full-stack certificate management prototype focused on certificate records, search, and validation.",
      technologies: ["React", "TypeScript", "Supabase"],
      links: [
        { label: "Live demo", url: "https://certifacte-chi.vercel.app/" },
      ],
    },
    {
      title: "Good Hands Candidate Information System",
      description: "A responsive candidate-information and onboarding prototype for facility-management workflows.",
      technologies: ["React", "TypeScript", "Tailwind CSS"],
      links: [
        { label: "Live demo", url: "https://good-hands-candidate-information-sy.vercel.app/" },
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
