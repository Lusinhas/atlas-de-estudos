import { verifyChanges } from "./changes";
import { verifyContent } from "./content";
import { verifyPublication } from "./publication";
import { verifyRanges } from "./ranges";

export default {
  async test(_controller: unknown, env: { R2: R2Bucket }) {
    await verifyContent(env.R2);
    await verifyRanges(env.R2);
    await verifyChanges(env.R2);
    await verifyPublication(env.R2);
  },
};
