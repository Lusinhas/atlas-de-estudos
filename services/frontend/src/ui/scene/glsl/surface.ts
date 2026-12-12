export const key = [-0.45, 0.85, 0.27] as const;

export const surface = `
uniform vec3 ink;
uniform float density;
uniform float crossing;
uniform float shade;
uniform float mode;
uniform float strength;
uniform float glyph;
varying vec3 vLocal;
varying vec3 vFacing;
varying vec3 vNormal;
varying vec3 vPlace;
varying vec3 vColor;
varying float vFinish;
varying float vAccent;

const vec3 KEY = vec3(${key.join(", ")});
const vec3 FILL = vec3(0.62, 0.18, 0.76);

float spread(float value) {
#ifdef DERIVATIVES
  return max(fwidth(value), 0.0001);
#else
  return 0.08;
#endif
}

float stripe(float value, float width) {
  float blur = spread(value);
  float gap = abs(fract(value + 0.5) - 0.5);
  float line = 1.0 - smoothstep(width - blur * 0.7, width + blur * 0.7, gap);

  return mix(line, width * 2.0, smoothstep(0.32, 0.5, blur));
}

float below(float edge, float value) {
  float blur = spread(value);

  return 1.0 - smoothstep(edge - blur, edge + blur, value);
}

vec2 plane(vec3 point, vec3 normal) {
  vec3 size = abs(normal);

  if (size.x > size.y && size.x > size.z) {
    return point.yz;
  }

  return size.y > size.z ? point.xz : point.xy;
}

vec3 fill() {
  vec3 n = normalize(vNormal);
  float light = 0.85 * max(dot(n, KEY), 0.0) + 0.3 * max(dot(n, FILL), 0.0);
  vec2 uv = plane(vLocal, vFacing) * density;
  float middle = below(0.5, light);
  float dark = below(0.22, light);
  float lines = stripe(uv.x + uv.y, 0.1) * mix(dark, middle, crossing);
  float hatch = max(lines, stripe((uv.x - uv.y) * 0.8, 0.09) * dark * crossing);
  vec3 base = vColor * mix(1.0, 0.95, middle) * mix(1.0, 0.92, dark);

  return vFinish > 0.5 ? vColor : mix(base, ink, hatch * 0.9);
}

vec4 ground() {
  float reach = length(vLocal.xz);
  float inside = 1.0 - smoothstep(0.7, 0.76, reach + 0.06 * sin(vLocal.x * 9.0));
  float lines = stripe((vPlace.x - vPlace.z) * density * 0.5, 0.1);
  float alpha = lines * inside * strength * 0.7;

  return vec4(ink * alpha, alpha);
}

void main() {
  if (mode > 1.5) {
    gl_FragColor = vec4(ink, 1.0);
  } else if (mode > 0.5) {
    gl_FragColor = ground();
  } else if (glyph > 0.5) {
    gl_FragColor = vec4(ink, 1.0) * vAccent * 0.2;
  } else {
    gl_FragColor = vec4(mix(ink, fill(), shade), 1.0);
  }
}`;
