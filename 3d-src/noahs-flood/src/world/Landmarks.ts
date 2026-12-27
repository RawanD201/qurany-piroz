/**
 * Invisible pick proxies for large landmarks that are part of the terrain:
 * the mountain standing in for al-Judi and the son's hill.
 */
import { ConeGeometry, Group, Mesh, MeshBasicMaterial, type Vector3 } from 'three';
import type { EnvState, Interactable } from '../core/types';
import { OBJECT_AVAILABILITY } from '../content/objects';
import { JUDI, SON_HILL } from './layout';
import { terrainHeight } from './terrainHeight';

export class Landmarks {
  readonly object = new Group();
  readonly interactables: Interactable[];
  private readonly material = new MeshBasicMaterial();
  private readonly geometries: ConeGeometry[] = [];

  constructor() {
    this.object.name = 'landmarks';

    const judiGeo = new ConeGeometry(JUDI.radius * 0.62, JUDI.peakY + 40, 12, 1, true);
    this.geometries.push(judiGeo);
    const judi = new Mesh(judiGeo, this.material);
    judi.visible = false;
    judi.position.set(JUDI.peak[0], (JUDI.peakY + 40) / 2 - 10, JUDI.peak[1]);

    const hillGeo = new ConeGeometry(SON_HILL.radius * 0.8, SON_HILL.peakY, 10, 1, true);
    this.geometries.push(hillGeo);
    const hill = new Mesh(hillGeo, this.material);
    hill.visible = false;
    hill.position.set(SON_HILL.center[0], SON_HILL.peakY / 2, SON_HILL.center[1]);

    this.object.add(judi, hill);

    this.interactables = [
      {
        id: 'mount-judi',
        targets: [judi],
        maxDistance: 3000,
        isAvailable: OBJECT_AVAILABILITY['mount-judi'],
        anchor(out: Vector3, env: Readonly<EnvState>): boolean {
          // Above the ledge where the ark rests, once the flood has passed; otherwise near the summit.
          if (env.arkPath > 0.95) out.set(JUDI.ledge.center[0], JUDI.ledge.y + 26, JUDI.ledge.center[1] - 30);
          else out.set(JUDI.peak[0], terrainHeight(JUDI.peak[0], JUDI.peak[1]) + 18, JUDI.peak[1]);
          return true;
        },
      },
      {
        id: 'son-hill',
        targets: [hill],
        maxDistance: 1200,
        isAvailable: OBJECT_AVAILABILITY['son-hill'],
        anchor(out: Vector3, env: Readonly<EnvState>): boolean {
          const top = terrainHeight(SON_HILL.standPoint[0], SON_HILL.standPoint[1]);
          out.set(SON_HILL.standPoint[0], Math.max(top, env.waterLevel) + 6, SON_HILL.standPoint[1]);
          return true;
        },
      },
    ];
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
  }
}
