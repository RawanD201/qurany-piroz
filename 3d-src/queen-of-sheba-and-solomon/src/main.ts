import './ui/base.css';
import { App } from './app/App';
import { checkWebGL2 } from './app/capabilities';

const WEBSITE_URL: string = (import.meta.env.VITE_WEBSITE_URL as string | undefined) ?? '/';

function fatal(message: string): void {
  const root = document.getElementById('ui') ?? document.body;
  const box = document.createElement('div');
  box.className = 'qs-fatal';
  const h = document.createElement('h1');
  h.textContent = 'The Queen of Sheba and Prophet Solomon';
  const p = document.createElement('p');
  p.textContent = message;
  const a = document.createElement('a');
  a.href = WEBSITE_URL;
  a.textContent = 'Return to the main website';
  box.append(h, p, a);
  root.appendChild(box);
}

async function start(): Promise<void> {
  // Without WebGL 2 the App shows the whole account as text (scenes, narration and verses).
  const forceText = new URLSearchParams(window.location.search).has('text');
  const support = forceText ? { ok: false, reason: 'text-requested', renderer: '' } : checkWebGL2();
  const app = new App({
    viewport: document.getElementById('viewport') as HTMLElement,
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
  fatal('The experience could not start on this device or browser. The account is in the Quran, Surah An-Naml (27), verses 20–44. Please try a recent version of Safari, Chrome, Edge or Firefox.');
});
