import { saveRecord } from "~/features/notebook/local";
import { signedIn } from "~/ui/session";

export interface Trial {
  prediction: string;
  volts: number;
  ohms: number;
  reason: string;
}

export const circuits = [
  {
    volts: 12,
    ohms: 6,
    question: "dobrar a resistência e manter a tensão",
    answer: "Cai pela metade",
    final: [12, 12],
    reading: "Com 12 V, passar de 6 Ω para 12 Ω reduz a corrente de 2 A para 1 A.",
  },
  {
    volts: 9,
    ohms: 3,
    question: "dobrar a tensão e manter a resistência",
    answer: "Dobra",
    final: [18, 3],
    reading:
      "Com 3 Ω, elevar a tensão de 9 V para 18 V aumenta a corrente de 3 A para 6 A.",
  },
];
export const current = (volts: number, ohms: number) =>
  (volts / ohms).toLocaleString("pt-BR", { maximumFractionDigits: 2 });

export async function record(id: string, round: number, trial: Trial) {
  if (!signedIn()) {
    return;
  }

  await saveRecord("setting", `circuit:${id}:${round}`, {
    ...trial,
    current: trial.volts / trial.ohms,
    round,
  });
}
