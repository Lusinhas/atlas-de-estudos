import { type CSSProperties, useEffect, useRef } from "react";
import type { Model } from "~/ui/scene/models";
import { watch } from "./loader";

type SceneProps = {
  model: Model;
  size?: number;
  className?: string;
};

const grain = 4;

export function Scene({ model, size = 240, className }: SceneProps) {
  const frame = useRef<HTMLDivElement>(null);
  const pixels = Math.max(1, Math.round(size / grain));
  const style = { "--scene-size": `${size}px` } as CSSProperties;

  useEffect(() => {
    const element = frame.current;

    return element ? watch(element, model) : undefined;
  }, [model]);

  return (
    <div
      ref={frame}
      className={className ? `scene ${className}` : "scene"}
      data-scene={model}
      style={style}
      aria-hidden="true"
    >
      <canvas key={model} width={pixels} height={pixels} />
    </div>
  );
}
