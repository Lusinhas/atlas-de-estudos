import { useEffect, useState } from "react";
import { listRecords } from "~/features/notebook/local";
import { Meter } from "~/features/study/layout";
import { Icon } from "~/ui/elements";
import { useMember } from "./access";

interface Props {
  slug: string;
  total: number;
  href: string;
}

export function CourseProgress({ slug, total, href }: Props) {
  const member = useMember();
  const done = useCourseCount(slug, member);
  const started = !!done && done < total;

  return (
    <>
      {member && done !== undefined && total > 0 && (
        <div className="st-item-progress">
          <span>
            <b>{done}</b> de {total} {total === 1 ? "aula" : "aulas"}
          </span>
          <Meter label="Aulas concluídas" value={done} max={total} />
        </div>
      )}
      <a className={started ? "button primary small" : "button small"} href={href}>
        {started ? "Continuar" : done === total && done ? "Rever" : "Começar"}
        <Icon name="arrow" size={16} />
      </a>
    </>
  );
}

function useCourseCount(slug: string, member?: boolean) {
  const [done, setDone] = useState<number>();

  useEffect(() => {
    if (!member) {
      return;
    }

    let active = true;
    const prefix = `/aulas/${encodeURIComponent(slug)}/`;

    listRecords("progress")
      .then((rows) => {
        const lessons = rows.filter(
          ({ value }) =>
            value.completed !== false && String(value.href).startsWith(prefix),
        );

        if (active) {
          setDone(lessons.length);
        }
      })
      .catch(() => active && setDone(0));

    return () => {
      active = false;
    };
  }, [slug, member]);

  return done;
}
