/**
 * The DOM interface layered over the canvas: loading screen, intro, fallback
 * screen (with a text-only version of the story), HUD (chapter card with verse
 * references, labelled captions, a status chip, inspect prompt,
 * guided transport bar, the story timeline of the ten chapters, the "Examine
 * the dream" button), dialogs (object info, verse reader, chapters, the dream
 * explorer, settings, help, about, reflection, pause), completion and toasts.
 *
 * Security: built with textContent only (see ui/dom.ts); never innerHTML.
 * Accessibility: native buttons/inputs, labelled dialogs with focus trapping,
 * Esc to close, visible focus, aria-live captions/toasts, reduced motion.
 * (Structure adapted from the Thamud project.)
 */
import type { Settings } from '../core/settings';
import { PLAYBACK_SPEEDS, resolveReducedMotion } from '../core/settings';
import type { ChapterDef, DreamSymbolId, ObjectId, SourceKind, VerseKey, VerseRange } from '../core/types';
import { CHAPTERS, KINGS_DREAM_CHAPTER } from '../content/chapters';
import { DREAM_SYMBOLS, OBJECTS, REFLECTION, type ObjectSection } from '../content/objects';
import {
  PASSAGE,
  SECTIONS,
  SURAHS,
  TANZIL_NOTICE,
  TRANSLATION_CORRECTIONS,
  arabicText,
  formatRange,
  formatRefList,
  formatVerseKey,
  keysInRange,
  parseVerseKey,
  rangesFromKeys,
  sharesNextExplanation,
  translationSource,
  translationText,
  verseLabel,
} from '../content/quran';
import { LANGUAGES, chooseLanguage, format, joinList, num, quoteQuran, strings, resolveLanguage } from '../i18n';
import { append, arabicDigits, clear, focusable, h, icon, setText } from './dom';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

export type AppMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'fallback';

export interface CaptionData {
  kind: SourceKind;
  text: string;
  refs: VerseKey[];
}

const KINDS: readonly SourceKind[] = ['quran', 'summary', 'interpretation', 'reconstruction'];

export interface UIHandlers {
  start(mode: 'guided' | 'free'): void;
  pauseChanged(paused: boolean): void;
  restartChapter(): void;
  restartExperience(): void;
  toIntro(): void;
  selectChapter(index: number): void;
  togglePlay(): void;
  next(): void;
  prev(): void;
  replay(): void;
  exploreHere(): void;
  watchGuided(): void;
  exitToSite(): void;
  settingsChanged(settings: Settings, changed: ReadonlyArray<keyof Settings>): void;
  panelChanged(open: boolean): void;
  inspect(): void;
  /** The dream explorer opened/closed or a symbol was selected (null = overview). */
  dreamView(open: boolean, symbol: DreamSymbolId | null): void;
}

export interface UIOptions {
  mainSiteUrl: string;
  touch: boolean;
}

type DialogKind = 'info' | 'verses' | 'chapters' | 'settings' | 'help' | 'about' | 'reflection' | 'dream' | 'pause';

interface DialogEntry {
  kind: DialogKind;
  el: HTMLElement;
  returnFocus: Element | null;
}

export class UI {
  private readonly root: HTMLElement;
  private readonly layer: HTMLDivElement;
  private readonly handlers: UIHandlers;
  private settings: Settings;
  private readonly opts: UIOptions;
  private mode: AppMode = 'loading';
  private chapterIndex = 0;
  private playing = false;
  private readonly stack: DialogEntry[] = [];
  private panelWasOpen = false;
  private toastTimer = 0;
  private lastCaption: CaptionData | null = null;

  private readonly screen: HTMLDivElement;
  private loadingBar: HTMLDivElement | null = null;
  private loadingMsg: HTMLParagraphElement | null = null;

  private readonly chapterNum: HTMLSpanElement;
  private readonly chapterTitle: HTMLSpanElement;
  private readonly chapterSub: HTMLSpanElement;
  private readonly chapterRefs: HTMLButtonElement;
  private readonly caption: HTMLButtonElement;
  private readonly captionBadge: HTMLSpanElement;
  private readonly captionText: HTMLSpanElement;
  private readonly captionRefs: HTMLSpanElement;
  private readonly prompt: HTMLDivElement;
  private readonly promptText: HTMLSpanElement;
  private readonly inspectBtn: HTMLButtonElement;
  private readonly transport: HTMLDivElement;
  private readonly playBtn: HTMLButtonElement;
  private readonly speedBtn: HTMLButtonElement;
  private readonly progressFill: HTMLDivElement;
  private readonly progress: HTMLDivElement;
  private readonly freeBar: HTMLDivElement;
  private readonly chip: HTMLDivElement;
  private readonly dreamBtn: HTMLButtonElement;
  private readonly strip: HTMLOListElement;
  private readonly stripItems: HTMLButtonElement[] = [];
  private readonly stripFills: HTMLSpanElement[] = [];
  private readonly toastEl: HTMLDivElement;
  private readonly dialogs: HTMLDivElement;
  private readonly onKeyDown = (e: KeyboardEvent) => this.handleKey(e);

  constructor(root: HTMLElement, handlers: UIHandlers, settings: Settings, opts: UIOptions) {
    this.root = root;
    this.handlers = handlers;
    this.settings = settings;
    this.opts = opts;
    const t = strings().ui;

    this.layer = h('div', { class: 'jj-ui' });
    this.root.appendChild(this.layer);
    this.root.classList.toggle('jj-touch', opts.touch);

    // ---------------------------------------------------------------- HUD
    this.chapterNum = h('span', { class: 'jj-chapter-num' });
    this.chapterTitle = h('span', { class: 'jj-chapter-title' });
    this.chapterSub = h('span', { class: 'jj-chapter-sub' });
    this.chapterRefs = h('button', { class: 'jj-chapter-refs', type: 'button', on: { click: () => this.openChapterVerses() } });
    const chapterCard = h('div', { class: 'jj-chapter-card' }, [
      h('button', { class: 'jj-chapter-head', type: 'button', aria: { label: t.hud.chapters }, on: { click: () => this.openChapters() } }, [this.chapterNum, this.chapterTitle, this.chapterSub]),
      this.chapterRefs,
    ]);
    const actions = h('div', { class: 'jj-hud-actions' }, [
      this.iconButton('book', t.hud.verses, () => this.openChapterVerses()),
      this.iconButton('list', t.hud.chapters, () => this.openChapters()),
      this.iconButton('help', t.hud.help, () => this.openHelp()),
      this.iconButton('gear', t.hud.settings, () => this.openSettings()),
      this.iconButton('pause', t.hud.pause, () => this.userPause()),
    ]);

    this.captionBadge = h('span', { class: 'jj-badge' });
    this.captionText = h('span', { class: 'jj-caption-text' });
    this.captionRefs = h('span', { class: 'jj-caption-refs' });
    this.caption = h('button', { class: 'jj-caption', type: 'button', aria: { live: 'polite' }, title: t.hud.captionHint, on: { click: () => this.openCaptionVerses() } }, [this.captionBadge, this.captionText, this.captionRefs]);
    this.caption.hidden = true;

    this.promptText = h('span', { class: 'jj-prompt-text' });
    this.prompt = h('div', { class: 'jj-prompt', aria: { live: 'polite' } }, [h('kbd', {}, [t.hud.inspectKey]), this.promptText]);
    this.prompt.hidden = true;
    this.inspectBtn = h('button', { class: 'jj-inspect-btn', type: 'button', on: { click: () => this.handlers.inspect() } });
    this.inspectBtn.hidden = true;

    this.playBtn = this.iconButton('pause', t.transport.pause, () => this.handlers.togglePlay(), 'jj-tbtn jj-tbtn-play');
    this.speedBtn = h('button', { class: 'jj-tbtn jj-tbtn-speed', type: 'button', on: { click: () => this.cycleSpeed() } });
    this.progressFill = h('div', { class: 'jj-progress-fill' });
    this.progress = h('div', { class: 'jj-progress', role: 'progressbar', aria: { label: t.transport.progress, valuemin: '0', valuemax: '100', valuenow: '0' } }, [this.progressFill]);
    this.transport = h('div', { class: 'jj-transport', role: 'toolbar', aria: { label: t.hud.narration } }, [
      this.progress,
      h('div', { class: 'jj-transport-row' }, [
        this.iconButton('prev', t.transport.prev, () => this.handlers.prev(), 'jj-tbtn jj-tbtn-dir'),
        this.playBtn,
        this.iconButton('replay', t.transport.replay, () => this.handlers.replay(), 'jj-tbtn'),
        this.iconButton('next', t.transport.next, () => this.handlers.next(), 'jj-tbtn jj-tbtn-dir'),
        this.speedBtn,
        h('span', { class: 'jj-transport-spacer' }),
        h('button', { class: 'jj-btn jj-btn-ghost jj-explore-btn', type: 'button', title: t.transport.exploreHint, on: { click: () => this.handlers.exploreHere() } }, [icon('walk', 18), h('span', {}, [t.transport.explore])]),
      ]),
    ]);

    this.freeBar = h('div', { class: 'jj-freebar' }, [
      h('button', { class: 'jj-btn jj-btn-ghost', type: 'button', on: { click: () => this.handlers.watchGuided() } }, [icon('film', 18), h('span', {}, [t.hud.watchChapter])]),
    ]);

    this.chip = h('div', { class: 'jj-chip', role: 'status', aria: { live: 'polite' } });
    this.chip.hidden = true;
    this.dreamBtn = h('button', { class: 'jj-btn jj-btn-dream', type: 'button', on: { click: () => this.openDream(null) } }, [icon('eye', 18), h('span', {}, [t.hud.examineDream])]);
    this.dreamBtn.hidden = true;

    // Story timeline: one segment per chapter.
    this.strip = h('ol', { class: 'jj-strip', aria: { label: t.hud.timeline } });
    const c = strings().content;
    CHAPTERS.forEach((ch, i) => {
      const fill = h('span', { class: 'jj-strip-fill' });
      const label = format(t.hud.timelineGo, { n: i + 1, title: c.chapters[ch.id].title });
      const btn = h('button', { class: 'jj-strip-item', type: 'button', title: label, aria: { label }, on: { click: () => this.handlers.selectChapter(i) } }, [
        h('span', { class: 'jj-strip-bar' }, [fill]),
        h('span', { class: 'jj-strip-n' }, [num(i + 1)]),
        h('span', { class: 'jj-strip-title' }, [c.chapters[ch.id].title]),
      ]);
      this.stripItems.push(btn);
      this.stripFills.push(fill);
      this.strip.appendChild(h('li', {}, [btn]));
    });

    const hud = h('div', { class: 'jj-hud' }, [
      h('div', { class: 'jj-hud-top' }, [h('div', { class: 'jj-hud-left' }, [chapterCard, this.chip, this.dreamBtn]), actions]),
      h('div', { class: 'jj-hud-bottom' }, [this.prompt, this.inspectBtn, this.caption, this.transport, this.freeBar, this.strip]),
    ]);

    this.toastEl = h('div', { class: 'jj-toast', role: 'status', aria: { live: 'polite' } });
    this.dialogs = h('div', { class: 'jj-dialogs' });
    this.screen = h('div', { class: 'jj-screen' });
    append(this.layer, [hud, this.toastEl, this.screen, this.dialogs]);

    window.addEventListener('keydown', this.onKeyDown);
    this.applySettingsToRoot();
    this.updateSpeedButton();
    this.setMode('loading');
  }

  // ---------------------------------------------------------------------------
  // Screens
  // ---------------------------------------------------------------------------

  setLoading(progress: number, message: string): void {
    const t = strings().ui;
    if (!this.loadingBar) {
      clear(this.screen);
      this.loadingBar = h('div', { class: 'jj-loading-fill' });
      this.loadingMsg = h('p', { class: 'jj-loading-msg', aria: { live: 'polite' } });
      this.screen.appendChild(
        h('div', { class: 'jj-loading' }, [
          h('p', { class: 'jj-kicker' }, [t.intro.kicker]),
          h('h1', { class: 'jj-title' }, [t.app.title]),
          h('p', { class: 'jj-loading-label' }, [t.app.loading.title]),
          h('div', { class: 'jj-loading-bar', role: 'progressbar', aria: { label: t.app.loading.title, valuemin: '0', valuemax: '100' } }, [this.loadingBar]),
          this.loadingMsg,
        ]),
      );
    }
    const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
    this.loadingBar.style.width = `${pct}%`;
    this.loadingBar.parentElement?.setAttribute('aria-valuenow', String(pct));
    this.loadingBar.parentElement?.setAttribute('aria-valuetext', num(`${pct}%`));
    if (this.loadingMsg) setText(this.loadingMsg, message);
  }

  private legend(): HTMLElement {
    const c = strings().content;
    const legend = h('ul', { class: 'jj-legend' });
    for (const kind of KINDS) legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    return legend;
  }

  showIntro(): void {
    const t = strings().ui;
    this.loadingBar = null;
    clear(this.screen);
    const begin = h('button', { class: 'jj-btn jj-btn-primary jj-btn-big', type: 'button', on: { click: () => this.handlers.start('guided') } }, [
      h('span', { class: 'jj-btn-label' }, [t.intro.begin]),
      h('span', { class: 'jj-btn-hint' }, [t.intro.beginHint]),
    ]);
    const card = h('div', { class: 'jj-intro', role: 'region', aria: { label: t.app.title } }, [
      this.languagePicker(),
      h('p', { class: 'jj-kicker' }, [t.intro.kicker]),
      h('h1', { class: 'jj-title' }, [t.app.title]),
      // The surah's name in Arabic (redundant when the whole interface is Arabic).
      strings().lang === 'ar' ? null : h('p', { class: 'jj-title-ar', lang: 'ar', dir: 'rtl' }, ['سُورَةُ يُوسُف']),
      h('p', { class: 'jj-lead' }, [t.intro.lead]),
      h('div', { class: 'jj-intro-actions' }, [
        begin,
        h('button', { class: 'jj-btn jj-btn-secondary jj-btn-big', type: 'button', on: { click: () => this.handlers.start('free') } }, [
          h('span', { class: 'jj-btn-label' }, [t.intro.explore]),
          h('span', { class: 'jj-btn-hint' }, [t.intro.exploreHint]),
        ]),
      ]),
      h('div', { class: 'jj-intro-links' }, [
        this.textButton(t.intro.chapters, () => this.openChapters()),
        this.textButton(t.intro.settings, () => this.openSettings()),
        this.textButton(t.intro.controls, () => this.openHelp()),
        this.textButton(t.intro.about, () => this.openAbout()),
      ]),
      h('details', { class: 'jj-intro-details' }, [h('summary', {}, [t.intro.legendTitle]), this.legend()]),
      h('p', { class: 'jj-note' }, [t.intro.depiction]),
      h('p', { class: 'jj-note' }, [t.intro.restraint]),
      h('p', { class: 'jj-note jj-note-dim' }, [t.intro.soundNote]),
      h('a', { class: 'jj-exit-link', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 16), t.intro.exit]),
    ]);
    this.screen.appendChild(card);
    this.setMode('intro');
    requestAnimationFrame(() => begin.focus({ preventScroll: true }));
  }

  showFallback(reason: 'no-webgl' | 'context-lost' | 'error', detail?: string): void {
    const t = strings().ui;
    const c = strings().content;
    this.closePanels();
    this.loadingBar = null;
    clear(this.screen);
    const title = reason === 'no-webgl' ? t.fallback.noWebglTitle : reason === 'context-lost' ? t.fallback.lostTitle : t.fallback.errorTitle;
    const body = reason === 'no-webgl' ? t.fallback.noWebgl : reason === 'context-lost' ? t.fallback.lost : t.fallback.error;
    const story = h('div', { class: 'jj-story' });
    CHAPTERS.forEach((ch, i) => {
      const ct = c.chapters[ch.id];
      const sec = h('section', { class: 'jj-story-chapter' }, [h('h3', {}, [`${num(i + 1)}. ${ct.title}`]), h('p', { class: 'jj-chapter-sub' }, [ct.subtitle])]);
      ch.shots.forEach((sh, si) => {
        for (const cue of sh.cues) sec.appendChild(this.sourceBlock(cue.kind, ct.shots[si]?.[cue.key] ?? '', cue.refs));
      });
      sec.appendChild(this.textButton(t.fallback.readVerses, () => this.openVerses(ch.reading)));
      story.appendChild(sec);
    });
    const actions = h('div', { class: 'jj-intro-actions' });
    if (reason !== 'no-webgl') actions.appendChild(h('button', { class: 'jj-btn jj-btn-primary', type: 'button', on: { click: () => window.location.reload() } }, [t.fallback.reload]));
    actions.appendChild(h('a', { class: 'jj-btn jj-btn-secondary', href: this.opts.mainSiteUrl }, [t.intro.exit]));
    this.screen.appendChild(
      h('div', { class: 'jj-fallback', role: 'region', aria: { label: title } }, [
        h('h1', { class: 'jj-title' }, [title]),
        h('p', { class: 'jj-lead' }, [body]),
        detail ? h('p', { class: 'jj-note jj-note-dim' }, [detail]) : null,
        actions,
        h('h2', {}, [t.fallback.storyTitle]),
        story,
      ]),
    );
    this.setMode('fallback');
  }

  showCompletion(): void {
    const t = strings().ui;
    clear(this.screen);
    const exploreBtn = h('button', { class: 'jj-btn jj-btn-primary', type: 'button', on: { click: () => this.handlers.exploreHere() } }, [icon('walk', 18), h('span', {}, [t.complete.explore])]);
    const last = CHAPTERS[CHAPTERS.length - 1];
    const lastText = strings().content.chapters[last.id].shots[3]?.c3 ?? '';
    this.screen.appendChild(
      h('div', { class: 'jj-complete', role: 'region', aria: { label: t.complete.title } }, [
        h('h1', { class: 'jj-title' }, [t.complete.title]),
        h('p', { class: 'jj-lead' }, [t.complete.body]),
        this.sourceBlock('quran', lastText, ['12:100']),
        h('div', { class: 'jj-intro-actions' }, [
          exploreBtn,
          h('button', { class: 'jj-btn jj-btn-secondary', type: 'button', on: { click: () => this.handlers.restartExperience() } }, [t.complete.restart]),
        ]),
        h('div', { class: 'jj-intro-links' }, [
          this.textButton(t.complete.passages, () => this.openVerses([PASSAGE])),
          this.textButton(t.complete.reflection, () => this.openReflection()),
          this.textButton(t.intro.about, () => this.openAbout()),
          h('a', { class: 'jj-text-btn', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [t.intro.exit]),
        ]),
      ]),
    );
    requestAnimationFrame(() => exploreBtn.focus({ preventScroll: true }));
  }

  // ---------------------------------------------------------------------------
  // HUD state
  // ---------------------------------------------------------------------------

  setMode(mode: AppMode): void {
    this.mode = mode;
    this.root.dataset.mode = mode;
    if (mode === 'guided' || mode === 'free') clear(this.screen);
    if (mode !== 'guided') this.setCaption(null);
    if (mode !== 'free') this.setFocus(null);
    this.updateDreamButton();
  }

  setChapter(index: number): void {
    this.chapterIndex = index;
    const ch = CHAPTERS[index];
    const ct = strings().content.chapters[ch.id];
    setText(this.chapterNum, format(strings().ui.hud.chapterOf, { n: index + 1, total: CHAPTERS.length }));
    setText(this.chapterTitle, ct.title);
    setText(this.chapterSub, ct.subtitle);
    setText(this.chapterRefs, formatRefList(ch.refs));
    this.chapterRefs.setAttribute('aria-label', `${strings().ui.hud.readVerses}: ${formatRefList(ch.refs)}`);
    this.stripFills.forEach((f, i) => {
      f.style.width = i < index ? '100%' : '0%';
    });
    this.stripItems.forEach((b, i) => {
      b.classList.toggle('is-current', i === index);
      b.classList.toggle('is-done', i < index);
      if (i === index) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    this.updateDreamButton();
  }

  setGuidedState(playing: boolean, progress: number): void {
    const t = strings().ui.transport;
    if (playing !== this.playing) {
      this.playing = playing;
      clear(this.playBtn);
      this.playBtn.appendChild(icon(playing ? 'pause' : 'play'));
      const label = playing ? t.pause : t.play;
      this.playBtn.setAttribute('aria-label', label);
      this.playBtn.title = label;
    }
    const pct = Math.round(Math.max(0, Math.min(1, progress)) * 1000) / 10;
    this.progressFill.style.width = `${pct}%`;
    this.progress.setAttribute('aria-valuenow', String(Math.round(pct)));
    this.progress.setAttribute('aria-valuetext', num(`${Math.round(pct)}%`));
    this.stripFills.forEach((f, i) => {
      f.style.width = i < this.chapterIndex ? '100%' : i === this.chapterIndex ? `${pct}%` : '0%';
    });
  }

  setCaption(caption: CaptionData | null): void {
    this.lastCaption = caption;
    if (!caption || !caption.text) {
      this.caption.hidden = true;
      return;
    }
    this.captionBadge.className = `jj-badge jj-badge-${caption.kind}`;
    setText(this.captionBadge, strings().content.sourceKinds[caption.kind].label);
    const quoted = caption.kind === 'quran';
    setText(this.captionText, quoted ? quoteQuran(caption.text) : caption.text);
    this.captionText.classList.toggle('is-quote', quoted);
    setText(this.captionRefs, this.refLabel(caption.refs));
    this.caption.classList.toggle('has-refs', caption.refs.length > 0);
    this.caption.hidden = false;
    this.caption.classList.remove('is-new');
    void this.caption.offsetWidth;
    this.caption.classList.add('is-new');
  }

  setFocus(id: ObjectId | null): void {
    const show = !!id && this.mode === 'free';
    if (!show) {
      this.prompt.hidden = true;
      this.inspectBtn.hidden = true;
      return;
    }
    const name = strings().content.objects[id!].name;
    if (this.opts.touch) {
      setText(this.inspectBtn, format(strings().ui.hud.inspectWhat, { name }));
      this.inspectBtn.hidden = false;
      this.prompt.hidden = true;
    } else {
      setText(this.promptText, format(strings().ui.hud.inspectWhat, { name }));
      this.prompt.hidden = false;
      this.inspectBtn.hidden = true;
    }
  }

  /** Small status chip under the chapter card (years of plenty/hardship, place). */
  setChip(text: string | null): void {
    if (!text) {
      this.chip.hidden = true;
      return;
    }
    setText(this.chip, text);
    this.chip.hidden = false;
  }

  setPaused(paused: boolean): void {
    if (paused && !this.hasDialog('pause')) this.pushDialog('pause', this.buildPause(), false);
    else if (!paused && this.hasDialog('pause')) this.removeDialog('pause', false);
  }

  private updateDreamButton(): void {
    const show = (this.mode === 'guided' || this.mode === 'free') && this.chapterIndex === KINGS_DREAM_CHAPTER;
    this.dreamBtn.hidden = !show;
  }

  // ---------------------------------------------------------------------------
  // Dialogs
  // ---------------------------------------------------------------------------

  openInfo(id: ObjectId): void {
    if ((id === 'fat-cows' || id === 'lean-cows' || id === 'green-ears' || id === 'dry-ears') && this.chapterIndex === KINGS_DREAM_CHAPTER) {
      this.openDream(id);
      return;
    }
    const def = OBJECTS[id];
    const tx = strings().content.objects[id];
    const t = strings().ui.panels;
    const body = h('div', { class: 'jj-info' });
    for (const s of def.sections) body.appendChild(this.sectionBlock(s, tx.sections[s.key] ?? ''));
    const actions = h('div', { class: 'jj-dialog-actions' }, [
      h('button', { class: 'jj-btn jj-btn-primary', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(def.refs), def.refs) } }, [icon('book', 18), h('span', {}, [t.infoReadVerses])]),
    ]);
    this.pushDialog('info', this.dialog(tx.name, [body, actions], 'jj-dialog-info'));
  }

  openVerses(ranges: readonly VerseRange[], highlight?: readonly VerseKey[]): void {
    const t = strings().ui.panels;
    const chapterRanges = ranges.length ? ranges : CHAPTERS[this.chapterIndex].reading;
    const list = h('div', { class: 'jj-verses' });
    const tabA = h('button', { class: 'jj-tab', type: 'button', role: 'tab' }, [t.versesThisChapter]);
    const tabB = h('button', { class: 'jj-tab', type: 'button', role: 'tab' }, [t.versesAll]);
    const sel = h('select', { class: 'jj-section-select', aria: { label: t.versesTitle } });
    const opt0 = h('option', {}, ['—']);
    opt0.value = '';
    sel.appendChild(opt0);
    for (const s of SECTIONS) {
      const o = h('option', {}, [t.sections[s.key as keyof typeof t.sections] ?? formatRange(s.range)]);
      o.value = s.key;
      sel.appendChild(o);
    }
    const all: readonly VerseRange[] = [PASSAGE];
    const render = (rs: readonly VerseRange[], hl?: readonly VerseKey[]) => {
      clear(list);
      let first: HTMLElement | null = null;
      for (const r of rs) {
        // In Kurdish and Arabic the heading already shows the Arabic surah name.
        const nameAr = strings().digits === 'arab' ? null : h('span', { lang: 'ar', dir: 'rtl', class: 'jj-surah-ar' }, [SURAHS[r.surah]?.nameAr ?? '']);
        list.appendChild(h('h3', { class: 'jj-verse-range' }, [formatRange(r), nameAr ? ' ' : null, nameAr]));
        const keys = keysInRange(r);
        keys.forEach((key, i) => {
          const { ayah } = parseVerseKey(key);
          const isHl = !!hl && hl.includes(key);
          const item = h('article', { class: `jj-verse${isHl ? ' is-highlight' : ''}`, aria: { label: formatVerseKey(key) } }, [
            h('p', { class: 'jj-arabic', lang: 'ar', dir: 'rtl' }, [arabicText(key), ' ', h('span', { class: 'jj-ayah-mark' }, [`﴿${arabicDigits(ayah)}﴾`])]),
            sharesNextExplanation(keys, i) ? null : this.translationBlock(key),
          ]);
          if (isHl && !first) first = item;
          list.appendChild(item);
        });
      }
      tabA.setAttribute('aria-selected', String(rs === chapterRanges));
      tabB.setAttribute('aria-selected', String(rs === all));
      list.scrollTop = 0;
      if (first) requestAnimationFrame(() => first!.scrollIntoView({ block: 'center' }));
    };
    tabA.addEventListener('click', () => {
      sel.value = '';
      render(chapterRanges, highlight);
    });
    tabB.addEventListener('click', () => {
      sel.value = '';
      render(all, highlight);
    });
    sel.addEventListener('change', () => {
      const s = SECTIONS.find((x) => x.key === sel.value);
      if (s) render([s.range], highlight);
    });
    const tabs = h('div', { class: 'jj-tabs', role: 'tablist' }, [tabA, tabB, sel]);
    const footer = h('div', { class: 'jj-sources' }, [
      h('p', {}, [t.versesArabicSource, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, [t.tanzilLink])]),
      h('p', {}, [t.versesTranslationSource]),
      h('p', { class: 'jj-note-dim' }, [t.versesNote]),
    ]);
    this.pushDialog('verses', this.dialog(t.versesTitle, [tabs, list, footer], 'jj-dialog-verses'));
    render(chapterRanges, highlight);
  }

  openChapters(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const list = h('ol', { class: 'jj-chapters' });
    CHAPTERS.forEach((ch: ChapterDef, i) => {
      const ct = c.chapters[ch.id];
      const current = i === this.chapterIndex && (this.mode === 'guided' || this.mode === 'free');
      const btn = h('button', {
        class: `jj-chapter-item${current ? ' is-current' : ''}`,
        type: 'button',
        aria: current ? { current: 'step', label: format(t.chapterGo, { n: i + 1 }) } : { label: format(t.chapterGo, { n: i + 1 }) },
        on: {
          click: () => {
            this.closePanels();
            this.handlers.selectChapter(i);
          },
        },
      }, [
        h('span', { class: 'jj-chapter-n' }, [num(i + 1)]),
        h('span', { class: 'jj-chapter-text' }, [
          h('span', { class: 'jj-chapter-title' }, [ct.title]),
          h('span', { class: 'jj-chapter-sub' }, [ct.subtitle]),
          h('span', { class: 'jj-chapter-refs-small' }, [formatRange(ch.reading[0])]),
        ]),
        current ? h('span', { class: 'jj-chapter-current' }, [t.chapterCurrent]) : null,
      ]);
      list.appendChild(h('li', {}, [btn]));
    });
    this.pushDialog('chapters', this.dialog(t.chaptersTitle, [list], 'jj-dialog-chapters'));
  }

  /** The king's dream explorer: the four symbols, what the verses say, and Joseph's answer year by year. */
  openDream(initial: DreamSymbolId | null): void {
    const d = strings().content.dream;
    const t = strings().ui;
    const detail = h('div', { class: 'jj-dream-detail', aria: { live: 'polite' } });
    const cards: HTMLButtonElement[] = [];
    const select = (id: DreamSymbolId | null) => {
      cards.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === id)));
      clear(detail);
      if (!id) {
        detail.appendChild(h('p', { class: 'jj-note' }, [d.onlyFour]));
      } else {
        const def = DREAM_SYMBOLS.find((x) => x.id === id)!;
        const st = d.symbols[id];
        append(detail, [
          h('h3', {}, [st.name]),
          h('p', { class: 'jj-dream-label' }, [d.seenLabel]),
          this.sourceBlock('quran', st.seen, [def.seenRef]),
          h('p', { class: 'jj-dream-label' }, [d.answerLabel]),
          this.sourceBlock('quran', st.answer, [def.answerRef]),
          h('p', { class: 'jj-dream-label' }, [d.meaningLabel]),
          this.sourceBlock('interpretation', st.meaning, def.meaningRefs),
        ]);
      }
      this.handlers.dreamView(true, id);
    };
    const grid = h('div', { class: 'jj-dream-cards', role: 'group', aria: { label: d.title } });
    for (const def of DREAM_SYMBOLS) {
      const st = d.symbols[def.id];
      const card = h('button', { class: `jj-dream-card jj-dream-${def.years}`, type: 'button', data: { id: def.id }, aria: { pressed: 'false' }, on: { click: () => select(def.id) } }, [
        h('span', { class: 'jj-dream-seven', aria: { hidden: 'true' } }, [num(7)]),
        h('span', { class: 'jj-dream-name' }, [st.name]),
      ]);
      cards.push(card);
      grid.appendChild(card);
    }
    // Joseph's answer as a 7 + 7 + 1 year line (12:47-49).
    const years = h('div', { class: 'jj-years', role: 'img', aria: { label: joinList([d.plenty, d.hardship, d.relief]) } });
    for (let i = 1; i <= 15; i++) years.appendChild(h('span', { class: `jj-year ${i <= 7 ? 'is-plenty' : i <= 14 ? 'is-hard' : 'is-relief'}` }, [i <= 7 ? num(i) : i <= 14 ? num(i - 7) : '']));
    const legend = h('div', { class: 'jj-years-legend' }, [
      h('span', { class: 'is-plenty' }, [`${d.plenty} (${this.shortRef('12:47')})`]),
      h('span', { class: 'is-hard' }, [`${d.hardship} (${this.shortRef('12:48')})`]),
      h('span', { class: 'is-relief' }, [`${d.relief} (${this.shortRef('12:49')})`]),
    ]);
    const relief = h('div', { class: 'jj-dream-relief' }, [this.sourceBlock('quran', d.reliefQuote, ['12:49']), this.sourceBlock('interpretation', d.reliefNote, ['12:49'])]);
    const actions = h('div', { class: 'jj-dialog-actions' }, [
      h('button', { class: 'jj-btn jj-btn-secondary', type: 'button', on: { click: () => this.openVerses([{ surah: 12, from: 43, to: 49 }], ['12:43', '12:47', '12:48', '12:49']) } }, [icon('book', 18), h('span', {}, [t.dream.readVerses])]),
    ]);
    this.pushDialog(
      'dream',
      this.dialog(d.title, [h('p', { class: 'jj-note' }, [d.intro]), grid, detail, h('h3', { class: 'jj-years-title' }, [d.timelineTitle]), years, legend, relief, actions], 'jj-dialog-dream', true, () => {
        this.removeDialog('dream', true);
      }),
    );
    select(initial);
  }

  openHelp(): void {
    const t = strings().ui.help;
    const controls = controlHelp(resolveLanguage());
    const list = (items: readonly string[]) => h('ul', { class: 'jj-moves' }, items.map((item) => h('li', {}, [item])));
    const table = (rows: ReadonlyArray<readonly [string, string]>) =>
      h('table', { class: 'jj-keys' }, [h('tbody', {}, rows.map(([k, v]) => h('tr', {}, [h('th', { aria: { label: k } }, [h('kbd', {}, [k])]), h('td', {}, [v])])))]);
    const desktop = h('section', {}, [h('h3', {}, [t.desktop]), list(controls.desktop), table(t.rows)]);
    const touch = h('section', {}, [h('h3', {}, [t.touch]), list(controls.touch), table(t.touchRows)]);
    const sections = this.opts.touch ? [touch, desktop] : [desktop, touch];
    this.pushDialog('help', this.dialog(t.title, [h('section', {}, [h('h3', {}, [t.guidedTitle]), h('p', {}, [t.guided])]), ...sections, h('p', { class: 'jj-note' }, [t.tip])], 'jj-dialog-help'));
  }

  openSettings(): void {
    const t = strings().ui.settings;
    const controls = controlTexts(resolveLanguage());
    const { speed, sensitivity } = SETTINGS_RANGES;
    const s = this.settings;
    const change = <K extends keyof Settings>(key: K, value: Settings[K]) => {
      this.settings = { ...this.settings, [key]: value };
      this.applySettingsToRoot();
      this.handlers.settingsChanged(this.settings, [key]);
    };
    const select = <K extends keyof Settings>(key: K, label: string, options: Array<[string, string]>, parse: (v: string) => Settings[K], note?: string) => {
      const id = `jj-set-${String(key)}`;
      const sel = h('select', { id, on: { change: () => change(key, parse(sel.value)) } });
      for (const [v, l] of options) {
        const o = h('option', {}, [l]);
        o.value = v;
        if (String(s[key]) === v) o.selected = true;
        sel.appendChild(o);
      }
      const lab = h('label', { class: 'jj-field' }, [h('span', { class: 'jj-field-label' }, [label]), sel, note ? h('span', { class: 'jj-field-note' }, [note]) : null]);
      lab.htmlFor = id;
      return lab;
    };
    const check = (key: 'soundEnabled' | 'reverseDrag' | 'hotspots', label: string) => {
      const input = h('input', { type: 'checkbox', on: { change: () => change(key, input.checked) } });
      input.checked = s[key];
      return h('label', { class: 'jj-field jj-field-check' }, [input, h('span', {}, [label])]);
    };
    const range = (key: 'volume' | 'walkSpeed' | 'lookSensitivity', label: string, min: number, max: number, step: number) => {
      const input = h('input', { type: 'range', on: { input: () => change(key, Number(input.value)) } });
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(s[key]);
      return h('label', { class: 'jj-field' }, [h('span', { class: 'jj-field-label' }, [label]), input]);
    };
    this.pushDialog('settings', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.language]), this.languagePicker(), h('p', { class: 'jj-field-note' }, [t.languageNote])]),
      h('section', {}, [h('h3', {}, [t.graphics]), select('quality', t.quality, [['auto', t.qualityAuto], ['low', t.qualityLow], ['medium', t.qualityMedium], ['high', t.qualityHigh]], (v) => v as Settings['quality'], t.qualityNote)]),
      h('section', {}, [h('h3', {}, [t.sound]), check('soundEnabled', t.soundOn), range('volume', t.volume, 0, 1, 0.05)]),
      h('section', {}, [
        h('h3', {}, [t.comfort]),
        select('reducedMotion', t.motion, [['system', t.motionSystem], ['on', t.motionOn], ['off', t.motionOff]], (v) => v as Settings['reducedMotion'], t.motionNote),
        range('walkSpeed', controls.speed, speed.min, speed.max, speed.step),
        range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step),
        check('reverseDrag', controls.reverseDrag),
        check('hotspots', t.markers),
        select('textScale', t.textSize, [['1', t.textNormal], ['1.15', t.textLarge], ['1.3', t.textLarger]], (v) => Number(v)),
      ]),
    ], 'jj-dialog-settings'));
  }

  openAbout(): void {
    const t = strings().ui.about;
    const corrections = h('ul', { class: 'jj-corrections' });
    for (const c of TRANSLATION_CORRECTIONS) corrections.appendChild(h('li', {}, [`${c.key}: “${c.digital}” → “${c.corrected}”`]));
    this.pushDialog('about', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.purposeTitle]), h('p', {}, [t.purpose])]),
      h('section', {}, [h('h3', {}, [t.labelsTitle]), this.legend()]),
      h('section', {}, [h('h3', {}, [t.depictionTitle]), h('p', {}, [t.depiction])]),
      h('section', {}, [h('h3', {}, [t.placesTitle]), h('p', {}, [t.places])]),
      h('section', {}, [
        h('h3', {}, [t.textsTitle]),
        h('p', {}, [t.arabic, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, ['tanzil.net'])]),
        h('p', {}, [t.translation]),
        // The corrections concern the digital copies of Pickthall's English only.
        strings().lang === 'en' ? corrections : null,
        h('p', {}, [t.commentary]),
        h('p', { class: 'jj-note-dim' }, [t.tanzilNotice]),
        h('pre', { class: 'jj-notice' }, [TANZIL_NOTICE]),
      ]),
      h('section', {}, [h('h3', {}, [t.assetsTitle]), h('p', {}, [t.assets])]),
      h('section', {}, [h('h3', {}, [t.limitsTitle]), h('p', {}, [t.limits])]),
    ], 'jj-dialog-about'));
  }

  openReflection(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const body = h('div', { class: 'jj-info' }, [h('p', { class: 'jj-note' }, [t.reflectionIntro])]);
    const keys: VerseKey[] = [];
    for (const sec of REFLECTION) {
      body.appendChild(this.sourceBlock(sec.kind, c.reflection[sec.key] ?? '', sec.refs));
      keys.push(...sec.refs);
    }
    const actions = h('div', { class: 'jj-dialog-actions' }, [
      h('button', { class: 'jj-btn jj-btn-primary', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(keys), keys) } }, [icon('book', 18), h('span', {}, [t.infoReadVerses])]),
    ]);
    this.pushDialog('reflection', this.dialog(t.reflectionTitle, [body, actions], 'jj-dialog-info'));
  }

  closePanels(): void {
    while (this.stack.length) {
      const top = this.stack[this.stack.length - 1];
      this.removeDialog(top.kind, top.kind === 'pause' || top.kind === 'dream');
    }
  }

  get panelOpen(): boolean {
    return this.stack.some((d) => d.kind !== 'pause');
  }

  toast(message: string): void {
    setText(this.toastEl, message);
    this.toastEl.classList.add('is-visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('is-visible'), 3400);
  }

  setSettings(s: Settings): void {
    this.settings = s;
    this.applySettingsToRoot();
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.clearTimeout(this.toastTimer);
    this.layer.remove();
  }

  // ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  private userPause(): void {
    if (this.mode !== 'guided' && this.mode !== 'free') return;
    if (this.hasDialog('pause')) return;
    this.pushDialog('pause', this.buildPause(), false);
    this.handlers.pauseChanged(true);
  }

  private buildPause(): HTMLElement {
    const t = strings().ui.panels;
    const resume = h('button', { class: 'jj-btn jj-btn-primary', type: 'button', on: { click: () => this.removeDialog('pause', true) } }, [icon('play', 18), h('span', {}, [t.resume])]);
    const item = (label: string, fn: () => void) => h('button', { class: 'jj-btn jj-btn-secondary', type: 'button', on: { click: fn } }, [label]);
    return this.dialog(t.pauseTitle, [
      h('div', { class: 'jj-menu' }, [
        resume,
        item(t.restartChapter, () => {
          this.closePanels();
          this.handlers.restartChapter();
        }),
        item(t.restartAll, () => {
          this.closePanels();
          this.handlers.restartExperience();
        }),
        item(strings().ui.hud.chapters, () => this.openChapters()),
        item(strings().ui.hud.settings, () => this.openSettings()),
        item(strings().ui.help.title, () => this.openHelp()),
        item(strings().ui.about.title, () => this.openAbout()),
        item(strings().ui.panels.reflectionTitle, () => this.openReflection()),
        item(t.mainMenu, () => {
          this.closePanels();
          this.handlers.toIntro();
        }),
        h('a', { class: 'jj-btn jj-btn-ghost', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 18), h('span', {}, [t.exitSite])]),
      ]),
    ], 'jj-dialog-pause', true, () => this.removeDialog('pause', true));
  }

  private exitClick(e: MouseEvent): void {
    e.preventDefault();
    this.handlers.exitToSite();
  }

  private dialog(title: string, content: Array<Node | null>, cls: string, closable = true, onClose?: () => void): HTMLElement {
    const t = strings().ui.panels;
    const id = `jj-dlg-${Math.random().toString(36).slice(2, 9)}`;
    const close = h('button', { class: 'jj-icon-btn jj-dialog-close', type: 'button', aria: { label: t.close }, title: t.close }, [icon('close')]);
    const doClose = () => {
      if (onClose) onClose();
      else this.popDialog();
    };
    close.addEventListener('click', doClose);
    const body = h('div', { class: 'jj-dialog-body' });
    append(body, content);
    const panel = h('div', { class: `jj-dialog ${cls}`, role: 'dialog', aria: { modal: 'true', labelledby: id } }, [h('header', { class: 'jj-dialog-head' }, [h('h2', { id }, [title]), closable ? close : null]), body]);
    const backdrop = h('div', { class: `jj-backdrop ${cls}-backdrop` }, [panel]);
    backdrop.addEventListener('pointerdown', (e) => {
      if (e.target === backdrop) doClose();
    });
    panel.addEventListener('keydown', (e) => this.trapFocus(e, panel));
    return backdrop;
  }

  private pushDialog(kind: DialogKind, el: HTMLElement, notify = true): void {
    if (this.hasDialog(kind) && kind !== 'pause') this.removeDialog(kind, false);
    const entry: DialogEntry = { kind, el, returnFocus: document.activeElement };
    for (const d of this.stack) d.el.classList.add('is-behind');
    this.stack.push(entry);
    this.dialogs.appendChild(el);
    const first = focusable(el).find((x) => !x.classList.contains('jj-dialog-close')) ?? focusable(el)[0];
    requestAnimationFrame(() => (first ?? el).focus({ preventScroll: true }));
    if (notify) this.notifyPanels();
  }

  private popDialog(): void {
    const top = this.stack[this.stack.length - 1];
    if (top) this.removeDialog(top.kind, true);
  }

  private hasDialog(kind: DialogKind): boolean {
    return this.stack.some((d) => d.kind === kind);
  }

  private removeDialog(kind: DialogKind, userInitiated: boolean): void {
    const i = this.stack.map((d) => d.kind).lastIndexOf(kind);
    if (i < 0) return;
    const [entry] = this.stack.splice(i, 1);
    entry.el.remove();
    const top = this.stack[this.stack.length - 1];
    if (top) top.el.classList.remove('is-behind');
    const target = entry.returnFocus as HTMLElement | null;
    if (target && document.contains(target) && typeof target.focus === 'function') target.focus({ preventScroll: true });
    if (kind === 'pause' && userInitiated) this.handlers.pauseChanged(false);
    if (kind === 'dream') this.handlers.dreamView(false, null);
    this.notifyPanels();
  }

  private notifyPanels(): void {
    const open = this.panelOpen;
    if (open !== this.panelWasOpen) {
      this.panelWasOpen = open;
      this.handlers.panelChanged(open);
    }
    this.root.classList.toggle('jj-has-dialog', this.stack.length > 0);
  }

  private trapFocus(e: KeyboardEvent, panel: HTMLElement): void {
    if (e.key !== 'Tab') return;
    const items = focusable(panel);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  private handleKey(e: KeyboardEvent): void {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA');
    if (e.key === 'Escape') {
      if (this.stack.length) {
        e.preventDefault();
        this.popDialog();
      } else if (this.mode === 'guided' || this.mode === 'free') {
        e.preventDefault();
        this.userPause();
      }
      return;
    }
    if (typing || e.repeat) return;
    const inGame = this.mode === 'guided' || this.mode === 'free';
    const dialogOpen = this.stack.length > 0;
    const digit = /^Digit([0-9])$/.exec(e.code);
    if (digit && !dialogOpen && (inGame || this.mode === 'intro' || this.mode === 'complete')) {
      const n = Number(digit[1]);
      this.handlers.selectChapter(n === 0 ? 9 : n - 1);
      return;
    }
    switch (e.code) {
      case 'KeyP':
        if (inGame && !dialogOpen) this.userPause();
        break;
      case 'KeyH':
        if (!this.hasDialog('help')) this.openHelp();
        break;
      case 'KeyV':
        if (!dialogOpen && this.mode !== 'loading') this.openChapterVerses();
        break;
      case 'KeyC':
        if (!dialogOpen && this.mode !== 'loading' && this.mode !== 'fallback') this.openChapters();
        break;
      case 'Space':
        if (this.mode === 'guided' && !dialogOpen && target?.tagName !== 'BUTTON') {
          e.preventDefault();
          this.handlers.togglePlay();
        }
        break;
      case 'KeyN':
        if (inGame && !dialogOpen) this.handlers.next();
        break;
      case 'KeyB':
        if (inGame && !dialogOpen) this.handlers.prev();
        break;
      default:
        break;
    }
  }

  private openChapterVerses(): void {
    const ch = CHAPTERS[this.chapterIndex];
    this.openVerses(ch.reading, ch.refs);
  }

  private openCaptionVerses(): void {
    const c = this.lastCaption;
    if (!c || c.refs.length === 0) {
      this.openChapterVerses();
      return;
    }
    this.openVerses(rangesFromKeys(c.refs), c.refs);
  }

  private refLabel(refs: readonly VerseKey[]): string {
    if (!refs.length) return '';
    if (refs.length === 1) return formatVerseKey(refs[0]);
    return formatRefList(refs);
  }

  private badge(kind: SourceKind): HTMLElement {
    return h('span', { class: `jj-badge jj-badge-${kind}` }, [strings().content.sourceKinds[kind].label]);
  }

  private sourceBlock(kind: SourceKind, text: string, refs: readonly VerseKey[]): HTMLElement {
    const quoted = kind === 'quran';
    const refEl = refs.length
      ? h('p', { class: 'jj-source-ref' }, [
          '— ',
          h('button', { class: 'jj-ref-btn', type: 'button', title: format(strings().ui.panels.openVerse, { ref: this.refLabel(refs) }), on: { click: () => this.openVerses(rangesFromKeys(refs), refs) } }, [this.refLabel(refs)]),
        ])
      : null;
    return h('div', { class: `jj-source jj-source-${kind}` }, [this.badge(kind), h(quoted ? 'blockquote' : 'p', { class: 'jj-source-text' }, [quoted ? quoteQuran(text) : text]), refEl]);
  }

  private sectionBlock(s: ObjectSection, text: string): HTMLElement {
    return this.sourceBlock(s.kind, text, s.refs);
  }

  /** "12:47" in English; "يوسف: ٤٧" in Kurdish and Arabic. */
  private shortRef(key: VerseKey): string {
    return strings().digits === 'arab' ? formatVerseKey(key) : key;
  }

  /**
   * The verse's companion text in the current language. In Arabic it is an
   * explanation (al-Tafsir al-Muyassar), so it carries a visible tafsir label.
   */
  private translationBlock(key: VerseKey): HTMLElement {
    const src = translationSource();
    const dir = src.lang === 'ar' || src.lang === 'ckb' ? 'rtl' : 'ltr';
    const label = src.kind === 'tafsir' ? h('span', { class: 'jj-tafsir-label' }, [strings().ui.panels.tafsirLabel]) : null;
    return h('p', { class: `jj-translation${label ? ' jj-tafsir' : ''}`, lang: src.lang, dir }, [
      h('span', { class: 'jj-verse-num' }, [verseLabel(key)]),
      ' ',
      label,
      label ? ' ' : null,
      translationText(key),
    ]);
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const currentLang = strings().lang;
    return h(
      'div',
      { class: 'jj-lang', role: 'group', aria: { label: strings().ui.settings.language } },
      LANGUAGES.map((l) =>
        h('button', {
          class: `jj-btn jj-btn-ghost jj-lang-btn${l.code === currentLang ? ' is-active' : ''}`,
          type: 'button',
          lang: l.code,
          dir: l.code === 'en' ? 'ltr' : 'rtl',
          aria: { pressed: l.code === currentLang ? 'true' : 'false' },
          on: { click: () => (l.code === currentLang ? undefined : chooseLanguage(l.code)) },
        }, [l.name]),
      ),
    );
  }

  private iconButton(name: string, label: string, fn: () => void, cls = 'jj-icon-btn'): HTMLButtonElement {
    return h('button', { class: cls, type: 'button', title: label, aria: { label }, on: { click: fn } }, [icon(name)]);
  }

  private textButton(label: string, fn: () => void): HTMLButtonElement {
    return h('button', { class: 'jj-text-btn', type: 'button', on: { click: fn } }, [label]);
  }

  /** Steps the guided journey to the next speed (1× → 1.5× → 2× → 1×). */
  private cycleSpeed(): void {
    const i = PLAYBACK_SPEEDS.indexOf(this.settings.playbackSpeed);
    this.settings = { ...this.settings, playbackSpeed: PLAYBACK_SPEEDS[(i + 1) % PLAYBACK_SPEEDS.length] };
    this.handlers.settingsChanged(this.settings, ['playbackSpeed']);
    this.updateSpeedButton();
  }

  private updateSpeedButton(): void {
    const speed = this.settings.playbackSpeed;
    const n = num(speed);
    // Arabic-Indic digits take the Arabic decimal separator: ١٫٥×.
    const value = `${n === String(speed) ? n : n.replace('.', '\u066B')}×`;
    const label = `${strings().ui.transport.speed}: ${value}`;
    setText(this.speedBtn, value);
    this.speedBtn.setAttribute('aria-label', label);
    this.speedBtn.title = label;
    this.speedBtn.classList.toggle('is-fast', speed !== 1);
  }

  private applySettingsToRoot(): void {
    this.root.style.setProperty('--jj-text-scale', String(this.settings.textScale));
    this.root.classList.toggle('jj-reduce-motion', resolveReducedMotion(this.settings));
  }
}
