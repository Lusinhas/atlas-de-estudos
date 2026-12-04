import type { SymbolName } from "@/ui/symbols";

type Destination = [string, string, SymbolName];

export const destinations: Destination[] = [
  ["/", "Início", "home"],
  ["/aulas", "Aulas", "book"],
  ["/questoes", "Questões", "question"],
  ["/redacoes", "Redações", "write"],
  ["/provas", "Provas", "exam"],
  ["/treinos", "Treinos", "track"],
];
