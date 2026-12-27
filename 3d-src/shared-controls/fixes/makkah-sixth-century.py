# Makkah: on foot or in the air, both with the shared controls; names of places are pointed at with the mouse.
import os, shutil
from _lib import F, ROOT
N = 'makkah-sixth-century'
shutil.copy(os.path.dirname(os.path.abspath(__file__)) + '/makkah/PlayerController.ts', f'{ROOT}/{N}/src/controls/PlayerController.ts')
with F(N, 'src/core/settings.ts') as f:
    f.rep("[['volume', 0, 1], ['lookSensitivity', 0.4, 2], ['textScale', 1, 1.4]] as const", "[\n      ['volume', 0, 1],\n      ['walkSpeed', SETTINGS_RANGES.speed.min, SETTINGS_RANGES.speed.max],\n      ['lookSensitivity', SETTINGS_RANGES.sensitivity.min, SETTINGS_RANGES.sensitivity.max],\n      ['textScale', 1, 1.4],\n    ] as const")
with F(N, 'src/ui/Names.ts') as f:
    f.rep('''  /** The label nearest the middle of the picture, within `reach` pixels. */
  atCentre(reach: number): NamedPlace | null {
    const [cx, cy] = [this.layer.clientWidth / 2, this.layer.clientHeight / 2];
''', '''  /** The label nearest a point of the picture (normalised device coordinates), within `reach` pixels. */
  nearest(ndcX: number, ndcY: number, reach: number): NamedPlace | null {
    const [cx, cy] = [((ndcX + 1) / 2) * this.layer.clientWidth, ((1 - ndcY) / 2) * this.layer.clientHeight];
''')
with F(N, 'src/ui/UI.ts') as f:
    f.rep('  rise(v: number): void;\n', '')
    f.rep('  private readonly lift: HTMLElement;\n', '')
    f.rep("  private readonly lookBody = h('span', { class: 'mk-look-body' });\n", '')
    f.sub(r"    this\.lift = h\([^\n]*\n", '')
    f.rep('      this.lift,\n', '')
    f.rep('    hud.appendChild(this.lookHint);\n', '')
    f.sub(r"    setText\(this\.lookBody,[^\n]*\n", '')
    f.sub(r"  /\*\* Acts for as long as it is pressed\. \*/\n  private holdButton\(.*?\n  \}\n\n", '', flags=16)
    f.rep('''    const table = (title: string, rows: ReadonlyArray<readonly [string, string]>): HTMLElement =>
      h('section', {}, [h('h3', {}, [title]), h('table',''', '''    const controls = controlHelp(resolveLanguage());
    const table = (title: string, moves: readonly string[], rows: ReadonlyArray<readonly [string, string]>): HTMLElement =>
      h('section', {}, [h('h3', {}, [title]), h('ul', { class: 'mk-moves' }, moves.map((move) => h('li', {}, [move]))), h('table',''')
    f.rep('table(t.desktop, t.rows', 'table(t.desktop, controls.desktop, t.rows')
    f.rep('table(t.touch, t.touchRows', 'table(t.touch, controls.touch, t.touchRows')
W = {
  'en': ('Read about the place you point at, or open and close the door of the Kaaba', "['Double-click', 'In the air: fly to the place you see']", 'W A S D to fly · Space up, C down · drag to look'),
  'ckb': ('خوێندنەوە لەبارەی ئەو شوێنەی نیشاندەرەکەی لەسەرە، یان کردنەوە و داخستنی دەرگای کەعبە', "['دوو کرتە', 'لە ئاسمان: فڕین بەرەو ئەو شوێنەی دەیبینیت']", 'W A S D بۆ فڕین · Space بۆ سەرەوە، C بۆ خوارەوە · ڕاکێشان بۆ سەیرکردن'),
  'ar': ('القراءة عن المكان الذي تشير إليه، أو فتح باب الكعبة وإغلاقه', "['نقرتان', 'في الجو: الطيران نحو المكان الذي تراه']", 'W A S D للطيران · Space للصعود، C للنزول · اسحب للنظر'),
}
for l, (point, double, hint) in W.items():
    with F(N, f'src/i18n/{l}/ui.ts') as f:
        f.sub(r"    lookWalk: [^\n]*\n    lookFly: [^\n]*\n", f"    flyHint: '{hint}',\n")
        f.sub(r"(    rows: \[\n)(?:[^\n]*\n){4}      \['(E [^']*)', '[^']*'\],\n", lambda m: f"{m[1]}      ['{m[2]}', '{point}'],\n")
        f.sub(r"(      \['Space / C'[^\n]*\n)", lambda m: f"{m[1]}      {double},\n")
        f.sub(r"(    touchRows: \[\n)(?:[^\n]*\n){2}", r"\1")
        f.rep("['▲ ▼'", "['↑ ↓'")
with F(N, 'src/app/App.ts') as f:
    f.rep('new PlayerController({ camera: this.camera, canvas: renderer.domElement, touchRoot: this.touchRoot, walk, getSettings: () => this.settings }));', '''new PlayerController({
      camera: this.camera,
      canvas: renderer.domElement,
      touchRoot: this.touchRoot,
      renderer,
      scene: this.scene,
      walk,
      getSettings: () => this.settings,
      language: resolveLanguage(),
      direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
      reducedMotion: () => this.reducedMotion,
      notify: (text) => this.toast(text, true),
      texts: strings().ui.hud,
    }));''')
    f.rep('''    player.onLockChange = () => this.refreshLookHint();
    player.onLooked = () => this.refreshLookHint();
''', '''    player.onTap = (x, y) => this.tap(x, y);
    player.onGoTo = (to) => this.flyThere(to);
''')
    f.rep('''      (p) => {
        player.exitLock();
        this.ui.openPlace(p.id);
      },
''', '''      (p) => this.ui.openPlace(p.id),
''')
    f.rep('''    if (this.player) {
      this.player.enabled = false;
      this.player.exitLock();
      this.player.setTouchControlsVisible(false);
    }
''', '')
    f.rep('''    player.enabled = !this.panelOpen && !this.paused;
    player.setTouchControlsVisible(this.touch);
''', '')
    f.rep('''      if (this.reducedMotion) this.fadeTransition(() => player.hover(to));
      else player.flyTo(to);
      return;
''', '''      this.flyThere(to);
      return;
''')
    f.rep('''  /** Turns to the sun''', '''  /** Turns to the sun''') if '  /** Turns to the sun' in f.t else None
    f.rep('''    if (this.player) {
      this.player.exitLock();
      this.player.enabled = false;
    }
''', '')
    f.rep("    if (this.player) this.player.enabled = this.mode === 'explore' && !this.panelOpen;\n", '')
    f.rep('''    if (this.player) {
      if (open) this.player.exitLock();
      this.player.enabled = !open && this.mode === 'explore' && !this.paused;
    }
''', '')
    f.sub(r"  private refreshLookHint\(\): void \{\n.*?\n  \}\n", '''  /** Tells the controls whether one goes about or has a panel open. */
  private refreshControls(): void {
    const exploring = this.mode === 'explore';
    this.player?.setMode(exploring && !this.paused && !this.panelOpen ? 'explore' : 'off', exploring);
    if (!exploring) this.player?.controls.resetZoom();
  }

  private flyThere(to: AirView): void {
    const { player } = this;
    if (this.reducedMotion) this.fadeTransition(() => player?.hover(to));
    else player?.flyTo(to);
  }
''', flags=16)
    f.rep('this.refreshLookHint()', 'this.refreshControls()', all=True)
    f.rep('''  private doorBefore(): Door | null {
    const door = this.m?.makkah.door;
    if (!door || this.transitioning || this.player?.travel !== 'walk') return null;
    if (!door.atDoor(this.camera.position, this.camera.getWorldDirection(this.lookingAt))) return null;
''', '''  private doorBefore(ndcX = 0, ndcY = 0): Door | null {
    const door = this.m?.makkah.door;
    if (!door || this.transitioning || this.player?.travel !== 'walk') return null;
    const { position } = this.camera;
    if (!door.atDoor(position, this.lookingAt.set(ndcX, ndcY, 0.5).unproject(this.camera).sub(position))) return null;
''')
    f.sub(r"  private inspectFocused\(\): void \{\n.*?\n  \}\n", '''  private inspectFocused(): void {
    if (this.panelOpen || this.paused || this.mode !== 'explore') return;
    if (this.doorBefore()) return this.turnDoor();
    const at = this.pointedAt();
    if (at) this.ui.openPlace(at.id);
  }

  /** A click or tap: turns the door of the Kaaba, or reads about the place whose name is there. */
  private tap(ndcX: number, ndcY: number): void {
    if (this.panelOpen || this.paused || this.mode !== 'explore') return;
    const at = this.names?.nearest(ndcX, ndcY, this.player?.controls.pointerLocked ? 46 : 12);
    if (at) this.ui.openPlace(at.id);
    else if (this.doorBefore(ndcX, ndcY)) this.turnDoor();
  }

  /** The name the visitor points at, with the mouse, or with the middle of the view when it is captured and on touch screens. */
  private pointedAt(): NamedPlace | null {
    const { player } = this;
    if (!player) return null;
    const middle = player.controls.device.isTouch || player.controls.pointerLocked;
    const at = middle ? { x: 0, y: 0 } : player.pointer;
    return at ? (this.names?.nearest(at.x, at.y, middle ? 46 : 12) ?? null) : null;
  }
''', flags=16)
    f.rep("(this.doorBefore() ?? this.names?.atCentre(46)?.id ?? null) : null;\n", '''(this.doorBefore() ?? this.pointedAt()?.id ?? null) : null;
    this.player?.controls.setPickable(near !== null);
''')
    f.rep('      rise: (v) => this.player?.setRise(v),\n', '')
    f.sub(r"      requestLook: \(\) => \{\n.*?\n      \},\n", '', flags=16)
    f.rep('bottom: small ? 96 : 104 }', 'bottom: small ? 210 : window.innerHeight < 500 ? 84 : 156 }')
with F(N, 'src/styles/ui.css') as f:
    f.sub(r"\.mk-lift \{.*?\n\}\n\.mk-touch\[data-travel='fly'\] \.mk-lift [^\n]*\n\.mk-lift \.mk-icon-btn [^\n]*\n\n?", '', flags=16)
    f.rep('  .mk-lift { bottom: 76px; }\n', ''); f.rep('  .mk-lift .mk-icon-btn { height: 44px; }\n', '')
    # Above the hint of the controls, clear of the zoom buttons.
    f.rep('''  left: var(--mk-l);
  right: var(--mk-r);
  bottom: var(--mk-b);
  display: flex;
  justify-content: center;
''', '''  left: 200px;
  right: 200px;
  bottom: calc(72px + env(safe-area-inset-bottom, 0px));
  display: flex;
  justify-content: center;
''')
    f.rep('  bottom: calc(96px + env(safe-area-inset-bottom, 0px));\n  transform: translateX(-50%);\n  display: inline-flex;', '  bottom: calc(152px + env(safe-area-inset-bottom, 0px));\n  transform: translateX(-50%);\n  display: inline-flex;')
    f.rep('@media (max-width: 1080px) {\n  .mk-segment-travel button span', '@media (max-width: 1360px) {\n  .mk-segment-travel button span')
    f.rep('  .mk-segment-travel { position: absolute; right: var(--mk-r); bottom: var(--mk-b); }\n', '''  .mk-segment-travel {
    position: absolute;
    left: 50%;
    bottom: calc(72px + env(safe-area-inset-bottom, 0px));
    transform: translateX(-50%);
  }
  /* Between the joystick and the zoom buttons. */
  .mk-touch .mk-segment-travel {
    left: 148px;
    right: 124px;
    bottom: calc(16px + env(safe-area-inset-bottom, 0px));
    justify-content: center;
    width: fit-content;
    margin: 0 auto;
    padding: 4px;
    transform: none;
  }
  .mk-touch .mk-segment-travel button { padding: 0 12px; }
''')
    f.rep('  .mk-segment-travel button span { display: inline; }\n', '  .mk-app:not(.mk-touch) .mk-segment-travel button span { display: inline; }\n')
    f.rep('  .mk-inspect { bottom: calc(170px + env(safe-area-inset-bottom, 0px)); }', '  .mk-inspect { bottom: calc(148px + env(safe-area-inset-bottom, 0px)); }\n  .mk-touch .mk-inspect { bottom: calc(220px + env(safe-area-inset-bottom, 0px)); }')
    f.rep('  .mk-touch .mk-bottom { left: 150px; }\n  .mk-segment-travel { position: static; padding: 4px; }\n', '''  .mk-touch .mk-bottom {
    left: calc(268px + env(safe-area-inset-left, 0px));
    right: calc(128px + env(safe-area-inset-right, 0px));
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    gap: 6px;
  }
  .mk-app .mk-segment-travel { position: static; margin: 0; padding: 4px; transform: none; }
  .mk-touch .mk-segment-travel button { padding: 0 10px; }
''')
    f.rep('  .mk-inspect { bottom: 74px; min-height: 36px; }', '  .mk-app .mk-inspect { bottom: 74px; min-height: 36px; }')
    f.sub(r"(^\.mk-keys \{)", '''.mk-moves {
  margin: 0 0 0.8em;
  padding-inline-start: 1.2em;
}
.mk-moves li { margin-block: 0.3em; }
''' + r"\1", flags=8)
