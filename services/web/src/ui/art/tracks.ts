import type { TrainingTrackDetailDto } from "@atlas/core";
import summaries from "../../../resources/summaries.json";
import descriptions from "../../../resources/tracks.json";

const short: Readonly<Record<string, string>> = summaries;
const known: Readonly<Record<string, string>> = descriptions;

export function trackCover(slug: string) {
  if (Object.hasOwn(known, slug)) {
    return { url: `/art/tracks/${slug}.webp`, width: 320, height: 320 };
  }
}

export function trackPresentation(track: TrainingTrackDetailDto["track"]) {
  const description = track.description?.trim();
  const automatic = description?.replace(/[.!?]+$/u, "") === `Etapas de ${track.title}`;
  const ready = Object.hasOwn(known, track.slug);

  return {
    summary: (!automatic && description) || (ready ? short[track.slug] : description),
    art: ready || track.cover ? `track/${track.slug}` : undefined,
    description:
      (!automatic && description) || (ready ? known[track.slug] : description),
  };
}
