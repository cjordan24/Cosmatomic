// Frame rate and main-thread cost of each opening on this machine's own graphics card (Phase 36).
//   node scripts/review/hero-perf.mjs [base-url] [--cpu 4]   (--cpu slows the processor by that factor, like a phone)
import { chromium } from '@playwright/test';
const a = process.argv.slice(2), slow = a.includes('--cpu') ? Number(a[a.indexOf('--cpu') + 1]) : 1, base = a.find((x) => x.startsWith('http')) ?? 'http://localhost:4173';
const b = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
for (const t of ['', 'atomic', 'cosmic', 'spectral', 'biologic', 'engineering', 'meteorology', 'time', 'dimensions', 'perception', 'traditions']) {
  const p = await b.newPage({ viewport: slow > 1 ? { width: 390, height: 844 } : { width: 1440, height: 900 }, hasTouch: slow > 1 }), cdp = await p.context().newCDPSession(p);
  await cdp.send('Performance.enable'); if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
  const busy = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value;
  const frames = (ms) => p.evaluate((ms) => new Promise((done) => { const d = []; let last = performance.now(); const end = last + ms; const f = (n) => { d.push(n - last); last = n; n < end ? requestAnimationFrame(f) : done(d.sort((x, y) => x - y)); }; requestAnimationFrame(f); }), ms);
  await p.goto(`${base}/#/${t}`); await p.waitForSelector('.automaton[data-running="true"]'); await p.waitForTimeout(1500);
  const u = await busy(), d = await frames(2000), on = (await busy() - u) / 2;
  await p.evaluate(() => (document.querySelector('.hero-shell.has-hero') ?? document.querySelector('.env-page')).scrollTo({ top: 1e5, behavior: 'instant' })); await p.waitForTimeout(400);
  const v = await busy(); await p.waitForTimeout(1000); const rest = await busy() - v;
  console.log((t || 'home').padEnd(12), `${(1000 / (d.reduce((s, x) => s + x, 0) / d.length)).toFixed(0)} fps`, `95th percentile frame ${d[Math.floor(d.length * 0.95)].toFixed(1)} ms`, `main thread busy ${(on * 100).toFixed(0)}% on screen, ${(rest * 100).toFixed(0)}% scrolled away`);
  await p.close();
}
await b.close();
