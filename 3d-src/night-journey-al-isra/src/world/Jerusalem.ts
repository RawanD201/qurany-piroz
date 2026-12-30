/**
 * Jerusalem around 620 CE (artistic reconstruction).
 *
 *   - The sanctuary platform: its massive retaining walls (from the time of
 *     Herod) and a broad open surface that stood largely empty and in ruins after
 *     the destruction of 70 CE — see Platform.ts. No mosque building stood there
 *     yet: the Dome of the Rock was completed in 691–692 CE and the first large
 *     al-Aqsa Mosque was built in the early 8th century. Their outlines can be
 *     shown as an orientation aid (Settings), clearly marked as later.
 *   - The walled city to the west: stone houses along narrow streets, a few large
 *     generic churches, the city wall and its towers. Nothing here copies a
 *     specific building.
 */
import { AdditiveBlending, BoxGeometry, CylinderGeometry, DoubleSide, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial } from 'three';
import type { FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { smoothstep } from '../core/math';
import { disposeObject3D } from '../core/dispose';
import type { LampField } from '../gfx/nightLight';
import { GeoBuilder, rgb } from './geo';
import { JERUSALEM, PLATFORM, ROCK, platformToWorld } from './layout';
import { buildPlatform } from './Platform';
import { terrainHeight } from './terrainHeight';
import { JERUSALEM_STYLE } from './town/HouseBuilder';
import { Town } from './town/Town';
import { CHURCHES, jerusalemBuildings } from './town/jerusalemPlan';
import { monuments } from './town/monuments';

export interface JerusalemOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

export class Jerusalem implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  readonly obstacles: Obstacle[] = [];
  /** The same, piece by piece as it is drawn. */
  readonly solids: Obstacle[];
  readonly lampField: LampField;
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly town: Town;
  private readonly later = new Group();
  private readonly laterLineMat: LineBasicMaterial;
  private readonly laterFaceMat: MeshBasicMaterial;
  private laterFade = 0;

  constructor(opts: JerusalemOptions) {
    this.object.name = 'jerusalem';
    const P = PLATFORM;
    const W = platformToWorld;
    const buildings = jerusalemBuildings(opts.quality.level, opts.quality.density);
    this.town = new Town({
      ...opts,
      style: JERUSALEM_STYLE,
      buildings,
      ground: terrainHeight,
      tile: 150,
      extra: (out) => {
        buildPlatform(out, opts.quality, this.obstacles);
        return monuments(out, this.obstacles);
      },
    });
    this.object.add(this.town.object);
    this.solids = this.town.solids;
    const [fx, fz] = W(-380, 0);
    this.lampField = { x: fx, z: fz, half: 640, spots: this.town.spots };
    for (const b of buildings) this.obstacles.push({ kind: 'box', x: b.x, z: b.z, halfX: b.w / 2, halfZ: b.d / 2, yaw: b.rot });
    for (const c of CHURCHES) {
      const [x, z] = W(c.u, c.v);
      this.obstacles.push({ kind: 'box', x, z, halfX: c.halfL + 1, halfZ: c.halfW + 1, yaw: P.yaw });
    }

    // ---------------------------------------- later buildings (outlines only)
    const later = new GeoBuilder();
    const white = rgb(0xffffff);
    {
      const [rx, rz] = W(ROCK.u, ROCK.v);
      const R = 26.9;
      later.cylinder(rx, rz, P.y, P.y + 11, R, R, 8, white, true);
      later.cylinder(rx, rz, P.y + 11, P.y + 20, 11.6, 11.6, 16, white, false);
      later.dome(rx, rz, P.y + 20, 11.6, 14, 16, 5, white);
    }
    {
      const [ax, az] = W(0, 205);
      later.box(ax, az, P.y, P.y + 12, 27, 31, P.yaw, white);
      const [dx, dz] = W(0, 224);
      later.cylinder(dx, dz, P.y + 12, P.y + 16, 6.5, 6.5, 12, white, false);
      later.dome(dx, dz, P.y + 16, 6.5, 6, 12, 3, white);
    }
    const laterGeo = later.build();
    this.laterLineMat = new LineBasicMaterial({ color: 0xa8d8ff, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
    this.laterFaceMat = new MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, toneMapped: false });
    const edges = new LineSegments(new EdgesGeometry(laterGeo, 25), this.laterLineMat);
    const faces = new Mesh(laterGeo, this.laterFaceMat);
    faces.renderOrder = 6;
    edges.renderOrder = 7;
    this.later.add(faces, edges);
    this.later.visible = false;
    this.object.add(this.later);

    // ---------------------------------------------------------- inspectable places
    const proxy = (geo: BoxGeometry | CylinderGeometry, x: number, y: number, z: number, yaw = 0, sx = 1, sz = 1) => {
      const m = new Mesh(geo, this.proxyMat);
      m.position.set(x, y, z);
      m.rotation.y = yaw;
      m.scale.set(sx, 1, sz);
      m.updateMatrixWorld();
      this.object.add(m);
      return m;
    };
    const { halfU: hu, halfV: hv, wall: t } = P;
    const platProxy = proxy(new BoxGeometry(hu * 2 + t * 2, 40, hv * 2 + t * 2), JERUSALEM.x, P.y - 19.9, JERUSALEM.z, P.yaw);
    const [rkx, rkz] = W(ROCK.u, ROCK.v);
    const rockProxy = proxy(new CylinderGeometry(1, 1, 3.2, 16), rkx, P.y + 1.2, rkz, P.yaw, ROCK.rx + 0.6, ROCK.rz + 0.6);
    const [dmx, dmz] = W(ROCK.u, ROCK.v);
    const laterProxyA = proxy(new CylinderGeometry(27, 27, 34, 8), dmx, P.y + 17, dmz);
    const [aqx, aqz] = W(0, 205);
    const laterProxyB = proxy(new BoxGeometry(54, 16, 62), aqx, P.y + 8, aqz, P.yaw);
    const always = () => true;
    this.interactables.push(
      {
        id: 'aqsa',
        targets: [platProxy],
        maxDistance: 2600,
        isAvailable: always,
        anchor: (out) => {
          const [x, z] = W(60, 30);
          out.set(x, P.y + 6, z);
          return true;
        },
      },
      {
        id: 'rock',
        targets: [rockProxy],
        maxDistance: 220,
        isAvailable: (ctx) => !ctx.laterBuildings,
        anchor: (out) => {
          out.set(rkx, P.y + 4.2, rkz);
          return true;
        },
      },
      {
        id: 'later-buildings',
        targets: [laterProxyA, laterProxyB],
        maxDistance: 1600,
        isAvailable: (ctx) => ctx.laterBuildings,
        anchor: (out) => {
          out.set(dmx, P.y + 38, dmz);
          return true;
        },
      },
      {
        id: 'jerusalem',
        targets: [],
        maxDistance: 2400,
        isAvailable: always,
        anchor: (out) => {
          const [x, z] = W(-330, -60);
          out.set(x, terrainHeight(x, z) + 14, z);
          return true;
        },
      },
      {
        id: 'olives',
        targets: [],
        maxDistance: 2400,
        isAvailable: always,
        anchor: (out) => {
          const [x, z] = W(620, 120);
          out.set(x, terrainHeight(x, z) + 9, z);
          return true;
        },
      },
    );
  }

  update(ctx: FrameContext): void {
    this.town.update(ctx);
    // Outlines of the later buildings fade in when enabled and near Jerusalem.
    const cam = ctx.camera.position;
    const near = 1 - smoothstep(2500, 4000, Math.hypot(cam.x - JERUSALEM.x, cam.z - JERUSALEM.z));
    const target = ctx.laterBuildings ? near : 0;
    this.laterFade += (target - this.laterFade) * Math.min(1, ctx.dt * 3 || 1);
    if (ctx.dt === 0) this.laterFade = target;
    this.later.visible = this.laterFade > 0.01;
    this.laterLineMat.opacity = 0.75 * this.laterFade;
    this.laterFaceMat.opacity = 0.05 * this.laterFade;
  }

  dispose(): void {
    this.town.dispose();
    this.proxyMat.dispose();
    this.laterLineMat.dispose();
    this.laterFaceMat.dispose();
    disposeObject3D(this.object);
  }
}
