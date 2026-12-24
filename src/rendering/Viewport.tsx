/**
 * Shared 3D viewport. Wraps the R3F Canvas with:
 *  - adaptive render resolution (drops DPR when frame rate falls),
 *  - optional logarithmic depth buffer for scenes spanning many orders of magnitude,
 *  - preserveDrawingBuffer so screenshots/PNG export capture the frame.
 * R3F disposes geometries/materials of unmounted objects automatically.
 *
 * Phase 34: without WebGL (or with `gl=off`, or if the scene throws) it shows `flatView` instead, a 2D drawing of the same
 * state. A page that passes no `flatView` gets a short notice, so a missing WebGL never blanks the page around it.
 */
import { Canvas, type CanvasProps } from '@react-three/fiber';
import { PerformanceMonitor, AdaptiveDpr } from '@react-three/drei';
import { useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { SceneBoundary } from './SceneBoundary';
import { use3DAvailable } from './use3D';

const NO_3D = <p className="note" role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0, padding: 16, textAlign: 'center' }}>This view needs 3D graphics (WebGL), which this browser does not offer or has turned off.</p>;

interface ViewportProps extends Omit<CanvasProps, 'children'> { children: ReactNode; logDepth?: boolean; /** upper limit for the render resolution (default 2 device pixels per CSS pixel) */ maxDpr?: number; className?: string; /** shown instead of the 3D scene when WebGL is missing or off; `null` for a decorative scene */ flatView?: ReactNode }

export function Viewport({ flatView = NO_3D, ...props }: ViewportProps) {
  const three = use3DAvailable();
  const off = <div className={props.className ?? 'viewport'} style={props.style} data-viewport="2d"><SceneBoundary fallback={NO_3D}>{flatView}</SceneBoundary></div>;
  return three ? <SceneBoundary fallback={off}><Viewport3D {...props} /></SceneBoundary> : off;
}

function Viewport3D({ children, logDepth = false, maxDpr = 2, camera, className = 'viewport', ...rest }: Omit<ViewportProps, 'flatView'>) {
  const [dpr, setDpr] = useState(Math.min(maxDpr, typeof window !== 'undefined' ? window.devicePixelRatio : 1));
  return (
    <div className={className}>
      <Canvas
        dpr={dpr}
        camera={camera}
        gl={{ antialias: true, logarithmicDepthBuffer: logDepth, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.outputColorSpace = THREE.SRGBColorSpace; }}
        {...rest}
      >
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.75, d - 0.25))} onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))} />
        <AdaptiveDpr pixelated={false} />
        {children}
      </Canvas>
    </div>
  );
}
