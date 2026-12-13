import type { Source } from '@/shared/sources/sources';

/**
 * Wave 4 sources (w4-math). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W4 commit.
 * robots.txt: tutorial.math.lamar.edu disallows only /pdf/ folders and some .asp/.aspx utility pages (class
 * pages allowed); ocw.mit.edu "Allow: /"; www.itl.nist.gov/robots.txt redirects to an HTML page (no rules
 * served; www.nist.gov/robots.txt has no rule for itl or div898); hyperphysics.gsu.edu/robots.txt: 404 (no rules).
 * Lamar pages are long; their body text sits after the site navigation, read with an offset.
 */
const V = '2026-12-13';

const LAMAR_INST = 'Department of Mathematics, Lamar University (Paul’s Online Notes)';
const LAMAR_BIO = 'Paul’s Online Notes are written by Paul Dawkins and hosted by Lamar University (tutorial.math.lamar.edu); the pages carry “© 2003 - 2026 Paul Dawkins”.';
const lamar = (id: string, title: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', title, authors: 'P. Dawkins', year: 'n.d.', institution: LAMAR_INST,
  citation: `Dawkins, P. “${title}”. Paul’s Online Notes, Lamar University. https://tutorial.math.lamar.edu/Classes/${path} (accessed ${V}).`,
  url: `https://tutorial.math.lamar.edu/Classes/${path}`, authorBio: LAMAR_BIO, usedFor, verifiedOn: V,
});

const HP_INST = 'HyperPhysics, Department of Physics and Astronomy, Georgia State University (hyperphysics.gsu.edu)';
const HP_BIO = 'HyperPhysics pages are credited on the page to R. Nave; the site is served from gsu.edu (Georgia State University).';
const hp = (id: string, title: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', title, authors: 'R. Nave', year: 'n.d.', institution: HP_INST,
  citation: `Nave, R. “${title}”. HyperPhysics, Georgia State University. https://hyperphysics.gsu.edu/hbase/${path} (accessed ${V}).`,
  url: `https://hyperphysics.gsu.edu/hbase/${path}`, authorBio: HP_BIO, usedFor, verifiedOn: V,
});

const OCW_1805 = 'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022';
const OCW_INST = 'Massachusetts Institute of Technology, MIT OpenCourseWare (18.05 Introduction to Probability and Statistics, Spring 2022)';
const OCW_BIO = 'Jeremy Orloff and Jonathan Bloom are named as authors of the 18.05 class notes; the PDFs end with the MIT OpenCourseWare citation and terms-of-use notice for 18.05, Spring 2022.';

const NIST_INST = 'National Institute of Standards and Technology, Information Technology Laboratory (NIST/SEMATECH e-Handbook of Statistical Methods)';
const NIST_BIO = 'The NIST/SEMATECH e-Handbook of Statistical Methods is published by NIST’s Statistical Engineering Division (itl.nist.gov/div898); no individual author is named on these pages.';
const US_GOV = 'U.S. government work (public domain)';
const nist = (id: string, section: string, title: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', title: `${section} ${title}`, authors: 'NIST/SEMATECH', year: 'n.d.', institution: NIST_INST,
  citation: `NIST/SEMATECH e-Handbook of Statistical Methods, §${section} “${title}”. https://www.itl.nist.gov/div898/handbook/${path} (accessed ${V}).`,
  url: `https://www.itl.nist.gov/div898/handbook/${path}`, license: US_GOV, authorBio: NIST_BIO, usedFor, verifiedOn: V,
});

export const SOURCES: (Source & { verifiedOn: string })[] = [
  // ---- definite integral ----
  lamar('lamar-definite-integral', 'Calculus I - Definition of the Definite Integral', 'CalcI/DefnOfDefiniteIntegral.aspx', [
    'for f continuous on [a, b]: divide into n subintervals of width Δx, choose x_i* in each, ∫ₐᵇ f(x) dx = lim(n→∞) Σ f(x_i*) Δx',
    'one interpretation: the net area between the graph of f(x) and the x-axis on [a, b]',
    'properties: swapping limits flips the sign; ∫ₐᵃ = 0; ∫ₐᵇ c dx = c(b − a); f ≥ 0 on [a, b] gives a non-negative integral',
  ]),
  lamar('lamar-area-problem', 'Calculus I - Area Problem', 'CalcI/AreaProblem.aspx', [
    'area under a curve approximated by n rectangles of width Δx = (b − a)/n, heights from the function at a chosen point',
    'increasing the number of rectangles improved the estimate; letting n go to infinity gives the exact area; the summation is called a Riemann sum',
    'the technique gives the net area, with areas below the x-axis negative and areas above positive',
  ]),
  lamar('lamar-approximating-integrals', 'Calculus II - Approximating Definite Integrals', 'CalcII/ApproximatingDefIntegrals.aspx', [
    'not all integrals can be computed, so they are estimated: Midpoint Rule, Trapezoid Rule, Simpson’s Rule',
    'error bounds K(b−a)³/(24n²) midpoint, K(b−a)³/(12n²) trapezoid, M(b−a)⁵/(180n⁴) Simpson: largest possible error, shrinking as n grows; a better estimate needs a larger n',
  ]),
  lamar('lamar-work', 'Calculus I - Work', 'CalcI/Work.aspx', [
    'work done by a force F(x) moving an object from x = a to x = b is W = ∫ₐᵇ F(x) dx',
  ]),
  lamar('lamar-probability', 'Calculus II - Probability', 'CalcII/Probability.aspx', [
    'every continuous random variable has a probability density function f(x) ≥ 0 with ∫ f(x) dx over all x = 1',
    'P(a ≤ X ≤ b) = ∫ₐᵇ f(x) dx',
  ]),
  // ---- vectors ----
  lamar('lamar-vectors-basics', 'Calculus II - Vectors - The Basics', 'CalcII/Vectors_Basics.aspx', [
    'vectors represent quantities that have both a magnitude and a direction; they give no information about where the quantity is applied',
    'components a_i; 3-D form ⟨a₁, a₂, a₃⟩; magnitude ‖v‖ = √(a₁² + a₂² + a₃²), 2-D version by dropping the third component',
    'any vector with magnitude 1 is a unit vector',
  ]),
  lamar('lamar-vector-arithmetic', 'Calculus II - Vector Arithmetic', 'CalcII/VectorArithmetic.aspx', [
    'add vectors by adding corresponding components; geometrically the parallelogram law or triangle law',
    'scalar multiplication multiplies every component by c; c > 1 stretches, c < 1 shrinks; a negative scalar makes the vector point in exactly the opposite direction',
  ]),
  lamar('lamar-dot-product', 'Calculus II - Dot Product', 'CalcII/DotProduct.aspx', [
    'a·b = a₁b₁ + a₂b₂ + a₃b₃; a·b = ‖a‖‖b‖cos θ; orthogonal vectors (90°) have a·b = 0',
  ]),
  lamar('lamar-cross-product', 'Calculus II - Cross Product', 'CalcII/CrossProduct.aspx', [
    'provided a×b ≠ 0, a×b is orthogonal to both a and b; ‖a×b‖ = ‖a‖‖b‖ sin θ',
  ]),
  hp('hyperphysics-vectors', 'Basic Vector Operations', 'vect.html', [
    'a vector quantity needs both a magnitude and a direction, unlike a scalar, which is just a number',
    'graphical addition: the beginning of B is placed at the end of A; the sum runs from the beginning to the end point',
    'components found from right triangles can simply be added to give the components of the resultant',
  ]),
  hp('hyperphysics-scalar-product', 'Scalar Product of Vectors', 'vsca.html', [
    'scalar product formed from the component of one vector in the direction of the other; the angle between vectors can be found from it',
    'one important physical application of the scalar product is the calculation of work',
    'equals the sum of the products of corresponding components',
  ]),
  hp('hyperphysics-vector-product', 'Vector Product of Vectors', 'vvec.html', [
    'magnitude = product of the magnitudes times the sine of the angle; always perpendicular to both vectors; right-hand rule gives direction',
    'appears in the calculation of torque and of the magnetic force on a moving charge',
  ]),
  // ---- exponential growth and decay ----
  lamar('lamar-exp-log-applications', 'Algebra - Applications of Exponential and Logarithm Functions', 'Alg/ExpLogApplications.aspx', [
    'Q = Q₀e^(kt): k > 0 grows without bound (exponential growth), k < 0 decays toward zero (exponential decay)',
    'compound interest A = P(1 + r/m)^(tm); continuous compounding A = Pe^(rt)',
    'Carbon-14 example Q = Q₀e^(−0.000124t): about 5589.897 years for half to decay, the half-life of Carbon 14',
  ]),
  lamar('lamar-de-modeling', 'Differential Equations - Modeling with First Order Differential Equations', 'DE/Modeling.aspx', [
    'population growing at a rate proportional to the current population, birth rate rP; without outside factors P(t) = c·e^(rt)',
    'model assumptions do not accurately depict reality in most cases',
  ]),
  lamar('lamar-equilibrium-solutions', 'Differential Equations - Equilibrium Solutions', 'DE/EquilibriumSolutions.aspx', [
    'a population cannot grow forever at the same rate / without bound; logistic equation P′ = r(1 − P/K)P',
    'r intrinsic growth rate; carrying capacity K is the maximum sustainable population for an area',
  ]),
  // ---- probability, CLT ----
  {
    id: 'mit-1805-s22-probability-basics', kind: 'book', verifiedOn: V,
    citation: 'Orloff, J., Bloom, J. and French, J. Probability: Terminology and Examples (Class 2 slides). 18.05 Introduction to Probability and Statistics, MIT OpenCourseWare, Spring 2022.',
    title: 'Probability: Terminology and Examples (18.05 Class 2 slides)', authors: 'J. Orloff, J. Bloom, J. French', year: 2022, institution: OCW_INST,
    url: `${OCW_1805}/mit18_05_s22_lec02.pdf`, authorBio: OCW_BIO,
    usedFor: [
      'experiment: a repeatable procedure; sample space: set of all possible outcomes S; event: a subset of the sample space',
      'probability of each outcome between 0 and 1; total probability of all outcomes is 1; P(A) = Σ P(ω) over ω in A',
      'fair coin: S = {H, T}, P(H) = P(T) = 0.5',
      'complements P(Aᶜ) = 1 − P(A); disjoint events P(L ∪ R) = P(L) + P(R); inclusion–exclusion',
    ],
  },
  {
    id: 'mit-1805-s22-independence', kind: 'book', verifiedOn: V,
    citation: 'Orloff, J., Bloom, J. and French, J. Conditional Probability, Independence, Bayes’ Theorem (Class 3 slides). 18.05 Introduction to Probability and Statistics, MIT OpenCourseWare, Spring 2022.',
    title: 'Conditional Probability, Independence, Bayes’ Theorem (18.05 Class 3 slides)', authors: 'J. Orloff, J. Bloom, J. French', year: 2022, institution: OCW_INST,
    url: `${OCW_1805}/mit18_05_s22_lec03.pdf`, authorBio: OCW_BIO,
    usedFor: [
      'A and B independent if the probability that one occurred is not affected by knowledge that the other occurred',
      'independence ⇔ P(A|B) = P(A) ⇔ P(A ∩ B) = P(A)P(B); multiplication rule P(A ∩ B) = P(A|B)P(B)',
    ],
  },
  {
    id: 'mit-1805-s22-clt-lln', kind: 'book', verifiedOn: V,
    citation: 'Orloff, J. and Bloom, J. Central Limit Theorem and the Law of Large Numbers (Class 6 reading). 18.05 Introduction to Probability and Statistics, MIT OpenCourseWare, Spring 2022.',
    title: 'Central Limit Theorem and the Law of Large Numbers (18.05 Class 6)', authors: 'J. Orloff, J. Bloom', year: 2022, institution: OCW_INST,
    url: `${OCW_1805}/mit18_05_s22_class06-prep-b.pdf`, authorBio: OCW_BIO,
    usedFor: [
      'average of many measurements tends to give a better estimate than one, because random errors cancel',
      'a defective or poorly calibrated device makes the average a highly accurate estimate of the wrong thing: systematic error, not controlled by the LoLN',
      'LoLN for i.i.d. samples: as n grows the probability that the average is close to μ goes to 1; fair-coin example (1000 heads in 1000 flips possible but very unlikely)',
      'CLT: for large n the average X̄ₙ ≈ N(μ, σ²/n), σ_X̄ = σ/√n; applies whenever Xᵢ has a mean and a variance',
      'often n need not be large; asymmetric (exponential) densities take more terms to converge than uniform ones',
      'normal: within 1, 2, 3 standard deviations ≈ 0.68, 0.95, 0.997; polling margin of error ±1/√n',
    ],
  },
  // ---- descriptive statistics ----
  nist('nist-ehandbook-location', '1.3.5.1.', 'Measures of Location', 'eda/section3/eda351.htm', [
    'mean = sum of the data points divided by the number of data points, Ȳ = ΣYᵢ/N; median splits the data in half',
    'extreme values in the tails distort the mean but not the median; for such data the median is a better estimate of location',
  ]),
  nist('nist-ehandbook-scale', '1.3.5.6.', 'Measures of Scale', 'eda/section3/eda356.htm', [
    'variance s² = Σ(Yᵢ − Ȳ)²/(N − 1), roughly the average squared distance from the mean; standard deviation is its square root and restores the original data units',
    'variance and standard deviation can be greatly affected by tail behaviour / extreme values (lack robustness of validity)',
    'interquartile range = 75th minus 25th percentile; it and the median absolute deviation have robustness of validity',
  ]),
  nist('nist-ehandbook-normal', '1.3.6.6.1.', 'Normal Distribution', 'eda/section3/eda3661.htm', [
    'CLT: as N becomes large the sampling distribution of the mean becomes approximately normal regardless of the original distribution, is centred at μ, and its standard deviation approaches σ/√N',
  ]),
  nist('nist-ehandbook-gauge-remedies', '2.4.5.6.', 'Remedial actions and strategies', 'mpc/section4/mpc456.htm', [
    'the standard deviation of the average is reduced by a factor of 1/√n when n measurements are averaged',
  ]),
  nist('nist-ehandbook-bias', '2.1.1.3.', 'Bias and Accuracy', 'mpc/section1/mpc113.htm', [
    'bias: difference between the average of measurements made on the same object and its true value',
    'bias can be eliminated or reduced by calibration of standards and/or instruments',
  ]),
];
