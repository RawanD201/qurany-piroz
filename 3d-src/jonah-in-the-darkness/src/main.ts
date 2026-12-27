import './ui/base.css';
import { App } from './app/App';
import { checkWebGL2 } from './app/capabilities';

const WEBSITE_URL: string = (import.meta.env.VITE_WEBSITE_URL as string | undefined) ?? '/';

function fatal(message: string): void {
  const root = document.getElementById('ui') ?? document.body;
  const box = document.createElement('div');
  box.className = 'jd-fatal';
  const h = document.createElement('h1');
  h.textContent = 'Jonah in the Darkness: A Quranic Experience';
  const p = document.createElement('p');
  p.textContent = message;
  const a = document.createElement('a');
  a.href = WEBSITE_URL;
  a.textContent = 'Return to the main website';
  box.append(h, p, a);
  root.appendChild(box);
}

async function start(): Promise<void> {
  const support = checkWebGL2();
  const app = new App({
    viewport: document.getElementById('viewport') as HTMLElement,
    vignette: document.getElementById('vignette'),
    touchLayer: document.getElementById('touch-controls') as HTMLElement,
    uiRoot: document.getElementById('ui') as HTMLElement,
    webgl: support,
    websiteUrl: WEBSITE_URL,
  });
  if (import.meta.env.DEV) (window as unknown as { __app: App }).__app = app;
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) app.dispose();
  });
  await app.init();
}

start().catch((err: unknown) => {
  console.error(err);
  fatal('The experience could not start on this device or browser. Please try a recent version of Safari, Chrome, Edge or Firefox with WebGL 2 enabled.');
});
