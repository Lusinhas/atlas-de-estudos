const precision = 2 ** 22;

function sinc(value: number) {
  const radians = value * Math.PI;

  return radians === 0 ? 1 : Math.sin(radians) / radians;
}

function support(column: number, ratio: number, width: number) {
  const scale = Math.max(1, ratio);
  const center = (column + 0.5) * ratio;
  const start = Math.max(0, Math.floor(center - 3 * scale + 0.5));
  const end = Math.min(width, Math.floor(center + 3 * scale + 0.5));
  const samples = Array.from({ length: end - start }, (_, index) => {
    const distance = (start + index + 0.5 - center) / scale;

    return sinc(distance) * sinc(distance / 3);
  });
  const total = samples.reduce((sum, value) => sum + value, 0);
  const weights = samples.map((value) => Math.round((precision * value) / total));

  return { start, weights };
}

export function resizeColumns(
  source: Uint8Array,
  width: number,
  height: number,
  columns: number,
) {
  const rotated = new Uint8Array(columns * height * 4);

  for (let x = 0; x < columns; x++) {
    const { start, weights } = support(x, width / columns, width);

    for (let y = 0; y < height; y++) {
      for (let channel = 0; channel < 4; channel++) {
        const from = (y * width + start) * 4 + channel;
        let sum = 0;

        for (let i = 0; i < weights.length; i++) {
          sum += source[from + i * 4] * weights[i];
        }

        const value = Math.round(sum / precision);
        rotated[(x * height + y) * 4 + channel] = Math.max(0, Math.min(255, value));
      }
    }
  }

  return rotated;
}
