export type Tone = "accent" | "success" | "warning" | "danger" | "area" | "ink";

const tones = new Set<Tone>(["accent", "success", "warning", "danger", "area", "ink"]);
const formatters = new Map<number, Intl.NumberFormat>();

export function parseTone(value: unknown, fallback: Tone = "accent"): Tone {
  if (typeof value !== "string") {
    return fallback;
  }

  const candidate = value.trim() as Tone;

  return tones.has(candidate) ? candidate : fallback;
}

export function toneColor(tone: Tone): string {
  return `var(--visual-${tone})`;
}

export function toneSoft(tone: Tone): string {
  return `var(--visual-${tone}-soft)`;
}

export function formatNumber(value: number, digits = 3): string {
  if (!Number.isFinite(value)) {
    return "";
  }

  const precision = Number.isFinite(digits)
    ? Math.max(0, Math.min(20, Math.trunc(digits)))
    : 3;
  const normalized = value === 0 ? 0 : value;
  const formatted = formatter(precision).format(normalized);

  return formatted === "-0" ? "0" : formatted;
}

function formatter(digits: number): Intl.NumberFormat {
  let cached = formatters.get(digits);

  if (!cached) {
    cached = new Intl.NumberFormat("pt-BR", {
      maximumFractionDigits: digits,
    });
    formatters.set(digits, cached);
  }

  return cached;
}
