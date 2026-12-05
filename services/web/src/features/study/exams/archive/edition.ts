import { useParams, useSearchParams } from "react-router";
import {
  entries,
  identifier,
  object,
  segment,
  unwrapped,
  useResource,
  withSearch,
} from "../../data";

export function useEdition() {
  const { exam, institution, year } = useParams();
  const [params] = useSearchParams();
  const requested = exam || params.get("caderno") || "";
  const filters = new URLSearchParams({
    instituicoes: institution ?? "",
    anos: year ?? "",
    porPagina: "1",
  });
  const matches = useResource(
    institution && year && !requested ? withSearch("/provas", filters) : "",
  );
  const id = requested || identifier(entries(matches.data?.items)[0]?.id);
  const page = new URLSearchParams();

  for (const key of ["pagina", "porPagina"]) {
    const value = params.get(key);
    if (value) {
      page.set(key, value);
    }
  }

  const source = useResource(id ? withSearch(`/provas/${segment(id)}`, page) : "");
  const data = source.data ?? {};
  const current = unwrapped(data, "exam");
  const found = object(current.institution);
  const mismatch = Boolean(
    source.data &&
      institution &&
      year &&
      ((found.slug && found.slug !== institution) ||
        (current.year && identifier(current.year) !== year)),
  );

  return {
    source,
    data,
    current,
    missing: mismatch || Boolean(matches.data && !id),
    lookup: matches.error || matches.pending ? matches : undefined,
  };
}
