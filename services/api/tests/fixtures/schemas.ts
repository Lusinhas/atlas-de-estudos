import { adminAssetDtoSchema } from "@atlas/core";
import { z } from "zod";

const identity = z.object({ id: z.uuid() });

export const examResponse = z.object({ exam: identity });
export const questionResponse = z.object({ question: identity });
export const assetResponse = z.object({ asset: adminAssetDtoSchema });
export const essayResponse = z.object({
  essay: identity.extend({ title: z.string(), theme: z.string() }),
});
