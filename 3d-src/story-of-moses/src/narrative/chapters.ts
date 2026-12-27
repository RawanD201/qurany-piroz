import type { ChapterDefinition } from '../core/types';
import { STORY } from './story';

/**
 * Guided chapters: world state, camera shots, timed events and narration timings. The narration itself
 * lives in the locale bundles; the verses of each chapter are listed here, so that the source
 * can always be opened.
 *
 * What happens is taken from the Quran alone. How it looks (landscapes, buildings, clothes, light
 * where the verses name none) is a picture made for this simulation.
 */
export const CHAPTERS: readonly ChapterDefinition[] = STORY;

/** Index of the chapter in which the sea opens (used by "Replay the sea opening"). */
export const SEA_OPENING_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'the-sea-opens');
