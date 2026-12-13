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
          'The derivative is defined as a limit (below). It exists only where the limit exists: at a corner (|x| at 0), a jump, or a vertical tangent, the function is not differentiable. Differentiability implies continuity, but not the reverse.',
          'In practice a derivative of measured data is estimated by finite differences, which amplify noise; smaller steps reduce truncation error but increase the effect of measurement noise. Gradient descent, used to train neural networks, moves parameters against the derivative (gradient) of an error function.',
        ],
      },
    },
    analogy: {
      text: 'A speedometer reading is the derivative of the odometer reading with respect to time.',
      limits: 'A real speedometer averages over a short interval and has a response delay; the mathematical derivative is an exact instantaneous limit.',
    },
    examples: [
      'Velocity is the derivative of position; acceleration is the derivative of velocity.',
      'The current into a capacitor is proportional to the derivative of its voltage.',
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
    sources: ['cauchy-1847', 'd2l'],
    keywords: ['calculus', 'slope', 'tangent', 'differentiate', 'gradient'],
  },
  {
    slug: 'definite-integral',
    title: 'The integral (accumulation)',
    aliases: ['integration', 'area under a curve', 'Riemann sum'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'calculus', 'accumulation'],
    summary: 'Adding up a quantity that changes continuously — for example, total distance from a changing speed — as the area under a curve.',
    levels: {
      foundational: {
        body: [
          'An integral adds up many tiny pieces to find a total. If you know how fast a tap fills a bath at every moment, the integral of that flow rate over time is the total amount of water in the bath.',
          'On a graph, the integral is the area between the curve and the horizontal axis. Areas below the axis count as negative.',
        ],
      },
      intermediate: {
        body: [
          'Split the interval [a, b] into n thin strips of width Δx, multiply the function’s height in each strip by Δx, and add the rectangles: this is a Riemann sum. As the strips get thinner the sum approaches a single value, the definite integral.',
          'Because strips below the axis contribute negative terms, the integral is the net signed area: area above the axis minus area below it.',
        ],
      },
      advanced: {
        body: [
          'The definite integral is the limit of Riemann sums (below), provided that limit exists; continuous functions on a closed interval are integrable. Numerical methods (rectangle, trapezoidal, Simpson rules) approximate the limit with a finite number of strips; the error shrinks as the strip width shrinks.',
          'Physical uses: work is the integral of force over distance, charge is the integral of current over time, and probability is the integral of a probability density over a range.',
        ],
      },
    },
    analogy: {
      text: 'Counting coins dropped into a jar each second tells you the total in the jar.',
      limits: 'Coins arrive in whole units; an integral handles a rate that varies smoothly and continuously.',
    },
    examples: [
      'Distance travelled = integral of speed over time.',
      'Charge stored on a capacitor = integral of the charging current over time.',
    ],
    equations: [
      {
        name: 'Definite integral as a limit of Riemann sums',
        expr: '∫ₐᵇ f(x) dx = lim(n→∞) Σᵢ₌₁ⁿ f(xᵢ*) Δx',
        variables: [
          { symbol: 'f(x)', meaning: 'the function (rate) being accumulated' },
          { symbol: 'a, b', meaning: 'lower and upper limits of the interval' },
          { symbol: 'n', meaning: 'number of strips' },
          { symbol: 'Δx', meaning: 'strip width, (b − a)/n' },
          { symbol: 'xᵢ*', meaning: 'a sample point inside the i-th strip' },
        ],
        validity: 'Holds when the limit exists; it does for any function continuous on [a, b].',
      },
    ],
    misconceptions: [
      { claim: 'An integral is always a positive area.', correction: 'It is a net signed area: parts of the curve below the axis subtract.' },
    ],
    prerequisites: ['derivative'],
    related: ['fundamental-theorem-of-calculus', 'differential-equations'],
    simulations: [],
    views: [],
    terms: ['integral-term', 'riemann-sum', 'antiderivative'],
    sources: [],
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
          'Example: if you know your position at every moment, you can find your speed; if you know your speed at every moment and where you started, you can find your position.',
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
          'Both parts require f to be continuous on [a, b]. Part 2 turns the limit of a sum into a subtraction, which is why closed-form integration is possible; where no elementary antiderivative exists (for example e^(−x²)), integrals are evaluated numerically or through special functions such as the error function.',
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
    sources: ['nist-dlmf'],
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
          'A differential equation is a rule about change. Instead of saying what a quantity is, it says how fast it changes — for example, “a hot drink cools faster the hotter it is compared with the room.”',
          'Given the rule and a starting value, you can work out the whole future of the quantity. Most of physics, engineering and population biology is written this way.',
        ],
      },
      intermediate: {
        body: [
          'A differential equation involves an unknown function and one or more of its derivatives. Its order is the highest derivative that appears. A solution is a function that makes the equation true when substituted in.',
          'A differential equation plus starting values is an initial-value problem. A first-order equation needs one initial value; a second-order equation (like Newton’s second law for position) needs two, such as initial position and velocity.',
        ],
      },
      advanced: {
        body: [
          'Linear equations with constant coefficients have closed-form solutions (exponentials and sinusoids); most nonlinear equations, such as the gravitational N-body problem, are solved numerically by stepping forward in small time steps (Euler, Runge–Kutta, symplectic integrators). Numerical error depends on step size and method; long integrations of chaotic systems lose accuracy regardless.',
        ],
        steps: [
          'Write the rate law, e.g. dy/dt = k·y.',
          'Supply initial conditions (one per order).',
          'Solve analytically if possible; otherwise integrate numerically and check convergence by halving the step.',
        ],
      },
    },
    examples: [
      'dy/dt = k·y: exponential growth or decay.',
      'dq/dt = (V − q/C)/R: a capacitor charging through a resistor.',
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
    sources: ['maxwell-1868'],
    keywords: ['ODE', 'dynamics', 'model', 'rate law'],
  },
  {
    slug: 'exponential-growth-decay',
    title: 'Exponential growth and decay',
    aliases: ['exponential function', 'doubling time', 'half-life (mathematics)', 'e^(kt)'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'numbers-algebra', 'exponentials-logarithms'],
    summary: 'When a quantity changes at a rate proportional to its size, it doubles (or halves) in equal time steps.',
    levels: {
      foundational: {
        body: [
          'Exponential change means a quantity grows or shrinks by the same fraction in every equal time step. Money earning compound interest is an everyday example: each year the interest is added and then itself earns interest.',
          'Growth: the amount keeps doubling every “doubling time.” Decay: the amount keeps halving every “half-life.” It never quite reaches zero.',
        ],
      },
      intermediate: {
        body: [
          'If the rate of change is proportional to the amount present (dy/dt = ky), the solution is y = y₀e^(kt). With k > 0 it grows; with k < 0 it decays.',
          'Doubling time (growth) and half-life (decay) are both ln 2 / |k|, and they do not depend on how much you start with. Plotted on a logarithmic vertical axis, exponential change is a straight line.',
        ],
      },
      advanced: {
        body: [
          'The model is valid only while the proportional rate holds. Real populations run out of resources (the logistic model adds a carrying capacity); radioactive decay is exponential only on average — individual decays are random and small samples fluctuate.',
          'Rate constants are measured by fitting ln y against t: the slope is k. Capacitor discharge (time constant τ = RC), radioactive decay and drug clearance all follow this form.',
        ],
      },
    },
    analogy: {
      text: 'Folding a sheet of paper doubles its thickness with every fold.',
      limits: 'Folding is in discrete steps and quickly becomes physically impossible; the exponential function is continuous and has no such limit in itself.',
    },
    equations: [
      {
        name: 'Exponential model',
        expr: 'y(t) = y₀·e^(kt)',
        variables: [
          { symbol: 'y(t)', meaning: 'amount at time t' },
          { symbol: 'y₀', meaning: 'initial amount' },
          { symbol: 'k', meaning: 'growth (k > 0) or decay (k < 0) constant, per unit time' },
          { symbol: 't', meaning: 'time' },
        ],
        validity: 'Rate of change exactly proportional to the amount present.',
      },
      {
        name: 'Doubling time / half-life',
        expr: 'T = ln 2 / |k|',
        variables: [
          { symbol: 'T', meaning: 'doubling time (growth) or half-life (decay)' },
          { symbol: 'k', meaning: 'rate constant' },
        ],
      },
    ],
    misconceptions: [
      { claim: 'After two half-lives everything has gone.', correction: 'After each half-life half of what remains is left: one quarter remains after two, one eighth after three.' },
      { claim: 'Exponential growth can continue forever.', correction: 'Real systems hit limits (resources, space, supply), so growth slows; the logistic model describes this.' },
    ],
    prerequisites: ['differential-equations'],
    related: ['rc-time-constant', 'probability-basics', 'radioactive-decay-and-half-life'],
    simulations: ['population-dynamics', 'radioactive-decay', 'rc-capacitor'],
    views: [
      { label: 'RC charging', route: '#/engineering/machines?tab=circuits' },
      { label: 'Spacecraft power: RTG decline', route: '#/engineering/space?tab=power' },
    ],
    terms: ['doubling-time', 'half-life-math', 'natural-logarithm'],
    sources: [],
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
          'Some quantities need a direction as well as a size. “10 km/h” is a speed; “10 km/h towards the north” is a velocity, a vector. Quantities with only a size, like temperature or mass, are called scalars.',
          'A vector is drawn as an arrow: its length shows the size and it points in the direction. Two pushes on a box combine like arrows placed tip to tail.',
        ],
      },
      intermediate: {
        body: [
          'In a plane, a vector can be written by its components ⟨x, y⟩ — how far it goes along each axis. Its magnitude (length) is √(x² + y²) by Pythagoras.',
          'To add vectors, place the second one’s tail at the first one’s tip (triangle method), or start both at the same point and complete the parallelogram; the diagonal is the sum. In components, just add x to x and y to y. Multiplying by a scalar k stretches the vector by |k| and reverses it if k < 0. A unit vector has magnitude 1.',
        ],
      },
      advanced: {
        body: [
          'In three dimensions v = ⟨x, y, z⟩ with ‖v‖ = √(x² + y² + z²). The dot product u·v = ‖u‖‖v‖cos θ measures alignment (work = F·d); the cross product u×v is perpendicular to both (torque, magnetic force). Components depend on the chosen axes; the vector itself does not.',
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
          { symbol: '‖v‖', meaning: 'magnitude (length), same unit as the components' },
        ],
        validity: 'Perpendicular (Cartesian) axes.',
      },
    ],
    misconceptions: [
      { claim: 'Adding two vectors of 3 and 4 always gives 7.', correction: 'Only if they point the same way. At right angles they give 5; opposite, they give 1.' },
    ],
    prerequisites: [],
    related: ['derivative', 'newtons-laws-of-motion'],
    simulations: ['n-body', 'geostrophic-wind'],
    views: [
      { label: 'Electric fields', route: '#/spectral/fields' },
      { label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' },
    ],
    terms: ['vector-term', 'scalar-term', 'unit-vector'],
    sources: [],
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
          'Probability measures how likely something is, on a scale from 0 (impossible) to 1 (certain). A fair coin landing heads has probability 1/2.',
          'You cannot predict one coin toss, but over thousands of tosses the fraction of heads gets close to one half. That predictability of large numbers is what makes probability useful.',
        ],
      },
      intermediate: {
        body: [
          'An experiment is a planned operation; each result is an outcome; the set of all outcomes is the sample space S; an event is any combination of outcomes. When outcomes are equally likely, P(A) = (outcomes in A)/(outcomes in S).',
          'For mutually exclusive events, P(A or B) = P(A) + P(B). For independent events, P(A and B) = P(A)·P(B). The law of large numbers: as an experiment is repeated, the relative frequency of an event tends to approach its theoretical probability.',
        ],
      },
      advanced: {
        body: [
          'Continuous quantities use a probability density p(x), with P(a ≤ X ≤ b) = ∫ₐᵇ p(x) dx and total integral 1. The law of large numbers does not say short runs “even out”: past independent outcomes do not change future probabilities (the gambler’s fallacy).',
          'Probability is estimated from data by relative frequency, with uncertainty that shrinks roughly as 1/√n with sample size n.',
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
      { claim: 'After five heads in a row, tails is “due”.', correction: 'For a fair coin each toss is independent; the probability of tails is still 1/2.' },
    ],
    prerequisites: [],
    related: ['mean-and-standard-deviation', 'central-limit-theorem', 'exponential-growth-decay'],
    simulations: ['radioactive-decay', 'natural-selection'],
    views: [],
    terms: ['sample-space', 'event-probability', 'law-of-large-numbers'],
    sources: [],
    keywords: ['odds', 'random', 'chance', 'statistics'],
  },
  {
    slug: 'mean-and-standard-deviation',
    title: 'Mean and standard deviation',
    aliases: ['average', 'spread', 'variance', 'descriptive statistics'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'probability-statistics', 'statistics'],
    summary: 'The mean is the typical value of a data set; the standard deviation says how far values usually are from it.',
    levels: {
      foundational: {
        body: [
          'The mean (average) is the total divided by the number of values. The standard deviation tells you how spread out the values are: small means they cluster close to the average, large means they are scattered.',
          'Two classes can both average 70 % on a test; one where everyone scored 68–72 has a small standard deviation, one where scores ran from 40 to 100 has a large one.',
        ],
      },
      intermediate: {
        body: [
          'The sample mean is x̄ = Σx / n. The sample variance is the sum of squared deviations from the mean divided by n − 1, and the standard deviation s is its square root. s is in the same units as the data.',
          'Every scientific measurement repeated several times gives a spread of values; reporting the mean together with the standard deviation (or the standard error) shows how reliable the result is.',
        ],
      },
      advanced: {
        body: [
          'Dividing by n − 1 rather than n makes the sample variance an unbiased estimate of the population variance, because the deviations are measured from the sample’s own mean. The mean and standard deviation are sensitive to outliers; the median and interquartile range are robust alternatives.',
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
        validity: 'Describes spread for any data; interpreting it via the normal curve assumes roughly bell-shaped data.',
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
    sources: [],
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
          'If you take many samples and work out the average of each, those averages pile up in a bell shape around the true average — even if the original data were not bell-shaped.',
          'Bigger samples give averages that cluster more tightly. This is why averaging repeated measurements makes a result more precise.',
        ],
      },
      intermediate: {
        body: [
          'The distribution of sample means is called the sampling distribution. As the sample size n increases, it approaches a normal distribution with the same mean as the population and a standard deviation σ/√n, called the standard error.',
          'Quadrupling the sample size halves the standard error.',
        ],
      },
      advanced: {
        body: [
          'The theorem needs independent samples from a population with finite variance; for strongly skewed populations a larger n is needed before the normal approximation is good. It does not remove systematic error (bias): averaging many readings from a miscalibrated instrument converges on the wrong value.',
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
        validity: 'Independent samples; finite population variance.',
      },
    ],
    misconceptions: [
      { claim: 'The CLT says the data themselves become normal with more samples.', correction: 'It is the distribution of the sample means that becomes normal; the data keep their own shape.' },
      { claim: 'Averaging more readings fixes any measurement error.', correction: 'Averaging reduces random error only; systematic error stays.' },
    ],
    prerequisites: ['mean-and-standard-deviation', 'probability-basics'],
    related: [],
    simulations: [],
    views: [],
    terms: ['standard-error'],
    sources: [],
    keywords: ['normal distribution', 'bell curve', 'sampling', 'statistics'],
  },
  {
    slug: 'boolean-algebra',
    title: 'Boolean algebra',
    aliases: ['Boolean logic', 'binary logic', 'logic algebra'],
    discipline: 'mathematics',
    taxonomy: ['mathematics', 'discrete-mathematics', 'logic-boolean'],
    summary: 'An algebra of true/false (1/0) values with AND, OR and NOT; the mathematics behind every digital circuit.',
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
      { text: 'Boole stated the law x² = x as a law of thought in 1854.', source: 'boole-1854' },
      { text: 'Shannon’s 1938 paper drew the analogy between relay switching circuits and Boolean logic.', source: 'shannon-1938' },
    ],
    prerequisites: [],
    related: ['logic-gates'],
    simulations: [],
    views: [{ label: 'Logic gates', route: '#/engineering?tab=gates' }],
    terms: ['truth-table', 'functional-completeness'],
    sources: ['boole-1854', 'shannon-1938'],
    keywords: ['AND', 'OR', 'NOT', 'binary', 'logic', 'De Morgan'],
  },
];
