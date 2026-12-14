"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const vertex = `
  uniform float time;
  varying float along;
  varying float lane;
  void main() {
    along = position.x;
    lane = position.y;
    float curve = sin(along * 2.6 - time * .85 + lane * 1.3);
    float fold = sin(along * 4.0 - time * .62);
    vec3 p = vec3(along * 3.4, along * 1.45 + curve * .8 + lane * .85, lane * .95 + fold * .38);
    p.y += sin(time * .8 + lane * 3.) * .12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = `
  uniform float time;
  varying float along;
  varying float lane;
  void main() {
    float edge = (1.0 - smoothstep(.63, 1.0, abs(along)));
    float flash = pow(.5 + .5 * sin(along * 8.0 - time * 2.5 + lane * 2.4), 7.0);
    vec3 color = mix(vec3(.55, .21, .082), vec3(1., .76, .48), flash);
    gl_FragColor = vec4(color, edge * (.15 + .65 * flash) * (1. - abs(lane) * .4));
  }
`;

function Filaments() {
  const group = useRef<THREE.Group>(null);
  const uniforms = useMemo(() => ({ time: { value: 0 } }), []);
  const positions = useMemo(() => {
    const result: number[] = [];
    const lanes = 47;
    const steps = 82;
    for (let line = 0; line < lanes; line++) {
      const lane = line / (lanes - 1) * 2 - 1;
      for (let step = 0; step < steps; step++) {
        result.push(step / steps * 2 - 1, lane, 0, (step + 1) / steps * 2 - 1, lane, 0);
      }
    }
    return new Float32Array(result);
  }, []);
  useFrame(({ clock, pointer }, delta) => {
    uniforms.time.value = clock.getElapsedTime();
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * .19, 2, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -.25 + pointer.y * .12, 2, delta);
  });
  return <group ref={group} rotation={[-.25, 0, .13]}>
    <lineSegments frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </lineSegments>
  </group>;
}

export default function Orbit({ active }: { active: boolean }) {
  return <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.4]} camera={{ position: [0, 0, 7.1], fov: 45 }}
    gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
    <Filaments />
  </Canvas>;
}
