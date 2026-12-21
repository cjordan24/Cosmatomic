/** Phase 32, Stages 7–8: the entries the browser suite opens (filled in as each section is wired). */
import { expect, type Page } from '@playwright/test';

export interface Entry { key: string; to: string; scene: string; text?: string; act?: (page: Page) => Promise<void> }
export interface LifeEntry { preset: string; to: string }

const qb = (d: string) => `#/dimensions/quantum-bench?do=${d}`;
export const STAGE7_ENTRIES: Entry[] = [
  ...['slit', 'phase', 'decohere', 'bell', 'uncertainty', 'box', 'tunnel', 'photo'].map((d) => ({ key: `dimensions/quantum ${d}`, to: qb(d), scene: 'quantum-bench-scene' })),
  {
    key: 'dimensions/quantum whichpath (change, reset, reload)', to: qb('whichpath'), scene: 'quantum-bench-scene',
    act: async (page) => {
      await expect(page.getByTestId('qb-visibility')).toContainText('1.00');
      await page.getByRole('button', { name: 'Every path marked' }).click();
      await expect(page.getByTestId('qb-visibility')).toContainText('0.00');
      await page.reload();
      await expect(page.getByTestId('qb-visibility')).toContainText('0.00', { timeout: 15_000 });
    },
  },
  {
    key: 'atomic chamber: run, conserve, reject, reload', to: '#/atomic/reactions?do=chamber&rx=methane-combustion&n=5.8', scene: 'atomic-p32-scene',
    act: async (page) => {
      await expect(page.getByTestId('chamber-progress')).toContainText('0 of 4');
      await page.getByTestId('chamber-step').click();
      await expect(page.getByTestId('chamber-progress')).toContainText('1 of 4');
      await expect(page.getByTestId('chamber-conservation-verdict')).toContainText(/Pass/);
      await page.getByTestId('chamber-typed').fill('N2 + O2 -> NO2');
      await page.getByTestId('chamber-typed-check').click();
      await expect(page.getByTestId('chamber-typed-result')).toHaveAttribute('data-accepted', '0');
      await page.reload();
      await expect(page.getByTestId('chamber-equation')).toContainText(/CH/, { timeout: 15_000 });
    },
  },
  {
    key: 'meteorology storm cross-section: flow, stage, reset, reload', to: '#/meteorology/storms?do=cross&csh=25', scene: 'meteorology-p32-scene',
    act: async (page) => {
      await page.getByTestId('met-p32-flow-updraft').click();
      await page.getByTestId('met-p32-stage').fill('2');
      await expect(page.getByTestId('met-p32-stage-name')).toContainText('dissipating');
      await page.getByTestId('met-p32-reset').click();
      await expect(page.getByTestId('met-p32-life')).toHaveAttribute('href', '#/sim/game-of-life?p=meteorology');
    },
  },
  { key: 'meteorology region overview', to: '#/meteorology/storms?do=region', scene: 'meteorology-p32-scene' },
  {
    key: 'cosmic sandbox: baseline vs one change, reload, reset', to: '#/cosmic/sandbox?do=compare&scenario=earth', scene: 'cosmic-p32-scene',
    act: async (page) => {
      await page.getByTestId('cosmic-p32-kind-remove').click();
      await page.getByTestId('cosmic-p32-on').selectOption('sun');
      await expect(page.getByTestId('cosmic-p32-summary')).toContainText('nothing holds', { timeout: 15_000 });
      await page.reload();
      await expect(page).toHaveURL(/chg=remove/);
      await page.getByTestId('cosmic-p32-reset').click();
      await expect(page).not.toHaveURL(/chg=/);
    },
  },
  ...['light', 'adapt', 'sync', 'synapse', 'rest', 'receptors'].map((d) => ({ key: `perception/senses ${d}`, to: `#/perception/sense-path?do=${d}`, scene: 'sense-path-scene' })),
  {
    key: 'perception/senses spike (change, reset, reload)', to: '#/perception/sense-path?do=spike&cur=30', scene: 'sense-path-scene',
    act: async (page) => {
      await expect(page.getByTestId('sense-spike-fired')).toContainText('yes', { timeout: 15_000 });
      await page.reload();
      await expect(page.getByTestId('sense-spike-fired')).toContainText('yes', { timeout: 15_000 });
    },
  },
  ...['scrub', 'reports', 'compare'].map((d) => ({ key: `perception/sleep ${d}`, to: `#/perception/sleep-night?do=${d}`, scene: 'sleep-night-scene' })),
  {
    key: 'perception/sleep theories', to: '#/perception/sleep-night?do=theories', scene: 'sleep-night-scene',
    act: async (page) => {
      await page.getByTestId('sleep-theory-iit').click();
      await expect(page.getByTestId('sleep-theory-result')).toContainText(/integrated information/i);
    },
  },
  ...['chain', 'overlay', 'box', 'friend'].map((d) => ({ key: `dimensions/interpretations ${d}`, to: `#/dimensions/measurement-chain?do=${d}`, scene: 'measurement-chain-scene' })),
  {
    key: 'dimensions/interpretations branch (reload keeps n)', to: '#/dimensions/measurement-chain?do=branch&n=3', scene: 'measurement-chain-scene',
    act: async (page) => { await expect(page.getByTestId('mc-branch-count')).toContainText('8', { timeout: 15_000 }); },
  },
  ...['zoom', 'search'].map((d) => ({ key: `dimensions/extra ${d}`, to: `#/dimensions/compact-dimension?do=${d}`, scene: 'compact-dimension-scene' })),
  {
    key: 'dimensions/extra count', to: '#/dimensions/compact-dimension?do=count', scene: 'compact-dimension-scene',
    act: async (page) => { await page.getByTestId('cd-theory-superstring').click(); await expect(page.getByTestId('cd-count')).toContainText('10'); },
  },
  { key: 'dimensions/multiverse bubbles', to: '#/dimensions/testability-map?do=bubbles', scene: 'testability-map-scene' },
  {
    key: 'dimensions/multiverse test', to: '#/dimensions/testability-map?do=test', scene: 'testability-map-scene',
    act: async (page) => {
      await page.getByTestId('tm-ob-ordinary').click();
      await expect(page.getByTestId('tm-verdict')).toContainText('None');
      await page.getByTestId('tm-ob-scars').click();
      await expect(page.getByTestId('tm-verdict')).toContainText('Bears on 1');
    },
  },
  ...['track', 'reveal', 'hick'].map((d) => ({ key: `perception/attention ${d}`, to: `#/perception/attention-room?do=${d}`, scene: 'attention-room-scene' })),
  {
    key: 'perception/attention illusion (viewpoint, reload)', to: '#/perception/attention-room?do=illusion&v=100', scene: 'attention-room-scene',
    act: async (page) => { await expect(page.getByTestId('attention-room-illusion-result')).not.toContainText('1.00×', { timeout: 15_000 }); },
  },
  ...['interval', 'cue', 'replay'].map((d) => ({ key: `time/mind ${d}`, to: `#/time/attention-room?do=${d}`, scene: 'attention-room-scene' })),
  ...['cluster', 'select', 'motion', 'imitate'].map((d) => ({ key: `perception/belief ${d}`, to: `#/perception/pattern-evidence?do=${d}`, scene: 'pattern-evidence-scene' })),
  {
    key: 'perception/belief placebo (blinding changes the result)', to: '#/perception/pattern-evidence?do=placebo', scene: 'pattern-evidence-scene',
    act: async (page) => {
      await page.getByTestId('pattern-evidence-cmp-tp').click();
      const before = await page.getByTestId('pattern-evidence-placebo-result').textContent();
      await page.getByTestId('pattern-evidence-blind').click();
      await expect(page.getByTestId('pattern-evidence-placebo-result')).not.toHaveText(before ?? '');
    },
  },
  ...['second', 'utc', 'tick'].map((d) => ({ key: `time/keeping ${d}`, to: `#/time/clock-chain?do=${d}`, scene: 'clock-chain-scene' })),
  {
    key: 'time/keeping gps (switch off the motion term)', to: '#/time/clock-chain?do=gps', scene: 'clock-chain-scene',
    act: async (page) => {
      const before = await page.getByTestId('clock-chain-gps-total').textContent();
      await page.getByLabel('Motion term').uncheck();
      await expect(page.getByTestId('clock-chain-gps-total')).not.toHaveText(before ?? '');
    },
  },
  {
    key: 'time/keeping calendar (next day keeps identity)', to: '#/time/clock-chain?do=calendar', scene: 'clock-chain-scene',
    act: async (page) => {
      const j = Number((await page.getByTestId('clock-chain-jdn').textContent())!.replace(/\D/g, ''));
      await page.getByTestId('clock-chain-next-day').click();
      await expect.poll(async () => Number((await page.getByTestId('clock-chain-jdn').textContent())!.replace(/\D/g, ''))).toBe(j + 1);
    },
  },
  { key: 'time/body shift', to: '#/time/day-cycle?do=shift', scene: 'day-cycle-scene' },
  {
    key: 'time/body stage', to: '#/time/day-cycle?do=stage', scene: 'day-cycle-scene',
    act: async (page) => {
      const before = await page.getByTestId('day-cycle-stage-minutes').textContent();
      await page.getByTestId('day-cycle-stage-N3').click();
      await expect(page.getByTestId('day-cycle-stage-minutes')).not.toHaveText(before ?? '');
    },
  },
  {
    key: 'time/philosophy views', to: '#/time/block-universe?do=views', scene: 'block-universe-scene',
    act: async (page) => {
      await page.getByTestId('block-universe-view-presentism').click();
      await expect(page.getByTestId('block-universe-count')).toContainText('4 of 44');
    },
  },
  {
    key: 'time/philosophy loop', to: '#/time/block-universe?do=loop', scene: 'block-universe-scene',
    act: async (page) => {
      await page.getByTestId('block-universe-assume-rotation').uncheck();
      await expect(page.getByTestId('block-universe-loop-state')).toContainText('does not close');
    },
  },
  {
    key: 'spectral probe: medium changes wavelength, not frequency; reload; reset', to: '#/spectral/lab?do=probe', scene: 'spectral-p32-scene',
    act: async (page) => {
      const lam = Number(await page.getByTestId('spectral-p32-lambda').getAttribute('data-value'));
      await page.getByTestId('spectral-p32-medium').selectOption('helium');
      await expect.poll(async () => Number(await page.getByTestId('spectral-p32-lambda').getAttribute('data-value')), { timeout: 15_000 }).toBeGreaterThan(lam * 2);
      await page.reload();
      await expect(page).toHaveURL(/pm=helium/);
      await page.getByTestId('spectral-p32-reset').click();
      await expect(page).not.toHaveURL(/pm=/);
      await expect(page.getByTestId('spectral-p32-life')).toHaveAttribute('href', '#/sim/game-of-life?p=spectral');
    },
  },
  {
    key: 'biologic journey: heart → vessel → cell → return', to: '#/biologic/zoom?do=journey', scene: 'biologic-p32-scene',
    act: async (page) => {
      await page.getByTestId('biologic-p32-part').selectOption('lv');
      await page.getByTestId('biologic-p32-next').click();
      await expect(page.getByTestId('biologic-p32-scene')).toHaveAttribute('data-step', 'vessel');
      await page.getByTestId('biologic-p32-next').click();
      await expect(page.getByTestId('biologic-p32-scene')).toHaveAttribute('data-step', 'cell');
      await page.getByTestId('biologic-p32-return').click();
      await expect(page.getByTestId('biologic-p32-scene')).toHaveAttribute('data-step', 'heart');
      await expect(page).toHaveURL(/part=lv/);
    },
  },
  { key: 'biologic division', to: '#/biologic/cells?do=division', scene: 'biologic-p32-division-scene' },
  ...['expansion', 'detector', 'bands'].map((d) => ({ key: `dimensions/hidden ${d}`, to: `#/dimensions/hidden-evidence?do=${d}`, scene: 'hidden-evidence-scene' })),
  {
    key: 'dimensions/hidden rotation (data loads; add the halo)', to: '#/dimensions/hidden-evidence?do=rotation', scene: 'hidden-evidence-scene',
    act: async (page) => {
      await expect(page.getByTestId('hidden-rotation-obs')).toBeVisible({ timeout: 20_000 });
      const before = await page.getByTestId('hidden-rotation-pred').textContent();
      await page.getByRole('button', { name: 'Add the inferred halo' }).click();
      await expect(page.getByTestId('hidden-rotation-pred')).not.toHaveText(before ?? '');
    },
  },
  ...['age', 'hubble'].map((d) => ({ key: `time/cosmic ${d}`, to: `#/time/expansion-grid?do=${d}`, scene: 'expansion-grid-scene' })),
  ...['urn', 'trials', 'reverse'].map((d) => ({ key: `time/arrow ${d}`, to: `#/time/entropy-box?do=${d}`, scene: 'entropy-box-scene' })),
  {
    key: 'engineering winch: 12 → 36, swap, idler, rejections', to: '#/engineering/machines?tab=mechanisms&do=winch', scene: 'engineering-p32-scene',
    act: async (page) => {
      await expect(page.getByTestId('engineering-p32-row-2')).toContainText('anticlockwise');
      await expect(page.getByTestId('engineering-p32-load')).toContainText('lifts');
      await page.getByTestId('engineering-p32-swap24').click();
      await expect(page.getByTestId('engineering-p32-load')).toContainText('stalls');
      await page.getByTestId('engineering-p32-undo').click();
      await page.getByTestId('engineering-p32-try-ring').click();
      await expect(page.getByTestId('engineering-p32-message')).toContainText('closed ring of 3');
    },
  },
];

export const STAGE7_LIFE: LifeEntry[] = [
  { preset: 'dimensions-hidden', to: '#/dimensions/game-of-life?p=dimensions-hidden' },
  { preset: 'time-cosmic', to: '#/time/game-of-life?p=time-cosmic' },
  { preset: 'time-arrow', to: '#/time/game-of-life?p=time-arrow' },
  { preset: 'time-keeping', to: '#/time/game-of-life?p=time-keeping' },
  { preset: 'time-body', to: '#/time/game-of-life?p=time-body' },
  { preset: 'time-philosophy', to: '#/time/game-of-life?p=time-philosophy' },
  { preset: 'perception-attention', to: '#/perception/game-of-life?p=perception-attention' },
  { preset: 'perception-belief', to: '#/perception/game-of-life?p=perception-belief' },
  { preset: 'time-mind', to: '#/time/game-of-life?p=time-mind' },
  { preset: 'dimensions-interpretations', to: '#/dimensions/game-of-life?p=dimensions-interpretations' },
  { preset: 'dimensions-extra', to: '#/dimensions/game-of-life?p=dimensions-extra' },
  { preset: 'dimensions-multiverse', to: '#/dimensions/game-of-life?p=dimensions-multiverse' },
  { preset: 'perception-senses', to: '#/perception/game-of-life?p=perception-senses' },
  { preset: 'perception-sleep', to: '#/perception/game-of-life?p=perception-sleep' },
  { preset: 'atomic', to: '#/sim/game-of-life?p=atomic' },
  { preset: 'meteorology', to: '#/sim/game-of-life?p=meteorology' },
  { preset: 'cosmic', to: '#/sim/game-of-life?p=cosmic' },
  { preset: 'spectral', to: '#/sim/game-of-life?p=spectral' },
  { preset: 'biologic', to: '#/sim/game-of-life?p=biologic' },
  { preset: 'engineering', to: '#/sim/game-of-life?p=engineering' },
  { preset: 'dimensions-quantum', to: '#/dimensions/game-of-life?p=dimensions-quantum' },
];

/** plain link checks: open a page, follow a link, land on a working scene */
export const STAGE7_LINKS = [
  { key: 'spectral lab → probe experiment', from: '#/spectral/lab', link: 'spectral-p32-probe-link', url: /do=probe/, scene: 'spectral-p32-scene' },
  { key: 'cosmic map → sandbox', from: '#/cosmic/map?sel=earth', link: 'cosmic-map-sandbox-link', url: /do=compare&scenario=earth/, scene: 'cosmic-p32-scene' },
];

/** pages without a 3D scene of their own */
export const STAGE7_PAGES = [
  { key: 'biologic coverage table', to: '#/biologic/body?do=coverage&sp=mouse', testid: 'biologic-p32-coverage' },
];
