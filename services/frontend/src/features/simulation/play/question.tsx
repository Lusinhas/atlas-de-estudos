import { useEffect, useState } from "react";
import { Button } from "../../../ui/styles";
import { Material } from "../../study/material";
import { type Paper, type Question, readQuestion } from "../data";

type Load = { key: string; value: Question | null; error?: true };

export function Prompt({
  paper,
  select,
  disabled,
}: {
  paper: Paper;
  select: (letter: string) => void;
  disabled: boolean;
}) {
  const item = paper.items[paper.index];
  const id = item.id;
  const revision = item.revision;
  const [loaded, setLoaded] = useState<Load>();
  const [retry, retryLoad] = useState(0);
  const key = JSON.stringify([id, revision, retry]);
  const current = loaded?.key === key ? loaded : undefined;

  useEffect(() => {
    const request = new AbortController();

    void readQuestion(id, request.signal).then(
      (value) => {
        if (!request.signal.aborted) {
          setLoaded({ key, value });
        }
      },
      () => {
        if (!request.signal.aborted) {
          setLoaded({ key, value: null, error: true });
        }
      },
    );

    return () => request.abort();
  }, [id, key]);

  if (!current) {
    return <p role="status">Carregando questão…</p>;
  }

  if (current.error) {
    return (
      <>
        <p role="alert">Não foi possível carregar a questão.</p>
        <Button variant="secondary" onClick={() => retryLoad(retry + 1)}>
          Tentar novamente
        </Button>
      </>
    );
  }

  if (current.value?.id !== id || current.value.revision !== revision) {
    return <p role="status">Esta questão foi alterada desde o início do simulado.</p>;
  }

  const { context, statement, choices, assets } = current.value;

  return (
    <>
      <Material value={context} assets={assets} />
      <Material value={statement} assets={assets} />
      <fieldset className="atlas-sim-options" disabled={disabled}>
        <legend>Escolha a alternativa</legend>
        {choices.map(({ letter, content, assetId }) => (
          <label key={letter}>
            <input
              type="radio"
              name="simulado-alternativa"
              value={letter}
              checked={paper.choices[id] === letter}
              onChange={() => select(letter)}
            />
            <strong>{letter}</strong>
            <div>
              <Material value={content} assets={assets} />
              {assetId && (
                <Material value={{ type: "figure", assetId }} assets={assets} />
              )}
            </div>
          </label>
        ))}
      </fieldset>
      {paper.choices[id] && !disabled && (
        <Button variant="secondary" onClick={() => select("")}>
          Limpar resposta
        </Button>
      )}
    </>
  );
}
