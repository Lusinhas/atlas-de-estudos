import { screens } from "~/appearance/visual/cases";
import { domains } from "./domains";
import { content, permanent, type Region, type Screen } from "./regions";

export function casesFor(paths: string[], complete: boolean) {
  const changed = affected(paths);
  const cases: { name: string; path: string; regions: Region[] }[] = [];

  for (const name of Object.keys(screens) as Screen[]) {
    const regions = [...(permanent[name] ?? [])];

    const page = content[name] ?? [];
    regions.push(...page.filter((region) => complete || !changed(name, region.name)));

    if (regions.length) {
      cases.push({ name, path: screens[name], regions });
    }
  }

  return cases;
}

function affected(paths: string[]) {
  const sources = paths.flatMap((path) => {
    const match = /^services\/(frontend|backend)\/src\/(features|styles)\/(.+)$/.exec(
      path,
    );
    if (!match) {
      return [];
    }

    const [, service, group, file] = match;
    return [`${group === "styles" ? "styles" : service}:${file}`];
  });

  const matches = domains.filter(({ source }) =>
    sources.some((path) => source.test(path)),
  );

  return (screen: Screen, name: string) =>
    matches.some(
      ({ screens, regions }) =>
        screens.includes(screen) && (!regions || regions.includes(name)),
    );
}
