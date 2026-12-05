import { Link } from "react-router";

export function Brand() {
  return (
    <Link className="atlas-brand" to="/" aria-label="Atlas de Estudos, início">
      <img src="/atlas.svg" alt="" width={43} height={43} />
      <span>
        <strong>Atlas</strong>
        <small>de estudos</small>
      </span>
    </Link>
  );
}
