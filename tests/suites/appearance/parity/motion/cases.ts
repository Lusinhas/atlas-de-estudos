import type { Target } from "~/appearance/parity/states/action";
import { screens } from "~/appearance/visual/cases";

export type MotionCase = {
  name: string;
  path: string;
  trigger?: Target;
  reverse?: Target;
  destination?: string;
  gesture: "load" | "hover" | "toggle" | "focus" | "link";
  restricted?: boolean;
};

function disclosure(name: string, path: string, label: string): MotionCase {
  return {
    name,
    path,
    trigger: `main details > summary:has-text(${JSON.stringify(label)})`,
    gesture: "toggle",
  };
}

export const motionCases: MotionCase[] = [
  { name: "entrada", path: "/", gesture: "load", restricted: true },
  { name: "cartaz", path: "/", trigger: ".poster", gesture: "hover", restricted: true },
  {
    name: "ficha",
    path: "/",
    trigger: { reference: ".journalPaper", candidate: ".note-sheet" },
    gesture: "hover",
    restricted: true,
  },
  { ...disclosure("faq", "/", "Preciso criar uma conta"), restricted: true },
  {
    name: "busca",
    path: "/",
    trigger: 'header input[name="busca"]',
    gesture: "focus",
  },
  {
    name: "sumario",
    path: screens.leitura,
    trigger: 'main button:text-is("Sumário")',
    gesture: "toggle",
  },
  disclosure("anotacoes", screens.leitura, "Minhas anotações"),
  disclosure("exemplo", screens.exemplos, "Ver resolução"),
  disclosure("filtros", screens.questoes, "Mais filtros"),
  disclosure("resolucao", screens.questao, "Resolução do Atlas"),
  disclosure("comentarios", screens.modelo, "Comentários"),
  {
    name: "modo",
    path: screens.leitura,
    trigger: `nav a[href="${screens.exemplos}"]`,
    reverse: `nav a[href="${screens.leitura}"]`,
    destination: screens.exemplos,
    gesture: "link",
  },
  {
    name: "navegacao",
    path: "/",
    trigger: 'header nav a[href="/aulas"]:visible',
    reverse: 'header nav a[href="/"]:visible',
    destination: screens.biblioteca,
    gesture: "link",
  },
];
