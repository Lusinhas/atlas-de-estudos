import { AtlasIcon, ButtonLink } from "~/ui/elements";
import type { Model } from "~/ui/scene";
import { Band } from "./band";

type Path = readonly [string, Model, string, string, string, string, string];

const paths: readonly Path[] = [
  [
    "study",
    "book",
    "aulas",
    "Entenda o assunto.",
    "Leia a teoria por disciplina, acompanhe os exemplos e anote as suas dúvidas.",
    "Visitar a biblioteca",
    "/aulas",
  ],
  [
    "questions",
    "clipboard",
    "questões",
    "Questões comentadas.",
    "Responda questões de vestibular, revele pistas quando precisar e " +
      "acompanhe seu raciocínio.",
    "Abrir o banco de questões",
    "/questoes",
  ],
  [
    "exams",
    "stopwatch",
    "provas e simulados",
    "Pratique com provas.",
    "Compare edições e resolva as questões no contexto em que a banca perguntou.",
    "Explorar provas",
    "/provas",
  ],
  [
    "writing",
    "pencil",
    "redações",
    "Trabalhe sua escrita.",
    "Conheça as propostas, consulte repertórios e desenvolva seus próprios textos.",
    "Conhecer a oficina",
    "/redacoes",
  ],
  [
    "training",
    "target",
    "treinos guiados",
    "Siga um treino guiado.",
    "Pratique por disciplina com aulas, questões e redações em sequência.",
    "Ver treinos guiados",
    "/treinos",
  ],
];

export function Paths() {
  return (
    <section className="paths" id="plataforma" aria-labelledby="caminhos">
      <header className="wrap paths-head">
        <h2 id="caminhos">Como você quer estudar hoje?</h2>
        <p>escolha um caminho</p>
      </header>
      {paths.map(([area, model, label, title, text, action, href], index) => (
        <Band
          key={href}
          id={`caminho-${area}`}
          area={area}
          model={model}
          label={label}
          title={title}
          tone={index % 2 ? "paper" : undefined}
        >
          <p className="band-text">{text}</p>
          <ButtonLink href={href} press>
            {action} <AtlasIcon name="arrow" size={16} />
          </ButtonLink>
        </Band>
      ))}
    </section>
  );
}
