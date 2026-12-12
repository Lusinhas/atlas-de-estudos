export function Books() {
  return (
    <svg
      className="welcome-books"
      viewBox="0 0 560 440"
      aria-hidden="true"
      focusable="false"
      fill="var(--surface)"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g fill="currentColor" stroke="none" opacity=".08">
        <path d="M78 287 335 413 499 269 258 184Z" />
      </g>
      <Volume offset="translate(-4 11)" cover="var(--canvas)" />
      <Volume offset="translate(-12 -40) rotate(-5 279 303)" cover="var(--area-line)" />
      <Volume offset="translate(9 -89) rotate(3 270 282)" cover="var(--surface)" />
      <g fill="var(--canvas)">
        <path d="M67 176 209 65 343 115 486 111 488 120 379 229 238 226Q225 237 214 224L67 185Z" />
        <path d="M68 176 216 215Q225 209 238 218L379 220 486 111 345 108 206 66Z" />
      </g>
      <path d="M74 150 209 53Q307 73 348 99Q403 84 482 86L482 106 375 213Q269 206 230 216L219 216 74 174Z" />
      <path d="M74 150 206 47Q308 71 348 99L226 195Q191 172 74 150Z" />
      <path d="M226 195 348 99Q411 78 482 86L373 190Q262 178 226 195Z" />
      <path
        fill="none"
        d="M226 195V215M373 190 375 213M79 157Q196 181 222 201M79 164Q184 186 218 207M231 201Q266 188 371 197L479 93M233 207Q269 196 370 204L479 100"
        strokeWidth="1"
      />
    </svg>
  );
}

function Volume({ offset, cover }: { offset: string; cover: string }) {
  return (
    <g transform={offset}>
      <path fill={cover} d="M92 261 219 156 470 257 349 375 92 269Z" />
      <path d="M98 227 349 327 464 220V254L349 366 98 262Z" />
      <path fill="var(--canvas)" d="M349 327 464 220V254L349 366Z" />
      <path
        strokeWidth="1"
        opacity=".5"
        fill="none"
        d="M105 241 342 339M105 247 342 345M105 256 342 354M357 333 459 234M357 338 459 239M357 352 459 251"
      />
      <path fill={cover} d="M92 218 216 111 470 210V218L349 335 92 229Z" />
      <path fill="none" d="M92 218 349 326 470 210M349 326V335" />
    </g>
  );
}
