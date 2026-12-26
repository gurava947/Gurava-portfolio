import HomeSection from "./HomeSection";

export default function HomeTimeline({ title, items }) {
  return (
    <HomeSection id="experience" title={title} form="helix">
      <div className="folio-timeline-frame">
      <i className="timeline-thread" data-lights="thread" aria-hidden="true" />
      <ol className="folio-timeline">
        {items.map((item) => (
          <li key={item.title}>
            <p className="folio-timeline-dates folio-fade">{item.dates}</p>
            <div className="folio-glass folio-slide folio-timeline-card">
              <h3>{item.title}</h3>
              <p className="folio-timeline-place">{item.place}</p>
              <ul>
                {item.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      </div>
    </HomeSection>
  );
}
