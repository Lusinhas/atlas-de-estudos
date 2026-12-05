import { Icon } from "@/ui";
import type { Assets } from "@/ui/material";
import { Definition } from "@/ui/material/definition";
import { ReadingParagraph } from "@/ui/material/enumeration";
import { LessonMaterial } from "../../reader/annotations";
import { Items, labeled } from "../text";
import type { Opening } from "./selection";

export function FirstLook({ item, assets }: { item: Opening; assets: Assets }) {
  const blocks = labeled(item.opening.blocks, (block) => block.type);

  return (
    <section className="studyPanel studyCase">
      <header className="studyHead">
        <h2>
          <Icon name="compass" size={19} /> Outro exemplo guiado
        </h2>
      </header>
      <div className="studyExample">
        {item.term && item.definition && (
          <>
            <Definition
              term={item.term.title ?? ""}
              definition={item.definition.text}
            />
            <LessonMaterial blocks={item.term.blocks.slice(1)} assets={assets} />
          </>
        )}
        {blocks.map(({ key, value }) =>
          value === item.scene ? (
            <ReadingParagraph className="studyScene" key={key} text={item.scene.text} />
          ) : value === item.steps ? (
            <ol className="studySteps" key={key}>
              <Items text={item.steps.items} />
            </ol>
          ) : (
            <LessonMaterial key={key} blocks={[value]} assets={assets} />
          ),
        )}
      </div>
    </section>
  );
}
