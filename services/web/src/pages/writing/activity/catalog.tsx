import { Link } from "react-router";
import { CatalogCard } from "@/ui/layout/card";
import { Icon } from "@/ui/symbols";
import { title } from "../../../../resources/convocation.json";

export const activityPath = "/redacoes/atividades/convocacao-comunitaria";
export const activityKey = "oficina--convocacao-comunitaria";
const original = new Set([
  "/redacoes/6bfaff10-7cc3-53a9-a1e8-373ee13baa85",
  "/redacoes/prova-unicamp-2023-unicamp-2a-fase-redacao-proposta-1",
]);
const keywords = new Set(
  normalized(
    `${title} convocação comunitária reunião associação de moradores comunidade prevenção da violência cidadania saúde pública debater instalação de clube de tiro Unicamp 2023`,
  ).split(" "),
);
const stops = new Set([
  "a",
  "as",
  "o",
  "os",
  "de",
  "da",
  "do",
  "das",
  "dos",
  "uma",
  "um",
  "para",
  "em",
  "na",
  "no",
]);

export function matchesActivity(query: string) {
  const terms = normalized(query)
    .split(" ")
    .filter((term) => term && !stops.has(term));

  return terms.length > 0 && terms.every((term) => keywords.has(term));
}

export function activityResult(query: URLSearchParams) {
  const includes = (key: string, value: string) => {
    const values = query.getAll(key).filter(Boolean);

    return !values.length || values.includes(value);
  };

  return (
    matchesActivity(query.get("busca") ?? "") &&
    includes("instituicoes", "unicamp") &&
    includes("anos", "2023") &&
    includes("pagina", "1")
  );
}

export function ActivityRow() {
  return (
    <CatalogCard
      title={title}
      to={activityPath}
      metadata={["Atividade adaptada pelo Atlas"]}
      action="Abrir atividade"
    />
  );
}

export function adaptedOriginal(path: string) {
  return original.has(path.replace(/\/$/u, ""));
}

function normalized(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/gu, " ")
    .trim();
}

export function ActivityEntry() {
  return (
    <Link
      className="writingActivityLink"
      to={activityPath}
      data-relief=""
      viewTransition
    >
      <Icon name="write" size={19} />
      <span>
        <small>Atividade adaptada pelo Atlas</small>
        <strong>{title}</strong>
      </span>
      <Icon name="arrow" size={16} />
    </Link>
  );
}
