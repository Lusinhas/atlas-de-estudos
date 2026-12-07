import { glyphs } from "~/ui/glyphs";
import { PixelIcon } from "./symbols";

type IconProps = { name: string; size?: number; compact?: string };

export function Icon({ name, size = 16, compact }: IconProps) {
  return (
    <PixelIcon path={glyph(name)} size={size} compact={compact && glyph(compact)} />
  );
}

export function AtlasIcon(props: IconProps) {
  return <Icon {...props} />;
}

export function FoldArrow() {
  return (
    <span className="st-fold-arrow" aria-hidden="true">
      <Icon name="down" />
    </span>
  );
}

function glyph(name: string) {
  return Object.hasOwn(glyphs, name) ? glyphs[name] : glyphs.lesson;
}
