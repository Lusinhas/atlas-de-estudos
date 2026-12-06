import type { ReactNode } from "react";
import type { StudentSession } from "~/features/identity/session";
import { illustrationCredit } from "~/ui/media";

export type Access = Partial<
  Pick<StudentSession, "authenticated" | "registrationOpen">
>;
type Question = [
  icon: string,
  title: string,
  answer: ReactNode,
  link: string,
  href: string,
];

export function entries(access?: Access): Question[] {
  return [
    [
      "exam",
      "De onde vêm as questões?",
      "O acervo reúne cadernos de vestibulares brasileiros. Quando disponíveis, a questão e a prova incluem referências ao material original.",
      "Consultar questões",
      "/questoes",
    ],
    access
      ? accountGuide(access)
      : [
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
    [
      "essay",
      "Quem criou as ilustrações e as fontes do Atlas?",
      <>
        Os modelos 3D são do Atlas. As demais ilustrações são de{" "}
        <a href={illustrationCredit.artistUrl}>{illustrationCredit.artist}</a>. O Atlas
        usa <a href="/fonts/instrument/OFL.txt">Instrument Sans</a> e{" "}
        <a href="/fonts/incisa/OFL.txt">Atlas Incisa</a> em duas versões, derivadas de
        Bricolage Grotesque.
      </>,
      "Obras e licenças",
      illustrationCredit.worksUrl,
    ],
  ];
}

function accountGuide(access: Access): Question {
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
