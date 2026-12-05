import type { ReactNode } from "react";
import { array, firstText, identifier, object, src } from "../data";
import { Notation } from "../math";

export function inline(value: unknown): ReactNode {
  if (Array.isArray(value)) {
    return fragments(value).map(({ key, value: entry }) => {
      const row = object(entry);
      const label = inline(row.text ?? row.children ?? entry);
      const href = src(row.href);

      if (href) {
        return (
          <a key={key} href={href}>
            {label}
          </a>
        );
      }
      if (row.bold === true || row.type === "strong") {
        return <strong key={key}>{label}</strong>;
      }
      if (row.italic === true || row.type === "emphasis") {
        return <em key={key}>{label}</em>;
      }
      return <span key={key}>{label}</span>;
    });
  }

  const text = firstText(value, object(value).text, object(value).label);

  return text ? <Notation text={text} /> : null;
}

export function fragments(input: unknown) {
  return array(input).map((value, position) => {
    const { id, key } = object(value);
    const stable = identifier(id) || identifier(key);

    return { value, key: stable ? `id-${stable}` : `position-${position}` };
  });
}
