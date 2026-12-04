import { type Assessment, assessment } from "@atlas/db";
import catalog from "../../../resources/assessments.json";
import reserves from "../../../resources/reserves.json";
import { Failure, isRow } from "../../runtime";
import { lessonNotation } from "../notation";

export interface StoredAssessment {
  key: string | null;
  items: string | null;
  revised: number;
}

export const reservedSources: ReadonlySet<string> = new Set(
  Object.values(catalog).flatMap((items) =>
    items.flatMap((item) =>
      "sourceKey" in item && item.sourceKey ? [item.sourceKey] : [],
    ),
  ),
);

const plans: Readonly<Record<string, unknown>> = catalog;
const alternatives: Readonly<Record<string, Record<string, unknown>>> = reserves;

export function definition(row: StoredAssessment | null) {
  if (!row) {
    unavailable();
  }

  const key = row.key;
  const standard = key && Object.hasOwn(plans, key) ? plans[key] : undefined;
  const stored: unknown = row.items ? JSON.parse(row.items) : undefined;
  const active = stored ?? (row.revised ? undefined : standard);

  if (!active) {
    unavailable();
  }

  const entries = assessment.parse(active);
  const matches = !stored || JSON.stringify(standard) === JSON.stringify(entries);
  const reserve =
    key && !row.revised && matches && Object.hasOwn(alternatives, key)
      ? alternatives[key]
      : null;

  const display = lessonNotation(key, "study", { assessment: entries });

  return { entries: display.assessment, reserve };
}

export function availableEntries(
  plan: ReturnType<typeof definition>,
  bank: ReadonlyMap<string, unknown>,
  submitted: boolean,
): Assessment {
  const missing = plan.entries.some(
    (item) => "sourceKey" in item && !bank.has(item.sourceKey),
  );

  if (!missing) {
    return plan.entries;
  }

  const replacement = plan.entries.map((item) => {
    if (!("sourceKey" in item) || bank.has(item.sourceKey)) {
      return item;
    }

    const alternative = plan.reserve?.[item.sourceKey];

    return isRow(alternative) && "prompt" in alternative ? alternative : null;
  });
  const checked = assessment.safeParse(replacement);

  if (!checked.success) {
    unavailable(submitted);
  }

  return checked.data;
}

function unavailable(submitted = false): never {
  if (submitted) {
    throw new Failure(409, "ASSESSMENT_CHANGED", "A verificação foi alterada.");
  }

  throw new Failure(404, "NO_ASSESSMENT", "Verificação indisponível para esta aula.");
}
