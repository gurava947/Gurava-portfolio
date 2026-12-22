// The heading and spacing every home section shares.
export default function HomeSection({ id, title, note, className = "", children }) {
  return (
    <section className={`folio-section ${className}`} id={id} aria-labelledby={`${id}-title`}>
      <div className="container">
        <header className="folio-heading folio-reveal">
          <h2 id={`${id}-title`}>{title}</h2>
          {note && <p>{note}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
