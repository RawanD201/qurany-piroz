#!/usr/bin/env python3
"""Puts the shared controls into a simulation of the second family (src/controls/PlayerController.ts, src/ui/UI.ts, src/styles/ui.css)."""
import re, sys, os, shutil
root, name = sys.argv[1], sys.argv[2]
P = f'{root}/{name}'
HERE = os.path.dirname(os.path.abspath(__file__))
warn = []

class F:
    def __init__(s, path): s.path = f'{P}/{path}'; s.t = open(s.path).read(); s.n = path
    def sub(s, pat, rep, n=1, must=True, flags=0):
        s.t, k = re.subn(pat, rep, s.t, count=n, flags=flags)
        if k == 0 and must: warn.append(f'{s.n}: no match for {pat[:100]!r}')
        return k
    def rep(s, a, b, must=True, all=False):
        if a not in s.t:
            if must: warn.append(f'{s.n}: not found {a[:100]!r}')
            return False
        s.t = s.t.replace(a, b) if all else s.t.replace(a, b, 1); return True
    def save(s): open(s.path, 'w').write(s.t)

def block(t, tag, keep):
    return re.sub(rf'[ \t]*/\*{tag}\*/\n(.*?)[ \t]*/\*END\*/\n', (lambda m: m.group(1)) if keep else '', t, flags=re.S)

css_text = open(f'{P}/src/styles/ui.css').read()
pre = re.search(r'\.(\w+)-(?:look-hint|crosshair)', css_text).group(1)
by_hand = name in ('noahs-flood', 'makkah-sixth-century')  # their walkers have rules of their own

# ---- the shared folder
shutil.rmtree(f'{P}/src/controls/haram', ignore_errors=True)
shutil.copytree(f'{HERE}/../haram', f'{P}/src/controls/haram')
if os.path.exists(f'{P}/src/controls/controls.css'): os.remove(f'{P}/src/controls/controls.css')

# ---- PlayerController
if not by_hand:
    old = open(f'{P}/src/controls/PlayerController.ts').read()
    trench, joseph = name == 'battle-of-the-trench', name == 'josephs-journey'
    shelter = re.search(r'readonly viewer: ViewerState = \{ (\w+): false \};', old)
    walk = re.search(r'/\*\*\n(.*?)\n \*/', old, re.S).group(1)
    walk = walk[walk.index(' * Walking' if ' * Walking' in walk else ' * collisions' if ' * collisions' in walk else ' * '):] if ' * Walking' in walk else ' * Collisions slide along walls, houses and other obstacles (WalkWorld.blocked); slopes steeper than\n * ~45° and the edge of the explorable areas (WalkWorld.inBounds) stop the walker.'
    t = open(f'{HERE}/PlayerController.b.ts').read()
    t = t.replace('/*DOC*/\n', walk + '\n')
    t = t.replace('/*TYPES*/', 'FrameContext, SpawnPoint, ViewerState, WalkWorld' if shelter else 'FrameContext, SpawnPoint, WalkWorld')
    t = t.replace('/*REASON*/', re.search(r'export type BlockReason = .*?;', old).group(0))
    t = t.replace('/*VIEWER*/\n', f'  {shelter.group(0)}\n' if shelter else '')
    t = t.replace('/*VIEWERUPDATE*/\n', f'    this.viewer.{shelter[1]} = this.walk.{shelter[1]}(this.x, this.z);\n' if shelter else '')
    t = t.replace('/*READONLY*/', '' if joseph else 'readonly ')
    t = t.replace('/*FREESTEEP*/', ' && !tooSteep(this.walk, x, z)' if trench else '').replace('/*OPENSTEEP*/', ' && !tooSteep(this.walk, x, z)' if trench else '')
    t = t.replace('/*OPENDOC*/', ' and one could walk away again (not on the wall of the trench)' if trench else '')
    t = t.replace('/*BOUNDS*/', '    return this.walk.inBounds(x, z);' if name.startswith('night') else
                  '    const [cx, cz] = this.walk.boundsCenter;\n    return Math.hypot(x - cx, z - cz) < this.walk.boundsRadius;' if joseph else
                  '    return Math.hypot(x, z) < this.walk.boundsRadius;')
    for tag, keep in (('TRENCH', trench), ('NOTTRENCH', not trench), ('JOSEPH', joseph)): t = block(t, tag, keep)
    if not trench: t = t.replace("import { clamp, damp } from '../core/math';", "import { damp } from '../core/math';")
    t = t.replace("import { clamp, damp }", "import { damp }")
    open(f'{P}/src/controls/PlayerController.ts', 'w').write(t)

# ---- settings
s = F('src/core/settings.ts')
s.sub(r"  /\*\* Look sensitivity multiplier[^\n]*\*/\n", '  /** Walking speed and look sensitivity, as multipliers (see SETTINGS_RANGES). */\n  walkSpeed: number;\n', must=False) or s.rep('  lookSensitivity: number;', '  walkSpeed: number;\n  lookSensitivity: number;')
s.sub(r"^  invertY: boolean;", '  reverseDrag: boolean;', flags=re.M)
s.rep('  lookSensitivity: 1,', '  walkSpeed: 1,\n  lookSensitivity: 1,')
s.sub(r"^  invertY: false,", '  reverseDrag: false,', flags=re.M)
s.sub(r"^( *)if \(typeof (\w+)\.lookSensitivity === 'number'[^\n]*\n", lambda m: ''.join(
    f"{m[1]}if (typeof {m[2]}.{k} === 'number' && isFinite({m[2]}.{k})) s.{k} = Math.min(SETTINGS_RANGES.{r}.max, Math.max(SETTINGS_RANGES.{r}.min, {m[2]}.{k}));\n"
    for k, r in (('walkSpeed', 'speed'), ('lookSensitivity', 'sensitivity'))), flags=re.M)
s.rep('invertY', 'reverseDrag', all=True)
s.sub(r"^(import .*?;\n)", r"import { SETTINGS_RANGES } from '../controls/haram/config';" + '\n' + r"\1", flags=re.M)
s.save()

# ---- the page's own interface
u = F('src/ui/UI.ts')
u.sub(r"  requestLook\(\): void;\n", '')
u.sub(r"  private readonly crosshair[^\n]*\n", ''); u.sub(r"  private readonly lookHint[^\n]*\n", '')
u.sub(r"    this\.crosshair = h\([^\n]*\n", '', must=not by_hand or name.startswith('noah'))
u.sub(r"    this\.lookHint = h\('button'.*?\n    this\.lookHint\.hidden = true;\n\n?", '', flags=re.S)
u.sub(r"      this\.crosshair,\n", '', must=False); u.sub(r"      this\.lookHint,\n", '', must=False)
u.sub(r"^ *this\.crosshair\.classList\.[^\n]*\n", '', n=0, flags=re.M)
u.sub(r"  (/\*\*[^\n]*\*/\n  )?setLookHint\(visible: boolean\): void \{\n.*?\n  \}\n\n", '', flags=re.S)
u.rep('crosshair & inspect prompt', 'inspect prompt', must=False); u.rep('captions with source labels, crosshair and', 'captions with source labels, and', must=False); u.rep(' crosshair &\n * inspect prompt', '\n * inspect prompt', must=False)
u.sub(r"range\('lookSensitivity', t\.sensitivity, [\d.]+, [\d.]+, [\d.]+\),(\s*)check\('invertY', t\.invertY\),",
      r"range('walkSpeed', controls.speed, speed.min, speed.max, speed.step),\1range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step),\1check('reverseDrag', controls.reverseDrag),")
u.rep("'invertY'", "'reverseDrag'", must=False, all=True)
u.rep("'volume' | 'lookSensitivity'", "'volume' | 'walkSpeed' | 'lookSensitivity'")
u.sub(r"(  openSettings\(\): void \{\n    const t = [^\n]*\n)", r"\1    const controls = controlTexts(resolveLanguage());" + '\n    const { speed, sensitivity } = SETTINGS_RANGES;\n')
if name != 'makkah-sixth-century':
    u.sub(r"(  openHelp\(\): void \{\n    const t = [^\n]*\n)", r"\1    const controls = controlHelp(resolveLanguage());" + f"\n    const list = (items: readonly string[]) => h('ul', {{ class: '{pre}-moves' }}, items.map((item) => h('li', {{}}, [item])));\n")
    u.rep("[h('h3', {}, [t.desktop]), table(t.rows)]", "[h('h3', {}, [t.desktop]), list(controls.desktop), table(t.rows)]")
    u.rep("[h('h3', {}, [t.touch]), table(t.touchRows)]", "[h('h3', {}, [t.touch]), list(controls.touch), table(t.touchRows)]")
u.sub(r"import \{([^}]*?),?\s*\} from '../i18n';", lambda m: m.group(0) if 'resolveLanguage' in m[1] else f"import {{{m[1].rstrip()}, resolveLanguage }} from '../i18n';")
last = [x for x in re.finditer(r"^import .*?;\n", u.t, flags=re.M | re.S)][-1]
u.t = u.t[:last.end()] + "import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';\n" + u.t[last.end():]
u.save()

# ---- words: the shared ones say how to move, turn and zoom
point = {'en': 'Inspect what you point at', 'ckb': 'سەیرکردنی ئەوەی نیشاندەرەکەی لەسەرە', 'ar': 'تفحّص ما تشير إليه'}
click = {'en': 'E or click', 'ckb': 'E یان کرتە', 'ar': 'E أو النقر'}
for l in ('en', 'ckb', 'ar'):
    w = F(f'src/i18n/{l}/ui.ts')
    for k in ('lookTitle', 'lookBody', 'sensitivity', 'invertY'):
        w.sub(rf"^    {k}: (?:'(?:[^'\\]|\\.)*'|\"[^\"]*\"),\n", '', flags=re.M, must=not (k == 'lookBody' and name.startswith('makkah')))
    if name != 'makkah-sixth-century':
        w.sub(r"(    rows: \[\n)(?:[^\n]*\n){4}([^\n]*\n)", lambda m: f"{m[1]}      ['{click[l]}', '{point[l]}'],\n" if re.match(r"\s*\['E ", m[2]) else warn.append(f'{l}: help row {m[2]}') or m[0])
        w.sub(r"(    touchRows: \[\n)(?:[^\n]*\n){2}", r"\1")
    w.save()

# ---- the app
if name != 'makkah-sixth-century':
    a = F('src/app/App.ts')
    a.sub(r"(new PlayerController\(\{.*?touchRoot: this\.touchRoot,)(\s*)(walk[^\n]*?getSettings: \(\) => this\.settings,?|walk.*?getSettings: \(\) => this\.settings,?)(\s*\}\);)",
          lambda m: m[1] + m[2] + 'renderer,' + m[2] + 'scene: this.scene,' + m[2] + m[3].rstrip(',') + ',' + ''.join(m[2] + x for x in (
              'language: resolveLanguage(),', "direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',", 'reducedMotion: () => this.reducedMotion,', 'notify: (text) => this.toast(text, true),')) + (m[4] if m[2] != ' ' else ' });'), flags=re.S)
    a.sub(r"    player\.onLockChange = [^\n]*\n", ''); a.sub(r"    player\.onLooked = [^\n]*\n", '')
    a.sub(r"^( *)if \(this\.player\) \{\n(?: *this\.player\.(?:enabled = false|exitLock\(\)|setTouchControlsVisible\(false\));\n)+ *\}\n", '', n=0, flags=re.M)
    a.sub(r"^ *if \(this\.player\) this\.player\.enabled = [^\n]*\n", '', n=0, flags=re.M)
    a.sub(r"^ *player\.enabled = [^\n]*\n", '', flags=re.M); a.sub(r"^ *player\.setTouchControlsVisible\([^\n]*\n", '', flags=re.M)
    a.sub(r"^ *this\.player\?\.exitLock\(\);\n", '', n=0, flags=re.M)
    a.sub(r"^ *const p = this\.player;\n *if \(p && p\.enabled && p\.lockSupported && !this\.touch\) p\.requestLock\(\);\n", '', flags=re.M)
    a.sub(r"^      requestLook: \(\) => \{\n.*?\n      \},\n", '', flags=re.M | re.S)
    a.sub(r"  private refreshLookHint\(\): void \{\n.*?\n  \}\n", """  /** Tells the controls whether one walks about, watches the story or has a panel open. */
  private refreshControls(): void {
    const { mode } = this;
    this.player?.setMode(this.paused || this.panelOpen ? 'off' : mode === 'free' ? 'explore' : mode === 'guided' ? 'story' : 'off', mode === 'free');
    if (mode === 'intro') this.player?.controls.resetZoom();
  }
""", flags=re.S)
    a.rep('this.refreshLookHint()', 'this.refreshControls()', all=True)
    a.sub(r"(    this\.ui\.setMode\('complete'\);\n)", r"\1    this.refreshControls();" + '\n')
    a.sub(r"(        this\.debugView = null;\n        this\.ui\.setMode\('guided'\);\n)", r"\1        this.refreshControls();" + '\n', must=False)
    a.sub(r"^      this\.director\.update\((.*)\);\n", lambda m: f"      const lead = () => this.director.update({m[1]});\n      if (this.player && this.mode === 'guided') this.player.followStory(Math.min(frameMs / 1000, 0.1), !this.timeline.playing, lead);\n      else lead();\n", flags=re.M)
    night = name.startswith('night')
    if not night:
        env = re.search(r"focusCenter\((\w[\w.]*)\)\?\.id", a.t)
        a.sub(r"id = inter\.focusCenter\((\w[\w.]*)\)\?\.id \?\? null;", 'id = this.pointedAt();')
        a.sub(r"(      if \(id !== this\.focusId\) \{\n)", r"      this.player?.controls.setPickable(id !== null);" + '\n' + r"\1")
        a.sub(r"  private inspectFocused\(\): void \{\n.*?\n  \}\n", """  private inspectFocused(): void {
    if (this.panelOpen || this.paused) return;
    const id = this.pointedAt();
    if (id) this.ui.openInfo(id);
  }

  /** What the visitor points at: under the mouse, or in the middle of the view when it is captured and on touch screens. */
  private pointedAt(): ObjectId | null {
    const { player, interactions } = this;
    if (!player || !interactions) return null;
    if (player.controls.device.isTouch || player.controls.pointerLocked) return interactions.focusCenter(ENV)?.id ?? null;
    return player.pointer ? interactions.pickAt(player.pointer.x, player.pointer.y, ENV) : null;
  }
""".replace('ENV', 'this.timeline.env' if name.startswith('noah') else 'this.env'), flags=re.S)
        body = re.search(r"  private updateInteractionUI\(.*?\n  \}\n", a.t, re.S).group(0)
        if len(re.findall(r"(?<![.\w])env\b", body)) == 1: a.t = a.t.replace(body, re.sub(r"    const env = this\.[\w.]+;\n", '', body))
    a.save()

# ---- comments that speak of the old dot in the middle
ia = F('src/interaction/Interactions.ts') if os.path.exists(f'{P}/src/interaction/Interactions.ts') else None
if ia:
    ia.rep('what the crosshair (screen centre) points at.', 'what the middle of the view points at.', must=False)
    ia.rep('What the screen centre is pointing at (for the crosshair prompt), or null.', 'What the middle of the view points at (during mouse look and on touch screens), or null.', must=False)
    ia.save()

# ---- styles
def cssrule(sel): return re.compile(rf"(?:^|(?<=\n)){re.escape(sel)} \{{\n.*?\n\}}\n\n?", re.S)
c = F('src/styles/ui.css')
# out of the lists of rules that others share, then the rules of their own
c.sub(rf"^\.{pre}-(?:crosshair|look-hint),\n", '', n=0, must=False, flags=re.M); c.rep(f', .{pre}-crosshair)', ')', must=False, all=True)
c.sub(rf"(?:/\*[^\n]*\*/\n)?(?:^[^\n{{}}@/]*\.{pre}-(?:crosshair|look-hint|look-title|look-body|look-text)[^\n{{}}]*,?\n)*^[^\n{{}}@/]*\.{pre}-(?:crosshair|look-hint|look-title|look-body|look-text)[^{{}}]*\{{[^{{}}]*\}}\n\n?", '', n=0, flags=re.M)
if re.search(r'crosshair|look-hint|look-title|look-body', c.t): warn.append('ui.css: leftovers ' + ', '.join(re.findall(r'[^\n]*(?:crosshair|look-hint|look-title|look-body)[^\n]*', c.t))[:300])
if name != 'makkah-sixth-century':
    c.sub(rf"(?:/\* Touch: keep[^\n]*\n)?^\.{pre}-touch\[data-mode='free'\] \.{pre}-hud-bottom \{{[^}}]*\}}\n", f"""/* Exploring: room for the controls (hint in the middle, zoom and mouse look on the right). */
.{pre}-app[data-mode='free'] .{pre}-hud-bottom {{
  bottom: calc(72px + var(--{pre}-safe-b));
  left: calc(200px + var(--{pre}-safe-l));
  right: calc(200px + var(--{pre}-safe-r));
}}

/* Touch: the joystick stands on the left, the zoom buttons on the right. */
.{pre}-touch[data-mode='free'] .{pre}-hud-bottom {{
  bottom: calc(16px + var(--{pre}-safe-b));
  left: calc(152px + var(--{pre}-safe-l));
  right: calc(74px + var(--{pre}-safe-r));
}}

/* A phone held sideways has "Walk faster" beside the joystick. */
@media (max-height: 420px) {{
  .{pre}-touch[data-mode='free'] .{pre}-hud-bottom {{
    left: calc(276px + var(--{pre}-safe-l));
  }}
}}
""", flags=re.M)
    c.sub(rf"(?:^/\* Touch free mode: keep[^\n]*\n)?^\[dir='rtl'\] \.{pre}-touch\[data-mode='free'\] \.{pre}-hud-bottom \{{[^}}]*\}}\n\n?", '', flags=re.M, must=False)
    c.sub(rf"(^\.{pre}-keys \{{)", f""".{pre}-moves {{
  margin: 0 0 0.8em;
  padding-inline-start: 1.2em;
}}

.{pre}-moves li {{
  margin-block: 0.3em;
}}

""" + r"\1", flags=re.M)
c.save()
for x in warn: print('  WARN', name, x)
