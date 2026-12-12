import type { ReactNode } from "react";
import { MotionToggle, ThemeChoice } from "~/ui/appearance";
import { Icon } from "~/ui/elements";
import type { SettingsLink } from "~/ui/settings";
import { Avatar } from "./avatar";

interface UserRowProps {
  person: { name: string; role: string; avatar?: string };
  gear?: SettingsLink;
  links: SettingsLink[];
  path: string;
  note?: ReactNode;
  children: ReactNode;
}

export function UserRow({ person, gear, links, path, note, children }: UserRowProps) {
  return (
    <div className="side-account">
      <button
        type="button"
        className="side-user"
        popoverTarget="menu-conta"
        aria-label={`Menu da conta de ${person.name}`}
        data-tip={person.name}
      >
        <Avatar name={person.avatar} />
        <span className="side-name">{person.name}</span>
      </button>
      {gear && <Gear link={gear} path={path} />}
      <div id="menu-conta" popover="auto" className="menu account-menu">
        <div className="account-head">
          <Avatar name={person.avatar} />
          <p>
            <strong>{person.name}</strong>
            <span>{person.role}</span>
          </p>
        </div>
        <nav className="menu-group" aria-label="Conta">
          {links.map((link) => (
            <MenuLink key={link.href} {...link} path={path} />
          ))}
          <ThemeChoice name="aparencia-conta" />
        </nav>
        <div className="menu-group">
          <MotionToggle row />
          {note}
        </div>
        {children}
      </div>
    </div>
  );
}

function Gear({ link, path }: { link: SettingsLink; path: string }) {
  return (
    <a
      className="side-gear"
      href={link.href}
      aria-label={link.label}
      aria-current={path === link.href ? "page" : undefined}
      data-tip={link.label}
    >
      <Icon name="settings" size={16} />
    </a>
  );
}

export function MenuLink(props: SettingsLink & { path: string }) {
  const current = props.path === props.href || props.path.startsWith(`${props.href}/`);

  return (
    <a
      className="menu-item"
      href={props.href}
      aria-current={current ? "page" : undefined}
    >
      <Icon name={props.icon} size={16} />
      {props.label}
    </a>
  );
}
