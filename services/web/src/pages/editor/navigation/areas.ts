import type { SymbolName } from "@/ui/symbols";
import type { SectionName } from "../resources";

type Area = { icon: SymbolName; description: string };

export const editorial: Record<SectionName, Area> = {
  overview: {
    icon: "home",
    description: "Administre os conteúdos e as publicações do Atlas.",
  },
  lessons: {
    icon: "book",
    description: "Revise leituras e organize aulas por curso e unidade.",
  },
  questions: {
    icon: "question",
    description: "Edite enunciados, alternativas, gabaritos e resoluções.",
  },
  exams: {
    icon: "exam",
    description: "Consulte e edite os cadernos de cada instituição.",
  },
  essays: {
    icon: "write",
    description: "Gerencie temas, propostas de escrita e textos de apoio.",
  },
  institutions: {
    icon: "exam",
    description:
      "Cadastre as instituições que identificam as provas e as propostas de redação.",
  },
  assets: {
    icon: "image",
    description: "Envie imagens e revise descrições, legendas e créditos.",
  },
  transfer: {
    icon: "exchange",
    description: "Importe um pacote de conteúdo ou baixe o acervo.",
  },
  audit: {
    icon: "history",
    description: "Consulte o histórico de alterações no acervo.",
  },
};
