// The three shelves as discs of light over water, one light for each project, so a disc's area is its
// number of projects. Choosing a disc opens the folder of that shelf below. The lights themselves are
// drawn by motion/ProjectLights.jsx, so without them this is left out and the folders say the same.
export default function LibraryMap({ copy, collections, chosen, onChoose }) {
  return (
    <div className="library-map">
      <p className="library-map-note"><strong>{copy.title}</strong> {copy.note}</p>
      <div className="library-map-discs" data-lights="groups">
        {collections.map((collection) => (
          <div key={collection.id} className="library-disc" data-size={collection.count >= 100 ? "large" : "small"}>
            <span className="library-disc-lights" data-lights-slot={collection.id} aria-hidden="true" />
            <button type="button" className="ui-button" aria-pressed={chosen === collection.id} onClick={() => onChoose(collection.id)}>
              <strong>{collection.count}</strong> {collection.label}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
