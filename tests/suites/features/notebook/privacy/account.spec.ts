import { expect, test } from "@playwright/test";
import { readerFor } from "~/features/notebook/offline/packets";
import { cachedShell } from "~/features/notebook/offline/shelf";
import { lesson } from "~/platform/fixtures";
import { useDevice } from "./device";

const device = useDevice();

test("a conta guarda o leitor sem a sessão e lê offline o que baixou", async () => {
  const shell = await cachedShell(device.page, readerFor(device.site.origin, lesson));
  expect(shell).toContain('data-session="none"');
  expect(shell).not.toContain("data-student");
  expect(shell).not.toContain(device.ana.id);

  await device.context.setOffline(true);
  const reader = await device.context.newPage();
  await reader.goto(readerFor(device.site.origin, lesson));
  await expect(
    reader.getByRole("heading", { name: device.packet.lesson.lesson.title, level: 1 }),
  ).toBeVisible();
  await expect(reader.locator("html")).toHaveAttribute("data-student", device.ana.id);
  await reader.close();
  await device.context.setOffline(false);
});

test("sair da conta apaga o leitor e esconde o caderno nas outras abas", async () => {
  const other = await device.context.newPage();
  await other.goto(`${device.site.origin}/caderno`);
  await expect(other.getByRole("heading", { name: "Nota da Ana" })).toBeVisible();

  await device.signOut();
  await expect(
    other.getByRole("heading", { name: "Entre para usar seu caderno" }),
  ).toBeVisible();
  await other.close();

  await device.context.setOffline(true);
  const reader = await device.context.newPage();
  const opened = await reader.goto(readerFor(device.site.origin, lesson)).then(
    () => true,
    () => false,
  );
  expect(opened).toBe(false);
  await reader.close();
  await device.context.setOffline(false);
});
