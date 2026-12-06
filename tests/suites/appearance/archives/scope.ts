import type { Locator, Page } from "@playwright/test";
import { withReferenceStyle } from "~/appearance/approved/footer";

type ArchiveControls = { original: Locator; group: Locator; simulation: Locator };

export function archiveLocation(url: URL) {
  if (url.pathname !== "/provas") {
    return url.pathname + url.search + url.hash;
  }

  const query = new URLSearchParams(url.search);
  query.delete("busca", "");
  query.delete("anos", "");
  const boards = query.getAll("instituicoes").flatMap((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );
  query.delete("instituicoes");
  for (const board of [...new Set(boards)].sort()) {
    query.append("instituicoes", board);
  }

  query.sort();
  const search = query.toString();
  return url.pathname + (search ? `?${search}` : "") + url.hash;
}

export async function archiveControls(
  reference: Page,
  candidate: Page,
): Promise<ArchiveControls | undefined> {
  const original = new URL(reference.url());
  const current = new URL(candidate.url());
  if (
    original.pathname !== "/provas" ||
    archiveLocation(current) !== archiveLocation(original)
  ) {
    return;
  }

  const controls = {
    original: reference.locator('main section[aria-labelledby="exam-boards"]'),
    group: candidate.locator("main form").getByRole("group", {
      name: "Filtrar por instituição",
      exact: true,
    }),
    simulation: candidate
      .locator('main header a[href="/simulados"]')
      .and(candidate.getByRole("link", { name: "Explorar simulados", exact: true })),
  };
  for (const control of Object.values(controls)) {
    if ((await control.count()) !== 1 || !(await control.isVisible())) {
      return;
    }
  }

  return controls;
}

export async function withArchiveControls<T>(
  controls: ArchiveControls,
  compare: () => Promise<T>,
) {
  const active = await Promise.all(
    Object.values(controls).map((control) =>
      control.evaluateHandle((element) => {
        const focus = document.activeElement;
        return focus instanceof HTMLElement && element.contains(focus) ? focus : null;
      }),
    ),
  );

  try {
    return await withReferenceStyle(controls.original, "display", "none", () =>
      withReferenceStyle(controls.group, "display", "none", () =>
        withReferenceStyle(controls.simulation, "display", "none", compare),
      ),
    );
  } finally {
    await Promise.all(
      active.map(async (handle) => {
        try {
          await handle.evaluate((focus) => {
            if (focus?.isConnected && document.activeElement === document.body) {
              focus.focus({ preventScroll: true });
            }
          });
        } finally {
          await handle.dispose();
        }
      }),
    );
  }
}
