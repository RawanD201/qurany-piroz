import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import '@fontsource/amiri-quran/arabic-400.css';
import './ui.css';
import { getLocale, joinList, num, sep, t } from '../content/i18n';
import { chooseLanguage, LANGUAGES } from '../content/locales';
import type { UiKey } from '../content/locales/en/ui';
import { arabicMeta, bundledRanges, formatRef, getVerses, translationMeta, verseLabel } from '../content/quran/quran';
import type { GuidedView, IUI, UIActions, UIMode, UIOptions } from '../core/modules';
import type {
  ChapterDefinition,
  Classification,
  HotspotDefinition,
  HotspotId,
  SeaPhase,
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

/** Milliseconds without a touch after which only the picture and the words stay. */
const IDLE_AFTER = 4000;

const CLASS_ORDER: Classification[] = ['quran', 'artistic'];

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
  private seaPhase: SeaPhase = 'calm';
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
  private readonly scrub: HTMLElement;
  private readonly scrubTip: HTMLElement;
  private readonly segments: HTMLElement[] = [];
  private readonly fills: HTMLElement[] = [];
  private readonly titleCard: HTMLElement;
  private scrubbing = false;
  private idle = false;
  private lastActive = 0;
  private readonly narrationStatus: HTMLElement;
  private readonly playBtn: HTMLButtonElement;
  private readonly speedBtn: HTMLButtonElement;
  private readonly prevBtn: HTMLButtonElement;
  private readonly nextBtn: HTMLButtonElement;
  private readonly collapseBtn: HTMLButtonElement;
  private readonly keyVerse: HTMLElement;
  private readonly freeTools: HTMLElement;
  private readonly seaBtn: HTMLButtonElement;
  private readonly replayOpeningBtn: HTMLButtonElement;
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
    this.root.classList.add('cos-ui');
    this.root.setAttribute('lang', getLocale().code);
    this.root.setAttribute('dir', getLocale().dir);

    // Screen-reader live region for narration and toasts.
    this.live = el('div', { class: 'cos-sr-only', attrs: { 'aria-live': 'polite', role: 'status' } });

    // Loading
    this.loadingBar = el('div', { class: 'cos-loading-bar-fill' });
    this.loadingLabel = el('p', { class: 'cos-loading-label', text: t('loading.title') });
    this.loading = el(
      'div',
      { class: 'cos-loading', attrs: { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': t('loading.title') } },
      el('h1', { class: 'cos-title', text: t('app.title') }),
      el('div', { class: 'cos-loading-bar' }, this.loadingBar),
      this.loadingLabel,
    );

    // HUD
    this.hudMode = el('span', { class: 'cos-hud-mode' });
    this.hudChapter = el('span', { class: 'cos-hud-chapter' });
    this.soundBtn = iconButton('sound', t('hud.mute'), () => this.toggleMute());
    this.hud = el(
      'header',
      { class: 'cos-hud', attrs: { 'aria-label': t('app.title') } },
      el('div', { class: 'cos-hud-left' }, this.hudMode, this.hudChapter),
      el(
        'nav',
        { class: 'cos-hud-right', attrs: { 'aria-label': t('hud.menu') } },
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { showLabel: true, class: 'cos-hide-narrow' }),
        iconButton('list', t('hud.chapters'), () => this.openChapters(), { showLabel: true, class: 'cos-hide-narrow' }),
        iconButton('pin', t('hud.places'), () => this.openPlaces(), { showLabel: true, class: 'cos-hide-narrow' }),
        this.soundBtn,
        iconButton('help', t('hud.help'), () => this.openHelp()),
        iconButton('menu', t('hud.menu'), () => this.actions.openPause(), { showLabel: true }),
      ),
    );

    // Narration card (guided)
    this.narrationCount = el('span', { class: 'cos-narr-count' });
    this.narrationTitle = el('h2', { class: 'cos-narr-title' });
    this.narrationText = el('p', { class: 'cos-narr-text' });
    this.narrationRefs = el('div', { class: 'cos-narr-refs', attrs: { 'aria-label': t('guided.references') } });
    this.scrubTip = el('div', { class: 'cos-scrub-tip', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.scrub = el('div', {
      class: 'cos-scrub',
      attrs: { role: 'slider', tabindex: '0', 'aria-label': t('guided.timeline'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' },
      on: {
        pointerdown: (e) => this.scrubStart(e as PointerEvent),
        pointermove: (e) => this.scrubMove(e as PointerEvent),
        pointerup: (e) => this.scrubEnd(e as PointerEvent),
        pointercancel: () => this.scrubCancel(),
        pointerleave: () => this.scrubCancel(),
      },
    });
    this.chapters.forEach((ch, i) => {
      const fill = el('div', { class: 'cos-seg-fill' });
      const opensPart = i > 0 && ch.part !== this.chapters[i - 1].part;
      const seg = el('div', { class: opensPart ? 'cos-seg cos-seg-part' : 'cos-seg' }, el('div', { class: 'cos-seg-track' }, fill));
      seg.style.flexGrow = String(ch.duration);
      this.fills.push(fill);
      this.segments.push(seg);
      this.scrub.appendChild(seg);
    });
    this.scrub.appendChild(this.scrubTip);
    // Repeats what the narration card says, so screen readers skip it.
    this.titleCard = el('div', { class: 'cos-title-card', attrs: { 'aria-hidden': 'true' } });
    this.narrationStatus = el('span', { class: 'cos-narr-status', attrs: { 'aria-live': 'polite' } });
    this.prevBtn = iconButton('prev', t('guided.previous'), () => this.actions.guidedPrev());
    this.playBtn = iconButton('pause', t('guided.pause'), () => this.actions.guidedTogglePause());
    this.speedBtn = el('button', {
      class: 'cos-btn cos-speed',
      attrs: { type: 'button' },
      on: { click: () => this.cycleSpeed() },
    });
    this.nextBtn = iconButton('next', t('guided.next'), () => this.actions.guidedNext(), { class: 'cos-next' });
    this.collapseBtn = el('button', {
      class: 'cos-btn cos-icon-btn cos-collapse',
      text: '\u2013',
      attrs: { type: 'button', 'aria-label': t('guided.hideText'), 'aria-expanded': 'true', title: t('guided.hideText') },
      on: {
        click: () => {
          const collapsed = this.narration.classList.toggle('cos-collapsed');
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
      { class: 'cos-narration', attrs: { 'aria-label': t('hud.guidedMode') } },
      el('div', { class: 'cos-narr-head' }, this.narrationCount, el('span', { class: 'cos-narr-head-end' }, this.narrationStatus, this.speedBtn)),
      this.narrationTitle,
      el('p', { class: 'cos-narr-speaker', text: t('guided.narrator') }),
      this.narrationText,
      this.narrationRefs,
      this.scrub,
      el(
        'div',
        { class: 'cos-narr-controls' },
        this.prevBtn,
        this.playBtn,
        iconButton('replay', t('guided.replay'), () => this.actions.guidedReplay()),
        this.nextBtn,
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { class: 'cos-show-narrow' }),
        el('span', { class: 'cos-spacer' }),
        this.collapseBtn,
        iconButton('walk', t('guided.exploreHere'), () => this.actions.exploreHere(), { showLabel: true }),
        iconButton('exit', t('guided.exit'), () => this.actions.exitGuided(), { class: 'cos-hide-narrow' }),
      ),
    );

    // Key verse card
    this.keyVerse = el('aside', { class: 'cos-keyverse', attrs: { 'aria-live': 'polite' } });

    // Free-mode tools
    this.seaBtn = el('button', { class: 'cos-btn cos-tool cos-by-sea', attrs: { type: 'button' }, on: { click: () => this.onSeaButton() } });
    this.replayOpeningBtn = el('button', {
      class: 'cos-btn cos-tool cos-by-sea',
      attrs: { type: 'button' },
      on: { click: () => this.actions.freeSea('replayOpening') },
    });
    this.freeTools = el(
      'div',
      { class: 'cos-free-tools' },
      iconButton('eye', t('free.viewpoints'), () => this.openViewpoints(), { showLabel: true, class: 'cos-tool' }),
      this.seaBtn,
      this.replayOpeningBtn,
      iconButton('compass', t('free.startGuided'), () => this.actions.selectChapter(0), { showLabel: true, class: 'cos-tool' }),
    );

    // Info panel
    this.infoPanel = el('aside', { class: 'cos-info', attrs: { 'aria-live': 'polite', hidden: true } });

    this.hoverLabel = el('div', { class: 'cos-hover-label', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.toastEl = el('div', { class: 'cos-toast', attrs: { role: 'status', hidden: true } });
    this.modalLayer = el('div', { class: 'cos-modal-layer' });

    append(
      this.root,
      this.live,
      this.titleCard,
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
      this.wake();
    };
    const onKey = (e: KeyboardEvent) => {
      this.wake();
      this.onKeyDown(e);
    };
    const onDown = () => this.wake();
    window.addEventListener('pointerdown', onDown, { passive: true, capture: true });
    this.listeners.push(() => window.removeEventListener('pointerdown', onDown, true));
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('keydown', onKey, true);
    this.listeners.push(() => window.removeEventListener('pointermove', onMove));
    this.listeners.push(() => window.removeEventListener('keydown', onKey, true));

    this.setSettings(this.settings);
    this.setTouchActive(this.touch);
    this.setFreeSeaState('calm');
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
    const titleId = `cos-dlg-${Math.random().toString(36).slice(2, 8)}`;
    const closeBtn = opts.sticky ? null : iconButton('close', t('common.close'), () => this.closeTopModal(), { class: 'cos-dialog-close' });
    const dialog = el(
      'div',
      {
        class: `cos-dialog ${opts.wide ? 'cos-dialog-wide' : ''} ${opts.className ?? ''}`.trim(),
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      },
      el('div', { class: 'cos-dialog-head' }, el('h2', { class: 'cos-dialog-title', text: title, attrs: { id: titleId } }), closeBtn),
      el('div', { class: 'cos-dialog-body' }, ...body),
    );
    const scrim = el('div', { class: 'cos-scrim' }, dialog);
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
      (f.find((x) => !x.classList.contains('cos-dialog-close')) ?? f[0] ?? dialog).focus();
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
    this.loading.classList.add('cos-fade-out');
    window.setTimeout(() => (this.loading.hidden = true), 600);
  }

  setMode(mode: UIMode): void {
    if ((mode === 'guided' || mode === 'free') && this.modals.length) this.closeAllModals();
    this._mode = mode;
    this.root.dataset.mode = mode;
    this.wake();
    if (mode !== 'guided') this.hideTitle();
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
      el('p', { class: 'cos-intro-sub', text: t('app.subtitle') }),
      el('p', { class: 'cos-intro-lead', text: t('intro.lead') }),
      el(
        'div',
        { class: 'cos-actions cos-intro-actions' },
        el(
          'button',
          { class: 'cos-btn cos-primary cos-big', attrs: { type: 'button' }, on: { click: () => this.actions.startGuided() } },
          el('span', { class: 'cos-big-label', text: t('intro.guided') }),
          el('span', { class: 'cos-big-hint', text: t('intro.guidedHint') }),
        ),
        el(
          'button',
          { class: 'cos-btn cos-big', attrs: { type: 'button' }, on: { click: () => this.actions.startFree() } },
          el('span', { class: 'cos-big-label', text: t('intro.free') }),
          el('span', { class: 'cos-big-hint', text: t('intro.freeHint') }),
        ),
      ),
      el(
        'section',
        { class: 'cos-notice', attrs: { 'aria-label': t('intro.noticeTitle') } },
        el('h3', { text: t('intro.noticeTitle') }),
        el('p', { text: t('intro.notice1') }),
        el('p', { text: t('intro.notice2') }),
        el('p', { text: t('intro.notice3') }),
      ),
      el(
        'div',
        { class: 'cos-actions cos-actions-secondary' },
        button(t('hud.help'), () => this.openHelp()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('pause.about'), () => this.openAbout()),
        el('a', { class: 'cos-btn cos-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
      el('p', { class: 'cos-small', text: `${t('intro.sound')} ${this.qualityLabel ? sep().trimStart() + t('intro.quality', { level: this.qualityLabel }) : ''}` }),
    ];
    this.openModal(t('app.title'), body, { sticky: true, wide: true, className: 'cos-intro' });
    this.actions.overlayChanged(true);
  }

  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('error');
    const titleKey: UiKey = kind === 'webgl' ? 'error.webglTitle' : kind === 'context-lost' ? 'error.contextLostTitle' : 'error.genericTitle';
    const textKey: UiKey = kind === 'webgl' ? 'error.webglText' : kind === 'context-lost' ? 'error.contextLostText' : 'error.genericText';
    const body: Node[] = [el('p', { text: t(textKey) })];
    if (detail) body.push(el('p', { class: 'cos-small', text: detail }));
    body.push(
      el(
        'div',
        { class: 'cos-actions' },
        kind !== 'webgl' ? button(t('error.reload'), () => window.location.reload(), 'cos-primary') : null,
        el('a', { class: 'cos-btn', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          { class: 'cos-actions cos-actions-column' },
          button(t('complete.review'), () => this.openPassages(), 'cos-primary'),
          button(t('complete.replayOpening'), () => {
            this.closeAllModals();
            this.actions.replaySeaOpening();
          }),
          button(t('complete.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          button(t('complete.free'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
          }),
          el('a', { class: 'cos-btn cos-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
        { class: 'cos-actions cos-actions-column' },
        button(t('pause.resume'), () => this.closePause(), 'cos-primary'),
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
        button(t('pause.restart'), () => {
          this.closeAllModals();
          this.actions.restart();
        }),
        el('a', { class: 'cos-btn cos-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          class: 'cos-chip',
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
    this.updateTimeline(view);
    this.updateIdle(!view.paused && !view.chapterEnded);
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
    this.narration.classList.toggle('cos-ended', view.chapterEnded);
  }

  /** The chapter's name across the picture for a few seconds, as it begins. */
  showTitle(index: number): void {
    const text = getLocale().chapters[this.chapters[index].id];
    clear(this.titleCard);
    append(
      this.titleCard,
      el('span', { class: 'cos-title-num', text: t('hud.chapterOf', { n: index + 1, total: this.chapters.length }) }),
      el('span', { class: 'cos-title-name', text: text.title }),
      el('span', { class: 'cos-title-sub', text: text.subtitle }),
    );
    this.titleCard.classList.remove('cos-playing');
    void this.titleCard.offsetWidth;
    this.titleCard.classList.add('cos-playing');
  }

  hideTitle(): void {
    this.titleCard.classList.remove('cos-playing');
  }

  // ------------------------------------------------------------ the timeline

  private updateTimeline(view: GuidedView): void {
    const u = Math.max(0, Math.min(1, view.progress));
    let done = 0;
    let total = 0;
    this.chapters.forEach((ch, i) => {
      const part = i < view.chapterIndex ? 1 : i === view.chapterIndex ? u : 0;
      this.fills[i].style.width = `${Math.round(part * 1000) / 10}%`;
      this.segments[i].classList.toggle('cos-current', i === view.chapterIndex);
      done += part * ch.duration;
      total += ch.duration;
    });
    const pct = String(Math.round((done / total) * 100));
    if (this.scrub.getAttribute('aria-valuenow') === pct) return;
    this.scrub.setAttribute('aria-valuenow', pct);
    this.scrub.setAttribute('aria-valuetext', this.hudChapter.textContent ?? '');
  }

  /** Which chapter, and how far into it, lies under the pointer. */
  private scrubAt(e: PointerEvent): { index: number; u: number; x: number } {
    const rtl = getLocale().dir === 'rtl';
    const box = this.scrub.getBoundingClientRect();
    let index = 0;
    this.segments.forEach((seg, i) => {
      const r = seg.getBoundingClientRect();
      if (rtl ? e.clientX <= r.right : e.clientX >= r.left) index = i;
    });
    const r = this.segments[index].getBoundingClientRect();
    const u = (rtl ? r.right - e.clientX : e.clientX - r.left) / Math.max(1, r.width);
    return { index, u: Math.max(0, Math.min(1, u)), x: Math.max(0, Math.min(box.width, e.clientX - box.left)) };
  }

  private scrubStart(e: PointerEvent): void {
    if (e.button !== 0) return;
    this.scrubbing = true;
    this.scrub.setPointerCapture(e.pointerId);
    this.scrubMove(e);
  }

  private scrubMove(e: PointerEvent): void {
    if (e.pointerType === 'touch' && !this.scrubbing) return;
    const at = this.scrubAt(e);
    const ch = this.chapters[at.index];
    setText(this.scrubTip, `${num(at.index + 1)}. ${getLocale().chapters[ch.id].title}`);
    this.scrubTip.hidden = false;
    // Keep the label inside the bar's width.
    const half = Math.min(this.scrubTip.offsetWidth, this.scrub.clientWidth) / 2;
    this.scrubTip.style.left = `${Math.max(half, Math.min(this.scrub.clientWidth - half, at.x))}px`;
    this.segments.forEach((seg, i) => seg.classList.toggle('cos-over', i === at.index));
  }

  private scrubEnd(e: PointerEvent): void {
    if (!this.scrubbing) return;
    const at = this.scrubAt(e);
    this.scrubCancel();
    this.actions.seek(at.index, at.u);
  }

  private scrubCancel(): void {
    this.scrubbing = false;
    this.scrubTip.hidden = true;
    for (const seg of this.segments) seg.classList.remove('cos-over');
  }

  // ---------------------------------------------------------------- at rest

  private wake(): void {
    this.lastActive = performance.now();
    if (!this.idle) return;
    this.idle = false;
    this.root.classList.remove('cos-idle');
  }

  /** While the journey plays and nobody touches anything, only the picture and the words stay. */
  private updateIdle(playing: boolean): void {
    const rest =
      playing &&
      this.modals.length === 0 &&
      this.infoId === null &&
      !this.scrubbing &&
      performance.now() - this.lastActive > IDLE_AFTER &&
      (this.touch || !this.root.querySelector('.cos-hud:hover, .cos-narration:hover')) &&
      !this.root.querySelector(':focus-visible');
    if (rest === this.idle) return;
    this.idle = rest;
    this.root.classList.toggle('cos-idle', rest);
  }

  showNarration(lineIndex: number | null): void {
    if (lineIndex === this.narrationIndex) return;
    this.narrationIndex = lineIndex;
    const ch = this.chapters[this.chapterIndex];
    const lines = getLocale().chapters[ch.id].narration;
    const text = lineIndex !== null && lineIndex >= 0 ? (lines[lineIndex] ?? '') : '';
    this.narrationText.classList.remove('cos-fade-in');
    void this.narrationText.offsetWidth;
    this.narrationText.classList.add('cos-fade-in');
    setText(this.narrationText, text);
    if (text) this.announce(text);
  }

  /** Current narration line (for optional speech). */
  narrationLine(chapterIndex: number, lineIndex: number): string {
    const ch = this.chapters[chapterIndex];
    return getLocale().chapters[ch.id].narration[lineIndex] ?? '';
  }

  showKeyVerse(ref: VerseRef | null): void {
    if (ref === this.keyVerseRef) return;
    this.keyVerseRef = ref;
    clear(this.keyVerse);
    if (!ref) {
      this.keyVerse.classList.remove('cos-visible');
      return;
    }
    const verses = getVerses(ref, getLocale().translationId);
    // A long verse is written smaller, so that it does not cover the picture.
    const long = verses.reduce((n, v) => n + v.arabic.length, 0) > 210;
    const card = el('div', { class: `cos-keyverse-card${long ? ' cos-long' : ''}` });
    for (const v of verses) {
      if (this.settings.showArabic || !v.translation) {
        card.appendChild(el('p', { class: 'cos-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
      }
      if (v.translation) card.appendChild(this.translationText(v.translation));
    }
    card.appendChild(
      el(
        'p',
        { class: 'cos-keyverse-ref' },
        el('button', { class: 'cos-chip', text: formatRef(ref), attrs: { type: 'button' }, on: { click: () => this.openVerses([ref]) } }),
        translationMeta(getLocale().translationId) ? el('span', { class: 'cos-small', text: t('keyverse.translation') }) : null,
      ),
    );
    this.keyVerse.appendChild(card);
    this.keyVerse.classList.add('cos-visible');
  }

  // ------------------------------------------------------------------ info

  openInfo(id: HotspotId): void {
    const info = getLocale().hotspots[id];
    if (!info) return;
    this.infoId = id;
    clear(this.infoPanel);
    const labels = getLocale().classifications;
    const statements = el('ul', { class: 'cos-statements' });
    for (const kind of CLASS_ORDER) {
      for (const s of info.statements.filter((x) => x.kind === kind)) {
        const li = el(
          'li',
          { class: `cos-statement cos-kind-${s.kind}` },
          el('span', { class: `cos-tag cos-tag-${s.kind}`, text: labels[s.kind].label }),
          el('span', { class: 'cos-statement-text', text: s.text }),
        );
        if (s.refs?.length) {
          const refs = el('span', { class: 'cos-statement-refs' });
          for (const r of s.refs) {
            refs.appendChild(el('button', { class: 'cos-chip cos-chip-small', text: formatRef(r), attrs: { type: 'button' }, on: { click: () => this.openVerses([r]) } }));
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
        { class: 'cos-info-head' },
        el('h2', { class: 'cos-info-title', text: info.title }),
        iconButton('close', t('common.close'), () => this.closeInfo(), { class: 'cos-info-close' }),
      ),
      el('div', { class: 'cos-info-body' },
        el('p', { class: 'cos-info-summary', text: info.summary }),
        el('h3', { text: t('info.role') }),
        el('p', { text: info.role }),
        el('h3', { text: t('info.sources') }),
        statements,
        info.refs.length ? button(t('info.openVerses'), () => this.openVerses(info.refs), 'cos-primary cos-small-btn') : null,
        this.legend(),
      ),
    );
    this.infoPanel.hidden = false;
    this.infoPanel.classList.add('cos-visible');
    this.announce(info.title);
  }

  closeInfo(): void {
    this.infoId = null;
    this.infoPanel.classList.remove('cos-visible');
    this.infoPanel.hidden = true;
  }

  private legend(): HTMLElement {
    const labels = getLocale().classifications;
    return el(
      'details',
      { class: 'cos-legend' },
      el('summary', { text: t('info.legend') }),
      el(
        'ul',
        {},
        ...CLASS_ORDER.map((k) =>
          el('li', {}, el('span', { class: `cos-tag cos-tag-${k}`, text: labels[k].label }), el('span', { text: ` ${labels[k].description}` })),
        ),
      ),
    );
  }

  // ------------------------------------------------------------------ verses

  private verseList(refs: VerseRef[]): HTMLElement {
    const list = el('div', { class: 'cos-verses' });
    for (const ref of refs) {
      const group = el('section', { class: 'cos-verse-group' }, el('h3', { class: 'cos-verse-group-title', text: formatRef(ref) }));
      const verses = getVerses(ref, getLocale().translationId);
      for (const v of verses) {
        group.appendChild(
          el(
            'article',
            { class: 'cos-verse' },
            el('p', { class: 'cos-verse-key', text: t('verses.ayah', { key: verseLabel(v) }) }),
            el('p', { class: 'cos-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
            v.translation ? this.translationText(v.translation) : null,
          ),
        );
      }
      list.appendChild(group);
    }
    return list;
  }

  /** The verse's translation in the current language. */
  private translationText(text: string): HTMLElement {
    const { code, dir } = getLocale();
    return el('p', { class: 'cos-translation', text, attrs: { lang: code, dir } });
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const current = getLocale().code;
    return el(
      'div',
      { class: 'cos-lang', attrs: { role: 'group', 'aria-label': t('settings.language') } },
      ...LANGUAGES.map((l) =>
        el('button', {
          class: `cos-btn cos-lang-btn${l.code === current ? ' cos-active' : ''}`,
          text: l.name,
          attrs: { type: 'button', lang: l.code, dir: l.code === 'en' ? 'ltr' : 'rtl', 'aria-pressed': l.code === current ? 'true' : 'false' },
          on: { click: () => (l.code === current ? undefined : chooseLanguage(l.code)) },
        }),
      ),
    );
  }

  private attribution(): HTMLElement {
    const tr = translationMeta(getLocale().translationId);
    return el(
      'footer',
      { class: 'cos-attribution' },
      el('p', {}, t('verses.arabicSource'), ' ', el('a', { text: 'tanzil.net', attrs: { href: arabicMeta.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
      tr ? el('p', { text: t('verses.translationSource') }) : null,
      el('p', { class: 'cos-small', text: `${arabicMeta.title} ${arabicMeta.version ?? ''}${tr ? sep() + (tr.translator ?? '') : ''}` }),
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
    const tabs = el('div', { class: 'cos-tabs', attrs: { role: 'tablist' } });
    const panel = el('div', { class: 'cos-tab-panel', attrs: { role: 'tabpanel' } });
    const select = (i: number) => {
      [...tabs.children].forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
      clear(panel);
      const r = ranges[i];
      panel.appendChild(this.verseList([`${r.surah}:${r.from}-${r.to}`]));
      panel.scrollTop = 0;
    };
    ranges.forEach((r, i) => {
      tabs.appendChild(
        el('button', {
          class: 'cos-tab',
          text: formatRef(`${r.surah}:${r.from}-${r.to}`),
          attrs: { type: 'button', role: 'tab', 'aria-selected': 'false' },
          on: { click: () => select(i) },
        }),
      );
    });
    this.openModal(t('verses.passagesTitle'), [tabs, panel, this.attribution()], { wide: true });
    select(Math.max(0, ranges.findIndex((r) => r.surah === 26)));
  }

  // ------------------------------------------------------------------ lists

  openChapters(): void {
    const lists: HTMLElement[] = [];
    let list = el('ol', { class: 'cos-chapter-list' });
    this.chapters.forEach((ch, i) => {
      const text = getLocale().chapters[ch.id];
      if (i === 0 || ch.part !== this.chapters[i - 1].part) {
        list = el('ol', { class: 'cos-chapter-list', attrs: { start: i + 1 } });
        lists.push(el('h3', { class: 'cos-part-title', text: getLocale().parts[ch.part] }), list);
      }
      const current = this._mode === 'guided' && i === this.chapterIndex;
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: `cos-chapter ${current ? 'cos-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
              },
            },
            el('span', { class: 'cos-chapter-num', text: num(i + 1) }),
            el(
              'span',
              { class: 'cos-chapter-text' },
              el('span', { class: 'cos-chapter-title', text: text.title }),
              el('span', { class: 'cos-chapter-sub', text: `${text.subtitle}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            ),
          ),
        ),
      );
    });
    const dialog = this.openModal(t('chapters.title'), lists, { wide: true });
    dialog.querySelector('.cos-chapter.cos-current')?.scrollIntoView({ block: 'center' });
  }

  openPlaces(): void {
    const list = el('ul', { class: 'cos-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'cos-place',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.openHotspot(h.id);
                },
              },
            },
            el('span', { class: 'cos-place-title', text: info.title }),
            el('span', { class: 'cos-place-sub', text: info.summary }),
          ),
        ),
      );
    }
    this.openModal(t('places.title'), [el('p', { class: 'cos-small', text: t('places.hint') }), list], { wide: true });
  }

  private openViewpoints(): void {
    const names = getLocale().viewpoints;
    const list = el('div', { class: 'cos-actions cos-actions-column' });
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
      const id = `cos-set-${String(key)}`;
      const input = el('input', { attrs: { type: 'checkbox', id }, on: { change: () => commit({ [key]: input.checked } as Partial<Settings>) } });
      input.checked = Boolean(s[key]);
      return el('div', { class: 'cos-field cos-field-check' }, input, el('label', { text: label, attrs: { for: id } }));
    };
    const range = (key: keyof Settings, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const id = `cos-set-${String(key)}`;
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
      return el('div', { class: 'cos-field cos-field-range' }, el('label', { text: label, attrs: { for: id } }), input, out);
    };
    const pct = (v: number) => num(`${Math.round(v * 100)}%`);
    const qualityId = 'cos-set-quality';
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
          { class: 'cos-fieldset' },
          el('legend', { text: t('settings.graphics') }),
          el('div', { class: 'cos-field' }, el('label', { text: t('settings.quality'), attrs: { for: qualityId } }), quality),
          range('resolutionScale', t('settings.resolution'), 0.5, 1, 0.05, pct),
          check('adaptiveResolution', t('settings.adaptive')),
          check('shadows', t('settings.shadows')),
        ),
        el(
          'fieldset',
          { class: 'cos-fieldset' },
          el('legend', { text: t('settings.sound') }),
          range('masterVolume', t('settings.master'), 0, 1, 0.05, pct),
          range('ambienceVolume', t('settings.ambience'), 0, 1, 0.05, pct),
          range('effectsVolume', t('settings.effects'), 0, 1, 0.05, pct),
          check('muted', t('settings.muted')),
        ),
        el(
          'fieldset',
          { class: 'cos-fieldset' },
          el('legend', { text: t('settings.accessibility') }),
          check('reducedMotion', t('settings.reducedMotion')),
          check('largeText', t('settings.largeText')),
          check('showArabic', t('settings.showArabic')),
          check('narrationVoice', t('settings.narrationVoice')),
          check('autoAdvance', t('settings.autoAdvance')),
        ),
        el(
          'fieldset',
          { class: 'cos-fieldset' },
          el('legend', { text: t('settings.controls') }),
          range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, (v) => num(`${v.toFixed(1)}×`)),
          range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, (v) => num(`${v.toFixed(1)}×`)),
          check('reverseDrag', controls.reverseDrag),
        ),
        el(
          'fieldset',
          { class: 'cos-fieldset' },
          el('legend', { text: t('settings.language') }),
          this.languagePicker(),
          el('p', { class: 'cos-small', text: t('settings.languageNote') }),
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
      el('ul', { class: 'cos-help-list' }, ...controls.desktop.map(item), item(t('help.desktop.inspect'))),
      el('h3', { text: t('help.touch') }),
      el('ul', { class: 'cos-help-list' }, ...controls.touch.map(item), item(t('help.touch.inspect'))),
      el('h3', { text: t('help.keys') }),
      el('p', { text: t('help.keys.list') }),
      el('p', { text: t('help.guided') }),
      el('p', { class: 'cos-small', text: t('help.respect') }),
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
          { class: 'cos-help-list' },
          el('li', {}, `${ar.title} (${ar.version ?? ''}) — ${ar.license}. `, el('a', { text: ar.sourceUrl, attrs: { href: ar.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
          tr ? el('li', { text: `${tr.translator ?? ''}, ${tr.title}${tr.firstPublished ? ` (${tr.firstPublished})` : ''} — ${tr.license}` }) : null,
        ),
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

  /** The tools of the sea belong to its shore. */
  setBySea(on: boolean): void {
    this.freeTools.classList.toggle('cos-inland', !on);
  }

  setFreeSeaState(phase: SeaPhase): void {
    if (phase === this.seaPhase && this.seaBtn.childElementCount) return;
    this.seaPhase = phase;
    clear(this.seaBtn);
    this.seaBtn.appendChild(icon('waves'));
    let label: string;
    let disabled = false;
    switch (phase) {
      case 'calm':
        label = t('free.partSea');
        break;
      case 'opening':
        label = t('free.parting');
        disabled = true;
        break;
      case 'open':
        label = t('free.calmSea');
        break;
      default:
        label = t('free.settling');
        disabled = true;
    }
    this.seaBtn.appendChild(el('span', { class: 'cos-btn-label', text: label }));
    this.seaBtn.disabled = disabled;
    clear(this.replayOpeningBtn);
    this.replayOpeningBtn.appendChild(icon('replay'));
    this.replayOpeningBtn.appendChild(el('span', { class: 'cos-btn-label', text: t('free.replayOpening') }));
    this.replayOpeningBtn.hidden = phase !== 'open';
  }

  private onSeaButton(): void {
    if (this.seaPhase === 'calm') this.actions.freeSea('open');
    else if (this.seaPhase === 'open') this.actions.freeSea('calm');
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
    this.root.classList.toggle('cos-touch', active);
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
    this.speedBtn.classList.toggle('cos-speed-fast', speed !== 1);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.updateSpeedButton();
    this.root.classList.toggle('cos-large-text', s.largeText);
    this.root.classList.toggle('cos-reduced-motion', s.reducedMotion);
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
    this.toastEl.classList.add('cos-visible');
    this.announce(message);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('cos-visible');
      window.setTimeout(() => (this.toastEl.hidden = true), 300);
    }, 3200);
  }

  refreshText(): void {
    this.updateSpeedButton();
    // Text is read from the locale on demand; rebuild what is visible.
    if (this._mode === 'guided') this.setChapter(this.chapterIndex);
    if (this.infoId) this.openInfo(this.infoId);
    this.setFreeSeaState(this.seaPhase);
  }

  dispose(): void {
    for (const fn of this.listeners) fn();
    window.clearTimeout(this.toastTimer);
    clear(this.root);
  }
}
