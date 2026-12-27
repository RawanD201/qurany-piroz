import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import './ui.css';
import { getLocale, joinList, num, sep, t } from '../content/i18n';
import { chooseLanguage, LANGUAGES } from '../content/locales';
import type { UiKey } from '../content/locales/en/ui';
import {
  SUPPLICATION,
  arabicMeta,
  bundledRanges,
  formatRef,
  getVerses,
  quranComUrl,
  sharesNextExplanation,
  supplicationTranslation,
  supplicationWords,
  translationMeta,
  verseLabel,
} from '../content/quran/quran';
import type { GuidedView, IUI, UIActions, UIMode, UIOptions } from '../core/modules';
import type { CaptionId, ChapterDefinition, Classification, FreeWorld, HotspotDefinition, HotspotId, Settings, VerseRef, ViewpointId } from '../core/types';
import { append, button, clear, el, focusables, icon, iconButton, setText } from './dom';
import { PLAYBACK_SPEEDS } from '../app/settings';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

interface ModalEntry {
  node: HTMLElement;
  restoreFocus: Element | null;
  onClose?: () => void;
  /** Modals that cannot be dismissed with Escape (intro, error). */
  sticky?: boolean;
}

const CLASS_ORDER: Classification[] = ['quran', 'interpretation', 'tradition', 'artistic'];

/**
 * The HTML overlay: screens, HUD, narration, verse and supplication cards,
 * information panels and dialogs. Built with safe DOM APIs only; all text
 * comes from the locale bundle and the bundled Quran data.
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
  private supplicationStage: 'arabic' | 'full' | null = null;
  private captionId: CaptionId | null = null;
  private world: FreeWorld = 'night';
  private inside = false;
  private infoId: HotspotId | null = null;
  private readonly modals: ModalEntry[] = [];
  private lastGuided = '';
  private pointer = { x: 0, y: 0 };
  private toastTimer = 0;
  private readonly listeners: Array<() => void> = [];
  private qualityLabel = '';
  private soundOn = true;

  private readonly loading: HTMLElement;
  private readonly loadingBar: HTMLElement;
  private readonly loadingLabel: HTMLElement;
  private readonly hud: HTMLElement;
  private readonly hudMode: HTMLElement;
  private readonly hudChapter: HTMLElement;
  private readonly symbolNotice: HTMLElement;
  private readonly narrSymbol: HTMLElement;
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
  private readonly supplication: HTMLElement;
  private readonly caption: HTMLElement;
  private readonly freeTools: HTMLElement;
  private readonly worldBtn: HTMLButtonElement;
  private readonly insideBtn: HTMLButtonElement;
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
    this.soundOn = !opts.settings.muted;
    this.chapters = opts.chapters;
    this.viewpoints = opts.viewpoints;
    this.hotspots = opts.hotspots;
    this.websiteUrl = opts.websiteUrl;
    this.touch = opts.isTouch;
    this.root.classList.add('jd-ui');
    this.root.setAttribute('lang', getLocale().code);
    this.root.setAttribute('dir', getLocale().dir);

    // Screen-reader live region for narration and toasts.
    this.live = el('div', { class: 'jd-sr-only', attrs: { 'aria-live': 'polite', role: 'status' } });

    this.loadingBar = el('div', { class: 'jd-loading-bar-fill' });
    this.loadingLabel = el('p', { class: 'jd-loading-label', text: t('loading.title') });
    this.loading = el(
      'div',
      { class: 'jd-loading', attrs: { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': t('loading.title') } },
      el('div', { class: 'jd-loading-light', attrs: { 'aria-hidden': 'true' } }),
      el('h1', { class: 'jd-title', text: t('app.title') }),
      el('div', { class: 'jd-loading-bar' }, this.loadingBar),
      this.loadingLabel,
    );

    // HUD
    this.hudMode = el('span', { class: 'jd-hud-mode' });
    this.hudChapter = el('span', { class: 'jd-hud-chapter' });
    this.soundBtn = iconButton('sound', t('hud.mute'), () => this.toggleMute());
    this.symbolNotice = el(
      'button',
      {
        class: 'jd-symbol',
        attrs: { type: 'button', hidden: true, title: t('hud.symbol') },
        on: { click: () => this.openInfo('light') },
      },
      el('span', { class: 'jd-symbol-dot', attrs: { 'aria-hidden': 'true' } }),
      el('span', { class: 'jd-symbol-text jd-symbol-long', text: t('hud.symbol') }),
      el('span', { class: 'jd-symbol-text jd-symbol-short', text: t('hud.symbolShort'), attrs: { 'aria-hidden': 'true' } }),
    );
    this.hud = el(
      'header',
      { class: 'jd-hud', attrs: { 'aria-label': t('app.title') } },
      el('div', { class: 'jd-hud-left' }, el('div', { class: 'jd-hud-box' }, this.hudMode, this.hudChapter), this.symbolNotice),
      el(
        'nav',
        { class: 'jd-hud-right', attrs: { 'aria-label': t('hud.menu') } },
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { showLabel: true, class: 'jd-hide-narrow' }),
        iconButton('list', t('hud.chapters'), () => this.openChapters(), { showLabel: true, class: 'jd-hide-narrow' }),
        iconButton('pin', t('hud.places'), () => this.openPlaces(), { showLabel: true, class: 'jd-hide-narrow' }),
        this.soundBtn,
        iconButton('help', t('hud.help'), () => this.openHelp()),
        iconButton('menu', t('hud.menu'), () => this.actions.openPause(), { showLabel: true }),
      ),
    );

    // Narration card (guided)
    this.narrationCount = el('span', { class: 'jd-narr-count' });
    this.narrationTitle = el('h2', { class: 'jd-narr-title' });
    this.narrSymbol = el(
      'button',
      { class: 'jd-narr-symbol', attrs: { type: 'button', hidden: true }, on: { click: () => this.openInfo('light') } },
      el('span', { class: 'jd-symbol-dot', attrs: { 'aria-hidden': 'true' } }),
      el('span', { class: 'jd-symbol-long', text: t('hud.symbol') }),
      el('span', { class: 'jd-symbol-short', text: t('hud.symbolShort'), attrs: { 'aria-hidden': 'true' } }),
    );
    this.narrationText = el('p', { class: 'jd-narr-text' });
    this.narrationRefs = el('div', { class: 'jd-narr-refs', attrs: { 'aria-label': t('guided.references') } });
    this.narrationProgress = el('div', { class: 'jd-progress-fill' });
    this.narrationStatus = el('span', { class: 'jd-narr-status', attrs: { 'aria-live': 'polite' } });
    this.prevBtn = iconButton('prev', t('guided.previous'), () => this.actions.guidedPrev());
    this.playBtn = iconButton('pause', t('guided.pause'), () => this.actions.guidedTogglePause());
    this.speedBtn = el('button', {
      class: 'jd-btn jd-speed',
      attrs: { type: 'button' },
      on: { click: () => this.cycleSpeed() },
    });
    this.nextBtn = iconButton('next', t('guided.next'), () => this.actions.guidedNext(), { class: 'jd-next' });
    this.collapseBtn = el('button', {
      class: 'jd-btn jd-icon-btn jd-collapse',
      text: '–',
      attrs: { type: 'button', 'aria-label': t('guided.hideText'), 'aria-expanded': 'true', title: t('guided.hideText') },
      on: {
        click: () => {
          const collapsed = this.narration.classList.toggle('jd-collapsed');
          this.collapseBtn.setAttribute('aria-expanded', String(!collapsed));
          this.collapseBtn.textContent = collapsed ? '+' : '–';
          const label = collapsed ? t('guided.showText') : t('guided.hideText');
          this.collapseBtn.setAttribute('aria-label', label);
          this.collapseBtn.title = label;
        },
      },
    });
    this.narration = el(
      'section',
      { class: 'jd-narration', attrs: { 'aria-label': t('hud.guidedMode') } },
      el('div', { class: 'jd-narr-head' }, this.narrationCount, el('span', { class: 'jd-narr-head-end' }, this.narrationStatus, this.speedBtn)),
      this.narrationTitle,
      this.narrSymbol,
      el('p', { class: 'jd-narr-speaker', text: t('guided.narrator') }),
      this.narrationText,
      this.narrationRefs,
      el('div', { class: 'jd-progress', attrs: { 'aria-hidden': 'true' } }, this.narrationProgress),
      el(
        'div',
        { class: 'jd-narr-controls' },
        this.prevBtn,
        this.playBtn,
        iconButton('replay', t('guided.replay'), () => this.actions.guidedReplay()),
        this.nextBtn,
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { class: 'jd-show-narrow' }),
        el('span', { class: 'jd-spacer' }),
        this.collapseBtn,
        iconButton('walk', t('guided.exploreHere'), () => this.actions.exploreHere(), { showLabel: true }),
        iconButton('exit', t('guided.exit'), () => this.actions.exitGuided(), { class: 'jd-hide-narrow' }),
      ),
    );

    this.keyVerse = el('aside', { class: 'jd-keyverse', attrs: { 'aria-live': 'polite' } });
    this.supplication = el('section', { class: 'jd-supplication', attrs: { 'aria-live': 'polite', hidden: true, 'aria-label': t('supplication.label') } });
    this.caption = el('div', { class: 'jd-caption', attrs: { 'aria-live': 'polite' } });

    // Free-mode tools
    this.worldBtn = el('button', {
      class: 'jd-btn jd-tool',
      attrs: { type: 'button' },
      on: { click: () => this.actions.freeWorld(this.world === 'night' ? 'dawn' : 'night') },
    });
    this.insideBtn = el('button', {
      class: 'jd-btn jd-tool',
      attrs: { type: 'button' },
      on: { click: () => this.actions.goToViewpoint(this.inside ? 'deep' : 'inside') },
    });
    this.freeState = el('span', { class: 'jd-free-state', attrs: { 'aria-live': 'polite' } });
    this.freeTools = el(
      'div',
      { class: 'jd-free-tools' },
      this.freeState,
      iconButton('eye', t('free.viewpoints'), () => this.openViewpoints(), { showLabel: true, class: 'jd-tool' }),
      this.worldBtn,
      this.insideBtn,
      iconButton('light', t('free.supplication'), () => this.showSupplication('full', true), { showLabel: true, class: 'jd-tool' }),
      iconButton('compass', t('free.startGuided'), () => this.actions.selectChapter(0), { showLabel: true, class: 'jd-tool' }),
    );

    this.infoPanel = el('aside', { class: 'jd-info', attrs: { 'aria-live': 'polite', hidden: true, role: 'region' } });
    this.hoverLabel = el('div', { class: 'jd-hover-label', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.toastEl = el('div', { class: 'jd-toast', attrs: { role: 'status', hidden: true } });
    this.modalLayer = el('div', { class: 'jd-modal-layer' });

    append(
      this.root,
      this.live,
      this.hud,
      this.keyVerse,
      this.caption,
      this.supplication,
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
    this.setFreeWorld('night', false);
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
    if (this.supplicationStage && this._mode === 'free') {
      this.showSupplication(null);
      return true;
    }
    return false;
  }

  private openModal(title: string, body: Node[], opts: { wide?: boolean; sticky?: boolean; onClose?: () => void; className?: string } = {}): HTMLElement {
    const titleId = `jd-dlg-${Math.random().toString(36).slice(2, 8)}`;
    const closeBtn = opts.sticky ? null : iconButton('close', t('common.close'), () => this.closeTopModal(), { class: 'jd-dialog-close' });
    const dialog = el(
      'div',
      {
        class: `jd-dialog ${opts.wide ? 'jd-dialog-wide' : ''} ${opts.className ?? ''}`.trim(),
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      },
      el('div', { class: 'jd-dialog-head' }, el('h2', { class: 'jd-dialog-title', text: title, attrs: { id: titleId } }), closeBtn),
      el('div', { class: 'jd-dialog-body' }, ...body),
    );
    const scrim = el('div', { class: `jd-scrim ${opts.className ? `${opts.className}-scrim` : ''}`.trim() }, dialog);
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim && !opts.sticky) this.closeTopModal();
    });
    const prev = this.modals[this.modals.length - 1];
    if (prev) prev.node.hidden = true;
    this.modalLayer.appendChild(scrim);
    this.modals.push({ node: scrim, restoreFocus: document.activeElement, onClose: opts.onClose, sticky: opts.sticky });
    this.actions.overlayChanged(true);
    window.setTimeout(() => {
      const f = focusables(dialog);
      (f.find((x) => !x.classList.contains('jd-dialog-close')) ?? f[0] ?? dialog).focus();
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
    this.loading.classList.add('jd-fade-out');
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
    if (mode !== 'guided') {
      this.showKeyVerse(null);
      this.showCaption(null);
      if (mode !== 'free') this.showSupplication(null);
    }
    if (mode === 'guided') this.showSupplication(null);
    setText(this.hudMode, mode === 'guided' ? t('hud.guidedMode') : mode === 'free' ? t('hud.freeMode') : '');
    this.hudChapter.hidden = mode !== 'guided';
    if (!inWorld) {
      this.setHoverLabel(null);
      this.setSymbolNotice(false);
    }
    this.actions.overlayChanged(this.blocking);
  }

  showIntro(): void {
    this.closeAllModals();
    this.setMode('intro');
    const soundBtn = el('button', {
      class: 'jd-btn jd-sound-toggle',
      attrs: { type: 'button', 'aria-pressed': String(this.soundOn) },
    });
    const renderSound = () => {
      clear(soundBtn);
      soundBtn.appendChild(icon(this.soundOn ? 'sound' : 'mute'));
      soundBtn.appendChild(el('span', { text: this.soundOn ? t('intro.soundOn') : t('intro.soundOff') }));
      soundBtn.setAttribute('aria-pressed', String(this.soundOn));
    };
    soundBtn.addEventListener('click', () => {
      this.soundOn = !this.soundOn;
      this.actions.setSoundEnabled(this.soundOn);
      renderSound();
    });
    renderSound();
    const body = [
      this.languagePicker(),
      el('p', { class: 'jd-intro-sub', text: t('app.subtitle') }),
      el('p', { class: 'jd-intro-lead', text: t('intro.lead') }),
      el(
        'div',
        { class: 'jd-actions jd-intro-actions' },
        el(
          'button',
          { class: 'jd-btn jd-primary jd-big', attrs: { type: 'button' }, on: { click: () => this.actions.startGuided() } },
          el('span', { class: 'jd-big-label', text: t('intro.guided') }),
          el('span', { class: 'jd-big-hint', text: t('intro.guidedHint') }),
        ),
        el(
          'button',
          { class: 'jd-btn jd-big', attrs: { type: 'button' }, on: { click: () => this.actions.startFree() } },
          el('span', { class: 'jd-big-label', text: t('intro.free') }),
          el('span', { class: 'jd-big-hint', text: t('intro.freeHint') }),
        ),
      ),
      el('div', { class: 'jd-intro-sound' }, soundBtn, el('p', { class: 'jd-small', text: t('intro.soundNote') })),
      el(
        'section',
        { class: 'jd-notice', attrs: { 'aria-label': t('intro.noticeTitle') } },
        el('h3', { text: t('intro.noticeTitle') }),
        el('p', { text: t('intro.notice1') }),
        el('p', { text: t('intro.notice2') }),
        el('p', { text: t('intro.notice3') }),
        el('p', { text: t('intro.notice4') }),
      ),
      el(
        'div',
        { class: 'jd-actions jd-actions-secondary' },
        button(t('intro.reader'), () => this.openReader()),
        button(t('hud.help'), () => this.openHelp()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('pause.about'), () => this.openAbout()),
        el('a', { class: 'jd-btn jd-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
      this.qualityLabel ? el('p', { class: 'jd-small', text: t('intro.quality', { level: this.qualityLabel }) }) : null,
    ].filter((n): n is HTMLElement => n !== null);
    this.openModal(t('app.title'), body, { sticky: true, wide: true, className: 'jd-intro' });
    this.actions.overlayChanged(true);
  }

  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('error');
    const titleKey: UiKey = kind === 'webgl' ? 'error.webglTitle' : kind === 'context-lost' ? 'error.contextLostTitle' : 'error.genericTitle';
    const textKey: UiKey = kind === 'webgl' ? 'error.webglText' : kind === 'context-lost' ? 'error.contextLostText' : 'error.genericText';
    const body: Node[] = [el('p', { text: t(textKey) })];
    if (detail) body.push(el('p', { class: 'jd-small', text: detail }));
    body.push(
      el(
        'div',
        { class: 'jd-actions' },
        button(t('intro.reader'), () => this.openReader(), 'jd-primary'),
        kind !== 'webgl' ? button(t('error.reload'), () => window.location.reload()) : null,
        el('a', { class: 'jd-btn', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
    );
    this.openModal(t(titleKey), body, { sticky: true });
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
          { class: 'jd-actions jd-actions-column' },
          button(t('complete.review'), () => this.openPassages(), 'jd-primary'),
          button(t('complete.supplication'), () => this.openSupplicationDialog()),
          button(t('complete.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          button(t('complete.free'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
          }),
          el('a', { class: 'jd-btn jd-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
    this.openModal(
      t('pause.title'),
      [
        el(
          'div',
          { class: 'jd-actions jd-actions-column' },
          button(t('pause.resume'), () => this.closePause(), 'jd-primary'),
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
          button(t('pause.reader'), () => this.openReader()),
          button(t('hud.settings'), () => this.openSettings()),
          button(t('hud.help'), () => this.openHelp()),
          button(t('pause.about'), () => this.openAbout()),
          button(t('pause.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          el('a', { class: 'jd-btn jd-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
        ),
      ],
      { onClose: () => this.actions.resume() },
    );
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
          class: 'jd-chip',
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
    this.narration.classList.toggle('jd-ended', view.chapterEnded);
  }

  showNarration(lineIndex: number | null): void {
    if (lineIndex === this.narrationIndex) return;
    this.narrationIndex = lineIndex;
    const ch = this.chapters[this.chapterIndex];
    const lines = getLocale().chapters[ch.id].narration;
    const text = lineIndex !== null && lineIndex >= 0 ? (lines[lineIndex] ?? '') : '';
    this.narrationText.classList.remove('jd-fade-in');
    void this.narrationText.offsetWidth;
    this.narrationText.classList.add('jd-fade-in');
    setText(this.narrationText, text);
    if (text) this.announce(text);
  }

  /** A narration line (for optional speech). */
  narrationLine(chapterIndex: number, lineIndex: number): string {
    const ch = this.chapters[chapterIndex];
    return getLocale().chapters[ch.id].narration[lineIndex] ?? '';
  }

  showKeyVerse(ref: VerseRef | null): void {
    if (ref === this.keyVerseRef) return;
    this.keyVerseRef = ref;
    clear(this.keyVerse);
    if (!ref) {
      this.keyVerse.classList.remove('jd-visible');
      return;
    }
    const verses = getVerses(ref, getLocale().translationId);
    const card = el('div', { class: 'jd-keyverse-card' });
    verses.forEach((v, i) => {
      if (this.settings.showArabic) card.appendChild(el('p', { class: 'jd-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
      if (!sharesNextExplanation(verses, i)) card.appendChild(this.translationText(v.translation));
    });
    card.appendChild(
      el(
        'p',
        { class: 'jd-keyverse-ref' },
        el('button', { class: 'jd-chip', text: formatRef(ref), attrs: { type: 'button' }, on: { click: () => this.openVerses([ref]) } }),
        el('span', { class: 'jd-small', text: t('keyverse.translation') }),
      ),
    );
    this.keyVerse.appendChild(card);
    this.keyVerse.classList.add('jd-visible');
  }

  /** The supplication card. `closable` adds a close button (free exploration). */
  showSupplication(stage: 'arabic' | 'full' | null, closable = false): void {
    this.supplicationStage = stage;
    clear(this.supplication);
    if (!stage) {
      this.supplication.classList.remove('jd-visible');
      this.supplication.hidden = true;
      return;
    }
    if (closable) this.closeInfo();
    this.showKeyVerse(null);
    const translit = getLocale().showTransliteration !== false;
    const translation = supplicationTranslation(getLocale().translationId);
    const words = el('ol', { class: 'jd-words', attrs: { 'aria-label': t('supplication.words') } });
    for (const w of supplicationWords()) {
      words.appendChild(
        el(
          'li',
          { class: 'jd-word' },
          el('span', { class: 'jd-word-ar', text: w.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
          translit ? el('span', { class: 'jd-word-tr', text: w.transliteration, attrs: { lang: 'ar-Latn', dir: 'ltr' } }) : null,
          el('span', { class: 'jd-word-en', text: w.meaning }),
        ),
      );
    }
    const full = stage === 'full';
    const card = el(
      'div',
      { class: `jd-supp-card ${full ? 'jd-supp-full' : ''}` },
      el(
        'div',
        { class: 'jd-supp-head' },
        el('p', { class: 'jd-supp-label', text: t('supplication.label') }),
        closable ? iconButton('close', t('supplication.close'), () => this.showSupplication(null), { class: 'jd-supp-close' }) : null,
      ),
      el('p', { class: 'jd-supp-arabic', text: SUPPLICATION.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
      full && translit
        ? el('p', { class: 'jd-supp-translit', attrs: { lang: 'ar-Latn', dir: 'ltr' } }, el('span', { class: 'jd-sr-only', text: `${t('supplication.transliteration')}: ` }), SUPPLICATION.transliteration)
        : null,
      full && translation ? this.suppTranslation(translation) : null,
      full ? el('p', { class: 'jd-small jd-supp-source', text: t('supplication.translation') }) : null,
      full && this.settings.showWordByWord
        ? el('details', { class: 'jd-supp-words', attrs: { open: !this.touch } }, el('summary', { text: t('supplication.words') }), words, el('p', { class: 'jd-small', text: t('supplication.wordsNote') }))
        : null,
      // In the guided account the chapter's references are in the narration card; the verse link is offered here in free mode.
      full && closable
        ? el(
            'div',
            { class: 'jd-supp-actions' },
            el('button', { class: 'jd-chip', text: formatRef(SUPPLICATION.ref), attrs: { type: 'button', title: t('supplication.fullVerse') }, on: { click: () => this.openVerses([SUPPLICATION.ref]) } }),
            el('button', { class: 'jd-inline-link', text: t('supplication.fullVerse'), attrs: { type: 'button' }, on: { click: () => this.openVerses(['21:87-88']) } }),
          )
        : null,
    );
    this.supplication.appendChild(card);
    this.supplication.hidden = false;
    this.supplication.classList.add('jd-visible');
    this.announce(full ? `${t('supplication.label')}. ${translation || SUPPLICATION.arabic}` : t('supplication.label'));
  }

  /** The supplication with its notes, as a dialog (from the completion screen or the reader). */
  private openSupplicationDialog(): void {
    const translit = getLocale().showTransliteration !== false;
    const translation = supplicationTranslation(getLocale().translationId);
    const words = el('ol', { class: 'jd-words' });
    for (const w of supplicationWords()) {
      words.appendChild(
        el(
          'li',
          { class: 'jd-word' },
          el('span', { class: 'jd-word-ar', text: w.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
          translit ? el('span', { class: 'jd-word-tr', text: w.transliteration, attrs: { lang: 'ar-Latn', dir: 'ltr' } }) : null,
          el('span', { class: 'jd-word-en', text: w.meaning }),
        ),
      );
    }
    this.openModal(t('supplication.label'), [
      el('p', { class: 'jd-supp-arabic', text: SUPPLICATION.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
      translit ? el('p', { class: 'jd-supp-translit', text: SUPPLICATION.transliteration, attrs: { lang: 'ar-Latn', dir: 'ltr' } }) : null,
      translation ? this.suppTranslation(translation) : null,
      el('p', { class: 'jd-small', text: t('supplication.translation') }),
      el('h3', { text: t('supplication.words') }),
      words,
      el('p', { class: 'jd-small', text: t('supplication.wordsNote') }),
      el('p', { class: 'jd-small', text: t('supplication.spelling') }),
      el('p', { class: 'jd-small', text: t('supplication.recitation') }),
      button(t('supplication.fullVerse'), () => this.openVerses(['21:87-88']), 'jd-primary jd-small-btn'),
      this.attribution(true),
    ].filter((n): n is HTMLElement => n !== null), { wide: true });
  }

  /** The translation's own rendering of the supplication (Pickthall in English, Hevi in Kurdish). */
  private suppTranslation(text: string): HTMLElement {
    const meta = translationMeta(getLocale().translationId);
    const lang = meta.language ?? getLocale().code;
    return el('p', { class: 'jd-supp-translation', text, attrs: { lang, dir: lang === 'ar' || lang === 'ckb' ? 'rtl' : 'ltr' } });
  }

  showCaption(id: CaptionId | null): void {
    if (id === this.captionId) return;
    this.captionId = id;
    clear(this.caption);
    if (!id) {
      this.caption.classList.remove('jd-visible');
      return;
    }
    const c = getLocale().captions[id];
    append(this.caption, el('p', { class: 'jd-caption-text', text: c.text }), el('p', { class: 'jd-caption-note', text: c.note }));
    this.caption.classList.add('jd-visible');
  }

  /** In the guided account the label sits in the narration card (clear of the verse card); in free mode under the HUD. */
  setSymbolNotice(visible: boolean): void {
    const guided = this._mode === 'guided';
    this.narrSymbol.hidden = !(visible && guided);
    this.symbolNotice.hidden = !(visible && !guided);
  }

  // ------------------------------------------------------------------ info

  openInfo(id: HotspotId): void {
    const info = getLocale().hotspots[id];
    if (!info) return;
    this.infoId = id;
    clear(this.infoPanel);
    const labels = getLocale().classifications;
    const statements = el('ul', { class: 'jd-statements' });
    for (const kind of CLASS_ORDER) {
      for (const s of info.statements.filter((x) => x.kind === kind)) {
        const li = el(
          'li',
          { class: `jd-statement jd-kind-${s.kind}` },
          el('span', { class: `jd-tag jd-tag-${s.kind}`, text: labels[s.kind].label }),
          el('span', { class: 'jd-statement-text', text: s.text }),
        );
        if (s.refs?.length) {
          const refs = el('span', { class: 'jd-statement-refs' });
          for (const r of s.refs) {
            refs.appendChild(el('button', { class: 'jd-chip jd-chip-small', text: formatRef(r), attrs: { type: 'button' }, on: { click: () => this.openVerses([r]) } }));
          }
          li.appendChild(refs);
        }
        statements.appendChild(li);
      }
    }
    const titleId = `jd-info-title-${id}`;
    const title = el('h2', { class: 'jd-info-title', text: info.title, attrs: { id: titleId, tabindex: -1 } });
    const showSupp = id === 'supplication' || id === 'darkness' || id === 'light';
    append(
      this.infoPanel,
      el('div', { class: 'jd-info-head' }, title, iconButton('close', t('common.close'), () => this.closeInfo(), { class: 'jd-info-close' })),
      el(
        'div',
        { class: 'jd-info-body' },
        el('p', { class: 'jd-info-summary', text: info.summary }),
        el('h3', { text: t('info.role') }),
        el('p', { text: info.role }),
        el('h3', { text: t('info.sources') }),
        statements,
        el(
          'div',
          { class: 'jd-actions' },
          info.refs.length ? button(t('info.openVerses'), () => this.openVerses(info.refs), 'jd-primary jd-small-btn') : null,
          showSupp ? button(t('info.readSupplication'), () => (this._mode === 'guided' ? this.openSupplicationDialog() : this.showSupplication('full', true)), 'jd-small-btn') : null,
        ),
        this.legend(),
      ),
    );
    this.infoPanel.setAttribute('aria-labelledby', titleId);
    this.root.classList.add('jd-info-open');
    this.infoPanel.hidden = false;
    this.infoPanel.classList.add('jd-visible');
    this.announce(info.title);
    // Move focus to the panel for keyboard and screen-reader users.
    window.setTimeout(() => title.focus({ preventScroll: true }), 30);
  }

  closeInfo(): void {
    if (!this.infoId) return;
    this.infoId = null;
    this.root.classList.remove('jd-info-open');
    this.infoPanel.classList.remove('jd-visible');
    this.infoPanel.hidden = true;
  }

  private legend(): HTMLElement {
    const labels = getLocale().classifications;
    return el(
      'details',
      { class: 'jd-legend' },
      el('summary', { text: t('info.legend') }),
      el(
        'ul',
        {},
        ...CLASS_ORDER.map((k) => el('li', {}, el('span', { class: `jd-tag jd-tag-${k}`, text: labels[k].label }), el('span', { text: ` ${labels[k].description}` }))),
      ),
    );
  }

  // ------------------------------------------------------------------ verses

  private verseList(refs: VerseRef[]): HTMLElement {
    const list = el('div', { class: 'jd-verses' });
    for (const ref of refs) {
      const group = el(
        'section',
        { class: 'jd-verse-group' },
        el(
          'div',
          { class: 'jd-verse-group-head' },
          el('h3', { class: 'jd-verse-group-title', text: formatRef(ref) }),
          el('a', { class: 'jd-ext', text: t('verses.quranCom'), attrs: { href: quranComUrl(ref), target: '_blank', rel: 'noopener noreferrer' } }),
        ),
      );
      const verses = getVerses(ref, getLocale().translationId);
      verses.forEach((v, i) => {
        group.appendChild(
          el(
            'article',
            { class: 'jd-verse' },
            el('p', { class: 'jd-verse-key', text: t('verses.ayah', { key: verseLabel(v) }) }),
            el('p', { class: 'jd-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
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
    if (meta.kind !== 'tafsir') return el('p', { class: 'jd-translation', text, attrs: { lang, dir } });
    return el('p', { class: 'jd-translation jd-tafsir', attrs: { lang, dir } }, el('span', { class: 'jd-tafsir-label', text: t('verses.tafsirLabel') }), ' ', text);
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const current = getLocale().code;
    return el(
      'div',
      { class: 'jd-lang', attrs: { role: 'group', 'aria-label': t('settings.language') } },
      ...LANGUAGES.map((l) =>
        el('button', {
          class: `jd-btn jd-lang-btn${l.code === current ? ' jd-active' : ''}`,
          text: l.name,
          attrs: { type: 'button', lang: l.code, dir: l.code === 'en' ? 'ltr' : 'rtl', 'aria-pressed': l.code === current ? 'true' : 'false' },
          on: { click: () => (l.code === current ? undefined : chooseLanguage(l.code)) },
        }),
      ),
    );
  }

  private attribution(simple = false): HTMLElement {
    return el(
      'footer',
      { class: 'jd-attribution' },
      el('p', {}, t('verses.arabicSource'), ' ', el('a', { text: 'tanzil.net', attrs: { href: arabicMeta.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
      simple ? el('p', { class: 'jd-small', text: t('verses.simpleSource', { version: arabicMeta.version ?? '' }) }) : null,
      el('p', { text: t('verses.translationSource') }),
      el('p', { class: 'jd-small', text: t('verses.metaLine', { version: arabicMeta.version ?? '' }) }),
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
    const tabs = el('div', { class: 'jd-tabs', attrs: { role: 'tablist' } });
    const panel = el('div', { class: 'jd-tab-panel', attrs: { role: 'tabpanel' } });
    const select = (i: number) => {
      [...tabs.children].forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
      clear(panel);
      const r = ranges[i];
      panel.appendChild(this.verseList([`${r.surah}:${r.from}${r.to !== r.from ? `-${r.to}` : ''}`]));
      panel.scrollTop = 0;
    };
    ranges.forEach((r, i) => {
      tabs.appendChild(
        el('button', {
          class: 'jd-tab',
          text: formatRef(`${r.surah}:${r.from}${r.to !== r.from ? `-${r.to}` : ''}`),
          attrs: { type: 'button', role: 'tab', 'aria-selected': 'false' },
          on: { click: () => select(i) },
        }),
      );
    });
    this.openModal(t('verses.passagesTitle'), [tabs, panel, this.attribution()], { wide: true });
    select(Math.max(0, ranges.findIndex((r) => r.surah === 37)));
  }

  /** The whole account as text: chapter narration, the key verses and the supplication. */
  openReader(): void {
    const body: Node[] = [el('p', { class: 'jd-small', text: t('reader.intro') })];
    this.chapters.forEach((ch, i) => {
      const text = getLocale().chapters[ch.id];
      const section = el(
        'section',
        { class: 'jd-reader-chapter' },
        el('h3', { class: 'jd-reader-title', text: `${num(i + 1)}. ${text.title}` }),
        el('p', { class: 'jd-small', text: text.subtitle }),
        ...text.narration.map((n) => el('p', { text: n })),
      );
      if (ch.id === 'the-supplication') {
        section.appendChild(
          el(
            'div',
            { class: 'jd-reader-supp' },
            el('p', { class: 'jd-supp-arabic', text: SUPPLICATION.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
            getLocale().showTransliteration !== false ? el('p', { class: 'jd-supp-translit', text: SUPPLICATION.transliteration, attrs: { lang: 'ar-Latn', dir: 'ltr' } }) : null,
            supplicationTranslation(getLocale().translationId) ? this.suppTranslation(supplicationTranslation(getLocale().translationId)) : null,
          ),
        );
      }
      const keys = [...new Set(ch.events.flatMap((e) => (e.type === 'keyVerse' && e.ref ? [e.ref] : [])))];
      if (keys.length) section.appendChild(this.verseList(keys));
      body.push(section);
    });
    body.push(this.attribution(true));
    this.openModal(t('reader.title'), body, { wide: true, className: 'jd-reader' });
  }

  // ------------------------------------------------------------------ lists

  openChapters(): void {
    const list = el('ol', { class: 'jd-chapter-list' });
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
              class: `jd-chapter ${current ? 'jd-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
              },
            },
            el('span', { class: 'jd-chapter-num', text: num(i + 1) }),
            el(
              'span',
              { class: 'jd-chapter-text' },
              el('span', { class: 'jd-chapter-title', text: text.title }),
              el('span', { class: 'jd-chapter-sub', text: `${text.subtitle}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            ),
          ),
        ),
      );
    });
    this.openModal(t('chapters.title'), [list], { wide: true });
  }

  openPlaces(): void {
    const list = el('ul', { class: 'jd-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'jd-place',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.openHotspot(h.id);
                },
              },
            },
            el('span', { class: 'jd-place-title', text: info.title }),
            el('span', { class: 'jd-place-sub', text: info.summary }),
          ),
        ),
      );
    }
    this.openModal(t('places.title'), [el('p', { class: 'jd-small', text: t('places.hint') }), list], { wide: true });
  }

  private openViewpoints(): void {
    const names = getLocale().viewpoints;
    const list = el('div', { class: 'jd-actions jd-actions-column' });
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
      const id = `jd-set-${String(key)}`;
      const input = el('input', { attrs: { type: 'checkbox', id }, on: { change: () => commit({ [key]: input.checked } as Partial<Settings>) } });
      input.checked = Boolean(s[key]);
      return el('div', { class: 'jd-field jd-field-check' }, input, el('label', { text: label, attrs: { for: id } }));
    };
    const range = (key: keyof Settings, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const id = `jd-set-${String(key)}`;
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
      return el('div', { class: 'jd-field jd-field-range' }, el('label', { text: label, attrs: { for: id } }), input, out);
    };
    const pct = (v: number) => num(`${Math.round(v * 100)}%`);
    const qualityId = 'jd-set-quality';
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
          { class: 'jd-fieldset' },
          el('legend', { text: t('settings.sound') }),
          range('masterVolume', t('settings.master'), 0, 1, 0.05, pct),
          range('ambienceVolume', t('settings.ambience'), 0, 1, 0.05, pct),
          range('effectsVolume', t('settings.effects'), 0, 1, 0.05, pct),
          check('muted', t('settings.muted')),
        ),
        el(
          'fieldset',
          { class: 'jd-fieldset' },
          el('legend', { text: t('settings.accessibility') }),
          check('reducedMotion', t('settings.reducedMotion')),
          check('largeText', t('settings.largeText')),
          check('showArabic', t('settings.showArabic')),
          check('showWordByWord', t('settings.wordByWord')),
          check('narrationVoice', t('settings.narrationVoice')),
          check('autoAdvance', t('settings.autoAdvance')),
        ),
        el(
          'fieldset',
          { class: 'jd-fieldset' },
          el('legend', { text: t('settings.graphics') }),
          el('div', { class: 'jd-field' }, el('label', { text: t('settings.quality'), attrs: { for: qualityId } }), quality),
          range('resolutionScale', t('settings.resolution'), 0.5, 1, 0.05, pct),
          check('adaptiveResolution', t('settings.adaptive')),
          check('batterySaver', t('settings.battery')),
          el('p', { class: 'jd-small', text: t('settings.qualityNote') }),
        ),
        el(
          'fieldset',
          { class: 'jd-fieldset' },
          el('legend', { text: t('settings.controls') }),
          range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, (v) => num(`${v.toFixed(1)}×`)),
          range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, (v) => num(`${v.toFixed(1)}×`)),
          check('reverseDrag', controls.reverseDrag),
        ),
        el(
          'fieldset',
          { class: 'jd-fieldset' },
          el('legend', { text: t('settings.language') }),
          this.languagePicker(),
          el('p', { class: 'jd-small', text: t('settings.languageNote') }),
        ),
      ],
      { wide: true },
    );
  }

  openHelp(): void {
    const controls = controlHelp(getLocale().code, false);
    const item = (text: string) => el('li', { text });
    this.openModal(
      t('help.title'),
      [
        el('h3', { text: t('help.desktop') }),
        el('ul', { class: 'jd-help-list' }, ...[controls.desktop[0], t('help.desktop.vertical'), controls.desktop[1], t('help.desktop.goto'), controls.desktop[2], t('help.desktop.inspect')].map(item)),
        el('h3', { text: t('help.touch') }),
        el('ul', { class: 'jd-help-list' }, ...[controls.touch[0], t('help.touch.vertical'), controls.touch[1], controls.touch[2], t('help.touch.inspect')].map(item)),
        el('h3', { text: t('help.keys') }),
        el('p', { text: t('help.keys.list') }),
        el('p', { text: t('help.guided') }),
        el('p', { class: 'jd-small', text: t('help.respect') }),
      ],
      { wide: true },
    );
  }

  private openAbout(): void {
    const ar = arabicMeta;
    this.openModal(
      t('about.title'),
      [
        el('h3', { text: t('about.approach') }),
        el('p', { text: t('about.approachText') }),
        this.legend(),
        el('h3', { text: t('about.symbol') }),
        el('p', { text: t('about.symbolText') }),
        el('h3', { text: t('about.sources') }),
        el(
          'ul',
          { class: 'jd-help-list' },
          el('li', {}, t('about.quranItem', { version: ar.version ?? '' }), el('a', { text: ar.sourceUrl, attrs: { href: ar.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
          el('li', { text: t('about.translationItem', { year: translationMeta(getLocale().translationId).firstPublished ?? '' }) }),
          el('li', { text: t('about.hadith') }),
        ),
        el('h3', { text: t('about.reconstruction') }),
        el('p', { text: t('about.reconstructionText') }),
        el('h3', { text: t('about.assets') }),
        el('p', { text: t('about.assetsText') }),
        el('h3', { text: t('about.privacy') }),
        el('p', { text: t('about.privacyText') }),
      ],
      { wide: true },
    );
  }

  // ------------------------------------------------------------------ free mode

  setFreeWorld(world: FreeWorld, inside: boolean): void {
    this.world = world;
    this.inside = inside;
    clear(this.worldBtn);
    this.worldBtn.appendChild(icon(world === 'night' ? 'sun' : 'moon'));
    this.worldBtn.appendChild(el('span', { class: 'jd-btn-label', text: world === 'night' ? t('free.showDawn') : t('free.showNight') }));
    clear(this.insideBtn);
    this.insideBtn.appendChild(icon(inside ? 'exit' : 'enter'));
    this.insideBtn.appendChild(el('span', { class: 'jd-btn-label', text: inside ? t('free.leaveDarkness') : t('free.enterDarkness') }));
    this.insideBtn.hidden = world !== 'night';
    setText(this.freeState, inside ? t('free.stateInside') : world === 'night' ? t('free.stateNight') : t('free.stateDawn'));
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
    this.root.classList.toggle('jd-touch', active);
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
    this.speedBtn.classList.toggle('jd-speed-fast', speed !== 1);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.updateSpeedButton();
    this.soundOn = !s.muted;
    this.root.classList.toggle('jd-large-text', s.largeText);
    this.root.classList.toggle('jd-reduced-motion', s.reducedMotion);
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
    this.toastEl.classList.add('jd-visible');
    this.announce(message);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('jd-visible');
      window.setTimeout(() => (this.toastEl.hidden = true), 300);
    }, 3200);
  }

  dispose(): void {
    for (const fn of this.listeners) fn();
    window.clearTimeout(this.toastTimer);
    clear(this.root);
  }
}
