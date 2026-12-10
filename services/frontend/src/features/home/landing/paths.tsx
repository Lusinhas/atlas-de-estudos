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
    "Leia a teoria por disciplina, com exemplos e atividades.",
    "/aulas",
  ],
  [
    "questions",
    "clipboard",
    "Questões",
    "Resolva questões de vestibular com pistas e resoluções.",
    "/questoes",
  ],
  [
    "exams",
    "stopwatch",
    "Simulados",
    "Monte um simulado cronometrado com questões das provas.",
    "/simulados",
  ],
  [
    "writing",
    "pencil",
    "Redações",
    "Pratique com propostas, modelos comentados e repertórios.",
    "/redacoes",
  ],
  [
    "training",
    "target",
    "Treinos",
    "Siga uma trilha por disciplina com aulas e questões em sequência.",
    "/treinos",
  ],
];

interface PathsProps {
  locked?: boolean;
}

export function Paths({ locked = false }: PathsProps) {
  const target = (href: string) =>
    locked ? `/?conta=entrar&next=${encodeURIComponent(href)}` : href;

  return (
    <section
      className="sheet paths"
      id="plataforma"
      aria-labelledby="caminhos"
      data-glide=""
    >
      <header className="sheet-head">
        <h2 id="caminhos">Seções de estudo</h2>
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
