# Computing now: evidence notes (read 25 Dec 2026)

Four Engineering tabs share `datasets/engineering/computing-now.json`, written by `scripts/ingestion/curated-computing-now.ts`:
`datacentres?tab=needs`, `datacentres?tab=cloud`, `chips?tab=llm` and `ai?tab=race`.

- **Rule:** each statement carries one unbroken quote from a page that was fetched. The page address is in `src/shared/sources/sources.ts` under the statement's source id.
- **Check:** `python3 -I research/computing-2026-12/verify.py <empty-dir>` fetches all 35 pages again and looks for all 75 quotes (about 25 seconds). Result on 25 Dec 2026: 75 of 75 found. A quote altered on purpose was reported as missing.
- **Labels:** company-reported, independent, official. Engineering blogs from NVIDIA, Google Cloud and AWS are allowed by the owner's decision and are always company-reported.
- **robots.txt:** each cited host was read for groups that name AI crawlers. None names one. top500.org and news.skhynix.com have no robots.txt (404).

## Left out, and why
- energystar.gov: its robots.txt names ClaudeBot.
- openai.com, ai.meta.com, llama.com: terms or notices bar automated reading.
- consilium.europa.eu: its robots.txt could not be read (403), which counts as a refusal. The European Commission's own page was used.
- Tonnes of steel, concrete or copper per data centre, land area, and AWS's server count: no usable source was found. The page says so.

## Worked out here, not quoted
- 192 GiB = 206 GB (TPU7x). GB200 figures are half of the two-GPU board (372 GB, 16 TB/s).
- Upper limit in tokens per second = total memory bandwidth ÷ size of the weights. It assumes a dense model, one answer at a time, and memory as the only limit.
- 4-bit size uses NVIDIA's "approximately 3.5x" saving over FP16.
- Water in a year = IT load × 8,760 h × WUE. AWS's WUE counts water withdrawn.

## Goes out of date first
The race tab, the AWS zone and Region counts, and the Claude and Gemini rows of the Models tab (`curated-ai.ts`).
