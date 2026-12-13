import type { Source } from '@/shared/sources/sources';

/**
 * Wave 4 sources (w4-eng). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W4 commit.
 * ocw.mit.edu robots.txt: "Allow: /". web.mit.edu robots.txt disallows afs, cgi-bin, user, org, activity,
 * contrib, dept, software, bin and Public paths only (/viz/ is allowed). hyperphysics.gsu.edu/robots.txt: 404 (no rules).
 */
const V = '2026-12-13';
const OCW_6002 = 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007';
const OCW_INST = 'Massachusetts Institute of Technology, MIT OpenCourseWare (6.002 Circuits and Electronics, Spring 2007)';
const OCW_BIO = 'Anant Agarwal and Jeffrey Lang taught 6.002 in the MIT Department of Electrical Engineering and Computer Science; the slides are cited on every page as “course materials for 6.002 Circuits and Electronics, Spring 2007. MIT OpenCourseWare”.';
const OCW_LICENSE = 'CC BY-NC-SA 4.0 (MIT OpenCourseWare)';

export const SOURCES: (Source & { verifiedOn: string })[] = [
  {
    id: 'mit-6002-l2-kvl-kcl', kind: 'book', verifiedOn: V,
    citation: 'Agarwal, A. and Lang, J. 6.002 Circuits and Electronics, Lecture 2: Basic circuit analysis method (KVL and KCL method). MIT OpenCourseWare, Spring 2007 (slides dated Fall 2000).',
    title: 'Lecture 2: Basic Circuit Analysis Method (KVL and KCL method)', authors: 'A. Agarwal, J. Lang', year: 2007, institution: OCW_INST,
    url: `${OCW_6002}/99b2a662083d1b1f487c55ea0f0d0220_6002_l2.pdf`, license: OCW_LICENSE, authorBio: OCW_BIO,
    usedFor: [
      'lumped matter discipline (∂φ_B/∂t = 0 outside elements, ∂q/∂t = 0 inside) lets Maxwell’s equations simplify to algebraic KVL (Σv = 0 round a loop) and KCL (Σi = 0 at a node)',
      'associated variables discipline: current taken positive going into the positive voltage terminal; then power consumed by the element = vi',
      'element laws of the three lumped elements: resistor V = IR, voltage source V = V₀, current source I = I₀',
      'combination rules: series resistances add; parallel conductances add, G = G₁ + G₂ + …, Gᵢ = 1/Rᵢ',
      'node method: choose a ground reference node, node voltages are the primary unknowns, write KCL at all but the ground node, solve, back-solve for branch values; conductance-matrix form',
    ],
  },
  {
    id: 'mit-6002-l3-thevenin', kind: 'book', verifiedOn: V,
    citation: 'Agarwal, A. and Lang, J. 6.002 Circuits and Electronics, Lecture 3: Superposition, Thévenin and Norton. MIT OpenCourseWare, Spring 2007 (slides dated Fall 2000).',
    title: 'Lecture 3: Superposition, Thévenin and Norton', authors: 'A. Agarwal, J. Lang', year: 2007, institution: OCW_INST,
    url: `${OCW_6002}/5ec9a8524891d6940e4572e1c97b0cf1_6002_l3.pdf`, license: OCW_LICENSE, authorBio: OCW_BIO,
    usedFor: [
      'node equations of a linear network written as G·e = S (conductance matrix × node voltages = linear sum of sources)',
      'example: source V through R₁ to a node with R₂ to ground and current I injected gives e = V·R₂/(R₁ + R₂) + I·R₁R₂/(R₁ + R₂); with I = 0, e_V = V·R₂/(R₁ + R₂)',
      'Thévenin equivalent v = v_TH + R_TH·i: v_TH is the open-circuit voltage at the port, R_TH the resistance seen from the port with sources set to zero',
      'summary slide: lumped matter discipline → lumped circuit abstraction, “Physics → EE”',
    ],
  },
  {
    id: 'mit-6002-l12-rc', kind: 'book', verifiedOn: V,
    citation: 'Agarwal, A. and Lang, J. 6.002 Circuits and Electronics, Lecture 12: Capacitors and first-order systems. MIT OpenCourseWare, Spring 2007 (slides dated Fall 2000).',
    title: 'Lecture 12: Capacitors and First-Order Systems', authors: 'A. Agarwal, J. Lang', year: 2007, institution: OCW_INST,
    url: `${OCW_6002}/84f4b553fc6a1ddd7007465041c4e213_6002_l12.pdf`, license: OCW_LICENSE, authorBio: OCW_BIO,
    usedFor: [
      'motivation: the gate–source capacitance of a MOSFET makes the output of a chain of gates rise and fall gradually, causing delay',
      'ideal linear capacitor q = Cv, i = C·dv/dt, energy ½Cv²; a capacitor is an energy-storage, hence memory, device (“history matters”)',
      'node method on a Thévenin source v_I, R and C gives RC·dv_C/dt + v_C = v_I; RC has units of time and is called the time constant τ',
      'solution by particular + homogeneous parts: v_C = V_I + (V₀ − V_I)e^(−t/RC); i_C = −((V₀ − V_I)/R)e^(−t/RC)',
    ],
  },
  {
    id: 'mit-802-ch7-dc-circuits', kind: 'book', verifiedOn: V,
    citation: 'Massachusetts Institute of Technology, Department of Physics. 8.02 Electricity and Magnetism course notes, Chapter 7: Direct-Current Circuits. web.mit.edu/viz (no author named in the chapter).',
    title: 'Chapter 7: Direct-Current Circuits', authors: 'MIT Department of Physics, 8.02 course notes (no author named in the chapter)', year: 'n.d.',
    institution: 'Massachusetts Institute of Technology (web.mit.edu/viz)', url: 'https://web.mit.edu/viz/guide/Chapter-7-Direct-Current%20Circuits.pdf', authorBio: null,
    usedFor: [
      '§7.1: series = current passes through each element without branches; parallel = connected across the same potential difference; loads generally connected in parallel across the supply; open circuits carry no current; a short takes most of the current',
      '§7.2: no work is done moving a charge round a closed loop because the electrostatic force is conservative; real battery has internal resistance r, terminal voltage ε − Ir; source power equals the power dissipated (energy conservation)',
      '§7.3: by current conservation the same current flows through series resistors, R_eq = ΣRᵢ, dominated by a much larger resistor; parallel 1/R_eq = Σ1/Rᵢ, dominated by a much smaller resistor, which carries almost all the current',
      '§7.4: junction rule from current conservation (otherwise charge would build up at the junction); loop rule ΣΔV = 0 with sign conventions; voltage divider V_out = V_in·R₂/(R₁ + R₂)',
      '§7.5: meters disturb the circuit; ideal ammeter zero resistance, ideal voltmeter infinite resistance; resistor colour code, tolerance gold 5 %, silver 10 %',
      '§7.6: RC charging q(t) = Q(1 − e^(−t/RC)), Q = Cε, current falls because charge already present makes it harder to add more; I(t) = (ε/R)e^(−t/RC); τ = RC in seconds; after one τ the current falls by e⁻¹ = 0.368 and V_C reaches (1 − e⁻¹) = 0.632 of its final value; discharging q(t) = Qe^(−t/RC)',
      '§7.8: Kirchhoff problem-solving strategy; a negative current means the true direction is opposite to the one assumed',
    ],
  },
  {
    id: 'hyperphysics-voltage-divider', kind: 'book', verifiedOn: V,
    citation: `Nave, R. “Voltage Divider”. HyperPhysics, Georgia State University. https://hyperphysics.gsu.edu/hbase/electric/voldiv.html (accessed ${V}).`,
    title: 'Voltage Divider', authors: 'R. Nave', year: 'n.d.',
    institution: 'HyperPhysics, Department of Physics and Astronomy, Georgia State University (hyperphysics.gsu.edu)',
    url: 'https://hyperphysics.gsu.edu/hbase/electric/voldiv.html',
    authorBio: 'HyperPhysics pages are credited on the page to R. Nave; the site is served from gsu.edu (Georgia State University).',
    usedFor: [
      'the two-resistor divider is often used to supply a voltage different from that of an available battery; output voltage depends on the load it drives',
      'loaded output uses the parallel resistance of R₂ and the load R_L; a larger R₂ compared with R₁ gives a larger output; a load smaller than R₂ diminishes the output and requires a larger current and total power from the supply',
    ],
  },
];
