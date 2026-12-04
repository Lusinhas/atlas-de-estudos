import { useId } from "react";

import { Inline } from "@/ui/material";
import { Icon } from "@/ui/symbols";

export function LessonRecap({ title, text }: { title: string; text: string }) {
  const heading = useId();

  return (
    <aside className="lessonAnnotation recap" aria-labelledby={heading}>
      <header>
        <span className="recapMark">
          <Icon name="compass" size={21} />
        </span>
        <div>
          <span className="recapLabel">Retomada</span>
          <strong id={heading}>
            <Inline text={title} />
          </strong>
        </div>
      </header>
      <p>
        <Inline text={text} />
      </p>
    </aside>
  );
}
