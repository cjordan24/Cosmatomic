/**
 * Counts address changes that did not come from the page itself (Phase 32, Stage 5).
 *
 * A page that keeps its view state in the address reads it once, when it mounts (useSimQuery), and writes it back
 * with history.replaceState, which fires no `hashchange`. So a `hashchange` while the page is mounted means the
 * address was changed from outside: a pasted or hand-edited address in the same tab, or Back / Forward between two
 * such addresses. Use the count as a React key so the page mounts again and reads the new address:
 *
 *   export default function Page() { const epoch = useAddressEpoch(); return <PageBody key={epoch} />; }
 *
 * Nothing is stored or sent.
 */
import { useEffect, useState } from 'react';

export function useAddressEpoch(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const on = () => setN((v) => v + 1);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return n;
}
