import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Download } from "../../src/pages/pilots/offline";
import { ModelText } from "../../src/pages/writing/model/letter";
import { ModelComments, modelNotes } from "../../src/pages/writing/model/notes";
import { ModelSources } from "../../src/pages/writing/model/sources";

test("os comentários aceitam leitura, foco e texto; créditos editoriais ficam nas fontes", () => {
  const { comments, notes } = modelNotes([
    { leitura: "Observe o contraste." },
    { foco: "Competência III", texto: "O argumento avança." },
    { guia: true, paginas: "17–18", notaEditorial: "Crédito da edição." },
  ]);
  const viewed = renderToStaticMarkup(<ModelComments comments={comments} />);
  const docs = renderToStaticMarkup(
    <ModelSources
      text="https://prova.test/edicao"
      criteria="https://prova.test/edicao"
      combined
      notes={notes}
    />,
  );

  expect(viewed).toContain("Comentários");
  expect(viewed).toContain("Observe o contraste.");
  expect(viewed).toContain("Competência III");
  expect(docs.match(/<a /g)).toHaveLength(1);
  expect(docs).toContain("Texto original e critérios da banca");
  expect(docs).toContain("Crédito da edição.");
});

test("catálogo vazio e falha de consulta têm ações próprias e não mostram seletor vazio", () => {
  const empty = renderToStaticMarkup(<Download items={[]} saved={() => {}} />);
  const failed = renderToStaticMarkup(<Download items={[]} failed saved={() => {}} />);
  const full = renderToStaticMarkup(
    <Download
      items={[
        {
          id: "sp",
          urlSlug: "aviso",
          courseSlug: "espanhol",
          title: "Ler o aviso",
          readingMinutes: 7,
        },
      ]}
      saved={() => {}}
    />,
  );

  expect(empty).toContain("Nenhum conjunto");
  expect(empty).not.toContain("<select");
  expect(failed).toContain("Tentar novamente");
  expect(full).toContain("Consultar tamanho");
  expect(full).toContain("Ler o aviso");
});

test("somente a carta com data, vocativo, fecho e assinatura usa o papel epistolar", () => {
  const blocks = [
    "Santos, 14 de dezembro de 2025.",
    "Estimada Leonor,",
    "Respondo à sua carta.",
    "Com afeto,",
    "Nome",
  ].map((text) => ({ type: "paragraph" as const, role: "body" as const, text }));
  const render = (genre: string, content = blocks) =>
    renderToStaticMarkup(<ModelText genre={genre} blocks={content} />);
  const letter = render("Carta pessoal argumentativa");

  expect(letter).toContain('class="letterDate"');
  expect(letter).toContain('class="letterClosing"><p>Com afeto,</p><p>Nome</p>');
  expect(render("Dissertação argumentativa")).not.toContain("letterPaper");
  expect(render("Carta aberta", blocks.slice(1))).not.toContain("letterPaper");
});
