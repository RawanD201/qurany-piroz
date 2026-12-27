# The Night Journey: names of places over the view can be pointed at too.
from _lib import F
N = 'night-journey-al-isra'
with F(N, 'src/ui/Names.ts') as f:
    f.rep('''  /** The label nearest the middle of the picture, within `reach` pixels. */
  atCentre(reach: number): NamedPlace | null {
    const [cx, cy] = [this.layer.clientWidth / 2, this.layer.clientHeight / 2];
''', '''  /** The label nearest a point of the picture (normalised device coordinates), within `reach` pixels. */
  nearest(ndcX: number, ndcY: number, reach: number): NamedPlace | null {
    const [cx, cy] = [((ndcX + 1) / 2) * this.layer.clientWidth, ((1 - ndcY) / 2) * this.layer.clientHeight];
''')
with F(N, 'src/interaction/Interactions.ts') as f:
    f.rep(' *   - focusCenter(): what the screen centre points at (exploration crosshair).\n', ' *   - focusAt(): what one points at, with the mouse or the middle of the view.\n')
    f.rep('  focusCenter(ctx: Readonly<FrameContext>): FocusInfo | null {\n    return this.cast(0, 0, ctx, false);', '  focusAt(ndcX: number, ndcY: number, ctx: Readonly<FrameContext>): FocusInfo | null {\n    return this.cast(ndcX, ndcY, ctx, false);')
    f.sub(r"on a tap anywhere, but from the\n(\s*)// crosshair only nearby", r"on a tap anywhere, but while\n\1// pointing only nearby")
with F(N, 'src/app/App.ts') as f:
    f.rep('''  /** What the middle of the picture points at: a name first, then whatever stands there. */
  private centred(): PlaceRef | null {
    const named = this.names?.atCentre(46);
    if (named) return named.ref;
    const id = this.interactions?.focusCenter(this.ctx)?.id;
''', '''  /**
   * What the visitor points at, with the mouse, or with the middle of the view when it is captured and on
   * touch screens: a name first, then whatever stands there.
   */
  private pointedAt(): PlaceRef | null {
    const { player } = this;
    if (!player) return null;
    const middle = player.controls.device.isTouch || player.controls.pointerLocked;
    const at = middle ? { x: 0, y: 0 } : player.pointer;
    if (!at) return null;
    const named = this.names?.nearest(at.x, at.y, middle ? 46 : 12);
    if (named) return named.ref;
    const id = this.interactions?.focusAt(at.x, at.y, this.ctx)?.id;
''')
    f.rep('this.centred()', 'this.pointedAt()', all=True)
    f.rep('''      if (ref?.id !== this.focus?.id) {''', '''      this.player?.controls.setPickable(ref !== null);
      if (ref?.id !== this.focus?.id) {''')
