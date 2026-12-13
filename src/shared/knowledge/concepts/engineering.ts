import type { Concept } from '../schema';

/**
 * Engineering concepts (T-B4). Text written for Voyager Ventures; laws and formulas follow the cited
 * sources (src/shared/sources/sources.ts and src/shared/knowledge/sources/applied.ts). Worked numbers are
 * arithmetic examples, not measurements.
 */
const CIRCUITS_VIEW = { label: 'Circuits (Ohm, Kirchhoff, RC)', route: '#/engineering/machines?tab=circuits' };
const CIRCUIT_TAX = ['engineering', 'electrical-engineering', 'circuit-analysis'];
const SEMI_TAX = ['engineering', 'electrical-engineering', 'semiconductor-devices'];
const FLUID_TAX = ['engineering', 'mechanical-engineering', 'fluid-systems'];

export const CONCEPTS: Concept[] = [
  {
    slug: 'ohms-law-engineering',
    title: 'Ohm’s law in circuit design',
    aliases: ['V = IR', 'Ohm’s law', 'resistance calculation'],
    discipline: 'engineering',
    taxonomy: CIRCUIT_TAX,
    summary: 'For an ohmic component, voltage equals current times resistance — a simple, useful tool for analysing circuits.',
    levels: {
      foundational: {
        body: [
          'Voltage (the electrical “push”, in volts) drives current (the flow of charge, in amperes) through a component. Resistance (in ohms) is how strongly the component opposes that flow.',
          'Ohm’s law links them: voltage = current × resistance. A lamp connected to a higher-voltage battery draws more current through the same resistance, so it dissipates more power.',
        ],
      },
      intermediate: {
        body: [
          'Knowing any two of voltage, current and resistance, engineers use Ohm\'s law to find the third: the current a load draws, the resistance needed, or the voltage across a part.',
          'Example arithmetic: 18 V across 3 Ω gives 6 A. Components that obey this straight-line relation are called ohmic; those whose resistance changes with voltage or current are nonlinear.',
        ],
        steps: ['Identify the two known quantities.', 'Rearrange: I = V/R, R = V/I, or V = IR.', 'Check units: volts, amperes, ohms.'],
      },
      advanced: {
        body: [
          'Ohm\'s law has limits: the resistance of most metals changes with temperature, and some parts, such as lamp filaments and ionised gases, have nonlinear current–voltage curves.',
          'Resistance is measured with an ohmmeter, which uses an internal battery to drive current through it, or, for low values, a four-wire (Kelvin) measurement that avoids errors from wire resistance.',
        ],
      },
    },
    analogy: {
      text: 'Water pressure pushes water through a narrow pipe; a narrower pipe (more resistance) lets less water through at the same pressure.',
      limits: 'For water the relationship between pressure, flow and resistance is more complex than Ohm\'s law is for electric current.',
    },
    equations: [
      {
        name: 'Ohm’s law',
        expr: 'V = I·R',
        variables: [
          { symbol: 'V', meaning: 'voltage across the component', unit: 'V' },
          { symbol: 'I', meaning: 'current through it', unit: 'A' },
          { symbol: 'R', meaning: 'resistance', unit: 'Ω' },
        ],
        validity: 'Conductors at a given temperature whose resistance stays constant; not nonlinear devices.',
      },
    ],
    misconceptions: [
      { claim: 'Ohm’s law applies to every electrical component.', correction: 'Only to ohmic ones. A diode\'s current and voltage follow an exponential relationship, so it does not behave like a resistor.' },
      { claim: 'A battery supplies a fixed current.', correction: 'A battery supplies a (roughly) fixed voltage; the current depends on the resistance connected to it.' },
    ],
    history: [{ text: 'Georg Ohm published his mathematical treatment of the galvanic circuit in 1827.', source: 'mactutor-ohm-biography' }],
    prerequisites: [],
    related: ['kirchhoff-circuit-laws', 'series-parallel-resistors', 'electrical-power-dissipation', 'current-voltage-resistance'],
    simulations: ['circuit-builder'],
    views: [CIRCUITS_VIEW],
    terms: ['ohmic-device', 'load-resistance'],
    sources: ['ohm-1827', 'hyperphysics-ohm', 'mit-6002-l2-kvl-kcl', 'mit-802-ch7-dc-circuits', 'kuphaldt-lec-dc-ch2-ohms-law',
      'kuphaldt-lec-dc-ch5-series-parallel', 'kuphaldt-lec-dc-ch8-dc-metering', 'kuphaldt-lec-semi-ch3-diodes',
      'hyperphysics-water-analogy', 'mactutor-ohm-biography', 'physics-info-batteries-in-circuits'],
    crossField: [
      {
        discipline: 'physics',
        concept: 'current-voltage-resistance',
        text: [
          'Treated as a property of materials, a material is called ohmic when the ratio of voltage to current stays constant over a wide range of voltages. At the microscopic level, Ohm\'s law rests on the drift velocity of charges being proportional to the electric field in the conductor. Here the same relation is a design rule.',
          'Engineers also allow for parts that are not ideal: a real battery has internal resistance, so its terminal voltage under load is less than its emf.',
        ],
      },
    ],
    keywords: ['resistor', 'current', 'voltage', 'ohm', 'circuit'],
  },
  {
    slug: 'kirchhoff-circuit-laws',
    title: 'Kirchhoff’s circuit laws',
    aliases: ['Kirchhoff’s rules', 'junction rule', 'loop rule', 'KCL', 'KVL'],
    discipline: 'engineering',
    taxonomy: CIRCUIT_TAX,
    summary: 'Current into a junction equals current out; voltages around any closed loop sum to zero. Together they let you find the currents in any DC circuit.',
    levels: {
      foundational: {
        body: [
          'Two simple rules let you work out the currents in any DC circuit. First: at a junction where wires meet, all the current flowing in must flow out — charge is not lost or created. Second: going round any closed loop, the voltage changes add up to zero.',
          'Like cars at a road junction: every car that arrives must leave by some road.',
        ],
      },
      intermediate: {
        body: [
          'The junction rule (Kirchhoff’s current law) follows from conservation of charge. The loop rule (Kirchhoff’s voltage law) follows from conservation of energy: a charge that goes round a loop returns to the same potential.',
          'To analyse a circuit, assume a direction for each unknown current, write junction and loop equations until you have one for every unknown, and solve the simultaneous equations. A negative answer just means the current flows opposite to the guess.',
        ],
        steps: [
          'Label branch currents and choose directions.',
          'Write junction equations: Σ I_in = Σ I_out.',
          'Write loop equations: Σ ΔV = 0, with sign rules for sources and resistors.',
          'Solve the linear system.',
        ],
      },
      advanced: {
        body: [
          'Nodal analysis writes the current law at each node in terms of unknown node voltages, using conductances, and solves the resulting system of equations. The loop law fails when changing magnetic flux threads a loop: then the loop integral of E equals minus the rate of change of flux, not zero.',
        ],
      },
    },
    equations: [
      {
        name: 'Junction (current) law',
        expr: 'Σ I_in = Σ I_out',
        variables: [{ symbol: 'I', meaning: 'branch currents at one junction', unit: 'A' }],
        validity: 'Steady currents; no charge accumulates at the node.',
      },
      {
        name: 'Loop (voltage) law',
        expr: 'Σ ΔV = 0 around any closed loop',
        variables: [{ symbol: 'ΔV', meaning: 'potential change across each element in the loop', unit: 'V' }],
        validity: 'No significant changing magnetic flux through the loop.',
      },
    ],
    misconceptions: [
      { claim: 'Current gets used up as it passes through a bulb.', correction: 'Charge is not used up: in a steady circuit as much current flows back into the battery as flows out; what the circuit uses is energy.' },
    ],
    history: [{ text: 'Gustav Kirchhoff stated the junction and loop laws in 1845.', source: 'utexas-fitzpatrick-kirchhoff' }],
    prerequisites: ['ohms-law-engineering'],
    related: ['series-parallel-resistors', 'voltage-divider', 'kirchhoffs-circuit-rules'],
    simulations: ['circuit-builder'],
    views: [CIRCUITS_VIEW],
    terms: ['circuit-node', 'circuit-loop', 'nodal-analysis'],
    sources: ['kirchhoff-1845', 'mit-6002-l2-kvl-kcl', 'mit-802-ch7-dc-circuits', 'hyperphysics-ohm',
      'utexas-fitzpatrick-kirchhoff', 'utexas-fitzpatrick-induction', 'utexas-fitzpatrick-circuits',
      'kuphaldt-dc-ch10-network-analysis'],
    crossField: [
      {
        discipline: 'physics',
        concept: 'kirchhoffs-circuit-rules',
        text: [
          'The physics page derives the two rules from conservation. The junction rule holds because otherwise charge would build up at the junction; the loop rule holds because the electrostatic force is conservative, so no net work is done carrying a charge round a closed loop. It then uses them to explain series and parallel circuits. Engineers can organise the work with the node voltage method: select a reference node, write a KCL equation for each other node in terms of the unknown node voltages, and solve the system.',
        ],
      },
    ],
    keywords: ['KCL', 'KVL', 'node', 'mesh', 'network analysis'],
  },
  {
    slug: 'series-parallel-resistors',
    title: 'Series and parallel circuits',
    aliases: ['equivalent resistance', 'resistors in series', 'resistors in parallel'],
    discipline: 'engineering',
    taxonomy: CIRCUIT_TAX,
    summary: 'In series the current is shared and resistances add; in parallel the voltage is shared and conductances add.',
    levels: {
      foundational: {
        body: [
          'In a series circuit, parts are connected one after another with no branches, so the same current passes through each. A break anywhere opens the only path, and an open circuit carries no current.',
          'In a parallel circuit, each part is connected across the same two points, so each has the same voltage across it. Loads such as household lamps are connected in parallel across the power wiring.',
        ],
      },
      intermediate: {
        body: [
          'Series: with only one path, the current is the same in each resistor; the voltage drops add up to the supply voltage, and the equivalent resistance is the sum R₁ + R₂ + …',
          'Parallel: the voltage across each branch is the same, the supply current divides among the branches, and the equivalent resistance follows from 1/R = 1/R₁ + 1/R₂ + …. Every branch adds a term, so an extra branch lowers the total. A branch with zero resistance — a short circuit — would in theory draw unlimited current from the source.',
          'Conductance, G = 1/R, measures how easily current flows through a part. In parallel, conductances simply add: G = G₁ + G₂ + …',
        ],
      },
      advanced: {
        body: [
          'Real networks are reduced step by step, replacing series and parallel groups by their equivalents. A network that is not made only of such groups, such as a bridge, is solved with Kirchhoff’s laws or the node method.',
          'Real power sources have resistance of their own. An ideal ammeter would have zero resistance and an ideal voltmeter infinite resistance. When these resistances are not negligible, they must be included in the network.',
        ],
      },
    },
    equations: [
      {
        name: 'Series',
        expr: 'R_s = R₁ + R₂ + … + R_N',
        variables: [{ symbol: 'R_s', meaning: 'equivalent series resistance', unit: 'Ω' }, { symbol: 'Rᵢ', meaning: 'individual resistances', unit: 'Ω' }],
      },
      {
        name: 'Parallel',
        expr: '1/R_p = 1/R₁ + 1/R₂ + … + 1/R_N',
        variables: [{ symbol: 'R_p', meaning: 'equivalent parallel resistance', unit: 'Ω' }, { symbol: 'Rᵢ', meaning: 'individual resistances', unit: 'Ω' }],
        validity: 'Ohmic resistors; ideal connecting wires.',
      },
    ],
    misconceptions: [
      { claim: 'Adding more resistors always increases total resistance.', correction: 'Only in series. In parallel, each extra branch gives current another path, so total resistance falls.' },
    ],
    prerequisites: ['ohms-law-engineering'],
    related: ['kirchhoff-circuit-laws', 'voltage-divider', 'electrical-power-dissipation'],
    simulations: ['circuit-builder'],
    views: [CIRCUITS_VIEW],
    terms: ['equivalent-resistance'],
    sources: ['mit-802-ch7-dc-circuits', 'mit-6002-l2-kvl-kcl', 'kuphaldt-lec-dc-ch5-series-parallel',
      'kuphaldt-lec-dc-ch7-series-parallel-combination', 'kuphaldt-lec-dc-ch8-dc-metering',
      'kuphaldt-lec-dc-ch10-network-analysis'],
    keywords: ['series', 'parallel', 'resistor network', 'equivalent'],
  },
  {
    slug: 'voltage-divider',
    title: 'The voltage divider',
    aliases: ['potential divider'],
    discipline: 'engineering',
    taxonomy: CIRCUIT_TAX,
    summary: 'Two resistors in series split a voltage in proportion to their resistances — widely used in electric meter circuits.',
    levels: {
      foundational: {
        body: [
          'Put two resistors one after the other across a battery and the battery’s voltage is shared between them. The bigger resistor gets the bigger share.',
          'Dividers are often used to get a voltage different from the one the available battery gives.',
        ],
      },
      intermediate: {
        body: [
          'The same current flows through both series resistors, I = V_in/(R₁ + R₂), so the output taken across R₂ is V_out = I·R₂ = V_in·R₂/(R₁ + R₂). The ratio V_out/V_in is fixed by the two resistors alone.',
          'Making R₂ larger compared with R₁ gives a larger output voltage.',
        ],
      },
      advanced: {
        body: [
          'The basic formula gives the open-circuit output, with no load connected. A load R_L connected across R₂ is in parallel with it, so the output is set by R₂ and R_L in parallel. A load smaller than R₂ pulls the output down and makes the supply deliver more current and power.',
          'Circuit analysis makes this precise. Seen from its output, the divider can be replaced by a single voltage source in series with one resistance — its Thévenin equivalent.',
        ],
      },
    },
    equations: [
      {
        name: 'Unloaded divider',
        expr: 'V_out = V_in · R₂ / (R₁ + R₂)',
        variables: [
          { symbol: 'V_in', meaning: 'voltage across the pair', unit: 'V' },
          { symbol: 'V_out', meaning: 'voltage across R₂', unit: 'V' },
          { symbol: 'R₁, R₂', meaning: 'the two series resistances', unit: 'Ω' },
        ],
        validity: 'No current drawn at the output. A load across R₂ is in parallel with it and lowers V_out.',
      },
    ],
    prerequisites: ['series-parallel-resistors'],
    related: ['kirchhoff-circuit-laws'],
    simulations: ['circuit-builder'],
    views: [CIRCUITS_VIEW],
    terms: [],
    sources: ['mit-802-ch7-dc-circuits', 'hyperphysics-voltage-divider', 'mit-6002-l3-thevenin',
      'kuphaldt-lec-dc-ch6-divider-circuits', 'kuphaldt-lec-dc-ch8-dc-metering', 'kuphaldt-lec-dc-ch10-network-analysis'],
    keywords: ['divider', 'potentiometer', 'sensor', 'reference voltage'],
  },
  {
    slug: 'electrical-power-dissipation',
    title: 'Electrical power and heating',
    aliases: ['P = IV', 'Joule heating', 'I²R loss'],
    discipline: 'engineering',
    taxonomy: CIRCUIT_TAX,
    summary: 'Power delivered to a component is current times voltage; in a resistor it all becomes heat, rising with the square of current.',
    levels: {
      foundational: {
        body: [
          'Power is how fast energy is transferred, measured in watts. For an electrical device it equals voltage × current. A 3.6 kW immersion heater running at 200 V draws a current of 18 A.',
          'Every resistor turns some electrical energy into heat as current overcomes its resistance. In power lines that heating is a loss: about 5% of U.S. electricity is lost in transmission and distribution.',
        ],
      },
      intermediate: {
        body: [
          'P = IV gives the instantaneous power in both DC and AC circuits. For a resistor, substituting Ohm’s law gives P = I²R = V²/R. Because heating grows with the square of current, doubling the current through the same resistance quadruples the heat.',
          'This is why electricity is transmitted at high voltage: for the same power, a higher voltage needs a lower current, and the I²R loss in the lines falls.',
        ],
      },
      advanced: {
        body: [
          'Components carry a power rating; a part run beyond it overheats and can be damaged or fail. For AC, the formulas use root-mean-square values, and with reactive loads the average power is I_rms·V_rms·cos φ.',
        ],
      },
    },
    equations: [
      {
        name: 'Electric power',
        expr: 'P = I·V',
        variables: [
          { symbol: 'P', meaning: 'power', unit: 'W' },
          { symbol: 'I', meaning: 'current', unit: 'A' },
          { symbol: 'V', meaning: 'voltage across the device', unit: 'V' },
        ],
      },
      {
        name: 'Power in a resistor',
        expr: 'P = I²·R = V²/R',
        variables: [{ symbol: 'R', meaning: 'resistance', unit: 'Ω' }],
        validity: 'Ohmic resistors (DC, or AC with rms values and purely resistive loads).',
      },
    ],
    misconceptions: [
      { claim: 'A higher-resistance bulb always glows brighter.', correction: 'It depends on the circuit. Applying Ohm\'s law and the power relationship to each circuit explains which bulb is brighter in parallel and which in series.' },
    ],
    prerequisites: ['ohms-law-engineering'],
    related: ['series-parallel-resistors'],
    simulations: ['circuit-builder', 'ac-dc'],
    views: [
      CIRCUITS_VIEW,
      { label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' },
    ],
    terms: ['power-rating'],
    sources: ['eia-td-losses', 'hyperphysics-electric-power', 'hyperphysics-ac-power', 'hyperphysics-bulbs-series-parallel',
      'physics-info-electric-power', 'kuphaldt-lec-dc-ch2-ohms-law', 'schoolphysics-electrical-power'],
    keywords: ['watt', 'heat', 'transmission loss', 'power'],
  },
  {
    slug: 'rc-time-constant',
    title: 'Capacitor charging and the RC time constant',
    aliases: ['RC circuit', 'time constant', 'capacitor discharge'],
    discipline: 'engineering',
    taxonomy: CIRCUIT_TAX,
    summary: 'A capacitor charged through a resistor fills quickly at first, then slowly; the time scale is τ = RC.',
    levels: {
      foundational: {
        body: [
          'A capacitor stores electric charge. Connected to a battery through a resistor, it charges quickly at first and then more and more slowly as it nears full.',
          'As the capacitor charges its voltage rises toward the source voltage, so the charging current keeps falling and decays to zero once they are equal.',
        ],
      },
      intermediate: {
        body: [
          'As the capacitor charges, the voltage across it (q/C) rises and less of the supply voltage is left across the resistor, so the current — and the rate of charging — falls. The charge approaches its final value Q = C·V exponentially.',
          'The time constant τ = RC sets the pace and is measured in seconds. After one τ the charge has reached about 63 % of its final value, and the charging current has fallen to 37 % of its starting value. Larger R or larger C means slower charging.',
        ],
      },
      advanced: {
        body: [
          'A capacitor holds charge q = C·v, and the current is the rate at which that charge changes, i = dq/dt. It stores energy in its electric field, and a charged capacitor tends to stay charged, so its voltage carries a memory of what happened before. Kirchhoff’s loop rule for a source V driving R and C in series gives V = R·dq/dt + q/C. For any starting and final value, the change equals (Final − Start) multiplied by 1 − e^(−t/RC), a universal formula that works for both charging and discharging. This is why digital circuits have delays: the gate of a MOSFET behaves as a capacitor, so a logic signal driven through a resistance rises and falls along these exponentials instead of switching instantly.',
        ],
      },
    },
    equations: [
      {
        name: 'Charging',
        expr: 'q(t) = Q·(1 − e^(−t/τ)),  τ = R·C',
        variables: [
          { symbol: 'q(t)', meaning: 'charge on the capacitor at time t', unit: 'C' },
          { symbol: 'Q', meaning: 'final charge, C·V', unit: 'C' },
          { symbol: 't', meaning: 'time since the switch closed', unit: 's' },
          { symbol: 'τ', meaning: 'time constant', unit: 's' },
          { symbol: 'R', meaning: 'series resistance', unit: 'Ω' },
          { symbol: 'C', meaning: 'capacitance', unit: 'F' },
        ],
        validity: 'Constant battery voltage; capacitor uncharged when the switch closes.',
      },
      {
        name: 'Discharging',
        expr: 'q(t) = Q·e^(−t/τ)',
        variables: [{ symbol: 'Q', meaning: 'initial charge', unit: 'C' }],
      },
    ],
    misconceptions: [
      { claim: 'A capacitor is fully charged after one time constant.', correction: 'After one τ it is about 63 % charged; in principle it approaches full charge only asymptotically.' },
    ],
    prerequisites: ['kirchhoff-circuit-laws', 'exponential-growth-decay'],
    related: ['differential-equations', 'rc-circuit-time-constant'],
    simulations: ['rc-capacitor'],
    views: [CIRCUITS_VIEW],
    terms: ['time-constant', 'capacitance-term'],
    sources: ['mit-802-ch7-dc-circuits', 'mit-6002-l12-rc', 'utexas-fitzpatrick-rc-circuit', 'hyperphysics-capacitor-charging',
      'hyperphysics-capacitor-discharge', 'physics-info-rc-circuits', 'kuphaldt-dc-ch13-capacitors', 'fitzpatrick-316-capacitance', 'kuphaldt-dc-ch16-rc-lr-time-constants', 'mit-6004-cmos'],
    crossField: [
      {
        discipline: 'physics',
        concept: 'rc-circuit-time-constant',
        text: [
          'The physics page starts from what a capacitor is — charge stored on two plates, so much charge per volt — and derives the exponential charging and discharging from Kirchhoff’s loop rule. τ = RC sets the time scale: after one τ the charging current has fallen to 37 % of its starting value.',
          'This page uses the same first-order differential equation as a working tool. Engineers read τ as the delay a circuit introduces: a logic gate’s output rises exponentially, with time constant RC, as it charges the capacitance of the inputs it drives.',
        ],
      },
    ],
    keywords: ['capacitor', 'RC', 'filter', 'timing', 'exponential'],
  },
  {
    slug: 'bernoulli-and-continuity',
    title: 'Flow in pipes: continuity and Bernoulli’s equation',
    aliases: ['Bernoulli’s principle', 'Bernoulli equation', 'continuity equation', 'Venturi effect'],
    discipline: 'engineering',
    taxonomy: FLUID_TAX,
    summary: 'Fluid speeds up where a pipe narrows, and where it flows faster its pressure is lower — under stated ideal conditions.',
    levels: {
      foundational: {
        body: [
          'Narrow the opening and the water comes out faster: the same volume must get through a smaller opening each second.',
          'Bernoulli’s idea adds that, in smooth flow, where a fluid moves faster its pressure is lower. Engineers use this to measure flow speed, for example with an aircraft’s pitot-static tube.',
        ],
      },
      intermediate: {
        body: [
          'Continuity: for a fluid that cannot be compressed, the volume flow rate Q = A·v is the same everywhere along a pipe, so A₁v₁ = A₂v₂ — halve the area and the speed doubles.',
          'Bernoulli: along a streamline, p + ½ρv² + ρgh stays constant. At constant height, a rise in speed means a fall in pressure. A Venturi meter uses the pressure drop in a narrow throat to measure flow rate.',
        ],
      },
      advanced: {
        body: [
          'Bernoulli’s equation is an energy balance per unit volume and holds only under restrictive assumptions: steady flow, incompressible fluid (flow speed well below the speed of sound for gases), no viscous losses, no heat or work added, and along one streamline. Real pipes lose pressure to fluid friction; more accurate models combine Bernoulli’s equation with Poiseuille’s law. In terms of measurement, a Pitot tube reads total pressure p_t = p_s + ½ρV², so the difference from static pressure gives the speed.',
        ],
      },
    },
    analogy: {
      text: 'Traffic on a motorway speeds up where lanes merge so the same number of cars per minute gets through.',
      limits: 'Cars do not exert pressure on each other the way fluid parcels do, and real traffic often jams instead — the analogy only illustrates continuity, not Bernoulli’s pressure–speed link.',
    },
    equations: [
      {
        name: 'Continuity (incompressible)',
        expr: 'A₁·v₁ = A₂·v₂',
        variables: [
          { symbol: 'A', meaning: 'pipe cross-sectional area', unit: 'm²' },
          { symbol: 'v', meaning: 'average flow speed', unit: 'm/s' },
        ],
        validity: 'Constant-density fluid; apply with caution to gases that are compressed or expanded.',
      },
      {
        name: 'Bernoulli’s equation',
        expr: 'p + ½ρv² + ρgh = constant',
        variables: [
          { symbol: 'p', meaning: 'static pressure', unit: 'Pa' },
          { symbol: 'ρ', meaning: 'fluid density', unit: 'kg/m³' },
          { symbol: 'v', meaning: 'flow speed', unit: 'm/s' },
          { symbol: 'g', meaning: 'gravitational acceleration', unit: 'm/s²' },
          { symbol: 'h', meaning: 'height', unit: 'm' },
        ],
        validity: 'Steady, incompressible, inviscid flow along a streamline with no heat or work added.',
      },
    ],
    misconceptions: [
      { claim: 'Bernoulli’s equation holds everywhere in any flow.', correction: 'It holds along a streamline in steady, incompressible, frictionless flow; viscous, turbulent or compressible flows need corrections.' },
      { claim: 'Fast-moving fluid always has low pressure, so it pulls things in.', correction: 'Bernoulli compares points on the same streamline; the constant can differ from one streamline to another.' },
    ],
    prerequisites: [],
    related: ['buoyancy-flotation'],
    simulations: ['bernoulli'],
    views: [],
    terms: ['dynamic-pressure', 'streamline', 'volume-flow-rate'],
    sources: ['nasa-grc-bernoulli', 'physinfo-fluid-flow-summary', 'hyperphysics-bernoulli', 'hyperphysics-venturi'],
    keywords: ['fluid', 'pipe', 'Venturi', 'Pitot', 'pressure', 'flow rate'],
  },
  {
    slug: 'buoyancy-flotation',
    title: 'Buoyancy and flotation',
    aliases: ['Archimedes’ principle', 'buoyant force', 'upthrust'],
    discipline: 'engineering',
    taxonomy: FLUID_TAX,
    summary: 'A fluid pushes up on an immersed object with a force equal to the weight of fluid it displaces; average density decides float or sink.',
    levels: {
      foundational: {
        body: [
          'Water pushes up on anything placed in it. That upward push, called buoyancy, equals the weight of the water the object moves out of the way. A steel ship floats because its average density (steel plus the air inside) is less than water’s. A solid lump of iron, by contrast, sinks.',
        ],
      },
      intermediate: {
        body: [
          'Pressure increases with depth, so the fluid pushes harder on the bottom of an object than on its top; the net upward force is the buoyant force. Archimedes’ principle: F_B equals the weight of displaced fluid, ρ_fluid·V_displaced·g.',
          'An object floats if its average density is less than the fluid’s. A floating object sinks until it displaces its own weight; the fraction submerged equals its density divided by the fluid’s density.',
        ],
      },
      advanced: {
        body: [
          'Stability matters too: when a floating body tilts, its centre of buoyancy shifts, and if the metacentre lies above the centre of gravity the resulting righting torque reduces the tilt. The same principle works in air: the upthrust is small but enough to support a helium-filled balloon or a hot-air balloon. Density of an irregular object can be measured by weighing it in air and submerged: the apparent loss of weight equals the buoyant force.',
        ],
      },
    },
    equations: [
      {
        name: 'Archimedes’ principle',
        expr: 'F_B = ρ_f · V_d · g',
        variables: [
          { symbol: 'F_B', meaning: 'buoyant force', unit: 'N' },
          { symbol: 'ρ_f', meaning: 'fluid density', unit: 'kg/m³' },
          { symbol: 'V_d', meaning: 'volume of fluid displaced', unit: 'm³' },
          { symbol: 'g', meaning: 'gravitational acceleration', unit: 'm/s²' },
        ],
        validity: 'Fluid at rest in uniform gravity.',
      },
      {
        name: 'Fraction submerged (floating)',
        expr: 'V_sub / V = ρ_obj / ρ_f',
        variables: [
          { symbol: 'V_sub / V', meaning: 'fraction of the object’s volume below the surface' },
          { symbol: 'ρ_obj', meaning: 'average density of the object', unit: 'kg/m³' },
        ],
        validity: 'Floating objects only (ρ_obj < ρ_f).',
      },
    ],
    misconceptions: [
      { claim: 'Heavy things sink and light things float.', correction: 'Density, not weight alone, decides it: an object denser than the fluid sinks, a less dense one floats.' },
      { claim: 'Buoyancy depends on how deep the object is.', correction: 'For a fully submerged object in an incompressible fluid, the buoyant force does not change with depth; it depends on displaced volume.' },
    ],
    prerequisites: [],
    related: ['bernoulli-and-continuity'],
    simulations: ['bernoulli'],
    views: [],
    terms: ['buoyant-force', 'average-density'],
    sources: ['archimedes-heath', 'physinfo-buoyancy-summary', 'hyperphysics-buoyancy', 'schoolphysics-icebergs', 'schoolphysics-floating-sinking', 'schoolphysics-archimedes-principle', 'utexas-fitzpatrick-336l-floating-stability'],
    keywords: ['float', 'sink', 'ship', 'density', 'upthrust', 'Archimedes'],
  },
  {
    slug: 'heat-engine-efficiency',
    title: 'Heat engines and the Carnot limit',
    aliases: ['heat engine', 'Carnot efficiency', 'thermal efficiency', 'Otto cycle'],
    discipline: 'engineering',
    taxonomy: ['engineering', 'mechanical-engineering', 'heat-engines'],
    summary: 'A heat engine turns part of the heat flowing from hot to cold into work; no engine can beat the Carnot efficiency 1 − T_c/T_h.',
    levels: {
      foundational: {
        body: [
          'A heat engine — a car engine, a steam turbine, a jet engine — uses heat flowing from something hot to something cold to do useful work. Some heat must always be exhausted to the cold side; for a car engine, the cold side is the surrounding environment.',
          'The hotter the hot side compared with the cold side, the larger the share of heat that can become work.',
        ],
      },
      intermediate: {
        body: [
          'Efficiency is the work out divided by the heat taken in from the hot reservoir, e = W/Q_h. Sadi Carnot (1824) showed that the best possible efficiency depends only on the two temperatures.',
          'A petrol engine follows (roughly) the Otto cycle: intake, compression, combustion at nearly constant volume, power stroke, exhaust. The real engine’s pressure–volume loop has a similar shape to the ideal one, but encloses less area, so it does less work.',
        ],
        steps: ['Take in heat Q_h from the hot source.', 'Convert part of it to work W.', 'Reject the rest, Q_c = Q_h − W, to the cold sink.', 'Return to the starting state and repeat.'],
      },
      advanced: {
        body: [
          'Carnot’s principle: no engine working between two reservoirs at fixed temperatures can be more efficient than a reversible engine, whose efficiency is 1 − T_c/T_h with temperatures in kelvin. It follows from the second law of thermodynamics. Real engines fall well short of it because of friction, mechanical losses, leakage and similar effects.',
        ],
      },
    },
    equations: [
      {
        name: 'Thermal efficiency',
        expr: 'e = W / Q_h',
        variables: [
          { symbol: 'e', meaning: 'efficiency (dimensionless)' },
          { symbol: 'W', meaning: 'net work per cycle', unit: 'J' },
          { symbol: 'Q_h', meaning: 'heat taken from the hot reservoir per cycle', unit: 'J' },
        ],
      },
      {
        name: 'Carnot efficiency',
        expr: 'e_C = 1 − T_c / T_h',
        variables: [
          { symbol: 'T_c', meaning: 'absolute temperature of the cold reservoir', unit: 'K' },
          { symbol: 'T_h', meaning: 'absolute temperature of the hot reservoir', unit: 'K' },
        ],
        validity: 'Upper limit for any engine between two fixed temperatures; reached only by a reversible engine.',
      },
    ],
    misconceptions: [
      { claim: 'A perfect engine with no friction would be 100 % efficient.', correction: 'Even a frictionless reversible engine must reject heat; its efficiency is capped at 1 − T_c/T_h.' },
      { claim: 'The Carnot formula works with temperatures in °C.', correction: 'It requires absolute temperatures in kelvin.' },
    ],
    history: [
      { text: 'Carnot argued in 1824 that the motive power of heat is fixed only by the temperatures of the bodies between which it is transferred.', source: 'physinfo-entropy' },
      { text: 'Rankine described his steam-engine cycle in 1859.', source: 'physinfo-engines' },
    ],
    prerequisites: [],
    related: ['second-law-of-thermodynamics', 'ideal-gas-law'],
    simulations: ['ideal-gas'],
    views: [{ label: 'Heat engines (Carnot, Otto)', route: '#/engineering/machines?tab=engines' }],
    terms: ['thermal-efficiency', 'heat-reservoir'],
    sources: ['carnot-1824', 'rankine-1859', 'nasa-grc-otto', 'hyperphysics-heat-engines', 'hyperphysics-thermal-bottleneck',
      'hyperphysics-carnot-cycle', 'physinfo-engines', 'physinfo-entropy', 'hyperphysics-second-law'],
    keywords: ['engine', 'Carnot', 'Otto', 'thermodynamics', 'efficiency', 'second law'],
  },
  {
    slug: 'logic-gates',
    title: 'Logic gates',
    aliases: ['AND gate', 'OR gate', 'NOT gate', 'NAND gate', 'XOR gate', 'digital logic'],
    discipline: 'engineering',
    taxonomy: ['engineering', 'computing', 'digital-logic'],
    summary: 'Small circuits that compute AND, OR, NOT and their combinations on 1/0 signals; together they can implement any logic function.',
    levels: {
      foundational: {
        body: [
          'A logic gate is a tiny electronic circuit that takes on/off signals (1 or 0) and produces an on/off answer. An AND gate outputs 1 only if both inputs are 1; an OR gate outputs 1 if either is; a NOT gate flips its input. Example: a car alarm that sounds if the driver’s seatbelt is not fastened when the motor is running combines AND with NOT.',
        ],
      },
      intermediate: {
        body: [
          'Each gate is described by a truth table listing its output for every input combination. Common gates: AND, OR, NOT, NAND (NOT-AND), NOR (NOT-OR), XOR (1 when inputs differ) and XNOR.',
          'Gates combine into larger circuits: an XOR and an AND make a half adder that adds two bits; chains of adders add whole binary numbers. NAND on its own can build every other gate.',
        ],
      },
      advanced: {
        body: [
          'In hardware a gate is a few transistors acting as switches. Real gates take a finite time to produce a valid output (propagation delay), and they accept a range of voltages as 0 or 1, leaving noise margins. Designers simplify gate circuits with Boolean identities, and bound a circuit\'s delay by its slowest input-to-output path.',
        ],
      },
    },
    analogy: {
      text: 'Two light switches wired in series to one bulb make an AND gate; wired in parallel, an OR gate.',
      limits: 'A hand-operated switch just opens or closes; an electronic gate must accept slightly noisy inputs yet produce clean output levels.',
    },
    equations: [
      {
        name: 'Half adder',
        expr: 'S = A ⊕ B;  C = A·B',
        variables: [
          { symbol: 'A, B', meaning: 'input bits' },
          { symbol: 'S', meaning: 'sum bit (XOR)' },
          { symbol: 'C', meaning: 'carry bit (AND)' },
        ],
      },
    ],
    misconceptions: [
      { claim: 'XOR and OR are the same.', correction: 'OR gives 1 when both inputs are 1; XOR gives 0 in that case.' },
    ],
    history: [{ text: 'Shannon (1938) showed that relay switching circuits can be analysed with Boolean algebra.', source: 'kuphaldt-lec-digital-ch7-boolean-algebra' }],
    prerequisites: ['boolean-algebra'],
    related: ['transistor-switch'],
    simulations: [],
    views: [
      { label: 'Logic gates', route: '#/engineering?tab=gates' },
      { label: 'Binary adder', route: '#/engineering?tab=adder' },
      { label: 'Stored-program computer', route: '#/engineering/architecture' },
    ],
    terms: ['truth-table', 'half-adder', 'propagation-delay'],
    sources: ['shannon-1938', 'boole-1854', 'mit-6004-combinational-logic', 'mit-6004-digital-abstraction',
      'kuphaldt-lec-digital-ch7-boolean-algebra', 'kuphaldt-lec-digital-ch9-combinational-functions',
      'hyperphysics-transistor-gates', 'hyperphysics-xor-gate', 'bucknell-elec101-logic-lab'],
    keywords: ['AND', 'OR', 'NOT', 'NAND', 'XOR', 'binary', 'adder', 'digital'],
  },
  {
    slug: 'semiconductor-doping',
    title: 'Semiconductors and doping',
    aliases: ['n-type', 'p-type', 'band gap', 'holes'],
    discipline: 'engineering',
    taxonomy: SEMI_TAX,
    summary: 'Semiconductors like silicon conduct a little; adding tiny amounts of impurity (doping) controls whether electrons or holes carry current.',
    levels: {
      foundational: {
        body: [
          'A semiconductor is a material, such as silicon, whose electrical conductivity lies between that of a conductor and an insulator. Crucially, its conductivity can be changed on purpose.',
          'Doping means adding a tiny trace of another element. Some impurities add spare electrons that can move (n-type); others leave gaps, called holes, that behave like moving positive charges (p-type). Doped semiconductors are the basis of solid-state electronics.',
        ],
      },
      intermediate: {
        body: [
          'In a semiconductor the valence and conduction bands are separated by a small energy gap, so heat or other excitation can lift some electrons across.',
          'Silicon has four valence electrons. Adding an impurity with one more (arsenic) gives a donor: its extra electron becomes a carrier, making n-type material. Adding one with one fewer (aluminium) gives an acceptor: it leaves a hole, making p-type material where holes are the main carriers.',
        ],
      },
      advanced: {
        body: [
          'Donor levels lie near the top of the band gap, so their electrons are easily excited into the conduction band; acceptor levels let valence electrons be excited, leaving mobile holes. The current carried by pure silicon is small compared with that in doped silicon at the same temperature. Carrier density is measured with a combination of Hall-effect and resistivity measurements.',
        ],
      },
    },
    misconceptions: [
      { claim: 'Holes are positively charged particles.', correction: 'A hole is a missing electron in the valence band; it moves as nearby electrons shift into it, and behaves like a positive carrier.' },
      { claim: 'n-type material is negatively charged.', correction: 'When a donor\'s extra electron moves away, it leaves behind a fixed positive ion at the donor site.' },
    ],
    prerequisites: [],
    related: ['pn-junction-diode', 'transistor-switch'],
    simulations: [],
    views: [{ label: 'Semiconductors and the p-n junction', route: '#/engineering/semiconductors' }],
    terms: ['doping', 'electron-hole', 'donor-acceptor', 'band-gap-term'],
    sources: ['shockley-1949', 'hyperphysics-doped-semiconductors', 'hyperphysics-band-theory', 'hyperphysics-silicon-germanium',
      'hyperphysics-pn-junction', 'pveducation-doping', 'pveducation-band-gap', 'physics-info-semiconductors', 'nist-hall-effect'],
    keywords: ['silicon', 'dopant', 'band gap', 'carrier', 'chip'],
  },
  {
    slug: 'pn-junction-diode',
    title: 'The p-n junction diode',
    aliases: ['diode', 'p-n junction', 'rectifier', 'depletion layer'],
    discipline: 'engineering',
    taxonomy: SEMI_TAX,
    summary: 'Where p-type meets n-type silicon a barrier forms that lets current flow easily one way and almost not at all the other.',
    levels: {
      foundational: {
        body: [
          'A diode is an electrical one-way valve. It lets current pass in one direction and blocks it in the other.',
          'It is made by joining p-type and n-type semiconductor. Diodes are a basic tool for rectification in DC power supplies.',
        ],
      },
      intermediate: {
        body: [
          'At the junction, electrons from the n-side diffuse across and fill holes on the p-side, leaving a thin depletion layer with fixed charges on each side. Its electric field stops further diffusion.',
          'Forward bias (positive terminal to the p-side) narrows the layer and current flows easily. Reverse bias (positive to the n-side) widens it and only a tiny leakage current flows — until, at too great a voltage, the diode breaks down.',
        ],
      },
      advanced: {
        body: [
          'The ideal-diode equation gives the current as a function of voltage, rising exponentially with the applied voltage. A diode\'s voltage drop does not behave like a resistor\'s, so it is described by its current–voltage curve. Real diodes depart from the ideal law; an ideality factor n between 1 and 2 enters the exponent.',
        ],
      },
    },
    equations: [
      {
        name: 'Ideal diode equation',
        expr: 'I = I₀·(e^(eV/k_BT) − 1)',
        variables: [
          { symbol: 'I', meaning: 'net current', unit: 'A' },
          { symbol: 'I₀', meaning: 'saturation current', unit: 'A' },
          { symbol: 'e', meaning: 'elementary charge', unit: 'C' },
          { symbol: 'V', meaning: 'applied voltage across the diode', unit: 'V' },
          { symbol: 'k_B', meaning: 'Boltzmann constant', unit: 'J/K' },
          { symbol: 'T', meaning: 'absolute temperature', unit: 'K' },
        ],
        validity: 'Ideal diode; real diodes need an ideality factor n in the exponent.',
      },
    ],
    misconceptions: [
      { claim: 'A diode has zero current in reverse.', correction: 'A small reverse saturation current flows, and large reverse voltages cause breakdown.' },
    ],
    history: [{ text: 'Shockley published his theory of p-n junctions and junction transistors in 1949.', source: 'chm-1948-junction-transistor' }],
    prerequisites: ['semiconductor-doping'],
    related: ['transistor-switch', 'ohms-law-engineering'],
    simulations: [],
    views: [{ label: 'Semiconductors and the p-n junction', route: '#/engineering/semiconductors' }],
    terms: ['depletion-layer', 'forward-bias', 'reverse-bias'],
    sources: ['shockley-1949', 'hyperphysics-pn-junction', 'hyperphysics-diode', 'kuphaldt-lec-semi-ch3-diodes',
      'pveducation-diode-equation', 'pveducation-pn-junction-formation', 'chm-1948-junction-transistor'],
    keywords: ['diode', 'rectifier', 'junction', 'bias', 'LED', 'solar cell'],
  },
  {
    slug: 'transistor-switch',
    title: 'The transistor as amplifier and switch',
    aliases: ['transistor', 'bipolar junction transistor', 'BJT', 'integrated circuit'],
    discipline: 'engineering',
    taxonomy: SEMI_TAX,
    summary: 'A small current or voltage at one terminal controls a much larger current — enough to amplify signals or switch logic on and off.',
    levels: {
      foundational: {
        body: [
          'A transistor is an electrically controlled valve. A small signal at its control terminal turns a much larger current on, off, or anywhere in between.',
          'Used partly open, it amplifies: a low-power signal controls a much larger amount of power. Used fully on or off, it is a switch, and billions of these switches make up a computer chip.',
        ],
      },
      intermediate: {
        body: [
          'A junction transistor has three doped regions: emitter, base (the centre) and collector. A small base current I_B controls a larger collector current I_C ≈ β·I_B, where β is the current gain.',
          'In digital circuits the transistor is driven hard on or fully off, acting as an on-off switch. Logic gates are made from a few such switches.',
        ],
      },
      advanced: {
        body: [
          'β varies between devices and with temperature, so practical amplifiers use negative feedback to stabilise their operation. Most of today\'s transistors are field-effect transistors (MOSFETs), controlled by gate voltage rather than base current.',
        ],
      },
    },
    equations: [
      {
        name: 'Current gain',
        expr: 'I_C = β·I_B',
        variables: [
          { symbol: 'I_C', meaning: 'collector current', unit: 'A' },
          { symbol: 'I_B', meaning: 'base current', unit: 'A' },
          { symbol: 'β', meaning: 'current gain (dimensionless)' },
        ],
        validity: 'Bipolar transistor in its active (amplifying) region; not when saturated or cut off.',
      },
    ],
    misconceptions: [
      { claim: 'A transistor creates energy when it amplifies.', correction: 'The extra power comes from the power supply; the transistor only controls how much flows.' },
    ],
    history: [{ text: 'Kilby’s patent described a circuit with all components integrated into the body of semiconductor material.', source: 'google-patents-us3138743-kilby' }],
    prerequisites: ['pn-junction-diode'],
    related: ['logic-gates', 'semiconductor-doping'],
    simulations: [],
    views: [
      { label: 'Chips', route: '#/engineering/chips' },
      { label: 'Semiconductors', route: '#/engineering/semiconductors' },
    ],
    terms: ['current-gain'],
    sources: ['shockley-1949', 'kilby-us3138743', 'hyperphysics-bjt', 'hyperphysics-transistor-operation',
      'hyperphysics-transistor-gates', 'kuphaldt-lec-semi-ch4-bjt', 'mit-6004-cmos', 'physics-info-semiconductors',
      'google-patents-us3138743-kilby'],
    keywords: ['transistor', 'amplifier', 'switch', 'chip', 'MOSFET', 'BJT'],
  },
];
