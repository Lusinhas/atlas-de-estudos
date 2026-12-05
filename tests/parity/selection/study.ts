import type { Domain, Screen } from "./regions";

const readers: Screen[] = ["leitura", "exemplos", "rapida", "exercicios", "estrategia"];

export const study: Domain[] = [
  {
    screens: ["biblioteca"],
    source:
      /^frontend:study\/(catalog\/(library|filter)\.tsx|appearance\/catalog\/library\.css)$/,
  },
  {
    screens: ["biblioteca", "estrategias"],
    source:
      /^frontend:study\/catalog\/results\.tsx$|^backend:study\/reading\/cards\.rs$/,
  },
  {
    screens: ["curso"],
    source:
      /^frontend:study\/(course\/|appearance\/catalog\/course\.css$)|^backend:study\/reading\/(courses|stages)\.rs$/,
  },
  { screens: ["estrategias"], source: /^frontend:study\/catalog\/strategies\.tsx$/ },
  {
    screens: ["estrategia"],
    source: /^frontend:study\/reader\/content\/theory\.tsx$/,
    regions: ["titulo-capitulo"],
  },
  {
    screens: ["exemplos"],
    source: /^frontend:study\/reader\/(examples\/|content\/examples\.tsx$)/,
  },
  {
    screens: ["exercicios"],
    source: /^frontend:study\/reader\/(actions\/exercises\.tsx$|verification\/)/,
  },
  { screens: ["rapida"], source: /^frontend:study\/reader\/screen\/quick\.tsx$/ },
  {
    screens: ["leitura", "estrategia"],
    source: /^frontend:study\/reader\/layout\/header\.tsx$/,
    regions: ["titulo"],
  },
  {
    screens: readers,
    source:
      /^frontend:study\/reader\/(publication\/|screen\/(page\.tsx|mode\.ts)$)|^backend:study\/reading\/lessons\.rs$/,
  },
  {
    screens: ["treinos"],
    source: /^frontend:study\/tracks\/directory\//,
  },
  {
    screens: ["matematica", "etapa"],
    source: /^frontend:study\/(tracks\/(progress|stages)|challenge)\//,
  },
  {
    screens: ["treinos", "matematica", "etapa"],
    source: /^backend:study\/training\//,
  },
];
