/**
 * Computing now: what a data centre needs, how a cloud runs, machines built for language models, the AI race
 * → datasets/engineering/computing-now.json
 *
 *   node --experimental-strip-types scripts/ingestion/curated-computing-now.ts
 *
 * Every claim carries a verbatim quote from a page read on 2026-12-25 (research/computing-2026-12/README.md).
 * research/computing-2026-12/verify.py fetches each page again and checks every quote.
 * Labels: company = the company says so about itself; estimate = an independent group's estimate or count;
 * official = a government or public body. Announcements and rules are dated because they go out of date.
 */
import { writeDataset } from './lib/ingest.ts';

type Label = 'company' | 'estimate' | 'official';
const c = (group: string, text: string, source: string, label: Label, quote: string, date?: string) => ({ group, text, source, label, quote, ...(date ? { date } : {}) });

const data = {
  version: '1.0.0', checked: '2026-12-25',
  needs: {
    claims: [
      c('power', 'Grid power comes first. Batteries (uninterruptible power supplies) carry chosen loads through a break, and generators can run the whole building.', 'aws-dc-infrastructure', 'company', 'uninterruptible power supply units can be engaged for certain functions, while generators can provide backup power for the entire facility'),
      c('power', 'Turbines and engines are common on-site sources of main and backup power, so U.S. air-quality rules apply to them.', 'epa-dc-power', 'official', 'common sources of primary and backup power for data centers'),
      c('cooling', 'The computers’ heat has to be carried away. In a common design a chiller passes it from one water loop to another, and a cooling tower lets it go into the air.', 'femp-cooling-water', 'official', 'the condenser water loop carries the heat to the cooling tower where the evaporative process extracts the heat and dissipates it to the surrounding atmosphere'),
      c('cooling', 'Racks are set out so that hot exhaust and cool supply air do not mix.', 'femp-cooling-water', 'official', 'Organizing the racks and configuring them in such a way to isolate the heat loads and have distinct hot and cool zones is critical to efficient operation'),
      c('cooling', 'Some AI machines are cooled by liquid brought right to the chips. AWS fits this in new and existing buildings.', 'aws-dc-sustainability', 'company', 'novel mechanical cooling solutions providing configurable liquid-to-chip cooling in both new and existing data centers'),
      c('water', 'A cooling tower uses water mainly by evaporating it. Some more is drained off so that minerals do not build up.', 'femp-cooling-water', 'official', 'Water use at the cooling tower results primarily from the evaporative process'),
      c('water', 'Water usage effectiveness (WUE) is litres of water per kilowatt-hour of computing. AWS reports 0.12 for 2025.', 'aws-cloud-sustainability', 'company', 'achieve a global data center WUE of 0.12 liters of water withdrawn per kilowatt-hour of IT Load (L/kWh) in 2025', '2025'),
      c('materials', 'Concrete and steel go into the building. Making and moving them releases carbon.', 'aws-cloud-sustainability', 'company', 'reduce the embodied carbon of materials like concrete and steel, which are used to build our data centers'),
      c('materials', 'Circuit boards need metals that conduct well and do not corrode, copper above all.', 'usgs-dc-minerals', 'official', 'require minerals that are able to efficiently conduct electricity and are resistant to corrosion - especially copper'),
      c('materials', 'Processors depend on semiconductors such as silicon and germanium.', 'usgs-dc-minerals', 'official', 'They work because of semiconductor materials like silicon and germanium that conduct electricity under specific conditions'),
      c('materials', 'Drives store data in special magnetic materials.', 'usgs-dc-minerals', 'official', 'Specialized magnetic materials are used in hard disk and solid-state drives to store and retrieve data'),
      c('reuse', 'Old servers are assessed for repair, reuse or resale. AWS says this has avoided 225,000 tonnes of CO₂e since 2020.', 'aws-cloud-sustainability', 'company', 'enabled Amazon to source retired components for reuse in data centers or for resale, which prevented 225,000 metric tons of CO2e', 'since 2020'),
    ],
    /** U.S. net import reliance, %, as printed on the USGS infographic (Mineral Commodity Summaries 2025); silicon is given only as “<50%” */
    minerals: [
      { name: 'Copper', part: 'circuit boards, heat sinks', pct: 45, z: 29 }, { name: 'Aluminium', part: 'heat sinks', pct: 47, z: 13 }, { name: 'Silver', part: 'circuit boards', pct: 64, z: 47 }, { name: 'Tin', part: 'circuit boards', pct: 73, z: 50 },
      { name: 'Gallium', part: 'chips', pct: 100, z: 31 }, { name: 'Germanium', part: 'chips', pct: 100, z: 32 }, { name: 'Indium', part: 'chips', pct: 100, z: 49 }, { name: 'Tantalum', part: 'chips, circuit boards', pct: 100, z: 73 },
    ],
    mineralQuotes: ['Silver - 64%', 'Copper - 45%', 'Tin - 73%', 'Aluminum - 47%', 'Gallium - 100%', 'Germanium - 100%', 'Indium - 100%', 'Tantalum - 100%'], mineralSource: 'usgs-dc-minerals',
    wue: { source: 'aws-cloud-sustainability', aws: 0.12, industry: 0.84, quote: 'Industry average Withdrawal WUE of 0.84 L/kWh is calculated based on Consumption WUE of 0.56 L/kWh' },
    pue: { source: 'aws-cloud-sustainability', aws: 1.14, quote: 'In 2025, our data centers reported an average global PUE of 1.14' },
  },
  cloud: {
    claims: [
      c('places', 'A Region is a place where AWS groups data centres. Each has at least three separate Availability Zones.', 'aws-regions-az', 'company', 'Each AWS Region consists of a minimum of three, isolated, and physically separate AZs within a geographic area'),
      c('places', 'On 25 December 2026 AWS listed 127 zones in 40 Regions.', 'aws-regions-az', 'company', 'The AWS Cloud spans 127 Availability Zones within 40 Geographic Regions', '2026-12-25'),
      c('places', 'Zones are far enough apart not to fail together, but close enough to keep copies of data in step.', 'aws-fault-isolation', 'company', 'meaningfully distant from each other, up to 60 miles (about 100 km) to prevent correlated failures, but close enough to use synchronous replication with single-digit millisecond latency'),
      c('servers', 'Each server has extra cards that run storage, networking and control, so the main processors are left for customers.', 'aws-nitro', 'company', 'A modern EC2 server is made up of a main system board and one or more Nitro Cards'),
      c('servers', 'A small hypervisor splits one machine into many virtual ones. It leaves out everything it does not need.', 'aws-nitro', 'company', 'there is, by design, no networking stack, no general-purpose file system implementations, and no peripheral device driver support'),
      c('servers', 'AWS designs some of its own processors, such as Graviton, whose fifth generation has 192 cores.', 'aws-graviton', 'company', 'Graviton5 features 192 cores, a 5x larger cache, and up to 33% lower inter-core latency'),
      c('sharing', 'Customers can choose which racks their machines sit on, so that one failed rack does not stop everything.', 'aws-placement', 'company', 'No two partitions within a placement group share the same racks, allowing you to isolate the impact of hardware failure within your application'),
      c('sharing', 'Capacity nobody is using is sold more cheaply as Spot Instances.', 'aws-spot', 'company', 'A Spot Instance is an instance that uses spare EC2 capacity that is available for less than the On-Demand price'),
      c('failure', 'Services keep enough spare capacity running that losing a whole zone needs no emergency action.', 'aws-static-stability', 'company', 'when we use three Availability Zones, we overprovision by 50 percent'),
      c('failure', 'Shuffle sharding gives each customer its own small mix of servers, so one bad case reaches few others.', 'aws-shuffle-sharding', 'company', 'With eight workers, there are 28 unique combinations of two workers'),
      c('failure', 'When hardware breaks for good, the virtual machine on it is stopped, so it can start again elsewhere, or ended.', 'aws-retirement', 'company', 'An instance is scheduled to be retired when AWS detects irreparable failure of the underlying hardware that hosts the instance'),
    ],
  },
  llm: {
    claims: [
      c('matrix', 'Neural networks need huge numbers of matrix multiplications. A CPU is flexible, but fetching from memory can hold it back.', 'google-tpu-architecture', 'company', 'Memory access is slow when compared to the calculation speed and can limit the total throughput of CPUs'),
      c('matrix', 'A GPU does thousands of multiplications side by side.', 'google-tpu-architecture', 'company', 'A modern GPU usually contains between 2,500–5,000 ALUs'),
      c('matrix', 'A TPU wires its multipliers straight to each other in a grid, so numbers flow through without going back to memory each time.', 'google-tpu-architecture', 'company', 'TPUs contain thousands of multiply-accumulators that are directly connected to each other to form a large physical matrix. This is called a systolic array architecture'),
      c('memory', 'High-bandwidth memory (HBM) is a stack of memory chips beside the processor.', 'skhynix-hbm4', 'company', 'vertically interconnects multiple DRAM chips and dramatically increases data processing speed in comparison to conventional DRAM products'),
      c('memory', 'Even so, reading memory can still be what sets the pace.', 'google-tpu7x', 'company', 'despite its size, HBM can still be a bottleneck, particularly for memory-bound vector operations'),
      c('memory', 'Some systems are built for the step where an answer is written word by word, which leans on memory speed.', 'aws-trainium', 'company', 'accelerate decode using large on-chip SRAM that delivers the high memory bandwidth decode depends on'),
      c('numbers', 'Shorter numbers save space and time: 8 bits take half the room of 16.', 'nvidia-hopper', 'company', 'FP8 halves data storage requirements and doubles throughput compared to FP16 or BF16'),
      c('numbers', 'Four-bit formats go further, with small scaling factors to keep the accuracy.', 'nvidia-nvfp4', 'company', 'The format cuts model memory footprint by approximately 3.5x relative to FP16 and 1.8x compared to FP8'),
      c('links', 'Big models are split over many chips, so the chips need fast links. This rack joins 72 GPUs, which act as one.', 'nvidia-gb200', 'company', 'connects 36 Grace CPUs and 72 Blackwell GPUs in a rack-scale, liquid-cooled design'),
      c('links', 'Google joins up to 9,216 chips, and switches light paths to go round a failed part.', 'google-ironwood-stack', 'company', 'optically bypass the unhealthy unit and establish new, complete optical circuits connecting only the healthy cubes'),
      c('links', 'NVIDIA’s sixth-generation link carries 3 TB/s for each GPU.', 'nvidia-nvlink', 'company', 'The sixth-generation NVLink enables 3 TB/s of bandwidth per GPU for the NVIDIA Vera Rubin platform'),
    ],
    /** peak vendor figures; memory in GB (10⁹ bytes), bandwidth in TB/s */
    chips: [
      { id: 'h100', name: 'NVIDIA H100 (SXM)', gb: 80, tbs: 3.35, watts: 700, source: 'nvidia-h100', quotes: ['3.35TB/s', 'Up to 700W (configurable)'], note: '' },
      { id: 'mi300x', name: 'AMD MI300X', gb: 192, tbs: 5.3, watts: 750, source: 'amd-mi300x', quotes: ['Dedicated Memory Size 192 GB', 'Peak Memory Bandwidth 5.3 TB/s', 'Typical Board Power (TBP) 750W Peak'], note: '' },
      { id: 'tpu7x', name: 'Google TPU7x (Ironwood)', gb: 206.2, tbs: 7.38, watts: null, source: 'google-tpu7x', quotes: ['HBM capacity per chip (GiB) 95 32 192', 'HBM bandwidth per chip (GBps) 2765 1638 7380'], note: '192 GiB = 206 GB' },
      { id: 'gb200', name: 'NVIDIA Blackwell in GB200', gb: 186, tbs: 8, watts: null, source: 'nvidia-gb200', quotes: ['372 GB HBM3E | 16 TB/s'], note: 'half of a two-GPU GB200 board' },
    ],
    nvfp4Ratio: 3.5,
  },
  race: {
    claims: [
      c('compute', 'The computing used to train the largest language models has grown about fivefold a year since 2020.', 'epoch-trends', 'estimate', 'Training compute for frontier language models has been growing at 5× per year since 2020', 'read 2026-12-25'),
      c('compute', 'Epoch AI puts the cost of building a one-gigawatt AI data centre at about $38 billion.', 'epoch-trends', 'estimate', 'A typical AI data center with 1 gigawatt of IT power costs roughly $38 billion in up-front capital expenditure', 'read 2026-12-25'),
      c('compute', 'The largest AI data centre Epoch AI knows of equals about 1.5 million H100 chips.', 'epoch-trends', 'estimate', 'The largest known AI data center has a computing capacity equivalent to 1.5 million NVIDIA H100 chips', 'read 2026-12-25'),
      c('compute', 'China’s LineShine leads the November 2026 TOP500 list of supercomputers at 2.198 exaflop/s.', 'top500-2026-11', 'estimate', 'It achieved 2.198 Exaflop/s on the HPL benchmark, using 13,789,440 cores', 'Nov 2026'),
      c('compute', '294 of those 500 systems now use accelerators such as GPUs.', 'top500-2026-11-highs', 'estimate', 'A total of 294 systems on the list are using accelerator/co-processor technology, up from 276 six months ago', 'Nov 2026'),
      c('chips', 'One company, TSMC in Taiwan, makes almost every leading AI chip.', 'ai-index-2026', 'estimate', 'A single company, TSMC, fabricates almost every leading AI chip, making the global AI hardware supply chain dependent on one foundry in Taiwan', '2026 report'),
      c('chips', 'The computing power of AI chips sold each quarter grows about 2.5 times a year.', 'epoch-trends', 'estimate', 'The aggregate computing power of AI chips sold each quarter is growing at a rate of 2.5×/year', 'read 2026-12-25'),
      c('chips', 'Cloud companies design their own chips too. Amazon’s Trainium is in its fourth generation.', 'aws-trainium', 'company', 'AWS Trainium is a family of purpose-built AI chips designed to deliver high performance and the best economics for AI workloads. Now in its fourth generation', 'read 2026-12-25'),
      c('models', 'Companies, not universities, made over 90 % of notable frontier models in 2025.', 'ai-index-2026', 'estimate', 'Industry produced over 90% of notable frontier models in 2025', '2025'),
      c('models', 'U.S. and Chinese models have passed each other several times since early 2025.', 'ai-index-2026', 'estimate', 'U.S. and Chinese models have traded the lead multiple times since early 2025', 'to Mar 2026'),
      c('models', 'Skill is uneven: the best model read analogue clocks correctly about half the time.', 'ai-index-2026', 'estimate', 'the top model reads analog clocks correctly just 50.1% of the time', '2026 report'),
      c('models', 'Google released Gemini Helium.', 'google-gemini-changelog', 'company', 'Gemini Helium (`gemini-helium`) generally available (GA)', '2026-12-18'),
      c('models', 'Anthropic, which makes the assistant that helped write this page, released Claude Opus 5.6 and Sonnet 5.6.', 'anthropic-news', 'company', 'Introducing Claude Opus 5.6 and Claude Sonnet 5.6', '2026-12-21'),
      c('money', 'Private investment in AI in 2025 was far larger in the U.S. than in China. The report says the figure probably understates China’s total.', 'ai-index-2026', 'estimate', 'U.S. private AI investment reached $285.9 billion in 2025, more than 23 times the $12.4 billion invested in China', '2025'),
      c('rules', '362 AI incidents were documented in 2025, up from 233 the year before.', 'ai-index-2026', 'estimate', 'Documented AI incidents rose to 362, up from 233 in 2024', '2025'),
      c('rules', 'The U.S. moved some chip sales to China, such as the Nvidia H200, from presumed refusal to case-by-case review.', 'bis-2026-01', 'official', 'changing it from a presumption of denial to a case-by-case review', '2026-01-15'),
      c('rules', 'A later U.S. rule covers chips bound for data centres anywhere that would give large computing power to companies based in China.', 'bis-2026-11', 'official', 'the items are destined for use in data centers, wherever located, that will provide direct or indirect access to a significant volume of computing power', '2026-11-19'),
      c('rules', 'In the EU, duties for general-purpose AI already apply.', 'eu-ai-act-faq', 'official', 'the obligations for general purpose AI became applicable on 2 August 2025', '2025-08-02'),
      c('rules', 'The EU rules for high-risk AI were put back to December 2027.', 'eu-ai-act-faq', 'official', 'The rules for high-risk AI systems will apply starting 2 December 2027', '2027-12-02'),
    ],
    /** Epoch AI trend rates, × per year, with the year each trend is measured from */
    rates: [
      { name: 'training compute', short: 'compute', x: 5, since: 2020, quote: 'Training compute for frontier language models has been growing at 5× per year since 2020' },
      { name: 'training cost', short: 'cost', x: 3.5, since: 2020, quote: 'The cost to train frontier language models has increased by 3.5×/year since 2020' },
      { name: 'chip performance per dollar', short: 'per dollar', x: 1.49, since: 2023, quote: 'AI chip performance per dollar has grown by 49% per year since 2023' },
      { name: 'GPU memory bandwidth', short: 'memory', x: 1.28, since: 2008, quote: 'Memory bandwidth of GPUs has been growing by 28% per year since 2008' },
    ],
    rateSource: 'epoch-trends',
  },
};
const all = [data.needs, data.cloud, data.llm, data.race].flatMap((s) => s.claims);
writeDataset('datasets/engineering/computing-now.json', data, { dataset: 'computing-now', version: '1.0.0', records: all.length + data.needs.minerals.length + data.llm.chips.length + data.race.rates.length,
  sources: [
    { institution: 'Amazon Web Services: infrastructure, EC2, Nitro and sustainability documentation; Builders’ Library', url: 'https://aws.amazon.com/about-aws/global-infrastructure/regions_az/', notes: 'company-reported; facts and short quotations' },
    { institution: 'NVIDIA, Google Cloud, AMD, SK hynix product pages and documentation', url: 'https://cloud.google.com/tpu/docs/system-architecture-tpu-vm', notes: 'company-reported peak figures' },
    { institution: 'U.S. DOE (FEMP), EPA, USGS, BIS (Federal Register); European Commission', url: 'https://www.usgs.gov/media/images/key-minerals-data-centers-infographic', notes: 'cooling, power, minerals, rules' },
    { institution: 'Stanford HAI AI Index 2026; Epoch AI; TOP500 (November 2026)', url: 'https://hai.stanford.edu/ai-index/2026-ai-index-report', notes: 'independent estimates and counts' },
  ],
  adapter: 'scripts/ingestion/curated-computing-now.ts', warnings: ['Read on 2026-12-25; the race section dates quickly.', 'OpenAI and Meta pages were not read: their terms or notices bar automated collection.'] });
