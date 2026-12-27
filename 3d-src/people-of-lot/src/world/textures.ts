/**
 * The ground map, painted at run time (no image files): streets, worn earth and
 * fields, read by the terrain shader and by the plants that grow on it.
 */
import * as THREE from 'three';
import { ALL_PATHS, GROUND_MAP, LOCATIONS, buildings, fields } from './layout';

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  return { canvas, ctx };
}

/**
 * Ground map over GROUND_MAP: R streets and roads, G fields, B direction of the
 * rows (0..1 for 0..180 degrees), A crop type (0 green, 0.5 grain, 1 ploughed).
 */
export function createGroundMapTexture(px = 1024): THREE.DataTexture {
  const scale = px / GROUND_MAP.size;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];

  // Streets and roads.
  const streets = makeCanvas(px, px);
  const sc = streets.ctx;
  sc.fillStyle = '#000';
  sc.fillRect(0, 0, px, px);
  sc.strokeStyle = '#fff';
  sc.lineCap = 'round';
  sc.lineJoin = 'round';
  for (const p of ALL_PATHS) {
    sc.lineWidth = p.width * scale;
    sc.globalAlpha = p.kind === 'road' ? 0.8 : 1;
    sc.beginPath();
    p.pts.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) sc.moveTo(cx, cy);
      else sc.lineTo(cx, cy);
    });
    sc.stroke();
  }
  sc.globalAlpha = 1;
  // Trampled earth inside compounds and around the gates and the well.
  sc.fillStyle = 'rgba(255,255,255,0.45)';
  for (const b of buildings()) {
    if (b.kind === 'house') continue;
    sc.save();
    const [cx, cy] = toPx(b.x, b.z);
    sc.translate(cx, cy);
    sc.rotate(-b.rot);
    sc.fillRect((-b.w / 2) * scale, (-b.d / 2) * scale, b.w * scale, b.d * scale);
    sc.restore();
  }
  for (const g of [LOCATIONS.eastGate, LOCATIONS.westGate, LOCATIONS.southGate]) {
    const [cx, cy] = toPx(g.x, g.z);
    sc.beginPath();
    sc.arc(cx, cy, 12 * scale, 0, Math.PI * 2);
    sc.fill();
  }

  // Fields: the plot, and (a little wider, so its edge stays clean) its crop and the direction of its rows.
  const fieldC = makeCanvas(px, px);
  const cropC = makeCanvas(px, px);
  for (const c of [fieldC.ctx, cropC.ctx]) {
    c.fillStyle = '#000';
    c.fillRect(0, 0, px, px);
  }
  for (const f of fields()) {
    const [cx, cy] = toPx(f.x, f.z);
    const plot = (c: CanvasRenderingContext2D, margin: number) => {
      c.save();
      c.translate(cx, cy);
      c.rotate(-f.rot);
      c.fillRect((-f.w / 2 - margin) * scale, (-f.d / 2 - margin) * scale, (f.w + margin * 2) * scale, (f.d + margin * 2) * scale);
      c.restore();
    };
    fieldC.ctx.fillStyle = '#fff';
    plot(fieldC.ctx, 0);
    // Rows run along the plot's local x axis: (cos rot, -sin rot) in world x/z.
    const turn = (((f.rot % Math.PI) + Math.PI) % Math.PI) / Math.PI;
    const crop = f.crop === 0 ? 40 : f.crop === 1 ? 128 : 255;
    cropC.ctx.fillStyle = `rgb(${crop},${Math.round(turn * 255)},0)`;
    plot(cropC.ctx, 2.4);
  }

  const s = streets.ctx.getImageData(0, 0, px, px).data;
  const f = fieldC.ctx.getImageData(0, 0, px, px).data;
  const c = cropC.ctx.getImageData(0, 0, px, px).data;
  const data = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    const k = i * 4;
    data[k] = s[k];
    data[k + 1] = f[k];
    data[k + 2] = c[k + 1];
    data[k + 3] = c[k];
  }
  const tex = new THREE.DataTexture(data, px, px, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}
