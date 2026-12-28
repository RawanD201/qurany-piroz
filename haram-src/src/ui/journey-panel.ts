// The guided Umrah's interface: the dialog that starts it, the card with the present task, the
// counter of circuits and laps, and the map shown on the road from the miqat to Makkah.
//
// The card sits where the information panel does, and is not modal: the visitor walks and looks round
// while it is open. What each task says is in data/journey.ts; what happens is in app/journey.ts.

import {
  JOURNEY_TEXTS,
  MAKKAH,
  MIQATS,
  RECITATIONS,
  STAGES,
  getMiqat,
  ihramQuestions,
  miqatDistance,
  stageGuide,
  taskTexts,
  type JourneyTask,
  type JourneyTextKey,
  type Miqat,
  type MiqatId,
  type PilgrimKind,
  type RecitationId,
  type StageId,
} from '../data/journey';
import { getSource, type SourceId } from '../data/sources';
import { getLocale, localize, localizeDigits, type Locale } from '../i18n/locale';
import { t } from '../i18n/strings';
import { Dialog } from './dialog';
import { button, el, icon, type IconName } from './dom';
import { prose, sourceItem } from './place-text';

const ARABIC_SCRIPT: ReadonlySet<Locale> = new Set<Locale>(['ar', 'fa', 'ur', 'ckb', 'kmr', 'sdh']);

/** One of the journey's own texts, with its numbers in the visitor's digits. */
export function say(key: JourneyTextKey, params: Record<string, string | number> = {}): string {
  return prose(JOURNEY_TEXTS[key]).replace(/\{(\w+)\}/g, (whole, name: string) => {
    if (!(name in params)) return whole;
    const value = params[name];
    return typeof value === 'number' ? localizeDigits(value) : value;
  });
}

const SVG = 'http://www.w3.org/2000/svg';
function svg(tag: string, attrs: Record<string, string | number>, ...children: Node[]): SVGElement {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
  node.append(...children);
  return node;
}

// ---- what is recited -------------------------------------------------------------------------------

/** A recitation, whose phrases light up one after another as they are said. */
export class RecitationView {
  readonly element: HTMLElement;
  private readonly phrases: HTMLSpanElement[];

  constructor(readonly id: RecitationId) {
    const r = RECITATIONS[id];
    const locale = getLocale();
    this.phrases = r.phrases.map((text) => el('span', { className: 'journey__phrase', text }));
    const arabic = el('p', { className: 'guide__arabic', attrs: { lang: 'ar', dir: 'rtl' } });
    this.phrases.forEach((phrase, i) => arabic.append(...(i ? [' ', phrase] : [phrase])));
    this.element = el(
      'figure',
      { className: 'guide__recitation journey__recitation' },
      arabic,
      ...(ARABIC_SCRIPT.has(locale) ? [] : [el('p', { className: 'guide__translit', text: r.transliteration })]),
      el('figcaption', { text: locale === 'ar' ? `(${getSource(r.source).label})` : `${prose(r.meaning)} (${getSource(r.source).label})` })
    );
  }

  /** Lights the phrases up to `index` (−1: all plain again; the length: all said). */
  light(index: number): void {
    this.element.classList.toggle('is-reciting', index >= 0);
    this.phrases.forEach((phrase, i) => {
      phrase.classList.toggle('is-said', i < index);
      phrase.classList.toggle('is-now', i === index);
    });
  }
}

// ---- the card ----------------------------------------------------------------------------------------

export interface CardAction {
  label: string;
  icon?: IconName;
  primary?: boolean;
  onClick: () => void;
}

export interface CardState {
  task: JourneyTask;
  who: PilgrimKind;
  actions: CardAction[];
  /** Something of the task's own below its text (the questions, the summary). */
  extra?: HTMLElement | null;
  recitation?: RecitationId | null;
}

export interface JourneyPanelActions {
  onLeave(): void;
  /** Through the pilgrim's eyes, or from behind them. */
  onView(): void;
  onSpeed(): void;
  onCollapse(collapsed: boolean): void;
}

export class JourneyPanel {
  readonly element: HTMLElement;
  readonly counter: JourneyCounter;
  private readonly stages: Map<StageId, HTMLLIElement> = new Map();
  private readonly scroller: HTMLDivElement;
  private readonly content: HTMLDivElement;
  private readonly actionRow: HTMLDivElement;
  private readonly live: HTMLParagraphElement;
  private readonly collapseButton: HTMLButtonElement;
  private readonly viewButton: HTMLButtonElement;
  private readonly speedButton: HTMLButtonElement;
  private readonly distance: HTMLParagraphElement;
  private recitation: RecitationView | null = null;

  constructor(parent: HTMLElement, actions: JourneyPanelActions) {
    const rail = el('ol', { className: 'journey__stages', attrs: { 'aria-label': say('title') } });
    for (const id of STAGES) {
      const item = el('li', { className: 'journey__stage' }, el('span', { className: 'visually-hidden', text: localize(stageGuide(id).title) }));
      item.title = localize(stageGuide(id).title);
      this.stages.set(id, item);
      rail.append(item);
    }
    this.collapseButton = button(null, {
      className: 'icon-button journey__tool',
      icon: 'minus',
      label: t('guide.collapse'),
      attrs: { 'aria-expanded': 'true' },
      onClick: () => {
        const collapsed = !this.element.classList.contains('is-collapsed');
        this.setCollapsed(collapsed);
        actions.onCollapse(collapsed);
      },
    });
    const leave = button(null, { className: 'icon-button journey__tool', icon: 'close', label: say('leave'), onClick: () => actions.onLeave() });
    leave.title = say('leave');
    this.viewButton = button(null, { className: 'icon-button journey__tool', icon: 'eye', label: say('firstPerson'), onClick: () => actions.onView() });
    this.speedButton = button('1×', { className: 'icon-button journey__tool journey__speed', label: say('speed', { n: 1 }), onClick: () => actions.onSpeed() });
    this.content = el('div', { className: 'info-panel__content journey__content' });
    this.scroller = el('div', { className: 'info-panel__scroll journey__scroll', attrs: { 'data-keys': 'scroll', tabindex: '-1' } }, this.content);
    this.distance = el('p', { className: 'journey__distance', hidden: true });
    this.actionRow = el('div', { className: 'journey__actions' });
    this.live = el('p', { className: 'visually-hidden', attrs: { role: 'status', 'aria-live': 'polite' } });
    this.element = el(
      'section',
      { className: 'info-panel journey-panel', hidden: true, attrs: { 'aria-label': say('title') } },
      el('div', { className: 'journey__bar' }, rail, this.speedButton, this.viewButton, this.collapseButton, leave),
      this.scroller,
      el('div', { className: 'journey__foot' }, this.distance, this.actionRow),
      this.live
    );
    parent.appendChild(this.element);
    this.counter = new JourneyCounter(parent);
    // On phones the card lies along the bottom: the joystick stands on top of it.
    const measure = () => document.documentElement.style.setProperty('--journey-height', `${this.element.hidden ? 0 : Math.round(this.element.offsetHeight)}px`);
    if (typeof ResizeObserver === 'function') new ResizeObserver(measure).observe(this.element);
  }

  open(): void {
    this.element.hidden = false;
    document.body.classList.add('has-journey');
  }

  close(): void {
    this.element.hidden = true;
    this.counter.hide();
    document.body.classList.remove('has-journey');
  }

  setCollapsed(collapsed: boolean): void {
    this.element.classList.toggle('is-collapsed', collapsed);
    this.collapseButton.setAttribute('aria-expanded', String(!collapsed));
    this.collapseButton.setAttribute('aria-label', t(collapsed ? 'guide.expand' : 'guide.collapse'));
    this.collapseButton.replaceChildren(icon(collapsed ? 'plus' : 'minus'));
  }

  setView(following: boolean): void {
    const label = say(following ? 'firstPerson' : 'thirdPerson');
    this.viewButton.setAttribute('aria-label', label);
    this.viewButton.title = label;
    this.viewButton.replaceChildren(icon(following ? 'eye' : 'person'));
  }

  setSpeed(n: number): void {
    const text = this.speedButton.querySelector('.button__text');
    if (text) text.textContent = `${localizeDigits(n)}×`;
    this.speedButton.setAttribute('aria-label', say('speed', { n }));
    this.speedButton.title = say('speed', { n });
  }

  /** Shows a task: its text, what is recited, and what can be done. */
  show(state: CardState): void {
    const { task, who } = state;
    const at = STAGES.indexOf(task.stage);
    for (const [id, item] of this.stages) {
      const i = STAGES.indexOf(id);
      item.classList.toggle('is-done', i < at || task.id === 'done');
      item.classList.toggle('is-current', i === at && task.id !== 'done');
      if (i === at) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    }
    const guide = stageGuide(task.stage);
    const nodes: Node[] = [
      el(
        'header',
        { className: 'place__header' },
        el('p', { className: 'place__category', text: `${localizeDigits(at + 1)}/${localizeDigits(STAGES.length)} · ${localize(guide.title)}` }),
        el('h2', { className: 'place__title', id: 'journey-title', text: localize(task.title), attrs: { tabindex: '-1' } })
      ),
    ];
    const body = el('div', { className: 'journey__body' });
    for (const text of taskTexts(task, who)) body.append(el('p', { text: prose(text) }));
    const recites = state.recitation === undefined ? task.recitation : state.recitation;
    this.recitation = recites ? new RecitationView(recites) : null;
    if (this.recitation) body.append(this.recitation.element);
    if (state.extra) body.append(state.extra);
    if (task.note) body.append(el('p', { className: 'journey__note', text: prose(task.note) }));
    const more = el('details', { className: 'journey__more' }, el('summary', { text: say('more') }));
    const points = el('ul', { className: 'guide__points' });
    for (const point of guide.points) points.append(el('li', { text: prose(point) }));
    const sources = el('ul', { className: 'place__sources' });
    const cited: SourceId[] = [...new Set([...task.sources, ...guide.sources])];
    for (const id of cited) sources.append(sourceItem(id));
    more.append(el('p', { text: prose(guide.summary) }), points, el('h3', { className: 'place__sources-title', text: t('panel.sources') }), sources);
    body.append(more, el('p', { className: 'guide__disclaimer', text: t('guide.disclaimer') }));
    nodes.push(body);
    const hadFocus = this.element.contains(document.activeElement);
    this.content.replaceChildren(...nodes);
    this.scroller.scrollTop = 0;
    this.setActions(state.actions);
    this.live.textContent = localize(task.title);
    if (hadFocus) this.focusFirst();
  }

  /** The buttons at the card's foot, the first being what to do next. */
  setActions(actions: CardAction[]): void {
    const hadFocus = this.actionRow.contains(document.activeElement);
    this.actionRow.replaceChildren(
      ...actions.map((a) => button(a.label, { className: `pill-button${a.primary ? ' pill-button--primary' : ''}`, icon: a.icon, onClick: a.onClick }))
    );
    if (hadFocus) this.focusFirst();
  }

  private focusFirst(): void {
    const first = this.actionRow.querySelector<HTMLElement>('button') ?? this.element.querySelector<HTMLElement>('#journey-title');
    first?.focus({ preventScroll: true });
  }

  /** How far it is to the place, metres (null: there). */
  setDistance(metres: number | null): void {
    this.distance.hidden = metres === null;
    if (metres === null) return;
    const text = say('metres', { n: Math.max(1, Math.round(metres)) });
    if (this.distance.textContent !== text) this.distance.textContent = text;
  }

  light(index: number): void {
    this.recitation?.light(index);
  }

  announce(text: string): void {
    this.live.textContent = text;
  }
}

// ---- the counter ---------------------------------------------------------------------------------------

export interface CounterState {
  total: number;
  done: number;
  /** How much of the present circuit or lap is walked, 0–1. */
  fraction: number;
  title: string;
  /** What the pilgrim is passing, or what to do here. */
  caption: string;
  warning: boolean;
}

/** Seven arcs that fill one after another, with the number of the present one in the middle. */
export class JourneyCounter {
  readonly element: HTMLElement;
  private readonly arcs: SVGCircleElement[] = [];
  private readonly number: SVGTextElement;
  private readonly title: HTMLParagraphElement;
  private readonly caption: HTMLParagraphElement;
  private readonly ring: SVGElement;

  constructor(parent: HTMLElement) {
    this.ring = svg('svg', { viewBox: '0 0 100 100', class: 'journey-counter__ring', 'aria-hidden': 'true' });
    this.number = svg('text', { x: 50, y: 51, class: 'journey-counter__number', 'text-anchor': 'middle', 'dominant-baseline': 'central' }) as SVGTextElement;
    this.title = el('p', { className: 'journey-counter__title' });
    this.caption = el('p', { className: 'journey-counter__caption', attrs: { role: 'status', 'aria-live': 'polite' } });
    this.element = el('div', { className: 'journey-counter', hidden: true }, el('div', { className: 'journey-counter__text' }, this.title, this.caption));
    this.element.prepend(this.ring);
    parent.appendChild(this.element);
  }

  hide(): void {
    this.element.hidden = true;
    document.body.classList.remove('has-journey-counter');
  }

  show(state: CounterState): void {
    const r = 42;
    const round = 2 * Math.PI * r;
    if (this.arcs.length !== state.total) {
      this.arcs.length = 0;
      this.ring.replaceChildren();
      const step = round / state.total;
      const gap = 6;
      for (let k = 0; k < state.total; k++) {
        const place = { cx: 50, cy: 50, r, fill: 'none', transform: `rotate(${-90 + (k * 360) / state.total} 50 50)` };
        const length = step - gap;
        this.ring.append(svg('circle', { ...place, class: 'journey-counter__track', 'stroke-dasharray': `${length} ${round - length}` }));
        const arc = svg('circle', { ...place, class: 'journey-counter__arc', 'stroke-dasharray': `0 ${round}` }) as SVGCircleElement;
        this.arcs.push(arc);
        this.ring.append(arc);
      }
      this.ring.append(this.number);
    }
    const length = round / state.total - 6;
    this.arcs.forEach((arc, k) => {
      const share = k < state.done ? 1 : k === state.done ? state.fraction : 0;
      const dash = share < 0.01 ? `0 ${round}` : `${(length * share).toFixed(1)} ${round}`;
      if (arc.getAttribute('stroke-dasharray') !== dash) arc.setAttribute('stroke-dasharray', dash);
      arc.classList.toggle('is-empty', share < 0.01);
    });
    const number = localizeDigits(Math.min(state.total, state.done + (state.done < state.total ? 1 : 0)));
    if (this.number.textContent !== number) this.number.textContent = number;
    if (this.title.textContent !== state.title) this.title.textContent = state.title;
    if (this.caption.textContent !== state.caption) this.caption.textContent = state.caption;
    this.caption.hidden = !state.caption;
    this.element.classList.toggle('is-warning', state.warning);
    if (this.element.hidden) {
      this.element.hidden = false;
      document.body.classList.add('has-journey-counter');
    }
  }
}

// ---- the questions about ihram ----------------------------------------------------------------------------

/** One question after another: allowed in ihram or not, with the reason after each answer. */
export function ihramQuiz(who: PilgrimKind, onFinish: () => void): HTMLElement {
  const questions = ihramQuestions(who);
  const box = el('div', { className: 'journey-quiz' });
  let right = 0;
  const ask = (index: number) => {
    const q = questions[index];
    const dots = el('div', { className: 'journey-quiz__dots', attrs: { 'aria-hidden': 'true' } });
    questions.forEach((_, i) => dots.append(el('span', { className: i < index ? 'is-done' : i === index ? 'is-now' : '' })));
    const answers = el('div', { className: 'journey-quiz__answers' });
    const result = el('div', { className: 'journey-quiz__result', attrs: { role: 'status', 'aria-live': 'polite' } });
    const answer = (allowed: boolean) => {
      const correct = allowed === q.allowed;
      if (correct) right++;
      for (const b of answers.querySelectorAll('button')) b.disabled = true;
      answers.children[q.allowed ? 0 : 1].classList.add('is-right');
      if (!correct) answers.children[allowed ? 0 : 1].classList.add('is-wrong');
      result.classList.add(correct ? 'is-right' : 'is-wrong');
      result.append(
        el('p', { className: 'journey-quiz__verdict', text: say(correct ? 'check.right' : 'check.wrong') }),
        el('p', { text: prose(q.why) }),
        button(say('continue'), {
          className: 'pill-button pill-button--primary',
          onClick: () => {
            if (index + 1 < questions.length) ask(index + 1);
            else {
              box.replaceChildren(
                el('p', { className: 'journey-quiz__score', text: `${localizeDigits(right)} / ${localizeDigits(questions.length)}` }),
                ...questions.map((x) =>
                  el('p', { className: `journey-quiz__line ${x.allowed ? 'is-right' : 'is-wrong'}` }, icon(x.allowed ? 'check' : 'close'), el('span', { text: `${prose(x.question)} — ${say(x.allowed ? 'check.allowed' : 'check.forbidden')}` }))
                )
              );
              onFinish();
            }
          },
        })
      );
      result.querySelector('button')?.focus({ preventScroll: true });
      result.scrollIntoView({ block: 'nearest' });
    };
    answers.append(
      button(say('check.allowed'), { className: 'pill-button journey-quiz__answer', icon: 'check', onClick: () => answer(true) }),
      button(say('check.forbidden'), { className: 'pill-button journey-quiz__answer', icon: 'close', onClick: () => answer(false) })
    );
    box.replaceChildren(dots, el('p', { className: 'journey-quiz__question', text: prose(q.question) }), answers, result);
  };
  ask(0);
  return box;
}

// ---- starting ------------------------------------------------------------------------------------------------

export interface JourneyChoice {
  who: PilgrimKind;
  miqat: MiqatId;
}

export class JourneySetup {
  readonly dialog: Dialog;
  private readonly resume: HTMLDivElement;
  private who: PilgrimKind = 'man';
  private miqat: MiqatId = 'dhulHulayfah';

  constructor(
    parent: HTMLElement,
    background: () => HTMLElement[],
    private readonly actions: { onBegin(choice: JourneyChoice): void; onResume(): void }
  ) {
    this.dialog = new Dialog(parent, { id: 'journey-setup', title: say('title'), closeLabel: t('guide.closeChooser'), background, className: 'journey-setup' });
    this.resume = el('div', { className: 'journey-setup__resume', hidden: true });
    const body = this.dialog.body;
    body.append(el('p', { className: 'dialog__intro', text: say('intro') }), this.resume);

    const choices = <T extends string>(name: string, legend: string, className: string, items: { value: T; content: (Node | string)[] }[], chosen: T, onChoose: (value: T) => void) => {
      const set = el('fieldset', { className: `journey-choice ${className}` }, el('legend', { text: legend }));
      for (const item of items) {
        const input = el('input', { attrs: { type: 'radio', name, value: item.value } });
        input.checked = item.value === chosen;
        input.addEventListener('change', () => {
          if (input.checked) onChoose(item.value);
        });
        set.append(el('label', { className: 'journey-choice__item' }, input, el('span', { className: 'journey-choice__box' }, ...item.content)));
      }
      return set;
    };
    body.append(
      choices<PilgrimKind>(
        'journey-who',
        say('goingAs'),
        'journey-choice--who',
        [
          { value: 'man', content: [icon('person'), el('span', { className: 'journey-choice__name', text: say('man') })] },
          { value: 'woman', content: [icon('personVeiled'), el('span', { className: 'journey-choice__name', text: say('woman') })] },
        ],
        this.who,
        (who) => (this.who = who)
      )
    );
    const map = new MiqatMap();
    map.choose(this.miqat);
    const list = choices<MiqatId>(
      'journey-miqat',
      say('chooseMiqat'),
      'journey-choice--miqat',
      MIQATS.map((m) => ({
        value: m.id,
        content: [
          el(
            'span',
            { className: 'journey-choice__names' },
            el('span', { className: 'journey-choice__name', text: localize(m.name) }),
            getLocale() === 'ar' ? null : el('span', { className: 'journey-choice__arabic', text: m.arabic, attrs: { lang: 'ar', dir: 'rtl' } })
          ),
          el('span', { className: 'journey-choice__line', text: `${localize(m.people)}. ${localize(m.today)}` }),
          el('span', { className: 'journey-choice__line journey-choice__line--faint', text: say('miqat.distance', { n: Math.round(miqatDistance(m)) }) }),
        ],
      })),
      this.miqat,
      (id) => {
        this.miqat = id;
        map.choose(id);
      }
    );
    body.append(el('div', { className: 'journey-setup__miqat' }, list, map.element));
    body.append(
      el(
        'div',
        { className: 'dialog__actions journey-setup__actions' },
        button(say('begin'), {
          className: 'pill-button pill-button--primary journey-setup__begin',
          icon: 'walk',
          onClick: () => {
            this.dialog.close();
            actions.onBegin({ who: this.who, miqat: this.miqat });
          },
        })
      ),
      el('p', { className: 'guide__disclaimer', text: t('guide.disclaimer') })
    );
  }

  /** Opens the dialog, offering to go on from `saved` (the title of the step reached) if there is one. */
  open(opener: HTMLElement | null, saved: string | null): void {
    this.resume.hidden = saved === null;
    if (saved !== null) {
      this.resume.replaceChildren(
        button(say('resume', { step: saved }), {
          className: 'pill-button pill-button--primary',
          icon: 'walk',
          onClick: () => {
            this.dialog.close();
            this.actions.onResume();
          },
        })
      );
    }
    this.dialog.show(opener);
  }
}

// ---- the map ----------------------------------------------------------------------------------------------------

/** The Red Sea's coast between Yanbu and al-Lith, roughly (latitude, longitude). */
const COAST: readonly (readonly [number, number])[] = [
  [25, 37.25], [24.6, 37.45], [24.1, 38.05], [23.6, 38.55], [23.1, 38.78], [22.78, 38.97], [22.3, 39.08], [21.95, 38.97],
  [21.5, 39.14], [21.1, 39.17], [20.75, 39.42], [20.4, 39.63], [20.15, 40.2], [19.9, 40.55],
];
const MAP = { west: 38.35, east: 41.05, north: 24.85, south: 20.1, width: 270 } as const;
const MAP_HEIGHT = ((MAP.north - MAP.south) / ((MAP.east - MAP.west) * Math.cos((22.4 * Math.PI) / 180))) * MAP.width;
const project = (lat: number, lon: number): [number, number] => [
  ((lon - MAP.west) / (MAP.east - MAP.west)) * MAP.width,
  ((MAP.north - lat) / (MAP.north - MAP.south)) * MAP_HEIGHT,
];

/** Makkah and the five miqats, north up. */
export class MiqatMap {
  readonly element: SVGElement;
  private readonly spots = new Map<MiqatId, SVGElement>();
  private readonly road: SVGPathElement;
  private readonly walked: SVGPathElement;
  private readonly coach: SVGElement;

  constructor() {
    const root = svg('svg', { viewBox: `0 0 ${MAP.width} ${MAP_HEIGHT.toFixed(0)}`, class: 'miqat-map', role: 'img', 'aria-label': say('travel.title') });
    const sea = COAST.map(([lat, lon]) => project(lat, lon).map((v) => v.toFixed(1)).join(' '));
    root.append(
      svg('rect', { x: 0, y: 0, width: MAP.width, height: MAP_HEIGHT, class: 'miqat-map__land' }),
      svg('path', { d: `M-20 -40 L${sea.join(' L')} L-20 ${MAP_HEIGHT + 60} Z`, class: 'miqat-map__sea' })
    );
    for (const km of [100, 200, 300]) {
      const [x, y] = project(MAKKAH.lat, MAKKAH.lon);
      root.append(svg('circle', { cx: x, cy: y, r: ((km / 111.2) / (MAP.north - MAP.south)) * MAP_HEIGHT, class: 'miqat-map__ring' }));
    }
    this.road = svg('path', { class: 'miqat-map__road' }) as SVGPathElement;
    this.walked = svg('path', { class: 'miqat-map__walked' }) as SVGPathElement;
    root.append(this.road, this.walked);
    for (const m of MIQATS) {
      const [x, y] = project(m.lat, m.lon);
      // Labels stand on the land side, away from the road to Makkah.
      const left = m.id === 'juhfah';
      const label = svg('text', { x: x + (left ? 9 : m.id === 'yalamlam' ? 9 : m.lon > 40 ? 0 : 10), y: y + (m.lon > 40 ? (m.id === 'dhatIrq' ? -11 : 17) : 3.5), class: 'miqat-map__label', 'text-anchor': m.lon > 40 ? 'middle' : 'start' });
      label.textContent = localize(m.name);
      const spot = svg('g', { class: 'miqat-map__miqat' }, svg('circle', { cx: x, cy: y, r: 5 }), label);
      this.spots.set(m.id, spot);
      root.append(spot);
    }
    const [mx, my] = project(MAKKAH.lat, MAKKAH.lon);
    const city = svg('text', { x: mx - 11, y: my + 4, class: 'miqat-map__label miqat-map__label--makkah', 'text-anchor': 'end' });
    city.textContent = say('makkah');
    root.append(svg('g', { class: 'miqat-map__makkah' }, svg('rect', { x: mx - 6, y: my - 6, width: 12, height: 12, rx: 1 }), svg('rect', { x: mx - 6, y: my - 3, width: 12, height: 2, class: 'miqat-map__belt' })), city);
    this.coach = svg('g', { class: 'miqat-map__coach' }, svg('circle', { r: 9, class: 'miqat-map__halo' }), svg('circle', { r: 4.5 }));
    root.append(this.coach);
    this.element = root;
  }

  choose(id: MiqatId): void {
    for (const [key, spot] of this.spots) spot.classList.toggle('is-chosen', key === id);
    const m = getMiqat(id);
    const [x0, y0] = project(m.lat, m.lon);
    const [x1, y1] = project(MAKKAH.lat, MAKKAH.lon);
    // A road bends a little.
    const bend = 0.09;
    const d = `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${((x0 + x1) / 2 + (y1 - y0) * bend).toFixed(1)} ${((y0 + y1) / 2 - (x1 - x0) * bend).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    this.road.setAttribute('d', d);
    this.walked.setAttribute('d', d);
    this.go(0);
  }

  /** Moves the pilgrim along the road, 0–1. */
  go(fraction: number): void {
    const length = this.road.getTotalLength?.() || 1;
    this.walked.setAttribute('stroke-dasharray', `${(length * fraction).toFixed(1)} ${(length + 1).toFixed(1)}`);
    if (!this.road.isConnected || !this.road.getPointAtLength) return;
    const p = this.road.getPointAtLength(length * fraction);
    this.coach.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
  }
}

/** The road from the miqat to Makkah: a map filling the screen, the talbiyah said along the way. */
export class JourneyRoad {
  readonly element: HTMLElement;
  private readonly recitation = new RecitationView('talbiyah');
  private map: MiqatMap | null = null;
  private readonly picture: HTMLDivElement;
  private readonly route: HTMLParagraphElement;

  constructor(parent: HTMLElement, onContinue: () => void) {
    this.picture = el('div', { className: 'journey-road__map' });
    this.route = el('p', { className: 'journey-road__route' });
    this.element = el(
      'section',
      { className: 'journey-road', hidden: true, attrs: { 'aria-label': say('travel.title') } },
      this.picture,
      el(
        'div',
        { className: 'journey-road__text' },
        el('h2', { className: 'place__title', text: say('travel.title') }),
        this.route,
        el('p', { text: say('travel.text') }),
        this.recitation.element,
        button(say('continue'), { className: 'pill-button pill-button--primary', icon: 'walk', onClick: onContinue })
      )
    );
    parent.appendChild(this.element);
  }

  open(miqat: Miqat): void {
    this.map = new MiqatMap();
    this.picture.replaceChildren(this.map.element);
    this.element.hidden = false;
    this.map.choose(miqat.id);
    this.route.textContent = `${localize(miqat.name)} · ${say('miqat.distance', { n: Math.round(miqatDistance(miqat)) })}`;
    this.element.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }

  update(fraction: number, phrase: number): void {
    this.map?.go(fraction);
    this.recitation.light(phrase);
  }

  close(): void {
    this.element.hidden = true;
    this.picture.replaceChildren();
    this.map = null;
  }
}
