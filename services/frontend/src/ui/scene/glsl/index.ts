import { surface } from "./surface";

export { lineFragment, lineVertex, pens, strokes } from "./stroke";
export { key } from "./surface";
export { attributes, uniforms, vertex } from "./vertex";

const precision = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

export function fragment(gl: WebGLRenderingContext) {
  const extension = gl.getExtension("OES_standard_derivatives")
    ? "#extension GL_OES_standard_derivatives : enable\n#define DERIVATIVES\n"
    : "";

  return `${extension}${precision}${surface}`;
}

export function plain(source: string) {
  return `${precision}${source}`;
}
