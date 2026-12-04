export interface Bitmap {
  data: Uint8Array;
  width: number;
  height: number;
}

export function clearRules(rgb: Bitmap): Bitmap {
  const { width, height } = rgb;
  const data = new Uint8Array(width * height);
  const rules = new Uint8Array(data.length);

  for (let i = 0; i < data.length; i++) {
    const r = rgb.data[3 * i] ?? 255;
    const g = rgb.data[3 * i + 1] ?? 255;
    const b = rgb.data[3 * i + 2] ?? 255;
    data[i] = (r + 2 * g + b) / 4 < 195 ? 0 : 255;
  }

  for (let row = 0; row < height; row++) {
    trace(data, rules, row * width, 1, width, width * 0.023);
  }

  for (let col = 0; col < width; col++) {
    trace(data, rules, col, width, height, height * 0.013);
  }

  for (let i = 0; i < rules.length; i++) {
    if (rules[i]) {
      data[i] = 255;
    }
  }

  return { data, width, height };
}

function trace(
  input: Uint8Array,
  rules: Uint8Array,
  offset: number,
  stride: number,
  count: number,
  threshold: number,
) {
  let start = 0;

  for (let i = 0; i <= count; i++) {
    if (i < count && input[offset + i * stride] === 0) {
      continue;
    }

    if (i - start >= threshold) {
      for (let j = start; j < i; j++) {
        rules[offset + j * stride] = 1;
      }
    }

    start = i + 1;
  }
}
