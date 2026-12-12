import type { CSSProperties } from "react";
import type { Count } from "~/features/reader/trail";

interface Props extends Count {
  value: number;
  pending?: boolean;
}

export function StageProgress({ done, total, value, pending }: Props) {
  const positions = Array.from({ length: total }, (_, index) => index + 1);
  const unit = total === 1 ? "etapa concluída" : "etapas concluídas";
  const count = `${done} de ${total} ${unit}`;

  return (
    <div className="st-trail-summary" aria-busy={pending || undefined}>
      {pending ? (
        <span>Carregando o progresso…</span>
      ) : (
        <>
          <span key={count} className="arrive">
            {count}
          </span>
          <strong>
            <span key={value} className="arrive">
              {Math.round(value * 100)}%
            </span>
          </strong>
        </>
      )}
      <span className="st-trail-scale" aria-hidden="true">
        {positions.map((position) => (
          <StageBar key={position} value={!pending && position <= done ? 1 : 0} />
        ))}
      </span>
    </div>
  );
}

export function StageBar({ value }: { value: number }) {
  const fill = { "--value": `${Math.round(value * 100)}%` } as CSSProperties;

  return (
    <span className="progress st-trail-bar" aria-hidden="true">
      <span style={fill} />
    </span>
  );
}
