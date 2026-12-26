import SplitWords from "@portfolio/ui/SplitWords";

// The heading and spacing every home section shares. `form` is the shape the 3D scene takes while the
// section is on screen.
export default function HomeSection({ id, title, note, form = "core", className = "", lead = null, children }) {
  return (
    <section
      className={`folio-section ${className}`}
      id={id}
      aria-labelledby={`${id}-title`}
      data-three3d-surface="projects"
      data-three3d-form={form}
    >
      {lead}
      <div className="container">
        <header className="folio-heading">
          <h2 id={`${id}-title`}><SplitWords text={title} /></h2>
          {note && <p className="folio-fade">{note}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
