/** Houses drawn as a few merged meshes, with lamplight in some of their openings at night. */
import * as THREE from 'three';
import { type SurfaceKind, createSurface } from '../../build/surfaces';
import type { Obstacle } from '../../controls/solid/solids';
import type { QualityProfile } from '../../core/types';
import { castAsSheet } from '../../gfx/shadowOffset';
import type { XZ } from '../layout';
import { type SharedUniforms, kitUniforms } from '../sharedUniforms';
import { HouseBuilder } from './HouseBuilder';
import { PieceCollector } from './pieces';
import { type Building, type Ground, walled } from './plan';

const FINE_SEEN = 150;

export interface TownOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  ground: Ground;
  at: XZ;
  houses: readonly Building[];
  /** Builds what is not a house. */
  more?: (out: PieceCollector) => void;
  /** Seen only from afar: coarse, without what stands about the houses. */
  distant?: boolean;
}

export class Town {
  readonly object = new THREE.Group();
  readonly smoke: ReadonlyArray<[number, number, number]>;
  /** Everything built, for whoever moves among it. */
  readonly solids: readonly Obstacle[];
  private readonly fine: THREE.Mesh[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly glow = { value: 0 };

  constructor(private readonly o: TownOptions) {
    this.object.name = 'Town';
    const out = new PieceCollector();
    const builder = new HouseBuilder(out, o.ground, o.distant ? 'low' : o.quality.level, o.houses);
    this.smoke = builder.smoke;
    o.more?.(out);
    this.solids = out.solids;
    const mats = new Map<SurfaceKind, THREE.Material>();
    const base = o.ground(o.at.x, o.at.z);
    for (const { kind, tier, geometry } of out.build()) {
      if (o.distant && tier === 'fine') {
        geometry.dispose();
        continue;
      }
      let mat = mats.get(kind);
      if (!mat) mats.set(kind, (mat = this.surface(kind, `position.y - ${base.toFixed(1)}`)));
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.name = `town-${kind}`;
      mesh.castShadow = o.quality.shadows && !o.distant && tier === 'main' && kind !== 'dark' && kind !== 'clay';
      castAsSheet(mesh);
      mesh.receiveShadow = true;
      this.object.add(mesh);
      if (tier === 'fine') this.fine.push(mesh);
    }
  }

  private surface(kind: SurfaceKind, above: string): THREE.Material {
    const m = createSurface(kitUniforms(this.o.shared), kind, {
      above,
      ...(kind === 'dark' && {
        vertexPars: 'attribute float aGlow;\nvarying float vGlow;',
        vertexPosition: 'vGlow = aGlow;',
        fragmentPars: 'varying float vGlow;\nuniform float uLamp;',
        // Lamplight indoors, brightest low down.
        emissive: 'totalEmissiveRadiance += vec3(1.0, 0.5, 0.18) * 1.5 * vGlow * uLamp;',
        uniforms: { uLamp: this.glow },
      }),
    });
    m.customProgramCacheKey = () => `town:${kind}:${above}`;
    this.materials.push(m);
    return m;
  }

  /** Whether a wall stands there. */
  blocked(x: number, z: number): boolean {
    return walled(this.o.houses, x, z);
  }

  update(eye: THREE.Vector3, night: number): void {
    this.glow.value = night;
    for (const m of this.fine) {
      const ball = m.geometry.boundingSphere!;
      m.visible = ball.center.distanceTo(eye) < ball.radius + FINE_SEEN;
    }
  }

  dispose(): void {
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}
