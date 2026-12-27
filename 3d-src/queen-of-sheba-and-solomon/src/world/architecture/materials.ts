import * as THREE from 'three';
import type { QualityProfile } from '../../core/types';
import { ashlarTextures, floorTextures, friezeTexture, plasterTexture, woodTexture } from '../textures';

/**
 * The palette of both palaces (all artistic): warm limestone, monolithic
 * pillars, polished floors, gilding and bronze in Sheba; pale limestone, cedar
 * and ivory tones in Solomon's court.
 */
export interface Materials {
  shebaStone: THREE.MeshStandardMaterial;
  shebaPaving: THREE.MeshStandardMaterial;
  shebaFloor: THREE.MeshStandardMaterial;
  courtStone: THREE.MeshStandardMaterial;
  courtPaving: THREE.MeshStandardMaterial;
  courtFloor: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  plaster: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  cloth: THREE.MeshStandardMaterial;
  ivory: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  plain: THREE.MeshStandardMaterial;
  ibex: THREE.MeshStandardMaterial;
  palmette: THREE.MeshStandardMaterial;
  /** Every texture created here (disposed by the App). */
  textures: THREE.Texture[];
  /** Materials that should receive the reflection environment. */
  reflective: THREE.MeshStandardMaterial[];
}

export function createMaterials(q: QualityProfile): Materials {
  const big = q.level === 'low' ? 256 : 512;
  const textures: THREE.Texture[] = [];
  const keep = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };
  const shebaAshlar = ashlarTextures(big, 0xd9bf93, 11);
  const courtAshlar = ashlarTextures(big, 0xe6dccb, 23, 7);
  const shebaFloorTex = floorTextures(big, 0xe9dcc3, 0x8a4a2a, 31);
  const courtFloorTex = floorTextures(big, 0xece6da, 0x8f8a7e, 37);
  const shebaPaveTex = floorTextures(big / 2, 0xd2b88f, 0xa48a64, 41);
  const courtPaveTex = floorTextures(big / 2, 0xddd3c0, 0xb8ad98, 43);
  for (const t of [shebaAshlar, courtAshlar, shebaFloorTex, courtFloorTex, shebaPaveTex, courtPaveTex]) {
    keep(t.map);
    keep(t.normalMap);
  }
  const wood = keep(woodTexture(big / 2, 51));
  const plaster = keep(plasterTexture(big / 2, 61));
  const ibex = keep(friezeTexture('ibex', 256, 128));
  const palmette = keep(friezeTexture('palmette', 256, 128));

  const std = (name: string, p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...p });
    m.name = name;
    return m;
  };
  const normalScale = new THREE.Vector2(0.9, 0.9);
  const m: Materials = {
    shebaStone: std('ShebaStone', { map: shebaAshlar.map, normalMap: shebaAshlar.normalMap, normalScale, roughness: 0.86 }),
    shebaPaving: std('ShebaPaving', { map: shebaPaveTex.map, normalMap: shebaPaveTex.normalMap, roughness: 0.8 }),
    shebaFloor: std('ShebaFloor', { map: shebaFloorTex.map, normalMap: shebaFloorTex.normalMap, roughness: 0.22, envMapIntensity: 0.55 }),
    courtStone: std('CourtStone', { map: courtAshlar.map, normalMap: courtAshlar.normalMap, normalScale, roughness: 0.82 }),
    courtPaving: std('CourtPaving', { map: courtPaveTex.map, normalMap: courtPaveTex.normalMap, roughness: 0.78 }),
    courtFloor: std('CourtFloor', { map: courtFloorTex.map, normalMap: courtFloorTex.normalMap, roughness: 0.2, envMapIntensity: 0.55 }),
    wood: std('Cedar', { map: wood, roughness: 0.62 }),
    plaster: std('Plaster', { map: plaster, roughness: 0.92 }),
    gold: std('Gold', { color: 0xd8a84a, metalness: 1, roughness: 0.3, envMapIntensity: 1.1 }),
    bronze: std('Bronze', { color: 0x9a6a3a, metalness: 0.9, roughness: 0.42, envMapIntensity: 0.9 }),
    cloth: std('Cloth', { roughness: 0.95 }),
    ivory: std('Ivory', { color: 0xf0e4c8, roughness: 0.45, envMapIntensity: 0.4 }),
    dark: std('Recess', { color: 0x2a1d14, roughness: 1 }),
    water: std('Water', { color: 0x2c5a62, roughness: 0.06, metalness: 0.1, envMapIntensity: 1 }),
    plain: std('Plain', { roughness: 0.9 }),
    ibex: std('IbexFrieze', { map: ibex, roughness: 0.85 }),
    palmette: std('PalmetteFrieze', { map: palmette, roughness: 0.85 }),
    textures,
    reflective: [],
  };
  m.reflective.push(m.shebaFloor, m.courtFloor, m.gold, m.bronze, m.ivory, m.water);
  return m;
}

export function disposeMaterials(m: Materials): void {
  for (const t of m.textures) t.dispose();
  for (const v of Object.values(m)) if (v instanceof THREE.Material) v.dispose();
}
