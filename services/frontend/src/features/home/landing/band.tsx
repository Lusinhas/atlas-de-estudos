import { Icon } from "~/ui/elements";
import { type Model, Scene } from "~/ui/scene";

interface BandProps {
  area: string;
  model: Model;
  title: string;
  text: string;
  href: string;
}

export function Band({ area, model, title, text, href }: BandProps) {
  return (
    <li className="band path" data-area={area}>
      <a className="path-card" href={href}>
        <span className="band-object">
          <Scene model={model} still variant="glyph" size={40} />
        </span>
        <span className="path-copy">
          <strong>{title}</strong>
          <small>{text}</small>
        </span>
        <Icon name="arrow" size={16} />
      </a>
    </li>
  );
}
