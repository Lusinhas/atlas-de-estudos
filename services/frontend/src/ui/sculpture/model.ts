import {
  Box3,
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { dither } from "./display";

export type StudyKind = "books" | "notebook" | "practice" | "shelf";

const palette = {
  navy: 0x172b63,
  cobalt: 0x3057dd,
  royal: 0x5678ef,
  indigo: 0x39589c,
  ice: 0x9be7fb,
  blue: 0x7195ba,
  paper: 0xfff4d9,
  page: 0xd7e5ed,
  gold: 0xf2c176,
  brass: 0xa26843,
};

type Point = [number, number, number];
type Tone = keyof typeof palette;
type Block = [tone: Tone, center: Point, size: Point];

export function sculpture(kind: StudyKind): Group {
  const model = { books, notebook, practice, shelf }[kind]();
  const bounds = new Box3().setFromObject(model);
  const size = bounds.getSize(new Vector3());
  const display = new Group();

  model.position.copy(bounds.getCenter(new Vector3()).negate());
  display.add(model);
  display.scale.setScalar(Math.min(1, 3.8 / Math.max(size.x, size.y, size.z)));
  return display;
}

function shelf() {
  const model = new Group();
  const frame: Block[] = [
    ["navy", [0, -1.39, 0], [3.21, 0.19, 1.29]],
    ["cobalt", [0, 1.36, 0], [3.21, 0.19, 1.29]],
    ["royal", [0, -0.08, 0], [3.14, 0.12, 1.24]],
    ["navy", [-1.51, 0, 0], [0.17, 2.76, 1.29]],
    ["cobalt", [1.51, 0, 0], [0.17, 2.76, 1.29]],
    ["blue", [0, 0.02, -0.59], [2.95, 2.61, 0.1]],
    ["ice", [0, 1.37, 0.65], [2.73, 0.058, 0.038]],
  ];

  model.add(voxels(frame));
  for (const [index, tone] of (["ice", "royal", "gold", "cobalt"] as const).entries()) {
    const book = volume(0.92 + 0.1 * index, 0.97, 0, 0, tone);
    book.rotation.z = Math.PI / 2;
    book.position.set(-0.87 + 0.51 * index, 0.51 + 0.05 * index, 0.08);
    model.add(book);
  }

  model.add(volume(2.65, 0.97, -1.01, -0.02, "royal"));
  model.add(volume(2.39, 0.91, -0.57, 0.07, "cobalt"));
  return model;
}

function books() {
  const model = new Group();

  model.add(volume(2.95, 1.94, -0.68, -0.13, "cobalt"));
  model.add(volume(2.66, 1.79, -0.18, 0.18, "royal"));
  model.add(openBook());
  model.add(
    voxels([
      ["ice", [-1.66, 0.48, 0.39], [0.13, 0.13, 0.13]],
      ["ice", [1.68, 1.19, -0.24], [0.14, 0.14, 0.14]],
      ["gold", [1.46, 1.42, -0.24], [0.08, 0.08, 0.08]],
    ]),
  );
  return model;
}

function volume(width: number, depth: number, y: number, angle: number, cover: Tone) {
  const edge = -width / 2;
  const front = depth / 2;
  const book = voxels([
    ["navy", [0, -0.2, 0], [width, 0.11, depth]],
    ["page", [0.05, -0.01, 0], [width - 0.2, 0.29, depth - 0.12]],
    [cover, [0, 0.16, 0], [width, 0.11, depth]],
    [cover, [edge + 0.08, -0.01, 0], [0.17, 0.42, depth]],
    ["ice", [edge + 0.04, 0.14, 0], [0.1, 0.05, depth - 0.16]],
    ["blue", [0.12, 0.01, front - 0.05], [width - 0.42, 0.025, 0.03]],
    ["blue", [0.12, -0.08, -front + 0.05], [width - 0.42, 0.023, 0.03]],
    ["gold", [width * 0.3, -0.1, front - 0.012], [0.15, 0.18, 0.08]],
  ]);

  book.position.y = y;
  book.rotation.y = angle;
  return book;
}

function openBook() {
  const parts: Block[] = [
    ["navy", [0, 0.55, 0], [3.21, 0.14, 1.88]],
    ["cobalt", [0, 0.62, 0], [3.31, 0.09, 1.96]],
    ["royal", [0, 0.67, 0], [0.16, 0.18, 1.96]],
    ["gold", [0, 0.76, 0.48], [0.075, 0.046, 0.91]],
    ["gold", [0, 0.63, 1.01], [0.075, 0.23, 0.12]],
  ];

  for (const side of [-1, 1]) {
    for (const [column, rise] of [0, 0.08, 0.19, 0.26, 0.2].entries()) {
      const x = side * (0.235 + column * 0.31);
      const depth = 1.73 - 0.026 * column;

      parts.push(["page", [x, 0.72 + rise / 2, 0], [0.31, 0.13 + rise, depth]]);
      parts.push(["paper", [x, 0.8 + rise, 0], [0.31, 0.07, depth]]);
      if (column > 0 && column < 4) {
        addPrint(parts, x, rise, column);
      }
    }
  }

  return voxels(parts);
}

function addPrint(parts: Block[], x: number, rise: number, column: number) {
  for (const z of [-0.42, -0.16, 0.1, 0.36]) {
    const width = z === 0.36 && column === 3 ? 0.19 : 0.28;

    parts.push(["blue", [x, 0.841 + rise, z], [width, 0.013, 0.045]]);
  }
}

function notebook() {
  const model = new Group();
  const cover: Block[] = [
    ["navy", [-0.28, 0.02, -0.23], [2.04, 2.75, 0.14]],
    ["page", [-0.23, 0.02, 0], [1.88, 2.59, 0.38]],
    ["indigo", [-0.28, 0.02, 0.24], [2.04, 2.75, 0.15]],
    ["royal", [-0.28, 1.31, 0.28], [1.86, 0.11, 0.12]],
    ["navy", [-0.91, 0.02, 0.335], [0.3, 2.54, 0.065]],
    ["paper", [-0.16, 0.58, 0.35], [1.02, 0.44, 0.079]],
    ["blue", [-0.19, 0.645, 0.395], [0.59, 0.048, 0.027]],
    ["blue", [-0.27, 0.505, 0.395], [0.43, 0.042, 0.027]],
    ["ice", [0.53, -1.07, 0.327], [0.14, 0.12, 0.044]],
    ["royal", [0.4, -1.07, 0.327], [0.12, 0.12, 0.044]],
    ["gold", [0.38, -1.35, 0.03], [0.16, 0.36, 0.09]],
  ];

  binding(cover);
  model.add(voxels(cover), pencil());
  model.rotation.set(0.16, -0.14, -0.18);
  return model;
}

function binding(parts: Block[]) {
  for (const y of [-0.91, -0.47, -0.03, 0.41, 0.85]) {
    parts.push(["navy", [-1.05, y, 0.372], [0.23, 0.19, 0.06]]);
    parts.push(["ice", [-1.24, y, 0.28], [0.36, 0.085, 0.1]]);
    parts.push(["blue", [-1.39, y, -0.008], [0.09, 0.085, 0.65]]);
    parts.push(["ice", [-1.24, y, -0.31], [0.36, 0.085, 0.09]]);
  }
}

function pencil() {
  const pen = voxels([
    ["gold", [0, -0.05, 0], [0.23, 1.72, 0.24]],
    ["brass", [-0.088, -0.05, 0.066], [0.065, 1.69, 0.13]],
    ["paper", [0.06, -0.05, 0.114], [0.058, 1.62, 0.04]],
    ["blue", [0, 0.87, 0], [0.25, 0.19, 0.26]],
    ["ice", [0, 1.02, 0], [0.23, 0.18, 0.24]],
    ["paper", [0, -0.99, 0], [0.17, 0.2, 0.17]],
    ["brass", [0, -1.105, 0], [0.11, 0.09, 0.11]],
    ["navy", [0, -1.175, 0], [0.068, 0.09, 0.068]],
  ]);

  pen.position.set(1.16, -0.1, 0.53);
  pen.rotation.z = -0.3;
  return pen;
}

function practice() {
  const model = new Group();
  const rear: Block[] = [
    ["navy", [-0.31, -0.03, -0.37], [2.21, 2.87, 0.21]],
    ["royal", [-0.31, -0.03, -0.49], [2.05, 2.71, 0.09]],
    ["ice", [-0.32, 0.75, -0.553], [1.34, 0.14, 0.05]],
    ["cobalt", [0.18, -0.13, -0.14], [2.08, 2.76, 0.15]],
    ["page", [0.26, -0.041, -0.015], [2.04, 2.64, 0.17]],
    ["navy", [-0.395, -0.51, -0.556], [1.08, 0.82, 0.076]],
  ];

  checkmark(rear, -0.619, -1);
  const back = voxels(rear);
  back.rotation.z = 0.18;
  model.add(back, worksheet());
  model.rotation.set(0.12, 0.12, -0.1);
  return model;
}

function worksheet() {
  const parts: Block[] = [
    ["paper", [0, -0.18, 0.16], [2.06, 2.36, 0.16]],
    ["paper", [-0.18, 1.13, 0.16], [1.7, 0.28, 0.16]],
    ["paper", [-0.33, 1.35, 0.16], [1.4, 0.16, 0.16]],
    ["ice", [0.78, 1.251, 0.24], [0.28, 0.065, 0.09]],
    ["cobalt", [-0.34, 0.83, 0.249], [0.92, 0.13, 0.045]],
    ["blue", [-0.41, 0.55, 0.247], [0.79, 0.07, 0.039]],
    ["blue", [-0.41, 0.33, 0.247], [0.79, 0.07, 0.039]],
    ["blue", [-0.53, 0.11, 0.247], [0.55, 0.07, 0.039]],
    ["navy", [0.39, -0.51, 0.309], [1.08, 0.82, 0.17]],
    ["cobalt", [0.39, -0.51, 0.405], [1.014, 0.75, 0.066]],
  ];

  checkmark(parts, 0.467, 1);
  return voxels(parts);
}

function checkmark(parts: Block[], z: number, direction: 1 | -1) {
  const pixels = [
    [6, 4],
    [5, 3],
    [4, 2],
    [3, 1],
    [2, 0],
    [1, 1],
    [0, 2],
  ];

  for (const [x, y] of pixels) {
    parts.push([
      "ice",
      [direction * (0.08 + x * 0.105), -0.72 + y * 0.102, z],
      [0.13, 0.13, 0.09],
    ]);
  }
}

function voxels(parts: Block[]) {
  const geometry = new BoxGeometry();
  const surface = new MeshStandardMaterial({ roughness: 0.82, metalness: 0.03 });
  surface.onBeforeCompile = (shader) => {
    shader.fragmentShader = dither(shader.fragmentShader);
  };
  const mesh = new InstancedMesh(geometry, surface, parts.length);
  const stamp = new Object3D();
  const color = new Color();

  for (const [index, [tone, center, size]] of parts.entries()) {
    stamp.position.set(...center);
    stamp.scale.set(...size);
    stamp.updateMatrix();
    mesh.setMatrixAt(index, stamp.matrix);
    mesh.setColorAt(index, color.setHex(palette[tone]));
  }

  return mesh;
}
