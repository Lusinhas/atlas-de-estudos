import type { Lens } from "~/ui/scene/camera";
import { span } from "~/ui/scene/geometry";
import { lineFragment, lineVertex, pens, plain, strokes } from "~/ui/scene/glsl";
import type { Orbit } from "~/ui/scene/motion";
import { Shader } from "./program";

export type Style = { pen: number; density: number; crossing: number; least: number };

const width = 8;

const corners = [
  [0, 1],
  [0, -1],
  [1, -1],
  [1, -1],
  [0, -1],
  [1, 1],
];

export class Strokes {
  private readonly shader: Shader<(typeof pens)[number]>;
  private readonly buffer: WebGLBuffer | null;
  private count = 0;

  constructor(private readonly gl: WebGLRenderingContext) {
    this.shader = new Shader(gl, [lineVertex, plain(lineFragment)], strokes, pens);
    this.buffer = gl.createBuffer();
  }

  get failed() {
    return this.shader.failed;
  }

  ready(parallel: KHR_parallel_shader_compile | null) {
    return this.shader.ready(parallel);
  }

  load(segments: Float32Array) {
    const data = quads(segments);

    this.count = data.length / width;
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, data, this.gl.STATIC_DRAW);
  }

  paint(ink: Float32Array, lens: Lens, style: Style) {
    const gl = this.gl;
    const line = this.shader.use();

    gl.uniform3fv(line.ink, ink);
    gl.uniformMatrix4fv(line.view, false, lens.view);
    gl.uniform3fv(line.eye, lens.eye);
    gl.uniform2fv(line.viewport, [gl.drawingBufferWidth, gl.drawingBufferHeight]);
    gl.uniform1f(line.pen, style.pen * 0.8);
    gl.uniform1f(line.least, style.least);
  }

  draw(orbit: Orbit) {
    const gl = this.gl;
    const line = this.shader.use(this.buffer, width);

    gl.depthMask(false);

    for (let index = 0; index < orbit.count; index++) {
      gl.uniformMatrix4fv(line.model, false, orbit.matrices[index]);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    }

    gl.depthMask(true);
  }
}

export function quads(segments: Float32Array) {
  const count = segments.length / span;
  const data = new Float32Array(count * corners.length * width);

  for (let segment = 0; segment < count; segment++) {
    const start = segment * span;
    const ends = [
      segments.subarray(start, start + 3),
      segments.subarray(start + 3, start + 6),
    ];

    for (const [index, [end, side]] of corners.entries()) {
      const at = (segment * corners.length + index) * width;

      data.set(ends[end], at);
      data.set(ends[1 - end], at + 3);
      data[at + 6] = side;
      data[at + 7] = segments[start + 6];
    }
  }

  return data;
}
