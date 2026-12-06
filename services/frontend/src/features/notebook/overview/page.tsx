import { useRef } from "react";
import { Collection } from "~/features/notebook/collection";
import { snapshot } from "~/features/notebook/local";
import { Notice, useLoad } from "~/features/notebook/shared";
import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { Compose } from "./compose";
import { EmptyBook } from "./empty";

export function Book({ manual }: { manual: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { value, error } = useLoad(snapshot, { owner: "", rows: [] });
  const active = value.rows.filter((entry) => !entry.deletedAt);
  const records = active.filter((entry) => entry.collection !== "setting");
  const errors = active.some(
    (entry) =>
      (entry.collection === "setting" &&
        entry.recordId.startsWith("question-error:")) ||
      (entry.collection === "answer" && !!entry.value.reason),
  );

  return (
    <>
      <nav className="actions nb-tools" aria-label="Ferramentas do caderno">
        <ButtonLink href="/caderno/revisao">
          <AtlasIcon name="history" size={17} /> Revisão espaçada
        </ButtonLink>
        <ButtonLink href="/caderno/sem-rede">
          <AtlasIcon name="download" size={17} /> Estudar sem rede
        </ButtonLink>
        {errors && <ButtonLink href="/caderno/erros">Caderno de erros</ButtonLink>}
      </nav>
      <section>
        <div className="nb-section">
          <h2 ref={heading} tabIndex={-1}>
            Seus registros
          </h2>
          <ButtonLink href="/sincronizar">
            <AtlasIcon name="devices" size={19} />
            Sincronizar aparelhos
          </ButtonLink>
        </div>
        <Notice text={error} />
        <Collection
          key={value.owner}
          compose={<Compose />}
          empty={<EmptyBook />}
          heading={heading}
          rows={records}
          owner={value.owner}
          manual={manual}
        />
      </section>
    </>
  );
}
