import type { Lens } from "~/ui/scene/camera";
import { type Contact, plane } from "~/ui/scene/floor";
import { stride } from "~/ui/scene/geometry";
import { attributes, fragment, uniforms, vertex } from "~/ui/scene/glsl";
import type { Orbit } from "~/ui/scene/motion";
import type { Style } from "~/ui/scene/pen";
import { Shader } from "./program";

type Inputs = ReturnType<Shader<(typeof uniforms)[number]>["use"]>;

export class Bodies {
  private readonly shader: Shader<(typeof uniforms)[number]>;
  private readonly buffer: WebGLBuffer | null;
  private count = 0;
  private glyph = false;
  private contact: Contact | null = null;

  constructor(private readonly gl: WebGLRenderingContext) {
    this.shader = new Shader(gl, [vertex, fragment(gl)], attributes, uniforms);
    this.buffer = gl.createBuffer();
  }

  get failed() {
    return this.shader.failed;
  }

  ready(parallel: KHR_parallel_shader_compile | null) {
    return this.shader.ready(parallel);
  }

  load(surface: Float32Array, contact: Contact) {
    this.count = surface.length / stride;
    this.contact = contact;
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, plane(surface), this.gl.STATIC_DRAW);
  }

  paint(colors: Float32Array, ink: Float32Array, lens: Lens, style: Style) {
    const gl = this.gl;
    const fill = this.shader.use();

    gl.uniform3fv(fill.tones, colors);
    gl.uniform3fv(fill.ink, ink);
    gl.uniformMatrix4fv(fill.view, false, lens.view);
    gl.uniform2fv(fill.viewport, [gl.drawingBufferWidth, gl.drawingBufferHeight]);
    gl.polygonOffset(style.pen * 2, 8);

    for (const name of ["pen", "density", "crossing", "glyph"] as const) {
      gl.uniform1f(fill[name], style[name]);
    }

    this.glyph = style.glyph > 0;
  }

  draw(orbit: Orbit) {
    const gl = this.gl;
    const fill = this.shader.use(this.buffer, stride);

    this.ground(fill);
    gl.enable(gl.CULL_FACE);
    gl[this.glyph ? "enable" : "disable"](gl.STENCIL_TEST);
    gl.stencilOp(gl.KEEP, gl.REPLACE, gl.REPLACE);

    for (const [mode, face, test, mark] of [
      [0, gl.BACK, gl.ALWAYS, 1],
      [2, gl.FRONT, gl.EQUAL, 0],
    ]) {
      gl.cullFace(face);
      gl.stencilFunc(test, mark, 0xff);
      gl.uniform1f(fill.mode, mode);
      gl[mode ? "enable" : "disable"](gl.POLYGON_OFFSET_FILL);
      this.copies(fill, orbit);
    }

    gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.disable(gl.CULL_FACE);
  }

  private copies(fill: Inputs, orbit: Orbit) {
    for (let index = 0; index < orbit.count; index++) {
      this.gl.uniformMatrix4fv(fill.model, false, orbit.matrices[index]);
      this.gl.uniform1f(fill.shade, orbit.shades[index]);
      this.gl.drawArrays(this.gl.TRIANGLES, 0, this.count);
    }
  }

  private ground(fill: Inputs) {
    const { gl, contact } = this;

    if (contact?.strength) {
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.uniform1f(fill.mode, 1);
      gl.uniform1f(fill.strength, contact.strength);
      gl.uniformMatrix4fv(fill.model, false, contact.matrix);
      gl.drawArrays(gl.TRIANGLES, this.count, 6);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
  }
}
