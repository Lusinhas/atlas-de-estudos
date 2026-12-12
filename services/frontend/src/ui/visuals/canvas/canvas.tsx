import {
  type CSSProperties,
  type ReactNode,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { reducedMotion } from "~/ui/motion";
import { Frame } from "~/ui/visuals/shared";
import { elementBounds } from "./geometry";
import { type CanvasElement, type CanvasStep, parseCanvas } from "./parse";
import { CanvasDefs, CanvasGrid, CanvasPanels, CanvasShape } from "./shapes";

export type CanvasProps = {
  item: unknown;
  caption?: ReactNode;
};

type ThumbRect = {
  left: number;
  top: number;
  width: number;
  height: number;
  instant: boolean;
};

export function Canvas({ item, caption }: CanvasProps) {
  const spec = useMemo(() => parseCanvas(item), [item]);
  const svgPrefix = useId().replaceAll(":", "-");
  const [stepState, setStepState] = useState<{ item: unknown; index: number } | null>(
    null,
  );
  const [selectedState, setSelectedState] = useState<{
    item: unknown;
    id: string;
  } | null>(null);
  const [hoveredState, setHoveredState] = useState<{
    item: unknown;
    id: string;
  } | null>(null);
  const resolvedCaption = hasNode(caption) ? caption : spec.caption;

  if (spec.elements.length === 0) {
    return (
      <Frame kind="canvas" title={spec.title} alt={spec.alt} caption={resolvedCaption}>
        <p className="canvas-empty">
          Nenhum elemento disponível para o desenho técnico.
        </p>
      </Frame>
    );
  }

  const hasSteps = spec.steps.length > 0;
  const rawStep = stepState !== null && stepState.item === item ? stepState.index : 0;
  const stepIndex = hasSteps
    ? Math.max(0, Math.min(rawStep, spec.steps.length - 1))
    : 0;
  const activeStep = hasSteps ? spec.steps[stepIndex] : undefined;
  const activeLayers = activeStep ? new Set(activeStep.layers) : null;
  const visibleElements = spec.elements.filter(
    (element) => !element.layer || !activeLayers || activeLayers.has(element.layer),
  );
  const interactiveElements = visibleElements.filter((element) =>
    Boolean(element.note),
  );
  const selectedId =
    selectedState !== null && selectedState.item === item ? selectedState.id : null;
  const hoveredId =
    hoveredState !== null && hoveredState.item === item ? hoveredState.id : null;
  const selectedElement = interactiveElements.find(
    (element) => element.id === selectedId,
  );
  const svgLabel = spec.alt ?? spec.title ?? "Desenho técnico";
  const stageStyle = {
    aspectRatio: `${spec.width} / ${spec.height}`,
    "--canvas-max-w": `${Math.min(Math.round(spec.width * 1.1), 760)}px`,
  } as CSSProperties;

  function handleSelect(id: string) {
    setSelectedState((prev) =>
      prev !== null && prev.item === item && prev.id === id ? null : { item, id },
    );
  }

  function handleStep(index: number) {
    setStepState({ item, index });
    setHoveredState(null);
    setSelectedState((prev) => {
      if (prev === null || prev.item !== item) {
        return null;
      }

      const nextLayers = new Set(spec.steps[index]?.layers ?? []);
      const stillVisible = spec.elements.some(
        (el) => el.id === prev.id && (!el.layer || nextLayers.has(el.layer)),
      );

      return stillVisible ? prev : null;
    });
  }

  const stepKey = spec.steps.map((step) => `${step.id}:${step.label}`).join("|");
  const stepTools = hasSteps ? (
    <CanvasSteps
      key={stepKey}
      steps={spec.steps}
      stepIndex={stepIndex}
      onStep={handleStep}
    />
  ) : undefined;

  const noteContent = resolveNote(selectedElement, activeStep, interactiveElements);
  const noteKey = selectedElement
    ? `el-${selectedElement.id}`
    : activeStep
      ? `step-${activeStep.id}`
      : interactiveElements.length > 0
        ? "hint"
        : undefined;
  let layerCursor = 0;
  const shapes = visibleElements.map((element) => {
    const layerOrder = element.layer ? Math.min(layerCursor++, 5) : undefined;

    return (
      <CanvasShape
        key={element.id}
        element={element}
        prefix={svgPrefix}
        selected={selectedElement?.id === element.id}
        hovered={hoveredId === element.id}
        layerOrder={layerOrder}
      />
    );
  });

  return (
    <Frame
      kind="canvas"
      title={spec.title}
      alt={spec.alt}
      tools={stepTools}
      note={noteContent}
      noteKey={noteKey}
      caption={resolvedCaption}
    >
      <div className="canvas-stage" style={stageStyle}>
        <svg
          className="canvas-svg"
          viewBox={`0 0 ${spec.width} ${spec.height}`}
          role="img"
          aria-label={svgLabel}
        >
          <title>{svgLabel}</title>
          <CanvasDefs prefix={svgPrefix} />
          {spec.grid && (
            <CanvasGrid width={spec.width} height={spec.height} spacing={spec.grid} />
          )}
          {spec.panels.length > 0 && <CanvasPanels panels={spec.panels} />}
          {shapes}
        </svg>
        {interactiveElements.map((element) => {
          const box = elementBounds(element, spec.width, spec.height);
          const selected = selectedElement?.id === element.id;
          const label = element.label
            ? `${element.label}: ${element.note}`
            : (element.note ?? element.id);

          return (
            <button
              key={`hit-${element.id}`}
              type="button"
              className="canvas-hit"
              aria-pressed={selected}
              aria-label={label}
              data-selected={selected ? "true" : undefined}
              style={{
                left: percent(box.x, spec.width),
                top: percent(box.y, spec.height),
                width: percent(box.width, spec.width),
                height: percent(box.height, spec.height),
              }}
              onClick={() => handleSelect(element.id)}
              onPointerEnter={() => setHoveredState({ item, id: element.id })}
              onPointerLeave={() =>
                setHoveredState((prev) =>
                  prev !== null && prev.item === item && prev.id === element.id
                    ? null
                    : prev,
                )
              }
            />
          );
        })}
      </div>
    </Frame>
  );
}

function CanvasSteps({
  steps,
  stepIndex,
  onStep,
}: {
  steps: CanvasStep[];
  stepIndex: number;
  onStep: (index: number) => void;
}) {
  const railRef = useRef<HTMLFieldSetElement>(null);
  const [thumb, setThumb] = useState<ThumbRect | null>(null);
  const [animated, setAnimated] = useState(false);

  useLayoutEffect(() => {
    const rail = railRef.current;

    if (!rail) {
      return;
    }

    const measure = () => {
      const buttons = rail.querySelectorAll<HTMLButtonElement>(
        ":scope > .canvas-step-btn",
      );
      const button = buttons[stepIndex];

      if (!button) {
        return;
      }

      const next = measureStepThumb(rail, button);

      if (!next) {
        return;
      }

      const instant = isMotionReduced();

      setThumb((prev) =>
        prev &&
        prev.left === next.left &&
        prev.top === next.top &&
        prev.width === next.width &&
        prev.height === next.height &&
        prev.instant === instant
          ? prev
          : { ...next, instant },
      );
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(measure);

    observer.observe(rail);

    for (const button of rail.querySelectorAll<HTMLButtonElement>(
      ":scope > .canvas-step-btn",
    )) {
      observer.observe(button);
    }

    return () => observer.disconnect();
  }, [stepIndex]);

  useLayoutEffect(() => {
    if (!thumb || animated) {
      return;
    }

    if (typeof requestAnimationFrame !== "function") {
      setAnimated(true);

      return;
    }

    const frame = requestAnimationFrame(() => setAnimated(true));

    return () => cancelAnimationFrame(frame);
  }, [thumb, animated]);

  const thumbStyle: CSSProperties | undefined = thumb
    ? {
        translate: `${thumb.left}px ${thumb.top}px`,
        width: `${thumb.width}px`,
        height: `${thumb.height}px`,
        transition: thumb.instant ? "none" : undefined,
      }
    : undefined;

  return (
    <fieldset
      ref={railRef}
      className="canvas-steps"
      aria-label="Etapas do desenho"
      data-ready={thumb ? "true" : undefined}
      data-animated={animated ? "true" : undefined}
    >
      <span className="canvas-steps-thumb" aria-hidden="true" style={thumbStyle} />
      {steps.map((step, index) => (
        <button
          key={step.id}
          type="button"
          className="canvas-step-btn"
          aria-pressed={index === stepIndex}
          onClick={() => onStep(index)}
        >
          {step.label}
        </button>
      ))}
    </fieldset>
  );
}

function measureStepThumb(
  rail: HTMLElement,
  button: HTMLElement,
): Omit<ThumbRect, "instant"> | null {
  const width = button.offsetWidth;
  const height = button.offsetHeight;

  if (width <= 0 || height <= 0) {
    return null;
  }

  if (button.offsetParent === rail) {
    return {
      left: button.offsetLeft,
      top: button.offsetTop,
      width,
      height,
    };
  }

  const railBox = rail.getBoundingClientRect();
  const buttonBox = button.getBoundingClientRect();

  return {
    left: buttonBox.left - railBox.left - rail.clientLeft,
    top: buttonBox.top - railBox.top - rail.clientTop,
    width: buttonBox.width,
    height: buttonBox.height,
  };
}

function isMotionReduced(): boolean {
  if (typeof matchMedia !== "function" || typeof document === "undefined") {
    return false;
  }

  return reducedMotion();
}

function resolveNote(
  selected: CanvasElement | undefined,
  activeStep: CanvasStep | undefined,
  interactive: CanvasElement[],
): ReactNode {
  if (selected?.note) {
    return selected.label ? (
      <>
        <strong>{selected.label}:</strong> {selected.note}
      </>
    ) : (
      selected.note
    );
  }

  if (activeStep?.note) {
    return (
      <>
        <strong>{activeStep.label}:</strong> {activeStep.note}
      </>
    );
  }

  if (interactive.length > 0) {
    return (
      <span className="visual-hint">
        Selecione um elemento interativo para ler a explicação.
      </span>
    );
  }

  return undefined;
}

function percent(value: number, total: number): string {
  if (total <= 0) {
    return "0%";
  }

  return `${Number(((value / total) * 100).toFixed(4))}%`;
}

function hasNode(node: ReactNode): boolean {
  if (typeof node === "string") {
    return node.trim().length > 0;
  }

  return node !== undefined && node !== null && node !== false;
}
