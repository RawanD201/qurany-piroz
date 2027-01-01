/**
 * The interface: loading and opening screens, the bar of hours, the names' panels,
 * the map, the sky, settings and help. All text is set as text, never as markup.
 */
import type { Settings } from '../core/settings';
import type { ClockMode } from '../sky/Clock';
import type { SkyState } from '../sky/SkyState';
import type { Travel } from '../controls/PlayerController';
import type { Door, NamedPlace, PlaceId, PlaceKind } from '../world/places';
import { ERAS, era, idolsStand, type Era } from '../core/era';
import { DEG } from '../core/math';
import { LANGUAGES, format, namesOf, num, strings, resolveLanguage, type LanguageCode } from '../i18n';
import { finder } from '../i18n/search';
import { hourOf, moonTimes, sunTimes } from '../sky/astronomy';
import { kaabaPlaces, reachable } from '../world/places';
import { MapView, type MapChoice } from './MapView';
import { SkyDial, moonPath } from './SkyDial';
import { append, clear, focusable, h, icon, setText, svg } from './dom';
import { SETTINGS_RANGES, controlHelp, controlTexts } from '../controls/haram';

export type AppMode = 'loading' | 'intro' | 'explore' | 'fallback';

export interface UIHandlers {
  start(way: Travel): void;
  pauseChanged(paused: boolean): void;
  panelChanged(open: boolean): void;
  goTo(id: PlaceId, way: Travel): void;
  goToPoint(x: number, z: number): void;
  /** Back to where the visitor was last. */
  goBack(): void;
  /** Shows the way to a place, or no longer. */
  guide(id: PlaceId | null): void;
  /** Into the Kaaba. */
  enter(): void;
  setTravel(way: Travel): void;
  clock(mode: ClockMode): void;
  dragHour(hour: number): void;
  run(on: boolean): void;
  lookAt(body: 'sun' | 'moon'): void;
  toIntro(): void;
  exitToSite(): void;
  settingsChanged(s: Settings, changed: ReadonlyArray<keyof Settings>): void;
  inspect(): void;
  toggleSound(): void;
  chooseEra(e: Era): void;
  chooseLanguage(code: LanguageCode): void;
}

export interface UIOptions {
  mainSiteUrl: string;
  touch: boolean;
}

type DialogKind = 'menu' | 'places' | 'place' | 'map' | 'sky' | 'settings' | 'help' | 'about';

interface DialogEntry {
  kind: DialogKind;
  el: HTMLElement;
  returnFocus: Element | null;
  closed?: () => void;
}

/** What the clock says, as the interface needs it. */
interface ClockView {
  readonly mode: ClockMode;
  readonly running: boolean;
  readonly ms: number;
}

const GROUPS: ReadonlyArray<PlaceKind | 'beyond'> = ['sacred', 'mountain', 'pass', 'valley', 'house', 'market', 'idol', 'beyond'];
const MODES: readonly ClockMode[] = ['now', 'day', 'night'];

const two = (n: number): string => String(n).padStart(2, '0');
/** Hours and minutes in Makkah. */
function clockText(ms: number): string {
  const m = Math.floor(hourOf(ms) * 60 + 1e-6);
  return num(`${two(Math.floor(m / 60) % 24)}:${two(m % 60)}`);
}
/** Name of the nearest of eight directions. */
function direction(az: number): string {
  return strings().ui.sky.dirs[Math.round((((az / DEG) % 360) + 360) / 45) % 8];
}
function phaseName(sky: SkyState): string {
  const p = strings().ui.sky.phases;
  if (sky.lit < 0.02) return p[0];
  if (sky.lit > 0.98) return p[4];
  if (Math.abs(sky.lit - 0.5) < 0.06) return sky.waxing ? p[2] : p[6];
  return sky.lit < 0.5 ? (sky.waxing ? p[1] : p[7]) : sky.waxing ? p[3] : p[5];
}

export class UI {
  private readonly layer: HTMLDivElement;
  private readonly screen = h('div', { class: 'mk-screen' });
  private readonly dialogs = h('div', { class: 'mk-dialogs' });
  private readonly toastEl = h('div', { class: 'mk-toast', role: 'status', aria: { live: 'polite' } });
  private readonly namesHost = h('div', { class: 'mk-names-host' });
  private readonly dial: SkyDial;
  private readonly timeLabel = h('span', { class: 'mk-time-label' });
  private readonly timeText = h('span', { class: 'mk-time' });
  private readonly sunText = h('span', { class: 'mk-body-line' });
  private readonly moonText = h('span', { class: 'mk-body-line' });
  private readonly modeButtons = new Map<ClockMode, HTMLButtonElement>();
  private readonly travelButtons = new Map<Travel, HTMLButtonElement>();
  private readonly slider = h('input', { type: 'range', class: 'mk-slider' });
  private readonly runBtn: HTMLButtonElement;
  private readonly soundBtn: HTMLButtonElement;
  private readonly inspectBtn: HTMLButtonElement;
  private readonly guideName = h('strong');
  private readonly guideLeft = h('span', { class: 'mk-guide-left' });
  private readonly guideArrow = icon('needle', 26);
  private readonly guideEl: HTMLElement;
  private readonly stack: DialogEntry[] = [];
  private settings: Settings;
  private mode: AppMode = 'loading';
  private travel: Travel = 'walk';
  private running = false;
  private dragging = false;
  private places: readonly NamedPlace[] = [];
  private me: { x: number; z: number; yaw: number } | null = null;
  private sky: SkyState | null = null;
  private skyLive: (() => void) | null = null;
  /** What is said of the place to go back to; null where there is none. */
  private back: string | null = null;
  private introLive: () => void = () => undefined;
  private dayKey = 0;
  private toastTimer = 0;
  private panelWasOpen = false;
  private readonly onKeyDown = (e: KeyboardEvent): void => this.handleKey(e);

  constructor(private readonly root: HTMLElement, private readonly handlers: UIHandlers, settings: Settings, private readonly opts: UIOptions) {
    this.settings = { ...settings };
    const t = strings().ui;
    root.classList.toggle('mk-touch', opts.touch);
    this.dial = new SkyDial(t.sky.compass, 74);

    this.soundBtn = this.iconButton('sound', t.hud.mute, () => handlers.toggleSound());
    const card = h('button', { class: 'mk-card', type: 'button', title: t.hud.skyOpen, aria: { label: t.hud.skyOpen }, on: { click: () => this.openSky() } });
    card.append(
      this.dial.el,
      h('span', { class: 'mk-card-text' }, [this.timeLabel, this.timeText, h('span', { class: 'mk-body' }, [icon('sun', 15), this.sunText]), h('span', { class: 'mk-body' }, [icon('moon', 15), this.moonText])]),
    );
    const actions = h('div', { class: 'mk-actions' }, [
      this.iconButton('map', t.hud.map, () => this.openMap()),
      this.iconButton('list', t.hud.places, () => this.openPlaces()),
      this.soundBtn,
      this.iconButton('gear', t.hud.settings, () => this.openSettings()),
      this.iconButton('help', t.hud.help, () => this.openHelp()),
      this.iconButton('menu', t.hud.menu, () => this.openMenu()),
    ]);
    const segment = (label: string, items: HTMLButtonElement[], cls = ''): HTMLElement => h('div', { class: `mk-segment ${cls}`, role: 'group', aria: { label } }, items);
    const part = (name: string, label: string, fn: () => void): HTMLButtonElement => h('button', { type: 'button', aria: { pressed: 'false' }, on: { click: fn } }, [icon(name, 18), h('span', {}, [label])]);
    for (const [mode, name, label] of [['now', 'clock', t.hud.modeNow], ['day', 'sun', t.hud.modeDay], ['night', 'moon', t.hud.modeNight]] as const) this.modeButtons.set(mode, part(name, label, () => handlers.clock(mode)));
    for (const [way, name, label] of [['walk', 'walk', t.hud.walk], ['fly', 'bird', t.hud.fly]] as const) this.travelButtons.set(way, part(name, label, () => handlers.setTravel(way)));
    this.slider.min = '0';
    this.slider.max = '23.983';
    this.slider.step = '0.0166667';
    this.slider.setAttribute('aria-label', t.hud.hour);
    this.slider.addEventListener('input', () => handlers.dragHour(Number(this.slider.value)));
    this.slider.addEventListener('pointerdown', () => (this.dragging = true));
    for (const type of ['pointerup', 'pointercancel', 'change'] as const) {
      this.slider.addEventListener(type, () => {
        // Let go of with the mouse or a finger, it gives the arrow keys back to walking.
        if (this.dragging) this.slider.blur();
        this.dragging = false;
      });
    }
    this.runBtn = h('button', { class: 'mk-run', type: 'button', on: { click: () => handlers.run(!this.running) } });
    this.setRunning(false);
    const bar = h('div', { class: 'mk-bar' }, [
      segment(t.hud.timeGroup, [...this.modeButtons.values()], 'mk-segment-time'),
      h('div', { class: 'mk-hours' }, [this.runBtn, h('div', { class: 'mk-track' }, [this.slider, h('div', { class: 'mk-ticks', aria: { hidden: 'true' } }, [0, 6, 12, 18, 24].map((n) => h('span', {}, [num(n)])))])]),
    ]);
    this.inspectBtn = h('button', { class: 'mk-inspect', type: 'button', on: { click: () => handlers.inspect() } });
    this.inspectBtn.hidden = true;
    this.guideEl = h('div', { class: 'mk-guide', role: 'group' }, [this.guideArrow, h('span', { class: 'mk-guide-text' }, [this.guideName, this.guideLeft]), this.iconButton('close', t.hud.guideStop, () => handlers.guide(null))]);
    this.guideEl.hidden = true;
    const hud = h('div', { class: 'mk-hud' }, [
      h('div', { class: 'mk-top' }, [card, actions]),
      this.guideEl,
      this.inspectBtn,
      h('div', { class: 'mk-bottom' }, [bar, segment(t.hud.travelGroup, [...this.travelButtons.values()], 'mk-segment-travel')]),
    ]);
    this.layer = h('div', { class: 'mk-ui' }, [this.namesHost, hud, this.screen, this.dialogs, this.toastEl]);
    root.appendChild(this.layer);
    window.addEventListener('keydown', this.onKeyDown);
    // A button pressed with the mouse or a finger does not keep the keys: Space goes on rising, not pressing it again.
    root.addEventListener('click', (e) => {
      const button = e.detail > 0 && e.target instanceof Element ? e.target.closest('button') : null;
      if (button && !this.screen.contains(button) && !this.dialogs.contains(button)) button.blur();
    }, { capture: true });
    this.applySettingsToRoot();
    this.setTravel('walk');
  }

  // ---------------------------------------------------------------------------
  // Screens
  // ---------------------------------------------------------------------------

  private loadingFill: HTMLElement | null = null;
  private loadingMsg: HTMLElement | null = null;

  setMode(mode: AppMode): void {
    this.mode = mode;
    this.root.dataset.mode = mode;
    if (mode === 'intro') this.showIntro();
    else if (mode === 'explore') clear(this.screen);
  }

  setLoading(progress: number, message: string): void {
    if (!this.loadingFill) {
      this.loadingFill = h('div', { class: 'mk-loading-fill' });
      this.loadingMsg = h('p', { class: 'mk-loading-msg' });
      clear(this.screen);
      this.screen.appendChild(h('div', { class: 'mk-loading' }, [h('h1', { class: 'mk-title' }, [strings().ui.app.title]), h('div', { class: 'mk-loading-bar' }, [this.loadingFill]), this.loadingMsg]));
    }
    this.loadingFill.style.width = `${Math.round(progress * 100)}%`;
    setText(this.loadingMsg!, message);
  }

  /** The time shown has changed, and with it what is said and which places there are. */
  eraChanged(): void {
    for (const b of this.layer.querySelectorAll('.mk-era-btn')) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.era === era()));
    if (this.mode === 'intro') this.introLive();
  }

  private showIntro(): void {
    const t = strings().ui.intro;
    const big = (name: string, title: string, hint: string, fn: () => void, cls: string): HTMLElement =>
      h('button', { class: `mk-btn mk-btn-big ${cls}`, type: 'button', on: { click: fn } }, [icon(name, 26), h('span', {}, [title, h('span', { class: 'mk-btn-hint' }, [hint])])]);
    const link = (label: string, fn: () => void): HTMLElement => h('button', { class: 'mk-text-btn', type: 'button', on: { click: fn } }, [label]);
    const [lead, note] = [h('p', { class: 'mk-lead' }), h('p', { class: 'mk-note' })];
    this.introLive = () => {
      setText(lead, strings().ui.intro.lead);
      setText(note, strings().ui.intro.depiction);
    };
    this.introLive();
    clear(this.screen);
    this.screen.appendChild(
      h('div', { class: 'mk-intro' }, [
        h('h1', { class: 'mk-title' }, [strings().ui.app.title]),
        this.eraPicker(),
        lead,
        h('div', { class: `mk-intro-actions ${this.back === null ? '' : 'mk-three'}` }, [
          this.back === null ? null : big('replay', t.back, this.back, () => this.handlers.goBack(), 'mk-btn-primary'),
          big('walk', t.walk, t.walkHint, () => this.handlers.start('walk'), this.back === null ? 'mk-btn-primary' : 'mk-btn-secondary'),
          big('bird', t.fly, t.flyHint, () => this.handlers.start('fly'), 'mk-btn-secondary'),
        ]),
        note,
        h('div', { class: 'mk-intro-links' }, [link(t.map, () => this.openMap()), link(t.places, () => this.openPlaces()), link(t.settings, () => this.openSettings()), link(t.controls, () => this.openHelp()), link(t.about, () => this.openAbout())]),
        this.languagePicker(),
        this.exitLink(t.exit),
      ]),
    );
  }

  showFallback(reason: 'no-webgl' | 'context-lost' | 'error', detail?: string): void {
    const t = strings().ui.fallback;
    this.setMode('fallback');
    this.closePanels();
    clear(this.screen);
    const [title, text] = reason === 'no-webgl' ? [t.noWebglTitle, t.noWebgl] : reason === 'context-lost' ? [t.lostTitle, t.lost] : [t.errorTitle, t.error];
    this.screen.appendChild(
      h('div', { class: 'mk-fallback' }, [
        h('h1', { class: 'mk-title' }, [title]),
        h('p', { class: 'mk-lead' }, [text]),
        detail ? h('p', { class: 'mk-note', lang: 'en', dir: 'ltr' }, [detail]) : null,
        h('div', { class: 'mk-intro-actions' }, [h('button', { class: 'mk-btn mk-btn-primary', type: 'button', on: { click: () => window.location.reload() } }, [t.reload])]),
        this.languagePicker(),
        this.exitLink(strings().ui.intro.exit),
        h('dl', { class: 'mk-place-texts' }, Object.values(strings().places).flatMap(([name, note]) => [h('dt', {}, [name]), h('dd', {}, [note])])),
      ]),
    );
  }

  private exitLink(label: string): HTMLElement {
    return h('a', { class: 'mk-exit', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 18), h('span', {}, [label])]);
  }

  private exitClick(e: MouseEvent): void {
    if (this.mode === 'fallback') return;
    e.preventDefault();
    this.handlers.exitToSite();
  }

  // ---------------------------------------------------------------------------
  // What changes while one goes about
  // ---------------------------------------------------------------------------

  setNames(layer: HTMLElement): void {
    this.namesHost.appendChild(layer);
  }

  setPlaces(places: readonly NamedPlace[]): void {
    this.places = places;
  }

  /** Offers the way back on the opening screen; `hint` says where to. */
  setBack(hint: string | null): void {
    this.back = hint;
  }

  /** Shows the way to a place: which way to turn (radians, clockwise) and how many metres are left. */
  setGuide(id: PlaceId | null): void {
    this.guideEl.hidden = !id;
    this.root.classList.toggle('mk-has-guide', !!id);
    if (!id) return;
    setText(this.guideName, this.placeName(id));
    setText(this.guideLeft, '');
    this.guideEl.setAttribute('aria-label', format(strings().ui.hud.guide, { name: this.placeName(id) }));
  }

  guideTo(turn: number, left: number): void {
    this.guideArrow.style.transform = `rotate(${turn.toFixed(2)}rad)`;
    setText(this.guideLeft, format(strings().ui.hud.metres, { n: left < 100 ? Math.max(5, Math.round(left / 5) * 5) : Math.round(left / 10) * 10 }));
  }

  setPosition(x: number, z: number, yaw: number): void {
    this.me = { x, z, yaw };
    this.dial.heading(yaw);
  }

  setTravel(way: Travel): void {
    this.travel = way;
    this.root.dataset.travel = way;
    for (const [w, b] of this.travelButtons) b.setAttribute('aria-pressed', String(w === way));
  }

  setSky(sky: SkyState, clock: ClockView): void {
    this.sky = sky;
    const t = strings().ui;
    setText(this.timeLabel, clock.mode === 'now' ? t.hud.now : t.hud.today);
    setText(this.timeText, clockText(clock.ms));
    const line = (alt: number, az: number): string => (alt < -0.8 * DEG ? t.sky.down : format(t.sky.short, { alt: Math.max(0, Math.round(alt / DEG)), dir: direction(az) }));
    setText(this.sunText, line(sky.sun.alt, sky.sun.az));
    setText(this.moonText, line(sky.moon.alt, sky.moon.az));
    this.dial.update(sky);
    if (!this.dragging) this.slider.value = String(sky.hour);
    this.slider.setAttribute('aria-valuetext', clockText(clock.ms));
    for (const [mode, b] of this.modeButtons) b.setAttribute('aria-pressed', String(mode === clock.mode));
    if (clock.running !== this.running) this.setRunning(clock.running);
    const day = Math.floor((clock.ms / 3600000 + 3) / 24);
    if (day !== this.dayKey) {
      this.dayKey = day;
      this.paintTrack(clock.ms);
    }
    this.skyLive?.();
  }

  /** The bar of hours in the colours of the day: night, dawn, day, dusk. */
  private paintTrack(ms: number): void {
    const { rise, set } = sunTimes(ms);
    const at = (v: number): string => `${((hourOf(v) / 24) * 100).toFixed(1)}%`;
    const H = 3600000;
    const stops: Array<[string, string]> = [
      ['#141b38', '0%'], ['#1b2547', at(rise - 1.3 * H)], ['#c9795a', at(rise - 0.15 * H)], ['#f0c27a', at(rise + 0.5 * H)], ['#8fc0e8', at(rise + 1.6 * H)], ['#8fc0e8', at(set - 1.6 * H)], ['#f0b46a', at(set - 0.45 * H)], ['#c0603f', at(set + 0.15 * H)], ['#1b2547', at(set + 1.3 * H)], ['#141b38', '100%'],
    ];
    this.slider.style.setProperty('--hours', `linear-gradient(to ${strings().dir === 'rtl' ? 'left' : 'right'}, ${stops.map(([c, p]) => `${c} ${p}`).join(', ')})`);
  }

  private setRunning(on: boolean): void {
    this.running = on;
    clear(this.runBtn);
    this.runBtn.appendChild(icon(on ? 'pause' : 'play', 18));
    const label = on ? strings().ui.hud.stop : strings().ui.hud.run;
    this.runBtn.setAttribute('aria-label', label);
    this.runBtn.title = label;
  }

  /** What the E key, a click or a tap does now: read about a place, or open or close the door. */
  setFocus(id: PlaceId | Door | null): void {
    this.inspectBtn.hidden = !id;
    if (!id) return;
    const t = strings().ui.hud;
    clear(this.inspectBtn);
    append(this.inspectBtn, [this.opts.touch ? null : h('kbd', {}, ['E']), h('span', {}, [id === 'open-door' ? t.openDoor : id === 'close-door' ? t.closeDoor : format(t.inspectWhat, { name: this.placeName(id) })])]);
  }

  setSound(on: boolean): void {
    const t = strings().ui.hud;
    clear(this.soundBtn);
    this.soundBtn.appendChild(icon(on ? 'sound' : 'mute'));
    const label = on ? t.mute : t.unmute;
    this.soundBtn.setAttribute('aria-label', label);
    this.soundBtn.title = label;
  }

  setPaused(paused: boolean): void {
    if (paused && !this.has('menu')) this.openMenu(false);
    else if (!paused) this.remove('menu', false);
  }

  setSettings(s: Settings): void {
    this.settings = { ...s };
    this.applySettingsToRoot();
  }

  toast(message: string): void {
    setText(this.toastEl, message);
    this.toastEl.classList.add('is-visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('is-visible'), 3400);
  }

  // ---------------------------------------------------------------------------
  // Panels
  // ---------------------------------------------------------------------------

  placeName(id: PlaceId): string {
    return strings().places[id][0];
  }

  openPlaces(): void {
    const t = strings().ui.panels;
    const none = h('p', { class: 'mk-note', hidden: true }, [t.nothing]);
    // The idols are there only before the Prophet's mission.
    const groups = GROUPS.filter((g) => g !== 'idol' || idolsStand()).map((g) => {
      const own = this.places.filter((p) => (reachable(p) ? p.kind === g : g === 'beyond')).sort((a, b) => a.n - b.n);
      const items = own.map((p) => ({
        p,
        el: h('li', {}, [h('button', { class: 'mk-place-item', type: 'button', on: { click: () => this.openPlace(p.id) } }, [h('span', { class: `mk-place-n mk-kind-${p.kind}` }, [p.n ? num(p.n) : '']), h('span', {}, [this.placeName(p.id)])])]),
      }));
      const count = h('span', { class: 'mk-place-count' }, [num(own.length)]);
      const el = h('details', { class: 'mk-place-group' }, [h('summary', {}, [h('span', {}, [t.groups[g]]), count]), h('ul', { class: 'mk-place-list' }, items.map((i) => i.el))]);
      el.open = g === 'sacred';
      return { el, items, count, open: el.open };
    });
    const find = finder(groups.flatMap((g) => g.items.map(({ p }) => ({ n: p.n, names: namesOf(p.id), text: strings().places[p.id][1] }))));
    const search = h('input', { type: 'search', class: 'mk-search', aria: { label: t.search } });
    search.placeholder = t.search;
    search.addEventListener('input', () => {
      const q = search.value.trim();
      const fits = find(q);
      let k = 0;
      let found = 0;
      for (const g of groups) {
        let here = 0;
        for (const i of g.items) {
          const ok = fits[k++];
          i.el.hidden = !ok;
          if (ok) here++;
        }
        g.el.hidden = !here;
        g.el.open = q ? here > 0 : g.open;
        setText(g.count, num(here));
        found += here;
      }
      none.hidden = found > 0;
    });
    this.push('places', this.dialog(t.placesTitle, [search, none, ...groups.map((g) => g.el)], 'mk-dialog-places'));
  }

  openPlace(id: PlaceId): void {
    const t = strings().ui.panels;
    const [name, note] = strings().places[id];
    const p = [...this.places, ...kaabaPlaces()].find((q) => q.id === id);
    if (!p) return;
    const far = !reachable(p);
    const act = (label: string, name: string, way: Travel, cls: string): HTMLElement =>
      h('button', { class: `mk-btn ${cls}`, type: 'button', on: { click: () => (this.closePanels(), this.handlers.goTo(id, way)) } }, [icon(name, 18), h('span', {}, [label])]);
    const made = p.inside ? t.byReport : far ? t.beyond : p.kind === 'house' || p.kind === 'market' ? t.byMap : p.kind === 'sacred' ? null : p.kind === 'idol' ? t.byHistory : t.byLand;
    this.push('place', this.dialog(name, [
      p.n ? h('p', { class: 'mk-note mk-on-map' }, [h('span', { class: `mk-place-n mk-kind-${p.kind}` }, [num(p.n)]), format(t.onMap, { n: p.n })]) : null,
      h('p', { class: 'mk-place-note' }, [note]),
      made ? h('p', { class: 'mk-note' }, [made]) : null,
      p.inside ? null : h('div', { class: 'mk-dialog-actions' }, [
        id === 'kaaba' ? h('button', { class: 'mk-btn mk-btn-primary', type: 'button', on: { click: () => (this.closePanels(), this.handlers.enter()) } }, [icon('door', 18), h('span', {}, [t.enter])]) : null,
        far ? null : act(t.go, 'walk', 'walk', id === 'kaaba' ? 'mk-btn-secondary' : 'mk-btn-primary'),
        act(t.above, 'bird', 'fly', far ? 'mk-btn-primary' : 'mk-btn-secondary'),
        far || this.mode !== 'explore' ? null : h('button', { class: 'mk-btn mk-btn-secondary', type: 'button', on: { click: () => (this.closePanels(), this.handlers.guide(id)) } }, [icon('needle', 18), h('span', {}, [t.guide])]),
        far ? null : h('button', { class: 'mk-btn mk-btn-secondary', type: 'button', on: { click: () => (this.remove('place', false), this.openMap(id)) } }, [icon('map', 18), h('span', {}, [t.showOnMap])]),
      ]),
    ], 'mk-dialog-place'));
  }

  openMap(show?: PlaceId): void {
    if (this.has('map')) this.remove('map', false);
    const t = strings().ui;
    const bar = h('div', { class: 'mk-map-bar' });
    const choose = (c: MapChoice | null): void => {
      clear(bar);
      if (!c) {
        bar.appendChild(h('p', { class: 'mk-note' }, [t.map.hint]));
        return;
      }
      const go = (label: string, name: string, fn: () => void, cls: string): HTMLElement => h('button', { class: `mk-btn ${cls}`, type: 'button', on: { click: () => (this.closePanels(), fn()) } }, [icon(name, 18), h('span', {}, [label])]);
      if ('id' in c) {
        const { id } = c;
        append(bar, [
          h('button', { class: 'mk-map-name', type: 'button', on: { click: () => this.openPlace(id) } }, [this.placeName(id), icon('info', 17)]),
          go(t.map.go, 'walk', () => this.handlers.goTo(id, 'walk'), 'mk-btn-primary'),
          go(t.panels.above, 'bird', () => this.handlers.goTo(id, 'fly'), 'mk-btn-secondary'),
        ]);
      } else append(bar, [h('span', { class: 'mk-map-name' }, [t.map.point]), go(t.map.go, this.travel === 'fly' ? 'bird' : 'walk', () => this.handlers.goToPoint(c.x, c.z), 'mk-btn-primary')]);
    };
    const view = new MapView({ places: this.places.filter(reachable), name: (id) => this.placeName(id), me: this.mode === 'explore' ? this.me : null, onChoose: choose, north: t.sky.compass[0] });
    view.canvas.setAttribute('role', 'img');
    view.canvas.setAttribute('aria-label', t.map.canvas);
    const tools = h('div', { class: 'mk-map-tools' }, [
      this.iconButton('plus', t.map.zoomIn, () => view.zoomBy(1.5)),
      this.iconButton('minus', t.map.zoomOut, () => view.zoomBy(1 / 1.5)),
      this.mode === 'explore' ? this.iconButton('aim', t.map.me, () => view.home()) : null,
    ]);
    this.push('map', this.dialog(t.map.title, [h('div', { class: 'mk-map-frame' }, [view.canvas, tools]), bar], 'mk-dialog-map'), () => view.dispose());
    if (show) view.show({ id: show });
    else choose(null);
  }

  /** Where the sun and the moon stand, and when they rise and set today. */
  openSky(): void {
    const t = strings().ui.sky;
    const dial = new SkyDial(t.compass, 210);
    const face = svg('path', { class: 'mk-dial-lit' });
    const moon = svg('svg', { viewBox: '-22 -22 44 44', width: 58, height: 58, 'aria-hidden': 'true', class: 'mk-moon-face' }, [svg('circle', { r: 20, class: 'mk-dial-dark' }), face]);
    const [sunAt, moonAt, lit, phase] = [h('p'), h('p'), h('p', { class: 'mk-note' }), h('strong')];
    const rows = h('dl', { class: 'mk-sky-times' });
    let day = -1;
    const live = (): void => {
      const { sky } = this;
      if (!sky) return;
      dial.heading(this.me && this.mode === 'explore' ? this.me.yaw : 0);
      dial.update(sky);
      const place = (alt: number, az: number): string => format(alt >= -0.8 * DEG ? t.high : t.low, { alt: Math.abs(Math.round(alt / DEG)), dir: direction(az) });
      setText(sunAt, place(sky.sun.alt, sky.sun.az));
      setText(moonAt, place(sky.moon.alt, sky.moon.az));
      setText(lit, format(t.lit, { lit: Math.round(sky.lit * 100) }));
      setText(phase, phaseName(sky));
      face.setAttribute('d', moonPath(sky.lit, 20));
      face.setAttribute('transform', sky.waxing ? '' : 'scale(-1 1)');
      if (day === this.dayKey) return;
      day = this.dayKey;
      const s = sunTimes(sky.ms);
      const m = moonTimes(sky.ms);
      clear(rows);
      for (const [label, ms] of [[t.sunrise, s.rise], [t.noon, s.noon], [t.sunset, s.set], [t.moonrise, m.rise], [t.moonset, m.set]] as const) rows.append(h('div', {}, [h('dt', {}, [label]), h('dd', {}, [ms === null ? t.none : clockText(ms)])]));
    };
    const look = (label: string, name: string, body: 'sun' | 'moon'): HTMLElement | null =>
      this.mode === 'explore' ? h('button', { class: 'mk-btn mk-btn-secondary', type: 'button', on: { click: () => (this.closePanels(), this.handlers.lookAt(body)) } }, [icon(name, 18), h('span', {}, [label])]) : null;
    live();
    this.push('sky', this.dialog(t.title, [
      h('div', { class: 'mk-sky-top' }, [dial.el, h('p', { class: 'mk-note' }, [t.dial])]),
      h('div', { class: 'mk-sky-bodies' }, [
        h('section', {}, [h('h3', {}, [icon('sun', 18), t.sun]), sunAt]),
        h('section', {}, [h('h3', {}, [icon('moon', 18), t.moon]), h('div', { class: 'mk-moon-row' }, [moon, h('div', {}, [phase, moonAt, lit])])]),
      ]),
      rows,
      h('div', { class: 'mk-dialog-actions' }, [look(t.lookSun, 'sun', 'sun'), look(t.lookMoon, 'moon', 'moon')]),
      h('p', { class: 'mk-note' }, [t.note]),
    ], 'mk-dialog-sky'), () => (this.skyLive = null));
    this.skyLive = live;
  }

  openHelp(): void {
    const t = strings().ui.help;
    const controls = controlHelp(resolveLanguage());
    const table = (title: string, moves: readonly string[], rows: ReadonlyArray<readonly [string, string]>): HTMLElement =>
      h('section', {}, [h('h3', {}, [title]), h('ul', { class: 'mk-moves' }, moves.map((move) => h('li', {}, [move]))), h('table', { class: 'mk-keys' }, [h('tbody', {}, rows.map(([k, v]) => h('tr', {}, [h('th', {}, [h('kbd', {}, [k])]), h('td', {}, [v])])))])]);
    const both = [table(t.desktop, controls.desktop, t.rows as unknown as Array<[string, string]>), table(t.touch, controls.touch, t.touchRows as unknown as Array<[string, string]>)];
    this.push('help', this.dialog(t.title, [...(this.opts.touch ? both.reverse() : both), h('p', { class: 'mk-note' }, [t.tip])], 'mk-dialog-help'));
  }

  openSettings(): void {
    const t = strings().ui.settings;
    const controls = controlTexts(resolveLanguage());
    const { speed, sensitivity } = SETTINGS_RANGES;
    const change = <K extends keyof Settings>(key: K, value: Settings[K]): void => {
      this.settings = { ...this.settings, [key]: value };
      this.applySettingsToRoot();
      this.handlers.settingsChanged(this.settings, [key]);
    };
    const select = <K extends keyof Settings>(key: K, label: string, options: Array<[string, string]>, parse: (v: string) => Settings[K], note?: string): HTMLElement => {
      const sel = h('select', { on: { change: () => change(key, parse(sel.value)) } });
      for (const [v, l] of options) {
        const o = h('option', {}, [l]);
        o.value = v;
        o.selected = String(this.settings[key]) === v;
        sel.appendChild(o);
      }
      return h('label', { class: 'mk-field' }, [h('span', { class: 'mk-field-label' }, [label]), sel, note ? h('span', { class: 'mk-field-note' }, [note]) : null]);
    };
    const check = (key: 'soundEnabled' | 'reverseDrag' | 'names' | 'people', label: string): HTMLElement => {
      const input = h('input', { type: 'checkbox', on: { change: () => change(key, input.checked) } });
      input.checked = this.settings[key];
      return h('label', { class: 'mk-field mk-field-check' }, [input, h('span', {}, [label])]);
    };
    const range = (key: 'volume' | 'walkSpeed' | 'lookSensitivity', label: string, min: number, max: number, step: number): HTMLElement => {
      const input = h('input', { type: 'range', on: { input: () => change(key, Number(input.value)) } });
      Object.assign(input, { min: String(min), max: String(max), step: String(step), value: String(this.settings[key]) });
      return h('label', { class: 'mk-field' }, [h('span', { class: 'mk-field-label' }, [label]), input]);
    };
    const part = (title: string, items: HTMLElement[]): HTMLElement => h('section', {}, [h('h3', {}, [title]), ...items]);
    this.push('settings', this.dialog(t.title, [
      part(t.language, [this.languagePicker(), h('p', { class: 'mk-field-note' }, [t.languageNote])]),
      part(strings().ui.era.title, [this.eraPicker(), h('p', { class: 'mk-field-note' }, [strings().ui.era.note])]),
      part(t.view, [check('names', t.names), check('people', t.people), select('textScale', t.textSize, [['1', t.textNormal], ['1.15', t.textLarge], ['1.3', t.textLarger]], Number)]),
      part(t.sound, [check('soundEnabled', t.soundOn), range('volume', t.volume, 0, 1, 0.05)]),
      part(t.comfort, [
        select('reducedMotion', t.motion, [['system', t.motionSystem], ['on', t.motionOn], ['off', t.motionOff]], (v) => v as Settings['reducedMotion'], t.motionNote),
        range('walkSpeed', controls.speed, speed.min, speed.max, speed.step),
        range('lookSensitivity', controls.sensitivity, sensitivity.min, sensitivity.max, sensitivity.step),
        check('reverseDrag', controls.reverseDrag),
      ]),
      part(t.graphics, [select('quality', t.quality, [['auto', t.qualityAuto], ['low', t.qualityLow], ['medium', t.qualityMedium], ['high', t.qualityHigh]], (v) => v as Settings['quality'], t.qualityNote)]),
    ], 'mk-dialog-settings'));
  }

  openAbout(): void {
    const t = strings().ui.about;
    const part = (title: string, text: string): HTMLElement => h('section', {}, [h('h3', {}, [title]), h('p', {}, [text])]);
    this.push('about', this.dialog(t.title, [
      part(t.purposeTitle, t.purpose), part(t.mapTitle, t.map), part(t.landTitle, t.land), part(t.skyTitle, t.sky), part(t.kaabaTitle, t.kaaba), part(t.idolsTitle, t.idols), part(t.peopleTitle, t.people), part(t.textsTitle, t.texts), part(t.assetsTitle, t.assets),
    ], 'mk-dialog-about'));
  }

  openMenu(tell = true): void {
    if (this.mode !== 'explore' || this.has('menu')) return;
    const t = strings().ui;
    const item = (name: string, label: string, fn: () => void, cls = 'mk-btn-secondary'): HTMLElement => h('button', { class: `mk-btn ${cls}`, type: 'button', on: { click: fn } }, [icon(name, 18), h('span', {}, [label])]);
    this.push('menu', this.dialog(t.panels.pauseTitle, [
      h('div', { class: 'mk-menu' }, [
        item('play', t.panels.resume, () => this.remove('menu', true), 'mk-btn-primary'),
        item('map', t.hud.map, () => this.openMap()),
        item('list', t.hud.places, () => this.openPlaces()),
        item('sun', t.hud.skyOpen, () => this.openSky()),
        item('hourglass', idolsStand() ? t.era.toAfter : t.era.toBefore, () => (this.remove('menu', true), this.handlers.chooseEra(idolsStand() ? 'after' : 'before'))),
        item('gear', t.hud.settings, () => this.openSettings()),
        item('help', t.help.title, () => this.openHelp()),
        item('info', t.about.title, () => this.openAbout()),
        item('film', t.panels.mainMenu, () => (this.closePanels(), this.handlers.toIntro())),
        h('a', { class: 'mk-btn mk-btn-secondary', href: this.opts.mainSiteUrl, on: { click: (e) => this.exitClick(e) } }, [icon('home', 18), h('span', {}, [t.panels.exitSite])]),
      ]),
    ], 'mk-dialog-menu'));
    if (tell) this.handlers.pauseChanged(true);
  }

  closePanels(): void {
    while (this.stack.length) {
      const top = this.stack[this.stack.length - 1];
      this.remove(top.kind, top.kind === 'menu');
    }
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.clearTimeout(this.toastTimer);
    if (this.mode !== 'fallback') this.layer.remove();
  }

  // ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  /** Two buttons: before the Prophet's mission, with the idols, and after they were removed. */
  private eraPicker(): HTMLElement {
    const t = strings().ui.era;
    const texts: Record<Era, readonly [string, string]> = { before: [t.before, t.beforeHint], after: [t.after, t.afterHint] };
    return h('div', { class: 'mk-era', role: 'group', aria: { label: t.title } }, ERAS.map((e) => {
      const b = h('button', { class: 'mk-btn mk-era-btn', type: 'button', aria: { pressed: String(e === era()) }, on: { click: () => (e === era() ? undefined : this.handlers.chooseEra(e)) } }, [
        h('span', {}, [texts[e][0], h('span', { class: 'mk-btn-hint' }, [texts[e][1]])]),
      ]);
      b.dataset.era = e;
      return b;
    }));
  }

  /** Buttons for choosing the language; choosing reloads the page in that language. */
  private languagePicker(): HTMLElement {
    const now = strings().lang;
    return h('div', { class: 'mk-lang', role: 'group', aria: { label: strings().ui.settings.language } }, LANGUAGES.map((l) =>
      h('button', { class: 'mk-btn mk-lang-btn', type: 'button', lang: l.code, dir: l.code === 'en' ? 'ltr' : 'rtl', aria: { pressed: String(l.code === now) }, on: { click: () => (l.code === now ? undefined : this.handlers.chooseLanguage(l.code)) } }, [l.name])));
  }

  private iconButton(name: string, label: string, fn: () => void): HTMLButtonElement {
    return h('button', { class: 'mk-icon-btn', type: 'button', title: label, aria: { label }, on: { click: fn } }, [icon(name)]);
  }

  private dialog(title: string, content: Array<Node | null>, cls: string): HTMLElement {
    const t = strings().ui.panels;
    const id = `mk-dlg-${Math.random().toString(36).slice(2, 9)}`;
    const shut = (): void => this.pop();
    const body = h('div', { class: 'mk-dialog-body' });
    append(body, content);
    const panel = h('div', { class: `mk-dialog ${cls}`, role: 'dialog', aria: { modal: 'true', labelledby: id } }, [
      h('header', { class: 'mk-dialog-head' }, [h('h2', { id }, [title]), h('button', { class: 'mk-icon-btn mk-dialog-close', type: 'button', title: t.close, aria: { label: t.close }, on: { click: shut } }, [icon('close')])]),
      body,
    ]);
    const backdrop = h('div', { class: 'mk-backdrop' }, [panel]);
    backdrop.addEventListener('pointerdown', (e) => {
      if (e.target === backdrop) shut();
    });
    panel.addEventListener('keydown', (e) => this.trapFocus(e, panel));
    return backdrop;
  }

  private push(kind: DialogKind, el: HTMLElement, closed?: () => void): void {
    if (this.has(kind)) this.remove(kind, false);
    for (const d of this.stack) d.el.classList.add('is-behind');
    this.stack.push({ kind, el, returnFocus: document.activeElement, closed });
    this.dialogs.appendChild(el);
    const items = focusable(el);
    const first = this.opts.touch ? null : items.find((x) => !x.classList.contains('mk-dialog-close') && x.tagName !== 'SELECT');
    requestAnimationFrame(() => (first ?? items[0] ?? el).focus({ preventScroll: true }));
    this.notify();
  }

  private pop(): void {
    const top = this.stack[this.stack.length - 1];
    if (top) this.remove(top.kind, true);
  }

  private has(kind: DialogKind): boolean {
    return this.stack.some((d) => d.kind === kind);
  }

  private remove(kind: DialogKind, byVisitor: boolean): void {
    const i = this.stack.map((d) => d.kind).lastIndexOf(kind);
    if (i < 0) return;
    const [entry] = this.stack.splice(i, 1);
    entry.el.remove();
    entry.closed?.();
    this.stack[this.stack.length - 1]?.el.classList.remove('is-behind');
    const back = entry.returnFocus;
    const above = this.stack[i];
    if (above) {
      // The panel over it keeps the keys. It was opened from this one, and will go back to where this one would have.
      if (!above.returnFocus || !document.contains(above.returnFocus)) above.returnFocus = back;
    } else if (back instanceof HTMLElement && document.contains(back)) back.focus({ preventScroll: true });
    if (kind === 'menu' && byVisitor) this.handlers.pauseChanged(false);
    this.notify();
  }

  private notify(): void {
    const open = this.stack.some((d) => d.kind !== 'menu');
    if (open !== this.panelWasOpen) {
      this.panelWasOpen = open;
      this.handlers.panelChanged(open);
    }
    this.root.classList.toggle('mk-has-dialog', this.stack.length > 0);
  }

  private trapFocus(e: KeyboardEvent, panel: HTMLElement): void {
    if (e.key !== 'Tab') return;
    const items = focusable(panel);
    if (!items.length) return;
    const [first, last] = [items[0], items[items.length - 1]];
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
    const typing = !!target && (target.tagName === 'SELECT' || (target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'search'));
    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.stack.length) this.pop();
      else this.openMenu();
      return;
    }
    if (typing || e.repeat || this.mode !== 'explore') return;
    // Places of the keys, not letters: they stay the same on a Kurdish or Arabic keyboard.
    const same = (kind: DialogKind, open: () => void): void => (this.has(kind) ? this.remove(kind, true) : open());
    const panel = { KeyM: () => same('map', () => this.openMap()), KeyL: () => same('places', () => this.openPlaces()), KeyH: () => same('help', () => this.openHelp()) }[e.code];
    if (panel && !this.has('menu')) {
      e.preventDefault();
      if (document.pointerLockElement) document.exitPointerLock();
      panel();
      return;
    }
    if (e.code === 'KeyN') this.handlers.toggleSound();
    if (this.stack.length) return;
    if (e.code === 'KeyF') this.handlers.setTravel(this.travel === 'fly' ? 'walk' : 'fly');
    else if (e.code === 'KeyT') this.handlers.run(!this.running);
    else if (/^Digit[123]$/.test(e.code)) this.handlers.clock(MODES[Number(e.code[5]) - 1]);
  }

  private applySettingsToRoot(): void {
    this.root.style.setProperty('--mk-text-scale', String(this.settings.textScale));
    this.root.dataset.reducedMotion = this.settings.reducedMotion;
  }
}

