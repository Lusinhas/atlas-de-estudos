import { compose, type Pose } from "./matrix";
import type { Rig } from "./rig";

const satellites = [
  { radius: 1.4, speed: 0.3, lift: 0.64, size: 0.27, phase: 0.3 },
  { radius: 1.34, speed: 0.36, lift: -0.62, size: 0.24, phase: 1.9 },
  { radius: 1.46, speed: 0.33, lift: 0.46, size: 0.22, phase: 3.4 },
  { radius: 1.38, speed: 0.39, lift: -0.4, size: 0.25, phase: 5.5 },
];

export class Orbit {
  readonly count: number;
  readonly shades: Float32Array;
  readonly matrices: Float32Array[] = [];
  private readonly pose: Pose = {
    tilt: 0,
    spin: 0,
    roll: 0,
    scale: 1,
    x: 0,
    y: 0,
    z: 0,
  };

  constructor(private readonly setup: Rig) {
    this.count = setup.satellites ? satellites.length + 1 : 1;
    this.shades = new Float32Array(this.count);

    const store = new Float32Array(this.count * 16);

    for (let index = 0; index < this.count; index++) {
      this.matrices.push(store.subarray(index * 16, index * 16 + 16));
    }
  }

  update(time: number) {
    this.center(time);

    for (let index = 1; index < this.count; index++) {
      this.satellite(index, time);
    }
  }

  private center(time: number) {
    const { sway, rate, opening } = this.setup;
    const pose = this.pose;

    pose.tilt = sway * (0.2 + 0.07 * Math.sin(time * 0.6));
    pose.spin = opening + time * rate;
    pose.roll = sway * 0.05 * Math.sin(time * 0.45);
    pose.scale = 1;
    pose.x = 0;
    pose.y = sway * 0.05 * Math.sin(time * 1.1);
    pose.z = 0;

    compose(this.matrices[0], pose);
    this.shades[0] = 1;
  }

  private satellite(index: number, time: number) {
    const { radius, speed, lift, size, phase } = satellites[index - 1];
    const angle = phase + speed * time;
    const depth = Math.sin(angle);
    const pose = this.pose;

    pose.tilt = 0.35;
    pose.spin = phase + time * 0.8;
    pose.roll = 0.2;
    pose.scale = size;
    pose.x = radius * Math.cos(angle);
    pose.y = lift + 0.08 * Math.sin(time * 1.3 + phase);
    pose.z = radius * 0.85 * depth;

    compose(this.matrices[index], pose);
    this.shades[index] = 0.7 + 0.13 * (depth + 1);
  }
}
