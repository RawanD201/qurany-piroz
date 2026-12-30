/**
 * What the texts say instead when the oasis is shown after the Prophet's arrival, about
 * 630 CE (core/era.ts). Whatever is not here stays as in ui.ts and places.ts.
 */
export const later = {
  ui: {
    documentTitle: 'Madinah, about 630 CE: the oasis and its sky',
    lead: 'Walk or fly through Madinah some years after the Prophet came, about 630 CE. The clans still live apart among their palm gardens, but emigrants from Makkah have built around the mosque, there is a new market, al-Baqiʿ has become the cemetery, and the trench runs past Mount Salʿ. The sky above it is real: sun, moon and stars stand where they stand over Madinah at this moment.',
    walkHint: 'Begin beside the ground of the Prophet’s Mosque',
    depiction: 'The people are nobody in particular and have no faces. The Prophet and his Companions are not shown. The Prophet’s Mosque is not drawn either: its ground is left open.',
    canvas: 'Map of Madinah about 630 CE, north at the top',
    skyNote: 'Calculated for the Prophet’s Mosque (24.4672° N, 39.6111° E) in Madinah time. It is the sky of today, not that of the year 630.',
    purpose: 'A free walk and flight through Madinah after the Prophet’s arrival, about 630 CE. It is an artistic reconstruction for learning. No map or picture of the oasis from that century is known, and nobody knows exactly what its houses looked like. You can also see the same oasis as it was before he came.',
    sure: 'Every place says how sure its position is. Mountains, the great valleys, Quba and a few wells are known. Most clans are right to a few hundred metres, and the scholars’ maps differ. The quarter of Banu Qaynuqaʿ, the older markets and some towers are uncertain. The trench ran from Ratij past Dhubab to the land of Banu Salima, as al-Waqidi relates, but its exact line, its width and its crossings are not known. How the lanes ran and where each house, garden, field and grave lay is invented.',
    building: 'Houses were low, of mud brick on stone, roofed with palm trunks and fronds, many around a yard. What set the oasis apart were its tower-houses (atam), in which a clan was safe. Their look follows descriptions in al-Samhudi and the ruin of the fort of Kaʿb ibn al-Ashraf. No mosque is drawn, neither the Prophet’s Mosque with the rooms of his family nor the mosques of Quba and the other quarters. Where the Prophet’s Mosque stood, the ground is left open.',
    people: 'The people stand for nobody by name. They have no faces and wear undyed cloth. The Prophet, his family and his Companions are not shown. Nobody is shown at worship, and weapons are left out. You can turn people off in the settings.',
    texts: 'The short notes come from the hadith collections, from Ibn Ishaq’s biography in the edition of Ibn Hisham, from al-Waqidi’s book of the campaigns, and from the histories of Madinah by Ibn Shabba and al-Samhudi. Quran verses and hadiths are named with their numbers and told by their meaning.',
  },
  places: {
    mirbad: ['The ground of the Prophet’s Mosque', 'The Prophet’s Mosque stood here in this time, with the rooms of his family beside it. Both are left out on purpose, and only their open ground is shown. Before it was built, the palms were cut, the old graves moved and the ruins levelled (Sahih al-Bukhari 428).'],
    baqi: ['al-Baqiʿ', 'The cemetery of Madinah. The Prophet himself set a stone at the head of the grave of ʿUthman ibn Mazʿun (Sunan Abi Dawud 3206). The graves here bear no names, and where each one lies is invented.'],
    malik: ['Banu Malik ibn al-Najjar', 'A clan of the Khazraj, in the middle of the oasis. The mosque and the rooms of the Prophet stood on their land, and emigrants from Makkah built their houses around them. Where each of these houses stood is invented.'],
    zurayq: ['Banu Zurayq', 'A clan of the Khazraj. A horse race ran from Thaniyyat al-Wadaʿ to their mosque (Sahih al-Bukhari 420), which is not drawn here.'],
    ratij: ['Ratij', 'A settlement named after its tower, beside Banu ʿAbd al-Ashhal. The trench of 627 CE began here, as al-Waqidi relates.'],
    shaykhayn: ['al-Shaykhan', 'Two towers on the way to Uhud. Early histories relate that the Prophet spent the night here before that battle. One report has the trench of 627 CE begin here, but it is drawn from Ratij on, as al-Waqidi relates.'],
    nadir: ['The land of Banu al-Nadir', 'The Jewish tribe that lived here left in 625 CE, as Surat al-Hashr (59) tells. The Quran says that they ruined their own houses (59:2), and al-Waqidi relates that they took the timber with them. Their towers and palm gardens remained.'],
    qurayza: ['The land of Banu Qurayza', 'A Jewish tribe farmed this land along the valley of Mahzur, with strong towers at the edge of the lava. After the battle of the trench in 627 CE it passed to the Muslims (Quran 33:26, 33:27).'],
    qaynuqa: ['The quarter of Banu Qaynuqaʿ', 'A Jewish tribe of goldsmiths and traders lived here. They had to leave Madinah (Sahih al-Bukhari 4028). Where they lived is disputed: al-Samhudi puts them beside the bridge over Buthan, toward the upper part of the oasis.'],
    quba: ['Quba, Banu ʿAmr ibn ʿAwf', 'A village of the Aws. When the Prophet came, he stayed here for more than ten nights and founded a mosque (Sahih al-Bukhari 3906). He used to come to it every Saturday, on foot or riding (Sahih al-Bukhari 1193). The mosque is not drawn here.'],
    'suq-qaynuqa': ['The market of Banu Qaynuqaʿ', 'Before Islam the greatest market of the oasis. ʿAbd al-Rahman ibn ʿAwf began to trade here soon after the Hijrah (Sahih al-Bukhari 2048). It is shown smaller, because the Muslims now have a market of their own.'],
    sal: ['Jabal Salʿ', 'The hill north-west of the middle of the oasis. Anas relates that no house stood between it and the mosque (Sahih al-Bukhari 1014). In 627 CE the Muslims camped before it, behind the trench, which runs past it in the north.'],
    dhubab: ['Dhubab', 'A small dark hill beside Salʿ. Early histories relate that a tent was set up on it for the Prophet while the trench was dug. The trench runs past its northern foot.'],
  },
} as const;
