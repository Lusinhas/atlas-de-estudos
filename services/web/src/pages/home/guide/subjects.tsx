import { Art, Button, Icon } from "@/ui";

const subjects = [
  {
    title: "Entenda o assunto",
    art: "science",
    image: "home-learn",
    to: "/aulas",
    text: "Leia a teoria por disciplina, acompanhe os exemplos e anote as suas dúvidas.",
    link: "Visitar a biblioteca",
  },
  {
    title: "Pratique com provas",
    art: "exams",
    image: "home-practice",
    to: "/provas",
    text: "Compare edições e resolva as questões no contexto em que a banca perguntou.",
    link: "Explorar provas",
  },
  {
    title: "Trabalhe sua escrita",
    art: "writing",
    image: "home-write",
    to: "/redacoes",
    text: "Conheça as propostas, consulte repertórios e desenvolva seus próprios textos.",
    link: "Conhecer a oficina",
  },
];

export function Subjects() {
  return (
    <section id="plataforma" className="wrap features">
      <div className="intro">
        <h2>Como você quer estudar hoje?</h2>
      </div>
      <div className="featureGrid">
        {subjects.map((item) => (
          <article className={`feature ${item.art}`} key={item.to}>
            <div className="featureImage">
              <Art name={`section/${item.image}`} />
            </div>
            <div className="featureBody">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <Button to={item.to} variant="light">
                {item.link} <Icon name="arrow" size={16} />
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
