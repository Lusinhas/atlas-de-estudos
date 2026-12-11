import type { Lens } from "~/ui/scene/camera";
import { type Contact, contact } from "~/ui/scene/floor";
import type { Model } from "~/ui/scene/geometry";
import { context, Pipeline } from "~/ui/scene/gpu";
import { build } from "~/ui/scene/models";
import { advance, due, multiply, type Orbit, paused } from "~/ui/scene/motion";
import { onScheme, sample } from "~/ui/scene/palette";
import { style } from "~/ui/scene/pen";
import type { Model as ModelKey } from "~/ui/scene/presets";
import {
  clampView,
  type ProjectedLabel,
  projectPoint,
  type SpaceLabel,
  type SpaceView,
  spaceDistance,
  spaceLens,
  spacePoseMatrix,
  spaceRig,
} from "./builder";

export type SpaceConfig = {
  shape: Model;
  preset?: ModelKey;
  floor: boolean;
  view: SpaceView;
  spinning: boolean;
  labels: readonly SpaceLabel[];
};

export type SpaceCallbacks = {
  onReady?: () => void;
  onFail?: () => void;
  onProject?: (labels: ProjectedLabel[]) => void;
};

export type SpaceController = {
  getView: () => SpaceView;
  setView: (view: SpaceView) => void;
  setSpinning: (spinning: boolean) => void;
  setDragging: (dragging: boolean) => void;
  dispose: () => void;
};

const pixelBudget = 1_600_000;

class SpaceStage implements EventListenerObject {
  private readonly gl: WebGLRenderingContext | null;
  private pipeline: Pipeline | null = null;
  private shape: Model;
  private shadow: Contact;
  private view: SpaceView;
  private spinning: boolean;
  private dragging = false;
  private visible = true;
  private calm = false;
  private lost = false;
  private disposed = false;
  private readyReported = false;
  private dirtyColors = true;
  private dirtyPaint = true;
  private dirtyDraw = true;
  private raf = 0;
  private lastTick = 0;
  private baseDistance = 6.5;
  private colors = new Float32Array(15);
  private lens: Lens | null = null;
  private readonly matrix = new Float32Array(16);
  private readonly mvp = new Float32Array(16);
  private readonly orbit = {
    count: 1,
    shades: Float32Array.of(1),
    matrices: [this.matrix],
  } as unknown as Orbit;
  private readonly motionQuery: MediaQueryList;
  private readonly resizeObserver: ResizeObserver | null = null;
  private readonly intersectionObserver: IntersectionObserver | null = null;
  private readonly motionObserver: MutationObserver | null = null;
  private readonly releaseScheme: (() => void) | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly config: SpaceConfig,
    private readonly callbacks: SpaceCallbacks,
  ) {
    this.shape = config.shape;
    this.view = clampView(config.view);
    this.spinning = config.spinning;
    this.shadow = contact(
      this.shape.surface,
      config.floor && this.shape.surface.length > 0,
    );
    this.motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
    this.calm = paused(document.documentElement, this.motionQuery.matches);
    this.gl = context(canvas);

    if (!this.gl) {
      this.callbacks.onFail?.();

      return;
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.intersectionObserver = new IntersectionObserver((records) =>
      this.handleVisibility(records),
    );
    this.motionObserver = new MutationObserver(() => this.handleMotion());
    this.releaseScheme = onScheme(() => {
      this.dirtyColors = true;
      this.dirtyPaint = true;
      this.wake();
    });

    canvas.addEventListener("webglcontextlost", this);
    canvas.addEventListener("webglcontextrestored", this);
    this.resizeObserver.observe(canvas);
    this.intersectionObserver.observe(canvas);
    this.motionObserver.observe(document.documentElement, {
      attributeFilter: ["data-motion"],
    });
    this.motionQuery.addEventListener("change", this.onMotionChange);

    this.startPipeline();
    void this.loadGeometry();
  }

  getView(): SpaceView {
    return { ...this.view };
  }

  setView(next: SpaceView) {
    const clamped = clampView(next);

    if (
      clamped.zoom !== this.view.zoom ||
      (this.config.floor && clamped.pitch !== this.view.pitch)
    ) {
      this.dirtyPaint = true;
    }

    this.view = clamped;
    this.dirtyDraw = true;
    this.wake();
  }

  setSpinning(spinning: boolean) {
    if (this.spinning === spinning) {
      return;
    }

    this.spinning = spinning;
    this.lastTick = 0;

    if (spinning) {
      this.wake();
    }
  }

  setDragging(dragging: boolean) {
    this.dragging = dragging;
    this.lastTick = 0;

    if (!dragging && this.spinning) {
      this.wake();
    }
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.lost = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    this.motionObserver?.disconnect();
    this.motionQuery.removeEventListener("change", this.onMotionChange);
    this.releaseScheme?.();
    this.canvas.removeEventListener("webglcontextlost", this);
    this.canvas.removeEventListener("webglcontextrestored", this);
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }

  handleEvent(event: Event) {
    if (event.type === "webglcontextlost") {
      event.preventDefault();
      this.lost = true;
      cancelAnimationFrame(this.raf);
      this.raf = 0;

      return;
    }

    this.lost = false;
    this.startPipeline();
    this.loadIntoPipeline();
    this.wake();
  }

  private readonly onMotionChange = () => this.handleMotion();

  private readonly tick = (now: number) => {
    this.raf = 0;

    if (this.disposed || this.lost) {
      return;
    }

    const pipeline = this.pipeline;

    if (!pipeline || pipeline.failed) {
      this.callbacks.onFail?.();

      return;
    }

    if (!this.hasGeometry()) {
      return;
    }

    if (!pipeline.ready()) {
      this.wake();

      return;
    }

    if (this.canvas.clientWidth <= 0 || this.canvas.clientHeight <= 0) {
      return;
    }

    fitCanvas(this.canvas, deviceDensity());

    if (this.dirtyColors) {
      this.colors = sample(this.canvas);
      this.dirtyColors = false;
    }

    const shouldSpin = this.spinning && !this.dragging && !this.calm && this.visible;
    let stepped = false;

    if (shouldSpin) {
      if (!this.lastTick) {
        this.lastTick = now;
      } else if (due(now, this.lastTick)) {
        const dt = advance(0, now, this.lastTick);

        this.lastTick = now;
        this.view = { ...this.view, yaw: this.view.yaw + dt * spaceRig.rate };
        stepped = true;
      }
    }

    if (this.dirtyPaint || !this.lens) {
      const aspect = this.canvas.width / Math.max(1, this.canvas.height);

      this.baseDistance = spaceDistance(aspect, this.shape, this.shadow);
      this.lens = spaceLens(this.baseDistance, aspect, this.view, this.config.floor);
      pipeline.paint(this.colors, this.lens, style(this.canvas, this.lens, false));
      this.dirtyPaint = false;
      this.dirtyDraw = true;
    }

    if (this.dirtyDraw || stepped) {
      spacePoseMatrix(this.matrix, this.view, this.config.floor);
      pipeline.render(this.orbit);
      this.dirtyDraw = false;
      this.projectLabels();

      if (!this.readyReported) {
        this.readyReported = true;
        this.canvas.setAttribute("data-ready", "");
        this.callbacks.onReady?.();
      }
    }

    if (shouldSpin || this.dirtyDraw || this.dirtyPaint) {
      this.wake();
    }
  };

  private startPipeline() {
    const gl = this.gl;

    if (!gl || gl.isContextLost()) {
      this.pipeline = null;

      return;
    }

    this.dirtyPaint = true;
    this.pipeline = new Pipeline(gl);

    if (this.pipeline.failed) {
      this.callbacks.onFail?.();

      return;
    }

    if (this.hasGeometry()) {
      this.loadIntoPipeline();
    }
  }

  private async loadGeometry() {
    if (this.hasGeometry()) {
      this.loadIntoPipeline();
      this.wake();

      return;
    }

    if (!this.config.preset) {
      return;
    }

    try {
      const presetShape = await build(this.config.preset);

      if (this.disposed) {
        return;
      }

      this.shape = presetShape;
      this.shadow = contact(
        presetShape.surface,
        this.config.floor && presetShape.surface.length > 0,
      );
      this.loadIntoPipeline();
      this.dirtyPaint = true;
      this.dirtyDraw = true;
      this.wake();
    } catch {
      this.lost = true;

      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }

      if (!this.disposed) {
        this.callbacks.onFail?.();
      }
    }
  }

  private loadIntoPipeline() {
    if (!this.pipeline || !this.hasGeometry()) {
      return;
    }

    fitCanvas(this.canvas, deviceDensity());
    this.pipeline.load(this.shape, this.shadow);
    this.dirtyPaint = true;
    this.dirtyDraw = true;
  }

  private hasGeometry(): boolean {
    return this.shape.surface.length > 0 || this.shape.lines.length > 0;
  }

  private projectLabels() {
    if (!this.lens || !this.callbacks.onProject || this.config.labels.length === 0) {
      return;
    }

    multiply(this.mvp, this.lens.view, this.matrix);

    const projected = this.config.labels.map((label) =>
      projectPoint(this.mvp, label.at),
    );

    this.callbacks.onProject(projected);
  }

  private handleResize() {
    if (fitCanvas(this.canvas, deviceDensity())) {
      this.dirtyPaint = true;
      this.dirtyDraw = true;
      this.wake();
    }
  }

  private handleVisibility(records: IntersectionObserverEntry[]) {
    this.visible = records.some((record) => record.isIntersecting);
    this.lastTick = 0;

    if (this.visible) {
      this.wake();
    }
  }

  private handleMotion() {
    this.calm = paused(document.documentElement, this.motionQuery.matches);
    this.lastTick = 0;

    if (!this.calm && this.spinning && this.visible) {
      this.wake();
    }
  }

  private wake() {
    if (!this.disposed && !this.lost && !this.raf) {
      this.raf = requestAnimationFrame(this.tick);
    }
  }
}

export function mountSpace(
  canvas: HTMLCanvasElement,
  config: SpaceConfig,
  callbacks: SpaceCallbacks,
): SpaceController {
  const stage = new SpaceStage(canvas, config, callbacks);

  return {
    getView: () => stage.getView(),
    setView: (view) => stage.setView(view),
    setSpinning: (spinning) => stage.setSpinning(spinning),
    setDragging: (dragging) => stage.setDragging(dragging),
    dispose: () => stage.dispose(),
  };
}

function deviceDensity(): number {
  return Math.min(globalThis.devicePixelRatio || 1, 2);
}

function fitCanvas(canvas: HTMLCanvasElement, scale: number): boolean {
  const clientWidth = canvas.clientWidth;
  const clientHeight = canvas.clientHeight;

  if (clientWidth <= 0 || clientHeight <= 0) {
    return false;
  }

  const area = clientWidth * clientHeight * scale * scale;
  const shrink = area > pixelBudget ? Math.sqrt(pixelBudget / area) : 1;
  const width = Math.max(1, Math.round(clientWidth * scale * shrink));
  const height = Math.max(1, Math.round(clientHeight * scale * shrink));
  const changed = width !== canvas.width || height !== canvas.height;

  if (changed) {
    canvas.width = width;
    canvas.height = height;
  }

  return changed;
}
