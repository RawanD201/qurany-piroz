import type { ChapterId } from '../../core/types';
import type { SceneMaker } from '../Scene';
import { fourBirds, theGuests, thePleading } from './hills';
import { hisFather, theBreaking, theFire, theHeavens, theIdols, theKing, theLeaving, theQuestion } from './people';
import { barrenValley, peace, theCall, theHouse, theSacrifice } from './valley';

/** The scene of each chapter. */
export const SCENES: Record<ChapterId, SceneMaker> = {
  'the-heavens': theHeavens,
  'his-father': hisFather,
  'the-idols': theIdols,
  'the-breaking': theBreaking,
  'the-question': theQuestion,
  'the-fire': theFire,
  'the-king': theKing,
  'the-leaving': theLeaving,
  'four-birds': fourBirds,
  'barren-valley': barrenValley,
  'the-sacrifice': theSacrifice,
  'the-guests': theGuests,
  'the-pleading': thePleading,
  'the-house': theHouse,
  'the-call': theCall,
  peace,
};
