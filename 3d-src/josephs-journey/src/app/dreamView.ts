/** Where the dream explorer looks from: at one of the dream's four groups, or at all of them. */
import type { Vector3 } from 'three';
import type { DreamSymbolId } from '../core/types';
import { SYMBOLS } from '../world/stages/dream/layout';

export function dreamView(symbol: DreamSymbolId | null, pos: Vector3, look: Vector3): void {
  if (!symbol) {
    look.set(-8, 0.8, -3);
    pos.set(-2, 6.5, 19);
    return;
  }
  const [x, z] = SYMBOLS[symbol].center;
  const ears = symbol === 'green-ears' || symbol === 'dry-ears';
  look.set(x, ears ? 0.7 : 1.0, z);
  pos.set(x + (ears ? 3.2 : 7), ears ? 1.6 : 3.4, z + (ears ? 5.5 : 11));
}
