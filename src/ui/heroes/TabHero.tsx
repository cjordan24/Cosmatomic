/** The opening of a primary tab (Phase 36): words on one side, a living model on the other, never one over the other. */
import { useMemo, type ReactNode } from 'react';
import { AutomatonStage } from '@/rendering/automata/AutomatonStage';
import { CONWAY } from '@/core/simulation/life';
import { ruleLabel3d } from '@/core/simulation/life3d';
import { HERO_PRESETS, type HeroTab } from './presets';
import { forMachine, forSite, isSmallMachine, siteOf } from './site';
import './hero.css';

export default function TabHero({ tab, children }: { tab: HeroTab; /** heading, line and button */ children: ReactNode }) {
  const small = useMemo(isSmallMachine, []);
  const preset = useMemo(() => forMachine(forSite(HERO_PRESETS[tab], siteOf(window.location.hostname, import.meta.env.VITE_SITE)), small), [tab, small]);
  const rule = preset.sim.mode === 'conway' ? CONWAY.id : ruleLabel3d(preset.sim.rule);
  return (
    <section className={`tab-hero hero-${tab}`} aria-label="Opening" data-hero={tab}>
      <div className="hero-copy">
        {children}
        <p className="hero-about">{preset.about}. <span className="hero-rule">{rule}</span> A pattern experiment, not a scientific model.</p>
      </div>
      <div className="hero-model"><AutomatonStage key={tab} preset={preset} name={preset.about} description={`A cellular automaton, rule ${rule}. It changes by itself; every cell follows the same local rule.`} low={small} /></div>
    </section>
  );
}
