import { type CSSProperties, type ReactNode, useId, useMemo, useState } from "react";
import { Frame, record, type Tone, text, toneColor } from "~/ui/visuals/shared";
import {
  type CircuitComponent,
  type CircuitData,
  nodeLabelOffset,
  parseCircuit,
  projectPoint,
  round,
  type SegmentGeometry,
  segmentGeometry,
  sharesBranch,
} from "./parse";
import {
  CircuitSymbol,
  CurrentArrow,
  componentTypeName,
  NodeMarker,
  symbolHalfSpan,
} from "./symbols";

export type CircuitProps = {
  item: unknown;
  caption?: ReactNode;
};

const tones: Tone[] = ["accent", "success", "warning", "danger", "area", "ink"];

export function Circuit({ item, caption }: CircuitProps) {
  const markerId = useId().replaceAll(":", "-");
  const source = record(item);
  const title = text(source?.title);
  const alt = text(source?.alt);
  const resolvedCaption = hasNode(caption) ? caption : text(source?.caption);
  const parsed = useMemo(() => parseCircuit(item), [item]);
  const [selection, setSelection] = useState<{ item: unknown; id: string } | null>(
    null,
  );
  const [hovered, setHovered] = useState<{ item: unknown; id: string } | null>(null);
  const [switchState, setSwitchState] = useState<{
    item: unknown;
    values: Map<string, boolean>;
  } | null>(null);
  const selectedId =
    selection !== null && selection.item === item ? selection.id : null;
  const hoveredId = hovered !== null && hovered.item === item ? hovered.id : null;
  const overrides =
    switchState !== null && switchState.item === item ? switchState.values : null;

  if (!parsed) {
    return (
      <Frame kind="circuit" title={title} alt={alt} caption={resolvedCaption}>
        <p className="circuit-empty">Sem dados para exibir o circuito.</p>
      </Frame>
    );
  }

  const switches = parsed.components.filter((component) => component.type === "switch");
  const isClosed = (component: CircuitComponent) =>
    overrides?.get(component.id) ?? component.closed ?? true;
  const activeSwitch =
    switches.find((component) => component.id === selectedId) ?? switches[0];
  const allSwitchesClosed = switches.every((component) => isClosed(component));
  const hasOpenSwitch = switches.length > 0 && !allSwitchesClosed;
  const conducting = !hasOpenSwitch;
  const toolTargetClosed =
    activeSwitch && selectedId === activeSwitch.id
      ? isClosed(activeSwitch)
      : allSwitchesClosed;

  const toggleSingleSwitch = (component: CircuitComponent) => {
    const nextValue = !isClosed(component);
    const nextValues = new Map(overrides ?? undefined);

    nextValues.set(component.id, nextValue);
    setSwitchState({ item, values: nextValues });
    setSelection({ item, id: component.id });
  };

  const handleToggleTool = () => {
    if (activeSwitch && selectedId === activeSwitch.id) {
      toggleSingleSwitch(activeSwitch);

      return;
    }

    const nextValue = !allSwitchesClosed;
    const nextValues = new Map(overrides ?? undefined);

    for (const component of switches) {
      nextValues.set(component.id, nextValue);
    }

    setSwitchState({ item, values: nextValues });

    if (switches[0]) {
      setSelection({ item, id: switches[0].id });
    }
  };

  const handleComponentActivate = (component: CircuitComponent) => {
    if (component.type === "switch") {
      toggleSingleSwitch(component);

      return;
    }

    setSelection({ item, id: component.id });
  };

  const enterHit = (id: string, pointerType: string) => {
    if (pointerType !== "touch") {
      setHovered({ item, id });
    }
  };

  const leaveHit = (id: string) => {
    setHovered((current) => (current?.id === id ? null : current));
  };

  const tools =
    switches.length > 0 ? (
      <button
        type="button"
        className="visual-btn"
        aria-pressed={!toolTargetClosed}
        onClick={handleToggleTool}
      >
        <span className="swap">
          <span
            data-hidden={toolTargetClosed ? undefined : ""}
            aria-hidden={!toolTargetClosed || undefined}
          >
            Abrir chave
          </span>
          <span
            data-hidden={toolTargetClosed ? "" : undefined}
            aria-hidden={toolTargetClosed || undefined}
          >
            Fechar chave
          </span>
        </span>
      </button>
    ) : undefined;

  const note = resolveNote(parsed, selectedId, switches, isClosed, allSwitchesClosed);
  const selectedComponent = parsed.components.find((entry) => entry.id === selectedId);
  const noteKey = selectedComponent
    ? selectedComponent.type === "switch"
      ? `${selectedComponent.id}-${isClosed(selectedComponent)}`
      : selectedComponent.id
    : selectedId
      ? `node-${selectedId}`
      : switches.length > 0
        ? `all-${allSwitchesClosed}`
        : "default";
  const { width, height } = parsed.layout;
  const maxWidth = Math.min(Math.round(width * 1.05), 620);
  const stageStyle = {
    aspectRatio: `${width} / ${height}`,
    "--circuit-max-w": `${maxWidth}px`,
  } as CSSProperties;
  const geometries = parsed.components.map((component) => ({
    component,
    geometry: segmentGeometry(component.from, component.to, parsed.layout),
  }));
  const wires = geometries.filter(({ component }) => component.type === "wire");
  const devices = geometries.filter(({ component }) => component.type !== "wire");
  const interactiveNodes = parsed.nodes.filter((node) => node.label || node.note);

  return (
    <Frame
      kind="circuit"
      title={title}
      alt={alt}
      caption={resolvedCaption}
      tools={tools}
      note={note}
      noteKey={noteKey}
    >
      <section
        className="circuit-stage"
        aria-label={
          title ? `Circuito elétrico: ${title}` : (alt ?? "Circuito elétrico")
        }
        style={stageStyle}
        onPointerLeave={() => setHovered(null)}
      >
        <svg
          className="circuit-svg"
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
        >
          <defs>
            {tones.map((tone) => (
              <marker
                key={tone}
                id={`${markerId}-${tone}`}
                viewBox="0 0 10 10"
                refX="7.5"
                refY="5"
                markerWidth="8"
                markerHeight="8"
                orient="auto"
                markerUnits="userSpaceOnUse"
              >
                <path d="M 1 1.5 L 9 5 L 1 8.5 L 2.8 5 z" fill={toneColor(tone)} />
              </marker>
            ))}
          </defs>
          <g className="circuit-wires">
            {wires.map(({ component, geometry }) => (
              <CircuitSymbol
                key={component.id}
                component={component}
                geometry={geometry}
                selected={false}
                hovered={false}
                closed={true}
                conducting={conducting}
              />
            ))}
          </g>
          <g className="circuit-devices">
            {devices.map(({ component, geometry }) => (
              <CircuitSymbol
                key={component.id}
                component={component}
                geometry={geometry}
                selected={selectedId === component.id}
                hovered={hoveredId === component.id}
                closed={component.type === "switch" ? isClosed(component) : true}
                conducting={conducting}
              />
            ))}
          </g>
          {parsed.junctions.length > 0 && (
            <g className="circuit-junctions">
              {parsed.junctions.map((point) => {
                const [jx, jy] = projectPoint(point, parsed.layout);

                return (
                  <circle
                    key={`junction-${jx}-${jy}`}
                    className="circuit-junction"
                    cx={jx}
                    cy={jy}
                    r={3.5}
                  />
                );
              })}
            </g>
          )}
          {parsed.nodes.length > 0 && (
            <g className="circuit-nodes">
              {parsed.nodes.map((node) => (
                <NodeMarker
                  key={node.id}
                  node={node}
                  position={projectPoint(node.at, parsed.layout)}
                  offset={nodeLabelOffset(node, parsed.components, parsed.layout)}
                  selected={selectedId === node.id}
                  hovered={hoveredId === node.id}
                />
              ))}
            </g>
          )}
          {parsed.currents.length > 0 && (
            <g
              className="circuit-currents"
              data-interrupted={hasOpenSwitch ? "true" : undefined}
            >
              {parsed.currents.map((current) => (
                <CurrentArrow
                  key={current.id}
                  current={current}
                  geometry={segmentGeometry(current.from, current.to, parsed.layout)}
                  onComponentBranch={sharesBranch(current, parsed.components)}
                  markerId={markerId}
                  interrupted={hasOpenSwitch}
                />
              ))}
            </g>
          )}
        </svg>
        {devices.map(({ component, geometry }) => {
          const closed = component.type === "switch" ? isClosed(component) : true;
          const hitClass = isCircularComponent(component)
            ? "circuit-hit circuit-hit-round"
            : "circuit-hit";

          return (
            <button
              key={component.id}
              type="button"
              className={hitClass}
              aria-pressed={selectedId === component.id}
              aria-label={componentAriaLabel(component, closed)}
              style={componentHitStyle(component, geometry, width, height)}
              onClick={() => handleComponentActivate(component)}
              onPointerEnter={(event) => enterHit(component.id, event.pointerType)}
              onPointerLeave={() => leaveHit(component.id)}
            />
          );
        })}
        {interactiveNodes.map((node) => {
          const [nx, ny] = projectPoint(node.at, parsed.layout);

          return (
            <button
              key={node.id}
              type="button"
              className="circuit-hit circuit-hit-node"
              aria-pressed={selectedId === node.id}
              aria-label={
                node.label ? `Selecionar nó ${node.label}` : "Selecionar nó do circuito"
              }
              style={{
                left: `${round((nx / width) * 100)}%`,
                top: `${round((ny / height) * 100)}%`,
              }}
              onClick={() => setSelection({ item, id: node.id })}
              onPointerEnter={(event) => enterHit(node.id, event.pointerType)}
              onPointerLeave={() => leaveHit(node.id)}
            />
          );
        })}
      </section>
    </Frame>
  );
}

function resolveNote(
  data: CircuitData,
  selectedId: string | null,
  switches: CircuitComponent[],
  isClosed: (component: CircuitComponent) => boolean,
  allSwitchesClosed: boolean,
): ReactNode {
  const selectedComponent = data.components.find((item) => item.id === selectedId);

  if (selectedComponent) {
    const heading = componentHeading(selectedComponent);

    if (selectedComponent.type === "switch") {
      const status = switchStatus(isClosed(selectedComponent));

      return (
        <>
          <strong>{heading}:</strong> {status}
          {selectedComponent.note ? ` ${selectedComponent.note}` : ""}
        </>
      );
    }

    const detail = selectedComponent.note ?? defaultComponentNote(selectedComponent);

    return (
      <>
        <strong>{heading}:</strong> {detail}
      </>
    );
  }

  const selectedNode = data.nodes.find((node) => node.id === selectedId);

  if (selectedNode) {
    const heading = selectedNode.label ? `Nó ${selectedNode.label}` : "Nó do circuito";

    return (
      <>
        <strong>{heading}:</strong>{" "}
        {selectedNode.note ?? "Ponto de junção entre ramos do circuito."}
      </>
    );
  }

  if (switches.length > 0) {
    return `${switchStatus(allSwitchesClosed)} Clique nos componentes para inspecionar.`;
  }

  const hasInteractive =
    data.components.some((component) => component.type !== "wire") ||
    data.nodes.some((node) => Boolean(node.label || node.note));

  if (hasInteractive) {
    return "Clique em qualquer componente do circuito para ver detalhes.";
  }

  return undefined;
}

function componentHeading(component: CircuitComponent): string {
  const base = componentTypeName(component.type);
  const named = component.label ? `${base} ${component.label}` : base;

  return component.value ? `${named} (${component.value})` : named;
}

function defaultComponentNote(component: CircuitComponent): string {
  if (component.value) {
    return `Valor nominal ${component.value}.`;
  }

  return "Componente elétrico do circuito.";
}

function switchStatus(closed: boolean): string {
  return closed
    ? "Chave fechada — circuito conduzindo."
    : "Chave aberta — ramo interrompido.";
}

function componentAriaLabel(component: CircuitComponent, closed: boolean): string {
  const heading = componentHeading(component);

  if (component.type === "switch") {
    const state = closed ? "fechada" : "aberta";

    return `${heading} (${state}) — ativar para alternar`;
  }

  return `Inspecionar ${heading}`;
}

function componentHitStyle(
  component: CircuitComponent,
  geometry: SegmentGeometry,
  width: number,
  height: number,
): CSSProperties {
  if (component.type === "ground") {
    return {
      left: `${round((geometry.x2 / width) * 100)}%`,
      top: `${round(((geometry.y2 + 5) / height) * 100)}%`,
      width: `${round((44 / width) * 100)}cqw`,
      height: `${round((36 / width) * 100)}cqw`,
      transform: "translate(-50%, -50%)",
    };
  }

  if (isCircularComponent(component)) {
    const diameter = `${round((44 / width) * 100)}cqw`;

    return {
      left: `${round((geometry.midX / width) * 100)}%`,
      top: `${round((geometry.midY / height) * 100)}%`,
      width: diameter,
      height: diameter,
      transform: "translate(-50%, -50%)",
    };
  }

  const span = Math.max(symbolHalfSpan(component.type) * 2 + 16, 44);
  const heightSpan =
    component.type === "battery" || component.type === "capacitor" ? 38 : 34;

  return {
    left: `${round((geometry.midX / width) * 100)}%`,
    top: `${round((geometry.midY / height) * 100)}%`,
    width: `${round((span / width) * 100)}cqw`,
    height: `${round((heightSpan / width) * 100)}cqw`,
    transform: `translate(-50%, -50%) rotate(${round(geometry.angleRad)}rad)`,
  };
}

function isCircularComponent(component: CircuitComponent): boolean {
  return (
    component.type === "bulb" ||
    component.type === "ammeter" ||
    component.type === "voltmeter"
  );
}

function hasNode(node: ReactNode): boolean {
  if (typeof node === "string") {
    return node.trim().length > 0;
  }

  return node !== undefined && node !== null && node !== false;
}
