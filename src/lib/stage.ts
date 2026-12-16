/**
 * Shared config + live state for the scroll-driven "workspace" stage.
 *  - The Astro <script> in Stage.astro writes `stage.p` (smoothed scroll progress 0..1)
 *    and animates the DOM panels.
 *  - The React Three Fiber scene (Workspace3D.tsx) reads `stage.p` every frame
 *    and flies the camera between devices.
 */
export type StageState = { p: number; target: number; v: number; active: boolean };

export const stage: StageState = ((globalThis as any).__stage ??= { p: 0, target: 0, v: 0, active: false });

/* ---- Panels (DOM windows that "come out" of the screens) ---- */
export const ENTER = 0.022;
export const EXIT = 0.022;

export type PanelCfg = { id: string; start: number; end: number; last?: boolean };

export const PANELS: PanelCfg[] = [
  { id: 'skills', start: 0.165, end: 0.285 },
  { id: 'exp-0', start: 0.385, end: 0.465 },
  { id: 'exp-1', start: 0.455, end: 0.535 },
  { id: 'exp-2', start: 0.525, end: 0.605 },
  { id: 'exp-3', start: 0.595, end: 0.69 },
  { id: 'edu', start: 0.805, end: 0.895 },
  { id: 'contact', start: 0.925, end: 1.01, last: true },
];

/* ---- Sections used by the nav + side rail ---- */
export const SECTIONS = [
  { id: 'skills', label: 'Skills', from: 0.15, to: 0.31, goto: 0.225 },
  { id: 'experience', label: 'Experience', from: 0.36, to: 0.72, goto: 0.425 },
  { id: 'education', label: 'Education', from: 0.78, to: 0.91, goto: 0.85 },
  { id: 'contact', label: 'Contact', from: 0.91, to: 1.1, goto: 0.99 },
];

/* ---- 3D camera path ---- */
export const BASE_FOV = 40;

/** Screen plane sizes [w, h] for: laptop, monitor, tablet */
export const DEVICE_DIMS: [number, number][] = [
  [3.0, 1.875],
  [4.7, 2.644],
  [2.3, 3.07],
];
/** 0 = cover the viewport with the screen, 1 = fit the whole screen inside */
export const FIT_MIX = [0, 0, 0.8];

export type Key =
  | { p: number; kind: 'wide'; pos: [number, number, number]; look: [number, number, number] }
  | { p: number; kind: 'near'; device: number; scale: number };

export const KEYS: Key[] = [
  { p: 0.0, kind: 'wide', pos: [0, 2.4, 9.5], look: [0, 1.1, 0] },
  { p: 0.05, kind: 'wide', pos: [0, 2.4, 9.5], look: [0, 1.1, 0] },
  { p: 0.15, kind: 'near', device: 0, scale: 1.3 },
  { p: 0.28, kind: 'near', device: 0, scale: 0.95 },
  { p: 0.32, kind: 'wide', pos: [-2.5, 3.0, 13], look: [-4.5, 1.6, -2.5] },
  { p: 0.38, kind: 'near', device: 1, scale: 1.3 },
  { p: 0.7, kind: 'near', device: 1, scale: 0.95 },
  { p: 0.74, kind: 'wide', pos: [3.0, 3.0, 13], look: [4, 1.3, -1.5] },
  { p: 0.8, kind: 'near', device: 2, scale: 1.3 },
  { p: 0.89, kind: 'near', device: 2, scale: 0.95 },
  { p: 1.0, kind: 'wide', pos: [0, 3.6, 16], look: [0, 0.1, -1.5] },
];
