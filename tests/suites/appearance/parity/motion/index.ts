import type { Browser } from "@playwright/test";
import { production } from "~/appearance/hosting";
import { compareMotion, type MotionTrace } from "~/appearance/movement";
import { openPage } from "~/appearance/parity/session";
import { measure } from "./action";
import { motionCases } from "./cases";

type Device = { name: string; viewport: { width: number; height: number } };

export async function inspectMotion(
  browser: Browser,
  candidate: string,
  device: Device,
  restricted: boolean,
) {
  const results = [];
  for (const check of motionCases) {
    if (
      (restricted && !check.restricted) ||
      (device.name === "mobile" && check.gesture === "hover")
    ) {
      continue;
    }

    const paths = [check.path, ...(check.destination ? [check.destination] : [])];
    for (const preference of ["no-preference", "reduce"] as const) {
      const captures = await Promise.allSettled(
        [production, candidate].map(async (origin, i) => {
          const session = await openPage(browser, origin, device.viewport, paths);
          try {
            return await measure(
              session.page,
              i ? "candidate" : "reference",
              origin,
              check,
              preference,
            );
          } finally {
            await session.close();
          }
        }),
      );

      const issues = captures.flatMap((side, i) =>
        side.status === "rejected"
          ? [`${i ? "candidata" : "referência"}: ${String(side.reason)}`]
          : [],
      );
      let motion: { reference: MotionTrace[]; candidate: MotionTrace[] } | undefined;
      if (captures[0].status === "fulfilled" && captures[1].status === "fulfilled") {
        const [reference, current] = [captures[0].value, captures[1].value];
        motion = { reference, candidate: current };
        for (const [i, track] of reference.entries()) {
          issues.push(
            ...compareMotion(track, current[i]).map(
              (issue) => `${i ? "volta" : "ida"}: ${issue}`,
            ),
          );
        }
      }

      results.push({
        device: device.name,
        screen: check.name,
        name: `movimento-${preference}`,
        path: check.path,
        issues,
        motion,
        pixels: null,
      });
    }
  }

  return results;
}
