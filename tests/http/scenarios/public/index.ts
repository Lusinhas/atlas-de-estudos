import type { Client } from "../protocol/index.ts";
import { assessment } from "./assessment.ts";
import { catalog } from "./catalog.ts";

export { empty } from "./catalog.ts";
export { simulatedExam } from "./simulation.ts";

export async function populated(api: Client) {
  await catalog(api);
  await assessment(api);
}
