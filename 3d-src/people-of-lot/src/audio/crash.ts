/**
 * The sound of the overturned land striking the ground, computed once: a first
 * blow as its edge hits, the great blow as the rest comes down, earth and
 * masonry breaking, a long rolling roar, and the echo from the mountains.
 */
import { Blast, type Channel } from './blast';

export const CRASH_SECONDS = 13;

/** Two channels at `rate` samples a second, peaking just below full scale. */
export function renderCrash(rate: number, slam = 0.42): [Channel, Channel] {
  const b = new Blast(rate, CRASH_SECONDS, 20261);

  // Its edge.
  b.crack(0, 0.5, 0.03, 6000, -0.2);
  b.blow(0, 0.42, 150, 44, 0.06, 0.28, 2.4);
  b.roar(0, 0.42, 1800, 220, 0.14, 0.22, 0.9);

  // The rest of it, all at once.
  b.crack(slam, 2.8, 0.06, 13000);
  for (let i = 0; i < 9; i++) b.crack(slam + 0.02 + b.rand() * 0.34, 1.3, 0.03 + b.rand() * 0.06, 4500 + b.rand() * 5000, b.rand() - 0.5);
  b.blow(slam, 1.25, 210, 46, 0.055, 0.42, 3.4);
  b.blow(slam + 0.006, 1.05, 88, 31, 0.2, 1.25, 2.4);
  b.roar(slam, 2, 7500, 380, 0.34, 0.62, 0.9);
  b.roar(slam + 0.05, 1.05, 1500, 240, 1.5, 1.9, 1);
  b.roar(slam + 0.4, 0.42, 420, 130, 3, 3.6, 1);

  // It settles, and parts of it still give way.
  b.blow(slam + 0.78, 0.55, 120, 38, 0.08, 0.5, 2.6);
  b.roar(slam + 0.78, 0.5, 2400, 260, 0.2, 0.5, 1);
  b.blow(slam + 1.72, 0.36, 100, 36, 0.09, 0.45, 2.4);
  b.roar(slam + 1.72, 0.36, 1700, 220, 0.25, 0.6, 1);
  b.rubble(slam + 0.05, 420, 6.5, 0.62, 110, 3600);

  b.echo(1.35, 0.36, 700, 1, 0.45);
  b.echo(2.45, 0.24, 450, 0.4, 1);
  b.echo(3.9, 0.15, 300, 0.9, 0.7);
  return b.finish(2.6, 0.97, 3);
}
