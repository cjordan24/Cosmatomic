import type { GlossaryTerm } from '../schema';

// T-B3: earth-science glossary. Plain-language definitions written for Voyager; `concept` points to the full page.

const t = (slug: string, term: string, definition: string, concept: string, sources: string[] = [], aliases?: string[]): GlossaryTerm =>
  ({ slug, term, definition, discipline: 'earth', concept, sources, ...(aliases ? { aliases } : {}) });

export const TERMS: GlossaryTerm[] = [
  t('lithosphere', 'Lithosphere', 'The rigid outer shell of the Earth: the crust plus the uppermost mantle. It is broken into tectonic plates.', 'earth-layers', ['nps-plate-tectonics']),
  t('asthenosphere', 'Asthenosphere', 'The hot, weak, mostly solid layer of the upper mantle beneath the lithosphere, which deforms slowly and lets plates move over it.', 'earth-layers'),
  t('mantle', 'Mantle', 'The thick layer of hot, mostly solid rock between Earth’s crust and core. It flows only very slowly, over geological time.', 'earth-layers'),
  t('mineral', 'Mineral', 'A naturally formed solid with a definite chemical composition and an ordered internal arrangement of atoms (a crystal structure).', 'minerals-and-rocks'),
  t('sediment', 'Sediment', 'Loose particles of rock, mineral or organic material (such as sand, mud or shell fragments) that are moved and laid down by water, wind or ice.', 'weathering-and-erosion', ['usgs-faq-sedimentary']),
  t('weathering', 'Weathering', 'The breakdown of rock in place at or near Earth’s surface, by physical forces (such as frost) or chemical reactions (such as dissolving).', 'weathering-and-erosion'),
  t('erosion', 'Erosion', 'The removal and transport of weathered material by water, wind, ice or gravity.', 'weathering-and-erosion'),
  t('deposition', 'Deposition (geology)', 'The laying down of sediment where the water, wind or ice carrying it slows down or melts.', 'weathering-and-erosion'),
  t('magma', 'Magma', 'Molten rock below Earth’s surface. It rises because it is less dense than the solid rock around it and because of pressure from gas within it.', 'volcanoes', ['usgs-about-volcanoes']),
  t('lava', 'Lava', 'Molten rock that has reached Earth’s surface, and the rock formed when it cools.', 'volcanoes', ['usgs-about-volcanoes']),
  t('tephra', 'Tephra', 'Fragments of rock and solidified magma blasted into the air by a volcanic eruption, from fine ash to large blocks.', 'volcanoes', ['usgs-about-volcanoes']),
  t('foliation', 'Foliation', 'The parallel, layered alignment of minerals in some metamorphic rocks, produced by directed pressure.', 'metamorphic-rock', ['usgs-faq-metamorphic']),
  t('subduction', 'Subduction', 'The sinking of one lithospheric plate beneath another at a convergent boundary, forming a deep ocean trench.', 'plate-boundaries', [], ['subduction zone']),
  t('mid-ocean-ridge', 'Mid-ocean ridge', 'An underwater mountain chain along a divergent plate boundary, where new ocean floor forms as plates move apart.', 'plate-boundaries', [], ['spreading ridge']),
  t('pangaea', 'Pangaea', 'The supercontinent that joined most of Earth’s land; it began to break up about 225–200 million years ago.', 'continental-drift', ['usgs-dynamic-earth'], ['Pangea']),
  t('hot-spot', 'Hot spot (volcanic)', 'An area of long-lived volcanism fed from deep below that is not tied to a plate boundary, such as Hawaii or Yellowstone.', 'volcanic-hot-spots', ['usgs-about-volcanoes'], ['hotspot']),
  t('fault', 'Fault', 'A fracture in rock along which the blocks on either side have slipped past each other. Earthquakes happen when a fault slips suddenly.', 'earthquakes', ['usgs-science-of-earthquakes'], ['fault plane']),
  t('hypocenter', 'Hypocenter', 'The point underground where an earthquake rupture begins. Also called the focus.', 'earthquakes', ['usgs-science-of-earthquakes'], ['hypocentre', 'focus']),
  t('epicenter', 'Epicenter', 'The point on Earth’s surface directly above an earthquake’s hypocenter.', 'earthquakes', ['usgs-science-of-earthquakes'], ['epicentre']),
  t('seismograph', 'Seismograph', 'An instrument that records ground motion. Its recording, a seismogram, is used to locate earthquakes and measure their size.', 'earthquakes', ['usgs-science-of-earthquakes'], ['seismometer', 'seismogram']),
  t('p-wave', 'P wave', 'The fastest seismic wave: a compressional (push–pull) wave that can travel through solids, liquids and gases.', 'seismic-waves', [], ['primary wave']),
  t('s-wave', 'S wave', 'A seismic shear wave that shakes rock at right angles to its travel direction. It is slower than a P wave and cannot pass through liquids.', 'seismic-waves', [], ['secondary wave', 'shear wave']),
  t('seismic-moment', 'Seismic moment', 'A measure of an earthquake’s size from the physics of the fault: rock rigidity × rupture area × average slip. Moment magnitude is calculated from it.', 'earthquake-magnitude', ['usgs-magnitude-types']),
  t('body-fossil', 'Body fossil', 'A fossil of the organism itself, such as a shell, bone, tooth or leaf, possibly altered or replaced by minerals.', 'fossils', []),
  t('trace-fossil', 'Trace fossil', 'A fossil record of an organism’s activity rather than its body, such as a footprint, burrow or trail.', 'fossils', [], ['ichnofossil']),
  t('law-of-superposition', 'Law of superposition', 'In an undisturbed sequence of sedimentary rock layers, each layer is younger than the one beneath it.', 'relative-dating', [], ['superposition']),
];
