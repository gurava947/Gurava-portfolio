// The facts that the home page and the resume (resume.js) share. The home page loads this file and not the
// whole resume.
export const CAREER = {
  name: "Guravaiah Kukka",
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
