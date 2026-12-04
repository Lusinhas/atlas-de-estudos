import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Material } from "../../src/ui/material";

test("printed paragraphs, omissions and poetic spacing keep their original order", () => {
  const html = renderToStaticMarkup(
    <Material
      blocks={[
        { type: "paragraph", role: "body", text: "Art. 196. Primeira disposição." },
        { type: "paragraph", role: "body", text: "[...]" },
        { type: "paragraph", role: "body", text: "Art. 198. Segunda disposição." },
        { type: "quote", text: "[verso 5] Um verso\n  [i]outro[/i]\n\nNova estrofe." },
      ]}
    />,
  );

  expect(html).toMatch(/Art\. 196[^<]*<\/p><p[^>]+>\[\.\.\.\]<\/p><p[^>]+>Art\. 198/);
  expect(html).toMatch(
    /<p data-lines="true"><span class="lineLocator">Verso 5<\/span> Um verso\n {2}<em>outro<\/em>\n\nNova estrofe\.<\/p>/,
  );
});

test("line labels respect inline markup, unsupported bracketed text and math", () => {
  const html = renderToStaticMarkup(
    <Material
      blocks={[
        { type: "paragraph", role: "body", text: "[b][par 2][/b] Texto [exemplo 2]." },
        { type: "paragraph", role: "note", text: "\\(x=1\\)\n\\(x=2\\)" },
      ]}
    />,
  );

  expect(html).toMatch(
    /<strong><span class="passageLocator">Parágrafo 2<\/span><\/strong>/,
  );
  expect(html).toContain("Texto [exemplo 2].");
  expect(html.match(/class="katex"/g)).toHaveLength(2);
  expect(html).toContain('class="paragraph note" data-lines="true"');
});
