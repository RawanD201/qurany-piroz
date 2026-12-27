import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account, in the narrator's own words. Every line
 * is labelled: 'quran' lines report what the cited verses say (text in double
 * quotation marks is quoted verbatim from Pickthall's translation of the cited
 * verse); 'interpretation' lines explain or reflect on the passage;
 * 'artistic' lines describe what was reconstructed for this experience.
 * No dialogue is invented for anyone, and no one is named beyond the Quran.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-settlement': {
    title: 'The settlement of ʿĀd',
    subtitle: 'A people confident in their strength',
    narration: [
      { kind: 'quran', text: 'The Quran tells of ʿĀd, a people to whom God sent “their brother, Hud” (7:65).' },
      {
        kind: 'quran',
        text: 'Hud reminded them that God had aided them with “cattle and sons” and “gardens and watersprings”, and asked why they built “on every high place a monument” and sought “strongholds, that haply ye may last for ever” (26:128–134).',
      },
      { kind: 'quran', text: 'The Quran says that ʿĀd “were arrogant in the land without right, and they said: Who is mightier than us in power?” (41:15)' },
      {
        kind: 'artistic',
        text: 'The Quran does not describe the settlement’s plan, buildings or location. The walls, tower houses, columned hall and oasis shown here are an artistic reconstruction, not a historical model.',
      },
    ],
  },
  'the-warning': {
    title: 'A warning is rejected',
    subtitle: 'Hud’s message and the people’s reply',
    narration: [
      { kind: 'quran', text: 'Hud warned his people “among the wind-curved sandhills”: “Serve none but Allah. Lo! I fear for you the doom of a tremendous Day.” (46:21)' },
      {
        kind: 'artistic',
        text: 'Hud is not depicted. The crowd in the plaza only suggests a people being addressed; the Quran does not say where or how they heard the message.',
      },
      { kind: 'quran', text: 'He asked no reward, and called them to seek forgiveness from their Lord, who would send them rain in abundance and add “strength to your strength” (11:51–52).' },
      {
        kind: 'quran',
        text: 'They answered: “Hast come to turn us away from our gods? Then bring upon us that wherewith thou threatenest us, if thou art of the truthful.” (46:22)',
      },
      { kind: 'quran', text: 'They said it was all one to them whether he preached or not: “This is but a fable of the men of old, And we shall not be doomed.” (26:136–138)' },
      { kind: 'quran', text: 'Hud replied: “The knowledge is with Allah only. I convey unto you that wherewith I have been sent” (46:23).' },
    ],
  },
  'the-sky-darkens': {
    title: 'The sky darkens',
    subtitle: 'A cloud coming toward their valleys',
    narration: [
      { kind: 'quran', text: 'Then they saw it “as a dense cloud coming toward their valleys” (46:24).' },
      { kind: 'quran', text: 'They said: “Here is a cloud bringing us rain.” (46:24)' },
      { kind: 'quran', text: '“Nay, but it is that which ye did seek to hasten, a wind wherein is painful torment” (46:24).' },
      {
        kind: 'artistic',
        text: 'The Quran does not describe the cloud’s shape, how the storm formed or how fast it came. The fading light and the wall of dust are an artistic visualisation, not a meteorological claim.',
      },
    ],
  },
  'the-wind': {
    title: 'The devastating wind',
    subtitle: 'A raging wind in evil days',
    narration: [
      { kind: 'quran', text: 'God let loose on them “a raging wind in evil days” (41:16) — “a fierce roaring wind” (69:6).' },
      { kind: 'quran', text: '“Destroying all things by commandment of its Lord.” (46:25)' },
      { kind: 'quran', text: 'Adh-Dhariyat calls it “the fatal wind”: “It spared naught that it reached, but made it (all) as dust.” (51:41–42)' },
      {
        kind: 'artistic',
        text: 'The people are not shown during the storm. The Quran gives no wind speed, temperature or other measurement, and none is claimed here.',
      },
    ],
  },
  'seven-nights': {
    title: 'Seven nights and eight days',
    subtitle: 'The wind imposed on them',
    narration: [
      { kind: 'quran', text: 'God “imposed on them” the wind “for seven long nights and eight long days” (69:7).' },
      {
        kind: 'artistic',
        text: 'Here those seven nights and eight days are shortened to under two minutes. The counter marks each day and night; the length is the Quran’s, the images are a reconstruction.',
      },
      { kind: 'quran', text: 'Al-Qamar calls it “a raging wind on a day of constant calamity” (54:19).' },
      { kind: 'quran', text: 'It swept men away “as though they were uprooted trunks of palm-trees” (54:20).' },
      {
        kind: 'artistic',
        text: 'No one is depicted. The uprooted palms, the fallen columns and the drifting sand are an artistic reconstruction of the damage.',
      },
    ],
  },
  'the-aftermath': {
    title: 'The aftermath',
    subtitle: 'Nothing seen but their dwellings',
    narration: [
      { kind: 'quran', text: '“And morning found them so that naught could be seen save their dwellings.” (46:25)' },
      { kind: 'quran', text: 'The Quran says one would have seen them “lying overthrown, as they were hollow trunks of palm-trees” (69:7).' },
      {
        kind: 'interpretation',
        text: 'The comparison describes the people themselves. It is conveyed here only through empty streets and fallen palms, and it is not a description of any archaeological remains.',
      },
      { kind: 'quran', text: '“Canst thou (O Muhammad) see any remnant of them?” (69:8). Hud and those who believed with him were saved by a mercy from God (11:58; 7:72).' },
      {
        kind: 'artistic',
        text: 'These ruins are invented for this experience. They are not a claim about any real site, and no archaeological place is identified with ʿĀd here.',
      },
    ],
  },
  reflection: {
    title: 'Reflection',
    subtitle: 'Strength, vulnerability and accountability',
    narration: [
      { kind: 'quran', text: 'In the Quran’s words: “Could they not see that Allah Who created them, He was mightier than them in power?” (41:15)' },
      {
        kind: 'interpretation',
        text: 'Reflection: the account sets a people’s confidence in their strength and their buildings against the power of their Creator, and shows how little that confidence availed them (46:26).',
      },
      { kind: 'quran', text: '“Lo! herein is indeed a portent, yet most of them are not believers. And lo! thy Lord, He is indeed the Mighty, the Merciful.” (26:139–140)' },
      { kind: 'interpretation', text: 'Reflection: among its themes are arrogance, human vulnerability, accountability before God, and the limits of worldly power.' },
      {
        kind: 'interpretation',
        text: 'This account concerns a specific people described in the Quran. It does not mean that every storm or disaster is a punishment, and it is no basis for judging people affected by disasters today.',
      },
    ],
  },
};
