import { afterEach, beforeEach, expect, spyOn } from "bun:test";
import { marker } from "../../support/requests";

function quiet() {
  return spyOn(console, "error").mockImplementation(() => {});
}

export class Incidents {
  log!: ReturnType<typeof quiet>;

  constructor() {
    beforeEach(() => {
      this.log = quiet();
    });
    afterEach(() => {
      this.log.mockRestore();
    });
  }

  expect(response: Response, category: string, status = response.status) {
    const requestId = response.headers.get("x-request-id");
    expect(requestId).toMatch(/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/u);
    expect(requestId).not.toBe(marker);
    expect(this.log.mock.lastCall).toEqual([
      { category, status, requestId, durationMs: expect.any(Number) },
    ]);
    const duration = this.log.mock.lastCall?.[0].durationMs;
    expect(Number.isInteger(duration)).toBe(true);
    expect(duration).toBeGreaterThanOrEqual(0);
  }
}
