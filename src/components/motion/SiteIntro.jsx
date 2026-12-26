// The opening: a line of light grows while the count runs to 100, then the dark opens at that line like
// two doors. It is written
// into the prerendered home page rather than rendered by React, so it is over by the time the scripts
// have loaded. src/boot.js decides whether it plays: once per visit, and never when the device asks for
// less motion. Without that script it stays hidden.
export default function SiteIntro({ name }) {
  return (
    <div className="site-intro" aria-hidden="true">
      <i />
      <i />
      <em />
      <p><b /> <span>{name}</span></p>
    </div>
  );
}
