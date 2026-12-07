export type Pose = {
  tilt: number;
  spin: number;
  roll: number;
  scale: number;
  x: number;
  y: number;
  z: number;
};

export function compose(out: Float32Array, pose: Pose) {
  const { tilt, spin, roll, scale } = pose;
  const ct = Math.cos(tilt);
  const cs = Math.cos(spin);
  const cr = Math.cos(roll);
  const st = Math.sin(tilt);
  const ss = Math.sin(spin);
  const sr = Math.sin(roll);

  out[0] = (cr * cs - sr * st * ss) * scale;
  out[1] = (sr * cs + cr * st * ss) * scale;
  out[2] = -ct * ss * scale;
  out[4] = -sr * ct * scale;
  out[5] = cr * ct * scale;
  out[6] = st * scale;
  out[8] = (cr * ss + sr * st * cs) * scale;
  out[9] = (sr * ss - cr * st * cs) * scale;
  out[10] = ct * cs * scale;
  out[12] = pose.x;
  out[13] = pose.y;
  out[14] = pose.z;
  out[15] = 1;

  return out;
}

export function perspective(out: Float32Array, angle: number, aspect: number) {
  const focal = 1 / Math.tan(angle / 2);
  const near = 0.5;
  const far = 40;
  const range = 1 / (near - far);

  out.fill(0);
  out[0] = focal / aspect;
  out[5] = focal;
  out[10] = (far + near) * range;
  out[11] = -1;
  out[14] = 2 * far * near * range;

  return out;
}

export function multiply(out: Float32Array, a: Float32Array, b: Float32Array) {
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;

      for (let index = 0; index < 4; index++) {
        sum += a[index * 4 + row] * b[column * 4 + index];
      }

      out[column * 4 + row] = sum;
    }
  }

  return out;
}
