import { Link } from "react-router";
import { firstText, type RecordData, withSearch } from "../../data";

export function Boards({
  items,
  params,
}: {
  items: RecordData[];
  params: URLSearchParams;
}) {
  return (
    <div className="study-boards">
      {items.map((institution) => {
        const slug = firstText(institution.slug);
        const selected = params.get("instituicoes") === slug;
        const next = new URLSearchParams(params);
        next.delete("pagina");
        if (selected) {
          next.delete("instituicoes");
        } else {
          next.set("instituicoes", slug);
        }

        return slug ? (
          <Link
            className="study-board"
            key={slug}
            to={withSearch("/provas", next)}
            aria-current={selected ? "true" : undefined}
          >
            {firstText(institution.shortName, institution.name, slug)}
          </Link>
        ) : null;
      })}
    </div>
  );
}
