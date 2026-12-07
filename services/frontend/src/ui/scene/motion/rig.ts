import { compose, multiply, perspective } from "./matrix";

export type Preset = "band" | "hero";

export type Framing = {
  preset: Preset;
  still: boolean;
  orbit: boolean;
  floor: boolean;
};

export type Rig = {
  field: number;
  pitch: number;
  distance: number;
  shift: number;
  rate: number;
  sway: number;
  opening: number;
  satellites: boolean;
  floor: boolean;
};

const presets = {
  band: {
    field: 0.55,
    pitch: 0.16,
    distance: 6.4,
    shift: 0,
    rate: 0.35,
    sway: 1,
    opening: -0.55,
  },

  hero: {
    field: 0.5,
    pitch: 0.5,
    distance: 4.6,
    shift: 0.06,
    rate: 0.175,
    sway: 0,
    opening: -0.6,
  },

  still: {
    field: 0.4,
    pitch: 0.48,
    distance: 5.9,
    shift: 0,
    rate: 0,
    sway: 0,
    opening: -0.55,
  },
};

const close = 0.68;

export function rig({ preset, still, orbit, floor }: Framing): Rig {
  const base = presets[still ? "still" : preset];
  const near = !orbit && !still && preset === "band" ? close : 1;

  return {
    ...base,
    distance: base.distance * near,
    sway: floor ? 0 : base.sway,
    satellites: orbit && !still,
    floor,
  };
}

export function camera(setup: Rig, aspect: number) {
  const distance = setup.distance * Math.max(1, 1 / aspect);
  const pose = {
    tilt: setup.pitch,
    spin: 0,
    roll: 0,
    scale: 1,
    x: 0,
    y: setup.shift,
    z: -distance,
  };
  const eye = [0, distance * Math.sin(setup.pitch), distance * Math.cos(setup.pitch)];
  const projection = perspective(new Float32Array(16), setup.field, aspect);
  const view = compose(new Float32Array(16), pose);

  return {
    view: multiply(new Float32Array(16), projection, view),
    eye: Float32Array.from(eye),
  };
}
