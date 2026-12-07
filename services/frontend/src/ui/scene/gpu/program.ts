import { attributes, fragment, vertex } from "./shader";

export type Parallel = KHR_parallel_shader_compile | null;

const options: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  depth: true,
  stencil: false,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: "low-power",
};

export function context(canvas: HTMLCanvasElement) {
  return canvas.getContext("webgl", options);
}

export function link(gl: WebGLRenderingContext) {
  const program = gl.createProgram();

  if (!program) {
    return null;
  }

  attach(gl, program, gl.VERTEX_SHADER, vertex);
  attach(gl, program, gl.FRAGMENT_SHADER, fragment);

  for (const [index, { name }] of attributes.entries()) {
    gl.bindAttribLocation(program, index, name);
  }

  gl.linkProgram(program);

  return program;
}

export function settled(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  parallel: Parallel,
) {
  if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    return undefined;
  }

  return gl.getProgramParameter(program, gl.LINK_STATUS) === true;
}

function attach(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  kind: number,
  source: string,
) {
  const shader = gl.createShader(kind);

  if (shader) {
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
}
