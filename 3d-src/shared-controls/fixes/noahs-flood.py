# Noah's walker: on the ground and on the floors of the ark, which floats and turns.
import re, os
from _lib import F, ROOT
N = 'noahs-flood'
with F(N, 'src/controls/PlayerController.ts') as f:
    t = f.t
    INSIDE = t[t.rfind('}\n', 0, t.find('function insidePolygon')) + 2:t.find('function insidePolygon') + 20].lstrip('\n')
    def cut(a, b, new):
        """Everything from the text a up to the text b becomes `new`."""
        global t
        i = t.find(a); j = t.find(b, i + 1)
        if i < 0 or j < 0: print('  FIX PlayerController: not found', a[:60], '|', b[:60]); return
        t = t[:i] + new + t[j:]
    cut('/**\n * First-person', 'import { Euler', '''/**
 * First-person exploration on foot, with the controls of the Haram explorer (./haram).
 *
 * Walking: on the terrain (world space) or on the ark's surfaces (ark space,
 * riding the moving ark). Collision against circle/box obstacles; blocked by deep
 * water, steep slopes and the edge of the simulated area.
 */
''')
    t = t.replace("import { Euler, Vector3, type PerspectiveCamera } from 'three';", "import { Euler, Vector3, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';")
    t = t.replace("import { clamp, damp, wrapAngle } from '../core/math';\nimport { ListenerBag } from '../core/events';\n", "import { clamp, damp } from '../core/math';\nimport { HaramControls, StoryLook, Walker, clampPitch, wrapAngle, type ControlMode, type Point, type WalkableGround } from './haram';\nimport { RouteFinder } from './haram/navigation';\n")
    cut('  /** Container for touch controls', "export type BlockReason", '''  /** Holds the buttons and the joystick; above the canvas, below the HUD. */
  touchRoot: HTMLElement;
  renderer: WebGLRenderer;
  scene: Scene;
  walk: WalkWorld;
  getSettings: () => Readonly<Settings>;
  language: string;
  direction: 'ltr' | 'rtl';
  reducedMotion: () => boolean;
  /** Shows a short notice. */
  notify: (text: string) => void;
}

''')
    t = t.replace('const WALK = 4.5;\nconst RUN = 9;\n', '/** Room kept beside obstacles when a way is looked for. */\nconst CLEARANCE = 0.12;\n')
    cut('const MAX_SUBSTEP', INSIDE, 'const MAX_SUBSTEP = 0.2;\nconst DEEP = 1.1;\n\n')
    t = t.replace('  /** Movement/look input is processed only when enabled (free exploration). */\n  enabled = false;\n', '  readonly controls: HaramControls;\n')
    t = t.replace('  readonly eye = new Vector3();\n', '  readonly eye = new Vector3();\n  /** Where the mouse points (normalised device coordinates), or null when it is not over the view. */\n  pointer: { x: number; y: number } | null = null;\n', 1)
    cut('  onLockChange:', '  onBlocked:', '')
    t = t.replace('  private readonly listeners = new ListenerBag();\n', '  private readonly walker = new Walker();\n  private readonly head: StoryLook;\n  private readonly listeners = new AbortController();\n')
    t = t.replace('  private vx = 0;\n  private vz = 0;\n  private bobPhase = 0;\n', '')
    cut('  // Input\n', '  private readonly euler', '''  // Walking to a place that was double-clicked
  /** The height of the higher end of the way (ark space): of floors above each other, the ones below it are meant. */
  private level = 0;
  /** The way over the ark's floors in ark space, while the ark carries it along. */
  private carried: { points: Point[]; local: Vector3[] } | null = null;

''')
    cut('  constructor(', '  // ---------------------------------------------------------------------------\n  // Placement', '''  constructor(opts: PlayerControllerOptions) {
    this.camera = opts.camera;
    this.canvas = opts.canvas;
    this.walk = opts.walk;
    this.getSettings = opts.getSettings;
    this.head = new StoryLook(opts.camera);
    this.controls = new HaramControls({
      view: opts.canvas,
      overlay: opts.touchRoot,
      camera: opts.camera,
      language: opts.language,
      direction: opts.direction,
      reducedMotion: opts.reducedMotion,
      notify: opts.notify,
      onTap: (x, y) => {
        const p = this.toNdc(x, y);
        this.onTap?.(p.x, p.y);
      },
      onHover: (x, y) => {
        this.pointer = x === null || y === null ? null : this.toNdc(x, y);
      },
    });
    this.controls.enableWalking({
      renderer: opts.renderer,
      scene: opts.scene,
      walker: this.walker,
      ground: this.land(),
      isFloor: (point, distance) => this.isFloor(point, 0.45 + distance * 0.012),
      route: (from, target) => this.wayTo(from, target),
      movingDestination: () => this.carried && this.tmp2.copy(this.carried.local[this.carried.local.length - 1]).applyMatrix4(this.walk.ark().matrix),
      position: () => this.worldPosition(),
      place: ({ x, z }) => this.standIn(x, z),
    });
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.code !== 'KeyE' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || this.controls.mode !== 'explore') return;
        if (e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))) return;
        this.onInspect?.();
      },
      { signal: this.listeners.signal },
    );
  }

  private toNdc(clientX: number, clientY: number): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((clientX - r.left) / Math.max(1, r.width)) * 2 - 1, y: -(((clientY - r.top) / Math.max(1, r.height)) * 2 - 1) };
  }

  /** 'explore': on foot. 'story': the story leads the camera, the head can be turned. 'off': a panel is open. */
  setMode(mode: ControlMode, buttons: boolean): void {
    this.controls.setMode(mode);
    this.controls.setButtonsVisible(buttons);
    if (mode !== 'explore') this.controls.setPickable(false);
  }

''')
    t = t.replace("    this.vx = this.vz = 0;\n    this.pitch = sp.pitch ?? 0;", "    this.halt();\n    this.pitch = clampPitch(sp.pitch ?? 0);")
    t = t.replace('this.applyCamera(0, false)', 'this.applyCamera(0)')
    t = t.replace('this.pitch = clamp(pitch, -1.2, 1.2);', 'this.pitch = clampPitch(pitch);')
    t = t.replace('used when leaving guided mode). */\n  placeAt(eye: Vector3, yaw: number, pitch: number): boolean {\n', 'used when leaving guided mode). */\n  placeAt(eye: Vector3, yaw: number, pitch: number): boolean {\n    this.halt();\n')
    cut('  /** Show/hide the on-screen joystick', '  // ---------------------------------------------------------------------------\n  // Per frame', '''  private halt(): void {
    this.walker.stop();
    this.head.release();
    this.carried = null;
  }

  // ---------------------------------------------------------------------------
  // Walking to a place that was double-clicked, on the ground, over the ramp and on the ark
  // ---------------------------------------------------------------------------

  /** Where the visitor stands in the world, also on the ark. */
  private worldPosition(): Point {
    if (this.space === 'world') return { x: this.x, z: this.z };
    const p = this.tmp.set(this.x, this.feet, this.z).applyMatrix4(this.walk.ark().matrix);
    return { x: p.x, z: p.z };
  }

  /** The point (x, z) of the world on the ark, about the height of the way. */
  private onArk(x: number, z: number): Vector3 {
    const ark = this.walk.ark();
    return this.tmp.set(x, ark.position.y + this.level, z).applyMatrix4(ark.inverse);
  }

  /** The highest floor of the ark at a place in ark space that the way can use. */
  private floorAt(x: number, z: number): WalkSurface | null {
    let best: WalkSurface | null = null;
    let height = -Infinity;
    for (const s of this.walk.arkSurfaces) {
      if (!s.enabled || !insidePolygon(s.polygon, x, z)) continue;
      const h = s.heightAt(x, z);
      if (h > height && h <= this.level + STEP_UP) {
        height = h;
        best = s;
      }
    }
    return best;
  }

  /** The ground and the ark's floors as one land, for finding a way. */
  private land(): WalkableGround {
    const w = this.walk;
    const free = (x: number, z: number, feet: number, list: ReadonlyArray<Obstacle>): boolean => {
      const p = this.pushOut(x, z, feet, list, RADIUS + CLEARANCE);
      return p[0] === x && p[1] === z;
    };
    return {
      groundHeight: (x, z) => {
        const p = this.onArk(x, z);
        const floor = this.floorAt(p.x, p.z);
        return floor ? this.tmp.set(p.x, floor.heightAt(p.x, p.z), p.z).applyMatrix4(w.ark().matrix).y : w.groundHeight(x, z);
      },
      isFree: (x, z) => {
        if (Math.hypot(x, z) > w.boundsRadius) return false;
        const p = this.onArk(x, z);
        const floor = this.floorAt(p.x, p.z);
        if (floor) return free(p.x, p.z, floor.heightAt(p.x, p.z), w.arkObstacles);
        const ground = w.groundHeight(x, z);
        if (w.waterLevel() - ground > DEEP || !free(x, z, ground, w.worldObstacles)) return false;
        p.set(x, ground + 0.5, z).applyMatrix4(w.ark().inverse);
        return free(p.x, p.z, p.y, w.arkExterior);
      },
    };
  }

  /** Whether one could stand on this visible point: on the ground or on a floor of the ark. */
  private isFloor(point: Vector3, tolerance: number): boolean {
    const w = this.walk;
    const p = this.tmp.copy(point).applyMatrix4(w.ark().inverse);
    if (w.arkSurfaces.some((s) => s.enabled && insidePolygon(s.polygon, p.x, p.z) && Math.abs(s.heightAt(p.x, p.z) - p.y) < tolerance)) return true;
    return Math.abs(point.y - w.groundHeight(point.x, point.z)) < tolerance;
  }

  private wayTo(from: Point, target: Vector3): Point[] | null {
    const ark = this.walk.ark();
    const here = this.space === 'ark' ? this.feet : this.tmp.set(this.x, this.feet, this.z).applyMatrix4(ark.inverse).y;
    this.level = Math.max(here, this.tmp.copy(target).applyMatrix4(ark.inverse).y);
    const points = new RouteFinder(this.land(), from, target).find(from, target);
    this.carried = null;
    if (points && this.space === 'ark') {
      const local = points.map((q) => {
        const p = this.onArk(q.x, q.z);
        return new Vector3(p.x, this.floorAt(p.x, p.z)?.heightAt(p.x, p.z) ?? this.level, p.z);
      });
      this.carried = { points, local };
    }
    return points;
  }

  /** The ark moves on: so does the way over its floors. */
  private carryAlong(): void {
    if (!this.carried) return;
    if (!this.walker.isWalkingPath) {
      this.carried = null;
      return;
    }
    const { points, local } = this.carried;
    for (let i = 0; i < points.length; i++) {
      this.tmp.copy(local[i]).applyMatrix4(this.walk.ark().matrix);
      points[i].x = this.tmp.x;
      points[i].z = this.tmp.z;
    }
  }

  /** Stands at a place in the world, on the ark's floor if there is one. */
  private standIn(x: number, z: number): void {
    this.halt();
    const p = this.onArk(x, z);
    const floor = this.floorAt(p.x, p.z);
    if (!floor) {
      this.placeWorld(x, z, this.yaw);
      return;
    }
    this.space = 'ark';
    this.surface = floor;
    this.x = p.x;
    this.z = p.z;
    this.feet = this.feetSmooth = floor.heightAt(p.x, p.z);
    this.lastArkYaw = this.walk.ark().yaw;
    this.applyCamera(0);
  }

''')
    cut('  update(ctx: FrameContext): void {', '    const ark = this.walk.ark();\n\n    // Riding the ark', '''  /** While the story leads the camera (moved by `lead`), the visitor can turn their head and zoom. */
  followStory(dt: number, paused: boolean, lead: () => void): void {
    const st = this.getSettings();
    this.controls.setSettings(st.lookSensitivity, st.reverseDrag);
    const turned = this.controls.consume(dt);
    this.head.look(turned.yaw, turned.pitch);
    this.head.before();
    lead();
    this.head.after(paused ? 0 : dt);
    this.controls.storyPaused = paused;
  }

  update(ctx: FrameContext): void {
    const { dt } = ctx;
    const { walker } = this;
''')
    cut('    // Input → desired horizontal velocity', '    // Move in substeps.', '''    const st = this.getSettings();
    this.controls.setSettings(st.lookSensitivity, st.reverseDrag);
    walker.speedMultiplier = st.walkSpeed;
    this.carryAlong();
    const input = this.controls.consume(dt);
    if (input.yaw !== 0 || input.pitch !== 0) {
      this.yaw = wrapAngle(this.yaw + input.yaw);
      this.pitch = clampPitch(this.pitch + input.pitch);
      walker.looked();
    }
    const from = this.worldPosition();
    this.yaw = walker.steer(dt, input, from.x, from.z, this.yaw);

''')
    t = t.replace('let mx = this.vx * dt;\n    let mz = this.vz * dt;', 'let mx = walker.vx * dt;\n    let mz = walker.vz * dt;')
    cut('    this.blockedTimer = Math.max(0, this.blockedTimer - dt);', '  /** Apply a world-space horizontal', '''    const to = this.worldPosition();
    walker.settle(dt, to.x - from.x, to.z - from.z);

    this.blockedTimer = Math.max(0, this.blockedTimer - dt);
    this.applyCamera(dt);
  }

''')
    t = t.replace('  /** Push a circle of RADIUS at (x, z) out of every overlapping obstacle. */\n  private pushOut(x: number, z: number, feet: number, list: ReadonlyArray<Obstacle>): [number, number] {', '  /** Push a circle at (x, z) out of every overlapping obstacle. */\n  private pushOut(x: number, z: number, feet: number, list: ReadonlyArray<Obstacle>, radius = RADIUS): [number, number] {')
    i = t.find('radius = RADIUS): [number, number]'); j = t.find('  private blocked(reason', i)
    t = t[:i + 20] + t[i + 20:j].replace('+ RADIUS', '+ radius') + t[j:]
    t = t.replace('  private applyCamera(dt: number, bob: boolean): void {', '  private applyCamera(dt: number): void {')
    t = t.replace('    const b = bob ? Math.sin(this.bobPhase) * 0.035 : 0;\n', '').replace('EYE + b', 'EYE')
    i = t.find('    // Ease toward the exploration field of view')
    t = t[:i] + '''    const { fieldOfView } = this.controls;
    if (Math.abs(this.camera.fov - fieldOfView) > 0.01) {
      this.camera.fov = fieldOfView;
      this.camera.updateProjectionMatrix();
    }
  }

  dispose(): void {
    this.listeners.abort();
    this.controls.dispose();
  }
}
'''
    f.t = t
with F('noahs-flood', 'src/app/App.ts') as f:
    f.rep('// Crosshair focus (free mode only)', '// What the visitor points at (exploring only)')
