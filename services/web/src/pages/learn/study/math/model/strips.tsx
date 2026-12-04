import type { FractionModelDto } from "@atlas/core";

import { Formula } from "@/ui/material";
import { Bar } from "./bar";
import { comparison } from "./legend";

export function Strips({ model }: { model: FractionModelDto }) {
  const other = model.equivalent;
  const note = comparison(model);
  const wide = Math.max(model.total, other?.total ?? 0) >= 1_000_000;
  const same =
    other &&
    BigInt(model.selected) * BigInt(other.total) ===
      BigInt(other.selected) * BigInt(model.total);

  return (
    <figure
      className="fractionStrips"
      aria-label={same ? undefined : "Modelo de frações"}
    >
      {same && <figcaption>Frações equivalentes</figcaption>}
      <dl className="fractionRows" data-wide={wide || undefined}>
        <Strip model={model} shared={Boolean(note)} />
        {other && <Strip model={other} shared={Boolean(note)} />}
      </dl>
      {note}
    </figure>
  );
}

function Strip({ model, shared }: { model: FractionModelDto; shared: boolean }) {
  const { total, selected, caption } = model;

  return (
    <>
      <dt className="fractionValue">
        <Formula display={false} tex={`\\dfrac{${selected}}{${total}}`} />
      </dt>
      <Bar model={model} label={shared ? caption : undefined} />
      {!shared && <dd className="fractionLegend">{caption}</dd>}
    </>
  );
}
