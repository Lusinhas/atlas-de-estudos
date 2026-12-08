export type Layout = readonly { name: string; size: number; offset: number }[];

type Sources = readonly [vertex: string, fragment: string];

export class Shader<Name extends string> {
  failed: boolean;
  private inputs: Record<Name, WebGLUniformLocation | null> | null = null;
  private readonly program: WebGLProgram | null;

  constructor(
    private readonly gl: WebGLRenderingContext,
    sources: Sources,
    private readonly layout: Layout,
    private readonly names: readonly Name[],
  ) {
    this.program = gl.createProgram();
    this.failed = !this.program;

    if (this.program) {
      link(gl, this.program, sources, layout);
    }
  }

  ready(parallel: KHR_parallel_shader_compile | null) {
    const { gl, program } = this;

    if (this.inputs || this.failed || !program) {
      return this.inputs !== null;
    }

    if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
      return false;
    }

    this.failed = gl.getProgramParameter(program, gl.LINK_STATUS) !== true;
    this.inputs = this.failed
      ? null
      : (Object.fromEntries(
          this.names.map((name) => [name, gl.getUniformLocation(program, name)]),
        ) as Record<Name, WebGLUniformLocation | null>);

    return !this.failed;
  }

  use(buffer?: WebGLBuffer | null, stride = 0) {
    const gl = this.gl;

    gl.useProgram(this.program);

    if (buffer !== undefined) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

      for (const [index, { size, offset }] of this.layout.entries()) {
        gl.enableVertexAttribArray(index);
        gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride * 4, offset * 4);
      }
    }

    return this.inputs as Record<Name, WebGLUniformLocation | null>;
  }
}

function link(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  sources: Sources,
  layout: Layout,
) {
  const kinds = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER];

  for (const [index, kind] of kinds.entries()) {
    const shader = gl.createShader(kind);

    if (shader) {
      gl.shaderSource(shader, sources[index]);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
  }

  for (const [index, { name }] of layout.entries()) {
    gl.bindAttribLocation(program, index, name);
  }

  gl.linkProgram(program);
}
