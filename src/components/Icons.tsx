type P = { size?: number };
const S = (size = 18) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const });


export const IconArrow = ({ size }: P) => (
  <svg {...S(size)}><path d="M5 12h14m-6-5 5 5-5 5" /></svg>
);
export const IconSearch = ({ size }: P) => (
  <svg {...S(size)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const IconCheck = ({ size = 16 }: P) => (
  <svg {...S(size)}><path d="m5 12 4 4 10-9" /></svg>
);
export const IconShield = ({ size }: P) => (
  <svg {...S(size)}><path d="M12 3 20 6v5c0 5.5-3.5 8.5-8 10-4.5-1.5-8-4.5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-5" /></svg>
);
export const IconScale = ({ size }: P) => (
  <svg {...S(size)}><path d="M12 3v18M5 7l7-2 7 2M7 7l-3 7h6L7 7Zm10 0-3 7h6l-3-7Z" /><path d="M7 19h10" /></svg>
);
export const IconBook = ({ size }: P) => (
  <svg {...S(size)}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 1 4 16.5v-11Z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20" /></svg>
);
export const IconChart = ({ size }: P) => (
  <svg {...S(size)}><path d="M4 19h16M7 16V9m5 7V5m5 11v-7" /></svg>
);
export const IconFile = ({ size }: P) => (
  <svg {...S(size)}><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5Z" /><path d="M14 2v5h5M9 13h6M9 17h4" /></svg>
);
export const IconCompass = ({ size }: P) => (
  <svg {...S(size)}><circle cx="12" cy="12" r="9" /><path d="m15 9-2 6-6 2 2-6 6-2Z" /></svg>
);
export const IconExternal = ({ size = 14 }: P) => (
  <svg {...S(size)}><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></svg>
);
export const IconInfo = ({ size }: P) => (
  <svg {...S(size)}><circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" /></svg>
);
export const IconClose = ({ size }: P) => (
  <svg {...S(size)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const IconFilter = ({ size }: P) => (
  <svg {...S(size)}><path d="M4 6h16M7 12h10M10 18h4" /></svg>
);
export const IconCalendar = ({ size }: P) => (
  <svg {...S(size)}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
);
export const IconUser = ({ size }: P) => (
  <svg {...S(size)}><path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="7" r="4" /></svg>
);
export const IconChevron = ({ size = 16 }: P) => (
  <svg {...S(size)}><path d="m6 9 6 6 6-6" /></svg>
);
