import { RESUME_CONTENT } from "../data/resume";

// The skills a job post may name: the name shown, then a pattern for the ways people write it. A pattern
// without the "i" flag is for names that are also everyday words.
const TERMS = [
  ["React", /react(\.?js)?(?! native)/i], ["Next.js", /next\.?js/i], ["Angular", /angular(\.?js)?/i], ["Vue", /vue(\.?js)?/i], ["Svelte", /svelte/i],
  ["Redux", /redux/i], ["JavaScript", /javascript|js|es6/i], ["TypeScript", /typescript|ts/i], ["HTML", /html5?/i], ["CSS", /css3?/i],
  ["Sass", /sass|scss/i], ["Tailwind CSS", /tailwind( ?css)?/i], ["Bootstrap", /bootstrap/i], ["D3", /d3(\.?js)?/i], ["Vite", /vite/i], ["Webpack", /webpack/i],
  ["React Native", /react native/i], ["Flutter", /flutter/i],
  ["Node.js", /node(\.?js)?/i], ["Express.js", /express\.?js|Express/], ["NestJS", /nest\.?js/i], ["REST APIs", /REST(ful)?|restful|[Ww]eb APIs?/],
  ["GraphQL", /graphql/i], ["Socket.IO", /socket\.?io|websockets?/i], ["WebRTC", /webrtc/i], ["Python", /python/i], ["Django", /django/i], ["Flask", /flask/i], ["FastAPI", /fastapi/i],
  ["Java", /java/i], ["Spring Boot", /spring ?boot/i], ["Go", /golang/i], ["PHP", /php/i], ["Laravel", /laravel/i], ["Ruby on Rails", /ruby on rails|ruby/i], ["C#", /c#/i], ["C++", /c\+\+/i], [".NET", /\.net/i],
  ["SQL", /sql/i], ["PostgreSQL", /postgres(ql)?/i], ["MySQL", /mysql/i], ["SQLite", /sqlite/i], ["MongoDB", /mongo(db)?/i], ["Redis", /redis/i], ["Supabase", /supabase/i], ["Firebase", /firebase/i], ["Prisma", /prisma/i],
  ["Row-Level Security", /row[- ]level security|rls/i], ["Git", /git|github/i], ["GitHub Actions", /github actions/i], ["CI/CD", /ci ?\/ ?cd/i], ["Jenkins", /jenkins/i],
  ["Docker", /docker/i], ["Kubernetes", /kubernetes|k8s/i], ["Nginx", /nginx/i], ["Linux", /linux/i], ["AWS", /aws|amazon web services/i], ["Azure", /azure/i], ["Google Cloud", /google cloud|gcp/i], ["Vercel", /vercel/i],
  ["API testing", /api testing|postman/i], ["Jest", /jest/i], ["Cypress", /cypress/i], ["Figma", /figma/i], ["WebAssembly", /webassembly|wasm/i], ["Pyodide", /pyodide/i],
].map(([name, words]) => [name, new RegExp(`(?<![\\w+#.])(?:${words.source})(?![\\w+#])`, words.flags)]);

export function termsIn(text) {
  return TERMS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

const isLearning = (skill) => /\(learning\)/i.test(skill);
const known = [...RESUME_CONTENT.skills, ...RESUME_CONTENT.projects.flatMap(({ technologies }) => technologies)];
const HAVE = new Set(termsIn(known.filter((skill) => !isLearning(skill)).join(", ")));
const LEARNING = new Set(termsIn(known.filter(isLearning).join(", ")));

// What a job post asks for, next to what the resume says. Only names are compared, so it cannot judge how
// well someone knows a thing.
export function matchJob(text) {
  const asked = termsIn(text);
  return {
    asked: asked.length,
    have: asked.filter((term) => HAVE.has(term)),
    learning: asked.filter((term) => !HAVE.has(term) && LEARNING.has(term)),
    missing: asked.filter((term) => !HAVE.has(term) && !LEARNING.has(term)),
  };
}
