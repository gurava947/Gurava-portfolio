// The shape of what is coming, while it loads. `lines` are widths in percent. Without a `label` it is only a
// picture, for places where something else says that it is loading.
export default function Skeleton({ lines = [40, 85, 65], cards = 0, label }) {
  return (
    <div className="ui-skeleton" role={label ? "status" : undefined}>
      {label && <span className="visually-hidden">{label}</span>}
      <div className="ui-skeleton-lines" aria-hidden="true">
        {lines.map((width, index) => <i key={index} style={{ width: `${width}%` }} />)}
      </div>
      {cards > 0 && (
        <div className="ui-skeleton-cards" aria-hidden="true">
          {Array.from({ length: cards }, (_, index) => <i key={index} />)}
        </div>
      )}
    </div>
  );
}
