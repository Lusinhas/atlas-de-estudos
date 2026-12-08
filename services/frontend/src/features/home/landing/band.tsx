import { Icon } from "~/ui/elements";
import { Emblem } from "~/ui/emblem";
import type { Model } from "~/ui/scene";

interface BandProps {
  area: string;
  model: Model;
  title: string;
  text: string;
  href: string;
}

export function Band({ area, model, title, text, href }: BandProps) {
  const icon = { kind: "preset", name: model };

  return (
    <li data-area={area}>
      <a className="row-link path-row" href={href} data-invert="">
        <Emblem
          sources={[icon]}
          size={36}
          variant="glyph"
          decorative
          className="band-object"
        />
        <span className="path-copy">
          <strong>{title}</strong>
          <small>{text}</small>
        </span>
        <Icon name="arrow" size={16} />
      </a>
    </li>
  );
}
