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
const compact = new Set(["notebook", "devices", "login"]);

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
  skip,
}: {
  path: string;
  tools?: boolean;
  editorial?: boolean;
  account?: "account" | "login";
  skip?: readonly string[];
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
    if ((href === "/admin" && !editorial) || skip?.includes(href)) {
      return null;
    }

    const active = path === href || path.startsWith(`${href}/`);

    return (
      <a
        href={href}
        key={href}
        className={`tab ${icon}`}
        aria-current={active ? "page" : undefined}
        aria-label={tools ? label : undefined}
        title={tools && compact.has(icon) ? label : undefined}
        data-section={tools ? undefined : icon}
      >
        <AtlasIcon name={icon} size={16} />
        <span className="tab-label">{label}</span>
      </a>
    );
  });
}
