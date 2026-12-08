import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Island } from "~/ui/islands";

function Progress({ slug, total }: { slug: string; total: number }) {
  return createElement("p", null, `${slug}: ${total}`);
}

test("marca a ilha com o nome e as propriedades e desenha o componente", () => {
  const island = Island({
    name: "course-progress",
    component: Progress,
    props: { slug: "matematica", total: 3 },
  });
  const html = renderToStaticMarkup(island);

  expect(html).toBe(
    '<div data-island="course-progress" data-island-props="{&quot;slug&quot;:&quot;matematica&quot;,&quot;total&quot;:3}"><p>matematica: 3</p></div>',
  );
});
