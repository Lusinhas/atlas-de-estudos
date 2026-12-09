import { Resume, Today } from "~/features/home/about";
import type { Layout } from "~/features/home/hint";

export function Dash({ layout }: { layout?: Layout }) {
  return (
    <section className="dash" aria-labelledby="dash-titulo">
      <h1 id="dash-titulo">Início</h1>
      <Resume rows={layout?.resume} />
      <Today expected={layout?.today} />
    </section>
  );
}
