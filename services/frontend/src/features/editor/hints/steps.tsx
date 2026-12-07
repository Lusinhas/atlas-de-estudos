const steps = [
  ["Pista 1", "Por onde começar", "Indique o que observar no enunciado."],
  ["Pista 2", "Próximo passo", "Sugira como avançar a partir da primeira pista."],
];

export function HintSteps({ hints }: { hints: unknown }) {
  return (
    <ol className="hint-steps">
      {steps.map(([label, title, placeholder], index) => (
        <li className="hint-step" key={label}>
          <label htmlFor={`hint-${index}`}>
            <span className="hint-order" id={`hint-label-${index}`}>
              {label}
            </span>
            <strong id={`hint-purpose-${index}`}>{title}</strong>
          </label>
          <textarea
            id={`hint-${index}`}
            name="hint"
            aria-labelledby={`hint-label-${index}`}
            aria-describedby={`hint-purpose-${index}`}
            placeholder={placeholder}
            rows={3}
            maxLength={500}
            defaultValue={Array.isArray(hints) ? hints[index] : ""}
          />
        </li>
      ))}
    </ol>
  );
}
