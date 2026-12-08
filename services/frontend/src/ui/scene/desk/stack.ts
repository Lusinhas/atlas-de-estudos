import { type Mesh, type Point, spot } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { box, drum, lathe, leaves, quarter } from "~/ui/scene/solids";

type Book = { at: Point; yaw: number; size: Point; cover: number };

type Slab = (color: number, offset: Point, size: Point, lean?: number) => Mesh;

const board = 0.05;
const inset = 0.06;
const spine = 1.5;
const leaf = 0.9;
const backing: Point = [spine + 0.06, 0.04, leaf + 0.04];
const minor = tone.paper | finish.minor;
const block: Point = [spine, 0.12, leaf - 0.04];

const books: Book[] = [
  { at: [0, 0.17, 0], yaw: 0, size: [2, 0.34, 1.45], cover: tone.wash },
  { at: [0.06, 0.49, 0.04], yaw: 0.18, size: [1.88, 0.3, 1.36], cover: tone.tint },
  { at: [-0.05, 0.76, -0.03], yaw: -0.1, size: [1.92, 0.24, 1.4], cover: tone.paper },
];

export function stack(mesh: Mesh) {
  for (const book of books) {
    closed(mesh, slabs(mesh, book.at, book.yaw), book);
  }

  open(slabs(mesh, [0.02, 0.91, 0.02], quarter + 0.08));
}

function closed(mesh: Mesh, slab: Slab, book: Book) {
  const { at, yaw, size, cover } = book;
  const [length, height, width] = size;
  const middle = (0.02 - inset) / 2;

  slab(cover, [0, (board - height) / 2, 0], [length, board, width]);
  slab(cover, [0, (height - board) / 2, 0], [length, board, width]);
  slab(
    tone.wash | finish.minor,
    [length * 0.22, -0.02, width / 2 - inset + 0.012],
    [0.1, height * 0.86, 0.014],
  );
  mesh.place(minor, spot(at, yaw, 0, [0, 0, middle]), [0, yaw, 0]);
  leaves(mesh, length - inset * 2, height - board * 2, width - inset - 0.02);
  mesh.place(
    cover,
    spot(at, yaw, 0, [0, 0, 0.02 - width / 2]),
    [0, yaw, 0],
    [1, 1, 0.45],
  );
  lathe(mesh, drum((length - 0.05) / 2, height / 2), 10, Math.PI, Math.PI, 0);
}

function open(slab: Slab) {
  slab(tone.wash, [0, -0.03, 0], [spine + 0.06, 0.05, 0.16]);

  for (const side of [-1, 1]) {
    half(slab, side);
  }
}

function half(slab: Slab, side: number) {
  const tilt = -side * 0.14;
  const reach = side * (leaf / 2);
  const [x, y, z] = [block[0] / 2, block[1] / 2, block[2] / 2];
  const pages = slab(tone.paper, [0, 0.06, reach + side * 0.04], block, tilt);

  for (const share of [-0.3, 0.05, 0.35]) {
    pages.line([-x, share * y * 2, side * z], [x, share * y * 2, side * z]);
  }

  slab(tone.wash, [0, -0.02, reach + side * 0.02], backing, tilt);

  for (const sheet of [1, 2, 3]) {
    const lean = tilt - side * 0.03 * sheet;
    const offset: Point = [
      0,
      0.115 + 0.01 * sheet,
      reach + side * (0.05 - 0.015 * sheet),
    ];
    const size: Point = [spine - 0.03 * sheet, 0.012, leaf - 0.06 - 0.04 * sheet];

    slab(minor, offset, size, lean);
  }
}

function slabs(mesh: Mesh, at: Point, yaw: number): Slab {
  return (color, offset, size, lean = 0) => {
    const part = mesh.place(color, spot(at, yaw, lean, offset), [lean, yaw, 0]);

    box(part, ...size);

    return part;
  };
}
