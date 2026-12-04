import type { ContentBlock } from "@atlas/core";
import { type Assets, Inline } from "@/ui/material";
import { displayBlocks, keyed, layouts, TableSheets } from "../presentation";
import { type Section, sections } from "../prompt/sections";
import { PromptReading } from "../support";
import { speaker, Testimony, testimonyTitle } from "../testimonies";
import { Sheet } from "./reading";
import { sheetTitle } from "./titles";

export function PromptSheets({
  blocks,
  assets,
}: {
  blocks: ContentBlock[];
  assets: Assets;
}) {
  const packets = layouts(sections(displayBlocks(blocks)));

  return keyed(packets, (packet) => sectionKey(packet.sheets[0])).map(
    ({ item, key }) => {
      const { kind, sheets } = item;
      const first = sheets[0];
      const intro = kind === "collection" && !first?.group ? first : undefined;

      if (kind === "tables") {
        return <TableSheets key={key} sheets={sheets} />;
      }

      const children = intro ? sheets.slice(1) : sheets;
      const voices = first?.group && testimonyTitle(first.group.text);
      const content = keyed(children, sectionKey).map(
        ({ item: part, key: partKey }) => {
          const author = voices && speaker(part);

          return author ? (
            <Testimony key={partKey} part={part} author={author} assets={assets} />
          ) : (
            <Sheet
              key={partKey}
              part={part}
              assets={assets}
              nested={kind === "collection"}
              enclosed={kind === "task"}
            />
          );
        },
      );

      if (kind === "collection" && first) {
        return (
          <section
            key={key}
            className="promptCollection"
            id={first.group?.id ?? intro?.anchor}
          >
            <h3>
              <Inline text={sheetTitle(first.group?.text ?? first.title)} />
            </h3>
            {intro && <PromptReading blocks={intro.blocks} assets={assets} />}
            {content.length > 0 && <div className="collectionTexts">{content}</div>}
          </section>
        );
      }

      return kind === "task" ? (
        <article key={key} className="promptSheet promptTaskGroup">
          {content}
        </article>
      ) : (
        content
      );
    },
  );
}

function sectionKey(part?: Section) {
  return part?.anchor ?? JSON.stringify([part?.title, part?.blocks[0]]);
}
