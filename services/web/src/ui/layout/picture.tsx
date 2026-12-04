import { courseCover, sectionCover } from "../art";
import { recoverPicture, sticker } from "../art/stickers";
import { trackCover } from "../art/tracks";
import { type ContentAsset, safeUrl } from "../material/media/assets";

type ArtProps = {
  name: string;
  alt?: string;
  eager?: boolean;
  cover?: ContentAsset | null;
};

export function Art({ name, alt = "", eager = false, cover }: ArtProps) {
  const [group = "", file = ""] = name.split("/");
  const art =
    group === "track"
      ? trackCover(file)
      : group === "course"
        ? courseCover(file)
        : sectionCover(file || sticker(group));

  const override = safeUrl(cover?.url);
  const url = override ?? art?.url;

  if (!url) {
    return null;
  }

  const fallback = override
    ? art?.url
    : art && "fallback" in art
      ? art.fallback
      : undefined;

  return (
    <img
      className={`art art-${group}`}
      key={url}
      src={url}
      data-fallback={typeof fallback === "string" ? fallback : undefined}
      ref={recoverPicture}
      onError={(event) => recoverPicture(event.currentTarget)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      referrerPolicy="no-referrer"
      decoding="async"
      width={cover?.width ?? art?.width}
      height={cover?.height ?? art?.height}
    />
  );
}
