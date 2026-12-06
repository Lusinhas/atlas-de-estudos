import { useEffect, useRef, useState } from "react";

interface IllustrationProps {
  src: string;
  as?: "figure" | "div";
  className?: string;
  priority?: boolean;
}

export function Illustration({
  src,
  as: Box = "figure",
  className,
  priority,
}: IllustrationProps) {
  const image = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (image.current && unavailable(image.current)) {
      setFailed(true);
    }
  }, []);

  if (failed) {
    return null;
  }

  return (
    <Box className={className} data-illustration aria-hidden="true">
      <img
        ref={image}
        src={src}
        alt=""
        fetchPriority={priority ? "high" : undefined}
        onError={() => setFailed(true)}
      />
    </Box>
  );
}

export function hideUnavailableIllustrations(root: HTMLElement) {
  for (const image of root.querySelectorAll<HTMLImageElement>(
    "[data-illustration] > img",
  )) {
    const remove = () => image.parentElement?.remove();

    image.addEventListener("error", remove, { once: true });
    if (unavailable(image)) {
      remove();
    }
  }
}

function unavailable(image: HTMLImageElement) {
  return image.complete && image.naturalWidth === 0;
}
