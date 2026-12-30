/**
 * The two times in which one can see Makkah: before the Prophet's mission (about 605 CE),
 * when idols stood in the Kaaba and around it, and after he had them removed in 630 CE.
 * The town is the same in both, so the time changes at once, wherever one is.
 */
export type Era = 'before' | 'after';
export const ERAS: readonly Era[] = ['before', 'after'];

/** Without a choice the Kaaba is shown without idols. */
export const FIRST_ERA: Era = 'after';

const ERA_KEY = 'makkah-sixth-century.era';

let current: Era = FIRST_ERA;

export const era = (): Era => current;
export function setEra(e: Era): void {
  current = e;
}
/** Whether the idols stand. */
export const idolsStand = (): boolean => current === 'before';

const known = (v: unknown): Era | null => (v === 'before' || v === 'after' ? v : null);

/** The time to start in: `?era=`, then the saved choice. */
export function resolveEra(): Era {
  try {
    const fromUrl = known(new URLSearchParams(window.location.search).get('era'));
    if (fromUrl) return fromUrl;
  } catch {
    /* no window (tests) */
  }
  try {
    return known(window.localStorage.getItem(ERA_KEY)) ?? FIRST_ERA;
  } catch {
    return FIRST_ERA;
  }
}

/** Keeps the choice for the next visit, and in the address. */
export function rememberEra(e: Era): void {
  try {
    window.localStorage.setItem(ERA_KEY, e);
  } catch {
    /* storage unavailable: the address carries the choice instead */
  }
  const url = new URL(window.location.href);
  url.searchParams.set('era', e);
  window.history.replaceState(window.history.state, '', url.toString());
}
