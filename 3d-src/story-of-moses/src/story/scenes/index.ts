import type { ChapterId } from '../../core/types';
import type { SceneMaker } from '../Scene';
import { waterOfMadyan, yearsInMadyan } from './madyan';
import { peace, raisedMountain, theAppointment, theCalf, theFire } from './mount';
import { beforePharaoh, theDeparture, theMagicians, theSigns } from './pharaoh';
import { theCrossing, theSeaOpens, theWatersClose, twoHosts, twoSeas } from './sea';
import { qarun, theCow, theHolyLand, twelveSprings } from './wild';
import { theFlight, thePalace, theRiver } from './youth';

export const SCENES: Partial<Record<ChapterId, SceneMaker>> = {
  'water-of-madyan': waterOfMadyan,
  'years-in-madyan': yearsInMadyan,
  'the-fire': theFire,
  'the-appointment': theAppointment,
  'the-calf': theCalf,
  'raised-mountain': raisedMountain,
  'the-river': theRiver,
  'the-palace': thePalace,
  'the-flight': theFlight,
  'before-pharaoh': beforePharaoh,
  'the-magicians': theMagicians,
  'the-signs': theSigns,
  'the-departure': theDeparture,
  'two-hosts': twoHosts,
  'the-sea-opens': theSeaOpens,
  'the-crossing': theCrossing,
  'the-waters-close': theWatersClose,
  'two-seas': twoSeas,
  'twelve-springs': twelveSprings,
  'the-holy-land': theHolyLand,
  'the-cow': theCow,
  qarun,
  peace,
};
