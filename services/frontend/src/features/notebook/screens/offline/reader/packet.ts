import { useEffect, useState } from "react";
import type { Packet } from "~/features/notebook/offline";
import { loadPacket, media } from "~/features/notebook/offline";
import { restriction } from "~/features/notebook/offline/reader/restriction";

import type { CachedFigure } from "~/features/notebook/screens/shared/figures";

const bitmap = new Set([
  "image/avif",
  "image/bmp",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function usePacket(id: string) {
  const [packet, setPacket] = useState<Packet>();
  const [images, setImages] = useState(new Map<string, CachedFigure>());
  const [error, setError] = useState("");
  useEffect(() => {
    let valid = true;
    const urls = new Map<string, CachedFigure>();
    loadPacket(id)
      .then(async (saved) => {
        const blocked = await restriction(saved.packet?.lesson.lesson.courseSlug);

        if (!valid) {
          return;
        }

        if (!saved.packet) {
          setError("Este conjunto não está baixado neste aparelho.");
          return;
        }

        if (blocked) {
          setError(blocked);
          return;
        }

        for (const asset of media(saved.packet)) {
          const blob = saved.images.get(asset.id);

          if (!blob) {
            continue;
          }

          const image = {
            url: URL.createObjectURL(blob),
            expandable: bitmap.has(blob.type),
          };

          urls.set(asset.id, image);
          urls.set(asset.url, image);

          if (asset.key) {
            urls.set(asset.key, image);
          }
        }

        setImages(urls);
        setPacket(saved.packet);
      })
      .catch(() => {
        if (valid) {
          setError("Não foi possível abrir este conjunto.");
        }
      });

    return () => {
      valid = false;

      for (const { url } of new Set(urls.values())) {
        URL.revokeObjectURL(url);
      }
    };
  }, [id]);

  return { packet, images, error };
}
