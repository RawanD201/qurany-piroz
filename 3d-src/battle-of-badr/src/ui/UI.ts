/**
 * The DOM interface layered over the canvas: loading screen, intro, fallback
 * screen (with a text-only version of the account), HUD (chapter + references,
 * captions with source labels and named sources, the status chip,
 * inspect prompt, the timeline strip, guided transport bar), dialogs (object
 * info, verse reader, timeline, settings, help, about & sources, reflection,
 * the viewing choice before the encounter, pause menu), completion screen and
 * toasts.
 *
 * Security: built with textContent only (see ui/dom.ts); never innerHTML.
 * Accessibility: native buttons/inputs, labelled dialogs with focus trapping,
 * Esc to close, visible focus, aria-live captions/toasts, reduced motion.
 */
import type { SensitiveMode, Settings } from '../core/settings';
import { PLAYBACK_SPEEDS, resolveReducedMotion } from '../core/settings';
import type { ChapterDef, ObjectId, SourceId, SourceKind, VerseKey, VerseRange } from '../core/types';
import { CHAPTERS, STAGES } from '../content/chapters';
import { OBJECTS, REFLECTION, type ObjectSection } from '../content/objects';
import { SOURCES, SOURCE_ORDER } from '../content/sources';
import {
  PASSAGES,
  SUPPORTING,
  SURAHS,
  TANZIL_NOTICE,
  arabicText,
  formatRange,
  formatRefList,
  formatVerseKey,
  keysInRange,
  parseVerseKey,
  quranComUrl,
  rangesFromKeys,
  sharesNextExplanation,
  translationSource,
  translationText,
  verseLabel,
} from '../content/quran';
import { LANGUAGES, chooseLanguage, format, joinList, num, quoteQuran, sep, strings, resolveLanguage } from '../i18n';
import { append, arabicDigits, clear, focusable, h, icon, setText } from './dom';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

export type AppMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'fallback';

export interface CaptionData {
  kind: SourceKind;
  /** Already-localised text (for 'quran': the verbatim translation excerpt). */
  text: string;
  refs: VerseKey[];
  sources?: SourceId[];
}

const KINDS: readonly SourceKind[] = ['quran', 'summary', 'history', 'interpretation', 'reconstruction', 'symbolic'];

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
  /** Answer to the notice before the encounter chapter. */
  sensitiveChoice(choice: 'distant' | 'hidden' | 'skip', remember: boolean): void;
}

export interface UIOptions {
  mainSiteUrl: string;
  touch: boolean;
}

type DialogKind = 'info' | 'verses' | 'chapters' | 'settings' | 'help' | 'about' | 'reflection' | 'sensitive' | 'pause';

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
  private readonly progressFill: HTMLDivElement;
  private readonly progress: HTMLDivElement;
  private readonly timeline: HTMLElement;
  private readonly timelineItems: HTMLButtonElement[] = [];
  private readonly timelineFill: HTMLDivElement[] = [];
  private readonly timelineGroups: Array<{ el: HTMLElement; chapters: number[] }> = [];
  private readonly freeBar: HTMLDivElement;
  private readonly dayChip: HTMLDivElement;
  private readonly toastEl: HTMLDivElement;
  private readonly dialogs: HTMLDivElement;
  private readonly onKeyDown = (e: KeyboardEvent) => this.handleKey(e);

  constructor(root: HTMLElement, handlers: UIHandlers, settings: Settings, opts: UIOptions) {
    this.root = root;
    this.handlers = handlers;
    this.settings = settings;
    this.opts = opts;
    const t = strings().ui;

    this.layer = h('div', { class: 'bd-ui' });
    this.root.appendChild(this.layer);
    this.root.classList.toggle('bd-touch', opts.touch);

    // ---------------------------------------------------------------- HUD
    this.chapterNum = h('span', { class: 'bd-chapter-num' });
    this.chapterTitle = h('span', { class: 'bd-chapter-title' });
    this.chapterSub = h('span', { class: 'bd-chapter-sub' });
    this.chapterRefs = h('button', {
      class: 'bd-chapter-refs',
      type: 'button',
      on: { click: () => this.openChapterVerses() },
    });
    const chapterCard = h('div', { class: 'bd-chapter-card' }, [
      h('button', { class: 'bd-chapter-head', type: 'button', aria: { label: t.hud.chapters }, on: { click: () => this.openChapters() } }, [
        this.chapterNum,
        this.chapterTitle,
        this.chapterSub,
      ]),
      this.chapterRefs,
    ]);
    const actions = h('div', { class: 'bd-hud-actions' }, [
      this.iconButton('book', t.hud.verses, () => this.openChapterVerses()),
      this.iconButton('list', t.hud.chapters, () => this.openChapters()),
      this.iconButton('heart', t.hud.reflection, () => this.openReflection()),
      this.iconButton('help', t.hud.help, () => this.openHelp()),
      this.iconButton('gear', t.hud.settings, () => this.openSettings()),
      this.iconButton('pause', t.hud.pause, () => this.userPause()),
    ]);

    this.captionBadge = h('span', { class: 'bd-badge' });
    this.captionText = h('span', { class: 'bd-caption-text' });
    this.captionRefs = h('span', { class: 'bd-caption-refs' });
    this.caption = h('button', {
      class: 'bd-caption',
      type: 'button',
      aria: { live: 'polite' },
      title: t.hud.captionHint,
      on: { click: () => this.openCaptionVerses() },
    }, [this.captionBadge, this.captionText, this.captionRefs]);
    this.caption.hidden = true;

    this.promptText = h('span', { class: 'bd-prompt-text' });
    this.prompt = h('div', { class: 'bd-prompt', aria: { live: 'polite' } }, [h('kbd', {}, [t.hud.inspectKey]), this.promptText]);
    this.prompt.hidden = true;
    this.inspectBtn = h('button', { class: 'bd-inspect-btn', type: 'button', on: { click: () => this.handlers.inspect() } });
    this.inspectBtn.hidden = true;

    this.playBtn = this.iconButton('pause', t.transport.pause, () => this.handlers.togglePlay(), 'bd-tbtn bd-tbtn-play');
    this.speedBtn = h('button', { class: 'bd-tbtn bd-tbtn-speed', type: 'button', on: { click: () => this.cycleSpeed() } });
    this.progressFill = h('div', { class: 'bd-progress-fill' });
    this.progress = h('div', {
      class: 'bd-progress',
      role: 'progressbar',
      aria: { label: t.transport.progress, valuemin: '0', valuemax: '100', valuenow: '0' },
    }, [this.progressFill]);
    this.transport = h('div', { class: 'bd-transport', role: 'toolbar', aria: { label: t.hud.narration } }, [
      this.progress,
      h('div', { class: 'bd-transport-row' }, [
        this.iconButton('prev', t.transport.prev, () => this.handlers.prev(), 'bd-tbtn bd-tbtn-dir'),
        this.playBtn,
        this.iconButton('replay', t.transport.replay, () => this.handlers.replay(), 'bd-tbtn'),
        this.iconButton('next', t.transport.next, () => this.handlers.next(), 'bd-tbtn bd-tbtn-dir'),
        this.speedBtn,
        h('span', { class: 'bd-transport-spacer' }),
        h('button', { class: 'bd-btn bd-btn-ghost bd-explore-btn', type: 'button', title: t.transport.exploreHint, on: { click: () => this.handlers.exploreHere() } }, [
          icon('walk', 18),
          h('span', {}, [t.transport.explore]),
        ]),
      ]),
    ]);

    // The timeline strip: the eight chapters grouped under the five stages of the account.
    this.timeline = h('nav', { class: 'bd-timeline', aria: { label: t.hud.timeline } });
    const c = strings().content;
    for (const stage of STAGES) {
      const group = h('div', { class: 'bd-tl-stage', title: c.stages[stage] }, [h('span', { class: 'bd-tl-stage-label', aria: { hidden: 'true' } }, [c.stagesShort[stage]])]);
      const row = h('div', { class: 'bd-tl-row' });
      CHAPTERS.forEach((ch, i) => {
        if (ch.stage !== stage) return;
        const fill = h('div', { class: 'bd-tl-fill' });
        const label = format(t.hud.timelineGo, { n: i + 1, title: c.chapters[ch.id].title });
        const btn = h('button', {
          class: 'bd-tl-item',
          type: 'button',
          title: label,
          aria: { label },
          on: { click: () => this.handlers.selectChapter(i) },
        }, [fill, h('span', { class: 'bd-tl-n' }, [num(i + 1)]), h('span', { class: 'bd-tl-title' }, [c.chapters[ch.id].short])]);
        this.timelineItems[i] = btn;
        this.timelineFill[i] = fill;
        row.appendChild(btn);
      });
      group.appendChild(row);
      const chapters = CHAPTERS.map((ch, i) => (ch.stage === stage ? i : -1)).filter((i) => i >= 0);
      this.timelineGroups.push({ el: group, chapters });
      group.style.flex = `${chapters.length} 1 0`;
      this.timeline.appendChild(group);
    }

    this.freeBar = h('div', { class: 'bd-freebar' }, [
      h('button', { class: 'bd-btn bd-btn-ghost', type: 'button', on: { click: () => this.handlers.watchGuided() } }, [icon('film', 18), h('span', {}, [t.hud.watchChapter])]),
    ]);

    this.dayChip = h('div', { class: 'bd-daychip', role: 'status', aria: { live: 'polite' } });
    this.dayChip.hidden = true;

    this.hud = h('div', { class: 'bd-hud' }, [
      h('div', { class: 'bd-hud-top' }, [h('div', { class: 'bd-hud-left' }, [chapterCard, this.dayChip]), actions]),
      h('div', { class: 'bd-hud-bottom' }, [this.prompt, this.inspectBtn, this.caption, this.transport, this.timeline, this.freeBar]),
    ]);

    this.toastEl = h('div', { class: 'bd-toast', role: 'status', aria: { live: 'polite' } });
    this.dialogs = h('div', { class: 'bd-dialogs' });
    this.screen = h('div', { class: 'bd-screen' });
    append(this.layer, [this.hud, this.toastEl, this.screen, this.dialogs]);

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
      this.loadingBar = h('div', { class: 'bd-loading-fill' });
      this.loadingMsg = h('p', { class: 'bd-loading-msg', aria: { live: 'polite' } });
      this.screen.appendChild(
        h('div', { class: 'bd-loading' }, [
          h('h1', { class: 'bd-title' }, [t.app.title]),
          h('p', { class: 'bd-loading-label' }, [t.app.loading.title]),
          h('div', { class: 'bd-loading-bar', role: 'progressbar', aria: { label: t.app.loading.title, valuemin: '0', valuemax: '100' } }, [this.loadingBar]),
          this.loadingMsg,
        ]),
      );
    }
    const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
    this.loadingBar.style.width = `${pct}%`;
    this.loadingBar.parentElement?.setAttribute('aria-valuenow', String(pct));
    this.loadingBar.parentElement?.setAttribute('aria-valuetext', `${num(pct)}%`);
    if (this.loadingMsg) setText(this.loadingMsg, message);
  }

  showIntro(): void {
    const t = strings().ui;
    const c = strings().content;
    this.loadingBar = null;
    clear(this.screen);
    const legend = h('ul', { class: 'bd-legend' });
    for (const kind of KINDS) {
      legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    }
    const begin = h('button', { class: 'bd-btn bd-btn-primary bd-btn-big', type: 'button', on: { click: () => this.handlers.start('guided') } }, [
      h('span', { class: 'bd-btn-label' }, [t.intro.begin]),
      h('span', { class: 'bd-btn-hint' }, [t.intro.beginHint]),
    ]);
    const card = h('div', { class: 'bd-intro', role: 'region', aria: { label: t.app.title } }, [
      this.languagePicker(),
      h('p', { class: 'bd-kicker' }, [t.intro.kicker]),
      h('h1', { class: 'bd-title' }, [t.app.title]),
      h('p', { class: 'bd-lead' }, [t.intro.lead]),
      h('div', { class: 'bd-intro-actions' }, [
        begin,
        h('button', { class: 'bd-btn bd-btn-secondary bd-btn-big', type: 'button', on: { click: () => this.handlers.start('free') } }, [
          h('span', { class: 'bd-btn-label' }, [t.intro.explore]),
          h('span', { class: 'bd-btn-hint' }, [t.intro.exploreHint]),
        ]),
      ]),
      h('div', { class: 'bd-intro-links' }, [
        this.textButton(t.intro.chapters, () => this.openChapters()),
        this.textButton(t.intro.settings, () => this.openSettings()),
        this.textButton(t.intro.controls, () => this.openHelp()),
        this.textButton(t.intro.about, () => this.openAbout()),
      ]),
      h('details', { class: 'bd-intro-details' }, [
        h('summary', {}, [t.intro.legendTitle]),
        legend,
        h('p', { class: 'bd-note' }, [t.intro.unseenNote]),
      ]),
      h('p', { class: 'bd-note' }, [t.intro.depiction]),
      h('p', { class: 'bd-note' }, [t.intro.sensitiveNote]),
      h('p', { class: 'bd-note bd-note-dim' }, [t.intro.soundNote]),
      h('a', { class: 'bd-exit-link', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 16), t.intro.exit]),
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
    const story = h('div', { class: 'bd-story' });
    CHAPTERS.forEach((ch, i) => {
      const ct = c.chapters[ch.id];
      const sec = h('section', { class: 'bd-story-chapter' }, [
        h('h3', {}, [`${num(i + 1)}. ${ct.title}`]),
        h('p', { class: 'bd-chapter-sub' }, [ct.subtitle]),
      ]);
      for (const cue of ch.cues) {
        sec.appendChild(this.sourceBlock(cue.kind, ct.cues[cue.key] ?? '', cue.refs, cue.sources));
      }
      sec.appendChild(this.textButton(t.fallback.readVerses, () => this.openVerses(ch.reading)));
      story.appendChild(sec);
    });
    const actions = h('div', { class: 'bd-intro-actions' });
    if (reason !== 'no-webgl') {
      actions.appendChild(h('button', { class: 'bd-btn bd-btn-primary', type: 'button', on: { click: () => window.location.reload() } }, [t.fallback.reload]));
    }
    actions.appendChild(h('a', { class: 'bd-btn bd-btn-secondary', href: this.opts.mainSiteUrl }, [t.intro.exit]));
    this.screen.appendChild(
      h('div', { class: 'bd-fallback', role: 'region', aria: { label: title } }, [
        h('h1', { class: 'bd-title' }, [title]),
        h('p', { class: 'bd-lead' }, [body]),
        detail ? h('p', { class: 'bd-note bd-note-dim' }, [detail]) : null,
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
    const exploreBtn = h('button', { class: 'bd-btn bd-btn-primary', type: 'button', on: { click: () => this.handlers.exploreHere() } }, [icon('walk', 18), h('span', {}, [t.complete.explore])]);
    this.screen.appendChild(
      h('div', { class: 'bd-complete', role: 'region', aria: { label: t.complete.title } }, [
        h('h1', { class: 'bd-title' }, [t.complete.title]),
        h('p', { class: 'bd-lead' }, [t.complete.body]),
        this.sourceBlock('quran', strings().content.chapters.reflection.cues.r1, ['8:26']),
        h('div', { class: 'bd-intro-actions' }, [
          exploreBtn,
          h('button', { class: 'bd-btn bd-btn-secondary', type: 'button', on: { click: () => this.handlers.restartExperience() } }, [t.complete.restart]),
        ]),
        h('div', { class: 'bd-intro-links' }, [
          this.textButton(t.complete.passages, () => this.openVerses(PASSAGES)),
          this.textButton(t.complete.reflection, () => this.openReflection()),
          this.textButton(t.intro.about, () => this.openAbout()),
          h('a', { class: 'bd-text-btn', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [t.intro.exit]),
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
    this.timelineItems.forEach((b, i) => {
      b.classList.toggle('is-current', i === index);
      b.classList.toggle('is-done', i < index);
      if (i === index) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      this.timelineFill[i].style.width = i < index ? '100%' : '0%';
    });
    // The stage holding the current chapter widens so its title fits.
    for (const g of this.timelineGroups) g.el.style.flex = `${g.chapters.length + (g.chapters.includes(index) ? 2 : 0)} 1 0`;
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
    this.progress.setAttribute('aria-valuetext', `${num(Math.round(pct))}%`);
    const fill = this.timelineFill[this.chapterIndex];
    if (fill) fill.style.width = `${pct}%`;
  }

  setCaption(caption: CaptionData | null): void {
    this.lastCaption = caption;
    if (!caption || !caption.text) {
      this.caption.hidden = true;
      return;
    }
    clear(this.captionBadge);
    this.captionBadge.className = `bd-badge bd-badge-${caption.kind}`;
    setText(this.captionBadge, strings().content.sourceKinds[caption.kind].label);
    const quoted = caption.kind === 'quran';
    setText(this.captionText, quoted ? quoteQuran(caption.text) : caption.text);
    this.captionText.classList.toggle('is-quote', quoted);
    const parts = [this.refLabel(caption.refs), this.sourceLabel(caption.sources)].filter(Boolean);
    setText(this.captionRefs, parts.join(sep()));
    this.caption.classList.toggle('has-refs', parts.length > 0);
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

  /** Small status chip under the chapter card (symbol labels, the rain, the distant view). */
  setDayChip(text: string | null): void {
    if (!text) {
      this.dayChip.hidden = true;
      return;
    }
    setText(this.dayChip, text);
    this.dayChip.hidden = false;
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
    const body = h('div', { class: 'bd-info' });
    for (const s of def.sections) body.appendChild(this.sectionBlock(s, tx.sections[s.key] ?? ''));
    const actions = h('div', { class: 'bd-dialog-actions' }, [
      h('button', { class: 'bd-btn bd-btn-primary', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(def.refs), def.refs) } }, [icon('book', 18), h('span', {}, [t.infoReadVerses])]),
    ]);
    this.pushDialog('info', this.dialog(tx.name, [body, actions], 'bd-dialog-info'));
  }

  openVerses(ranges: readonly VerseRange[], highlight?: readonly VerseKey[]): void {
    const t = strings().ui.panels;
    const chapterRanges = ranges.length ? ranges : CHAPTERS[this.chapterIndex].reading;
    const list = h('div', { class: 'bd-verses' });
    const tabA = h('button', { class: 'bd-tab', type: 'button', role: 'tab' }, [t.versesThisChapter]);
    const tabB = h('button', { class: 'bd-tab', type: 'button', role: 'tab' }, [t.versesAll]);
    const tabC = h('button', { class: 'bd-tab', type: 'button', role: 'tab' }, [t.versesSupporting]);
    const render = (rs: readonly VerseRange[], hl?: readonly VerseKey[]) => {
      clear(list);
      let first: HTMLElement | null = null;
      for (const r of rs) {
        // In Kurdish and Arabic the heading already shows the Arabic surah name.
        const nameAr = strings().digits === 'arab' ? null : h('span', { lang: 'ar', dir: 'rtl', class: 'bd-surah-ar' }, [SURAHS[r.surah]?.nameAr ?? '']);
        list.appendChild(h('h3', { class: 'bd-verse-range' }, [formatRange(r), nameAr ? ' ' : null, nameAr]));
        const keys = keysInRange(r);
        keys.forEach((key, i) => {
          const { ayah } = parseVerseKey(key);
          const isHl = !!hl && hl.includes(key);
          const item = h('article', { class: `bd-verse${isHl ? ' is-highlight' : ''}`, aria: { label: formatVerseKey(key) } }, [
            h('p', { class: 'bd-arabic', lang: 'ar', dir: 'rtl' }, [arabicText(key), ' ', h('span', { class: 'bd-ayah-mark' }, [`﴿${arabicDigits(ayah)}﴾`])]),
            sharesNextExplanation(keys, i) ? null : this.translationBlock(key),
            h('a', { class: 'bd-qc-link', href: quranComUrl(key), target: '_blank', rel: 'noopener noreferrer', dir: 'ltr', title: format(t.quranCom, { ref: formatVerseKey(key) }) }, [`quran.com/${key.replace(':', '/')} ↗`]),
          ]);
          if (isHl && !first) first = item;
          list.appendChild(item);
        });
      }
      tabA.setAttribute('aria-selected', String(rs === chapterRanges));
      tabB.setAttribute('aria-selected', String(rs === PASSAGES));
      tabC.setAttribute('aria-selected', String(rs === SUPPORTING));
      list.scrollTop = 0;
      if (first) requestAnimationFrame(() => first!.scrollIntoView({ block: 'center' }));
    };
    tabA.addEventListener('click', () => render(chapterRanges, highlight));
    tabB.addEventListener('click', () => render(PASSAGES, highlight));
    tabC.addEventListener('click', () => render(SUPPORTING, highlight));
    const tabs = h('div', { class: 'bd-tabs', role: 'tablist' }, [tabA, tabB, tabC]);
    const footer = h('div', { class: 'bd-sources' }, [
      h('p', {}, [t.versesArabicSource, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, [t.tanzilLink])]),
      h('p', {}, [t.versesTranslationSource]),
      h('p', { class: 'bd-note-dim' }, [t.versesNote]),
    ]);
    this.pushDialog('verses', this.dialog(t.versesTitle, [tabs, list, footer], 'bd-dialog-verses'));
    render(chapterRanges, highlight);
  }

  openChapters(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const list = h('ol', { class: 'bd-chapters' });
    let lastStage = '';
    CHAPTERS.forEach((ch: ChapterDef, i) => {
      if (ch.stage !== lastStage) {
        lastStage = ch.stage;
        list.appendChild(h('li', { class: 'bd-stage-head', aria: { hidden: 'true' } }, [c.stages[ch.stage]]));
      }
      const ct = c.chapters[ch.id];
      const current = i === this.chapterIndex && (this.mode === 'guided' || this.mode === 'free');
      const btn = h('button', {
        class: `bd-chapter-item${current ? ' is-current' : ''}`,
        type: 'button',
        aria: current ? { current: 'step', label: format(t.chapterGo, { n: i + 1 }) } : { label: format(t.chapterGo, { n: i + 1 }) },
        on: {
          click: () => {
            this.closePanels();
            this.handlers.selectChapter(i);
          },
        },
      }, [
        h('span', { class: 'bd-chapter-n' }, [num(i + 1)]),
        h('span', { class: 'bd-chapter-text' }, [
          h('span', { class: 'bd-chapter-title' }, [ct.title]),
          h('span', { class: 'bd-chapter-sub' }, [ct.subtitle]),
          h('span', { class: 'bd-chapter-refs-small' }, [formatRefList(ch.refs)]),
        ]),
        current ? h('span', { class: 'bd-chapter-current' }, [t.chapterCurrent]) : null,
      ]);
      list.appendChild(h('li', {}, [btn]));
    });
    this.pushDialog('chapters', this.dialog(t.chaptersTitle, [h('p', { class: 'bd-note' }, [t.chaptersIntro]), list], 'bd-dialog-chapters'));
  }

  openHelp(): void {
    const t = strings().ui.help;
    const controls = controlHelp(resolveLanguage());
    const list = (items: readonly string[]) => h('ul', { class: 'bd-moves' }, items.map((item) => h('li', {}, [item])));
    const table = (rows: ReadonlyArray<readonly [string, string]>) =>
      h('table', { class: 'bd-keys' }, [
        h('tbody', {}, rows.map(([k, v]) => h('tr', {}, [h('th', { aria: { label: k } }, [h('kbd', {}, [k])]), h('td', {}, [v])]))),
      ]);
    const desktop = h('section', {}, [h('h3', {}, [t.desktop]), list(controls.desktop), table(t.rows)]);
    const touch = h('section', {}, [h('h3', {}, [t.touch]), list(controls.touch), table(t.touchRows)]);
    const sections = this.opts.touch ? [touch, desktop] : [desktop, touch];
    this.pushDialog('help', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.guidedTitle]), h('p', {}, [t.guided])]),
      ...sections,
      h('p', { class: 'bd-note' }, [t.tip]),
    ], 'bd-dialog-help'));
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
      const id = `bd-set-${String(key)}`;
      const sel = h('select', { id, on: { change: () => change(key, parse(sel.value)) } });
      for (const [v, l] of options) {
        const o = h('option', {}, [l]);
        o.value = v;
        if (String(s[key]) === v) o.selected = true;
        sel.appendChild(o);
      }
      const lab = h('label', { class: 'bd-field' }, [h('span', { class: 'bd-field-label' }, [label]), sel, note ? h('span', { class: 'bd-field-note' }, [note]) : null]);
      lab.htmlFor = id;
      return lab;
    };
    const check = (key: 'soundEnabled' | 'reverseDrag' | 'hotspots', label: string) => {
      const input = h('input', { type: 'checkbox', on: { change: () => change(key, input.checked) } });
      input.checked = s[key];
      return h('label', { class: 'bd-field bd-field-check' }, [input, h('span', {}, [label])]);
    };
    const range = (key: 'volume' | 'walkSpeed' | 'lookSensitivity', label: string, min: number, max: number, step: number) => {
      const input = h('input', { type: 'range', on: { input: () => change(key, Number(input.value)) } });
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(s[key]);
      return h('label', { class: 'bd-field' }, [h('span', { class: 'bd-field-label' }, [label]), input]);
    };
    this.pushDialog('settings', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.language]), this.languagePicker(), h('p', { class: 'bd-field-note' }, [t.languageNote])]),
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
        select('sensitive', t.sensitive, [['ask', t.sensitiveAsk], ['distant', t.sensitiveDistant], ['hidden', t.sensitiveHidden]], (v) => v as SensitiveMode),
        select('textScale', t.textSize, [['1', t.textNormal], ['1.15', t.textLarge], ['1.3', t.textLarger]], (v) => Number(v)),
      ]),
    ], 'bd-dialog-settings'));
  }

  openAbout(): void {
    const t = strings().ui.about;
    const c = strings().content;
    const legend = h('ul', { class: 'bd-legend' });
    for (const kind of KINDS) {
      legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    }
    this.pushDialog('about', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.purposeTitle]), h('p', {}, [t.purpose])]),
      h('section', {}, [h('h3', {}, [t.labelsTitle]), legend]),
      h('section', {}, [h('h3', {}, [t.depictionTitle]), h('p', {}, [t.depiction])]),
      h('section', {}, [h('h3', {}, [t.historyTitle]), h('p', {}, [t.history])]),
      h('section', {}, [h('h3', {}, [t.sourcesTitle]), this.sourceList()]),
      h('section', {}, [h('h3', {}, [t.locationTitle]), h('p', {}, [t.location])]),
      h('section', {}, [
        h('h3', {}, [t.textsTitle]),
        h('p', {}, [t.arabic, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, ['tanzil.net'])]),
        h('p', {}, [t.translation]),
        h('p', { class: 'bd-note-dim' }, [t.tanzilNotice]),
        h('pre', { class: 'bd-notice' }, [TANZIL_NOTICE]),
      ]),
      h('section', {}, [h('h3', {}, [t.assetsTitle]), h('p', {}, [t.assets])]),
      h('section', {}, [h('h3', {}, [t.limitsTitle]), h('p', {}, [t.limits])]),
    ], 'bd-dialog-about'));
  }

  /** The bibliography: every historical and exegetical source cited, with what it is cited for. */
  private sourceList(): HTMLElement {
    const list = h('ul', { class: 'bd-biblio' });
    for (const id of SOURCE_ORDER) {
      const st = strings().content.sources[id];
      const def = SOURCES[id];
      list.appendChild(
        h('li', {}, [
          def.url ? h('a', { href: def.url, target: '_blank', rel: 'noopener noreferrer' }, [st.title]) : h('span', { class: 'bd-biblio-title' }, [st.title]),
          h('span', { class: 'bd-biblio-note' }, [st.note]),
        ]),
      );
    }
    return list;
  }

  /** The notice shown before the encounter chapter. */
  openSensitiveNotice(): void {
    const t = strings().ui.sensitive;
    const remember = h('input', { type: 'checkbox' });
    let answered = false;
    const answer = (choice: 'distant' | 'hidden' | 'skip') => {
      if (answered) return;
      answered = true;
      this.removeDialog('sensitive', false);
      this.handlers.sensitiveChoice(choice, remember.checked);
    };
    const btn = (label: string, cls: string, fn: () => void) => h('button', { class: `bd-btn ${cls}`, type: 'button', on: { click: fn } }, [label]);
    this.pushDialog(
      'sensitive',
      this.dialog(
        t.title,
        [
          h('p', {}, [t.body]),
          h('div', { class: 'bd-menu' }, [
            btn(t.watch, 'bd-btn-primary', () => answer('distant')),
            btn(t.hidden, 'bd-btn-secondary', () => answer('hidden')),
            btn(t.skip, 'bd-btn-secondary', () => answer('skip')),
          ]),
          h('label', { class: 'bd-field bd-field-check' }, [remember, h('span', {}, [t.remember])]),
        ],
        'bd-dialog-sensitive',
        true,
        // Closing without choosing keeps the camera away (the gentler option).
        () => answer('hidden'),
      ),
    );
  }

  openReflection(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const body = h('div', { class: 'bd-info' }, [h('p', { class: 'bd-note' }, [t.reflectionIntro])]);
    const keys: VerseKey[] = [];
    for (const sec of REFLECTION) {
      body.appendChild(this.sourceBlock(sec.kind, c.reflection[sec.key] ?? '', sec.refs, sec.sources));
      keys.push(...sec.refs);
    }
    const actions = h('div', { class: 'bd-dialog-actions' }, [
      h('button', { class: 'bd-btn bd-btn-primary', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(keys), keys) } }, [icon('book', 18), h('span', {}, [t.infoReadVerses])]),
    ]);
    this.pushDialog('reflection', this.dialog(t.reflectionTitle, [body, actions], 'bd-dialog-info'));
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
    const resume = h('button', { class: 'bd-btn bd-btn-primary', type: 'button', on: { click: () => this.removeDialog('pause', true) } }, [icon('play', 18), h('span', {}, [t.resume])]);
    const item = (label: string, fn: () => void) => h('button', { class: 'bd-btn bd-btn-secondary', type: 'button', on: { click: fn } }, [label]);
    return this.dialog(t.pauseTitle, [
      h('div', { class: 'bd-menu' }, [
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
        h('a', { class: 'bd-btn bd-btn-ghost', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 18), h('span', {}, [t.exitSite])]),
      ]),
    ], 'bd-dialog-pause', /* closable */ true, () => this.removeDialog('pause', true));
  }

  private exitClick(e: MouseEvent): void {
    // Let the app release resources before navigating.
    e.preventDefault();
    this.handlers.exitToSite();
  }

  private dialog(title: string, content: Array<Node | null>, cls: string, closable = true, onClose?: () => void): HTMLElement {
    const t = strings().ui.panels;
    const id = `bd-dlg-${Math.random().toString(36).slice(2, 9)}`;
    const close = h('button', { class: 'bd-icon-btn bd-dialog-close', type: 'button', aria: { label: t.close }, title: t.close }, [icon('close')]);
    const doClose = () => {
      if (onClose) onClose();
      else this.popDialog();
    };
    close.addEventListener('click', doClose);
    const body = h('div', { class: 'bd-dialog-body' });
    append(body, content);
    const panel = h('div', { class: `bd-dialog ${cls}`, role: 'dialog', aria: { modal: 'true', labelledby: id } }, [
      h('header', { class: 'bd-dialog-head' }, [h('h2', { id }, [title]), closable ? close : null]),
      body,
    ]);
    const backdrop = h('div', { class: 'bd-backdrop' }, [panel]);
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
    const first = focusable(el).find((x) => !x.classList.contains('bd-dialog-close')) ?? focusable(el)[0];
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
    this.root.classList.toggle('bd-has-dialog', this.stack.length > 0);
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
      case 'KeyT':
        if (!dialogOpen && this.mode !== 'loading' && this.mode !== 'fallback') this.openChapters();
        break;
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
      case 'Digit4':
      case 'Digit5':
      case 'Digit6':
      case 'Digit7':
      case 'Digit8': {
        const i = Number(e.code.slice(5)) - 1;
        if (!dialogOpen && i < CHAPTERS.length && (this.mode === 'guided' || this.mode === 'free' || this.mode === 'complete' || this.mode === 'intro')) this.handlers.selectChapter(i);
        break;
      }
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

  private refLabel(refs: readonly VerseKey[]): string {
    if (!refs.length) return '';
    if (refs.length === 1) return formatVerseKey(refs[0]);
    return formatRefList(refs);
  }

  private badge(kind: SourceKind): HTMLElement {
    return h('span', { class: `bd-badge bd-badge-${kind}` }, [strings().content.sourceKinds[kind].label]);
  }

  private sourceBlock(kind: SourceKind, text: string, refs: readonly VerseKey[], sources?: readonly SourceId[]): HTMLElement {
    const quoted = kind === 'quran';
    const refEl = refs.length
      ? h('p', { class: 'bd-source-ref' }, [
          '— ',
          h('button', { class: 'bd-ref-link', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(refs), refs) } }, [this.refLabel(refs)]),
        ])
      : null;
    return h('div', { class: `bd-source bd-source-${kind}` }, [
      this.badge(kind),
      h(quoted ? 'blockquote' : 'p', { class: 'bd-source-text' }, [quoted ? quoteQuran(text) : text]),
      refEl,
      sources && sources.length ? this.sourceLinks(sources) : null,
    ]);
  }

  private sectionBlock(s: ObjectSection, text: string): HTMLElement {
    return this.sourceBlock(s.kind, text, s.refs, s.sources);
  }

  /** "Sahih Muslim 1763, Ibn Ishaq" */
  private sourceLabel(ids?: readonly SourceId[]): string {
    if (!ids || !ids.length) return '';
    return joinList(ids.map((id) => strings().content.sources[id].short));
  }

  /** Links to the named sources (sunnah.com for hadith), or plain names. */
  private sourceLinks(ids: readonly SourceId[]): HTMLElement {
    const t = strings().ui;
    const p = h('p', { class: 'bd-source-cite' }, [`${t.hud.sourcesLabel}: `]);
    ids.forEach((id, i) => {
      const def = SOURCES[id];
      const name = strings().content.sources[id].short;
      if (i > 0) p.appendChild(document.createTextNode(strings().dir === 'rtl' ? '، ' : ', '));
      if (def.url) {
        p.appendChild(h('a', { href: def.url, target: '_blank', rel: 'noopener noreferrer', title: format(t.panels.sourceOpen, { name }) }, [name]));
      } else p.appendChild(document.createTextNode(name));
    });
    return p;
  }

  /**
   * The verse's companion text in the current language. In Arabic it is an
   * explanation (al-Tafsir al-Muyassar), so it carries a visible tafsir label.
   */
  private translationBlock(key: VerseKey): HTMLElement {
    const src = translationSource();
    const dir = src.lang === 'ar' || src.lang === 'ckb' ? 'rtl' : 'ltr';
    const label = src.kind === 'tafsir' ? h('span', { class: 'bd-tafsir-label' }, [strings().ui.panels.tafsirLabel]) : null;
    return h('p', { class: `bd-translation${label ? ' bd-tafsir' : ''}`, lang: src.lang, dir }, [
      h('span', { class: 'bd-verse-num' }, [verseLabel(key)]),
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
      { class: 'bd-lang', role: 'group', aria: { label: strings().ui.settings.language } },
      LANGUAGES.map((l) =>
        h('button', {
          class: `bd-btn bd-btn-ghost bd-lang-btn${l.code === currentLang ? ' is-active' : ''}`,
          type: 'button',
          lang: l.code,
          dir: l.code === 'en' ? 'ltr' : 'rtl',
          aria: { pressed: l.code === currentLang ? 'true' : 'false' },
          on: { click: () => (l.code === currentLang ? undefined : chooseLanguage(l.code)) },
        }, [l.name]),
      ),
    );
  }

  private iconButton(name: string, label: string, fn: () => void, cls = 'bd-icon-btn'): HTMLButtonElement {
    return h('button', { class: cls, type: 'button', title: label, aria: { label }, on: { click: fn } }, [icon(name)]);
  }

  private textButton(label: string, fn: () => void): HTMLButtonElement {
    return h('button', { class: 'bd-text-btn', type: 'button', on: { click: fn } }, [label]);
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
    this.root.style.setProperty('--bd-text-scale', String(this.settings.textScale));
    this.root.classList.toggle('bd-reduce-motion', resolveReducedMotion(this.settings));
  }
}
