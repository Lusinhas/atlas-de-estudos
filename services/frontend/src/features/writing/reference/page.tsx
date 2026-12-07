import { Block, Facts, Jump, Rail } from "~/features/practice/layout";
import { sourceAddress, WritingFrame } from "~/features/writing/layout";
import type { Reference } from "~/features/writing/reader";
import { Banner, webAddress } from "~/ui/practice";
import { Content } from "./content";

export function ReferencePage({ item }: { item: Reference }) {
  const source = webAddress(item.sourceUrl);

  return (
    <WritingFrame label="Repertórios de redação" back="/redacoes/repertorios">
      <Banner
        eyebrow="Repertório"
        title={item.name}
        description={item.idea}
        art="references.png"
      />
      <div className="pr-detail">
        <div className="pr-main">
          <Content item={item} standalone />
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
          <Block title="Próximo passo">
            <Jump href="/redacoes/repertorios">Ver outros repertórios</Jump>
            <Jump href="/redacoes">Escolher uma proposta</Jump>
          </Block>
        </Rail>
      </div>
    </WritingFrame>
  );
}
