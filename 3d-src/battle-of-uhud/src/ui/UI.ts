import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import './ui.css';
import { getLocale, joinList, num, sep, t } from '../content/i18n';
import { chooseLanguage, LANGUAGES } from '../content/locales';
import type { UiKey } from '../content/locales/en/ui';
import { arabicMeta, formatRef, getVerses, quranComUrl, sharesNextExplanation, translationMeta, verseLabel } from '../content/quran/quran';
import { SOURCES, type SourceKind, getSource, sourceText } from '../content/sources';
import type { GuidedView, IUI, UIActions, UIMode, UIOptions } from '../core/modules';
import type { ChapterDefinition, Classification, FreeSceneId, HotspotDefinition, HotspotId, Settings, SourceId, VerseRef, ViewpointId } from '../core/types';
import { append, button, clear, el, focusables, icon, iconButton, setText } from './dom';
import { PLAYBACK_SPEEDS } from '../app/settings';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

interface ModalEntry {
  node: HTMLElement;
  restoreFocus: Element | null;
  onClose?: () => void;
  sticky?: boolean;
}

const CLASS_ORDER: Classification[] = ['quran', 'history', 'interpretation', 'artistic'];
const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' } as const;

/**
 * The HTML overlay: screens, HUD, narration, verse cards, information panels
 * and dialogs. Built with safe DOM APIs only; all text comes from the locale
 * bundle, the bibliography and the bundled Quran data.
 */
export class UI implements IUI {
  private readonly root: HTMLElement;
  private readonly actions: UIActions;
  private settings: Settings;
  private readonly chapters: readonly ChapterDefinition[];
  private readonly viewpoints: readonly ViewpointId[];
  private readonly hotspots: readonly HotspotDefinition[];
  private readonly scenes: readonly FreeSceneId[];
  private readonly websiteUrl: string;
  private _mode: UIMode = 'loading';
  private touch: boolean;
  private chapterIndex = 0;
  private narrationIndex: number | null = null;
  private keyVerseRef: VerseRef | null = null;
  private scene: FreeSceneId = 'before';
  private infoId: HotspotId | null = null;
  private readonly modals: ModalEntry[] = [];
  private lastGuided = '';
  private pointer = { x: 0, y: 0 };
  private toastTimer = 0;
  private readonly listeners: Array<() => void> = [];
  private qualityLabel = '';
  private menPerFigure = 5;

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
  private readonly narrationKind: HTMLElement;
  private readonly narrationText: HTMLElement;
  private readonly narrationSources: HTMLElement;
  private readonly narrationRefs: HTMLElement;
  private readonly narrationProgress: HTMLElement;
  private readonly narrationStatus: HTMLElement;
  private readonly narrationNote: HTMLElement;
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
    this.scenes = opts.scenes;
    this.websiteUrl = opts.websiteUrl;
    this.touch = opts.isTouch;
    this.root.classList.add('uh-ui');
    this.root.setAttribute('lang', getLocale().code);
    this.root.setAttribute('dir', getLocale().dir);

    this.live = el('div', { class: 'uh-sr-only', attrs: { 'aria-live': 'polite', role: 'status' } });

    // Loading
    this.loadingBar = el('div', { class: 'uh-loading-bar-fill' });
    this.loadingLabel = el('p', { class: 'uh-loading-label', text: t('loading.title') });
    this.loading = el(
      'div',
      { class: 'uh-loading', attrs: { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': t('loading.title') } },
      el('h1', { class: 'uh-title', text: t('app.title') }),
      el('p', { class: 'uh-loading-sub', text: t('app.subtitle') }),
      el('div', { class: 'uh-loading-bar' }, this.loadingBar),
      this.loadingLabel,
    );

    // HUD
    this.hudMode = el('span', { class: 'uh-hud-mode' });
    this.hudChapter = el('span', { class: 'uh-hud-chapter' });
    this.soundBtn = iconButton('sound', t('hud.mute'), () => this.toggleMute());
    this.hud = el(
      'header',
      { class: 'uh-hud', attrs: { 'aria-label': t('app.title') } },
      el('div', { class: 'uh-hud-left' }, this.hudMode, this.hudChapter),
      el(
        'nav',
        { class: 'uh-hud-right', attrs: { 'aria-label': t('hud.menu') } },
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { showLabel: true, class: 'uh-hide-narrow' }),
        iconButton('list', t('hud.chapters'), () => this.openChapters(), { showLabel: true, class: 'uh-hide-narrow' }),
        iconButton('pin', t('hud.places'), () => this.openPlaces(), { showLabel: true, class: 'uh-hide-narrow' }),
        iconButton('info', t('hud.sources'), () => this.openSources(), { showLabel: true, class: 'uh-hide-narrow' }),
        this.soundBtn,
        iconButton('help', t('hud.help'), () => this.openHelp()),
        iconButton('menu', t('hud.menu'), () => this.actions.openPause(), { showLabel: true }),
      ),
    );

    // Narration card (guided)
    this.narrationCount = el('span', { class: 'uh-narr-count' });
    this.narrationTitle = el('h2', { class: 'uh-narr-title' });
    this.narrationKind = el('span', { class: 'uh-tag' });
    this.narrationText = el('p', { class: 'uh-narr-text' });
    this.narrationSources = el('div', { class: 'uh-narr-sources' });
    this.narrationRefs = el('div', { class: 'uh-narr-refs', attrs: { 'aria-label': t('guided.references') } });
    this.narrationProgress = el('div', { class: 'uh-progress-fill' });
    this.narrationStatus = el('span', { class: 'uh-narr-status', attrs: { 'aria-live': 'polite' } });
    this.narrationNote = el('p', { class: 'uh-narr-note' });
    this.prevBtn = iconButton('prev', t('guided.previous'), () => this.actions.guidedPrev(), { class: 'uh-prev' });
    this.playBtn = iconButton('pause', t('guided.pause'), () => this.actions.guidedTogglePause());
    this.speedBtn = el('button', {
      class: 'uh-btn uh-speed',
      attrs: { type: 'button' },
      on: { click: () => this.cycleSpeed() },
    });
    this.nextBtn = iconButton('next', t('guided.next'), () => this.actions.guidedNext(), { class: 'uh-next' });
    this.collapseBtn = el('button', {
      class: 'uh-btn uh-icon-btn uh-collapse',
      text: '–',
      attrs: { type: 'button', 'aria-label': t('guided.hideText'), 'aria-expanded': 'true', title: t('guided.hideText') },
      on: {
        click: () => {
          const collapsed = this.narration.classList.toggle('uh-collapsed');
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
      { class: 'uh-narration', attrs: { 'aria-label': t('hud.guidedMode') } },
      el('div', { class: 'uh-narr-head' }, this.narrationCount, el('span', { class: 'uh-narr-head-end' }, this.narrationStatus, this.speedBtn)),
      this.narrationTitle,
      el('div', { class: 'uh-narr-kind' }, this.narrationKind),
      this.narrationText,
      this.narrationSources,
      this.narrationRefs,
      el('div', { class: 'uh-progress', attrs: { 'aria-hidden': 'true' } }, this.narrationProgress),
      el(
        'div',
        { class: 'uh-narr-controls' },
        this.prevBtn,
        this.playBtn,
        iconButton('replay', t('guided.replay'), () => this.actions.guidedReplay()),
        this.nextBtn,
        iconButton('book', t('hud.verses'), () => this.openVersesForContext(), { class: 'uh-show-narrow' }),
        el('span', { class: 'uh-spacer' }),
        this.collapseBtn,
        iconButton('walk', t('guided.exploreHere'), () => this.actions.exploreHere(), { showLabel: true }),
        iconButton('exit', t('guided.exit'), () => this.actions.exitGuided(), { class: 'uh-hide-narrow' }),
      ),
      this.narrationNote,
    );

    this.keyVerse = el('aside', { class: 'uh-keyverse', attrs: { 'aria-live': 'polite' } });

    // Free-mode tools
    this.freeState = el('span', { class: 'uh-free-state', attrs: { 'aria-live': 'polite' } });
    this.freeTools = el(
      'div',
      { class: 'uh-free-tools' },
      this.freeState,
      iconButton('layers', t('free.scenes'), () => this.openScenes(), { showLabel: true, class: 'uh-tool' }),
      iconButton('eye', t('free.viewpoints'), () => this.openViewpoints(), { showLabel: true, class: 'uh-tool' }),
      iconButton('compass', t('free.startGuided'), () => this.openChapters(), { showLabel: true, class: 'uh-tool' }),
    );

    this.infoPanel = el('aside', { class: 'uh-info', attrs: { 'aria-live': 'polite', hidden: true } });
    this.hoverLabel = el('div', { class: 'uh-hover-label', attrs: { 'aria-hidden': 'true', hidden: true } });
    this.toastEl = el('div', { class: 'uh-toast', attrs: { role: 'status', hidden: true } });
    this.modalLayer = el('div', { class: 'uh-modal-layer' });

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
    this.setFreeScene('before');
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

  /** How many people one silhouette stands for (shown in the narration card). */
  setMenPerFigure(n: number): void {
    this.menPerFigure = n;
    setText(this.narrationNote, t('guided.figures', { n }));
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
    const titleId = `uh-dlg-${Math.random().toString(36).slice(2, 8)}`;
    const closeBtn = opts.sticky ? null : iconButton('close', t('common.close'), () => this.closeTopModal(), { class: 'uh-dialog-close' });
    const dialog = el(
      'div',
      {
        class: `uh-dialog ${opts.wide ? 'uh-dialog-wide' : ''} ${opts.className ?? ''}`.trim(),
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      },
      el('div', { class: 'uh-dialog-head' }, el('h2', { class: 'uh-dialog-title', text: title, attrs: { id: titleId } }), closeBtn),
      el('div', { class: 'uh-dialog-body' }, ...body),
    );
    const scrim = el('div', { class: 'uh-scrim' }, dialog);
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
      (f.find((x) => !x.classList.contains('uh-dialog-close')) ?? f[0] ?? dialog).focus();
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

  /** A chip that opens a verse reference in the reader. */
  private refChip(ref: VerseRef, small = false): HTMLButtonElement {
    return el('button', {
      class: `uh-chip ${small ? 'uh-chip-small' : ''}`.trim(),
      text: formatRef(ref),
      attrs: { type: 'button', title: t('info.openVerses') },
      on: { click: () => this.openVerses([ref]) },
    });
  }

  /** A chip that opens a source's citation. */
  private sourceChip(id: SourceId): HTMLButtonElement | null {
    const s = getSource(id);
    if (!s) return null;
    const text = sourceText(s);
    return el('button', {
      class: 'uh-chip uh-chip-small uh-chip-source',
      text: text.short,
      attrs: { type: 'button', title: text.citation },
      on: { click: () => this.openSource(id) },
    });
  }

  private tag(kind: Classification): HTMLElement {
    return el('span', { class: `uh-tag uh-tag-${kind}`, text: getLocale().classifications[kind].label });
  }

  // ------------------------------------------------------------------ modes

  setLoading(progress: number, label: string): void {
    const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
    this.loadingBar.style.width = `${pct}%`;
    this.loading.setAttribute('aria-valuenow', String(pct));
    setText(this.loadingLabel, label);
  }

  hideLoading(): void {
    this.loading.classList.add('uh-fade-out');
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
      el('p', { class: 'uh-intro-sub', text: t('app.subtitle') }),
      el('p', { class: 'uh-intro-lead', text: t('intro.lead') }),
      el(
        'div',
        { class: 'uh-actions uh-intro-actions' },
        el(
          'button',
          { class: 'uh-btn uh-primary uh-big', attrs: { type: 'button' }, on: { click: () => this.actions.startGuided() } },
          el('span', { class: 'uh-big-label', text: t('intro.guided') }),
          el('span', { class: 'uh-big-hint', text: t('intro.guidedHint') }),
        ),
        el(
          'button',
          { class: 'uh-btn uh-big', attrs: { type: 'button' }, on: { click: () => this.actions.startFree() } },
          el('span', { class: 'uh-big-label', text: t('intro.free') }),
          el('span', { class: 'uh-big-hint', text: t('intro.freeHint') }),
        ),
      ),
      el(
        'section',
        { class: 'uh-notice', attrs: { 'aria-label': t('intro.noticeTitle') } },
        el('h3', { text: t('intro.noticeTitle') }),
        el('p', { text: t('intro.notice1') }),
        el('p', {}, t('intro.notice2'), ' ', el('button', { class: 'uh-inline-link', text: t('intro.depiction'), attrs: { type: 'button' }, on: { click: () => this.openDepiction() } })),
        el('p', { text: t('intro.notice3') }),
        el('p', { text: t('intro.notice4') }),
      ),
      el(
        'div',
        { class: 'uh-actions uh-actions-secondary' },
        button(t('hud.help'), () => this.openHelp()),
        button(t('hud.settings'), () => this.openSettings()),
        button(t('hud.sources'), () => this.openSources()),
        button(t('pause.about'), () => this.openAbout()),
        el('a', { class: 'uh-btn uh-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
      ),
      el('p', { class: 'uh-small', text: `${t('intro.sound')} ${this.qualityLabel ? sep().trimStart() + t('intro.quality', { level: this.qualityLabel }) : ''}` }),
    ];
    this.openModal(t('app.title'), body, { sticky: true, wide: true, className: 'uh-intro' });
    this.actions.overlayChanged(true);
  }

  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void {
    this.closeAllModals();
    this.loading.hidden = true;
    this.setMode('error');
    const titleKey: UiKey = kind === 'webgl' ? 'error.webglTitle' : kind === 'context-lost' ? 'error.contextLostTitle' : 'error.genericTitle';
    const textKey: UiKey = kind === 'webgl' ? 'error.webglText' : kind === 'context-lost' ? 'error.contextLostText' : 'error.genericText';
    const body: Node[] = [el('p', { text: t(textKey) })];
    if (detail) body.push(el('p', { class: 'uh-small', text: detail }));
    body.push(
      el(
        'div',
        { class: 'uh-actions' },
        kind !== 'webgl' ? button(t('error.reload'), () => window.location.reload(), 'uh-primary') : null,
        el('a', { class: 'uh-btn', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          { class: 'uh-actions uh-actions-column' },
          button(t('complete.review'), () => this.openPassages(), 'uh-primary'),
          button(t('complete.chapters'), () => this.openChapters()),
          button(t('complete.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          button(t('complete.free'), () => {
            this.closeAllModals();
            this.actions.exploreHere();
          }),
          el('a', { class: 'uh-btn uh-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
          { class: 'uh-actions uh-actions-column' },
          button(t('pause.resume'), () => this.closePause(), 'uh-primary'),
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
          button(t('hud.sources'), () => this.openSources()),
          button(t('hud.settings'), () => this.openSettings()),
          button(t('hud.help'), () => this.openHelp()),
          button(t('pause.about'), () => this.openAbout()),
          button(t('pause.restart'), () => {
            this.closeAllModals();
            this.actions.restart();
          }),
          el('a', { class: 'uh-btn uh-link', text: t('common.returnToWebsite'), attrs: { href: this.websiteUrl } }),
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
    for (const ref of ch.refs) this.narrationRefs.appendChild(this.refChip(ref));
    this.narrationIndex = null;
    setText(this.narrationText, '');
    clear(this.narrationSources);
    this.narrationKind.hidden = true;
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
    this.narration.classList.toggle('uh-ended', view.chapterEnded);
  }

  showNarration(lineIndex: number | null): void {
    if (lineIndex === this.narrationIndex) return;
    this.narrationIndex = lineIndex;
    const ch = this.chapters[this.chapterIndex];
    const lines = getLocale().chapters[ch.id].narration;
    const line = lineIndex !== null && lineIndex >= 0 ? lines[lineIndex] : undefined;
    this.narrationText.classList.remove('uh-fade-in');
    void this.narrationText.offsetWidth;
    this.narrationText.classList.add('uh-fade-in');
    setText(this.narrationText, line?.text ?? '');
    clear(this.narrationSources);
    if (line) {
      this.narrationKind.hidden = false;
      this.narrationKind.className = `uh-tag uh-tag-${line.kind}`;
      setText(this.narrationKind, getLocale().classifications[line.kind].label);
      for (const s of line.sources ?? []) {
        const chip = this.sourceChip(s);
        if (chip) this.narrationSources.appendChild(chip);
      }
      this.announce(`${getLocale().classifications[line.kind].label}: ${line.text}`);
    } else {
      this.narrationKind.hidden = true;
    }
  }

  narrationLine(chapterIndex: number, lineIndex: number): string {
    const ch = this.chapters[chapterIndex];
    return getLocale().chapters[ch.id].narration[lineIndex]?.text ?? '';
  }

  showKeyVerse(ref: VerseRef | null): void {
    if (ref === this.keyVerseRef) return;
    this.keyVerseRef = ref;
    clear(this.keyVerse);
    if (!ref) {
      this.keyVerse.classList.remove('uh-visible');
      return;
    }
    const verses = getVerses(ref, getLocale().translationId);
    const card = el('div', { class: 'uh-keyverse-card' });
    card.appendChild(el('p', { class: 'uh-keyverse-label' }, this.tag('quran')));
    verses.forEach((v, i) => {
      if (this.settings.showArabic) card.appendChild(el('p', { class: 'uh-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }));
      if (!sharesNextExplanation(verses, i)) card.appendChild(this.translationText(v.translation));
    });
    card.appendChild(
      el(
        'p',
        { class: 'uh-keyverse-ref' },
        this.refChip(ref),
        el('a', { class: 'uh-ext', text: `${t('verses.onQuranCom')} ↗`, attrs: { href: quranComUrl(ref), title: t('verses.onQuranComTitle'), ...EXTERNAL } }),
        el('span', { class: 'uh-small', text: t('keyverse.translation') }),
      ),
    );
    this.keyVerse.appendChild(card);
    this.keyVerse.classList.add('uh-visible');
  }

  // ------------------------------------------------------------------ info

  openInfo(id: HotspotId): void {
    const info = getLocale().hotspots[id];
    if (!info) return;
    this.infoId = id;
    clear(this.infoPanel);
    const statements = el('ul', { class: 'uh-statements' });
    for (const kind of CLASS_ORDER) {
      for (const s of info.statements.filter((x) => x.kind === kind)) {
        const li = el('li', { class: `uh-statement uh-kind-${s.kind}` }, this.tag(s.kind), el('span', { class: 'uh-statement-text', text: s.text }));
        if (s.refs?.length || s.sources?.length) {
          const refs = el('span', { class: 'uh-statement-refs' });
          for (const r of s.refs ?? []) refs.appendChild(this.refChip(r, true));
          for (const src of s.sources ?? []) {
            const chip = this.sourceChip(src);
            if (chip) refs.appendChild(chip);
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
        { class: 'uh-info-head' },
        el('h2', { class: 'uh-info-title', text: info.title }),
        iconButton('close', t('common.close'), () => this.closeInfo(), { class: 'uh-info-close' }),
      ),
      el(
        'div',
        { class: 'uh-info-body' },
        el('p', { class: 'uh-info-summary', text: info.summary }),
        el('h3', { text: t('info.role') }),
        el('p', { text: info.role }),
        el('h3', { text: t('info.sources') }),
        statements,
        info.refs.length ? button(t('info.openVerses'), () => this.openVerses(info.refs), 'uh-primary uh-small-btn') : null,
        this.legend(),
      ),
    );
    this.infoPanel.hidden = false;
    this.infoPanel.classList.add('uh-visible');
    this.announce(info.title);
  }

  closeInfo(): void {
    this.infoId = null;
    this.infoPanel.classList.remove('uh-visible');
    this.infoPanel.hidden = true;
  }

  private legend(): HTMLElement {
    const labels = getLocale().classifications;
    return el(
      'details',
      { class: 'uh-legend' },
      el('summary', { text: t('info.legend') }),
      el('ul', {}, ...CLASS_ORDER.map((k) => el('li', {}, this.tag(k), el('span', { text: ` ${labels[k].description}` })))),
    );
  }

  // ------------------------------------------------------------------ verses & sources

  private verseList(refs: VerseRef[]): HTMLElement {
    const list = el('div', { class: 'uh-verses' });
    for (const ref of refs) {
      const group = el('section', { class: 'uh-verse-group' }, el('h3', { class: 'uh-verse-group-title', text: formatRef(ref) }));
      const verses = getVerses(ref, getLocale().translationId);
      verses.forEach((v, i) => {
        group.appendChild(
          el(
            'article',
            { class: 'uh-verse', attrs: { id: `uh-verse-${v.surah}-${v.ayah}` } },
            el(
              'p',
              { class: 'uh-verse-key' },
              el('span', { text: t('verses.ayah', { key: verseLabel(v) }) }),
              el('a', { class: 'uh-ext', text: `${t('verses.onQuranCom')} ↗`, attrs: { href: quranComUrl(v.key), title: t('verses.onQuranComTitle'), ...EXTERNAL } }),
            ),
            el('p', { class: 'uh-arabic', text: v.arabic, attrs: { lang: 'ar', dir: 'rtl' } }),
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
    if (meta.kind !== 'tafsir') return el('p', { class: 'uh-translation', text, attrs: { lang, dir } });
    return el(
      'p',
      { class: 'uh-translation uh-tafsir', attrs: { lang, dir } },
      el('span', { class: 'uh-tafsir-label', text: t('verses.tafsirLabel') }),
      ' ',
      text,
    );
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const current = getLocale().code;
    return el(
      'div',
      { class: 'uh-lang', attrs: { role: 'group', 'aria-label': t('settings.language') } },
      ...LANGUAGES.map((l) =>
        el('button', {
          class: `uh-btn uh-lang-btn${l.code === current ? ' uh-active' : ''}`,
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
      { class: 'uh-attribution' },
      el('p', {}, t('verses.arabicSource'), ' ', el('a', { text: 'tanzil.net', attrs: { href: arabicMeta.sourceUrl, ...EXTERNAL } })),
      el('p', { text: t('verses.translationSource') }),
      el('p', { class: 'uh-small', text: `${arabicMeta.title} ${arabicMeta.version ?? ''}${sep()}${translationMeta(getLocale().translationId).translator ?? ''}` }),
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

  /** The whole passage 3:121–180, in parts of ten verses. */
  openPassages(): void {
    const parts: Array<[number, number]> = [];
    for (let a = 121; a <= 180; a += 10) parts.push([a, Math.min(180, a + 9)]);
    const tabs = el('div', { class: 'uh-tabs', attrs: { role: 'tablist' } });
    const panel = el('div', { class: 'uh-tab-panel', attrs: { role: 'tabpanel' } });
    const select = (i: number) => {
      [...tabs.children].forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
      clear(panel);
      const [from, to] = parts[i];
      panel.appendChild(this.verseList([`3:${from}-${to}`]));
      panel.scrollTop = 0;
    };
    parts.forEach(([from, to], i) => {
      tabs.appendChild(
        el('button', {
          class: 'uh-tab',
          text: t('verses.part', { from, to }),
          attrs: { type: 'button', role: 'tab', 'aria-selected': 'false' },
          on: { click: () => select(i) },
        }),
      );
    });
    let start = 0;
    if (this._mode === 'guided') {
      const first = this.chapters[this.chapterIndex].refs[0];
      const ayah = Number(first?.split(':')[1]?.split('-')[0] ?? 121);
      start = Math.max(0, Math.min(parts.length - 1, Math.floor((ayah - 121) / 10)));
    }
    this.openModal(t('verses.passagesTitle'), [tabs, panel, this.attribution()], { wide: true });
    select(start);
  }

  openSources(): void {
    const groups: SourceKind[] = ['hadith', 'sira', 'tafsir', 'reference'];
    const body: Node[] = [el('p', { text: t('sources.intro') })];
    body.push(el('h3', { text: t('sources.quran') }), el('p', { class: 'uh-small', text: t('sources.quranText') }));
    for (const g of groups) {
      const items = SOURCES.filter((s) => s.kind === g);
      if (!items.length) continue;
      body.push(el('h3', { text: t(`sources.kind.${g}` as UiKey) }));
      body.push(
        el(
          'ul',
          { class: 'uh-source-list' },
          ...items.map((s) =>
            el('li', {}, el('strong', { text: sourceText(s).short }), el('span', { text: ` — ${sourceText(s).citation} ` }), el('a', { class: 'uh-ext', text: `${new URL(s.url).hostname} ↗`, attrs: { href: s.url, ...EXTERNAL } })),
          ),
        ),
      );
    }
    this.openModal(t('sources.title'), body, { wide: true });
  }

  private openSource(id: SourceId): void {
    const s = getSource(id);
    if (!s) return;
    const text = sourceText(s);
    this.openModal(text.short, [
      el('p', { text: text.citation }),
      el('p', {}, el('a', { class: 'uh-btn uh-primary', text: `${t('common.openExternal')} ↗`, attrs: { href: s.url, ...EXTERNAL } })),
      button(t('sources.title'), () => this.openSources()),
    ]);
  }

  // ------------------------------------------------------------------ lists

  openChapters(): void {
    const list = el('ol', { class: 'uh-chapter-list' });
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
              class: `uh-chapter ${current ? 'uh-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.selectChapter(i);
                },
              },
            },
            el('span', { class: 'uh-chapter-num', text: num(i + 1) }),
            el(
              'span',
              { class: 'uh-chapter-text' },
              el('span', { class: 'uh-chapter-title', text: text.title }),
              el('span', { class: 'uh-chapter-sub', text: `${text.subtitle}${sep()}${joinList(ch.refs.map((r) => formatRef(r)))}` }),
            ),
          ),
        ),
      );
    });
    this.openModal(t('chapters.title'), [list], { wide: true });
  }

  openPlaces(): void {
    const list = el('ul', { class: 'uh-place-list' });
    for (const h of this.hotspots) {
      const info = getLocale().hotspots[h.id];
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: 'uh-place',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.openHotspot(h.id);
                },
              },
            },
            el('span', { class: 'uh-place-title', text: info.title }),
            el('span', { class: 'uh-place-sub', text: info.summary }),
          ),
        ),
      );
    }
    this.openModal(t('places.title'), [el('p', { class: 'uh-small', text: t('places.hint') }), list], { wide: true });
  }

  private openViewpoints(): void {
    const names = getLocale().viewpoints;
    const list = el('div', { class: 'uh-actions uh-actions-column' });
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

  private openScenes(): void {
    const texts = getLocale().scenes;
    const list = el('ol', { class: 'uh-chapter-list' });
    this.scenes.forEach((id, i) => {
      const current = id === this.scene;
      list.appendChild(
        el(
          'li',
          {},
          el(
            'button',
            {
              class: `uh-chapter ${current ? 'uh-current' : ''}`,
              attrs: { type: 'button', 'aria-current': current ? 'step' : undefined },
              on: {
                click: () => {
                  this.closeAllModals();
                  this.actions.freeScene(id);
                },
              },
            },
            el('span', { class: 'uh-chapter-num', text: num(i + 1) }),
            el('span', { class: 'uh-chapter-text' }, el('span', { class: 'uh-chapter-title', text: texts[id].title }), el('span', { class: 'uh-chapter-sub', text: texts[id].description })),
          ),
        ),
      );
    });
    this.openModal(t('scenes.title'), [el('p', { class: 'uh-small', text: t('free.scenesHint') }), list], { wide: true });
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
      const id = `uh-set-${String(key)}`;
      const input = el('input', { attrs: { type: 'checkbox', id }, on: { change: () => commit({ [key]: input.checked } as Partial<Settings>) } });
      input.checked = Boolean(s[key]);
      return el('div', { class: 'uh-field uh-field-check' }, input, el('label', { text: label, attrs: { for: id } }));
    };
    const range = (key: keyof Settings, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const id = `uh-set-${String(key)}`;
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
      return el('div', { class: 'uh-field uh-field-range' }, el('label', { text: label, attrs: { for: id } }), input, out);
    };
    const pct = (v: number) => num(`${Math.round(v * 100)}%`);
    const qualityId = 'uh-set-quality';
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
          { class: 'uh-fieldset' },
          el('legend', { text: t('settings.accessibility') }),
          check('showArabic', t('settings.showArabic')),
          check('showSymbolicLight', t('settings.symbolicLight')),
          check('largeText', t('settings.largeText')),
          check('reducedMotion', t('settings.reducedMotion')),
          check('narrationVoice', t('settings.narrationVoice')),
          check('autoAdvance', t('settings.autoAdvance')),
        ),
        el(
          'fieldset',
          { class: 'uh-fieldset' },
          el('legend', { text: t('settings.graphics') }),
          el('div', { class: 'uh-field' }, el('label', { text: t('settings.quality'), attrs: { for: qualityId } }), quality),
          range('resolutionScale', t('settings.resolution'), 0.5, 1, 0.05, pct),
          check('adaptiveResolution', t('settings.adaptive')),
          check('shadows', t('settings.shadows')),
          el('p', { class: 'uh-small', text: t('settings.qualityNote') }),
        ),
        el(
          'fieldset',
          { class: 'uh-fieldset' },
          el('legend', { text: t('settings.sound') }),
          range('masterVolume', t('settings.master'), 0, 1, 0.05, pct),
          range('ambienceVolume', t('settings.ambience'), 0, 1, 0.05, pct),
          range('effectsVolume', t('settings.effects'), 0, 1, 0.05, pct),
          check('muted', t('settings.muted')),
        ),
        el(
          'fieldset',
          { class: 'uh-fieldset' },
          el('legend', { text: t('settings.controls') }),
          range('walkSpeed', controls.speed, speed.min, speed.max, speed.step, (v) => num(`${v.toFixed(1)}×`)),
          range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step, (v) => num(`${v.toFixed(1)}×`)),
          check('reverseDrag', controls.reverseDrag),
        ),
        el(
          'fieldset',
          { class: 'uh-fieldset' },
          el('legend', { text: t('settings.language') }),
          this.languagePicker(),
          el('p', { class: 'uh-small', text: t('settings.languageNote') }),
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
        el('ul', { class: 'uh-help-list' }, ...controls.desktop.map(item), item(t('help.desktop.inspect'))),
        el('h3', { text: t('help.touch') }),
        el('ul', { class: 'uh-help-list' }, ...controls.touch.map(item), item(t('help.touch.inspect'))),
        el('h3', { text: t('help.keys') }),
        el('p', { text: t('help.keys.list') }),
        el('p', { text: t('help.guided') }),
        el('p', { class: 'uh-small', text: t('help.respect') }),
      ],
      { wide: true },
    );
  }

  private openAbout(): void {
    const ar = arabicMeta;
    const tr = translationMeta(getLocale().translationId);
    const about = getLocale().aboutQuran;
    this.openModal(
      t('about.title'),
      [
        el('h3', { text: t('about.approach') }),
        el('p', { text: t('about.approachText') }),
        el('h3', { text: t('about.labels') }),
        this.legend(),
        el('h3', { text: t('sources.quran') }),
        el(
          'ul',
          { class: 'uh-help-list' },
          el('li', {}, `${about ? about.arabic : `${ar.title} (${ar.version ?? ''}) — ${ar.license}.`} `, el('a', { text: ar.sourceUrl, attrs: { href: ar.sourceUrl, ...EXTERNAL } })),
          el('li', { text: about ? about.translation : `${tr.translator ?? ''}, ${tr.title} (${tr.firstPublished ?? ''}) — ${tr.license}` }),
        ),
        button(t('hud.sources'), () => this.openSources()),
        el('h3', { text: t('about.reconstruction') }),
        el('p', { text: t('about.reconstructionText') }),
        el('h3', { text: t('about.depiction') }),
        el('p', { text: t('about.depictionText') }),
        el('h3', { text: t('about.assets') }),
        el('p', { text: t('about.assetsText') }),
        el('h3', { text: t('about.privacy') }),
        el('p', { text: t('about.privacyText') }),
      ],
      { wide: true },
    );
  }

  // ------------------------------------------------------------------ free mode

  setFreeScene(id: FreeSceneId): void {
    this.scene = id;
    setText(this.freeState, t('free.scene', { name: getLocale().scenes[id].title }));
  }

  /** The depiction note (an information panel without a 3D marker). */
  openDepiction(): void {
    this.closeAllModals();
    this.openInfo('depiction');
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
    this.root.classList.toggle('uh-touch', active);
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
    this.speedBtn.classList.toggle('uh-speed-fast', speed !== 1);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.updateSpeedButton();
    this.root.classList.toggle('uh-large-text', s.largeText);
    this.root.classList.toggle('uh-reduced-motion', s.reducedMotion);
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
    this.toastEl.classList.add('uh-visible');
    this.announce(message);
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('uh-visible');
      window.setTimeout(() => (this.toastEl.hidden = true), 300);
    }, 3200);
  }

  refreshText(): void {
    this.updateSpeedButton();
    if (this._mode === 'guided') this.setChapter(this.chapterIndex);
    if (this.infoId) this.openInfo(this.infoId);
    this.setFreeScene(this.scene);
    this.setMenPerFigure(this.menPerFigure);
  }

  dispose(): void {
    for (const fn of this.listeners) fn();
    window.clearTimeout(this.toastTimer);
    clear(this.root);
  }
}
