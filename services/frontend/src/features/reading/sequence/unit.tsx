import type { Lesson, Study } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { Icon, PanelSummary } from "~/ui/elements";
import { Content } from "./steps";

type Unit = NonNullable<Study["unit"]>;
type Entry = NonNullable<Unit["lessons"]>[number];
type Target = NonNullable<ReturnType<typeof unitLink>>;

interface Props {
  unit: Unit;
  lesson: Lesson;
  base: string;
}

export function UnitIntroduction({ unit, lesson, base }: Props) {
  const entries = Array.isArray(unit.lessons) ? unit.lessons : [];
  const links = entries
    .map((entry) => unitLink(entry, lesson))
    .filter((item): item is Target => item !== null);

  if (!unit.opening?.length && !links.length) {
    return null;
  }

  return (
    <details className="st-unit disclosure">
      <PanelSummary className="st-row st-step">
        <Content
          label="Introdução à unidade"
          title={unit.title}
          icon="lesson"
          end={
            <span className="st-fold">
              <Icon name="down" size={16} />
            </span>
          }
        />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="st-unit-body">
          {unit.opening?.map((text) => (
            <RichText key={text} value={text} />
          ))}
          {links.map((item) => (
            <a
              key={item.slug}
              href={`${base}/${encodeURIComponent(item.slug)}`}
              aria-current={item.current ? "page" : undefined}
            >
              {item.title}
            </a>
          ))}
        </div>
      </div>
    </details>
  );
}

export function unitLink(entry: Entry | undefined, lesson: Lesson) {
  const targets =
    typeof entry === "string" ? [entry] : [entry?.urlSlug, entry?.slug, entry?.id];
  const slug = targets.find(
    (target) =>
      typeof target === "string" &&
      target.trim() &&
      !["null", "undefined"].includes(target.trim()),
  );

  if (!slug) {
    return null;
  }

  const current = [lesson.urlSlug, lesson.slug, lesson.id].includes(slug);
  const title =
    (typeof entry === "object" && entry?.title) ||
    (current ? lesson.title : slug.replace(/-+/g, " "));

  return { slug, current, title };
}
