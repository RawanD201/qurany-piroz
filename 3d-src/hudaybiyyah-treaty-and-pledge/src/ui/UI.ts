import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import './ui.css';
import { getLocale, joinList, num, sep, t } from '../content/i18n';
import { chooseLanguage, LANGUAGES } from '../content/locales';
import type { UiKey } from '../content/locales/en/ui';
import { arabicMeta, formatRef, getVerses, sharesNextExplanation, translationMeta, verseLabel } from '../content/quran/quran';
import { SOURCES, sourceText } from '../content/sources';
import type { GuidedView, IUI, UIActions, UIMode, UIOptions } from '../core/modules';
import type {
  ChapterDefinition,
  Classification,
  FreeScene,
  HotspotDefinition,
  HotspotId,
  Settings,
  SourceId,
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

const CLASS_ORDER: Classification[] = ['quran', 'report', 'interpretation', 'artistic'];

/** Sections of Surat al-Fath for the reader (by theme; the grouping is editorial). */
const PASSAGE_SECTIONS: VerseRef[] = ['48:1-10', '48:11-17', '48:18-26', '48:27-29'];

const SCENE_ORDER: FreeScene[] = ['camp', 'pledge', 'treaty', 'evening', 'empty'];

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
  private scene: FreeScene = 'camp';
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
  private readonly narrationKind: HTMLElement;
  private readonly narrationSources: HTMLElement;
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
    this.root.classList.add('hdy-ui');
    this.root.setAttribute('lang', getLocale().code);
    this.root.setAttribute('dir', getLocale().dir);

    // Screen-reader live region for narration and toasts.
    this.live = el('div', { class: 'hdy-sr-only', attrs: { 'aria-live': 'polite', role: 'status' } });

    // Loading
    this.loadingBar = el('div', { class: 'hdy-loading-bar-fill' });
    this.loadingLabel = el('p', { class: 'hdy-loading-label', text: t('loading.title') });
    this.loading = el(
      'div',
      { class: 'hdy-loading', attrs: { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': t('loading.title') } },
      el('h1', { class: 'hdy-title', text: t('app.title') }),
      el('div', { class: 'hdy-loading-bar' }, this.loadingBar),
      this.loadingLabel,
    );

    // HUD
    this.hudMode = el('span', { class: 'hdy-hud-mode' });
    this.hudChapter = el('span', { class: 'hdy-hud-chapter' });
    this.soundBtn = iconButton('sound', t('hud.mute'), () => this.toggleMute());
    this.hud = el(
      'header',
      { class: 'hdy-hud', attrs: { 'aria-label': t('app.title') } },
      el('div', { class: 'hdy-hud-left' }, this.hudMode, this.hudChapter),
      el(
        'nav',
        { class: 'hdy-hud-right', attrs: { 'aria-label': t('hud.menu') } },
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { showLabel: true, class: 'hdy-hide-narrow' }),
        iconButton('list', t('hud.chapters'), () => this.openChapters(), { showLabel: true, class: 'hdy-hide-narrow' }),
        iconButton('pin', t('hud.places'), () => this.openPlaces(), { showLabel: true, class: 'hdy-hide-narrow' }),
        this.soundBtn,
        iconButton('help', t('hud.help'), () => this.openHelp()),
        iconButton('menu', t('hud.menu'), () => this.actions.openPause(), { showLabel: true }),
      ),
    );

    // Narration card (guided)
    this.narrationCount = el('span', { class: 'hdy-narr-count' });
    this.narrationTitle = el('h2', { class: 'hdy-narr-title' });
    this.narrationText = el('p', { class: 'hdy-narr-text' });
    this.narrationKind = el('span', { class: 'hdy-tag' });
    this.narrationSources = el('span', { class: 'hdy-narr-sources', attrs: { 'aria-label': t('guided.sources') } });
    this.narrationRefs = el('div', { class: 'hdy-narr-refs', attrs: { 'aria-label': t('guided.references') } });
    this.narrationProgress = el('div', { class: 'hdy-progress-fill' });
    this.narrationStatus = el('span', { class: 'hdy-narr-status', attrs: { 'aria-live': 'polite' } });
    this.prevBtn = iconButton('prev', t('guided.previous'), () => this.actions.guidedPrev());
    this.playBtn = iconButton('pause', t('guided.pause'), () => this.actions.guidedTogglePause());
    this.speedBtn = el('button', {
      class: 'hdy-btn hdy-speed',
      attrs: { type: 'button' },
      on: { click: () => this.cycleSpeed() },
    });
    this.nextBtn = iconButton('next', t('guided.next'), () => this.actions.guidedNext(), { class: 'hdy-next' });
    this.collapseBtn = el('button', {
      class: 'hdy-btn hdy-icon-btn hdy-collapse',
      text: '\u2013',
      attrs: { type: 'button', 'aria-label': t('guided.hideText'), 'aria-expanded': 'true', title: t('guided.hideText') },
      on: {
        click: () => {
          const collapsed = this.narration.classList.toggle('hdy-collapsed');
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
      { class: 'hdy-narration', attrs: { 'aria-label': t('hud.guidedMode') } },
      el('div', { class: 'hdy-narr-head' }, this.narrationCount, el('span', { class: 'hdy-narr-head-end' }, this.narrationStatus, this.speedBtn)),
      this.narrationTitle,
      el('p', { class: 'hdy-narr-speaker' }, el('span', { text: t('guided.narrator') }), this.narrationKind, this.narrationSources),
      this.narrationText,
      this.narrationRefs,
      el('div', { class: 'hdy-progress', attrs: { 'aria-hidden': 'true' } }, this.narrationProgress),
      el(
        'div',
        { class: 'hdy-narr-controls' },
        this.prevBtn,
        this.playBtn,
        iconButton('replay', t('guided.replay'), () => this.actions.guidedReplay()),
        this.nextBtn,
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { class: 'hdy-show-narrow' }),
        el('span', { class: 'hdy-spacer' }),
        this.collapseBtn,
        iconButton('walk', t('guided.exploreHere'), () => this.actions.exploreHere(), { showLabel: true }),
        iconButton('exit', t('guided.exit'), () => this.actions.exitGuided(), { class: 'hdy-hide-narrow' }),
      ),
    );

    // Key verse card
    this.keyVerse = el('aside', { class: 'hdy-keyverse', attrs: { 'aria-live': 'polite' } });

    // Free-mode tools
    this.freeState = el('span', { class: 'hdy-free-state', attrs: { 'aria-live': 'polite' } });
    this.freeTools = el(
      'div',
      { class: 'hdy-free-tools' },
      this.freeState,
      iconButton('layers', t('free.scenes'), () => this.openScenes(), { showLabel: true, class: 'hdy-tool' }),
      iconButton('eye', t('free.viewpoints'), () => this.openViewpoints(), { showLabel: true, class: 'hdy-tool' }),
      iconButton('compass', t('free.startGuided'), () => this.actions.selectChapter(0), { showLabel: true, class: 'hdy-tool' }),
    );

    // Info panel
    this.infoPanel = el('aside', { class: 'hdy-info', attrs: { 'aria-live': 'polite', hidden: true } });

    this.hoverLabel = el('div', { class: 'hdy-hover-label', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.toastEl = el('div', { class: 'hdy-toast', attrs: { role: 'status', hidden: true } });
    this.modalLayer = el('div', { class: 'hdy-modal-layer' });

    append(
      this.root,
      this.live,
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
    this.setFreeScene('camp');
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
    const titleId = `hdy-dlg-${Math.random().toString(36).slice(2, 8)}`;
    const closeBtn = opts.sticky ? null : iconButton('close', t('common.close'), () => this.closeTopModal(), { class: 'hdy-dialog-close' });
    const dialog = el(
      'div',
      {
        class: `hdy-dialog ${opts.wide ? 'hdy-dialog-wide' : ''} ${opts.className ?? ''}`.trim(),
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      },
      el('div', { class: 'hdy-dialog-head' }, el('h2', { class: 'hdy-dialog-title', text: title, attrs: { id: titleId } }), closeBtn),
      el('div', { class: 'hdy-dialog-body' }, ...body),
    );
    const scrim = el('div', { class: 'hdy-scrim' }, dialog);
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
      (f.find((x) => !x.classList.contains('hdy-dialog-close')) ?? f[0] ?? dialog).focus();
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
    this.loading.classList.add('hdy-fade-out');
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
    const soundBtn = el('button', {
      class: 'hdy-btn hdy-sound-toggle',
      attrs: { type: 'button', 'aria-pressed': String(!this.settings.muted) },
      on: {
        click: () => {
          this.toggleMute();
          soundBtn.setAttribute('aria-pressed', String(!this.settings.muted));
          setText(soundLabel, `${t('intro.sound')}: ${this.settings.muted ? t('common.off') : t('common.on')}`);
        },
      },
    });
    const soundLabel = el('span', { text: `${t('intro.sound')}: ${this.settings.muted ? t('common.off') : t('common.on')}` });
    soundBtn.append(icon(this.settings.muted ? 'mute' : 'sound'), soundLabel);
    const body = [
      this.languagePicker(),
      el('p', { class: 'hdy-intro-sub', text: t('app.subtitle') }),
      el('p', { class: 'hdy-intro-lead', text: t('intro.lead') }),
      el(
        'div',
        { class: 'hdy-actions hdy-intro-actions' },
        el(
          'button',
          { class: 'hdy-btn hdy-primary hdy-big', attrs: { type: 'button' }, on: { click: () => this.actions.startGuided() } },
          el('span', { class: 'hdy-big-label', text: t('intro.guided') }),
          el('span', { class: 'hdy-big-hint', text: t('intro.guidedHint') }),
        ),
        el(
          'button',
          { class: 'hdy-btn hdy-big', attrs: { type: 'button' }, on: { click: () => this.actions.startFree() } },
          el('span', { class: 'hdy-big-label', text: t('intro.free') }),
          el('span', { class: 'hdy-big-hint', text: t('intro.freeHint') }),
        ),
      ),
      el(
        'section',
        { class: 'hdy-notice', attrs: { 'aria-label': t('intro.noticeTitle') } },
        el('h3', { text: t('intro.noticeTitle') }),
        el('p', { text: t('intro.notice1') }),
        el('p', { text: t('intro.notice2') }),
        el('p', { text: t('intro.notice3') }),
        this.legend(),
      ),
      el('div', { class: 'hdy-sound-row' }, soundBtn, el('span', { class: 'hdy-small', text: t('intro.soundHint') })),
      el(
        'div',
        { class: 'hdy-actions hdy-actions-secondary' },
        button(t('hud.help'), () => this.openHelp()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('pause.about'), () => this.openAbout()),
        el('a', { class: 'hdy-btn hdy-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
      el('p', { class: 'hdy-small', text: this.qualityLabel ? t('intro.quality', { level: this.qualityLabel }) : '' }),
    ];
    this.openModal(t('app.title'), body, { sticky: true, wide: true, className: 'hdy-intro' });
    this.actions.overlayChanged(true);
  }

  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('error');
    const titleKey: UiKey = kind === 'webgl' ? 'error.webglTitle' : kind === 'context-lost' ? 'error.contextLostTitle' : 'error.genericTitle';
    const textKey: UiKey = kind === 'webgl' ? 'error.webglText' : kind === 'context-lost' ? 'error.contextLostText' : 'error.genericText';
    const body: Node[] = [el('p', { text: t(textKey) })];
    if (detail) body.push(el('p', { class: 'hdy-small', text: detail }));
    body.push(
      el(
        'div',
        { class: 'hdy-actions' },
        kind !== 'webgl' ? button(t('error.reload'), () => window.location.reload(), 'hdy-primary') : null,
        el('a', { class: 'hdy-btn', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          { class: 'hdy-actions hdy-actions-column' },
          button(t('complete.review'), () => this.openPassages(), 'hdy-primary'),
          button(t('complete.terms'), () => {
            this.closeAllModals();
            this.openInfo('terms');
          }),
          button(t('complete.pledge'), () => {
            this.closeAllModals();
            this.actions.watchPledge();
          }),
          button(t('complete.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          button(t('complete.free'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
          }),
          el('a', { class: 'hdy-btn hdy-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
        { class: 'hdy-actions hdy-actions-column' },
        button(t('pause.resume'), () => this.closePause(), 'hdy-primary'),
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
        button(t('pause.terms'), () => {
          this.closeAllModals();
          this.openInfo('terms');
        }),
        button(t('pause.restart'), () => {
          this.closeAllModals();
          this.actions.restart();
        }),
        el('a', { class: 'hdy-btn hdy-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          class: 'hdy-chip',
          text: formatRef(ref),
          attrs: { type: 'button', title: t('info.openVerses') },
          on: { click: () => this.openVerses([ref]) },
        }),
      );
    }
    this.narrationIndex = null;
    setText(this.narrationText, '');
    this.narrationKind.hidden = true;
    clear(this.narrationSources);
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
    this.narration.classList.toggle('hdy-ended', view.chapterEnded);
  }

  showNarration(lineIndex: number | null): void {
    if (lineIndex === this.narrationIndex) return;
    this.narrationIndex = lineIndex;
    const ch = this.chapters[this.chapterIndex];
    const lines = getLocale().chapters[ch.id].narration;
    const line = lineIndex !== null && lineIndex >= 0 ? lines[lineIndex] : undefined;
    const text = line?.text ?? '';
    this.narrationText.classList.remove('hdy-fade-in');
    void this.narrationText.offsetWidth;
    this.narrationText.classList.add('hdy-fade-in');
    setText(this.narrationText, text);
    const labels = getLocale().classifications;
    this.narrationKind.className = line ? `hdy-tag hdy-tag-${line.kind}` : 'hdy-tag';
    this.narrationKind.hidden = !line;
    setText(this.narrationKind, line ? labels[line.kind].label : '');
    this.narrationKind.title = line ? labels[line.kind].description : '';
    clear(this.narrationSources);
    for (const id of line?.sources ?? []) this.narrationSources.appendChild(this.sourceChip(id));
    if (text) this.announce(`${line ? labels[line.kind].label + '. ' : ''}${text}`);
  }

  /** Current narration line (for optional speech). */
  narrationLine(chapterIndex: number, lineIndex: number): string {
    const ch = this.chapters[chapterIndex];
    return getLocale().chapters[ch.id].narration[lineIndex]?.text ?? '';
  }

  /** A citation chip: a link to the collection when one exists, otherwise plain text with the full citation as a tooltip. */
  private sourceChip(id: SourceId, small = true): HTMLElement {
    const src = SOURCES[id];
    const text = sourceText(id);
    const cls = `hdy-source ${small ? 'hdy-chip-small' : ''}`.trim();
    if (src.url) {
      return el('a', { class: cls, text: text.short, attrs: { href: src.url, target: '_blank', rel: 'noopener noreferrer', title: text.full } });
    }
    return el('span', { class: cls, text: text.short, attrs: { title: text.full } });
  }

  showKeyVerse(ref: VerseRef | null): void {
    if (ref === this.keyVerseRef) return;
    this.keyVerseRef = ref;
    clear(this.keyVerse);
    if (!ref) {
      this.keyVerse.classList.remove('hdy-visible');
      return;
    }
    const verses = getVerses(ref, getLocale().translationId);
    const card = el('div', { class: 'hdy-keyverse-card' });
    verses.forEach((v, i) => {
      if (this.settings.showArabic) {
        card.appendChild(el('p', { class: 'hdy-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
      }
      if (!sharesNextExplanation(verses, i)) card.appendChild(this.translationText(v.translation));
    });
    card.appendChild(
      el(
        'p',
        { class: 'hdy-keyverse-ref' },
        el('button', { class: 'hdy-chip', text: formatRef(ref), attrs: { type: 'button' }, on: { click: () => this.openVerses([ref]) } }),
        el('span', { class: 'hdy-small', text: t('keyverse.translation') }),
      ),
    );
    this.keyVerse.appendChild(card);
    this.keyVerse.classList.add('hdy-visible');
  }

  // ------------------------------------------------------------------ info

  openInfo(id: HotspotId): void {
    const info = getLocale().hotspots[id];
    if (!info) return;
    this.infoId = id;
    clear(this.infoPanel);
    const labels = getLocale().classifications;
    const statements = el('ul', { class: 'hdy-statements' });
    const cited = new Set<SourceId>();
    for (const kind of CLASS_ORDER) {
      for (const st of info.statements.filter((x) => x.kind === kind)) {
        const li = el(
          'li',
          { class: `hdy-statement hdy-kind-${st.kind}` },
          el('span', { class: `hdy-tag hdy-tag-${st.kind}`, text: labels[st.kind].label, attrs: { title: labels[st.kind].description } }),
          el('span', { class: 'hdy-statement-text', text: st.text }),
        );
        if (st.refs?.length || st.sources?.length) {
          const refs = el('span', { class: 'hdy-statement-refs' });
          for (const r of st.refs ?? []) {
            refs.appendChild(el('button', { class: 'hdy-chip hdy-chip-small', text: formatRef(r), attrs: { type: 'button' }, on: { click: () => this.openVerses([r]) } }));
          }
          for (const sid of st.sources ?? []) {
            refs.appendChild(this.sourceChip(sid));
            cited.add(sid);
          }
          li.appendChild(refs);
        }
        statements.appendChild(li);
      }
    }
    const related = info.related?.length
      ? el(
          'div',
          { class: 'hdy-related' },
          el('h3', { text: t('info.related') }),
          el(
            'div',
            { class: 'hdy-actions' },
            ...info.related.map((r) => button(getLocale().hotspots[r].title, () => this.openInfo(r), 'hdy-small-btn')),
          ),
        )
      : null;
    const citations = cited.size
      ? el(
          'details',
          { class: 'hdy-legend hdy-citations' },
          el('summary', { text: t('info.cited') }),
          el('ul', {}, ...[...cited].map((sid) => el('li', {}, this.sourceChip(sid, false), el('span', { text: ` ${sourceText(sid).full}` })))),
        )
      : null;
    append(
      this.infoPanel,
      el(
        'div',
        { class: 'hdy-info-head' },
        el('h2', { class: 'hdy-info-title', text: info.title }),
        iconButton('close', t('common.close'), () => this.closeInfo(), { class: 'hdy-info-close' }),
      ),
      el(
        'div',
        { class: 'hdy-info-body' },
        el('p', { class: 'hdy-info-summary', text: info.summary }),
        el('h3', { text: t('info.role') }),
        el('p', { text: info.role }),
        el('h3', { text: t('info.sources') }),
        statements,
        info.refs.length ? button(t('info.openVerses'), () => this.openVerses(info.refs), 'hdy-primary hdy-small-btn') : null,
        related,
        citations,
        this.legend(),
      ),
    );
    this.infoPanel.hidden = false;
    this.infoPanel.classList.add('hdy-visible');
    this.infoPanel.scrollTop = 0;
    this.announce(info.title);
  }

  closeInfo(): void {
    this.infoId = null;
    this.infoPanel.classList.remove('hdy-visible');
    this.infoPanel.hidden = true;
  }

  private legend(): HTMLElement {
    const labels = getLocale().classifications;
    return el(
      'details',
      { class: 'hdy-legend' },
      el('summary', { text: t('info.legend') }),
      el(
        'ul',
        {},
        ...CLASS_ORDER.map((k) =>
          el('li', {}, el('span', { class: `hdy-tag hdy-tag-${k}`, text: labels[k].label }), el('span', { text: ` ${labels[k].description}` })),
        ),
      ),
    );
  }

  // ------------------------------------------------------------------ verses

  private verseList(refs: VerseRef[]): HTMLElement {
    const list = el('div', { class: 'hdy-verses' });
    for (const ref of refs) {
      const group = el('section', { class: 'hdy-verse-group' }, el('h3', { class: 'hdy-verse-group-title', text: formatRef(ref) }));
      const verses = getVerses(ref, getLocale().translationId);
      verses.forEach((v, i) => {
        if (v.basmala) {
          group.appendChild(
            el(
              'div',
              { class: 'hdy-basmala' },
              el('p', { class: 'hdy-arabic', text: v.basmala, attrs: { lang: 'ar', dir: 'rtl' } }),
              el('p', { class: 'hdy-small', text: t('verses.basmala') }),
            ),
          );
        }
        group.appendChild(
          el(
            'article',
            { class: 'hdy-verse' },
            el('p', { class: 'hdy-verse-key', text: t('verses.ayah', { key: verseLabel(v) }) }),
            el('p', { class: 'hdy-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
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
    if (meta.kind !== 'tafsir') return el('p', { class: 'hdy-translation', text, attrs: { lang, dir } });
    return el(
      'p',
      { class: 'hdy-translation hdy-tafsir', attrs: { lang, dir } },
      el('span', { class: 'hdy-tafsir-label', text: t('verses.tafsirLabel') }),
      ' ',
      text,
    );
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const current = getLocale().code;
    return el(
      'div',
      { class: 'hdy-lang', attrs: { role: 'group', 'aria-label': t('settings.language') } },
      ...LANGUAGES.map((l) =>
        el('button', {
          class: `hdy-btn hdy-lang-btn${l.code === current ? ' hdy-active' : ''}`,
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
      { class: 'hdy-attribution' },
      el('p', {}, t('verses.arabicSource'), ' ', el('a', { text: 'tanzil.net', attrs: { href: arabicMeta.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
      el('p', { text: t('verses.translationSource') }),
      el('p', { class: 'hdy-small', text: `${arabicMeta.title} ${arabicMeta.version ?? ''}${sep()}${translationMeta(getLocale().translationId).translator ?? ''}` }),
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
    const tabs = el('div', { class: 'hdy-tabs', attrs: { role: 'tablist' } });
    const panel = el('div', { class: 'hdy-tab-panel', attrs: { role: 'tabpanel' } });
    const select = (i: number) => {
      [...tabs.children].forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
      clear(panel);
      panel.appendChild(this.verseList([PASSAGE_SECTIONS[i]]));
      panel.scrollTop = 0;
    };
    PASSAGE_SECTIONS.forEach((ref, i) => {
      tabs.appendChild(
        el('button', {
          class: 'hdy-tab',
          text: formatRef(ref),
          attrs: { type: 'button', role: 'tab', 'aria-selected': 'false' },
          on: { click: () => select(i) },
        }),
      );
    });
    this.openModal(t('verses.passagesTitle'), [tabs, panel, this.attribution()], { wide: true });
    select(0);
  }

  // ------------------------------------------------------------------ lists

  openChapters(): void {
    const list = el('ol', { class: 'hdy-chapter-list' });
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
              class: `hdy-chapter ${current ? 'hdy-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
              },
            },
            el('span', { class: 'hdy-chapter-num', text: num(i + 1) }),
            el(
              'span',
              { class: 'hdy-chapter-text' },
              el('span', { class: 'hdy-chapter-title', text: text.title }),
              el('span', { class: 'hdy-chapter-sub', text: `${text.subtitle}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            ),
          ),
        ),
      );
    });
    this.openModal(t('chapters.title'), [list], { wide: true });
  }

  openPlaces(): void {
    const list = el('ul', { class: 'hdy-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'hdy-place',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.openHotspot(h.id);
                },
              },
            },
            el('span', { class: 'hdy-place-title', text: info.title }),
            el('span', { class: 'hdy-place-sub', text: info.summary }),
          ),
        ),
      );
    }
    this.openModal(t('places.title'), [el('p', { class: 'hdy-small', text: t('places.hint') }), list], { wide: true });
  }

  private openViewpoints(): void {
    const names = getLocale().viewpoints;
    const list = el('div', { class: 'hdy-actions hdy-actions-column' });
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
      const id = `hdy-set-${String(key)}`;
      const input = el('input', { attrs: { type: 'checkbox', id }, on: { change: () => commit({ [key]: input.checked } as Partial<Settings>) } });
      input.checked = Boolean(s[key]);
      return el('div', { class: 'hdy-field hdy-field-check' }, input, el('label', { text: label, attrs: { for: id } }));
    };
    const range = (key: keyof Settings, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const id = `hdy-set-${String(key)}`;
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
      return el('div', { class: 'hdy-field hdy-field-range' }, el('label', { text: label, attrs: { for: id } }), input, out);
    };
    const pct = (v: number) => num(`${Math.round(v * 100)}%`);
    const qualityId = 'hdy-set-quality';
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
          { class: 'hdy-fieldset' },
          el('legend', { text: t('settings.graphics') }),
          el('div', { class: 'hdy-field' }, el('label', { text: t('settings.quality'), attrs: { for: qualityId } }), quality),
          range('resolutionScale', t('settings.resolution'), 0.5, 1, 0.05, pct),
          check('adaptiveResolution', t('settings.adaptive')),
          check('shadows', t('settings.shadows')),
          el('p', { class: 'hdy-small', text: t('settings.qualityNote') }),
        ),
        el(
          'fieldset',
          { class: 'hdy-fieldset' },
          el('legend', { text: t('settings.sound') }),
          range('masterVolume', t('settings.master'), 0, 1, 0.05, pct),
          range('ambienceVolume', t('settings.ambience'), 0, 1, 0.05, pct),
          range('effectsVolume', t('settings.effects'), 0, 1, 0.05, pct),
          check('muted', t('settings.muted')),
        ),
        el(
          'fieldset',
          { class: 'hdy-fieldset' },
          el('legend', { text: t('settings.accessibility') }),
          check('reducedMotion', t('settings.reducedMotion')),
          check('largeText', t('settings.largeText')),
          check('showArabic', t('settings.showArabic')),
          check('narrationVoice', t('settings.narrationVoice')),
          check('autoAdvance', t('settings.autoAdvance')),
        ),
        el(
          'fieldset',
          { class: 'hdy-fieldset' },
          el('legend', { text: t('settings.controls') }),
          range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, (v) => num(`${v.toFixed(1)}×`)),
          range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, (v) => num(`${v.toFixed(1)}×`)),
          check('reverseDrag', controls.reverseDrag),
        ),
        el(
          'fieldset',
          { class: 'hdy-fieldset' },
          el('legend', { text: t('settings.language') }),
          this.languagePicker(),
          el('p', { class: 'hdy-small', text: t('settings.languageNote') }),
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
      el('ul', { class: 'hdy-help-list' }, ...controls.desktop.map(item), item(t('help.desktop.inspect'))),
      el('h3', { text: t('help.touch') }),
      el('ul', { class: 'hdy-help-list' }, ...controls.touch.map(item), item(t('help.touch.inspect'))),
      el('h3', { text: t('help.keys') }),
      el('p', { text: t('help.keys.list') }),
      el('p', { text: t('help.guided') }),
      el('p', { class: 'hdy-small', text: t('help.respect') }),
    ], { wide: true });
  }

  private openAbout(): void {
    const ar = arabicMeta;
    const tr = translationMeta(getLocale().translationId);
    const group = (g: 'hadith' | 'sirah' | 'tafsir' | 'geography') =>
      (Object.keys(SOURCES) as SourceId[])
        .filter((id) => SOURCES[id].group === g)
        .map((id) => el('li', {}, this.sourceChip(id, false), el('span', { text: ` ${sourceText(id).full}` })));
    this.openModal(
      t('about.title'),
      [
        el('h3', { text: t('about.approach') }),
        el('p', { text: t('about.approachText') }),
        this.legend(),
        el('h3', { text: t('about.quran') }),
        el(
          'ul',
          { class: 'hdy-help-list' },
          getLocale().code === 'en'
            ? el('li', {}, `${ar.title} (${ar.version ?? ''}) — ${ar.license}. `, el('a', { text: ar.sourceUrl, attrs: { href: ar.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } }))
            : el('li', {}, `${t('verses.arabicSource')} `, el('a', { text: ar.sourceUrl, attrs: { href: ar.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
          el('li', { text: getLocale().code === 'en' ? `${tr.translator ?? ''}, ${tr.title} (${tr.firstPublished ?? ''}) — ${tr.license}` : t('verses.translationSource') }),
        ),
        el('h3', { text: t('about.reports') }),
        el('p', { class: 'hdy-small', text: t('about.reportsNote') }),
        el('ul', { class: 'hdy-help-list hdy-source-list' }, ...group('hadith'), ...group('sirah'), ...group('tafsir'), ...group('geography')),
        el('h3', { text: t('about.reconstruction') }),
        el('p', { text: t('about.reconstructionText') }),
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

  setFreeScene(scene: FreeScene): void {
    this.scene = scene;
    setText(this.freeState, getLocale().scenes[scene]);
  }

  private openScenes(): void {
    const names = getLocale().scenes;
    const list = el('div', { class: 'hdy-actions hdy-actions-column' });
    for (const id of SCENE_ORDER) {
      const current = id === this.scene;
      list.appendChild(
        button(
          names[id],
          () => {
            this.closeAllModals();
            this.actions.freeScene(id);
          },
          current ? 'hdy-primary' : '',
        ),
      );
    }
    list.appendChild(
      button(t('complete.pledge'), () => {
        this.closeAllModals();
        this.actions.watchPledge();
      }),
    );
    this.openModal(t('free.scenes'), [el('p', { class: 'hdy-small', text: t('free.scenesHint') }), list]);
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
    this.root.classList.toggle('hdy-touch', active);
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
    this.speedBtn.classList.toggle('hdy-speed-fast', speed !== 1);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.updateSpeedButton();
    this.root.classList.toggle('hdy-large-text', s.largeText);
    this.root.classList.toggle('hdy-reduced-motion', s.reducedMotion);
    clear(this.soundBtn);
    this.soundBtn.appendChild(icon(s.muted ? 'mute' : 'sound'));
    const label = s.muted ? t('hud.unmute') : t('hud.mute');
    this.soundBtn.setAttribute('aria-label', label);
    this.soundBtn.title = label;
    const ref = this.keyVerseRef;
    this.keyVerseRef = null;
    this.showKeyVerse(ref);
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
    this.toastEl.classList.add('hdy-visible');
    this.announce(message);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('hdy-visible');
      window.setTimeout(() => (this.toastEl.hidden = true), 300);
    }, 3200);
  }

  refreshText(): void {
    this.updateSpeedButton();
    // Text is read from the locale on demand; rebuild what is visible.
    if (this._mode === 'guided') this.setChapter(this.chapterIndex);
    if (this.infoId) this.openInfo(this.infoId);
    this.setFreeScene(this.scene);
  }

  dispose(): void {
    for (const fn of this.listeners) fn();
    window.clearTimeout(this.toastTimer);
    clear(this.root);
  }
}
