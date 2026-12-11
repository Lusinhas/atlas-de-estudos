import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { keyed } from "~/ui/common/keys";
import { Frame } from "~/ui/visuals/shared";
import {
  assemble,
  clampView,
  type ProjectedLabel,
  type SpaceAssembly,
  type SpaceView,
} from "./builder";
import type { SpaceController } from "./engine";
import { Fallback, projectFallback } from "./fallback";

export type SpaceProps = {
  item: unknown;
  caption?: ReactNode;
};

type DragState = {
  id: number;
  x: number;
  y: number;
  moved: boolean;
};

const keyStep = Math.PI / 18;
const zoomStep = 1.15;

export function Space({ item, caption }: SpaceProps) {
  const built = useMemo(() => assemble(item), [item]);

  if (!built) {
    return null;
  }

  return <SpaceStage built={built} caption={caption} />;
}

function SpaceStage({ built, caption }: { built: SpaceAssembly; caption?: ReactNode }) {
  const [webglReady, setWebglReady] = useState(false);
  const [spinning, setSpinning] = useState(built.spin);
  const [dragging, setDragging] = useState(false);
  const [fallbackView, setFallbackView] = useState<SpaceView>(built.view);
  const prevBuiltRef = useRef(built);
  const viewRef = useRef<SpaceView>(built.view);
  const spinRef = useRef(built.spin);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<SpaceController | null>(null);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const dragRef = useRef<DragState | null>(null);

  const hasContent =
    Boolean(built.preset) ||
    built.segments.length > 0 ||
    built.spheres.length > 0 ||
    built.shape.surface.length > 0 ||
    built.shape.lines.length > 0;
  const resolvedCaption = hasNode(caption) ? caption : built.caption;
  const projected = useMemo(
    () => projectFallback(built, fallbackView),
    [built, fallbackView],
  );

  useEffect(() => {
    if (prevBuiltRef.current !== built) {
      prevBuiltRef.current = built;
      viewRef.current = built.view;
      spinRef.current = built.spin;
      setWebglReady(false);
      setSpinning(built.spin);
      setFallbackView(built.view);
    }

    const canvas = canvasRef.current;

    if (!canvas || !hasContent) {
      return;
    }

    let active = true;
    let controller: SpaceController | null = null;

    void import("./engine").then(({ mountSpace }) => {
      if (!active) {
        return;
      }

      controller = mountSpace(
        canvas,
        {
          shape: built.shape,
          preset: built.preset,
          floor: built.floor,
          view: viewRef.current,
          spinning: spinRef.current,
          labels: built.labels,
        },
        {
          onReady: () => setWebglReady(true),
          onFail: () => setWebglReady(false),
          onProject: (points) => updateTags(tagRefs.current, points),
        },
      );
      controllerRef.current = controller;
    });

    return () => {
      active = false;
      controller?.dispose();
      controllerRef.current = null;
    };
  }, [built, hasContent]);

  if (!hasContent) {
    return (
      <Frame kind="model" title={built.title} alt={built.alt} caption={resolvedCaption}>
        <p className="visual-hint">Sem modelo 3D para exibir.</p>
      </Frame>
    );
  }

  function applyView(next: SpaceView) {
    const clamped = clampView(next);

    viewRef.current = clamped;

    if (controllerRef.current && webglReady) {
      controllerRef.current.setView(clamped);
    } else {
      controllerRef.current?.setView(clamped);
      setFallbackView(clamped);
    }
  }

  function stopSpin() {
    if (!spinRef.current) {
      return;
    }

    spinRef.current = false;
    setSpinning(false);
    controllerRef.current?.setSpinning(false);
  }

  function toggleSpin() {
    const next = !spinRef.current;

    spinRef.current = next;
    setSpinning(next);
    controllerRef.current?.setSpinning(next);
  }

  function resetView() {
    applyView(built.view);
  }

  function currentView(): SpaceView {
    return controllerRef.current?.getView() ?? viewRef.current;
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      dragRef.current = null;
    }

    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
    setDragging(true);
    controllerRef.current?.setDragging(true);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;

    if (!drag || drag.id !== event.pointerId) {
      return;
    }

    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;

    drag.x = event.clientX;
    drag.y = event.clientY;

    if (!drag.moved && Math.hypot(dx, dy) > 2) {
      drag.moved = true;
      stopSpin();
    }

    const width = Math.max(160, event.currentTarget.clientWidth);
    const speed = (Math.PI * 1.5) / width;
    const current = currentView();

    applyView({
      yaw: current.yaw + dx * speed,
      pitch: current.pitch + dy * speed,
      zoom: current.zoom,
    });
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;

    if (!drag || drag.id !== event.pointerId) {
      return;
    }

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      dragRef.current = null;
    }

    dragRef.current = null;
    setDragging(false);
    controllerRef.current?.setDragging(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = currentView();

    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        stopSpin();
        applyView({ ...current, yaw: current.yaw - keyStep });
        return;
      case "ArrowRight":
        event.preventDefault();
        stopSpin();
        applyView({ ...current, yaw: current.yaw + keyStep });
        return;
      case "ArrowUp":
        event.preventDefault();
        stopSpin();
        applyView({ ...current, pitch: current.pitch - keyStep });
        return;
      case "ArrowDown":
        event.preventDefault();
        stopSpin();
        applyView({ ...current, pitch: current.pitch + keyStep });
        return;
      case "+":
      case "=":
        event.preventDefault();
        applyView({ ...current, zoom: current.zoom * zoomStep });
        return;
      case "-":
      case "_":
        event.preventDefault();
        applyView({ ...current, zoom: current.zoom / zoomStep });
        return;
      case "0":
      case "r":
      case "R":
        event.preventDefault();
        resetView();
        return;
    }
  }

  const tools = (
    <>
      <button
        type="button"
        className="visual-btn"
        aria-pressed={spinning}
        onClick={toggleSpin}
      >
        {spinning ? "Pausar" : "Girar"}
      </button>
      <button type="button" className="visual-btn" onClick={resetView}>
        Restaurar vista
      </button>
    </>
  );

  const label = built.alt ?? built.title ?? "Modelo 3D interativo";

  const yawDegrees = Math.round(((fallbackView.yaw * 180) / Math.PI) % 360);

  return (
    <Frame
      kind="model"
      title={built.title}
      alt={built.alt}
      tools={tools}
      caption={resolvedCaption}
    >
      <div
        className="visual-space"
        data-dragging={dragging ? "true" : undefined}
        tabIndex={0}
        role="slider"
        aria-roledescription="modelo 3D"
        aria-label={label}
        aria-valuemin={-360}
        aria-valuemax={360}
        aria-valuenow={yawDegrees}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        {!webglReady && <Fallback built={built} view={fallbackView} />}
        <canvas
          ref={canvasRef}
          className="visual-canvas"
          style={{ position: "absolute", inset: 0 }}
        />
        {built.labels.length > 0 && (
          <div className="visual-tags" aria-hidden="true">
            {keyed(built.labels).map(({ key, value: itemLabel }, index) => {
              const point = projected[index];

              return (
                <span
                  key={key}
                  ref={(node) => {
                    tagRefs.current[index] = node;
                  }}
                  className="visual-tag"
                  style={{
                    left: `${roundPct(point.x)}%`,
                    top: `${roundPct(point.y)}%`,
                    opacity: point.visible ? 1 : 0,
                  }}
                >
                  {itemLabel.text}
                </span>
              );
            })}
          </div>
        )}
        <span className="visual-hint">Arraste para girar</span>
      </div>
    </Frame>
  );
}

function updateTags(nodes: (HTMLSpanElement | null)[], points: ProjectedLabel[]) {
  for (const [index, point] of points.entries()) {
    const node = nodes[index];

    if (!node) {
      continue;
    }

    node.style.left = `${roundPct(point.x)}%`;
    node.style.top = `${roundPct(point.y)}%`;
    node.style.opacity = point.visible ? "1" : "0";
  }
}

function hasNode(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== "";
}

function roundPct(value: number): number {
  return Math.round(value * 100) / 100;
}
