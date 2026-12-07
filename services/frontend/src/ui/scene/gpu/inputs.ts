import { stride } from "~/ui/scene/geometry";
import { attributes } from "./shader";

const names = [
  "model",
  "shade",
  "pattern",
  "view",
  "eye",
  "tones",
  "ink",
  "glow",
  "tile",
  "ground",
] as const;

const reach = 9;

const corners = [
  [-reach, -reach],
  [-reach, reach],
  [reach, reach],
  [-reach, -reach],
  [reach, reach],
  [reach, -reach],
];

export type Inputs = Record<(typeof names)[number], WebGLUniformLocation | null>;

export function connect(gl: WebGLRenderingContext, program: WebGLProgram) {
  gl.useProgram(program);

  for (const [index, { size, offset }] of attributes.entries()) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride * 4, offset * 4);
  }

  const entries = names.map((name) => [name, gl.getUniformLocation(program, name)]);

  return Object.fromEntries(entries) as Inputs;
}

export function floored(mesh: Float32Array) {
  const data = new Float32Array(mesh.length + stride * corners.length);

  data.set(mesh);

  for (const [index, [x, z]] of corners.entries()) {
    data.set([x, 0, z, 0, 1, 0, 0], mesh.length + index * stride);
  }

  return data;
}

export function lowest(mesh: Float32Array) {
  let low = Number.POSITIVE_INFINITY;

  for (let vertex = 1; vertex < mesh.length; vertex += stride) {
    low = Math.min(low, mesh[vertex]);
  }

  return low;
}
