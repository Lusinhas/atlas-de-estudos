import type { photograph } from "~/appearance/visual/capture";

const positions = { top: 0, middle: 0.5, bottom: 1 } as const;
type Position = keyof typeof positions;
type Capture = Omit<Awaited<ReturnType<typeof photograph>>, "networkIdle">;

export function selection(options: string[], screens: Record<string, string>) {
  let position: Position = "top";
  const names = new Set<string>();

  for (const option of options) {
    if (option.startsWith("--position=")) {
      const value = option.slice("--position=".length);

      if (!Object.hasOwn(positions, value)) {
        throw new Error("Use --position=top, middle ou bottom.");
      }

      position = value as Position;
    } else if (Object.hasOwn(screens, option)) {
      names.add(option);
    } else {
      throw new Error(`Tela ou opção desconhecida: ${option}`);
    }
  }

  const pages = Object.entries(screens).filter(
    ([name]) => !names.size || names.has(name),
  );

  return { pages, position, scrollRatio: positions[position] };
}

export function problems(state: Capture, screen: string) {
  const issues = [];
  const expected = screen === "ausente" ? 404 : 200;

  if (state.status !== expected) {
    issues.push(`HTTP ${state.status} (esperado ${expected})`);
  }

  if (!state.heading.some((title) => title.trim())) {
    issues.push("sem título");
  }

  if (state.overflow) {
    issues.push("transbordamento horizontal");
  }

  const missing = state.images.filter((image) => !image.loaded);

  issues.push(...missing.map((image) => `imagem ausente: ${image.source}`));
  issues.push(...state.errors, ...state.loading);

  return issues;
}
