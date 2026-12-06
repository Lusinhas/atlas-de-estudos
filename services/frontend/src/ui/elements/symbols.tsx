export const strokes: Record<string, string> = {
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  home: "M3 10l9-7 9 7M5 9v11h5v-6h4v6h5V9",
  padlock: "M8 10V7a4 4 0 0 1 8 0v3M5 10h14v11H5ZM12 14v3",
  lesson:
    "M12 6.8Q7.5 3.4 3 5.5v13Q7.5 16.4 12 19.8q4.5-3.4 9-1.3v-13q-4.5-2.1-9 1.3ZM12 7v12.2",
  question:
    "M3.2 4h17.6v13.4H9.2l-6 4.4ZM9.4 8.8a2.7 2.7 0 1 1 4.1 2.3c-1.1.7-1.6 1.2-1.6 2.2m0 2.1h.01",
  edit: "M3.3 16.5 16.5 3.3a2.1 2.1 0 0 1 3 0l1.2 1.2a2.1 2.1 0 0 1 0 3L7.5 20.7l-5.2 1Zm11.5-11.4 4.3 4.3M12.6 21.2H22",
  annotation: "M3 20l1-4L16 4a2 2 0 0 1 3 3L7 19ZM14.5 5.5l3 3M21 21H11",
  correct: "M4 12l5 5L20 6",
  save: "M3 3h14l4 4v14H3ZM7 3v6h9V3M7 21v-7h10v7",
  exam: "M5.6 2.5h8.8l4.9 5v14H5.6ZM14 2.8v5.3h5.1M8.6 12h7.6m-7.6 3h7.6m-7.6 3h4.8",
  track:
    "M4.4 5.8h14.3a3.2 3.2 0 0 1 0 6.4H5.5a3.1 3.1 0 0 0 0 6.2h13.4M6.2 3.4 3.4 5.8l2.8 2.5m10.3 7.3 3.2 2.8-3.2 3",
  notebook:
    "M4.5 3.5h15v17h-15a1.5 1.5 0 0 1-1.5-1.6V5.1a1.6 1.6 0 0 1 1.5-1.6Zm2.3 0v17m3.7-12.8h5.4m-5.4 3h3.6",
  devices:
    "M12.6 15.4H2.3V3.7h16.8v6.9M7 19h6.2M10.1 15.4V19m4-8.2h7.7v11h-7.7Zm3.6 8.6h.45",
  sync: "M3.8 9.7a8.4 8.4 0 0 1 14.5-3.9L21 8.9m0-5.6v5.6h-5.6M20.2 14.3a8.4 8.4 0 0 1-14.5 3.9L3 15.1m0 5.6v-5.6h5.6",
};

export const artwork: Record<string, string> = {
  search: "M21 21L16.5 16.5M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 0 1 18 10.5Z",
  adjust: "M3 7h7M14 7h7M10 4v6M3 17h12M19 17h2M16 14v6",
  arrow: "M4 12H19M13 6L19 12L13 18",
  down: "M6 9L12 15L18 9",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2",
  compass: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15.5 8.5 13 14 8.5 16 10.5 11Z",
  bookmark: "M6 4h12v17l-6-4-6 4Z",
  lock: strokes.padlock,
  save: strokes.save,
  history: "M3 4V9H8M3.5 9A9 9 0 1 1 4.2 17M12 7V12L15 14",
  download: "M12 3V15M7 10L12 15L17 10M4 16V20H20V16",
  home: strokes.home,
  lesson:
    "M3 5.5C6 4.1 9.3 4.6 12 6.7C14.7 4.6 18 4.1 21 5.5V18.5C18 17.1 14.7 17.6 12 19.7C9.3 17.6 6 17.1 3 18.5ZM12 7V19",
  question:
    "M4 4H20V16H9L4 20ZM9 8A3 3 0 0 1 14.5 8.5C14.5 10.3 12 10.3 12 11.5M12 14H12.01",
  edit: "M4 16L16 4A2 2 0 0 1 19 7L7 19L3 20ZM14.5 5.5L17.5 8.5M11 21H21",
  exam: "M5 3H16L19 6V21H5ZM15 3V8H19M8 11H15M8 14H16M8 17H13",
  externalFile: "M5 3h9l5 5v13H5ZM14 3v6h5M8 16l5-5m-4 0h4v4",
  track: "M5 7H18A3 3 0 0 1 18 13H6A3 3 0 0 0 6 19H17M4 5L2 7L4 9M17 16L20 19L17 22",
  notebook:
    "M6 3.5H19V20.5H6A2 2 0 0 1 4 18.5V5.5A2 2 0 0 1 6 3.5ZM7 4V20M10 8H16M10 11H14",
  devices:
    "M3 4H16V13H4A1 1 0 0 1 3 12ZM7 17H12M9 13V17M16 10H21V21H14V12A2 2 0 0 1 16 10ZM17 18H18",
};

type Drawing = { stroke: string; size: number; compact?: string; weight?: number };

export function DrawIcon({ stroke, size, compact, weight = 1.7 }: Drawing) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path className={compact && "wide-stroke"} d={stroke} />
      {compact && <path className="compact-stroke" d={compact} />}
    </svg>
  );
}
