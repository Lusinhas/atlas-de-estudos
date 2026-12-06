import type { Browser } from "@playwright/test";
import {
  editor,
  exam,
  lesson as lessonId,
  question,
} from "~/platform/fixtures/catalog";
import { students } from "~/platform/fixtures/students";
import type { fixture } from "~/platform/hosting";

const lesson = "/aulas/matematica/unidades";
export const questionPath = `/questoes/${question}`;
export const missingPath = "/atlas-auditoria-rota-inexistente";

export const paths = [
  "/",
  "/entrar",
  "/cadastro",
  "/verificar-email",
  ...["recuperar", "redefinir", "confira-email"].map((screen) => `/?conta=${screen}`),
  "/conta",
  "/busca",
  "/busca?busca=matem%C3%A1tica",
  "/busca?busca=atlas-auditoria-sem-resultados",
  "/aulas",
  "/aulas?area=matematica",
  "/aulas/matematica",
  lesson,
  ...["teoria", "exemplos", "rapida", "exercicios", "resumo"].map(
    (mode) => `${lesson}?modo=${mode}`,
  ),
  "/treinos",
  "/treinos/matematica",
  "/treinos/matematica?etapa=medicao",
  "/treinos/estrategias",
  "/treinos/estrategias/mapa",
  "/questoes",
  "/questoes?busca=atlas-auditoria-sem-resultados",
  questionPath,
  "/provas",
  "/provas?busca=atlas-auditoria-sem-resultados",
  `/provas/banca-local/2026?caderno=${exam}`,
  "/simulados",
  "/redacoes",
  "/redacoes/espaco",
  "/redacoes/modelos",
  "/redacoes/modelos/trajeto",
  "/redacoes/repertorios",
  "/redacoes/repertorios/mapas",
  "/redacoes/atividades/convocacao-comunitaria",
  "/caderno",
  "/caderno/erros",
  "/caderno/revisao",
  "/caderno/sem-rede",
  `/caderno/sem-rede/leitor.html?aula=${lessonId}`,
  "/sincronizar",
  "/admin",
  "/api/docs",
  missingPath,
];

export const editorialPaths = [
  "/admin",
  ...[
    "aulas",
    "questoes",
    "provas",
    "redacoes",
    "arquivos",
    "instituicoes",
    "auditoria",
    "conta",
    "estudantes",
    "transferir",
    "instituicoes/novo",
    `aulas/${lessonId}`,
    `questoes/${question}`,
    `questoes/${question}/pistas`,
  ].map((part) => `/admin/${part}`),
];

export async function seedEditorial(
  site: Awaited<ReturnType<typeof fixture>>,
  browser: Browser,
) {
  const context = await browser.newContext();
  try {
    const response = await context.request.post(`${site.origin}/api/admin/login`, {
      headers: { Origin: site.origin },
      data: { username: editor, password: site.password },
    });
    if (!response.ok()) {
      throw new Error(
        `Sessão editorial de teste indisponível (HTTP ${response.status()}).`,
      );
    }

    return await context.cookies();
  } finally {
    await context.close();
  }
}

export async function seedSupport(site: Awaited<ReturnType<typeof fixture>>) {
  const blocks = [
    {
      type: "quote",
      text: "Uma escala aproxima o mapa.\nUm caminho aproxima a cidade.",
    },
    { type: "source", text: "Caderno de conferência. *Trecho em versos.*" },
    {
      type: "paragraph",
      text: "Compare a distância desenhada e a distância real. Use a mesma unidade antes de calcular a razão entre elas.",
    },
    { type: "source", text: "Caderno de conferência. *Trecho em prosa.*" },
  ];
  const database = await site.host.getD1Database("DB", "atlas-backend");

  await database
    .prepare("UPDATE questions SET context = ? WHERE id = ?")
    .bind(JSON.stringify(blocks), question)
    .run();
}

export async function seedAccount(site: Awaited<ReturnType<typeof fixture>>) {
  const user = await students(site.host, true);
  const database = await site.host.getD1Database("DB", "atlas-backend");

  await database
    .prepare("UPDATE student_users SET email_verified = 1 WHERE email = ?")
    .bind(user.email)
    .run();

  return {
    name: "atlas_student_session",
    value: user.session,
    url: site.origin,
    httpOnly: true,
  };
}
