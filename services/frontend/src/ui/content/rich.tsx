import { keyed } from "~/ui/common/keys";
import { Media, Table } from "./objects";
import { Prose } from "./prose";

type Data = Record<string, unknown>;

export function RichText({ value }: { value: unknown }) {
  return (
    <div className="rich">
      <Block value={value} />
    </div>
  );
}

function Block({ value }: { value: unknown }) {
  if (Array.isArray(value)) {
    return (
      <>
        {keyed(value).map(({ key, value: block }) => (
          <Block key={key} value={block} />
        ))}
      </>
    );
  }

  if (!value || typeof value !== "object") {
    return <Prose text={value} />;
  }

  const item = value as Data;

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
      return <List items={item.items} ordered={item.ordered === true} />;
    default:
      return (
        <Block
          value={item.text ?? item.blocks ?? item.content ?? item.body ?? item.markdown}
        />
      );
  }
}

function List({ items, ordered }: { items: unknown; ordered: boolean }) {
  const ListTag = ordered ? "ol" : "ul";

  return (
    <ListTag>
      {Array.isArray(items) &&
        keyed(items).map(({ key, value }) => (
          <li key={key}>
            <Block value={value} />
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
