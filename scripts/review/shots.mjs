// By-eye review: screenshots routes, then tiles them into contact sheets. Run from the repo root.
//   node scripts/review/shots.mjs --out screenshots/phase-35 [--base http://localhost:4173] [--widths 1440,390] [--no-webgl] [--stage9 cosmic] ['#/route' …]
// --stage9 <mode|all> adds the covered entries of tests/e2e/phase32-stage9.data.json. --no-webgl starts a browser with 3D disabled.
// Prints, per route: text length (0 = blank page), page errors, flat views shown. A local base needs `npx vite preview --port 4173`.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const o = { base: 'http://localhost:4173', out: 'screenshots/review', widths: '1440,390', routes: [] };
for (let a = process.argv.slice(2); a.length;) {
  const k = a.shift();
  if (k === '--no-webgl') o.off = true; else if (k.startsWith('--')) o[k.slice(2)] = a.shift(); else o.routes.push(k);
}
if (o.stage9) o.routes.push(...JSON.parse(readFileSync('tests/e2e/phase32-stage9.data.json', 'utf8')).filter((r) => o.stage9 === 'all' || r.mode === o.stage9).map((r) => r.entry));
const b = await chromium.launch({ args: o.off ? ['--disable-gpu', '--disable-3d-apis', '--disable-software-rasterizer'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const w of o.widths.split(',').map(Number)) {
  const dir = resolve(o.out, `${w}${o.off ? '-nowebgl' : ''}`); mkdirSync(dir, { recursive: true });
  for (const [i, r] of o.routes.entries()) {
    const p = await b.newPage({ viewport: { width: w, height: w < 600 ? 844 : 900 } }), err = [];
    p.on('pageerror', (e) => err.push(e.message.slice(0, 140)));
    await p.goto(`${o.base}/${r}`); await p.waitForTimeout(3500);
    const scene = p.locator('[data-testid$="-scene"], [data-flat-view], .viewport').first();
    if (await scene.count()) await scene.scrollIntoViewIfNeeded().catch(() => {});
    await p.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}${r.replace(/[^a-z0-9]+/gi, '_').slice(0, 60)}.png` });
    console.log(w, r, '| text', await p.evaluate(() => document.body.innerText.trim().length), '| flat', await p.locator('[data-viewport="2d"], [data-renderer="2d"]').count(), '| errors', err.length, err[0] ?? '');
    await p.close();
  }
  const files = readdirSync(dir).filter((f) => f.endsWith('.png') && !f.startsWith('sheet')).sort(), cols = w < 600 ? 8 : 4, cell = w < 600 ? 240 : 480, per = w < 600 ? 16 : 12;
  const s = await b.newPage({ viewport: { width: cols * (cell + 8), height: 600 } });
  for (let n = 0; n * per < files.length; n++) {
    writeFileSync(`${dir}/sheet.html`, `<body style="margin:4px;background:#222;color:#fff;font:12px sans-serif;display:grid;grid-template-columns:repeat(${cols},${cell}px);gap:8px">${files.slice(n * per, (n + 1) * per).map((f) => `<div><div style="overflow:hidden;white-space:nowrap">${f}</div><img src="${encodeURIComponent(f)}" style="width:100%"></div>`).join('')}`);
    await s.goto(`file://${encodeURI(dir)}/sheet.html`); await s.screenshot({ path: `${dir}/sheet-${n}.png`, fullPage: true });
  }
  console.log(`sheets: ${dir}/sheet-*.png`);
}
await b.close();
