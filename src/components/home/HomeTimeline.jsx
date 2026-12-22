import HomeSection from "./HomeSection";

export default function HomeTimeline({ title, items }) {
  return (
    <HomeSection id="experience" title={title}>
      <ol className="folio-timeline">
        {items.map((item) => (
          <li key={item.title} className="folio-reveal">
            <p className="folio-timeline-dates">{item.dates}</p>
            <div>
              <h3>{item.title}</h3>
              <p className="folio-timeline-place">{item.place}</p>
              <ul>
                {item.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </HomeSection>
  );
}
