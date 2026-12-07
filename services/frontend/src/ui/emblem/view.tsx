import type { CSSProperties } from "react";
import { labels, Scene } from "~/ui/scene";
import { assetSource, emblemIcon } from "./model";

interface EmblemProps {
  sources: unknown[];
  size: number;
  decorative?: boolean;
  className?: string;
}

export function Emblem({ sources, size, decorative, className }: EmblemProps) {
  const icon = emblemIcon(...sources);
  const box = {
    className: className ? `emblem ${className}` : "emblem",
    style: { "--emblem-size": `${size}px` } as CSSProperties,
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

  return (
    <span {...box} data-emblem={icon.name} data-size={size} data-label={label}>
      <Scene model={icon.name} still size={size} label={label} />
    </span>
  );
}
