// The point of the world under the pointer: the scene is drawn once more for that one pixel,
// and its depth says how far away it is. Whatever the visitor sees there — ground, wall, person
// or water, however it is drawn — is what they get.

import {
  DepthTexture,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  UnsignedIntType,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';

export class PointPicker {
  private readonly pixel: WebGLRenderTarget;
  private readonly bytes: WebGLRenderTarget;
  private readonly eye = new PerspectiveCamera();
  private readonly flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad = new Scene();
  private readonly material: ShaderMaterial;
  private readonly geometry = new PlaneGeometry(2, 2);
  private readonly data = new Uint8Array(4);

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly scene: Scene,
    private readonly camera: PerspectiveCamera
  ) {
    const depthTexture = new DepthTexture(1, 1, UnsignedIntType);
    this.pixel = new WebGLRenderTarget(1, 1, { depthTexture, minFilter: NearestFilter, magFilter: NearestFilter });
    this.bytes = new WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter });
    this.material = new ShaderMaterial({
      uniforms: { depth: { value: depthTexture } },
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform highp sampler2D depth;
        void main() {
          highp float v = clamp(texture2D(depth, vec2(0.5)).r, 0.0, 1.0) * 255.0;
          highp vec4 p;
          p.x = min(floor(v), 254.0); v = (v - p.x) * 255.0;
          p.y = min(floor(v), 254.0); v = (v - p.y) * 255.0;
          p.z = min(floor(v), 254.0); v = (v - p.z) * 255.0;
          p.w = floor(v);
          gl_FragColor = p / 255.0;
        }`,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new Mesh(this.geometry, this.material);
    mesh.frustumCulled = false;
    this.quad.add(mesh);
  }

  /** The visible point at client coordinates, or null for the sky. */
  pick(clientX: number, clientY: number, element: HTMLElement): Vector3 | null {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const u = (clientX - rect.left) / rect.width;
    const v = (clientY - rect.top) / rect.height;
    if (u < 0 || u > 1 || v < 0 || v > 1) return null;

    const { camera, eye, renderer } = this;
    camera.updateMatrixWorld();
    eye.copy(camera, false);
    // The camera's own window, if it draws only a part of a larger view, and in it one pixel.
    const view = camera.view?.enabled ? camera.view : { fullWidth: rect.width, fullHeight: rect.height, offsetX: 0, offsetY: 0, width: rect.width, height: rect.height };
    const w = view.width / rect.width;
    const h = view.height / rect.height;
    eye.setViewOffset(view.fullWidth, view.fullHeight, view.offsetX + u * view.width - w / 2, view.offsetY + v * view.height - h / 2, w, h);
    eye.updateMatrixWorld(true);

    const target = renderer.getRenderTarget();
    const { autoClear } = renderer;
    const shadows = renderer.shadowMap.autoUpdate;
    renderer.autoClear = true;
    renderer.shadowMap.autoUpdate = false;
    try {
      renderer.setRenderTarget(this.pixel);
      renderer.render(this.scene, eye);
      renderer.setRenderTarget(this.bytes);
      renderer.render(this.quad, this.flat);
      renderer.readRenderTargetPixels(this.bytes, 0, 0, 1, 1, this.data);
    } finally {
      renderer.setRenderTarget(target);
      renderer.autoClear = autoClear;
      renderer.shadowMap.autoUpdate = shadows;
    }
    const [a, b, c, d] = this.data;
    const depth = a / 255 + b / 255 ** 2 + c / 255 ** 3 + d / 255 ** 4;
    if (depth >= 0.9999999) return null;
    return new Vector3(0, 0, depth * 2 - 1).unproject(eye);
  }

  dispose(): void {
    this.pixel.depthTexture?.dispose();
    this.pixel.dispose();
    this.bytes.dispose();
    this.material.dispose();
    this.geometry.dispose();
  }
}
