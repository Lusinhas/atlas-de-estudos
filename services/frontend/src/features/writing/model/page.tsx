import { WritingFrame } from "~/features/writing/layout";
import type { Model } from "~/features/writing/reader";
import { Banner, Reading } from "~/ui/practice";
import { Notes } from "./notes";

export function ModelPage({ model: m }: { model: Model }) {
  return (
    <WritingFrame label="Modelos de redação" back="/redacoes/modelos">
      <Banner
        eyebrow="Modelo comentado"
        title={m.title}
        description={m.theme}
        art="models.png"
      />
      <div className="pr-detail">
        <article className="pr-main wr-text" aria-labelledby="modelo-texto">
          <h2 id="modelo-texto" className="visually-hidden">
            Texto do modelo
          </h2>
          <Reading blocks={m.content} />
        </article>
        <Notes model={m} />
      </div>
    </WritingFrame>
  );
}
