export type Destination = readonly [href: string, label: string, icon: string];

export interface Section {
  href: string;
  label: string;
  icon: string;
  children?: readonly Destination[];
}

export const sections: readonly Section[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/aulas", label: "Aulas", icon: "lesson" },
  { href: "/questoes", label: "Questões", icon: "question" },
  { href: "/redacoes", label: "Redações", icon: "edit" },
  {
    href: "/provas",
    label: "Provas",
    icon: "exam",
    children: [
      ["/provas", "Arquivo de provas", "list"],
      ["/simulados", "Simulados", "clock"],
    ],
  },
  {
    href: "/treinos",
    label: "Treinos",
    icon: "track",
    children: [
      ["/treinos", "Treinos por disciplina", "list"],
      ["/treinos/estrategias", "Estratégias de prova", "flag"],
    ],
  },
];

export const notebookTools: readonly Destination[] = [
  ["/caderno", "Meu caderno", "notebook"],
  ["/caderno/revisao", "Revisão espaçada", "calendar"],
  ["/caderno/erros", "Caderno de erros", "flag"],
  ["/caderno/sem-rede", "Estudar sem rede", "download"],
];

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
  "/sincronizar": "Sincronizar aparelhos",
  "/admin": "Administração do Atlas",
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

export function currentSection(path: string) {
  return path === "/" ? "/" : closest(path, sectionHrefs);
}
