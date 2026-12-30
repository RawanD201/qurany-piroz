/**
 * The Meccan trade caravan returning from Syria along the coastal route below
 * the valley ("the caravan was below you (on the coast plain)", 8:42). Loaded
 * camels in a long file with drivers walking beside them; it passes far to the
 * west and continues south toward the coast (historical reports: Abu Sufyan
 * turned it toward the coast and it escaped). Fewer camels are shown than the
 * reports describe; the loads and drivers are an artistic reconstruction.
 * Positions are a pure function of env.caravanPath.
 */
import {
  BoxGeometry,
  Color,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { FrameContext, Interactable, QualityProfile, SceneModule } from '../core/types';
import { mulberry32 } from '../core/math';
import { CARAVAN_ROUTE } from './layout';
import { terrainHeight } from './terrainHeight';
import { GAIT_VERTEX, MOUNT_KINDS } from './animals/builder';
import { buildPerson } from './figures';

export interface CaravanOptions {
  quality: QualityProfile;
}

const SPACING = 4.4;
const tmpM = new Matrix4();
const tmpQ = new Quaternion();
const tmpV = new Vector3();
const tmpS = new Vector3(1, 1, 1);
const UP = new Vector3(0, 1, 0);
const ZERO = new Matrix4().makeScale(0, 0, 0);

export class Caravan implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[];
  private readonly camels: InstancedMesh;
  private readonly people: InstancedMesh;
  private readonly proxy: InstancedMesh;
  private readonly camelFade: InstancedBufferAttribute;
  private readonly camelGait: InstancedBufferAttribute;
  private readonly peopleFade: InstancedBufferAttribute;
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Array<MeshStandardMaterial | MeshBasicMaterial> = [];
  private readonly n: number;
  private readonly nPeople: number;
  private readonly xz: [number, number] = [0, 0];
  private readonly centre = new Vector3();
  private visible = 0;
  private lastPath = 0;

  constructor(opts: CaravanOptions) {
    this.object.name = 'caravan';
    const q = opts.quality;
    this.n = q.level === 'low' ? 28 : q.level === 'medium' ? 40 : 52;
    this.nPeople = Math.ceil(this.n / 4);
    const rand = mulberry32(31);

    const dither = (shader: WebGLProgramParametersWithUniforms) => {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vFade;')
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
if (fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > vFade) discard;`,
        );
    };
    const camelMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    camelMat.customProgramCacheKey = () => 'bd-caravan-camel';
    camelMat.onBeforeCompile = (shader) => {
      shader.defines = { ...(shader.defines ?? {}), PACING: 1 };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aFade;\nattribute float aLeg;\nattribute vec2 aHip;\nattribute vec2 aGait;\nvarying float vFade;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvFade = aFade;\n${GAIT_VERTEX}`);
      dither(shader);
    };
    const personMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93 });
    personMat.customProgramCacheKey = () => 'bd-caravan-person';
    personMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aFade;\nvarying float vFade;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = aFade;');
      dither(shader);
    };
    const proxyMat = new MeshBasicMaterial({ visible: false });
    this.materials.push(camelMat, personMat, proxyMat);

    const camelGeo = MOUNT_KINDS.loadedCamel.build();
    this.camelFade = new InstancedBufferAttribute(new Float32Array(this.n), 1);
    this.camelGait = new InstancedBufferAttribute(new Float32Array(this.n * 2), 2);
    this.camelFade.setUsage(DynamicDrawUsage);
    this.camelGait.setUsage(DynamicDrawUsage);
    camelGeo.setAttribute('aFade', this.camelFade);
    camelGeo.setAttribute('aGait', this.camelGait);
    this.camels = new InstancedMesh(camelGeo, camelMat, this.n);
    const c = new Color();
    for (let i = 0; i < this.n; i++) this.camels.setColorAt(i, c.setHex([0xc9a77f, 0xb8946b, 0xd6bc94, 0xa98460][Math.floor(rand() * 4)]));

    const personGeo = buildPerson(q.level === 'low');
    this.peopleFade = new InstancedBufferAttribute(new Float32Array(this.nPeople), 1);
    this.peopleFade.setUsage(DynamicDrawUsage);
    personGeo.setAttribute('aFade', this.peopleFade);
    this.people = new InstancedMesh(personGeo, personMat, this.nPeople);
    for (let i = 0; i < this.nPeople; i++) this.people.setColorAt(i, c.setHex([0x6b4a36, 0x8a7356, 0x4a3c30, 0xa08a6a][i % 4]));

    const proxyGeo = new BoxGeometry(1.2, 2.4, 2.6);
    proxyGeo.translate(0, 1.2, 0);
    this.proxy = new InstancedMesh(proxyGeo, proxyMat, this.n);
    this.geometries.push(camelGeo, personGeo, proxyGeo);
    for (const m of [this.camels, this.people, this.proxy]) {
      m.instanceMatrix.setUsage(DynamicDrawUsage);
      m.frustumCulled = false;
      m.castShadow = q.shadows && m !== this.proxy;
      this.object.add(m);
    }

    this.interactables = [
      {
        id: 'caravan',
        targets: [this.proxy],
        maxDistance: 2600,
        isAvailable: (env) => env.caravan > 0.2,
        anchor: (out, env) => {
          if (env.caravan < 0.3 || this.visible < 3) return false;
          out.copy(this.centre);
          out.y += 9;
          return true;
        },
      },
    ];
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const path = env.caravanPath;
    const speed = ctx.dt > 0 ? Math.min(3, Math.abs(path - this.lastPath) / ctx.dt) : 0;
    this.lastPath = path;
    const len = CARAVAN_ROUTE.length;
    let cx = 0;
    let cz = 0;
    let cn = 0;
    const show = env.caravan;
    for (let i = 0; i < this.n; i++) {
      const d = path - i * SPACING;
      const vis = show * (d > 0 && d < len ? 1 : 0);
      if (vis < 0.01) {
        this.camels.setMatrixAt(i, ZERO);
        this.proxy.setMatrixAt(i, ZERO);
        this.camelFade.setX(i, 0);
        continue;
      }
      const yaw = CARAVAN_ROUTE.at(d, this.xz);
      const x = this.xz[0];
      const z = this.xz[1];
      tmpQ.setFromAxisAngle(UP, yaw);
      tmpM.compose(tmpV.set(x, terrainHeight(x, z), z), tmpQ, tmpS);
      this.camels.setMatrixAt(i, tmpM);
      this.proxy.setMatrixAt(i, tmpM);
      this.camelFade.setX(i, vis);
      this.camelGait.setXY(i, (d / MOUNT_KINDS.loadedCamel.stride) * Math.PI * 2, Math.min(1, speed) * 0.7);
      cx += x;
      cz += z;
      cn++;
      // A driver walks beside every fourth camel.
      if (i % 4 === 0) {
        const p = i / 4;
        const side = 1.6;
        const px = x + Math.cos(yaw) * side;
        const pz = z - Math.sin(yaw) * side;
        const bob = Math.abs(Math.sin(d * 1.6)) * 0.05 * Math.min(1, speed);
        tmpM.compose(tmpV.set(px, terrainHeight(px, pz) + bob, pz), tmpQ, tmpS);
        this.people.setMatrixAt(p, tmpM);
        this.peopleFade.setX(p, vis);
      }
    }
    for (let p = 0; p < this.nPeople; p++) {
      const d = path - p * 4 * SPACING;
      if (!(show > 0.01 && d > 0 && d < len)) {
        this.people.setMatrixAt(p, ZERO);
        this.peopleFade.setX(p, 0);
      }
    }
    this.visible = cn;
    if (cn) this.centre.set(cx / cn, terrainHeight(cx / cn, cz / cn), cz / cn);
    for (const m of [this.camels, this.people, this.proxy]) m.instanceMatrix.needsUpdate = true;
    this.proxy.computeBoundingSphere();
    this.camelFade.needsUpdate = true;
    this.camelGait.needsUpdate = true;
    this.peopleFade.needsUpdate = true;
  }

  /** Whether a ball in the air would touch a camel or a driver. */
  touches(x: number, y: number, z: number, r: number): boolean {
    if (!this.visible || y - r > terrainHeight(x, z) + 3) return false;
    for (let i = 0; i < this.n; i++) {
      const d = this.lastPath - i * SPACING;
      if (d <= 0 || d >= CARAVAN_ROUTE.length) continue;
      const yaw = CARAVAN_ROUTE.at(d, this.xz);
      const [dx, dz] = [x - this.xz[0], z - this.xz[1]];
      if (Math.abs(dx) + Math.abs(dz) > 8) continue;
      const ahead = dx * Math.sin(yaw) + dz * Math.cos(yaw);
      const aside = dx * Math.cos(yaw) - dz * Math.sin(yaw);
      if (ahead > -1.1 - r && ahead < 2.1 + r && Math.abs(aside) < 0.75 + r) return true;
      if (i % 4 === 0 && Math.hypot(ahead, aside - 1.6) < 0.36 + r) return true;
    }
    return false;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const m of [this.camels, this.people, this.proxy]) m.dispose();
    this.object.clear();
  }
}
