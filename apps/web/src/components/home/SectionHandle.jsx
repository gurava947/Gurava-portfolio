import { useEffect, useState } from "react";

// A handle at the side of the home page: where the visitor is, and a way to any other section. The links
// are ordinary ones to the sections' own addresses. The page's scroll bar stays as it is.
export default function SectionHandle({ sections }) {
  const [current, setCurrent] = useState("");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    sections.forEach(({ id }) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav className="section-handle" aria-label="On this page">
      <span className="section-handle-line" aria-hidden="true"><i /></span>
      <ul>
        {sections.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === current ? "location" : undefined}><span>{label}</span></a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
