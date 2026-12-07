import type { Chapter } from "~/features/reading/content/chapters";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { WorkedBlock } from "./worked";

export function Opening({
  scene,
  definition,
}: {
  scene: Chapter;
  definition?: Chapter;
}) {
  return (
    <section id="exemplo-guiado" className="st-panel st-worked">
      <header className="st-head">
        <h2>
          <Icon name="lesson" size={16} />
          Outro exemplo guiado
        </h2>
      </header>
      <div className="st-worked-body" id={scene.id}>
        {definition && (
          <dl className="st-worked-definition" id={definition.id}>
            <dt>
              <Icon name="lesson" size={16} />
              <span>{definition.title}</span>
            </dt>
            <dd>
              <RichText value={definition.blocks} />
            </dd>
          </dl>
        )}
        {keyed(scene.blocks).map(({ key, value }) =>
          value.type === "paragraph" ? (
            <p className="st-scene" key={key}>
              <Prose compact text={value.text} />
            </p>
          ) : (
            <WorkedBlock key={key} block={value} />
          ),
        )}
      </div>
    </section>
  );
}
