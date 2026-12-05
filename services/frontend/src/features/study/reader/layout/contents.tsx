import { useId, useMemo, useRef } from "react";
import { prompts } from "~/features/study/reader/actions/prompts";
import { partition } from "~/features/study/reader/content/chapters";
import type { Reading } from "~/features/study/reader/publication";
import { Icon } from "~/ui/elements";
import type { Mode } from "./tabs";

function entries(
  data: Reading,
  mode: Mode,
): { id: string; title: string; level?: number }[] {
  const { lesson, study } = data;
  const { theory, examples } = partition(lesson.content ?? []);

  if (mode === "exercicios") {
    return [
      { id: "verificacao", title: "Verificação da aula" },
      ...prompts(lesson).map((task) => ({ id: task.anchor, title: task.title })),
    ];
  }

  if (mode === "exemplos") {
    const links = [];
    if (
      [...(study.examples ?? []), ...(study.bankExamples ?? [])].some(
        (example) => example.prompt && example.answer && example.steps,
      )
    ) {
      links.push({ id: "exemplo", title: "Exemplo adaptado de vestibular" });
    }

    if (study.guided) {
      links.push({ id: "exemplo-guiado", title: "Outro exemplo guiado" });
    }

    if (study.formulaGuide?.example) {
      links.push({ id: "exemplo-formula", title: "Aplicando a fórmula" });
    }

    return [...links, ...examples];
  }

  const links = theory.map(({ id, title, level }) => ({ id, title, level }));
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
    links.push({ id: "conceito-da-aula", title: "O assunto em detalhes", level: 2 });
  }

  if (study.unit?.terms?.length) {
    links.push({ id: "conceitos-da-unidade", title: "Conceitos da unidade", level: 2 });
  }

  return links;
}

export function Contents({ data, mode }: { data: Reading; mode: Mode }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  const links = useMemo(() => entries(data, mode), [data, mode]);

  function position() {
    const bounds = trigger.current?.getBoundingClientRect();
    const panel = menu.current;
    if (bounds && panel) {
      const width = Math.min(384, innerWidth - 48);
      panel.style.left = `${Math.min(bounds.left, innerWidth - width - 12)}px`;
      panel.style.top = `${bounds.bottom + 6}px`;
    }
  }

  return (
    <>
      <button type="button" ref={trigger} popoverTarget={id} onClick={position}>
        <Icon name="exam" size={14} />
        Sumário
      </button>
      <nav
        id={id}
        popover="auto"
        ref={menu}
        className="st-contents"
        aria-label="Sumário da aula"
      >
        {links.map(({ id: anchor, title, level }, i) => (
          <a
            key={anchor}
            data-depth={level}
            href={`#${anchor}`}
            onClick={() => menu.current?.hidePopover()}
          >
            <small>{String(i + 1).padStart(2, "0")}</small>
            <span>{title}</span>
          </a>
        ))}
      </nav>
    </>
  );
}
