import { Icon } from "~/ui/elements";
import { type Destination, personal, within } from "~/ui/header/order";

type Access = "account" | "login" | undefined;

const login: Destination = ["/?conta=entrar", "Entrar", "login"];

export function Links({ path, account }: { path: string; account: Access }) {
  const tools = personal.filter(([href]) => href !== "/admin");
  const links = account === "login" ? [...tools, login] : tools;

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

export function Account(props: { path: string; account: Access; editorial: boolean }) {
  if (props.account !== "account") {
    return null;
  }

  const items: Destination[] = [["/conta", "Minha conta", "account"]];

  if (props.editorial) {
    items.push(["/admin", "Área editorial", "edit"]);
  }

  return (
    <div className="mast-account">
      <button type="button" className="mast-menu-trigger" popoverTarget="menu-conta">
        <Icon name="account" size={20} />
        <span className="tab-label">Minha conta</span>
        <Icon name="down" size={16} />
      </button>
      <div id="menu-conta" popover="auto" className="menu account-menu">
        <nav aria-label="Conta">
          {items.map(([href, label, icon]) => (
            <a
              key={href}
              className="menu-item"
              href={href}
              aria-current={within(props.path, href) ? "page" : undefined}
            >
              <Icon name={icon} size={16} />
              {label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
