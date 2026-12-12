import { createContext, type ReactNode, useContext, useEffect, useRef } from "react";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";

interface PanelProps {
  title: string;
  icon?: string;
  confirmed?: boolean;
  back?: string;
  step?: string;
  description?: ReactNode;
  children: ReactNode;
}

export const IdentityFrame = createContext<"page" | "dialog">("page");

export function IdentityBack({ href }: { href: string }) {
  return (
    <nav className="identity-trail" aria-label="Retorno">
      <a className="identity-back" href={href}>
        <Icon name="back" size={16} />
        {href === "/" ? "Voltar ao início" : "Voltar para a entrada"}
      </a>
    </nav>
  );
}

export function IdentityPanel(props: PanelProps) {
  const { title, back, step, description, children } = props;
  const dialog = useContext(IdentityFrame) === "dialog";
  const frame = useTitle(title, !dialog);
  const Heading = dialog ? "h2" : "h1";
  const head = (
    <>
      {back && !(dialog && back === "/") && <IdentityBack href={back} />}
      <header
        className="identity-head graph-paper"
        data-confirmed={props.confirmed || undefined}
      >
        <span className="identity-mark" aria-hidden="true">
          <Icon name={props.icon ?? "lesson"} size={24} />
        </span>
        <Heading id={dialog ? "access-title" : "identity-title"} tabIndex={-1}>
          {title}
        </Heading>
        {description && <p>{description}</p>}
      </header>
      <div className="identity-content">
        <div className="identity-step" key={step ?? title}>
          {children}
        </div>
      </div>
    </>
  );

  return dialog ? (
    <div className="identity-card access-panel">{head}</div>
  ) : (
    <div ref={frame} className="wrap page identity">
      <div className="identity-card">{head}</div>
    </div>
  );
}

function useTitle(title: string, page: boolean) {
  const { name } = useSite();
  const frame = useRef<HTMLDivElement>(null);
  const previous = useRef(title);

  useEffect(() => {
    if (!page) {
      return;
    }

    document.title = `${title} · ${name}`;

    if (title === previous.current) {
      return;
    }

    frame.current?.querySelector<HTMLElement>("#identity-title")?.focus({
      preventScroll: true,
    });
    previous.current = title;
  }, [title, page, name]);

  return frame;
}
