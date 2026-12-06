import { useEffect, useId, useMemo, useRef } from "react";
import { prompts } from "~/features/reading/actions/prompts";
import { partition } from "~/features/reading/content/chapters";
import {
  availableExamples,
  examplePages,
  workedPages,
} from "~/features/reading/examples";
import { sourceAnchor } from "~/features/reading/materials";
import type { Reading } from "~/features/reading/publication";
import { readingPages } from "~/features/reading/sections";
import { Icon } from "~/ui/elements";
import type { Mode } from "./tabs";

function entries(
  data: Reading,
  mode: Mode,
): { id: string; title: string; level?: number }[] {
  const { lesson, study } = data;
  const sources = sourceAnchor(data);
  const end = sources ? [{ id: sources, title: "Fontes da aula" }] : [];
  const { theory, examples } = partition(
    lesson.content ?? [],
    study.fractionModel?.caption,
  );

  if (mode === "exercicios") {
    return [
      { id: "verificacao", title: "Verificação da aula" },
      ...prompts(lesson).map((task) => ({ id: task.anchor, title: task.title })),
      ...(study.application
        ? [{ id: "questoes-da-unidade", title: "Aplique na prova" }]
        : []),
      ...end,
    ];
  }

  if (mode === "exemplos") {
    const links = [];

    if (availableExamples(study).length) {
      links.push({ id: "exemplo", title: "Exemplo adaptado de vestibular" });
    }

    const { opening, chapters } = examplePages(examples);
    if (opening) {
      links.push({ id: "exemplo-guiado", title: "Outro exemplo guiado" });
    }

    if (study.guided) {
      links.push({ id: "estudo-guiado", title: study.guided.title });
    }

    return [
      ...links,
      ...workedPages(chapters, study.formulaGuide).map(({ id, title, chapter }) => ({
        id,
        title,
        level: chapter?.level,
      })),
      ...end,
    ];
  }

  const { main, additional } = readingPages(theory, study.concept);
  const links = main.flatMap((page) =>
    page.chapters
      .filter((chapter) => chapter.level !== undefined)
      .map(({ id, title, level }) => ({ id, title, level })),
  );

  if (study.fractionModel && theory.length) {
    links.splice(1, 0, {
      id: "representacao-fracoes",
      title: "Modelo de frações",
      level: 4,
    });
  }

  if (study.formulaRelation) {
    links.push({ id: "relacao-da-aula", title: "Leia a relação", level: 2 });
  }

  if (study.formulaGuide) {
    links.push({ id: "formulas-da-aula", title: "Fórmulas da aula", level: 2 });
  }

  if (study.concept) {
    links.push({ id: "materia-em-detalhe", title: "O assunto em detalhes", level: 2 });
  }

  for (const page of additional) {
    links.push(...page.chapters.map(({ id, title, level }) => ({ id, title, level })));
  }

  if (study.unit?.terms?.length) {
    links.push({ id: "conceitos-da-unidade", title: "Conceitos da unidade", level: 2 });
  }

  return [...links, ...end];
}

export function Contents({ data, mode }: { data: Reading; mode: Mode }) {
  const links = useMemo(() => entries(data, mode), [data, mode]);
  return links.length > 1 ? <ContentsMenu links={links} /> : null;
}

function ContentsMenu({ links }: { links: ReturnType<typeof entries> }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    const panel = menu.current;
    const button = trigger.current;

    if (!panel || !button || CSS.supports("top", "anchor(bottom)")) {
      return;
    }

    const position = () => {
      const bounds = button.getBoundingClientRect();
      const width = Math.min(384, innerWidth - 48);
      const height = Math.min(432, innerHeight * 0.56);
      const column = button.closest(".st-reading");
      const narrow = (column?.clientWidth ?? innerWidth) <= 768;
      const left = narrow ? bounds.left : bounds.right - width;
      const top = bounds.bottom + 6.4;
      const alternate = bounds.top - height - 6.4;
      const fitted =
        top + height <= innerHeight || alternate < 0
          ? Math.max(8, Math.min(top, innerHeight - height - 8))
          : alternate;

      panel.style.left = `${Math.max(12, Math.min(left, innerWidth - width - 12))}px`;
      panel.style.top = `${fitted}px`;
    };

    const follow = () => {
      if (panel.matches(":popover-open")) {
        position();
      }
    };

    panel.addEventListener("beforetoggle", position);
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, { passive: true });

    return () => {
      panel.removeEventListener("beforetoggle", position);
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        className="st-contents-trigger"
        ref={trigger}
        popoverTarget={id}
      >
        <Icon name="exam" size={16} />
        Sumário
      </button>
      <nav
        id={id}
        popover="auto"
        ref={menu}
        className="st-contents"
        aria-label="Sumário da aula"
      >
        <ol>
          {links.map(({ id: anchor, title, level }, i) => (
            <li key={anchor} data-depth={level}>
              <a href={`#${anchor}`} onClick={() => menu.current?.hidePopover()}>
                <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
                <span>{title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
