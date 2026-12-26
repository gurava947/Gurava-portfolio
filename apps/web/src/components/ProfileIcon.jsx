// The small line icons of the profile card and the settings studio.
export default function ProfileIcon({ name }) {
  const common = {
    "aria-hidden": true,
    className: "profile-icon",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };
  if (name === "edit") return <svg {...common}><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></svg>;
  if (name === "plus") return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "remove") return <svg {...common}><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>;
  if (name === "save") return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
  if (name === "user") return <svg {...common}><circle cx="12" cy="8" r="3.6" /><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" /></svg>;
  if (name === "sliders") return <svg {...common}><path d="M4 7h8m4 0h4M4 17h4m4 0h8" /><circle cx="14" cy="7" r="2.2" /><circle cx="10" cy="17" r="2.2" /></svg>;
  if (name === "refresh") return <svg {...common}><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4.5V10h5.4" /></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12.5 4.2 4L19 6.5" /></svg>;
  if (name === "eye") return <svg {...common}><path d="M2.8 12S6.3 5.8 12 5.8 21.2 12 21.2 12 17.7 18.2 12 18.2 2.8 12 2.8 12Z" /><circle cx="12" cy="12" r="2.9" /></svg>;
  if (name === "close") return <svg {...common}><path d="M6 6l12 12M18 6 6 18" /></svg>;
  return <svg {...common}><path d="M14 3h7v7m-1-6-9 9M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" /></svg>;
}
