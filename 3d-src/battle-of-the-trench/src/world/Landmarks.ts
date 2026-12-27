/**
 * Inspectable places that are part of the land rather than a single mesh:
 * Mount Uhud on the horizon, the lava fields, the palm groves — and two
 * information points for the verse "We sent against them a great wind and
 * hosts ye could not see" (33:9).
 *
 * The unseen hosts are NOT depicted (the verse says they were not seen): the
 * marker in the sky above the confederate camps only opens the information
 * panel with the text and the commentators' views.
 */
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, SphereGeometry, type BufferGeometry } from 'three';
import type { FrameContext, Interactable, SceneModule } from '../core/types';
import { GHATAFAN_CAMP, GROVES, QURAYSH_CAMP, SPOTS, UHUD } from './layout';
import { terrainHeight } from './terrainHeight';

export class Landmarks implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  private readonly mat = new MeshBasicMaterial({ visible: false });
  private readonly geometries: BufferGeometry[] = [];

  constructor() {
    this.object.name = 'landmarks';
    const box = new BoxGeometry(1, 1, 1);
    const sphere = new SphereGeometry(1, 12, 8);
    this.geometries.push(box, sphere);
    const proxy = (geo: BufferGeometry, x: number, y: number, z: number, sx: number, sy: number, sz: number): Mesh => {
      const m = new Mesh(geo, this.mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.updateMatrixWorld();
      this.object.add(m);
      return m;
    };

    const [ux, uz] = UHUD.center;
    this.interactables.push({
      id: 'uhud',
      targets: [proxy(box, ux, UHUD.height * 0.4, uz, UHUD.halfLength * 1.6, UHUD.height * 0.9, UHUD.halfDepth * 1.4)],
      maxDistance: 4000,
      isAvailable: () => true,
      anchor: (out) => {
        out.set(SPOTS.uhud[0], terrainHeight(SPOTS.uhud[0], SPOTS.uhud[1]) + 60, SPOTS.uhud[1]);
        return true;
      },
    });

    const lava = [SPOTS.harraEast, SPOTS.harraWest].map(([x, z]) => proxy(box, x, terrainHeight(x, z) + 2, z, 160, 6, 700));
    this.interactables.push({
      id: 'lava-fields',
      targets: lava,
      maxDistance: 600,
      isAvailable: () => true,
      anchor: (out) => {
        const [x, z] = SPOTS.harraWest;
        out.set(x, terrainHeight(x, z) + 6, z);
        return true;
      },
    });

    const groves = GROVES.slice(0, 4).map((g) => proxy(box, g.c[0], terrainHeight(g.c[0], g.c[1]) + 5, g.c[1], g.rx * 1.4, 10, g.rz * 1.4));
    this.interactables.push({
      id: 'palm-groves',
      targets: groves,
      maxDistance: 500,
      isAvailable: () => true,
      anchor: (out) => {
        const x = 300;
        const z = 520;
        out.set(x, terrainHeight(x, z) + 11, z);
        return true;
      },
    });

    // An information point in the air between the camps, only while the wind blows.
    const mx = (QURAYSH_CAMP.center[0] + GHATAFAN_CAMP.center[0]) / 2;
    const mz = (QURAYSH_CAMP.center[1] + GHATAFAN_CAMP.center[1]) / 2;
    const hostsProxy = proxy(sphere, mx, terrainHeight(mx, mz) + 70, mz, 60, 30, 60);
    this.interactables.push({
      id: 'unseen-hosts',
      targets: [hostsProxy],
      maxDistance: 1400,
      isAvailable: (env) => env.wind > 0.3,
      anchor: (out) => {
        out.set(mx, terrainHeight(mx, mz) + 70, mz);
        return true;
      },
    });
    this.interactables.push({
      id: 'the-wind',
      targets: [],
      maxDistance: 1400,
      isAvailable: (env) => env.wind > 0.25,
      anchor: (out) => {
        const [x, z] = QURAYSH_CAMP.center;
        out.set(x + 60, terrainHeight(x, z) + 45, z + 120);
        return true;
      },
    });
  }

  update(_ctx: FrameContext): void {
    // Static.
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.mat.dispose();
    this.object.clear();
  }
}
