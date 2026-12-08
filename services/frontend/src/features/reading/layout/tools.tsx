import { Contents, type Entry } from "~/features/reading/contents";
import { Icon } from "~/ui/elements";
import { Sizes } from "./sizes";
import { Tip } from "./tip";

interface Props {
  lesson: string;
  links: Entry[];
  reading: boolean;
  strategy: boolean;
  size: number;
  setSize: (size: number) => void;
}

export function Tools({ lesson, links, reading, strategy, size, setSize }: Props) {
  const offline = `/caderno/sem-rede?aula=${encodeURIComponent(lesson)}`;

  return (
    <div className="st-tools">
      {reading && <Contents links={links} strategy={strategy} />}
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
