import type { Concept } from '../schema';

/**
 * Mathematics concepts (T-B4). Text written for Voyager Ventures; definitions and formulas follow the
 * cited sources (src/shared/knowledge/sources/applied.ts; OpenStax citations removed 2026-12-13 per the source rule). Worked numbers are arithmetic
 * examples, not measurements.
 */
export const CONCEPTS: Concept[] = [
  {
    slug: 'derivative',
    title: 'The derivative (rate of change)',
    aliases: ['differentiation', 'rate of change', 'slope of a curve', 'instantaneous rate'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'calculus', 'rates-of-change'],
    summary: 'How fast one quantity changes as another changes, at a single instant: the slope of a curve at a point.',
    levels: {
      foundational: {
        body: [
          'A derivative tells you how quickly something is changing right now. A car’s speedometer is an everyday example: it shows how fast the distance you have travelled is changing at this moment, not your average over the whole trip.',
          'On a graph, the derivative is the steepness (slope) of the curve at one point. A steep upward curve has a large positive derivative; a flat curve has a derivative of zero.',
        ],
      },
      intermediate: {
        body: [
          'Average rate of change between two points is the change in output divided by the change in input — the slope of the straight line (a secant) joining them. Shrink the gap between the two points and the secant approaches the tangent line; the limiting slope is the derivative.',
          'Key terms: the difference quotient [f(a + h) − f(a)]/h; the limit as h → 0; a function is differentiable at a point when that limit exists. Velocity is the derivative of position with respect to time, and acceleration is the derivative of velocity.',
        ],
        steps: [
          'Pick the point a and a small step h.',
          'Compute the average rate [f(a + h) − f(a)]/h.',
          'Let h shrink toward zero; if the values settle on one number, that number is f′(a).',
        ],
      },
      advanced: {
        body: [
          'The derivative is defined as a limit (below). It exists only where the limit exists: at a corner, such as |x| at 0, the function is not differentiable. Differentiability implies continuity, but not the reverse. In practice a derivative of sampled data is estimated by finite differences: smaller steps reduce truncation error but increase round-off error, so the best step balances the two.',
          'Gradient descent, used to train neural networks, moves parameters against the derivative (gradient) of an error function.',
        ],
      },
    },
    analogy: {
      text: 'A speedometer reading is the derivative of the odometer reading with respect to time.',
      limits: 'The mathematical derivative is an exact instantaneous rate of change, found as a limit, not an average over a short interval.',
    },
    examples: [
      'Velocity is the derivative of position; acceleration is the derivative of velocity.',
      'The current into a capacitor is the derivative of its charge: how fast the charge changes.',
      'Training a neural network follows the derivative of its loss downhill.',
    ],
    equations: [
      {
        name: 'Definition of the derivative',
        expr: 'f′(a) = lim(h→0) [f(a + h) − f(a)] / h',
        variables: [
          { symbol: 'f', meaning: 'the function being differentiated' },
          { symbol: 'a', meaning: 'the input value at which the rate is taken' },
          { symbol: 'h', meaning: 'a small change in the input' },
          { symbol: 'f′(a)', meaning: 'the derivative of f at a (units of f per unit of input)' },
        ],
        validity: 'Defined only where the limit exists (from both sides and with the same value).',
      },
    ],
    misconceptions: [
      { claim: 'The derivative is the average rate of change.', correction: 'The average rate is over an interval; the derivative is the limit of that average as the interval shrinks to zero.' },
      { claim: 'Every continuous curve has a derivative everywhere.', correction: 'A curve can be continuous but have a corner, such as |x| at x = 0, where no single slope exists.' },
    ],
    prerequisites: [],
    related: ['definite-integral', 'fundamental-theorem-of-calculus', 'differential-equations'],
    simulations: [],
    views: [{ label: 'Train a network (gradient descent)', route: '#/engineering/ai?tab=learning' }],
    terms: ['derivative-term', 'limit-math', 'tangent-line'],
    sources: ['cauchy-1847', 'lamar-tangents-rates', 'lamar-derivative-definition', 'lamar-derivative-interpretation',
      'lamar-higher-order-derivatives', 'd2l-gradient-descent', 'hyperphysics-capacitor-discharge', 'mcmaster-pelinovsky-difference-errors'],
    keywords: ['calculus', 'slope', 'tangent', 'differentiate', 'gradient'],
  },
  {
    slug: 'definite-integral',
    title: 'The integral (accumulation)',
    aliases: ['integration', 'area under a curve', 'Riemann sum'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'calculus', 'accumulation'],
    summary: 'Adding up a quantity that changes continuously — for example, the work done by a varying force — as the net area under a curve.',
    levels: {
      foundational: {
        body: [
          'An integral adds up many thin pieces to find a total. To find the area under a curve, you can cover it with narrow rectangles and add their areas; using more, thinner rectangles gives a better estimate.',
          'On a graph, the integral is the net area between the curve and the horizontal axis: areas above the axis count as positive and areas below it count as negative.',
        ],
      },
      intermediate: {
        body: [
          'Split the interval [a, b] into n strips of width Δx = (b − a)/n, take the function’s height at a point in each strip, multiply by Δx, and add the rectangles: this sum is called a Riemann sum. Letting n go to infinity gives the exact value, the definite integral.',
          'Some simple rules follow from the definition: swapping the limits a and b flips the sign, an integral from a to a is 0, and the integral of a constant c from a to b is c(b − a).',
        ],
      },
      advanced: {
        body: [
          'For a function continuous on [a, b], the definite integral is defined as the limit of Riemann sums (below). Not every integral can be worked out exactly, so numerical rules (midpoint, trapezoid, Simpson’s) estimate it with a finite number of strips; their error bounds shrink as n grows (as 1/n² for midpoint and trapezoid, 1/n⁴ for Simpson’s).',
          'Physical and statistical uses: the work done by a force F(x) moving an object from x = a to x = b is ∫ₐᵇ F(x) dx, and the probability that a continuous random variable lies between a and b is the integral of its probability density from a to b.',
        ],
      },
    },
    analogy: {
      text: 'Estimating the area of an oddly shaped field by laying narrow strips of carpet across it and adding up the area of each strip.',
      limits: 'Real strips have a finite width, so the total is only an estimate; the integral is the exact value reached as the strips become infinitely thin.',
    },
    examples: [
      'Work done by a varying force F(x) from x = a to x = b: W = ∫ₐᵇ F(x) dx.',
      'Probability that a continuous random variable lies between a and b: P(a ≤ X ≤ b) = ∫ₐᵇ f(x) dx, where f is its probability density.',
    ],
    equations: [
      {
        name: 'Definite integral as a limit of Riemann sums',
        expr: '∫ₐᵇ f(x) dx = lim(n→∞) Σᵢ₌₁ⁿ f(xᵢ*) Δx',
        variables: [
          { symbol: 'f(x)', meaning: 'the function whose area is being found' },
          { symbol: 'a, b', meaning: 'lower and upper limits of the interval' },
          { symbol: 'n', meaning: 'number of strips' },
          { symbol: 'Δx', meaning: 'strip width, (b − a)/n' },
          { symbol: 'xᵢ*', meaning: 'a sample point inside the i-th strip' },
        ],
        validity: 'Stated here for a function continuous on [a, b].',
      },
    ],
    misconceptions: [
      { claim: 'An integral is always a positive area.', correction: 'It is a net area: areas below the axis count as negative, so parts of the curve below the axis subtract.' },
    ],
    prerequisites: ['derivative'],
    related: ['fundamental-theorem-of-calculus', 'differential-equations'],
    simulations: [],
    views: [],
    terms: ['integral-term', 'riemann-sum', 'antiderivative'],
    sources: ['lamar-definite-integral', 'lamar-area-problem', 'lamar-approximating-integrals', 'lamar-work', 'lamar-probability'],
    keywords: ['calculus', 'area', 'accumulate', 'sum', 'integrate'],
  },
  {
    slug: 'fundamental-theorem-of-calculus',
    title: 'The Fundamental Theorem of Calculus',
    aliases: ['FTC'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'calculus', 'accumulation'],
    summary: 'Differentiation and integration undo each other, so an area can be found from any antiderivative.',
    levels: {
      foundational: {
        body: [
          'The theorem links the two halves of calculus. Finding a rate (a derivative) and adding up a total (an integral) are opposite operations, like walking forward and walking back.',
          'Example: if you know your position at every moment, its derivative gives your velocity; the theorem lets you go back from velocity to position.',
        ],
      },
      intermediate: {
        body: [
          'Part 1: if you define a running total F(x) = ∫ₐˣ f(t) dt, then the rate at which that total grows is f itself: F′(x) = f(x).',
          'Part 2: to evaluate ∫ₐᵇ f(x) dx you do not need a Riemann sum. Find any antiderivative F (a function whose derivative is f) and subtract: F(b) − F(a).',
        ],
      },
      advanced: {
        body: [
          'Both parts require f to be continuous on [a, b]. Part 2 turns the limit of a sum into a subtraction, but not every integral can be computed this way (for example ∫₀² e^(x²) dx); such integrals are estimated numerically.',
        ],
      },
    },
    equations: [
      {
        name: 'FTC Part 1',
        expr: 'd/dx ∫ₐˣ f(t) dt = f(x)',
        variables: [
          { symbol: 'f', meaning: 'a continuous function on [a, b]' },
          { symbol: 't', meaning: 'dummy integration variable' },
          { symbol: 'x', meaning: 'variable upper limit, a < x < b' },
        ],
        validity: 'f continuous on [a, b].',
      },
      {
        name: 'FTC Part 2',
        expr: '∫ₐᵇ f(x) dx = F(b) − F(a)',
        variables: [
          { symbol: 'F', meaning: 'any antiderivative of f, i.e. F′ = f' },
          { symbol: 'a, b', meaning: 'limits of integration' },
        ],
        validity: 'f continuous on [a, b].',
      },
    ],
    misconceptions: [
      { claim: 'You must choose a particular antiderivative to use Part 2.', correction: 'Any antiderivative works: the constant of integration cancels in F(b) − F(a).' },
    ],
    prerequisites: ['derivative', 'definite-integral'],
    related: ['differential-equations'],
    simulations: [],
    views: [],
    terms: ['antiderivative'],
    sources: ['lamar-definite-integral', 'lamar-computing-definite-integrals', 'lamar-approximating-integrals',
      'lamar-derivative-interpretation'],
    keywords: ['calculus', 'antiderivative', 'inverse operations'],
  },
  {
    slug: 'differential-equations',
    title: 'Differential equations',
    aliases: ['ODE', 'ordinary differential equation', 'initial-value problem'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'calculus', 'differential-equations'],
    summary: 'Equations that state how a quantity changes; solving one predicts how the quantity evolves from a starting value.',
    levels: {
      foundational: {
        body: [
          'A differential equation is a rule about change. Instead of saying what a quantity is, it says how fast it changes — for example, “a population grows at a rate proportional to its current size.”',
          'For “nice enough” equations, the rule plus a starting value picks out a single solution: the whole future of the quantity. Almost every physical situation in nature can be described by a differential equation.',
        ],
      },
      intermediate: {
        body: [
          'A differential equation involves an unknown function and one or more of its derivatives. Its order is the highest derivative that appears. A solution is a function that makes the equation true when substituted in.',
          'A differential equation plus starting values is an initial-value problem. The number of initial values needed depends on the order; a second-order equation (like Newton’s second law for position) is given two, such as initial position and velocity.',
        ],
      },
      advanced: {
        body: [
          'Some equations can be solved exactly, but the vast majority cannot; these are approximated numerically by stepping forward in small steps, as in Euler’s method. Numerical error depends on step size: in one Euler example, a step ten times smaller gave about ten times less error.',
        ],
        steps: [
          'Write the rate law, e.g. dy/dt = k·y.',
          'Supply initial conditions (how many depends on the order).',
          'Solve analytically if possible; otherwise approximate numerically, using smaller steps for better accuracy.',
        ],
      },
    },
    examples: [
      'dy/dt = k·y: exponential growth or decay.',
      'A capacitor charging through a resistor: a differential equation built from Ohm’s law, the voltage law and the definition of capacitance.',
      'Newton’s second law: m·d²x/dt² = F.',
    ],
    equations: [
      {
        name: 'First-order linear rate law',
        expr: 'dy/dt = k·y,  y(0) = y₀',
        variables: [
          { symbol: 'y', meaning: 'the quantity that changes' },
          { symbol: 't', meaning: 'time' },
          { symbol: 'k', meaning: 'rate constant (per unit time); positive for growth, negative for decay' },
          { symbol: 'y₀', meaning: 'initial value' },
        ],
        validity: 'Only when the rate is exactly proportional to the amount present.',
      },
    ],
    misconceptions: [
      { claim: 'A differential equation has one solution.', correction: 'It has a family of solutions; the initial values pick out one.' },
    ],
    prerequisites: ['derivative'],
    related: ['exponential-growth-decay', 'rc-time-constant', 'fundamental-theorem-of-calculus'],
    simulations: ['population-dynamics', 'rc-capacitor', 'n-body'],
    views: [
      { label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' },
      { label: 'Control: governor stability', route: '#/engineering/machines?tab=control' },
    ],
    terms: ['differential-equation-term', 'initial-value-problem', 'order-of-equation'],
    sources: ['maxwell-1868', 'lamar-de-definitions', 'lamar-de-eulers-method', 'lamar-de-direction-fields', 'lamar-de-modeling',
      'lamar-exp-log-applications', 'chasnov-malthusian-growth', 'hyperphysics-capacitor-discharge'],
    keywords: ['ODE', 'dynamics', 'model', 'rate law'],
  },
  {
    slug: 'exponential-growth-decay',
    title: 'Exponential growth and decay',
    aliases: ['exponential function', 'doubling time', 'half-life (mathematics)', 'e^(kt)'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'numbers-algebra', 'exponentials-logarithms'],
    summary: 'When a quantity changes at a rate proportional to its size, the result is exponential growth or decay.',
    levels: {
      foundational: {
        body: [
          'Money earning compound interest is an everyday example.',
          'Growth: with k > 0 the amount grows without bound. Decay: with k < 0 the amount dies down toward zero, and the time for half of it to decay is called the half-life.',
        ],
      },
      intermediate: {
        body: [
          'If a quantity grows at a rate proportional to its current size, the solution is y = y₀e^(kt). With k > 0 it grows without bound; with k < 0 it decays toward zero.',
          'In the carbon-14 example, asking when half remains gives 1/2 = e^(−0.000124t), which is solved with a natural logarithm. For decay the half-life is about 0.693 times the average (mean) lifetime, and the average lifetime is the reciprocal of the decay constant, 1/λ. A worked example that models carbon-14 decay as Q = Q₀e^(−0.000124t), t in years, gives a half-life of about 5,590 years.',
        ],
      },
      advanced: {
        body: [
          'Many quantities follow this equation, at least for a short time period. A population cannot grow forever without bound; the logistic equation P′ = r(1 − P/K)P adds a carrying capacity K, the maximum population an area can sustain.',
          'Radioactive decay is a statistical process: when any given nucleus decays is unpredictable, yet many random decays give exponential decay. Integrating the decay law gives ln N = −λt + C, where C is a constant of integration.',
        ],
      },
    },
    analogy: {
      text: 'Folding a sheet of paper doubles its thickness with every fold.',
      limits: 'Folding happens in whole steps; the exponential function changes smoothly and continuously.',
    },
    equations: [
      {
        name: 'Exponential model',
        expr: 'y(t) = y₀·e^(kt)',
        variables: [
          { symbol: 'y(t)', meaning: 'amount at time t' },
          { symbol: 'y₀', meaning: 'initial amount' },
          { symbol: 'k', meaning: 'a non-zero constant: growth for k > 0, decay for k < 0' },
          { symbol: 't', meaning: 'time' },
        ],
        validity: 'Rate of change exactly proportional to the amount present.',
      },
      {
        name: 'Half-life of decay',
        expr: 'T = ln(1/2) / k = ln 2 / |k|  (k < 0)',
        variables: [
          { symbol: 'T', meaning: 'half-life (decay)' },
          { symbol: 'k', meaning: 'rate constant' },
        ],
      },
    ],
    misconceptions: [
      { claim: 'After two half-lives everything has gone.', correction: 'The half-life is the time it takes for half of the substance to decay.' },
      { claim: 'Exponential growth can continue forever.', correction: 'A real population cannot grow forever at the same rate; the logistic model levels off at a carrying capacity, the largest population an area can sustain.' },
    ],
    prerequisites: ['differential-equations'],
    related: ['rc-time-constant', 'probability-basics', 'radioactive-decay-and-half-life'],
    simulations: ['population-dynamics', 'radioactive-decay', 'rc-capacitor'],
    views: [
      { label: 'RC charging', route: '#/engineering/machines?tab=circuits' },
      { label: 'Spacecraft power: RTG decline', route: '#/engineering/space?tab=power' },
    ],
    terms: ['doubling-time', 'half-life-math', 'natural-logarithm'],
    sources: ['lamar-exp-log-applications', 'lamar-de-modeling', 'lamar-equilibrium-solutions', 'hyperphysics-half-life'],
    keywords: ['compound', 'exponential', 'logarithm', 'growth rate', 'decay constant'],
  },
  {
    slug: 'vectors',
    title: 'Vectors',
    aliases: ['vector quantity', 'vector addition', 'components'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'geometry-trigonometry', 'vectors'],
    summary: 'A vector is a quantity with both size (magnitude) and direction, such as a velocity or a force.',
    levels: {
      foundational: {
        body: [
          'Some quantities need a direction as well as a size: to describe them you must give both a magnitude and a direction. These are vectors. Quantities that can be given by just a number are called scalars.',
          'A vector is drawn as an arrow: its length shows the size and it points in the direction. To add two vectors graphically, start the second arrow at the end of the first; the sum runs from the start of the first to the end of the second.',
        ],
      },
      intermediate: {
        body: [
          'In a plane, a vector can be written by its components ⟨x, y⟩ — how far it goes along each axis. Its magnitude (length) is √(x² + y²).',
          'To add vectors in components, add x to x and y to y; geometrically this is the triangle (or parallelogram) law. Multiplying by a number multiplies every component: it stretches or shrinks the arrow, and a negative number also makes it point the opposite way. A unit vector has magnitude 1.',
        ],
      },
      advanced: {
        body: [
          'In three dimensions v = ⟨x, y, z⟩ with ‖v‖ = √(x² + y² + z²). The dot product u·v = u₁v₁ + u₂v₂ + u₃v₃ = ‖u‖‖v‖cos θ is zero for perpendicular vectors; one important use is calculating work.',
          'The cross product u×v is perpendicular to both u and v, with magnitude ‖u‖‖v‖sin θ and direction given by the right-hand rule; it appears in torque and in the magnetic force on a moving charge. A vector carries only magnitude and direction, not the place where the quantity acts.',
        ],
      },
    },
    analogy: {
      text: 'Directions given as “3 blocks east, then 4 blocks north” are the components of a displacement vector of 5 blocks.',
      limits: 'City blocks restrict you to a grid; a vector’s straight-line length is the 5-block diagonal you could not actually walk.',
    },
    equations: [
      {
        name: 'Magnitude of a plane vector',
        expr: '‖v‖ = √(x² + y²)',
        variables: [
          { symbol: 'v', meaning: 'the vector ⟨x, y⟩' },
          { symbol: 'x, y', meaning: 'components along the two perpendicular axes' },
          { symbol: '‖v‖', meaning: 'magnitude (length) of the vector' },
        ],
        validity: 'Perpendicular (Cartesian) axes.',
      },
    ],
    misconceptions: [
      { claim: 'Adding two vectors of 3 and 4 always gives 7.', correction: 'At right angles they give 5; opposite, they give 1.' },
    ],
    prerequisites: [],
    related: ['derivative', 'newtons-laws-of-motion'],
    simulations: ['n-body', 'geostrophic-wind'],
    views: [
      { label: 'Electric fields', route: '#/spectral/fields' },
      { label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' },
    ],
    terms: ['vector-term', 'scalar-term', 'unit-vector'],
    sources: ['hyperphysics-vectors', 'lamar-vectors-basics', 'lamar-vector-arithmetic', 'lamar-dot-product', 'lamar-cross-product', 'hyperphysics-scalar-product', 'hyperphysics-vector-product'],
    keywords: ['magnitude', 'direction', 'components', 'arrow', 'dot product', 'cross product'],
  },
  {
    slug: 'probability-basics',
    title: 'Probability',
    aliases: ['chance', 'likelihood', 'law of large numbers'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'probability-statistics', 'probability'],
    summary: 'A number from 0 to 1 describing how likely an outcome is; over many repeats, observed frequencies approach it.',
    levels: {
      foundational: {
        body: [
          'Probability measures how likely something is, as a number between 0 and 1; the probabilities of all the possible outcomes add up to 1. A fair coin lands heads with probability 0.5.',
          'You cannot predict one coin toss, but the more times you toss a fair coin, the more likely it is that the fraction of heads is close to one half.',
        ],
      },
      intermediate: {
        body: [
          'An experiment’s set of all possible outcomes is the sample space S; an event is a subset of the sample space. The probability of an event is the sum of the probabilities of its outcomes, so when all n(S) outcomes are equally likely, P(A) = n(A)/n(S).',
          'For disjoint events (no outcomes in common), P(A or B) = P(A) + P(B), and P(not A) = 1 − P(A). Events are independent when knowing that one happened does not change the probability of the other; then P(A and B) = P(A)·P(B).',
        ],
      },
      advanced: {
        body: [
          'The law of large numbers: for independent repeats with mean μ, the probability that the average of n results is within any small distance of μ goes to 1 as n grows. It is a statement about probability, not a guarantee: a large gap between the average and μ becomes ever less likely as n grows, but is not impossible.',
          'A continuous random variable has a probability density f(x) ≥ 0 with total integral 1, and P(a ≤ X ≤ b) = ∫ₐᵇ f(x) dx. In polling, the standard error of a sample proportion is √(p(1−p)/n), so it shrinks as the sample size n grows.',
        ],
      },
    },
    equations: [
      {
        name: 'Equally likely outcomes',
        expr: 'P(A) = n(A) / n(S)',
        variables: [
          { symbol: 'P(A)', meaning: 'probability of event A (dimensionless, 0–1)' },
          { symbol: 'n(A)', meaning: 'number of outcomes in A' },
          { symbol: 'n(S)', meaning: 'number of outcomes in the sample space' },
        ],
        validity: 'Only when every outcome is equally likely.',
      },
      {
        name: 'Independent events',
        expr: 'P(A and B) = P(A)·P(B)',
        variables: [{ symbol: 'A, B', meaning: 'independent events' }],
        validity: 'Only for independent events.',
      },
    ],
    misconceptions: [
      { claim: 'After five heads in a row, tails is “due”.', correction: 'Independent tosses do not affect each other: knowing the earlier results does not change the probability of the next one, so for a fair coin tails is still 1/2.' },
    ],
    prerequisites: [],
    related: ['mean-and-standard-deviation', 'central-limit-theorem', 'exponential-growth-decay'],
    simulations: ['radioactive-decay', 'natural-selection'],
    views: [],
    terms: ['sample-space', 'event-probability', 'law-of-large-numbers'],
    sources: ['mit-1805-s22-probability-basics', 'mit-1805-s22-independence', 'mit-1805-s22-clt-lln', 'lamar-probability',
      'psu-stat414-lesson02', 'psu-stat500-lesson02', 'probabilitycourse-lln', 'psu-stat500-lesson04'],
    keywords: ['odds', 'random', 'chance', 'statistics'],
  },
  {
    slug: 'mean-and-standard-deviation',
    title: 'Mean and standard deviation',
    aliases: ['average', 'spread', 'variance', 'descriptive statistics'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'probability-statistics', 'statistics'],
    summary: 'The mean is a typical value of a data set; the standard deviation is the square root of the variance, a measure of its spread.',
    levels: {
      foundational: {
        body: [
          'The mean (average) is the sum of the values divided by the number of values. The standard deviation measures the spread, or variability, of the values; it is the square root of the variance, which is roughly the average squared distance from the mean.',
          'Two classes can both average 70 % on a test; one where everyone scored 68–72 has a small standard deviation, one where scores ran from 40 to 100 has a large one.',
        ],
      },
      intermediate: {
        body: [
          'The sample mean is x̄ = Σx / n. The variance is the sum of squared distances from the mean divided by n − 1, roughly the average squared distance from the mean. The standard deviation s is its square root, which puts the spread back into the same units as the data.',
          'The average of many measurements of the same quantity tends to be a better estimate than a single measurement, because the random errors of the individual measurements partly cancel.',
        ],
      },
      advanced: {
        body: [
          'The mean and standard deviation are not robust: extreme values in the tails of the data can distort both. The median (the middle value) and the interquartile range (75th percentile minus 25th percentile) are not thrown off in this way, so for data with extreme values the median is a better measure of the centre.',
        ],
      },
    },
    equations: [
      {
        name: 'Sample mean',
        expr: 'x̄ = (Σ xᵢ) / n',
        variables: [
          { symbol: 'x̄', meaning: 'sample mean' },
          { symbol: 'xᵢ', meaning: 'the i-th data value' },
          { symbol: 'n', meaning: 'number of values' },
        ],
      },
      {
        name: 'Sample standard deviation',
        expr: 's = √[ Σ (xᵢ − x̄)² / (n − 1) ]',
        variables: [
          { symbol: 's', meaning: 'sample standard deviation (units of the data)' },
          { symbol: 'xᵢ', meaning: 'data values' },
          { symbol: 'x̄', meaning: 'sample mean' },
          { symbol: 'n', meaning: 'sample size' },
        ],
        validity: 'Describes spread for any data, but extreme values in the tails can distort it.',
      },
    ],
    misconceptions: [
      { claim: 'The mean is always a value that actually occurs in the data.', correction: 'The mean of 1 and 2 is 1.5, which is not in the data.' },
    ],
    prerequisites: [],
    related: ['central-limit-theorem', 'probability-basics'],
    simulations: [],
    views: [],
    terms: ['standard-deviation', 'sample-mean', 'variance'],
    sources: ['nist-ehandbook-location', 'nist-ehandbook-scale', 'mit-1805-s22-clt-lln'],
    keywords: ['statistics', 'average', 'spread', 'error', 'data'],
  },
  {
    slug: 'central-limit-theorem',
    title: 'The central limit theorem',
    aliases: ['CLT', 'standard error of the mean', 'sampling distribution'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'probability-statistics', 'statistics'],
    summary: 'Averages of large samples follow a bell-shaped (normal) distribution whose width shrinks as 1/√n.',
    levels: {
      foundational: {
        body: [
          'If you take many samples and work out the average of each, those averages pile up in a bell shape (a normal distribution) around the true average — even if the original data were not bell-shaped.',
          'Bigger samples give averages that cluster more tightly. Averaging repeated measurements likewise makes a result more precise, because the standard deviation of the average shrinks as 1/√n.',
        ],
      },
      intermediate: {
        body: [
          'The distribution of sample means is called the sampling distribution. As the sample size n increases, it approaches a normal distribution centred on the population mean μ, and its standard deviation approaches σ/√n, called the standard error.',
          'Because the standard error goes as 1/√n, it shrinks as the sample size grows. For a normal distribution about 68 %, 95 % and 99.7 % of values lie within 1, 2 and 3 standard deviations of the mean.',
        ],
      },
      advanced: {
        body: [
          'The theorem is about independent samples from the same distribution, and it applies whenever that distribution has a mean and a variance. Often n need not be very large, but lopsided (asymmetric) distributions need more terms before the average looks normal than symmetric ones do.',
          'It does not remove systematic error: even the mean of infinitely many repeated measurements differs from the true value by the systematic error. That difference between the average and the true value is called bias, and it is reduced by calibrating standards or instruments.',
        ],
      },
    },
    equations: [
      {
        name: 'Standard error of the mean',
        expr: 'σ_x̄ = σ / √n',
        variables: [
          { symbol: 'σ_x̄', meaning: 'standard deviation of the sample mean (standard error)' },
          { symbol: 'σ', meaning: 'population standard deviation' },
          { symbol: 'n', meaning: 'sample size' },
        ],
        validity: 'Independent samples from one distribution that has a mean and a variance; σ/√n is approached as n becomes large.',
      },
    ],
    misconceptions: [
      { claim: 'The CLT says the data themselves become normal with more samples.', correction: 'It is the distribution of the sample means that becomes approximately normal, regardless of the distribution of the original data.' },
      { claim: 'Averaging more readings fixes any measurement error.', correction: 'Averaging reduces random error only; systematic error remains even in the mean of infinitely many measurements.' },
    ],
    prerequisites: ['mean-and-standard-deviation', 'probability-basics'],
    related: [],
    simulations: [],
    views: [],
    terms: ['standard-error'],
    sources: ['nist-ehandbook-normal', 'mit-1805-s22-clt-lln', 'nist-ehandbook-gauge-remedies', 'nist-ehandbook-bias',
      'psu-stat414-lesson27', 'psu-stat500-lesson04', 'psu-stat500-lesson03', 'nist-tn1297-appendix-d'],
    keywords: ['normal distribution', 'bell curve', 'sampling', 'statistics'],
  },
  {
    slug: 'boolean-algebra',
    title: 'Boolean algebra',
    aliases: ['Boolean logic', 'binary logic', 'logic algebra'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'discrete-mathematics', 'logic-boolean'],
    summary: 'An algebra of true/false (1/0) values with AND, OR and NOT; a powerful mathematical tool for designing and analysing digital circuits.',
    levels: {
      foundational: {
        body: [
          'Boolean algebra works with only two values: true and false, written 1 and 0. Instead of adding and multiplying ordinary numbers, it combines statements with AND, OR and NOT.',
          'Example: “the alarm sounds if the door is open AND the system is armed.” That rule is a Boolean expression, and a circuit can be built to follow it exactly.',
        ],
      },
      intermediate: {
        body: [
          'AND gives 1 only when both inputs are 1; OR gives 1 when at least one input is 1; NOT swaps 1 and 0. A truth table lists the output for every combination of inputs.',
          'George Boole (1854) wrote the law x² = x: “x and x” is just x, true only for the values 0 and 1. Claude Shannon (1938) showed that relay and switching circuits obey the same algebra, so logic could be designed with equations.',
        ],
      },
      advanced: {
        body: [
          'Useful identities: De Morgan’s laws ¬(A∧B) = ¬A∨¬B and ¬(A∨B) = ¬A∧¬B; distributivity in both directions. Any Boolean function can be written as a sum of products from its truth table and then simplified. NAND alone (or NOR alone) is functionally complete — it can build every other function.',
        ],
      },
    },
    equations: [
      {
        name: 'Boole’s idempotent law',
        expr: 'x² = x  (x·x = x)',
        variables: [{ symbol: 'x', meaning: 'a Boolean variable, 0 or 1' }],
        validity: 'Holds only for the values 0 and 1.',
      },
      {
        name: 'De Morgan’s laws',
        expr: '¬(A ∧ B) = ¬A ∨ ¬B;  ¬(A ∨ B) = ¬A ∧ ¬B',
        variables: [
          { symbol: 'A, B', meaning: 'Boolean variables' },
          { symbol: '∧, ∨, ¬', meaning: 'AND, OR, NOT' },
        ],
      },
    ],
    misconceptions: [
      { claim: 'In Boolean algebra 1 + 1 = 2.', correction: 'With + read as OR, 1 + 1 = 1. Binary arithmetic (where 1 + 1 = 10₂) is a different operation built from XOR and AND.' },
    ],
    history: [
      { text: 'In his 1854 Laws of Thought, Boole stated the law x² = x, which he called the law of duality.', source: 'sep-boole' },
      { text: 'Shannon’s 1938 paper drew the analogy between relay switching circuits and Boolean logic.', source: 'norman-hoi-shannon-thesis' },
    ],
    prerequisites: [],
    related: ['logic-gates'],
    simulations: [],
    views: [{ label: 'Logic gates', route: '#/engineering?tab=gates' }],
    terms: ['truth-table', 'functional-completeness'],
    sources: ['boole-1854', 'shannon-1938', 'mit-6004-combinational-logic', 'kuphaldt-lec-digital-ch7-boolean-algebra',
      'kuphaldt-lec-digital-ch9-combinational-functions', 'sep-boole', 'norman-hoi-shannon-thesis'],
    keywords: ['AND', 'OR', 'NOT', 'binary', 'logic', 'De Morgan'],
  },
];
