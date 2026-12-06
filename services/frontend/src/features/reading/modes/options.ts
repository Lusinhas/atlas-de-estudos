export const labels = {
  teoria: "Teoria",
  exemplos: "Exemplos resolvidos",
  exercicios: "Exercícios",
  rapida: "Aula rápida",
};
export type Mode = keyof typeof labels;

export function modeLink(path: string, mode: Mode) {
  return path + (mode === "teoria" ? "" : `?modo=${mode}`);
}
