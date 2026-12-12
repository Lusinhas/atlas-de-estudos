import { Box } from "~/features/lesson/boxes";
import type { Chapter } from "~/features/lesson/content/chapters";
import type { Example } from "~/features/lesson/publication";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { ExampleCard, Origin } from "./card";
import type { workedPages } from "./choices";
import { WorkedBlock } from "./worked";

type Page = ReturnType<typeof workedPages>[number];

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

export function Formula({ page, example }: { page: Page; example: Example }) {
  return (
    <Box
      id={page.id}
      title={page.title}
      icon="lesson"
      className="st-example"
      sub={<Origin example={example} />}
      bare
    >
      <span id="exemplo-formula" className="st-anchor" />
      {page.sourceAnchor && <span id={page.sourceAnchor} className="st-anchor" />}
      <ExampleCard example={example} formula />
    </Box>
  );
}
