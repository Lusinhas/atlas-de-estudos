import { index, type RouteConfig, route } from "@react-router/dev/routes";

const study = (path: string, group: string, section: string) =>
  route(path, `../src/features/${group}/${section}/index.ts`, {
    id: `${group}-${section}`,
  });

export default [
  index("../src/features/home/index.ts", { id: "home" }),
  route("busca", "../src/features/search/index.ts", { id: "search" }),
  study("aulas", "learn", "library"),
  study("aulas/estrategias-de-prova/:lesson?", "learn", "legacy"),
  study("aulas/:course", "learn", "course"),
  study("aulas/:course/:lesson", "learn", "lesson"),
  study("treinos", "learn", "tracks"),
  study("treinos/estrategias", "learn", "strategies"),
  study("treinos/estrategias/:lesson", "learn", "strategy"),
  study("treinos/:slug", "learn", "track"),
  study("questoes", "practice", "questions"),
  study("questoes/:id", "practice", "question"),
  study("provas", "practice", "exams"),
  study("simulados", "practice", "simulation"),
  study("provas/:institution/:year", "practice", "exam"),
  study("redacoes", "writing", "prompts"),
  study("redacoes/atividades/convocacao-comunitaria", "writing", "activity"),
  study("redacoes/:slug", "writing", "prompt"),
  study("redacoes/modelos", "writing", "models"),
  study("redacoes/repertorios", "writing", "references"),
  study("redacoes/modelos/:slug", "writing", "model"),
  study("caderno/sem-rede", "personal", "offline"),
  study("caderno/revisao", "personal", "review"),
  study("caderno", "personal", "notebook"),
  study("caderno/erros", "personal", "mistakes"),
  study("sincronizar", "personal", "devices"),
  study("admin/:section?", "editor", "desk"),
  route("*", "../src/features/missing/index.ts", { id: "missing" }),
] satisfies RouteConfig;
