import { array, firstText, object, src, text } from "../data";
import { Expression } from "../math";
import { Figure } from "./figure";
import { fragments, inline } from "./inline";
import { Table } from "./table";

export interface Props {
  value: unknown;
  assets?: unknown;
}

export function Material({ value, assets }: Props) {
  if (typeof value === "string") {
    return value.trim() ? <p>{inline(value)}</p> : null;
  }

  const root = object(value);
  const blocks = Array.isArray(value) ? value : array(root.blocks ?? root.content);

  if (!blocks.length && root.type) {
    return <Block value={value} assets={assets} />;
  }

  if (!blocks.length && typeof root.text === "string") {
    return <p>{inline(root.text)}</p>;
  }

  return (
    <>
      {fragments(blocks).map(({ key, value }) => (
        <Block key={key} value={value} assets={assets} />
      ))}
    </>
  );
}

function Block({ value, assets }: Props) {
  const block = object(value);
  const type = text(block.type);
  const content = inline(block.text ?? block.content ?? block.children ?? value);

  switch (type) {
    case "heading":
      return block.level === 2 ? <h2>{content}</h2> : <h3>{content}</h3>;
    case "quote":
    case "blockquote":
      return <blockquote>{content}</blockquote>;
    case "list": {
      const List = block.ordered === true ? "ol" : "ul";

      return (
        <List>
          {fragments(block.items).map(({ key, value }) => (
            <li key={key}>{inline(value)}</li>
          ))}
        </List>
      );
    }
    case "image":
    case "figure":
      return <Figure value={block} assets={assets} />;
    case "table":
      return <Table value={block} />;
    case "code":
      return (
        <pre>
          <code>{content}</code>
        </pre>
      );
    case "equation":
    case "formula":
      return (
        <Expression
          source={firstText(block.latex, block.tex, block.text)}
          display={block.display === true}
        />
      );
    case "callout":
      return (
        <aside className="study-note">
          {block.title ? <strong>{text(block.title)}</strong> : null}
          <p>{content}</p>
        </aside>
      );
    case "source": {
      const href = src(block.url);

      return (
        <p className="study-meta">
          {href ? <a href={href}>{content || "Consultar fonte"}</a> : content}
        </p>
      );
    }
    default:
      return content ? <p>{content}</p> : null;
  }
}
