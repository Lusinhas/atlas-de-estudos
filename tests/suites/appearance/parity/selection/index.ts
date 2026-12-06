import { screens } from "~/appearance/visual/cases";
import { content, permanent, type Region, type Screen } from "./regions";

export function casesFor() {
  const cases: { name: string; path: string; regions: Region[] }[] = [];
  for (const name of Object.keys(screens) as Screen[]) {
    const regions = [...(permanent[name] ?? []), ...(content[name] ?? [])];
    if (regions.length) {
      cases.push({ name, path: screens[name], regions });
    }
  }

  return cases;
}
