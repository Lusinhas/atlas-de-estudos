import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { VolumeChoice } from "../../src/pages/editor/archives/exporting/choice";
import { ImportMessage, PauseImport } from "../../src/pages/editor/archives/feedback";
import { plan } from "./index";

test("a volume picker identifies part order, contents and the uncompressed size", () => {
  const html = renderToStaticMarkup(
    <VolumeChoice
      plan={plan}
      selected={0}
      disabled={false}
      completed={new Set()}
      select={() => {}}
    />,
  );

  expect(html).toContain("Volume individual");
  expect(html).toContain("Parte 1 · Arquivos");
  expect(html).toContain("atlas-00001-assets.tar.gz");
  expect(html).toContain("8 KiB");
  expect(html).not.toContain("r=private");
});

test("import progress announces its phase and keeps long server errors intact", () => {
  const progress = renderToStaticMarkup(
    <ImportMessage phase="progress" text="Importando volume-3…" visible />,
  );
  const failure = "A aula está ausente ou foi alterada desde a revisão: física.";
  const error = renderToStaticMarkup(
    <ImportMessage phase="error" text={failure} visible />,
  );

  expect(progress).toMatch(/role="status"[^>]*>Importação em andamento\.<\/p>/);
  expect(progress).toContain("Importando volume-3…");
  expect(error).toContain(`aria-atomic="true">${failure}</p>`);
  expect(error).toContain('data-phase="error"');
});

test("clearing an import retains the outgoing visual without announcing stale text", () => {
  const html = renderToStaticMarkup(
    <ImportMessage phase="paused" text="Importação pausada." visible={false} />,
  );
  const inactive = renderToStaticMarkup(<PauseImport busy={false} pause={() => {}} />);
  const available = renderToStaticMarkup(<PauseImport busy pause={() => {}} />);

  expect(html).toMatch(/role="status"[^>]*><\/p>/);
  expect(html).toMatch(/data-phase="paused"[^>]*data-visible="false"/);
  expect(html).toContain('class="importCaption" aria-hidden="true"');
  expect(inactive).toMatch(/class="importPause"[^>]*hidden[^>]*inert/);
  expect(available).not.toMatch(/\b(hidden|inert)="/);
});
