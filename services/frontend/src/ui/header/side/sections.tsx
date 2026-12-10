import { Icon } from "~/ui/elements";
import { type Section, sections } from "~/ui/header/order";

interface LinkProps {
  href: string;
  label: string;
  icon?: string;
  current: boolean;
  within?: boolean;
  tip?: boolean;
}

export function Sections({ current }: { current?: string }) {
  return (
    <nav className="side-sections" aria-label="Seções de estudo">
      <ul className="sections-rail" data-marks="sections">
        {sections.map((section) =>
          section.children ? (
            <Group key={section.href} section={section} current={current} />
          ) : (
            <li key={section.href}>
              <SideLink {...target(section)} current={section.href === current} tip />
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

function Group({ section, current }: { section: Section; current?: string }) {
  const child = section.children?.find(([href]) => href === current);
  const active = !child && section.href === current;
  const id = `secoes${section.href.replaceAll("/", "-")}`;
  const inside = !!child || active;

  return (
    <li className="side-group" data-current={inside || undefined}>
      <div className="side-row">
        <SideLink {...target(section)} current={active} within={!!child} />
        <button
          type="button"
          className="side-more"
          aria-expanded={inside}
          aria-controls={id}
          aria-label={`Subseções de ${section.label}`}
          data-side-more=""
          data-tip={section.label}
        >
          <Icon name="down" size={16} />
        </button>
      </div>
      <Children id={id} section={section} current={child?.[0]} />
    </li>
  );
}

function Children(props: { id: string; section: Section; current?: string }) {
  return (
    <div className="side-sub-wrap" id={props.id}>
      <div className="side-sub-inner">
        <p className="side-sub-title" aria-hidden="true">
          {props.section.label}
        </p>
        <ul className="side-sub">
          {props.section.children?.map(([href, label]) => (
            <li key={href}>
              <SideLink href={href} label={label} current={props.current === href} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function target({ href, label, icon }: Section) {
  return { href, label, icon };
}

function SideLink({ href, label, icon, current, within, tip }: LinkProps) {
  return (
    <a
      href={href}
      className={icon ? "tab side-link" : "tab side-sublink"}
      aria-current={current ? "page" : undefined}
      data-tip={tip ? label : undefined}
      data-open={within || undefined}
    >
      {current && <i className="tab-mark" aria-hidden="true" />}
      {icon && <Icon name={icon} size={20} />}
      <span className="side-label">{label}</span>
    </a>
  );
}
