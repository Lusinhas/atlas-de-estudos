import { PNG } from "pngjs";
import type { MotionTrace } from "~/appearance/movement/values";
import { archive, recordings } from "~/appearance/recording";
import { samplePair } from "./frames";

export async function compareFrames(a: MotionTrace, b: MotionTrace, output: string) {
  const result = await comparePhase(a, b, output);
  if (a.departure && b.departure) {
    const outgoing = await comparePhase(a.departure, b.departure, output);
    return {
      ...result,
      departure: outgoing,
      issues: [...result.issues, ...outgoing.issues],
    };
  }

  if (a.departure || b.departure) {
    result.issues.push("Fase de saída do documento sem contraparte visual medida.");
  }

  return result;
}

async function comparePhase(a: MotionTrace, b: MotionTrace, output: string) {
  const left = recordings.get(a);
  const right = recordings.get(b);
  recordings.delete(a);
  recordings.delete(b);
  const issues: string[] = [];

  if (!left || !right) {
    issues.push("Captura temporal de pixels indisponível em uma das origens.");
    return { frames: [], unpaired: [], issues, coverage: "unavailable", map: null };
  }

  const { frames, unpaired, worst, map } = samplePair(left, right, [
    ...a.times,
    ...b.times,
  ]);
  if (!frames.length) {
    issues.push("Sem instantes visuais coincidentes para esta fase.");
  } else if (unpaired.length) {
    issues.push(
      `${unpaired.length} instantes sem contraparte visual sincronizada nesta fase.`,
    );
  }

  let evidence: Awaited<ReturnType<typeof archive>> | undefined;
  if (worst) {
    issues.push(
      `Trajetória raster diverge em até ${worst.count} pixels aos ${worst.time} ms.`,
    );
    const reference = left.frames.get(worst.time);
    const candidate = right.frames.get(worst.time);
    if (reference && candidate) {
      evidence = await archive(output, {
        trajetoria: PNG.sync.write(map),
        referenciaInicial: left.baseline,
        candidataInicial: right.baseline,
        referenciaPico: reference,
        candidataPico: candidate,
      });
    }
  }

  return {
    frames,
    unpaired,
    issues,
    coverage: unpaired.length ? "partial" : "sampled",
    map: evidence?.files?.trajetoria ?? null,
    evidence,
  };
}
