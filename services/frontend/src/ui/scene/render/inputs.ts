import { stride } from "~/ui/scene/geometry";
import { camera } from "~/ui/scene/motion";
import { tone } from "~/ui/scene/palette";
import { attributes } from "./shader";

export type Inputs = {
  model: WebGLUniformLocation | null;
  shade: WebGLUniformLocation | null;
};

export function upload(gl: WebGLRenderingContext, mesh: Float32Array) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);
}

export function connect(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  colors: Float32Array,
): Inputs {
  const { view, eye } = camera();
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const slot = (index: number) => colors.subarray(index * 3, index * 3 + 3);

  gl.useProgram(program);

  for (const [index, { size, offset }] of attributes.entries()) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride * 4, offset * 4);
  }

  gl.uniformMatrix4fv(uniform("view"), false, view);
  gl.uniform3fv(uniform("tones"), colors);
  gl.uniform3fv(uniform("eye"), eye);
  gl.uniform3fv(uniform("ink"), slot(tone.ink));
  gl.uniform3fv(uniform("glow"), slot(tone.white));

  return { model: uniform("model"), shade: uniform("shade") };
}
