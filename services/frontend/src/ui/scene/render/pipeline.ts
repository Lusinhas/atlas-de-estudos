import { stride } from "~/ui/scene/geometry";
import type { Orbit } from "~/ui/scene/motion";
import { connect, type Inputs, upload } from "./inputs";
import { link } from "./shader";

type Parallel = KHR_parallel_shader_compile | null;

export class Pipeline {
  failed: boolean;
  private inputs: Inputs | null = null;
  private readonly program: WebGLProgram | null;
  private readonly parallel: Parallel;
  private readonly count: number;

  constructor(
    private readonly gl: WebGLRenderingContext,
    mesh: Float32Array,
    private readonly colors: Float32Array,
  ) {
    this.parallel = gl.getExtension("KHR_parallel_shader_compile");
    this.program = link(gl);
    this.failed = !this.program;
    this.count = mesh.length / stride;

    upload(gl, mesh);
  }

  ready() {
    if (this.inputs || this.failed || !this.program) {
      return this.inputs !== null;
    }

    const linked = settled(this.gl, this.program, this.parallel);

    if (linked === undefined) {
      return false;
    }

    this.failed = !linked;
    this.inputs = linked ? connect(this.gl, this.program, this.colors) : null;

    return linked;
  }

  render(orbit: Orbit) {
    const { gl, inputs } = this;

    if (!inputs) {
      return;
    }

    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    for (let index = 0; index < orbit.count; index++) {
      gl.uniformMatrix4fv(inputs.model, false, orbit.matrices[index]);
      gl.uniform1f(inputs.shade, orbit.shades[index]);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    }
  }
}

function settled(gl: WebGLRenderingContext, program: WebGLProgram, parallel: Parallel) {
  if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    return undefined;
  }

  return gl.getProgramParameter(program, gl.LINK_STATUS) === true;
}
