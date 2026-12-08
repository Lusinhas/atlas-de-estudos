import { balance } from "./cover";
import type { Cloud } from "./sweep";

export type Aim = { x: number; y: number; distance: number };

export type Bounds = { left: number; right: number; low: number; high: number };

export type Goal = { drop: number; reach: number; triangles: number };

export class Framer {
  private readonly mean: number;

  constructor(
    private readonly cloud: Cloud,
    private readonly focal: number,
    private readonly aspect: number,
  ) {
    let sum = 0;

    for (let index = 2; index < cloud.length; index += 3) {
      sum += cloud[index];
    }

    this.mean = sum / Math.max(1, cloud.length / 3);
  }

  aim(goal: Goal): Aim {
    let target: Aim = { x: 0, y: 0, distance: 6 };

    for (let pass = 0; pass < 3; pass++) {
      target = this.center(target);
      target = { ...target, distance: this.span(target, goal.reach) };
    }

    if (goal.triangles > 0) {
      target = this.center(balance(this, target, goal.triangles));
    }

    const lift = (goal.drop * 2 * this.depth(target)) / this.focal;

    return { ...target, y: target.y - lift };
  }

  point(index: number, target: Aim): [number, number] {
    const scale = this.focal / (target.distance - this.cloud[index + 2]);

    return [
      ((this.cloud[index] + target.x) * scale) / this.aspect,
      (this.cloud[index + 1] + target.y) * scale,
    ];
  }

  project(target: Aim): Bounds {
    const bounds = { left: 1e9, right: -1e9, low: 1e9, high: -1e9 };

    for (let index = 0; index < this.cloud.length; index += 3) {
      const [x, y] = this.point(index, target);

      bounds.left = Math.min(bounds.left, x);
      bounds.right = Math.max(bounds.right, x);
      bounds.low = Math.min(bounds.low, y);
      bounds.high = Math.max(bounds.high, y);
    }

    return bounds;
  }

  private center(target: Aim): Aim {
    const { left, right, low, high } = this.project(target);
    const middle = this.depth(target);

    return {
      distance: target.distance,
      x: target.x - (((left + right) / 2) * middle * this.aspect) / this.focal,
      y: target.y - (((low + high) / 2) * middle) / this.focal,
    };
  }

  private span(target: Aim, reach: number) {
    const { cloud, focal, aspect } = this;
    let distance = 0;

    for (let index = 0; index < cloud.length; index += 3) {
      const across = (Math.abs(cloud[index] + target.x) * focal) / aspect / reach;
      const along = (Math.abs(cloud[index + 1] + target.y) * focal) / reach;

      distance = Math.max(distance, cloud[index + 2] + Math.max(across, along));
    }

    return distance;
  }

  depth(target: Aim) {
    return target.distance - this.mean;
  }
}
