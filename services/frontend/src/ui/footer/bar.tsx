import { Brand } from "~/ui/common";
import { closest } from "~/ui/header/order";
import { Credits } from "./credits";

type Column = readonly [title: string, links: ReadonlyArray<readonly [string, string]>];

const columns: readonly Column[] = [
  [
    "Estudar",
    [
      ["/aulas", "Aulas"],
      ["/questoes", "Questões"],
      ["/redacoes", "Redações"],
      ["/provas", "Provas"],
      ["/simulados", "Simulados"],
      ["/treinos", "Treinos"],
    ],
  ],
  [
    "Seu caderno",
    [
      ["/caderno", "Meu caderno"],
      ["/caderno/revisao", "Revisão espaçada"],
      ["/caderno/erros", "Caderno de erros"],
      ["/caderno/sem-rede", "Estudar sem rede"],
      ["/sincronizar", "Sincronizar aparelhos"],
    ],
  ],
];

const strip: ReadonlyArray<readonly [string, string]> = [
  ["/api/docs", "Documentação da API"],
  ["/admin", "Acesso da equipe"],
];

const hrefs = [
  ...columns.flatMap(([, links]) => links.map(([href]) => href)),
  ...strip.map(([href]) => href),
];

export function Footer({ path }: { path: string }) {
  const current = closest(path, hrefs);

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Brand full />
          <p className="footer-note">Aulas, questões e provas num só lugar.</p>
        </div>
        <nav className="footer-links" aria-label="Rodapé">
          {columns.map(([title, links]) => (
            <section className="footer-column" key={title}>
              <h2>{title}</h2>
              <ul>
                {links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} label={label} current={href === current} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
      <div className="wrap footer-strip">
        <p>Atlas de Estudos</p>
        <nav aria-label="Sobre o Atlas">
          {strip.map(([href, label]) => (
            <Link key={href} href={href} label={label} current={href === current} />
          ))}
          <Credits />
        </nav>
      </div>
    </footer>
  );
}

function Link({
  href,
  label,
  current,
}: {
  href: string;
  label: string;
  current: boolean;
}) {
  return (
    <a className="footer-link" href={href} aria-current={current ? "page" : undefined}>
      {label}
    </a>
  );
}
