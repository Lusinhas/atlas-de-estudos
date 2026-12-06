export const resolution = 96;

export function dither(source: string) {
  const shader = `
    vec2 tile = mod(floor(gl_FragCoord.xy), 4.0);
    vec2 a = mod(tile, 2.0);
    vec2 b = floor(tile / 2.0);
    float fine = 2.0 * a.x + 3.0 * a.y - 4.0 * a.x * a.y;
    float coarse = 2.0 * b.x + 3.0 * b.y - 4.0 * b.x * b.y;
    float threshold = (fine * 4.0 + coarse + 0.5) / 16.0;
    vec3 levels = vec3(10.0, 11.0, 12.0);
    gl_FragColor.rgb = floor(gl_FragColor.rgb * levels + threshold) / levels;
  `;

  return source.replace("#include <dithering_fragment>", shader);
}
