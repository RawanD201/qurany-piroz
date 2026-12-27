/**
 * The DOM interface layered over the canvas: loading screen, intro, fallback
 * screen (with a text-only version of the story), HUD (chapter + references,
 * captions with source labels, inspect prompt, guided transport
 * bar), dialogs (object info, verse reader, chapters, settings, help, about,
 * pause menu), completion screen and toasts.
 *
 * Security: built with textContent only (see ui/dom.ts); never innerHTML.
 * Accessibility: native buttons/inputs, labelled dialogs with focus trapping,
 * Esc to close, visible focus, aria-live captions/toasts, reduced motion.
 */
import type { Settings } from '../core/settings';
import { PLAYBACK_SPEEDS, resolveReducedMotion } from '../core/settings';
import type { BibleRef, ChapterDef, ObjectId, SourceKind, VerseKey, VerseRange } from '../core/types';
import { CHAPTERS } from '../content/chapters';
import { OBJECTS, type ObjectSection } from '../content/objects';
import {
  PASSAGES,
  SURAHS,
  TANZIL_NOTICE,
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
import { LANGUAGES, chooseLanguage, format, num, strings, resolveLanguage } from '../i18n';
import { append, arabicDigits, clear, focusable, h, icon, setText } from './dom';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

/** Anything the viewer does brings the hidden controls back. */
const WAKING = ['pointermove', 'pointerdown', 'keydown', 'focusin'] as const;
/** The controls leave the picture after this long without a move (ms). */
const IDLE_AFTER = 3500;

export type AppMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'fallback';

export interface CaptionData {
  kind: SourceKind;
  /** Already-localised text (for 'quran': the verbatim translation excerpt). */
  text: string;
  refs: VerseKey[];
  /** For 'bible' captions: the Genesis verse quoted. */
  bible?: BibleRef[];
}

export interface UIHandlers {
  start(mode: 'guided' | 'free'): void;
  pauseChanged(paused: boolean): void;
  restartChapter(): void;
  restartExperience(): void;
  toIntro(): void;
  selectChapter(index: number): void;
  togglePlay(): void;
  /** Jump to `progress` (0–1) of a chapter in the guided journey. */
  seek(index: number, progress: number): void;
  /** Jump by some seconds within the current chapter. */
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
}

export interface UIOptions {
  mainSiteUrl: string;
  touch: boolean;
}

type DialogKind = 'info' | 'verses' | 'chapters' | 'settings' | 'help' | 'about' | 'pause';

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

  // Screens
  private readonly screen: HTMLDivElement;
  private loadingBar: HTMLDivElement | null = null;
  private loadingMsg: HTMLParagraphElement | null = null;

  // HUD
  private readonly hud: HTMLDivElement;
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
  /** The whole journey as a slider: one segment per chapter, as long as it lasts. */
  private readonly scrub: HTMLDivElement;
  private readonly segments: HTMLDivElement[] = [];
  private readonly fills: HTMLDivElement[] = [];
  private readonly scrubTip: HTMLDivElement;
  private scrubbing = false;
  private readonly titleCard: HTMLDivElement;
  /** When the viewer last moved, touched or pressed something. */
  private lastActive = 0;
  /** When the controls last came back after hiding. */
  private wokeAt = 0;
  private idle = false;
  private readonly freeBar: HTMLDivElement;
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

    this.layer = h('div', { class: 'nf-ui' });
    this.root.appendChild(this.layer);
    this.root.classList.toggle('nf-touch', opts.touch);

    // ---------------------------------------------------------------- HUD
    this.chapterNum = h('span', { class: 'nf-chapter-num' });
    this.chapterTitle = h('span', { class: 'nf-chapter-title' });
    this.chapterSub = h('span', { class: 'nf-chapter-sub' });
    this.chapterRefs = h('button', {
      class: 'nf-chapter-refs',
      type: 'button',
      on: { click: () => this.openChapterVerses() },
    });
    const chapterCard = h('div', { class: 'nf-chapter-card' }, [
      h('button', { class: 'nf-chapter-head', type: 'button', aria: { label: t.hud.chapters }, on: { click: () => this.openChapters() } }, [
        this.chapterNum,
        this.chapterTitle,
        this.chapterSub,
      ]),
      this.chapterRefs,
    ]);
    const actions = h('div', { class: 'nf-hud-actions' }, [
      this.iconButton('book', t.hud.verses, () => this.openChapterVerses()),
      this.iconButton('list', t.hud.chapters, () => this.openChapters()),
      this.iconButton('help', t.hud.help, () => this.openHelp()),
      this.iconButton('gear', t.hud.settings, () => this.openSettings()),
      this.iconButton('pause', t.hud.pause, () => this.userPause()),
    ]);

    this.captionBadge = h('span', { class: 'nf-badge' });
    this.captionText = h('span', { class: 'nf-caption-text' });
    this.captionRefs = h('span', { class: 'nf-caption-refs' });
    this.caption = h('button', {
      class: 'nf-caption',
      type: 'button',
      aria: { live: 'polite' },
      title: t.hud.captionHint,
      on: { click: () => this.openCaptionVerses() },
    }, [this.captionBadge, this.captionText, this.captionRefs]);
    this.caption.hidden = true;

    this.promptText = h('span', { class: 'nf-prompt-text' });
    this.prompt = h('div', { class: 'nf-prompt', aria: { live: 'polite' } }, [h('kbd', {}, [t.hud.inspectKey]), this.promptText]);
    this.prompt.hidden = true;
    this.inspectBtn = h('button', { class: 'nf-inspect-btn', type: 'button', on: { click: () => this.handlers.inspect() } });
    this.inspectBtn.hidden = true;

    this.playBtn = this.iconButton('pause', t.transport.pause, () => this.handlers.togglePlay(), 'nf-tbtn nf-tbtn-play');
    this.speedBtn = h('button', { class: 'nf-tbtn nf-tbtn-speed', type: 'button', on: { click: () => this.cycleSpeed() } });
    this.scrubTip = h('div', { class: 'nf-scrub-tip', aria: { hidden: 'true' } });
    this.scrubTip.hidden = true;
    this.scrub = h('div', {
      class: 'nf-scrub',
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
    for (const ch of CHAPTERS) {
      const fill = h('div', { class: 'nf-seg-fill' });
      const seg = h('div', { class: 'nf-seg' }, [h('div', { class: 'nf-seg-track' }, [fill])]);
      seg.style.flexGrow = String(ch.duration);
      this.segments.push(seg);
      this.fills.push(fill);
      this.scrub.appendChild(seg);
    }
    this.scrub.appendChild(this.scrubTip);
    this.transport = h('div', { class: 'nf-transport', role: 'toolbar', aria: { label: t.hud.narration } }, [
      this.scrub,
      h('div', { class: 'nf-transport-row' }, [
        this.iconButton('prev', t.transport.prev, () => this.handlers.prev(), 'nf-tbtn nf-flip-rtl'),
        this.playBtn,
        this.iconButton('replay', t.transport.replay, () => this.handlers.replay(), 'nf-tbtn'),
        this.iconButton('next', t.transport.next, () => this.handlers.next(), 'nf-tbtn nf-flip-rtl'),
        this.speedBtn,
        h('span', { class: 'nf-transport-spacer' }),
        h('button', { class: 'nf-btn nf-btn-ghost nf-explore-btn', type: 'button', title: t.transport.exploreHint, on: { click: () => this.handlers.exploreHere() } }, [
          icon('walk', 18),
          h('span', {}, [t.transport.explore]),
        ]),
      ]),
    ]);

    this.freeBar = h('div', { class: 'nf-freebar' }, [
      h('button', { class: 'nf-btn nf-btn-ghost', type: 'button', on: { click: () => this.handlers.watchGuided() } }, [icon('film', 18), h('span', {}, [t.hud.watchChapter])]),
    ]);

    // Repeats what the chapter card already says, so screen readers skip it.
    this.titleCard = h('div', { class: 'nf-title-card', aria: { hidden: 'true' } });
    this.hud = h('div', { class: 'nf-hud' }, [
      this.titleCard,
      h('div', { class: 'nf-hud-top' }, [chapterCard, actions]),
      h('div', { class: 'nf-hud-bottom' }, [this.prompt, this.inspectBtn, this.caption, this.transport, this.freeBar]),
    ]);

    this.toastEl = h('div', { class: 'nf-toast', role: 'status', aria: { live: 'polite' } });
    this.dialogs = h('div', { class: 'nf-dialogs' });
    this.screen = h('div', { class: 'nf-screen' });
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
      this.loadingBar = h('div', { class: 'nf-loading-fill' });
      this.loadingMsg = h('p', { class: 'nf-loading-msg', aria: { live: 'polite' } });
      this.screen.appendChild(
        h('div', { class: 'nf-loading' }, [
          h('h1', { class: 'nf-title' }, [t.app.title]),
          h('p', { class: 'nf-loading-label' }, [t.app.loading.title]),
          h('div', { class: 'nf-loading-bar', role: 'progressbar', aria: { label: t.app.loading.title, valuemin: '0', valuemax: '100' } }, [this.loadingBar]),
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
    const legend = h('ul', { class: 'nf-legend' });
    for (const kind of ['quran', 'summary', 'interpretation', 'bible', 'reconstruction'] as SourceKind[]) {
      legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    }
    const begin = h('button', { class: 'nf-btn nf-btn-primary nf-btn-big', type: 'button', on: { click: () => this.handlers.start('guided') } }, [
      h('span', { class: 'nf-btn-label' }, [t.intro.begin]),
      h('span', { class: 'nf-btn-hint' }, [t.intro.beginHint]),
    ]);
    const card = h('div', { class: 'nf-intro', role: 'region', aria: { label: t.app.title } }, [
      this.languagePicker(),
      h('p', { class: 'nf-kicker' }, [t.intro.kicker]),
      h('h1', { class: 'nf-title' }, [t.app.title]),
      h('p', { class: 'nf-lead' }, [t.intro.lead]),
      h('div', { class: 'nf-intro-actions' }, [
        begin,
        h('button', { class: 'nf-btn nf-btn-secondary nf-btn-big', type: 'button', on: { click: () => this.handlers.start('free') } }, [
          h('span', { class: 'nf-btn-label' }, [t.intro.explore]),
          h('span', { class: 'nf-btn-hint' }, [t.intro.exploreHint]),
        ]),
      ]),
      h('div', { class: 'nf-intro-links' }, [
        this.textButton(t.intro.chapters, () => this.openChapters()),
        this.textButton(t.intro.settings, () => this.openSettings()),
        this.textButton(t.intro.controls, () => this.openHelp()),
        this.textButton(t.intro.about, () => this.openAbout()),
        h('a', { class: 'nf-text-btn nf-exit-link', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 16), t.intro.exit]),
      ]),
      h('details', { class: 'nf-intro-details' }, [
        h('summary', {}, [t.intro.legendTitle]),
        legend,
        h('p', { class: 'nf-note' }, [t.intro.arkNote]),
      ]),
      h('p', { class: 'nf-note' }, [t.intro.depiction]),
      h('p', { class: 'nf-note nf-note-dim' }, [t.intro.soundNote]),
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
    const story = h('div', { class: 'nf-story' });
    CHAPTERS.forEach((ch, i) => {
      const ct = c.chapters[ch.id];
      const sec = h('section', { class: 'nf-story-chapter' }, [
        h('h3', {}, [`${num(i + 1)}. ${ct.title}`]),
        h('p', { class: 'nf-chapter-sub' }, [ct.subtitle]),
      ]);
      for (const cue of ch.cues) {
        sec.appendChild(this.sourceBlock(cue.kind, ct.cues[cue.key] ?? '', cue.refs, cue.bible));
      }
      sec.appendChild(this.textButton(t.fallback.readVerses, () => this.openVerses(ch.reading)));
      story.appendChild(sec);
    });
    const actions = h('div', { class: 'nf-intro-actions' });
    if (reason !== 'no-webgl') {
      actions.appendChild(h('button', { class: 'nf-btn nf-btn-primary', type: 'button', on: { click: () => window.location.reload() } }, [t.fallback.reload]));
    }
    actions.appendChild(h('a', { class: 'nf-btn nf-btn-secondary', href: this.opts.mainSiteUrl }, [t.intro.exit]));
    this.screen.appendChild(
      h('div', { class: 'nf-fallback', role: 'region', aria: { label: title } }, [
        h('h1', { class: 'nf-title' }, [title]),
        h('p', { class: 'nf-lead' }, [body]),
        detail ? h('p', { class: 'nf-note nf-note-dim' }, [detail]) : null,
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
    const exploreBtn = h('button', { class: 'nf-btn nf-btn-primary', type: 'button', on: { click: () => this.handlers.exploreHere() } }, [icon('walk', 18), h('span', {}, [t.complete.explore])]);
    this.screen.appendChild(
      h('div', { class: 'nf-complete', role: 'region', aria: { label: t.complete.title } }, [
        h('h1', { class: 'nf-title' }, [t.complete.title]),
        h('p', { class: 'nf-lead' }, [t.complete.body]),
        this.sourceBlock('quran', strings().content.chapters.judi.cues.j6, ['54:15']),
        h('div', { class: 'nf-intro-actions' }, [
          exploreBtn,
          h('button', { class: 'nf-btn nf-btn-secondary', type: 'button', on: { click: () => this.handlers.restartExperience() } }, [t.complete.restart]),
        ]),
        h('div', { class: 'nf-intro-links' }, [
          this.textButton(t.complete.passages, () => this.openVerses(PASSAGES)),
          this.textButton(t.intro.about, () => this.openAbout()),
          h('a', { class: 'nf-text-btn', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [t.intro.exit]),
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
    if (mode !== 'guided') {
      this.setCaption(null);
      this.hideTitle();
    }
    this.wake();
    if (mode !== 'free') this.setFocus(null);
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
      this.scrub.setAttribute('aria-valuetext', `${this.chapterNum.textContent}: ${this.chapterTitle.textContent}`);
    }
    this.updateIdle(playing);
  }

  /** The chapter's name across the picture for a few seconds, as it begins. */
  showTitle(index: number): void {
    const ct = strings().content.chapters[CHAPTERS[index].id];
    clear(this.titleCard);
    append(this.titleCard, [
      h('span', { class: 'nf-title-num' }, [format(strings().ui.hud.chapterOf, { n: index + 1, total: CHAPTERS.length })]),
      h('span', { class: 'nf-title-name' }, [ct.title]),
      h('span', { class: 'nf-title-sub' }, [ct.subtitle]),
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
    this.root.classList.remove('nf-idle');
  }

  /** While the journey plays and nobody touches anything, only the picture and the captions stay. */
  private updateIdle(playing: boolean): void {
    const rest =
      playing &&
      this.stack.length === 0 &&
      !this.scrubbing &&
      performance.now() - this.lastActive > IDLE_AFTER &&
      (this.opts.touch || !this.hud.querySelector('.nf-hud-top:hover, .nf-transport:hover')) &&
      !this.hud.querySelector(':focus-visible');
    if (rest === this.idle) return;
    this.idle = rest;
    this.root.classList.toggle('nf-idle', rest);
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
    this.handlers.seek(at.index, at.u);
  }

  private scrubCancel(): void {
    this.scrubbing = false;
    this.scrubTip.hidden = true;
    for (const seg of this.segments) seg.classList.remove('is-over');
  }

  setCaption(caption: CaptionData | null): void {
    this.lastCaption = caption;
    if (!caption || !caption.text) {
      this.caption.hidden = true;
      return;
    }
    clear(this.captionBadge);
    this.captionBadge.className = `nf-badge nf-badge-${caption.kind}`;
    setText(this.captionBadge, strings().content.sourceKinds[caption.kind].label);
    const quoted = this.isQuoted(caption.kind);
    setText(this.captionText, this.quote(caption.kind, caption.text));
    this.captionText.classList.toggle('is-quote', quoted);
    setText(this.captionRefs, this.refLabel(caption.refs, caption.bible));
    this.caption.classList.toggle('has-refs', caption.refs.length > 0);
    this.caption.hidden = false;
    // Restart the fade-in.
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

  setPaused(paused: boolean): void {
    if (paused && !this.hasDialog('pause')) this.pushDialog('pause', this.buildPause(), false);
    else if (!paused && this.hasDialog('pause')) this.removeDialog('pause', false);
  }

  // ---------------------------------------------------------------------------
  // Dialogs
  // ---------------------------------------------------------------------------

  openInfo(id: ObjectId): void {
    const def = OBJECTS[id];
    const tx = strings().content.objects[id];
    const t = strings().ui.panels;
    const body = h('div', { class: 'nf-info' });
    for (const s of def.sections) body.appendChild(this.sectionBlock(s, tx.sections[s.key] ?? ''));
    const actions = h('div', { class: 'nf-dialog-actions' }, [
      h('button', { class: 'nf-btn nf-btn-primary', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(def.refs), def.refs) } }, [icon('book', 18), h('span', {}, [t.infoReadVerses])]),
    ]);
    this.pushDialog('info', this.dialog(tx.name, [body, actions], 'nf-dialog-info'));
  }

  openVerses(ranges: readonly VerseRange[], highlight?: readonly VerseKey[]): void {
    const t = strings().ui.panels;
    const chapterRanges = ranges.length ? ranges : CHAPTERS[this.chapterIndex].reading;
    const list = h('div', { class: 'nf-verses' });
    const tabA = h('button', { class: 'nf-tab', type: 'button', role: 'tab' }, [t.versesThisChapter]);
    const tabB = h('button', { class: 'nf-tab', type: 'button', role: 'tab' }, [t.versesAll]);
    const render = (rs: readonly VerseRange[], hl?: readonly VerseKey[]) => {
      clear(list);
      let first: HTMLElement | null = null;
      for (const r of rs) {
        // In Kurdish and Arabic formatRange already gives the Arabic surah name.
        const rtl = strings().dir === 'rtl';
        list.appendChild(h('h3', { class: 'nf-verse-range' }, [formatRange(r), rtl ? null : ' ', rtl ? null : h('span', { lang: 'ar', dir: 'rtl', class: 'nf-surah-ar' }, [SURAHS[r.surah]?.nameAr ?? ''])]));
        const keys = keysInRange(r);
        keys.forEach((key, i) => {
          const { ayah } = parseVerseKey(key);
          const isHl = !!hl && hl.includes(key);
          const item = h('article', { class: `nf-verse${isHl ? ' is-highlight' : ''}`, aria: { label: formatVerseKey(key) } }, [
            h('p', { class: 'nf-arabic', lang: 'ar', dir: 'rtl' }, [arabicText(key), ' ', h('span', { class: 'nf-ayah-mark' }, [`﴿${arabicDigits(ayah)}﴾`])]),
            // al-Muyassar repeats one explanation over a group of verses: show it once, after the last.
            sharesNextExplanation(keys, i) ? null : this.translationBlock(key),
          ]);
          if (isHl && !first) first = item;
          list.appendChild(item);
        });
      }
      tabA.setAttribute('aria-selected', String(rs === chapterRanges));
      tabB.setAttribute('aria-selected', String(rs === PASSAGES));
      list.scrollTop = 0;
      if (first) requestAnimationFrame(() => first!.scrollIntoView({ block: 'center' }));
    };
    tabA.addEventListener('click', () => render(chapterRanges, highlight));
    tabB.addEventListener('click', () => render(PASSAGES, highlight));
    const tabs = h('div', { class: 'nf-tabs', role: 'tablist' }, [tabA, tabB]);
    const footer = h('div', { class: 'nf-sources' }, [
      h('p', {}, [t.versesArabicSource, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, [t.tanzilLink])]),
      h('p', {}, [t.versesTranslationSource]),
      h('p', { class: 'nf-note-dim' }, [t.versesNote]),
    ]);
    this.pushDialog('verses', this.dialog(t.versesTitle, [tabs, list, footer], 'nf-dialog-verses'));
    render(chapterRanges, highlight);
  }

  openChapters(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const list = h('ol', { class: 'nf-chapters' });
    CHAPTERS.forEach((ch: ChapterDef, i) => {
      const ct = c.chapters[ch.id];
      const current = i === this.chapterIndex && (this.mode === 'guided' || this.mode === 'free');
      const btn = h('button', {
        class: `nf-chapter-item${current ? ' is-current' : ''}`,
        type: 'button',
        aria: current ? { current: 'step', label: format(t.chapterGo, { n: i + 1 }) } : { label: format(t.chapterGo, { n: i + 1 }) },
        on: {
          click: () => {
            this.closePanels();
            this.handlers.selectChapter(i);
          },
        },
      }, [
        h('span', { class: 'nf-chapter-n' }, [num(i + 1)]),
        h('span', { class: 'nf-chapter-text' }, [
          h('span', { class: 'nf-chapter-title' }, [ct.title]),
          h('span', { class: 'nf-chapter-sub' }, [ct.subtitle]),
          h('span', { class: 'nf-chapter-refs-small' }, [formatRefList(ch.refs)]),
        ]),
        current ? h('span', { class: 'nf-chapter-current' }, [t.chapterCurrent]) : null,
      ]);
      list.appendChild(h('li', {}, [btn]));
    });
    this.pushDialog('chapters', this.dialog(t.chaptersTitle, [list], 'nf-dialog-chapters'));
  }

  openHelp(): void {
    const t = strings().ui.help;
    const controls = controlHelp(resolveLanguage());
    const list = (items: readonly string[]) => h('ul', { class: 'nf-moves' }, items.map((item) => h('li', {}, [item])));
    const table = (rows: ReadonlyArray<readonly [string, string]>) =>
      h('table', { class: 'nf-keys' }, [
        h('tbody', {}, rows.map(([k, v]) => h('tr', {}, [h('th', { aria: { label: k } }, [h('kbd', {}, [k])]), h('td', {}, [v])]))),
      ]);
    const desktop = h('section', {}, [h('h3', {}, [t.desktop]), list(controls.desktop), table(t.rows)]);
    const touch = h('section', {}, [h('h3', {}, [t.touch]), list(controls.touch), table(t.touchRows)]);
    const sections = this.opts.touch ? [touch, desktop] : [desktop, touch];
    this.pushDialog('help', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.guidedTitle]), h('p', {}, [t.guided])]),
      ...sections,
      h('p', { class: 'nf-note' }, [t.tip]),
    ], 'nf-dialog-help'));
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
      const id = `nf-set-${String(key)}`;
      const sel = h('select', { id, on: { change: () => change(key, parse(sel.value)) } });
      for (const [v, l] of options) {
        const o = h('option', {}, [l]);
        o.value = v;
        if (String(s[key]) === v) o.selected = true;
        sel.appendChild(o);
      }
      const lab = h('label', { class: 'nf-field' }, [h('span', { class: 'nf-field-label' }, [label]), sel, note ? h('span', { class: 'nf-field-note' }, [note]) : null]);
      lab.htmlFor = id;
      return lab;
    };
    const check = (key: 'soundEnabled' | 'reverseDrag' | 'hotspots', label: string) => {
      const input = h('input', { type: 'checkbox', on: { change: () => change(key, input.checked) } });
      input.checked = s[key];
      return h('label', { class: 'nf-field nf-field-check' }, [input, h('span', {}, [label])]);
    };
    const range = (key: 'volume' | 'walkSpeed' | 'lookSensitivity', label: string, min: number, max: number, step: number) => {
      const input = h('input', { type: 'range', on: { input: () => change(key, Number(input.value)) } });
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(s[key]);
      return h('label', { class: 'nf-field' }, [h('span', { class: 'nf-field-label' }, [label]), input]);
    };
    this.pushDialog('settings', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.language]), this.languagePicker(), h('p', { class: 'nf-field-note' }, [t.languageNote])]),
      h('section', {}, [
        h('h3', {}, [t.graphics]),
        select('quality', t.quality, [['auto', t.qualityAuto], ['low', t.qualityLow], ['medium', t.qualityMedium], ['high', t.qualityHigh]], (v) => v as Settings['quality'], t.qualityNote),
      ]),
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
    ], 'nf-dialog-settings'));
  }

  openAbout(): void {
    const t = strings().ui.about;
    const c = strings().content;
    const legend = h('ul', { class: 'nf-legend' });
    for (const kind of ['quran', 'summary', 'interpretation', 'bible', 'reconstruction'] as SourceKind[]) {
      legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    }
    this.pushDialog('about', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.purposeTitle]), h('p', {}, [t.purpose])]),
      h('section', {}, [h('h3', {}, [t.labelsTitle]), legend]),
      h('section', {}, [h('h3', {}, [t.depictionTitle]), h('p', {}, [t.depiction])]),
      h('section', {}, [
        h('h3', {}, [t.textsTitle]),
        h('p', {}, [t.arabic, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, ['tanzil.net'])]),
        h('p', {}, [t.translation]),
        h('p', {}, [t.bible]),
        h('p', { class: 'nf-note-dim' }, [t.tanzilNotice]),
        h('pre', { class: 'nf-notice' }, [TANZIL_NOTICE]),
      ]),
      h('section', {}, [h('h3', {}, [t.assetsTitle]), h('p', {}, [t.assets])]),
      h('section', {}, [h('h3', {}, [t.limitsTitle]), h('p', {}, [t.limits])]),
    ], 'nf-dialog-about'));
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

  private userPause(): void {
    if (this.mode !== 'guided' && this.mode !== 'free') return;
    if (this.hasDialog('pause')) return;
    this.pushDialog('pause', this.buildPause(), false);
    this.handlers.pauseChanged(true);
  }

  private buildPause(): HTMLElement {
    const t = strings().ui.panels;
    const resume = h('button', { class: 'nf-btn nf-btn-primary', type: 'button', on: { click: () => this.removeDialog('pause', true) } }, [icon('play', 18), h('span', {}, [t.resume])]);
    const item = (label: string, fn: () => void) => h('button', { class: 'nf-btn nf-btn-secondary', type: 'button', on: { click: fn } }, [label]);
    return this.dialog(t.pauseTitle, [
      h('div', { class: 'nf-menu' }, [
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
        item(t.mainMenu, () => {
          this.closePanels();
          this.handlers.toIntro();
        }),
        h('a', { class: 'nf-btn nf-btn-ghost', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 18), h('span', {}, [t.exitSite])]),
      ]),
    ], 'nf-dialog-pause', /* closable */ true, () => this.removeDialog('pause', true));
  }

  private exitClick(e: MouseEvent): void {
    // Let the app release resources before navigating.
    e.preventDefault();
    this.handlers.exitToSite();
  }

  private dialog(title: string, content: Array<Node | null>, cls: string, closable = true, onClose?: () => void): HTMLElement {
    const t = strings().ui.panels;
    const id = `nf-dlg-${Math.random().toString(36).slice(2, 9)}`;
    const close = h('button', { class: 'nf-icon-btn nf-dialog-close', type: 'button', aria: { label: t.close }, title: t.close }, [icon('close')]);
    const doClose = () => {
      if (onClose) onClose();
      else this.popDialog();
    };
    close.addEventListener('click', doClose);
    const body = h('div', { class: 'nf-dialog-body' });
    append(body, content);
    const panel = h('div', { class: `nf-dialog ${cls}`, role: 'dialog', aria: { modal: 'true', labelledby: id } }, [
      h('header', { class: 'nf-dialog-head' }, [h('h2', { id }, [title]), closable ? close : null]),
      body,
    ]);
    const backdrop = h('div', { class: 'nf-backdrop' }, [panel]);
    backdrop.addEventListener('pointerdown', (e) => {
      if (e.target === backdrop) doClose();
    });
    panel.addEventListener('keydown', (e) => this.trapFocus(e, panel));
    return backdrop;
  }

  private pushDialog(kind: DialogKind, el: HTMLElement, notify = true): void {
    // Re-opening the same kind replaces it.
    if (this.hasDialog(kind) && kind !== 'pause') this.removeDialog(kind, false);
    const entry: DialogEntry = { kind, el, returnFocus: document.activeElement };
    for (const d of this.stack) d.el.classList.add('is-behind');
    this.stack.push(entry);
    this.dialogs.appendChild(el);
    const first = focusable(el).find((x) => !x.classList.contains('nf-dialog-close')) ?? focusable(el)[0];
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
    this.root.classList.toggle('nf-has-dialog', this.stack.length > 0);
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
      const onScrub = target === this.scrub;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.handlers.seekBy((e.key === 'ArrowRight') === (strings().dir === 'ltr') ? 5 : -5);
        return;
      }
      if (onScrub && e.key === 'Home') {
        e.preventDefault();
        this.handlers.seek(this.chapterIndex, 0);
        return;
      }
    }
    if (e.repeat) return;
    const inGame = this.mode === 'guided' || this.mode === 'free';
    const dialogOpen = this.stack.length > 0;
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
        if (this.mode === 'guided' && !dialogOpen) this.handlers.next();
        break;
      case 'KeyB':
        if (this.mode === 'guided' && !dialogOpen) this.handlers.prev();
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

  private refLabel(refs: readonly VerseKey[], bible?: readonly BibleRef[]): string {
    if (bible && bible.length) {
      const k = strings().ui.kinds;
      if (strings().digits === 'latn') return `${bible.join('; ')} ${k.bibleSuffix}`;
      // "Genesis 6:15" → "التكوين ٦:١٥"
      const refs = bible.map((b) => `${k.bibleBook} ${num(b.replace(/^Genesis\s+/, ''))}`);
      return `${refs.join('؛ ')} ${k.bibleSuffix}`;
    }
    if (!refs.length) return '';
    if (refs.length === 1) return formatVerseKey(refs[0]);
    return formatRefList(refs);
  }

  private badge(kind: SourceKind): HTMLElement {
    return h('span', { class: `nf-badge nf-badge-${kind}` }, [strings().content.sourceKinds[kind].label]);
  }

  /**
   * Quotations: in English, Quran and Genesis excerpts are quoted verbatim in
   * “…”. In Kurdish the Hevi excerpt is quoted in «…»; in Arabic the Quran text
   * itself in ﴿…﴾. Genesis is paraphrased (not quoted) in Kurdish and Arabic.
   */
  private isQuoted(kind: SourceKind): boolean {
    if (kind === 'quran') return true;
    return kind === 'bible' && strings().lang === 'en';
  }

  private quote(kind: SourceKind, text: string): string {
    if (!this.isQuoted(kind)) return text;
    const lang = strings().lang;
    if (lang === 'ckb') return `«${text}»`;
    if (lang === 'ar') return `﴿${text}﴾`;
    return `“${text}”`;
  }

  /** The verse's translation in the current language; al-Muyassar is labelled as tafsir. */
  private translationBlock(key: VerseKey): HTMLElement {
    const src = translationSource();
    const lang = src.lang;
    const dir = lang === 'ar' || lang === 'ckb' ? 'rtl' : 'ltr';
    const cls = `nf-translation${src.kind === 'tafsir' ? ' nf-tafsir' : ''}`;
    return h('p', { class: cls, lang, dir }, [
      h('span', { class: 'nf-verse-num' }, [verseLabel(key)]),
      ' ',
      src.kind === 'tafsir' ? h('span', { class: 'nf-tafsir-label' }, [strings().ui.panels.tafsirLabel]) : null,
      src.kind === 'tafsir' ? ' ' : null,
      translationText(key),
    ]);
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const current = strings().lang;
    return h('div', { class: 'nf-lang', role: 'group', aria: { label: strings().ui.settings.language } },
      LANGUAGES.map((l) =>
        h('button', {
          class: `nf-btn nf-btn-secondary nf-lang-btn${l.code === current ? ' is-active' : ''}`,
          type: 'button',
          lang: l.code,
          dir: l.code === 'en' ? 'ltr' : 'rtl',
          aria: { pressed: l.code === current ? 'true' : 'false' },
          on: { click: () => (l.code === current ? undefined : chooseLanguage(l.code)) },
        }, [l.name]),
      ),
    );
  }

  private sourceBlock(kind: SourceKind, text: string, refs: readonly VerseKey[], bible?: readonly BibleRef[]): HTMLElement {
    const quoted = this.isQuoted(kind);
    return h('div', { class: `nf-source nf-source-${kind}` }, [
      this.badge(kind),
      h(quoted ? 'blockquote' : 'p', { class: 'nf-source-text' }, [this.quote(kind, text)]),
      refs.length || (bible && bible.length) ? h('p', { class: 'nf-source-ref' }, [`— ${this.refLabel(refs, bible)}`]) : null,
    ]);
  }

  private sectionBlock(s: ObjectSection, text: string): HTMLElement {
    return this.sourceBlock(s.kind, text, s.refs, s.bible);
  }

  private iconButton(name: string, label: string, fn: () => void, cls = 'nf-icon-btn'): HTMLButtonElement {
    return h('button', { class: cls, type: 'button', title: label, aria: { label }, on: { click: fn } }, [icon(name)]);
  }

  private textButton(label: string, fn: () => void): HTMLButtonElement {
    return h('button', { class: 'nf-text-btn', type: 'button', on: { click: fn } }, [label]);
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
    this.root.style.setProperty('--nf-text-scale', String(this.settings.textScale));
    this.root.classList.toggle('nf-reduce-motion', resolveReducedMotion(this.settings));
  }
}
