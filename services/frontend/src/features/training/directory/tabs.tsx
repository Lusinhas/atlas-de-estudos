import { useLayoutEffect, useRef } from "react";
import { places } from "~/features/study/routing";
import { Icon } from "~/ui/elements";
import { paintTabs } from "~/ui/marks";

const sections = [
  ["/treinos", "Treinos por disciplina", "track"],
  [places.strategies.href, places.strategies.label, "compass"],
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
      {sections.map(([href, label, icon]) => (
        <a key={href} href={href} aria-current={href === current ? "page" : undefined}>
          <Icon name={icon} size={16} />
          {label}
        </a>
      ))}
    </nav>
  );
}
