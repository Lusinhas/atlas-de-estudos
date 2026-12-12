import { type ReactNode, type Ref, useId } from "react";
import { Icon } from "~/ui/elements";
import { useFlat } from "./flat";

type Tag = "section" | "article" | "nav";

export interface BoxProps {
  ref?: Ref<HTMLElement>;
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
  card?: boolean;
}

export function Box(props: BoxProps) {
  const flat = useFlat() && !props.card;

  return flat ? <Part {...props} /> : <Sheet {...props} />;
}

function Sheet(props: BoxProps) {
  const { id, tag: Tag = "section", children, foot, bare } = props;
  const naming = useNaming(props);
  const classes = ["sheet st-box", props.className].filter(Boolean).join(" ");

  return (
    <Tag ref={props.ref} id={id} className={classes} {...naming.attributes}>
      <header className="sheet-head">
        <Title {...props} titleId={naming.titleId} />
        {props.aside}
        {props.sub && <div className="st-box-sub">{props.sub}</div>}
      </header>
      {bare ? children : <div className="sheet-body">{children}</div>}
      {foot && <footer className="sheet-foot st-box-foot">{foot}</footer>}
    </Tag>
  );
}

function Part(props: BoxProps) {
  const { id, tag: Tag = "section", children, foot } = props;
  const naming = useNaming(props);
  const classes = ["st-part", props.className].filter(Boolean).join(" ");

  return (
    <Tag ref={props.ref} id={id} className={classes} {...naming.attributes}>
      <header className="st-part-head">
        <Title {...props} titleId={naming.titleId} />
        {props.aside}
        {props.sub && <div className="st-box-sub">{props.sub}</div>}
      </header>
      {children}
      {foot && <footer className="st-part-foot">{foot}</footer>}
    </Tag>
  );
}

function useNaming({ id, label }: BoxProps) {
  const generated = useId();
  const titleId = id ? `${id}-titulo` : generated;
  const attributes = label ? { "aria-label": label } : { "aria-labelledby": titleId };

  return { titleId, attributes };
}

function Title({ title, icon, level, titleId }: BoxProps & { titleId: string }) {
  const Heading = level === 3 ? "h3" : "h2";

  return (
    <Heading id={titleId} className="st-box-title">
      {icon && <Icon name={icon} size={16} />}
      <span className="st-box-name">{title}</span>
    </Heading>
  );
}
