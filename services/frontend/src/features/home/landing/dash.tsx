import { Resume } from "~/features/home/about/resume";
import { ButtonLink, Icon } from "~/ui/elements";

const scopes = [
  ["/aulas", "Aulas", "lesson"],
  ["/questoes", "Questões", "question"],
  ["/provas", "Provas", "exam"],
  ["/redacoes", "Redações", "edit"],
] as const;

export function Dash({ guest = false }: { guest?: boolean }) {
  return (
    <section className="dash" aria-labelledby="dash-titulo">
      <div className="wrap dash-column">
        <h1 id="dash-titulo">O que você quer estudar hoje?</h1>
        {guest && (
          <p className="dash-notice">
            <span>Entre com sua conta de estudante para abrir o acervo.</span>
            <ButtonLink href="/?conta=entrar" primary>
              <Icon name="login" size={16} /> Entrar
            </ButtonLink>
          </p>
        )}
        <search>
          <form action="/busca" className="composer">
            <label className="visually-hidden" htmlFor="dash-busca">
              Buscar no acervo
            </label>
            <input
              id="dash-busca"
              type="search"
              name="busca"
              maxLength={160}
              autoComplete="off"
              placeholder="Busque aulas, questões, provas e redações"
            />
            <div className="composer-bar">
              <nav className="chips" aria-label="Seções do acervo">
                {scopes.map(([href, label, icon]) => (
                  <a className="chip" href={href} key={href}>
                    <Icon name={icon} size={16} />
                    {label}
                  </a>
                ))}
              </nav>
              <button type="submit" className="button primary small">
                Buscar <Icon name="arrow" size={16} />
              </button>
            </div>
          </form>
        </search>
        <Resume />
      </div>
    </section>
  );
}
