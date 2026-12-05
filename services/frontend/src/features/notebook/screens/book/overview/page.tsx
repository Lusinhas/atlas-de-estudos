import { snapshot } from "~/features/notebook/local";
import { Collection } from "~/features/notebook/screens/book/collection";
import { Notice, useLoad } from "~/features/notebook/screens/shared";
import { ButtonLink, Icon } from "~/ui/elements";
import { Compose } from "./compose";
import { EmptyBook } from "./empty";

export function Book({ manual }: { manual: boolean }) {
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
          <Icon name="history" size={16} />
          Revisão espaçada
        </ButtonLink>
        <ButtonLink href="/caderno/sem-rede">
          <Icon name="download" size={16} />
          Estudar sem rede
        </ButtonLink>
        {errors && <ButtonLink href="/caderno/erros">Caderno de erros</ButtonLink>}
      </nav>
      <section>
        <div className="nb-section">
          <h2>Seus registros</h2>
          <ButtonLink href="/sincronizar">
            <Icon name="devices" size={18} />
            Sincronizar aparelhos
          </ButtonLink>
        </div>
        <Notice text={error} />
        {records.length ? (
          <Collection
            key={value.owner}
            compose={<Compose />}
            rows={records}
            owner={value.owner}
            manual={manual}
          />
        ) : (
          <EmptyBook />
        )}
      </section>
    </>
  );
}
