import { Button, ConfirmAction, Icon } from "@/ui";

import { EditNote } from "../notes";

import {
  collections,
  type Entry,
  entryTitle,
  isReview,
  reference,
  summary,
} from "./details";

export { collections, type Entry, entryTitle, isReview };

export function EntryCard({
  entry,
  onRemove,
}: {
  entry: Entry;
  onRemove(trigger: HTMLButtonElement, revision?: string): void | Promise<void>;
}) {
  const revision = entry.revision;
  const href = reference(entry);
  const excerpt = summary(entry);

  return (
    <article className="notebookRecord" data-collection={entry.collection}>
      <div className="recordReading">
        <div className="recordCategory">
          {collections[entry.collection]}
          {isReview(entry) && <span>Na fila de revisão</span>}
        </div>
        <h3>{entryTitle(entry)}</h3>
        {entry.collection === "answer" && excerpt.value ? (
          <dl className="recordAnswer" data-written={!excerpt.label || undefined}>
            <dt>Sua resposta</dt>
            <dd>
              {excerpt.label ? (
                <>
                  {excerpt.label} <b>{excerpt.value}</b>
                </>
              ) : (
                excerpt.value
              )}
            </dd>
          </dl>
        ) : excerpt.value ? (
          <p>{excerpt.value}</p>
        ) : null}
      </div>
      <div className="recordControls">
        {href && (
          <Button to={href}>
            Abrir conteúdo
            <Icon name="arrow" size={15} />
          </Button>
        )}
        {entry.collection === "note" && (
          <EditNote entry={entry} title={entryTitle(entry)} />
        )}
        <ConfirmAction
          className="button primary recordRemove"
          action="Remover registro"
          title="Remover registro do caderno?"
          description={`“${entryTitle(entry)}” será removido de Meu caderno.`}
          onConfirm={(trigger) => onRemove(trigger, revision)}
        />
      </div>
    </article>
  );
}
