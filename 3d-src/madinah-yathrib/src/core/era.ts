/**
 * The two times in which one can see the oasis: shortly before the Prophet came (about
 * 622 CE) and after his arrival (about 630 CE). Land, ways and houses are laid out once
 * for one of them, so changing it loads the page again, at the same spot and hour.
 */
export type Era = 'before' | 'after';
export const ERAS: readonly Era[] = ['before', 'after'];

/** Without a choice the oasis is shown as it was before the Hijrah. */
export const FIRST_ERA: Era = 'before';

const ERA_KEY = 'madinah-yathrib.era';
const BACK_KEY = 'madinah-yathrib.back';

let current: Era = FIRST_ERA;

export const era = (): Era => current;
/** Must be set before anything of the oasis is built. */
export function setEra(e: Era): void {
  current = e;
}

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

/** Where one was when the time was changed. */
export interface Back {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  travel: 'walk' | 'fly';
  clock: 'now' | 'day' | 'night' | 'hour';
  hour: number;
}

/** Remembers the choice and loads the page again in that time; `back`: where to go on. */
export function chooseEra(e: Era, back: Back | null): void {
  try {
    window.localStorage.setItem(ERA_KEY, e);
  } catch {
    /* storage unavailable: the address carries the choice instead */
  }
  try {
    if (back) window.sessionStorage.setItem(BACK_KEY, JSON.stringify(back));
    else window.sessionStorage.removeItem(BACK_KEY);
  } catch {
    /* one begins at the opening screen again */
  }
  const url = new URL(window.location.href);
  url.searchParams.set('era', e);
  window.location.replace(url.toString());
}

/** Reads and forgets where one was. */
export function takeBack(): Back | null {
  try {
    const raw = window.sessionStorage.getItem(BACK_KEY);
    window.sessionStorage.removeItem(BACK_KEY);
    if (!raw) return null;
    const b = JSON.parse(raw) as Back;
    if (![b.x, b.y, b.z, b.yaw, b.pitch, b.hour].every((v) => typeof v === 'number' && isFinite(v))) return null;
    if (b.travel !== 'walk' && b.travel !== 'fly') return null;
    return b;
  } catch {
    return null;
  }
}
