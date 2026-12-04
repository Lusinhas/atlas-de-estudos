import { Link } from "react-router";

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Atlas de Estudos, início" viewTransition>
      <img src="/atlas.svg" alt="" width="45" height="45" />
      <span className="wordmark">
        Atlas<small>de estudos</small>
      </span>
    </Link>
  );
}
