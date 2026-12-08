import type { Contact } from "~/ui/scene/floor";
import { type Model, stride } from "~/ui/scene/geometry";
import { compose, multiply, perspective, type Rig } from "~/ui/scene/motion";
import { type Aim, Framer } from "./fit";
import { sweep } from "./sweep";

export type Lens = { view: Float32Array; eye: Float32Array; reach: number };

export function camera(
  setup: Rig,
  aspect: number,
  shape?: Model,
  shadow?: Contact,
): Lens {
  const target =
    shape && setup.fit ? fitted(setup, aspect, shape, shadow) : loose(setup, aspect);
  const pose = {
    tilt: setup.pitch,
    spin: 0,
    roll: 0,
    scale: 1,
    x: target.x,
    y: target.y,
    z: -target.distance,
  };
  const focal = 1 / Math.tan(setup.field / 2);
  const projection = perspective(new Float32Array(16), setup.field, aspect);
  const view = compose(new Float32Array(16), pose);

  return {
    view: multiply(new Float32Array(16), projection, view),
    eye: eye(setup.pitch, target),
    reach: focal / target.distance,
  };
}

function fitted(setup: Rig, aspect: number, shape: Model, shadow?: Contact) {
  const focal = 1 / Math.tan(setup.field / 2);
  const framer = new Framer(sweep(setup, shape, shadow), focal, aspect);
  const triangles = setup.still ? Math.floor(shape.surface.length / (stride * 3)) : 0;

  return framer.aim({ drop: setup.drop, reach: setup.reach, triangles });
}

function loose(setup: Rig, aspect: number): Aim {
  return { x: 0, y: 0, distance: setup.distance * Math.max(1, 1 / aspect) };
}

function eye(pitch: number, { x, y, distance }: Aim) {
  const [cos, sin] = [Math.cos(pitch), Math.sin(pitch)];

  return Float32Array.from([-x, -y * cos + distance * sin, y * sin + distance * cos]);
}
