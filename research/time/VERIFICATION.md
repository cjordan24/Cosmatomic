# Time journey: source check, 2026-12-24 (second pass)

**This is not an independent review.** The same assistant chose the sources, judged whether they support the text, and rechecked its own work. All 57 quotes were found again on 41 freshly downloaded pages, but that proves only that the words are there. Someone else should compare the quotes with the claims before release.

The journey is still hidden. The ruling below has since been applied to its code (2026-12-24); no source records were changed. "Now" in the numbered list means the wording before that. All claims, quotes and URLs are in `evidence.json`. Pages were read only with `research/expansion/tools/pagetext.py`; sites that refused it were not reached another way.

## Owner's ruling, 2026-12-24
The owner said to "rule against any sources that can't be verified". This is applied to **all 12 borderline sources: none is allowed**. Their quotes were found on the pages, but none is a source type the brief clearly accepts. Where this section differs from the text below, this section holds; every "alternative" below is dropped.

After the ruling: **30 claims keep their wording, 8 are reworded, 11 are cut.** Five rewordings are in the numbered list below (1, 3, 4, 5, 8); the other three, and the cuts, are here:

| Claim | Outcome | What to do |
| --- | --- | --- |
| Metropolis 1927, towers above and workers below | cut | Cut the Metropolis card. No accepted source was read for its title, director, year or setting. |
| California; community destroyed; survivors build another | cut | Cut the plot sentences (California, community destroyed, survivors rebuild). Keep only: published in 1993, begins in 2024 (Harvard Radcliffe page). |
| “The pattern depended on ties to the group” | reword | Cut, and use: The pattern is not fixed. In another US study, with no time limit, people rated their country’s future events more positively than its past ones. |
| 2100 population 700 million below estimate of a decade earlier | cut | Cut the population case. |
| 80% chance of a peak this century; fertility | cut | Cut the population case. |
| Task exposure does not count layoffs | cut | Cut “They cannot count future layoffs.” and the exposure sentence before it. The scenario is presented as imagined. |
| “Preferred or feared future” as a kind of future | cut | Cut the sentence. |
| Fermi’s question | cut | Cut the explanation of Fermi’s question. |
| Little expansion as an explanation | cut | Cut travel cost as an explanation. |
| Only a small part of the search space covered | cut | Cut the search-coverage claim. |
| “As stars fade” | reword | One possible end is what Clausius called heat death: energy remains, spread evenly at a low temperature, and can no longer do work. |
| Phantom energy tears bound systems apart in finite time | reword | If dark energy grew stronger, it could tear the universe apart, down to its atoms. (Drops “phantom”, “bound systems” and “finite time”.) |
| Repeating cycles need an additional mechanism | cut | Cut the sentence. |
| Microwave background could stretch beyond detection | cut | Cut the paragraph on the microwave background stretching beyond detection. |

The Big Rip wording rests on NASA, The Fate of the Universe: Three Scenarios: <https://science.nasa.gov/asset/hubble/the-fate-of-the-universe-three-scenarios/>, "if Dark Energy became stronger than Einstein's predictions, the universe would be torn apart".

**Applied to the hidden journey's code on 2026-12-24.** Text that depended on a cut claim went with it:
- Parable of the Sower: the reading's lines on unequal safety and finding safety in strangers, which relied on the cut plot.
- Automation: "What is measured?" now says "Nothing yet. Both workplaces are imagined."
- Silence: "Limited coverage" and "Little expansion" are gone, so the heading says two ways, not four. "Each test misses some signals" is gone too.
- Cosmic fates: the heading "Could future astronomers discover the Big Bang?" is gone, and two pointers to that paragraph were reworded.
- The "Pending source verification" notes no longer name cut topics. The notes themselves, and "Review draft", remain.

## Result before the ruling: 49 claims
- 40 supported: 30 by source types the brief lists, 10 resting at least partly on a source type the owner has not ruled on
- 6 to reword
- 3 to cut (each has an alternative if the owner allows its source)

Of the 33 original leads, 24 were read and 9 refused: MIT Press Reader, MoMA, The Huntington, SUNY, OECD, IPCC, Princeton, Arizona regents, PubMed.

## The nine open claims, and one found on recheck

### 1. Soft sediment takes the print; infill preserves it
- Result: **reword** · `src/modes/environments/time/Investigations.tsx`
- Now: “Burial protected the impression as the layers hardened into rock.”
- Proposed: The sediment could dry and harden, and new sediment could fill the print.
- Source: National Park Service. Footprints to Fossils, Zion National Park (updated 13 June 2015). <https://www.nps.gov/zion/learn/nature/fossil-footprints.htm>
  - Quote: “the sediment may dry out and harden”
- Source: National Park Service. Footprints to Fossils, Zion National Park (updated 13 June 2015). <https://www.nps.gov/zion/learn/nature/fossil-footprints.htm>
  - Quote: “if it is rapidly filled in by other sediment, a natural cast may be created”
- Note: Found on recheck. The page is about Zion, describes the general process, and does not say burial protected this trackway.

### 2. Closest approach to the Sun came later, in 1759
- Result: **supported** · `src/modes/environments/time/Investigations.tsx`
- Proposed: Keep the present wording. Give the year only: the Clairaut page says 13 March 1759, the Lepaute page 13 April 1759.
- Source: O'Connor, J. J. and Robertson, E. F. (2008). Nicole-Reine Lepaute. MacTutor, University of St Andrews. <https://mathshistory.st-andrews.ac.uk/Biographies/Lepaute/>
  - Quote: “on 25 December 1758, the comet was sighted”
- Source: O'Connor, J. J. and Robertson, E. F. (1998). Alexis Claude Clairaut. MacTutor, University of St Andrews. <https://mathshistory.st-andrews.ac.uk/Biographies/Clairaut/>
  - Quote: “the actual date of perihelion turned out to be 13 March”

### 3. A working day lasts two hours
- Result: **reword** · `src/modes/environments/time/Society.tsx`
- Now: “A working day lasts two hours.”
- Proposed: The visitor’s guide says she finishes her laboratory work in two hours.
- Source: Hossain, R. S. (1905). Sultana's Dream. The Indian Ladies' Magazine, Madras. A Celebration of Women Writers, University of Pennsylvania. <https://digital.library.upenn.edu/women/sultana/dream/dream.html>
  - Quote: “I do not stick to the laboratory all day long. I finish my work in two hours.”

### 4. Written in British India
- Result: **reword** · `src/modes/environments/time/Society.tsx`
- Now: “Written in British India, the story takes us to Ladyland.”
- Proposed: Written in India under British colonial rule, the story takes us to Ladyland.
- Source: Williams, R. and Wickes, B. (2024). Sultana Dreams of Infrastructure. Victorian Literature and Culture. https://doi.org/10.1017/S1060150323000992 (open access, CC BY). <https://www.cambridge.org/core/product/7389A97D7C6786E8AEFDF90EC97F3357/core-reader>
  - Quote: “Written by a Muslim woman in English in a society defined by British colonialism”
- Source: Hossain, R. S. (1905). Sultana's Dream. The Indian Ladies' Magazine, Madras. A Celebration of Women Writers, University of Pennsylvania. <https://digital.library.upenn.edu/women/sultana/dream/dream.html>
  - Quote: “The Indian Ladies' Magazine”

### 5. A Canadian sample showed a similar pattern
- Result: **reword** · `src/modes/environments/time/Society.tsx`
- Now: “US participants leaned positive about personal futures and negative about national ones. A Canadian sample showed a similar pattern.”
- Proposed: The participants, from the United States and Canada, mostly imagined positive events for themselves and negative ones for their country.
- Source: Mert, N., Hou, Y. and Wang, Q. (2022). What lies ahead of us? Collective future thinking in Turkish, Chinese, and American adults. Memory & Cognition 51(3), 773–790. https://doi.org/10.3758/s13421-022-01321-2 (describes Shrikanth et al. 2018, which was not read; a correction to this article is noted on its page). <https://pmc.ncbi.nlm.nih.gov/articles/PMC9122249/>
  - Quote: “US and Canadian participants were given 1 min to imagine as many events as they could”
- Source: Mert, N., Hou, Y. and Wang, Q. (2022). What lies ahead of us? Collective future thinking in Turkish, Chinese, and American adults. Memory & Cognition 51(3), 773–790. https://doi.org/10.3758/s13421-022-01321-2 (describes Shrikanth et al. 2018, which was not read; a correction to this article is noted on its page). <https://pmc.ncbi.nlm.nih.gov/articles/PMC9122249/>
  - Quote: “whereas participants predominantly imagined positive events for their own future, they imagined predominantly negative events for their country’s future”

### 6. The pattern depended on ties to the group
- Result: **reword** · `src/modes/environments/time/Society.tsx`
- Now: “The pattern depended on ties to the group.”
- Proposed: Cut, and use: The pattern is not fixed. In another US study, with no time limit, people rated their country’s future events more positively than its past ones.
- Alternative: If the Duke abstract page is allowed: A later study by Berntsen and Rubin found that people expected brighter futures for groups closer to their own identity.
- Source: Berntsen, D. and Rubin, D. C. (2024). Collectives closer to the self are anticipated to have a brighter future. Journal of Experimental Psychology: General 153(5), 1226–1235. https://doi.org/10.1037/xge0001550 (abstract only, on Scholars@Duke). <https://scholars.duke.edu/publication/1629750>
  - Quote: “The futures of highly central collectives were rated more positive than negative”
- Source: Mert, N., Hou, Y. and Wang, Q. (2022). What lies ahead of us? Collective future thinking in Turkish, Chinese, and American adults. Memory & Cognition 51(3), 773–790. https://doi.org/10.3758/s13421-022-01321-2 (describes Shrikanth et al. 2018, which was not read; a correction to this article is noted on its page). <https://pmc.ncbi.nlm.nih.gov/articles/PMC9122249/>
  - Quote: “They found that participants rated future events more positively than past events”

### 7. Preferred or feared future” as a kind of future
- Result: **cut** · `src/modes/environments/time/Society.tsx`
- Now: “A preferred or feared future expresses a judgment about what matters.”
- Proposed: Cut the sentence.
- Alternative: If GOV.UK is allowed: Planners can also describe a preferred future, then work out the steps towards it. (No source was found for “feared”.)
- Source: Government Office for Science (updated 29 August 2024). The Futures Toolkit. GOV.UK. <https://www.gov.uk/government/publications/futures-toolkit-for-policy-makers-and-analysts/the-futures-toolkit-html>
  - Quote: “A tool for determining the steps that need to be taken to deliver a preferred future”

### 8. Brief detectable phases
- Result: **reword** · `src/modes/environments/time/Space.tsx`
- Now: “Brief detectable phases · Revisit a candidate signal over years to check persistence.”
- Proposed: Brief communicating phases · Some suggest a civilization might communicate for only a few hundred years, others far longer. Little is known about the real range.
- Source: Kipping, D., Frank, A. and Scharf, C. (2020). Contact inequality: first contact will likely be with an older civilization. International Journal of Astrobiology. https://doi.org/10.1017/S1473550420000208 <https://www.cambridge.org/core/product/2EA2808C50F4CDB4C3CB4AFA7CB3E3E2/core-reader>
  - Quote: “L will be brief, no greater than a few hundred years”
- Source: Kipping, D., Frank, A. and Scharf, C. (2020). Contact inequality: first contact will likely be with an older civilization. International Journal of Astrobiology. https://doi.org/10.1017/S1473550420000208 <https://www.cambridge.org/core/product/2EA2808C50F4CDB4C3CB4AFA7CB3E3E2/core-reader>
  - Quote: “Little is known about the possible range that this value can take”
- Note: The paper reports this as a pessimistic view, not a finding. The test now shown there (revisit a signal) is our own suggestion and has no source.

### 9. As stars fade
- Result: **cut** · `src/modes/environments/time/model.ts`
- Now: “As stars fade, heat death becomes possible. Energy can remain even as the differences needed to do work disappear.”
- Proposed: One possible end is what Clausius called heat death: energy remains, spread evenly at a low temperature, and can no longer do work.
- Alternative: If the Baez page is allowed, add: By then all the stars would have burned out.
- Source: Baez, J. (2012). The End of the Universe. Personal page, Department of Mathematics, University of California, Riverside. <https://math.ucr.edu/home/baez/end.html>
  - Quote: “all the stars will eventually burn out”
- Source: Irreversibility (1867–1875). History pages, University of Maryland (updated 24 August 2001). <https://www.terpconnect.umd.edu/~lvrmr/History/Irreversibility.html>
  - Quote: “all energy is uniformly diffused throughout space at a low temperature, so that no mechanical work can be done”

### 10. Repeating cycles need an additional mechanism
- Result: **cut** · `src/modes/environments/time/model.ts`
- Now: “Repeating the process requires an additional mechanism.”
- Proposed: Cut the sentence.
- Alternative: If the arXiv abstract is allowed: In one proposed cyclic model, accelerating expansion clears the debris of each cycle so that the next can begin.
- Source: Steinhardt, P. J. and Turok, N. (2002). Cosmic Evolution in a Cyclic Universe. Physical Review D 65, 126003. https://doi.org/10.1103/PhysRevD.65.126003 (abstract only, on arXiv). <https://arxiv.org/abs/hep-th/0111098>
  - Quote: “the acceleration insures that the cycle can repeat”

## Borderline sources: none allowed (ruling above)
Kept as a record of the arguments; the last column applies, as refined in the ruling. An earlier note called the Middlebury page a "course page"; it credits three contributors and appears to be student work.

| Source | Used for | For | Against | If not allowed |
| --- | --- | --- | --- | --- |
| arXiv abstract, Wright et al. | small part of the search space covered | names the published version: Astronomical Journal 156, 260 (2018) | the brief bars preprints for established claims; publisher's site is off-limits | cut the coverage claim |
| arXiv abstract, Steinhardt and Turok | cyclic model | names Physical Review D 65, 126003; the claim is marked speculative | same rule; abstract only | cut, as proposed |
| CaltechAUTHORS abstract, Caldwell et al. 2003 | phantom energy, Big Rip | record of the published Physical Review Letters article | abstract only | use the NASA three-scenarios page already read, which covers the Big Rip but not "finite time" |
| Scholars@Duke abstract, Berntsen and Rubin 2024 | ties to the group | record of a journal article | abstract only | cut, as proposed |
| UN press release and UN DESA page | population figures | the body that made the projection | the brief lists science agencies, not the UN | cut the population case |
| ILO news page | task exposure and layoffs | the body that wrote the brief it describes | same | drop the sentence; the scenario is fictional without it |
| SETI Institute | Fermi's question; cost of travel | specialist research institute | not a listed type; popular text | cut the explanation of Fermi's question |
| Vanderbilt press release | future microwave background | describes a paper by its own professor | press release, not the paper | cut the paragraph |
| Wuppertal University interview | Metropolis setting | named professor of audiovisual media | interview, not a study | keep only title, director and year, with another source |
| Middlebury course site | Parable: California, community destroyed, survivors rebuild | detailed plot summary | appears to be student work | keep only "1993, set from 2024" (Harvard Radcliffe page) |
| GOV.UK Futures Toolkit | preferred future | government science office | guidance, not research | cut, as proposed |
| Baez page, UC Riverside | stars burn out | named faculty member | personal page, dated 2012 | cut, as proposed |


## Not covered by this check
- The "How could we check?" lines, the four tests for reading silence, "What would make us revise it?" and the reflection questions are our own suggestions, not sourced statements.
- Statements that rest on existing source records (FIRAS, Planck, sea level, projection and scenario definitions, felt time) were not re-read.
- Shrikanth et al. (2018) itself was not read, only descriptions of it in later papers.

## Before showing the journey
Independent review; source records through the pipeline (R*.json, verify31.py, gen31.py); replacing the "Pending source verification" and "Review draft" lines; then the README steps and tests.
