import * as THREE from 'three';
import type { FrameContext, IPursuers, PursuerFormation } from '../../core/types';
import { PASSAGE_HALF_WIDTH, PASSAGE_LENGTH, pursuerRoute, toS } from '../layout';
import { type SeaState, seaClose, seaOpen } from '../seaMath';
import { createParticleMaterial, createParticleUniforms, createSeedGeometry, type ParticleUniforms } from '../effects/particleMaterial';
import { animalModel, type Model } from '../../figures/Company';
import { horseWithRider } from '../../figures/loads';
import { PERSON, UNDYED } from '../../figures/people';
import { type Cast, type FormationSpec, Travellers } from './Travellers';

export interface PursuersOptions extends Cast {
  people: readonly Model[];
  getSeaState: () => Readonly<SeaState>;
}

/** Bays, browns and chestnuts. */
const HORSES = [0xffffff, 0xd9b494, 0xf3dcc4, 0xb58f74];
const EMITTERS = 12;

const DUST_PARS = /* glsl */ `
  uniform vec3 uEmitters[${EMITTERS}];
  uniform float uEmitterCount;
  uniform float uDust;
`;
const DUST_BODY = /* glsl */ `
  float idx = floor(aSeed.x * uEmitterCount);
  vec3 base = uEmitters[0];
  for (int i = 1; i < ${EMITTERS}; i++) { if (float(i) == idx) base = uEmitters[i]; }
  float life = mix(3.0, 6.0, aSeed.w);
  float age = fract(uTime / life + aSeed.z);
  float tsec = age * life;
  vec2 dir = normalize(vec2(aSeed.y - 0.5, aSeed.w - 0.5) + 0.001);
  pos = base + vec3(dir.x * (2.0 + tsec * 2.5), 0.4 + tsec * mix(0.8, 2.2, aSeed.y), dir.y * (2.0 + tsec * 2.5));
  pos.xz += uWind.xy * tsec * 2.0;
  sizeM = mix(3.0, 8.0, aSeed.y) * (0.5 + age * 1.5);
  ageOut = age;
  alpha = sin(3.14159 * age) * 0.16 * uDust * step(idx, uEmitterCount - 0.5);
  color = vec3(0.62, 0.52, 0.4) * (luminance3(uAmbientSky) * 0.7 + luminance3(uLightColor) * 0.2 + 0.03);
`;

/**
 * Pharaoh's pursuing forces (26:53–60, 10:90, 20:78), shown from a distance
 * as foot soldiers, riders and carts under a cloud of dust. Their numbers, formation, equipment and
 * appearance are ARTISTIC; the Quran gives none of these details. When the
 * waters close over them they are simply covered (no graphic depiction).
 */
export class Pursuers implements IPursuers {
  readonly object = new THREE.Group();
  private readonly t: Travellers;
  private _formation: PursuerFormation = 'hidden';
  private readonly specs: Record<Exclude<PursuerFormation, 'hidden'>, FormationSpec>;
  private readonly dust: THREE.Points;
  private readonly dustMaterial: THREE.ShaderMaterial;
  private readonly pu: ParticleUniforms = createParticleUniforms();
  private readonly dustU = {
    uEmitters: { value: Array.from({ length: EMITTERS }, () => new THREE.Vector3()) },
    uEmitterCount: { value: 0 },
    uDust: { value: 0 },
  };

  constructor(opts: PursuersOptions) {
    this.object.name = 'Pursuers';
    const { quality } = opts;
    const fine = quality.level === 'high' ? 1.35 : quality.level === 'medium' ? 1.7 : 2.3;
    const horse = PERSON.soldier + 1;
    const models = [...opts.people, animalModel('horse', fine, 2.4), horseWithRider(fine)];
    this.t = new Travellers(
      opts,
      pursuerRoute(20),
      models,
      horse,
      [
        { model: PERSON.soldier, weight: 0.52, tints: UNDYED, scale: [0.97, 1.07], pace: 0.62 },
        { model: horse + 1, weight: 0.4, tints: HORSES, scale: [0.95, 1.05] },
        { model: 'cart', weight: 0.08, tints: HORSES, scale: [1, 1], pace: 1.06 },
      ],
      quality.pursuerCount,
      9001,
      'pursuers',
    );
    this.object.add(this.t.group);
    const getSea = opts.getSeaState;
    this.t.coverTest = (_x: number, z: number) => {
      const s = toS(z);
      if (s <= 2 || s >= PASSAGE_LENGTH) return false;
      const st = getSea();
      return seaClose(s, st) > 0.32 || (seaOpen(s, st) < 0.5 && st.closeFront > 0);
    };

    const route = this.t.route;
    const U0 = route.project(0, 0);
    const lane = 2 * (PASSAGE_HALF_WIDTH - 6);
    this.specs = {
      distant: { mode: 'idle', tail: 0, head: 70, width: () => 60, face: { x: 0, z: 0 } },
      approaching: { mode: 'flow', tail: 40, head: U0 - 140, width: () => 40, speed: 4.6 },
      atShore: { mode: 'idle', tail: U0 - 190, head: U0 - 12, width: () => 90, face: { x: 0, z: -600 } },
      entering: { mode: 'flow', tail: U0 - 120, head: U0 + 520, width: (u) => (u < U0 ? 60 : lane), speed: 5 },
      inPassage: { mode: 'flow', tail: U0 + 420, head: U0 + 1120, width: () => lane, speed: 5 },
    };

    this.dustMaterial = createParticleMaterial(opts.shared, this.pu, {
      name: 'Dust',
      vertexPars: DUST_PARS,
      vertexBody: DUST_BODY,
      shape: 'mist',
      extraUniforms: this.dustU,
    });
    this.dust = new THREE.Points(createSeedGeometry(Math.round(1400 * opts.quality.particleScale) + 100, 4242), this.dustMaterial);
    this.dust.frustumCulled = false;
    this.dust.renderOrder = 33;
    this.dust.name = 'Dust';
    this.object.add(this.dust);
  }

  get formation(): PursuerFormation {
    return this._formation;
  }

  get pickables(): THREE.Object3D[] {
    return this.t.meshes;
  }

  get visibleFraction(): number {
    return this.t.visibleFraction;
  }

  get movingFraction(): number {
    return this.t.movingFraction;
  }

  setFormation(f: PursuerFormation, instant = false): void {
    this._formation = f;
    this.t.applyFormation(f === 'hidden' ? { mode: 'hidden' } : this.specs[f], instant);
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return this.t.focus(out);
  }

  /** Copies particle sizing from the effects system (pixel scale). */
  setViewport(pxScale: number, maxPx: number, width = 1280, height = 800): void {
    this.pu.uPxScale.value = pxScale;
    this.pu.uMaxPx.value = maxPx;
    this.pu.uViewport.value.set(width, height);
  }

  update(ctx: FrameContext): void {
    this.t.update(ctx.dt, ctx.time, ctx.camera);
    const n = this.t.sampleMoving(this.dustU.uEmitters.value);
    this.dustU.uEmitterCount.value = n;
    const onLand = this._formation === 'approaching' || this._formation === 'atShore' || this._formation === 'entering' || this._formation === 'distant';
    const target = n > 0 && onLand ? Math.min(1, this.t.movingFraction * 2.5 + 0.15) : 0;
    this.dustU.uDust.value += (target - this.dustU.uDust.value) * Math.min(1, ctx.dt * 1.5);
    this.dust.visible = this.dustU.uDust.value > 0.01;
  }

  dispose(): void {
    this.t.dispose();
    this.dust.geometry.dispose();
    this.dustMaterial.dispose();
    this.object.removeFromParent();
  }
}
