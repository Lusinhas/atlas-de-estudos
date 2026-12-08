import { type ReactNode, useId } from "react";
import { Icon } from "~/ui/elements";
import { useNumber } from "./numbers";

type Tag = "section" | "article" | "nav";

export interface BoxProps {
  title: ReactNode;
  children?: ReactNode;
  id?: string;
  icon?: string;
  aside?: ReactNode;
  sub?: ReactNode;
  foot?: ReactNode;
  tag?: Tag;
  level?: 2 | 3;
  label?: string;
  className?: string;
  bare?: boolean;
}

export function Box(props: BoxProps) {
  const { id, tag: Tag = "section", children, foot, bare, label } = props;
  const generated = useId();
  const titleId = id ? `${id}-titulo` : generated;
  const classes = ["sheet st-box", props.className].filter(Boolean).join(" ");

  return (
    <Tag
      id={id}
      className={classes}
      aria-labelledby={label ? undefined : titleId}
      aria-label={label}
    >
      <Head {...props} titleId={titleId} />
      {bare ? children : <div className="sheet-body">{children}</div>}
      {foot && <footer className="sheet-foot st-box-foot">{foot}</footer>}
    </Tag>
  );
}

function Head(props: BoxProps & { titleId: string }) {
  const { id, title, icon, aside, sub, level, titleId } = props;
  const number = useNumber(id);
  const Heading = level === 3 ? "h3" : "h2";

  return (
    <header className="sheet-head">
      <Heading id={titleId} className="st-box-title">
        {number ? (
          <span className="sheet-number" aria-hidden="true">
            {number}
          </span>
        ) : (
          icon && <Icon name={icon} size={16} />
        )}
        <span className="st-box-name">{title}</span>
      </Heading>
      {aside}
      {sub && <div className="st-box-sub">{sub}</div>}
    </header>
  );
}
