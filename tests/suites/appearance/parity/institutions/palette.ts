import type { Locator } from "@playwright/test";

export function checkBoardAppearance(group: Locator) {
  return group.locator("a, label").evaluateAll((controls) => {
    const issues: string[] = [];
    for (const element of controls) {
      const input = element.querySelector("input");
      const active = input?.checked ?? element.getAttribute("aria-current") === "true";
      const palette = active
        ? ["rgb(30, 64, 139)", "rgb(229, 237, 255)", "rgb(109, 138, 204)"]
        : ["rgb(52, 76, 114)", "rgb(255, 255, 255)", "rgb(181, 199, 223)"];
      const css = getComputedStyle(element);
      const name = element.textContent?.trim() ?? "";
      for (const [index, key] of [
        "color",
        "background-color",
        "border-top-color",
      ].entries()) {
        const actual = css.getPropertyValue(key);
        if (actual !== palette[index]) {
          issues.push(
            `${name}: ${key} esperado ${palette[index]}, encontrado ${actual}`,
          );
        }
      }

      const box = element.getBoundingClientRect();
      if (box.width < 44 || box.height < 44 || css.borderRadius !== "8px") {
        issues.push(`${name}: a forma ou a área de seleção da instituição mudou`);
      }

      const mark = element.querySelector("svg");
      if (
        input &&
        (!mark || Number(getComputedStyle(mark).opacity) !== Number(active))
      ) {
        issues.push(`${name}: a marca visual não corresponde ao estado da instituição`);
      }
    }

    return issues;
  });
}
