const paths = {
  search: "M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.5 5.5 5.5",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  upRight: "M5 19 19 5M6 5h13v13",
  down: "m6 9 6 6 6-6",
  right: "m9 5 7 7-7 7",
  left: "m15 5-7 7 7 7",
  menu: "M3 6h18M3 12h18M3 18h18",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  play: "M6 4.5q0-2 2-1l13 7.5q1.6 1 0 2L8 20.5q-2 1-2-1Z",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5.8 5-5.8 15 0 20 5.8-5 5.8-15 0-20Z",
  expand: "M9 3H3v6M15 3h6v6M9 21H3v-6m12 6h6v-6",
  close: "M5 5l14 14M19 5 5 19",
  library: "M3 4h4v16H3zM10.5 4v16M14 5l4-1 4 15-4 1z",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2",
};
export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.7}
      fill={name === "play" ? "currentColor" : "none"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="brand">
      <svg
        width="35"
        height="40"
        viewBox="0 0 35 40"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <g transform="rotate(30 17.5 20)">
          <path d="M8 2C8 18 27 22 27 38M27 2C27 18 8 22 8 38" strokeWidth="3.1" />
          <path d="M9 6h17M11 11h13M14 15.5h7M14 24.5h7M11 29h13M9 34h17" strokeWidth="1.85" />
        </g>
      </svg>
      <span>
        CRISPR <b>AI Lab</b>
      </span>
    </span>
  );
}
