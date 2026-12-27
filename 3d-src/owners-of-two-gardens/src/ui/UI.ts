import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import './ui.css';
import { getLocale, joinList, num, sep, t } from '../content/i18n';
import { chooseLanguage, LANGUAGES } from '../content/locales';
import type { UiKey } from '../content/locales/en/ui';
import { arabicMeta, bundledRanges, formatRef, getVerses, sharesNextExplanation, translationMeta, verseLabel } from '../content/quran/quran';
import type { GuidedView, IUI, UIActions, UIMode, UIOptions } from '../core/modules';
import type { ChapterDefinition, Classification, HotspotDefinition, HotspotId, Settings, Speaker, VerseRef, ViewpointId } from '../core/types';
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

const CLASS_ORDER: Classification[] = ['quran', 'interpretation', 'artistic'];
/** Verses of the parable itself (the rest of the bundled passage is context). */
const PARABLE = { surah: 18, from: 32, to: 44 };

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
  private keyVerseRef: VerseRef | null = null;
  private gardenRuin = 0;
  private keyVerseSpeaker: Speaker | undefined;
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
  private readonly worldBtn: HTMLButtonElement;
  private readonly freeState: HTMLElement;
  private readonly compare: HTMLInputElement;
  private readonly timeline: HTMLElement;
  private readonly timelineSteps: HTMLButtonElement[] = [];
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
    this.root.classList.add('otg-ui');
    this.root.setAttribute('lang', getLocale().code);
    this.root.setAttribute('dir', getLocale().dir);

    // Screen-reader live region for narration and toasts.
    this.live = el('div', { class: 'otg-sr-only', attrs: { 'aria-live': 'polite', role: 'status' } });

    // Loading
    this.loadingBar = el('div', { class: 'otg-loading-bar-fill' });
    this.loadingLabel = el('p', { class: 'otg-loading-label', text: t('loading.title') });
    this.loading = el(
      'div',
      { class: 'otg-loading', attrs: { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': t('loading.title') } },
      el('h1', { class: 'otg-title', text: t('app.title') }),
      el('div', { class: 'otg-loading-bar' }, this.loadingBar),
      this.loadingLabel,
    );

    // HUD
    this.hudMode = el('span', { class: 'otg-hud-mode' });
    this.hudChapter = el('span', { class: 'otg-hud-chapter' });
    this.soundBtn = iconButton('sound', t('hud.mute'), () => this.toggleMute());
    this.hud = el(
      'header',
      { class: 'otg-hud', attrs: { 'aria-label': t('app.title') } },
      el('div', { class: 'otg-hud-left' }, this.hudMode, this.hudChapter),
      el(
        'nav',
        { class: 'otg-hud-right', attrs: { 'aria-label': t('hud.menu') } },
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { showLabel: true, class: 'otg-hide-narrow' }),
        iconButton('list', t('hud.chapters'), () => this.openChapters(), { showLabel: true, class: 'otg-hide-narrow' }),
        iconButton('pin', t('hud.places'), () => this.openPlaces(), { showLabel: true, class: 'otg-hide-narrow' }),
        this.soundBtn,
        iconButton('help', t('hud.help'), () => this.openHelp()),
        iconButton('menu', t('hud.menu'), () => this.actions.openPause(), { showLabel: true }),
      ),
    );

    // Stage timeline (scene navigation): always available in the world.
    this.timeline = el('nav', { class: 'otg-timeline', attrs: { 'aria-label': t('hud.timeline') } });
    this.chapters.forEach((ch, i) => {
      const title = getLocale().chapters[ch.id].title;
      const step = el(
        'button',
        {
          class: 'otg-step',
          attrs: { type: 'button', title: title, 'aria-label': `${num(i + 1)}. ${title}` },
          on: { click: () => this.actions.selectChapter(i) },
        },
        el('span', { class: 'otg-step-num', text: num(i + 1) }),
        el('span', { class: 'otg-step-title', text: title }),
        el('span', { class: 'otg-step-bar', attrs: { 'aria-hidden': 'true' } }, el('span', { class: 'otg-step-fill' })),
      );
      this.timelineSteps.push(step);
      this.timeline.appendChild(step);
    });

    // Narration card (guided)
    this.narrationCount = el('span', { class: 'otg-narr-count' });
    this.narrationTitle = el('h2', { class: 'otg-narr-title' });
    this.narrationText = el('p', { class: 'otg-narr-text' });
    this.narrationRefs = el('div', { class: 'otg-narr-refs', attrs: { 'aria-label': t('guided.references') } });
    this.narrationProgress = el('div', { class: 'otg-progress-fill' });
    this.narrationStatus = el('span', { class: 'otg-narr-status', attrs: { 'aria-live': 'polite' } });
    this.prevBtn = iconButton('prev', t('guided.previous'), () => this.actions.guidedPrev());
    this.playBtn = iconButton('pause', t('guided.pause'), () => this.actions.guidedTogglePause());
    this.speedBtn = el('button', {
      class: 'otg-btn otg-speed',
      attrs: { type: 'button' },
      on: { click: () => this.cycleSpeed() },
    });
    this.nextBtn = iconButton('next', t('guided.next'), () => this.actions.guidedNext(), { class: 'otg-next' });
    this.collapseBtn = el('button', {
      class: 'otg-btn otg-icon-btn otg-collapse',
      text: '\u2013',
      attrs: { type: 'button', 'aria-label': t('guided.hideText'), 'aria-expanded': 'true', title: t('guided.hideText') },
      on: {
        click: () => {
          const collapsed = this.narration.classList.toggle('otg-collapsed');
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
      { class: 'otg-narration', attrs: { 'aria-label': t('hud.guidedMode') } },
      el('div', { class: 'otg-narr-head' }, this.narrationCount, el('span', { class: 'otg-narr-head-end' }, this.narrationStatus, this.speedBtn)),
      this.narrationTitle,
      el('p', { class: 'otg-narr-speaker', text: t('guided.narrator') }),
      this.narrationText,
      this.narrationRefs,
      el('div', { class: 'otg-progress', attrs: { 'aria-hidden': 'true' } }, this.narrationProgress),
      el(
        'div',
        { class: 'otg-narr-controls' },
        this.prevBtn,
        this.playBtn,
        iconButton('replay', t('guided.replay'), () => this.actions.guidedReplay()),
        this.nextBtn,
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { class: 'otg-show-narrow' }),
        el('span', { class: 'otg-spacer' }),
        this.collapseBtn,
        iconButton('walk', t('guided.exploreHere'), () => this.actions.exploreHere(), { showLabel: true }),
        iconButton('exit', t('guided.exit'), () => this.actions.exitGuided(), { class: 'otg-hide-narrow' }),
      ),
    );

    // Key verse card
    this.keyVerse = el('aside', { class: 'otg-keyverse', attrs: { 'aria-live': 'polite' } });

    // Free-mode tools
    this.worldBtn = el('button', {
      class: 'otg-btn otg-tool',
      attrs: { type: 'button' },
      on: { click: () => this.actions.setGardenState(this.gardenRuin < 0.5 ? 1 : 0, true) },
    });
    this.freeState = el('span', { class: 'otg-free-state', attrs: { 'aria-live': 'polite' } });
    this.compare = el('input', {
      class: 'otg-compare-input',
      attrs: { type: 'range', min: 0, max: 1, step: 0.01, value: 0, id: 'otg-compare', 'aria-label': t('free.compareLabel') },
      on: {
        input: () => this.actions.setGardenState(Number(this.compare.value), false),
      },
    });
    const compareBox = el(
      'div',
      { class: 'otg-compare otg-tool' },
      el('label', { class: 'otg-compare-title', text: t('free.compare'), attrs: { for: 'otg-compare' } }),
      el('span', { class: 'otg-compare-end', text: t('free.compareFlourishing'), attrs: { 'aria-hidden': 'true' } }),
      this.compare,
      el('span', { class: 'otg-compare-end', text: t('free.compareRuined'), attrs: { 'aria-hidden': 'true' } }),
    );
    this.freeTools = el(
      'div',
      { class: 'otg-free-tools' },
      this.freeState,
      compareBox,
      iconButton('eye', t('free.viewpoints'), () => this.openViewpoints(), { showLabel: true, class: 'otg-tool' }),
      this.worldBtn,
      iconButton('replay', t('free.watchDestruction'), () => this.actions.replayDestruction(), { showLabel: true, class: 'otg-tool' }),
      iconButton('compass', t('free.startGuided'), () => this.actions.selectChapter(0), { showLabel: true, class: 'otg-tool' }),
    );

    // Info panel
    this.infoPanel = el('aside', { class: 'otg-info', attrs: { 'aria-live': 'polite', hidden: true } });

    this.hoverLabel = el('div', { class: 'otg-hover-label', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.toastEl = el('div', { class: 'otg-toast', attrs: { role: 'status', hidden: true } });
    this.modalLayer = el('div', { class: 'otg-modal-layer' });

    append(
      this.root,
      this.live,
      this.hud,
      this.timeline,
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
    this.setGardenState(0);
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
    const titleId = `otg-dlg-${Math.random().toString(36).slice(2, 8)}`;
    const closeBtn = opts.sticky ? null : iconButton('close', t('common.close'), () => this.closeTopModal(), { class: 'otg-dialog-close' });
    const dialog = el(
      'div',
      {
        class: `otg-dialog ${opts.wide ? 'otg-dialog-wide' : ''} ${opts.className ?? ''}`.trim(),
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      },
      el('div', { class: 'otg-dialog-head' }, el('h2', { class: 'otg-dialog-title', text: title, attrs: { id: titleId } }), closeBtn),
      el('div', { class: 'otg-dialog-body' }, ...body),
    );
    const scrim = el('div', { class: 'otg-scrim' }, dialog);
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
      (f.find((x) => !x.classList.contains('otg-dialog-close')) ?? f[0] ?? dialog).focus();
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
    this.loading.classList.add('otg-fade-out');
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
    this.timeline.hidden = !inWorld;
    this.updateTimeline(mode === 'guided' ? this.chapterIndex : -1, 0);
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
      el('p', { class: 'otg-intro-sub', text: t('app.subtitle') }),
      el('p', { class: 'otg-intro-lead', text: t('intro.lead') }),
      el(
        'div',
        { class: 'otg-actions otg-intro-actions' },
        el(
          'button',
          { class: 'otg-btn otg-primary otg-big', attrs: { type: 'button' }, on: { click: () => this.actions.startGuided() } },
          el('span', { class: 'otg-big-label', text: t('intro.guided') }),
          el('span', { class: 'otg-big-hint', text: t('intro.guidedHint') }),
        ),
        el(
          'button',
          { class: 'otg-btn otg-big', attrs: { type: 'button' }, on: { click: () => this.actions.startFree() } },
          el('span', { class: 'otg-big-label', text: t('intro.free') }),
          el('span', { class: 'otg-big-hint', text: t('intro.freeHint') }),
        ),
      ),
      el(
        'section',
        { class: 'otg-notice', attrs: { 'aria-label': t('intro.noticeTitle') } },
        el('h3', { text: t('intro.noticeTitle') }),
        el('p', { text: t('intro.notice1') }),
        el('p', { text: t('intro.notice2') }),
        el('p', { text: t('intro.notice3') }),
        el('p', {}, el('button', { class: 'otg-inline-link', text: t('pause.identities'), attrs: { type: 'button' }, on: { click: () => this.openIdentities() } })),
        el('p', { text: t('intro.notice4') }),
      ),
      el(
        'div',
        { class: 'otg-actions otg-actions-secondary' },
        button(t('hud.help'), () => this.openHelp()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('pause.about'), () => this.openAbout()),
        el('a', { class: 'otg-btn otg-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
      el('p', { class: 'otg-small', text: `${t('intro.sound')} ${this.qualityLabel ? sep().trimStart() + t('intro.quality', { level: this.qualityLabel }) : ''}` }),
    ];
    this.openModal(t('app.title'), body, { sticky: true, wide: true, className: 'otg-intro' });
    this.actions.overlayChanged(true);
  }

  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('error');
    const titleKey: UiKey = kind === 'webgl' ? 'error.webglTitle' : kind === 'context-lost' ? 'error.contextLostTitle' : 'error.genericTitle';
    const textKey: UiKey = kind === 'webgl' ? 'error.webglText' : kind === 'context-lost' ? 'error.contextLostText' : 'error.genericText';
    const body: Node[] = [el('p', { text: t(textKey) })];
    if (detail) body.push(el('p', { class: 'otg-small', text: detail }));
    body.push(
      el(
        'div',
        { class: 'otg-actions' },
        kind !== 'webgl' ? button(t('error.reload'), () => window.location.reload(), 'otg-primary') : null,
        el('a', { class: 'otg-btn', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
    );
    // Without 3D the parable can still be read in full.
    body.push(el('h3', { text: t('error.readText') }), this.verseList([`${PARABLE.surah}:${PARABLE.from}-${PARABLE.to}`]), this.attribution());
    this.openModal(t(titleKey), body, { sticky: true, wide: true });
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
          { class: 'otg-actions otg-actions-column' },
          button(t('complete.review'), () => this.openPassages(), 'otg-primary'),
          button(t('complete.compare'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
            this.actions.setGardenState(0.5, false);
          }),
          button(t('pause.lesson'), () => this.openLesson()),
          button(t('complete.replayDestruction'), () => {
            this.closeAllModals();
            this.actions.replayDestruction();
          }),
          button(t('complete.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          button(t('complete.free'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
          }),
          el('a', { class: 'otg-btn otg-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
        { class: 'otg-actions otg-actions-column' },
        button(t('pause.resume'), () => this.closePause(), 'otg-primary'),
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
        button(t('hud.places'), () => this.openPlaces()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('hud.help'), () => this.openHelp()),
        button(t('pause.about'), () => this.openAbout()),
        button(t('pause.lesson'), () => this.openLesson()),
        button(t('pause.identities'), () => this.openIdentities()),
        button(t('pause.restart'), () => {
          this.closeAllModals();
          this.actions.restart();
        }),
        el('a', { class: 'otg-btn otg-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          class: 'otg-chip',
          text: formatRef(ref),
          attrs: { type: 'button', title: t('info.openVerses') },
          on: { click: () => this.openVerses([ref]) },
        }),
      );
    }
    this.narrationIndex = null;
    setText(this.narrationText, '');
    this.lastGuided = '';
    this.updateTimeline(index, 0);
  }

  /** Highlights the current stage in the timeline and fills its progress bar. */
  private updateTimeline(index: number, progress: number): void {
    this.timelineSteps.forEach((b, i) => {
      b.classList.toggle('otg-current', i === index);
      b.classList.toggle('otg-done', index >= 0 && i < index);
      if (i === index) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      const fill = b.querySelector<HTMLElement>('.otg-step-fill');
      if (fill) fill.style.transform = `scaleX(${i < index ? 1 : i === index ? Math.max(0, Math.min(1, progress)) : 0})`;
    });
  }

  updateGuided(view: GuidedView): void {
    const fill = this.timelineSteps[view.chapterIndex]?.querySelector<HTMLElement>('.otg-step-fill');
    if (fill) fill.style.transform = `scaleX(${Math.max(0, Math.min(1, view.progress))})`;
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
    this.narration.classList.toggle('otg-ended', view.chapterEnded);
  }

  showNarration(lineIndex: number | null): void {
    if (lineIndex === this.narrationIndex) return;
    this.narrationIndex = lineIndex;
    const ch = this.chapters[this.chapterIndex];
    const lines = getLocale().chapters[ch.id].narration;
    const text = lineIndex !== null && lineIndex >= 0 ? (lines[lineIndex] ?? '') : '';
    this.narrationText.classList.remove('otg-fade-in');
    void this.narrationText.offsetWidth;
    this.narrationText.classList.add('otg-fade-in');
    setText(this.narrationText, text);
    if (text) this.announce(text);
  }

  /** Current narration line (for optional speech). */
  narrationLine(chapterIndex: number, lineIndex: number): string {
    const ch = this.chapters[chapterIndex];
    return getLocale().chapters[ch.id].narration[lineIndex] ?? '';
  }

  showKeyVerse(ref: VerseRef | null, speaker?: Speaker): void {
    if (ref === this.keyVerseRef && speaker === this.keyVerseSpeaker) return;
    this.keyVerseRef = ref;
    this.keyVerseSpeaker = speaker;
    clear(this.keyVerse);
    if (!ref) {
      this.keyVerse.classList.remove('otg-visible');
      return;
    }
    const verses = getVerses(ref, getLocale().translationId);
    const card = el('div', { class: `otg-keyverse-card ${speaker ? `otg-speaker-${speaker}` : ''}`.trim() });
    // Dialogue: the Quran reports the words of both men; the card says whose words these are.
    if (speaker) card.appendChild(el('p', { class: 'otg-speaker', text: t(speaker === 'owner' ? 'speaker.owner' : 'speaker.companion') }));
    verses.forEach((v, i) => {
      if (this.settings.showArabic) {
        card.appendChild(el('p', { class: 'otg-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
      }
      if (!sharesNextExplanation(verses, i)) card.appendChild(this.translationText(v.translation));
    });
    card.appendChild(
      el(
        'p',
        { class: 'otg-keyverse-ref' },
        el('button', { class: 'otg-chip', text: formatRef(ref), attrs: { type: 'button' }, on: { click: () => this.openVerses([ref]) } }),
        el('span', { class: 'otg-small', text: t('keyverse.translation') }),
      ),
    );
    this.keyVerse.appendChild(card);
    this.keyVerse.classList.add('otg-visible');
  }

  // ------------------------------------------------------------------ info

  openInfo(id: HotspotId): void {
    const info = getLocale().hotspots[id];
    if (!info) return;
    this.infoId = id;
    clear(this.infoPanel);
    const labels = getLocale().classifications;
    const statements = el('ul', { class: 'otg-statements' });
    for (const kind of CLASS_ORDER) {
      for (const s of info.statements.filter((x) => x.kind === kind)) {
        const li = el(
          'li',
          { class: `otg-statement otg-kind-${s.kind}` },
          el('span', { class: `otg-tag otg-tag-${s.kind}`, text: labels[s.kind].label }),
          el('span', { class: 'otg-statement-text', text: s.text }),
        );
        if (s.refs?.length) {
          const refs = el('span', { class: 'otg-statement-refs' });
          for (const r of s.refs) {
            refs.appendChild(el('button', { class: 'otg-chip otg-chip-small', text: formatRef(r), attrs: { type: 'button' }, on: { click: () => this.openVerses([r]) } }));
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
        { class: 'otg-info-head' },
        el('h2', { class: 'otg-info-title', text: info.title }),
        iconButton('close', t('common.close'), () => this.closeInfo(), { class: 'otg-info-close' }),
      ),
      el('div', { class: 'otg-info-body' },
        el('p', { class: 'otg-info-summary', text: info.summary }),
        el('h3', { text: t('info.role') }),
        el('p', { text: info.role }),
        el('h3', { text: t('info.sources') }),
        statements,
        info.refs.length ? button(t('info.openVerses'), () => this.openVerses(info.refs), 'otg-primary otg-small-btn') : null,
        this.legend(),
      ),
    );
    this.infoPanel.hidden = false;
    this.infoPanel.classList.add('otg-visible');
    this.announce(info.title);
  }

  closeInfo(): void {
    this.infoId = null;
    this.infoPanel.classList.remove('otg-visible');
    this.infoPanel.hidden = true;
  }

  private legend(): HTMLElement {
    const labels = getLocale().classifications;
    return el(
      'details',
      { class: 'otg-legend' },
      el('summary', { text: t('info.legend') }),
      el(
        'ul',
        {},
        ...CLASS_ORDER.map((k) =>
          el('li', {}, el('span', { class: `otg-tag otg-tag-${k}`, text: labels[k].label }), el('span', { text: ` ${labels[k].description}` })),
        ),
      ),
    );
  }

  // ------------------------------------------------------------------ verses

  private verseList(refs: VerseRef[]): HTMLElement {
    const list = el('div', { class: 'otg-verses' });
    for (const ref of refs) {
      const group = el('section', { class: 'otg-verse-group' }, el('h3', { class: 'otg-verse-group-title', text: formatRef(ref) }));
      const verses = getVerses(ref, getLocale().translationId);
      verses.forEach((v, i) => {
        group.appendChild(
          el(
            'article',
            { class: `otg-verse ${v.surah === PARABLE.surah && (v.ayah < PARABLE.from || v.ayah > PARABLE.to) ? 'otg-verse-context' : ''}`.trim() },
            el('p', { class: 'otg-verse-key', text: t('verses.ayah', { key: verseLabel(v) }) }),
            el('p', { class: 'otg-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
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
  private translationText(text: string): HTMLElement {
    const meta = translationMeta(getLocale().translationId);
    const lang = meta.language ?? getLocale().code;
    const dir = lang === 'ar' || lang === 'ckb' ? 'rtl' : 'ltr';
    if (meta.kind !== 'tafsir') return el('p', { class: 'otg-translation', text, attrs: { lang, dir } });
    return el(
      'p',
      { class: 'otg-translation otg-tafsir', attrs: { lang, dir } },
      el('span', { class: 'otg-tafsir-label', text: t('verses.tafsirLabel') }),
      ' ',
      text,
    );
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const current = getLocale().code;
    return el(
      'div',
      { class: 'otg-lang', attrs: { role: 'group', 'aria-label': t('settings.language') } },
      ...LANGUAGES.map((l) =>
        el('button', {
          class: `otg-btn otg-lang-btn${l.code === current ? ' otg-active' : ''}`,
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
      { class: 'otg-attribution' },
      el('p', {}, t('verses.arabicSource'), ' ', el('a', { text: 'tanzil.net', attrs: { href: arabicMeta.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
      el('p', { text: t('verses.translationSource') }),
      el('p', { class: 'otg-small', text: `${arabicMeta.title} ${arabicMeta.version ?? ''}${sep()}${translationMeta(getLocale().translationId).translator ?? ''}` }),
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
    const ranges = bundledRanges();
    const whole = ranges.find((r) => r.surah === PARABLE.surah) ?? ranges[0];
    const views: Array<{ label: string; ref: VerseRef }> = [
      { label: `${t('verses.parable')}${sep()}${formatRef(`${PARABLE.surah}:${PARABLE.from}-${PARABLE.to}`)}`, ref: `${PARABLE.surah}:${PARABLE.from}-${PARABLE.to}` },
      { label: `${t('verses.context')}${sep()}${formatRef(`${whole.surah}:${whole.from}-${whole.to}`)}`, ref: `${whole.surah}:${whole.from}-${whole.to}` },
    ];
    const tabs = el('div', { class: 'otg-tabs', attrs: { role: 'tablist' } });
    const panel = el('div', { class: 'otg-tab-panel', attrs: { role: 'tabpanel' } });
    const select = (i: number) => {
      [...tabs.children].forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
      clear(panel);
      panel.appendChild(this.verseList([views[i].ref]));
      panel.scrollTop = 0;
    };
    views.forEach((v, i) => {
      tabs.appendChild(el('button', { class: 'otg-tab', text: v.label, attrs: { type: 'button', role: 'tab', 'aria-selected': 'false' }, on: { click: () => select(i) } }));
    });
    this.openModal(t('verses.passagesTitle'), [el('p', { class: 'otg-small', text: t('verses.passageNote') }), tabs, panel, this.attribution()], { wide: true });
    select(0);
  }

  // ------------------------------------------------------------------ lists

  openChapters(): void {
    const list = el('ol', { class: 'otg-chapter-list' });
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
              class: `otg-chapter ${current ? 'otg-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
              },
            },
            el('span', { class: 'otg-chapter-num', text: num(i + 1) }),
            el(
              'span',
              { class: 'otg-chapter-text' },
              el('span', { class: 'otg-chapter-title', text: text.title }),
              el('span', { class: 'otg-chapter-sub', text: `${text.subtitle}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            ),
          ),
        ),
      );
    });
    this.openModal(t('chapters.title'), [list], { wide: true });
  }

  openPlaces(): void {
    const list = el('ul', { class: 'otg-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'otg-place',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.openHotspot(h.id);
                },
              },
            },
            el('span', { class: 'otg-place-title', text: info.title }),
            el('span', { class: 'otg-place-sub', text: info.summary }),
          ),
        ),
      );
    }
    this.openModal(t('places.title'), [el('p', { class: 'otg-small', text: t('places.hint') }), list], { wide: true });
  }

  private openViewpoints(): void {
    const names = getLocale().viewpoints;
    const list = el('div', { class: 'otg-actions otg-actions-column' });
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
      const id = `otg-set-${String(key)}`;
      const input = el('input', { attrs: { type: 'checkbox', id }, on: { change: () => commit({ [key]: input.checked } as Partial<Settings>) } });
      input.checked = Boolean(s[key]);
      return el('div', { class: 'otg-field otg-field-check' }, input, el('label', { text: label, attrs: { for: id } }));
    };
    const range = (key: keyof Settings, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const id = `otg-set-${String(key)}`;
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
      return el('div', { class: 'otg-field otg-field-range' }, el('label', { text: label, attrs: { for: id } }), input, out);
    };
    const pct = (v: number) => num(`${Math.round(v * 100)}%`);
    const qualityId = 'otg-set-quality';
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
          { class: 'otg-fieldset' },
          el('legend', { text: t('settings.graphics') }),
          el('div', { class: 'otg-field' }, el('label', { text: t('settings.quality'), attrs: { for: qualityId } }), quality),
          range('resolutionScale', t('settings.resolution'), 0.5, 1, 0.05, pct),
          check('adaptiveResolution', t('settings.adaptive')),
          check('shadows', t('settings.shadows')),
          el('p', { class: 'otg-small', text: t('settings.qualityNote') }),
        ),
        el(
          'fieldset',
          { class: 'otg-fieldset' },
          el('legend', { text: t('settings.sound') }),
          range('masterVolume', t('settings.master'), 0, 1, 0.05, pct),
          range('ambienceVolume', t('settings.ambience'), 0, 1, 0.05, pct),
          range('effectsVolume', t('settings.effects'), 0, 1, 0.05, pct),
          check('muted', t('settings.muted')),
        ),
        el(
          'fieldset',
          { class: 'otg-fieldset' },
          el('legend', { text: t('settings.accessibility') }),
          check('reducedMotion', t('settings.reducedMotion')),
          check('largeText', t('settings.largeText')),
          check('showArabic', t('settings.showArabic')),
          check('narrationVoice', t('settings.narrationVoice')),
          check('autoAdvance', t('settings.autoAdvance')),
        ),
        el(
          'fieldset',
          { class: 'otg-fieldset' },
          el('legend', { text: t('settings.controls') }),
          range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, (v) => num(`${v.toFixed(1)}×`)),
          range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, (v) => num(`${v.toFixed(1)}×`)),
          check('reverseDrag', controls.reverseDrag),
        ),
        el(
          'fieldset',
          { class: 'otg-fieldset' },
          el('legend', { text: t('settings.language') }),
          this.languagePicker(),
          el('p', { class: 'otg-small', text: t('settings.languageNote') }),
        ),
      ],
      { wide: true },
    );
  }

  openHelp(): void {
    const controls = controlHelp(getLocale().code);
    const item = (text: string) => el('li', { text });
    this.openModal(t('help.title'), [
      el('h3', { text: t('help.desktop') }),
      el('ul', { class: 'otg-help-list' }, ...controls.desktop.map(item), item(t('help.desktop.inspect'))),
      el('h3', { text: t('help.touch') }),
      el('ul', { class: 'otg-help-list' }, ...controls.touch.map(item), item(t('help.touch.inspect'))),
      el('h3', { text: t('help.keys') }),
      el('p', { text: t('help.keys.list') }),
      el('p', { text: t('help.guided') }),
      el('p', { class: 'otg-small', text: t('help.respect') }),
    ], { wide: true });
  }

  private openAbout(): void {
    const ar = arabicMeta;
    const tr = translationMeta(getLocale().translationId);
    this.openModal(
      t('about.title'),
      [
        el('h3', { text: t('about.approach') }),
        el('p', { text: t('about.approachText') }),
        this.legend(),
        el('h3', { text: t('about.sources') }),
        el(
          'ul',
          { class: 'otg-help-list' },
          // The data files' licence notes are in English; other languages describe the same sources in their own words.
          getLocale().code === 'en'
            ? el('li', {}, `${ar.title} (${ar.version ?? ''}) — ${ar.license}. `, el('a', { text: ar.sourceUrl, attrs: { href: ar.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } }))
            : el('li', {}, t('verses.arabicSource'), ' ', el('a', { text: ar.sourceUrl, attrs: { href: ar.sourceUrl, target: '_blank', rel: 'noopener noreferrer', dir: 'ltr' } })),
          getLocale().code === 'en'
            ? el('li', { text: `${tr.translator ?? ''}, ${tr.title} (${tr.firstPublished ?? ''}) — ${tr.license}` })
            : el('li', { text: t('verses.translationSource') }),
        ),
        el('h3', { text: t('about.reconstruction') }),
        el('p', { text: t('about.reconstructionText') }),
        el('h3', { text: t('about.identities') }),
        el('p', { text: t('about.identitiesText') }),
        button(t('pause.identities'), () => this.openIdentities()),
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

  /** Free-mode garden state: 0 flourishing .. 1 ruined (slider, toggle and label). */
  setGardenState(ruin: number): void {
    const r = Math.max(0, Math.min(1, ruin));
    const ruinedNow = r >= 0.5;
    const changedSide = ruinedNow !== this.gardenRuin >= 0.5 || this.worldBtn.childNodes.length === 0;
    this.gardenRuin = r;
    if (Math.abs(Number(this.compare.value) - r) > 0.005) this.compare.value = String(r);
    this.compare.setAttribute('aria-valuetext', r < 0.02 ? t('free.stateFlourishing') : r > 0.98 ? t('free.stateRuined') : t('free.stateBetween'));
    setText(this.freeState, r < 0.02 ? t('free.stateFlourishing') : r > 0.98 ? t('free.stateRuined') : t('free.stateBetween'));
    if (changedSide) {
      clear(this.worldBtn);
      this.worldBtn.appendChild(icon('layers'));
      this.worldBtn.appendChild(el('span', { class: 'otg-btn-label', text: ruinedNow ? t('free.showFlourishing') : t('free.showRuined') }));
    }
  }

  /** Note on what is not known about the two men (an information panel without a 3D marker). */
  openIdentities(): void {
    this.closeAllModals();
    this.openInfo('identities');
  }

  /** The lesson drawn by the passage (an information panel without a 3D marker). */
  openLesson(): void {
    this.closeAllModals();
    this.openInfo('lesson');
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
    this.root.classList.toggle('otg-touch', active);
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
    this.speedBtn.classList.toggle('otg-speed-fast', speed !== 1);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.updateSpeedButton();
    this.root.classList.toggle('otg-large-text', s.largeText);
    this.root.classList.toggle('otg-reduced-motion', s.reducedMotion);
    clear(this.soundBtn);
    this.soundBtn.appendChild(icon(s.muted ? 'mute' : 'sound'));
    const label = s.muted ? t('hud.unmute') : t('hud.mute');
    this.soundBtn.setAttribute('aria-label', label);
    this.soundBtn.title = label;
    const ref = this.keyVerseRef;
    const speaker = this.keyVerseSpeaker;
    this.keyVerseRef = null;
    this.showKeyVerse(ref, speaker);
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
    this.toastEl.classList.add('otg-visible');
    this.announce(message);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('otg-visible');
      window.setTimeout(() => (this.toastEl.hidden = true), 300);
    }, 3200);
  }

  refreshText(): void {
    this.updateSpeedButton();
    // Text is read from the locale on demand; rebuild what is visible.
    if (this._mode === 'guided') this.setChapter(this.chapterIndex);
    if (this.infoId) this.openInfo(this.infoId);
    clear(this.worldBtn);
    this.setGardenState(this.gardenRuin);
  }

  dispose(): void {
    for (const fn of this.listeners) fn();
    window.clearTimeout(this.toastTimer);
    clear(this.root);
  }
}
