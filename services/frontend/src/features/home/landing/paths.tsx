import { AtlasIcon } from "~/ui/elements";

const cards = [
  [
    "study",
    "Aulas",
    "Entenda o assunto",
    "Leia a teoria por disciplina, acompanhe os exemplos e anote as suas dúvidas.",
    "Visitar a biblioteca",
    "/aulas",
    "home-learn.webp",
  ],
  [
    "exams",
    "Provas",
    "Pratique com provas",
    "Compare edições e resolva as questões no contexto em que a banca perguntou.",
    "Explorar provas",
    "/provas",
    "home-practice.webp",
  ],
  [
    "writing",
    "Redações",
    "Trabalhe sua escrita",
    "Conheça as propostas, consulte repertórios e desenvolva seus próprios textos.",
    "Conhecer a oficina",
    "/redacoes",
    "home-write.png",
  ],
];

export function Paths() {
  return (
    <section className="wrap paths" id="plataforma" aria-labelledby="caminhos">
      <header className="section-head">
        <h2 id="caminhos">Como você quer estudar hoje?</h2>
        <p>Escolha um caminho</p>
      </header>
      <div className="paths-grid">
        {cards.map(([area, label, title, text, action, href, image]) => (
          <a
            className="card path"
            href={href}
            data-area={area}
            aria-label={`${title}: ${action}`}
            key={href}
          >
            <span className="path-art">
              <img
                loading="lazy"
                decoding="async"
                src={`/art/sections/${image}`}
                alt=""
              />
            </span>
            <span className="eyebrow signal">{label}</span>
            <h3>{title}</h3>
            <p>{text}</p>
            <span className="path-action">
              {action}
              <AtlasIcon name="arrow" size={16} />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
