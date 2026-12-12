export type Destination = readonly [href: string, label: string, icon: string];

export interface Section {
  href: string;
  label: string;
  icon: string;
  area?: string;
  children?: readonly Destination[];
}

const simulation = {
  href: "/simulados",
  label: "Simulados",
  icon: "clock",
  area: "exams",
};

export const sections: readonly Section[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/aulas", label: "Aulas", icon: "lesson", area: "study" },
  { href: "/questoes", label: "Questões", icon: "question", area: "questions" },
  { href: "/redacoes", label: "Redações", icon: "edit", area: "writing" },
  {
    href: "/provas",
    label: "Provas",
    icon: "exam",
    area: "exams",
    children: [
      ["/provas", "Arquivo de provas", "list"],
      [simulation.href, simulation.label, simulation.icon],
    ],
  },
  {
    href: "/treinos",
    label: "Treinos",
    icon: "track",
    area: "training",
    children: [
      ["/treinos", "Treinos por disciplina", "list"],
      ["/treinos/estrategias", "Estratégias de prova", "flag"],
    ],
  },
];

export const studyAreas = [...sections.filter(({ area }) => area), simulation];

export const personal: readonly Destination[] = [
  ["/caderno", "Meu caderno", "notebook"],
  ["/admin", "Área editorial", "edit"],
];

export const sectionNames: Record<string, string> = {
  "/aulas": "Biblioteca de aulas",
  "/busca": "Busca no acervo",
  "/questoes": "Banco de questões",
  "/provas": "Arquivo de provas",
  "/redacoes": "Oficina de redação",
  "/caderno": "Meu caderno",
  "/admin": "Área editorial",
  "/treinos": "Treinos guiados",
};

const aliases: Record<string, readonly string[]> = { "/provas": ["/simulados"] };

export function within(path: string, href: string) {
  return [href, ...(aliases[href] ?? [])].some(
    (target) => path === target || (target !== "/" && path.startsWith(`${target}/`)),
  );
}

export function closest(path: string, hrefs: readonly string[]) {
  const exact = (href: string) => path === href || path.startsWith(`${href}/`);
  const matches = hrefs.filter((href) => href !== "/" && exact(href));

  return matches.sort((left, right) => right.length - left.length)[0];
}

const sectionHrefs = sections.flatMap(({ href, children = [] }) => [
  href,
  ...children.map(([child]) => child),
]);

export function currentSection({ pathname, searchParams }: URL) {
  if (pathname === "/") {
    return "/";
  }

  const booklet =
    pathname.startsWith("/questoes/") &&
    (searchParams.has("caderno") || searchParams.has("examId"));

  return closest(booklet ? "/provas" : pathname, sectionHrefs);
}
