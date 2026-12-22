const COLUMNS = 5;

// The opening: five panels, a count to 100, then the panels lift away one after another. It is written
// into the prerendered home page rather than rendered by React, so it is over by the time the scripts
// have loaded. src/boot.js decides whether it plays: once per visit, and never when the device asks for
// less motion. Without that script it stays hidden.
export default function SiteIntro({ name }) {
  return (
    <div className="site-intro" aria-hidden="true">
      {Array.from({ length: COLUMNS }, (_, index) => <i key={index} style={{ "--column": index }} />)}
      <p><b /> <span>{name}</span></p>
    </div>
  );
}
