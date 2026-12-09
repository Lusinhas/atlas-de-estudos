import type { Miniflare } from "miniflare";

export const figure = "medidas/escala.svg";

export const drawing =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 24">' +
  '<path d="M2 20H118M2 5V20M60 10V20M118 5V20" fill="none" stroke="navy"/></svg>';

export const text = [{ type: "paragraph", text: "Compare os comprimentos indicados." }];

export const example = {
  sourceId: "escala-local",
  board: "BL",
  year: 2026,
  number: 1,
  prompt: "Qual é o comprimento do trajeto em metros?",
  method: "Use a escala indicada no desenho.",
  steps: ["Multiplique pela escala."],
  answer: "Dez metros.",
};

export const context = [
  ...text,
  { type: "figure", asset: { key: figure, alt: "Escala" } },
];

export const check = {
  prompt:
    "Numa planta na escala 1:500, uma parede mede 3 cm. " +
    "Qual é o comprimento real da parede?",
  choices: [
    { letter: "A", content: "15 m" },
    { letter: "B", content: "150 m" },
  ],
  answer: "A",
  explanation: "Em 1:500, 3 cm representam 1.500 cm, ou seja, 15 m.",
};

export const assessment = [1, 2, 3].map((length) => ({
  prompt: `Se 1 cm representa 10 m, quantos metros correspondem a ${length} cm?`,
  choices: [String(length * 10), String(length * 100)],
  answer: "A",
  explanation: `Multiplique ${length} por 10 metros por centímetro.`,
}));

export type Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;
