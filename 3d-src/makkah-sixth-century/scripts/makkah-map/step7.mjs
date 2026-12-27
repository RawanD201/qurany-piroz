import fs from 'node:fs'; const nx=827,ny=593;const G=fs.readFileSync('rock2.bin'),R=fs.readFileSync('road2.bin');const F=JSON.parse(fs.readFileSync('final.json'));const KX=1523,KY=1335,SC=.6;
const rle=(m)=>{const rows=[];for(let j=0;j<ny;j++){let v=0,n=0;const runs=[];for(let i=0;i<nx;i++){if((m[j*nx+i]?1:0)!==v){runs.push(n.toString(36));n=0;v^=1;}n++;}rows.push(v?[...runs,n.toString(36)].join(' '):runs.join(' '));}
 // a row like the one above is written as '='
 return rows.map((r,i)=>i&&rows[i-1]===r?'=':r).join('|');};
const f1=(v)=>String(Math.round(v*10)/10);const P=(x,y)=>[(y-KY)*SC,-(x-KX)*SC];
const kinds={h:'h',r:'r',p:'p',t:'t',u:'u'};
const lines=F.items.map(o=>{let rot=Math.PI/2-o.ang;rot=Math.atan2(Math.sin(rot),Math.cos(rot));return [kinds[o.k],f1(o.x),f1(o.z),f1(Math.max(4,o.w*SC)),f1(Math.max(3.4,o.h*SC)),String(Math.round(rot*100)/100),o.notch?o.notch.join(''):'',o.id??(o.fr>.6?'*':'')].join(',').replace(/,+$/,'');});
const walls=F.walls.map(w=>w.map(([x,y])=>P(x,y).map(f1).join(',')).join(' '));const cem=F.cem.map(w=>w.map(([x,y])=>P(x,y).map(f1).join(',')).join(' '));
const trees=F.trees.map(([x,y,n])=>[...P(x,y).map(f1),n>45?2:1].join(','));
const src=`/**
 * Makkah around 600 CE, traced from the map "نەخشەی شاری مەککە لە ساڵی ٦٠٠ی زایینیدا"
 * by Binimad Al-Ateeqi (Kurdish edition: Aland Kawa Ali). The cartographer worked
 * from early histories of the city (al-Azraqi, al-Fakihi, az-Zubayri, Ibn Habib,
 * al-Fasi) and from visits to the place. One pixel of the original is 0.6 m here.
 * Read off by script: mountains and lanes as rows of cells, then every house, tent
 * and yard wall with its place, size and direction. Houses hidden under the map's
 * labels were filled in after their neighbours. Do not edit by hand.
 */

/** Cells of the rows below: ${nx} from south to north, ${ny} from west to east. */
export const MAP_CELLS = { size: ${4*SC}, alongs: ${nx}, acrosses: ${ny}, south: ${f1((KX)*SC)}, west: ${f1(-KY*SC)} } as const;
/** Bare rock. Run lengths in base 36, open ground first; "=" repeats the row before it. */
export const ROCK_ROWS = '${rle(G)}';
/** Lanes, open places and dry stream beds, trodden smooth. */
export const LANE_ROWS = '${rle(R)}';
/** kind (h house, r round house, p pale round house, t black tent, u light tent), x, z, width, depth, turn, notch (corner, share of width and of depth in tenths), name. */
export const HOUSE_ROWS = '${lines.join('|')}';
/** Yard walls: x,z of their corners. */
export const WALL_ROWS = '${walls.join('|')}';
/** The wall around the graves of al-Hajun. */
export const CEMETERY_ROWS = '${cem.join('|')}';
/** Trees: x, z, size. */
export const TREE_ROWS = '${trees.join('|')}';
`;
fs.writeFileSync('../sims/night-journey-al-isra/src/world/makkahMap.ts',src);console.log(src.length,F.items.length,lines.slice(0,4),trees.length);
