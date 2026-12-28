// Light under the mosque's roofs, and reflections in its polished floors.
//
// The halls have hundreds of lamps; real light sources would be far too slow. Instead every material
// that is used indoors asks a small map of the mosque's plan (painted once) whether the point being
// drawn is under a roof. If it is, the open sky's light is replaced there by the lamps': warm and
// even, brighter under each fitting, darker at the foot of each column, green between the green
// lights of the Mas'a. The same shader serves the walls outside, which it leaves as they are.
//
// The floors also mirror what is around them. What they mirror is worked out from its known shape and
// place (the lamps' grid, the ceiling, the Kaaba's box, the ring of façades and the sky), so nothing is
// drawn twice: the courtyard shows the Kaaba dark in its marble, the halls their rows of lamps.

import { CanvasTexture, Color, LinearFilter, NoColorSpace, ShaderChunk, Vector2, Vector4, type MeshStandardMaterial } from 'three';
import { HALL, KAABA, KAABA_HALF_D, KAABA_HALF_W, MASA, masaAxis, type Vec2 } from '../data/layout';
import { MAIN_INNER, MAIN_OUTER, MASA_OUTLINE, SAFA_CENTER } from '../data/plan-data';
import { hallColumns, porticoRing } from '../data/structure';
import type { TimeOfDay } from './materials';

/** The map's patch of the ground (x, z of its corner, then its size), metres. */
const AREA = { x: -252, z: -338, width: 432, depth: 544 } as const;
const PIXELS_PER_METRE = 1.2;
/** The mosque's façades, as the courtyard floor mirrors them: a ring of this radius and height. */
const RING = { radius: 95, height: 21 } as const;

export type InteriorKind = 'surface' | 'floor' | 'courtyard';

interface InteriorTime {
  lamp: string;
  strength: number;
  ringLight: string;
  skyLow: string;
  skyHigh: string;
}

/** What the floors mirror, and how bright the lamps are, by day and by night. */
const TIMES: Record<TimeOfDay, InteriorTime> = {
  day: { lamp: '#fff5e6', strength: 0.9, ringLight: '#d2ccc0', skyLow: '#d9e2ea', skyHigh: '#6f9bd0' },
  night: { lamp: '#ffeccd', strength: 0.78, ringLight: '#b39c78', skyLow: '#1c2134', skyHigh: '#05080f' },
};

const DECLARE_VERTEX = 'varying vec3 vIndoorPosition;\nvarying vec3 vIndoorNormal;';

const DECLARE_FRAGMENT = /* glsl */ `
varying vec3 vIndoorPosition;
varying vec3 vIndoorNormal;
uniform sampler2D indoorMap;
uniform vec4 indoorArea;
uniform vec3 indoorLamp;
uniform float indoorRoofed;
uniform float indoorShown;
uniform float outdoorNight;
uniform vec4 indoorMasa;
uniform vec4 indoorGreen;
uniform vec3 mirrorRing;
uniform vec3 mirrorSkyLow;
uniform vec3 mirrorSkyHigh;
uniform vec2 mirrorKaabaTurn;

// r: under a roof, g: in the Mas'a, b: beside a column.
vec4 indoorAt( vec2 p ) {
  return texture2D( indoorMap, ( p - indoorArea.xy ) / indoorArea.zw ) * indoorShown;
}

float schlick( float cosine ) {
  return 0.04 + 0.96 * pow( clamp( 1.0 - cosine, 0.0, 1.0 ), 5.0 );
}
`;

const HIZAM_TOP = (KAABA.hizam.bottom + KAABA.hizam.height).toFixed(2);
const HALL_CEILING = (HALL.ceiling - 0.08).toFixed(2);
const MASA_CEILING = (MASA.ceiling - 0.08).toFixed(2);

const LIGHT = /* glsl */ `
{
  vec3 indoorN = normalize( vIndoorNormal );
  // A wall belongs to the side it faces: the map is read a little in front of it.
  vec4 indoorHere = indoorAt( vIndoorPosition.xz + indoorN.xz * 2.2 );
  float indoor = indoorHere.r * ( 1.0 - smoothstep( 13.4, 14.0, vIndoorPosition.y ) );
  if ( outdoorNight > 0.0 && indoor < 0.997 && abs( indoorN.y ) < 0.6 ) {
    // At night lamps at the foot of the walls wash them with light, in a fan above each.
    float wallside = dot( vIndoorPosition.xz, vec2( -indoorN.z, indoorN.x ) );
    float y = max( 0.0, vIndoorPosition.y );
    float fan = ( fract( wallside / 9.2 ) - 0.5 ) * 9.2 / ( 0.7 + y * 0.24 );
    float wash = 0.62 + 1.25 * exp( -fan * fan ) * exp( -y / 11.0 ) * smoothstep( 0.0, 1.2, y ) + 0.4 * exp( -abs( y - 20.0 ) / 5.0 );
    totalEmissiveRadiance *= mix( 1.0, wash, outdoorNight );
  }
  if ( indoor > 0.003 ) {
    vec2 p = vIndoorPosition.xz;
    float along = dot( p - indoorMasa.xy, indoorMasa.zw );
    // The lamps are overhead: floors get most of their light, ceilings what comes back up.
    float share = mix( 0.8, 1.0, indoorN.y * 0.5 + 0.5 );
    // Round things are brighter on the side of the nearest lamp.
    vec2 toLamp = -3.2 * sin( p * 0.628318 );
    vec3 lampward = normalize( vec3( toLamp.x, max( 1.5, 10.0 - vIndoorPosition.y ) * 0.7, toLamp.y ) );
    share *= mix( 1.0, 0.84 + 0.26 * dot( lampward, indoorN ), 1.0 - abs( indoorN.y ) );
    // Walls and columns darken towards their foot, where the floor hides half the lamps.
    share *= mix( 0.8, 1.0, smoothstep( 0.0, 3.5, vIndoorPosition.y + step( 0.7, indoorN.y ) * 9.0 ) );
#ifdef INDOOR_FLOOR
    vec2 fromLamp = ( fract( p / 10.0 + 0.5 ) - 0.5 ) * 10.0;
    float pool = exp( -dot( fromLamp, fromLamp ) / 11.0 );
    float strip = 0.5 + 0.5 * cos( 6.28318 * ( along - indoorGreen.z ) / ${MASA.bay.toFixed(1)} );
    share *= mix( 0.84 + 0.34 * pool, 0.92 + 0.16 * strip, indoorHere.g );
    // The dark at the foot of each column.
    vec2 fromColumn = ( fract( p / 10.0 ) - 0.5 ) * 10.0;
    share *= 1.0 - 0.5 * indoorHere.b * exp( -max( 0.0, length( fromColumn ) - 0.55 ) * 1.5 );
#endif
    vec3 lamps = indoorLamp * share;
    float green = indoorHere.g * smoothstep( indoorGreen.x - 3.0, indoorGreen.x + 3.0, along ) * ( 1.0 - smoothstep( indoorGreen.y - 3.0, indoorGreen.y + 3.0, along ) );
    // The green tubes wash everything under them.
    lamps *= mix( vec3( 1.0 ), vec3( 0.5, 1.1, 0.68 ), green );
    reflectedLight.indirectDiffuse = mix( reflectedLight.indirectDiffuse, diffuseColor.rgb * ( 1.0 - metalnessFactor * 0.45 ) * lamps, indoor );
    // Without a shadow map nothing keeps the sun out: the roof does it here.
    float sun = 1.0 - indoor * indoorRoofed;
    reflectedLight.directDiffuse *= sun;
    reflectedLight.directSpecular *= sun;
    reflectedLight.indirectSpecular *= 1.0 - indoor * ( 1.0 - 0.5 * metalnessFactor );
    totalEmissiveRadiance *= 1.0 - indoor;
  }
#ifdef INDOOR_FLOOR
  vec3 looking = normalize( vIndoorPosition - cameraPosition );
  vec3 mirrored = vec3( looking.x, max( 0.012, -looking.y ), looking.z );
  float shine = schlick( mirrored.y ) * FLOOR_POLISH;
#ifndef COURTYARD
  shine *= indoor;
#endif
  vec3 image = vec3( 0.0 );
  if ( indoor > 0.003 ) {
    // Up to the ceiling and its lamps, more blurred the further the reflection has to go.
    float ceiling = mix( ${HALL_CEILING}, ${MASA_CEILING}, step( 0.5, indoorHere.g ) );
    float way = ceiling / mirrored.y;
    vec2 hit = vIndoorPosition.xz + mirrored.xz * way;
    vec4 there = indoorAt( hit );
    float blur = 0.12 + way * 0.02;
    vec2 q = abs( ( fract( hit / 10.0 + 0.5 ) - 0.5 ) * 10.0 );
    float square = smoothstep( 0.7 + blur, 0.7 - blur, max( q.x, q.y ) );
    // In the Mas'a: the bell lamps between its beams, and the green tubes along the way.
    vec2 way2 = vec2( dot( hit - indoorMasa.xy, indoorMasa.zw ), dot( hit - indoorMasa.xy, vec2( -indoorMasa.w, indoorMasa.z ) ) );
    vec2 bell = abs( fract( vec2( ( way2.x - indoorGreen.z ) / ${MASA.bay.toFixed(1)}, way2.y / ${MASA.lampSpacing.toFixed(1)} ) + 0.5 ) - 0.5 ) * vec2( ${MASA.bay.toFixed(1)}, ${MASA.lampSpacing.toFixed(1)} );
    float masaHere = step( 0.5, there.g );
    float lit = mix( square, smoothstep( 0.34 + blur, max( 0.0, 0.34 - blur ), length( bell ) ) * step( 2.7, abs( way2.y ) ), masaHere ) * step( 0.5, there.r );
    float tube = abs( fract( way2.y / ${MASA.greenSpacing.toFixed(1)} + 0.5 ) - 0.5 ) * ${MASA.greenSpacing.toFixed(1)};
    float greenLine = masaHere * smoothstep( 0.1 + blur, max( 0.0, 0.1 - blur ), tube ) * step( 2.0, abs( way2.y ) ) * step( abs( way2.y ), 18.0 )
      * smoothstep( indoorGreen.x - 1.0, indoorGreen.x + 1.0, way2.x ) * ( 1.0 - smoothstep( indoorGreen.y - 1.0, indoorGreen.y + 1.0, way2.x ) );
    // Beyond the roof's edge the reflection shows the bright courtyard.
    vec3 walls = indoorLamp * vec3( 0.52, 0.47, 0.38 );
    float open = ( 1.0 - there.r ) * ( 1.0 - smoothstep( 94.0, 104.0, length( hit ) ) );
    vec3 above = mix( walls, mix( mirrorRing, mirrorSkyLow, 0.4 ), open );
    image = ( above + ( indoorLamp * lit * 3.4 + vec3( 0.1, 1.5, 0.5 ) * greenLine ) / ( 1.0 + way * 0.03 ) ) * indoor;
  }
#ifdef COURTYARD
  if ( indoor < 0.997 ) {
    // The courtyard: the Kaaba, the façades round it, and the sky above them.
    float level = max( 1e-4, length( mirrored.xz ) );
    vec2 heading = mirrored.xz / level;
    float climb = mirrored.y / level;
    float b = dot( vIndoorPosition.xz, heading );
    float reach = -b + sqrt( max( 0.0, b * b + ${(RING.radius ** 2).toFixed(1)} - dot( vIndoorPosition.xz, vIndoorPosition.xz ) ) );
    float top = climb * reach;
    vec3 sky = mix( mirrorSkyLow, mirrorSkyHigh, pow( mirrored.y, 0.55 ) );
    vec3 scene = mix( mirrorRing * mix( 0.72, 1.0, smoothstep( 3.0, 9.0, top ) ), sky, smoothstep( ${(RING.height - 6).toFixed(1)}, ${(RING.height + 7).toFixed(1)}, top ) );
    vec2 turn = mirrorKaabaTurn;
    vec2 from = vec2( vIndoorPosition.x * turn.x - vIndoorPosition.z * turn.y, vIndoorPosition.x * turn.y + vIndoorPosition.z * turn.x );
    vec2 to = vec2( heading.x * turn.x - heading.y * turn.y, heading.x * turn.y + heading.y * turn.x );
    to += vec2( to.x >= 0.0 ? 1e-4 : -1e-4, to.y >= 0.0 ? 1e-4 : -1e-4 );
    vec2 nearSide = ( -sign( to ) * vec2( ${KAABA_HALF_W.toFixed(3)}, ${KAABA_HALF_D.toFixed(3)} ) - from ) / to;
    vec2 farSide = ( sign( to ) * vec2( ${KAABA_HALF_W.toFixed(3)}, ${KAABA_HALF_D.toFixed(3)} ) - from ) / to;
    float enter = max( nearSide.x, nearSide.y );
    float leave = min( farSide.x, farSide.y );
    if ( leave > 0.0 && enter > 0.0 ) {
      float soft = 0.1 + enter * 0.015;
      float y = climb * enter;
      float cloth = smoothstep( 0.0, soft * 2.0, leave - enter ) * ( 1.0 - smoothstep( ${KAABA.height.toFixed(2)} - soft, ${KAABA.height.toFixed(2)} + soft, y ) );
      float belt = smoothstep( ${KAABA.hizam.bottom.toFixed(2)} - soft, ${KAABA.hizam.bottom.toFixed(2)} + soft, y ) * ( 1.0 - smoothstep( ${HIZAM_TOP} - soft, ${HIZAM_TOP} + soft, y ) );
      scene = mix( scene, mix( vec3( 0.014, 0.014, 0.016 ), mirrorRing * vec3( 0.75, 0.56, 0.24 ), belt * 0.8 ), cloth );
    }
    image += scene * ( 1.0 - indoor );
  }
  // (The sky's own reflection, which knows no buildings, gives way to this one.)
  reflectedLight.indirectSpecular *= 0.0;
#endif
  // What is mirrored is not scattered.
  reflectedLight.indirectDiffuse *= 1.0 - shine;
  reflectedLight.directDiffuse *= 1.0 - shine;
  reflectedLight.indirectSpecular += image * shine;
#endif
}
`;

function paintPlan(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(AREA.width * PIXELS_PER_METRE);
  canvas.height = Math.round(AREA.depth * PIXELS_PER_METRE);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.scale(canvas.width / AREA.width, canvas.height / AREA.depth);
  ctx.translate(-AREA.x, -AREA.z);
  ctx.fillStyle = '#000';
  ctx.fillRect(AREA.x, AREA.z, AREA.width, AREA.depth);
  const outline = (points: readonly Vec2[]) => {
    points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.z) : ctx.moveTo(p.x, p.z)));
    ctx.closePath();
  };
  ctx.fillStyle = '#f00';
  ctx.beginPath();
  outline(MAIN_OUTER);
  outline(MAIN_INNER);
  ctx.fill('evenodd');
  // The portico is open on one side: half as much light of its own.
  ctx.fillStyle = 'rgb(140, 0, 0)';
  ctx.beginPath();
  outline(porticoRing());
  ctx.fill();
  ctx.fillStyle = '#ff0';
  ctx.beginPath();
  outline(MASA_OUTLINE);
  ctx.fill();
  // The columns' surroundings, in the blue channel only.
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#00f';
  for (const c of hallColumns()) {
    ctx.beginPath();
    ctx.arc(c.x, c.z, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = NoColorSpace;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

function insertAfter(source: string, search: string, text: string): string {
  if (!source.includes(search)) throw new Error(`"${search}" not found`);
  return source.replace(search, `${search}\n${text}`);
}

export class InteriorLight {
  private readonly uniforms;
  private readonly plan: CanvasTexture;

  constructor() {
    this.plan = paintPlan();
    const axis = masaAxis();
    this.uniforms = {
      indoorMap: { value: this.plan },
      indoorArea: { value: new Vector4(AREA.x, AREA.z, AREA.width, AREA.depth) },
      indoorLamp: { value: new Color() },
      indoorRoofed: { value: 0 },
      /** 0 while the visitor is at the miqat, whose scene stands at the same coordinates. */
      indoorShown: { value: 1 },
      outdoorNight: { value: 0 },
      indoorMasa: { value: new Vector4(SAFA_CENTER.x, SAFA_CENTER.z, axis.dir.x, axis.dir.z) },
      // The green-lit stretch from Safa, then where the Mas'a's first row of lamps hangs, metres.
      indoorGreen: { value: new Vector4(MASA.greenFrom * axis.length, MASA.greenTo * axis.length, MASA.firstBay + MASA.bay / 2, 0) },
      mirrorRing: { value: new Color() },
      mirrorSkyLow: { value: new Color() },
      mirrorSkyHigh: { value: new Color() },
      mirrorKaabaTurn: { value: new Vector2(Math.cos(KAABA.rotationY), Math.sin(KAABA.rotationY)) },
    };
    this.setTime('day');
  }

  setTime(time: TimeOfDay): void {
    const t = TIMES[time];
    this.uniforms.indoorLamp.value.set(t.lamp).multiplyScalar(t.strength);
    this.uniforms.outdoorNight.value = time === 'night' ? 1 : 0;
    this.uniforms.mirrorRing.value.set(t.ringLight);
    this.uniforms.mirrorSkyLow.value.set(t.skyLow);
    this.uniforms.mirrorSkyHigh.value.set(t.skyHigh);
  }

  /** Without shadows, the roofs keep the sun out by themselves. */
  setShadows(enabled: boolean): void {
    this.uniforms.indoorRoofed.value = enabled ? 0 : 1;
  }

  /** Turns the plan off while another scene is shown in the Haram's place. */
  setShown(shown: boolean): void {
    this.uniforms.indoorShown.value = shown ? 1 : 0;
  }

  /** Lights a material by the lamps where it is indoors; floors also mirror their surroundings. */
  apply(material: MeshStandardMaterial, kind: InteriorKind = 'surface', polish = 0.8): void {
    const before = material.onBeforeCompile;
    const keyBefore = material.customProgramCacheKey;
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      try {
        let vertex = insertAfter(shader.vertexShader, '#include <common>', DECLARE_VERTEX);
        vertex = insertAfter(
          vertex,
          '#include <project_vertex>',
          `vec4 indoorWorld = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  indoorWorld = instanceMatrix * indoorWorld;
#endif
  vIndoorPosition = ( modelMatrix * indoorWorld ).xyz;
  vIndoorNormal = inverseTransformDirection( transformedNormal, viewMatrix );`
        );
        const defines = kind === 'surface' ? '' : `#define INDOOR_FLOOR\n#define FLOOR_POLISH ${polish.toFixed(2)}\n${kind === 'courtyard' ? '#define COURTYARD\n' : ''}`;
        let fragment = insertAfter(shader.fragmentShader, '#include <common>', defines + DECLARE_FRAGMENT);
        fragment = insertAfter(fragment, '#include <lights_fragment_end>', LIGHT);
        Object.assign(shader.uniforms, this.uniforms);
        shader.vertexShader = vertex;
        shader.fragmentShader = fragment;
      } catch (error) {
        console.warn('Interior light unavailable', error);
      }
    };
    material.customProgramCacheKey = () => `${keyBefore.call(material)}|indoor-${kind}-${polish}`;
  }

  dispose(): void {
    this.plan.dispose();
  }
}

/** Whether three.js still has the places in its shaders that this module writes into (tested). */
export const INTERIOR_HOOKS = ['common', 'project_vertex', 'lights_fragment_end'].every((name) => name in ShaderChunk);
