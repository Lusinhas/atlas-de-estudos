import { Icon } from "~/ui/elements";
import { type Destination, type Section, sections } from "~/ui/header/order";

interface LinkProps {
  to: Destination;
  sub?: boolean;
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
              <SideLink to={target(section)} current={section.href === current} tip />
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

function Group({ section, current }: { section: Section; current?: string }) {
  const child = section.children?.find(([href]) => href === current);
  const id = `secoes${section.href.replaceAll("/", "-")}`;
  const inside = !!child || section.href === current;

  return (
    <li
      className="side-group"
      data-area={section.area}
      data-current={inside || undefined}
    >
      <div className="side-row">
        <SideLink to={target(section)} current={inside && !child} within={!!child} />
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
          {props.section.children?.map((item) => (
            <li key={item[0]}>
              <SideLink to={item} current={props.current === item[0]} sub />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function target({ href, label, icon }: Section): Destination {
  return [href, label, icon];
}

function SideLink({ to, current, within, tip, sub }: LinkProps) {
  const [href, label, icon] = to;

  return (
    <a
      href={href}
      className={sub ? "tab side-sublink" : "tab side-link"}
      aria-current={current ? "page" : undefined}
      data-tip={tip ? label : undefined}
      data-open={within || undefined}
    >
      {current && <i className="tab-mark" aria-hidden="true" />}
      <Icon name={icon} size={20} />
      <span className="side-label">{label}</span>
      {sub && <Icon name={current ? "check" : "arrow"} size={16} />}
    </a>
  );
}
