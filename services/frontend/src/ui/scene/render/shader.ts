import { tone } from "~/ui/scene/palette";

const slots = Object.keys(tone).length;

export const attributes = [
  { name: "position", size: 3, offset: 0 },
  { name: "normal", size: 3, offset: 3 },
  { name: "tone", size: 1, offset: 6 },
];

const vertex = `
attribute vec3 position;
attribute vec3 normal;
attribute float tone;
uniform mat4 view;
uniform mat4 model;
uniform vec3 tones[${slots}];
varying vec3 facing;
varying vec3 color;
varying vec3 place;

void main() {
  vec4 world = model * vec4(position, 1.0);
  place = world.xyz;
  facing = (model * vec4(normal, 0.0)).xyz;
  color = tones[int(tone + 0.5)];
  gl_Position = view * world;
}`;

const fragment = `
precision mediump float;
uniform vec3 eye;
uniform vec3 ink;
uniform vec3 glow;
uniform float shade;
varying vec3 facing;
varying vec3 color;
varying vec3 place;

float cell(vec2 p) {
  return mod(2.0 * p.x + 3.0 * p.y, 4.0);
}

void main() {
  vec3 n = normalize(facing);
  vec3 v = normalize(eye - place);
  vec3 key = normalize(vec3(-0.45, 0.6, 0.7));
  vec3 rim = normalize(vec3(0.8, 0.3, -0.6));
  float light = 0.52 + 0.65 * max(dot(n, key), 0.0) + 0.06 * place.y;
  light += 0.35 * max(dot(n, rim), 0.0);
  light += 0.25 * pow(1.0 - max(dot(n, v), 0.0), 3.0);
  light += 0.35 * pow(max(dot(n, normalize(key + v)), 0.0), 20.0);
  vec2 f = floor(mod(gl_FragCoord.xy, 4.0));
  float bayer = (4.0 * cell(mod(f, 2.0)) + cell(floor(f / 2.0))) / 16.0;
  float band = floor(light * shade * 4.0 + 0.5 + (bayer - 0.47) * 0.5) / 4.0;
  vec3 base = mix(ink, color, min(band, 1.0));
  gl_FragColor = vec4(mix(base, glow, clamp(band - 1.0, 0.0, 1.0) * 0.8), 1.0);
}`;

export function link(gl: WebGLRenderingContext) {
  const program = gl.createProgram();

  if (!program) {
    return null;
  }

  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);

    if (shader) {
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
  }

  for (const [index, { name }] of attributes.entries()) {
    gl.bindAttribLocation(program, index, name);
  }

  gl.linkProgram(program);

  return program;
}
