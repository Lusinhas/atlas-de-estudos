import { camera, type Lens } from "~/ui/scene/camera";
import type { Contact } from "~/ui/scene/floor";
import { Mesh, type Model, type Point, span } from "~/ui/scene/geometry";
import { compose, type Rig } from "~/ui/scene/motion";
import { finish, type Tone as SceneTone, tone } from "~/ui/scene/palette";
import { isModel, type Model as ModelKey } from "~/ui/scene/presets";
import { box, drum, lathe, type Profile, ring, sphere, tube } from "~/ui/scene/solids";
import { flag, list, number, point3, record, text } from "~/ui/visuals/shared";

export type Point3 = readonly [number, number, number];

export type SpaceView = {
  yaw: number;
  pitch: number;
  zoom: number;
};

export type SpaceTone = SceneTone;

export type SpaceFinish = keyof typeof finish;

export type PartKind =
  | "box"
  | "sphere"
  | "cylinder"
  | "cone"
  | "prism"
  | "pyramid"
  | "ring"
  | "tube"
  | "line"
  | "arrow"
  | "bond";

export type SpacePart = {
  kind: PartKind;
  tone: SpaceTone;
  finish: SpaceFinish;
  at: Point3;
  turn: Point3;
  size?: Point3;
  radius?: number;
  topRadius?: number;
  height?: number;
  sides?: number;
  detail?: number;
  tube?: number;
  from?: Point3;
  to?: Point3;
  weight?: number;
};

export type SpaceLabel = {
  at: Point3;
  text: string;
};

export type SpaceSegment = {
  from: Point3;
  to: Point3;
  weight: number;
  tone: SpaceTone;
};

export type SpaceSphere = {
  at: Point3;
  radius: number;
  tone: SpaceTone;
};

export type SpaceBounds = {
  center: Point3;
  radius: number;
};

export type ProjectedLabel = {
  x: number;
  y: number;
  depth: number;
  visible: boolean;
};

export type SpaceAssembly = {
  title?: string;
  caption?: string;
  alt?: string;
  preset?: ModelKey;
  axes: boolean;
  spin: boolean;
  floor: boolean;
  view: SpaceView;
  shape: Model;
  bounds: SpaceBounds;
  segments: SpaceSegment[];
  spheres: SpaceSphere[];
  labels: SpaceLabel[];
};

type Frame = {
  rows: [number[], number[], number[]];
  offset: Point;
};

type ExplicitLine = {
  from: Point3;
  to: Point3;
  tone: SpaceTone;
};

type SphereRecord = {
  at: Point3;
  radius: number;
  tone: SpaceTone;
};

const partKinds = new Set<PartKind>([
  "box",
  "sphere",
  "cylinder",
  "cone",
  "prism",
  "pyramid",
  "ring",
  "tube",
  "line",
  "arrow",
  "bond",
]);

const sceneTones = new Set<SpaceTone>(["paper", "wash", "ink", "accent", "tint"]);
const sceneFinishes = new Set<SpaceFinish>(["toon", "flat", "minor"]);

const fullTurn = Math.PI * 2;
const origin: Point = [0, 0, 0];
const unitSize: Point = [1, 1, 1];

export const defaultView: SpaceView = {
  yaw: -0.55,
  pitch: 0.42,
  zoom: 1,
};

export const spaceRig: Rig = {
  field: 0.42,
  pitch: 0,
  distance: 6,
  rate: 0.35,
  sway: 0,
  opening: 0,
  fit: true,
  reach: 0.8,
  drop: 0,
  satellites: false,
  floor: false,
  still: false,
};

class SpaceMesh extends Mesh {
  private currentFrame: Frame = makeFrame(origin, origin, unitSize);
  private currentTone: SpaceTone = "paper";
  readonly points: Point3[] = [];
  readonly explicit: ExplicitLine[] = [];

  override place(
    material: number,
    at: Point = origin,
    turn: Point = origin,
    size: Point = unitSize,
  ) {
    this.currentFrame = makeFrame(at, turn, size);
    this.currentTone = decodeTone(material);

    return super.place(material, at, turn, size);
  }

  override paint(material: number) {
    this.currentTone = decodeTone(material);

    return super.paint(material);
  }

  override triangle(a: Point, b: Point, c: Point) {
    const ta = applyFrame(this.currentFrame, a);
    const tb = applyFrame(this.currentFrame, b);
    const tc = applyFrame(this.currentFrame, c);

    if (hasFacing(ta, tb, tc)) {
      this.points.push(ta, tb, tc);
    }

    super.triangle(a, b, c);
  }

  override smooth(corners: readonly Point[], normals: readonly Point[]) {
    const ta = applyFrame(this.currentFrame, corners[0]);
    const tb = applyFrame(this.currentFrame, corners[1]);
    const tc = applyFrame(this.currentFrame, corners[2]);

    if (hasFacing(ta, tb, tc)) {
      this.points.push(ta, tb, tc);
    }

    super.smooth(corners, normals);
  }

  override line(from: Point, to: Point, weight = 0.6) {
    const ta = applyFrame(this.currentFrame, from);
    const tb = applyFrame(this.currentFrame, to);

    if (distanceBetween(ta, tb) <= 1e-9) {
      return this;
    }

    this.points.push(ta, tb);
    this.explicit.push({ from: ta, to: tb, tone: this.currentTone });

    return super.line(from, to, weight);
  }

  computeBounds(): SpaceBounds {
    if (this.points.length === 0) {
      return { center: [0, 0, 0], radius: 1 };
    }

    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];

    for (const point of this.points) {
      for (let axis = 0; axis < 3; axis++) {
        min[axis] = Math.min(min[axis], point[axis]);
        max[axis] = Math.max(max[axis], point[axis]);
      }
    }

    const center: Point3 = [
      (min[0] + max[0]) / 2,
      (min[1] + max[1]) / 2,
      (min[2] + max[2]) / 2,
    ];
    let radius = 0;

    for (const point of this.points) {
      radius = Math.max(
        radius,
        Math.hypot(point[0] - center[0], point[1] - center[1], point[2] - center[2]),
      );
    }

    return { center, radius: Math.max(radius, 1e-6) };
  }
}

export function assemble(item: unknown): SpaceAssembly | null {
  const source = record(item);

  if (!source) {
    return null;
  }

  const preset = isModel(source.preset) ? source.preset : undefined;
  const axes = flag(source.axes) ?? false;
  const spin = flag(source.spin) ?? false;
  const view = parseView(source.view);
  const parts = list(source.parts, parsePart);
  const userLabels = list(source.labels, parseLabel);
  const floor = flag(source.floor) ?? false;
  const mesh = new SpaceMesh();
  const sphereRecords: SphereRecord[] = [];

  for (const part of parts) {
    addPart(mesh, part, sphereRecords);
  }

  const allLabels = [...userLabels];

  if (axes) {
    const reach = axisReach(mesh.points);

    addAxes(mesh, reach);
    appendAxisLabels(allLabels, reach);
  }

  const hasGeometry = mesh.points.length > 0;
  const bounds = mesh.computeBounds();
  const shape: Model = hasGeometry
    ? mesh.build()
    : { surface: new Float32Array(0), lines: new Float32Array(0) };

  return {
    title: text(source.title),
    caption: text(source.caption),
    alt: text(source.alt),
    preset,
    axes,
    spin,
    floor,
    view,
    shape,
    bounds,
    segments: collectSegments(shape.lines, mesh.explicit, bounds),
    spheres: sphereRecords.map((entry) => ({
      at: normalizePoint(entry.at, bounds),
      radius: entry.radius / bounds.radius,
      tone: entry.tone,
    })),
    labels: allLabels.map((entry) => ({
      at: normalizePoint(entry.at, bounds),
      text: entry.text,
    })),
  };
}

export function clampView(view: Partial<SpaceView>): SpaceView {
  const yaw = number(view.yaw) ?? defaultView.yaw;
  const pitch = clamp(
    number(view.pitch) ?? defaultView.pitch,
    -Math.PI / 2 + 0.05,
    Math.PI / 2 - 0.05,
  );
  const zoom = clamp(number(view.zoom) ?? defaultView.zoom, 0.45, 2.6);

  return { yaw, pitch, zoom };
}

export function normalizePoint(point: Point3, bounds: SpaceBounds): Point3 {
  return [
    (point[0] - bounds.center[0]) / bounds.radius,
    (point[1] - bounds.center[1]) / bounds.radius,
    (point[2] - bounds.center[2]) / bounds.radius,
  ];
}

export function spaceDistance(aspect: number, shape?: Model, shadow?: Contact): number {
  if (!shape || (shape.surface.length === 0 && shape.lines.length === 0)) {
    return 6.5;
  }

  const focal = 1 / Math.tan(spaceRig.field / 2);
  const fitted = camera(spaceRig, Math.max(0.1, aspect), shape, shadow);

  return focal / fitted.reach;
}

export function spaceLens(
  baseDistance: number,
  aspect: number,
  view: SpaceView,
  floor: boolean,
): Lens {
  const safeAspect = Math.max(0.1, aspect);
  const distance = baseDistance / clamp(view.zoom, 0.45, 2.6);
  const scaleAspect = Math.max(1, 1 / safeAspect);

  return camera(
    {
      ...spaceRig,
      fit: false,
      pitch: floor ? view.pitch : 0,
      distance: distance / scaleAspect,
    },
    safeAspect,
  );
}

export function spacePoseMatrix(
  out: Float32Array,
  view: SpaceView,
  floor: boolean,
): Float32Array {
  return compose(out, {
    tilt: floor ? 0 : view.pitch,
    spin: view.yaw,
    roll: 0,
    scale: 1,
    x: 0,
    y: 0,
    z: 0,
  });
}

export function projectPoint(mvp: Float32Array, [x, y, z]: Point3): ProjectedLabel {
  const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
  const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
  const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];

  if (cw <= 0.05) {
    return { x: 50, y: 50, depth: cw, visible: false };
  }

  const ndcX = cx / cw;
  const ndcY = cy / cw;
  const visible = ndcX >= -1.15 && ndcX <= 1.15 && ndcY >= -1.15 && ndcY <= 1.15;

  return {
    x: (ndcX * 0.5 + 0.5) * 100,
    y: (0.5 - ndcY * 0.5) * 100,
    depth: cw,
    visible,
  };
}

function parseView(value: unknown): SpaceView {
  const raw = record(value);

  if (!raw) {
    return { ...defaultView };
  }

  return clampView({
    yaw: number(raw.yaw),
    pitch: number(raw.pitch),
    zoom: number(raw.zoom),
  });
}

function parseLabel(value: unknown): SpaceLabel | undefined {
  const raw = record(value);

  if (!raw) {
    return undefined;
  }

  const at = point3(raw.at);
  const label = text(raw.text);

  return at && label ? { at, text: label } : undefined;
}

function parsePart(value: unknown): SpacePart | undefined {
  const raw = record(value);

  if (!raw) {
    return undefined;
  }

  const kindRaw = text(raw.type) ?? text(raw.kind);

  if (!kindRaw || !partKinds.has(kindRaw as PartKind)) {
    return undefined;
  }

  const kind = kindRaw as PartKind;
  const defaultTone: SpaceTone = kind === "arrow" ? "accent" : "paper";

  return {
    kind,
    tone: parseSceneTone(raw.tone, defaultTone),
    finish: parseSceneFinish(raw.finish, "toon"),
    at: point3(raw.at) ?? [0, 0, 0],
    turn: point3(raw.turn) ?? [0, 0, 0],
    size: point3(raw.size),
    radius: number(raw.radius),
    topRadius: number(raw.topRadius),
    height: number(raw.height),
    sides: number(raw.sides),
    detail: number(raw.detail),
    tube: number(raw.tube),
    from: point3(raw.from),
    to: point3(raw.to),
    weight: number(raw.weight),
  };
}

function parseSceneTone(value: unknown, fallback: SpaceTone): SpaceTone {
  if (typeof value !== "string") {
    return fallback;
  }

  const candidate = value.trim() as SpaceTone;

  return sceneTones.has(candidate) ? candidate : fallback;
}

function parseSceneFinish(value: unknown, fallback: SpaceFinish): SpaceFinish {
  if (typeof value !== "string") {
    return fallback;
  }

  const candidate = value.trim() as SpaceFinish;

  return sceneFinishes.has(candidate) ? candidate : fallback;
}

function addPart(mesh: SpaceMesh, part: SpacePart, spheres: SphereRecord[]) {
  const material = tone[part.tone] | finish[part.finish];

  switch (part.kind) {
    case "box": {
      const [w, h, d] = part.size ?? [
        (part.radius ?? 0.5) * 2,
        part.height ?? (part.radius ?? 0.5) * 2,
        (part.radius ?? 0.5) * 2,
      ];

      box(
        mesh.place(material, part.at, part.turn),
        Math.max(1e-3, w),
        Math.max(1e-3, h),
        Math.max(1e-3, d),
      );
      return;
    }

    case "sphere": {
      const radii: Point = part.radius
        ? [
            Math.max(1e-3, part.radius),
            Math.max(1e-3, part.radius),
            Math.max(1e-3, part.radius),
          ]
        : part.size
          ? [
              Math.max(1e-3, part.size[0] / 2),
              Math.max(1e-3, part.size[1] / 2),
              Math.max(1e-3, part.size[2] / 2),
            ]
          : [0.5, 0.5, 0.5];
      const detail = clampInt(part.detail ?? 2, 0, 3);

      sphere(mesh.place(material, part.at, part.turn, radii), detail, () => material);
      spheres.push({
        at: part.at,
        radius: (radii[0] + radii[1] + radii[2]) / 3,
        tone: part.tone,
      });
      return;
    }

    case "cylinder":
    case "cone":
    case "prism":
    case "pyramid":
      addLatheSolid(mesh, material, part);
      return;

    case "ring": {
      const outer = Math.max(2e-3, part.radius ?? 0.6);
      const thick = Math.max(1e-3, Math.min(outer - 1e-4, part.tube ?? outer * 0.35));
      const depth = Math.max(1e-3, part.height ?? 0.18);
      const steps = clampInt(part.sides ?? 32, 3, 64);

      ring(
        mesh.place(material, part.at, part.turn),
        [outer - thick, outer],
        depth,
        steps,
      );
      return;
    }

    case "tube": {
      const major = Math.max(1e-3, part.radius ?? 0.55);
      const minor = Math.max(1e-3, part.tube ?? 0.16);
      const steps = clampInt(part.sides ?? 32, 6, 64);

      tube(mesh.place(material, part.at, part.turn), major, minor, steps);
      return;
    }

    case "line": {
      const from = part.from ?? [0, 0, 0];
      const to = part.to ?? [0, 1, 0];
      const weight = clamp(part.weight ?? 0.95, 0.2, 3);

      mesh.place(material, part.at, part.turn).line(from, to, weight);
      return;
    }

    case "arrow":
      addArrow(
        mesh,
        material,
        part.from ?? [0, 0, 0],
        part.to ?? [0, 1, 0],
        clamp(part.weight ?? 0.95, 0.2, 3),
        part.radius,
      );
      return;

    case "bond":
      addBond(mesh, material, part);
      return;
  }
}

function addLatheSolid(mesh: SpaceMesh, material: number, part: SpacePart) {
  const pointed = part.kind === "cone" || part.kind === "pyramid";
  const angular = part.kind === "prism" || part.kind === "pyramid";
  const defaultSides = part.kind === "pyramid" ? 4 : part.kind === "prism" ? 6 : 24;
  const sides = clampInt(part.sides ?? defaultSides, 3, angular ? 24 : 64);
  const r = Math.max(1e-3, part.radius ?? 0.5);
  const topR = Math.max(0, part.topRadius ?? (pointed ? 0 : r));
  const half = Math.max(1e-3, part.height ?? 1.2) / 2;
  const profile: Profile =
    topR > 1e-6
      ? [
          [0, -half],
          [r, -half],
          [topR, half],
          [0, half],
        ]
      : [
          [0, -half],
          [r, -half],
          [0, half],
        ];
  const start = angular && sides === 4 ? Math.PI / 4 : 0;

  lathe(mesh.place(material, part.at, part.turn), profile, sides, fullTurn, start, 1);
}

function addArrow(
  mesh: SpaceMesh,
  material: number,
  from: Point3,
  to: Point3,
  weight: number,
  tipRadius?: number,
) {
  const dir: Point3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const len = Math.hypot(dir[0], dir[1], dir[2]);

  if (len <= 1e-6) {
    return;
  }

  const unitDir: Point3 = [dir[0] / len, dir[1] / len, dir[2] / len];
  const tipLen = Math.min(
    len * 0.35,
    tipRadius ? tipRadius * 2.8 : Math.max(0.12, len * 0.16),
  );
  const tipRad = Math.max(1e-3, tipRadius ?? tipLen * 0.38);
  const shaftEnd: Point3 = [
    to[0] - unitDir[0] * tipLen * 0.85,
    to[1] - unitDir[1] * tipLen * 0.85,
    to[2] - unitDir[2] * tipLen * 0.85,
  ];
  const coneMid: Point3 = [
    to[0] - unitDir[0] * (tipLen / 2),
    to[1] - unitDir[1] * (tipLen / 2),
    to[2] - unitDir[2] * (tipLen / 2),
  ];

  mesh.place(material).line(from, shaftEnd, Math.max(weight, 0.95));
  lathe(
    mesh.place(material, coneMid, orientY(unitDir)),
    [
      [0, -tipLen / 2],
      [tipRad, -tipLen / 2],
      [0, tipLen / 2],
    ],
    6,
    fullTurn,
    0,
    1,
  );
}

function addBond(mesh: SpaceMesh, material: number, part: SpacePart) {
  const from = part.from ?? [0, 0, 0];
  const to = part.to ?? [0, 1, 0];
  const dir: Point3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const len = Math.hypot(dir[0], dir[1], dir[2]);

  if (len <= 1e-6) {
    return;
  }

  const radius = Math.max(1e-3, part.radius ?? 0.06);
  const weight = clamp(part.weight ?? 0.95, 0.2, 3);
  const sides = clampInt(part.sides ?? 10, 4, 24);
  const mid: Point3 = [
    (from[0] + to[0]) / 2,
    (from[1] + to[1]) / 2,
    (from[2] + to[2]) / 2,
  ];
  const unitDir: Point3 = [dir[0] / len, dir[1] / len, dir[2] / len];

  lathe(
    mesh.place(material, mid, orientY(unitDir)),
    drum(len / 2, radius),
    sides,
    fullTurn,
    0,
    1,
  );
  mesh.place(material).line(from, to, Math.max(weight, 0.95));
}

function axisReach(points: readonly Point3[]): number {
  if (points.length === 0) {
    return 1.5;
  }

  let extent = 0;

  for (const point of points) {
    extent = Math.max(
      extent,
      Math.abs(point[0]),
      Math.abs(point[1]),
      Math.abs(point[2]),
    );
  }

  return Math.max(1.2, extent * 1.25);
}

function addAxes(mesh: SpaceMesh, reach: number) {
  const axisMaterial = tone.ink | finish.flat;
  const tipRadius = reach * 0.036;

  addArrow(mesh, axisMaterial, [-reach, 0, 0], [reach, 0, 0], 0.95, tipRadius);
  addArrow(mesh, axisMaterial, [0, -reach, 0], [0, reach, 0], 0.95, tipRadius);
  addArrow(mesh, axisMaterial, [0, 0, -reach], [0, 0, reach], 0.95, tipRadius);
}

function appendAxisLabels(labels: SpaceLabel[], reach: number) {
  const tip = reach * 1.08;
  const candidates: SpaceLabel[] = [
    { at: [tip, 0, 0], text: "x" },
    { at: [0, tip, 0], text: "y" },
    { at: [0, 0, tip], text: "z" },
  ];

  for (const candidate of candidates) {
    const conflicts = labels.some(
      (existing) =>
        existing.text.toLowerCase() === candidate.text ||
        distanceBetween(existing.at, candidate.at) < reach * 0.25,
    );

    if (!conflicts) {
      labels.push(candidate);
    }
  }
}

function collectSegments(
  lines: Float32Array,
  explicit: readonly ExplicitLine[],
  bounds: SpaceBounds,
): SpaceSegment[] {
  const toneMap = new Map<string, SpaceTone>();

  for (const line of explicit) {
    const a = normalizePoint(line.from, bounds);
    const b = normalizePoint(line.to, bounds);

    toneMap.set(segmentKey(a, b), line.tone);
  }

  const result: SpaceSegment[] = [];

  for (let index = 0; index < lines.length; index += span) {
    const from: Point3 = [lines[index], lines[index + 1], lines[index + 2]];
    const to: Point3 = [lines[index + 3], lines[index + 4], lines[index + 5]];
    const weight = lines[index + 6];
    const lineTone = toneMap.get(segmentKey(from, to)) ?? "ink";

    result.push({ from, to, weight, tone: lineTone });
  }

  return result;
}

function segmentKey(a: Point3, b: Point3): string {
  const first = pointKey(a);
  const second = pointKey(b);

  return first < second ? `${first}|${second}` : `${second}|${first}`;
}

function pointKey(point: Point3): string {
  return `${Math.round(point[0] * 1e4)},${Math.round(point[1] * 1e4)},${Math.round(point[2] * 1e4)}`;
}

function orientY([ux, uy, uz]: Point3): Point3 {
  const rx = Math.asin(clamp(uz, -1, 1));
  const cosX = Math.hypot(ux, uy);

  if (cosX <= 1e-6) {
    return [uz >= 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0];
  }

  return [rx, 0, Math.atan2(-ux, uy)];
}

function makeFrame(at: Point, turn: Point, size: Point): Frame {
  const [cx, cy, cz] = turn.map(Math.cos);
  const [sx, sy, sz] = turn.map(Math.sin);
  const rotation = [
    [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz],
    [cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz],
    [-sy, sx * cy, cx * cy],
  ];

  return {
    rows: [
      rotation[0].map((value, axis) => value * size[axis]),
      rotation[1].map((value, axis) => value * size[axis]),
      rotation[2].map((value, axis) => value * size[axis]),
    ],
    offset: at,
  };
}

function applyFrame({ rows, offset }: Frame, point: Point): Point3 {
  return [
    rows[0][0] * point[0] + rows[0][1] * point[1] + rows[0][2] * point[2] + offset[0],
    rows[1][0] * point[0] + rows[1][1] * point[1] + rows[1][2] * point[2] + offset[1],
    rows[2][0] * point[0] + rows[2][1] * point[1] + rows[2][2] * point[2] + offset[2],
  ];
}

function hasFacing(a: Point3, b: Point3, c: Point3): boolean {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const vx = c[0] - a[0];
  const vy = c[1] - a[1];
  const vz = c[2] - a[2];
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;

  return Math.hypot(nx, ny, nz) > 1e-12;
}

function decodeTone(material: number): SpaceTone {
  const code = material & 15;

  for (const name of sceneTones) {
    if (tone[name] === code) {
      return name;
    }
  }

  return "paper";
}

function distanceBetween(a: Point3, b: Point3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function clampInt(value: number, min: number, max: number): number {
  return Math.round(clamp(value, min, max));
}
