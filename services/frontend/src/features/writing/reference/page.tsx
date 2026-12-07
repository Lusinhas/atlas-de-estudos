import { Block, Facts, Jump, Move, NextStep, Rail } from "~/features/practice/layout";
import { sourceAddress } from "~/features/writing/layout";
import type { Reference } from "~/features/writing/reader";
import { Frame, Head, webAddress } from "~/ui/practice";
import { Content } from "./content";

const trail = [
  { label: "Oficina de redação", href: "/redacoes" },
  { label: "Repertórios de redação", href: "/redacoes/repertorios" },
];

export function ReferencePage({ item }: { item: Reference }) {
  const source = webAddress(item.sourceUrl);

  return (
    <Frame kind="writing" trail={[...trail, { label: item.name }]}>
      <Head title={item.name} description={item.idea} meta={[item.author]} />
      <div className="pr-detail">
        <div className="pr-main">
          <Content item={item} standalone />
          <NextStep detail="Use o repertório numa proposta.">
            <Move href="/redacoes/repertorios" tone="quiet" icon="list">
              Ver outros repertórios
            </Move>
            <Move href="/redacoes" tone="primary">
              Escolher uma proposta
            </Move>
          </NextStep>
        </div>
        <Rail label="Sobre o repertório">
          <Block title="Sobre o repertório">
            <Facts
              items={[
                ["Autor", item.author],
                ["Fonte", sourceAddress(source)],
              ]}
            />
            {source && (
              <Jump href={source} external label="Consultar fonte (abre em nova aba)">
                Consultar fonte
              </Jump>
            )}
          </Block>
        </Rail>
      </div>
    </Frame>
  );
}
