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
    <>
      {reading && <Sizes size={size} setSize={setSize} />}
      <span className="st-download">
        <a
          className="button small quiet st-tool"
          href={offline}
          aria-label="Baixar para ler sem rede"
        >
          <Icon name="download" size={18} />
          <span className="st-download-label">Baixar</span>
          <Tip text="Baixar para ler sem rede" />
        </a>
      </span>
    </>
  );
}
