/**
 * The DOM interface layered over the canvas: loading screen, intro (with the
 * verse), fallback screen (a text-only version), HUD (chapter card with the
 * phrase of 17:1 it reflects on, captions with source labels, and
 * inspect prompt, guided transport bar, the journey bar), dialogs (place info,
 * the verse, citations, sources, chapters, settings, help, about, pause),
 * completion screen and toasts.
 *
 * Security: built with textContent only (see ui/dom.ts); never innerHTML.
 * Accessibility: native buttons/inputs, labelled dialogs with focus trapping,
 * Esc to close, visible focus, aria-live captions/toasts, reduced motion.
 */
import type { Settings } from '../core/settings';
import { PLAYBACK_SPEEDS, resolveReducedMotion } from '../core/settings';
import type { ChapterDef, ObjectId, SourceId, SourceKind, VerseKey } from '../core/types';
import { CHAPTERS, PHRASE_CHAPTER } from '../content/chapters';
import { OBJECTS, type ObjectSection } from '../content/objects';
import { SOURCES } from '../content/sources';
import {
  BASMALA_17,
  ISRA_VERSE,
  PHRASES,
  RELATED,
  SURAHS,
  TANZIL_NOTICE,
  arabicText,
  arabicWords,
  formatRange,
  formatRefList,
  formatVerseKey,
  keysInRange,
  parseVerseKey,
  sharesNextExplanation,
  translationSource,
  translationText,
  verseLabel,
} from '../content/quran';
import { MAKKAH_PLACES } from '../world/makkahPlaces';
import type { PlaceRef } from '../world/places';
import { TOWN_SITE, type TownId, type TownSite } from '../world/townSites';
import { LANGUAGES, chooseLanguage, format, num, quoteQuran, sep, strings, resolveLanguage } from '../i18n';
import { append, arabicDigits, clear, focusable, h, icon, setText } from './dom';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

export type AppMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'fallback';

export interface CaptionData {
  kind: SourceKind;
  /** Already-localised text (for 'quran': the verbatim translation excerpt). */
  text: string;
  refs: VerseKey[];
  sources: SourceId[];
  /** For 'quran': the matching Arabic words. */
  ar?: string;
}

const KINDS: readonly SourceKind[] = ['quran', 'summary', 'hadith', 'commentary', 'history', 'reconstruction'];

export interface UIHandlers {
  start(mode: 'guided' | 'free'): void;
  pauseChanged(paused: boolean): void;
  restartChapter(): void;
  restartExperience(): void;
  toIntro(): void;
  /** Sets the visitor down beside a named place, in free exploration. */
  goToPlace(ref: PlaceRef): void;
  selectChapter(index: number): void;
  togglePlay(): void;
  /** Go to a moment of the guided journey: chapter, and how far into it (0..1). */
  seek(index: number, progress: number): void;
  /** Step a few seconds back or ahead. */
  seekBy(seconds: number): void;
  next(): void;
  prev(): void;
  replay(): void;
  exploreHere(): void;
  watchGuided(): void;
  exitToSite(): void;
  settingsChanged(settings: Settings, changed: ReadonlyArray<keyof Settings>): void;
  panelChanged(open: boolean): void;
  inspect(): void;
  toggleSound(): void;
}

export interface UIOptions {
  mainSiteUrl: string;
  touch: boolean;
}

type DialogKind = 'places' | 'info' | 'verse' | 'cite' | 'sources' | 'chapters' | 'settings' | 'help' | 'about' | 'pause';

interface DialogEntry {
  kind: DialogKind;
  el: HTMLElement;
  returnFocus: Element | null;
}

/** What brings the controls back. */
const WAKING = ['pointermove', 'pointerdown', 'keydown', 'focusin'] as const;
/** The controls step aside after this long without a touch (ms). */
const IDLE_AFTER = 3500;

export class UI {
  private readonly root: HTMLElement;
  private readonly layer: HTMLDivElement;
  private readonly handlers: UIHandlers;
  private settings: Settings;
  private readonly opts: UIOptions;
  private mode: AppMode = 'loading';
  private chapterIndex = 0;
  private playing = false;
  private ended = false;
  private readonly stack: DialogEntry[] = [];
  private panelWasOpen = false;
  private toastTimer = 0;
  private lastCaption: CaptionData | null = null;

  private readonly screen: HTMLDivElement;
  private loadingBar: HTMLDivElement | null = null;
  private loadingMsg: HTMLParagraphElement | null = null;

  private readonly hud: HTMLDivElement;
  private readonly chapterNum: HTMLSpanElement;
  private readonly chapterTitle: HTMLSpanElement;
  private readonly phraseAr: HTMLSpanElement;
  private readonly phraseEn: HTMLSpanElement;
  private readonly soundBtn: HTMLButtonElement;
  private readonly caption: HTMLButtonElement;
  private readonly captionBadge: HTMLSpanElement;
  private readonly captionAr: HTMLSpanElement;
  private readonly captionText: HTMLSpanElement;
  private readonly captionRefs: HTMLSpanElement;
  private readonly prompt: HTMLDivElement;
  private readonly promptText: HTMLSpanElement;
  private readonly inspectBtn: HTMLButtonElement;
  private readonly transport: HTMLDivElement;
  private readonly playBtn: HTMLButtonElement;
  private readonly speedBtn: HTMLButtonElement;
  private readonly playLabel: HTMLSpanElement;
  private readonly titleCard: HTMLDivElement;
  private readonly scrub: HTMLDivElement;
  private readonly segments: HTMLDivElement[] = [];
  private readonly fills: HTMLDivElement[] = [];
  private readonly scrubTip: HTMLDivElement;
  private scrubbing = false;
  private idle = false;
  private lastActive = 0;
  private wokeAt = -1e9;
  private readonly freeBar: HTMLDivElement;
  private readonly journey: HTMLElement;
  private readonly journeyNodes: HTMLButtonElement[] = [];
  private readonly journeyLabel: HTMLSpanElement;
  private readonly toastEl: HTMLDivElement;
  private readonly dialogs: HTMLDivElement;
  private readonly onKeyDown = (e: KeyboardEvent) => this.handleKey(e);
  private readonly onActivity = () => this.wake();

  constructor(root: HTMLElement, handlers: UIHandlers, settings: Settings, opts: UIOptions) {
    this.root = root;
    this.handlers = handlers;
    this.settings = settings;
    this.opts = opts;
    const t = strings().ui;

    this.layer = h('div', { class: 'nj-ui' });
    this.root.appendChild(this.layer);
    this.root.classList.toggle('nj-touch', opts.touch);

    // ------------------------------------------------------------ HUD: top
    this.chapterNum = h('span', { class: 'nj-chapter-num' });
    this.chapterTitle = h('span', { class: 'nj-chapter-title' });
    this.phraseAr = h('span', { class: 'nj-phrase-ar', lang: 'ar', dir: 'rtl' });
    this.phraseEn = h('span', { class: 'nj-phrase-en' });
    const chapterCard = h('div', { class: 'nj-chapter-card' }, [
      h('button', { class: 'nj-chapter-head', type: 'button', aria: { label: t.hud.chapters }, on: { click: () => this.openChapters() } }, [this.chapterNum, this.chapterTitle]),
      h('button', { class: 'nj-phrase', type: 'button', title: t.hud.readVerse, on: { click: () => this.openVerse('phrases') } }, [
        h('span', { class: 'nj-phrase-label' }, [t.hud.phraseLabel]),
        this.phraseAr,
        this.phraseEn,
      ]),
    ]);
    this.soundBtn = this.iconButton('sound', t.hud.mute, () => this.handlers.toggleSound());
    const actions = h('div', { class: 'nj-hud-actions' }, [
      this.iconButton('book', t.hud.verse, () => this.openVerse('verse')),
      this.iconButton('list', t.hud.chapters, () => this.openChapters()),
      this.iconButton('pin', t.panels.placesTitle, () => this.openPlaces()),
      this.iconButton('info', t.hud.sources, () => this.openSources()),
      this.soundBtn,
      this.iconButton('gear', t.hud.settings, () => this.openSettings()),
      this.iconButton('pause', t.hud.pause, () => this.userPause()),
    ]);

    // --------------------------------------------------------- HUD: bottom
    this.captionBadge = h('span', { class: 'nj-badge' });
    this.captionAr = h('span', { class: 'nj-caption-ar', lang: 'ar', dir: 'rtl' });
    this.captionText = h('span', { class: 'nj-caption-text' });
    this.captionRefs = h('span', { class: 'nj-caption-refs' });
    this.caption = h('button', {
      class: 'nj-caption',
      type: 'button',
      aria: { live: 'polite' },
      title: t.hud.captionHint,
      on: { click: () => this.openCitation() },
    }, [this.captionBadge, this.captionAr, this.captionText, this.captionRefs]);
    this.caption.hidden = true;

    this.promptText = h('span', { class: 'nj-prompt-text' });
    this.prompt = h('div', { class: 'nj-prompt', aria: { live: 'polite' } }, [h('kbd', {}, [t.hud.inspectKey]), this.promptText]);
    this.prompt.hidden = true;
    this.inspectBtn = h('button', { class: 'nj-inspect-btn', type: 'button', on: { click: () => this.handlers.inspect() } });
    this.inspectBtn.hidden = true;

    this.playLabel = h('span', { class: 'nj-play-label' });
    this.playBtn = h('button', { class: 'nj-tbtn nj-tbtn-play', type: 'button', on: { click: () => this.handlers.togglePlay() } }, [icon('pause'), this.playLabel]);
    this.speedBtn = h('button', { class: 'nj-tbtn nj-tbtn-speed', type: 'button', on: { click: () => this.cycleSpeed() } });
    this.transport = h('div', { class: 'nj-transport', role: 'toolbar', aria: { label: t.hud.narration } }, [
      h('div', { class: 'nj-transport-row' }, [
        this.iconButton('prev', t.transport.prev, () => this.handlers.prev(), 'nj-tbtn nj-tbtn-dir'),
        this.playBtn,
        this.iconButton('replay', t.transport.replay, () => this.handlers.replay(), 'nj-tbtn'),
        this.iconButton('next', t.transport.next, () => this.handlers.next(), 'nj-tbtn nj-tbtn-dir'),
        this.speedBtn,
        h('span', { class: 'nj-transport-spacer' }),
        h('button', { class: 'nj-btn nj-btn-ghost nj-explore-btn', type: 'button', title: t.transport.exploreHint, on: { click: () => this.handlers.exploreHere() } }, [
          icon('walk', 18),
          h('span', {}, [t.transport.explore]),
        ]),
      ]),
    ]);

    this.freeBar = h('div', { class: 'nj-freebar' }, [
      h('button', { class: 'nj-btn nj-btn-ghost', type: 'button', on: { click: () => this.handlers.watchGuided() } }, [icon('film', 18), h('span', {}, [t.hud.watchChapter])]),
    ]);

    // The journey bar: the seven chapters strung from Makkah to Jerusalem and back.
    // It is also the timeline: press or drag anywhere on it.
    this.scrubTip = h('div', { class: 'nj-scrub-tip', aria: { hidden: 'true' } });
    this.scrubTip.hidden = true;
    this.scrub = h('div', {
      class: 'nj-scrub',
      role: 'slider',
      tabindex: 0,
      aria: { label: t.transport.progress, valuemin: '0', valuemax: '100', valuenow: '0' },
      on: {
        pointerdown: (e) => this.scrubStart(e),
        pointermove: (e) => this.scrubMove(e),
        pointerup: (e) => this.scrubEnd(e),
        pointercancel: () => this.scrubCancel(),
        pointerleave: () => this.scrubCancel(),
      },
    });
    this.journeyLabel = h('span', { class: 'nj-journey-current' });
    const marks = h('div', { class: 'nj-journey-marks' });
    CHAPTERS.forEach((ch, i) => {
      const ct = strings().content.chapters[ch.id];
      const fill = h('div', { class: 'nj-seg-fill' });
      const seg = h('div', { class: `nj-seg nj-place-${ch.place}` }, [h('div', { class: 'nj-seg-track' }, [fill])]);
      const mark = h('button', {
        class: 'nj-journey-node',
        type: 'button',
        title: `${num(i + 1)}. ${ct.title}`,
        aria: { label: format(t.hud.journeyGo, { n: i + 1, title: ct.title }) },
        on: { click: () => this.handlers.selectChapter(i) },
      }, [ct.short]);
      seg.style.flexGrow = mark.style.flexGrow = String(ch.duration);
      this.segments.push(seg);
      this.fills.push(fill);
      this.journeyNodes.push(mark);
      this.scrub.appendChild(seg);
      marks.appendChild(mark);
    });
    this.scrub.appendChild(this.scrubTip);
    this.journey = h('nav', { class: 'nj-journey', aria: { label: t.hud.journeyBar } }, [
      h('div', { class: 'nj-journey-ends' }, [
        h('span', { class: 'nj-journey-end' }, [t.hud.journeyFrom]),
        this.journeyLabel,
        h('span', { class: 'nj-journey-end' }, [t.hud.journeyTo]),
      ]),
      this.scrub,
      marks,
    ]);

    // Repeats what the chapter card already says, so screen readers skip it.
    this.titleCard = h('div', { class: 'nj-title-card', aria: { hidden: 'true' } });
    this.hud = h('div', { class: 'nj-hud' }, [
      this.titleCard,
      h('div', { class: 'nj-hud-top' }, [chapterCard, actions]),
      h('div', { class: 'nj-hud-bottom' }, [this.prompt, this.inspectBtn, this.caption, this.transport, this.freeBar, this.journey]),
    ]);

    this.toastEl = h('div', { class: 'nj-toast', role: 'status', aria: { live: 'polite' } });
    this.dialogs = h('div', { class: 'nj-dialogs' });
    this.screen = h('div', { class: 'nj-screen' });
    append(this.layer, [this.hud, this.toastEl, this.screen, this.dialogs]);

    window.addEventListener('keydown', this.onKeyDown);
    for (const type of WAKING) window.addEventListener(type, this.onActivity, { passive: true });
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
      this.loadingBar = h('div', { class: 'nj-loading-fill' });
      this.loadingMsg = h('p', { class: 'nj-loading-msg', aria: { live: 'polite' } });
      this.screen.appendChild(
        h('div', { class: 'nj-loading' }, [
          strings().lang === 'ar' ? null : h('p', { class: 'nj-title-ar', lang: 'ar', dir: 'rtl' }, [t.app.titleAr]),
          h('h1', { class: 'nj-title' }, [t.app.title]),
          h('p', { class: 'nj-loading-label' }, [t.app.loading.title]),
          h('div', { class: 'nj-loading-bar', role: 'progressbar', aria: { label: t.app.loading.title, valuemin: '0', valuemax: '100' } }, [this.loadingBar]),
          this.loadingMsg,
        ]),
      );
    }
    const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
    this.loadingBar.style.width = `${pct}%`;
    this.loadingBar.parentElement?.setAttribute('aria-valuenow', String(pct));
    if (this.loadingMsg) setText(this.loadingMsg, message);
  }

  showIntro(): void {
    const t = strings().ui;
    const c = strings().content;
    this.loadingBar = null;
    clear(this.screen);
    const legend = h('ul', { class: 'nj-legend' });
    for (const kind of KINDS) legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    const begin = h('button', { class: 'nj-btn nj-btn-primary nj-btn-big', type: 'button', on: { click: () => this.handlers.start('guided') } }, [
      h('span', { class: 'nj-btn-label' }, [t.intro.begin]),
      h('span', { class: 'nj-btn-hint' }, [t.intro.beginHint]),
    ]);
    const card = h('div', { class: 'nj-intro', role: 'region', aria: { label: t.app.title } }, [
      this.languagePicker(),
      h('p', { class: 'nj-kicker' }, [t.intro.kicker]),
      h('h1', { class: 'nj-title' }, strings().lang === 'ar' ? [t.app.title] : [t.app.title, ' ', h('span', { class: 'nj-title-ar-inline', lang: 'ar', dir: 'rtl' }, [t.app.titleAr])]),
      h('p', { class: 'nj-lead' }, [t.intro.lead]),
      this.verseCard(t.intro.verseTitle),
      h('div', { class: 'nj-intro-actions' }, [
        begin,
        h('button', { class: 'nj-btn nj-btn-secondary nj-btn-big', type: 'button', on: { click: () => this.handlers.start('free') } }, [
          h('span', { class: 'nj-btn-label' }, [t.intro.explore]),
          h('span', { class: 'nj-btn-hint' }, [t.intro.exploreHint]),
        ]),
      ]),
      h('div', { class: 'nj-intro-links' }, [
        this.textButton(t.intro.verse, () => this.openVerse('verse')),
        this.textButton(t.intro.chapters, () => this.openChapters()),
        this.textButton(t.intro.sources, () => this.openSources()),
        this.textButton(t.intro.settings, () => this.openSettings()),
        this.textButton(t.intro.controls, () => this.openHelp()),
        this.textButton(t.intro.about, () => this.openAbout()),
      ]),
      h('p', { class: 'nj-note' }, [t.intro.depiction]),
      h('p', { class: 'nj-note' }, [t.intro.distinction]),
      h('details', { class: 'nj-intro-details' }, [h('summary', {}, [t.intro.legendTitle]), legend]),
      h('p', { class: 'nj-note nj-note-dim' }, [t.intro.soundNote]),
      h('a', { class: 'nj-exit-link', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 16), t.intro.exit]),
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
    const story = h('div', { class: 'nj-story' });
    CHAPTERS.forEach((ch, i) => {
      const ct = c.chapters[ch.id];
      const sec = h('section', { class: 'nj-story-chapter' }, [h('h3', {}, [`${num(i + 1)}. ${ct.title}`]), h('p', { class: 'nj-chapter-sub' }, [ct.subtitle])]);
      for (const cue of ch.cues) sec.appendChild(this.sourceBlock(cue.kind, ct.cues[cue.key] ?? '', cue.refs, cue.sources ?? [], cue.ar));
      story.appendChild(sec);
    });
    const actions = h('div', { class: 'nj-intro-actions' });
    if (reason !== 'no-webgl') actions.appendChild(h('button', { class: 'nj-btn nj-btn-primary', type: 'button', on: { click: () => window.location.reload() } }, [t.fallback.reload]));
    actions.appendChild(h('a', { class: 'nj-btn nj-btn-secondary', href: this.opts.mainSiteUrl }, [t.intro.exit]));
    this.screen.appendChild(
      h('div', { class: 'nj-fallback', role: 'region', aria: { label: title } }, [
        h('h1', { class: 'nj-title' }, [title]),
        h('p', { class: 'nj-lead' }, [body]),
        detail ? h('p', { class: 'nj-note nj-note-dim' }, [detail]) : null,
        actions,
        this.verseCard(t.intro.verseTitle),
        h('h2', {}, [t.fallback.storyTitle]),
        story,
      ]),
    );
    this.setMode('fallback');
  }

  showCompletion(): void {
    const t = strings().ui;
    clear(this.screen);
    const exploreBtn = h('button', { class: 'nj-btn nj-btn-primary', type: 'button', on: { click: () => this.handlers.exploreHere() } }, [icon('walk', 18), h('span', {}, [t.complete.explore])]);
    this.screen.appendChild(
      h('div', { class: 'nj-complete', role: 'region', aria: { label: t.complete.title } }, [
        h('h1', { class: 'nj-title' }, [t.complete.title]),
        h('p', { class: 'nj-lead' }, [t.complete.body]),
        this.verseCard(strings().ui.intro.verseTitle),
        h('div', { class: 'nj-intro-actions' }, [
          exploreBtn,
          h('button', { class: 'nj-btn nj-btn-secondary', type: 'button', on: { click: () => this.handlers.restartExperience() } }, [t.complete.restart]),
        ]),
        h('div', { class: 'nj-intro-links' }, [
          this.textButton(t.complete.verse, () => this.openVerse('phrases')),
          this.textButton(t.complete.sources, () => this.openSources()),
          this.textButton(strings().ui.intro.about, () => this.openAbout()),
          h('a', { class: 'nj-text-btn', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [strings().ui.intro.exit]),
        ]),
      ]),
    );
    requestAnimationFrame(() => exploreBtn.focus({ preventScroll: true }));
  }

  // ---------------------------------------------------------------------------
  // HUD state
  // ---------------------------------------------------------------------------

  /** The names in the landscape lie under all controls. */
  setNames(layer: HTMLElement): void {
    this.layer.prepend(layer);
  }

  setMode(mode: AppMode): void {
    this.mode = mode;
    this.root.dataset.mode = mode;
    if (mode === 'guided' || mode === 'free') clear(this.screen);
    if (mode !== 'guided') this.setCaption(null);
    if (mode !== 'free') this.setFocus(null);
  }

  setChapter(index: number): void {
    this.chapterIndex = index;
    const ch = CHAPTERS[index];
    const ct = strings().content.chapters[ch.id];
    setText(this.chapterNum, format(strings().ui.hud.chapterOf, { n: index + 1, total: CHAPTERS.length }));
    setText(this.chapterTitle, ct.title);
    setText(this.phraseAr, ch.phraseAr);
    const phrase = this.phraseText(PHRASE_CHAPTER.indexOf(index));
    setText(this.phraseEn, phrase ? quoteQuran(phrase) : '');
    this.phraseEn.hidden = !phrase;
    this.journeyNodes.forEach((n, i) => {
      n.classList.toggle('is-current', i === index);
      n.classList.toggle('is-done', i < index);
      if (i === index) n.setAttribute('aria-current', 'step');
      else n.removeAttribute('aria-current');
    });
    setText(this.journeyLabel, `${num(index + 1)}. ${ct.title}`);
    this.setJourneyProgress(0);
  }

  private setJourneyProgress(progress: number): void {
    const u = Math.max(0, Math.min(1, progress));
    let done = 0;
    let total = 0;
    CHAPTERS.forEach((ch, i) => {
      const part = i < this.chapterIndex ? 1 : i === this.chapterIndex ? u : 0;
      this.fills[i].style.width = `${Math.round(part * 1000) / 10}%`;
      this.segments[i].classList.toggle('is-current', i === this.chapterIndex);
      done += part * ch.duration;
      total += ch.duration;
    });
    const pct = String(Math.round((done / total) * 100));
    if (this.scrub.getAttribute('aria-valuenow') !== pct) {
      this.scrub.setAttribute('aria-valuenow', pct);
      this.scrub.setAttribute('aria-valuetext', this.journeyLabel.textContent ?? '');
    }
  }

  setGuidedState(playing: boolean, progress: number, ended: boolean): void {
    const t = strings().ui.transport;
    if (playing !== this.playing || ended !== this.ended) {
      this.playing = playing;
      this.ended = ended;
      clear(this.playBtn);
      let label: string;
      if (ended) {
        const last = this.chapterIndex >= CHAPTERS.length - 1;
        label = last ? t.finish : format(t.continueTo, { n: this.chapterIndex + 2 });
        this.playBtn.append(icon('forward'), this.playLabel);
        setText(this.playLabel, last ? t.finish : t.continue);
      } else {
        label = playing ? t.pause : t.play;
        this.playBtn.append(icon(playing ? 'pause' : 'play'), this.playLabel);
        setText(this.playLabel, '');
      }
      this.playBtn.classList.toggle('is-continue', ended);
      this.playBtn.setAttribute('aria-label', label);
      this.playBtn.title = label;
    }
    this.setJourneyProgress(progress);
    this.updateIdle(playing && !ended);
  }

  /** The chapter's name across the picture for a few seconds, as it begins. */
  showTitle(index: number): void {
    const ct = strings().content.chapters[CHAPTERS[index].id];
    clear(this.titleCard);
    append(this.titleCard, [
      h('span', { class: 'nj-title-num' }, [format(strings().ui.hud.chapterOf, { n: index + 1, total: CHAPTERS.length })]),
      h('span', { class: 'nj-title-name' }, [ct.title]),
      h('span', { class: 'nj-title-sub' }, [ct.subtitle]),
    ]);
    this.hud.classList.remove('has-title');
    void this.hud.offsetWidth;
    this.hud.classList.add('has-title');
  }

  hideTitle(): void {
    this.hud.classList.remove('has-title');
  }

  /** True just after a touch that only brought the hidden controls back. */
  get justWoke(): boolean {
    return performance.now() - this.wokeAt < 600;
  }

  private wake(): void {
    const now = performance.now();
    this.lastActive = now;
    if (!this.idle) return;
    this.idle = false;
    this.wokeAt = now;
    this.root.classList.remove('nj-idle');
  }

  /** While the journey plays and nobody touches anything, only the picture and the captions stay. */
  private updateIdle(playing: boolean): void {
    const rest =
      playing &&
      this.stack.length === 0 &&
      !this.scrubbing &&
      performance.now() - this.lastActive > IDLE_AFTER &&
      (this.opts.touch || !this.hud.querySelector('.nj-hud-top:hover, .nj-transport:hover, .nj-journey:hover')) &&
      !this.hud.querySelector(':focus-visible');
    if (rest === this.idle) return;
    this.idle = rest;
    this.root.classList.toggle('nj-idle', rest);
  }

  // ------------------------------------------------------------- the timeline

  /** Which chapter, and how far into it, lies under the pointer. */
  private scrubAt(e: PointerEvent): { index: number; u: number; x: number } {
    const rtl = strings().dir === 'rtl';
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
    const ct = strings().content.chapters[CHAPTERS[at.index].id];
    setText(this.scrubTip, `${num(at.index + 1)}. ${ct.title}`);
    this.scrubTip.hidden = false;
    // Keep the label inside the bar's width.
    const half = Math.min(this.scrubTip.offsetWidth, this.scrub.clientWidth) / 2;
    this.scrubTip.style.left = `${Math.max(half, Math.min(this.scrub.clientWidth - half, at.x))}px`;
    this.segments.forEach((seg, i) => seg.classList.toggle('is-over', i === at.index));
  }

  private scrubEnd(e: PointerEvent): void {
    if (!this.scrubbing) return;
    const at = this.scrubAt(e);
    this.scrubCancel();
    if (this.mode === 'free') this.handlers.selectChapter(at.index);
    else this.handlers.seek(at.index, at.u);
  }

  private scrubCancel(): void {
    this.scrubbing = false;
    this.scrubTip.hidden = true;
    for (const seg of this.segments) seg.classList.remove('is-over');
  }

  /** Progress along the journey bar in exploration. */
  setFreeProgress(progress: number): void {
    this.setJourneyProgress(progress);
  }

  setCaption(caption: CaptionData | null): void {
    this.lastCaption = caption;
    if (!caption || !caption.text) {
      this.caption.hidden = true;
      return;
    }
    this.captionBadge.className = `nj-badge nj-badge-${caption.kind}`;
    setText(this.captionBadge, strings().content.sourceKinds[caption.kind].label);
    const quoted = caption.kind === 'quran';
    const showAr = !!(quoted && caption.ar && this.settings.arabicCaptions);
    setText(this.captionAr, showAr ? caption.ar! : '');
    this.captionAr.hidden = !showAr;
    // In Arabic the caption text is the Quran itself: when the Uthmani words are shown, don't repeat them.
    const arabicOnly = showAr && strings().lang === 'ar';
    setText(this.captionText, arabicOnly ? '' : quoted ? quoteQuran(caption.text) : caption.text);
    this.captionText.hidden = arabicOnly;
    this.captionText.classList.toggle('is-quote', quoted);
    setText(this.captionRefs, this.citeLine(caption.refs, caption.sources));
    this.caption.hidden = false;
    this.caption.classList.remove('is-new');
    void this.caption.offsetWidth;
    this.caption.classList.add('is-new');
  }

  setFocus(ref: PlaceRef | null): void {
    const show = !!ref && this.mode === 'free';
    if (!show) {
      this.prompt.hidden = true;
      this.inspectBtn.hidden = true;
      return;
    }
    const name = this.placeName(ref!);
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

  setSound(on: boolean): void {
    const t = strings().ui.hud;
    clear(this.soundBtn);
    this.soundBtn.appendChild(icon(on ? 'sound' : 'mute'));
    const label = on ? t.mute : t.unmute;
    this.soundBtn.setAttribute('aria-label', label);
    this.soundBtn.title = label;
    this.soundBtn.setAttribute('aria-pressed', String(!on));
  }

  setPaused(paused: boolean): void {
    if (paused && !this.hasDialog('pause')) this.pushDialog('pause', this.buildPause(), false);
    else if (!paused && this.hasDialog('pause')) this.removeDialog('pause', false);
  }

  // ---------------------------------------------------------------------------
  // Dialogs
  // ---------------------------------------------------------------------------

  /** The name of any place that can be inspected. */
  placeName(ref: PlaceRef): string {
    const c = strings().content;
    if (ref.of === 'object' && ref.id === 'jerusalem') return strings().ui.panels.placeJerusalem;
    return ref.of === 'object' ? c.objects[ref.id].name : ref.of === 'way' ? c.way[ref.id][0] : c.makkah[ref.id][0];
  }

  private goButton(ref: PlaceRef): HTMLElement {
    const go = (): void => {
      this.closePanels();
      this.handlers.goToPlace(ref);
    };
    return h('div', { class: 'nj-dialog-actions' }, [h('button', { class: 'nj-btn nj-btn-primary', type: 'button', on: { click: go } }, [icon('walk', 18), h('span', {}, [strings().ui.panels.placeGo])])]);
  }

  /** Every named place, by kind. */
  openPlaces(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const group = (title: string, refs: readonly PlaceRef[], open: boolean): HTMLElement => {
      const items = refs.map((ref) => {
        const n = ref.of === 'makkah' ? MAKKAH_PLACES.find((p) => p.id === ref.id)?.n : 0;
        return h('li', {}, [h('button', { class: 'nj-place-item', type: 'button', on: { click: () => this.openPlace(ref) } }, [n ? h('span', { class: 'nj-place-n' }, [num(n)]) : null, h('span', {}, [this.placeName(ref)])])]);
      });
      const d = h('details', { class: 'nj-place-group' }, [h('summary', {}, [title, ' ', h('span', { class: 'nj-place-count' }, [num(refs.length)])]), h('ul', { class: 'nj-place-list' }, items)]);
      d.open = open;
      return d;
    };
    const way = (Object.keys(c.way) as Array<keyof typeof c.way>).map((id): PlaceRef => ({ of: 'way', id }));
    const kinds = ['mountain', 'pass', 'valley', 'house', 'market'] as const;
    this.pushDialog('places', this.dialog(t.placesTitle, [
      h('p', { class: 'nj-note' }, [t.placesIntro]),
      group(t.placeGroups.way, way, CHAPTERS[this.chapterIndex].place !== 'makkah'),
      ...kinds.map((k) => group(t.placeGroups[k], MAKKAH_PLACES.filter((p) => p.kind === k || (k === 'market' && p.kind === 'sacred')).map((p): PlaceRef => ({ of: 'makkah', id: p.id })), false)),
    ], 'nj-dialog-places'));
  }

  openPlace(ref: PlaceRef): void {
    if (ref.of === 'object') {
      this.openInfo(ref.id);
      return;
    }
    const t = strings().ui.panels;
    const body = h('div', { class: 'nj-info' });
    if (ref.of === 'makkah') {
      const [name, note] = strings().content.makkah[ref.id];
      const n = MAKKAH_PLACES.find((p) => p.id === ref.id)?.n;
      if (n) body.appendChild(h('p', { class: 'nj-note nj-note-dim' }, [format(t.placeOnMap, { n })]));
      body.append(this.sourceBlock('history', note, [], ['makkah-map']), this.sourceBlock('reconstruction', t.placeMakkah, [], []), this.goButton(ref));
      this.pushDialog('info', this.dialog(name, [body], 'nj-dialog-info'));
      return;
    }
    const [name, note, sources] = strings().content.way[ref.id];
    const site = TOWN_SITE[ref.id as TownId] as TownSite | undefined;
    const town = !!site || ref.id === 'quba';
    const from: readonly SourceId[] = sources ?? [site && site.lat > 29.3 && site.id !== 'dumat' ? 'history-sham' : site?.id === 'sinai' ? 'history-sham' : 'history-hijaz'];
    body.append(this.sourceBlock('history', note, [], from), this.sourceBlock('reconstruction', town ? t.placeTown : t.placeLand, [], town ? ['elevation'] : []));
    if (town || ref.id === 'uhud') body.appendChild(this.goButton(ref));
    this.pushDialog('info', this.dialog(name, [body], 'nj-dialog-info'));
  }

  openInfo(id: ObjectId): void {
    const def = OBJECTS[id];
    const tx = strings().content.objects[id];
    const t = strings().ui.panels;
    const body = h('div', { class: 'nj-info' });
    for (const s of def.sections) body.appendChild(this.sectionBlock(s, tx.sections[s.key] ?? ''));
    const actions = h('div', { class: 'nj-dialog-actions' }, [
      h('button', { class: 'nj-btn nj-btn-primary', type: 'button', on: { click: () => this.openVerse(def.refs.some((k) => !k.startsWith('17:1')) ? 'related' : 'verse') } }, [icon('book', 18), h('span', {}, [t.infoReadVerse])]),
    ]);
    this.pushDialog('info', this.dialog(tx.name, [body, actions], 'nj-dialog-info'));
  }

  /** The verse panel: the whole verse, phrase by phrase, or the related verses. */
  openVerse(tab: 'verse' | 'phrases' | 'related' = 'verse'): void {
    const t = strings().ui.panels;
    const content = h('div', { class: 'nj-verse-body' });
    const tabs: Array<[HTMLButtonElement, 'verse' | 'phrases' | 'related']> = [
      [h('button', { class: 'nj-tab', type: 'button', role: 'tab' }, [t.tabVerse]), 'verse'],
      [h('button', { class: 'nj-tab', type: 'button', role: 'tab' }, [t.tabPhrases]), 'phrases'],
      [h('button', { class: 'nj-tab', type: 'button', role: 'tab' }, [t.tabRelated]), 'related'],
    ];
    const render = (which: 'verse' | 'phrases' | 'related') => {
      clear(content);
      for (const [b, k] of tabs) b.setAttribute('aria-selected', String(k === which));
      if (which === 'verse') {
        content.append(
          h('p', { class: 'nj-basmala', lang: 'ar', dir: 'rtl' }, [BASMALA_17]),
          h('p', { class: 'nj-note nj-note-dim nj-center' }, [t.basmalaNote]),
          this.verseArticle(ISRA_VERSE, true),
          h('p', {}, [
            h('a', { class: 'nj-ext-link', href: 'https://quran.com/17/1', target: '_blank', rel: 'noopener noreferrer' }, [icon('link', 16), t.listen]),
          ]),
          h('p', { class: 'nj-note nj-note-dim' }, [t.listenNote]),
        );
      } else if (which === 'phrases') {
        content.appendChild(h('p', { class: 'nj-note' }, [t.phrasesIntro]));
        const list = h('ol', { class: 'nj-phrases' });
        PHRASES.forEach((p, i) => {
          const chapter = PHRASE_CHAPTER[i];
          const current = chapter === this.chapterIndex && (this.mode === 'guided' || this.mode === 'free');
          const phrase = this.phraseText(i);
          list.appendChild(
            h('li', { class: `nj-phrase-row${current ? ' is-current' : ''}` }, [
              h('p', { class: 'nj-arabic nj-phrase-row-ar', lang: 'ar', dir: 'rtl' }, [arabicWords(ISRA_VERSE, p.from, p.to)]),
              phrase ? h('p', { class: 'nj-phrase-row-en' }, [quoteQuran(phrase)]) : null,
              h('button', {
                class: 'nj-text-btn',
                type: 'button',
                on: {
                  click: () => {
                    this.closePanels();
                    this.handlers.selectChapter(chapter);
                  },
                },
              }, [format(t.phraseChapter, { n: chapter + 1 }), ' — ', strings().content.chapters[CHAPTERS[chapter].id].title]),
            ]),
          );
        });
        content.appendChild(list);
      } else {
        content.appendChild(h('p', { class: 'nj-note' }, [t.relatedIntro]));
        for (const r of RELATED) {
          const nameAr = strings().digits === 'arab' ? null : h('span', { lang: 'ar', dir: 'rtl', class: 'nj-surah-ar' }, [SURAHS[r.surah]?.nameAr ?? '']);
          content.appendChild(h('h3', { class: 'nj-verse-range' }, [formatRange(r), ' ', nameAr]));
          content.appendChild(h('p', { class: 'nj-note' }, [r.surah === 17 ? t.related1760 : t.related5313]));
          const keys = keysInRange(r);
          keys.forEach((key, i) => content.appendChild(this.verseArticle(key, false, sharesNextExplanation(keys, i))));
        }
      }
      content.appendChild(
        h('div', { class: 'nj-sources-foot' }, [
          h('p', {}, [t.arabicSource, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, [t.tanzilLink])]),
          h('p', {}, [t.translationSource]),
        ]),
      );
    };
    for (const [b, k] of tabs) b.addEventListener('click', () => render(k));
    const tabBar = h('div', { class: 'nj-tabs', role: 'tablist' }, tabs.map(([b]) => b));
    this.pushDialog('verse', this.dialog(t.versesTitle, [tabBar, content], 'nj-dialog-verse'));
    render(tab);
  }

  /** Details of the current caption: its label, full text, verse and sources. */
  private openCitation(): void {
    const c = this.lastCaption;
    if (!c) return;
    const t = strings().ui.panels;
    const body = h('div', { class: 'nj-info' }, [this.sourceBlock(c.kind, c.text, c.refs, c.sources, c.ar)]);
    if (c.sources.length) body.appendChild(this.sourceList(c.sources));
    const actions = h('div', { class: 'nj-dialog-actions' }, [
      h('button', { class: 'nj-btn nj-btn-primary', type: 'button', on: { click: () => this.openVerse(c.refs.some((k) => k !== ISRA_VERSE) ? 'related' : 'verse') } }, [icon('book', 18), h('span', {}, [t.infoReadVerse])]),
    ]);
    this.pushDialog('cite', this.dialog(strings().content.sourceKinds[c.kind].label, [body, actions], 'nj-dialog-info'));
  }

  openSources(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const legend = h('ul', { class: 'nj-legend' });
    for (const kind of KINDS) legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    const group = (title: string, type: 'hadith' | 'tafsir' | 'sira' | 'history') => {
      const ids = (Object.keys(SOURCES) as SourceId[]).filter((id) => SOURCES[id].type === type);
      return h('section', {}, [h('h3', {}, [title]), this.sourceList(ids)]);
    };
    this.pushDialog('sources', this.dialog(t.sourcesTitle, [
      h('p', { class: 'nj-note' }, [t.sourcesIntro]),
      legend,
      h('section', {}, [
        h('h3', {}, [t.sourcesQuran]),
        h('p', {}, [t.arabicSource, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, [t.tanzilLink])]),
        h('p', {}, [t.translationSource]),
      ]),
      group(t.sourcesHadith, 'hadith'),
      group(t.sourcesTafsir, 'tafsir'),
      group(t.sourcesSira, 'sira'),
      group(t.sourcesHistory, 'history'),
      h('p', { class: 'nj-note nj-note-dim' }, [t.sourcesNote]),
    ], 'nj-dialog-sources'));
  }

  openChapters(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const list = h('ol', { class: 'nj-chapters' });
    CHAPTERS.forEach((ch: ChapterDef, i) => {
      const ct = c.chapters[ch.id];
      const current = i === this.chapterIndex && (this.mode === 'guided' || this.mode === 'free');
      const phrase = this.phraseText(PHRASE_CHAPTER.indexOf(i));
      const btn = h('button', {
        class: `nj-chapter-item${current ? ' is-current' : ''}`,
        type: 'button',
        aria: current ? { current: 'step', label: format(t.chapterGo, { n: i + 1 }) } : { label: format(t.chapterGo, { n: i + 1 }) },
        on: {
          click: () => {
            this.closePanels();
            this.handlers.selectChapter(i);
          },
        },
      }, [
        h('span', { class: 'nj-chapter-n' }, [num(i + 1)]),
        h('span', { class: 'nj-chapter-text' }, [
          h('span', { class: 'nj-chapter-title' }, [ct.title]),
          h('span', { class: 'nj-chapter-ar', lang: 'ar', dir: 'rtl' }, [ch.phraseAr]),
          h('span', { class: 'nj-chapter-sub' }, [phrase ? `${quoteQuran(phrase)} — ${formatVerseKey(ISRA_VERSE)}` : `${ct.subtitle} — ${formatVerseKey(ISRA_VERSE)}`]),
        ]),
        current ? h('span', { class: 'nj-chapter-current' }, [t.chapterCurrent]) : null,
      ]);
      list.appendChild(h('li', {}, [btn]));
    });
    this.pushDialog('chapters', this.dialog(t.chaptersTitle, [list], 'nj-dialog-chapters'));
  }

  openHelp(): void {
    const t = strings().ui.help;
    const controls = controlHelp(resolveLanguage());
    const list = (items: readonly string[]) => h('ul', { class: 'nj-moves' }, items.map((item) => h('li', {}, [item])));
    const table = (rows: ReadonlyArray<readonly [string, string]>) =>
      h('table', { class: 'nj-keys' }, [h('tbody', {}, rows.map(([k, v]) => h('tr', {}, [h('th', {}, [h('kbd', {}, [k])]), h('td', {}, [v])])))]);
    const desktop = h('section', {}, [h('h3', {}, [t.desktop]), list(controls.desktop), table(t.rows)]);
    const touch = h('section', {}, [h('h3', {}, [t.touch]), list(controls.touch), table(t.touchRows)]);
    const sections = this.opts.touch ? [touch, desktop] : [desktop, touch];
    this.pushDialog('help', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.guidedTitle]), h('p', {}, [t.guided])]),
      h('section', {}, [h('h3', {}, [t.exploreTitle]), h('p', {}, [t.explore])]),
      ...sections,
      h('p', { class: 'nj-note' }, [t.tip]),
    ], 'nj-dialog-help'));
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
      const id = `nj-set-${String(key)}`;
      const sel = h('select', { id, on: { change: () => change(key, parse(sel.value)) } });
      for (const [v, l] of options) {
        const o = h('option', {}, [l]);
        o.value = v;
        if (String(s[key]) === v) o.selected = true;
        sel.appendChild(o);
      }
      const lab = h('label', { class: 'nj-field' }, [h('span', { class: 'nj-field-label' }, [label]), sel, note ? h('span', { class: 'nj-field-note' }, [note]) : null]);
      lab.htmlFor = id;
      return lab;
    };
    const check = (key: 'soundEnabled' | 'reverseDrag' | 'hotspots' | 'names' | 'arabicCaptions' | 'laterBuildings', label: string) => {
      const input = h('input', { type: 'checkbox', on: { change: () => change(key, input.checked) } });
      input.checked = s[key];
      return h('label', { class: 'nj-field nj-field-check' }, [input, h('span', {}, [label])]);
    };
    const range = (key: 'volume' | 'walkSpeed' | 'lookSensitivity', label: string, min: number, max: number, step: number) => {
      const input = h('input', { type: 'range', on: { input: () => change(key, Number(input.value)) } });
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(s[key]);
      return h('label', { class: 'nj-field' }, [h('span', { class: 'nj-field-label' }, [label]), input]);
    };
    this.pushDialog('settings', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.language]), this.languagePicker(), h('p', { class: 'nj-field-note' }, [t.languageNote])]),
      h('section', {}, [
        h('h3', {}, [t.reading]),
        check('arabicCaptions', t.arabicCaptions),
        select('pace', t.pace, [['1', t.paceNormal], ['0.75', t.paceSlow]], (v) => Number(v)),
        select('continueMode', t.continueMode, [['wait', t.continueWait], ['auto', t.continueAuto]], (v) => v as Settings['continueMode']),
        select('textScale', t.textSize, [['1', t.textNormal], ['1.15', t.textLarge], ['1.3', t.textLarger]], (v) => Number(v)),
      ]),
      h('section', {}, [h('h3', {}, [t.sound]), check('soundEnabled', t.soundOn), range('volume', t.volume, 0, 1, 0.05)]),
      h('section', {}, [
        h('h3', {}, [t.view]),
        select('lightStyle', t.lightStyle, [['figure', t.lightFigure], ['point', t.lightPoint]], (v) => v as Settings['lightStyle']),
        check('laterBuildings', t.laterBuildings),
        check('names', t.names),
        check('hotspots', t.markers),
      ]),
      h('section', {}, [
        h('h3', {}, [t.comfort]),
        select('reducedMotion', t.motion, [['system', t.motionSystem], ['on', t.motionOn], ['off', t.motionOff]], (v) => v as Settings['reducedMotion'], t.motionNote),
        range('walkSpeed', controls.speed, speed.min, speed.max, speed.step),
        range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step),
        check('reverseDrag', controls.reverseDrag),
      ]),
      h('section', {}, [
        h('h3', {}, [t.graphics]),
        select('quality', t.quality, [['auto', t.qualityAuto], ['low', t.qualityLow], ['medium', t.qualityMedium], ['high', t.qualityHigh]], (v) => v as Settings['quality'], t.qualityNote),
      ]),
    ], 'nj-dialog-settings'));
  }

  openAbout(): void {
    const t = strings().ui.about;
    const c = strings().content;
    const legend = h('ul', { class: 'nj-legend' });
    for (const kind of KINDS) legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    this.pushDialog('about', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.purposeTitle]), h('p', {}, [t.purpose])]),
      h('section', {}, [h('h3', {}, [t.labelsTitle]), legend]),
      h('section', {}, [h('h3', {}, [t.depictionTitle]), h('p', {}, [t.depiction])]),
      h('section', {}, [h('h3', {}, [t.placesTitle]), h('p', {}, [t.places])]),
      h('section', {}, [
        h('h3', {}, [t.textsTitle]),
        h('p', {}, [t.arabic, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, ['tanzil.net'])]),
        h('p', {}, [t.translation]),
        h('p', {}, [t.hadith]),
        h('p', { class: 'nj-note-dim' }, [t.tanzilNotice]),
        h('pre', { class: 'nj-notice', lang: 'en', dir: 'ltr' }, [TANZIL_NOTICE]),
      ]),
      h('section', {}, [h('h3', {}, [t.audioTitle]), h('p', {}, [t.audio])]),
      h('section', {}, [h('h3', {}, [t.assetsTitle]), h('p', {}, [t.assets])]),
      h('section', {}, [h('h3', {}, [t.limitsTitle]), h('p', {}, [t.limits])]),
    ], 'nj-dialog-about'));
  }

  closePanels(): void {
    while (this.stack.length) {
      const top = this.stack[this.stack.length - 1];
      this.removeDialog(top.kind, top.kind === 'pause');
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
    for (const type of WAKING) window.removeEventListener(type, this.onActivity);
    window.clearTimeout(this.toastTimer);
    this.layer.remove();
  }

  // ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  /** The full verse 17:1 in Arabic and English (intro, completion, fallback). */
  private verseCard(title: string): HTMLElement {
    return h('figure', { class: 'nj-verse-card' }, [
      h('figcaption', { class: 'nj-verse-card-title' }, [this.badge('quran'), ' ', title]),
      h('p', { class: 'nj-arabic', lang: 'ar', dir: 'rtl' }, [arabicText(ISRA_VERSE), ' ', h('span', { class: 'nj-ayah-mark' }, [`﴿${arabicDigits(1)}﴾`])]),
      translationSource().kind === 'tafsir'
        ? this.translationBlock(ISRA_VERSE, 'nj-verse-en', false)
        : h('blockquote', { class: 'nj-verse-en' }, [quoteQuran(translationText(ISRA_VERSE))]),
      h('p', { class: 'nj-verse-cite' }, [format(strings().ui.intro.verseCite, { ref: formatVerseKey(ISRA_VERSE) })]),
    ]);
  }

  private verseArticle(key: VerseKey, highlightPhrase: boolean, sharesNext = false): HTMLElement {
    const { ayah } = parseVerseKey(key);
    const ar = h('p', { class: 'nj-arabic', lang: 'ar', dir: 'rtl' });
    if (highlightPhrase && key === ISRA_VERSE) {
      // Each phrase as its own span; the current chapter's phrase is highlighted.
      const words = arabicText(key).split(' ');
      let last = 0;
      PHRASES.forEach((p, i) => {
        if (p.from > last) ar.append(words.slice(last, p.from).join(' '), ' ');
        const isCurrent = PHRASE_CHAPTER[i] === this.chapterIndex && (this.mode === 'guided' || this.mode === 'free');
        ar.append(h('span', { class: `nj-ar-phrase${isCurrent ? ' is-current' : ''}` }, [words.slice(p.from, p.to).join(' ')]), ' ');
        last = p.to;
      });
      if (last < words.length) ar.append(words.slice(last).join(' '), ' ');
    } else {
      ar.append(arabicText(key), ' ');
    }
    ar.appendChild(h('span', { class: 'nj-ayah-mark' }, [`﴿${arabicDigits(ayah)}﴾`]));
    return h('article', { class: 'nj-verse', aria: { label: formatVerseKey(key) } }, [ar, sharesNext ? null : this.translationBlock(key)]);
  }

  /**
   * The verse's companion text in the current language. In Arabic it is an
   * explanation (al-Tafsir al-Muyassar), so it carries a visible tafsir label.
   */
  private translationBlock(key: VerseKey, cls = 'nj-translation', withNumber = true): HTMLElement {
    const src = translationSource();
    const dir = src.lang === 'ar' || src.lang === 'ckb' ? 'rtl' : 'ltr';
    const label = src.kind === 'tafsir' ? h('span', { class: 'nj-tafsir-label' }, [strings().ui.panels.tafsirLabel]) : null;
    return h('p', { class: `${cls}${label ? ' nj-tafsir' : ''}`, lang: src.lang, dir }, [
      withNumber ? h('span', { class: 'nj-verse-num' }, [verseLabel(key)]) : null,
      withNumber ? ' ' : null,
      label,
      label ? ' ' : null,
      translationText(key),
    ]);
  }

  /** The words of phrase `i` of 17:1 in the companion text; empty in Arabic, where the Quran phrase itself is shown. */
  private phraseText(i: number): string {
    if (i < 0 || strings().lang === 'ar') return '';
    return strings().content.phrases[i] ?? '';
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const currentLang = strings().lang;
    return h(
      'div',
      { class: 'nj-lang', role: 'group', aria: { label: strings().ui.settings.language } },
      LANGUAGES.map((l) =>
        h('button', {
          class: `nj-btn nj-btn-ghost nj-lang-btn${l.code === currentLang ? ' is-active' : ''}`,
          type: 'button',
          lang: l.code,
          dir: l.code === 'en' ? 'ltr' : 'rtl',
          aria: { pressed: String(l.code === currentLang) },
          on: { click: () => (l.code === currentLang ? undefined : chooseLanguage(l.code)) },
        }, [l.name]),
      ),
    );
  }

  private sourceList(ids: readonly SourceId[]): HTMLElement {
    const t = strings().ui.panels;
    return h('ul', { class: 'nj-source-list' }, ids.map((id) => {
      const s = SOURCES[id];
      const tx = strings().content.sources[id];
      return h('li', {}, [
        h('p', { class: 'nj-source-cite' }, [tx.cite]),
        h('p', { class: 'nj-source-detail' }, [tx.detail]),
        s.url ? h('a', { class: 'nj-ext-link', href: s.url, target: '_blank', rel: 'noopener noreferrer' }, [icon('link', 14), `${t.open}: ${s.url.replace('https://', '')}`]) : null,
      ]);
    }));
  }

  private userPause(): void {
    if (this.mode !== 'guided' && this.mode !== 'free') return;
    if (this.hasDialog('pause')) return;
    this.pushDialog('pause', this.buildPause(), false);
    this.handlers.pauseChanged(true);
  }

  private buildPause(): HTMLElement {
    const t = strings().ui.panels;
    const resume = h('button', { class: 'nj-btn nj-btn-primary', type: 'button', on: { click: () => this.removeDialog('pause', true) } }, [icon('play', 18), h('span', {}, [t.resume])]);
    const item = (label: string, fn: () => void) => h('button', { class: 'nj-btn nj-btn-secondary', type: 'button', on: { click: fn } }, [label]);
    return this.dialog(t.pauseTitle, [
      h('div', { class: 'nj-menu' }, [
        resume,
        item(strings().ui.hud.verse, () => this.openVerse('verse')),
        item(t.restartChapter, () => {
          this.closePanels();
          this.handlers.restartChapter();
        }),
        item(t.restartAll, () => {
          this.closePanels();
          this.handlers.restartExperience();
        }),
        item(strings().ui.hud.chapters, () => this.openChapters()),
        item(strings().ui.panels.placesTitle, () => this.openPlaces()),
        item(strings().ui.hud.sources, () => this.openSources()),
        item(strings().ui.hud.settings, () => this.openSettings()),
        item(strings().ui.help.title, () => this.openHelp()),
        item(strings().ui.about.title, () => this.openAbout()),
        item(t.mainMenu, () => {
          this.closePanels();
          this.handlers.toIntro();
        }),
        h('a', { class: 'nj-btn nj-btn-ghost', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 18), h('span', {}, [t.exitSite])]),
      ]),
    ], 'nj-dialog-pause', true, () => this.removeDialog('pause', true));
  }

  private exitClick(e: MouseEvent): void {
    e.preventDefault();
    this.handlers.exitToSite();
  }

  private dialog(title: string, content: Array<Node | null>, cls: string, closable = true, onClose?: () => void): HTMLElement {
    const t = strings().ui.panels;
    const id = `nj-dlg-${Math.random().toString(36).slice(2, 9)}`;
    const close = h('button', { class: 'nj-icon-btn nj-dialog-close', type: 'button', aria: { label: t.close }, title: t.close }, [icon('close')]);
    const doClose = () => {
      if (onClose) onClose();
      else this.popDialog();
    };
    close.addEventListener('click', doClose);
    const body = h('div', { class: 'nj-dialog-body' });
    append(body, content);
    const panel = h('div', { class: `nj-dialog ${cls}`, role: 'dialog', aria: { modal: 'true', labelledby: id } }, [
      h('header', { class: 'nj-dialog-head' }, [h('h2', { id }, [title]), closable ? close : null]),
      body,
    ]);
    const backdrop = h('div', { class: 'nj-backdrop' }, [panel]);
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
    const first = focusable(el).find((x) => !x.classList.contains('nj-dialog-close')) ?? focusable(el)[0];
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
    this.notifyPanels();
  }

  private notifyPanels(): void {
    const open = this.panelOpen;
    if (open !== this.panelWasOpen) {
      this.panelWasOpen = open;
      this.handlers.panelChanged(open);
    }
    this.root.classList.toggle('nj-has-dialog', this.stack.length > 0);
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
    if (typing) return;
    if (this.mode === 'guided' && this.stack.length === 0) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.handlers.seekBy((e.key === 'ArrowRight') === (strings().dir === 'ltr') ? 5 : -5);
        return;
      }
      if (target === this.scrub && e.key === 'Home') {
        e.preventDefault();
        this.handlers.seek(this.chapterIndex, 0);
        return;
      }
    }
    if (e.repeat) return;
    const inGame = this.mode === 'guided' || this.mode === 'free';
    const dialogOpen = this.stack.length > 0;
    if (/^Digit[1-7]$/.test(e.code) && inGame && !dialogOpen) {
      this.handlers.selectChapter(Number(e.code.slice(5)) - 1);
      return;
    }
    switch (e.code) {
      case 'KeyP':
        if (inGame && !dialogOpen) this.userPause();
        break;
      case 'KeyH':
        if (!this.hasDialog('help') && this.mode !== 'loading') this.openHelp();
        break;
      case 'KeyV':
        if (!dialogOpen && this.mode !== 'loading') this.openVerse('verse');
        break;
      case 'KeyC':
        if (!dialogOpen && this.mode !== 'loading' && this.mode !== 'fallback') this.openChapters();
        break;
      case 'KeyL':
        if (!dialogOpen && inGame) this.openPlaces();
        break;
      case 'KeyM':
        if (this.mode !== 'loading' && this.mode !== 'fallback') this.handlers.toggleSound();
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

  private citeLine(refs: readonly VerseKey[], sources: readonly SourceId[]): string {
    const parts: string[] = [];
    if (refs.length) parts.push(refs.length === 1 ? formatVerseKey(refs[0]) : formatRefList(refs));
    for (const s of sources) parts.push(strings().content.sources[s].cite);
    return parts.join(sep());
  }

  private badge(kind: SourceKind): HTMLElement {
    return h('span', { class: `nj-badge nj-badge-${kind}` }, [strings().content.sourceKinds[kind].label]);
  }

  private sourceBlock(kind: SourceKind, text: string, refs: readonly VerseKey[], sources: readonly SourceId[], ar?: string): HTMLElement {
    const quoted = kind === 'quran';
    const cite = this.citeLine(refs, sources);
    // In Arabic the text of a Quran block is the Quran itself; the verified Uthmani words replace it.
    const arabicOnly = quoted && !!ar && strings().lang === 'ar';
    return h('div', { class: `nj-source nj-source-${kind}` }, [
      this.badge(kind),
      quoted && ar ? h('p', { class: 'nj-source-ar', lang: 'ar', dir: 'rtl' }, [ar]) : null,
      arabicOnly ? null : h(quoted ? 'blockquote' : 'p', { class: 'nj-source-text' }, [quoted ? quoteQuran(text) : text]),
      cite ? h('p', { class: 'nj-source-ref' }, [`— ${cite}`]) : null,
    ]);
  }

  private sectionBlock(s: ObjectSection, text: string): HTMLElement {
    return this.sourceBlock(s.kind, text, s.refs, s.sources ?? [], s.ar);
  }

  private iconButton(name: string, label: string, fn: () => void, cls = 'nj-icon-btn'): HTMLButtonElement {
    return h('button', { class: cls, type: 'button', title: label, aria: { label }, on: { click: fn } }, [icon(name)]);
  }

  private textButton(label: string, fn: () => void): HTMLButtonElement {
    return h('button', { class: 'nj-text-btn', type: 'button', on: { click: fn } }, [label]);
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
    this.root.style.setProperty('--nj-text-scale', String(this.settings.textScale));
    this.root.classList.toggle('nj-reduce-motion', resolveReducedMotion(this.settings));
  }
}

