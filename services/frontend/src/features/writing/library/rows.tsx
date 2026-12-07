import type { Essay, Model, Reference } from "~/features/writing/reader";
import { ReferenceCard } from "~/features/writing/reference";
import { Row } from "~/ui/practice";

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
        {item.theme && <p>{item.theme}</p>}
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
    >
      {item.theme && item.theme !== item.title && <p>{item.theme}</p>}
    </Row>
  );
}
