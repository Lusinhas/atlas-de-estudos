import { stride } from "~/ui/scene/geometry";
import { compose, type Orbit } from "~/ui/scene/motion";
import { tone } from "~/ui/scene/palette";
import { connect, floored, type Inputs, lowest } from "./inputs";
import { link, type Parallel, settled } from "./program";

export type Lens = { view: Float32Array; eye: Float32Array };

export class Pipeline {
  failed: boolean;
  private inputs: Inputs | null = null;
  private count = 0;
  private floor = false;
  private readonly ground = new Float32Array(16);
  private readonly program: WebGLProgram | null;
  private readonly parallel: Parallel;

  constructor(private readonly gl: WebGLRenderingContext) {
    this.parallel = gl.getExtension("KHR_parallel_shader_compile");
    this.program = link(gl);
    this.failed = !this.program;

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 0);
  }

  load(mesh: Float32Array, floor: boolean) {
    const gl = this.gl;
    const base = { tilt: 0, spin: 0, roll: 0, scale: 1, x: 0, y: lowest(mesh), z: 0 };
    const data = floor ? floored(mesh) : mesh;

    this.count = mesh.length / stride;
    this.floor = floor;
    compose(this.ground, base);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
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
    this.inputs = linked ? connect(this.gl, this.program) : null;

    return linked;
  }

  paint(colors: Float32Array, lens: Lens) {
    const { gl, inputs } = this;
    const slot = (index: number) => colors.subarray(index * 3, index * 3 + 3);

    if (!inputs) {
      return;
    }

    gl.uniform3fv(inputs.tones, colors);
    gl.uniform3fv(inputs.ink, slot(tone.ink));
    gl.uniform3fv(inputs.glow, slot(tone.white));
    gl.uniform3fv(inputs.tile, slot(tone.tile));
    gl.uniform3fv(inputs.ground, slot(tone.ground));
    gl.uniformMatrix4fv(inputs.view, false, lens.view);
    gl.uniform3fv(inputs.eye, lens.eye);
  }

  render(orbit: Orbit) {
    const { gl, inputs } = this;

    if (!inputs) {
      return;
    }

    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    if (this.floor) {
      gl.uniform1f(inputs.pattern, 1);
      gl.uniform1f(inputs.shade, 1);
      gl.uniformMatrix4fv(inputs.model, false, this.ground);
      gl.drawArrays(gl.TRIANGLES, this.count, 6);
      gl.uniform1f(inputs.pattern, 0);
    }

    for (let index = 0; index < orbit.count; index++) {
      gl.uniformMatrix4fv(inputs.model, false, orbit.matrices[index]);
      gl.uniform1f(inputs.shade, orbit.shades[index]);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    }
  }
}
