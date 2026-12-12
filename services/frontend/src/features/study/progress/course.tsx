import { useEffect, useState } from "react";
import { Meter } from "~/features/study/layout";
import { followRecords, listRecords } from "~/features/sync/local";
import { Icon } from "~/ui/elements";
import { useMember } from "./access";

interface Props {
  slug: string;
  total: number;
}

interface StatusProps {
  done: number;
  total: number;
  label: string;
  unit: [singular: string, plural: string];
}

export function CourseProgress({ slug, total }: Props) {
  const done = useCount(`/aulas/${encodeURIComponent(slug)}/`, false);

  return (
    <Status
      done={done}
      total={total}
      label="Aulas concluídas"
      unit={["aula", "aulas"]}
    />
  );
}

export function TrackProgress({ slug, total }: Props) {
  const done = useCount(`/treinos/${encodeURIComponent(slug)}`, true);

  return (
    <Status
      done={done}
      total={total}
      label="Atividades concluídas"
      unit={["atividade", "atividades"]}
    />
  );
}

function Status({ done, total, label, unit }: StatusProps) {
  const cue = !done ? "Começar" : done < total ? "Continuar" : "Rever";

  return (
    <>
      {done > 0 && total > 0 && (
        <span className="st-item-progress arrive">
          <span>
            <b>{`${done} de ${total}`}</b> {total === 1 ? unit[0] : unit[1]}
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

function useCount(path: string, training: boolean) {
  const member = useMember();
  const [done, setDone] = useState<number>();

  useEffect(() => {
    if (!member) {
      return;
    }

    return followRecords(() => counted(path, training), setDone);
  }, [path, training, member]);

  return member ? (done ?? 0) : 0;
}

async function counted(path: string, training: boolean) {
  const matches = (href: string) => (training ? href === path : href.startsWith(path));

  try {
    const rows = await listRecords("progress");
    const records = rows.filter(
      ({ value }) =>
        value.completed !== false &&
        !!value.trainingId === training &&
        matches(String(value.href)),
    );

    return records.length;
  } catch {
    return 0;
  }
}
