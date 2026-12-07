import { Appearance } from "~/ui/appearance";
import { Icon } from "~/ui/elements";
import {
  closest,
  type Destination,
  notebookTools,
  type Section,
  sections,
} from "~/ui/header/order";

type Access = "account" | "login" | undefined;

interface SideProps {
  path: string;
  account: Access;
  editorial: boolean;
  collapsed?: boolean;
}

const hrefs = sections.flatMap(({ href, children = [] }) => [
  href,
  ...children.map(([child]) => child),
]);

export function Side({ path, account, editorial, collapsed }: SideProps) {
  const current = path === "/" ? "/" : closest(path, hrefs);

  return (
    <div id="secoes" className="side" popover="auto">
      <div className="side-inner">
        <Sections current={current} />
        {account === "account" && (
          <nav className="side-tools" aria-label="Seu caderno">
            <p className="menu-label">Seu caderno</p>
            <Links path={path} links={notebookTools} />
          </nav>
        )}
        <nav className="side-extra" aria-label="Conta">
          <p className="menu-label">Conta</p>
          <Links path={path} links={accountLinks(account, editorial)} />
        </nav>
        <div className="side-extra side-appearance">
          <Appearance name="aparencia-menu" />
        </div>
        <button
          type="button"
          className="side-fold"
          aria-controls="secoes"
          aria-expanded={!collapsed}
          data-side-toggle=""
        >
          <Icon name="panel" size={18} />
          <span className="side-label swap">
            <span className="side-close">Recolher menu</span>
            <span className="side-open">Expandir menu</span>
          </span>
        </button>
      </div>
    </div>
  );
}

function Sections({ current }: { current?: string }) {
  return (
    <nav className="side-sections" aria-label="Seções de estudo">
      <ul className="sections-rail" data-marks="sections">
        {sections.map((section) => (
          <Item key={section.href} section={section} current={current} />
        ))}
      </ul>
    </nav>
  );
}

function Item({ section, current }: { section: Section; current?: string }) {
  const child = section.children?.find(([href]) => href === current);
  const active = !child && section.href === current;
  const link = (
    <Link
      href={section.href}
      label={section.label}
      icon={section.icon}
      current={active}
      within={!!child}
      tip={!section.children}
    />
  );

  if (!section.children) {
    return <li>{link}</li>;
  }

  const id = `secoes${section.href.replaceAll("/", "-")}`;
  const inside = !!child || active;

  return (
    <li className="side-group" data-current={inside || undefined}>
      <div className="side-row">
        {link}
        <button
          type="button"
          className="side-more"
          aria-expanded={inside}
          aria-controls={id}
          aria-label={`Subseções de ${section.label}`}
          data-side-more=""
        >
          <Icon name="down" size={16} />
        </button>
      </div>
      <div className="side-sub-wrap" id={id}>
        <div className="side-sub-inner">
          <p className="side-sub-title" aria-hidden="true">
            {section.label}
          </p>
          <ul className="side-sub">
            {section.children.map(([href, label]) => (
              <li key={href}>
                <Link href={href} label={label} current={child?.[0] === href} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

interface LinkProps {
  href: string;
  label: string;
  icon?: string;
  current: boolean;
  within?: boolean;
  tip?: boolean;
}

function Link({ href, label, icon, current, within: open, tip }: LinkProps) {
  return (
    <a
      href={href}
      className={icon ? "tab side-link" : "tab side-sublink"}
      aria-current={current ? "page" : undefined}
      data-tip={tip ? label : undefined}
      data-open={open || undefined}
    >
      {current && <i className="tab-mark" aria-hidden="true" />}
      {icon && <Icon name={icon} size={20} />}
      <span className="side-label">{label}</span>
    </a>
  );
}

function Links({ path, links }: { path: string; links: readonly Destination[] }) {
  const current = closest(
    path,
    links.map(([href]) => href.split("?")[0]),
  );

  return (
    <ul className="side-list">
      {links.map(([href, label, icon]) => (
        <li key={href}>
          <a
            href={href}
            className="menu-item"
            aria-current={href === current ? "page" : undefined}
          >
            <Icon name={icon} size={16} />
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function accountLinks(account: Access, editorial: boolean): Destination[] {
  const entry: Destination[] =
    account === "account"
      ? [["/conta", "Minha conta", "account"]]
      : account === "login"
        ? [["/?conta=entrar", "Entrar", "login"]]
        : [];

  return editorial ? [...entry, ["/admin", "Área editorial", "edit"]] : entry;
}
