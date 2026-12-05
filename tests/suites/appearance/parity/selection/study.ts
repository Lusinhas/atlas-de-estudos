import type { Domain, Screen } from "./regions";

const readers: Screen[] = ["leitura", "exemplos", "rapida", "exercicios", "estrategia"];

export const study: Domain[] = [
  {
    screens: ["biblioteca"],
    source:
      /^frontend:study\/catalog\/(library|filter)\.tsx$|^styles:study\/catalog\/library\.css$/,
  },
  {
    screens: ["biblioteca", "estrategias"],
    source:
      /^frontend:study\/catalog\/results\.tsx$|^backend:study\/reading\/cards\.rs$/,
  },
  {
    screens: ["curso"],
    source:
      /^frontend:study\/course\/|^styles:study\/catalog\/course\.css$|^backend:study\/reading\/(courses|stages)\.rs$/,
  },
  { screens: ["estrategias"], source: /^frontend:study\/catalog\/strategies\.tsx$/ },
  {
    screens: ["estrategia"],
    source: /^frontend:reading\/content\/theory\.tsx$/,
    regions: ["titulo-capitulo"],
  },
  {
    screens: ["exemplos"],
    source: /^frontend:reading\/(examples\/|content\/examples\.tsx$)/,
  },
  {
    screens: ["exercicios"],
    source: /^frontend:reading\/(actions\/exercises\.tsx$|verification\/)/,
  },
  { screens: ["rapida"], source: /^frontend:reading\/screen\/quick\.tsx$/ },
  {
    screens: ["leitura", "estrategia"],
    source: /^frontend:reading\/layout\/header\.tsx$/,
    regions: ["titulo"],
  },
  {
    screens: readers,
    source:
      /^frontend:reading\/(publication\/|screen\/(page\.tsx|mode\.ts)$)|^backend:study\/reading\/lessons\.rs$/,
  },
  {
    screens: ["treinos"],
    source: /^frontend:training\/directory\//,
  },
  {
    screens: ["matematica", "etapa"],
    source: /^frontend:training\/(stages|attempt|challenge)\//,
  },
  {
    screens: ["treinos", "matematica", "etapa"],
    source: /^backend:study\/training\//,
  },
];
