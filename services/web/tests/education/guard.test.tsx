import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, useMatches } from "react-router";
import { CourseGate } from "../../src/pages/pilots/challenge";
import { currentReading } from "../../src/shell/study/identity";
import { ReadingJourney } from "../../src/shell/study/journey";
import { renderRoute } from "../render/route";

test("direct loading with unknown local progress keeps course content inert pending its own check", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <CourseGate course="fisica" title="Física">
        <article>Conteúdo SSR da aula</article>
      </CourseGate>
    </MemoryRouter>,
  );

  expect(html).toContain('class="courseAccess" hidden="" inert=""');
  expect(html).toContain("<article>Conteúdo SSR da aula</article>");
  expect(html).toContain('href="/aulas"');
  expect(html).toContain("<noscript>");
});

test("only a consecutive transition between two different readings can draw once", () => {
  const journey = new ReadingJourney();
  const a = { course: "fisica", id: "a" };
  const b = { course: "fisica", id: "b" };
  journey.visit(a);
  expect(journey.take("fisica", "a")).toBeUndefined();

  journey.visit(a);
  expect(journey.take("fisica", "a")).toBeUndefined();

  journey.visit(b);
  expect(journey.take("outro", "b")).toBeUndefined();
  expect(journey.take("fisica", "b")).toEqual({ fromLessonId: "a", toLessonId: "b" });
  expect(journey.take("fisica", "b")).toBeUndefined();

  journey.visit(null);
  journey.visit(a);
  expect(journey.take("fisica", "a")).toBeUndefined();
});

test("the course transition reads the actual lesson UUID from the router matches", async () => {
  const id = "5a7bc630-c003-42fa-b3c4-50ada75e875f";
  const html = await renderRoute(
    {
      path: "/aulas/:course/:lesson",
      id: "learn-lesson",
      Component: ReadingProbe,
      loader: () => ({ lesson: { id, course: { slug: "historia" } } }),
    },
    "/aulas/historia/documentos",
  );

  expect(html).toContain(`historia/${id}`);
});

function ReadingProbe() {
  const reading = currentReading(useMatches());

  return <p>{reading ? `${reading.course}/${reading.id}` : "sem aula"}</p>;
}
