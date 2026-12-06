export type Track = {
  target: string;
  scope?: string;
  landmark?: "header" | "main" | "footer";
  scripted?: boolean;
  at?: number[];
  property: string;
  duration?: number;
  samples: number[];
};

export type MotionTrace = {
  times: number[];
  tracks: Track[];
  departure?: MotionTrace;
  unavailable?: { time: number; message: string };
};

const unavailableTitles = [
  "O acervo está indisponível",
  "Conteúdo indisponível",
  "Serviço temporariamente indisponível",
];

export const unavailableTitle = new RegExp(
  `^(?:${unavailableTitles.join("|")})\\.?$`,
  "i",
);

export const times = [0, 24, 48, 80, 120, 160, 200, 250, 330, 450, 620, 850];

export function tolerance(property: string) {
  if (property === "opacity" || property.startsWith("scale")) {
    return 0.04;
  }

  if (property === "angle") {
    return 0.3;
  }

  if (/color/i.test(property)) {
    return property.endsWith("[3]") ? 0.035 : 5;
  }

  return 1.25;
}
