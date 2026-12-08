import { tone } from "~/ui/scene/palette";

const slots = Object.keys(tone).length;

export const attributes = [
  { name: "position", size: 3, offset: 0 },
  { name: "normal", size: 3, offset: 3 },
  { name: "material", size: 1, offset: 6 },
  { name: "outline", size: 3, offset: 7 },
];

export const uniforms = [
  "model",
  "view",
  "viewport",
  "pen",
  "mode",
  "tones",
  "ink",
  "density",
  "crossing",
  "shade",
  "strength",
  "glyph",
] as const;

export const vertex = `
attribute vec3 position;
attribute vec3 normal;
attribute float material;
attribute vec3 outline;
uniform mat4 view;
uniform mat4 model;
uniform vec2 viewport;
uniform float pen;
uniform float mode;
uniform vec3 tones[${slots}];
varying vec3 vLocal;
varying vec3 vFacing;
varying vec3 vNormal;
varying vec3 vPlace;
varying vec3 vColor;
varying float vFinish;
varying float vAccent;

void main() {
  vec4 world = model * vec4(position, 1.0);
  vec4 clip = view * world;
  float code = material + 0.5;
  float flags = floor(code / 16.0);
  float slot = code - flags * 16.0;

  if (mode > 1.5) {
    vec4 bend = view * vec4((model * vec4(outline, 0.0)).xyz, 0.0);
    vec2 push = normalize(bend.xy * viewport + vec2(0.0001, 0.0)) / viewport;

    clip.xy += push * pen * 2.0 * clip.w;
  }

  vLocal = position;
  vFacing = normal;
  vNormal = (model * vec4(normal, 0.0)).xyz;
  vPlace = world.xyz;
  vColor = tones[int(slot)];
  vFinish = mod(flags, 2.0);
  vAccent = step(3.0, slot) * step(slot, 4.0);
  gl_Position = clip;
}`;
