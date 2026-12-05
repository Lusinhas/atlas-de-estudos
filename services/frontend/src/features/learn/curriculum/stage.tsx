import type { CourseOutlineDto } from "@atlas/core";
import { Link } from "react-router";

import { count, route } from "@/application/data";
import { FoldIcon, Icon } from "@/ui";
import { stageDescription } from "../session/boundary";
import { allBase, Readings } from "./list";

type Stage = CourseOutlineDto["stages"][number];

export function StageCard({ stage, open }: { stage: Stage; open: boolean }) {
  const target = route("treinos", stage.trackSlug);
  const query = new URLSearchParams({ etapa: stage.slug });
  const description = stageDescription(
    stage.description,
    stage.lessons.map((lesson) => lesson.title),
  );

  return (
    <details className="courseStage" id={`etapa-${stage.slug}`} open={open}>
      <CourseSummary
        title={stage.title}
        readings={stage.lessons}
        number={stage.position + 1}
      />
      <div className="foldBody">
        <div className="stageContent">
          {description && <p className="stageIntro">{description}</p>}
          <Readings readings={stage.lessons} ordered />
          <footer className="stagePractice">
            <Link to={`${target}?${query}`} data-relief="" viewTransition>
              <Icon name="track" size={17} />
              Abrir treino da etapa
              <Icon name="arrow" size={15} />
            </Link>
          </footer>
        </div>
      </div>
    </details>
  );
}

export function CourseSummary({
  title,
  readings,
  number,
}: {
  title: string;
  readings: CourseOutlineDto["complements"];
  number?: number;
}) {
  const amount = readings.length;
  const unit = count(amount, "aula", "aulas");
  const base = allBase(readings);
  const quantity = base ? `${unit} base` : unit;
  const name = number ? `Etapa ${number}. ${title}. ${quantity}` : undefined;

  return (
    <summary className="courseSummary" data-press-group="" aria-label={name}>
      <span className="unitMark" aria-hidden="true">
        <Icon name="book" size={18} />
      </span>
      <strong>{title}</strong>
      <span className="courseAmount">
        <b>{amount.toLocaleString("pt-BR")}</b> {amount === 1 ? "aula" : "aulas"}
        {base && " base"}
      </span>
      <FoldIcon />
    </summary>
  );
}
