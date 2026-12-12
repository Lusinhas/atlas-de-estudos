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
      <label className="pr-field">
        <span className="label">Escreva sua resposta</span>
        <textarea
          className="ruled-paper"
          rows={6}
          value={choice}
          onChange={(event) => choose(event.target.value)}
        />
      </label>
      <fieldset className="pr-self">
        <legend className="label">Autoavaliação</legend>
        <div>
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
        </div>
      </fieldset>
    </>
  );
}
