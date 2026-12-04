import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Reference } from "../../src/pages/writing/references/reference";

const item = {
  id: "referencia",
  slug: "carta",
  name: "A Carta de Ottawa",
  idea: "O documento apresenta a promoção da saúde.",
  author: "Organização Mundial da Saúde",
  limits: null,
  sourceUrl: "https://www.who.int/",
  uses: [],
};

test("a fonte da referência fica no rodapé com ou sem texto sobre alcance", () => {
  const source = renderToStaticMarkup(<Reference item={item} />);
  const limit = renderToStaticMarkup(
    <Reference item={{ ...item, limits: "Considere o contexto do documento." }} />,
  );
  const empty = renderToStaticMarkup(<Reference item={{ ...item, sourceUrl: null }} />);

  expect(source).toContain(
    '<footer class="referenceEnd"><div class="referencePublication">',
  );
  expect(source).not.toContain("Alcance da referência");
  expect(limit.indexOf("Alcance da referência")).toBeLessThan(
    limit.indexOf("Consultar fonte"),
  );
  expect(empty).not.toContain('class="referenceEnd"');
});
