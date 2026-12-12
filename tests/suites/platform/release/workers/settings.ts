import { afterAll, beforeAll } from "bun:test";

export const settings = {
  ATLAS_BACKEND_WORKER: "test-backend",
  ATLAS_FRONTEND_WORKER: "test-frontend",
  ATLAS_D1_ID: "41000000-0000-4000-8000-000000000001",
  ATLAS_R2_BUCKET: "test-media",
  WEB_DOMAIN: "https://atlas.example.org",
  ATLAS_MONITORING: "0",
  ATLAS_STUDENT_REGISTRATION_OPEN: "1",
  ATLAS_STUDENT_ACCESS_REQUIRED: "0",
  ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED: "1",
};

const previous = Object.fromEntries(
  Object.keys(settings).map((key) => [key, Bun.env[key]]),
);

export function useSettings() {
  beforeAll(() => Object.assign(Bun.env, settings));

  afterAll(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) {
        delete Bun.env[key];
      } else {
        Bun.env[key] = value;
      }
    }
  });
}
