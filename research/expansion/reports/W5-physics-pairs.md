# W5-A5 — sentence audit of three physics circuit concepts (2026-12-13)

Scope: `src/shared/knowledge/concepts/physics.ts` → `current-voltage-resistance`, `kirchhoffs-circuit-rules`,
`rc-circuit-time-constant`. Covers summary, levels (body + steps), analogy (+limits), equations, misconceptions, history.
`crossField`, slugs, terms: untouched. None of the three has `examples`.

## Pages opened this session (robots.txt first)

| Site | robots.txt | Pages read |
|---|---|---|
| hyperphysics.gsu.edu | 404 (no rules) | electric/ohmlaw, capdis, elecur, elevol, resis, ohmmic (+ formula image ohm.gif, micohm.png, sig.png), miccur, elepow, watcir, watcir2, watcir3, restmp, batbulb, batbulb2, dcex, dcex3, hsehld, capac, capcon, pplate, dielec, capchg, capeng, pickle; magnetic/movcoil; solids/diod |
| web.mit.edu | disallows /afs, /cgi-bin, /user, /org, /activity, /contrib, /dept, /software, /bin, */Public/* only | viz/guide/Chapter-7-Direct-Current Circuits.pdf (text + page images 7-7, 7-13, 7-15) |
| ocw.mit.edu | `Allow: /` | 6.002 L2 (slides 2, 4), L12 (slides 1–6, 9–12) as page images; L3 |
| archive.org | disallows /control/, /report/ only | `diegalvanischeke00ohmg` (item metadata: Ohm, Berlin, T. H. Riemann, 1827); `gesammelteabhan00unkngoog` (page images n18 = p. 1 with footnote “Pogg. Annal. Bd. 64. 1845.”; OCR text pp. 15–16 with both laws) |

Sources abbreviated below: HP-x = `hyperphysics-x`; CH7 = `mit-802-ch7-dc-circuits`; L2/L3/L12 = `mit-6002-l2-kvl-kcl` / `mit-6002-l3-thevenin` / `mit-6002-l12-rc`.
NEW = id added to `src/shared/knowledge/sources/w5-physics.ts` this session.

## 1. current-voltage-resistance — 13 SUPPORTED, 13 FIXED, 0 DROPPED (12 NEW sources cited)

| # | Field | Sentence (old) | Verdict | Support / new text |
|---|---|---|---|---|
| 1 | summary | Voltage pushes charge…, current is the flow rate of charge, resistance limits it: V = I·R for ohmic conductors. | SUPPORTED | HP-water-analogy (NEW), HP-electric-current (NEW), hyperphysics-ohm |
| 2 | found. | Electric current is a flow of charge, measured in amperes (amps). | FIXED | → “Electric current is the rate at which charge flows past a point, measured in amperes (amps).” HP-electric-current (NEW): “rate of charge flow past a given point… Amperes” |
| 3 | found. | Voltage is the “push” that drives it, measured in volts. | SUPPORTED | HP-water-analogy (NEW: energy per charge “which drives the electric current”), HP-voltage (NEW: J/C = volts) |
| 4 | found. | Resistance, in ohms, is how hard it is for current to flow. | SUPPORTED | hyperphysics-ohm (amperes = volts/ohms); HP-water-analogy (more R, proportionately less current) |
| 5 | found. | A torch battery provides voltage; current flows through the bulb’s thin wire, whose resistance makes it hot enough to glow. | FIXED | → “…current flows through the bulb’s filament, and the energy given up in its resistance heats the filament until it glows.” HP-electric-power (NEW: energy converted to heat), CH7 §7.2, HP-bulbs-series-parallel (NEW: brightly lit filament is hotter). “thin” dropped (unsourced). |
| 6 | found. | More voltage across the same bulb means more current. | FIXED | → “For an ordinary (ohmic) resistor, more voltage across it means proportionally more current.” A bulb is non-ohmic (HP-bulbs-series-parallel); proportionality from hyperphysics-ohm |
| 7 | inter. | Ohm’s law: for many conductors the current is proportional to the applied voltage, I = V/R. | SUPPORTED | hyperphysics-ohm; HP-resistance (NEW) |
| 8 | inter. | Materials for which V/I stays constant… ohmic; diodes and filament lamps at changing temperature are not. | FIXED | → “…called ohmic. A diode, which conducts current in one direction but not the other, is not ohmic; nor is a lamp filament, whose resistance rises as it heats up.” hyperphysics-ohm; HP-diode (NEW); HP-bulbs-series-parallel (NEW: 9.3 Ω lit vs 3.58 Ω dim) |
| 9 | inter. | Power delivered to a component is P = V·I. | SUPPORTED | L2 (power consumed = vi); HP-electric-power (NEW) |
| 10 | inter. | In a resistor it becomes heat. | SUPPORTED | CH7 §7.2 (“converted into thermal energy in the resistor”); HP-electric-power |
| 11 | inter. | Current needs a complete loop (circuit). | SUPPORTED | CH7 §7.1 (closed circuits carry current, open circuits none) |
| 12 | inter. | …moving charges are electrons; by convention current is drawn flowing from + to −, opposite to the electrons. | FIXED | → “…by convention current is drawn as if positive charges moved, from high voltage to low (from + to − through the external circuit), opposite to the electrons.” HP-electric-current, HP-charge-carriers (NEW). (Inside the battery + to − is wrong.) |
| 13 | adv. | Microscopically J = σE…, with conductivity σ. | SUPPORTED | HP-ohm-microscopic (NEW; formula image J = E/ρ = σE); σ = 1/ρ added from HP-resistance |
| 14 | adv. | Resistance of a uniform wire is R = ρL/A. | FIXED | → “…uniform wire carrying direct current is R = ρL/A.” HP-resistance: formula presumes uniform current, true only for DC |
| 15 | adv. | Electron drift speeds… small; the signal travels at a large fraction of light speed because the field is established along the whole wire almost at once. | FIXED | → “…small, of the order of millimetres per second, while the electrical signal travels along the wire at a speed of the order of the speed of light.” HP-ohm-microscopic, HP-charge-carriers. Causal clause dropped (no source). |
| 16 | adv. | Validity: Ohm’s law is an empirical material property…; it fails in semiconductors, gases and superconductors and when temperature changes R. | FIXED | → “Ohm’s law is not a universal law but a property that many materials show: a material is ohmic only if V/I stays constant over a wide range of voltage. Resistance also depends on temperature (a copper wire’s resistance rises as it warms), so V = IR with a fixed R holds only at constant temperature.” hyperphysics-ohm, HP-resistance, HP-resistance-temperature (NEW). Semiconductor/gas/superconductor list dropped (unsourced). |
| 17 | adv. | Measurement: ammeter in series, voltmeter in parallel, or a four-wire resistance meter. | FIXED | → “an ammeter goes in series with the branch, a voltmeter in parallel with the element; every meter disturbs the circuit a little, so an ideal ammeter would have zero resistance and an ideal voltmeter infinite resistance.” HP-meters (NEW), CH7 §7.5. Four-wire meter dropped (unsourced). |
| 18 | eq. | V = I·R; V/I/R in V, A, Ω; validity “Ohmic conductors at constant temperature.” | SUPPORTED | hyperphysics-ohm, HP-resistance, HP-electric-current (A = C/s) |
| 19 | eq. | P = V·I = I²R, variables: P only | FIXED | variables completed (V, I, R; I²R form for resistors only). HP-electric-power (watts = volts × amperes; resistor power via Ohm’s law) |
| 20 | eq. | R = ρ·L/A; ρ Ω·m, L m, A m² | SUPPORTED | HP-resistance (“resistivity… ohm meters”, resistance = resistivity × length/area) |
| 21 | analogy | Water in pipes: voltage ~ pressure difference, current ~ flow rate, resistance ~ narrow section of pipe. | SUPPORTED | HP-water-analogy (pressure, volume flowrate, “severe constriction”) |
| 22 | limits | Electric current needs a closed loop…; charge does not “pile up” or leak out of an open wire as water would from an open pipe, and the analogy says nothing about magnetic effects. | FIXED | → “Water flow in a pipe and electric current in a wire are physically very different, so the analogy breaks down at some point. It leaves out the magnetic field around every current-carrying wire and the energy that field holds. And the charges that move are the free electrons already present throughout the metal (about one per atom in copper), not something poured in from the battery.” HP-water-analogy-limits (NEW), HP-charge-carriers. Open-pipe leak claim dropped (unsourced). |
| 23 | misc. 1 | Current is the same all the way round a single loop; it is energy that is transferred. | SUPPORTED | CH7 §7.3 (by current conservation the same current flows through each series element); hyperphysics-ohm page text (current law); HP-electric-power |
| 24 | misc. 2 | Electrons drift slowly; the energy is carried by the electromagnetic field, which is set up almost instantly. | FIXED | → “Electrons drift slowly, millimetres per second for ordinary currents. What travels at about the speed of light is the electrical signal, which is why a lamp lights as soon as the switch is flipped.” HP-charge-carriers, HP-ohm-microscopic. Field-energy claim dropped (unsourced here). |
| 25 | misc. 3 | …equivalent… for all circuit calculations. | FIXED | → “It is a consistent convention that most references follow: in common applications, treating current as positive charge moving one way or negative charge moving the other gives identical results. (The Hall effect is an exception: its voltage has opposite polarity for positive and negative carriers.)” HP-electric-current, HP-charge-carriers |
| 26 | history | Ohm published his mathematical treatment of the galvanic circuit in 1827. | SUPPORTED | ohm-1827 (archive.org item: “Die galvanische Kette, mathematisch bearbeitet”, Berlin, T. H. Riemann, 1827) |

## 2. kirchhoffs-circuit-rules — 16 SUPPORTED, 5 FIXED, 0 DROPPED (3 NEW + 2 existing ids added to `sources`)

| # | Field | Sentence (old) | Verdict | Support / new text |
|---|---|---|---|---|
| 1 | summary | Charge is conserved at every junction and energy around every loop; these two rules explain series and parallel circuits. | SUPPORTED | hyperphysics-ohm page (current law = charge conservation, voltage law = energy conservation; resistor-combination rules derived from them); CH7 |
| 2 | found. | Series… single loop, so the same current passes through each. | SUPPORTED | CH7 §7.1, §7.3; HP-dc-series-parallel (NEW) |
| 3 | found. | Parallel… own branch, so each gets the full battery voltage. | SUPPORTED | CH7 §7.1 (same potential difference); HP-dc-series-parallel (“entire battery voltage is applied to each resistor”) |
| 4 | found. | Old strings of fairy lights were wired in series: one broken bulb broke the loop and they all went out. | FIXED | → “In a string of bulbs wired in series, one broken bulb opens the loop; an open circuit carries no current, so they all go out.” CH7 §7.1. Historical “old fairy lights were wired in series” dropped (unsourced). |
| 5 | found. | Your home sockets are wired in parallel, so switching off one lamp leaves the others on. | SUPPORTED (wording “Home sockets…”) | HP-household-wiring (NEW: parallel wiring standard, independent use of appliances); CH7 §7.1 (loads generally in parallel) |
| 6 | inter. | Junction rule: current in = current out (charge not created or lost). | SUPPORTED | CH7 §7.4; hyperphysics-ohm page (current law) |
| 7 | inter. | Loop rule: voltage rises from sources equal drops across components (energy per charge conserved). | SUPPORTED | CH7 §7.4; kirchhoff-1845 p. 16 (Σ I·ω = sum of EMFs round a closed figure); hyperphysics-ohm page (voltage law, energy conservation) |
| 8 | inter. | Series R = R₁ + R₂ + …; parallel 1/R = 1/R₁ + 1/R₂ + … | SUPPORTED | CH7 eqs 7.3.3, 7.3.6; L2 |
| 9 | inter. | …so adding a branch lowers the total resistance and raises the current drawn from the supply. | SUPPORTED | follows from CH7 eq 7.3.6 with Ohm’s law (ideal supply) |
| 10 | step 1 | Label a current in every branch. | SUPPORTED | CH7 §7.8 (2) |
| 11 | step 2 | Write the junction rule at each node. | FIXED | → “Write the junction rule at every junction but one (the last one gives no new equation).” CH7 §7.8 (3) |
| 12 | step 3 | Write the loop rule for independent loops. | SUPPORTED | CH7 §7.8 (4) |
| 13 | step 4 | Solve…; a negative answer means the current runs the other way. | SUPPORTED | CH7 §7.8 (2), (5) |
| 14 | adv. | KCL is charge conservation; KVL follows from the electrostatic field being conservative. | SUPPORTED | CH7 §7.4, §7.2 (“conservative nature of the electrostatic force”) |
| 15 | adv. | Nodal analysis writes the current law at each node… solves G·V = I. | FIXED | → “Nodal analysis picks a ground (reference) node, writes the current law at every other node in terms of the unknown node voltages, and solves the linear system G·e = S (conductance matrix times node voltages equals the source terms).” L2 (node method), L3 (G·e = S) |
| 16 | adv. | Validity: lumped circuits whose size is much smaller than the wavelength…; at high frequency transmission-line effects and induced EMFs must be included. | FIXED | → “Validity: the rules hold for lumped circuits. MIT’s 6.002 course states the conditions (the lumped matter discipline): no changing magnetic flux outside the circuit elements and no net charge building up inside them. Under these constraints Maxwell’s equations reduce to the two algebraic rules.” L2 slides 2, 4. Wavelength / transmission-line clause dropped (not in any cited source). |
| 17 | eq. | Σ I_in = Σ I_out | SUPPORTED | CH7 eq 7.4.1 |
| 18 | eq. | Σ ΔV = 0; validity “No significant changing magnetic flux through the loop.” | SUPPORTED | CH7 eq 7.4.2; L2 (∂φ_B/∂t = 0 outside elements) |
| 19 | eq. | Combining resistors | SUPPORTED | CH7 §7.3 |
| 20 | misc. | Correction: with an ideal supply each parallel bulb still gets the full voltage; the supply delivers more current. | FIXED | → appended “…and keeps its brightness… A real battery has internal resistance, so in practice the bulbs do dim a little as more are added.” HP-batteries-bulbs (NEW: ideal source vs observed dimming from internal resistance) |
| 21 | history | Kirchhoff stated the junction and loop laws in 1845. | SUPPORTED | kirchhoff-1845 (p. 1 footnote “Pogg. Annal. Bd. 64. 1845.”; laws on pp. 15–16) |

`sources` additions: `mit-802-ch7-dc-circuits`, `hyperphysics-ohm` (existing ids; the page carries the current and voltage laws), plus NEW `hyperphysics-dc-series-parallel`, `hyperphysics-household-wiring`, `hyperphysics-batteries-bulbs`.

## 3. rc-circuit-time-constant — 10 SUPPORTED, 8 FIXED, 1 DROPPED (5 NEW + 1 existing id added)

| # | Field | Sentence (old) | Verdict | Support / new text |
|---|---|---|---|---|
| 1 | summary | A capacitor stores charge; through a resistor it charges and discharges exponentially with τ = R·C. | SUPPORTED | CH7 §7.6; hyperphysics-capacitor-discharge |
| 2 | found. | A capacitor is two conducting plates separated by an insulator. | FIXED | → “A typical capacitor is two conducting plates separated by an insulating layer.” HP-capacitance (NEW: “typified by a parallel plate arrangement”), HP-dielectric (NEW: dielectric must be a good insulator) |
| 3 | found. | It stores electric charge — and energy — …, a bit like a tiny, very fast rechargeable battery. | FIXED | → “When a voltage is applied, charge is moved from one plate to the other until the plates reach the supply voltage; the capacitor then holds equal and opposite charges and stores energy in the electric field between its plates.” HP-capacitance, HP-capacitor-energy (NEW), L12 (total charge +q − q = 0). Battery comparison dropped (unsourced). |
| 4 | found. | A camera flash charges a capacitor slowly…, then dumps it into the flash tube in an instant. | DROPPED (replaced) | No cited source describes a flash unit. Replaced by → “In a computer chip, each transistor’s gate behaves like a small capacitor, so a logic signal cannot switch instantly: it rises and falls gradually as the gate charges and discharges through the circuit’s resistance, delaying each stage.” L12 slides 2–3 (C_GS; outputs rise and fall gradually; “Delay!”) |
| 5 | found. | Adding a resistor slows the charging and discharging down. | FIXED | → “More resistance, or more capacitance, slows the charging and discharging down.” CH7 §7.6 (τ = RC) |
| 6 | inter. | Capacitance C = Q/V: charge stored per volt, in farads. | SUPPORTED | HP-capacitance; HP-parallel-plate (NEW: farad = coulomb/volt); L12 |
| 7 | inter. | Discharge: voltage falls quickly then slowly, because current ∝ remaining voltage. | SUPPORTED | CH7 eq 7.6.18 (current proportional to charge on the plate) and Fig. 7.6.7 |
| 8 | inter. | R·C has units of seconds and is called the time constant τ. | SUPPORTED | CH7 §7.6.1 (dimensional analysis); L12; hyperphysics-capacitor-discharge |
| 9 | inter. | After one τ the voltage has fallen to 1/e (about 37 %) of its starting value | SUPPORTED | CH7 (e⁻¹ = 0.368; Fig. 7.6.7 V₀/e at τ) |
| 10 | inter. | …after about five τ it is essentially gone. | FIXED | → “…and each further τ divides it by e again, so it approaches zero without ever quite reaching it.” CH7 eq 7.6.14 (I(t + τ) = I(t)e⁻¹). “Five τ” not in any cited source. |
| 11 | adv. | Loop rule gives RC·dV/dt + V = 0 for discharge, so V(t) = V₀e^(−t/RC). | SUPPORTED | CH7 eqs 7.6.17–7.6.23; L12 (homogeneous solution) |
| 12 | adv. | Charging from a source V_s: V(t) = V_s(1 − e^(−t/RC)). | FIXED | → “Charging an initially uncharged capacitor from a source V_s: …” CH7 §7.6.1 (q(0) = 0), eq 7.6.15 |
| 13 | adv. | Stored energy is ½CV². | SUPPORTED | L12 slide 5; HP-capacitor-energy |
| 14 | adv. | Validity: ideal capacitor and resistor; real capacitors leak and have series resistance and inductance. | FIXED | → “Validity: ideal capacitor and resistor with constant R and C; a real capacitor passes a small leakage current through its dielectric.” HP-dielectric. Series resistance/inductance dropped (unsourced). |
| 15 | adv. | τ is measured from the time to reach 1/e, or from the slope of ln V against t. | FIXED | → “Because ln(V/V₀) = −t/RC during discharge, a plot of ln V against t is a straight line of slope −1/RC, so τ can be read from that slope or from the time the voltage takes to fall to V₀/e.” CH7 eq 7.6.21, Fig. 7.6.7 |
| 16 | eq. | Q = C·V (Q charge on one plate, C, F; V, V) | SUPPORTED | L12 (q = Cv: coulombs, farads, volts); HP-capacitance (Q = magnitude of charge on each plate) |
| 17 | eq. | V(t) = V₀e^(−t/τ), τ = RC; validity “Ideal components, constant R and C.” | SUPPORTED | CH7 eq 7.6.23; L12 |
| 18 | eq. | V(t) = V_s(1 − e^(−t/τ)), no validity | FIXED | validity added → “Capacitor uncharged at t = 0; ideal components. From a starting voltage V₀ the general form is V(t) = V_s + (V₀ − V_s)·e^(−t/τ).” CH7 eq 7.6.15; L12 slide 12 (v_C = V_I + (V₀ − V_I)e^(−t/RC)) |
| 19 | misc. | Current does not flow through the insulator; charge builds up on the plates; current flows in the external circuit while the charge changes. | SUPPORTED | HP-capacitor-charging (NEW: battery transports charge from one plate to the other), CH7 eq 7.6.3, HP-dielectric |

`sources` additions: `mit-802-ch7-dc-circuits` (existing) plus NEW `hyperphysics-capacitance`, `hyperphysics-parallel-plate`, `hyperphysics-dielectric`, `hyperphysics-capacitor-charging`, `hyperphysics-capacitor-energy`.

## Notes for the orchestrator
- `hyperphysics-ohm` (physical.ts) `usedFor` lists only Ohm’s law, but the same page (electric/ohmlaw.html) also carries the Voltage Law and Current Law text used above. Suggest adding: “voltage law: voltage changes round any closed loop sum to zero, a consequence of energy conservation; current law: current into a junction equals current out, conservation of charge; total current in any cross-section of a circuit is the same”.
- `mit-6002-l12-rc`: the PDF is 13 slides (one tool reported 2 pages on a first pass; PDFKit renders 13). Content matches the W4 `usedFor`.
- Johnson (`johnson-fundamentals-ee`) was not needed and was not added to these concepts.
- `tests/science/knowledge-w5.test.ts` currently fails on 10 biology/earth concepts lacking an advanced level (other agents’ work, not these three).
