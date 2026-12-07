export function Brand({ full = false }: { full?: boolean }) {
  return (
    <a className="brand" href="/" aria-label="Atlas de estudos, início">
      <img src="/favicon.svg" width="28" height="28" alt="" />
      <span className="brand-name">
        Atlas
        {full && <small>de estudos</small>}
      </span>
    </a>
  );
}
