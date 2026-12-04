import { expect, test } from "bun:test";
import { citationLabel } from "../../src/ui/metadata/source";

test("a printed citation shows institution and page once", () => {
  const credit = "Caderno da UERJ, página 14.";

  expect(citationLabel(credit, "UERJ", 14)).toBe(credit);
  expect(citationLabel("Caderno da UERJ", "UERJ", 14)).toBe("Caderno da UERJ · p. 14");
  expect(citationLabel("Outro caderno · p. 145", "UERJ", 14)).toBe(
    "Outro caderno · p. 145 · UERJ · p. 14",
  );
});
