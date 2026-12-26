import Icon from "@portfolio/ui/Icon";
import { useSlidingPill } from "@portfolio/ui/slidingPill";
import { pageNumbers } from "../utils/catalogFilters";
import "../styles/pages.css";

// The pages of a long list: an arrow on each side and the numbers between them.
export default function Pages({ label = "Pages of projects", page, pages, previous = "Previous page", next = "Next page", onGo }) {
  const track = useSlidingPill(page);
  return (
    <nav className="lab-pagination" aria-label={label}>
      <button type="button" className="ui-round" aria-label={previous} onClick={() => onGo(page - 1)} disabled={page === 1}>
        <Icon name="left" />
      </button>
      <div className="ui-segments" ref={track}>
        {pageNumbers(page, pages).map((number) => (
          <button key={number} type="button" aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined} data-chosen={number === page} onClick={() => onGo(number)}>
            {number}
          </button>
        ))}
      </div>
      <button type="button" className="ui-round" aria-label={next} onClick={() => onGo(page + 1)} disabled={page === pages}>
        <Icon name="right" />
      </button>
    </nav>
  );
}
