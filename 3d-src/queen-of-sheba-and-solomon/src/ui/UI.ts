import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import './ui.css';
import { getLocale, joinList, num, sep, t } from '../content/i18n';
import { chooseLanguage, LANGUAGES } from '../content/locales';
import type { UiKey } from '../content/locales/en/ui';
import { arabicMeta, bundledRanges, formatRef, getVerses, sharesNextExplanation, translationMeta, verseLabel } from '../content/quran/quran';
import type { GuidedView, IUI, UIActions, UIMode, UIOptions } from '../core/modules';
import type {
  ChapterDefinition,
  Classification,
  HotspotDefinition,
  HotspotId,
  InfoAction,
  LocationId,
  PassageId,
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
  /** Modals that cannot be dismissed with Escape (intro, error). */
  sticky?: boolean;
}

const CLASS_ORDER: Classification[] = ['quran', 'interpretation', 'tradition', 'artistic'];

/**
 * The HTML overlay: screens, HUD, narration with a scene timeline, verse and
 * passage cards, information panels and dialogs. Built with safe DOM APIs
 * only; all text comes from the locale bundle and the bundled Quran data.
 */
export class UI implements IUI {
  private readonly root: HTMLElement;
  private readonly actions: UIActions;
  private settings: Settings;
  private readonly chapters: readonly ChapterDefinition[];
  private readonly viewpoints: readonly { id: ViewpointId; location: LocationId }[];
  private readonly hotspots: readonly HotspotDefinition[];
  private readonly websiteUrl: string;
  private _mode: UIMode = 'loading';
  private touch: boolean;
  private chapterIndex = 0;
  private narrationIndex: number | null = null;
  private keyVerseKey: string | null = null;
  private keyVerseArgs: { ref: VerseRef | null; passage?: PassageId } = { ref: null };
  private location: LocationId = 'sheba';
  private glassReading = false;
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
  private readonly narrationStatus: HTMLElement;
  private readonly timeline: HTMLElement;
  private readonly timelineFills: HTMLElement[] = [];
  private readonly playBtn: HTMLButtonElement;
  private readonly speedBtn: HTMLButtonElement;
  private readonly prevBtn: HTMLButtonElement;
  private readonly nextBtn: HTMLButtonElement;
  private readonly collapseBtn: HTMLButtonElement;
  private readonly keyVerse: HTMLElement;
  private readonly freeTools: HTMLElement;
  private readonly travelBtn: HTMLButtonElement;
  private readonly freeState: HTMLElement;
  private readonly infoPanel: HTMLElement;
  private readonly hoverLabel: HTMLElement;
  /** The mouse is captured: the middle of the view is what the visitor points at. */
  private centred = false;
  private readonly toastEl: HTMLElement;
  private readonly cut: HTMLElement;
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
    this.root.classList.add('qs-ui');
    this.root.setAttribute('lang', getLocale().code);
    this.root.setAttribute('dir', getLocale().dir);

    this.live = el('div', { class: 'qs-sr-only', attrs: { 'aria-live': 'polite', role: 'status' } });

    // Loading
    this.loadingBar = el('div', { class: 'qs-loading-bar-fill' });
    this.loadingLabel = el('p', { class: 'qs-loading-label', text: t('loading.title') });
    this.loading = el(
      'div',
      { class: 'qs-loading', attrs: { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': t('loading.title') } },
      el('h1', { class: 'qs-title', text: t('app.title') }),
      el('div', { class: 'qs-loading-bar' }, this.loadingBar),
      this.loadingLabel,
    );

    // HUD
    this.hudMode = el('span', { class: 'qs-hud-mode' });
    this.hudChapter = el('span', { class: 'qs-hud-chapter' });
    this.soundBtn = iconButton('sound', t('hud.mute'), () => this.toggleMute());
    this.hud = el(
      'header',
      { class: 'qs-hud', attrs: { 'aria-label': t('app.title') } },
      el('div', { class: 'qs-hud-left' }, this.hudMode, this.hudChapter),
      el(
        'nav',
        { class: 'qs-hud-right', attrs: { 'aria-label': t('hud.menu') } },
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { showLabel: true, class: 'qs-hide-narrow' }),
        iconButton('timeline', t('hud.timeline'), () => this.openTimeline(), { showLabel: true, class: 'qs-hide-narrow' }),
        iconButton('pin', t('hud.places'), () => this.openPlaces(), { showLabel: true, class: 'qs-hide-narrow' }),
        this.soundBtn,
        iconButton('help', t('hud.help'), () => this.openHelp()),
        iconButton('menu', t('hud.menu'), () => this.actions.openPause(), { showLabel: true }),
      ),
    );

    // Narration card (guided) with the scene timeline.
    this.narrationCount = el('span', { class: 'qs-narr-count' });
    this.narrationTitle = el('h2', { class: 'qs-narr-title' });
    this.narrationText = el('p', { class: 'qs-narr-text' });
    this.narrationRefs = el('div', { class: 'qs-narr-refs', attrs: { 'aria-label': t('guided.references') } });
    this.narrationStatus = el('span', { class: 'qs-narr-status', attrs: { 'aria-live': 'polite' } });
    this.timeline = el('ol', { class: 'qs-timeline', attrs: { 'aria-label': t('guided.timelineLabel') } });
    this.chapters.forEach((ch, i) => {
      const fill = el('span', { class: 'qs-seg-fill' });
      this.timelineFills.push(fill);
      const title = getLocale().chapters[ch.id].title;
      this.timeline.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'qs-seg',
              attrs: { type: 'button', title: `${num(i + 1)}. ${title}`, 'aria-label': t('guided.goToScene', { n: i + 1, title }) },
              on: { click: () => this.actions.selectChapter(i) },
            },
            fill,
          ),
        ),
      );
    });
    this.prevBtn = iconButton('prev', t('guided.previous'), () => this.actions.guidedPrev());
    this.playBtn = iconButton('pause', t('guided.pause'), () => this.actions.guidedTogglePause());
    this.speedBtn = el('button', {
      class: 'qs-btn qs-speed',
      attrs: { type: 'button' },
      on: { click: () => this.cycleSpeed() },
    });
    this.nextBtn = iconButton('next', t('guided.next'), () => this.actions.guidedNext(), { class: 'qs-next' });
    this.collapseBtn = el('button', {
      class: 'qs-btn qs-icon-btn qs-collapse',
      text: '–',
      attrs: { type: 'button', 'aria-label': t('guided.hideText'), 'aria-expanded': 'true', title: t('guided.hideText') },
      on: {
        click: () => {
          const collapsed = this.narration.classList.toggle('qs-collapsed');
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
      { class: 'qs-narration', attrs: { 'aria-label': t('hud.guidedMode') } },
      el('div', { class: 'qs-narr-head' }, this.narrationCount, el('span', { class: 'qs-narr-head-end' }, this.narrationStatus, this.speedBtn)),
      this.narrationTitle,
      el('p', { class: 'qs-narr-speaker', text: t('guided.narrator') }),
      this.narrationText,
      this.narrationRefs,
      this.timeline,
      el(
        'div',
        { class: 'qs-narr-controls' },
        this.prevBtn,
        this.playBtn,
        iconButton('replay', t('guided.replay'), () => this.actions.guidedReplay()),
        this.nextBtn,
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { class: 'qs-show-narrow' }),
        el('span', { class: 'qs-spacer' }),
        this.collapseBtn,
        iconButton('walk', t('guided.exploreHere'), () => this.actions.exploreHere(), { showLabel: true }),
        iconButton('exit', t('guided.exit'), () => this.actions.exitGuided(), { class: 'qs-hide-narrow' }),
      ),
    );

    this.keyVerse = el('aside', { class: 'qs-keyverse', attrs: { 'aria-live': 'polite' } });

    // Free-mode tools
    this.travelBtn = el('button', { class: 'qs-btn qs-tool', attrs: { type: 'button' }, on: { click: () => this.actions.travel(this.location === 'sheba' ? 'court' : 'sheba') } });
    this.freeState = el('span', { class: 'qs-free-state', attrs: { 'aria-live': 'polite' } });
    this.freeTools = el(
      'div',
      { class: 'qs-free-tools' },
      this.freeState,
      this.travelBtn,
      iconButton('eye', t('free.viewpoints'), () => this.openViewpoints(), { showLabel: true, class: 'qs-tool' }),
      iconButton('throne', t('free.watchTransfer'), () => this.actions.watchTransfer(), { showLabel: true, class: 'qs-tool' }),
      iconButton('timeline', t('free.timeline'), () => this.openTimeline(), { showLabel: true, class: 'qs-tool' }),
      iconButton('compass', t('free.startGuided'), () => this.actions.selectChapter(0), { showLabel: true, class: 'qs-tool' }),
    );

    this.infoPanel = el('aside', { class: 'qs-info', attrs: { 'aria-live': 'polite', hidden: true } });
    this.hoverLabel = el('div', { class: 'qs-hover-label', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.toastEl = el('div', { class: 'qs-toast', attrs: { role: 'status', hidden: true } });
    this.cut = el('div', { class: 'qs-cut', attrs: { 'aria-hidden': 'true' } });
    this.modalLayer = el('div', { class: 'qs-modal-layer' });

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
    this.setFreeLocation('sheba');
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
    return this.modals.length > 0 || this._mode === 'loading' || this._mode === 'intro' || this._mode === 'error' || this._mode === 'text';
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
    return false;
  }

  private openModal(title: string, body: Node[], opts: { wide?: boolean; sticky?: boolean; onClose?: () => void; className?: string } = {}): HTMLElement {
    const titleId = `qs-dlg-${Math.random().toString(36).slice(2, 8)}`;
    const closeBtn = opts.sticky ? null : iconButton('close', t('common.close'), () => this.closeTopModal(), { class: 'qs-dialog-close' });
    const dialog = el(
      'div',
      {
        class: `qs-dialog ${opts.wide ? 'qs-dialog-wide' : ''} ${opts.className ?? ''}`.trim(),
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      },
      el('div', { class: 'qs-dialog-head' }, el('h2', { class: 'qs-dialog-title', text: title, attrs: { id: titleId } }), closeBtn),
      el('div', { class: 'qs-dialog-body' }, ...body),
    );
    const scrim = el('div', { class: 'qs-scrim' }, dialog);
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
      (f.find((x) => !x.classList.contains('qs-dialog-close')) ?? f[0] ?? dialog).focus();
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
    this.loading.classList.add('qs-fade-out');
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

  private notice(): HTMLElement {
    return el(
      'section',
      { class: 'qs-notice', attrs: { 'aria-label': t('intro.noticeTitle') } },
      el('h3', { text: t('intro.noticeTitle') }),
      el('p', { text: t('intro.notice1') }),
      el('p', { text: t('intro.notice2') }),
      el('p', {}, t('intro.notice3'), ' ', el('button', { class: 'qs-inline-link', text: t('pause.identity'), attrs: { type: 'button' }, on: { click: () => this.openIdentity() } })),
      el('p', { text: t('intro.notice4') }),
    );
  }

  showIntro(): void {
    this.closeAllModals();
    this.setMode('intro');
    const body = [
      this.languagePicker(),
      el('p', { class: 'qs-intro-sub', text: t('app.subtitle') }),
      el('p', { class: 'qs-intro-lead', text: t('intro.lead') }),
      el(
        'div',
        { class: 'qs-actions qs-intro-actions' },
        el(
          'button',
          { class: 'qs-btn qs-primary qs-big', attrs: { type: 'button' }, on: { click: () => this.actions.startGuided() } },
          el('span', { class: 'qs-big-label', text: t('intro.guided') }),
          el('span', { class: 'qs-big-hint', text: t('intro.guidedHint') }),
        ),
        el(
          'button',
          { class: 'qs-btn qs-big', attrs: { type: 'button' }, on: { click: () => this.actions.startFree() } },
          el('span', { class: 'qs-big-label', text: t('intro.free') }),
          el('span', { class: 'qs-big-hint', text: t('intro.freeHint') }),
        ),
      ),
      this.notice(),
      el(
        'div',
        { class: 'qs-actions qs-actions-secondary' },
        button(t('hud.timeline'), () => this.openTimeline()),
        button(t('text.open'), () => this.openTextVersion()),
        button(t('hud.help'), () => this.openHelp()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('pause.about'), () => this.openAbout()),
        el('a', { class: 'qs-btn qs-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
      el('p', { class: 'qs-small', text: `${t('intro.sound')} ${this.qualityLabel ? sep().trimStart() + t('intro.quality', { level: this.qualityLabel }) : ''}` }),
    ];
    this.openModal(t('app.title'), body, { sticky: true, wide: true, className: 'qs-intro' });
    this.actions.overlayChanged(true);
  }

  showError(kind: 'context-lost' | 'generic', detail?: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('error');
    const titleKey: UiKey = kind === 'context-lost' ? 'error.contextLostTitle' : 'error.genericTitle';
    const textKey: UiKey = kind === 'context-lost' ? 'error.contextLostText' : 'error.genericText';
    const body: Node[] = [el('p', { text: t(textKey) })];
    if (detail) body.push(el('p', { class: 'qs-small', text: detail }));
    body.push(
      el(
        'div',
        { class: 'qs-actions' },
        button(t('error.reload'), () => window.location.reload(), 'qs-primary'),
        button(t('text.title'), () => this.showTextFallback(detail ?? '')),
        el('a', { class: 'qs-btn', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
    );
    this.openModal(t(titleKey), body, { sticky: true });
  }

  /**
   * Fallback without WebGL: the whole account as readable text — every scene
   * with its narration and verses (Arabic and English), and the information
   * panels — using the same content as the 3D experience.
   */
  showTextFallback(reason: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('text');
    this.openTextVersion(reason, true);
  }

  /**
   * The account as text. Forced (sticky) when 3D is unavailable; otherwise a
   * normal dialog that can be opened from the intro or the menu.
   */
  openTextVersion(reason = '', forced = false): void {
    const scenes = el('ol', { class: 'qs-text-scenes' });
    this.chapters.forEach((ch, i) => {
      const text = getLocale().chapters[ch.id];
      const li = el(
        'li',
        { class: 'qs-text-scene' },
        el('h3', { text: `${t('text.scene', { n: i + 1 })} — ${text.title}` }),
        el('p', { class: 'qs-small', text: text.subtitle }),
        ...text.narration.map((line) => el('p', { text: line })),
      );
      li.appendChild(this.verseList(ch.refs));
      scenes.appendChild(li);
    });
    const places = el('ul', { class: 'qs-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      places.appendChild(
        el('li', {}, el('button', { class: 'qs-place', attrs: { type: 'button' }, on: { click: () => this.openInfo(h.id) } }, el('span', { class: 'qs-place-title', text: info.title }), el('span', { class: 'qs-place-sub', text: info.summary }))),
      );
    }
    this.openModal(
      t('app.title'),
      [
        el('p', { class: 'qs-intro-sub', text: t('app.subtitle') }),
        forced ? el('p', { class: 'qs-text-reason', text: reason === 'text-requested' ? t('text.requested') : t('text.reason') }) : null,
        forced && reason && reason !== 'text-requested' ? el('p', { class: 'qs-small', text: t('text.detail', { reason }) }) : null,
        this.notice(),
        el('h3', { text: t('text.title') }),
        scenes,
        el('h3', { text: t('text.places') }),
        places,
        this.attribution(),
        el('div', { class: 'qs-actions' }, el('a', { class: 'qs-btn qs-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } })),
      ].filter((n): n is HTMLElement => n !== null),
      { sticky: forced, wide: true, className: 'qs-textmode' },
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
          { class: 'qs-actions qs-actions-column' },
          button(t('complete.timeline'), () => this.openTimeline(), 'qs-primary'),
          button(t('complete.review'), () => this.openPassages()),
          button(t('complete.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          button(t('complete.free'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
          }),
          el('a', { class: 'qs-btn qs-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          { class: 'qs-actions qs-actions-column' },
          button(t('pause.resume'), () => this.closePause(), 'qs-primary'),
          guided
            ? button(t('pause.exitGuided'), () => {
                this.closeAllModals();
                this.actions.exitGuided();
              })
            : button(t('pause.startGuided'), () => {
                this.closeAllModals();
                this.actions.selectChapter(0);
              }),
          button(t('hud.timeline'), () => this.openTimeline()),
          button(t('hud.chapters'), () => this.openChapters()),
          button(t('verses.allPassages'), () => this.openPassages()),
          button(t('hud.places'), () => this.openPlaces()),
          button(t('hud.settings'), () => this.openSettings()),
          button(t('hud.help'), () => this.openHelp()),
          button(t('pause.about'), () => this.openAbout()),
          button(t('text.open'), () => this.openTextVersion()),
          button(t('pause.identity'), () => this.openIdentity()),
          button(t('pause.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          el('a', { class: 'qs-btn qs-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
        el('button', { class: 'qs-chip', text: formatRef(ref), attrs: { type: 'button', title: t('info.openVerses') }, on: { click: () => this.openVerses([ref]) } }),
      );
    }
    [...this.timeline.querySelectorAll('.qs-seg')].forEach((b, i) => {
      b.classList.toggle('qs-done', i < index);
      b.classList.toggle('qs-current', i === index);
      if (i === index) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    this.narrationIndex = null;
    setText(this.narrationText, '');
    this.lastGuided = '';
  }

  updateGuided(view: GuidedView): void {
    const key = `${view.chapterIndex}|${view.paused}|${view.chapterEnded}|${view.autoAdvanceIn === null ? 'n' : Math.ceil(view.autoAdvanceIn)}|${view.canPrev}|${view.canNext}`;
    this.timelineFills.forEach((f, i) => {
      const v = i < view.chapterIndex ? 1 : i === view.chapterIndex ? Math.max(0, Math.min(1, view.progress)) : 0;
      f.style.transform = `scaleX(${v})`;
    });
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
    this.narration.classList.toggle('qs-ended', view.chapterEnded);
  }

  showNarration(lineIndex: number | null): void {
    if (lineIndex === this.narrationIndex) return;
    this.narrationIndex = lineIndex;
    const ch = this.chapters[this.chapterIndex];
    const lines = getLocale().chapters[ch.id].narration;
    const text = lineIndex !== null && lineIndex >= 0 ? (lines[lineIndex] ?? '') : '';
    this.narrationText.classList.remove('qs-fade-in');
    void this.narrationText.offsetWidth;
    this.narrationText.classList.add('qs-fade-in');
    setText(this.narrationText, text);
    if (text) this.announce(text);
  }

  narrationLine(chapterIndex: number, lineIndex: number): string {
    const ch = this.chapters[chapterIndex];
    return getLocale().chapters[ch.id].narration[lineIndex] ?? '';
  }

  /** Prominent card with verses (Arabic + translation + reference); passages get a title and a note. */
  showKeyVerse(ref: VerseRef | null, passage?: PassageId): void {
    const key = ref ? `${ref}|${passage ?? ''}|${this.settings.showArabic}` : null;
    if (key === this.keyVerseKey) return;
    this.keyVerseKey = key;
    this.keyVerseArgs = { ref, passage };
    clear(this.keyVerse);
    if (!ref) {
      this.keyVerse.classList.remove('qs-visible');
      return;
    }
    const verses = getVerses(ref, getLocale().translationId);
    const card = el('div', { class: `qs-keyverse-card ${passage ? 'qs-passage' : ''} ${passage === 'letter' ? 'qs-parchment' : ''}`.trim() });
    if (passage) {
      const p = getLocale().passages[passage];
      card.appendChild(el('p', { class: 'qs-passage-title', text: p.title }));
      card.appendChild(el('p', { class: 'qs-passage-note', text: p.note }));
    }
    const scroll = el('div', { class: 'qs-keyverse-scroll' });
    verses.forEach((v, i) => {
      if (this.settings.showArabic) scroll.appendChild(el('p', { class: 'qs-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
      if (!sharesNextExplanation(verses, i)) scroll.appendChild(this.translationText(v.translation));
    });
    card.appendChild(scroll);
    card.appendChild(
      el(
        'p',
        { class: 'qs-keyverse-ref' },
        el('button', { class: 'qs-chip', text: formatRef(ref), attrs: { type: 'button' }, on: { click: () => this.openVerses([ref]) } }),
        el('span', { class: 'qs-small', text: t('keyverse.translation') }),
      ),
    );
    this.keyVerse.appendChild(card);
    this.keyVerse.classList.add('qs-visible');
  }

  // ------------------------------------------------------------------ info

  /** The body of an information panel: summary, role, classified statements, actions and the legend. */
  private infoNodes(id: HotspotId): Node[] {
    const info = getLocale().hotspots[id];
    const labels = getLocale().classifications;
    const statements = el('ul', { class: 'qs-statements' });
    for (const kind of CLASS_ORDER) {
      for (const s of info.statements.filter((x) => x.kind === kind)) {
        const li = el(
          'li',
          { class: `qs-statement qs-kind-${s.kind}` },
          el('span', { class: `qs-tag qs-tag-${s.kind}`, text: labels[s.kind].label }),
          el('span', { class: 'qs-statement-text', text: s.text }),
        );
        if (s.refs?.length) {
          const refs = el('span', { class: 'qs-statement-refs' });
          for (const r of s.refs) refs.appendChild(el('button', { class: 'qs-chip qs-chip-small', text: formatRef(r), attrs: { type: 'button' }, on: { click: () => this.openVerses([r]) } }));
          li.appendChild(refs);
        }
        statements.appendChild(li);
      }
    }
    const actions = el('div', { class: 'qs-actions qs-info-actions' });
    if (this._mode !== 'text') for (const a of info.actions ?? []) actions.appendChild(this.infoActionButton(a));
    if (info.refs.length) actions.appendChild(button(t('info.openVerses'), () => this.openVerses(info.refs), 'qs-small-btn'));
    return [
      el('p', { class: 'qs-info-summary', text: info.summary }),
      el('h3', { text: t('info.role') }),
      el('p', { text: info.role }),
      el('h3', { text: t('info.sources') }),
      statements,
      actions,
      this.legend(),
    ];
  }

  openInfo(id: HotspotId): void {
    const info = getLocale().hotspots[id];
    if (!info) return;
    // Over a dialog (intro, text version, menus) the panel opens as a dialog so it is not hidden behind it.
    if (this.modals.length) {
      this.openModal(info.title, this.infoNodes(id), { wide: true, className: 'qs-info-dialog' });
      return;
    }
    this.infoId = id;
    clear(this.infoPanel);
    append(
      this.infoPanel,
      el(
        'div',
        { class: 'qs-info-head' },
        el('h2', { class: 'qs-info-title', text: info.title }),
        iconButton('close', t('common.close'), () => this.closeInfo(), { class: 'qs-info-close' }),
      ),
      el('div', { class: 'qs-info-body' }, ...this.infoNodes(id)),
    );
    this.infoPanel.hidden = false;
    this.infoPanel.classList.add('qs-visible');
    this.announce(info.title);
  }

  private infoActionButton(a: InfoAction): HTMLButtonElement {
    switch (a) {
      case 'readReport':
        return button(t('info.readReport'), () => this.openVerses(['27:22-26'], getLocale().passages.report.title), 'qs-primary qs-small-btn');
      case 'readLetter':
        return button(t('info.readLetter'), () => this.openVerses(['27:29-31'], getLocale().passages.letter.title), 'qs-primary qs-small-btn');
      case 'readStatement':
        return button(t('info.readStatement'), () => this.openVerses(['27:44'], getLocale().passages.statement.title), 'qs-primary qs-small-btn');
      case 'watchTransfer':
        return button(
          t('info.watchTransfer'),
          () => {
            this.closeInfo();
            this.actions.watchTransfer();
          },
          'qs-primary qs-small-btn',
        );
      case 'glassReading': {
        const b = button(this.glassReading ? t('info.glassOff') : t('info.glassOn'), () => this.actions.setGlassReading(!this.glassReading), 'qs-primary qs-small-btn qs-glass-toggle');
        return b;
      }
    }
  }

  closeInfo(): void {
    this.infoId = null;
    this.infoPanel.classList.remove('qs-visible');
    this.infoPanel.hidden = true;
  }

  private legend(): HTMLElement {
    const labels = getLocale().classifications;
    return el(
      'details',
      { class: 'qs-legend' },
      el('summary', { text: t('info.legend') }),
      el('ul', {}, ...CLASS_ORDER.map((k) => el('li', {}, el('span', { class: `qs-tag qs-tag-${k}`, text: labels[k].label }), el('span', { text: ` ${labels[k].description}` })))),
    );
  }

  // ------------------------------------------------------------------ verses

  private verseList(refs: VerseRef[]): HTMLElement {
    const list = el('div', { class: 'qs-verses' });
    for (const ref of refs) {
      const group = el('section', { class: 'qs-verse-group' }, el('h3', { class: 'qs-verse-group-title', text: formatRef(ref) }));
      const verses = getVerses(ref, getLocale().translationId);
      verses.forEach((v, i) => {
        group.appendChild(
          el(
            'article',
            { class: 'qs-verse' },
            el('p', { class: 'qs-verse-key', text: t('verses.ayah', { key: verseLabel(v) }) }),
            el('p', { class: 'qs-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
            sharesNextExplanation(verses, i) ? null : this.translationText(v.translation),
          ),
        );
      });
      list.appendChild(group);
    }
    return list;
  }

  /**
   * The translation of a verse in its own language and direction. In Arabic the
   * text is an explanation (al-Tafsir al-Muyassar), so it is labelled as tafsir.
   */
  private translationText(text: string): HTMLElement {
    const meta = translationMeta(getLocale().translationId);
    const lang = meta.language ?? 'en';
    const dir = lang === 'ckb' || lang === 'ar' ? 'rtl' : 'ltr';
    if (meta.kind !== 'tafsir') return el('p', { class: 'qs-translation', text, attrs: { lang, dir } });
    return el(
      'p',
      { class: 'qs-translation qs-tafsir', attrs: { lang, dir } },
      el('span', { class: 'qs-tafsir-label', text: t('verses.tafsirLabel') }),
      ' ',
      text,
    );
  }

  /** Language buttons; choosing one saves the choice and reloads the page. */
  private languagePicker(): HTMLElement {
    const current = getLocale().code;
    return el(
      'div',
      { class: 'qs-lang', attrs: { role: 'group', 'aria-label': t('settings.language') } },
      ...LANGUAGES.map((l) =>
        el('button', {
          class: `qs-btn qs-lang-btn${l.code === current ? ' qs-active' : ''}`,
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
      { class: 'qs-attribution' },
      el('p', {}, t('verses.arabicSource'), ' ', el('a', { text: 'tanzil.net', attrs: { href: arabicMeta.sourceUrl, target: '_blank', rel: 'noopener noreferrer' } })),
      el('p', { text: t('verses.translationSource') }),
      el('p', { class: 'qs-small', text: `${arabicMeta.title} ${arabicMeta.version ?? ''}${sep()}${translationMeta(getLocale().translationId).translator ?? ''}` }),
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
    const tabs = el('div', { class: 'qs-tabs', attrs: { role: 'tablist' } });
    const panel = el('div', { class: 'qs-tab-panel', attrs: { role: 'tabpanel' } });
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
          class: 'qs-tab',
          text: formatRef(r.from === r.to ? `${r.surah}:${r.from}` : `${r.surah}:${r.from}-${r.to}`),
          attrs: { type: 'button', role: 'tab', 'aria-selected': 'false' },
          on: { click: () => select(i) },
        }),
      );
    });
    this.openModal(t('verses.passagesTitle'), [tabs, panel, this.attribution()], { wide: true });
    select(Math.max(0, ranges.findIndex((r) => r.surah === 27)));
  }

  // ------------------------------------------------------------------ lists

  openChapters(): void {
    const list = el('ol', { class: 'qs-chapter-list' });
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
              class: `qs-chapter ${current ? 'qs-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
              },
            },
            el('span', { class: 'qs-chapter-num', text: num(i + 1) }),
            el(
              'span',
              { class: 'qs-chapter-text' },
              el('span', { class: 'qs-chapter-title', text: text.title }),
              el('span', { class: 'qs-chapter-sub', text: `${text.subtitle}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            ),
          ),
        ),
      );
    });
    this.openModal(t('chapters.title'), [list], { wide: true });
  }

  /** The timeline: every scene in order, to watch (guided) or to explore at that moment. */
  openTimeline(): void {
    if (this._mode === 'text') return;
    const list = el('ol', { class: 'qs-timeline-list' });
    const locs = getLocale().locations;
    this.chapters.forEach((ch, i) => {
      const text = getLocale().chapters[ch.id];
      const current = this._mode === 'guided' && i === this.chapterIndex;
      list.appendChild(
        el(
          'li',
          { class: `qs-tl-item ${current ? 'qs-current' : ''}`.trim() },
          el('span', { class: 'qs-tl-dot', text: num(i + 1), attrs: { 'aria-hidden': 'true' } }),
          el(
            'div',
            { class: 'qs-tl-body' },
            el('span', { class: 'qs-chapter-title', text: text.title }),
            el('span', { class: 'qs-chapter-sub', text: `${text.subtitle}${sep()}${locs[ch.location]}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            el(
              'span',
              { class: 'qs-tl-actions' },
              button(
                t('timeline.watch'),
                () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
                'qs-small-btn qs-primary',
              ),
              button(
                t('timeline.explore'),
                () => {
                  this.closeAllModals();
                  this.actions.exploreChapter(i);
                },
                'qs-small-btn',
              ),
            ),
          ),
        ),
      );
    });
    this.openModal(t('timeline.title'), [el('p', { class: 'qs-small', text: t('timeline.intro') }), list], { wide: true });
  }

  openPlaces(): void {
    const list = el('ul', { class: 'qs-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'qs-place',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.openHotspot(h.id);
                },
              },
            },
            el('span', { class: 'qs-place-title', text: info.title }),
            el('span', { class: 'qs-place-sub', text: info.summary }),
          ),
        ),
      );
    }
    this.openModal(t('places.title'), [el('p', { class: 'qs-small', text: t('places.hint') }), list], { wide: true });
  }

  private openViewpoints(): void {
    const names = getLocale().viewpoints;
    const locs = getLocale().locations;
    const body: Node[] = [];
    for (const loc of ['sheba', 'court'] as LocationId[]) {
      const list = el('div', { class: 'qs-actions qs-actions-column' });
      for (const v of this.viewpoints.filter((x) => x.location === loc)) {
        list.appendChild(
          button(names[v.id], () => {
            this.closeAllModals();
            this.actions.goToViewpoint(v.id);
          }),
        );
      }
      body.push(el('h3', { text: locs[loc] }), list);
    }
    this.openModal(t('free.viewpoints'), body);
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
      const id = `qs-set-${String(key)}`;
      const input = el('input', { attrs: { type: 'checkbox', id }, on: { change: () => commit({ [key]: input.checked } as Partial<Settings>) } });
      input.checked = Boolean(s[key]);
      return el('div', { class: 'qs-field qs-field-check' }, input, el('label', { text: label, attrs: { for: id } }));
    };
    const range = (key: keyof Settings, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const id = `qs-set-${String(key)}`;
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
      return el('div', { class: 'qs-field qs-field-range' }, el('label', { text: label, attrs: { for: id } }), input, out);
    };
    const pct = (v: number) => num(`${Math.round(v * 100)}%`);
    const qualityId = 'qs-set-quality';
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
          { class: 'qs-fieldset' },
          el('legend', { text: t('settings.graphics') }),
          el('div', { class: 'qs-field' }, el('label', { text: t('settings.quality'), attrs: { for: qualityId } }), quality),
          range('resolutionScale', t('settings.resolution'), 0.5, 1, 0.05, pct),
          check('adaptiveResolution', t('settings.adaptive')),
          check('shadows', t('settings.shadows')),
          el('p', { class: 'qs-small', text: t('settings.qualityNote') }),
        ),
        el(
          'fieldset',
          { class: 'qs-fieldset' },
          el('legend', { text: t('settings.sound') }),
          range('masterVolume', t('settings.master'), 0, 1, 0.05, pct),
          range('ambienceVolume', t('settings.ambience'), 0, 1, 0.05, pct),
          range('effectsVolume', t('settings.effects'), 0, 1, 0.05, pct),
          check('muted', t('settings.muted')),
        ),
        el(
          'fieldset',
          { class: 'qs-fieldset' },
          el('legend', { text: t('settings.accessibility') }),
          check('reducedMotion', t('settings.reducedMotion')),
          check('largeText', t('settings.largeText')),
          check('showArabic', t('settings.showArabic')),
          check('narrationVoice', t('settings.narrationVoice')),
          check('autoAdvance', t('settings.autoAdvance')),
        ),
        el(
          'fieldset',
          { class: 'qs-fieldset' },
          el('legend', { text: t('settings.controls') }),
          range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, (v) => num(`${v.toFixed(1)}×`)),
          range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, (v) => num(`${v.toFixed(1)}×`)),
          check('reverseDrag', controls.reverseDrag),
        ),
        el(
          'fieldset',
          { class: 'qs-fieldset' },
          el('legend', { text: t('settings.language') }),
          this.languagePicker(),
          el('p', { class: 'qs-small', text: t('settings.languageNote') }),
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
        el('ul', { class: 'qs-help-list' }, ...controls.desktop.map(item), item(t('help.desktop.inspect'))),
        el('h3', { text: t('help.touch') }),
        el('ul', { class: 'qs-help-list' }, ...controls.touch.map(item), item(t('help.touch.inspect'))),
        el('h3', { text: t('help.keys') }),
        el('p', { text: t('help.keys.list') }),
        el('p', { text: t('help.guided') }),
        el('p', { class: 'qs-small', text: t('help.respect') }),
      ],
      { wide: true },
    );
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
          { class: 'qs-help-list' },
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
        el('h3', { text: t('about.identity') }),
        el('p', { text: t('about.identityText') }),
        button(t('pause.identity'), () => this.openIdentity()),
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

  /** The note on the Queen's name and the historical Sheba (a panel without a 3D marker). */
  openIdentity(): void {
    this.openInfo('identity');
  }

  // ------------------------------------------------------------------ free mode

  setFreeLocation(location: LocationId): void {
    this.location = location;
    clear(this.travelBtn);
    this.travelBtn.appendChild(icon('travel'));
    this.travelBtn.appendChild(el('span', { class: 'qs-btn-label', text: location === 'sheba' ? t('free.travelCourt') : t('free.travelSheba') }));
    const label = location === 'sheba' ? t('free.travelCourt') : t('free.travelSheba');
    this.travelBtn.setAttribute('aria-label', label);
    this.travelBtn.title = label;
    setText(this.freeState, location === 'sheba' ? t('free.inSheba') : t('free.inCourt'));
  }

  setGlassReading(on: boolean): void {
    this.glassReading = on;
    const b = this.infoPanel.querySelector('.qs-glass-toggle');
    if (b) b.textContent = on ? t('info.glassOff') : t('info.glassOn');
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
    this.root.classList.toggle('qs-touch', active);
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
    this.speedBtn.classList.toggle('qs-speed-fast', speed !== 1);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.updateSpeedButton();
    this.root.classList.toggle('qs-large-text', s.largeText);
    this.root.classList.toggle('qs-reduced-motion', s.reducedMotion);
    clear(this.soundBtn);
    this.soundBtn.appendChild(icon(s.muted ? 'mute' : 'sound'));
    const label = s.muted ? t('hud.unmute') : t('hud.mute');
    this.soundBtn.setAttribute('aria-label', label);
    this.soundBtn.title = label;
    const { ref, passage } = this.keyVerseArgs;
    this.keyVerseKey = null;
    this.showKeyVerse(ref, passage);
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
    this.toastEl.classList.add('qs-visible');
    this.announce(message);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('qs-visible');
      window.setTimeout(() => (this.toastEl.hidden = true), 300);
    }, 3600);
  }

  flashCut(): void {
    if (this.settings.reducedMotion) return;
    this.cut.classList.remove('qs-cut-play');
    void this.cut.offsetWidth;
    this.cut.classList.add('qs-cut-play');
  }

  refreshText(): void {
    this.updateSpeedButton();
    if (this._mode === 'guided') this.setChapter(this.chapterIndex);
    if (this.infoId) this.openInfo(this.infoId);
    this.setFreeLocation(this.location);
  }

  dispose(): void {
    for (const fn of this.listeners) fn();
    window.clearTimeout(this.toastTimer);
    clear(this.root);
  }
}
