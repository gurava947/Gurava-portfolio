// The site's line icons, drawn on a 24 by 24 grid in the colour of the text around them.
const PATHS = {
  home: <><path d="m4 11 8-7 8 7" /><path d="M6 9.5V20h12V9.5M10 20v-5.5h4V20" /></>,
  projects: <><rect x="3.4" y="3.4" width="7.2" height="7.2" rx="2" /><rect x="13.4" y="3.4" width="7.2" height="7.2" rx="2" /><rect x="3.4" y="13.4" width="7.2" height="7.2" rx="2" /><rect x="13.4" y="13.4" width="7.2" height="7.2" rx="2" /></>,
  certificate: <><circle cx="12" cy="9" r="5.2" /><path d="m9.1 13.7-1.4 6.1 4.3-2.5 4.3 2.5-1.4-6.1" /></>,
  resume: <><path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z" /><path d="M14 3.8v4h4M9 12h6m-6 3.5h6" /></>,
  settings: <><path d="M4 6h10m4 0h2M4 12h3m4 0h9M4 18h8m4 0h4" /><circle cx="16" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="14" cy="18" r="2" /></>,
  sun: <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.4v2.2m0 14.8v2.2M2.4 12h2.2m14.8 0h2.2M5.2 5.2l1.6 1.6m10.4 10.4 1.6 1.6M5.2 18.8l1.6-1.6m10.4-10.4 1.6-1.6" /></>,
  moon: <path d="M20.6 14.4A8.6 8.6 0 0 1 9.6 3.4a8.7 8.7 0 1 0 11 11Z" />,
  mail: <><rect x="3" y="5.2" width="18" height="13.6" rx="2.6" /><path d="m3.6 7.2 7.3 5.3a2 2 0 0 0 2.2 0l7.3-5.3" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.6 15.6 4.6 4.6" /></>,
  filter: <path d="M4 7h16M7.5 12h9M10.5 17h3" />,
  menu: <path d="M4 8.5h16M4 15.5h11" />,
  call: <path d="M6.2 3.8h3l1.5 4-2 1.6a12 12 0 0 0 5.9 5.9l1.6-2 4 1.5v3a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.2 6a2 2 0 0 1 2-2.2Z" />,
  link: <><path d="M10 14a4 4 0 0 0 5.8.2l3-3a4 4 0 0 0-5.7-5.7l-1.3 1.3" /><path d="M14 10a4 4 0 0 0-5.8-.2l-3 3a4 4 0 0 0 5.7 5.7l1.3-1.3" /></>,
  minus: <path d="M6 12h12" />,
  plus: <path d="M12 5.5v13M5.5 12h13" />,
  edit: <><path d="M4.5 19.5 5.6 15 16.2 4.4a1.6 1.6 0 0 1 2.3 0l1.1 1.1a1.6 1.6 0 0 1 0 2.3L9 18.4l-4.5 1.1Z" /><path d="m14.4 6.2 3.4 3.4" /></>,
  close: <path d="m6.5 6.5 11 11m0-11-11 11" />,
  check: <path d="m5 12.6 4.6 4.6L19.2 7.4" />,
  alert: <><path d="M12 7.2v6.2" /><path d="M12 17h.01" /><circle cx="12" cy="12" r="9" /></>,
  left: <path d="M19 12H5.5m5.8-6-6 6 6 6" />,
  right: <path d="M5 12h13.5m-5.8-6 6 6-6 6" />,
  up: <path d="M12 19V5.5m-6 5.8 6-6 6 6" />,
  out: <path d="M7 17 17 7M8.6 7H17v8.4" />,
  down: <path d="m6 9.5 6 6 6-6" />,
  play: <path d="M8 5.6v12.8L18.4 12 8 5.6Z" />,
  pause: <path d="M9 6v12m6-12v12" />,
  designs: <><path d="M12 3.2 14 9l5.8 2-5.8 2-2 5.8-2-5.8-5.8-2L10 9l2-5.8Z" /><path d="M19 16.6v4m-2-2h4" /></>,
  palette: <><path d="M12 3.4a8.6 8.6 0 1 0 0 17.2c1.6 0 2-1.1 1.4-2.3-.7-1.4.2-2.9 1.8-2.9h2.2a3.4 3.4 0 0 0 3.4-3.5c0-4.8-4-8.5-8.8-8.5Z" /><path d="M7.6 11.4h.01M10.4 7.6h.01M15 7.8h.01" /></>,
  light: <><path d="M12 3.2 20 7.6v8.8l-8 4.4-8-4.4V7.6l8-4.4Z" /><path d="m4.4 7.8 7.6 4.3 7.6-4.3M12 12.1v8.3" /></>,
  motion: <><path d="M3.4 8h9.4a2.6 2.6 0 1 0-2.6-2.7" /><path d="M3.4 12h14.4a2.7 2.7 0 1 1-2.7 2.8" /><path d="M3.4 16h7.4a2.2 2.2 0 1 1-2.2 2.3" /></>,
  type: <path d="M4.4 7V4.8h15.2V7M12 4.8v14.4m-2.8 0h5.6" />,
  cards: <><rect x="3.4" y="7.4" width="12.4" height="13" rx="2.4" /><path d="M8 4.2h9.4a3 3 0 0 1 3 3v9" /></>,
  shelves: <path d="M4 4.5v15m16-15v15M4 10h16M4 17.5h16M8 10V6.6m3.4 3.4V5.4m4 12.1v-4.2m-3.4 4.2v-3" />,
  pages: <><rect x="3.4" y="4" width="17.2" height="16" rx="2.4" /><path d="M3.4 9h17.2M10 9v11" /></>,
  loading: <path d="M12 3.4v3.4m0 10.4v3.4M3.4 12h3.4m10.4 0h3.4M5.9 5.9l2.4 2.4m7.4 7.4 2.4 2.4M5.9 18.1l2.4-2.4" />,
  shuffle: <path d="M3.4 7h3.2c4.6 0 6 10 10.6 10h3m-2.8-2.8L20.6 17l-2.8 2.8M3.4 17h3.2c1.6 0 2.8-1.2 3.8-2.8M13 9.8C14 8.2 15.4 7 17.2 7h3m-2.8-2.8L20.6 7l-2.8 2.8" />,
  copy: <><rect x="8.4" y="8.4" width="12" height="12" rx="2.4" /><path d="M15.6 8.4V6a2.4 2.4 0 0 0-2.4-2.4H6A2.4 2.4 0 0 0 3.6 6v7.2A2.4 2.4 0 0 0 6 15.6h2.4" /></>,
  undo: <path d="M8.6 5 4.4 9.2l4.2 4.2M4.8 9.2h9.4a5 5 0 0 1 0 10H9.6" />,
  redo: <path d="m15.4 5 4.2 4.2-4.2 4.2M19.2 9.2H9.8a5 5 0 0 0 0 10h4.6" />,
};

export default function Icon({ name, size = 20, className }) {
  return (
    <svg
      className={className ? `ui-icon ${className}` : "ui-icon"}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}
