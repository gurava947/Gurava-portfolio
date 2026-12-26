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
