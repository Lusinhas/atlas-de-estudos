import { glyph } from "~/ui/glyphs";

type IconProps = { name: string; size?: 16 | 20 | 24 | 32 | number; label?: string };

export function Icon({ name, size = 16, label }: IconProps) {
  const [box, ...paths] = glyph(name);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${box} ${box}`}
      fill="currentColor"
      focusable="false"
      aria-hidden={label ? undefined : "true"}
      role={label ? "img" : undefined}
      aria-label={label}
      className="icon"
      data-glyph={name}
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
