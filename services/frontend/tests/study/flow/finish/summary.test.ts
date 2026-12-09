import { expect, test } from "bun:test";
import { verificationTarget } from "~/features/reader/completion";
import { ending, path, progress } from "./fixture";

test("o bloco Ao terminar a leitura resume a leitura e a verificação numa frase", () => {
  const html = ending(progress({ complete: true }));
  const sentence = html.indexOf(
    "Leitura registrada no seu caderno. Faça a verificação para liberar a Aula rápida.",
  );

  expect(sentence).toBeGreaterThan(html.indexOf("Ao terminar a leitura"));
  expect(html).not.toContain("st-status");
  expect(html).not.toContain("<dt>");
  expect(html).not.toContain("Pendente");
  expect(html).toContain('aria-pressed="true" aria-label="Concluída"');
  expect(html.indexOf("st-complete")).toBeGreaterThan(sentence);
});

test("a frase final diz o que a conta já registrou", () => {
  const plain = ending(progress({ complete: true, version: "" }));
  const approved = ending(progress({ complete: true, approved: true }));

  expect(plain).toContain("Leitura registrada no seu caderno.</p>");
  expect(approved).toContain(
    "Leitura registrada e verificação aprovada. A Aula rápida está liberada.",
  );
});

test("a verificação pendente vira um atalho que não disputa o destaque do rodapé", () => {
  const html = ending(progress(), verificationTarget(path));

  expect(html).toContain("Responda às 3 questões da verificação.");
  expect(html).toContain('aria-label="Concluir sem verificar"');
  expect(html).toContain('class="button st-ending-shortcut"');
  expect(html).toContain("Fazer a verificação");
  expect(html).not.toContain("button primary");
});

test("o visitante vê o convite para entrar no lugar da conclusão", () => {
  const html = ending(progress({ member: false, ready: false }));

  expect(html).toContain("Entre para guardar seu progresso no caderno.");
  expect(html).toContain("Entrar</a>");
  expect(html).not.toContain("st-complete");
  expect(html).not.toContain("<dt>");
});
