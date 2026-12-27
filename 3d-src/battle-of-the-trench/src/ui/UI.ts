/**
 * The DOM interface layered over the canvas: loading screen, intro, fallback
 * screen (with a text-only version of the account), HUD (stage + references,
 * the stage timeline strip, captions with source labels and citations, the
 * status chip, inspect prompt, guided transport bar), dialogs
 * (object info, verse reader with quran.com links, stages, places, sources,
 * settings, help, about, reflection, pause menu), completion screen and toasts.
 *
 * Security: built with textContent only (see ui/dom.ts); never innerHTML.
 * Accessibility: native buttons/inputs, labelled dialogs with focus trapping,
 * Esc to close, visible focus, aria-live captions/toasts, reduced motion.
 */
import type { Settings } from '../core/settings';
import { PLAYBACK_SPEEDS, resolveReducedMotion } from '../core/settings';
import type { ChapterDef, ObjectId, SourceId, SourceKind, VerseKey, VerseRange } from '../core/types';
import { CHAPTERS } from '../content/chapters';
import { OBJECTS, PLACES, REFLECTION, type ObjectSection } from '../content/objects';
import { SOURCES } from '../content/sources';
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
  quranComUrl,
  rangesFromKeys,
  sharesNextExplanation,
  translationSource,
  translationText,
  verseLabel,
} from '../content/quran';
import { LANGUAGES, chooseLanguage, format, num, quoteQuran, sep, strings, resolveLanguage } from '../i18n';
import { append, arabicDigits, clear, focusable, h, icon, setText } from './dom';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

export type AppMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'fallback';

export interface CaptionData {
  kind: SourceKind;
  /** Already-localised text (for 'quran': the verbatim translation excerpt). */
  text: string;
  refs: VerseKey[];
  cites?: SourceId[];
}

const KINDS: readonly SourceKind[] = ['quran', 'summary', 'history', 'interpretation', 'reconstruction'];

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
  /** Go straight to a place (switches to free exploration). */
  travel(id: ObjectId): void;
}

export interface UIOptions {
  mainSiteUrl: string;
  touch: boolean;
}

type DialogKind = 'info' | 'verses' | 'chapters' | 'places' | 'sources' | 'settings' | 'help' | 'about' | 'reflection' | 'pause';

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
  private readonly freeBar: HTMLDivElement;
  private readonly dayChip: HTMLDivElement;
  private readonly strip: HTMLElement;
  private readonly stripItems: HTMLButtonElement[] = [];
  private readonly stripFill: HTMLDivElement;
  private readonly toastEl: HTMLDivElement;
  private readonly dialogs: HTMLDivElement;
  private readonly onKeyDown = (e: KeyboardEvent) => this.handleKey(e);

  constructor(root: HTMLElement, handlers: UIHandlers, settings: Settings, opts: UIOptions) {
    this.root = root;
    this.handlers = handlers;
    this.settings = settings;
    this.opts = opts;
    const t = strings().ui;

    this.layer = h('div', { class: 'bt-ui' });
    this.root.appendChild(this.layer);
    this.root.classList.toggle('bt-touch', opts.touch);

    // ---------------------------------------------------------------- HUD
    this.chapterNum = h('span', { class: 'bt-chapter-num' });
    this.chapterTitle = h('span', { class: 'bt-chapter-title' });
    this.chapterSub = h('span', { class: 'bt-chapter-sub' });
    this.chapterRefs = h('button', {
      class: 'bt-chapter-refs',
      type: 'button',
      on: { click: () => this.openChapterVerses() },
    });
    const chapterCard = h('div', { class: 'bt-chapter-card' }, [
      h('button', { class: 'bt-chapter-head', type: 'button', aria: { label: t.hud.chapters }, on: { click: () => this.openChapters() } }, [
        this.chapterNum,
        this.chapterTitle,
        this.chapterSub,
      ]),
      this.chapterRefs,
    ]);
    const actions = h('div', { class: 'bt-hud-actions' }, [
      this.iconButton('book', t.hud.verses, () => this.openChapterVerses()),
      this.iconButton('list', t.hud.chapters, () => this.openChapters()),
      this.iconButton('pin', t.hud.places, () => this.openPlaces()),
      this.iconButton('help', t.hud.help, () => this.openHelp()),
      this.iconButton('gear', t.hud.settings, () => this.openSettings()),
      this.iconButton('pause', t.hud.pause, () => this.userPause()),
    ]);

    this.captionBadge = h('span', { class: 'bt-badge' });
    this.captionText = h('span', { class: 'bt-caption-text' });
    this.captionRefs = h('span', { class: 'bt-caption-refs' });
    this.caption = h('button', {
      class: 'bt-caption',
      type: 'button',
      aria: { live: 'polite' },
      title: t.hud.captionHint,
      on: { click: () => this.openCaptionVerses() },
    }, [this.captionBadge, this.captionText, this.captionRefs]);
    this.caption.hidden = true;

    this.promptText = h('span', { class: 'bt-prompt-text' });
    this.prompt = h('div', { class: 'bt-prompt', aria: { live: 'polite' } }, [h('kbd', {}, [t.hud.inspectKey]), this.promptText]);
    this.prompt.hidden = true;
    this.inspectBtn = h('button', { class: 'bt-inspect-btn', type: 'button', on: { click: () => this.handlers.inspect() } });
    this.inspectBtn.hidden = true;

    this.playBtn = this.iconButton('pause', t.transport.pause, () => this.handlers.togglePlay(), 'bt-tbtn bt-tbtn-play');
    this.speedBtn = h('button', { class: 'bt-tbtn bt-tbtn-speed', type: 'button', on: { click: () => this.cycleSpeed() } });
    this.progressFill = h('div', { class: 'bt-progress-fill' });
    this.progress = h('div', {
      class: 'bt-progress',
      role: 'progressbar',
      aria: { label: t.transport.progress, valuemin: '0', valuemax: '100', valuenow: '0' },
    }, [this.progressFill]);
    this.transport = h('div', { class: 'bt-transport', role: 'toolbar', aria: { label: t.hud.narration } }, [
      this.progress,
      h('div', { class: 'bt-transport-row' }, [
        this.iconButton('prev', t.transport.prev, () => this.handlers.prev(), 'bt-tbtn bt-tbtn-dir'),
        this.playBtn,
        this.iconButton('replay', t.transport.replay, () => this.handlers.replay(), 'bt-tbtn'),
        this.iconButton('next', t.transport.next, () => this.handlers.next(), 'bt-tbtn bt-tbtn-dir'),
        this.speedBtn,
        h('span', { class: 'bt-transport-spacer' }),
        h('button', { class: 'bt-btn bt-btn-ghost bt-explore-btn', type: 'button', title: t.transport.exploreHint, on: { click: () => this.handlers.exploreHere() } }, [
          icon('walk', 18),
          h('span', {}, [t.transport.explore]),
        ]),
      ]),
    ]);

    this.freeBar = h('div', { class: 'bt-freebar' }, [
      h('button', { class: 'bt-btn bt-btn-ghost', type: 'button', on: { click: () => this.handlers.watchGuided() } }, [icon('film', 18), h('span', {}, [t.hud.watchChapter])]),
    ]);

    this.dayChip = h('div', { class: 'bt-daychip', role: 'status', aria: { live: 'polite' } });
    this.dayChip.hidden = true;

    // The stage timeline: one button per chapter, the current one filling as it plays.
    this.stripFill = h('div', { class: 'bt-strip-fill' });
    this.strip = h('nav', { class: 'bt-strip', aria: { label: t.hud.timeline } });
    const ol = h('ol', { class: 'bt-strip-list' });
    CHAPTERS.forEach((ch, i) => {
      const ct = strings().content.chapters[ch.id];
      const label = format(t.hud.timelineGo, { n: i + 1, title: ct.title });
      const btn = h('button', { class: 'bt-strip-item', type: 'button', title: label, aria: { label }, on: { click: () => this.handlers.selectChapter(i) } }, [
        h('span', { class: 'bt-strip-n' }, [num(i + 1)]),
        h('span', { class: 'bt-strip-label' }, [ct.stage]),
      ]);
      this.stripItems.push(btn);
      ol.appendChild(h('li', {}, [btn]));
    });
    this.strip.appendChild(ol);

    this.hud = h('div', { class: 'bt-hud' }, [
      h('div', { class: 'bt-hud-top' }, [h('div', { class: 'bt-hud-left' }, [chapterCard, this.strip, this.dayChip]), actions]),
      h('div', { class: 'bt-hud-bottom' }, [this.prompt, this.inspectBtn, this.caption, this.transport, this.freeBar]),
    ]);

    this.toastEl = h('div', { class: 'bt-toast', role: 'status', aria: { live: 'polite' } });
    this.dialogs = h('div', { class: 'bt-dialogs' });
    this.screen = h('div', { class: 'bt-screen' });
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
      this.loadingBar = h('div', { class: 'bt-loading-fill' });
      this.loadingMsg = h('p', { class: 'bt-loading-msg', aria: { live: 'polite' } });
      this.screen.appendChild(
        h('div', { class: 'bt-loading' }, [
          h('h1', { class: 'bt-title' }, [t.app.title]),
          h('p', { class: 'bt-loading-label' }, [t.app.loading.title]),
          h('div', { class: 'bt-loading-bar', role: 'progressbar', aria: { label: t.app.loading.title, valuemin: '0', valuemax: '100' } }, [this.loadingBar]),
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
    const legend = h('ul', { class: 'bt-legend' });
    for (const kind of KINDS) {
      legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    }
    const begin = h('button', { class: 'bt-btn bt-btn-primary bt-btn-big', type: 'button', on: { click: () => this.handlers.start('guided') } }, [
      h('span', { class: 'bt-btn-label' }, [t.intro.begin]),
      h('span', { class: 'bt-btn-hint' }, [t.intro.beginHint]),
    ]);
    const card = h('div', { class: 'bt-intro', role: 'region', aria: { label: t.app.title } }, [
      this.languagePicker(),
      h('p', { class: 'bt-kicker' }, [t.intro.kicker]),
      h('h1', { class: 'bt-title' }, [t.app.title]),
      h('p', { class: 'bt-lead' }, [t.intro.lead]),
      h('div', { class: 'bt-intro-actions' }, [
        begin,
        h('button', { class: 'bt-btn bt-btn-secondary bt-btn-big', type: 'button', on: { click: () => this.handlers.start('free') } }, [
          h('span', { class: 'bt-btn-label' }, [t.intro.explore]),
          h('span', { class: 'bt-btn-hint' }, [t.intro.exploreHint]),
        ]),
      ]),
      h('div', { class: 'bt-intro-links' }, [
        this.textButton(t.intro.chapters, () => this.openChapters()),
        this.textButton(t.intro.settings, () => this.openSettings()),
        this.textButton(t.intro.controls, () => this.openHelp()),
        this.textButton(t.intro.about, () => this.openAbout()),
        this.textButton(t.panels.sourcesTitle, () => this.openSources()),
      ]),
      h('details', { class: 'bt-intro-details' }, [
        h('summary', {}, [t.intro.legendTitle]),
        legend,
        h('p', { class: 'bt-note' }, [t.intro.sourcesNote]),
      ]),
      h('p', { class: 'bt-note' }, [t.intro.depiction]),
      h('p', { class: 'bt-note' }, [t.intro.violenceNote]),
      h('p', { class: 'bt-note bt-note-dim' }, [t.intro.soundNote]),
      h('a', { class: 'bt-exit-link', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 16), t.intro.exit]),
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
    const story = h('div', { class: 'bt-story' });
    CHAPTERS.forEach((ch, i) => {
      const ct = c.chapters[ch.id];
      const sec = h('section', { class: 'bt-story-chapter' }, [
        h('h3', {}, [`${num(i + 1)}. ${ct.title}`]),
        h('p', { class: 'bt-chapter-sub' }, [ct.subtitle]),
      ]);
      for (const cue of ch.cues) {
        sec.appendChild(this.sourceBlock(cue.kind, ct.cues[cue.key] ?? '', cue.refs, cue.cites));
      }
      sec.appendChild(this.textButton(t.fallback.readVerses, () => this.openVerses(ch.reading)));
      story.appendChild(sec);
    });
    const actions = h('div', { class: 'bt-intro-actions' });
    if (reason !== 'no-webgl') {
      actions.appendChild(h('button', { class: 'bt-btn bt-btn-primary', type: 'button', on: { click: () => window.location.reload() } }, [t.fallback.reload]));
    }
    actions.appendChild(h('a', { class: 'bt-btn bt-btn-secondary', href: this.opts.mainSiteUrl }, [t.intro.exit]));
    this.screen.appendChild(
      h('div', { class: 'bt-fallback', role: 'region', aria: { label: title } }, [
        h('h1', { class: 'bt-title' }, [title]),
        h('p', { class: 'bt-lead' }, [body]),
        detail ? h('p', { class: 'bt-note bt-note-dim' }, [detail]) : null,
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
    const exploreBtn = h('button', { class: 'bt-btn bt-btn-primary', type: 'button', on: { click: () => this.handlers.exploreHere() } }, [icon('walk', 18), h('span', {}, [t.complete.explore])]);
    this.screen.appendChild(
      h('div', { class: 'bt-complete', role: 'region', aria: { label: t.complete.title } }, [
        h('h1', { class: 'bt-title' }, [t.complete.title]),
        h('p', { class: 'bt-lead' }, [t.complete.body]),
        this.sourceBlock('quran', strings().content.chapters.withdrawal.cues.r2, ['33:25']),
        h('div', { class: 'bt-intro-actions' }, [
          exploreBtn,
          h('button', { class: 'bt-btn bt-btn-secondary', type: 'button', on: { click: () => this.handlers.restartExperience() } }, [t.complete.restart]),
        ]),
        h('div', { class: 'bt-intro-links' }, [
          this.textButton(t.complete.passages, () => this.openVerses(PASSAGES)),
          this.textButton(t.complete.reflection, () => this.openReflection()),
          this.textButton(t.intro.about, () => this.openAbout()),
          h('a', { class: 'bt-text-btn', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [t.intro.exit]),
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
    this.applyStrip();
  }

  private applyStrip(): void {
    const show = this.settings.timelineStrip && (this.mode === 'guided' || this.mode === 'free');
    this.strip.hidden = !show;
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
    this.stripItems.forEach((b, i) => {
      b.classList.toggle('is-current', i === index);
      b.classList.toggle('is-done', i < index);
      if (i === index) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      if (i === index) b.appendChild(this.stripFill);
    });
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
    this.stripFill.style.width = `${pct}%`;
    this.progress.setAttribute('aria-valuenow', String(Math.round(pct)));
    this.progress.setAttribute('aria-valuetext', `${num(Math.round(pct))}%`);
  }

  setCaption(caption: CaptionData | null): void {
    this.lastCaption = caption;
    if (!caption || !caption.text) {
      this.caption.hidden = true;
      return;
    }
    clear(this.captionBadge);
    this.captionBadge.className = `bt-badge bt-badge-${caption.kind}`;
    setText(this.captionBadge, strings().content.sourceKinds[caption.kind].label);
    const quoted = caption.kind === 'quran';
    setText(this.captionText, quoted ? quoteQuran(caption.text) : caption.text);
    this.captionText.classList.toggle('is-quote', quoted);
    const cites = (caption.cites ?? []).map((c) => strings().content.sources[c].short);
    setText(this.captionRefs, [this.refLabel(caption.refs), ...cites].filter(Boolean).join(sep()));
    this.caption.classList.toggle('has-refs', caption.refs.length > 0 || cites.length > 0);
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

  /** Small status chip under the chapter card (the water days, the three days). */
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
    const body = h('div', { class: 'bt-info' });
    for (const s of def.sections) body.appendChild(this.sectionBlock(s, tx.sections[s.key] ?? ''));
    const actions = h('div', { class: 'bt-dialog-actions' }, [
      h('button', { class: 'bt-btn bt-btn-primary', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(def.refs), def.refs) } }, [icon('book', 18), h('span', {}, [t.infoReadVerses])]),
    ]);
    this.pushDialog('info', this.dialog(tx.name, [body, actions], 'bt-dialog-info'));
  }

  openVerses(ranges: readonly VerseRange[], highlight?: readonly VerseKey[]): void {
    const t = strings().ui.panels;
    const chapterRanges = ranges.length ? ranges : CHAPTERS[this.chapterIndex].reading;
    const list = h('div', { class: 'bt-verses' });
    const tabA = h('button', { class: 'bt-tab', type: 'button', role: 'tab' }, [t.versesThisChapter]);
    const tabB = h('button', { class: 'bt-tab', type: 'button', role: 'tab' }, [t.versesAll]);
    const render = (rs: readonly VerseRange[], hl?: readonly VerseKey[]) => {
      clear(list);
      let first: HTMLElement | null = null;
      const rtl = strings().dir === 'rtl';
      for (const r of rs) {
        // In Kurdish and Arabic the heading already shows the Arabic surah name.
        const nameAr = strings().digits === 'arab' ? null : h('span', { lang: 'ar', dir: 'rtl', class: 'bt-surah-ar' }, [SURAHS[r.surah]?.nameAr ?? '']);
        list.appendChild(h('h3', { class: 'bt-verse-range' }, [formatRange(r), nameAr ? ' ' : null, nameAr]));
        const keys = keysInRange(r);
        keys.forEach((key, i) => {
          const { ayah } = parseVerseKey(key);
          const isHl = !!hl && hl.includes(key);
          const ref = rtl ? formatVerseKey(key) : key;
          const item = h('article', { class: `bt-verse${isHl ? ' is-highlight' : ''}`, aria: { label: formatVerseKey(key) } }, [
            h('p', { class: 'bt-arabic', lang: 'ar', dir: 'rtl' }, [arabicText(key), ' ', h('span', { class: 'bt-ayah-mark' }, [`﴿${arabicDigits(ayah)}﴾`])]),
            sharesNextExplanation(keys, i) ? null : this.translationBlock(key),
            h('p', { class: 'bt-verse-links' }, [
              h('a', { href: quranComUrl(key), target: '_blank', rel: 'noopener noreferrer', dir: rtl ? 'ltr' : undefined, title: format(t.quranCom, { ref }), aria: { label: format(t.quranCom, { ref }) } }, [
                rtl ? `quran.com/${key.replace(':', '/')} ↗` : `${t.quranComShort} ${key} ↗`,
              ]),
            ]),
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
    const tabs = h('div', { class: 'bt-tabs', role: 'tablist' }, [tabA, tabB]);
    const footer = h('div', { class: 'bt-sources' }, [
      h('p', {}, [t.versesArabicSource, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, [t.tanzilLink])]),
      h('p', {}, [t.versesTranslationSource]),
      h('p', { class: 'bt-note-dim' }, [t.versesNote]),
    ]);
    this.pushDialog('verses', this.dialog(t.versesTitle, [tabs, list, footer], 'bt-dialog-verses'));
    render(chapterRanges, highlight);
  }

  /** Places to go straight to (free exploration). */
  openPlaces(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const list = h('ul', { class: 'bt-places' });
    for (const id of PLACES) {
      const name = c.objects[id].name;
      list.appendChild(
        h('li', {}, [
          h('button', {
            class: 'bt-place',
            type: 'button',
            aria: { label: format(t.placeGo, { name }) },
            on: {
              click: () => {
                this.closePanels();
                this.handlers.travel(id);
              },
            },
          }, [icon('pin', 18), h('span', {}, [name])]),
        ]),
      );
    }
    this.pushDialog('places', this.dialog(t.placesTitle, [h('p', { class: 'bt-note' }, [t.placesIntro]), list], 'bt-dialog-places'));
  }

  /** The list of historical and scholarly sources (optionally highlighting some). */
  openSources(highlight: readonly SourceId[] = []): void {
    const t = strings().ui.panels;
    const list = h('ul', { class: 'bt-source-list' });
    let first: HTMLElement | null = null;
    for (const [id, src] of Object.entries(SOURCES) as Array<[SourceId, (typeof SOURCES)[SourceId]]>) {
      const full = strings().content.sources[id].full;
      const li = h('li', { class: highlight.includes(id) ? 'is-highlight' : '' }, [
        src.url ? h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer' }, [full, ' ↗']) : h('span', {}, [full]),
      ]);
      if (highlight.includes(id) && !first) first = li;
      list.appendChild(li);
    }
    this.pushDialog('sources', this.dialog(t.sourcesTitle, [h('p', { class: 'bt-note' }, [t.sourcesIntro]), list], 'bt-dialog-sources'));
    if (first) requestAnimationFrame(() => first!.scrollIntoView({ block: 'center' }));
  }

  openChapters(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const list = h('ol', { class: 'bt-chapters' });
    CHAPTERS.forEach((ch: ChapterDef, i) => {
      const ct = c.chapters[ch.id];
      const current = i === this.chapterIndex && (this.mode === 'guided' || this.mode === 'free');
      const btn = h('button', {
        class: `bt-chapter-item${current ? ' is-current' : ''}`,
        type: 'button',
        aria: current ? { current: 'step', label: format(t.chapterGo, { n: i + 1 }) } : { label: format(t.chapterGo, { n: i + 1 }) },
        on: {
          click: () => {
            this.closePanels();
            this.handlers.selectChapter(i);
          },
        },
      }, [
        h('span', { class: 'bt-chapter-n' }, [num(i + 1)]),
        h('span', { class: 'bt-chapter-text' }, [
          h('span', { class: 'bt-chapter-title' }, [ct.title]),
          h('span', { class: 'bt-chapter-sub' }, [ct.subtitle]),
          h('span', { class: 'bt-chapter-refs-small' }, [formatRefList(ch.refs)]),
        ]),
        current ? h('span', { class: 'bt-chapter-current' }, [t.chapterCurrent]) : null,
      ]);
      list.appendChild(h('li', {}, [btn]));
    });
    this.pushDialog('chapters', this.dialog(t.chaptersTitle, [list], 'bt-dialog-chapters'));
  }

  openHelp(): void {
    const t = strings().ui.help;
    const controls = controlHelp(resolveLanguage());
    const list = (items: readonly string[]) => h('ul', { class: 'bt-moves' }, items.map((item) => h('li', {}, [item])));
    const table = (rows: ReadonlyArray<readonly [string, string]>) =>
      h('table', { class: 'bt-keys' }, [
        h('tbody', {}, rows.map(([k, v]) => h('tr', {}, [h('th', { aria: { label: k } }, [h('kbd', {}, [k])]), h('td', {}, [v])]))),
      ]);
    const desktop = h('section', {}, [h('h3', {}, [t.desktop]), list(controls.desktop), table(t.rows)]);
    const touch = h('section', {}, [h('h3', {}, [t.touch]), list(controls.touch), table(t.touchRows)]);
    const sections = this.opts.touch ? [touch, desktop] : [desktop, touch];
    this.pushDialog('help', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.guidedTitle]), h('p', {}, [t.guided])]),
      ...sections,
      h('p', { class: 'bt-note' }, [t.tip]),
    ], 'bt-dialog-help'));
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
      const id = `bt-set-${String(key)}`;
      const sel = h('select', { id, on: { change: () => change(key, parse(sel.value)) } });
      for (const [v, l] of options) {
        const o = h('option', {}, [l]);
        o.value = v;
        if (String(s[key]) === v) o.selected = true;
        sel.appendChild(o);
      }
      const lab = h('label', { class: 'bt-field' }, [h('span', { class: 'bt-field-label' }, [label]), sel, note ? h('span', { class: 'bt-field-note' }, [note]) : null]);
      lab.htmlFor = id;
      return lab;
    };
    const check = (key: 'soundEnabled' | 'reverseDrag' | 'hotspots' | 'timelineStrip', label: string) => {
      const input = h('input', { type: 'checkbox', on: { change: () => change(key, input.checked) } });
      input.checked = s[key];
      return h('label', { class: 'bt-field bt-field-check' }, [input, h('span', {}, [label])]);
    };
    const range = (key: 'volume' | 'walkSpeed' | 'lookSensitivity', label: string, min: number, max: number, step: number) => {
      const input = h('input', { type: 'range', on: { input: () => change(key, Number(input.value)) } });
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(s[key]);
      return h('label', { class: 'bt-field' }, [h('span', { class: 'bt-field-label' }, [label]), input]);
    };
    this.pushDialog('settings', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.language]), this.languagePicker(), h('p', { class: 'bt-field-note' }, [t.languageNote])]),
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
        check('timelineStrip', t.timelineStrip),
        select('textScale', t.textSize, [['1', t.textNormal], ['1.15', t.textLarge], ['1.3', t.textLarger]], (v) => Number(v)),
      ]),
    ], 'bt-dialog-settings'));
  }

  openAbout(): void {
    const t = strings().ui.about;
    const c = strings().content;
    const legend = h('ul', { class: 'bt-legend' });
    for (const kind of KINDS) {
      legend.appendChild(h('li', {}, [this.badge(kind), h('span', {}, [c.sourceKinds[kind].description])]));
    }
    this.pushDialog('about', this.dialog(t.title, [
      h('section', {}, [h('h3', {}, [t.purposeTitle]), h('p', {}, [t.purpose])]),
      h('section', {}, [h('h3', {}, [t.labelsTitle]), legend]),
      h('section', {}, [h('h3', {}, [t.depictionTitle]), h('p', {}, [t.depiction])]),
      h('section', {}, [h('h3', {}, [t.locationTitle]), h('p', {}, [t.location])]),
      h('section', {}, [
        h('h3', {}, [t.textsTitle]),
        h('p', {}, [t.arabic, ' ', h('a', { href: 'https://tanzil.net', target: '_blank', rel: 'noopener noreferrer' }, ['tanzil.net'])]),
        h('p', {}, [t.translation]),
        h('p', { class: 'bt-note-dim' }, [t.tanzilNotice]),
        h('pre', { class: 'bt-notice' }, [TANZIL_NOTICE]),
      ]),
      h('section', {}, [
        h('h3', {}, [t.historyTitle]),
        h('p', { class: 'bt-note' }, [strings().ui.panels.sourcesIntro]),
        h('ul', { class: 'bt-source-list' }, (Object.entries(SOURCES) as Array<[SourceId, (typeof SOURCES)[SourceId]]>).map(([id, src]) => {
          const full = strings().content.sources[id].full;
          return h('li', {}, [src.url ? h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer' }, [full, ' ↗']) : full]);
        })),
      ]),
      h('section', {}, [h('h3', {}, [t.assetsTitle]), h('p', {}, [t.assets])]),
      h('section', {}, [h('h3', {}, [t.limitsTitle]), h('p', {}, [t.limits])]),
    ], 'bt-dialog-about'));
  }

  openReflection(): void {
    const t = strings().ui.panels;
    const c = strings().content;
    const body = h('div', { class: 'bt-info' }, [h('p', { class: 'bt-note' }, [t.reflectionIntro])]);
    const keys: VerseKey[] = [];
    for (const sec of REFLECTION) {
      body.appendChild(this.sourceBlock(sec.kind, c.reflection[sec.key] ?? '', sec.refs));
      keys.push(...sec.refs);
    }
    const actions = h('div', { class: 'bt-dialog-actions' }, [
      h('button', { class: 'bt-btn bt-btn-primary', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(keys), keys) } }, [icon('book', 18), h('span', {}, [t.infoReadVerses])]),
    ]);
    this.pushDialog('reflection', this.dialog(t.reflectionTitle, [body, actions], 'bt-dialog-info'));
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
    const resume = h('button', { class: 'bt-btn bt-btn-primary', type: 'button', on: { click: () => this.removeDialog('pause', true) } }, [icon('play', 18), h('span', {}, [t.resume])]);
    const item = (label: string, fn: () => void) => h('button', { class: 'bt-btn bt-btn-secondary', type: 'button', on: { click: fn } }, [label]);
    return this.dialog(t.pauseTitle, [
      h('div', { class: 'bt-menu' }, [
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
        item(strings().ui.hud.places, () => this.openPlaces()),
        item(strings().ui.panels.sourcesTitle, () => this.openSources()),
        item(strings().ui.hud.settings, () => this.openSettings()),
        item(strings().ui.help.title, () => this.openHelp()),
        item(strings().ui.about.title, () => this.openAbout()),
        item(strings().ui.panels.reflectionTitle, () => this.openReflection()),
        item(t.mainMenu, () => {
          this.closePanels();
          this.handlers.toIntro();
        }),
        h('a', { class: 'bt-btn bt-btn-ghost', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 18), h('span', {}, [t.exitSite])]),
      ]),
    ], 'bt-dialog-pause', /* closable */ true, () => this.removeDialog('pause', true));
  }

  private exitClick(e: MouseEvent): void {
    // Let the app release resources before navigating.
    e.preventDefault();
    this.handlers.exitToSite();
  }

  private dialog(title: string, content: Array<Node | null>, cls: string, closable = true, onClose?: () => void): HTMLElement {
    const t = strings().ui.panels;
    const id = `bt-dlg-${Math.random().toString(36).slice(2, 9)}`;
    const close = h('button', { class: 'bt-icon-btn bt-dialog-close', type: 'button', aria: { label: t.close }, title: t.close }, [icon('close')]);
    const doClose = () => {
      if (onClose) onClose();
      else this.popDialog();
    };
    close.addEventListener('click', doClose);
    const body = h('div', { class: 'bt-dialog-body' });
    append(body, content);
    const panel = h('div', { class: `bt-dialog ${cls}`, role: 'dialog', aria: { modal: 'true', labelledby: id } }, [
      h('header', { class: 'bt-dialog-head' }, [h('h2', { id }, [title]), closable ? close : null]),
      body,
    ]);
    const backdrop = h('div', { class: 'bt-backdrop' }, [panel]);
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
    const first = focusable(el).find((x) => !x.classList.contains('bt-dialog-close')) ?? focusable(el)[0];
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
    this.root.classList.toggle('bt-has-dialog', this.stack.length > 0);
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
        if (!dialogOpen && this.mode !== 'loading' && this.mode !== 'fallback') this.openChapters();
        break;
      case 'KeyG':
        if (!dialogOpen && inGame) this.openPlaces();
        break;
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
      case 'Digit4':
      case 'Digit5':
      case 'Digit6':
      case 'Digit7': {
        const i = Number(e.code.slice(5)) - 1;
        if (!dialogOpen && (inGame || this.mode === 'intro' || this.mode === 'complete') && i < CHAPTERS.length) this.handlers.selectChapter(i);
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
    if (c && c.refs.length === 0 && c.cites && c.cites.length) {
      this.openSources(c.cites);
      return;
    }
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
    return h('span', { class: `bt-badge bt-badge-${kind}` }, [strings().content.sourceKinds[kind].label]);
  }

  private sourceBlock(kind: SourceKind, text: string, refs: readonly VerseKey[], cites?: readonly SourceId[]): HTMLElement {
    const quoted = kind === 'quran';
    const refLine = refs.length
      ? h('p', { class: 'bt-source-ref' }, [
          '— ',
          h('button', { class: 'bt-ref-link', type: 'button', on: { click: () => this.openVerses(rangesFromKeys(refs), refs) } }, [this.refLabel(refs)]),
        ])
      : null;
    const citeLine = cites && cites.length ? h('p', { class: 'bt-source-cites' }, [h('span', { class: 'bt-cite-label' }, [`${strings().ui.panels.citedIn}: `]), ...this.citeLinks(cites)]) : null;
    return h('div', { class: `bt-source bt-source-${kind}` }, [
      this.badge(kind),
      h(quoted ? 'blockquote' : 'p', { class: 'bt-source-text' }, [quoted ? quoteQuran(text) : text]),
      refLine,
      citeLine,
    ]);
  }

  /** Citation chips: a link where the source has one, plain text otherwise. */
  private citeLinks(cites: readonly SourceId[]): Node[] {
    const out: Node[] = [];
    cites.forEach((c, i) => {
      const src = SOURCES[c];
      const tx = strings().content.sources[c];
      if (i > 0) out.push(document.createTextNode(sep()));
      out.push(
        src.url
          ? h('a', { class: 'bt-cite', href: src.url, target: '_blank', rel: 'noopener noreferrer', title: tx.full }, [tx.short])
          : h('button', { class: 'bt-cite bt-cite-btn', type: 'button', title: tx.full, on: { click: () => this.openSources([c]) } }, [tx.short]),
      );
    });
    return out;
  }

  private sectionBlock(s: ObjectSection, text: string): HTMLElement {
    return this.sourceBlock(s.kind, text, s.refs, s.cites);
  }

  /**
   * The verse's companion text in the current language. In Arabic it is an
   * explanation (al-Tafsir al-Muyassar), so it carries a visible tafsir label.
   */
  private translationBlock(key: VerseKey): HTMLElement {
    const src = translationSource();
    const dir = src.lang === 'ar' || src.lang === 'ckb' ? 'rtl' : 'ltr';
    const label = src.kind === 'tafsir' ? h('span', { class: 'bt-tafsir-label' }, [strings().ui.panels.tafsirLabel]) : null;
    return h('p', { class: `bt-translation${label ? ' bt-tafsir' : ''}`, lang: src.lang, dir }, [
      h('span', { class: 'bt-verse-num' }, [verseLabel(key)]),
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
      { class: 'bt-lang', role: 'group', aria: { label: strings().ui.settings.language } },
      LANGUAGES.map((l) =>
        h('button', {
          class: `bt-btn bt-btn-ghost bt-lang-btn${l.code === currentLang ? ' is-active' : ''}`,
          type: 'button',
          lang: l.code,
          dir: l.code === 'en' ? 'ltr' : 'rtl',
          aria: { pressed: l.code === currentLang ? 'true' : 'false' },
          on: { click: () => (l.code === currentLang ? undefined : chooseLanguage(l.code)) },
        }, [l.name]),
      ),
    );
  }

  private iconButton(name: string, label: string, fn: () => void, cls = 'bt-icon-btn'): HTMLButtonElement {
    return h('button', { class: cls, type: 'button', title: label, aria: { label }, on: { click: fn } }, [icon(name)]);
  }

  private textButton(label: string, fn: () => void): HTMLButtonElement {
    return h('button', { class: 'bt-text-btn', type: 'button', on: { click: fn } }, [label]);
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
    this.root.style.setProperty('--bt-text-scale', String(this.settings.textScale));
    this.root.classList.toggle('bt-reduce-motion', resolveReducedMotion(this.settings));
    if (this.strip) this.applyStrip();
  }
}
