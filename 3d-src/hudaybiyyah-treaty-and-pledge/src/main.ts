import './ui/base.css';
import { App } from './app/App';
import { checkWebGL2 } from './app/capabilities';

const WEBSITE_URL: string = (import.meta.env.VITE_WEBSITE_URL as string | undefined) ?? '/';

function fatal(message: string): void {
  const root = document.getElementById('ui') ?? document.body;
  const box = document.createElement('div');
  box.className = 'hdy-fatal';
  const h = document.createElement('h1');
  h.textContent = 'Hudaybiyyah — The Treaty and the Pledge';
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
    touchLayer: document.getElementById('touch-controls') as HTMLElement,
    uiRoot: document.getElementById('ui') as HTMLElement,
    webgl: support,
    websiteUrl: WEBSITE_URL,
  });
  // Test hook: in development, or in builds made with VITE_DEBUG_HOOK=1 (never in normal production builds).
  if (import.meta.env.DEV || import.meta.env.VITE_DEBUG_HOOK === '1') (window as unknown as { __app: App }).__app = app;
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) app.dispose();
  });
  await app.init();
}

start().catch((err: unknown) => {
  console.error(err);
  fatal('The experience could not start on this device or browser. Please try a recent version of Safari, Chrome, Edge or Firefox with WebGL 2 enabled.');
});
