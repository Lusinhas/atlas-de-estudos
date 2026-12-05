import type { FigureBlock } from "@atlas/core";
import { questionCaption } from "@atlas/core/citations";
import { useContext } from "react";

import { type ContentAsset, safeUrl } from "./assets";
import { FigurePreview, InsideFigure, QuestionFigureExam } from "./frame";

export function Figure({
  block,
  assets,
}: {
  block: FigureBlock;
  assets: Record<string, ContentAsset>;
}) {
  const embedded = useContext(InsideFigure);
  const exam = useContext(QuestionFigureExam);
  const preview = useContext(FigurePreview);
  const ref = block.asset;
  const asset = assets[ref.assetId ?? ""] ?? assets[ref.key ?? ""];
  const src = safeUrl(
    asset?.url ??
      (ref.key
        ? "/api/assets/" +
          ref.key
            .replace(/^midia\//, "media/")
            .split("/")
            .map(encodeURIComponent)
            .join("/")
        : undefined),
  );

  const description = ref.caption ?? asset?.caption;
  const caption = [
    block.label,
    exam ? questionCaption(description, exam.institution, exam.year) : description,
    ref.credit ?? asset?.credit,
  ]
    .filter(Boolean)
    .join(" · ");
  const width = ref.width ?? asset?.width ?? undefined;
  const height = ref.height ?? asset?.height ?? undefined;
  const large = preview && ((width ?? 0) > 480 || (height ?? 0) > 352);
  const image = src ? (
    <img src={src} alt={ref.alt} width={width} height={height} loading="lazy" />
  ) : null;

  const content =
    large && src ? (
      <a className="figurePreview" href={src} target="_blank" rel="noopener noreferrer">
        {image}
        <span>
          Ampliar figura <span aria-hidden="true">↗</span>
          <span className="newTab"> (abre em nova aba)</span>
        </span>
      </a>
    ) : (
      image
    );

  return embedded && !caption ? (
    content
  ) : (
    <figure>
      {content}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
