/**
 * Entry point for The Battle of the Trench — a Quranic 3D experience.
 */
import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-700.css';
import './styles/app.css';
import './styles/ui.css';
import { App } from './app/App';

/** Where "Return to the main website" leads. Configure with VITE_MAIN_SITE_URL at build time. */
const MAIN_SITE_URL = (import.meta.env.VITE_MAIN_SITE_URL as string | undefined) || '/';

const root = document.getElementById('app');
if (root) {
  const app = new App(root, { mainSiteUrl: MAIN_SITE_URL });
  void app.boot();

  const debug = import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug');
  if (debug) {
    (window as unknown as { __trench?: unknown }).__trench = app.debug();
  }

  window.addEventListener('pagehide', (e) => {
    // Release GPU memory when the page is really being unloaded (not bfcache).
    if (!e.persisted) app.dispose();
  });
}
