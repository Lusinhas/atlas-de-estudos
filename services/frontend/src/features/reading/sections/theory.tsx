import { Box } from "~/features/reading/boxes";
import { partition } from "~/features/reading/content/chapters";
import { marginNotes } from "~/features/reading/margin";
import { Formulas, Terms } from "~/features/reading/materials";
import type { Reading, Study } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";
import { type ReadingPage, readingPages } from "./pages";
import { ProsePage } from "./prose";

export function Theory({ data }: { data: Reading }) {
  const { lesson, study } = data;
  const chapters = partition(lesson.content ?? [], study.fractionModel?.caption).theory;
  const { main, additional, rows } = readingPages(chapters, study.concept);
  const polynomial = polynomialChapter(data, chapters);
  const margin = marginNotes(lesson);
  const render = (page: ReadingPage) => (
    <ProsePage
      key={page.chapters[0].id}
      page={page}
      study={study}
      polynomial={polynomial}
      margin={margin}
    />
  );

  return (
    <>
      {!chapters.length && <Pending excerpt={lesson.excerpt} />}
      {main.map(render)}
      <Formulas study={study} />
      {study.concept && <Concept concept={study.concept} rows={rows} />}
      {additional.map(render)}
      {!!study.unit?.terms?.length && (
        <Box id="conceitos-da-unidade" title="Conceitos da unidade" icon="notebook">
          <Terms pairs={study.unit.terms} />
        </Box>
      )}
    </>
  );
}

function Pending({ excerpt }: { excerpt?: string }) {
  return (
    <>
      {excerpt && <RichText value={excerpt} />}
      <div className="empty">
        <span className="empty-tile" aria-hidden="true">
          <Icon name="lesson" size={20} />
        </span>
        <h2>Leitura da aula</h2>
        <p>A leitura completa desta aula ainda não está disponível.</p>
      </div>
    </>
  );
}

function Concept({
  concept,
  rows,
}: {
  concept: NonNullable<Study["concept"]>;
  rows?: { title: string; text: string }[];
}) {
  return (
    <Box
      id="materia-em-detalhe"
      title="O assunto em detalhes"
      icon="lesson"
      className="st-concept"
    >
      <span id="conceito-da-aula" />
      <RichText value={concept.definition} />
      {rows?.map((row) => (
        <section key={row.title}>
          <h3>{row.title}</h3>
          <RichText value={row.text} />
        </section>
      ))}
    </Box>
  );
}

function polynomialChapter({ lesson }: Reading, chapters: ReadingPage["chapters"]) {
  if (lesson.urlSlug !== "polinomios-multiplicidade-e-raizes-complexas") {
    return undefined;
  }

  const division = chapters.find((chapter) =>
    chapter.blocks.some(
      (block) => typeof block.text === "string" && block.text.includes("quociente"),
    ),
  );

  return (division ?? chapters[0])?.id;
}
