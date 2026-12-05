import { Icon } from "~/ui/elements";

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

export function sectionOrder(path: string) {
  return destinations.findIndex(
    ([href]) => path === href || path.startsWith(`${href}/`),
  );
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

    return (
      <a
        href={href}
        key={href}
        aria-label={label}
        title={sync || login ? label : undefined}
        className={icon}
        aria-current={active ? "page" : undefined}
      >
        <span
          className="control-face"
          style={{ viewTransitionName: `atlas-${tools ? "tool" : "section"}-${icon}` }}
        >
          <Icon
            name={icon}
            size={tools ? 19 : 16}
            compact={sync ? "sync" : undefined}
          />
          {!login && <span className="control-label">{label}</span>}
        </span>
        {active && <i className="selected-face" aria-hidden="true" />}
      </a>
    );
  });
}
