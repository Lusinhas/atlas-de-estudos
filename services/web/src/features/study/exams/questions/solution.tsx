import { entries, firstText, identifier, object, type RecordData } from "../../data";
import { Material } from "../../material";

export function Solution({ value, assets }: { value: unknown; assets?: unknown }) {
  const solution = object(value);
  const parts = entries(solution.parts);
  const title = firstText(solution.title);

  return (
    <>
      {title ? <h2>{title}</h2> : null}
      <Material value={solution.steps ?? value} assets={assets} />
      <Material value={solution.why} assets={assets} />
      {parts.map((part) => (
        <Part
          key={identifier(part.id ?? part.label) || firstText(part.title)}
          data={part}
          assets={assets}
        />
      ))}
    </>
  );
}

function Part({ data, assets }: { data: RecordData; assets: unknown }) {
  const title = firstText(data.title, data.label);

  return (
    <div>
      {title ? <h3>{title}</h3> : null}
      <Material value={data.steps ?? data.content ?? data.text} assets={assets} />
    </div>
  );
}
