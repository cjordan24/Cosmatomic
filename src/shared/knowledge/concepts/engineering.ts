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
    summary: 'For an ohmic component, voltage equals current times resistance — the first tool for sizing any circuit.',
    levels: {
      foundational: {
        body: [
          'Voltage (the electrical “push”, in volts) drives current (the flow of charge, in amperes) through a component. Resistance (in ohms) is how strongly the component opposes that flow.',
          'Ohm’s law links them: voltage = current × resistance. A torch bulb connected to a stronger battery glows brighter because more current flows through the same resistance.',
        ],
      },
      intermediate: {
        body: [
          'Engineers use V = IR three ways: to find the current a load will draw, to choose a resistor that limits current (for example to protect an LED), and to find the voltage dropped across a part.',
          'Example arithmetic: 12 V across 4 Ω gives 3 A. Components that obey this straight-line relation are called ohmic; those that do not — such as diodes — are nonohmic.',
        ],
        steps: ['Identify the two known quantities.', 'Rearrange: I = V/R, R = V/I, or V = IR.', 'Check units: volts, amperes, ohms.'],
      },
      advanced: {
        body: [
          'Ohm’s law is empirical, not fundamental: resistance of real conductors changes with temperature, and many devices (diodes, transistors, gas discharges) have curved current–voltage characteristics. For those, engineers linearise around an operating point using the small-signal resistance dV/dI.',
          'Resistance is measured with an ohmmeter (which drives a known current) or, for low values, a four-wire (Kelvin) measurement that excludes lead resistance.',
        ],
      },
    },
    analogy: {
      text: 'Water pressure pushes water through a narrow pipe; a narrower pipe (more resistance) lets less water through at the same pressure.',
      limits: 'Water flow in pipes is not linear in pressure once flow turns turbulent, and electric charge does not “fill up” a wire the way water fills a pipe.',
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
        validity: 'Ohmic components at constant temperature; not diodes, transistors or other nonlinear devices.',
      },
    ],
    misconceptions: [
      { claim: 'Ohm’s law applies to every electrical component.', correction: 'Only to ohmic ones. A diode’s current rises exponentially with voltage, so it has no single resistance.' },
      { claim: 'A battery supplies a fixed current.', correction: 'A battery supplies a (roughly) fixed voltage; the current depends on the resistance connected to it.' },
    ],
    history: [{ text: 'Georg Ohm published his mathematical treatment of the galvanic circuit in 1827.', source: 'ohm-1827' }],
    prerequisites: [],
    related: ['kirchhoff-circuit-laws', 'series-parallel-resistors', 'electrical-power-dissipation', 'current-voltage-resistance'],
    simulations: ['circuit-builder'],
    views: [CIRCUITS_VIEW],
    terms: ['ohmic-device', 'load-resistance'],
    sources: ['ohm-1827', 'hyperphysics-ohm', 'mit-6002-l2-kvl-kcl', 'mit-802-ch7-dc-circuits'],
    crossField: [
      {
        discipline: 'physics',
        concept: 'current-voltage-resistance',
        text: [
          'The physics page explains what current, voltage and resistance are and treats Ohm’s law as a property of materials: a material is called ohmic when the ratio V/I stays constant over a wide range of voltages. It asks why charge flows and when the straight-line relation holds.',
          'Here the same relation is a design rule. In circuit courses such as MIT’s 6.002 the resistor is one of a few ideal lumped elements — resistor V = IR, voltage source V = V₀, current source I = I₀ — and current is counted positive flowing into an element’s + terminal, so the power v·i it consumes comes out positive (6.002 calls this the associated variables discipline).',
          'Engineers also allow for parts that are not ideal: a real battery has internal resistance, so its terminal voltage drops as it delivers current, and resistors are made to a stated tolerance, marked on colour-coded resistors as 5 % (gold band) or 10 % (silver).',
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
    summary: 'Current into a junction equals current out; voltages around any closed loop sum to zero. Together they solve any circuit.',
    levels: {
      foundational: {
        body: [
          'Two simple rules let you work out any circuit. First: at a junction where wires meet, all the current flowing in must flow out — charge is not lost or created. Second: going round any closed loop, the voltage gains (from batteries) equal the voltage drops (across parts).',
          'Like cars at a road junction: every car that arrives must leave by some road.',
        ],
      },
      intermediate: {
        body: [
          'The junction rule (Kirchhoff’s current law) follows from conservation of charge. The loop rule (Kirchhoff’s voltage law) follows from conservation of energy: a charge that goes round a loop returns to the same potential.',
          'To analyse a circuit, label an unknown current in each branch with an assumed direction, write one junction equation per independent node and one loop equation per independent loop, and solve the simultaneous equations. A negative answer just means the current flows opposite to the guess.',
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
          'Nodal analysis — writing the current law at every node in terms of node voltages — gives a linear system G·v = i (conductance matrix G) that circuit simulators solve directly. The laws assume lumped elements: they break down when the circuit is comparable in size to the wavelength of the signals, or when changing magnetic flux threads a loop (then the loop integral of E is not zero).',
        ],
      },
    },
    equations: [
      {
        name: 'Junction (current) law',
        expr: 'Σ I_in = Σ I_out',
        variables: [{ symbol: 'I', meaning: 'branch currents at one junction', unit: 'A' }],
        validity: 'Steady or slowly varying currents; no charge accumulates at the node.',
      },
      {
        name: 'Loop (voltage) law',
        expr: 'Σ ΔV = 0 around any closed loop',
        variables: [{ symbol: 'ΔV', meaning: 'potential change across each element in the loop', unit: 'V' }],
        validity: 'Lumped circuits; no significant changing magnetic flux through the loop.',
      },
    ],
    misconceptions: [
      { claim: 'Current gets used up as it passes through a bulb.', correction: 'The same current leaves a bulb as enters it (junction rule); it is energy that is transferred, not charge.' },
    ],
    history: [{ text: 'Gustav Kirchhoff stated the junction and loop laws in 1845.', source: 'kirchhoff-1845' }],
    prerequisites: ['ohms-law-engineering'],
    related: ['series-parallel-resistors', 'voltage-divider', 'kirchhoffs-circuit-rules'],
    simulations: ['circuit-builder'],
    views: [CIRCUITS_VIEW],
    terms: ['circuit-node', 'circuit-loop', 'nodal-analysis'],
    sources: ['kirchhoff-1845', 'mit-6002-l2-kvl-kcl', 'mit-802-ch7-dc-circuits'],
    crossField: [
      {
        discipline: 'physics',
        concept: 'kirchhoffs-circuit-rules',
        text: [
          'The physics page derives the two rules from conservation. The junction rule holds because otherwise charge would build up at the junction; the loop rule holds because the electrostatic force is conservative, so no net work is done carrying a charge round a closed loop. It then uses them to explain series and parallel circuits.',
          'MIT’s 6.002 course shows how engineering inherits these laws: under the lumped matter discipline — no changing magnetic flux outside the elements and no net charge building up inside them — Maxwell’s equations reduce to the algebraic KVL and KCL. Engineers then organise the work with the node method: choose a ground node, take the other node voltages as unknowns, write KCL at every node except ground, and solve the resulting linear system.',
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
          'In a parallel circuit, each part is connected across the same two points, so each has the same voltage across it. Loads such as lamps and heaters are generally connected in parallel across the power supply.',
        ],
      },
      intermediate: {
        body: [
          'Series: because charge is conserved, the current is the same in each resistor; the voltage drops add up to the supply voltage, and the equivalent resistance is the sum R₁ + R₂ + … If one resistance is much larger than the others, it sets most of the total.',
          'Parallel: the voltage across each branch is the same, the supply current divides among the branches, and the equivalent resistance follows from 1/R = 1/R₁ + 1/R₂ + …. Every branch adds a term, so an extra branch lowers the total. If one branch has a much smaller resistance than the rest, almost all the current takes it — which is why a short circuit draws nearly all the current.',
          'Circuit engineers often work with conductance G = 1/R. In parallel, conductances simply add: G = G₁ + G₂ + …',
        ],
      },
      advanced: {
        body: [
          'Real networks are reduced step by step, replacing series and parallel groups by their equivalents. A network that is not made only of such groups, such as a bridge, is solved with Kirchhoff’s laws or the node method.',
          'Sources and meters have resistance of their own. A real battery has internal resistance, so its terminal voltage falls as it delivers current; an ideal ammeter would have zero resistance and an ideal voltmeter infinite resistance. When these resistances are not negligible, they must be included in the network.',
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
    sources: ['mit-802-ch7-dc-circuits', 'mit-6002-l2-kvl-kcl'],
    keywords: ['series', 'parallel', 'resistor network', 'equivalent'],
  },
  {
    slug: 'voltage-divider',
    title: 'The voltage divider',
    aliases: ['potential divider'],
    discipline: 'engineering',
    taxonomy: CIRCUIT_TAX,
    summary: 'Two resistors in series split a voltage in proportion to their resistances — the basis of sensors and level shifting.',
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
          'The formula assumes nothing draws current from the output. A load R_L connected across R₂ is in parallel with it, so the output is set by R₂ and R_L in parallel. A load smaller than R₂ pulls the output down and makes the supply deliver more current and power.',
          'Circuit analysis makes this precise. If a current I is fed into the output node, the node voltage is e = V·R₂/(R₁ + R₂) + I·R₁R₂/(R₁ + R₂). Seen from its output, the divider therefore behaves like a source of V·R₂/(R₁ + R₂) behind a resistance R₁R₂/(R₁ + R₂) — its Thévenin equivalent — and that internal resistance is why loading lowers the output.',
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
    sources: ['mit-802-ch7-dc-circuits', 'hyperphysics-voltage-divider', 'mit-6002-l3-thevenin'],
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
          'Power is how fast energy is transferred, measured in watts. For an electrical device it equals voltage × current. A kettle draws a large current to deliver a lot of power as heat.',
          'Every wire and resistor turns some electrical energy into heat. That is useful in a toaster, and wasteful in a power line.',
        ],
      },
      intermediate: {
        body: [
          'P = IV holds for any device. For a resistor, substituting Ohm’s law gives P = I²R = V²/R. Because heating grows with the square of current, doubling the current through the same resistance quadruples the heat.',
          'This is why electricity is transmitted at high voltage: for the same power, a higher voltage needs a lower current, and the I²R loss in the lines falls.',
        ],
      },
      advanced: {
        body: [
          'Components carry a power rating; exceeding it raises temperature until the part fails, so designs include a margin and heat-sinking. For AC, the formulas use root-mean-square values, and with reactive loads the average power is I_rms·V_rms·cos φ.',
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
      { claim: 'A higher-resistance bulb always glows brighter.', correction: 'It depends on the circuit. In parallel at fixed voltage, P = V²/R, so the lower-resistance bulb is brighter; in series, P = I²R favours the higher resistance.' },
    ],
    prerequisites: ['ohms-law-engineering'],
    related: ['series-parallel-resistors'],
    simulations: ['circuit-builder', 'ac-dc'],
    views: [
      CIRCUITS_VIEW,
      { label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' },
    ],
    terms: ['power-rating'],
    sources: ['eia-td-losses'],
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
          'The charge already on the capacitor makes it harder to add more, so the charging current keeps falling and drops to zero once the capacitor is full.',
        ],
      },
      intermediate: {
        body: [
          'As the capacitor charges, the voltage across it (q/C) rises and less of the supply voltage is left across the resistor, so the current — and the rate of charging — falls. The charge approaches its final value Q = C·V exponentially.',
          'The time constant τ = RC sets the pace and is measured in seconds. After one τ the capacitor voltage has reached 1 − e⁻¹ ≈ 0.632 of its final value; in each τ the charging current falls by a factor e⁻¹ ≈ 0.368, and so does the voltage of a discharging capacitor. Larger R or larger C means slower charging.',
        ],
      },
      advanced: {
        body: [
          'In circuit analysis the capacitor is an ideal lumped element with q = C·v and i = C·dv/dt. It stores energy ½C·v², so its voltage carries a memory of what happened before. Applying the node method to a source v_I driving R and C in series gives RC·dv_C/dt + v_C = v_I.',
          'For a step input V_I and a starting voltage V₀, the solution is v_C = V_I + (V₀ − V_I)·e^(−t/RC), which covers both charging and discharging. This is why digital circuits have delays: the gate of a MOSFET behaves as a capacitor, so a logic signal driven through a resistance rises and falls along these exponentials instead of switching instantly.',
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
        validity: 'Ideal capacitor and resistor, constant supply voltage.',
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
    sources: ['mit-802-ch7-dc-circuits', 'mit-6002-l12-rc'],
    crossField: [
      {
        discipline: 'physics',
        concept: 'rc-circuit-time-constant',
        text: [
          'The physics page starts from what a capacitor is — charge stored on two plates, so much charge per volt — and derives the exponential charging and discharging from Kirchhoff’s loop rule. Its interest is the exponential itself: τ = RC has units of seconds, and each τ shrinks the discharge by the same factor e⁻¹ ≈ 0.368.',
          'This page uses the same first-order equation, RC·dv/dt + v = v_I, as a working tool. Engineers usually reach it with the node method, solve it once in the general form v_C = V_I + (V₀ − V_I)·e^(−t/RC), and read τ as the delay a circuit introduces — for example, why a logic gate cannot switch instantly when its input behaves like a capacitor.',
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
          'Put your thumb over the end of a garden hose and the water shoots out faster: the same amount of water must get through a smaller opening each second.',
          'Bernoulli’s idea adds that, in smooth flow, where a fluid moves faster its pressure is lower. Engineers use this to measure flow speed and to design nozzles and carburettors.',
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
          'Bernoulli’s equation is an energy balance per unit volume and holds only under restrictive assumptions: steady flow, incompressible fluid (flow speed well below the speed of sound for gases), no viscous losses, no heat or work added, and along one streamline. Real pipes lose pressure to friction; engineers add head-loss terms (and pumps add head). In terms of measurement, a Pitot tube reads total pressure p_t = p_s + ½ρV², so the difference from static pressure gives the speed.',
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
          { symbol: 'h', meaning: 'height above a reference level', unit: 'm' },
        ],
        validity: 'Steady, incompressible, inviscid flow along a streamline with no heat or work added.',
      },
    ],
    misconceptions: [
      { claim: 'Bernoulli’s equation holds everywhere in any flow.', correction: 'It holds along a streamline in steady, incompressible, frictionless flow; viscous, turbulent or compressible flows need corrections.' },
      { claim: 'Fast-moving fluid always has low pressure, so it pulls things in.', correction: 'Pressure is lower relative to slower parts of the same streamline; a jet of air blown into still room air is not at lower pressure than the room.' },
    ],
    prerequisites: [],
    related: ['buoyancy-flotation'],
    simulations: ['bernoulli'],
    views: [],
    terms: ['dynamic-pressure', 'streamline', 'volume-flow-rate'],
    sources: ['nasa-grc-bernoulli'],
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
          'Water pushes up on anything placed in it. That upward push, called buoyancy, equals the weight of the water the object moves out of the way.',
          'A steel ship floats because its hollow hull displaces a lot of water, so its average density (steel plus the air inside) is less than water’s. A solid steel bar of the same weight sinks.',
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
          'Naval architects must also ensure stability: the centre of buoyancy (centroid of the displaced volume) shifts as the hull tilts, and the ship rights itself when the resulting torque opposes the tilt. Submarines and fish change average density with ballast tanks or swim bladders; hot-air balloons apply the same principle in air.',
          'Density of an irregular object can be measured by weighing it in air and submerged: the apparent loss of weight equals the buoyant force.',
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
      { claim: 'Heavy things sink and light things float.', correction: 'Average density, not weight, decides it: a large ship floats and a small pebble sinks.' },
      { claim: 'Buoyancy depends on how deep the object is.', correction: 'For a fully submerged object in an incompressible fluid, the buoyant force does not change with depth; it depends on displaced volume.' },
    ],
    prerequisites: [],
    related: ['bernoulli-and-continuity'],
    simulations: ['bernoulli'],
    views: [],
    terms: ['buoyant-force', 'average-density'],
    sources: ['archimedes-heath'],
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
          'A heat engine — a car engine, a steam turbine, a jet engine — uses heat flowing from something hot to something cold to do useful work. Some heat must always be thrown away to the cold side, which is why car engines need radiators.',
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
          'Carnot’s principle: no engine working between two reservoirs at fixed temperatures can be more efficient than a reversible engine, whose efficiency is 1 − T_c/T_h with temperatures in kelvin. It follows from the second law of thermodynamics. Real engines fall short because of friction, finite-rate heat transfer, and combustion and exhaust losses. Efficiency is measured as shaft (brake) power divided by the fuel’s rate of heat release.',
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
      { text: 'Carnot argued in 1824 that the motive power of heat is fixed only by the temperatures of the bodies between which it is transferred.', source: 'carnot-1824' },
      { text: 'Rankine wrote the efficiency as (τ₁ − τ₂)/τ₁ in his 1859 steam-engine manual.', source: 'rankine-1859' },
    ],
    prerequisites: [],
    related: ['second-law-of-thermodynamics', 'ideal-gas-law'],
    simulations: ['ideal-gas'],
    views: [{ label: 'Heat engines (Carnot, Otto)', route: '#/engineering/machines?tab=engines' }],
    terms: ['thermal-efficiency', 'heat-reservoir'],
    sources: ['carnot-1824', 'rankine-1859', 'nasa-grc-otto'],
    keywords: ['engine', 'Carnot', 'Otto', 'thermodynamics', 'efficiency', 'second law'],
  },
  {
    slug: 'logic-gates',
    title: 'Logic gates',
    aliases: ['AND gate', 'OR gate', 'NOT gate', 'NAND gate', 'XOR gate', 'digital logic'],
    discipline: 'engineering',
    taxonomy: ['engineering', 'computing', 'digital-logic'],
    summary: 'Small circuits that compute AND, OR, NOT and their combinations on 1/0 signals — the building blocks of every computer.',
    levels: {
      foundational: {
        body: [
          'A logic gate is a tiny electronic circuit that takes on/off signals (1 or 0) and produces an on/off answer. An AND gate outputs 1 only if both inputs are 1; an OR gate outputs 1 if either is; a NOT gate flips its input.',
          'Example: a car’s seat-belt warning — “ignition on AND belt NOT fastened” — is a two-gate circuit.',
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
          'In hardware a gate is a few transistors acting as switches. Real gates take a finite time to switch (propagation delay), which limits clock speed, and they recognise a range of voltages as 0 or 1, giving noise margins. Circuit designers minimise gate count with Boolean identities and Karnaugh maps, and verify timing across the slowest path.',
        ],
      },
    },
    analogy: {
      text: 'Two light switches wired in series to one bulb make an AND gate; wired in parallel, an OR gate.',
      limits: 'Mechanical switches are operated by hand; electronic gates are switched by other gates’ outputs, billions of times a second, and their output is regenerated to a clean level.',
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
    history: [{ text: 'Shannon (1938) showed that relay switching circuits can be analysed with Boolean algebra.', source: 'shannon-1938' }],
    prerequisites: ['boolean-algebra'],
    related: ['transistor-switch'],
    simulations: [],
    views: [
      { label: 'Logic gates', route: '#/engineering?tab=gates' },
      { label: 'Binary adder', route: '#/engineering?tab=adder' },
      { label: 'Stored-program computer', route: '#/engineering/architecture' },
    ],
    terms: ['truth-table', 'half-adder', 'propagation-delay'],
    sources: ['shannon-1938', 'boole-1854'],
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
          'A semiconductor is a material, such as silicon, that conducts electricity better than an insulator but much worse than a metal. Crucially, its conductivity can be changed on purpose.',
          'Doping means adding a tiny trace of another element. Some impurities add spare electrons that can move (n-type); others leave gaps, called holes, that behave like moving positive charges (p-type). Every computer chip is built from such regions.',
        ],
      },
      intermediate: {
        body: [
          'In a semiconductor the valence band is full and the conduction band is empty, separated by a fairly small energy gap — for silicon 1.12 eV — so heat or light can lift some electrons across.',
          'Silicon has four valence electrons. Adding an impurity with one more (arsenic) gives a donor: its extra electron becomes a carrier, making n-type material. Adding one with one fewer (aluminium) gives an acceptor: it leaves a hole, making p-type material where holes are the main carriers.',
        ],
      },
      advanced: {
        body: [
          'Donor levels lie just below the conduction band and acceptor levels just above the valence band, close enough that room-temperature thermal energy ionises them. Carrier density, and hence conductivity, is set by the dopant concentration rather than by temperature over a useful range. Doping is measured with Hall-effect and resistivity measurements.',
        ],
      },
    },
    misconceptions: [
      { claim: 'Holes are positively charged particles.', correction: 'A hole is a missing electron in the valence band; it moves as nearby electrons shift into it, and behaves like a positive carrier.' },
      { claim: 'n-type material is negatively charged.', correction: 'Doped material is electrically neutral overall; each free electron is balanced by a positive donor ion.' },
    ],
    prerequisites: [],
    related: ['pn-junction-diode', 'transistor-switch'],
    simulations: [],
    views: [{ label: 'Semiconductors and the p-n junction', route: '#/engineering/semiconductors' }],
    terms: ['doping', 'electron-hole', 'donor-acceptor', 'band-gap-term'],
    sources: ['tudelft-ocw-solar', 'shockley-1949'],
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
          'It is made by joining p-type and n-type semiconductor. Phone chargers use diodes to turn the back-and-forth (AC) mains current into one-way (DC) current.',
        ],
      },
      intermediate: {
        body: [
          'At the junction, electrons from the n-side diffuse across and fill holes on the p-side, leaving a thin depletion layer with fixed charges on each side. Its electric field stops further diffusion.',
          'Forward bias (positive terminal to the p-side) narrows the layer and current flows easily. Reverse bias (positive to the n-side) widens it and only a tiny current flows — until breakdown, when it rises sharply.',
        ],
      },
      advanced: {
        body: [
          'The ideal-diode (Shockley) equation describes the current: it rises exponentially with forward voltage and saturates at −I₀ in reverse. The diode is nonohmic, so it is characterised by its I–V curve rather than a resistance. Real diodes add series resistance, recombination current and breakdown, which the ideal equation omits.',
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
          { symbol: 'V', meaning: 'bias voltage (positive = forward)', unit: 'V' },
          { symbol: 'k_B', meaning: 'Boltzmann constant', unit: 'J/K' },
          { symbol: 'T', meaning: 'absolute temperature', unit: 'K' },
        ],
        validity: 'Ideal junction; excludes series resistance, high injection and reverse breakdown.',
      },
    ],
    misconceptions: [
      { claim: 'A diode has zero current in reverse.', correction: 'A small reverse saturation current flows, and large reverse voltages cause breakdown.' },
    ],
    history: [{ text: 'Shockley published the theory of the p-n junction and its current equation in 1949.', source: 'shockley-1949' }],
    prerequisites: ['semiconductor-doping'],
    related: ['transistor-switch', 'ohms-law-engineering'],
    simulations: [],
    views: [{ label: 'Semiconductors and the p-n junction', route: '#/engineering/semiconductors' }],
    terms: ['depletion-layer', 'forward-bias', 'reverse-bias'],
    sources: ['shockley-1949'],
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
          'Used partly open, it amplifies — a microphone’s tiny signal drives a loudspeaker. Used fully on or off, it is a switch, and billions of these switches make up a computer chip.',
        ],
      },
      intermediate: {
        body: [
          'A junction transistor has three regions: emitter, a thin base, and collector. A small base current I_B controls a larger collector current I_C ≈ β·I_B, where β is the current gain.',
          'In digital circuits the transistor is driven hard on or fully off, acting as an on-off switch. Logic gates are made from a few such switches.',
        ],
      },
      advanced: {
        body: [
          'β varies between devices and with temperature, so amplifier designs use feedback to make gain depend on resistor ratios instead. Most modern digital chips use field-effect transistors (MOSFETs), controlled by gate voltage rather than base current; the integrated circuit puts all components into one piece of semiconductor.',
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
    history: [{ text: 'Kilby’s patent described a circuit with all components integrated into the body of semiconductor material.', source: 'kilby-us3138743' }],
    prerequisites: ['pn-junction-diode'],
    related: ['logic-gates', 'semiconductor-doping'],
    simulations: [],
    views: [
      { label: 'Chips', route: '#/engineering/chips' },
      { label: 'Semiconductors', route: '#/engineering/semiconductors' },
    ],
    terms: ['current-gain'],
    sources: ['shockley-1949', 'kilby-us3138743'],
    keywords: ['transistor', 'amplifier', 'switch', 'chip', 'MOSFET', 'BJT'],
  },
];
