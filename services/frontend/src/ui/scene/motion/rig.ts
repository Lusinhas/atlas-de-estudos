export type Preset = "band" | "hero";

export type Variant = "illustration" | "glyph";

export type Framing = {
  preset: Preset;
  still: boolean;
  orbit: boolean;
  floor: boolean;
  variant?: Variant;
};

export type Rig = {
  field: number;
  pitch: number;
  distance: number;
  rate: number;
  sway: number;
  opening: number;
  fit: boolean;
  reach: number;
  drop: number;
  satellites: boolean;
  floor: boolean;
  still: boolean;
};

const presets = {
  band: {
    field: 0.55,
    pitch: 0.16,
    distance: 6.4,
    rate: 0.35,
    sway: 1,
    opening: -0.55,
    fit: false,
    reach: 0.78,
    drop: 0,
  },

  hero: {
    field: 0.42,
    pitch: 0.5,
    distance: 6,
    rate: 0.175,
    sway: 0,
    opening: -0.6,
    fit: true,
    reach: 0.86,
    drop: 0.04,
  },

  still: {
    field: 0.36,
    pitch: 0.46,
    distance: 6.5,
    rate: 0,
    sway: 0,
    opening: -0.55,
    fit: true,
    reach: 0.78,
    drop: 0,
  },

  glyph: {
    field: 0.36,
    pitch: 0.3,
    distance: 6.5,
    rate: 0,
    sway: 0,
    opening: -0.3,
    fit: true,
    reach: 0.82,
    drop: 0,
  },
};

const close = 0.68;

export function rig({ preset, still, orbit, floor, variant }: Framing): Rig {
  const base = presets[pose(preset, still, variant)];
  const near = !orbit && !still && preset === "band" ? close : 1;

  return {
    ...base,
    distance: base.distance * near,
    sway: floor ? 0 : base.sway,
    satellites: orbit && !still,
    floor,
    still,
  };
}

function pose(preset: Preset, still: boolean, variant?: Variant) {
  if (variant === "glyph") {
    return variant;
  }

  return still ? "still" : preset;
}
