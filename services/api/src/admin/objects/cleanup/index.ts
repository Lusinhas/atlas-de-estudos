import type { Environment } from "../../../runtime";
import { sweepUploads } from "./abandoned";
import { sweepRetired } from "./remnants";
import { settle } from "./schedule";

export { cleanRetired, deferCleanup, removedAsset } from "./remnants";

export function reconcileMedia(env: Environment) {
  const now = Date.now();

  return settle([sweepUploads(env, now), sweepRetired(env, now)]);
}
