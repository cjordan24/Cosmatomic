/**
 * Index — table of contents (#/index[?node=<taxonomy id>]).
 * WAI-ARIA tree: role=tree/treeitem/group, aria-expanded, roving tabindex, Up/Down/Left/Right/Home/End,
 * Enter/Space activates. The selected taxonomy node is kept in `?node=` so it can be linked.
 */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { navigate, setQuery } from '@/shared/router';
import { conceptRoute, type TaxonomyNode } from '@/shared/knowledge/schema';
import { CONCEPTS, TAXONOMY, conceptsAt, getNode, trailFor } from './data';
import { ancestorsOf, treeKey, visibleRows, type TreeKey, type TreeNodeLike } from './helpers';
import { Breadcrumbs, Empty } from './parts';

interface Item extends TreeNodeLike { label: string; kind: 'node' | 'concept'; slug?: string; children?: Item[] }

const CONCEPT_PREFIX = 'concept:';

/** Taxonomy plus the concepts attached to each node, as one tree. */
function buildTree(nodes: TaxonomyNode[]): Item[] {
  return nodes.map((n) => {
    const kids: Item[] = buildTree(n.children ?? []);
    for (const c of conceptsAt(n.id)) kids.push({ id: `${CONCEPT_PREFIX}${c.slug}`, label: c.title, kind: 'concept', slug: c.slug });
    return { id: n.id, label: n.label, kind: 'node', children: kids.length ? kids : undefined };
  });
}

export default function TocTree({ selected }: { selected: string | null }) {
  const tree = useMemo(() => buildTree(TAXONOMY), []);
  const byId = useMemo(() => {
    const m = new Map<string, Item>();
    const walk = (xs: Item[]) => xs.forEach((x) => { m.set(x.id, x); if (x.children) walk(x.children); });
    walk(tree);
    return m;
  }, [tree]);

  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const s = new Set<string>();
    if (selected) { (ancestorsOf(tree, selected) ?? []).forEach((a) => s.add(a)); s.add(selected); }
    return s;
  });
  // a deep link to a node opens its ancestors
  useEffect(() => {
    if (!selected) return;
    const anc = ancestorsOf(tree, selected);
    if (anc) setExpanded((prev) => (anc.every((a) => prev.has(a)) ? prev : new Set([...prev, ...anc])));
  }, [selected, tree]);

  const rows = useMemo(() => visibleRows(tree, expanded), [tree, expanded]);
  const [focusId, setFocusId] = useState<string | null>(selected);
  const current = focusId && rows.some((r) => r.id === focusId) ? focusId : rows[0]?.id ?? null;
  const refs = useRef(new Map<string, HTMLElement>());
  const keyMoved = useRef(false);
  useEffect(() => {
    if (keyMoved.current && current) { refs.current.get(current)?.focus(); keyMoved.current = false; }
  }, [current]);

  const toggle = (id: string, open?: boolean) => setExpanded((prev) => {
    const next = new Set(prev);
    if (open ?? !next.has(id)) next.add(id); else next.delete(id);
    return next;
  });

  const activate = (item: Item) => {
    setFocusId(item.id);
    if (item.kind === 'concept' && item.slug) { navigate(conceptRoute(item.slug)); return; }
    if (item.children) toggle(item.id);
    setQuery({ node: item.id });
  };

  const onKey = (e: KeyboardEvent) => {
    if (!current) return;
    if (e.key === 'Enter' || e.key === ' ') {
      const it = byId.get(current);
      if (it) { e.preventDefault(); activate(it); }
      return;
    }
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const r = treeKey(rows, current, e.key as TreeKey, expanded);
    if (r.toggle) toggle(r.toggle.id, r.toggle.open);
    keyMoved.current = true;
    setFocusId(r.focus);
    if (r.focus === current) refs.current.get(current)?.focus();
  };

  const renderItems = (items: Item[], depth: number) => items.map((it) => {
    const open = expanded.has(it.id);
    const hasKids = !!it.children?.length;
    return (
      <li key={it.id} role="treeitem" aria-level={depth + 1} aria-expanded={hasKids ? open : undefined}
        aria-selected={it.id === selected} tabIndex={it.id === current ? 0 : -1}
        ref={(el) => { if (el) refs.current.set(it.id, el); else refs.current.delete(it.id); }}
        className={`ix-tree-item ix-ti-${it.kind}${it.id === selected ? ' sel' : ''}`}
        onFocus={(e) => { if (e.target === e.currentTarget) setFocusId(it.id); }}
        onClick={(e) => { e.stopPropagation(); activate(it); }}>
        <div className="ix-tree-row" style={{ paddingLeft: depth * 16 }}>
          <span className="ix-caret" aria-hidden="true">{hasKids ? (open ? '▾' : '▸') : it.kind === 'concept' ? '•' : ''}</span>
          <span>{it.label}</span>
        </div>
        {hasKids && open && <ul role="group">{renderItems(it.children!, depth + 1)}</ul>}
      </li>
    );
  });

  const node = selected ? getNode(selected) : undefined;

  if (!TAXONOMY.length) return <Empty>The table of contents has not been loaded yet.</Empty>;

  return (
    <div className="ix-toc">
      <div className="ix-toc-tree">
        <p className="note" id="ix-tree-help">Arrow keys move; Right opens, Left closes; Enter opens a concept. {CONCEPTS.length} concepts.</p>
        <ul role="tree" aria-label="Table of contents" aria-describedby="ix-tree-help" onKeyDown={onKey}>
          {renderItems(tree, 0)}
        </ul>
      </div>
      <section className="ix-toc-detail" aria-live="polite">
        {node ? <NodeDetail node={node} /> : (
          <Empty>Select a heading to see its concepts and the existing views that cover it.</Empty>
        )}
      </section>
    </div>
  );
}

function NodeDetail({ node }: { node: TaxonomyNode }) {
  const trail = trailFor(node.id);
  const concepts = conceptsAt(node.id);
  return (
    <>
      <Breadcrumbs items={[{ label: 'Index', href: '#/index' }, ...trail.map((t) => ({ label: t.label, href: `#/index?node=${t.id}` }))]} />
      <h2>{node.label}</h2>
      {node.blurb && <p>{node.blurb}</p>}
      {node.children?.length ? (
        <>
          <h3>Sections</h3>
          <ul className="ix-list">
            {node.children.map((c) => <li key={c.id}><a href={`#/index?node=${c.id}`}>{c.label}</a>{c.blurb && <span className="note"> — {c.blurb}</span>}</li>)}
          </ul>
        </>
      ) : null}
      <h3>Concepts</h3>
      {concepts.length ? (
        <ul className="ix-list">
          {concepts.map((c) => <li key={c.slug}><a href={conceptRoute(c.slug)}>{c.title}</a><span className="note"> — {c.summary}</span></li>)}
        </ul>
      ) : <Empty>No concept pages under this heading yet.</Empty>}
      {node.views?.length ? (
        <>
          <h3>Existing views</h3>
          <ul className="ix-list">{node.views.map((v) => <li key={v.route}><a href={v.route}>{v.label}</a></li>)}</ul>
        </>
      ) : null}
    </>
  );
}
