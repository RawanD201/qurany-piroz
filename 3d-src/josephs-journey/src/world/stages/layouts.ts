/** Every stage's layout (pure data), by id. */
import type { StageId } from '../../core/types';
import type { StageLayout } from '../../narrative/blocking';
import { HOMELAND_LAYOUT } from './homeland/layout';
import { WELL_LAYOUT } from './well/layout';
import { ROAD_LAYOUT } from './road/layout';
import { HOUSEHOLD_LAYOUT } from './household/layout';
import { PRISON_LAYOUT } from './prison/layout';
import { COURT_LAYOUT } from './court/layout';
import { DREAM_LAYOUT } from './dream/layout';
import { STORE_LAYOUT } from './storehouses/layout';
import { MARKET_LAYOUT } from './market/layout';
import { REUNION_LAYOUT } from './reunion/layout';

export const LAYOUTS: Readonly<Record<StageId, StageLayout>> = {
  homeland: HOMELAND_LAYOUT,
  well: WELL_LAYOUT,
  road: ROAD_LAYOUT,
  household: HOUSEHOLD_LAYOUT,
  prison: PRISON_LAYOUT,
  court: COURT_LAYOUT,
  dream: DREAM_LAYOUT,
  storehouses: STORE_LAYOUT,
  market: MARKET_LAYOUT,
  reunion: REUNION_LAYOUT,
};

export const STAGE_IDS: readonly StageId[] = Object.keys(LAYOUTS) as StageId[];
