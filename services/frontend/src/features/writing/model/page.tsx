import { Move, NextStep } from "~/features/practice/layout";
import { reference } from "~/features/writing/layout";
import type { Model } from "~/features/writing/reader";
import { Frame, Head, Reading } from "~/ui/practice";
import { Notes } from "./notes";

const trail = [
  { label: "Oficina de redação", href: "/redacoes" },
  { label: "Modelos de redação", href: "/redacoes/modelos" },
];

export function ModelPage({ model: m }: { model: Model }) {
  return (
    <Frame kind="writing" trail={[...trail, { label: m.title }]}>
      <Head title={m.title} meta={reference(m.board, m.year, m.theme)} />
      <div className="pr-detail">
        <div className="pr-main">
          <article className="pr-panel wr-text" aria-labelledby="modelo-texto">
            <header className="sheet-head">
              <h2 id="modelo-texto">Texto do modelo</h2>
            </header>
            <div className="wr-text-body">
              <Reading blocks={m.content} />
            </div>
          </article>
          <NextStep detail="Agora escreva o seu texto.">
            <Move href="/redacoes/modelos" tone="quiet" icon="list">
              Ver outros modelos
            </Move>
            <Move href="/redacoes" tone="primary">
              Escolher uma proposta
            </Move>
          </NextStep>
        </div>
        <Notes model={m} />
      </div>
    </Frame>
  );
}
