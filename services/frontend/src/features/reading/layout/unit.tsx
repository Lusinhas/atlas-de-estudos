import type { Lesson, Study } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { Icon, PanelSummary } from "~/ui/elements";

type Unit = NonNullable<Study["unit"]>;
type Entry = NonNullable<Unit["lessons"]>[number];

export function UnitIntroduction({
  unit,
  lesson,
  base,
}: {
  unit: Unit;
  lesson: Lesson;
  base: string;
}) {
  const entries = Array.isArray(unit.lessons) ? unit.lessons : [];
  const links = entries.map((entry) => unitLink(entry, lesson));
  if (!unit.opening?.length && !links.some(Boolean)) {
    return null;
  }

  return (
    <details className="disclosure">
      <PanelSummary className="st-sequence-row press-feedback">
        <span className="st-sequence-copy">
          <span className="eyebrow">Introdução à unidade</span>
          <strong>{unit.title}</strong>
        </span>
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="st-sequence-unit">
          {unit.opening?.map((text) => (
            <RichText key={text} value={text} />
          ))}
          {links.map(
            (item) =>
              item && (
                <a
                  key={item.slug}
                  href={`${base}/${encodeURIComponent(item.slug)}`}
                  aria-current={item.current ? "page" : undefined}
                >
                  {item.title}
                </a>
              ),
          )}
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
