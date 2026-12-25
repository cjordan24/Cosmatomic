/**
 * Cameras: glass, sensor and film — #/spectral/camera?tab=pinhole|aperture|aberrations|distortion|colour|tele|flare|filters|prisms|shutter|sensor|film
 * Physics in core/physics/optics/camera.ts; every ray drawn as "traced" goes through the exact law of refraction.
 */
import { useEffect, useRef } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { AberrationsTab, ApertureTab, ColourTab, DistortionTab, PinholeTab, TeleTab } from './LensTabs';
import { FiltersTab, FilmTab, FlareTab, PrismsTab, SensorTab, ShutterTab } from './LightTabs';
import './camera.css';

const TABS = [
  ['pinhole', 'Pin-hole', PinholeTab], ['aperture', 'Aperture', ApertureTab], ['aberrations', 'Aberrations', AberrationsTab], ['distortion', 'Distortion', DistortionTab],
  ['colour', 'Colour', ColourTab], ['tele', 'Long lenses', TeleTab], ['flare', 'Flare & coatings', FlareTab], ['filters', 'Filters', FiltersTab],
  ['prisms', 'Mirrors & prisms', PrismsTab], ['shutter', 'Shutters', ShutterTab], ['sensor', 'Sensor', SensorTab], ['film', 'Film', FilmTab],
] as const;

export default function CameraView() {
  const { query } = useRoute(), [id, , View] = TABS.find((t) => t[0] === query.get('tab')) ?? TABS[0];
  const nav = useRef<HTMLElement>(null);
  useEffect(() => { const n = nav.current, b = n?.querySelector<HTMLElement>('.active'); if (n && b) n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; }, [id]); // phones: keep the open tab in sight
  return (
    <>
      <nav ref={nav} className="view-switch camera-tabs" aria-label="Camera topics">{TABS.map(([k, l]) => <button key={k} className={id === k ? 'active' : ''} aria-pressed={id === k} onClick={() => setQuery({ tab: k === 'pinhole' ? null : k })}>{l}</button>)}</nav>
      <View />
    </>
  );
}
