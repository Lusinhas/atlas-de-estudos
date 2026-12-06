interface Props {
  choice: string;
  choose: (text: string) => void;
  self: string;
  assess: (value: string) => void;
}

const values = [
  ["later", "Avaliar depois"],
  ["correct", "Acertei"],
  ["incorrect", "Preciso revisar"],
];
export function Written({ choice, choose, self, assess }: Props) {
  return (
    <>
      <label>
        Escreva sua resposta
        <textarea
          rows={6}
          value={choice}
          onChange={(event) => choose(event.target.value)}
        />
      </label>
      <fieldset className="pr-self">
        <legend>Autoavaliação</legend>
        {values.map(([key, label]) => (
          <label key={key}>
            <input
              type="radio"
              name="autoavaliacao"
              checked={self === key}
              onChange={() => assess(key)}
            />
            {label}
          </label>
        ))}
      </fieldset>
    </>
  );
}
