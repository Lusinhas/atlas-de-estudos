import type { CSSProperties } from "react";

const icons = {
  document: "M5 3h9l5 5v13H5Z M14 3v6h5 M8 16l5-5 M9 11h4v4",
  save: "M4 3h13l4 4v14H3V3z M7 3v6h9V3 M7 21v-7h10v7",
  download: "M12 3v12 m-5-5 5 5 5-5 M4 16v4h16v-4",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M12 6v6l4 2",
  search: "m21 21-4.5-4.5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  book: "M3 5.5c3-1.4 6.3-.9 9 1.2 2.7-2.1 6-2.6 9-1.2v13c-3-1.4-6.3-.9-9 1.2-2.7-2.1-6-2.6-9-1.2Z M12 7v12",
  notebook: "M6 3.5h13v17H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z M7 4v16 M10 8h6 M10 11h4",
  sync: "M3 4h13v9H4a1 1 0 0 1-1-1Z M7 17h5 M9 13v4 M16 10h5v11h-7v-9a2 2 0 0 1 2-2Z M17 18h1",
  image: "M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M16 8h.01",
  exchange: "M3 8h16l-4-4 M21 16H5l4 4 M19 8l-4 4 M5 16l4-4",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M4.5 21v-2a7.5 6 0 0 1 15 0v2",
  logout: "M10 4H4v16h6 M10 12h11 M17 8l4 4-4 4",
  history: "M3 4v5h5 M3.5 9a9 9 0 1 1 .7 8 M12 7v5l3 2",
  home: "m3 10 9-7 9 7 M5 9v11h5v-6h4v6h5V9",
  question: "M4 4h16v12H9l-5 4Z M9 8a3 3 0 0 1 5.5.5c0 1.8-2.5 1.8-2.5 3 M12 14h.01",
  write: "m4 16 12-12a2 2 0 0 1 3 3L7 19l-4 1Z M14.5 5.5l3 3 M11 21h10",
  exam: "M5 3h11l3 3v15H5Z M15 3v5h4 M8 11h7 M8 14h8 M8 17h5",
  track: "M5 7h13a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h11 M4 5l-2 2 2 2 M17 16l3 3-3 3",
  arrow: "M4 12h15 m-6-6 6 6-6 6",
  back: "M20 12H5 m6-6-6 6 6 6",
  filters: "M3 7h7m4 0h7 M3 17h12m4 0h2 M10 4v6 M16 14v6",
  chevron: "m6 9 6 6 6-6",
  plus: "M5 12h14 M12 5v14",
  shuffle:
    "M3 6h3c4 0 7 12 11 12h4m-4-4 4 4-4 4 M3 18h3c1.7 0 3.4-2.2 5-5.1 M13 8.5C14.5 6.8 15.5 6 17 6h4m-4-4 4 4-4 4",
  bookmark: "M6 4h12v17l-6-4-6 4Z",
  check: "m4 12 5 5L20 6",
  lock: "M5 10h14v11H5Z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3",
  notice: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M12 7v6 M12 16h.01",
  close: "m5 5 14 14 M19 5 5 19",
  compass: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M15.5 8.5 13 14l-4.5 2 2-5Z",
} as const;

export type SymbolName = keyof typeof icons;

export function Icon({
  name,
  size = 19,
  style,
}: {
  name: SymbolName;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={style}
    >
      <path d={icons[name]} />
    </svg>
  );
}
