import { Move, NextStep } from "~/features/practice/layout";
import { Icon } from "~/ui/elements";
import type { Route } from "./route";

interface TurnProps {
  href?: string;
  label: string;
  short: string;
  forward?: boolean;
}

export function Steps({ route }: { route: Route }) {
  const { back, previous, next } = route;
  const single = !previous && !next;

  return (
    <NextStep detail={route.position} icon={single ? "compass" : undefined}>
      <Move
        href={back.href}
        tone={single ? undefined : "quiet"}
        icon={single ? "back" : "list"}
      >
        {back.label}
      </Move>
      {!single && (
        <div className="group pr-turns">
          <Turn href={previous} label="Questão anterior" short="Anterior" />
          <Turn href={next} label="Próxima questão" short="Próxima" forward />
        </div>
      )}
    </NextStep>
  );
}

function Turn({ href, label, short, forward = false }: TurnProps) {
  const content = (
    <>
      {!forward && <Icon name="back" size={16} />}
      <span className="visually-hidden">{label}</span>
      <span className="pr-turn-full" aria-hidden="true">
        {label}
      </span>
      <span className="pr-turn-short" aria-hidden="true">
        {short}
      </span>
      {forward && <Icon name="arrow" size={16} />}
    </>
  );

  if (!href) {
    return (
      <span className="button" aria-disabled="true">
        {content}
      </span>
    );
  }

  return (
    <a className="button" href={href}>
      {content}
    </a>
  );
}
