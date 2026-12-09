import { expect, test } from "bun:test";
import { duration } from "~/features/study/course";
import { card, course, heading, library } from "./fixture";

test("o tempo de leitura fica em minutos até uma hora e depois em horas", () => {
  expect(duration(1)).toBe("1 min");
  expect(duration(45)).toBe("45 min");
  expect(duration(59)).toBe("59 min");
  expect(duration(60)).toBe("1h");
  expect(duration(65)).toBe("1h05");
  expect(duration(80)).toBe("1h20");
  expect(duration(125)).toBe("2h05");
  expect(duration(600)).toBe("10h");
});

test("o cartão do curso mostra o tempo de leitura com relógio e esconde o zero", () => {
  const html = library([
    course("matematica", "Matemática", 80),
    course("fisica", "Física", 0),
  ]);
  const timed = card(html, ">Matemática</a>");

  expect(timed).toContain('<span class="meta st-card-counts">');
  expect(timed).toContain("<b>1</b> etapa");
  expect(timed).toContain('<span class="st-time">');
  expect(timed).toContain('<time dateTime="PT80M">1h20</time>');
  expect(timed.indexOf("st-time")).toBeGreaterThan(timed.indexOf("<b>2</b> aulas"));
  expect(card(html, ">Física</a>")).not.toContain("<time");
});

test("o cabeçalho do curso usa o total da API e omite a leitura sem tempo", () => {
  const timed = heading(course("matematica", "Matemática", 80));
  const short = heading(course("geometria", "Geometria", 45));
  const empty = heading(course("fisica", "Física", 0));

  expect(timed).toContain("<span>Leitura: <strong>1h20</strong></span>");
  expect(timed).not.toContain("7 min");
  expect(short).toContain("<span>Leitura: <strong>45 min</strong></span>");
  expect(empty).toContain("<span>Aulas: <strong>2</strong></span>");
  expect(empty).not.toContain("Leitura:");
});
