import type { Locator, Page } from "@playwright/test";
import { PNG } from "pngjs";
import { withReferenceStyle } from "~/appearance/approved/footer";
import { capture, prepare } from "~/appearance/capture/frame";
import { saveRaster } from "~/appearance/raster";
import { activityGroups } from "./activity";

const stage = 'main section[aria-labelledby="training-stage"]';
const lists = `${stage} > section > ol`;
const stages = new Map([
  [null, "fracoes"],
  ["matematica-fracoes-divisibilidade-e-proporcoes", "fracoes"],
  ["matematica-porcentagens-potencias-e-notacao-cientifica", "porcentagens"],
]);
type Snapshot = (id: string, index: number) => Promise<Uint8Array | undefined>;

export async function trainingCards(
  reference: Page,
  candidate: Page,
  folder: string,
  snapshot: Snapshot = certifiedCard,
) {
  const original = new URL(reference.url());
  const current = new URL(candidate.url());
  const key = certification(candidate, current);
  if (
    !key ||
    original.pathname !== current.pathname ||
    original.search !== current.search
  ) {
    return;
  }

  const pending = reference.getByRole("status").filter({
    hasText: "Consultando o estado desta disciplina no caderno",
  });
  const [legacy, compact] = await Promise.all([
    pending.waitFor({ state: "hidden", timeout: 5_000 }).then(
      () => activityGroups(reference.locator(stage), "legacy"),
      () => undefined,
    ),
    activityGroups(candidate.locator(stage), "compact"),
  ]);
  if (!legacy || !compact || JSON.stringify(legacy) !== JSON.stringify(compact)) {
    return;
  }

  for (let index = 0; index < legacy.length; index += 1) {
    const certified = await snapshot(key, index + 1);
    const card = candidate.locator(lists).nth(index);
    if (!certified || !(await proveCard(certified, card, folder, index + 1))) {
      return;
    }
  }

  const controls = [reference, candidate].flatMap((page) =>
    legacy.map((_, index) => page.locator(lists).nth(index)),
  );

  return { controls, groups: legacy.length };
}

function certification(page: Page, url: URL) {
  const viewport = page.viewportSize();
  const compact = stages.get(url.searchParams.get("etapa"));
  if (
    url.pathname !== "/treinos/matematica" ||
    [...url.searchParams.keys()].filter((key) => key === "etapa").length > 1 ||
    [...url.searchParams.keys()].some((key) => key !== "etapa") ||
    !compact ||
    !viewport ||
    !["1440x900", "390x844"].includes(`${viewport.width}x${viewport.height}`)
  ) {
    return;
  }

  return `${compact}-${viewport.width}`;
}

async function certifiedCard(id: string, index: number) {
  const url = new URL(`../snapshots/treinos/${id}-${index}.png`, import.meta.url);
  const file = Bun.file(url);

  return (await file.exists()) ? file.bytes() : undefined;
}

async function proveCard(
  certified: Uint8Array,
  card: Locator,
  folder: string,
  index: number,
) {
  const file = `${folder}/atividades-${index}`;
  const expected = PNG.sync.read(Buffer.from(certified));
  const prepared = await prepare(card);
  const current = await capture(prepared, prepared, `${file}-candidate.png`);
  const result = await saveRaster(expected, current.image, `${file}-raster.png`);

  await Bun.write(`${file}-approved.png`, certified);

  return current.valid && result.different === 0;
}

export function withTrainingCards<T>(
  cards: { controls: Locator[] },
  compare: () => Promise<T>,
): Promise<T | undefined> {
  return hideLists(cards.controls, 0, compare);
}

function hideLists<T>(
  lists: Locator[],
  index: number,
  compare: () => Promise<T>,
): Promise<T | undefined> {
  const list = lists[index];

  return list
    ? withReferenceStyle(list, "display", "none", () =>
        hideLists(lists, index + 1, compare),
      )
    : compare();
}
