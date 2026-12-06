import type { Page } from "@playwright/test";
import { archiveControls, withArchiveControls } from "~/appearance/archives/scope";
import { homeCredits, withHomeCredits } from "~/appearance/credits";
import { comparePageRaster, rasterIssue } from "~/appearance/raster";
import { mobileShortcut, withMobileShortcut } from "~/appearance/shortcuts";
import { trainingCards, withTrainingCards } from "~/appearance/training";
import { measureApprovedEffects } from "./attribution";
import { staticCandidate } from "./candidate";
import { legacyFooter, withReferenceStyle } from "./footer";

import { legacyStamp } from "./stamp";

type PageComparison = Awaited<ReturnType<typeof comparePageRaster>>;
type Result = PageComparison & {
  normalized?: PageComparison["raster"];
  rawRaster?: PageComparison["raster"];
  excludedFromLegacy?: string[];
  removedGlobalFooter?: true;
  expectedDifferences?: { issue: string; reason: string }[];
};

export async function compareApprovedPage(
  reference: Page,
  candidate: Page,
  folder: string,
  animations: "allow" | "disabled" = "disabled",
): Promise<Result> {
  const archive = await archiveControls(reference, candidate);
  if (archive) {
    const raw = await comparePageRaster(reference, candidate, folder, animations);
    if (!raw.raster.complete) {
      return raw;
    }

    const shared = await withArchiveControls(archive, () =>
      compareSharedPage(reference, candidate, `${folder}/acervo-comum`, animations),
    );
    if (!shared) {
      return {
        ...raw,
        issues: [...raw.issues, "a comparação do acervo ficou incompleta"],
      };
    }

    const compared = shared.normalized ?? shared.raster;
    return {
      ...shared,
      raster: compared,
      normalized: compared,
      rawRaster: raw.raster,
      excludedFromLegacy: ["Seletor de instituições", "Atalho Explorar simulados"],
    };
  }

  const training =
    animations === "disabled"
      ? await trainingCards(reference, candidate, `${folder}/cards-aprovados`).catch(
          () => undefined,
        )
      : undefined;
  if (training) {
    const raw = await comparePageRaster(reference, candidate, folder, animations);
    const shared = raw.raster.complete
      ? await withTrainingCards(training, () =>
          compareSharedPage(reference, candidate, `${folder}/treino-comum`, animations),
        )
      : undefined;
    if (!shared) {
      return raw;
    }

    return {
      ...shared,
      normalized: shared.normalized ?? shared.raster,
      rawRaster: raw.raster,
      excludedFromLegacy: ["Apresentação compacta dos cards de atividades"],
    };
  }

  return compareSharedPage(reference, candidate, folder, animations);
}

async function compareSharedPage(
  reference: Page,
  candidate: Page,
  folder: string,
  animations: "allow" | "disabled",
): Promise<Result> {
  const readCandidate = staticCandidate();
  const compare = (destination: string) =>
    comparePageRaster(reference, candidate, destination, animations, readCandidate);
  const raw = await compare(folder);
  const difference = rasterIssue(raw.raster, "página inteira");
  if (!raw.raster.complete || !difference) {
    return raw;
  }

  const [legacy, emblem, shortcut, credits] = await Promise.all([
    legacyFooter(reference, candidate).catch(() => undefined),
    legacyStamp(reference, candidate).catch(() => undefined),
    mobileShortcut(reference, candidate).catch(() => undefined),
    homeCredits(reference, candidate).catch(() => undefined),
  ]);
  if (!legacy && !emblem && !shortcut && !credits) {
    return raw;
  }

  const label = [
    legacy && "sem rodapé",
    emblem && "selo reto",
    shortcut && "atalho compacto",
    credits && "créditos das ilustrações",
  ]
    .filter(Boolean)
    .join(", ");
  const capture = () =>
    comparePageRaster(
      reference,
      candidate,
      `${folder}/${legacy ? "sem-rodape" : "ajustes-aprovados"}`,
      animations,
      readCandidate,
    );
  const check = () => (shortcut ? withMobileShortcut(reference, capture) : capture());
  const align = () =>
    emblem ? withReferenceStyle(emblem.stamp, "transform", "none", check) : check();
  const attribute = () =>
    credits ? withHomeCredits(credits.original, align) : align();
  const normalized = await (legacy
    ? withReferenceStyle(legacy.footer, "display", "none", attribute)
    : attribute()
  ).catch(() => undefined);
  if (!normalized) {
    return raw;
  }

  if (!normalized.raster.complete) {
    return {
      ...raw,
      issues: [...raw.issues, ...normalized.issues],
      normalized: normalized.raster,
    };
  }

  const counts = await measureApprovedEffects(
    raw.raster,
    normalized.raster,
    legacy?.afterMain ?? Infinity,
    emblem?.area,
    shortcut?.area,
    credits?.top,
  );
  const issues = raw.issues.filter((issue) => issue !== difference);
  issues.push(...normalized.issues.map((issue) => `${label}: ${issue}`));
  if (counts.transient) {
    const location = legacy ? "antes do rodapé legado" : "fora das áreas alteradas";
    issues.push(
      `o raster bruto mudou ${location} (contagem de pixels: ${counts.transient})`,
    );
  }

  const expectedDifferences = [];
  if (counts.explained) {
    expectedDifferences.push({
      issue: `${counts.explained} pixels da página inteira mudaram com o rodapé`,
      reason: "Esses pixels coincidem ao retirar apenas o rodapé global legado.",
    });
  }

  if (counts.credited) {
    expectedDifferences.push({
      issue: `${counts.credited} pixels coincidem com os créditos das ilustrações`,
      reason: "A referência reproduz os dois links de atribuição abaixo das perguntas.",
    });
  }

  if (counts.straightened) {
    expectedDifferences.push({
      issue: `${counts.straightened} pixels mudaram na orientação do selo do caderno`,
      reason:
        "Esses pixels coincidem ao alinhar o ícone do caderno conforme o desenho aprovado.",
    });
  }

  if (counts.compact) {
    expectedDifferences.push({
      issue: `${counts.compact} pixels mudaram com o atalho móvel de sincronização`,
      reason:
        "Esses pixels coincidem ao reproduzir o botão de 39 pixels aprovado para o celular.",
    });
  }

  return {
    ...raw,
    issues,
    normalized: normalized.raster,
    expectedDifferences: expectedDifferences.length ? expectedDifferences : undefined,
    removedGlobalFooter: legacy ? true : undefined,
  };
}
