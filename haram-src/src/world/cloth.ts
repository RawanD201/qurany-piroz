// The way the kiswah hangs: broad soft folds from the ropes at the top, and the silk's sheen at a glancing
// angle. The folds only bend the light (they tilt the surface in the fragment shader); the cloth's
// outline and its woven pattern stay as they are.

import type { MeshStandardMaterial } from 'three';

/** Adds the folds to a cloth hanging on upright walls. */
export function applyFolds(material: MeshStandardMaterial): void {
  material.onBeforeCompile = (shader) => {
    const vertex = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vClothPosition;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n\tvClothPosition = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    const fragment = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vClothPosition;').replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      {
        vec3 wall = inverseTransformDirection( normalize( vNormal ), viewMatrix );
        if ( abs( wall.y ) < 0.5 ) {
          vec3 along = normalize( vec3( wall.z, 0.0, -wall.x ) );
          float u = dot( vClothPosition, along );
          float y = vClothPosition.y;
          // Three widths of fold, wandering a little on their way down; deeper towards the hem.
          float slope = 0.5 * cos( u * 1.9 + 0.7 * sin( y * 0.33 + u * 0.2 ) )
            + 0.7 * cos( u * 4.3 + 1.1 * sin( y * 0.21 ) + 1.3 )
            + 0.45 * cos( u * 9.1 + 0.8 * sin( y * 0.5 ) + 4.0 );
          slope *= 0.085 * mix( 1.25, 0.55, smoothstep( 1.0, 12.5, y ) );
          // A faint sag across, between the seams of the cloth's lengths.
          float sag = 0.018 * sin( y * 2.1 + 0.6 * sin( u * 0.9 ) );
          normal = normalize( normal - normalize( ( viewMatrix * vec4( along, 0.0 ) ).xyz ) * slope + normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) * sag );
        }
      }`
    );
    if (vertex === shader.vertexShader || fragment === shader.fragmentShader) return;
    shader.vertexShader = vertex;
    shader.fragmentShader = fragment;
  };
  material.customProgramCacheKey = () => 'hanging-cloth';
}
