import type { Page } from "@playwright/test";
import { lesson } from "~/platform/fixtures";

export interface Packet {
  lesson: { lesson: { id: string; title: string } };
  questions: unknown[];
}

export const accountStores = "atlas-leituras-offline:student:";

export function readerFor(origin: string, id: string) {
  return `${origin}/caderno/sem-rede/leitor.html?${new URLSearchParams({ aula: id })}`;
}

export async function lessonPacket(page: Page): Promise<Packet> {
  const detail = await page.evaluate(async () => {
    const response = await fetch("/api/lessons/matematica/unidades");

    return response.json();
  });

  return {
    lesson: { ...detail, lesson: { ...detail.lesson, id: lesson } },
    questions: [],
  };
}

export function guestPacket(packet: Packet): Packet {
  const question = {
    id: "q-visitante",
    number: 1,
    title: "Questão do visitante",
    statement: "Quanto é dois mais dois?",
    choices: [
      { letter: "A", content: "Três" },
      { letter: "B", content: "Quatro" },
    ],
    answer: "B",
    assets: [],
  };
  const detail = { ...packet.lesson.lesson, id: "visitante", title: "Leitura avulsa" };

  return { lesson: { ...packet.lesson, lesson: detail }, questions: [question] };
}
