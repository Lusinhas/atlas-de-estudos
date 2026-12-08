import { expect, test } from "bun:test";
import { authorize } from "~/application/access";

const visitor = {
  authenticated: false,
  accessRequired: false,
  registrationOpen: true,
  emailVerificationRequired: false,
  pendingMfa: false,
  methods: [],
};

const api = async () => Response.json(visitor);

test("sem sessão, todas as páginas da conta mostram a tela de entrada no lugar", async () => {
  for (const path of [
    "/conta",
    "/conta/seguranca",
    "/conta/aparencia",
    "/conta/caderno",
  ]) {
    const access = await authorize(new URL(path, "https://atlas.test"), api);

    expect(access).not.toHaveProperty("redirect");
    expect(access).toMatchObject({ student: { authenticated: false } });
  }
});
