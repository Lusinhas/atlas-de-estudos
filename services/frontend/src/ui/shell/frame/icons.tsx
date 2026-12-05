const paths = {
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  book: "M12 5v15M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Z",
  question: "M4 4h16v13H9l-5 4V4Zm6 5a2 2 0 1 1 3 1.5c-.8.4-1 1-1 1.5m0 2h.01",
  pencil: "M4 16 16 4l4 4L8 20H4v-4Zm10-10 4 4m-5 10h7",
  exam: "M6 3h9l4 4v14H6Zm8 0v5h5m-10 3h6m-6 4h6",
  track:
    "M5 5h12a2 2 0 0 1 0 4H7a2 2 0 0 0 0 4h10a2 2 0 0 1 0 4h-6m3-3-3 3 3 3M3 5h.01",
  notebook: "M7 4h13v16H7zM4 4v16M10 7h7m-7 4h4",
  sync: "M3 4h13v10H3zm7 13h8m1-8h2v11h-8v-3",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 4 4",
  arrow: "M4 12h15m-5-5 5 5-5 5",
  chevron: "m6 9 6 6 6-6",
  lock: "M6 10h12v11H6zm3 0V6a3 3 0 0 1 6 0v4m-3 4v3",
  close: "m6 6 12 12M18 6 6 18",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
