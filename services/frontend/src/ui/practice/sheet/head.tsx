type Value = string | number | null | undefined;

export type SheetFact = [label: string, value: Value];

interface HeadProps {
  number: string | number;
  total?: number;
  facts: SheetFact[];
}

export function SheetHead({ number, total, facts }: HeadProps) {
  const present = facts.filter(([, value]) => value || value === 0);

  return (
    <header className="pr-sheet-head">
      <p className="pr-sheet-number">
        <span>Questão</span> <b>{padded(number)}</b>
        {total !== undefined && <span> de {padded(total)}</span>}
      </p>
      {present.length > 0 && (
        <dl className="pr-sheet-facts">
          {present.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}

export function padded(value: string | number) {
  return String(value).padStart(2, "0");
}
