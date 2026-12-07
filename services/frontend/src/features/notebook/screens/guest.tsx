import { pages } from "~/features/notebook/layout";
import { Icon } from "~/ui/elements";
import { Crumb } from "~/ui/page";

const contents = [
  [
    "annotation",
    "Anotações",
    "Notas das aulas e das questões, junto do trecho marcado.",
  ],
  ["calendar", "Revisão espaçada", "Retomadas das questões em 2, 7 e 14 dias."],
  ["flag", "Caderno de erros", "As questões erradas com a causa de cada erro."],
  ["essay", "Rascunhos e progresso", "Redações em andamento e aulas concluídas."],
] as const;

type Props = { path: string; registration: boolean };

export function Guest({ path, registration }: Props) {
  const next = encodeURIComponent(path);
  const title = pages[path]?.title ?? "Meu caderno";
  const trail = path === "/caderno" ? [] : [{ label: "Meu caderno", href: "/caderno" }];

  return (
    <>
      <Crumb trail={[...trail, { label: title }]} />
      <section className="nb-guest" aria-labelledby="nb-guest-title">
        <div className="nb-guest-copy">
          <h1 id="nb-guest-title">Entre para usar seu caderno</h1>
          <p>
            O caderno guarda suas anotações, respostas, revisões e rascunhos na sua
            conta, em qualquer aparelho em que você entrar.
          </p>
          <div className="actions">
            <a className="button primary" href={`/?conta=entrar&next=${next}`}>
              <Icon name="login" size={16} />
              Entrar
            </a>
            {registration && (
              <a className="button" href={`/?conta=cadastro&next=${next}`}>
                Criar conta
              </a>
            )}
          </div>
        </div>
        <Contents />
      </section>
    </>
  );
}

function Contents() {
  return (
    <section className="nb-guest-sheet" aria-labelledby="nb-guest-sheet-title">
      <h2 id="nb-guest-sheet-title">No seu caderno</h2>
      <ul>
        {contents.map(([icon, title, text]) => (
          <li key={title}>
            <Icon name={icon} size={20} />
            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
