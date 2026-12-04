import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Verification } from "../../src/pages/learn/mastery";
import type { Mastery } from "../../src/pages/learn/mastery/surface/state";
import { href, plan } from "../mastery";

function screen(verified: boolean, completed: boolean) {
  const retry = () => {};
  const mastery: Mastery = {
    allowed: verified && completed,
    verified,
    checked: true,
    error: false,
    retry,
    progress: { completed, status: "ready", retry },
    lookup: { plan, retry },
  };

  return renderToStaticMarkup(
    <Verification mastery={mastery} title="A carta" href={href} />,
  );
}

test("a verificação informa os critérios e distingue as ações de iniciar e refazer", () => {
  const pending = screen(false, true);
  expect(pending).toContain("3 questões");
  expect(pending).toContain("Mínimo de 2 acertos");
  expect(pending).toContain("Iniciar verificação");
  expect(pending).not.toContain("Refazer verificação");

  const approved = screen(true, true);
  expect(approved).toContain("Refazer verificação");
  expect(approved).toContain("Sua Aula rápida está liberada.");
  expect(screen(true, false)).toContain(
    "Conclua a leitura para liberar a Aula rápida.",
  );
});

test("falha transitória e ausência de instrumento têm mensagens e ações diferentes", () => {
  const retry = () => {};
  const mastery: Mastery = {
    allowed: false,
    checked: false,
    verified: false,
    error: false,
    retry,
    progress: { completed: false, status: "ready", retry },
    lookup: { retry, failed: true },
  };
  const render = () =>
    renderToStaticMarkup(
      <Verification mastery={mastery} title="A carta" href={href} />,
    );
  const failed = render();
  expect(failed).toContain('role="alert"');
  expect(failed).toContain("Tentar novamente");
  expect(failed).not.toContain("liberar a Aula rápida");
  mastery.lookup = { failed: true, retrying: true, retry };
  expect(render()).toContain('aria-busy="true"');
  mastery.lookup = { absent: true, retry };
  expect(render()).toContain("Esta aula ainda não tem uma verificação disponível.");
  expect(render()).not.toContain("Tentar novamente");
});
