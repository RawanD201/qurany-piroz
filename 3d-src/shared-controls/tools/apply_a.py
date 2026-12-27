#!/usr/bin/env python3
"""Puts the shared controls into a simulation of the first family (src/app/App.ts, src/ui/UI.ts, InputManager, PlayerController)."""
import re, sys, os, shutil, json
root, name = sys.argv[1], sys.argv[2]
P = f'{root}/{name}'
HERE = os.path.dirname(os.path.abspath(__file__))
warn = []

class F:
    def __init__(s, path): s.path = f'{P}/{path}'; s.t = open(s.path).read()
    def sub(s, pat, rep, n=1, must=True, flags=0):
        t, k = re.subn(pat, rep, s.t, count=0 if n == 0 else n, flags=flags)
        if k == 0 and must: warn.append(f'{os.path.basename(s.path)}: no match for {pat[:90]!r}')
        s.t = t; return k
    def rep(s, a, b, must=True):
        if a not in s.t:
            if must: warn.append(f'{os.path.basename(s.path)}: not found {a[:90]!r}')
            return False
        s.t = s.t.replace(a, b, 1); return True
    def save(s): open(s.path, 'w').write(s.t)

special = {'jonah-in-the-darkness': 'jonah', 'house-of-the-spider': 'spider', 'companions-of-the-cave': 'cave', 'people-of-ad-and-devastating-wind': 'ad'}.get(name, '')
css = open(f'{P}/src/ui/ui.css').read(); pre = re.search(r'\.(\w+)-free-tools', css).group(1)
old_in = open(f'{P}/src/controls/InputManager.ts').read()
old_pl = open(f'{P}/src/controls/PlayerController.ts').read() if os.path.exists(f'{P}/src/controls/PlayerController.ts') else ''

# ---- the shared folder
shutil.rmtree(f'{P}/src/controls/haram', ignore_errors=True)
shutil.copytree(f'{HERE}/../haram', f'{P}/src/controls/haram')
if os.path.exists(f'{P}/src/controls/controls.css'): os.remove(f'{P}/src/controls/controls.css')

# ---- InputManager: the shared controls and the shortcuts of the page
modules = F('src/core/modules.ts')
arrows = "| 'back'" in modules.t
keys = {'P': 'pause', 'M': 'mute', 'C': 'chapters', 'V': 'verses', 'E': 'interact', 'N': 'skip', 'B': 'prev', 'R': 'replay', 'H': 'help'}
if special == 'cave': keys.update({'T': 'timeline', 'X': 'compare'})
tpl = open(f'{HERE}/InputManager.a.ts').read()
tpl = tpl.replace('/*KEYS*/', ''.join(f"  Key{k}: '{v}',\n" for k, v in keys.items()).rstrip('\n'))
def block(t, tag, keep):
    return re.sub(rf'[ \t]*/\*{tag}\*/\n(.*?)[ \t]*/\*END\*/\n', (lambda m: m.group(1)) if keep else '', t, flags=re.S)
tpl = block(tpl, 'ARROWS', arrows)
tpl = block(tpl, 'SWIM', special == 'jonah')
tpl = block(tpl, 'WALK', special not in ('jonah', 'spider'))
tpl = block(tpl, 'ORBIT', special == 'spider')
tpl = block(tpl, 'NOTSWIM', special != 'jonah')
open(f'{P}/src/controls/InputManager.ts', 'w').write(tpl)

# ---- PlayerController
if special not in ('jonah', 'spider'):
    pt = open(f'{HERE}/PlayerController.a.ts').read()
    imp = re.search(r"import \{ (.*?) \} from '../world/layout';", old_pl).group(1)
    pos = re.search(r"readonly position = (new THREE\.Vector3\(.*?\));", old_pl).group(1)
    surf = re.search(r"private _surface: SurfaceKind = '(\w+)'", old_pl).group(1)
    pt = pt.replace('/*LAYOUT*/', imp).replace('/*POSITION*/', pos).replace('/*SURFACE*/', surf)
    pt = block(pt, 'AD', special == 'ad'); pt = block(pt, 'NOTAD', special != 'ad')
    if special == 'cave':  # the cave lies under the hill: the height of the feet tells which one is meant
        def r(a, b):
            global pt
            if a not in pt: warn.append(f'PlayerController: {a}')
            pt = pt.replace(a, b)
        r("collision.groundHeight(x, z)", "collision.groundHeight(x, z, this.feet)")
        for q in ('x, z', 'x + CLEARANCE, z', 'x - CLEARANCE, z', 'x, z + CLEARANCE', 'x, z - CLEARANCE'):
            r(f"collision.isWalkable({q})", f"collision.isWalkable({q}, this.feet)")
        r("walker.vz * dt, this.tmp)", "walker.vz * dt, this.feet, this.tmp)")
        r("this.collision.groundHeight(position.x, position.z)", "this.collision.groundHeight(position.x, position.z, this.feet)")
        r("groundEye - 0.25", "groundEye - 0.2")
        r("this.collision.surfaceAt(position.x, position.z)", "this.collision.surfaceAt(position.x, position.z, this.feet)")
        r("  private standAt(x: number, z: number): void {\n    this.collision.nearestWalkable(x, z, this.tmp);\n    this.position.set(this.tmp.x, this.collision.groundHeight(this.tmp.x, this.tmp.z) + EYE_HEIGHT, this.tmp.z);",
          "  /** The height of the feet chooses between the floor of the cave and the hill above it. */\n  private get feet(): number {\n    return this.position.y - EYE_HEIGHT;\n  }\n\n  private standAt(x: number, z: number, feet: number | undefined): void {\n    this.collision.nearestWalkable(x, z, feet, this.tmp);\n    this.position.set(this.tmp.x, this.collision.groundHeight(this.tmp.x, this.tmp.z, feet) + EYE_HEIGHT, this.tmp.z);")
        r("  teleport(x: number, z: number, yawRad: number, pitchRad = 0): void {\n    this.standAt(x, z);", "  teleport(x: number, z: number, yawRad: number, pitchRad = 0, inside?: boolean): void {\n    this.standAt(x, z, inside === false ? 1e6 : undefined);")
        r("place: ({ x, z }) => this.teleport(x, z, this.yaw, this.pitch)", "place: ({ x, z }) => this.standAt(x, z, this.feet)")
        r("this.standAt(camera.position.x, camera.position.z);", "this.standAt(camera.position.x, camera.position.z, camera.position.y - EYE_HEIGHT);")
        r("this.collision.isWalkable(this.position.x, this.position.z)", "this.collision.isWalkable(this.position.x, this.position.z, this.feet)")
        r("this.standAt(this.position.x, this.position.z);", "this.standAt(this.position.x, this.position.z, this.feet);")
    open(f'{P}/src/controls/PlayerController.ts', 'w').write(pt)

# ---- contracts
m = modules
m.sub(r"\n   \* 'cinematic': movement and look disabled \(taps still select\)\.", "\n   * 'cinematic': the story leads the camera; the view can be turned and zoomed.", must=False)
m.sub(r" `dt` is used for keyboard turning \(arrow keys\)\.", '', must=False)
m.sub(r"  requestPointerLock\(\): void;\n", '')
m.sub(r"setLookSettings\(sensitivity: number, invertY: boolean\)", 'setLookSettings(sensitivity: number, reverseDrag: boolean)')
m.sub(r"  /\*\* True once the user has interacted with touch \(show joystick / touch UI\)\. \*/", '  /** The screen can be touched: joystick and touch layout. */', must=False)
if special != 'spider': m.sub(r"  update\(dt: number, input: InputSnapshot, reducedMotion: boolean\): void;", '  update(dt: number, input: InputSnapshot): void;')
m.sub(r"  requestPointerLock\(\): void;\n", '', must=False)
m.sub(r"  /\*\* User asked to \(re\)capture the mouse from a UI hint\. \*/\n  requestPointerLock\(\): void;\n", '', must=False)
m.sub(r"  (/\*\*[^\n]*\*/\n  )?setPointerLockHint\(visible: boolean\): void;\n", '', must=special != 'cave')
m.sub(r"  /\*\*[^\n]*\*/\n  look\(yaw: number, pitch: number\): void;\n", '', must=False)
m.save()

# ---- settings
t = F('src/core/types.ts'); t.sub(r"  invertY: boolean;", '  walkSpeed: number;\n  reverseDrag: boolean;'); t.save()
s = F('src/app/settings.ts')
s.rep('    invertY: false,', '    walkSpeed: 1,\n    reverseDrag: false,')
s.sub(r"lookSensitivity: num\(r\.lookSensitivity, [\d.]+, [\d.]+, d\.lookSensitivity\),", 'lookSensitivity: num(r.lookSensitivity, SETTINGS_RANGES.sensitivity.min, SETTINGS_RANGES.sensitivity.max, d.lookSensitivity),')
s.rep('    invertY: bool(r.invertY, d.invertY),', '    walkSpeed: num(r.walkSpeed, SETTINGS_RANGES.speed.min, SETTINGS_RANGES.speed.max, d.walkSpeed),\n    reverseDrag: bool(r.reverseDrag, d.reverseDrag),')
s.sub(r"(import \{ clamp \} from '../core/math';\n)", r"\1import { SETTINGS_RANGES } from '../controls/haram/config';" + '\n')
s.save()

# ---- the page's own interface
u = F('src/ui/UI.ts')
u.sub(r"  private readonly crosshair: HTMLElement;\n", '  /** The mouse is captured: the middle of the view is what the visitor points at. */\n  private centred = false;\n')
u.sub(r"  private readonly lockHint: HTMLElement;\n", '')
u.sub(r"    this\.crosshair = el\('div', \{ class: '\w+-crosshair'[^\n]*\n", '')
u.sub(r"    this\.lockHint = el\('button', \{.*?\n    \}\);\n|    this\.lockHint = el\('div', [^\n]*\n", '', flags=re.S)
u.sub(r"      this\.crosshair,\n", ''); u.sub(r"      this\.lockHint,\n", '')
u.sub(r"    const centred = !this\.crosshair\.hidden;\n", '    const { centred } = this;\n')
u.sub(r"  setPointerLockHint\(visible: boolean\): void \{\n.*?\n  \}\n\n", '', flags=re.S)
u.sub(r"    this\.crosshair\.hidden = !visible;", '    this.centred = visible;')
u.sub(r"    if \(active\) this\.lockHint\.hidden = true;\n", '')
u.sub(r"[ \t]*this\.setPointerLockHint\(false\);\n", '', must=False)
u.sub(r"( *)range\('lookSensitivity', t\('settings\.sensitivity'\), [\d.]+, [\d.]+, [\d.]+, (\(v\) => .*?)\),\n *check\('invertY', t\('settings\.invertY'\)\),",
      lambda k: f"{k[1]}range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, {k[2]}),\n{k[1]}range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, {k[2]}),\n{k[1]}check('reverseDrag', controls.reverseDrag),")
u.sub(r"(\n    const check = \(key: keyof Settings, label: string\) => \{)", r"\n    const controls = controlTexts(getLocale().code);\n    const { speed, sensitivity } = SETTINGS_RANGES;\1")
walking = '' if special not in ('jonah', 'spider') else ', false'
u.sub(r"(  openHelp\(\): void \{\n)", rf"\1    const controls = controlHelp(getLocale().code{walking});" + '\n')
vert = r"(?:\s*item\(t\('help\.desktop\.vertical'\)\),)?"
if special == 'spider':
    pass
else:
    u.sub(r"item\(t\('help\.desktop\.move'\)\),\s*item\(t\('help\.desktop\.run'\)\),\s*item\(t\('help\.desktop\.look'\)\),", '...controls.desktop.map(item),', must=special != 'jonah')
    u.sub(r"item\(t\('help\.touch\.move'\)\),\s*item\(t\('help\.touch\.look'\)\),", '...controls.touch.map(item),', must=special != 'jonah')
last = [x for x in re.finditer(r"^import .*?;\n", u.t, flags=re.M)][-1]
u.t = u.t[:last.end()] + "import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';\n" + u.t[last.end():]
u.save()

# ---- the app
a = F('src/app/App.ts')
a.sub(r"const FREE_FOV = \d+;\n", '')
a.sub(r"PerspectiveCamera\(FREE_FOV, ", 'PerspectiveCamera(68, ')
a.sub(r"    this\.ui\.setTouchActive\([^\n]*\);\n", '')
a.sub(r"    this\.input = new InputManager\(\{ element: this\.opts\.viewport, overlay: this\.opts\.touchLayer \}\);\n",
      """    const locale = getLocale();
    this.input = new InputManager({
      view: this.opts.viewport,
      overlay: this.opts.touchLayer,
      camera: this.camera,
      language: locale.code,
      direction: locale.dir,
      reducedMotion: () => this.settings.reducedMotion,
      notify: (text) => this.ui.toast(text),
    });
""")
a.sub(r"this\.input\.setLookSettings\(this\.settings\.lookSensitivity, this\.settings\.invertY\);\n    this\.input\.setTouchActive\([^\n]*\);\n", 'this.input.setLookSettings(this.settings.lookSensitivity, this.settings.reverseDrag);\n    this.ui.setTouchActive(this.input.touchActive);\n')
a.sub(r"(    this\.player = new PlayerController\([^\n]*\);\n)", r"\1    this.input.controls.enableWalking({ renderer: this.renderer, scene: this.scene, ...this.player.walking });\n    this.player.walker.speedMultiplier = this.settings.walkSpeed;" + '\n', must=special not in ('jonah', 'spider'))
a.sub(r"    if \(mode !== 'free'\) \{\n      this\.ui\.setCrosshair\(false\);\n      this\.ui\.setPointerLockHint\(false\);\n    \}", "    if (mode !== 'free') this.ui.setCrosshair(false);")
a.sub(r"    this\.ui\.setPointerLockHint\(free[^\n]*\n", '')
a.sub(r"    if \(this\.camera\.fov !== FREE_FOV\) \{\n      this\.camera\.fov = FREE_FOV;\n      this\.camera\.updateProjectionMatrix\(\);\n    \}\n", '    this.lookFreely();\n')
a.sub(r"(      // Desktop shows[^\n]*\n)?      if \(this\.input\.touchActive\) this\.ui\.toast\(t\('free\.tapHint'\)\);\n", '')
a.sub(r" *this\.ui\.setTouchActive\(this\.input\.touchActive\);\n(?=    \},)", '', must=False)
a.sub(r"    requestPointerLock: \(\) => [^\n]*\n", '', must=False)
a.sub(r"    this\.input\?\.setLookSettings\(s\.lookSensitivity, s\.invertY\);", '    this.input?.setLookSettings(s.lookSensitivity, s.reverseDrag);' + ('\n    if (this.player) this.player.walker.speedMultiplier = s.walkSpeed;' if special not in ('jonah', 'spider') else ''))
a.sub(r"      if \(this\.input\.touchActive\) this\.ui\.setTouchActive\(true\);\n", '')
a.sub(r"      if \(this\.mode === 'free' && !this\.input\.touchActive && !this\.input\.pointerLocked\) \{\n        this\.input\.requestPointerLock\(\);\n      \}\n|      if \(this\.mode === 'free' && !this\.input\.touchActive && !this\.input\.pointerLocked\) this\.input\.requestPointerLock\(\);\n", '', must=special != 'spider')
a.sub(r"this\.player\.update\(dt, snap, this\.settings\.reducedMotion\)", 'this.player.update(dt, snap)', must=special not in ('jonah', 'spider'))
a.sub(r"(this\.player\.update\(0, \{[^\n]*\}), true\)", r'\1)', must=False)
a.sub(r"if \(this\.ui\.blocking \|\| this\.input\.touchActive\) return;", 'if (this.ui.blocking) return;')
a.sub(r"    this\.opts\.viewport\.style\.cursor = id[^\n]*\n", '    this.input.controls.setPickable(id !== null);\n')
a.sub(r"    const (touchDevice|touch|touchUi) = this\.device\.touch && \(this\.device\.mobileUA \|\| this\.device\.smallScreen\);\n", '', must=False)
a.sub(r"    // Touch-capable laptops and tablets reported as desktops:[^\n]*\n    this\.d\.listen\(window, 'pointerdown', .*?\{ capture: true \}\);\n", '', must=False, flags=re.S)
# the story's camera
a.sub(r"    if \(!this\.turned && [^\n]*\n.*?\n    \}\n", '', must=False, flags=re.S)
a.sub(r"  /\*\* The viewer has found out how to turn the view[^\n]*\n  private turned = false;\n", '', must=False)
a.sub(r"      this\.rig\.look\(snap\.lookYaw, snap\.lookPitch\);\n", '', must=False)
a.sub(r"( *)(this\.director\.update\(modalPaused \? 0 : Math\.min\(realDt \* speed, 0\.1\), this\.camera\);\n)",
      r"\1// The visitor can turn their head while the story leads the camera.\n\1this.head.look(snap.lookYaw, snap.lookPitch);\n\1this.head.before();\n\1\2\1this.head.after(this.director.state.paused ? 0 : realDt);\n\1this.input.controls.storyPaused = this.director.state.paused;" + '\n')
a.sub(r"(  private readonly camera = new THREE\.PerspectiveCamera\([^\n]*\n)", r"\1  private readonly head = new StoryLook(this.camera);" + '\n')
# the free view depends on the screen's shape
a.sub(r"(  private resize\(\): void \{\n.*?\n)(    this\.camera\.aspect = [^\n]*\n)", r"\1\2    if (this.mode !== 'guided' && this.mode !== 'complete') this.camera.fov = fieldOfView(this.camera.aspect);" + '\n', flags=re.S)
a.sub(r"(  private enterFree(?:Mode)?\()", r"""  /** The story lets go of the camera, and the view gets the width it has for exploring. */
  private lookFreely(): void {
    this.head.release();
    this.camera.fov = fieldOfView(this.camera.aspect);
    this.camera.updateProjectionMatrix();
  }

\1""")
a.sub(r"(import \{ InputManager \} from '../controls/InputManager';\n)", r"\1import { StoryLook, fieldOfView } from '../controls/haram';" + '\n')
a.save()

# ---- the story's camera no longer turns itself (Moses and Abraham)
r = F('src/narrative/CameraRig.ts')
if 'headYaw' in r.t:
    r.sub(r"/\*\* Seconds the view stays where the viewer turned it[^\n]*\nconst HEAD_REST = [^\n]*\nconst HEAD_LIMIT = [^\n]*\n\n", '')
    r.sub(r"  /\*\* How far the viewer has turned away[^\n]*\n  private headYaw = 0;\n  private headPitch = 0;\n  private headRest = 0;\n  private readonly euler = [^\n]*\n", '')
    r.sub(r"    this\.headYaw = this\.headPitch = 0;\n", '')
    r.sub(r"  /\*\* The viewer turns their head;.*?\n  \}\n\n  private turn\(dt: number\): void \{\n.*?\n  \}\n\n", '', flags=re.S)
    r.sub(r"    this\.turn\(dt\);\n", '')
    r.save()
    x = F('tests/director.test.ts'); x.sub(r" look: \(\) => undefined,", ''); x.save()

# ---- styles
def cssrule(sel): return re.compile(rf"(?:^|(?<=\n)){re.escape(sel)} \{{\n.*?\n\}}\n\n?", re.S)
css = css.replace(f'''.{pre}-free-tools {{
  position: absolute;
  right: calc(12px + var(--safe-r));
  bottom: calc(14px + var(--safe-b));
  display: flex;
  flex-direction: column;
  align-items: flex-end;
''', f'''/* The lower corners belong to the controls (src/controls/haram): on computers the tools stand at
   the lower left, on touch screens, where the joystick is, below the bar at the top. */
.{pre}-free-tools {{
  position: absolute;
  left: calc(16px + var(--safe-l));
  bottom: calc(16px + var(--safe-b));
  display: flex;
  flex-direction: column;
  align-items: flex-start;
''')
if 'The lower corners belong' not in css: warn.append('ui.css: free tools rule')
for c in ('crosshair', 'lock-hint'):
    css, k = cssrule(f'.{pre}-{c}').subn('', css, 1)
    if not k: warn.append(f'ui.css: {c}')
rtl = f".{pre}-ui[dir='rtl'] .{pre}-free-tools {{\n  align-items: flex-start;\n}}"
if rtl not in css: warn.append('ui.css: rtl rule')
css = css.replace(rtl, f".{pre}-ui[dir='rtl'] .{pre}-free-tools {{\n  align-items: flex-end;\n}}")
css, k = re.subn(rf"/\* Touch devices: keep the lower-left corner free for the joystick\. \*/\n", '', css)
sel = f'.{pre}-touch .{pre}-free-tools .{pre}-btn-label'
at = css.find(sel)
if at < 0: warn.append('ui.css: touch labels')
css = css[:at] + f'''.{pre}-touch .{pre}-free-tools {{
  top: calc(66px + var(--safe-t));
  bottom: auto;
  left: calc(12px + var(--safe-l));
  right: calc(12px + var(--safe-r));
  flex-flow: row wrap;
  justify-content: flex-end;
  align-items: center;
  pointer-events: none;
}}

.{pre}-touch .{pre}-free-tools > * {{
  pointer-events: auto;
}}

.{pre}-ui.{pre}-touch[dir='rtl'] .{pre}-free-tools {{
  justify-content: flex-start;
  align-items: center;
}}

''' + css[at:]
css = css.rstrip('\n') + f'''

/* Narrow windows on a computer: only the pictures of the tools, so that the hint has room. */
@media (max-width: 900px) {{
  .{pre}-free-tools .{pre}-btn-label {{
    display: none;
  }}
}}
'''
css += f'''
/* The information panel ends above the zoom and mouse-look buttons. */
@media (min-width: 761px) and (min-height: 600px) {{
  .{pre}-ui:not(.{pre}-touch) .{pre}-info {{
    max-height: calc(100% - 252px - var(--safe-t) - var(--safe-b));
  }}
}}
'''
open(f'{P}/src/ui/ui.css', 'w').write(css)

# ---- words no longer used
gone = ['free.lockHint', 'free.tapHint', 'help.desktop.move', 'help.desktop.run', 'help.desktop.look', 'help.touch.move', 'help.touch.look', 'settings.sensitivity', 'settings.invertY']
if special == 'jonah': gone.remove('help.desktop.run'); gone += ['help.desktop.vertical', 'help.touch.vertical', 'controls.vertical']
for l in ('en', 'ckb', 'ar'):
    f = F(f'src/content/locales/{l}/ui.ts')
    for g in gone:
        f.sub(rf"^  '{re.escape(g)}':\s*(?:'(?:[^'\\]|\\.)*'|`[^`]*`|\"[^\"]*\"),?[^\n]*\n", '', flags=re.M)
    f.save()
print(name, 'ok' if not warn else '\n  '.join(['CHECK'] + warn))
