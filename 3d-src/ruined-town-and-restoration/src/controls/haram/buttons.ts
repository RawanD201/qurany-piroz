// The controls laid over the 3D view, as in the Haram explorer (ui/hud.ts): the joystick and
// "Walk faster" at the bottom left on touch screens; zoom, and mouse look on computers, at the
// bottom right; a short hint at the bottom; and a dot in the middle while mouse look is on.

import { CAMERA } from './config';
import type { ControlDevice } from './device';
import type { ControlTexts } from './texts';

type IconName = 'walk' | 'mouse' | 'plus' | 'minus' | 'up' | 'down';

const ICON_PATHS: Record<IconName, string[]> = {
  walk: ['M13 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M9 21l2-6 3 3v3', 'M7 11l3-4 3 1 2 3 3 1', 'M10 7l1 5'],
  mouse: ['M12 3a6 6 0 0 0-6 6v6a6 6 0 0 0 12 0V9a6 6 0 0 0-6-6z', 'M12 7v4'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  up: ['M12 19V5', 'M5 12l7-7 7 7'],
  down: ['M12 5v14', 'M19 12l-7 7-7-7'],
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', 'hc-icon');
  for (const d of ICON_PATHS[name]) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}

function div(className: string, ...children: Node[]): HTMLDivElement {
  const element = document.createElement('div');
  element.className = className;
  element.append(...children);
  return element;
}

function button(options: { text?: string; label?: string; icon?: IconName; className?: string; onClick?: () => void }): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = `hc-button ${options.className ?? ''}`.trim();
  if (options.icon) element.append(icon(options.icon));
  if (options.text !== undefined) {
    const text = document.createElement('span');
    text.className = 'hc-button__text';
    text.textContent = options.text;
    element.append(text);
  }
  if (options.label) element.setAttribute('aria-label', options.label);
  if (options.onClick) element.addEventListener('click', options.onClick);
  return element;
}

export interface ButtonActions {
  onMouseLook(): void;
  onFastToggle(active: boolean): void;
  /** Multiply the zoom by this factor; 0 resets it. */
  onZoom(factor: number): void;
  /** Held down: 1 rises, -1 sinks, 0 when let go. */
  onRise?(direction: number): void;
}

export interface ButtonOptions {
  /** The hint at the bottom of the screen, when not the usual one. */
  hint?: string;
  /** Names of the rise and sink buttons, where one can swim or fly. */
  rise?: { up: string; down: string };
}

export class ControlButtons {
  readonly root: HTMLDivElement;
  readonly bottomLeft: HTMLDivElement;
  private readonly hint: HTMLDivElement | null = null;
  private readonly crosshair: HTMLDivElement;
  private readonly mouseLookButton: HTMLButtonElement | null = null;
  private readonly fastButton: HTMLButtonElement | null = null;
  private readonly riseGroup: HTMLDivElement | null = null;
  private readonly zoomLevel: HTMLButtonElement;
  private readonly zoomIn: HTMLButtonElement;
  private readonly zoomOut: HTMLButtonElement;
  private fast = false;

  constructor(
    parent: HTMLElement,
    device: ControlDevice,
    private readonly texts: ControlTexts,
    actions: ButtonActions,
    direction: 'ltr' | 'rtl',
    options: ButtonOptions = {}
  ) {
    this.bottomLeft = div('hc-bottom-left');
    const bottomRight = div('hc-bottom-right');

    if (device.isTouch) {
      this.fastButton = button({
        text: texts.walkFaster,
        icon: 'walk',
        onClick: () => {
          this.fast = !this.fast;
          this.fastButton?.setAttribute('aria-pressed', String(this.fast));
          actions.onFastToggle(this.fast);
        },
      });
      this.fastButton.setAttribute('aria-pressed', 'false');
      this.bottomLeft.append(this.fastButton);
    }

    if (device.hasFinePointer) {
      this.hint = div('hc-hint');
      this.hint.textContent = options.hint ?? texts.desktopHint;
      if (device.pointerLock) {
        this.mouseLookButton = button({ text: texts.mouseLook, icon: 'mouse', className: 'hc-button--small', onClick: () => actions.onMouseLook() });
        bottomRight.append(this.mouseLookButton);
      }
    }

    this.zoomIn = button({ icon: 'plus', className: 'hc-button--icon', label: texts.zoomIn, onClick: () => actions.onZoom(CAMERA.zoomStep) });
    this.zoomOut = button({ icon: 'minus', className: 'hc-button--icon', label: texts.zoomOut, onClick: () => actions.onZoom(1 / CAMERA.zoomStep) });
    this.zoomLevel = button({ text: '1×', className: 'hc-button--icon hc-zoom__level', onClick: () => actions.onZoom(0) });
    this.zoomLevel.hidden = true;
    const zoom = div('hc-zoom', this.zoomIn, this.zoomLevel, this.zoomOut);
    zoom.setAttribute('role', 'group');
    zoom.setAttribute('aria-label', texts.zoom);

    const { rise } = options;
    const onRise = actions.onRise?.bind(actions);
    if (device.isTouch && rise && onRise) {
      this.riseGroup = div('hc-zoom', this.holdButton('up', rise.up, 1, onRise), this.holdButton('down', rise.down, -1, onRise));
      bottomRight.prepend(div('hc-row', this.riseGroup, zoom));
    } else {
      bottomRight.prepend(zoom);
    }

    this.crosshair = div('hc-crosshair');
    this.crosshair.hidden = true;
    this.crosshair.setAttribute('aria-hidden', 'true');
    this.root = div('hc-controls', this.bottomLeft, bottomRight, this.crosshair);
    this.root.dir = direction;
    this.root.classList.toggle('hc-controls--touch', device.isTouch);
    if (this.hint) this.root.append(this.hint);
    this.setZoom(1);
    parent.appendChild(this.root);
  }

  /** A button that acts for as long as it is held. */
  private holdButton(name: IconName, label: string, direction: number, act: (direction: number) => void): HTMLButtonElement {
    const element = button({ icon: name, className: 'hc-button--icon hc-button--hold', label });
    const release = () => act(0);
    element.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      act(direction);
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'blur'] as const) element.addEventListener(type, release);
    element.addEventListener('contextmenu', (event) => event.preventDefault());
    return element;
  }

  setVisible(visible: boolean): void {
    this.root.hidden = !visible;
  }

  setRiseVisible(visible: boolean): void {
    if (this.riseGroup) this.riseGroup.hidden = !visible;
  }

  /** Shows the current zoom level (hidden at 1×) and disables + / − at the limits. */
  setZoom(zoom: number): void {
    const level = zoom < 1.05 ? 1 : Math.round(zoom * 10) / 10;
    this.zoomLevel.hidden = level === 1;
    const label = `${level}×`;
    const text = this.zoomLevel.querySelector('.hc-button__text');
    if (text && text.textContent !== label) text.textContent = label;
    this.zoomLevel.setAttribute('aria-label', this.texts.zoomReset.replace('{level}', String(level)));
    this.zoomIn.disabled = zoom >= CAMERA.maxZoom - 0.01;
    this.zoomOut.disabled = zoom <= 1.01;
  }

  setPointerLocked(locked: boolean): void {
    this.crosshair.hidden = !locked;
    this.mouseLookButton?.setAttribute('aria-pressed', String(locked));
  }

  /** Another hint, shown until the visitor moves again. */
  setHint(text: string): void {
    if (!this.hint) return;
    this.hint.textContent = text;
    this.hint.classList.remove('is-hidden');
  }

  /** The hint disappears once the visitor has started moving. */
  dismissHint(): void {
    this.hint?.classList.add('is-hidden');
  }

  remove(): void {
    this.root.remove();
  }
}
