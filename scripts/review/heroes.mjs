// By-eye review of the tab openings (Phase 36): node scripts/review/heroes.mjs <out-dir> <width> [base-url] [--no-webgl]
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
const [out, width = '1440', base = 'http://localhost:4173'] = process.argv.slice(2).filter((a) => !a.startsWith('--')), W = Number(width), off = process.argv.includes('--no-webgl');
mkdirSync(out, { recursive: true });
const TABS = ['', 'atomic', 'cosmic', 'spectral', 'biologic', 'engineering', 'meteorology', 'time', 'dimensions', 'perception', 'traditions'];
const b = await chromium.launch({ args: off ? ['--disable-gpu', '--disable-3d-apis', '--disable-software-rasterizer'] : ['--use-angle=metal', '--ignore-gpu-blocklist'] });
await Promise.all(TABS.map(async (t, i) => {
  await new Promise((r) => setTimeout(r, (i % 4) * 300));
  const p = await b.newPage({ viewport: { width: W, height: W < 600 ? 844 : W < 1000 ? 1100 : 900 }, hasTouch: W < 1000 }), err = [];
  p.on('pageerror', (e) => err.push(e.message.slice(0, 160))); p.on('console', (m) => { if (m.type() === 'error') err.push(m.text().slice(0, 160)); });
  await p.goto(`${base}/#/${t}`); await p.waitForSelector('.automaton[data-generation]');
  const g = () => p.locator('.automaton').evaluate((e) => [e.dataset.generation, e.dataset.population, e.dataset.running].join('/'));
  await p.waitForTimeout(1500); const a = await g(); await p.waitForTimeout(3500);
  await p.screenshot({ path: `${out}/${String(i).padStart(2, '0')}-${t || 'home'}.png` });
  console.log(W, t || 'home', a, '→', await g(), err.join(' | ')); await p.close();
}));
const s = await b.newPage({ viewport: { width: W < 600 ? 1500 : 1500, height: 400 } }), cols = W < 600 ? 6 : W < 1000 ? 4 : 3;
await s.goto(`file://${encodeURI(out)}/`).catch(() => {});
const { writeFileSync, readdirSync } = await import('node:fs');
writeFileSync(`${out}/sheet.html`, `<body style="margin:4px;background:#222;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px">${readdirSync(out).filter((f) => /^\d\d-.*png$/.test(f)).sort().map((f) => `<img src="${f}" style="width:100%">`).join('')}`);
await s.goto(`file://${encodeURI(out)}/sheet.html`); await s.screenshot({ path: `${out}/sheet.png`, fullPage: true });
await b.close();
