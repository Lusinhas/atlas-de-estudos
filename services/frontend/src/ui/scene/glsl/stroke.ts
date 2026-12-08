export const strokes = [
  { name: "position", size: 3, offset: 0 },
  { name: "other", size: 3, offset: 3 },
  { name: "side", size: 1, offset: 6 },
  { name: "weight", size: 1, offset: 7 },
];

export const pens = [
  "model",
  "view",
  "eye",
  "viewport",
  "pen",
  "least",
  "ink",
] as const;

export const lineVertex = `
attribute vec3 position;
attribute vec3 other;
attribute float side;
attribute float weight;
uniform mat4 view;
uniform mat4 model;
uniform vec3 eye;
uniform vec2 viewport;
uniform float pen;
uniform float least;

vec4 project(vec3 point) {
  vec3 world = (model * vec4(point, 1.0)).xyz;

  return view * vec4(world + normalize(eye - world) * 0.014, 1.0);
}

void main() {
  vec4 here = project(position);
  vec4 there = project(other);
  vec2 run = (there.xy / there.w - here.xy / here.w) * viewport;
  vec2 along = normalize(run + vec2(0.0001, 0.0));
  vec2 across = vec2(-along.y, along.x);
  float width = pen * weight * step(least, weight);
  vec2 push = (across * side - along * 0.5) * width / viewport;

  here.xy += push * here.w;
  gl_Position = here;
}`;

export const lineFragment = `
uniform vec3 ink;

void main() {
  gl_FragColor = vec4(ink, 1.0);
}`;
