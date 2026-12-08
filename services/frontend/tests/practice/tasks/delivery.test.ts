import { expect, test } from "bun:test";
import type { Catalog } from "~/features/practice/transport";
import { message } from "~/features/simulations/delivery/confirm";
import { available } from "~/features/simulations/setup/filters";

test("the delivery question counts the blank answers in plain Portuguese", () => {
  expect(message(3, 10)).toBe(
    "Você respondeu 3 de 10 questões. As 7 questões em branco contam como omitidas.",
  );
  expect(message(0, 1)).toBe(
    "Você respondeu 0 de 1 questão. A questão em branco conta como omitida.",
  );
  expect(message(1, 1)).toBe(
    "Você respondeu a questão. Depois da entrega, as respostas ficam fixas.",
  );
  expect(message(4, 4)).toContain("todas as 4 questões");
});

test("the setup offers only the questions that the catalog can draw", () => {
  const catalog: Catalog = {
    institutions: [{ slug: "bl", shortName: "BL", questionCount: 7 }],
    subjects: [{ slug: "mat", name: "Matemática", questionCount: 3 }],
    totals: { questions: 12 },
  };

  expect(available(catalog, "", "")).toBe(12);
  expect(available(catalog, "bl", "")).toBe(7);
  expect(available(catalog, "bl", "mat")).toBe(3);
  expect(available({ institutions: [], subjects: [] }, "", "")).toBeUndefined();
});
