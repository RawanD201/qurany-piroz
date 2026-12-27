/** Computes the heavy sounds beside the page, so that nothing stutters. */
import { renderStone, STONE_KINDS } from './blast';
import { renderCrash } from './crash';

export interface RenderedSound {
  /** Which stone; -1 is the crash of the land. */
  kind: number;
  left: Float32Array<ArrayBuffer>;
  right: Float32Array<ArrayBuffer>;
}

const scope = self as unknown as { onmessage: ((e: MessageEvent<number>) => void) | null; postMessage(m: RenderedSound, transfer: Transferable[]): void };

scope.onmessage = (e) => {
  for (let kind = STONE_KINDS - 1; kind >= -1; kind--) {
    const [left, right] = kind < 0 ? renderCrash(e.data) : renderStone(e.data, kind);
    scope.postMessage({ kind, left, right }, [left.buffer, right.buffer]);
  }
};
