/**
 * Phase 32 (Cosmic): the Universe Map selection panel's link to the gravity sandbox comparison. Renders nothing for
 * objects no sandbox scenario can represent.
 */
import { compareHref, scenarioForMapObject } from './compareScenarios';

export function SandboxCompareLink({ mapId }: { mapId: string }) {
  const sc = scenarioForMapObject(mapId);
  if (!sc) return null;
  return (
    <p className="note" style={{ fontSize: 11.5, margin: '6px 0' }}>
      <a className="chip" href={compareHref(sc.id)} data-testid="cosmic-map-sandbox-link">Open in the gravity sandbox</a>{' '}
      Change one condition of its orbit and compare with the baseline (illustrative three-body model).
    </p>
  );
}

export default SandboxCompareLink;
