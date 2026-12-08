import { useEffect, useState } from "react";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { useLeaving } from "~/ui/interaction";
import {
  currentLink,
  homeBack,
  matchLinks,
  type SettingsGroup,
  type SettingsLink,
  type SettingsMenu,
} from "./menu";

interface NavProps {
  menu: SettingsMenu;
  path: string;
}

export function SettingsNav({ menu, path }: NavProps) {
  const { shortName } = useSite();
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const current = currentLink(menu, path);
  const groups = matchLinks(menu, query);
  const back = menu.back ?? homeBack(shortName);
  const hint = menu.placeholder ?? "Buscar configurações";
  const shown = useLeaving<SettingsGroup, HTMLDivElement>(groups, groupKey);

  useEffect(() => setReady(true), []);

  return (
    <nav className="settings-nav" aria-label={menu.label}>
      <a className="tab side-link settings-back" href={back.href} data-tip={back.label}>
        <Icon name="back" size={20} />
        <span className="side-label">{back.label}</span>
      </a>
      {menu.context && <p className="settings-context">{menu.context}</p>}
      <label className="settings-find" hidden={!ready}>
        <span className="visually-hidden">{hint}</span>
        <Icon name="search" size={14} />
        <input
          type="search"
          placeholder={hint}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="settings-groups" ref={shown.list}>
        {shown.entries.map(({ key, item }) => (
          <Group key={key} group={item} current={current} />
        ))}
      </div>
      {!groups.length && (
        <p className="settings-none" role="status">
          Nenhuma configuração encontrada.
        </p>
      )}
    </nav>
  );
}

function Group({ group, current }: { group: SettingsGroup; current?: string }) {
  const links = useLeaving<SettingsLink, HTMLUListElement>(group.links, linkKey);

  return (
    <div className="settings-group">
      {group.label && <p className="menu-label">{group.label}</p>}
      <ul className="sections-rail" ref={links.list}>
        {links.entries.map(({ key, item: { href, label, icon } }) => (
          <li key={key}>
            <a
              href={href}
              className="tab side-link"
              aria-current={href === current ? "page" : undefined}
              data-tip={label}
            >
              {href === current && <i className="tab-mark" aria-hidden="true" />}
              <Icon name={icon} size={20} />
              <span className="side-label">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function groupKey(group: SettingsGroup) {
  return group.label ?? "geral";
}

function linkKey(link: SettingsLink) {
  return link.href;
}
