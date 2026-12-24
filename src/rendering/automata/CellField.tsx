/**
 * The 3D drawing of a colony (Phase 36): one instanced mesh, two draw calls at most besides it (ghost dots, links).
 *
 * The automaton moves in whole generations at `preset.rate`; the screen is redrawn as fast as the display allows. In
 * between, a cell's size is interpolated on the graphics card (attribute `aGrow`, uniform `uMix`), so a still surface costs
 * no work on the processor between generations. Frames are drawn on demand: when the model is held or off screen and the
 * camera is at rest, nothing runs. On a machine that cannot keep up it drops to one frame per generation.
 */
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Colony } from '@/core/simulation/colony';
import { neighbourOffsets } from '@/core/simulation/life3d';
import { makeEmbedding, placement } from './embed';
import { Drawn, type AutomatonPreset, type CellShape } from './look';
import { ease, fit, type Orbit } from './orbit';

const SLOW_FRAME = 0.06, SLOW_FOR = 8;
const MAX_LINKS = 9000;

function cellGeometry(shape: CellShape): THREE.BufferGeometry {
  switch (shape) {
    case 'sphere': return new THREE.IcosahedronGeometry(0.5, 2);
    case 'octahedron': return new THREE.OctahedronGeometry(0.62);
    case 'dodecahedron': return new THREE.DodecahedronGeometry(0.55);
    case 'hex': return new THREE.CylinderGeometry(0.52, 0.52, 0.5, 6);
    case 'tile': return new THREE.BoxGeometry(1, 0.34, 1);
    default: return new THREE.BoxGeometry(1, 1, 1);
  }
}

/** everything handed to the graphics card, built once per colony and released together */
function build(colony: Colony, preset: AutomatonPreset) {
  const { look, sim } = preset, n = colony.sites;
  const geometry = cellGeometry(look.cell), mix = { value: 1 };
  const grow = new THREE.InstancedBufferAttribute(new Float32Array(2 * n), 2).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('aGrow', grow);
  const material = new THREE.MeshStandardMaterial({ roughness: look.roughness, metalness: look.metalness, flatShading: look.cell === 'octahedron' || look.cell === 'dodecahedron' });
  material.onBeforeCompile = (s) => {
    s.uniforms.uMix = mix; s.uniforms.uGlow = { value: look.glow };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aGrow;\nuniform float uMix;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed *= mix(aGrow.x, aGrow.y, uMix);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uGlow;');
  };
  const mesh = new THREE.InstancedMesh(geometry, material, n);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * n), 3).setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;

  const extras: (THREE.Points | THREE.LineSegments)[] = [];
  const cloud = (cap: number) => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * cap), 3).setUsage(THREE.DynamicDrawUsage));
  const soft = { color: look.palette[Math.floor(look.palette.length / 2)], transparent: true, depthWrite: false };
  const ghost = look.ghost ? new THREE.Points(cloud(n), new THREE.PointsMaterial({ ...soft, size: 1.4, sizeAttenuation: false, opacity: look.ghost })) : null;
  const links = look.links && sim.mode === 'volumetric' ? new THREE.LineSegments(cloud(2 * MAX_LINKS), new THREE.LineBasicMaterial({ ...soft, opacity: look.links, blending: THREE.AdditiveBlending })) : null;
  for (const o of [ghost, links]) if (o) { o.frustumCulled = false; extras.push(o); }

  const embed = makeEmbedding(sim, preset.surface), drawn = new Drawn(colony, preset, true), at = placement();
  const M = new THREE.Matrix4(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
  const sent = (a: THREE.BufferAttribute, count: number) => { a.clearUpdateRanges(); a.addUpdateRange(0, count * a.itemSize); a.needsUpdate = true; };

  /** puts every drawn cell in its place (each frame on a moving surface, else once per generation) */
  const place = (time: number, step: number) => {
    for (let k = 0; k < drawn.count; k++) {
      embed.at(drawn.site[k], time, colony.head, step, at);
      const s = at.s * look.fill;
      T.fromArray(at.t).multiplyScalar(s); N.fromArray(at.n).multiplyScalar(s); B.crossVectors(T, N).normalize().multiplyScalar(s);
      M.makeBasis(T, N, B).setPosition(at.p[0], at.p[1], at.p[2]).toArray(mesh.instanceMatrix.array, 16 * k);
    }
    sent(mesh.instanceMatrix, drawn.count);
    if (ghost && (embed.animated || !ghost.userData.placed)) {
      const a = ghost.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) { embed.at(i, time, colony.head, step, at); (a.array as Float32Array).set(at.p, 3 * i); }
      a.needsUpdate = true; ghost.userData.placed = true;
    }
  };
  const near = links && sim.mode === 'volumetric' ? neighbourOffsets(sim.rule.neighbourhood).slice(neighbourOffsets(sim.rule.neighbourhood).length / 2) : [];
  const connect = () => {
    if (!links || sim.mode !== 'volumetric') return;
    const { nx, ny, nz } = sim, a = links.geometry.getAttribute('position') as THREE.BufferAttribute, out = a.array as Float32Array;
    let e = 0;
    for (let k = 0; k < drawn.count && e < MAX_LINKS; k++) {
      const i = drawn.site[k]; if (colony.state[i] !== 1 && colony.state[i] !== 2) continue;
      const x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / (nx * ny));
      for (const [dx, dy, dz] of near) {
        const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || X >= nx || Y >= ny || Z >= nz || e >= MAX_LINKS) continue;
        const j = (Z * ny + Y) * nx + X; if (colony.state[j] !== 1 && colony.state[j] !== 2) continue;
        out.set(embed.at(i, 0, 0, 0, at).p, 6 * e); out.set(embed.at(j, 0, 0, 0, at).p, 6 * e + 3); e++;
      }
    }
    links.geometry.setDrawRange(0, 2 * e); sent(a, 2 * e);
  };
  /** takes over a new generation from the colony */
  const refresh = () => {
    drawn.collect(); mesh.count = drawn.count;
    (grow.array as Float32Array).set(drawn.grow.subarray(0, 2 * drawn.count)); sent(grow, drawn.count);
    (mesh.instanceColor!.array as Float32Array).set(drawn.colour.subarray(0, 3 * drawn.count)); sent(mesh.instanceColor!, drawn.count);
    connect();
  };
  const dispose = () => { mesh.dispose(); geometry.dispose(); material.dispose(); for (const o of extras) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } };
  return { mesh, extras, mix, animated: embed.animated, place, refresh, dispose };
}

export interface FieldProps {
  colony: Colony; preset: AutomatonPreset; orbit: Orbit;
  running: boolean;
  /** radians per second of idle turning (0 = none) */
  drift: number;
  /** the field puts its "draw again" function here, for input handlers outside the canvas */
  wake: RefObject<() => void>;
  onGeneration: () => void;
}

export function CellField({ colony, preset, orbit, running, drift, wake, onGeneration }: FieldProps) {
  const invalidate = useThree((s) => s.invalidate);
  const parts = useMemo(() => build(colony, preset), [colony, preset]);
  const clock = useRef({ time: 0, step: 0, mean: 0, frames: 0, slowUntil: 0, now: 0 });
  const timer = useRef(0);

  useEffect(() => { parts.refresh(); parts.place(clock.current.time, clock.current.step); invalidate(); return parts.dispose; }, [parts, invalidate]);
  useEffect(() => { wake.current = invalidate; invalidate(); return () => { wake.current = () => {}; clearTimeout(timer.current); }; }, [wake, invalidate, running, drift]);

  useFrame(({ camera, size }, raw) => {
    const c = clock.current, slow = c.now < c.slowUntil, dt = Math.min(raw, slow ? 1 / preset.rate : 0.1);
    c.now += dt;
    if (running) {
      c.time += dt; c.step += dt * preset.rate;
      if (c.step >= 1) { c.step = slow ? 0 : Math.min(c.step - 1, 0.5); colony.advance(); parts.refresh(); if (!parts.animated) parts.place(c.time, 0); onGeneration(); }
      // steady frame time; the first second (compiling, loading) does not count
      if (!slow && ++c.frames > 60) { c.mean += (raw - c.mean) * 0.08; if (c.frames > 100 && c.mean > SLOW_FRAME) { c.slowUntil = c.now + SLOW_FOR; c.frames = 0; c.mean = 0; } }
    }
    const t = slow ? 1 : c.step;
    parts.mix.value = running ? t * t * (3 - 2 * t) : 1;
    if (parts.animated) parts.place(c.time, c.step);

    const moving = ease(orbit, dt, running ? drift : 0), k = Math.cos(orbit.el), d = orbit.dist * fit(orbit, preset.reach, size.width, size.height);
    camera.position.set(d * k * Math.sin(orbit.az), d * Math.sin(orbit.el), d * k * Math.cos(orbit.az));
    camera.lookAt(0, 0, 0);
    if (moving || (running && !slow)) invalidate();
    else if (running) { clearTimeout(timer.current); timer.current = window.setTimeout(() => invalidate(), 1000 / preset.rate); }
  });

  const { light } = preset.look;
  return (
    <>
      <ambientLight intensity={light.ambient} />
      <directionalLight position={light.keyFrom} color={light.key} intensity={2.6} />
      <directionalLight position={[-light.keyFrom[0], -light.keyFrom[1] * 0.4, -light.keyFrom[2]]} color={light.fill} intensity={1.5} />
      <primitive object={parts.mesh} dispose={null} />
      {parts.extras.map((o) => <primitive key={o.uuid} object={o} dispose={null} />)}
    </>
  );
}
