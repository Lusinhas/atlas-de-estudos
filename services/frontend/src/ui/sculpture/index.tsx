import { useEffect, useRef, useState } from "react";
import { resolution } from "./display";
import type { StudyKind } from "./model";
import type { Turntable } from "./scene";

export function StudyObject({ kind }: { kind: StudyKind }) {
  const surface = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = surface.current;
    if (canvas) {
      return observe(canvas, kind, setReady);
    }
  }, [kind]);

  return (
    <div className="study-object" data-ready={ready || undefined} aria-hidden="true">
      <canvas ref={surface} width={resolution} height={resolution} inert />
      <img
        src={`/art/models/${kind}.webp`}
        className="study-still"
        width={resolution}
        height={resolution}
        loading={kind === "books" ? "eager" : "lazy"}
        alt=""
      />
    </div>
  );
}

function observe(
  canvas: HTMLCanvasElement,
  kind: StudyKind,
  ready: (ready: boolean) => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let scene: Turntable | undefined;
  let alive = true;
  let started = false;
  let visible = false;

  const refresh = () =>
    scene?.setPlaying(visible && !document.hidden && !reduced.matches);
  const show = async () => {
    try {
      const { Turntable } = await import("./scene");
      if (alive) {
        scene = new Turntable(canvas, kind);
        ready(true);
        refresh();
      }
    } catch {
      if (alive) {
        ready(false);
      }
    }
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !started) {
      started = true;
      void show();
    }

    refresh();
  });
  observer.observe(canvas);

  const loss = () => {
    scene?.dispose();
    scene = undefined;
    ready(false);
  };

  canvas.addEventListener("webglcontextlost", loss);
  document.addEventListener("visibilitychange", refresh);
  reduced.addEventListener("change", refresh);

  return () => {
    alive = false;
    observer.disconnect();
    canvas.removeEventListener("webglcontextlost", loss);
    document.removeEventListener("visibilitychange", refresh);
    reduced.removeEventListener("change", refresh);
    scene?.dispose();
  };
}
