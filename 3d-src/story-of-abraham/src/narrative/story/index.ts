import type { Chapter } from './common';
import { HOUSE_CHAPTERS } from './house';
import { LAND_CHAPTERS } from './land';
import { PEOPLE_CHAPTERS } from './people';

export const STORY: readonly Chapter[] = [...PEOPLE_CHAPTERS, ...LAND_CHAPTERS, ...HOUSE_CHAPTERS];
