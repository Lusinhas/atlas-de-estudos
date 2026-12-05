import { ButtonLink, Icon } from "~/ui/elements";

const faqs = [
  [
    "exam",
    "De onde vêm as questões?",
    "O acervo reúne cadernos de vestibulares brasileiros. Quando disponíveis, a questão e a prova incluem referências ao material original.",
    "Consultar questões",
    "/questoes",
  ],
  [
    "notebook",
    "Preciso criar uma conta para estudar?",
    "Você pode ler aulas, resolver exercícios e escrever redações diretamente no navegador. Seu caderno guarda o que você registrar neste aparelho.",
    "Conhecer o caderno",
    "/caderno",
  ],
  [
    "devices",
    "Como uso o caderno em outro aparelho?",
    "Abra “Sincronizar aparelhos” e crie seu cofre. Guarde a frase gerada e use-a no outro aparelho para recuperar o seu caderno.",
    "Sincronizar aparelhos",
    "/sincronizar",
  ],
];

export function Questions() {
  return (
    <section className="wrap faqs">
      <div className="faq-art">
        <h2>Sobre o Atlas</h2>
        <img loading="lazy" decoding="async" src="/art/sections/home-faq.png" alt="" />
      </div>
      <div className="faq-items">
        <h3>Dúvidas frequentes</h3>
        {faqs.map(([icon, title, text, link, href]) => (
          <details key={icon}>
            <summary>
              <span className="faq-label">
                <span className="faq-icon">
                  <Icon name={icon} size={19} />
                </span>
                {title}
              </span>
              <Icon name="down" size={16} />
            </summary>
            <div>
              <p>{text}</p>
              <ButtonLink href={href}>{link}</ButtonLink>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
