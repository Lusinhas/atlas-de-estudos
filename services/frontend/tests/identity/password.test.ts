import { expect, test } from "bun:test";
import { measure } from "~/features/identity/password/requirement";

test("contar pontos de código sem espaços externos ao criar senha", () => {
  expect(measure("")).toBe("empty");
  expect(measure(`  ${"🔵".repeat(14)}\u0085`)).toBe("short");
  expect(measure("🔵".repeat(15))).toBe("met");
});

test("limitar a senha a 512 bytes UTF-8 antes de enviá-la", () => {
  expect(measure("🔵".repeat(128))).toBe("met");
  expect(measure("🔵".repeat(129))).toBe("long");
  expect(measure(`${" ".repeat(500)}texto de tamanho adequado`)).toBe("long");
});
