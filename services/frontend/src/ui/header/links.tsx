import { AtlasIcon } from "~/ui/elements";

const sections = [
  ["/", "Início", "home"],
  ["/aulas", "Aulas", "lesson"],
  ["/questoes", "Questões", "question"],
  ["/redacoes", "Redações", "edit"],
  ["/provas", "Provas", "exam"],
  ["/treinos", "Treinos", "track"],
] as const;
const personal = [
  ["/caderno", "Meu caderno", "notebook"],
  ["/sincronizar", "Sincronizar aparelhos", "devices"],
  ["/admin", "Área editorial", "edit"],
] as const;

const destinations = [...sections, ...personal];

export function isSectionPage(path: string) {
  return path !== "/admin" && destinations.some(([href]) => href === path);
}

export function sectionSlide(from: number, to: number, distance: number) {
  const source = destinations[from]?.[0];
  const target = destinations[to]?.[0];
  if (
    !source ||
    !target ||
    source === target ||
    source === "/admin" ||
    target === "/admin"
  ) {
    return;
  }

  // O caderno e a sincronização ocupam a mesma posição após as seções de estudo.
  return Math.min(to, sections.length) < Math.min(from, sections.length)
    ? -distance
    : distance;
}

export function sectionOrder(path: string) {
  return destinations.findIndex(
    ([href]) => path === href || path.startsWith(`${href}/`),
  );
}

export function sectionLink(path: string) {
  const destination = destinations[sectionOrder(path)];

  if (path === "/busca") {
    return { href: "/busca", label: "Busca" };
  }

  if (destination && destination[0] !== "/") {
    const [href, name] = destination;
    return { href, label: href === "/aulas" ? "Biblioteca" : name };
  }
}

export function Links({
  path,
  tools = false,
  editorial = true,
  account,
}: {
  path: string;
  tools?: boolean;
  editorial?: boolean;
  account?: "account" | "login";
}) {
  const links: ReadonlyArray<readonly [string, string, string]> =
    tools && account
      ? [
          ...personal,
          account === "login"
            ? ["/?conta=entrar", "Entrar", account]
            : ["/conta", "Minha conta", account],
        ]
      : tools
        ? personal
        : sections;

  return links.map(([href, label, icon]) => {
    if (href === "/admin" && !editorial) {
      return null;
    }

    const active = path === href || path.startsWith(`${href}/`);
    const sync = icon === "devices";
    const login = icon === "login";

    const content = (
      <>
        <AtlasIcon
          name={icon}
          size={tools ? 19 : 16}
          compact={sync ? "sync" : undefined}
        />
        <span className="control-label">{label}</span>
      </>
    );

    return (
      <a
        href={href}
        key={href}
        aria-label={label}
        title={sync || login ? label : undefined}
        className={icon}
        aria-current={active ? "page" : undefined}
        data-section={tools ? undefined : icon}
      >
        <span className="control-face">{content}</span>
        {tools ? (
          active && (
            <>
              <i className="selected-face" aria-hidden="true" />
              <span className="control-face utility-ink" aria-hidden="true" inert>
                {content}
              </span>
            </>
          )
        ) : (
          <span className="section-window" inert aria-hidden="true">
            <span
              className={active ? "section-cut selected-face" : "section-cut"}
              style={{ clipPath: `var(--section-${icon}-clip)` }}
            >
              <span className="control-face">{content}</span>
            </span>
          </span>
        )}
      </a>
    );
  });
}
