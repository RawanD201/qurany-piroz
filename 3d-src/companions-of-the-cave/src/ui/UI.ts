import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import './ui.css';
import { getLocale, joinList, num, sep, t } from '../content/i18n';
import { chooseLanguage, LANGUAGES } from '../content/locales';
import type { UiKey } from '../content/locales/en/ui';
import { arabicMeta, formatRef, getVerses, sharesNextExplanation, translationMeta, verseLabel } from '../content/quran/quran';
import type { GuidedView, UIActions, UIMode, UIOptions } from '../core/modules';
import type {
  ChapterDefinition,
  Classification,
  HotspotDefinition,
  HotspotId,
  OverlayId,
  SeasonState,
  Settings,
  TimelineSpeed,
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
  sticky?: boolean;
}

/** What the timeline panel and read-out show. */
export interface TimelineView {
  /** Years since entering the cave. */
  year: number;
  hour: number;
  season: SeasonState['name'];
  dayBlur: number;
  playing: TimelineSpeed | null;
  compare: boolean;
}

const CLASS_ORDER: Classification[] = ['quran', 'interpretation', 'tradition', 'artistic'];
const SPEEDS: TimelineSpeed[] = ['days', 'seasons', 'centuries'];
const STAY = 309;
const GENERATION = 30;

/**
 * The HTML overlay: screens, HUD, narration, verse cards, information panels,
 * the timeline and dialogs. Built with safe DOM APIs only; all text comes from
 * the locale bundle and the bundled Quran data.
 */
export class UI {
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
  private infoId: HotspotId | null = null;
  private readonly modals: ModalEntry[] = [];
  private lastGuided = '';
  private lastTimeline = '';
  private pointer = { x: 0, y: 0 };
  private toastTimer = 0;
  private readonly listeners: Array<() => void> = [];
  private qualityLabel = '';
  private timelineOpen = false;
  private dragging = false;
  private overlay: OverlayId | null = null;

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
  private readonly timelineBtn: HTMLButtonElement;
  private readonly compareBtn: HTMLButtonElement;
  private readonly timeline: HTMLElement;
  private readonly tlSlider: HTMLInputElement;
  private readonly tlYear: HTMLElement;
  private readonly tlDetail: HTMLElement;
  private readonly tlGen: HTMLElement;
  private readonly tlPlay: HTMLButtonElement;
  private readonly tlSpeeds: HTMLButtonElement[] = [];
  private readonly tlCompare: HTMLInputElement;
  private readonly readout: HTMLElement;
  private readonly readoutYear: HTMLElement;
  private readonly readoutGen: HTMLElement;
  private readonly readoutBar: HTMLElement;
  private readonly compareLabels: HTMLElement;
  private readonly overlayEl: HTMLElement;
  private readonly infoPanel: HTMLElement;
  private readonly hoverLabel: HTMLElement;
  /** The mouse is captured: the middle of the view is what the visitor points at. */
  private centred = false;
  private readonly toastEl: HTMLElement;
  private readonly modalLayer: HTMLElement;
  private readonly textLayer: HTMLElement;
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
    this.root.classList.add('coc-ui');
    this.root.setAttribute('lang', getLocale().code);
    this.root.setAttribute('dir', getLocale().dir);

    this.live = el('div', { class: 'coc-sr-only', attrs: { 'aria-live': 'polite', role: 'status' } });

    // Loading
    this.loadingBar = el('div', { class: 'coc-loading-bar-fill' });
    this.loadingLabel = el('p', { class: 'coc-loading-label', text: t('loading.title') });
    this.loading = el(
      'div',
      { class: 'coc-loading', attrs: { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': t('loading.title') } },
      el('h1', { class: 'coc-title', text: t('app.title') }),
      el('div', { class: 'coc-loading-bar' }, this.loadingBar),
      this.loadingLabel,
    );

    // HUD
    this.hudMode = el('span', { class: 'coc-hud-mode' });
    this.hudChapter = el('span', { class: 'coc-hud-chapter' });
    this.soundBtn = iconButton('sound', t('hud.mute'), () => this.toggleMute());
    this.hud = el(
      'header',
      { class: 'coc-hud', attrs: { 'aria-label': t('app.title') } },
      el('div', { class: 'coc-hud-left' }, this.hudMode, this.hudChapter),
      el(
        'nav',
        { class: 'coc-hud-right', attrs: { 'aria-label': t('hud.menu') } },
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { showLabel: true, class: 'coc-hide-narrow' }),
        iconButton('list', t('hud.chapters'), () => this.openChapters(), { showLabel: true, class: 'coc-hide-narrow' }),
        iconButton('pin', t('hud.places'), () => this.openPlaces(), { showLabel: true, class: 'coc-hide-narrow' }),
        this.soundBtn,
        iconButton('help', t('hud.help'), () => this.openHelp()),
        iconButton('menu', t('hud.menu'), () => this.actions.openPause(), { showLabel: true }),
      ),
    );

    // Narration card (guided)
    this.narrationCount = el('span', { class: 'coc-narr-count' });
    this.narrationTitle = el('h2', { class: 'coc-narr-title' });
    this.narrationText = el('p', { class: 'coc-narr-text' });
    this.narrationRefs = el('div', { class: 'coc-narr-refs', attrs: { 'aria-label': t('guided.references') } });
    this.narrationProgress = el('div', { class: 'coc-progress-fill' });
    this.narrationStatus = el('span', { class: 'coc-narr-status', attrs: { 'aria-live': 'polite' } });
    this.prevBtn = iconButton('prev', t('guided.previous'), () => this.actions.guidedPrev());
    this.playBtn = iconButton('pause', t('guided.pause'), () => this.actions.guidedTogglePause());
    this.speedBtn = el('button', {
      class: 'coc-btn coc-speed',
      attrs: { type: 'button' },
      on: { click: () => this.cycleSpeed() },
    });
    this.nextBtn = iconButton('next', t('guided.next'), () => this.actions.guidedNext(), { class: 'coc-next' });
    this.collapseBtn = el('button', {
      class: 'coc-btn coc-icon-btn coc-collapse',
      text: '–',
      attrs: { type: 'button', 'aria-label': t('guided.hideText'), 'aria-expanded': 'true', title: t('guided.hideText') },
      on: {
        click: () => {
          const collapsed = this.narration.classList.toggle('coc-collapsed');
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
      { class: 'coc-narration', attrs: { 'aria-label': t('hud.guidedMode') } },
      el('div', { class: 'coc-narr-head' }, this.narrationCount, el('span', { class: 'coc-narr-head-end' }, this.narrationStatus, this.speedBtn)),
      this.narrationTitle,
      el('p', { class: 'coc-narr-speaker', text: t('guided.narrator') }),
      this.narrationText,
      this.narrationRefs,
      el('div', { class: 'coc-progress', attrs: { 'aria-hidden': 'true' } }, this.narrationProgress),
      el(
        'div',
        { class: 'coc-narr-controls' },
        this.prevBtn,
        this.playBtn,
        iconButton('replay', t('guided.replay'), () => this.actions.guidedReplay()),
        this.nextBtn,
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { class: 'coc-show-narrow' }),
        el('span', { class: 'coc-spacer' }),
        this.collapseBtn,
        iconButton('walk', t('guided.exploreHere'), () => this.actions.exploreHere(), { showLabel: true }),
        iconButton('exit', t('guided.exit'), () => this.actions.exitGuided(), { class: 'coc-hide-narrow' }),
      ),
    );

    this.keyVerse = el('aside', { class: 'coc-keyverse', attrs: { 'aria-live': 'polite' } });

    // Free-mode tools
    this.timelineBtn = iconButton('clock', t('free.timeline'), () => this.toggleTimeline(), { showLabel: true, class: 'coc-tool' });
    this.compareBtn = iconButton('split', t('timeline.compare'), () => this.actions.setCompare(!this.tlCompare.checked), { showLabel: true, class: 'coc-tool' });
    this.freeTools = el(
      'div',
      { class: 'coc-free-tools' },
      iconButton('eye', t('free.viewpoints'), () => this.openViewpoints(), { showLabel: true, class: 'coc-tool' }),
      this.timelineBtn,
      this.compareBtn,
      iconButton('compass', t('free.startGuided'), () => this.actions.selectChapter(0), { showLabel: true, class: 'coc-tool' }),
    );

    // Timeline panel (free mode)
    this.tlSlider = el('input', {
      class: 'coc-tl-slider',
      attrs: { type: 'range', min: 0, max: STAY, step: 0.05, value: 0, 'aria-label': t('timeline.slider') },
      on: {
        input: () => this.actions.setYear(Number(this.tlSlider.value)),
        pointerdown: () => (this.dragging = true),
        pointerup: () => (this.dragging = false),
        change: () => (this.dragging = false),
      },
    });
    this.tlYear = el('span', { class: 'coc-tl-year' });
    this.tlDetail = el('span', { class: 'coc-tl-detail' });
    this.tlGen = el('span', { class: 'coc-tl-gen' });
    this.tlPlay = el('button', {
      class: 'coc-btn coc-icon-btn coc-tl-play',
      attrs: { type: 'button', 'aria-label': t('timeline.play'), title: t('timeline.play') },
      on: { click: () => this.actions.playTimeline(this.playingSpeed ? null : (this.lastSpeed ?? 'seasons')) },
    });
    this.tlPlay.appendChild(icon('play'));
    const speedGroup = el('div', { class: 'coc-tl-speeds', attrs: { role: 'group', 'aria-label': t('timeline.speed') } });
    for (const sp of SPEEDS) {
      const b = el('button', {
        class: 'coc-tl-speed',
        text: t(`timeline.speed.${sp}` as UiKey),
        attrs: { type: 'button', 'aria-pressed': 'false' },
        on: {
          click: () => {
            this.lastSpeed = sp;
            this.actions.playTimeline(this.playingSpeed === sp ? null : sp);
          },
        },
      });
      this.tlSpeeds.push(b);
      speedGroup.appendChild(b);
    }
    const cmpId = 'coc-tl-compare';
    this.tlCompare = el('input', { attrs: { type: 'checkbox', id: cmpId }, on: { change: () => this.actions.setCompare(this.tlCompare.checked) } });
    const ticks = el('div', { class: 'coc-tl-ticks', attrs: { 'aria-hidden': 'true' } });
    for (let y = GENERATION; y < STAY; y += GENERATION) {
      const tk = el('span', { class: 'coc-tl-tick' });
      tk.style.insetInlineStart = `${(y / STAY) * 100}%`;
      ticks.appendChild(tk);
    }
    const nine = el('span', { class: 'coc-tl-nine' });
    nine.style.insetInlineStart = `${(300 / STAY) * 100}%`;
    ticks.appendChild(nine);
    this.timeline = el(
      'section',
      { class: 'coc-timeline', attrs: { 'aria-label': t('timeline.title'), hidden: true } },
      el(
        'div',
        { class: 'coc-tl-head' },
        el('h2', { class: 'coc-tl-title', text: t('timeline.title') }),
        el('span', { class: 'coc-tag coc-tag-artistic', text: t('timeline.artistic') }),
        el('span', { class: 'coc-spacer' }),
        iconButton('info', t('info.openVerses'), () => this.actions.openHotspot('timeline'), { class: 'coc-tl-info' }),
        iconButton('close', t('timeline.close'), () => this.setTimelineOpen(false)),
      ),
      el('div', { class: 'coc-tl-read' }, this.tlYear, this.tlDetail, this.tlGen),
      el('div', { class: 'coc-tl-track' }, this.tlSlider, ticks),
      el(
        'div',
        { class: 'coc-tl-controls' },
        this.tlPlay,
        speedGroup,
        el('div', { class: 'coc-field-check coc-tl-cmp' }, this.tlCompare, el('label', { text: t('timeline.compare'), attrs: { for: cmpId } })),
        el(
          'div',
          { class: 'coc-tl-jumps' },
          button(t('timeline.jump.start'), () => this.actions.setYear(0), 'coc-tl-jump'),
          button(t('timeline.jump.middle'), () => this.actions.setYear(154.5), 'coc-tl-jump'),
          button(t('timeline.jump.end'), () => this.actions.setYear(STAY), 'coc-tl-jump'),
        ),
      ),
      el('p', { class: 'coc-tl-note', text: t('timeline.note') }),
    );

    // Guided read-out of the years (chapter 4)
    this.readoutYear = el('span', { class: 'coc-ro-year' });
    this.readoutGen = el('span', { class: 'coc-ro-gen' });
    this.readoutBar = el('div', { class: 'coc-ro-fill' });
    this.readout = el(
      'aside',
      { class: 'coc-readout', attrs: { hidden: true, 'aria-live': 'off' } },
      el('div', { class: 'coc-ro-head' }, this.readoutYear, el('span', { class: 'coc-tag coc-tag-artistic', text: t('timeline.artistic') })),
      el('div', { class: 'coc-ro-bar' }, this.readoutBar),
      this.readoutGen,
    );

    this.compareLabels = el(
      'div',
      { class: 'coc-compare-labels', attrs: { hidden: true, 'aria-hidden': 'true' } },
      el('span', { class: 'coc-cmp-label coc-cmp-inside', text: t('compare.inside') }),
      el('span', { class: 'coc-cmp-label coc-cmp-outside', text: t('compare.outside') }),
    );
    this.overlayEl = el('aside', { class: 'coc-overlay', attrs: { hidden: true, 'aria-live': 'polite' } });

    this.infoPanel = el('aside', { class: 'coc-info', attrs: { 'aria-live': 'polite', hidden: true } });
    this.hoverLabel = el('div', { class: 'coc-hover-label', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.toastEl = el('div', { class: 'coc-toast', attrs: { role: 'status', hidden: true } });
    this.modalLayer = el('div', { class: 'coc-modal-layer' });
    this.textLayer = el('div', { class: 'coc-text-layer', attrs: { hidden: true } });

    append(
      this.root,
      this.live,
      this.compareLabels,
      this.hud,
      this.keyVerse,
      this.readout,
      this.overlayEl,
      this.narration,
      this.freeTools,
      this.timeline,
      this.infoPanel,
      this.hoverLabel,
      this.toastEl,
      this.modalLayer,
      this.textLayer,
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
    this.setMode('loading');
  }

  private playingSpeed: TimelineSpeed | null = null;
  private lastSpeed: TimelineSpeed | null = null;

  // ------------------------------------------------------------------ helpers

  get mode(): UIMode {
    return this._mode;
  }

  get infoOpen(): boolean {
    return this.infoId !== null;
  }

  get blocking(): boolean {
    return this.modals.length > 0 || this._mode === 'loading' || this._mode === 'intro' || this._mode === 'error' || this._mode === 'text';
  }

  get isTimelineOpen(): boolean {
    return this.timelineOpen;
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
    if (this.timelineOpen) {
      this.setTimelineOpen(false);
      return true;
    }
    return false;
  }

  private openModal(title: string, body: Node[], opts: { wide?: boolean; sticky?: boolean; onClose?: () => void; className?: string } = {}): HTMLElement {
    const titleId = `coc-dlg-${Math.random().toString(36).slice(2, 8)}`;
    const closeBtn = opts.sticky ? null : iconButton('close', t('common.close'), () => this.closeTopModal(), { class: 'coc-dialog-close' });
    const dialog = el(
      'div',
      {
        class: `coc-dialog ${opts.wide ? 'coc-dialog-wide' : ''} ${opts.className ?? ''}`.trim(),
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      },
      el('div', { class: 'coc-dialog-head' }, el('h2', { class: 'coc-dialog-title', text: title, attrs: { id: titleId } }), closeBtn),
      el('div', { class: 'coc-dialog-body' }, ...body),
    );
    const scrim = el('div', { class: 'coc-scrim' }, dialog);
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
      (f.find((x) => !x.classList.contains('coc-dialog-close')) ?? f[0] ?? dialog).focus();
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
    this.loading.classList.add('coc-fade-out');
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
    this.timeline.hidden = !(mode === 'free' && this.timelineOpen);
    this.textLayer.hidden = mode !== 'text';
    if (mode !== 'guided') {
      this.showKeyVerse(null);
      this.setReadout(false);
      this.showOverlay(null);
    }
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
      el('p', { class: 'coc-intro-sub', text: t('app.subtitle') }),
      el('p', { class: 'coc-intro-lead', text: t('intro.lead') }),
      el(
        'div',
        { class: 'coc-actions coc-intro-actions' },
        el(
          'button',
          { class: 'coc-btn coc-primary coc-big', attrs: { type: 'button' }, on: { click: () => this.actions.startGuided() } },
          el('span', { class: 'coc-big-label', text: t('intro.guided') }),
          el('span', { class: 'coc-big-hint', text: t('intro.guidedHint') }),
        ),
        el(
          'button',
          { class: 'coc-btn coc-big', attrs: { type: 'button' }, on: { click: () => this.actions.startFree() } },
          el('span', { class: 'coc-big-label', text: t('intro.free') }),
          el('span', { class: 'coc-big-hint', text: t('intro.freeHint') }),
        ),
      ),
      el(
        'section',
        { class: 'coc-notice', attrs: { 'aria-label': t('intro.noticeTitle') } },
        el('h3', { text: t('intro.noticeTitle') }),
        el('p', { text: t('intro.notice1') }),
        el('p', {}, t('intro.notice2'), ' ', el('button', { class: 'coc-inline-link', text: t('pause.number'), attrs: { type: 'button' }, on: { click: () => this.openTopic('number') } })),
        el('p', {}, t('intro.notice3'), ' ', el('button', { class: 'coc-inline-link', text: t('pause.location'), attrs: { type: 'button' }, on: { click: () => this.openTopic('location') } })),
        el('p', { text: t('intro.notice4') }),
      ),
      el(
        'div',
        { class: 'coc-actions coc-actions-secondary' },
        button(t('intro.text'), () => this.actions.startText()),
        button(t('hud.help'), () => this.openHelp()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('pause.about'), () => this.openAbout()),
        el('a', { class: 'coc-btn coc-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
      el('p', { class: 'coc-small', text: `${t('intro.sound')} ${this.qualityLabel ? sep().trimStart() + t('intro.quality', { level: this.qualityLabel }) : ''}` }),
    ];
    this.openModal(t('app.title'), body, { sticky: true, wide: true, className: 'coc-intro' });
    this.actions.overlayChanged(true);
  }

  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('error');
    const titleKey: UiKey = kind === 'webgl' ? 'error.webglTitle' : kind === 'context-lost' ? 'error.contextLostTitle' : 'error.genericTitle';
    const textKey: UiKey = kind === 'webgl' ? 'error.webglText' : kind === 'context-lost' ? 'error.contextLostText' : 'error.genericText';
    const body: Node[] = [el('p', { text: t(textKey) })];
    if (detail) body.push(el('p', { class: 'coc-small', text: detail }));
    body.push(
      el(
        'div',
        { class: 'coc-actions' },
        button(t('intro.text'), () => this.actions.startText(), 'coc-primary'),
        kind !== 'webgl' ? button(t('error.reload'), () => window.location.reload()) : null,
        el('a', { class: 'coc-btn', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          { class: 'coc-actions coc-actions-column' },
          button(t('complete.review'), () => this.openPassages(), 'coc-primary'),
          button(t('complete.timeline'), () => {
            this.closeAllModals();
            this.actions.openTimeline();
          }),
          button(t('complete.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          button(t('complete.free'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
          }),
          el('a', { class: 'coc-btn coc-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          { class: 'coc-actions coc-actions-column' },
          button(t('pause.resume'), () => this.closePause(), 'coc-primary'),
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
          button(t('pause.number'), () => this.openTopic('number')),
          button(t('pause.location'), () => this.openTopic('location')),
          button(t('pause.text'), () => {
            this.closeAllModals();
            this.actions.startText();
          }),
          button(t('pause.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          el('a', { class: 'coc-btn coc-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
        el('button', { class: 'coc-chip', text: formatRef(ref), attrs: { type: 'button', title: t('info.openVerses') }, on: { click: () => this.openVerses([ref]) } }),
      );
    }
    this.narrationIndex = null;
    setText(this.narrationText, '');
    this.lastGuided = '';
    this.showOverlay(null);
    this.setReadout(false);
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
    this.narration.classList.toggle('coc-ended', view.chapterEnded);
  }

  showNarration(lineIndex: number | null): void {
    if (lineIndex === this.narrationIndex) return;
    this.narrationIndex = lineIndex;
    const ch = this.chapters[this.chapterIndex];
    const lines = getLocale().chapters[ch.id].narration;
    const text = lineIndex !== null && lineIndex >= 0 ? (lines[lineIndex] ?? '') : '';
    this.narrationText.classList.remove('coc-fade-in');
    void this.narrationText.offsetWidth;
    this.narrationText.classList.add('coc-fade-in');
    setText(this.narrationText, text);
    if (text) this.announce(text);
  }

  narrationLine(chapterIndex: number, lineIndex: number): string {
    const ch = this.chapters[chapterIndex];
    return getLocale().chapters[ch.id].narration[lineIndex] ?? '';
  }

  showKeyVerse(ref: VerseRef | null): void {
    if (ref === this.keyVerseRef) return;
    this.keyVerseRef = ref;
    clear(this.keyVerse);
    if (!ref) {
      this.keyVerse.classList.remove('coc-visible');
      return;
    }
    const verses = getVerses(ref, getLocale().translationId);
    const card = el('div', { class: 'coc-keyverse-card' });
    verses.forEach((v, i) => {
      if (this.settings.showArabic) card.appendChild(el('p', { class: 'coc-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
      if (!sharesNextExplanation(verses, i)) card.appendChild(this.translationText(v.translation));
    });
    card.appendChild(
      el(
        'p',
        { class: 'coc-keyverse-ref' },
        el('button', { class: 'coc-chip', text: formatRef(ref), attrs: { type: 'button' }, on: { click: () => this.openVerses([ref]) } }),
        el('span', { class: 'coc-small', text: t('keyverse.translation') }),
      ),
    );
    this.keyVerse.appendChild(card);
    this.keyVerse.classList.add('coc-visible');
  }

  /** The 18:22 claims (steps 0..3) or the 18:25 duration card; null hides. */
  showOverlay(id: OverlayId | null, step = 0): void {
    this.overlay = id;
    clear(this.overlayEl);
    this.overlayEl.hidden = id === null;
    if (id === null) return;
    if (id === 'claims') {
      const card = el('div', { class: 'coc-overlay-card' }, el('h3', { class: 'coc-overlay-title', text: t('claims.title') }));
      for (let i = 0; i <= 3; i++) {
        const line = el('p', { class: `coc-claim ${i === 3 ? 'coc-claim-final' : ''} ${i <= step ? 'coc-shown' : ''}`.trim(), text: t(`claims.${i}` as UiKey) });
        card.appendChild(line);
      }
      card.appendChild(
        el(
          'p',
          { class: 'coc-overlay-foot' },
          el('button', { class: 'coc-chip', text: formatRef('18:22'), attrs: { type: 'button' }, on: { click: () => this.openVerses(['18:22']) } }),
          el('span', { class: 'coc-small', text: t('claims.note') }),
        ),
      );
      this.overlayEl.appendChild(card);
    } else {
      const [v25, v26] = getVerses('18:25-26', getLocale().translationId);
      const bar = el(
        'div',
        { class: 'coc-dur-bar', attrs: { 'aria-hidden': 'true' } },
        el('span', { class: 'coc-dur-300' }, el('span', { text: t('duration.years') })),
        el('span', { class: 'coc-dur-9' }, el('span', { text: t('duration.add') })),
      );
      const card = el(
        'div',
        { class: 'coc-overlay-card' },
        el('h3', { class: 'coc-overlay-title', text: t('duration.title') }),
        this.settings.showArabic ? el('p', { class: 'coc-arabic', text: v25.arabic, attrs: { lang: 'ar', dir: 'rtl' } }) : null,
        v25.translation === v26.translation ? null : this.translationText(v25.translation),
        bar,
        this.translationText(v26.translation),
        el(
          'p',
          { class: 'coc-overlay-foot' },
          el('button', { class: 'coc-chip', text: formatRef('18:25-26'), attrs: { type: 'button' }, on: { click: () => this.openVerses(['18:25-26']) } }),
          el('span', { class: 'coc-small', text: t('duration.note') }),
        ),
      );
      this.overlayEl.appendChild(card);
    }
  }

  get overlayShown(): OverlayId | null {
    return this.overlay;
  }

  /** The compact read-out of the years during the guided time-lapse. */
  setReadout(on: boolean): void {
    this.readout.hidden = !on;
  }

  // ------------------------------------------------------------------ timeline

  private toggleTimeline(): void {
    this.setTimelineOpen(!this.timelineOpen);
  }

  setTimelineOpen(open: boolean): void {
    this.timelineOpen = open;
    this.timeline.hidden = !(open && this._mode === 'free');
    this.timelineBtn.setAttribute('aria-pressed', String(open));
    this.timelineBtn.classList.toggle('coc-on', open);
    if (!open && this.playingSpeed) this.actions.playTimeline(null);
  }

  /** Updates the timeline panel, the guided read-out and the compare labels. */
  updateTimeline(v: TimelineView): void {
    const yearShown = Math.max(0, Math.min(STAY, v.year));
    const key = `${yearShown.toFixed(1)}|${Math.floor(v.hour * 4)}|${v.season}|${v.dayBlur > 0.5}|${v.playing}|${v.compare}`;
    if (!this.dragging && document.activeElement !== this.tlSlider) this.tlSlider.value = String(yearShown);
    this.readoutBar.style.transform = `scaleX(${yearShown / STAY})`;
    if (key === this.lastTimeline) return;
    this.lastTimeline = key;
    const yearText = v.year < 0 ? t('timeline.before') : t('timeline.year', { y: Math.floor(yearShown) });
    const seasonText = t(`timeline.season.${v.season}` as UiKey);
    const h = Math.floor(v.hour);
    const m = Math.floor((v.hour - h) * 60);
    const dayText = v.dayBlur > 0.5 ? t('timeline.days') : t('timeline.hour', { h: String(h).padStart(2, '0'), m: String(m).padStart(2, '0') });
    const g = Math.floor(yearShown / GENERATION);
    const genText = g <= 0 ? t('timeline.generationsNone') : g === 1 ? t('timeline.generationsOne') : t('timeline.generations', { g });
    setText(this.tlYear, `${t('timeline.outside')}: ${yearText}`);
    setText(this.tlDetail, `${seasonText}${sep()}${dayText}`);
    setText(this.tlGen, `${genText}${sep()}${t('timeline.inside')}: ${t('timeline.insideState')}`);
    setText(this.readoutYear, yearText);
    setText(this.readoutGen, `${genText}${sep()}${seasonText}`);
    this.playingSpeed = v.playing;
    clear(this.tlPlay);
    this.tlPlay.appendChild(icon(v.playing ? 'pause' : 'play'));
    const pl = v.playing ? t('timeline.pause') : t('timeline.play');
    this.tlPlay.setAttribute('aria-label', pl);
    this.tlPlay.title = pl;
    this.tlSpeeds.forEach((b, i) => {
      const on = v.playing === SPEEDS[i];
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('coc-on', on);
    });
    this.tlCompare.checked = v.compare;
    this.compareBtn.setAttribute('aria-pressed', String(v.compare));
    this.compareBtn.classList.toggle('coc-on', v.compare);
    this.compareLabels.hidden = !v.compare || !(this._mode === 'free' || this._mode === 'guided');
  }

  // ------------------------------------------------------------------ info

  openInfo(id: HotspotId): void {
    const info = getLocale().hotspots[id];
    if (!info) return;
    this.infoId = id;
    clear(this.infoPanel);
    const labels = getLocale().classifications;
    const statements = el('ul', { class: 'coc-statements' });
    for (const kind of CLASS_ORDER) {
      for (const s of info.statements.filter((x) => x.kind === kind)) {
        const li = el(
          'li',
          { class: `coc-statement coc-kind-${s.kind}` },
          el('span', { class: `coc-tag coc-tag-${s.kind}`, text: labels[s.kind].label }),
          el('span', { class: 'coc-statement-text', text: s.text }),
        );
        if (s.refs?.length) {
          const refs = el('span', { class: 'coc-statement-refs' });
          for (const r of s.refs) refs.appendChild(el('button', { class: 'coc-chip coc-chip-small', text: formatRef(r), attrs: { type: 'button' }, on: { click: () => this.openVerses([r]) } }));
          li.appendChild(refs);
        }
        statements.appendChild(li);
      }
    }
    const actions = el('div', { class: 'coc-actions coc-info-actions' });
    if (info.refs.length) actions.appendChild(button(t('info.openVerses'), () => this.openVerses(info.refs), 'coc-primary coc-small-btn'));
    if (id === 'timeline' || id === 'duration' || id === 'generations' || id === 'seasons') actions.appendChild(button(t('info.openTimeline'), () => this.actions.openTimeline(), 'coc-small-btn'));
    append(
      this.infoPanel,
      el('div', { class: 'coc-info-head' }, el('h2', { class: 'coc-info-title', text: info.title }), iconButton('close', t('common.close'), () => this.closeInfo(), { class: 'coc-info-close' })),
      el(
        'div',
        { class: 'coc-info-body' },
        el('p', { class: 'coc-info-summary', text: info.summary }),
        el('h3', { text: t('info.role') }),
        el('p', { text: info.role }),
        el('h3', { text: t('info.sources') }),
        statements,
        actions,
        this.legend(),
      ),
    );
    this.infoPanel.hidden = false;
    this.infoPanel.classList.add('coc-visible');
    this.announce(info.title);
  }

  closeInfo(): void {
    this.infoId = null;
    this.infoPanel.classList.remove('coc-visible');
    this.infoPanel.hidden = true;
  }

  /** Opens an information panel that has no marker (from a menu or the intro). */
  openTopic(id: HotspotId): void {
    const fromIntro = this._mode === 'intro' || this._mode === 'complete';
    if (fromIntro) {
      // Show it as a dialog above the intro.
      const info = getLocale().hotspots[id];
      const labels = getLocale().classifications;
      const list = el('ul', { class: 'coc-statements' });
      for (const kind of CLASS_ORDER) {
        for (const s of info.statements.filter((x) => x.kind === kind)) {
          list.appendChild(
            el('li', { class: `coc-statement coc-kind-${s.kind}` }, el('span', { class: `coc-tag coc-tag-${s.kind}`, text: labels[s.kind].label }), el('span', { class: 'coc-statement-text', text: s.text })),
          );
        }
      }
      this.openModal(info.title, [el('p', { class: 'coc-info-summary', text: info.summary }), list, info.refs.length ? button(t('info.openVerses'), () => this.openVerses(info.refs), 'coc-primary') : null].filter(Boolean) as Node[], { wide: true });
      return;
    }
    this.closeAllModals();
    this.openInfo(id);
  }

  private legend(): HTMLElement {
    const labels = getLocale().classifications;
    return el(
      'details',
      { class: 'coc-legend' },
      el('summary', { text: t('info.legend') }),
      el('ul', {}, ...CLASS_ORDER.map((k) => el('li', {}, el('span', { class: `coc-tag coc-tag-${k}`, text: labels[k].label }), el('span', { text: ` ${labels[k].description}` })))),
    );
  }

  // ------------------------------------------------------------------ verses

  private verseList(refs: VerseRef[]): HTMLElement {
    const list = el('div', { class: 'coc-verses' });
    for (const ref of refs) {
      const group = el('section', { class: 'coc-verse-group' }, el('h3', { class: 'coc-verse-group-title', text: formatRef(ref) }));
      const verses = getVerses(ref, getLocale().translationId);
      verses.forEach((v, i) => {
        group.appendChild(
          el(
            'article',
            { class: 'coc-verse' },
            el('p', { class: 'coc-verse-key', text: t('verses.ayah', { key: verseLabel(v) }) }),
            el('p', { class: 'coc-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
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
    if (meta.kind !== 'tafsir') return el('p', { class: 'coc-translation', text, attrs: { lang, dir } });
    return el(
      'p',
      { class: 'coc-translation coc-tafsir', attrs: { lang, dir } },
      el('span', { class: 'coc-tafsir-label', text: t('verses.tafsirLabel') }),
      ' ',
      text,
    );
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const current = getLocale().code;
    return el(
      'div',
      { class: 'coc-lang', attrs: { role: 'group', 'aria-label': t('settings.language') } },
      ...LANGUAGES.map((l) =>
        el('button', {
          class: `coc-btn coc-lang-btn${l.code === current ? ' coc-active' : ''}`,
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
      { class: 'coc-attribution' },
      el('p', {}, t('verses.arabicSource'), ' ', el('a', { text: 'tanzil.net', attrs: { href: arabicMeta.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
      el('p', { text: t('verses.translationSource') }),
      el('p', { class: 'coc-small', text: `${arabicMeta.title} ${arabicMeta.version ?? ''}${sep()}${translationMeta(getLocale().translationId).translator ?? ''}` }),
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
    this.openModal(t('verses.passagesTitle'), [this.verseList(['18:9-26']), this.attribution()], { wide: true });
  }

  // ------------------------------------------------------------------ lists

  openChapters(): void {
    const list = el('ol', { class: 'coc-chapter-list' });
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
              class: `coc-chapter ${current ? 'coc-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
              },
            },
            el('span', { class: 'coc-chapter-num', text: num(i + 1) }),
            el(
              'span',
              { class: 'coc-chapter-text' },
              el('span', { class: 'coc-chapter-title', text: text.title }),
              el('span', { class: 'coc-chapter-sub', text: `${text.subtitle}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            ),
          ),
        ),
      );
    });
    this.openModal(t('chapters.title'), [list], { wide: true });
  }

  openPlaces(): void {
    const list = el('ul', { class: 'coc-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'coc-place',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.openHotspot(h.id);
                },
              },
            },
            el('span', { class: 'coc-place-title', text: info.title }),
            el('span', { class: 'coc-place-sub', text: info.summary }),
          ),
        ),
      );
    }
    this.openModal(t('places.title'), [el('p', { class: 'coc-small', text: t('places.hint') }), list], { wide: true });
  }

  private openViewpoints(): void {
    const names = getLocale().viewpoints;
    const list = el('div', { class: 'coc-actions coc-actions-column' });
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
      const id = `coc-set-${String(key)}`;
      const input = el('input', { attrs: { type: 'checkbox', id }, on: { change: () => commit({ [key]: input.checked } as Partial<Settings>) } });
      input.checked = Boolean(s[key]);
      return el('div', { class: 'coc-field coc-field-check' }, input, el('label', { text: label, attrs: { for: id } }));
    };
    const range = (key: keyof Settings, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const id = `coc-set-${String(key)}`;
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
      return el('div', { class: 'coc-field coc-field-range' }, el('label', { text: label, attrs: { for: id } }), input, out);
    };
    const pct = (v: number) => num(`${Math.round(v * 100)}%`);
    const qualityId = 'coc-set-quality';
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
          { class: 'coc-fieldset' },
          el('legend', { text: t('settings.graphics') }),
          el('div', { class: 'coc-field' }, el('label', { text: t('settings.quality'), attrs: { for: qualityId } }), quality),
          range('resolutionScale', t('settings.resolution'), 0.5, 1, 0.05, pct),
          check('adaptiveResolution', t('settings.adaptive')),
          check('shadows', t('settings.shadows')),
          el('p', { class: 'coc-small', text: t('settings.qualityNote') }),
        ),
        el(
          'fieldset',
          { class: 'coc-fieldset' },
          el('legend', { text: t('settings.sound') }),
          range('masterVolume', t('settings.master'), 0, 1, 0.05, pct),
          range('ambienceVolume', t('settings.ambience'), 0, 1, 0.05, pct),
          range('effectsVolume', t('settings.effects'), 0, 1, 0.05, pct),
          check('muted', t('settings.muted')),
        ),
        el(
          'fieldset',
          { class: 'coc-fieldset' },
          el('legend', { text: t('settings.accessibility') }),
          check('reducedMotion', t('settings.reducedMotion')),
          check('largeText', t('settings.largeText')),
          check('showArabic', t('settings.showArabic')),
          check('narrationVoice', t('settings.narrationVoice')),
          check('autoAdvance', t('settings.autoAdvance')),
        ),
        el(
          'fieldset',
          { class: 'coc-fieldset' },
          el('legend', { text: t('settings.controls') }),
          range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, (v) => num(`${v.toFixed(1)}×`)),
          range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, (v) => num(`${v.toFixed(1)}×`)),
          check('reverseDrag', controls.reverseDrag),
        ),
        el(
          'fieldset',
          { class: 'coc-fieldset' },
          el('legend', { text: t('settings.language') }),
          this.languagePicker(),
          el('p', { class: 'coc-small', text: t('settings.languageNote') }),
        ),
      ],
      { wide: true },
    );
  }

  openHelp(): void {
    const controls = controlHelp(getLocale().code);
    const item = (text: string) => el('li', { text });
    this.openModal(
      t('help.title'),
      [
        el('h3', { text: t('help.desktop') }),
        el('ul', { class: 'coc-help-list' }, ...controls.desktop.map(item), item(t('help.desktop.inspect'))),
        el('h3', { text: t('help.touch') }),
        el('ul', { class: 'coc-help-list' }, ...controls.touch.map(item), item(t('help.touch.inspect'))),
        el('h3', { text: t('help.keys') }),
        el('p', { text: t('help.keys.list') }),
        el('p', { text: t('help.guided') }),
        el('p', { class: 'coc-small', text: t('help.respect') }),
      ],
      { wide: true },
    );
  }

  openAbout(): void {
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
          { class: 'coc-help-list' },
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
        el('h3', { text: t('about.time') }),
        el('p', { text: t('about.timeText') }),
        el('h3', { text: t('about.location') }),
        el('p', { text: t('about.locationText') }),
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

  // ------------------------------------------------------------------ text mode (no 3D)

  /** The whole account as text with the verses and a simple timeline — the fallback when 3D is unavailable. */
  showText(canReturn: boolean): void {
    this.closeAllModals();
    this.setMode('text');
    clear(this.textLayer);
    const article = el('article', { class: 'coc-text' });
    article.appendChild(el('h1', { class: 'coc-text-title', text: t('app.title') }));
    article.appendChild(el('p', { class: 'coc-intro-sub', text: t('app.subtitle') }));
    article.appendChild(el('p', { class: 'coc-small', text: t('text.intro') }));
    const nav = el('nav', { class: 'coc-text-nav' });
    this.chapters.forEach((ch, i) => {
      const text = getLocale().chapters[ch.id];
      const id = `coc-text-ch-${i}`;
      nav.appendChild(el('a', { class: 'coc-chip', text: `${num(i + 1)}. ${text.title}`, attrs: { href: `#${id}` } }));
      const sec = el('section', { class: 'coc-text-chapter', attrs: { id } });
      sec.appendChild(el('p', { class: 'coc-text-num', text: t('text.chapter', { n: i + 1 }) }));
      sec.appendChild(el('h2', { text: text.title }));
      sec.appendChild(el('p', { class: 'coc-small', text: text.subtitle }));
      for (const line of text.narration) sec.appendChild(el('p', { text: line }));
      if (ch.id === 'time') {
        sec.appendChild(el('h3', { text: t('text.timelineTitle') }));
        const bar = el('div', { class: 'coc-text-timeline', attrs: { role: 'img', 'aria-label': t('text.timelineCaption') } });
        for (let g = 0; g < 10; g++) bar.appendChild(el('span', { class: 'coc-text-gen' }));
        bar.appendChild(el('span', { class: 'coc-text-nine' }));
        sec.appendChild(bar);
        sec.appendChild(el('p', { class: 'coc-small', text: `${t('text.timelineCaption')}. ${t('timeline.note')}` }));
      }
      sec.appendChild(this.verseList(ch.refs));
      article.appendChild(sec);
    });
    article.insertBefore(nav, article.children[3] ?? null);
    article.appendChild(this.attribution());
    article.appendChild(
      el(
        'div',
        { class: 'coc-actions' },
        canReturn ? button(t('text.back'), () => this.showIntro(), 'coc-primary') : null,
        el('a', { class: 'coc-btn coc-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
    );
    this.textLayer.appendChild(article);
    this.textLayer.hidden = false;
    this.textLayer.scrollTop = 0;
    this.actions.overlayChanged(true);
  }

  // ------------------------------------------------------------------ free mode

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
    this.root.classList.toggle('coc-touch', active);
  }

  /** Split-screen orientation for the compare labels. */
  setCompareLayout(vertical: boolean): void {
    this.compareLabels.classList.toggle('coc-cmp-vertical', vertical);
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
    this.speedBtn.classList.toggle('coc-speed-fast', speed !== 1);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.updateSpeedButton();
    this.root.classList.toggle('coc-large-text', s.largeText);
    this.root.classList.toggle('coc-reduced-motion', s.reducedMotion);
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
    this.toastEl.classList.add('coc-visible');
    this.announce(message);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('coc-visible');
      window.setTimeout(() => (this.toastEl.hidden = true), 300);
    }, 3200);
  }

  dispose(): void {
    for (const fn of this.listeners) fn();
    window.clearTimeout(this.toastTimer);
    clear(this.root);
  }
}
