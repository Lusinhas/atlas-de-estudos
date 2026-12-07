import { glyphs } from "~/ui/glyphs";
import { PixelIcon } from "./symbols";

type IconProps = { name: string; size?: number };

export function Icon({ name, size = 16 }: IconProps) {
  return <PixelIcon path={glyph(name)} size={size} />;
}

export function AtlasIcon(props: IconProps) {
  return <Icon {...props} />;
}

function glyph(name: string) {
  return Object.hasOwn(glyphs, name) ? glyphs[name] : glyphs.lesson;
}
