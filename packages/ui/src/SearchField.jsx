import { useId, useRef, useState } from "react";
import Icon from "./Icon";

// A search box that offers what fits while you type. Arrow keys move through the offers, Enter takes one,
// Escape closes the list and a second Escape empties the box.
export default function SearchField({ label, placeholder, value, onChange, offers = [], onPick, inputRef }) {
  const id = useId();
  const own = useRef(null);
  const input = inputRef || own;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const shown = open && value.trim() !== "" && offers.length > 0;

  const type = (next) => {
    onChange(next);
    setOpen(true);
    setActive(-1);
  };
  const pick = (offer) => {
    setOpen(false);
    setActive(-1);
    onPick(offer);
  };
  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      if (shown) setOpen(false);
      else if (value) onChange("");
      else return;
      event.preventDefault();
      event.stopPropagation();
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && offers.length > 0) {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((at) => (at < 0 && step < 0 ? offers.length - 1 : (at + step + offers.length) % offers.length));
    } else if (event.key === "Enter") {
      if (shown && active >= 0) {
        event.preventDefault();
        pick(offers[active]);
      } else {
        setOpen(false);
      }
    }
  };

  return (
    <div className="ui-search" onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}>
      <Icon name="search" />
      <input
        ref={input}
        id={`${id}-input`}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck="false"
        role="combobox"
        aria-label={label}
        aria-expanded={shown}
        aria-controls={`${id}-offers`}
        aria-autocomplete="list"
        aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(event) => type(event.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {value && (
        <button type="button" className="ui-round is-small" aria-label="Clear search" onClick={() => { onChange(""); input.current?.focus(); }}>
          <Icon name="close" size={16} />
        </button>
      )}
      <ul className="ui-search-offers" id={`${id}-offers`} role="listbox" aria-label={label} hidden={!shown}>
        {shown && offers.map((offer, index) => (
          <li
            key={offer.id}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => pick(offer)}
          >
            <span>{offer.label}</span>
            {offer.note && <small>{offer.note}</small>}
          </li>
        ))}
      </ul>
    </div>
  );
}
