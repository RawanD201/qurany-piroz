export interface WebGLSupport {
  ok: boolean;
  /** Human-readable reason when not ok. */
  reason: string;
  renderer: string;
}

/** Checks WebGL 2 availability without keeping the probe context alive. */
export function checkWebGL2(): WebGLSupport {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (!gl) {
      return { ok: false, reason: 'WebGL 2 is not available in this browser or it has been disabled.', renderer: '' };
    }
    let renderer = '';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return { ok: true, reason: '', renderer };
  } catch (err) {
    return { ok: false, reason: `WebGL 2 could not be initialised (${String(err)}).`, renderer: '' };
  }
}
