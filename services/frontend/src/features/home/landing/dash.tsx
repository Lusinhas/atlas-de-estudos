import { Resume, Today } from "~/features/home/about";
import { Icon } from "~/ui/elements";

export function Dash({ guest = false }: { guest?: boolean }) {
  return (
    <section className="dash" aria-labelledby="dash-titulo">
      <div className="wrap dash-column">
        <h1 id="dash-titulo">O que você quer estudar hoje?</h1>
        {guest && (
          <p className="notice dash-notice">
            <Icon name="info" size={16} />
            <span>Entre com sua conta de estudante para abrir o acervo.</span>
            <a className="button primary small" href="/?conta=entrar">
              Entrar
            </a>
          </p>
        )}
        <Resume />
        <Today />
      </div>
    </section>
  );
}
