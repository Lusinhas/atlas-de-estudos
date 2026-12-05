import { Link } from "react-router";

import { label, route } from "@/application/data";
import { Icon } from "@/ui";
import { Inline } from "@/ui/material";

import type { Study } from "../types";

export function Application({ item }: { item: NonNullable<Study["application"]> }) {
  const details = [item.board, item.year, label(item.phase), `Questão ${item.number}`];

  return (
    <section className="studyPanel">
      <header className="studyHead">
        <h2>Aplique na prova</h2>
      </header>
      <Link
        to={route("questoes", item.questionId)}
        className="studyApplication"
        viewTransition
      >
        <span>
          <small>{details.filter(Boolean).join(" · ")}</small>
          <strong>
            <Inline text={item.title} />
          </strong>
        </span>
        <span className="studyAction">
          Resolver questão <Icon name="arrow" size={16} />
        </span>
      </Link>
    </section>
  );
}
