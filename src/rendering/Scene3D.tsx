/**
 * Scene3D (Phase 32): one nested, explicitly sized 3D scene with everything the Phase 32 brief asks of each scene.
 *
 *  - Renders on demand (frameloop="demand"): a frame is drawn when React props change or the controls move, not 60
 *    times a second, so a scene that is not being touched costs nothing.
 *  - Orbit by dragging, pinch or wheel to zoom, AND on-screen buttons for both (WCAG 2.2 SC 2.5.7 Dragging Movements
 *    and 2.5.1 Pointer Gestures need a single-tap alternative; keyboard keys alone do not count). The scene itself is
 *    focusable and takes arrow keys and + / −.
 *  - A text description (`description`) is always present for screen readers.
 *  - Without WebGL (or with `gl=off` in the address, or if the 3D scene throws) the `fallback` is shown instead.
 *
 * The scene's contents are ordinary React Three Fiber children. Keep the model in pure TypeScript and pass results in.
 */
import { Component, useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useRoute } from '@/shared/router';
import { Viewport } from './Viewport';
import { hasWebGL, webglDisabledByQuery } from './webgl';
import './scene3d.css';

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** true when this page should draw in 3D */
export function use3DAvailable(): boolean {
  const { query } = useRoute();
  return !webglDisabledByQuery(query) && hasWebGL();
}

const ORBIT_STEP = Math.PI / 12; // 15° per press
const ZOOM_STEP = 1.2;

export interface Scene3DProps {
  /** what the scene shows right now, in words */
  description: string;
  /** shown instead of the 3D scene when WebGL is missing or switched off */
  fallback: ReactNode;
  /** initial camera position; the camera looks at the origin */
  cameraPosition?: [number, number, number];
  fov?: number;
  /** false while another drag gesture owns the pointer (e.g. "Rotate through W") */
  orbit?: boolean;
  /** called for arrow keys / + − when `orbit` is false; return true if handled */
  onKey?: (key: string) => boolean;
  /** extra buttons shown beside the camera buttons */
  toolbar?: ReactNode;
  minDistance?: number;
  maxDistance?: number;
  /**
   * Optional. When given (an empty string counts), the polite live region carries this short text instead of the
   * whole description, and the description becomes a quiet text that the scene points to with aria-describedby.
   * For pages whose description is long and changes with every control. Without it nothing changes.
   */
  announce?: string;
  /** Optional short name of the scene for its accessible label; used only together with `announce`. */
  label?: string;
  children: ReactNode;
}

export function Scene3D({ description, fallback, cameraPosition = [4, 3, 6], fov = 45, orbit = true, onKey, toolbar, minDistance = 2, maxDistance = 40, announce, label, children }: Scene3DProps) {
  const ok = use3DAvailable();
  const descId = useId();
  const quiet = announce !== undefined;
  const controls = useRef<OrbitControlsImpl | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const turn = useCallback((dAz: number, dPol: number) => {
    const c = controls.current; if (!c) return;
    c.setAzimuthalAngle(c.getAzimuthalAngle() + dAz);
    c.setPolarAngle(Math.min(Math.PI - 0.05, Math.max(0.05, c.getPolarAngle() + dPol)));
    c.update();
  }, []);
  const zoom = useCallback((factor: number) => {
    const c = controls.current; if (!c) return;
    const cam = c.object, offset = cam.position.clone().sub(c.target);
    const len = Math.min(maxDistance, Math.max(minDistance, offset.length() * factor));
    cam.position.copy(c.target).add(offset.setLength(len));
    c.update();
  }, [minDistance, maxDistance]);
  const resetView = useCallback(() => { controls.current?.reset(); setResetKey((k) => k + 1); }, []);

  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return; // only when the scene itself has focus, not a button inside it
    if (!orbit && onKey?.(e.key)) { e.preventDefault(); return; }
    const k = e.key;
    if (k === 'ArrowLeft') turn(-ORBIT_STEP, 0); else if (k === 'ArrowRight') turn(ORBIT_STEP, 0);
    else if (k === 'ArrowUp') turn(0, -ORBIT_STEP); else if (k === 'ArrowDown') turn(0, ORBIT_STEP);
    else if (k === '+' || k === '=') zoom(1 / ZOOM_STEP); else if (k === '-' || k === '_') zoom(ZOOM_STEP);
    else return;
    e.preventDefault();
  };

  // the controls object is created inside the Canvas; keep enableRotate in step with `orbit`
  useEffect(() => { if (controls.current) controls.current.enableRotate = orbit; }, [orbit, resetKey]);

  if (!ok) return <div className="scene3d scene3d-fallback" data-renderer="2d">{fallback}</div>;
  return (
    <SceneBoundary fallback={<div className="scene3d scene3d-fallback" data-renderer="2d">{fallback}</div>}>
      <div className="scene3d" data-renderer="3d">
        <div className="scene3d-view" tabIndex={0} role="application" aria-label={quiet ? `3D scene${label ? `: ${label}` : ''}. Arrow keys turn the view; plus and minus zoom.` : `3D scene. ${description} Arrow keys turn the view; plus and minus zoom.`} aria-describedby={quiet ? descId : undefined} onKeyDown={key}>
          <Viewport className="scene3d-canvas" frameloop="demand" camera={{ position: cameraPosition, fov, near: 0.1, far: 200 }}>
            <OrbitControls ref={controls} makeDefault enablePan={false} enableRotate={orbit} minDistance={minDistance} maxDistance={maxDistance} rotateSpeed={0.7} />
            {children}
          </Viewport>
        </div>
        {quiet
          ? <><p className="sr-only" id={descId} data-scene-description="">{description}</p><p className="sr-only" aria-live="polite">{announce}</p></>
          : <p className="sr-only" aria-live="polite">{description}</p>}
        <div className="scene3d-bar" role="group" aria-label="Camera">
          <button className="chip" onClick={() => turn(-ORBIT_STEP, 0)} aria-label="Turn view left">◀</button>
          <button className="chip" onClick={() => turn(ORBIT_STEP, 0)} aria-label="Turn view right">▶</button>
          <button className="chip" onClick={() => turn(0, -ORBIT_STEP)} aria-label="Tilt view up">▲</button>
          <button className="chip" onClick={() => turn(0, ORBIT_STEP)} aria-label="Tilt view down">▼</button>
          <button className="chip" onClick={() => zoom(1 / ZOOM_STEP)} aria-label="Zoom in">＋</button>
          <button className="chip" onClick={() => zoom(ZOOM_STEP)} aria-label="Zoom out">−</button>
          <button className="chip" onClick={resetView}>Reset view</button>
          {toolbar}
        </div>
      </div>
    </SceneBoundary>
  );
}

export default Scene3D;
