/** Index tab — small shared pieces: fidelity badge, breadcrumbs, empty state, letter-jump bar. */
import type { ReactNode } from 'react';
import type { Fidelity } from '@/shared/knowledge/schema';
import { useVoyager } from '@/shared/store';
import { ALPHABET, FIDELITY_HINT, FIDELITY_LABEL } from './helpers';

export function FidelityBadge({ fidelity }: { fidelity: Fidelity }) {
  return (
    <span className={`ix-fidelity ix-fidelity-${fidelity}`} title={FIDELITY_HINT[fidelity]}>
      {FIDELITY_LABEL[fidelity]}<span className="sr-only">: {FIDELITY_HINT[fidelity]}</span>
    </span>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="ix-crumbs">
      <ol>
        {items.map((it, i) => (
          <li key={`${i}-${it.label}`}>
            {it.href && i < items.length - 1
              ? <a href={it.href}>{it.label}</a>
              : <span aria-current={i === items.length - 1 ? 'page' : undefined}>{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="note ix-empty" role="status">{children}</p>;
}

/** Scroll to an element by id; instant under reduced motion. (Hash anchors would fight the hash router.) */
export function useJump(): (id: string) => void {
  const reduced = useVoyager((s) => s.settings.reducedMotion);
  return (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    const focusable = el.querySelector<HTMLElement>('h2, h3');
    focusable?.focus({ preventScroll: true });
  };
}

/** A–Z jump bar. Letters with no entries are disabled. `prefix` namespaces the target ids. */
export function LetterBar({ present, prefix, label }: { present: Set<string>; prefix: string; label: string }) {
  const jump = useJump();
  return (
    <nav className="ix-letters" aria-label={label}>
      {ALPHABET.map((l) => (
        <button key={l} type="button" className="chip" disabled={!present.has(l)}
          aria-label={l === '#' ? 'Jump to entries starting with a symbol or digit' : `Jump to ${l}`}
          onClick={() => jump(`${prefix}-${l}`)}>{l}</button>
      ))}
    </nav>
  );
}
