import { Resume, Today } from "~/features/home/about";

export function Dash() {
  return (
    <section className="dash" aria-labelledby="dash-titulo">
      <h1 id="dash-titulo">Início</h1>
      <Resume />
      <Today />
    </section>
  );
}
