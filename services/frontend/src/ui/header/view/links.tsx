import { Icon } from "~/ui/elements";
import { type Destination, personal, within } from "~/ui/header/order";

type Access = "account" | "login" | undefined;

const login: Destination = ["/?conta=entrar", "Entrar", "login"];

export function Links({ path, access }: { path: string; access: Access }) {
  const tools = personal.filter(([href]) => href !== "/admin");
  const links = { account: tools, login: [login], none: [] }[access ?? "none"];

  return links.map(([href, label, icon]) => {
    const active = within(path, href);

    return (
      <a
        href={href}
        key={href}
        className={`tab ${icon}`}
        aria-current={active ? "page" : undefined}
        title={label}
        data-tip={label}
      >
        {active && <i className="tab-mark" aria-hidden="true" />}
        <Icon name={icon} size={20} />
        <span className="tab-label">{label}</span>
      </a>
    );
  });
}
