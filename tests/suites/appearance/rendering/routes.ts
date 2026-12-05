import { screens } from "~/appearance/visual/cases";
import { question } from "~/platform/fixtures/catalog";

const lesson = "/aulas/matematica/unidades";

export const routes = {
  ...screens,
  leitura: lesson,
  exemplos: `${lesson}?modo=exemplos`,
  rapida: `${lesson}?modo=rapida`,
  exercicios: `${lesson}?modo=exercicios`,
  etapa: "/treinos/matematica?etapa=medicao",
  estrategia: "/treinos/estrategias/mapa",
  prova: "/provas/banca-local/2026",
  questao: `/questoes/${question}`,
  proposta: "/redacoes/espaco",
  modelo: "/redacoes/modelos/trajeto",
  busca: "/busca?busca=raz%C3%A3o",
  erros: "/caderno/erros",
  simulado: "/simulados",
};

export const content: Partial<Record<keyof typeof routes, string>> = {
  biblioteca: "Matemática",
  curso: "Unidades do desenho",
  leitura: "Um centímetro representa dez metros.",
  exemplos: "Qual é o comprimento do trajeto em metros?",
  rapida: "Liberar a Aula rápida",
  exercicios: "Verificação da aula",
  etapa: "Medição",
  estrategia: "Interpretar um mapa",
  prova: "Caderno de aferição",
  questao: "Qual é a razão entre vinte e dez?",
  proposta: "Escalas do espaço público",
  modelo: "Um trajeto a pé",
  repertorios: "Mapas de percurso",
  busca: "Qual é a razão entre vinte e dez?",
  historica: "Nenhum resultado",
  equipe: "Acesso da equipe",
  ausente: "Página não encontrada",
};
