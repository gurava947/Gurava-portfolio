// The three shelves as discs of light, one light for each project. A disc's area is its number of
// projects. The lights themselves are drawn by motion/ProjectLights.jsx, so without them this is left out
// and the folder cards below say the same.
export default function LibraryMap({ copy, collections, onNavigate }) {
  return (
    <div className="library-map">
      <p className="library-map-note"><strong>{copy.title}</strong> {copy.note}</p>
      <div className="library-map-discs" data-lights="groups">
        {collections.map((collection) => {
          const href = `/projects?collection=${collection.id}`;
          return (
            <div key={collection.id} className="library-disc" data-size={collection.count >= 100 ? "large" : "small"}>
              <span className="library-disc-lights" data-lights-slot={collection.id} aria-hidden="true" />
              <a href={href} onClick={(event) => onNavigate(event, href)}>
                <strong>{collection.count}</strong> {collection.label}
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
