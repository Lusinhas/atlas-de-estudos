import { Link } from "react-router";

import { readingPath } from "@/application/data";
import { FoldIcon, Icon } from "@/ui";
import { Inline } from "@/ui/material";

import { lines } from "../text";
import type { Unit } from "../types";

export function UnitIntro({
  unit,
  course,
  current,
}: {
  unit: Unit;
  course: string;
  current: string;
}) {
  const first = unit.lessons[0];

  if (unit.opening.length) {
    return (
      <details className="sequenceIntroduction">
        <summary>
          <span>
            Introdução à unidade <strong>{unit.title}</strong>
          </span>
          <FoldIcon />
        </summary>
        <div className="foldBody">
          <div className="unitProse">
            {lines(unit.opening).map(({ value: paragraph, key }) => (
              <p key={key}>
                <Inline text={paragraph} />
              </p>
            ))}
          </div>
        </div>
      </details>
    );
  }

  if (!first || first.slug === current) {
    return null;
  }

  return (
    <Link className="unitOpening" to={readingPath(course, first.slug)} viewTransition>
      <Icon name="book" size={17} />
      <span>
        <small>Abertura da unidade</small>
        <strong>{first.title}</strong>
      </span>
    </Link>
  );
}
