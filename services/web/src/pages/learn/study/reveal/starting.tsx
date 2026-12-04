import { Inline } from "@/ui/material";
import { Icon } from "@/ui/symbols";

export function StartingPoint({
  text,
  title = "Ponto de partida",
}: {
  text: string;
  title?: string;
}) {
  return text ? (
    <aside className="exampleStarting lessonAnnotation reminder">
      <h3>
        <Icon name="compass" size={17} />
        {title}
      </h3>
      <p>
        <Inline text={text} />
      </p>
    </aside>
  ) : null;
}
