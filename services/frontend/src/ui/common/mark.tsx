const tile = "M1 0h14v1H1zM0 1h16v13H0zM1 14h14v1H1z";
const edge = "M0 14h1v1H0zM15 14h1v1h-1zM1 15h14v1H1z";
const letter =
  "M6 3h4v1H6zM5 4h2v2H5zM9 4h2v2H9zM4 6h2v3H4zM10 6h2v3h-2zM3 9h2v3H3zM11 9h2v3h-2z";
const bar = "M6 7h4v1H6z";

export function Mark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      role="img"
    >
      <title>Atlas de Estudos</title>
      <path d={tile} fill="#3459e8" />
      <path d={edge} fill="#182b73" />
      <path d={letter} fill="#f2f5fc" />
      <path d={bar} fill="#ffd24a" />
    </svg>
  );
}
