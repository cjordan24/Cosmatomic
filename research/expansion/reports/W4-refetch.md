# W4 orchestrator re-fetch record (2026-12-13)

Every source added in W4 was re-opened by the orchestrator (WebFetch, or curl / local PDF decoding where noted) after the site's robots.txt.
robots.txt results: bio/math.libretexts.org allow /Bookshelves (crawl-delay 5, honoured); ocw.mit.edu Allow /; web.mit.edu allows /viz/; tutorial.math.lamar.edu blocks only /pdf/ and utility pages; www.nist.gov has no rule for /div898/; usgs.gov, pubs.usgs.gov (only /archive/ blocked), nps.gov, noaa.gov allow these paths; hyperphysics.gsu.edu, chemed.chem.purdue.edu, forecast.weather.gov, content.byui.edu: no robots.txt (404); training.seer.cancer.gov: empty; press.asimov.com: Allow /; courses.ems.psu.edu: /meteo300/ allowed. No file has a ClaudeBot/anthropic-ai group.
LibreTexts attribution boxes: all Kimball (CC BY 3.0) and Chasnov pages name their author; none mentions OpenStax.

| file | id | url | verdict |
|---|---|---|---|
| bio-cell | `kimball-bio-membrane-transport` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/03%3A_The_Cellular_Basis_of_Life/3.23%3A_Diffusion_Active_Transport_and_Membrane_Channels | SUPPORTED (all claims) |
| bio-cell | `kimball-bio-atp-synthase` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/04%3A_Cell_Metabolism/4.06%3A_ATP_Synthase | SUPPORTED (all claims) |
| bio-cell | `kimball-bio-endosymbiosis` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/18%3A_Evolution/18.11%3A_Endosymbiosis | SUPPORTED (all claims) |
| bio-cell | `kimball-bio-tumor-suppressors` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/12%3A_Cancer/12.04%3A_Tumor_Suppressor_Genes | SUPPORTED (all claims) |
| bio-cell | `kimball-bio-human-hormones` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/15%3A_The_Anatomy_and_Physiology_of_Animals/15.06%3A_Hormones/15.6.01%3A_Human_Hormones | SUPPORTED (all claims) |
| bio-cell | `mccarty-2025-cell-size` | https://press.asimov.com/articles/cell-size | PARTLY → fixed: page says "elongated or donut-shaped", text and usedFor changed from "disc". Magazine article (Asimov Press, N. McCarty, 2025-03-26, DOI 10.62211/97to-41re). |
| bio-cell | `byui-homeostasis-explained` | https://content.byui.edu/file/a236934c-3c60-4fe9-90aa-d343b3e3a640/1/module1/readings/homeo_explained.html | SUPPORTED (all claims) |
| bio-cell | `byui-homeostasis-feedback` | https://content.byui.edu/file/a236934c-3c60-4fe9-90aa-d343b3e3a640/1/module1/readings/homeo_feedback.html | SUPPORTED (all claims) |
| bio-cell | `seer-body-functions` | https://training.seer.cancer.gov/anatomy/body/functions.html | SUPPORTED (all claims) |
| bio-evo | `kimball-hardy-weinberg` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/18%3A_Evolution/18.06%3A_The_Hardy-Weinberg_Equilibrium | SUPPORTED (all claims) |
| bio-evo | `kimball-speciation` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/18%3A_Evolution/18.02%3A_Speciation | SUPPORTED (all claims) |
| bio-evo | `kimball-human-population` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/17%3A_Ecology/17.03%3A_The_Growth_of_Populations/17.3A%3A_The_Human_Population | SUPPORTED (all claims) |
| bio-evo | `kimball-population-growth` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/17%3A_Ecology/17.03%3A_The_Growth_of_Populations/17.3B%3A_Principles_of_Population_Growth | SUPPORTED (all claims) |
| bio-evo | `kimball-symbiosis` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/17%3A_Ecology/17.04%3A_Interactions_between_Species/17.4A%3A_Symbiosis | SUPPORTED (all claims) |
| bio-evo | `kimball-ecosystem-productivity` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/17%3A_Ecology/17.01%3A_Energy_Flow_through_the_Biosphere/17.1A%3A_Ecosystem_Productivity | PARTLY → fixed: table also lists sugar cane, Hawaii, 25,000; text and usedFor now give it. |
| bio-evo | `kimball-food-chains` | https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/17%3A_Ecology/17.01%3A_Energy_Flow_through_the_Biosphere/17.1B%3A_Food_Chains_and_Food_Webs | SUPPORTED (all claims) |
| bio-evo | `chasnov-malthusian-growth` | https://math.libretexts.org/Bookshelves/Applied_Mathematics/Mathematical_Biology_(Chasnov)/01%3A_Population_Dynamics/1.01%3A_The_Malthusian_Growth_Model | SUPPORTED (all claims) |
| bio-evo | `chasnov-logistic-equation` | https://math.libretexts.org/Bookshelves/Applied_Mathematics/Mathematical_Biology_(Chasnov)/01%3A_Population_Dynamics/1.02%3A_The_Logistic_Equation | SUPPORTED (all claims) |
| bio-evo | `chasnov-species-competition` | https://math.libretexts.org/Bookshelves/Applied_Mathematics/Mathematical_Biology_(Chasnov)/01%3A_Population_Dynamics/1.03%3A_A_Model_of_Species_Competition | SUPPORTED (all claims) |
| bio-evo | `chasnov-lotka-volterra` | https://math.libretexts.org/Bookshelves/Applied_Mathematics/Mathematical_Biology_(Chasnov)/01%3A_Population_Dynamics/1.04%3A_The_Lotka-Volterra_Predator-Prey_Model | SUPPORTED (all claims) |
| bio-evo | `nps-sean-sea-otters` | https://www.nps.gov/im/sean/seaotters.htm | SUPPORTED (all claims) |
| earth-chem | `hyperphysics-chemical-bonds` | https://hyperphysics.gsu.edu/hbase/Chemical/bond.html | SUPPORTED (all claims) |
| earth-chem | `purdue-covalent-bond` | https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch8/valence.html | SUPPORTED (all claims) |
| earth-chem | `purdue-intermolecular-forces` | https://chemed.chem.purdue.edu/genchem/topicreview/bp/intermol/intermol.html | SUPPORTED (all claims) |
| earth-chem | `usgs-faq-rock-vs-mineral` | https://www.usgs.gov/faqs/what-difference-between-a-rock-and-a-mineral | SUPPORTED (all claims) |
| earth-chem | `hyperphysics-diamond` | https://hyperphysics.gsu.edu/hbase/Minerals/diamond.html | SUPPORTED (all claims) |
| earth-chem | `nps-how-fossils-form` | https://www.nps.gov/subjects/fossils/how-fossils-form.htm | SUPPORTED (all claims) |
| earth-chem | `usgs-gip-rocks-layers` | https://pubs.usgs.gov/gip/fossils/rocks-layers.html | WebFetch 403; fetched with curl (HTTP 200; robots allows /gip/). All claims found in page text. |
| earth-chem | `usgs-gip-fossil-succession` | https://pubs.usgs.gov/gip/fossils/succession.html | WebFetch 403; curl 200. All claims found. |
| earth-chem | `usgs-gip-superposition-cross-cutting` | https://pubs.usgs.gov/gip/fossils/laws.html | WebFetch 403; curl 200. All claims found. |
| earth-chem | `usgs-gip-fossils-and-rocks` | https://pubs.usgs.gov/gip/fossils/fossils-rocks.html | WebFetch 403; curl 200. All claims found. |
| earth-chem | `nps-geologic-principles-superposition` | https://www.nps.gov/articles/geologic-principles-superposition-and-original-horizontality.htm | SUPPORTED (all claims) |
| earth-chem | `nps-geologic-principles-cross-cutting` | https://www.nps.gov/articles/geologic-principles-cross-cutting-relationships.htm | SUPPORTED (all claims) |
| earth-chem | `noaa-jetstream-constant-pressure` | https://www.noaa.gov/jetstream/upper-air-charts/verses | SUPPORTED (all claims) |
| earth-chem | `nws-glossary-thermal-wind` | https://forecast.weather.gov/glossary.php?word=THERMAL+WIND | SUPPORTED (all claims) |
| earth-chem | `psu-meteo300-thermal-wind` | https://courses.ems.psu.edu/meteo300/node/787 | PARTLY → fixed: body says poleward flow "veer[s] to the right in the Northern Hemisphere"; "westerly" only in a section title. usedFor reworded. Licence CC BY-NC-SA 4.0; W. H. Brune. |
| math | `lamar-definite-integral` | https://tutorial.math.lamar.edu/Classes/CalcI/DefnOfDefiniteIntegral.aspx | SUPPORTED (all claims) |
| math | `lamar-area-problem` | https://tutorial.math.lamar.edu/Classes/CalcI/AreaProblem.aspx | SUPPORTED (all claims) |
| math | `lamar-approximating-integrals` | https://tutorial.math.lamar.edu/Classes/CalcII/ApproximatingDefIntegrals.aspx | PARTLY → fixed: page gives error BOUNDS (∝1/n², 1/n⁴); usedFor now quotes the bounds. Concept text already said "error bounds". |
| math | `lamar-work` | https://tutorial.math.lamar.edu/Classes/CalcI/Work.aspx | SUPPORTED (all claims) |
| math | `lamar-probability` | https://tutorial.math.lamar.edu/Classes/CalcII/Probability.aspx | SUPPORTED (all claims) |
| math | `lamar-vectors-basics` | https://tutorial.math.lamar.edu/Classes/CalcII/Vectors_Basics.aspx | SUPPORTED (all claims) |
| math | `lamar-vector-arithmetic` | https://tutorial.math.lamar.edu/Classes/CalcII/VectorArithmetic.aspx | SUPPORTED (all claims) |
| math | `lamar-dot-product` | https://tutorial.math.lamar.edu/Classes/CalcII/DotProduct.aspx | SUPPORTED (all claims) |
| math | `lamar-cross-product` | https://tutorial.math.lamar.edu/Classes/CalcII/CrossProduct.aspx | SUPPORTED (all claims) |
| math | `hyperphysics-vectors` | https://hyperphysics.gsu.edu/hbase/vect.html | SUPPORTED (all claims) |
| math | `hyperphysics-scalar-product` | https://hyperphysics.gsu.edu/hbase/vsca.html | SUPPORTED (all claims) |
| math | `hyperphysics-vector-product` | https://hyperphysics.gsu.edu/hbase/vvec.html | SUPPORTED (all claims) |
| math | `lamar-exp-log-applications` | https://tutorial.math.lamar.edu/Classes/Alg/ExpLogApplications.aspx | PARTLY → fixed: 5589.897 years comes from a worked model (Q₀e^(−0.000124t)); the concept now says so instead of stating it as the measured half-life. |
| math | `lamar-de-modeling` | https://tutorial.math.lamar.edu/Classes/DE/Modeling.aspx | SUPPORTED (all claims) |
| math | `lamar-equilibrium-solutions` | https://tutorial.math.lamar.edu/Classes/DE/EquilibriumSolutions.aspx | SUPPORTED (all claims) |
| math | `mit-1805-s22-probability-basics` | https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_lec02.pdf | PDF decoded via ToUnicode map: all claims found. |
| math | `mit-1805-s22-independence` | https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_lec03.pdf | PDF decoded (glyph map from lec02): independence definition and P(A|B) = P(A) found; multiplication rule on agenda. |
| math | `mit-1805-s22-clt-lln` | https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class06-prep-b.pdf | PDF decoded: all claims found (0.68 / 0.95 / 0.997 with glyph-mapped digits; polling ±1/√n). |
| math | `nist-ehandbook-location` | https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm | SUPPORTED (all claims) |
| math | `nist-ehandbook-scale` | https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm | SUPPORTED (all claims) |
| math | `nist-ehandbook-normal` | https://www.itl.nist.gov/div898/handbook/eda/section3/eda3661.htm | SUPPORTED (all claims) |
| math | `nist-ehandbook-gauge-remedies` | https://www.itl.nist.gov/div898/handbook/mpc/section4/mpc456.htm | SUPPORTED (all claims) |
| math | `nist-ehandbook-bias` | https://www.itl.nist.gov/div898/handbook/mpc/section1/mpc113.htm | SUPPORTED (all claims) |
| eng | `mit-6002-l2-kvl-kcl` | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/99b2a662083d1b1f487c55ea0f0d0220_6002_l2.pdf | PDF text decoded locally (Agarwal & Lang, 6.002 Spring 2007): LMD, KVL/KCL, associated variables, power = vi, combination rules, node method present. Equations are images (not machine-read). |
| eng | `mit-6002-l3-thevenin` | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/5ec9a8524891d6940e4572e1c97b0cf1_6002_l3.pdf | PDF decoded: node method, conductance matrix × node voltages = linear sum of sources, superposition, Thévenin. Equations are images. |
| eng | `mit-6002-l12-rc` | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/84f4b553fc6a1ddd7007465041c4e213_6002_l12.pdf | PDF decoded: MOSFET gate/delay, ideal linear capacitor, "energy storage device, memory device, history matters", homogeneous + particular method. Equations are images. |
| eng | `mit-802-ch7-dc-circuits` | https://web.mit.edu/viz/guide/Chapter-7-Direct-Current%20Circuits.pdf | PDF decoded (8.02 course notes, no author named): all claims found, incl. 0.368, 0.632 (eq. 7.6.16), gold 5 % / silver 10 %, negative current = opposite direction (§7.8). |
| eng | `hyperphysics-voltage-divider` | https://hyperphysics.gsu.edu/hbase/electric/voldiv.html | SUPPORTED (all claims) |

Also re-fetched this wave: the 9 T-C2 sources (3 usedFor corrections), noaa-jetstream-wxmaps, Johnson §3.6/3.8/3.11/3.15 and Ellingson §7.5/7.6 (see w4-orchestrator.ts).
