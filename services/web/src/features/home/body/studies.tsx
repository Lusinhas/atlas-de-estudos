import { Icon } from "../../../ui/shell";
import { Button } from "../../../ui/styles";

const studies = [
  {
    title: "Entenda o assunto",
    copy:
      "Leia a teoria por disciplina, acompanhe os exemplos e " +
      "anote as suas dúvidas.",
    action: "Visitar a biblioteca",
    href: "/aulas",
    pattern: "stripes",
    art: "home-learn.webp",
  },
  {
    title: "Pratique com provas",
    copy:
      "Compare edições e resolva as questões no contexto " +
      "em que a banca perguntou.",
    action: "Explorar provas",
    href: "/provas",
    pattern: "dots",
    art: "home-practice.webp",
  },
  {
    title: "Trabalhe sua escrita",
    copy:
      "Conheça as propostas, consulte repertórios e " +
      "desenvolva seus próprios textos.",
    action: "Conhecer a oficina",
    href: "/redacoes",
    pattern: "lines",
    art: "home-write.png",
  },
];

export function Studies() {
  return (
    <section aria-labelledby="atlas-study-heading">
      <h2 className="atlas-home-title" id="atlas-study-heading">
        Como você quer estudar hoje?
      </h2>
      <div className="atlas-study-cards">
        {studies.map(({ title, copy, action, href, pattern, art }) => (
          <article className="atlas-study-card" key={href}>
            <div className="atlas-study-art" data-pattern={pattern}>
              <img src={`/art/sections/${art}`} alt="" loading="lazy" />
            </div>
            <div className="atlas-study-copy">
              <h3>{title}</h3>
              <p>{copy}</p>
              <Button href={href} variant="secondary">
                {action}
                <Icon name="arrow" size={14} />
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
