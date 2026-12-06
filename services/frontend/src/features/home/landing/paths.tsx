import { AtlasIcon, usePress } from "~/ui/elements";

const entries = [
  [
    "Entenda o assunto",
    "Leia a teoria por disciplina, acompanhe os exemplos e anote as suas dúvidas.",
    "Visitar a biblioteca",
    "/aulas",
    "lesson",
  ],
  [
    "Pratique com provas",
    "Compare edições e resolva as questões no contexto em que a banca perguntou.",
    "Explorar provas",
    "/provas",
    "exam",
  ],
  [
    "Trabalhe sua escrita",
    "Conheça as propostas, consulte repertórios e desenvolva seus próprios textos.",
    "Conhecer a oficina",
    "/redacoes",
    "edit",
  ],
] as const;

export function Paths() {
  return (
    <section className="wrap paths" id="plataforma" aria-labelledby="formas-de-estudo">
      <h2 id="formas-de-estudo">Como você quer estudar hoje?</h2>
      <div className="path-cards">
        {entries.map((entry) => (
          <PathEntry key={entry[3]} entry={entry} />
        ))}
      </div>
    </section>
  );
}

function PathEntry({ entry }: { entry: (typeof entries)[number] }) {
  const [title, text, action, href, icon] = entry;
  const control = usePress<HTMLAnchorElement>(true);

  return (
    <a
      ref={control}
      className="path-card button"
      href={href}
      data-press
      aria-label={action}
    >
      <span className="card-art" aria-hidden="true">
        <AtlasIcon name={icon} size={22} />
      </span>
      <div className="card-copy">
        <h3>{title}</h3>
        <p>{text}</p>
        <span className="card-action">
          {action} <AtlasIcon name="arrow" size={17} />
        </span>
      </div>
    </a>
  );
}
