import { keyed } from "~/ui/common/keys";
import { isVisual, Visual } from "~/ui/visuals";
import { Media, Table } from "./objects";
import { Prose } from "./prose";

type Data = Record<string, unknown>;
type Content = { value: unknown; inlineListItems?: boolean };

export function RichText({
  value,
  inlineListItems,
  paragraphRole,
}: Content & { paragraphRole?: string }) {
  return (
    <div className="rich" data-paragraph-role={paragraphRole}>
      <Block value={value} inlineListItems={inlineListItems} />
    </div>
  );
}

export function Block({ value, inlineListItems }: Content) {
  if (Array.isArray(value)) {
    return (
      <>
        {keyed(value).map(({ key, value: block }) => (
          <Block key={key} value={block} inlineListItems={inlineListItems} />
        ))}
      </>
    );
  }

  if (!value || typeof value !== "object") {
    return <Prose text={value} />;
  }

  const item = value as Data;

  if (isVisual(item.type)) {
    const caption =
      typeof item.caption === "string" && item.caption.trim() ? (
        <Prose compact text={item.caption} />
      ) : undefined;

    return <Visual item={item} caption={caption} />;
  }

  switch (item.type) {
    case "formula":
      return <Prose text={`$$\n${item.tex ?? item.text ?? ""}\n$$`} />;
    case "table":
      return <Table item={item} />;
    case "image":
    case "figure":
      return <Media item={item} />;
    case "callout":
      return (
        <aside>
          <strong>
            <Prose compact text={item.title} />
          </strong>
          <Prose text={item.text} />
        </aside>
      );
    case "heading":
      return <Heading item={item} />;
    case "list":
      return (
        <List
          items={item.items}
          ordered={item.ordered === true}
          inline={inlineListItems}
        />
      );
    default:
      return (
        <Block
          value={item.text ?? item.blocks ?? item.content ?? item.body ?? item.markdown}
          inlineListItems={inlineListItems}
        />
      );
  }
}

function List({
  items,
  ordered,
  inline,
}: {
  items: unknown;
  ordered: boolean;
  inline?: boolean;
}) {
  const ListTag = ordered ? "ol" : "ul";

  return (
    <ListTag>
      {Array.isArray(items) &&
        keyed(items).map(({ key, value }) => (
          <li key={key}>
            {inline && typeof value === "string" && !/\n\s*\n/.test(value) ? (
              <Prose compact="item" text={value} />
            ) : (
              <Block value={value} inlineListItems={inline} />
            )}
          </li>
        ))}
    </ListTag>
  );
}

function Heading({ item }: { item: Data }) {
  const levels = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;
  const level = Number(item.level);
  const Tag =
    Number.isInteger(level) && level >= 1 && level <= 6 ? levels[level - 1] : "h3";

  return (
    <Tag>
      <Prose compact text={item.text ?? item.title} />
    </Tag>
  );
}
