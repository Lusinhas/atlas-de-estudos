import type { Essay, Model, Reference } from "~/features/writing/reader";
import { Row } from "~/ui/practice";
import { ReferenceCard } from "./reference";

export function writingRow(item: Essay | Model | Reference) {
  if ("uses" in item) {
    return (
      <li key={item.id} data-result-key={item.id}>
        <ReferenceCard item={item} />
      </li>
    );
  }

  if ("board" in item) {
    return (
      <Row
        key={item.id}
        href={`/redacoes/modelos/${item.urlSlug ?? item.slug}`}
        items={[item.board, item.year, item.genre, item.author && `Por ${item.author}`]}
        title={item.title}
        action="Ler modelo"
      >
        {item.theme}
      </Row>
    );
  }

  return (
    <Row
      key={item.id}
      href={`/redacoes/${item.id}`}
      title={item.title}
      items={[item.institution.shortName, item.year]}
      action="Abrir proposta"
    />
  );
}
