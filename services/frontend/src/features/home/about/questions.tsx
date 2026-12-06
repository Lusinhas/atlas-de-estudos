import type { StudentSession } from "~/features/identity/session";
import { AtlasIcon, ButtonLink } from "~/ui/elements";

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

type Access = Partial<Pick<StudentSession, "authenticated" | "registrationOpen">>;

function accountGuide(access: Access) {
  const question = "Preciso criar uma conta para estudar?";

  if (access.authenticated) {
    return [
      "account",
      question,
      "Sua conta já dá acesso às aulas, às questões e às provas desta plataforma.",
      "Abrir minha conta",
      "/conta",
    ];
  }

  const info =
    access.registrationOpen === false
      ? "O cadastro está fechado. Se ainda não tem conta, peça acesso à equipe responsável."
      : access.registrationOpen
        ? "O cadastro está aberto para novos estudantes."
        : "Use a conta de estudante fornecida pela equipe responsável.";

  return [
    "lock",
    question,
    `Para abrir o acervo, entre com sua conta de estudante. ${info}`,
    access.registrationOpen ? "Criar conta de estudante" : "Entrar na plataforma",
    access.registrationOpen ? "/?conta=cadastro" : "/?conta=entrar",
  ];
}

export function Questions({ access }: { access?: Access }) {
  const items = access ? [faqs[0], accountGuide(access), faqs[2]] : faqs;

  return (
    <section className="wrap faqs" aria-labelledby="sobre-o-atlas">
      <div className="faq-art">
        <h2 id="sobre-o-atlas">Sobre o Atlas</h2>
        <img loading="lazy" decoding="async" src="/art/sections/home-faq.png" alt="" />
      </div>
      <div className="faq-items">
        <h3>Dúvidas frequentes</h3>
        {items.map(([icon, title, text, link, href]) => (
          <details key={icon} className="disclosure" data-panel-colors>
            <summary>
              <span className="faq-label">
                <span className="faq-icon">
                  <AtlasIcon name={icon} size={19} />
                </span>
                {title}
              </span>
              <AtlasIcon name="down" size={16} />
            </summary>
            <div className="disclosure-content">
              <div className="faq-answer">
                <p>{text}</p>
                <ButtonLink href={href}>{link}</ButtonLink>
              </div>
            </div>
          </details>
        ))}
        <small>
          <a href="https://www.flaticon.com/authors/stickers">
            Ilustrações de Stickers no Flaticon
          </a>
          <a href="/art/credits.txt">Obras e licenças</a>
        </small>
      </div>
    </section>
  );
}
