import { expect, test } from "bun:test";
import { release } from "@scripts/release";
import { settings, useSettings } from "./settings";

useSettings();

test("encaminha valores vazios para devolver o controle ao painel", async () => {
  Bun.env.ATLAS_STUDENT_REGISTRATION_OPEN = "";
  Bun.env.ATLAS_STUDENT_ACCESS_REQUIRED = "";
  Bun.env.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED = "";

  try {
    await release("plan", async ([, , path]) => {
      const config = await Bun.file(path).json();
      if (config.name === settings.ATLAS_BACKEND_WORKER) {
        expect(config.vars.ATLAS_STUDENT_REGISTRATION_OPEN).toBe("");
        expect(config.vars.ATLAS_STUDENT_ACCESS_REQUIRED).toBe("");
        expect(config.vars.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED).toBe("");
      }
    });
  } finally {
    Bun.env.ATLAS_STUDENT_REGISTRATION_OPEN = settings.ATLAS_STUDENT_REGISTRATION_OPEN;
    Bun.env.ATLAS_STUDENT_ACCESS_REQUIRED = settings.ATLAS_STUDENT_ACCESS_REQUIRED;
    Bun.env.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED =
      settings.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED;
  }
});
