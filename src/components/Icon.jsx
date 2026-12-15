// One icon set, one stroke: 24px grid, 1.5 stroke, round joins.
const PATHS = {
  menu: <><path d="M3.5 6.5h17" /><path d="M3.5 12h17" /><path d="M3.5 17.5h17" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 20.5c1.2-3.8 4.3-5.5 8-5.5s6.8 1.7 8 5.5" /></>,
  bag: <><path d="M5 8h14l-1 12.5H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />,
  close: <><path d="m6 6 12 12" /><path d="M18 6 6 18" /></>,
  chevronRight: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  chevronLeft: <path d="M14.5 5.5 8 12l6.5 6.5" />,
  chevronDown: <path d="m5.5 9.5 6.5 6.5 6.5-6.5" />,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  minus: <path d="M5 12h14" />,
  trash: <><path d="M4.5 7h15" /><path d="M9.5 7V4.5h5V7" /><path d="M6.5 7l.8 12.5h9.4L17.5 7" /></>,
  snow: <><path d="M12 3v18" /><path d="m4.2 7.5 15.6 9" /><path d="m4.2 16.5 15.6-9" /><path d="m9.5 4.5 2.5 2 2.5-2" /><path d="m9.5 19.5 2.5-2 2.5 2" /></>,
  truck: <><path d="M2.5 6.5h11v10h-11z" /><path d="M13.5 10h4l3 3.2v3.3h-7" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  cash: <><rect x="2.5" y="6" width="19" height="12" rx="1.5" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v5" /><path d="M18 9.5v5" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  pause: <><path d="M9 6v12" /><path d="M15 6v12" /></>,
  play: <path d="M8 5.5v13l10-6.5-10-6.5Z" />,
  arrowRight: <><path d="M4 12h15" /><path d="m13.5 6.5 5.5 5.5-5.5 5.5" /></>,
  home: <><path d="M4 10.5 12 4l8 6.5" /><path d="M6 9v11h12V9" /><path d="M10 20v-5.5h4V20" /></>,
  store: <><path d="M3.5 9 5 4.5h14L20.5 9" /><path d="M3.5 9h17a3 3 0 0 1-5.7 1.3A3 3 0 0 1 12 12a3 3 0 0 1-2.8-1.7A3 3 0 0 1 3.5 9Z" /><path d="M5 12v8h14v-8" /></>,
  gift: <><rect x="3.5" y="8.5" width="17" height="4" /><path d="M5 12.5v8h14v-8" /><path d="M12 8.5v12" /><path d="M12 8.5S10.5 4 8 4.5 7.5 8.5 12 8.5Zm0 0s1.5-4.5 4-4 .5 4-4 4Z" /></>,
  phone: <path d="M5 4.5h3.5l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 6.1 1.5 1.5 0 0 1 5 4.5Z" />,
  chat: <path d="M4.5 19.5 5.6 16A8 8 0 1 1 8 18.4l-3.5 1.1Z" />,
  shield: <><path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6l7-2.5Z" /><path d="m8.8 12 2.2 2.2 4.2-4.4" /></>,
  filter: <><path d="M4 7h10" /><path d="M18 7h2" /><circle cx="16" cy="7" r="2" /><path d="M4 17h2" /><path d="M10 17h10" /><circle cx="8" cy="17" r="2" /></>,
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></>,
  facebook: <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5l.5-3.5h-3V9a.5.5 0 0 1 .5-.5Z" />,
  ruler: <><rect x="2.5" y="8" width="19" height="8" rx="1" /><path d="M6.5 8v3" /><path d="M10.5 8v4" /><path d="M14.5 8v3" /><path d="M18.5 8v4" /></>,
  sparkle: <path d="M12 3.5c.6 4.2 2.3 6 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.5 5.9-2.3 6.5-6.5Z" />,
};

export default function Icon({ name, size = 22, stroke = 1.5, className, title, filled = false }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      {PATHS[name]}
    </svg>
  );
}
