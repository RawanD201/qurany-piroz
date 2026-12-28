// The Haram's pigeons: two loose flocks circling over the courtyard. Drawn and moved by the graphics
// card in one call, like the people walking (walkers.ts).

import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, MeshLambertMaterial, Sphere, Vector3 } from 'three';

const COUNT = 46;

/** A bird with its wings spread, flying towards −Z; `wing` is how far out along the wing a point is. */
function birdShape(): BufferGeometry {
  const v = [
    // Body: beak, back, belly, tail.
    [0, 0, -0.17, 0], [0.045, 0.02, -0.02, 0], [-0.045, 0.02, -0.02, 0], [0, -0.03, -0.02, 0], [0.05, 0, 0.2, 0], [-0.05, 0, 0.2, 0],
    // Wings.
    [0.04, 0.01, -0.07, 0], [0.04, 0.01, 0.06, 0], [0.2, 0.01, -0.1, 0.55], [0.2, 0.01, 0.05, 0.55], [0.36, 0.01, 0.02, 1],
    [-0.04, 0.01, -0.07, 0], [-0.04, 0.01, 0.06, 0], [-0.2, 0.01, -0.1, 0.55], [-0.2, 0.01, 0.05, 0.55], [-0.36, 0.01, 0.02, 1],
  ];
  const f = [0, 1, 2, 0, 3, 1, 0, 2, 3, 1, 4, 5, 1, 5, 2, 3, 5, 4, 6, 7, 8, 8, 7, 9, 8, 9, 10, 11, 13, 12, 13, 14, 12, 13, 15, 14];
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(v.flatMap(([x, y, z]) => [x, y, z])), 3));
  g.setAttribute('wing', new BufferAttribute(new Float32Array(v.map((p) => p[3])), 1));
  g.setIndex(f);
  g.computeVertexNormals();
  return g;
}

export interface Birds {
  group: Group;
  bounds: Sphere;
  animate(seconds: number): void;
  dispose(): void;
}

export function buildBirds(): Birds {
  const time = { value: 0 };
  const geometry = birdShape();
  const flight = new Float32Array(COUNT * 4);
  const middle = new Float32Array(COUNT * 4);
  let seed = 41;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < COUNT; i++) {
    const flock = i % 3 === 0 ? 1 : 0;
    // Radius, angle, turn a second, wing beat's start.
    flight.set([(flock ? 30 : 44) + rand() * 9, (flock ? 2.4 : 0) + rand() * 1.1, (flock ? -0.17 : 0.13) * (0.97 + rand() * 0.06), rand() * 6.28], i * 4);
    middle.set([flock ? 26 : -14, 25 + rand() * 7 + flock * 6, flock ? -20 : 12, 0.8 + rand() * 0.5], i * 4);
  }
  geometry.setAttribute('flight', new InstancedBufferAttribute(flight, 4));
  geometry.setAttribute('middle', new InstancedBufferAttribute(middle, 4));
  const material = new MeshLambertMaterial({ color: new Color('#6d7580'), side: DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.birdTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float birdTime;\nattribute float wing;\nattribute vec4 flight;\nattribute vec4 middle;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float birdAngle = flight.y + flight.z * birdTime;
        // They beat their wings for a while, then glide.
        float beat = sin( birdTime * 17.0 + flight.w ) * smoothstep( -0.3, 0.4, sin( birdTime * 0.55 + flight.w * 3.0 ) );
        transformed.y += wing * ( 0.05 + 0.2 * beat );
        transformed.x *= 1.0 - 0.12 * wing * abs( beat );
        transformed *= middle.w * 1.5;
        // Leaning into the turn, and facing along it.
        float lean = sign( flight.z ) * 0.32;
        transformed.xy = vec2( transformed.x * cos( lean ) - transformed.y * sin( lean ), transformed.x * sin( lean ) + transformed.y * cos( lean ) );
        transformed.xz *= sign( flight.z );
        transformed = vec3( transformed.x * cos( birdAngle ) + transformed.z * sin( birdAngle ), transformed.y, -transformed.x * sin( birdAngle ) + transformed.z * cos( birdAngle ) );
        float birdRadius = flight.x + 5.0 * sin( birdAngle * 2.0 + flight.w );
        transformed += vec3( middle.x + cos( birdAngle ) * birdRadius, middle.y + 1.6 * sin( birdAngle * 3.0 + flight.w ), middle.z - sin( birdAngle ) * birdRadius );`
      );
  };
  material.customProgramCacheKey = () => 'birds';
  const mesh = new InstancedMesh(geometry, material, COUNT);
  const bounds = new Sphere(new Vector3(0, 30, 0), 90);
  mesh.boundingSphere = bounds;
  const group = new Group();
  group.name = 'birds';
  group.add(mesh);
  return {
    group,
    bounds,
    animate(seconds: number) {
      time.value = seconds % 3600;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}
