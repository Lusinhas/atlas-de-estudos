const steps = [
  ["Pista 1", "Por onde começar", "Indique o que observar no enunciado."],
  ["Pista 2", "Próximo passo", "Sugira como avançar a partir da primeira pista."],
];

export function HintSteps({ hints }: { hints: unknown }) {
  return (
    <div className="hint-steps">
      {steps.map(([label, title, placeholder], index) => (
        <div className="hint-step" key={label}>
          <label htmlFor={`hint-${index}`}>
            <span className="hint-order">{label}</span>
            <strong>{title}</strong>
          </label>
          <textarea
            id={`hint-${index}`}
            name="hint"
            aria-label={label}
            placeholder={placeholder}
            rows={2}
            maxLength={500}
            defaultValue={Array.isArray(hints) ? hints[index] : ""}
          />
        </div>
      ))}
    </div>
  );
}
