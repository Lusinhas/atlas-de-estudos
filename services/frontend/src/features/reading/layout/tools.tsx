import { Icon } from "~/ui/elements";
import { Sizes } from "./sizes";
import { Tip } from "./tip";

interface Props {
  lesson: string;
  reading: boolean;
  size: number;
  setSize: (size: number) => void;
}

export function Tools({ lesson, reading, size, setSize }: Props) {
  const offline = `/caderno/sem-rede?aula=${encodeURIComponent(lesson)}`;

  return (
    <div className="st-tools">
      {reading && <Sizes size={size} setSize={setSize} />}
      <a
        className="button small square st-tool"
        href={offline}
        aria-label="Baixar para ler sem rede"
      >
        <Icon name="download" size={16} />
        <Tip text="Baixar para ler sem rede" />
      </a>
    </div>
  );
}
