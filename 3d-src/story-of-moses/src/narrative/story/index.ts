import type { Chapter } from './common';
import { MADYAN_CHAPTERS } from './madyan';
import { PEACE, RAISED_MOUNTAIN, THE_APPOINTMENT, THE_CALF, THE_FIRE } from './mount';
import { EGYPT_CHAPTERS } from './pharaoh';
import { SEA_CHAPTERS, TWO_SEAS_CHAPTER } from './sea';
import { QARUN, THE_COW, THE_HOLY_LAND, TWELVE_SPRINGS } from './wild';
import { YOUTH_CHAPTERS } from './youth';

export const STORY: readonly Chapter[] = [...YOUTH_CHAPTERS, ...MADYAN_CHAPTERS, THE_FIRE, ...EGYPT_CHAPTERS, ...SEA_CHAPTERS, TWELVE_SPRINGS, THE_APPOINTMENT, THE_CALF, RAISED_MOUNTAIN, THE_HOLY_LAND, THE_COW, QARUN, TWO_SEAS_CHAPTER, PEACE];
