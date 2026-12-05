import type { FractionModelDto } from "@atlas/core";

const partitionLimit = 64;

export function Bar({ model, label }: { model: FractionModelDto; label?: string }) {
  const { selected, total } = model;

  return (
    <dd aria-hidden={label ? undefined : true}>
      <span className="fractionBar" role="img" aria-label={label}>
        {total <= partitionLimit ? (
          <Parts selected={selected} total={total} />
        ) : (
          <span
            className="fractionPaint"
            style={{ width: `${(selected / total) * 100}%` }}
          />
        )}
      </span>
    </dd>
  );
}

function Parts({ selected, total }: Pick<FractionModelDto, "selected" | "total">) {
  const cells = Array.from({ length: total }, (_, index) => index + 1);

  return (
    <span
      className="fractionParts"
      style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
    >
      {cells.map((cell) => (
        <span key={cell} className="fractionCell" data-filled={cell <= selected} />
      ))}
    </span>
  );
}
