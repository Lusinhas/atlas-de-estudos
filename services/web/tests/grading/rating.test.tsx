import { expect, test } from "bun:test";
import { Rating } from "../../src/pages/practice/writing";
import { renderRoute } from "../render/route";

test("the four native ratings retain their values and a single accessible label", async () => {
  for (const rating of ["", "correct", "incorrect", "corrected"]) {
    const route = {
      path: "/",
      element: <Rating value={rating} onChange={() => {}} />,
    };
    const html = await renderRoute(route, "/");
    const radios = [...html.matchAll(/<input[^>]+>/gu)].map(([tag]) => tag);
    const values = radios.map((tag) => tag.match(/value="([^"]*)"/u)?.[1]);

    expect(html).toContain("<legend>Autoavaliação</legend>");
    expect(values).toEqual(["", "correct", "incorrect", "corrected"]);
    expect(radios.filter((tag) => /checked=/u.test(tag))).toHaveLength(1);
    expect(radios.find((tag) => /checked=/u.test(tag))).toContain(`value="${rating}"`);
    expect(html.match(/name="selfAssessment"/gu)).toHaveLength(4);
    expect(html.match(/aria-hidden="true" inert=""/gu)).toHaveLength(4);
    expect(html.match(/data-relief=""/gu)).toHaveLength(4);
  }
});
