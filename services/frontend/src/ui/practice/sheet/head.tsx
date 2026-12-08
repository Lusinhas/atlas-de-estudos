type Value = string | number | null | undefined | false;

interface HeadProps {
  number: string | number;
  total?: number;
  identity: string;
  facts: Value[];
}

export function SheetHead({ number, total, identity, facts }: HeadProps) {
  const present = facts.filter((fact) => fact || fact === 0);

  return (
    <header className="pr-sheet-head">
      <p className="pr-sheet-number">
        <span>Questão</span> <b>{padded(number)}</b>
        {total !== undefined && <span> de {padded(total)}</span>}
      </p>
      <p className="meta pr-sheet-source">
        <strong>{identity}</strong>
        {present.map((fact) => (
          <span key={String(fact)}>{fact}</span>
        ))}
      </p>
    </header>
  );
}

export function padded(value: string | number) {
  return String(value).padStart(2, "0");
}
