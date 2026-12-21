/**
 * Schematic shapes of the heart's parts for the journey (scene units; the heart is about 2.4 units across).
 * Shared by the 3D scene and the flat (SVG) view so both draw the same state. Positions and shapes are schematic:
 * the viewer faces the front of the body, so the body's right side is on the viewer's left.
 */
export type V3 = [number, number, number];
export type Shape =
  | { kind: 'blob'; at: V3; r: V3 }
  | { kind: 'ring'; at: V3; r: number; tilt: number }
  | { kind: 'tube'; paths: V3[][]; r: number }
  | { kind: 'marker'; at: V3; r: V3 };

/** oxygen-poor (blue) and oxygen-rich (red) as NHLBI's path text describes the blood in each part */
export const OXY = { poor: '#6f8dff', rich: '#ff5a6e', valve: '#f5c76b', marker: '#9aa6c8' } as const;

export const SHAPES: Record<string, { shape: Shape; colour: string }> = {
  ra: { shape: { kind: 'blob', at: [-0.62, 0.35, 0.1], r: [0.45, 0.48, 0.45] }, colour: OXY.poor },
  rv: { shape: { kind: 'blob', at: [-0.3, -0.45, 0.32], r: [0.6, 0.75, 0.45] }, colour: OXY.poor },
  la: { shape: { kind: 'blob', at: [0.58, 0.5, -0.3], r: [0.45, 0.4, 0.42] }, colour: OXY.rich },
  lv: { shape: { kind: 'blob', at: [0.42, -0.45, -0.1], r: [0.58, 0.85, 0.52] }, colour: OXY.rich },
  tricuspid: { shape: { kind: 'ring', at: [-0.5, -0.05, 0.25], r: 0.2, tilt: 0.3 }, colour: OXY.valve },
  mitral: { shape: { kind: 'ring', at: [0.52, 0.05, -0.2], r: 0.2, tilt: -0.3 }, colour: OXY.valve },
  svc: { shape: { kind: 'tube', paths: [[[-0.72, 0.7, 0.1], [-0.74, 1.2, 0.1], [-0.75, 1.75, 0.1]]], r: 0.13 }, colour: OXY.poor },
  ivc: { shape: { kind: 'tube', paths: [[[-0.75, 0.0, -0.15], [-0.8, -0.9, -0.3], [-0.82, -1.75, -0.35]]], r: 0.14 }, colour: OXY.poor },
  pa: { shape: { kind: 'tube', paths: [
    [[-0.15, 0.2, 0.5], [-0.05, 0.95, 0.45], [-0.7, 1.45, 0.25], [-1.35, 1.6, 0.0]],
    [[-0.05, 0.95, 0.45], [0.7, 1.45, 0.25], [1.35, 1.6, 0.0]],
  ], r: 0.12 }, colour: OXY.poor },
  pv: { shape: { kind: 'tube', paths: [
    [[-1.35, 1.3, -0.35], [-0.4, 0.85, -0.55], [0.45, 0.6, -0.5]],
    [[1.35, 1.3, -0.35], [0.95, 0.8, -0.45], [0.65, 0.6, -0.45]],
  ], r: 0.09 }, colour: OXY.rich },
  aorta: { shape: { kind: 'tube', paths: [[[0.2, 0.25, 0.0], [0.15, 1.15, 0.05], [-0.15, 1.5, -0.3], [-0.3, 0.9, -0.7], [-0.3, -1.75, -0.7]]], r: 0.15 }, colour: OXY.rich },
  lungs: { shape: { kind: 'marker', at: [0, 1.65, -0.15], r: [1.75, 0.35, 0.45] }, colour: OXY.marker },
  body: { shape: { kind: 'marker', at: [-0.5, -2.05, -0.4], r: [1.2, 0.25, 0.5] }, colour: OXY.marker },
};
