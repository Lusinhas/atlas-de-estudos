import { Icon, type IconName } from "../../../ui/shell";
import { Button } from "../../../ui/styles";

const questions: [IconName, string, string, string, string][] = [
  [
    "exam",
    "De onde vêm as questões?",
    "O acervo reúne cadernos de vestibulares brasileiros. " +
      "Quando disponíveis, a questão e a prova incluem referências " +
      "ao material original.",
    "Consultar questões",
    "/questoes",
  ],
  [
    "notebook",
    "Preciso criar uma conta para estudar?",
    "Você pode ler aulas, resolver exercícios e escrever redações diretamente " +
      "no navegador. Seu caderno guarda o que você registrar neste aparelho.",
    "Conhecer o caderno",
    "/caderno",
  ],
  [
    "sync",
    "Como uso o caderno em outro aparelho?",
    "Abra “Sincronizar aparelhos” e crie seu cofre. Guarde a frase gerada " +
      "e use-a no outro aparelho para recuperar o seu caderno.",
    "Sincronizar aparelhos",
    "/sincronizar",
  ],
];

export function About() {
  return (
    <section
      id="plataforma"
      className="atlas-about"
      aria-labelledby="atlas-about-heading"
    >
      <div className="atlas-about-banner">
        <h2 id="atlas-about-heading">Sobre o Atlas</h2>
        <img src="/art/sections/home-faq.png" alt="" loading="lazy" />
      </div>
      <div className="atlas-about-body">
        <h3>Dúvidas frequentes</h3>
        {questions.map(([icon, question, copy, action, href]) => (
          <details key={question}>
            <summary>
              <span>
                <Icon name={icon} size={18} />
              </span>
              {question}
              <Icon name="chevron" size={16} />
            </summary>
            <div className="atlas-about-answer">
              <p>{copy}</p>
              <Button href={href} variant="secondary">
                {action}
                <Icon name="arrow" size={16} />
              </Button>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
