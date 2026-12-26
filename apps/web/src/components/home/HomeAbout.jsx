import HomeSection from "./HomeSection";

// Each word knows its place in the text, so the stylesheet can light them one after another as the page
// scrolls. They are ordinary words in an ordinary paragraph for reading, copying and searching.
function LitText({ paragraphs }) {
  const words = paragraphs.map((paragraph) => paragraph.split(" "));
  const total = words.reduce((sum, list) => sum + list.length, 0);
  let place = 0;
  return words.map((list, index) => (
    <p key={paragraphs[index]}>
      {list.map((word) => {
        place += 1;
        return <span key={place} className="lit-word" style={{ "--at": (place / total).toFixed(3) }}>{word} </span>;
      })}
    </p>
  ));
}

export default function HomeAbout({ copy }) {
  return (
    <HomeSection id="about" title={copy.title} form="hourglass">
      <div className="folio-glass folio-about folio-zoom">
        <div className="folio-about-text">
          <LitText paragraphs={copy.paragraphs} />
          <p className="folio-status">{copy.status}</p>
        </div>
        <div className="folio-focus folio-reveal">
          <h3>{copy.focusTitle}</h3>
          <ul>
            {copy.focus.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </HomeSection>
  );
}
