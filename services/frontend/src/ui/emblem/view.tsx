import type { CSSProperties } from "react";
import { labels, Scene, type Variant } from "~/ui/scene";
import { assetSource, emblemIcon } from "./model";

interface EmblemProps {
  sources: unknown[];
  size: number;
  variant?: Variant;
  decorative?: boolean;
  className?: string;
}

export function Emblem(props: EmblemProps) {
  const { sources, size, variant, decorative, className } = props;
  const icon = emblemIcon(...sources);
  const glyph = variant === "glyph";
  const box = {
    className: className ? `emblem ${className}` : "emblem",
    style: { "--emblem-size": `${size}px` } as CSSProperties,
    "data-variant": glyph ? variant : undefined,
  };

  if (icon.kind === "image") {
    return (
      <span {...box} data-kind="image">
        <img
          src={assetSource(icon.key)}
          alt={decorative ? "" : icon.alt}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      </span>
    );
  }

  const label = decorative ? undefined : labels[icon.name];
  const side = glyph ? inner(size) : size;

  return (
    <span {...box} data-emblem={icon.name} data-size={side} data-label={label}>
      <Scene model={icon.name} still size={side} label={label} variant={variant} />
    </span>
  );
}

function inner(size: number) {
  return Math.round(size * 0.6);
}
