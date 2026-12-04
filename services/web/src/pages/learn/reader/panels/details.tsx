import type { ReactNode } from "react";

import { FoldIcon, Icon } from "@/ui/symbols";

interface Props {
  id?: string;
  title: string;
  icon: "book" | "write";
  className: string;
  aliases?: string[];
  children: ReactNode;
}

export function ReadingPanel({ id, title, icon, className, aliases, children }: Props) {
  return (
    <details id={id} className={`readingPanel ${className}`}>
      <summary>
        <span className="sourceMark">
          {aliases?.map((alias) => (
            <span className="sourceAnchor" aria-hidden="true" id={alias} key={alias} />
          ))}
          <Icon name={icon} size={19} />
        </span>
        <strong className="sourceLabel">{title}</strong>
        <FoldIcon />
      </summary>
      <div className="foldBody">{children}</div>
    </details>
  );
}
