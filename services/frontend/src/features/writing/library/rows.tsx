import { Row } from "~/features/practice/layout";
import type { Essay, Model, Reference } from "~/features/writing/reader";
import { ReferenceCard } from "~/features/writing/reference";
import { Icon } from "~/ui/elements";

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
        title={item.title}
        action="Ler modelo"
        facts={[
          edition(item.board, item.year),
          item.genre,
          item.author && `Por ${item.author}`,
          item.theme,
        ]}
      />
    );
  }

  return (
    <Row
      key={item.id}
      href={`/redacoes/${item.id}`}
      marker={<Icon name="edit" size={16} />}
      title={item.title}
      action="Abrir proposta"
      facts={[
        edition(item.institution.shortName, item.year),
        item.theme !== item.title && item.theme,
      ]}
    />
  );
}

function edition(board?: string, year?: number | string) {
  return [board, year].filter(Boolean).join(" ");
}
