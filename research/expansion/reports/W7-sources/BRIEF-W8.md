# W8 brief: re-audit sentences that rested on excluded Boston University pages
Read BRIEF.md in this folder first (all rules apply: robots-checked reading only via pagetext.py, off-limits hosts, verdict
definitions, output schema). Differences for W8:
- Tool: `PAGETEXT_CACHE=/private/tmp/claude-501/s/035123021724/scratchpad/w8-agent-<GROUP> python3 -I /Users/astro-man/Desktop/voyager\ ventures/Cosmatomic-expansion/research/expansion/tools/pagetext.py fetch|has <url> ...`
  (use a quoted path). Any error / non-200 means the page is unread: do not cite it.
- Also off-limits: bu-duffy-* pages (physics.bu.edu, robots Disallow: /).
- Input: in/w8/W8-<GROUP>.json (same shape as W7 inputs). Output: out/W8-<GROUP>.json, same schema as BRIEF.md.
- Find readable replacement pages (HyperPhysics, Fitzpatrick UT Austin farside.ph.utexas.edu HTML, physics.info, MIT OCW HTML,
  Kuphaldt ibiblio, NIST). Prefer sources already in the index (in/_existing-sources.json) when they say it.
- Every sentence still gets exactly one verdict. DROP only if no readable page supports it and it cannot be repaired.
- Do not edit anything under src/. Write the JSON after each concept.
