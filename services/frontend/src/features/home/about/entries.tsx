import type { ReactNode } from "react";
import type { StudentSession } from "~/features/identity/session";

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

export function entries(name: string, access?: Access): Question[] {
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
          "Você pode ler aulas, resolver exercícios e escrever redações diretamente no navegador. Para guardar anotações, respostas e progresso no caderno, entre com sua conta. O caderno abre em qualquer aparelho em que você entrar.",
          "Conhecer o caderno",
          "/caderno",
        ],
    [
      "devices",
      "Como uso o caderno em outro aparelho?",
      "Entre com a mesma conta no outro aparelho; o caderno sincroniza sozinho, em tempo real, com as anotações, as respostas e o progresso.",
      "Abrir meu caderno",
      "/caderno",
    ],
    [
      "essay",
      `Quem criou as ilustrações, as fontes e os ícones do ${name}?`,
      <>
        {`As ilustrações em traço técnico são desenhadas pelo próprio ${name}.`} As
        fontes <a href="/fonts/jakarta/OFL.txt">Plus Jakarta Sans</a>,{" "}
        <a href="/fonts/instrument/OFL.txt">Instrument Sans</a> e{" "}
        <a href="/fonts/schibsted/OFL.txt">Schibsted Grotesk</a> seguem a SIL Open Font
        License, e os <a href="/icons/LICENSE.txt">ícones do IBM Carbon</a>, a licença
        Apache 2.0.
      </>,
      "Ver todas as licenças",
      "/licenses.txt",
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
