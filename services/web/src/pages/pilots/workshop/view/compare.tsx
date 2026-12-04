import type { Model } from "../text";

export function Discussed({ model }: { model: Model }) {
  return (
    <section className="pilotExample">
      <h3>Parágrafo comentado</h3>
      <p>
        {model.claim} {model.evidence} {model.reasoning}
      </p>
      <p>{model.comment}</p>
    </section>
  );
}

export function Compare({ original, second }: { original: string; second: string }) {
  return (
    <div className="pilotCompare">
      <section>
        <h3>Primeira versão</h3>
        <p>{original}</p>
      </section>
      <section>
        <h3>Reescrita</h3>
        <p>{second}</p>
      </section>
    </div>
  );
}
