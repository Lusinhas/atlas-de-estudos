import { useEffect, useState } from "react";
import { listRecords } from "~/features/notebook/local";
import { Meter } from "~/features/study/layout";
import { Icon } from "~/ui/elements";
import { useMember } from "./access";

interface Props {
  slug: string;
  total: number;
}

interface StatusProps {
  member?: boolean;
  done?: number;
  total: number;
  label: string;
  unit: [singular: string, plural: string];
}

export function CourseProgress({ slug, total }: Props) {
  const member = useMember();
  const done = useCount(`/aulas/${encodeURIComponent(slug)}/`, false, member);

  return (
    <Status
      member={member}
      done={done}
      total={total}
      label="Aulas concluídas"
      unit={["aula", "aulas"]}
    />
  );
}

export function TrackProgress({ slug, total }: Props) {
  const member = useMember();
  const done = useCount(`/treinos/${encodeURIComponent(slug)}`, true, member);

  return (
    <Status
      member={member}
      done={done}
      total={total}
      label="Atividades concluídas"
      unit={["atividade", "atividades"]}
    />
  );
}

function Status({ member, done, total, label, unit }: StatusProps) {
  const count = member ? (done ?? 0) : 0;
  const cue = !count ? "Começar" : count < total ? "Continuar" : "Rever";

  return (
    <>
      {member && !!done && total > 0 && (
        <span className="st-item-progress arrive">
          <span>
            <b>{done}</b>/{total} {total === 1 ? unit[0] : unit[1]}
          </span>
          <Meter label={label} value={done} max={total} />
        </span>
      )}
      <span className="button small st-item-cue" aria-hidden="true">
        <span key={cue} className="arrive">
          {cue}
        </span>
        <Icon name="arrow" size={16} />
      </span>
    </>
  );
}

function useCount(path: string, training: boolean, member?: boolean) {
  const [done, setDone] = useState<number>();

  useEffect(() => {
    if (!member) {
      return;
    }

    let active = true;
    const matches = (href: string) =>
      training ? href === path : href.startsWith(path);

    listRecords("progress")
      .then((rows) => {
        const records = rows.filter(
          ({ value }) =>
            value.completed !== false &&
            !!value.trainingId === training &&
            matches(String(value.href)),
        );

        if (active) {
          setDone(records.length);
        }
      })
      .catch(() => active && setDone(0));

    return () => {
      active = false;
    };
  }, [path, training, member]);

  return done;
}
