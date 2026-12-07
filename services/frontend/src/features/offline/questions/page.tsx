import type { Question } from "~/features/offline";
import {
  Figures,
  type Gallery,
  Material,
  unplaced,
} from "~/features/offline/reader/figures";
import { AtlasIcon, PanelSummary } from "~/ui/elements";
import { Answer } from "./choices";
import { Resolution, Support } from "./support";

export function Exercise({ item, images }: { item: Question; images: Gallery }) {
  const title = [item.institution?.shortName, item.exam?.year, "· Questão", item.number]
    .filter(Boolean)
    .join(" ");
  const content = [
    item.context,
    item.statement,
    ...item.choices.map((choice) => choice.content),
  ];
  const extraFigures = unplaced(item.assets ?? [], content);

  return (
    <article className="window nb-exercise" id={`questao-${item.id}`}>
      <h3 className="window-title">{title}</h3>
      <div className="window-body nb-exercise-body">
        {Array.isArray(item.context) && item.context.length > 0 && (
          <details className="nb-support disclosure" open>
            <PanelSummary className="press-feedback">
              Material de apoio <AtlasIcon name="down" size={16} />
            </PanelSummary>
            <div className="disclosure-content">
              <div className="nb-supportbody">
                <Support blocks={item.context} images={images} />
              </div>
            </div>
          </details>
        )}
        <Figures assets={extraFigures} images={images} />
        <Material images={images} value={item.statement} />
        <Answer item={item} images={images} title={title} />
        <Resolution item={item} images={images} />
      </div>
    </article>
  );
}
