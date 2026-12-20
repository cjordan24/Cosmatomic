/** ALTERNATE DIMENSIONS environment (Gate 31C). Curates the knowledge registry; see ./types.ts. */
import type { EnvironmentSpec } from './types';

export const SPEC: EnvironmentSpec = {
  id: 'dimensions',
  lead: { label: 'Slice a tesseract', to: '#/dimensions/hypercube-projection?do=slice&mode=slice' },
  intro: [
    'This environment covers four different things that are often run together: dimensions in mathematics; extra spatial dimensions proposed by physical theories; quantum phenomena and the rival interpretations of them; and things real but hard to detect, such as dark matter and neutrinos. Each is labelled with how settled it is.',
  ],
  distinctions: [
    { title: 'Mathematical dimensions', text: 'A count of independent coordinates. Geometry in any number of dimensions is exact mathematics.', action: { label: 'Turn a cube through a fourth axis', to: '#/dimensions/hypercube-projection' } },
    { title: 'Proposed extra dimensions', text: 'Part of some physical theories. Experiments have searched for them and not found them.' },
    { title: 'Quantum interpretations', text: 'Different accounts of the same experiments. The standard interpretations make the same predictions; branching worlds have never been observed.' },
    { title: 'Hidden but physical', text: 'Dark matter, dark energy and neutrinos are physical quantities measured with instruments. None of them is another dimension or realm.' },
  ],
  sections: [
    {
      id: 'geometry', title: 'Dimensions and higher-dimensional geometry',
      blurb: 'What a dimension is, and how 4-D objects can be seen through their shadows and slices.',
      concepts: ['dimensions-and-degrees-of-freedom', 'higher-dimensional-geometry', 'vectors'],
      sims: ['hypercube-projection'],
      action: { label: 'Rotate a tesseract through W', to: '#/dimensions/hypercube-projection' },
      actions: {
        'dimensions-and-degrees-of-freedom': { label: 'Lock axes and count directions', to: '#/dimensions/hypercube-projection?do=axes&lock=w' },
        'higher-dimensional-geometry': { label: 'Compare a slice with the shadow', to: '#/dimensions/hypercube-projection?do=slice&mode=slice&a=xw30' },
        vectors: { label: 'Trace the vector between two vertices', to: '#/dimensions/hypercube-projection?do=vector&v=0&v2=15' },
      },
      life: { preset: 'dimensions-geometry', question: 'can one cut through a stack of generations recover any earlier board?' },
    },
    {
      id: 'quantum', title: 'Quantum phenomena',
      blurb: 'Interference of single particles, superposition, measurement, decoherence and entanglement.',
      concepts: ['wave-particle-duality-double-slit', 'superposition-and-probability-amplitudes', 'which-path-information-and-complementarity', 'quantum-decoherence', 'quantum-entanglement-and-bell-tests', 'heisenberg-uncertainty-principle', 'particle-in-a-box', 'quantum-tunnelling', 'photoelectric-effect'],
      sims: ['electron-double-slit', 'decoherence-qubit', 'quantum-wells', 'wave-optics-two-slit'],
      gaps: ['specific quantum-eraser experiments', 'experimental demonstrations of decoherence'],
      views: [
        { label: 'Wave laboratory', route: '#/spectral/lab' },
      ],
    },
    {
      id: 'interpretations', title: 'Interpretations of quantum mechanics',
      blurb: 'Copenhagen, many-worlds, pilot waves, collapse models and others: what each says the formalism describes.',
      concepts: ['quantum-measurement-problem', 'interpretations-of-quantum-mechanics', 'everett-many-worlds', 'schrodingers-cat', 'wigners-friend'],
      sims: ['schrodingers-cat'],
    },
    {
      id: 'extra', title: 'Extra dimensions in physics',
      blurb: 'Kaluza–Klein, string and M-theory, and the experiments that test them.',
      concepts: ['kaluza-klein-and-extra-dimensions', 'string-theory-and-m-theory', 'searches-for-extra-dimensions'],
      gaps: ['brane cosmology beyond a definition', 'collider limits newer than 2017'],
      views: [{ label: 'Standard Model particles', route: '#/atomic/particles' }],
    },
    {
      id: 'hidden', title: 'Physical but hard to detect',
      blurb: 'Dark matter, dark energy, neutrinos, and the instruments that reach beyond human senses.',
      concepts: ['dark-matter', 'dark-energy', 'neutrinos-and-hard-to-detect-particles', 'electromagnetic-spectrum'],
      sims: ['dark-matter-evidence'],
      gaps: ['direct-detection dark-matter experiments', 'hidden-sector physics beyond one sentence'],
      views: [
        { label: 'Dark matter or modified gravity?', route: '#/cosmic/models' },
        { label: 'Spectrum atlas', route: '#/spectral', note: 'what eyes see and what instruments see' },
        { label: 'Telescopes', route: '#/spectral/telescopes' },
      ],
    },
    {
      id: 'multiverse', title: 'Multiverse proposals and testability',
      blurb: 'Eternal inflation, bubble universes and whether such ideas can be tested.',
      concepts: ['cosmological-multiverse-and-eternal-inflation', 'testability-and-falsifiability'],
      gaps: ['historical and philosophical ideas of non-physical realms'],
    },
  ],
};
