import { expect, test } from "@playwright/test";
import {
  accountStores,
  guestPacket,
  readerFor,
} from "~/features/notebook/offline/packets";
import { noteCount, prepare, shelve, traces } from "~/features/notebook/offline/shelf";
import { admit, student } from "~/platform/accounts";
import { lesson } from "~/platform/fixtures";
import { empty, useDevice } from "./device";

const device = useDevice();

test("o leitor de quem visita não mostra nem grava nada da conta", async () => {
  await device.signOut();
  const before = await noteCount(device.page, device.ana.id);
  await shelve(device.page, "atlas-leituras-offline", guestPacket(device.packet));
  expect(await prepare(device.page, lesson)).toBe(true);
  expect(await prepare(device.page, "visitante")).toBe(true);

  await device.context.setOffline(true);
  const reader = await device.context.newPage();
  await reader.goto(readerFor(device.site.origin, lesson));
  await expect(
    reader.getByText("Este conjunto não está baixado neste aparelho."),
  ).toBeVisible();
  await expect(reader.locator("html")).not.toHaveAttribute("data-student", /./u);

  await reader.goto(readerFor(device.site.origin, "visitante"));
  await reader.getByRole("radio", { name: /Quatro/u }).check();
  await reader.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(reader.getByText("Resposta correta.")).toBeVisible();
  await expect(
    reader.getByText("Entre para guardar seu progresso no caderno."),
  ).toBeVisible();
  await reader.close();
  await device.context.setOffline(false);

  expect(await noteCount(device.page, device.ana.id)).toBe(before);
});

test("outra conta no mesmo aparelho não encontra as leituras da anterior", async () => {
  await device.signOut();
  const bia = await student(device.site);
  await admit(device.context, device.site, bia.token);
  await device.page.goto(`${device.site.origin}/caderno/sem-rede`);
  await expect(device.page.getByRole("heading", { name: empty })).toBeVisible();
  expect((await traces(device.page)).stores).not.toContain(
    `${accountStores}${device.ana.id}`,
  );

  await device.page.goto(readerFor(device.site.origin, lesson));
  await expect(
    device.page.getByText("Este conjunto não está baixado neste aparelho."),
  ).toBeVisible();
  await expect(device.page.locator("html")).toHaveAttribute("data-student", bia.id);

  await device.page.goto(`${device.site.origin}/caderno`);
  await expect(
    device.page.getByRole("heading", { name: "Nenhum registro no caderno" }),
  ).toBeVisible();
  await expect(device.page.getByText("Nota da Ana")).toHaveCount(0);
});
