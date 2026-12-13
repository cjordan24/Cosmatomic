import type { Source } from '@/shared/sources/sources';

/**
 * Wave 5 sources (w5-physics). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W5 commit.
 */
/*
 * W5-A5 (physics circuit pairs). HyperPhysics pages, all read on 2026-12-13.
 * hyperphysics.gsu.edu/robots.txt: 404 (no rules). Pages credit R. Nave and carry no date ('n.d.').
 * Several formulas on these pages are images; the ones recorded below were read from the image files.
 */
const V = '2026-12-13';
const HP_INST = 'HyperPhysics, Department of Physics and Astronomy, Georgia State University (hyperphysics.gsu.edu)';
const HP_BIO = 'HyperPhysics pages are credited on the page to R. Nave; the site is served from gsu.edu (Georgia State University).';
const hp = (id: string, title: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', title, authors: 'R. Nave', year: 'n.d.', institution: HP_INST,
  citation: `Nave, R. “${title}”. HyperPhysics, Georgia State University. https://hyperphysics.gsu.edu/hbase/${path} (accessed ${V}).`,
  url: `https://hyperphysics.gsu.edu/hbase/${path}`, authorBio: HP_BIO, usedFor, verifiedOn: V,
});

export const SOURCES: (Source & { verifiedOn: string })[] = [
  hp('hyperphysics-electric-current', 'Electric current', 'electric/elecur.html', [
    'electric current is the rate of charge flow past a given point, measured in coulombs per second (amperes), 1 A = 1 C/s',
    'conventional current: electrons are the mobile carriers in wires, but current direction is taken as if positive charges moved, from high voltage to low; in common applications treating current as positive or negative charge motion gives identical results',
  ]),
  hp('hyperphysics-voltage', 'Electric voltage', 'electric/elevol.html', [
    'voltage is electric potential energy per unit charge, joules per coulomb (volts); only differences in voltage are physically meaningful',
  ]),
  hp('hyperphysics-resistance', 'Resistance and Resistivity', 'electric/resis.html', [
    'resistance is the ratio of applied voltage to current; if it is constant over a considerable range of voltage, Ohm’s law I = V/R predicts the behaviour',
    'resistivity, and so resistance, is temperature dependent',
    'resistance = resistivity × length / area (ohm metres), presuming current uniform across the cross-section, true only for DC (skin effect in AC); conductivity σ = 1/ρ',
  ]),
  hp('hyperphysics-ohm-microscopic', 'Ohm’s Law, Microscopic View', 'electric/ohmmic.html', [
    'an applied field superimposes a small drift velocity on the free electrons; for ordinary currents of the order of millimetres per second, while an electrical signal travels down a wire at the order of the speed of light',
    'J = I/A; from I = V/R and R = ρL/A, J = E/ρ = σE (formula image)',
  ]),
  hp('hyperphysics-charge-carriers', 'Microscopic View of Electric current', 'electric/miccur.html', [
    'in a copper wire the carriers are mobile electrons; the positive copper ions are essentially stationary; circuit treatments usually use conventional current',
    'Hall-effect voltage has opposite polarity for positive and negative carriers',
    'the drift velocity of electrons in copper is very slow; the light turns on quickly because the change, or signal, propagates along the wire at essentially the speed of light',
    'copper provides about one free electron per atom',
  ]),
  hp('hyperphysics-electric-power', 'Electric Power', 'electric/elepow.html', [
    'electric power (watts) is the rate at which electrical energy of the moving charges is converted to other forms, e.g. heat; for a resistor in a DC circuit P = VI, watts = volts × amperes',
    'power dissipated in a resistor obtained with Ohm’s law; depends on the square of the current',
  ]),
  hp('hyperphysics-water-analogy', 'Water circuit analogy to electric circuit', 'electric/watcir.html', [
    'voltage is the available energy per unit charge that drives current round a closed circuit; increasing resistance proportionately decreases the current',
    'water circuit: pressure drives water round a closed loop at a volume flowrate; a battery is like a pump; a resistor is like a severe constriction in the pipe',
  ]),
  hp('hyperphysics-water-analogy-limits', 'What’s Wrong with the Water Circuit Analogy?', 'electric/watcir3.html', [
    'water flow in a pipe and electric current in a wire are profoundly different physical phenomena, so the analogy must break down at some point',
    'quoted criticism: the analogy fails to take into account the magnetic field energy produced around all current-bearing wires',
  ]),
  hp('hyperphysics-resistance-temperature', 'Temperature Coefficient of Resistance', 'electric/restmp.html', [
    'the resistance of a conductor such as copper wire increases with temperature (more collisions), borne out by experiment',
  ]),
  hp('hyperphysics-meters', 'Moving Coil Meters', 'magnetic/movcoil.html', [
    'a voltmeter must be connected in parallel and have a very high resistance; an ammeter must be placed in series with the measured branch and have very low resistance',
  ]),
  hp('hyperphysics-diode', 'Diodes', 'solids/diod.html', [
    'a p-n junction conducts current in the forward direction but not in the reverse direction',
  ]),
  hp('hyperphysics-batteries-bulbs', 'Batteries and Bulbs as DC Circuit Example', 'electric/batbulb.html', [
    'with an ideal voltage source, one of two parallel bulbs could be unscrewed without affecting the other; in practice the single bulb is noticeably brighter because a real battery has internal resistance',
  ]),
  hp('hyperphysics-bulbs-series-parallel', 'Batteries and Bulbs as DC Circuit Example (bulbs in series and parallel)', 'electric/batbulb2.html', [
    'measured lamp resistance 9.3 Ω when brightly lit and 3.58 Ω when dimly lit; the hotter filament has the higher resistance',
  ]),
  hp('hyperphysics-dc-series-parallel', 'DC Circuit Examples (DC parallel circuit)', 'electric/dcex3.html', [
    'in a parallel circuit the entire battery voltage is applied to each resistor; in a series circuit the entire current flows through each resistor and the voltage is divided',
  ]),
  hp('hyperphysics-household-wiring', 'Household Electric Circuits', 'electric/hsehld.html', [
    'US household 120 V circuits are wired in parallel, so appliances get the same voltage, draw different currents and can be used independently',
  ]),
  hp('hyperphysics-capacitance', 'Capacitance', 'electric/capac.html', [
    'capacitance is typified by a parallel-plate arrangement and defined by charge storage, C = Q/V with Q the magnitude of charge on each plate; a battery transports charge from one plate to the other until the plates’ voltage equals the battery voltage',
  ]),
  hp('hyperphysics-parallel-plate', 'Parallel Plate Capacitor', 'electric/pplate.html', [
    'the farad, the SI unit of capacitance, equals a coulomb per volt',
  ]),
  hp('hyperphysics-dielectric', 'Dielectrics', 'electric/dielec.html', [
    'the dielectric between capacitor plates must be a good electric insulator so as to minimise DC leakage current; a dielectric raises the capacitance by the factor k',
  ]),
  hp('hyperphysics-capacitor-charging', 'Charging a Capacitor', 'electric/capchg.html', [
    'with a battery, series resistor and capacitor the initial current is high and asymptotically approaches zero as the capacitor charges to the battery voltage; charging stores energy in the electric field between the plates; rate described by the time constant RC',
  ]),
  hp('hyperphysics-capacitor-energy', 'Energy Stored on a Capacitor', 'electric/capeng.html', [
    'the energy stored on a capacitor is stored in its electric field; only half of the work QV appears as stored energy, and when charging through a finite resistance half the battery’s energy is dissipated as heat in the resistor',
  ]),
];
