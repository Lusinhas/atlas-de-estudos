import { AtlasIcon, ButtonLink } from "~/ui/elements";

const cards = [
  [
    "Entenda o assunto",
    "Leia a teoria por disciplina, acompanhe os exemplos e anote as suas dúvidas.",
    "Visitar a biblioteca",
    "/aulas",
    "home-learn.webp",
  ],
  [
    "Pratique com provas",
    "Compare edições e resolva as questões no contexto em que a banca perguntou.",
    "Explorar provas",
    "/provas",
    "home-practice.webp",
  ],
  [
    "Trabalhe sua escrita",
    "Conheça as propostas, consulte repertórios e desenvolva seus próprios textos.",
    "Conhecer a oficina",
    "/redacoes",
    "home-write.png",
  ],
];

export function Paths() {
  return (
    <section className="wrap paths" id="plataforma">
      <h2>Como você quer estudar hoje?</h2>
      <div>
        {cards.map(([title, text, action, href, image]) => (
          <article key={href}>
            <div className="card-art">
              <img
                loading="lazy"
                decoding="async"
                src={`/art/sections/${image}`}
                alt=""
              />
            </div>
            <div className="card-copy">
              <h3>{title}</h3>
              <p>{text}</p>
              <ButtonLink href={href} press>
                {action}
                <AtlasIcon name="arrow" size={16} />
              </ButtonLink>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
