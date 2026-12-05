import type { Domain, Screen } from "./regions";
import { study } from "./study";

const writingLists: Screen[] = ["redacoes", "modelos", "repertorios"];

export const domains: Domain[] = [
  {
    screens: ["inicio"],
    source: /^frontend:home\/(landing\/paths\.tsx|styles\/about\/paths\.css)$/,
  },
  {
    screens: ["busca", "historica", "vazia"],
    source: /^frontend:search\/|^backend:library\/discovery\.rs$/,
  },
  ...study,
  {
    screens: ["provas"],
    source: /^frontend:practice\/catalog\/exams\/list\.tsx$/,
  },
  {
    screens: ["prova"],
    source: /^frontend:practice\/catalog\/exams\/book(let\.ts|\.tsx)$/,
  },
  {
    screens: ["provas", "prova"],
    source: /^backend:bank\/listing\/exams\.rs$/,
  },
  {
    screens: ["questoes"],
    source:
      /^frontend:practice\/catalog\/bank\/|^backend:bank\/listing\/(cards|facets)\.rs$/,
  },
  {
    screens: ["questao"],
    source:
      /^frontend:practice\/(question|appearance\/(question|response))\/|^backend:bank\/reading\/content\.rs$/,
  },
  {
    screens: ["questoes", "questao"],
    source: /^backend:bank\/reading\/questions\.rs$/,
  },
  {
    screens: writingLists,
    source: /^frontend:practice\/writing\/library\/page\.tsx$/,
  },
  {
    screens: writingLists,
    source: /^frontend:practice\/writing\/library\/sections\.tsx$/,
    regions: ["secao"],
  },
  {
    screens: writingLists,
    source: /^frontend:practice\/writing\/library\/rows\.tsx$/,
    regions: ["primeiro-item", "primeiro-repertorio"],
  },
  {
    screens: ["repertorios"],
    source: /^frontend:practice\/writing\/library\/reference\.tsx$/,
    regions: ["primeiro-repertorio"],
  },
  { screens: ["oficina"], source: /^frontend:practice\/writing\/activity\// },
  {
    screens: ["proposta", "oficina"],
    source: /^frontend:practice\/writing\/reader\/draft\.tsx$/,
    regions: ["secao"],
  },
  { screens: ["proposta"], source: /^frontend:practice\/writing\/reader\/essay\.tsx$/ },
  { screens: ["modelo"], source: /^frontend:practice\/writing\/reader\/model\.tsx$/ },
  {
    screens: [...writingLists, "proposta", "modelo"],
    source: /^backend:writing\/(collection|works)\.rs$/,
  },
  {
    screens: ["caderno"],
    source: /^frontend:notebook\/(screens\/book|local\/entries)\//,
  },
  {
    screens: ["revisao"],
    source: /^frontend:notebook\/screens\/review\/calendar\.tsx$/,
  },
  {
    screens: ["leituras"],
    source: /^frontend:notebook\/(screens\/offline|offline|worker)\//,
  },
  {
    screens: ["aparelhos"],
    source: /^frontend:notebook\/(screens\/sync|vault)\/|^backend:vault\//,
  },
];
