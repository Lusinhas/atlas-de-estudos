import { expect, test } from "bun:test";
import { Modes } from "../../src/pages/learn/reader/navigation/modes";
import { BusyLabel, Pager } from "../../src/ui";
import { renderRoute } from "../render/route";
import { emptyViews } from "./index";

test("lesson view links remain native and the mirrored tabs are inert", async () => {
  const href = "/aulas/fisica/tempo";
  const component = () => <Modes href={href} views={emptyViews} mode="exemplos" />;
  const html = await renderRoute({ path: href, Component: component }, href);

  expect(html).toContain('aria-label="Partes da aula"');
  expect(html.match(/<a\b/g)).toHaveLength(4);
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toContain('href="/aulas/fisica/tempo?modo=exemplos"');
  expect(html).toMatch(/<div class="tabInk" aria-hidden="true" inert/);
});

test("only actionable pagination controls receive tactile feedback", async () => {
  const component = () => <Pager page={1} pageCount={1150} />;
  const path = "/questoes";
  const html = await renderRoute({ path, Component: component }, path);

  expect(html.match(/<a [^>]*data-relief=""/g)).toHaveLength(4);
  expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Página anterior"/);
  expect(html).toContain('<span aria-hidden="true">…</span>');
  expect(html).toContain('aria-current="page"');
});

test("a busy button exposes only the current label and reserves both label widths", async () => {
  for (const busy of [false, true]) {
    const component = () => (
      <button type="button">
        <BusyLabel
          busy={busy}
          idle="Consultar revisões de hoje"
          working="Consultando revisões…"
        />
      </button>
    );
    const html = await renderRoute({ path: "/", Component: component }, "/");
    expect(html).toContain(`aria-hidden="${busy}">Consultar revisões de hoje</span>`);
    expect(html).toContain(`aria-hidden="${!busy}">Consultando revisões…</span>`);
  }
});
