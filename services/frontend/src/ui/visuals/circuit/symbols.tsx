import type { CSSProperties } from "react";
import { toneColor, toneSoft } from "~/ui/visuals/shared";
import {
  type CircuitComponent,
  type CircuitComponentType,
  type CircuitCurrent,
  type CircuitNode,
  round,
  type SegmentGeometry,
} from "./parse";

const typeNames: Record<CircuitComponentType, string> = {
  wire: "Condutor",
  resistor: "Resistor",
  battery: "Bateria",
  capacitor: "Capacitor",
  inductor: "Indutor",
  bulb: "Lâmpada",
  switch: "Chave",
  ammeter: "Amperímetro",
  voltmeter: "Voltímetro",
  diode: "Diodo",
  ground: "Terra",
};

const halfSpans: Record<CircuitComponentType, number> = {
  wire: 0,
  resistor: 27,
  battery: 6.5,
  capacitor: 6.5,
  inductor: 28,
  bulb: 16,
  switch: 18,
  ammeter: 17,
  voltmeter: 17,
  diode: 10,
  ground: 0,
};

const clearances: Record<CircuitComponentType, number> = {
  wire: 14,
  resistor: 20,
  battery: 28,
  capacitor: 22,
  inductor: 20,
  bulb: 25,
  switch: 26,
  ammeter: 26,
  voltmeter: 26,
  diode: 19,
  ground: 18,
};

export function componentTypeName(type: CircuitComponentType): string {
  return typeNames[type];
}

export function symbolHalfSpan(type: CircuitComponentType): number {
  return halfSpans[type];
}

export function CircuitSymbol({
  component,
  geometry,
  selected,
  hovered = false,
  closed,
  conducting = true,
}: {
  component: CircuitComponent;
  geometry: SegmentGeometry;
  selected: boolean;
  hovered?: boolean;
  closed: boolean;
  conducting?: boolean;
}) {
  const color = toneColor(component.tone);

  if (component.type === "wire") {
    return (
      <g className="circuit-wire" data-component={component.id} data-type="wire">
        <line
          className="circuit-conductor"
          x1={geometry.x1}
          y1={geometry.y1}
          x2={geometry.x2}
          y2={geometry.y2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ComponentLabel component={component} geometry={geometry} color={color} />
      </g>
    );
  }

  if (component.type === "ground") {
    return (
      <GroundSymbol
        component={component}
        geometry={geometry}
        color={color}
        selected={selected}
        hovered={hovered}
      />
    );
  }

  const halfLen = round(geometry.length / 2);
  const baseSpan = symbolHalfSpan(component.type);
  const scale =
    baseSpan > 0 && geometry.length < baseSpan * 2 + 12
      ? Math.max(0.45, (geometry.length - 10) / (baseSpan * 2))
      : 1;
  const effectiveSpan = round(baseSpan * scale);
  const leftTrim =
    component.type === "battery" ? 1.4 : component.type === "capacitor" ? 0.9 : 0;
  const rightTrim =
    component.type === "battery" || component.type === "capacitor" ? 0.9 : 0;
  const leftEnd = round(-(effectiveSpan + leftTrim));
  const rightStart = round(effectiveSpan + rightTrim);
  const hasLeads = halfLen > effectiveSpan + Math.max(leftTrim, rightTrim) + 0.5;
  const boxHalf = Math.max(effectiveSpan + 7, 20);
  const boxHalfY =
    component.type === "battery" || component.type === "capacitor" ? 19 : 13;
  const circular =
    component.type === "bulb" ||
    component.type === "ammeter" ||
    component.type === "voltmeter";

  return (
    <g
      className="circuit-component"
      data-component={component.id}
      data-type={component.type}
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
      data-closed={component.type === "switch" ? String(closed) : undefined}
      data-conducting={component.type === "bulb" ? String(conducting) : undefined}
    >
      <g
        transform={`translate(${geometry.midX} ${geometry.midY}) rotate(${geometry.angleDeg})`}
        fill="none"
      >
        {selected &&
          (circular ? (
            <circle className="circuit-selection" cx={0} cy={0} r={21} />
          ) : (
            <rect
              className="circuit-selection"
              x={-boxHalf}
              y={-boxHalfY}
              width={boxHalf * 2}
              height={boxHalfY * 2}
              rx={6}
            />
          ))}
        {hasLeads && (
          <>
            <line
              className="circuit-conductor"
              x1={-halfLen}
              y1={0}
              x2={leftEnd}
              y2={0}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              className="circuit-conductor"
              x1={rightStart}
              y1={0}
              x2={halfLen}
              y2={0}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
        <g
          className="circuit-glyph"
          transform={scale < 1 ? `scale(${round(scale)})` : undefined}
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <ComponentGlyph
            type={component.type}
            color={color}
            soft={toneSoft(component.tone)}
            angleDeg={geometry.angleDeg}
            conducting={conducting}
          />
        </g>
      </g>
      {component.type === "battery" && (
        <BatteryPolarity geometry={geometry} color={color} />
      )}
      <ComponentLabel component={component} geometry={geometry} color={color} />
    </g>
  );
}

export function NodeMarker({
  node,
  position,
  offset,
  selected,
  hovered = false,
}: {
  node: CircuitNode;
  position: [number, number];
  offset: [number, number];
  selected: boolean;
  hovered?: boolean;
}) {
  const [x, y] = position;
  const [ox, oy] = offset;
  const color = toneColor(node.tone);

  return (
    <g
      className="circuit-node"
      data-node={node.id}
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
    >
      {selected && <circle className="circuit-selection" cx={x} cy={y} r={10} />}
      <circle
        className="circuit-node-dot"
        cx={x}
        cy={y}
        r={selected ? 5.5 : hovered ? 5.2 : 4.5}
        fill={color}
      />
      {node.label && (
        <text
          className="circuit-node-label"
          x={round(x + ox)}
          y={round(y + oy)}
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
        >
          {node.label}
        </text>
      )}
    </g>
  );
}

export function CurrentArrow({
  current,
  geometry,
  onComponentBranch,
  markerId,
  interrupted,
}: {
  current: CircuitCurrent;
  geometry: SegmentGeometry;
  onComponentBranch: boolean;
  markerId: string;
  interrupted: boolean;
}) {
  const color = toneColor(current.tone);
  const sideX = onComponentBranch ? -geometry.nx : geometry.nx;
  const sideY = onComponentBranch ? -geometry.ny : geometry.ny;
  const offset = onComponentBranch ? 28 : 12;
  const trim = Math.min(20, geometry.length * 0.22);
  const ax1 = round(geometry.x1 + geometry.ux * trim + sideX * offset);
  const ay1 = round(geometry.y1 + geometry.uy * trim + sideY * offset);
  const ax2 = round(geometry.x2 - geometry.ux * trim + sideX * offset);
  const ay2 = round(geometry.y2 - geometry.uy * trim + sideY * offset);
  const labelX = round((ax1 + ax2) / 2 + sideX * 13);
  const labelY = round((ay1 + ay2) / 2 + sideY * 13);
  const anchor = labelAnchor(sideX);
  const chargeStyle = {
    "--charge-dx": `${round(ax2 - ax1)}px`,
    "--charge-dy": `${round(ay2 - ay1)}px`,
  } as CSSProperties;

  return (
    <g className="circuit-current" data-current={current.id}>
      <line
        x1={ax1}
        y1={ay1}
        x2={ax2}
        y2={ay2}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeDasharray={interrupted ? "4 3" : undefined}
        markerEnd={`url(#${markerId}-${current.tone})`}
      />
      <g
        className="circuit-charge-track"
        data-interrupted={interrupted ? "true" : undefined}
      >
        <circle
          className="circuit-charge"
          cx={ax1}
          cy={ay1}
          r={2.8}
          fill={color}
          style={chargeStyle}
        />
      </g>
      {current.label && (
        <text
          className="circuit-current-label"
          x={labelX}
          y={labelY}
          textAnchor={anchor}
          dominantBaseline="central"
          fill={color}
        >
          {current.label}
        </text>
      )}
    </g>
  );
}

function GroundSymbol({
  component,
  geometry,
  color,
  selected,
  hovered,
}: {
  component: CircuitComponent;
  geometry: SegmentGeometry;
  color: string;
  selected: boolean;
  hovered: boolean;
}) {
  const hasStem = geometry.length > 0.5;
  const hasText = Boolean(component.label || component.value);
  const textX = round(geometry.x2 + 22);
  const textY = round(geometry.y2 + 6);

  return (
    <g
      className="circuit-component"
      data-component={component.id}
      data-type="ground"
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
    >
      {selected && (
        <rect
          className="circuit-selection"
          x={geometry.x2 - 19}
          y={geometry.y2 - 5}
          width={38}
          height={23}
          rx={6}
        />
      )}
      {hasStem && (
        <line
          className="circuit-conductor"
          x1={geometry.x1}
          y1={geometry.y1}
          x2={geometry.x2}
          y2={geometry.y2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <g
        className="circuit-glyph"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <line
          x1={geometry.x2 - 14}
          y1={geometry.y2}
          x2={geometry.x2 + 14}
          y2={geometry.y2}
        />
        <line
          x1={geometry.x2 - 9}
          y1={geometry.y2 + 6}
          x2={geometry.x2 + 9}
          y2={geometry.y2 + 6}
        />
        <line
          x1={geometry.x2 - 4}
          y1={geometry.y2 + 12}
          x2={geometry.x2 + 4}
          y2={geometry.y2 + 12}
        />
      </g>
      {hasText && (
        <g className="circuit-meta">
          {component.label && (
            <text
              className="circuit-label"
              x={textX}
              y={component.value ? textY - 6 : textY}
              textAnchor="start"
              dominantBaseline="central"
              fill={color}
            >
              {component.label}
            </text>
          )}
          {component.value && (
            <text
              className="circuit-value"
              x={textX}
              y={component.label ? textY + 8 : textY}
              textAnchor="start"
              dominantBaseline="central"
            >
              {component.value}
            </text>
          )}
        </g>
      )}
    </g>
  );
}

function ComponentGlyph({
  type,
  color,
  soft,
  angleDeg,
  conducting,
}: {
  type: CircuitComponentType;
  color: string;
  soft: string;
  angleDeg: number;
  conducting: boolean;
}) {
  switch (type) {
    case "resistor":
      return (
        <path d="M -27 0 L -22.5 -8 L -13.5 8 L -4.5 -8 L 4.5 8 L 13.5 -8 L 22.5 8 L 27 0" />
      );
    case "battery":
      return (
        <>
          <line
            className="circuit-battery-thick"
            x1={-6.5}
            y1={-7.5}
            x2={-6.5}
            y2={7.5}
          />
          <line x1={6.5} y1={-15.5} x2={6.5} y2={15.5} />
        </>
      );
    case "capacitor":
      return (
        <>
          <line x1={-6.5} y1={-14} x2={-6.5} y2={14} />
          <line x1={6.5} y1={-14} x2={6.5} y2={14} />
        </>
      );
    case "inductor":
      return (
        <path d="M -28 0 A 7 8 0 0 1 -14 0 A 7 8 0 0 1 0 0 A 7 8 0 0 1 14 0 A 7 8 0 0 1 28 0" />
      );
    case "bulb":
      return (
        <>
          <circle
            className={conducting ? "circuit-body circuit-bulb-lit" : "circuit-body"}
            cx={0}
            cy={0}
            r={16}
            fill={conducting ? toneSoft("warning") : undefined}
          />
          <g className="circuit-bulb-filament">
            <line x1={-11.3} y1={-11.3} x2={11.3} y2={11.3} />
            <line x1={-11.3} y1={11.3} x2={11.3} y2={-11.3} />
          </g>
        </>
      );
    case "switch":
      return (
        <>
          <line
            className="circuit-switch-gap"
            x1={-14}
            y1={0}
            x2={14}
            y2={0}
            strokeDasharray="3 3"
          />
          <line className="circuit-switch-lever" x1={-15} y1={0} x2={15} y2={0} />
          <circle className="circuit-terminal" cx={-18} cy={0} r={3} />
          <circle className="circuit-terminal" cx={18} cy={0} r={3} />
        </>
      );
    case "ammeter":
    case "voltmeter":
      return (
        <>
          <circle className="circuit-body" cx={0} cy={0} r={17} />
          <text
            className="circuit-meter-letter"
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            fill={color}
            stroke="none"
            transform={angleDeg !== 0 ? `rotate(${-angleDeg})` : undefined}
          >
            {type === "ammeter" ? "A" : "V"}
          </text>
        </>
      );
    case "diode":
      return (
        <>
          <polygon points="-10,-10 10,0 -10,10" fill={soft} stroke={color} />
          <line x1={10} y1={-10} x2={10} y2={10} />
        </>
      );
    default:
      return null;
  }
}

function BatteryPolarity({
  geometry,
  color,
}: {
  geometry: SegmentGeometry;
  color: string;
}) {
  const sideX = -geometry.nx;
  const sideY = -geometry.ny;
  const plusX = round(geometry.midX + geometry.ux * 15 + sideX * 12);
  const plusY = round(geometry.midY + geometry.uy * 15 + sideY * 12);
  const minusX = round(geometry.midX - geometry.ux * 15 + sideX * 12);
  const minusY = round(geometry.midY - geometry.uy * 15 + sideY * 12);

  return (
    <g className="circuit-polarity-group" fill={color}>
      <text
        className="circuit-polarity"
        x={plusX}
        y={plusY}
        textAnchor="middle"
        dominantBaseline="central"
      >
        +
      </text>
      <text
        className="circuit-polarity"
        x={minusX}
        y={minusY}
        textAnchor="middle"
        dominantBaseline="central"
      >
        −
      </text>
    </g>
  );
}

function ComponentLabel({
  component,
  geometry,
  color,
}: {
  component: CircuitComponent;
  geometry: SegmentGeometry;
  color: string;
}) {
  if (!component.label && !component.value) {
    return null;
  }

  const clearance = clearances[component.type];
  const baseX = round(geometry.midX + geometry.nx * clearance);
  const baseY = round(geometry.midY + geometry.ny * clearance);
  const anchor = labelAnchor(geometry.nx);
  const both = Boolean(component.label && component.value);
  const [labelY, valueY] = stackPositions(baseY, geometry.ny, both);

  return (
    <g className="circuit-meta">
      {component.label && (
        <text
          className="circuit-label"
          x={baseX}
          y={labelY}
          textAnchor={anchor}
          dominantBaseline="central"
          fill={color}
        >
          {component.label}
        </text>
      )}
      {component.value && (
        <text
          className="circuit-value"
          x={baseX}
          y={valueY}
          textAnchor={anchor}
          dominantBaseline="central"
        >
          {component.value}
        </text>
      )}
    </g>
  );
}

function stackPositions(baseY: number, ny: number, both: boolean): [number, number] {
  if (!both) {
    if (ny < -0.45) {
      return [round(baseY - 4), round(baseY - 4)];
    }

    if (ny > 0.45) {
      return [round(baseY + 4), round(baseY + 4)];
    }

    return [baseY, baseY];
  }

  if (ny < -0.45) {
    return [round(baseY - 14), round(baseY)];
  }

  if (ny > 0.45) {
    return [round(baseY + 2), round(baseY + 16)];
  }

  return [round(baseY - 7), round(baseY + 7)];
}

function labelAnchor(nx: number): "start" | "middle" | "end" {
  if (nx > 0.45) {
    return "start";
  }

  if (nx < -0.45) {
    return "end";
  }

  return "middle";
}
