import type { FormulaGuideDto } from "@atlas/core";

import { safeUrl } from "@/ui/material";

type Figure = NonNullable<NonNullable<FormulaGuideDto["example"]>["figure"]>;

export function Diagram({ figure, url }: { figure: Figure; url?: string }) {
  const path = url === undefined ? catalogPath(figure.assetKey) : safeUrl(url);

  if (!path?.startsWith("/") || path.startsWith("//")) {
    return null;
  }

  return (
    <figure className="formulaDiagram">
      <img
        src={path}
        width={figure.width}
        height={figure.height}
        loading="lazy"
        alt={figure.alt}
      />
      <figcaption>
        {figure.caption}
        <small>
          {figure.author} · <a href={safeUrl(figure.source[1])}>{figure.source[0]}</a>
          {" · "}
          <a href={safeUrl(figure.licenseUrl)}>{figure.license}</a>
          {figure.edition && ` · ${figure.edition}`}
        </small>
      </figcaption>
    </figure>
  );
}

function catalogPath(key?: string) {
  if (key) {
    const path = key.replace(/^midia\//, "media/").split("/");

    return `/api/assets/${path.map(encodeURIComponent).join("/")}`;
  }
}
