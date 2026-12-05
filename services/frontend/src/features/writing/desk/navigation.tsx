import type { EssayLibraryDto } from "@atlas/core";
import { Link, useNavigation } from "react-router";
import { count } from "@/application/data";
import { Icon } from "@/ui";
import { RailFace, useRail } from "@/ui/shell/tabs";

const shelves = [
  {
    id: "prompts",
    title: "Propostas",
    singular: "proposta",
    icon: "write",
    href: "/redacoes",
  },
  {
    id: "models",
    title: "Modelos",
    singular: "modelo",
    icon: "book",
    href: "/redacoes/modelos",
  },
  {
    id: "repertoires",
    title: "Repertórios",
    singular: "repertório",
    icon: "compass",
    href: "/redacoes/repertorios",
  },
] as const;

type DeskProps = {
  active: keyof EssayLibraryDto["counts"];
  counts: EssayLibraryDto["counts"];
};

export function WritingDesk({ active, counts }: DeskProps) {
  const pending = useNavigation().location?.pathname;
  const current = shelves.find(({ id }) => id === active)?.href ?? "/redacoes";
  const rail = useRail(current, pending);

  return (
    <nav
      ref={rail}
      data-rail-memory="writing"
      data-siblings="shelves"
      className="writingDesk paintRail"
      aria-label="Áreas da oficina de redação"
    >
      {shelves.map(({ id, title, singular, href, icon }) => {
        const total = counts[id];
        const amount = count(total, singular, `${singular}s`);
        const caption = total ? amount : "Acervo em preparação";

        const content = (
          <>
            <span className="shelfSymbol">
              <Icon name={icon} size={23} />
            </span>
            <span>
              <strong>{title}</strong>
              <small>{id !== active && total ? `Explorar ${amount}` : caption}</small>
            </span>
          </>
        );

        return (
          <Link
            to={href}
            key={id}
            id={id === "repertoires" ? "repertorio" : undefined}
            className="writingShelf"
            data-tab=""
            data-relief=""
            aria-current={id === active ? "page" : undefined}
            viewTransition
          >
            {content}
            <RailFace>{content}</RailFace>
          </Link>
        );
      })}
    </nav>
  );
}
