import type { Page } from "@playwright/test";
import { controlsFrames } from "~/appearance/compositor";
import { type MotionTrace, unavailableTitle } from "~/appearance/movement/values";
import { archive, Camera, recordings } from "~/appearance/recording";

export async function requireAvailable(
  page: Page,
  output?: string,
  trace?: MotionTrace,
) {
  const heading = page
    .getByRole("heading", {
      name: unavailableTitle,
    })
    .first();
  if (!trace?.unavailable && !(await heading.isVisible())) {
    return;
  }

  const message = trace?.unavailable?.message ?? (await heading.textContent());
  const path = new URL(page.url()).pathname;
  const read = trace?.unavailable && recordings.get(trace);
  const frame = read && trace?.unavailable && read.frames.get(trace.unavailable.time);
  const evidence = output
    ? await (frame
        ? archive(output, { indisponivel: frame })
        : photograph(page, output)
      ).catch(() => undefined)
    : undefined;
  const location = evidence?.files?.indisponivel;
  throw new Error(
    `Execução indisponível em ${path} (${message}).${location ? ` PNG: ${location}.` : ""}`,
  );
}

async function photograph(page: Page, output: string) {
  const session = await page.context().newCDPSession(page);
  try {
    const camera = new Camera(session, controlsFrames(page));
    await camera.start();
    const trace = camera.attach({ times: [], tracks: [] });
    const bytes = recordings.get(trace)?.baseline;
    return bytes && archive(output, { indisponivel: bytes });
  } finally {
    await session.detach();
  }
}
