/*
 * Genesis 6:14–16, King James Version (1611; public domain).
 *
 * The Quran does not give the ark's dimensions or design, so the simulation
 * takes the ark's proportions and features from this passage — the only
 * ancient text that describes them. It is always labelled "Bible (Genesis)"
 * in the interface and is never presented as Quranic.
 *
 * Verified verbatim on 2026-10-09 against two independent sources
 * (bible-api.com, translation=kjv; api.getbible.net/v2/kjv); raw responses are
 * kept in scripts/bible-source/.
 */

import type { BibleRef } from '../../core/types';

export type BibleKey = BibleRef;

export const BIBLE_SOURCE = {
  name: 'King James Version (1611)',
  license: 'Public domain',
} as const;

export const GENESIS_KJV: Readonly<Record<BibleKey, string>> = {
  'Genesis 6:14':
    'Make thee an ark of gopher wood; rooms shalt thou make in the ark, and shalt pitch it within and without with pitch.',
  'Genesis 6:15':
    'And this is the fashion which thou shalt make it of: The length of the ark shall be three hundred cubits, the breadth of it fifty cubits, and the height of it thirty cubits.',
  'Genesis 6:16':
    'A window shalt thou make to the ark, and in a cubit shalt thou finish it above; and the door of the ark shalt thou set in the side thereof; with lower, second, and third stories shalt thou make it.',
};

export const BIBLE_KEYS = Object.keys(GENESIS_KJV) as BibleKey[];
