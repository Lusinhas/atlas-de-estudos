import { type ReactNode, useId } from "react";
import type { Course } from "~/features/study/course";
import { CourseIcon } from "./marks";

interface PanelProps {
  title: ReactNode;
  meta?: string[];
  heading?: string;
  results?: boolean;
  children: ReactNode;
}

interface AboutProps {
  title: string;
  course?: Pick<Course, "icon" | "category">;
  description?: string;
  children?: ReactNode;
}

export function Panel({ title, meta = [], heading, results, children }: PanelProps) {
  const generated = useId();
  const id = heading ?? generated;

  return (
    <section
      className="sheet st-box"
      aria-labelledby={id}
      data-catalog-results={results || undefined}
      tabIndex={results ? -1 : undefined}
    >
      <header className="sheet-head">
        <h2 id={id}>{title}</h2>
        {meta.length > 0 && (
          <p className="meta">
            {meta.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>
        )}
      </header>
      {children}
    </section>
  );
}

export function About({ title, course, description, children }: AboutProps) {
  if (!description && !children) {
    return null;
  }

  const heading = course ? (
    <span className="st-about-title">
      <CourseIcon course={course} size={28} variant="glyph" />
      {title}
    </span>
  ) : (
    title
  );

  return (
    <Panel title={heading}>
      {description && <p className="st-about">{description}</p>}
      {children}
    </Panel>
  );
}
