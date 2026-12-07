import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { webAddress } from "~/ui/practice/layout";
import type { Block } from "./structure";

export function Figure({ group }: { group: Block[] }) {
  const last = group.at(-1);
  const source = last?.type === "source" ? last : undefined;
  const content = group.filter((block) => block.type !== "source");

  return (
    <figure>
      {keyed(content).map(({ key, value }) =>
        value.type === "quote" ? (
          <blockquote key={key}>
            <RichText value={value.text} />
          </blockquote>
        ) : (
          <RichText key={key} value={value} />
        ),
      )}
      <Caption source={source} attribution={group[0].attribution} />
    </figure>
  );
}

function Caption({ source, attribution }: { source?: Block; attribution?: string }) {
  if (source?.text || source?.url) {
    return (
      <figcaption>
        <SourceCaption source={source} />
      </figcaption>
    );
  }

  if (!attribution) {
    return null;
  }

  return (
    <figcaption className={source ? undefined : "pr-attribution"}>
      <RichText value={attribution} />
    </figcaption>
  );
}

export function SourceCaption({ source }: { source: Block }) {
  const destination = webAddress(source.url);

  return (
    <div className="rich">
      <p>
        {destination ? (
          <a href={destination} target="_blank" rel="noreferrer">
            <Prose compact="label" text={source.text ?? destination} />
          </a>
        ) : (
          <Prose compact="citation" text={source.text} />
        )}
      </p>
    </div>
  );
}
