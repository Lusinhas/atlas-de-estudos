import { box, type Mesh, type Point, quarter, spot } from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

type Book = {
  at: Point;
  yaw: number;
  size: Point;
  cover: number;
};

type Slab = (color: number, offset: Point, size: Point, lean?: number) => void;

const board = 0.05;
const inset = 0.07;
const spine = 1.5;
const leaf = 0.9;
const backing: Point = [spine + 0.06, 0.04, leaf + 0.04];
const block: Point = [spine, 0.12, leaf - 0.04];

const books: Book[] = [
  { at: [0, 0.17, 0], yaw: 0, size: [2, 0.34, 1.45], cover: tone.blue },
  { at: [0.06, 0.49, 0.04], yaw: 0.18, size: [1.88, 0.3, 1.36], cover: tone.sky },
  { at: [-0.05, 0.76, -0.03], yaw: -0.1, size: [1.92, 0.24, 1.4], cover: tone.navy },
];

export function stack(mesh: Mesh) {
  for (const book of books) {
    closed(slabs(mesh, book.at, book.yaw), book);
  }

  open(slabs(mesh, [0.02, 0.91, 0.02], quarter + 0.08));
}

function closed(slab: Slab, { size: [length, height, width], cover }: Book) {
  const pages: Point = [length - inset * 2, height - board * 2, width - board - inset];
  const middle = (board - inset) / 2;
  const stripe: Point = [pages[0] + 0.01, 0.014, pages[2] + 0.01];
  const ribbon: Point = [length * 0.22, -0.04, width / 2 - inset + 0.01];

  slab(cover, [0, (board - height) / 2, 0], [length, board, width]);
  slab(cover, [0, (height - board) / 2, 0], [length, board, width]);
  slab(cover, [0, 0, (board - width) / 2], [length, height, board]);
  slab(tone.paper, [0, 0, middle], pages);
  slab(tone.line, [0, -0.25 * pages[1], middle], stripe);
  slab(tone.line, [0, 0.25 * pages[1], middle], stripe);
  slab(tone.amber, ribbon, [0.11, height * 0.9, 0.02]);
}

function open(slab: Slab) {
  slab(tone.navy, [0, -0.03, 0], [spine + 0.06, 0.05, 0.16]);

  for (const side of [-1, 1]) {
    half(slab, side);
  }

  slab(tone.amber, [0.45, 0.17, 0], [0.07, 0.3, 0.025]);
  slab(tone.amber, [-spine / 2 - 0.01, -0.07, 0], [0.025, 0.26, 0.09]);
}

function half(slab: Slab, side: number) {
  const tilt = -side * 0.14;
  const top = tilt - side * 0.09;

  slab(tone.blue, [0, -0.02, side * (leaf / 2 + 0.02)], backing, tilt);
  slab(tone.paper, [0, 0.06, side * (leaf / 2 + 0.04)], block, tilt);

  for (const sheet of [1, 2, 3]) {
    const lean = tilt - side * 0.03 * sheet;
    const offset: Point = [
      0,
      0.115 + 0.01 * sheet,
      side * (leaf / 2 + 0.05 - 0.015 * sheet),
    ];
    const size: Point = [spine - 0.03 * sheet, 0.012, leaf - 0.06 - 0.04 * sheet];

    slab(tone.white, offset, size, lean);
  }

  for (let row = 0; row < 4; row++) {
    const depth = side * (0.2 + row * 0.16);

    slab(tone.sky, [-0.36, 0.16, depth], [0.5 - row * 0.05, 0.008, 0.04], top);
    slab(tone.sky, [0.34, 0.16, depth], [0.42 + row * 0.04, 0.008, 0.04], top);
  }
}

function slabs(mesh: Mesh, at: Point, yaw: number): Slab {
  return (color, offset, size, lean = 0) => {
    box(mesh.place(color, spot(at, yaw, lean, offset), [lean, yaw, 0]), ...size);
  };
}
