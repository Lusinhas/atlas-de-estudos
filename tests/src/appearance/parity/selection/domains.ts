import type { Domain, Screen } from "./regions";
import { study } from "./study";

const writingLists: Screen[] = ["redacoes", "modelos", "repertorios"];

export const domains: Domain[] = [
  {
    screens: ["inicio"],
    source: /^frontend:home\/landing\/paths\.tsx$|^styles:home\/about\/paths\.css$/,
  },
  {
    screens: ["busca", "historica", "vazia"],
    source: /^frontend:search\/|^backend:library\/discovery\.rs$/,
  },
  ...study,
  {
    screens: ["provas"],
    source: /^frontend:exams\/list\.tsx$/,
  },
  {
    screens: ["prova"],
    source: /^frontend:exams\/book(let\.ts|\.tsx)$/,
  },
  {
    screens: ["provas", "prova"],
    source: /^backend:bank\/listing\/exams\.rs$/,
  },
  {
    screens: ["questoes"],
    source: /^frontend:questions\/bank\/|^backend:bank\/listing\/(cards|facets)\.rs$/,
  },
  {
    screens: ["questao"],
    source:
      /^frontend:questions\/(reader|document|record|answer|solution)\/|^styles:practice\/(question|response)\/|^backend:bank\/reading\/content\.rs$/,
  },
  {
    screens: ["questoes", "questao"],
    source: /^backend:bank\/reading\/questions\.rs$/,
  },
  {
    screens: writingLists,
    source: /^frontend:writing\/library\/page\.tsx$/,
  },
  {
    screens: writingLists,
    source: /^frontend:writing\/library\/sections\.tsx$/,
    regions: ["secao"],
  },
  {
    screens: writingLists,
    source: /^frontend:writing\/library\/rows\.tsx$/,
    regions: ["primeiro-item", "primeiro-repertorio"],
  },
  {
    screens: ["repertorios"],
    source: /^frontend:writing\/library\/reference\.tsx$/,
    regions: ["primeiro-repertorio"],
  },
  { screens: ["oficina"], source: /^frontend:writing\/activity\// },
  {
    screens: ["proposta", "oficina"],
    source: /^frontend:writing\/reader\/draft\.tsx$/,
    regions: ["secao"],
  },
  { screens: ["proposta"], source: /^frontend:writing\/reader\/essay\.tsx$/ },
  { screens: ["modelo"], source: /^frontend:writing\/reader\/model\.tsx$/ },
  {
    screens: [...writingLists, "proposta", "modelo"],
    source: /^backend:writing\/(collection|works)\.rs$/,
  },
  {
    screens: ["caderno"],
    source: /^frontend:notebook\/(overview|collection|local)\//,
  },
  {
    screens: ["revisao"],
    source: /^frontend:notebook\/review\/calendar\.tsx$/,
  },
  {
    screens: ["leituras"],
    source: /^frontend:offline\/|^frontend:notebook\/worker\//,
  },
  {
    screens: ["aparelhos"],
    source: /^frontend:vault\/|^backend:vault\//,
  },
];
