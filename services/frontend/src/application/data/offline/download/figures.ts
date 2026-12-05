import type { AssetDto, ContentBlock } from "@atlas/core";
import type { Packet } from "../storage";

export function figures(
  packet: Packet,
  media: (value: string) => string | undefined = (value) => value,
) {
  const assets = new Map<string, AssetDto>();

  collect(packet.lesson.lesson.content, packet.lesson.assets, assets, media);
  const figure = packet.lesson.study?.formulaGuide?.example?.figure;

  if (figure?.assetKey) {
    const match = packet.lesson.assets.find((asset) => asset.key === figure.assetKey);

    if (!match) {
      throw new Error("A figura do exemplo resolvido não está disponível no acervo.");
    }

    include(match, assets, media);
  }

  for (const q of packet.questions) {
    const choices = q.choices.flatMap((choice) => choice.asset ?? []);
    const available = [...q.assets, ...choices];
    const material = [
      ...(q.context ?? []),
      ...q.statement,
      ...q.choices.flatMap((choice) => choice.content),
      ...(q.solution?.steps ?? []),
      ...(q.solution?.parts.flatMap((part) => part.blocks) ?? []),
    ];
    collect(material, available, assets, media);

    for (const image of choices) {
      include(image, assets, media);
    }
  }

  return [...assets.values()];
}

function collect(
  blocks: ContentBlock[],
  available: AssetDto[],
  images: Map<string, AssetDto>,
  media: (value: string) => string | undefined,
) {
  const lookup = new Map(
    available.flatMap(
      (a) =>
        [
          [a.key, a],
          [a.id, a],
        ] as const,
    ),
  );

  function visit(block: ContentBlock) {
    if (block.type === "subitems") {
      for (const item of block.items) {
        item.blocks.forEach(visit);
      }
    } else if (block.type === "figure") {
      const asset =
        lookup.get(block.asset.assetId ?? "") ?? lookup.get(block.asset.key ?? "");

      if (!asset) {
        throw new Error("Uma figura essencial não está disponível no acervo.");
      }

      include(asset, images, media);
    }
  }

  blocks.forEach(visit);
}

function include(
  asset: AssetDto,
  images: Map<string, AssetDto>,
  media: (value: string) => string | undefined,
) {
  const path = media(asset.url);
  const url = path ? new URL(path, location.origin) : undefined;

  if (
    !url ||
    url.origin !== location.origin ||
    !url.pathname.startsWith("/api/assets/") ||
    !asset.mime.startsWith("image/") ||
    !Number.isSafeInteger(asset.bytes) ||
    asset.bytes < 0
  ) {
    throw new Error("Uma figura do conjunto não pode ser salva neste aparelho.");
  }

  images.set(asset.id, asset);
}
