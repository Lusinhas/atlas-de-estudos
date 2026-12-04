import { Art, Button, Disclosure, Icon } from "@/ui";

const questions = [
  {
    title: "De onde vêm as questões?",
    answer:
      "O acervo reúne cadernos de vestibulares brasileiros. Quando disponíveis, a questão e a prova incluem referências ao material original.",
    icon: "exam",
    link: "Consultar questões",
    path: "/questoes",
  },
  {
    title: "Preciso criar uma conta para estudar?",
    answer:
      "Você pode ler aulas, resolver exercícios e escrever redações diretamente no navegador. Seu caderno guarda o que você registrar neste aparelho.",
    icon: "notebook",
    link: "Conhecer o caderno",
    path: "/caderno",
  },
  {
    title: "Como uso o caderno em outro aparelho?",
    answer:
      "Abra “Sincronizar aparelhos” e crie seu cofre. Guarde a frase gerada e use-a no outro aparelho para recuperar o seu caderno.",
    icon: "sync",
    link: "Sincronizar aparelhos",
    path: "/sincronizar",
  },
] as const;

export function Questions() {
  return (
    <section className="wrap atlasAbout" aria-labelledby="sobre-o-atlas">
      <div className="aboutCover">
        <h2 id="sobre-o-atlas">Sobre o Atlas</h2>
        <Art name="section/home-faq" />
      </div>
      <div className="aboutContent">
        <h3>Dúvidas frequentes</h3>
        {questions.map((item) => (
          <Disclosure
            key={item.path}
            title={
              <span className="aboutLabel">
                <span className={`aboutIcon ${item.icon}`}>
                  <Icon name={item.icon} />
                </span>
                {item.title}
              </span>
            }
          >
            <p>{item.answer}</p>
            <Button to={item.path} variant="light">
              {item.link}
            </Button>
          </Disclosure>
        ))}
      </div>
    </section>
  );
}
