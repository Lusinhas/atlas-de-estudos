import { Button, Section } from "../../../ui/styles";
import { entries, firstText, type RecordData, src } from "../data";
import { Material } from "../material";

export function WritingMaterial({
  value,
  assets,
}: {
  value: RecordData;
  assets: unknown;
}) {
  const link = src(value.sourceUrl ?? value.url);
  const criteria = src(value.criteriaUrl);
  const content =
    value.content ??
    value.statement ??
    value.text ??
    value.body ??
    value.context ??
    value.idea ??
    value.description;
  const commentary = value.comments ?? value.commentary;

  return (
    <>
      <article className="study-reader">
        {value.author ? <p className="study-meta">{firstText(value.author)}</p> : null}
        <Material value={content} assets={assets} />
        <Material value={value.support ?? value.supportingTexts} assets={assets} />
        {value.uses ? (
          <div>
            <h2>Como usar no argumento</h2>
            <Annotations value={value.uses} assets={assets} />
          </div>
        ) : null}
        {value.limits ? (
          <div>
            <h2>Limites da referência</h2>
            <Material value={value.limits} assets={assets} />
          </div>
        ) : null}
        {link || criteria ? (
          <div className="study-adjacent">
            {link ? (
              <Button href={link} variant="secondary">
                Consultar fonte
              </Button>
            ) : null}
            {criteria ? (
              <Button href={criteria} variant="secondary">
                Ver critérios da banca
              </Button>
            ) : null}
          </div>
        ) : null}
      </article>
      {commentary ? (
        <Section title="Comentários">
          <div className="study-reader">
            <Annotations value={commentary} assets={assets} />
          </div>
        </Section>
      ) : null}
    </>
  );
}

function Annotations({ value, assets }: { value: unknown; assets: unknown }) {
  const notes = entries(value);

  return notes.length ? (
    notes.map((note) => {
      const title = firstText(note.foco, note.tema, note.eixo, note.title);
      const body = note.texto ?? note.trecho ?? note.content ?? note.text ?? note;

      return (
        <div key={firstText(note.id, title, body)}>
          {title ? <h3>{title}</h3> : null}
          <Material value={body} assets={assets} />
        </div>
      );
    })
  ) : (
    <Material value={value} assets={assets} />
  );
}
