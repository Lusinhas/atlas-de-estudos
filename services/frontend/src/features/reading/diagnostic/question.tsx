import { hints, questions } from "./items";
import type { Probe } from "./probe";

export function Question({ probe }: { probe: Probe }) {
  const { step, choice, choose, hint, move, check } = probe;
  const q = questions[step];

  if (!q) {
    return null;
  }

  return (
    <>
      <h3>{q[0]}</h3>
      <fieldset>
        <legend>{q[1]}</legend>
        {q.slice(2).map((text, i) => (
          <label key={text}>
            <input
              type="radio"
              name="sondagem"
              checked={i === choice}
              disabled={hint}
              onChange={() => choose(i)}
            />
            {text}
          </label>
        ))}
      </fieldset>
      {hint ? (
        <>
          <p className="notice">{hints[step % 2]}</p>
          <button
            type="button"
            className="button"
            onClick={() => move(step === 4 ? 4 : 2 + (step % 2))}
          >
            Tentar outra questão
          </button>
        </>
      ) : (
        <button
          type="button"
          className="button primary"
          disabled={choice < 0}
          onClick={check}
        >
          Conferir resposta
        </button>
      )}
    </>
  );
}
