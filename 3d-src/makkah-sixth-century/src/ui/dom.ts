/**
 * Safe DOM construction helpers. Text is always set with textContent — never
 * innerHTML — so no content can be interpreted as markup.
 */

type Child = Node | string | null | undefined | false;

export interface Attrs {
  class?: string;
  id?: string;
  role?: string;
  type?: string;
  title?: string;
  lang?: string;
  dir?: string;
  href?: string;
  target?: string;
  rel?: string;
  hidden?: boolean;
  disabled?: boolean;
  tabindex?: number;
  /** aria-* and data-* attributes. */
  aria?: Record<string, string>;
  data?: Record<string, string>;
  on?: Partial<{ [K in keyof HTMLElementEventMap]: (e: HTMLElementEventMap[K]) => void }>;
}

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, children: Child[] = []): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs.class) el.className = attrs.class;
  if (attrs.id) el.id = attrs.id;
  if (attrs.role) el.setAttribute('role', attrs.role);
  if (attrs.type) el.setAttribute('type', attrs.type);
  if (attrs.title) el.title = attrs.title;
  if (attrs.lang) el.lang = attrs.lang;
  if (attrs.dir) el.dir = attrs.dir;
  if (attrs.href) el.setAttribute('href', attrs.href);
  if (attrs.target) el.setAttribute('target', attrs.target);
  if (attrs.rel) el.setAttribute('rel', attrs.rel);
  if (attrs.hidden) el.hidden = true;
  if (attrs.disabled) el.setAttribute('disabled', '');
  if (attrs.tabindex !== undefined) el.tabIndex = attrs.tabindex;
  if (attrs.aria) for (const [k, v] of Object.entries(attrs.aria)) el.setAttribute(`aria-${k}`, v);
  if (attrs.data) for (const [k, v] of Object.entries(attrs.data)) el.dataset[k] = v;
  if (attrs.on) {
    for (const [type, fn] of Object.entries(attrs.on)) el.addEventListener(type, fn as EventListener);
  }
  append(el, children);
  return el;
}

export function append(el: Element, children: Child[]): void {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
}

export function clear(el: Element): void {
  while (el.firstChild) el.removeChild(el.firstChild);
}

export function setText(el: Element, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Simple 24×24 stroke icons (paths only). */
const ICONS: Record<string, string[]> = {
  door: ['M6 21V4.5C6 3.7 6.7 3 7.5 3h9c.8 0 1.5.7 1.5 1.5V21', 'M3.5 21h17', 'M14.5 12.5h.01'],
  book: ['M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z', 'M20 5.5C20 4.7 19.3 4 18.5 4H13v16h5.5c.8 0 1.5-.7 1.5-1.5z'],
  pin: ['M12 21c4.2-5 6.4-8.4 6.4-11.2A6.4 6.4 0 0 0 5.6 9.8C5.6 12.6 7.8 16 12 21z', 'M12 12.2a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4.5 6h.01', 'M4.5 12h.01', 'M4.5 18h.01'],
  help: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6', 'M12 17h.01'],
  hourglass: ['M6.5 3h11', 'M6.5 21h11', 'M8 3c0 5 8 5 8 9s-8 4-8 9', 'M16 3c0 5-8 5-8 9s8 4 8 9'],
  gear: [
    'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z',
    'M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.6-1.5L14.1 2h-4.2l-.4 2.5A7.6 7.6 0 0 0 6.9 6l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4.2l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.3.9 2-3.4z',
  ],
  pause: ['M8 5v14', 'M16 5v14'],
  play: ['M7 4.5v15l12-7.5z'],
  prev: ['M15 6l-6 6 6 6'],
  next: ['M9 6l6 6-6 6'],
  replay: ['M4 12a8 8 0 1 0 2.4-5.7', 'M4 4v4h4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  walk: ['M13 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M9.5 21l2-6 2.5 2.5V21', 'M8 10l3-3 3 2 2.5 3', 'M11 7l-1 5 2.5 2'],
  eye: ['M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  home: ['M3 11l9-7 9 7', 'M5 10v10h14V10'],
  film: ['M4 5h16v14H4z', 'M4 9h16', 'M4 15h16', 'M8 5v4', 'M16 5v4', 'M8 15v4', 'M16 15v4'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v6', 'M12 7.5h.01'],
  sound: ['M4 9.5h3.5L12 5.5v13l-4.5-4H4z', 'M15.5 9a4 4 0 0 1 0 6', 'M18 6.5a7.5 7.5 0 0 1 0 11'],
  mute: ['M4 9.5h3.5L12 5.5v13l-4.5-4H4z', 'M16 9.5l5 5', 'M21 9.5l-5 5'],
  forward: ['M5 12h13', 'M13 6l6 6-6 6'],
  map: ['M3.5 6.2l5.5-2.4 6 2.4 5.5-2.4v14l-5.5 2.4-6-2.4-5.5 2.4z', 'M9 3.8v14', 'M15 6.2v14'],
  bird: ['M2.5 9.5c3-2.6 6.6-2.2 9.5 1.6 2.9-3.8 6.5-4.2 9.5-1.6-3.4-.4-6 1-9.5 6-3.5-5-6.1-6.4-9.5-6z'],
  sun: ['M12 16.4a4.4 4.4 0 1 0 0-8.8 4.4 4.4 0 0 0 0 8.8z', 'M12 2.5v2', 'M12 19.5v2', 'M2.5 12h2', 'M19.5 12h2', 'M5.3 5.3l1.4 1.4', 'M17.3 17.3l1.4 1.4', 'M5.3 18.7l1.4-1.4', 'M17.3 6.7l1.4-1.4'],
  moon: ['M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5.2l3.4 2'],
  menu: ['M4 6.5h16', 'M4 12h16', 'M4 17.5h16'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  up: ['M6 15l6-6 6 6'],
  down: ['M6 9l6 6 6-6'],
  aim: ['M12 18.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z', 'M12 2.5v3', 'M12 18.5v3', 'M2.5 12h3', 'M18.5 12h3'],
  needle: ['M12 3l6 17-6-4-6 4z'],
  link: ['M14 5h5v5', 'M19 5l-8 8', 'M17 14v5H5V7h5'],
};

export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, children: Array<Node | string> = []): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  el.append(...children);
  return el;
}

export function icon(name: keyof typeof ICONS | string, size = 22): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const d of ICONS[name] ?? []) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    if (name === 'play') p.setAttribute('fill', 'currentColor');
    svg.appendChild(p);
  }
  return svg;
}

/** Elements that can receive keyboard focus inside `root`. */
export function focusable(root: Element): HTMLElement[] {
  const sel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.from(root.querySelectorAll<HTMLElement>(sel)).filter((el) => !el.hidden && el.offsetParent !== null);
}
