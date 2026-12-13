# Phase 30 wave 2 — object sizes from standards/specs
Follow research/phase30/RULES.md (allowed sources, quote verification, output shape) with this change of task:
the wave-1 file(s) named in your task already hold a `use` fact and a named object for each item but NO size.
Find, for each item, ONE sized everyday object that embodies the quoted use, with the size taken from a
US-government or open-licence standard/spec/data sheet (NIST, NASA, FDA/USDA, US Mint coin specs, ASTM/ISO only if
the size is quoted on an open page, DOE, EPA, FHWA, USGS, CC BY papers). Quote the sentence/table row verbatim and
verify it by script. Never estimate, never convert mass/volume to length. If the object in wave 1 has no sourced size,
you may pick a different object ONLY if it still embodies the same quoted use; say so in `note`.
Do not use manufacturer pages, Wikipedia, blogs. If nothing found, record nothing for that item and list it in your summary.
Output: research/phase30/sizes-<name>.json = {"sources":[],"entries":[],"facts":[]}; facts use level "object",
item, structure, quantity (length|diameter|thickness|mass), value/unit or range, quote, where, source, note, basis
copied from the item's wave-1 `use` fact. New source ids must not collide with research/phase30/existing-source-ids.txt
or ids in other research/phase30/*.json (reuse by id if the same work). Do not edit any other file.
Several agents run in parallel; use your own scratch subdirectory. Do not retry hosts that return 403 and do not try
to bypass blocks.
