import { type APIRequestContext, expect } from "@playwright/test";

export async function health(
  request: APIRequestContext,
  origin: string,
  status: number,
) {
  const response = await request.get(`${origin}/api/health`);
  expect(response.status()).toBe(status);
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect(response.headers()["x-request-id"]).toMatch(/^[a-f0-9-]{36}$/);
  const payload = await response.json();

  expect(Object.keys(payload).sort()).toEqual([
    "services",
    "status",
    "time",
    "version",
  ]);
  expect(payload.version).toBe("1");
  expect(Date.parse(payload.time)).not.toBeNaN();

  return payload;
}
