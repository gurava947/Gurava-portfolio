import HomeSection from "./HomeSection";

export default function HomeAbout({ copy }) {
  return (
    <HomeSection id="about" title={copy.title} form="wave">
      <div className="folio-about">
        <div className="folio-about-text folio-fade">
          {copy.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p className="folio-status">{copy.status}</p>
        </div>
        <div className="folio-glass folio-focus folio-reveal">
          <h3>{copy.focusTitle}</h3>
          <ul>
            {copy.focus.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </HomeSection>
  );
}
