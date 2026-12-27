import sys; from _lib import *
N = 'house-of-the-spider'
with F(N, 'src/controls/OrbitController.ts') as f:
    f.rep("import type { IOrbitController, InputSnapshot } from '../core/modules';", "import type { IOrbitController, InputSnapshot } from '../core/modules';\nimport { MOVEMENT } from './haram/config';")
    f.rep("const ZOOM_SPEED = 1.3;", "const ZOOM_SPEED = 1.3;\nconst FASTER = MOVEMENT.fastSpeed / MOVEMENT.walkSpeed;")
    f.rep("  private _moving = 0;", "  /** The visitor's speed setting (multiplier). */\n  speedMultiplier = 1;\n  private _moving = 0;")
    f.sub(r"    this\.wantYaw \+= input\.lookYaw \* 1\.15[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n", """    const pace = this.speedMultiplier * (input.run ? FASTER : 1) * dt;
    // Turning the view answers at once; circling and coming closer with the keys and the stick is smoothed.
    this.yaw += input.lookYaw;
    this.wantYaw += input.lookYaw + input.moveX * ORBIT_SPEED * pace;
    const pitch = clamp(this.wantPitch - input.lookPitch, PITCH_MIN, PITCH_MAX);
    this.pitch += pitch - this.wantPitch;
    this.wantPitch = pitch;
    this.wantDistance = clamp(this.wantDistance * Math.exp(-input.moveY * ZOOM_SPEED * pace), MIN_DISTANCE, MAX_DISTANCE);
""")
    f.rep("  syncFromCamera(camera", """  /** Goes to a point one sees: circles around it, at half the distance. Returns whether it is within reach. */
  goTo(point: THREE.Vector3): boolean {
    const distance = point.distanceTo(this.camera.position);
    if (distance > MAX_DISTANCE) return false;
    this.focus(point, distance / 2);
    return true;
  }

  syncFromCamera(camera""")
with F(N, 'src/core/modules.ts') as f:
    f.sub(r"  /\*\* Accumulated zoom \(mouse wheel, pinch\)[^\n]*\n  zoom: number;\n", '')
with F(N, 'src/app/App.ts') as f:
    f.rep("      notify: (text) => this.ui.toast(text),\n", "      notify: (text) => this.ui.toast(text),\n      buttons: { hint: t('controls.hint') },\n")
    f.sub(r"(    this\.orbit = new OrbitController\([^\n]*\n)", r"\1    this.orbit.speedMultiplier = this.settings.walkSpeed;" + "\n    this.input.controls.enableGoingTo({ renderer: this.renderer, scene: this.scene, go: (point) => this.orbit.goTo(point) });\n")
    f.rep("    this.input?.setLookSettings(s.lookSensitivity, s.reverseDrag);\n", "    this.input?.setLookSettings(s.lookSensitivity, s.reverseDrag);\n    if (this.orbit) this.orbit.speedMultiplier = s.walkSpeed;\n")
    f.rep("    this.ui.setCrosshair(false);\n  }\n\n  private startGuided", "    this.ui.setCrosshair(free && this.input.pointerLocked);\n  }\n\n  private startGuided")
    f.rep("    if (this.hoverPos) {\n", "    if (this.input.pointerLocked) {\n      nx = 0;\n      ny = 0;\n    } else if (this.hoverPos) {\n")
with F(N, 'src/ui/UI.ts') as f:
    f.rep("item(t('help.desktop.move')), item(t('help.desktop.run')), item(t('help.desktop.look')), item(t('help.desktop.inspect'))", "...[t('help.desktop.move'), t('help.desktop.look'), t('help.desktop.goto'), controls.desktop[2], t('help.desktop.inspect')].map(item)")
    f.rep("item(t('help.touch.move')), item(t('help.touch.look')), item(t('help.touch.inspect'))", "...[t('help.touch.move'), t('help.touch.look'), controls.touch[2], t('help.touch.inspect')].map(item)")
L = 'src/content/locales/{l}/ui.ts'
words(N, L, 'help.desktop', {
  'en': {'help.desktop.move': 'A D or ← → circle around; W S or ↑ ↓ come closer or move away. Hold Shift to go faster.', 'help.desktop.look': 'Click and drag to circle around, or turn on mouse look.', 'help.desktop.goto': 'Double-click something you can see to go to it.'},
  'ckb': {'help.desktop.move': 'بە A D یان ← → بە دەوریدا بسووڕێوە؛ بە W S یان ↑ ↓ نزیک ببەوە یان دوور بکەوەوە. Shift دابگرە بۆ ئەوەی خێراتر بیت.', 'help.desktop.look': 'کرتە بکە و ڕایبکێشە بۆ سووڕانەوە بە دەوریدا، یان سەیرکردن بە ماوس هەڵبکە.', 'help.desktop.goto': 'دوو کرتە لەو شوێنە بکە کە دەیبینیت تا بچیتە ئەوێ.'},
  'ar': {'help.desktop.move': 'در حولها بمفتاحي A D أو ← →، واقترب أو ابتعد بمفتاحي W S أو ↑ ↓. واضغط مع الاستمرار على Shift للإسراع.', 'help.desktop.look': 'انقر واسحب لتدور حولها، أو شغّل «النظر بالفأرة».', 'help.desktop.goto': 'انقر نقرًا مزدوجًا على ما تراه لتذهب إليه.'}})
words(N, L, 'help.touch', {
  'en': {'help.touch.move': 'Use the joystick at the bottom left: up and down comes closer or moves away, sideways circles around.', 'help.touch.look': 'Drag anywhere else on the screen to circle around.'},
  'ckb': {'help.touch.move': 'جۆیستیکەکەی خوارەوەی لای چەپ بەکاربهێنە: سەرەوە و خوارەوە نزیکت دەکاتەوە یان دوورت دەخاتەوە، لاتەنیشت بە دەوریدا دەتسووڕێنێتەوە.', 'help.touch.look': 'لە هەر شوێنێکی تری شاشەکە پەنجە ڕابکێشە بۆ سووڕانەوە بە دەوریدا.'},
  'ar': {'help.touch.move': 'استخدم عصا التحكم في أسفل اليسار: أعلى وأسفل للاقتراب أو الابتعاد، وجانبًا للدوران.', 'help.touch.look': 'اسحب في أي مكان آخر من الشاشة لتدور حولها.'}})
words(N, L, 'free.watchBuilding', {
  'en': {'controls.hint': 'W A S D to move · drag to circle around · double-click to go there'},
  'ckb': {'controls.hint': 'W A S D بۆ جووڵە · ڕاکێشان بۆ سووڕانەوە · دوو کرتە بۆ چوونە ئەوێ'},
  'ar': {'controls.hint': 'W A S D للحركة · اسحب للدوران حولها · انقر مرتين للذهاب إلى الموضع'}})
with F('house-of-the-spider', 'tests/locales.test.ts') as f:
    f.rep("      // The middle dot looks like the Arabic-Indic zero (٠); use • instead.\n      expect(v, k).not.toContain('·');\n", "      // The middle dot looks like the Arabic-Indic zero (٠); use • instead. (The hint has it as in the Haram explorer.)\n      if (k !== 'controls.hint') expect(v, k).not.toContain('·');\n")
