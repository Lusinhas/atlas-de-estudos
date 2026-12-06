import { expect, test } from "bun:test";
import { availability } from ".";
import { sample } from "./check";

const origin = "https://atlas.example";
const response = (database: string, storage: string) =>
  Response.json(
    {
      status: database === "up" && storage === "configured" ? "ok" : "degraded",
      services: { database, storage },
      diagnostic: "texto privado do provedor",
    },
    { status: database === "up" && storage === "configured" ? 200 : 503 },
  );

test("registra a queda de R2 e a recuperação na amostra seguinte", async () => {
  const replies = [response("up", "down"), response("up", "configured")];
  const run = () =>
    sample(origin, async (url, options) => {
      expect(url.toString()).toBe(`${origin}/api/health`);
      expect(options).toMatchObject({ credentials: "omit", redirect: "manual" });
      const reply = replies.shift();
      if (!reply) throw new Error("Tentativa inesperada.");
      return reply;
    });
  const incident = await availability(origin, run, async () => {});
  expect(incident.status).toBe("recovered");
  expect(incident.attempts.map((item) => item.state)).toEqual(["degraded", "ok"]);
  expect(incident.attempts[0]).toMatchObject({ database: "up", storage: "down" });
  expect(JSON.stringify(incident)).not.toContain("texto privado");
});

test("um HTTP 200 inválido, um redirecionamento ou timeout nunca indicam saúde", async () => {
  const invalid = await sample(origin, async () => Response.json({ status: "ok" }));
  expect(invalid.state).toBe("invalid");
  const redirect = await sample(origin, async () => Response.redirect(origin));
  expect(redirect.state).toBe("http");
  const timeout = await sample(
    origin,
    async () => {
      throw new Error();
    },
    AbortSignal.abort(),
  );
  expect(timeout.state).toBe("timeout");
});
