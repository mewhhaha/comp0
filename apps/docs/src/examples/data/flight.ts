import type { Face, Point } from "./lighthouse.js";

export const fps = 24;
export const clips = {
  circuit: {
    title: "Island circuit",
    frames: 8 * fps,
    description: "A yellow biplane banks as it circles the lighthouse, passing behind the tower.",
  },
  roll: {
    title: "Barrel roll",
    frames: 6 * fps,
    description: "The biplane climbs, rolls upside down in front of the lighthouse and levels out.",
  },
};
export type Clip = keyof typeof clips;
const tau = Math.PI * 2;

// Build the aircraft in local coordinates. Its nose points down the X axis.
const body: Face[] = [];
const propeller: Face[] = [];
const gold = 0xffbb1d,
  cream = 0xfff4dc,
  red = 0xe53b20,
  navy = 0x203046;

function panels(rings: Point[][], colors: number[], target = body) {
  for (let i = 1; i < rings.length; i++) {
    const near = rings[i - 1]!,
      far = rings[i]!;
    const color = colors[i - 1]!;
    for (let j = 0; j < near.length; j++) {
      const n = (j + 1) % near.length;
      target.push(
        { a: near[j]!, b: near[n]!, c: far[j]!, color, part: "Plane" },
        { a: near[n]!, b: far[n]!, c: far[j]!, color, part: "Plane" },
      );
    }
  }
}

function cylinder(x: number, y: number, profile: [number, number][], colors: number[]) {
  panels(
    profile.map(([offset, r]) =>
      Array.from({ length: 12 }, (_, i) => ({
        x: x + offset,
        y: y + r * Math.sin((tau * i) / 12),
        z: r * Math.cos((tau * i) / 12),
      })),
    ),
    colors,
  );
}

function block(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  target = body,
) {
  const ring = (offset: number, r: number) =>
    [-1, 1, 1, -1].map((k, i) => ({
      x: x + k * w * r,
      y: y + (i < 2 ? -1 : 1) * h * r,
      z: z + offset,
    }));
  panels(
    [ring(-d / 2, 0), ring(-d / 2, 0.5), ring(d / 2, 0.5), ring(d / 2, 0)],
    [color, color, color],
    target,
  );
}

cylinder(
  0,
  0,
  [
    [-0.93, 0],
    [-0.77, 0.07],
    [-0.59, 0.095],
    [-0.51, 0.11],
    [0.06, 0.19],
    [0.54, 0.18],
    [0.66, 0.16],
    [0.68, 0.04],
    [0.8, 0],
  ],
  [red, gold, cream, gold, gold, red, navy, gold],
);
cylinder(
  -0.15,
  0.1,
  [
    [-0.18, 0],
    [-0.1, 0.12],
    [0.07, 0.14],
    [0.15, 0],
  ],
  [navy, 0x3784a3, 0x8dd3e4],
);
block(-0.73, 0.13, 0, 0.21, 0.34, 0.045, red);
block(-0.73, 0.23, 0, 0.22, 0.055, 0.05, cream);
block(-0.74, 0, 0, 0.29, 0.045, 0.75, gold);
for (const y of [-0.08, 0.31]) {
  block(0.17, y, 0, 0.42, 0.055, 1.55, gold);
  for (const side of [-1, 1]) {
    block(0.17, y, side * 0.83, 0.42, 0.055, 0.11, cream);
    block(0.17, y, side * 0.98, 0.42, 0.055, 0.19, red);
  }
}
for (const side of [-1, 1]) {
  for (const x of [0.02, 0.32]) block(x, 0.11, side * 0.66, 0.025, 0.39, 0.025, navy);
  block(0.21, -0.23, side * 0.19, 0.04, 0.26, 0.04, navy);
  block(0.21, -0.35, side * 0.19, 0.155, 0.155, 0.085, navy);
}
block(0.71, 0, 0, 0.042, 0.91, 0.062, navy, propeller);

// Evaluate the pose at an absolute frame. Scrubbing backwards and replaying
// after a pause produce exactly the same geometry as normal playback.
export function flight(clip: Clip, frame: number) {
  const phase = frame / clips[clip].frames;
  const heading = tau * (phase - 0.14) + 0.45;
  const radius = 3.12;
  const rollTime = Math.max(0, Math.min(1, phase / 0.32));
  const turn = clip === "roll" ? tau * rollTime * rollTime * (3 - 2 * rollTime) : 0;
  const bank = 0.36 + 0.12 * Math.sin(heading * 2) + turn;
  const altitude = 2.27 + 0.26 * Math.sin(heading * 2) + 0.45 * (1 - Math.cos(turn));
  const climb =
    0.52 * Math.cos(heading * 2) + (0.45 * Math.sin(turn) * 6 * rollTime * (1 - rollTime)) / 0.32;
  const pitch = Math.atan2(climb, radius);
  const position = { x: radius * Math.sin(heading), y: altitude, z: radius * Math.cos(heading) };
  function transform({ x, y, z }: Point, angle: number) {
    const up = y * Math.cos(angle) + z * Math.sin(angle);
    const across = z * Math.cos(angle) - y * Math.sin(angle);
    const forward = x * Math.cos(pitch) - up * Math.sin(pitch);
    return {
      x: position.x + forward * Math.cos(heading) + across * Math.sin(heading),
      y: position.y + up * Math.cos(pitch) + x * Math.sin(pitch),
      z: position.z - forward * Math.sin(heading) + across * Math.cos(heading),
    };
  }
  function pose(mesh: Face[], angle: number) {
    return mesh.map((face) => {
      const a = transform(face.a, angle),
        b = transform(face.b, angle),
        c = transform(face.c, angle);
      // Light both sides of the thin wing panels from above and the left.
      const nx = (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y);
      const ny = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
      const nz = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      const light =
        0.66 + (0.34 * Math.abs(-0.45 * nx + 0.83 * ny + 0.3 * nz)) / (Math.hypot(nx, ny, nz) || 1);
      const channel = (shift: number) => Math.round(((face.color >> shift) & 255) * light);
      const color = (channel(16) << 16) | (channel(8) << 8) | channel(0);
      return { a, b, c, color, part: face.part };
    });
  }
  return [...pose(body, bank), ...pose(propeller, bank + (tau * frame) / 8)];
}
