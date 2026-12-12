import { afterAll, beforeAll, expect, test } from "bun:test";
import { student } from "~/platform/accounts";
import { fixture } from "~/platform/hosting";

interface Claim {
  header?: string;
  student?: string;
}

let site: Awaited<ReturnType<typeof fixture>>;
let dora = "";

beforeAll(async () => {
  site = await fixture(0, false, false);
  dora = (await student(site, "dora")).cookie;
}, 120_000);

afterAll(() => site?.close());

function upgrade({ header, student }: Claim) {
  const url = new URL("/api/notebook/live?client=dono", site.origin);
  const headers: Record<string, string> = {
    upgrade: "websocket",
    cookie: dora,
    origin: site.origin,
  };

  if (student !== undefined) {
    url.searchParams.set("student", student);
  }

  if (header !== undefined) {
    headers["x-atlas-student"] = header;
  }

  return site.host.dispatchFetch(url, { headers });
}

test("recusa a conexão de uma aba que espera outra conta", async () => {
  const claims: Claim[] = [
    { header: "outra" },
    { header: "" },
    { student: "outra" },
    { student: "" },
    { header: "dora", student: "outra" },
  ];

  for (const claim of claims) {
    const response = await upgrade(claim);
    const body = (await response.json()) as { error: { code: string } };

    expect(response.status).toBe(409);
    expect(body.error.code).toBe("OWNER_MISMATCH");
  }
});

test("aceita a conexão quando a aba espera a conta da sessão", async () => {
  for (const claim of [{}, { student: "dora" }, { header: "dora", student: "dora" }]) {
    const response = await upgrade(claim);

    expect(response.status).toBe(101);
    response.webSocket?.accept();
    response.webSocket?.close();
  }
});
