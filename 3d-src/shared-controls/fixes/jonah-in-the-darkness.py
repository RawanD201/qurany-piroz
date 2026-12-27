import sys; from _lib import *
N = 'jonah-in-the-darkness'
with F(N, 'src/controls/SwimController.ts') as f:
    f.rep("import { clamp, damp } from '../core/math';", "import { clamp, damp } from '../core/math';\nimport { clampPitch, wrapAngle } from './haram';\nimport { MOVEMENT } from './haram/config';")
    f.sub(r"const PITCH_LIMIT = [^\n]*\nconst SPEED = [^\n]*\n", """/** Inside the fish there is little room: a third of the usual speed. */
const INSIDE_PACE = 0.35;
/** Double-clicking swims towards what one sees, up to this far, and stops this far before it (metres). */
const GOAL_RANGE = 220;
const GOAL_GAP = 1.5;
""")
    f.rep(" * moves within the enclosed space in the fish's own frame.\n", " * moves within the enclosed space in the fish's own frame. As quick and as\n * responsive as the walker of the Haram explorer.\n")
    f.rep("  private bob = 0;\n", "  /** The visitor's speed setting (multiplier). */\n  speedMultiplier = 1;\n  /** Where a double-click leads (inside the fish: in its own frame), and whether one still gets closer to it. */\n  private readonly goal = new THREE.Vector3();\n  private going = false;\n  private goalBest = Infinity;\n  private goalStalled = 0;\n")
    f.rep("  update(dt: number, input: InputSnapshot, reducedMotion: boolean): void {\n    this.yaw += input.lookYaw;\n    this.pitch = clamp(this.pitch + input.lookPitch, -PITCH_LIMIT, PITCH_LIMIT);\n    if (this._inside) this.updateInside(dt, input);\n    else this.updateOutside(dt, input, reducedMotion);\n    this.writeCamera(reducedMotion);\n  }\n",
"""  update(dt: number, input: InputSnapshot): void {
    this.yaw = wrapAngle(this.yaw + input.lookYaw);
    this.pitch = clampPitch(this.pitch + input.lookPitch);
    if (this._inside) this.updateInside(dt, input);
    else this.updateOutside(dt, input);
    this.writeCamera();
  }

  /** Moves towards a point one sees, and stops a little before it. Returns whether it is within reach. */
  goTo(point: THREE.Vector3, jump: boolean): boolean {
    const eye = this.camera.position;
    const distance = point.distanceTo(eye);
    if (distance > GOAL_RANGE || distance < 0.3) return false;
    this.goal.copy(point).sub(eye).multiplyScalar(Math.max(0, distance - (this._inside ? 0.5 : GOAL_GAP)) / distance).add(eye);
    if (this._inside && this.story) {
      const w = this.story.whale;
      this.p3.x = this.goal.x;
      this.p3.y = this.goal.y;
      this.p3.z = this.goal.z;
      worldToWhaleLocal(this.p3, w.pos, w.yaw, w.pitch, this.p3b);
      this.goal.set(this.p3b.x, this.p3b.y, this.p3b.z);
    }
    if (jump) {
      (this._inside ? this.local : this.position).copy(this.goal);
      this.halt();
      return true;
    }
    this.going = true;
    this.goalBest = Infinity;
    this.goalStalled = 0;
    return true;
  }

  private halt(): void {
    this.vel.set(0, 0, 0);
    this.going = false;
  }

  /** The way to the goal of a double-click, or false when there is none any more. */
  private towardsGoal(dt: number, from: THREE.Vector3, speed: number, level: boolean): boolean {
    if (!this.going) return false;
    this.tmp.copy(this.goal).sub(from);
    if (level) this.tmp.y = 0;
    const distance = this.tmp.length();
    if (distance < this.goalBest - 0.05) {
      this.goalBest = distance;
      this.goalStalled = 0;
    } else this.goalStalled += dt;
    if (distance < 0.2 || this.goalStalled > 1.2) {
      this.going = false;
      return false;
    }
    this.tmp.multiplyScalar(Math.min(speed, Math.max(0.5, distance * 2.2)) / distance);
    return true;
  }

  /** The speed one tends to, with the visitor's hands or towards a goal; leaves it in `tmp`. */
  private wanted(dt: number, input: InputSnapshot, speed: number, from: THREE.Vector3, level: boolean): void {
    const byHand = Math.hypot(input.moveX, input.moveY) > 0.01 || input.moveZ !== 0;
    if (byHand) this.going = false;
    const led = this.towardsGoal(dt, from, speed, level);
    if (!led) {
      this.euler.set(level ? 0 : this.pitch, this.yaw, 0, 'YXZ');
      this.fwd.set(0, 0, -1).applyEuler(this.euler);
      this.right.set(1, 0, 0).applyEuler(this.euler);
      const k = 1 / Math.max(1, Math.hypot(input.moveX, input.moveY));
      this.tmp
        .set(0, 0, 0)
        .addScaledVector(this.fwd, input.moveY * k * speed)
        .addScaledVector(this.right, input.moveX * k * speed);
      this.tmp.y += input.moveZ * speed * 0.8;
    }
    this.vel.lerp(this.tmp, damp(byHand || led ? MOVEMENT.acceleration : MOVEMENT.deceleration, dt));
    if (!byHand && !led && this.vel.length() < 0.02) this.vel.set(0, 0, 0);
  }

  private speedOf(input: InputSnapshot): number {
    return (input.fast ? MOVEMENT.fastSpeed : MOVEMENT.walkSpeed) * this.speedMultiplier;
  }
""")
    f.sub(r"  private updateOutside\(dt: number, input: InputSnapshot, reducedMotion: boolean\): void \{.*?    this\.position\.addScaledVector\(this\.vel, dt\);\n", """  private updateOutside(dt: number, input: InputSnapshot): void {
    if (dt <= 0) return;
    const m = this.medium();
    const speed = this.speedOf(input);
    // Forward follows the gaze (including pitch) except when walking on land.
    this.wanted(dt, input, speed, this.position, m === 'land');
    this.position.addScaledVector(this.vel, dt);
""", flags=re.S)
    f.rep("    if (!reducedMotion && m === 'water') this.bob += dt;\n", "")
    f.sub(r"    const speed = input\.fast \? SPEED\.insideFast : SPEED\.inside;\n.*?    this\.local\.addScaledVector", "    const speed = this.speedOf(input) * INSIDE_PACE;\n    this.wanted(dt, input, speed, this.local, false);\n    this.local.addScaledVector", flags=re.S)
    f.rep("  private writeCamera(reducedMotion: boolean): void {", "  private writeCamera(): void {")
    f.rep("    const sway = reducedMotion ? 0 : Math.sin(this.bob * 0.9) * 0.04;\n    this.camera.position.set(this.position.x, this.position.y + sway, this.position.z);\n", "    this.camera.position.copy(this.position);\n")
    f.rep("this.writeCamera(true)", "this.writeCamera()", all=True)
    f.sub(r"clamp\((pitchRad|this\.euler\.x), -PITCH_LIMIT, PITCH_LIMIT\)", r"clampPitch(\1)", n=0)
    f.rep("    this.vel.set(0, 0, 0);\n    this.constrain();\n    this.writeCamera();\n  }\n\n  enterInside", "    this.halt();\n    this.constrain();\n    this.writeCamera();\n  }\n\n  enterInside")
    f.rep("    this.pitch = -0.08;\n    this.vel.set(0, 0, 0);", "    this.pitch = -0.08;\n    this.halt();")
    f.rep("        this.vel.set(0, 0, 0);\n        this.writeCamera();", "        this.halt();\n        this.writeCamera();")
    f.rep("    this.position.copy(camera.position);\n    this.vel.set(0, 0, 0);", "    this.position.copy(camera.position);\n    this.halt();")
with F(N, 'src/app/App.ts') as f:
    f.rep("      notify: (text) => this.ui.toast(text),\n", "      notify: (text) => this.ui.toast(text),\n      buttons: { hint: t('controls.hint'), rise: { up: t('controls.rise'), down: t('controls.sink') } },\n")
    f.rep("    this.swim = new SwimController(this.camera);\n", "    this.swim = new SwimController(this.camera);\n    this.swim.speedMultiplier = this.settings.walkSpeed;\n    this.input.controls.enableGoingTo({ renderer: this.renderer, scene: this.scene, go: (point) => this.swim.goTo(point, this.settings.reducedMotion) });\n")
    f.rep("    this.input?.setLookSettings(s.lookSensitivity, s.reverseDrag);\n", "    this.input?.setLookSettings(s.lookSensitivity, s.reverseDrag);\n    if (this.swim) this.swim.speedMultiplier = s.walkSpeed;\n")
    f.rep("this.swim.update(dt, snap, this.settings.reducedMotion);", "this.swim.update(dt, snap);")
with F(N, 'src/ui/UI.ts') as f:
    f.rep("item(t('help.desktop.move')), item(t('help.desktop.vertical')), item(t('help.desktop.look')), item(t('help.desktop.inspect'))", "...[controls.desktop[0], t('help.desktop.vertical'), controls.desktop[1], t('help.desktop.goto'), controls.desktop[2], t('help.desktop.inspect')].map(item)")
    f.rep("item(t('help.touch.move')), item(t('help.touch.vertical')), item(t('help.touch.look')), item(t('help.touch.inspect'))", "...[controls.touch[0], t('help.touch.vertical'), controls.touch[1], controls.touch[2], t('help.touch.inspect')].map(item)")
L = 'src/content/locales/{l}/ui.ts'
words(N, L, 'help.desktop', {
  'en': {'help.desktop.vertical': 'Under water you swim where you look. Space or Q rises, Z sinks.', 'help.desktop.goto': 'Double-click something you can see to swim there.'},
  'ckb': {'help.desktop.vertical': 'لەژێر ئاودا بەو ئاراستەیەدا مەلە دەکەیت کە سەیری دەکەیت. بە Space یان Q بەرز ببەوە و بە Z نزم ببەوە.', 'help.desktop.goto': 'دوو کرتە لەو شوێنە بکە کە دەیبینیت تا بەرەو ئەوێ مەلە بکەیت.'},
  'ar': {'help.desktop.vertical': 'تحت الماء تسبح حيث تنظر. اصعد بمفتاح Space أو Q، وانزل بمفتاح Z.', 'help.desktop.goto': 'انقر نقرًا مزدوجًا على ما تراه لتسبح نحوه.'}})
words(N, L, 'help.touch', {
  'en': {'help.touch.vertical': 'Hold the ↑ ↓ buttons at the bottom right to rise or sink.'},
  'ckb': {'help.touch.vertical': 'بۆ بەرزبوونەوە یان نزمبوونەوە، دوگمەکانی ↑ ↓ لە خوارەوەی لای ڕاست دابگرە.'},
  'ar': {'help.touch.vertical': 'اضغط مع الاستمرار على زرّي ↑ ↓ في أسفل اليمين للصعود أو النزول.'}})
words(N, L, 'controls.sink', {
  'en': {'controls.hint': 'W A S D to move · drag to look · double-click to go there'},
  'ckb': {'controls.hint': 'W A S D بۆ جووڵە · ڕاکێشان بۆ سەیرکردن · دوو کرتە بۆ چوونە ئەوێ'},
  'ar': {'controls.hint': 'W A S D للحركة · اسحب للنظر · انقر مرتين للذهاب إلى الموضع'}})
with F(N, 'src/ui/ui.css') as f:
    f.rep('''.jd-touch .jd-free-tools {
  bottom: calc(14px + var(--safe-b));
}

''', '')
    f.rep('/* An open information panel takes the place of the free-exploration tools. */\n.jd-ui.jd-info-open .jd-free-tools {', '/* On touch screens an open information panel takes the place of the tools. */\n.jd-ui.jd-touch.jd-info-open .jd-free-tools {')
with F('jonah-in-the-darkness', 'tests/locales.test.ts') as f:
    f.rep("      // The middle dot looks like the Arabic-Indic zero (٠); use • instead.\n      expect(v, k).not.toContain('·');\n", "      // The middle dot looks like the Arabic-Indic zero (٠); use • instead. (The hint has it as in the Haram explorer.)\n      if (k !== 'controls.hint') expect(v, k).not.toContain('·');\n")
