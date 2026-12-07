export const sections = [
  ["/", "Início", "home"],
  ["/aulas", "Aulas", "lesson"],
  ["/questoes", "Questões", "question"],
  ["/redacoes", "Redações", "edit"],
  ["/provas", "Provas", "exam"],
  ["/treinos", "Treinos", "track"],
] as const;
export const personal = [
  ["/caderno", "Meu caderno", "notebook"],
  ["/sincronizar", "Sincronizar aparelhos", "devices"],
  ["/admin", "Área editorial", "edit"],
] as const;

const destinations = [...sections, ...personal];
const aliases: Record<string, readonly string[]> = { "/provas": ["/simulados"] };

export function within(path: string, href: string) {
  return [href, ...(aliases[href] ?? [])].some(
    (target) => path === target || path.startsWith(`${target}/`),
  );
}

export function isSectionPage(path: string) {
  return path !== "/admin" && destinations.some(([href]) => href === path);
}

export function sectionSlide(from: number, to: number, distance: number) {
  const source = destinations[from]?.[0];
  const target = destinations[to]?.[0];
  const editorial = source === "/admin" || target === "/admin";

  if (!source || !target || source === target || editorial) {
    return;
  }

  return Math.min(to, sections.length) < Math.min(from, sections.length)
    ? -distance
    : distance;
}

export function sectionOrder(path: string) {
  return destinations.findIndex(([href]) => within(path, href));
}

export function sectionLink(path: string) {
  const destination = destinations[sectionOrder(path)];

  if (path === "/busca") {
    return { href: "/busca", label: "Busca" };
  }

  if (destination && destination[0] !== "/") {
    const [href, name] = destination;
    return { href, label: href === "/aulas" ? "Biblioteca" : name };
  }
}
