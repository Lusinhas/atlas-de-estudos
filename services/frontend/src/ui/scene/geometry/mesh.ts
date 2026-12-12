import { fit } from "./bounds";
import { features } from "./edges";
import { apply, type Frame, facing, frame, orient, type Point } from "./space";

const origin: Point = [0, 0, 0];
const unit: Point = [1, 1, 1];

export class Mesh {
  private readonly values: number[] = [];
  private readonly strokes: number[] = [];
  private space: Frame = frame(origin, origin, unit);
  private material = 0;
  private start = 0;

  place(material: number, at = origin, turn = origin, size = unit) {
    this.close();
    this.material = material;
    this.space = frame(at, turn, size);

    return this;
  }

  paint(material: number) {
    this.material = material;

    return this;
  }

  triangle(a: Point, b: Point, c: Point) {
    const normal = facing(...this.corners(a, b, c));

    if (normal) {
      this.push(a, normal);
      this.push(b, normal);
      this.push(c, normal);
    }
  }

  quad(a: Point, b: Point, c: Point, d: Point) {
    this.triangle(a, b, c);
    this.triangle(a, c, d);
  }

  smooth(corners: readonly Point[], normals: readonly Point[]) {
    const turned = normals.map((normal) => orient(this.space, normal));
    const face = facing(...this.corners(corners[0], corners[1], corners[2]));
    const order = face && dot(face, turned[0]) < 0 ? [0, 2, 1] : [0, 1, 2];

    if (face) {
      for (const index of order) {
        this.push(corners[index], turned[index]);
      }
    }
  }

  line(from: Point, to: Point, weight = 0.6) {
    this.strokes.push(...apply(this.space, from), ...apply(this.space, to), weight);

    return this;
  }

  build() {
    this.close();

    return fit(Float32Array.from(this.values), Float32Array.from(this.strokes));
  }

  private close() {
    features(this.values, this.start, this.strokes);
    this.start = this.values.length;
  }

  private corners(a: Point, b: Point, c: Point): [Point, Point, Point] {
    return [apply(this.space, a), apply(this.space, b), apply(this.space, c)];
  }

  private push(point: Point, normal: Point) {
    this.values.push(...apply(this.space, point), ...normal, this.material, 0, 0, 0);
  }
}

function dot(a: Point, b: Point) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
