import { Box } from "~/features/reading/boxes";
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
    <Box
      id="exemplo-guiado"
      title="Outro exemplo guiado"
      icon="lesson"
      className="st-worked"
    >
      <span id={scene.id} className="st-anchor" />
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
    </Box>
  );
}
