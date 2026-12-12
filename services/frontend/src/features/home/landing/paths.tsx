import { legacyAddress } from "~/features/identity/links";
import type { Model } from "~/ui/scene";
import { Band } from "./band";

type Path = readonly [
  area: string,
  model: Model,
  title: string,
  text: string,
  href: string,
];

const paths: readonly Path[] = [
  [
    "study",
    "book",
    "Aulas",
    "Aprenda um conceito e acompanhe um exemplo resolvido.",
    "/aulas",
  ],
  [
    "questions",
    "clipboard",
    "Questões",
    "Escolha um assunto e compare sua resposta com a resolução.",
    "/questoes",
  ],
  [
    "exams",
    "stopwatch",
    "Simulados",
    "Monte uma prova e pratique com tempo marcado.",
    "/simulados",
  ],
  [
    "writing",
    "pencil",
    "Redações",
    "Leia uma proposta e veja como construir a argumentação.",
    "/redacoes",
  ],
  [
    "training",
    "target",
    "Treinos",
    "Alterne aulas e exercícios da mesma disciplina.",
    "/treinos",
  ],
];

interface PathsProps {
  locked?: boolean;
}

export function Paths({ locked = false }: PathsProps) {
  const target = (href: string) => (locked ? legacyAddress("entrar", href) : href);

  return (
    <section
      className="sheet paths"
      data-public={locked || undefined}
      id="plataforma"
      aria-labelledby="caminhos"
      data-glide=""
    >
      <header className="sheet-head">
        <h2 id="caminhos">Seções de estudo</h2>
        {locked && (
          <a className="paths-guide" href="#sobre-o-atlas">
            Perguntas frequentes
          </a>
        )}
      </header>
      <ul className="paths-list">
        {paths.map(([area, model, title, text, href]) => (
          <Band
            key={href}
            area={area}
            model={model}
            title={title}
            text={text}
            href={target(href)}
          />
        ))}
      </ul>
    </section>
  );
}
