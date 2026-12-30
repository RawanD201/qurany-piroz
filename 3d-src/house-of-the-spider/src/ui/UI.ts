import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import './ui.css';
import { getLocale, joinList, num, sep, t } from '../content/i18n';
import { chooseLanguage, LANGUAGES } from '../content/locales';
import type { UiKey } from '../content/locales/en/ui';
import { arabicMeta, externalUrl, formatRef, getVerses, refText, sharesNextExplanation, translationMeta, verseLabel } from '../content/quran/quran';
import { SEGMENT_REF } from '../content/quran/segments';
import { getSegment, isSegmentId } from '../content/quran/segments';
import type { GuidedView, IUI, UIActions, UIMode, UIOptions } from '../core/modules';
import type {
  ChapterDefinition,
  Classification,
  FreeScene,
  HotspotDefinition,
  HotspotId,
  KeyVerseId,
  Settings,
  VerseRef,
  ViewpointId,
} from '../core/types';
import { append, button, clear, el, focusables, icon, iconButton, setText } from './dom';
import { PLAYBACK_SPEEDS } from '../app/settings';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

interface ModalEntry {
  node: HTMLElement;
  restoreFocus: Element | null;
  onClose?: () => void;
  /** Modals that cannot be dismissed with Escape (intro, error, completion handled separately). */
  sticky?: boolean;
}

const CLASS_ORDER: Classification[] = ['quran', 'interpretation', 'science', 'artistic'];

/** The verse's page on the Qurany Piroz website, with the Hevi translation and its footnote. */
const AYAT_PAGE = 'https://qurany-piroz.com/ayat/29/41';

/**
 * The HTML overlay: screens, HUD, narration, verse cards, information panels
 * and dialogs. Built with safe DOM APIs only; all text comes from the locale
 * bundle and the bundled Quran data.
 */
export class UI implements IUI {
  private readonly root: HTMLElement;
  private readonly actions: UIActions;
  private settings: Settings;
  private readonly chapters: readonly ChapterDefinition[];
  private readonly viewpoints: readonly ViewpointId[];
  private readonly hotspots: readonly HotspotDefinition[];
  private readonly websiteUrl: string;
  private _mode: UIMode = 'loading';
  private touch: boolean;
  private chapterIndex = 0;
  private narrationIndex: number | null = null;
  private keyVerseId: KeyVerseId | null = null;
  private scene: FreeScene = 'web';
  private infoId: HotspotId | null = null;
  private readonly modals: ModalEntry[] = [];
  private lastGuided = '';
  private pointer = { x: 0, y: 0 };
  private toastTimer = 0;
  private readonly listeners: Array<() => void> = [];
  private qualityLabel = '';

  // Persistent elements
  private readonly loading: HTMLElement;
  private readonly loadingBar: HTMLElement;
  private readonly loadingLabel: HTMLElement;
  private readonly hud: HTMLElement;
  private readonly cut: HTMLElement;
  private readonly hudMode: HTMLElement;
  private readonly hudChapter: HTMLElement;
  private readonly soundBtn: HTMLButtonElement;
  private readonly narration: HTMLElement;
  private readonly narrationTitle: HTMLElement;
  private readonly narrationCount: HTMLElement;
  private readonly narrationText: HTMLElement;
  private readonly narrationRefs: HTMLElement;
  private readonly narrationProgress: HTMLElement;
  private readonly narrationStatus: HTMLElement;
  private readonly playBtn: HTMLButtonElement;
  private readonly speedBtn: HTMLButtonElement;
  private readonly prevBtn: HTMLButtonElement;
  private readonly nextBtn: HTMLButtonElement;
  private readonly collapseBtn: HTMLButtonElement;
  private readonly keyVerse: HTMLElement;
  private readonly freeTools: HTMLElement;
  private readonly sceneButtons: Map<FreeScene, HTMLButtonElement> = new Map();
  private readonly freeState: HTMLElement;
  private readonly infoPanel: HTMLElement;
  private readonly hoverLabel: HTMLElement;
  /** The mouse is captured: the middle of the view is what the visitor points at. */
  private centred = false;
  private readonly toastEl: HTMLElement;
  private readonly modalLayer: HTMLElement;
  private readonly live: HTMLElement;

  constructor(opts: UIOptions) {
    this.root = opts.root;
    this.actions = opts.actions;
    this.settings = { ...opts.settings };
    this.chapters = opts.chapters;
    this.viewpoints = opts.viewpoints;
    this.hotspots = opts.hotspots;
    this.websiteUrl = opts.websiteUrl;
    this.touch = opts.isTouch;
    this.root.classList.add('rt-ui');
    this.root.setAttribute('lang', getLocale().code);
    this.root.setAttribute('dir', getLocale().dir);

    // Screen-reader live region for narration and toasts.
    this.live = el('div', { class: 'rt-sr-only', attrs: { 'aria-live': 'polite', role: 'status' } });

    // Loading
    this.loadingBar = el('div', { class: 'rt-loading-bar-fill' });
    this.loadingLabel = el('p', { class: 'rt-loading-label', text: t('loading.title') });
    this.loading = el(
      'div',
      { class: 'rt-loading', attrs: { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': t('loading.title') } },
      el('h1', { class: 'rt-title', text: t('app.title') }),
      el('div', { class: 'rt-loading-bar' }, this.loadingBar),
      this.loadingLabel,
    );

    // HUD
    this.hudMode = el('span', { class: 'rt-hud-mode' });
    this.hudChapter = el('span', { class: 'rt-hud-chapter' });
    this.soundBtn = iconButton('sound', t('hud.mute'), () => this.toggleMute());
    this.hud = el(
      'header',
      { class: 'rt-hud', attrs: { 'aria-label': t('app.title') } },
      el('div', { class: 'rt-hud-left' }, this.hudMode, this.hudChapter),
      el(
        'nav',
        { class: 'rt-hud-right', attrs: { 'aria-label': t('hud.menu') } },
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { showLabel: true, class: 'rt-hide-narrow' }),
        iconButton('list', t('hud.chapters'), () => this.openChapters(), { showLabel: true, class: 'rt-hide-narrow' }),
        iconButton('pin', t('hud.places'), () => this.openPlaces(), { showLabel: true, class: 'rt-hide-narrow' }),
        this.soundBtn,
        iconButton('help', t('hud.help'), () => this.openHelp()),
        iconButton('menu', t('hud.menu'), () => this.actions.openPause(), { showLabel: true }),
      ),
    );

    // Narration card (guided)
    this.narrationCount = el('span', { class: 'rt-narr-count' });
    this.narrationTitle = el('h2', { class: 'rt-narr-title' });
    this.narrationText = el('p', { class: 'rt-narr-text' });
    this.narrationRefs = el('div', { class: 'rt-narr-refs', attrs: { 'aria-label': t('guided.references') } });
    this.narrationProgress = el('div', { class: 'rt-progress-fill' });
    this.narrationStatus = el('span', { class: 'rt-narr-status', attrs: { 'aria-live': 'polite' } });
    this.prevBtn = iconButton('prev', t('guided.previous'), () => this.actions.guidedPrev());
    this.playBtn = iconButton('pause', t('guided.pause'), () => this.actions.guidedTogglePause());
    this.speedBtn = el('button', {
      class: 'rt-btn rt-speed',
      attrs: { type: 'button' },
      on: { click: () => this.cycleSpeed() },
    });
    this.nextBtn = iconButton('next', t('guided.next'), () => this.actions.guidedNext(), { class: 'rt-next' });
    this.collapseBtn = el('button', {
      class: 'rt-btn rt-icon-btn rt-collapse',
      text: '\u2013',
      attrs: { type: 'button', 'aria-label': t('guided.hideText'), 'aria-expanded': 'true', title: t('guided.hideText') },
      on: {
        click: () => {
          const collapsed = this.narration.classList.toggle('rt-collapsed');
          this.collapseBtn.setAttribute('aria-expanded', String(!collapsed));
          this.collapseBtn.textContent = collapsed ? '+' : '\u2013';
          const label = collapsed ? t('guided.showText') : t('guided.hideText');
          this.collapseBtn.setAttribute('aria-label', label);
          this.collapseBtn.title = label;
        },
      },
    });
    this.narration = el(
      'section',
      { class: 'rt-narration', attrs: { 'aria-label': t('hud.guidedMode') } },
      el('div', { class: 'rt-narr-head' }, this.narrationCount, el('span', { class: 'rt-narr-head-end' }, this.narrationStatus, this.speedBtn)),
      this.narrationTitle,
      el('p', { class: 'rt-narr-speaker', text: t('guided.narrator') }),
      this.narrationText,
      this.narrationRefs,
      el('div', { class: 'rt-progress', attrs: { 'aria-hidden': 'true' } }, this.narrationProgress),
      el(
        'div',
        { class: 'rt-narr-controls' },
        this.prevBtn,
        this.playBtn,
        iconButton('replay', t('guided.replay'), () => this.actions.guidedReplay()),
        this.nextBtn,
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { class: 'rt-show-narrow' }),
        el('span', { class: 'rt-spacer' }),
        this.collapseBtn,
        iconButton('walk', t('guided.exploreHere'), () => this.actions.exploreHere(), { showLabel: true }),
        iconButton('exit', t('guided.exit'), () => this.actions.exitGuided(), { class: 'rt-hide-narrow' }),
      ),
    );

    // Key verse card (a phrase of 29:41, or a whole verse)
    this.keyVerse = el('aside', { class: 'rt-keyverse', attrs: { 'aria-live': 'polite' } });

    // Free-mode tools: the moment shown, viewpoints, the spinning, the guided account
    const sceneGroup = el('div', { class: 'rt-segmented', attrs: { role: 'group', 'aria-label': t('free.scene') } });
    for (const [scene, key] of [
      ['web', 'free.sceneWeb'],
      ['storm', 'free.sceneStorm'],
      ['nest', 'free.sceneNest'],
    ] as Array<[FreeScene, UiKey]>) {
      const b = el('button', {
        class: 'rt-btn rt-seg',
        text: t(key),
        attrs: { type: 'button', 'aria-pressed': 'false' },
        on: { click: () => this.actions.freeWorld(scene) },
      });
      this.sceneButtons.set(scene, b);
      sceneGroup.appendChild(b);
    }
    this.freeState = el('span', { class: 'rt-free-state', attrs: { 'aria-live': 'polite' } });
    this.freeTools = el(
      'div',
      { class: 'rt-free-tools' },
      this.freeState,
      sceneGroup,
      iconButton('eye', t('free.viewpoints'), () => this.openViewpoints(), { showLabel: true, class: 'rt-tool' }),
      iconButton('replay', t('free.watchBuilding'), () => this.actions.replayBuilding(), { showLabel: true, class: 'rt-tool' }),
      iconButton('compass', t('free.startGuided'), () => this.actions.selectChapter(0), { showLabel: true, class: 'rt-tool' }),
    );

    // Info panel
    this.infoPanel = el('aside', { class: 'rt-info', attrs: { 'aria-live': 'polite', hidden: true } });

    this.hoverLabel = el('div', { class: 'rt-hover-label', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.toastEl = el('div', { class: 'rt-toast', attrs: { role: 'status', hidden: true } });
    this.cut = el('div', { class: 'rt-cut', attrs: { 'aria-hidden': 'true' } });
    this.modalLayer = el('div', { class: 'rt-modal-layer' });

    append(
      this.root,
      this.live,
      this.cut,
      this.hud,
      this.keyVerse,
      this.narration,
      this.freeTools,
      this.infoPanel,
      this.hoverLabel,
      this.toastEl,
      this.modalLayer,
      this.loading,
    );

    const onMove = (e: PointerEvent) => {
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
    };
    const onKey = (e: KeyboardEvent) => this.onKeyDown(e);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('keydown', onKey, true);
    this.listeners.push(() => window.removeEventListener('pointermove', onMove));
    this.listeners.push(() => window.removeEventListener('keydown', onKey, true));

    this.setSettings(this.settings);
    this.setTouchActive(this.touch);
    this.setFreeWorldState('web');
    this.setMode('loading');
  }

  // ------------------------------------------------------------------ helpers

  get mode(): UIMode {
    return this._mode;
  }

  get infoOpen(): boolean {
    return this.infoId !== null;
  }

  get blocking(): boolean {
    return this.modals.length > 0 || this._mode === 'loading' || this._mode === 'intro' || this._mode === 'error';
  }

  /** Set the quality description shown on the intro screen. */
  setQualityLabel(label: string): void {
    this.qualityLabel = label;
  }

  private announce(text: string): void {
    this.live.textContent = '';
    window.setTimeout(() => (this.live.textContent = text), 30);
  }

  private onKeyDown(e: KeyboardEvent): void {
    const top = this.modals[this.modals.length - 1];
    if (!top) return;
    if (e.key === 'Escape' && !top.sticky) {
      e.preventDefault();
      e.stopPropagation();
      this.closeTopModal();
      return;
    }
    if (e.key === 'Tab') {
      const f = focusables(top.node);
      if (f.length === 0) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  /** Closes the topmost dismissable overlay. Returns true if something was closed. */
  handleEscape(): boolean {
    const top = this.modals[this.modals.length - 1];
    if (top && !top.sticky) {
      this.closeTopModal();
      return true;
    }
    if (this.infoId) {
      this.closeInfo();
      return true;
    }
    return false;
  }

  private openModal(title: string, body: Node[], opts: { wide?: boolean; sticky?: boolean; onClose?: () => void; className?: string } = {}): HTMLElement {
    const titleId = `rt-dlg-${Math.random().toString(36).slice(2, 8)}`;
    const closeBtn = opts.sticky ? null : iconButton('close', t('common.close'), () => this.closeTopModal(), { class: 'rt-dialog-close' });
    const dialog = el(
      'div',
      {
        class: `rt-dialog ${opts.wide ? 'rt-dialog-wide' : ''} ${opts.className ?? ''}`.trim(),
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      },
      el('div', { class: 'rt-dialog-head' }, el('h2', { class: 'rt-dialog-title', text: title, attrs: { id: titleId } }), closeBtn),
      el('div', { class: 'rt-dialog-body' }, ...body),
    );
    const scrim = el('div', { class: 'rt-scrim' }, dialog);
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim && !opts.sticky) this.closeTopModal();
    });
    // Hide underlying modal while a new one is on top.
    const prev = this.modals[this.modals.length - 1];
    if (prev) prev.node.hidden = true;
    this.modalLayer.appendChild(scrim);
    this.modals.push({ node: scrim, restoreFocus: document.activeElement, onClose: opts.onClose, sticky: opts.sticky });
    this.actions.overlayChanged(true);
    window.setTimeout(() => {
      const f = focusables(dialog);
      (f.find((x) => !x.classList.contains('rt-dialog-close')) ?? f[0] ?? dialog).focus();
    }, 20);
    return dialog;
  }

  private closeTopModal(): void {
    const top = this.modals.pop();
    if (!top) return;
    top.node.remove();
    const prev = this.modals[this.modals.length - 1];
    if (prev) prev.node.hidden = false;
    top.onClose?.();
    if (top.restoreFocus instanceof HTMLElement && document.contains(top.restoreFocus)) top.restoreFocus.focus();
    this.actions.overlayChanged(this.blocking);
  }

  private closeAllModals(): void {
    while (this.modals.length) {
      const m = this.modals.pop() as ModalEntry;
      m.node.remove();
    }
    this.actions.overlayChanged(this.blocking);
  }

  // ------------------------------------------------------------------ modes

  setLoading(progress: number, label: string): void {
    const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
    this.loadingBar.style.width = `${pct}%`;
    this.loading.setAttribute('aria-valuenow', String(pct));
    setText(this.loadingLabel, label);
  }

  hideLoading(): void {
    this.loading.classList.add('rt-fade-out');
    window.setTimeout(() => (this.loading.hidden = true), 600);
  }

  setMode(mode: UIMode): void {
    if ((mode === 'guided' || mode === 'free') && this.modals.length) this.closeAllModals();
    this._mode = mode;
    this.root.dataset.mode = mode;
    const inWorld = mode === 'guided' || mode === 'free';
    this.hud.hidden = !inWorld;
    this.narration.hidden = mode !== 'guided';
    this.freeTools.hidden = mode !== 'free';
    if (mode !== 'guided') this.showKeyVerse(null);
    setText(this.hudMode, mode === 'guided' ? t('hud.guidedMode') : mode === 'free' ? t('hud.freeMode') : '');
    this.hudChapter.hidden = mode !== 'guided';
    if (!inWorld) {
      this.setHoverLabel(null);
    }
    this.actions.overlayChanged(this.blocking);
  }

  showIntro(): void {
    this.closeAllModals();
    this.setMode('intro');
    const body = [
      this.languagePicker(),
      el('p', { class: 'rt-intro-sub', text: t('app.subtitle') }),
      el('p', { class: 'rt-intro-lead', text: t('intro.lead') }),
      el(
        'div',
        { class: 'rt-actions rt-intro-actions' },
        el(
          'button',
          { class: 'rt-btn rt-primary rt-big', attrs: { type: 'button' }, on: { click: () => this.actions.startGuided() } },
          el('span', { class: 'rt-big-label', text: t('intro.guided') }),
          el('span', { class: 'rt-big-hint', text: t('intro.guidedHint') }),
        ),
        el(
          'button',
          { class: 'rt-btn rt-big', attrs: { type: 'button' }, on: { click: () => this.actions.startFree() } },
          el('span', { class: 'rt-big-label', text: t('intro.free') }),
          el('span', { class: 'rt-big-hint', text: t('intro.freeHint') }),
        ),
      ),
      el(
        'section',
        { class: 'rt-notice', attrs: { 'aria-label': t('intro.noticeTitle') } },
        el('h3', { text: t('intro.noticeTitle') }),
        el('p', { text: t('intro.notice1') }),
        el('p', { text: t('intro.notice2') }),
        el('p', {}, t('intro.notice3'), ' ', el('button', { class: 'rt-inline-link', text: t('pause.commentary'), attrs: { type: 'button' }, on: { click: () => this.openCommentary() } })),
        el('p', { text: t('intro.notice4') }),
      ),
      el(
        'div',
        { class: 'rt-actions rt-actions-secondary' },
        button(t('hud.help'), () => this.openHelp()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('pause.about'), () => this.openAbout()),
        el('a', { class: 'rt-btn rt-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
      el('p', { class: 'rt-small', text: `${t('intro.sound')} ${this.qualityLabel ? sep().trimStart() + t('intro.quality', { level: this.qualityLabel }) : ''}` }),
    ];
    this.openModal(t('app.title'), body, { sticky: true, wide: true, className: 'rt-intro' });
    this.actions.overlayChanged(true);
  }

  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('error');
    const titleKey: UiKey = kind === 'webgl' ? 'error.webglTitle' : kind === 'context-lost' ? 'error.contextLostTitle' : 'error.genericTitle';
    const textKey: UiKey = kind === 'webgl' ? 'error.webglText' : kind === 'context-lost' ? 'error.contextLostText' : 'error.genericText';
    const body: Node[] = [el('p', { text: t(textKey) })];
    if (detail) body.push(el('p', { class: 'rt-small', text: detail }));
    body.push(
      el(
        'div',
        { class: 'rt-actions' },
        kind !== 'webgl' ? button(t('error.reload'), () => window.location.reload(), 'rt-primary') : null,
        button(t('error.textVersion'), () => this.openTextVersion(), kind === 'webgl' ? 'rt-primary' : ''),
        el('a', { class: 'rt-btn', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
    );
    this.openModal(
      t(titleKey),
      body,
      { sticky: true },
    );
  }

  showCompletion(): void {
    this.closeAllModals();
    this.setMode('complete');
    this.openModal(
      t('complete.title'),
      [
        el('p', { text: t('complete.text') }),
        el(
          'div',
          { class: 'rt-actions rt-actions-column' },
          button(t('complete.review'), () => this.openPassages(), 'rt-primary'),
          button(t('pause.commentary'), () => this.openCommentary()),
          button(t('complete.replayBuilding'), () => {
            this.closeAllModals();
            this.actions.replayBuilding();
          }),
          button(t('complete.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          button(t('complete.free'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
          }),
          el('a', { class: 'rt-btn rt-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
        ),
      ],
      {
        onClose: () => {
          if (this._mode === 'complete') this.actions.exploreHere();
        },
      },
    );
  }

  openPause(): void {
    if (this.modals.length) return;
    const guided = this._mode === 'guided';
    this.openModal(t('pause.title'), [
      el(
        'div',
        { class: 'rt-actions rt-actions-column' },
        button(t('pause.resume'), () => this.closePause(), 'rt-primary'),
        guided
          ? button(t('pause.exitGuided'), () => {
              this.closeAllModals();
              this.actions.exitGuided();
            })
          : button(t('pause.startGuided'), () => {
              this.closeAllModals();
              this.actions.selectChapter(0);
            }),
        button(t('hud.chapters'), () => this.openChapters()),
        button(t('verses.allPassages'), () => this.openPassages()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('hud.help'), () => this.openHelp()),
        button(t('pause.about'), () => this.openAbout()),
        button(t('pause.commentary'), () => this.openCommentary()),
        button(t('pause.textVersion'), () => this.openTextVersion()),
        button(t('pause.restart'), () => {
          this.closeAllModals();
          this.actions.restart();
        }),
        el('a', { class: 'rt-btn rt-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
    ], { onClose: () => this.actions.resume() });
  }

  get pauseOpen(): boolean {
    return this.modals.length > 0;
  }

  closePause(): void {
    this.closeAllModals();
    this.actions.resume();
  }

  // ------------------------------------------------------------------ guided

  setChapter(index: number): void {
    this.chapterIndex = index;
    const ch = this.chapters[index];
    const text = getLocale().chapters[ch.id];
    setText(this.narrationTitle, text.title);
    setText(this.narrationCount, t('hud.chapterOf', { n: index + 1, total: this.chapters.length }));
    setText(this.hudChapter, `${num(index + 1)}. ${text.title}`);
    clear(this.narrationRefs);
    for (const ref of ch.refs) {
      this.narrationRefs.appendChild(
        el('button', {
          class: 'rt-chip',
          text: formatRef(ref),
          attrs: { type: 'button', title: t('info.openVerses') },
          on: { click: () => this.openVerses([ref]) },
        }),
      );
    }
    this.narrationIndex = null;
    setText(this.narrationText, '');
    this.lastGuided = '';
  }

  updateGuided(view: GuidedView): void {
    const key = `${view.chapterIndex}|${view.paused}|${view.chapterEnded}|${view.autoAdvanceIn === null ? 'n' : Math.ceil(view.autoAdvanceIn)}|${view.canPrev}|${view.canNext}`;
    this.narrationProgress.style.transform = `scaleX(${Math.max(0, Math.min(1, view.progress))})`;
    if (key === this.lastGuided) return;
    this.lastGuided = key;
    clear(this.playBtn);
    this.playBtn.appendChild(icon(view.paused ? 'play' : 'pause'));
    const label = view.paused ? t('guided.resume') : t('guided.pause');
    this.playBtn.setAttribute('aria-label', label);
    this.playBtn.title = label;
    this.prevBtn.disabled = !view.canPrev;
    this.nextBtn.disabled = !view.canNext && !view.chapterEnded;
    let status = '';
    if (view.paused) status = t('guided.paused');
    else if (view.autoAdvanceIn !== null) status = t('guided.autoNext', { s: Math.max(1, Math.ceil(view.autoAdvanceIn)) });
    setText(this.narrationStatus, status);
    this.narration.classList.toggle('rt-ended', view.chapterEnded);
  }

  showNarration(lineIndex: number | null): void {
    if (lineIndex === this.narrationIndex) return;
    this.narrationIndex = lineIndex;
    const ch = this.chapters[this.chapterIndex];
    const lines = getLocale().chapters[ch.id].narration;
    const text = lineIndex !== null && lineIndex >= 0 ? (lines[lineIndex] ?? '') : '';
    this.narrationText.classList.remove('rt-fade-in');
    void this.narrationText.offsetWidth;
    this.narrationText.classList.add('rt-fade-in');
    setText(this.narrationText, text);
    if (text) this.announce(text);
  }

  /** Current narration line (for optional speech). */
  narrationLine(chapterIndex: number, lineIndex: number): string {
    const ch = this.chapters[chapterIndex];
    return getLocale().chapters[ch.id].narration[lineIndex] ?? '';
  }

  showKeyVerse(id: KeyVerseId | null): void {
    if (id === this.keyVerseId) return;
    this.keyVerseId = id;
    clear(this.keyVerse);
    if (!id) {
      this.keyVerse.classList.remove('rt-visible');
      return;
    }
    const card = el('div', { class: 'rt-keyverse-card' });
    let ref: VerseRef;
    if (isSegmentId(id)) {
      const seg = getSegment(id, getLocale().translationId);
      ref = seg.ref;
      if (this.settings.showArabic) card.appendChild(el('p', { class: 'rt-arabic', text: seg.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
      card.appendChild(this.translationText(seg.translation));
    } else {
      ref = id;
      const verses = getVerses(ref, getLocale().translationId);
      verses.forEach((v, i) => {
        if (this.settings.showArabic) card.appendChild(el('p', { class: 'rt-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
        if (!sharesNextExplanation(verses, i)) card.appendChild(this.translationText(v.translation));
      });
    }
    card.appendChild(
      el(
        'p',
        { class: 'rt-keyverse-ref' },
        el('button', {
          class: 'rt-chip',
          text: formatRef(ref),
          attrs: { type: 'button', title: t('keyverse.fullVerse') },
          on: { click: () => this.openVerses([ref]) },
        }),
        this.externalLink(ref),
        el('span', { class: 'rt-small', text: isSegmentId(id) ? `${t('keyverse.phraseOf', { ref: refText(ref) })}${sep()}${t('keyverse.translation')}` : t('keyverse.translation') }),
      ),
    );
    this.keyVerse.appendChild(card);
    this.keyVerse.classList.add('rt-visible');
  }

  /** Link to the verse on Quran.com (new tab). */
  private externalLink(ref: VerseRef): HTMLAnchorElement {
    return el('a', {
      class: 'rt-chip rt-chip-link',
      text: `${t('keyverse.external')} \u2197`,
      attrs: { href: externalUrl(ref), target: '_blank', rel: 'noopener noreferrer', title: t('keyverse.externalTitle', { ref: refText(ref) }) },
    });
  }

  // ------------------------------------------------------------------ info

  openInfo(id: HotspotId): void {
    const info = getLocale().hotspots[id];
    if (!info) return;
    this.infoId = id;
    clear(this.infoPanel);
    const labels = getLocale().classifications;
    const statements = el('ul', { class: 'rt-statements' });
    for (const kind of CLASS_ORDER) {
      for (const s of info.statements.filter((x) => x.kind === kind)) {
        const li = el(
          'li',
          { class: `rt-statement rt-kind-${s.kind}` },
          el('span', { class: `rt-tag rt-tag-${s.kind}`, text: labels[s.kind].label }),
          el('span', { class: 'rt-statement-text', text: s.text }),
        );
        if (s.refs?.length) {
          const refs = el('span', { class: 'rt-statement-refs' });
          for (const r of s.refs) {
            refs.appendChild(el('button', { class: 'rt-chip rt-chip-small', text: formatRef(r), attrs: { type: 'button' }, on: { click: () => this.openVerses([r]) } }));
          }
          li.appendChild(refs);
        }
        statements.appendChild(li);
      }
    }
    append(
      this.infoPanel,
      el(
        'div',
        { class: 'rt-info-head' },
        el('h2', { class: 'rt-info-title', text: info.title }),
        iconButton('close', t('common.close'), () => this.closeInfo(), { class: 'rt-info-close' }),
      ),
      el('div', { class: 'rt-info-body' },
        el('p', { class: 'rt-info-summary', text: info.summary }),
        el('h3', { text: t('info.role') }),
        el('p', { text: info.role }),
        el('h3', { text: t('info.sources') }),
        statements,
        info.refs.length ? button(t('info.openVerses'), () => this.openVerses(info.refs), 'rt-primary rt-small-btn') : null,
        this.legend(),
      ),
    );
    this.infoPanel.hidden = false;
    this.infoPanel.classList.add('rt-visible');
    this.announce(info.title);
  }

  closeInfo(): void {
    this.infoId = null;
    this.infoPanel.classList.remove('rt-visible');
    this.infoPanel.hidden = true;
  }

  private legend(): HTMLElement {
    const labels = getLocale().classifications;
    return el(
      'details',
      { class: 'rt-legend' },
      el('summary', { text: t('info.legend') }),
      el(
        'ul',
        {},
        ...CLASS_ORDER.map((k) =>
          el('li', {}, el('span', { class: `rt-tag rt-tag-${k}`, text: labels[k].label }), el('span', { text: ` ${labels[k].description}` })),
        ),
      ),
    );
  }

  // ------------------------------------------------------------------ verses

  private verseList(refs: VerseRef[]): HTMLElement {
    const list = el('div', { class: 'rt-verses' });
    for (const ref of refs) {
      const group = el(
        'section',
        { class: 'rt-verse-group' },
        el('h3', { class: 'rt-verse-group-title' }, formatRef(ref), ' ', this.externalLink(ref)),
      );
      const verses = getVerses(ref, getLocale().translationId);
      verses.forEach((v, i) => {
        group.appendChild(
          el(
            'article',
            { class: 'rt-verse' },
            el('p', { class: 'rt-verse-key', text: t('verses.ayah', { key: verseLabel(v) }) }),
            el('p', { class: 'rt-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
            sharesNextExplanation(verses, i) ? null : this.translationText(v.translation),
          ),
        );
      });
      list.appendChild(group);
    }
    return list;
  }

  /**
   * The verse's translation in the current language. In Arabic the text is an
   * explanation (al-Tafsir al-Muyassar), so it is labelled as tafsir.
   */
  private translationText(text: string, tag: 'p' | 'span' = 'p'): HTMLElement {
    const meta = translationMeta(getLocale().translationId);
    const lang = meta.language ?? getLocale().code;
    const dir = lang === 'ar' || lang === 'ckb' ? 'rtl' : 'ltr';
    if (meta.kind !== 'tafsir') return el(tag, { class: 'rt-translation', text, attrs: { lang, dir } });
    return el(
      tag,
      { class: 'rt-translation rt-tafsir', attrs: { lang, dir } },
      el('span', { class: 'rt-tafsir-label', text: t('verses.tafsirLabel') }),
      ' ',
      text,
    );
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const current = getLocale().code;
    return el(
      'div',
      { class: 'rt-lang', attrs: { role: 'group', 'aria-label': t('settings.language') } },
      ...LANGUAGES.map((l) =>
        el('button', {
          class: `rt-btn rt-lang-btn${l.code === current ? ' rt-active' : ''}`,
          text: l.name,
          attrs: { type: 'button', lang: l.code, dir: l.code === 'en' ? 'ltr' : 'rtl', 'aria-pressed': l.code === current ? 'true' : 'false' },
          on: { click: () => (l.code === current ? undefined : chooseLanguage(l.code)) },
        }),
      ),
    );
  }

  private attribution(): HTMLElement {
    return el(
      'footer',
      { class: 'rt-attribution' },
      el('p', {}, t('verses.arabicSource'), ' ', el('a', { text: 'tanzil.net', attrs: { href: arabicMeta.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
      el('p', { text: t('verses.translationSource') }),
      el('p', { class: 'rt-small', text: `${arabicMeta.title} ${arabicMeta.version ?? ''}${sep()}${translationMeta(getLocale().translationId).translator ?? ''}` }),
    );
  }

  openVerses(refs: VerseRef[], title?: string): void {
    this.openModal(title ?? t('verses.title'), [this.verseList(refs), button(t('verses.allPassages'), () => this.openPassages()), this.attribution()], { wide: true });
  }

  private openVersesForContext(): void {
    if (this._mode === 'guided') {
      const ch = this.chapters[this.chapterIndex];
      this.openVerses(ch.refs, getLocale().chapters[ch.id].title);
    } else {
      this.openPassages();
    }
  }

  openPassages(): void {
    const section = (title: string, refs: VerseRef[]) => el('section', { class: 'rt-passage' }, el('h3', { class: 'rt-passage-title', text: title }), this.verseList(refs));
    this.openModal(
      t('verses.passagesTitle'),
      [section(t('verses.primary'), [SEGMENT_REF]), section(t('verses.context'), ['29:42-43']), section(t('verses.thematic'), ['22:73']), this.attribution()],
      { wide: true },
    );
  }

  // ------------------------------------------------------------------ lists

  openChapters(): void {
    const list = el('ol', { class: 'rt-chapter-list' });
    this.chapters.forEach((ch, i) => {
      const text = getLocale().chapters[ch.id];
      const current = this._mode === 'guided' && i === this.chapterIndex;
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: `rt-chapter ${current ? 'rt-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
              },
            },
            el('span', { class: 'rt-chapter-num', text: num(i + 1) }),
            el(
              'span',
              { class: 'rt-chapter-text' },
              el('span', { class: 'rt-chapter-title', text: text.title }),
              el('span', { class: 'rt-chapter-sub', text: `${text.subtitle}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            ),
          ),
        ),
      );
    });
    this.openModal(t('chapters.title'), [list], { wide: true });
  }

  openPlaces(): void {
    const list = el('ul', { class: 'rt-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'rt-place',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.openHotspot(h.id);
                },
              },
            },
            el('span', { class: 'rt-place-title', text: info.title }),
            el('span', { class: 'rt-place-sub', text: info.summary }),
          ),
        ),
      );
    }
    this.openModal(t('places.title'), [el('p', { class: 'rt-small', text: t('places.hint') }), list], { wide: true });
  }

  private openViewpoints(): void {
    const names = getLocale().viewpoints;
    const list = el('div', { class: 'rt-actions rt-actions-column' });
    for (const id of this.viewpoints) {
      list.appendChild(
        button(names[id], () => {
          this.closeAllModals();
          this.actions.goToViewpoint(id);
        }),
      );
    }
    this.openModal(t('free.viewpoints'), [list]);
  }

  // ------------------------------------------------------------------ settings & help

  openSettings(): void {
    const s = this.settings;
    const commit = (patch: Partial<Settings>) => {
      this.settings = { ...this.settings, ...patch };
      this.actions.settingsChanged({ ...this.settings });
    };
    const controls = controlTexts(getLocale().code);
    const { speed, sensitivity } = SETTINGS_RANGES;
    const check = (key: keyof Settings, label: string) => {
      const id = `rt-set-${String(key)}`;
      const input = el('input', { attrs: { type: 'checkbox', id }, on: { change: () => commit({ [key]: input.checked } as Partial<Settings>) } });
      input.checked = Boolean(s[key]);
      return el('div', { class: 'rt-field rt-field-check' }, input, el('label', { text: label, attrs: { for: id } }));
    };
    const range = (key: keyof Settings, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const id = `rt-set-${String(key)}`;
      const out = el('output', { text: fmt(Number(s[key])), attrs: { for: id } });
      const input = el('input', {
        attrs: { type: 'range', id, min, max, step },
        on: {
          input: () => {
            out.textContent = fmt(Number(input.value));
            commit({ [key]: Number(input.value) } as Partial<Settings>);
          },
        },
      });
      input.value = String(s[key]);
      return el('div', { class: 'rt-field rt-field-range' }, el('label', { text: label, attrs: { for: id } }), input, out);
    };
    const pct = (v: number) => num(`${Math.round(v * 100)}%`);
    const qualityId = 'rt-set-quality';
    const quality = el(
      'select',
      { attrs: { id: qualityId }, on: { change: () => commit({ quality: quality.value as Settings['quality'] }) } },
      el('option', { text: t('settings.quality.auto', { level: this.qualityLabel || '' }), attrs: { value: 'auto' } }),
      el('option', { text: t('settings.quality.low'), attrs: { value: 'low' } }),
      el('option', { text: t('settings.quality.medium'), attrs: { value: 'medium' } }),
      el('option', { text: t('settings.quality.high'), attrs: { value: 'high' } }),
    );
    quality.value = s.quality;
    this.openModal(
      t('settings.title'),
      [
        el(
          'fieldset',
          { class: 'rt-fieldset' },
          el('legend', { text: t('settings.graphics') }),
          el('div', { class: 'rt-field' }, el('label', { text: t('settings.quality'), attrs: { for: qualityId } }), quality),
          range('resolutionScale', t('settings.resolution'), 0.5, 1, 0.05, pct),
          check('adaptiveResolution', t('settings.adaptive')),
          check('shadows', t('settings.shadows')),
          el('p', { class: 'rt-small', text: t('settings.qualityNote') }),
        ),
        el(
          'fieldset',
          { class: 'rt-fieldset' },
          el('legend', { text: t('settings.sound') }),
          range('masterVolume', t('settings.master'), 0, 1, 0.05, pct),
          range('ambienceVolume', t('settings.ambience'), 0, 1, 0.05, pct),
          range('effectsVolume', t('settings.effects'), 0, 1, 0.05, pct),
          check('muted', t('settings.muted')),
        ),
        el(
          'fieldset',
          { class: 'rt-fieldset' },
          el('legend', { text: t('settings.accessibility') }),
          check('reducedMotion', t('settings.reducedMotion')),
          check('largeText', t('settings.largeText')),
          check('showArabic', t('settings.showArabic')),
          check('narrationVoice', t('settings.narrationVoice')),
          check('autoAdvance', t('settings.autoAdvance')),
        ),
        el(
          'fieldset',
          { class: 'rt-fieldset' },
          el('legend', { text: t('settings.controls') }),
          range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, (v) => num(`${v.toFixed(1)}×`)),
          range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, (v) => num(`${v.toFixed(1)}×`)),
          check('reverseDrag', controls.reverseDrag),
        ),
        el(
          'fieldset',
          { class: 'rt-fieldset' },
          el('legend', { text: t('settings.language') }),
          this.languagePicker(),
          el('p', { class: 'rt-small', text: t('settings.languageNote') }),
        ),
      ],
      { wide: true },
    );
  }

  openHelp(): void {
    const controls = controlHelp(getLocale().code, false);
    const item = (text: string) => el('li', { text });
    this.openModal(t('help.title'), [
      el('h3', { text: t('help.desktop') }),
      el('ul', { class: 'rt-help-list' }, ...[t('help.desktop.move'), t('help.desktop.look'), t('help.desktop.goto'), controls.desktop[2], t('help.desktop.inspect')].map(item)),
      el('h3', { text: t('help.touch') }),
      el('ul', { class: 'rt-help-list' }, ...[t('help.touch.move'), t('help.touch.look'), controls.touch[2], t('help.touch.inspect')].map(item)),
      el('h3', { text: t('help.keys') }),
      el('p', { text: t('help.keys.list') }),
      el('p', { text: t('help.guided') }),
      el('p', { class: 'rt-small', text: t('help.respect') }),
    ], { wide: true });
  }

  private openAbout(): void {
    const ar = arabicMeta;
    this.openModal(
      t('about.title'),
      [
        el('h3', { text: t('about.approach') }),
        el('p', { text: t('about.approachText') }),
        this.legend(),
        el('h3', { text: t('about.sources') }),
        el(
          'ul',
          { class: 'rt-help-list' },
          el('li', {}, `${t('about.sourceArabic')} `, el('a', { text: ar.sourceUrl, attrs: { href: ar.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
          el('li', { text: t('about.sourceTranslation') }),
        ),
        el('h3', { text: t('about.reconstruction') }),
        el('p', { text: t('about.reconstructionText') }),
        el('h3', { text: t('about.commentary') }),
        el('p', { text: t('about.commentaryText') }),
        button(t('pause.commentary'), () => this.openCommentary()),
        el('h3', { text: t('about.science') }),
        el('p', { text: t('about.scienceText') }),
        el('h3', { text: t('about.respect') }),
        el('p', { text: t('about.respectText') }),
        el('h3', { text: t('about.assets') }),
        el('p', { text: t('about.assetsText') }),
        el('h3', { text: t('about.privacy') }),
        el('p', { text: t('about.privacyText') }),
      ],
      { wide: true },
    );
  }

  // ------------------------------------------------------------------ free mode

  setFreeWorldState(scene: FreeScene): void {
    this.scene = scene;
    for (const [k, b] of this.sceneButtons) {
      b.setAttribute('aria-pressed', String(k === scene));
      b.classList.toggle('rt-active', k === scene);
    }
    setText(this.freeState, scene === 'web' ? t('free.stateWeb') : scene === 'storm' ? t('free.stateStorm') : t('free.stateNest'));
  }

  /** The Hevi footnote on 29:41: verbatim in Kurdish, translated in English and Arabic. */
  private commentaryBody(): HTMLElement {
    const loc = getLocale();
    // The footnote is Kurdish (right-to-left) or translated into the page's language.
    const lang = loc.code;
    return el(
      'div',
      { class: 'rt-commentary', attrs: { lang, dir: loc.dir } },
      ...loc.commentary.paragraphs.map((p) => el('p', { class: 'rt-commentary-text', text: p })),
    );
  }

  openCommentary(): void {
    const dialog = this.openModal(
      t('commentary.title'),
      [
        el('p', { class: 'rt-small', text: t('commentary.lead') }),
        this.commentaryBody(),
        el('p', { class: 'rt-small', text: `${t('commentary.translated')}${sep()}${t('commentary.credit')}` }),
        el(
          'p',
          { class: 'rt-keyverse-ref' },
          el('button', { class: 'rt-chip', text: formatRef(SEGMENT_REF), attrs: { type: 'button' }, on: { click: () => this.openVerses([SEGMENT_REF]) } }),
          el('a', { class: 'rt-chip rt-chip-link', text: `${t('commentary.link')} \u2197`, attrs: { href: AYAT_PAGE, target: '_blank', rel: 'noopener noreferrer' } }),
        ),
      ],
      { wide: true },
    );
    // Focus lands on the buttons at the end; the text should still open at its start.
    window.setTimeout(() => dialog.querySelector('.rt-dialog-body')?.scrollTo(0, 0), 60);
  }

  /** Text-only version of the account: every chapter with its verse phrase, then the places. */
  openTextVersion(): void {
    const loc = getLocale();
    const labels = loc.classifications;
    const body: Node[] = [el('p', { text: t('text.intro') })];
    const verse = getVerses(SEGMENT_REF, loc.translationId)[0];
    if (verse) {
      body.push(
        el(
          'section',
          { class: 'rt-text-verse' },
          el('h3', {}, t('text.verse'), ' — ', formatRef(SEGMENT_REF), ' ', this.externalLink(SEGMENT_REF)),
          el('p', { class: 'rt-arabic', text: verse.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
          this.translationText(verse.translation),
        ),
      );
    }
    this.chapters.forEach((ch, i) => {
      const text = loc.chapters[ch.id];
      const sec = el('section', { class: 'rt-text-chapter' }, el('h3', { text: `${num(i + 1)}. ${text.title}` }), el('p', { class: 'rt-small', text: text.subtitle }));
      // The phrases of the verse this chapter shows.
      for (const e of ch.events) {
        if (e.type !== 'keyVerse' || !e.id) continue;
        if (isSegmentId(e.id)) {
          const seg = getSegment(e.id, loc.translationId);
          sec.appendChild(el('blockquote', { class: 'rt-text-phrase' }, el('p', { class: 'rt-arabic', text: seg.arabic, attrs: { lang: 'ar', dir: 'rtl' } }), this.phraseLine(seg.translation, seg.ref)));
        } else {
          const verses = getVerses(e.id, loc.translationId);
          verses.forEach((v, j) => {
            sec.appendChild(
              el(
                'blockquote',
                { class: 'rt-text-phrase' },
                el('p', { class: 'rt-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
                sharesNextExplanation(verses, j) ? null : this.phraseLine(v.translation, v.key),
              ),
            );
          });
        }
      }
      for (const line of text.narration) sec.appendChild(el('p', { text: line }));
      body.push(sec);
    });
    const places = el('section', { class: 'rt-text-places' }, el('h3', { text: t('text.places') }));
    for (const h of this.hotspots) {
      const info = loc.hotspots[h.id];
      const list = el('ul', { class: 'rt-statements' });
      for (const kind of CLASS_ORDER) {
        for (const st of info.statements.filter((x) => x.kind === kind)) {
          list.appendChild(
            el(
              'li',
              { class: `rt-statement rt-kind-${st.kind}` },
              el('span', { class: `rt-tag rt-tag-${st.kind}`, text: labels[st.kind].label }),
              el('span', { class: 'rt-statement-text', text: st.refs?.length ? `${st.text} (${st.refs.map((r) => refText(r)).join(loc.dir === 'rtl' ? '؛ ' : ', ')})` : st.text }),
            ),
          );
        }
      }
      places.appendChild(el('article', { class: 'rt-text-place' }, el('h4', { text: info.title }), el('p', { text: info.summary }), list));
    }
    const commentary = el('section', { class: 'rt-text-places' }, el('h3', { text: t('commentary.title') }), el('p', { class: 'rt-small', text: t('commentary.lead') }), this.commentaryBody());
    body.push(places, commentary, this.attribution());
    this.openModal(t('text.title'), body, { wide: true, className: 'rt-text-version' });
  }

  /** A translation line in the text version, followed by its reference: "… (29:41)". */
  private phraseLine(translation: string, ref: VerseRef): HTMLElement {
    if (translationMeta(getLocale().translationId).kind !== 'tafsir') {
      const lang = getLocale().code;
      return el('p', { text: `${translation} (${refText(ref)})`, attrs: { lang, dir: getLocale().dir } });
    }
    const p = el('p', {}, this.translationText(translation, 'span'));
    p.append(` (${refText(ref)})`);
    return p;
  }

  setHoverLabel(text: string | null): void {
    if (!text) {
      this.hoverLabel.hidden = true;
      return;
    }
    setText(this.hoverLabel, text);
    this.hoverLabel.hidden = false;
    const { centred } = this;
    const x = centred ? window.innerWidth / 2 : this.pointer.x;
    const y = centred ? window.innerHeight / 2 + 26 : this.pointer.y + 22;
    this.hoverLabel.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translateX(-50%)`;
  }

  setCrosshair(visible: boolean): void {
    this.centred = visible;
  }

  setTouchActive(active: boolean): void {
    this.touch = active;
    this.root.classList.toggle('rt-touch', active);
  }

  /** Steps the guided journey to the next speed (1× → 1.5× → 2× → 1×). */
  private cycleSpeed(): void {
    const i = PLAYBACK_SPEEDS.indexOf(this.settings.playbackSpeed);
    this.settings = { ...this.settings, playbackSpeed: PLAYBACK_SPEEDS[(i + 1) % PLAYBACK_SPEEDS.length] };
    this.actions.settingsChanged({ ...this.settings });
  }

  private updateSpeedButton(): void {
    const speed = this.settings.playbackSpeed;
    const n = num(speed);
    // Arabic-Indic digits take the Arabic decimal separator: ١٫٥×.
    const value = `${n === String(speed) ? n : n.replace('.', '\u066B')}×`;
    const label = `${t('guided.speed')}: ${value}`;
    setText(this.speedBtn, value);
    this.speedBtn.setAttribute('aria-label', label);
    this.speedBtn.title = label;
    this.speedBtn.classList.toggle('rt-speed-fast', speed !== 1);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.updateSpeedButton();
    this.root.classList.toggle('rt-large-text', s.largeText);
    this.root.classList.toggle('rt-reduced-motion', s.reducedMotion);
    clear(this.soundBtn);
    this.soundBtn.appendChild(icon(s.muted ? 'mute' : 'sound'));
    const label = s.muted ? t('hud.unmute') : t('hud.mute');
    this.soundBtn.setAttribute('aria-label', label);
    this.soundBtn.title = label;
    const kv = this.keyVerseId;
    this.keyVerseId = null;
    this.showKeyVerse(kv);
  }

  private toggleMute(): void {
    const muted = !this.settings.muted;
    this.settings = { ...this.settings, muted };
    this.actions.settingsChanged({ ...this.settings });
    this.toast(muted ? t('toast.muted') : t('toast.unmuted'));
  }

  toast(message: string): void {
    setText(this.toastEl, message);
    this.toastEl.hidden = false;
    this.toastEl.classList.add('rt-visible');
    this.announce(message);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('rt-visible');
      window.setTimeout(() => (this.toastEl.hidden = true), 300);
    }, 3200);
  }

  /** A short fade from black over a change of place to which no open way leads. */
  flashCut(): void {
    if (this.settings.reducedMotion) return;
    this.cut.classList.remove('rt-cut-play');
    void this.cut.offsetWidth;
    this.cut.classList.add('rt-cut-play');
  }

  refreshText(): void {
    this.updateSpeedButton();
    // Text is read from the locale on demand; rebuild what is visible.
    if (this._mode === 'guided') this.setChapter(this.chapterIndex);
    if (this.infoId) this.openInfo(this.infoId);
    this.setFreeWorldState(this.scene);
  }

  dispose(): void {
    for (const fn of this.listeners) fn();
    window.clearTimeout(this.toastTimer);
    clear(this.root);
  }
}
