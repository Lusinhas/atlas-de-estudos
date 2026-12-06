import { useRef } from "react";
import { Collection } from "~/features/notebook/collection";
import { snapshot } from "~/features/notebook/local";
import { Notice, useLoad } from "~/features/notebook/shared";
import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { Compose } from "./compose";
import { EmptyBook } from "./empty";

const shortcuts = [
  ["/caderno/revisao", "history", "Revisão espaçada"],
  ["/caderno/sem-rede", "download", "Estudar sem rede"],
  ["/sincronizar", "devices", "Sincronizar aparelhos"],
] as const;
const mistakes = ["/caderno/erros", "question", "Caderno de erros"] as const;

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
      <nav className="nb-tools" aria-label="Ferramentas do caderno">
        {(errors ? [...shortcuts, mistakes] : shortcuts).map(([href, icon, label]) => (
          <ButtonLink key={href} href={href} press>
            <AtlasIcon name={icon} size={19} />
            <span>{label}</span>
            <AtlasIcon name="next" size={16} />
          </ButtonLink>
        ))}
      </nav>
      <section className="nb-archive" aria-labelledby="nb-archive-title">
        <div className="nb-section">
          <AtlasIcon name="notebook" size={24} />
          <h2 id="nb-archive-title" ref={heading} tabIndex={-1}>
            Seus registros
          </h2>
        </div>
        <div className="nb-archive-body">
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
        </div>
      </section>
    </>
  );
}
