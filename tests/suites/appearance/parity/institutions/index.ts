import type { Page } from "@playwright/test";
import { observeInstitutions } from "./observation";
import { checkBoardAppearance } from "./palette";

const formerSelector = 'main section[aria-labelledby="exam-boards"]';
export const formerTitle = "Escolha uma instituição";
const currentTitle = "Filtrar por instituição";

export async function discoverBoardRedesign(
  reference: Page,
  candidate: Page,
  checkAppearance = true,
) {
  if (
    [reference, candidate].some((page) => new URL(page.url()).pathname !== "/provas")
  ) {
    return;
  }

  const old = reference.locator(formerSelector);
  const group = candidate.getByRole("group", { name: currentTitle, exact: true });
  const counts = await Promise.all([old.count(), group.count()]);
  if (counts.includes(0)) {
    return;
  }

  if (counts.some((count) => count > 1)) {
    return { issues: ["há mais de um seletor de instituições na comparação"] };
  }

  if (!(await old.isVisible()) || !(await group.isVisible())) {
    return;
  }

  const [former, current, issues] = await Promise.all([
    observeInstitutions(reference, old, true),
    observeInstitutions(candidate, group, false),
    checkAppearance ? checkBoardAppearance(group) : Promise.resolve<string[]>([]),
  ]);

  const names = (options: typeof former.options) =>
    options.map(({ name }) => name).sort();
  const same = (a: string[], b: string[]) => JSON.stringify(a) === JSON.stringify(b);
  const institutions = names(former.options);
  if (!institutions.length || !same(institutions, names(current.options))) {
    issues.push("a lista de instituições mudou");
  }

  if (former.title !== formerTitle || current.title !== currentTitle) {
    issues.push("a legenda do seletor de instituições mudou");
  }

  const resetDestination = new URL(candidate.url());
  resetDestination.searchParams.delete("instituicoes");
  resetDestination.searchParams.delete("pagina");
  if (
    current.reset?.count !== 1 ||
    current.reset.href !== resetDestination.href ||
    current.reset.current !== (current.selected.length === 0)
  ) {
    issues.push("a opção Todas não corresponde à seleção de instituições");
  }

  if (
    former.filter.length <= 1 &&
    same(former.filter, current.filter) &&
    !same(former.selected, current.selected)
  ) {
    issues.push("a seleção de instituições mudou no mesmo filtro");
  }

  const selections = new Map(current.options.map(({ name, value }) => [name, value]));
  if (
    selections.size !== institutions.length ||
    current.options.some(({ field }) => field !== "instituicoes") ||
    former.options.some(({ name, value, checked }) => {
      const id =
        new URL(value).searchParams.get("instituicoes") ??
        (checked ? former.filter[0] : undefined);
      return !id || selections.get(name) !== id;
    })
  ) {
    issues.push("os destinos de seleção não representam as mesmas instituições");
  }

  return { former, current, issues };
}
