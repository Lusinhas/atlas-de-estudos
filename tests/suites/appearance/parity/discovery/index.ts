import type { Frame, Locator, Page } from "@playwright/test";
import { describe } from "./description";
import { identity } from "./pairing";
import { scanFrame } from "./scan";

export { pairControls } from "./pairing";

type Details = NonNullable<ReturnType<typeof describe>>;
export type Control = Details & {
  locator: Locator;
  source: Locator;
  frame: string;
  key: string;
};

export async function discover(page: Page): Promise<Control[]> {
  const chromium = page.context().browser()?.browserType().name() === "chromium";
  const client = chromium ? await page.context().newCDPSession(page) : null;
  const result: Control[] = [];

  try {
    const paths = new Map<Frame, FramePath>([
      [page.mainFrame(), { name: "main", route: [] }],
    ]);
    for (const frame of page.frames()) {
      const path = paths.get(frame) ?? (await framePath(frame, paths));
      if (!path) {
        continue;
      }

      paths.set(frame, path);
      const candidates = await scanFrame(frame, client, path.route);
      for (let index = 0; index < candidates.length; index += 24) {
        const batch = candidates.slice(index, index + 24).map(async (entry) => {
          const source = frame.locator(entry.source);
          const data = await source.evaluateAll(describe);
          if (!data) {
            return;
          }

          const locator =
            entry.target === entry.source ? source : frame.locator(entry.target);
          const semantic = await accessible(frame, source, data);
          if (!semantic) {
            return;
          }

          const control = {
            ...data,
            ...semantic,
            locator,
            source,
            frame: path.name,
            key: "",
          };
          control.key = identity(control);

          return control;
        });
        result.push(...(await Promise.all(batch)).filter((control) => !!control));
      }
    }
  } finally {
    await client?.detach();
  }

  const counts = new Map<string, number>();
  for (const control of result) {
    const count = (counts.get(control.key) ?? 0) + 1;
    counts.set(control.key, count);
    control.key += `/${count}`;
  }

  return result;
}

async function accessible(frame: Frame, locator: Locator, data: Details) {
  const inputRoles: Record<string, string> = {
    checkbox: "checkbox",
    radio: "radio",
    search: "searchbox",
    number: "spinbutton",
    range: "slider",
    button: "button",
    submit: "button",
    reset: "button",
    image: "button",
  };
  if (data.tag === "input" || data.tag === "textarea" || data.editable) {
    return { role: data.role || inputRoles[data.type] || "textbox", name: data.name };
  }

  const snapshot = await locator
    .ariaSnapshotJSON({ depth: 1, timeout: 4000 })
    .catch(async (error: unknown) => {
      if ((await locator.count()) === 0) {
        return;
      }

      throw error;
    });
  if (!snapshot) {
    return;
  }

  const [first] = snapshot;
  const node = first as { role?: string; name?: string } | undefined;
  const role =
    node?.role && !["text", "fragment", "generic"].includes(node.role) ? node.role : "";
  const fallback =
    data.tag === "summary" || data.tag === "button" ? "button" : "generic";
  if (!data.role && role && !["a", "button", "select", "summary"].includes(data.tag)) {
    const ownRole = frame.getByRole(role as Parameters<Frame["getByRole"]>[0]);
    if (!(await locator.and(ownRole).count())) {
      return { role: fallback, name: data.name };
    }
  }

  const landmark = ["main", "navigation", "search", "form", "banner"].includes(role);
  return {
    role: data.role || role || fallback,
    name: node?.name || (landmark ? "" : data.name),
  };
}

type FramePath = { name: string; route: number[] };

async function framePath(frame: Frame, paths: Map<Frame, FramePath>) {
  const parent = frame.parentFrame();
  const path = parent && paths.get(parent);
  if (!path) {
    return;
  }

  const handle = await frame.frameElement();
  try {
    const child = await handle.evaluate((element) => {
      if (
        !(
          element instanceof HTMLIFrameElement || element instanceof HTMLFrameElement
        ) ||
        !element.contentDocument ||
        !element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
        element.closest("[hidden],[inert]")
      ) {
        return;
      }

      const url = new URL(element.src || "about:blank", document.baseURI);
      const index = Array.prototype.indexOf.call(window.frames, element.contentWindow);
      return { name: element.title || element.name || url.pathname, index };
    });
    return child && child.index >= 0
      ? { name: `${path.name} › ${child.name}`, route: [...path.route, child.index] }
      : undefined;
  } finally {
    await handle.dispose();
  }
}
