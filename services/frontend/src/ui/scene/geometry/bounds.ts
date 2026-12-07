export const stride = 7;

export function fit(data: Float32Array) {
  const center = middle(data);
  let radius = 0;

  for (let vertex = 0; vertex < data.length; vertex += stride) {
    const offset = [0, 1, 2].map((axis) => data[vertex + axis] - center[axis]);

    radius = Math.max(radius, Math.hypot(...offset));
  }

  for (let vertex = 0; vertex < data.length; vertex += stride) {
    for (let axis = 0; axis < 3; axis++) {
      data[vertex + axis] = (data[vertex + axis] - center[axis]) / radius;
    }
  }

  return data;
}

function middle(data: Float32Array) {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];

  for (let vertex = 0; vertex < data.length; vertex += stride) {
    for (let axis = 0; axis < 3; axis++) {
      low[axis] = Math.min(low[axis], data[vertex + axis]);
      high[axis] = Math.max(high[axis], data[vertex + axis]);
    }
  }

  return low.map((value, axis) => (value + high[axis]) / 2);
}
