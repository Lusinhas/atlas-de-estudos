import { Fragment, useLayoutEffect, useRef } from "react";
import type { EditorState } from "~/features/editor/session/state";
import { Icon } from "~/ui/elements";
import { paintTabs } from "~/ui/tabs";
import { groups, sections } from "./sections";

export interface Step {
  label: string;
  href?: string;
}

export function EditorNav({ state }: { state: EditorState }) {
  const rail = useRail();

  return (
    <nav className="editor-nav" aria-label="Áreas administrativas">
      <p className="window-title editor-nav-title">Área editorial</p>
      <div ref={rail} className="editor-nav-links">
        <Link href="/admin" label="Visão geral" icon="home" />
        {groups(state).map(([label, keys]) => (
          <Fragment key={label}>
            <span className="editor-nav-group">{label}</span>
            {keys.map((key) => (
              <Link
                key={key}
                href={`/admin/${key}`}
                label={sections[key][0]}
                icon={sections[key][1]}
                current={key === state.section}
              />
            ))}
          </Fragment>
        ))}
      </div>
    </nav>
  );
}

function Link({
  href,
  label,
  icon,
  current,
}: Step & { icon: string; current?: boolean }) {
  const face = (
    <>
      <Icon name={icon} size={16} />
      <span>{label}</span>
    </>
  );

  return (
    <a href={href} aria-current={current ? "page" : undefined}>
      {face}
      <span className="editor-nav-mark" aria-hidden="true">
        {face}
      </span>
    </a>
  );
}

function useRail() {
  const rail = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const links = rail.current;
    const current = links?.querySelector<HTMLElement>('[aria-current="page"]');

    if (links && current && links.scrollWidth > links.clientWidth) {
      links.scrollLeft =
        current.offsetLeft - (links.clientWidth - current.offsetWidth) / 2;
    }

    return links ? paintTabs(links) : undefined;
  }, []);

  return rail;
}

export function Trail({ steps }: { steps: Step[] }) {
  const trail: Step[] = [{ label: "Início", href: "/" }, ...steps];

  return (
    <nav className="crumb" aria-label="Caminho da página">
      {trail.map((step, index) => (
        <Fragment key={step.label}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {step.href && index < trail.length - 1 ? (
            <a href={step.href}>{step.label}</a>
          ) : (
            <span aria-current="page">{step.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
