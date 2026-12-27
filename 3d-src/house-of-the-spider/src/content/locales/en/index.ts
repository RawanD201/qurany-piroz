import type { LocaleBundle } from '../../i18n';
import { chaptersEn } from './chapters';
import { hotspotsEn } from './hotspots';
import { uiEn } from './ui';

export const en: LocaleBundle = {
  code: 'en',
  name: 'English',
  dir: 'ltr',
  digits: 'latn',
  translationId: 'en.pickthall',
  ui: uiEn,
  chapters: chaptersEn,
  hotspots: hotspotsEn,
  viewpoints: {
    front: 'In front of the web',
    hub: 'Close to the hub',
    edge: 'From above, along the web',
    anchor: 'Where it is tied to the post',
    below: 'From below, against the sky',
    retreat: 'Her retreat, the curled leaf',
    garden: 'The corner of the garden',
    home: 'The house across the garden',
  },
  classifications: {
    quran: { label: 'From the Quran', description: 'Stated in the Quran — see the verse references (29:41 unless another verse is cited).' },
    interpretation: {
      label: 'Interpretation',
      description: 'An explanation of the verse, or a commentator’s reading of it — including the Hevi commentary on 29:41; not stated in the verse itself.',
    },
    science: {
      label: 'Biology',
      description: 'An observation of spiders and silk from biology, true of the species named. The verse is not claimed to state it.',
    },
    artistic: { label: 'Visual reconstruction', description: 'Created for this simulation; not a Quranic detail or an established fact.' },
  },
  commentary: {
    // The Hevi footnote on 29:41, translated from the Central Kurdish for this experience.
    paragraphs: [
      'Those who take protectors for themselves instead of God are like the female spider who makes her house the means of her protection, though it is the frailest of houses — like Israel, which has made America its backer, though before the power of the Quran it is the frailest of backers, provided that Muslims seek the truth by evidence, so that they are rightly guided.',
      'A home whose members are far from God takes on the traits of the spider; so it becomes a spider’s house, which is the frailest of houses — unlike the homes full of affection and love of the prophetic households (the believers who truly follow the prophets). Not only its weak threads, which the wind plays with, but in meaning too, because it is founded on self-interest and materialism: as soon as the interest is gone, the worst relationship begins, and true love is lost in it. The female spider welcomes the male affectionately only when she needs to be fertilised; after that she thinks of destroying him. This process is called spider cannibalism. It is an example of the self-seeking and ‘unrighteous’ women who marry a man for wealth — a villa, a latest-model car… — and, once she has reached his wealth, either takes him to court or makes his life a hell — as if killing him continually — by putting him under her control; because here the female is dominant and has the say, not the male, contrary to (“Men are in charge of women…”, 4:34). After fertilisation the female spider has no more use for the male; she sets upon him until she eats him, and sometimes he flees and she stays alone with the young. The little ones — her young — are calm and quiet until they gain strength and ability; then, since the father has fled for fear of their mother, they tear apart their aged mother alive — this process is known as matriphagy (‘mother-eating’) —; like grown sons and daughters who force their parents into an old people’s home! So, surely, society is not built on spider-like houses, for they never make a strong society; rather, they unravel every beautiful bond between people.',
    ],
  },
};
