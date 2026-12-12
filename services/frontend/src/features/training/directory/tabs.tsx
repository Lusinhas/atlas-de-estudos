import { useLayoutEffect, useRef } from "react";
import { places } from "~/features/study/routing";
import { Icon } from "~/ui/elements";
import { paintTabs } from "~/ui/marks";

const sections = [
  ["/treinos", "Treinos por disciplina", "Por disciplina", "track"],
  [places.strategies.href, places.strategies.label, "Estratégias", "compass"],
] as const;

export function Sections({ current }: { current: string }) {
  const rail = useRef<HTMLElement>(null);

  useLayoutEffect(() => (rail.current ? paintTabs(rail.current) : undefined), []);

  return (
    <nav
      ref={rail}
      className="tabs st-sections"
      data-tab-strip
      aria-label="Seções dos treinos"
    >
      {sections.map(([href, label, short, icon]) => (
        <a
          key={href}
          href={href}
          aria-label={label}
          aria-current={href === current ? "page" : undefined}
          data-short={short}
        >
          <Icon name={icon} size={16} />
          <span className="st-section-full">{label}</span>
        </a>
      ))}
    </nav>
  );
}
