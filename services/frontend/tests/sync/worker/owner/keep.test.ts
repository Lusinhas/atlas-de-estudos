import { expect, test } from "bun:test";
import { guardOffline, readOwner, settle, writeOwner } from "~/features/sync/owner";
import { define, dropped, prepare, stores, unregister, visitor } from "./fixture";

prepare();

test("entrar depois de visitar conserva o leitor público do aparelho", async () => {
  writeOwner("");
  await settle("bia", false);

  expect(unregister).not.toHaveBeenCalled();
  expect(dropped).not.toHaveBeenCalled();
  expect(await stores()).toEqual([visitor, `${visitor}:student:bia`]);
});

test("na instalação protegida, quem não entrou nunca fica com o leitor", async () => {
  writeOwner("");
  await settle("", true);

  expect(unregister).toHaveBeenCalledTimes(1);
  expect(await stores()).toEqual([visitor]);
});

test("o leitor sem rede resolve a sessão por conta própria", () => {
  writeOwner("ana");
  define("location", { pathname: "/caderno/sem-rede/leitor.html" });
  guardOffline(false);

  expect(readOwner()).toBe("ana");
});
