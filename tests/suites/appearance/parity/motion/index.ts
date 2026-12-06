import { resolve } from "node:path";
import type { Browser } from "@playwright/test";
import { controlledTemporal } from "~/appearance/compositor";
import { compareFrames } from "~/appearance/footage";
import { documentedFooterDifference, type FooterEvidence } from "~/appearance/footer";
import { production } from "~/appearance/hosting";
import { compareMotion, type MotionTrace } from "~/appearance/movement";
import { openPage, reader } from "~/appearance/parity/session";
import { measure } from "./action";
import type { MotionCase } from "./cases";

type Device = { name: string; viewport: { width: number; height: number } };

export async function inspectMotion(
  browser: Browser,
  candidate: string,
  device: Device,
  cases: MotionCase[],
  output = resolve(".atlas/parity", crypto.randomUUID()),
) {
  const results = [];
  const readers = new Map<string, ReturnType<typeof reader>>();

  for (const check of cases) {
    const paths = [check.path, ...(check.destination ? [check.destination] : [])];
    for (const preference of ["no-preference", "reduce"] as const) {
      const controlled = controlledTemporal;
      const capture = async (origin: string, i: number) => {
        const key = JSON.stringify([origin, [...new Set(paths)].sort()]);
        const shared = readers.get(key) ?? reader(origin, paths);
        readers.set(key, shared);

        const session = await openPage(
          browser,
          origin,
          device.viewport,
          paths,
          false,
          shared,
          controlled,
        );
        try {
          return await measure(
            session.page,
            i ? "candidate" : "reference",
            origin,
            check,
            preference,
            output,
          );
        } finally {
          await session.close();
        }
      };
      const origins = [production, candidate];
      const captures = controlled ? [] : await Promise.allSettled(origins.map(capture));
      if (controlled) {
        for (const [i, origin] of origins.entries()) {
          captures.push(...(await Promise.allSettled([capture(origin, i)])));
        }
      }

      const issues = captures.flatMap((side, i) =>
        side.status === "rejected"
          ? [`${i ? "candidata" : "referência"}: ${String(side.reason)}`]
          : [],
      );
      const footage = [];
      let footer: FooterEvidence | undefined;
      let motion: { reference: MotionTrace[]; candidate: MotionTrace[] } | undefined;
      if (captures[0].status === "fulfilled" && captures[1].status === "fulfilled") {
        const [reference, current] = [captures[0].value, captures[1].value];
        motion = { reference, candidate: current };
        if (reference.footer && current.footer) {
          footer = { reference: reference.footer, candidate: current.footer };
        }

        for (const [i, track] of reference.entries()) {
          const raster = await compareFrames(track, current[i], output);
          footage.push(raster);
          issues.push(
            ...raster.issues.map((issue) => `${i ? "volta" : "ida"}: ${issue}`),
          );
          issues.push(
            ...compareMotion(track, current[i]).map(
              (issue) => `${i ? "volta" : "ida"}: ${issue}`,
            ),
          );
        }
      }

      const expectedDifferences = [];
      const unexpected = [];
      for (const issue of issues) {
        const reason = documentedFooterDifference(issue, footer);
        if (reason) {
          expectedDifferences.push({ issue, reason });
        } else {
          unexpected.push(issue);
        }
      }

      results.push({
        device: device.name,
        screen: check.name,
        name: `movimento-${preference}`,
        path: check.path,
        issues: unexpected,
        expectedDifferences,
        motion,
        footage,
        footer,
        pixels: null,
      });
    }
  }

  return results;
}
