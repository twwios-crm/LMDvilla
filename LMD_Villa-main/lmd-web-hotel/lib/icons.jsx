// Line icons used across the app (24px grid, 1.8 stroke).
export const PATHS = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-3.5-3.5',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  brief: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21a7 7 0 0 1 14 0M17 3a4 4 0 0 1 0 8M22 21a7 7 0 0 0-5-6.7',
  coin: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6.5v1.5M12 16v1.5',
  lang: 'M4 5h8M8 3v2M10 5c0 4-3 7-6 8M6 9c1 2 3 3.5 6 4M13 21l4-10 4 10M14.5 17.5h5',
  loc: 'M12 2v3M12 19v3M2 12h3M19 12h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10M12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
  cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  heart: 'M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  back: 'm15 18-6-6 6-6', chev: 'm9 6 6 6-6 6', down: 'm6 9 6 6 6-6', x: 'M6 6l12 12M18 6 6 18', check: 'M5 12l5 5 9-10',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  refund: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2',
  percent: 'M19 5 5 19M7.5 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M16.5 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5',
  leaf: 'M5 21c0-9 5-14 14-16-1 9-6 14-14 16zM5 21l7-7',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6', building: 'M4 21V5h10v16M14 9h6v12M8 9h2M8 13h2M8 17h2',
  car: 'M5 17h14M6 17v2M18 17v2M3 13l2-6h14l2 6v4H3z', paw: 'M12 14c-3 0-5 3-5 5 0 1.5 1 2 2.5 2s1.5-1 2.5-1 1 1 2.5 1 2.5-.5 2.5-2c0-2-2-5-5-5M5 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4M19 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4M9 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4M15 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
  family: 'M7 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4M4 21v-6l-1-4h8M20 21v-6l1-4h-8M10 21v-4h4v4',
  train: 'M6 3h12v12H6zM6 10h12M8 19l-2 2M16 19l2 2', plane: 'M10 13 3 11l1-2 7 1 4-6h2l-2 7 5 1 1 2-6 1-2 6h-2z',
  hospital: 'M4 4h16v16H4zM12 8v8M8 12h8', monument: 'M8 21V9l4-6 4 6v12M5 21h14', food: 'M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2', pool: 'M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M8 15V5a2 2 0 0 1 4 0M16 15V5a2 2 0 0 0-4 0M8 9h8',
  crown: 'M3 18h18M4 8l4 4 4-7 4 7 4-4-2 10H6z', villa: 'M3 21h18M5 21V10l7-6 7 6v11M9 21v-6h6v6',
  bed: 'M3 18V8M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6', size: 'M4 4h16v16H4zM4 9h5V4',
  wifi: 'M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M12 20h.01', snow: 'M12 2v20M4 6l16 12M20 6 4 18',
  phone: 'M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7', help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01',
  nav: 'M3 11l18-8-8 18-2-8z', share: 'M4 12v8h16v-8M12 3v13M8 7l4-4 4 4', filter: 'M4 6h16M7 12h10M10 18h4',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', play: 'M5 3l14 9-14 9z', id: 'M3 5h18v14H3zM8 10h.01M7 15h4M14 9h4M14 13h4',
  warn: 'M12 3 2 21h20zM12 10v5M12 18h.01', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', file: 'M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6'
};
export function Icon({ name, size = 20, color = 'currentColor', fill = 'none', sw = 1.8, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: '0 0 auto', ...style }}>
      <path d={PATHS[name] || ''} />
    </svg>
  );
}
export const Star = ({ size = 13 }) => <Icon name="star" size={size} color="#d97706" fill="#d97706" sw={1.5} />;
