import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { credentials, StudentDouble } from "~/platform/probe/doubles";
import { probe } from "~/platform/probe/flow";
import { probeStudent } from "./index";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("a sonda restrita usa apenas a sessão de estudante em requisições autorizadas", async ({
  browser,
  site,
  viewport,
}) => {
  const { cookie: session } = await probeStudent(site.host);
  const api = new StudentDouble(site.origin, session);

  try {
    const probeLocal = (secrets = {}) => probe(browser, api.address, viewport, secrets);
    expect((await probeLocal()).status).toBe("restricted");
    expect(api.calls.splice(0)).toEqual(["GET /api/student/session"]);

    api.redirectLogin = true;
    expect((await probeLocal(credentials)).status).toBe("configuration");
    expect(api.calls.splice(0)).toEqual([
      "GET /api/student/session",
      "POST /api/student/login",
    ]);
    api.redirectLogin = false;

    for (const requestedRole of ["editor", "admin", "student"]) {
      api.role = requestedRole;
      api.pendingMfa = requestedRole === "student";
      expect((await probeLocal(credentials)).status).toBe("configuration");
      expect(api.calls.splice(0)).toEqual([
        "GET /api/student/session",
        "POST /api/student/login",
        "GET /api/student/session",
        "POST /api/student/logout",
      ]);
    }

    api.pendingMfa = false;
    expect((await probeLocal(credentials)).status).toBe("ok");
    expect(api.calls.at(-1)).toBe("POST /api/student/logout");
    expect(api.valid).toBe(true);
  } finally {
    await api.stop();
  }
});
