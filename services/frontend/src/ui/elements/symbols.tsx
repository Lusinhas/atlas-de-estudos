export const strokes: Record<string, string> = {
  home: "m2.5 10.8 9.5-8 9.5 8M5.1 8.9v12h5v-7h4v7h4.8v-12",
  lesson:
    "M12 6.8Q7.5 3.4 3 5.5v13Q7.5 16.4 12 19.8q4.5-3.4 9-1.3v-13q-4.5-2.1-9 1.3ZM12 7v12.2",
  question:
    "M3.2 4h17.6v13.4H9.2l-6 4.4ZM9.4 8.8a2.7 2.7 0 1 1 4.1 2.3c-1.1.7-1.6 1.2-1.6 2.2m0 2.1h.01",
  edit: "M3.3 16.5 16.5 3.3a2.1 2.1 0 0 1 3 0l1.2 1.2a2.1 2.1 0 0 1 0 3L7.5 20.7l-5.2 1Zm11.5-11.4 4.3 4.3M12.6 21.2H22",
  exam: "M5.6 2.5h8.8l4.9 5v14H5.6ZM14 2.8v5.3h5.1M8.6 12h7.6m-7.6 3h7.6m-7.6 3h4.8",
  track:
    "M4.4 5.8h14.3a3.2 3.2 0 0 1 0 6.4H5.5a3.1 3.1 0 0 0 0 6.2h13.4M6.2 3.4 3.4 5.8l2.8 2.5m10.3 7.3 3.2 2.8-3.2 3",
  key: "M10.3 9.7a5.6 5.6 0 1 1 4 4L11 17H8.5v2.5H6V22H2v-4l8.3-8.3ZM17.8 7a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z",
  notebook:
    "M4.5 3.5h15v17h-15a1.5 1.5 0 0 1-1.5-1.6V5.1a1.6 1.6 0 0 1 1.5-1.6Zm2.3 0v17m3.7-12.8h5.4m-5.4 3h3.6",
  devices:
    "M12.6 15.4H2.3V3.7h16.8v6.9M7 19h6.2M10.1 15.4V19m4-8.2h7.7v11h-7.7Zm3.6 8.6h.45",
  sync: "M3.8 9.7a8.4 8.4 0 0 1 14.5-3.9L21 8.9m0-5.6v5.6h-5.6M20.2 14.3a8.4 8.4 0 0 1-14.5 3.9L3 15.1m0 5.6v-5.6h5.6",
};

type Drawing = { stroke: string; size: number; compact?: string };

export function DrawIcon({ stroke, size, compact }: Drawing) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path className={compact && "wide-stroke"} d={stroke} />
      {compact && <path className="compact-stroke" d={compact} />}
    </svg>
  );
}
