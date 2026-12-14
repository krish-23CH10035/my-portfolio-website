"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { projects, type Project } from "../app/content";

const spacing = 7.7;
const firstBay = -5.3;
const renderModes: Record<Project["art"], number> = { wave: 0, sphere: 1, network: 2, terminal: 3, memory: 4 };

const signalVertex = `
  varying vec2 coords;
  void main() {
    coords = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const signalFragment = `
  uniform float time;
  uniform float mode;
  varying vec2 coords;

  float pointToLine(vec2 point, vec2 from, vec2 to) {
    vec2 d = to - from;
    return length(point - from - clamp(dot(point - from, d) / dot(d, d), 0.0, 1.0) * d);
  }

  float network(vec2 p, float phase) {
    float signal = 0.0;
    for (int i = 0; i < 8; i++) {
      float index = float(i);
      float angle = index * .7854 + sin(time * .65 + index) * .08 + phase;
      vec2 node = vec2(cos(angle) * .62, sin(angle) * .36);
      vec2 core = vec2(sin(time * .44) * .09, cos(time * .51) * .045);
      vec2 packet = mix(core, node, fract(time * (.3 + index * .026) + index * .157));
      signal += exp(-length(p - packet) * 115.0) * 1.8;
      signal += exp(-pointToLine(p, node, core) * 120.0) * .27;
      signal += exp(-length(p - node) * 57.0);
    }
    return signal;
  }

  void main() {
    vec2 uv = coords;
    vec2 p = (uv - .5) * vec2(1.75, 1.0);
    float lines = 0.0;
    if (mode < .5) {
      for (int i = 0; i < 15; i++) {
        float depth = (float(i) - 7.0) / 7.0;
        float wave = .13 * sin(p.x * 10.5 - time * 1.9 + depth * 1.6);
        wave += .041 * cos(p.x * 22.0 + time * 1.8);
        float y = depth * .19 + wave * exp(-abs(p.x) * 1.28);
        lines += exp(-abs(p.y - y) * 160.0) * (.37 + .44 * (1.0 - abs(depth)));
      }
    } else if (mode < 1.5) {
      float r = length(p);
      float a = atan(p.y, p.x);
      for (int i = 0; i < 12; i++) {
        float ring = float(i);
        float edge = .11 + ring * .016 + sin(a * 5.0 + ring * .43 - time * 1.45) * .044;
        lines += exp(-abs(r - edge) * 145.0) * (.48 + .44 * sin(a * 9.0 + ring * .63));
      }
    } else if (mode < 2.5) {
      lines = network(p, 0.0);
    } else if (mode < 3.5) {
      vec2 q = (uv - vec2(.16,.30)) * vec2(1.0, 1.8);
      float row = floor(q.y * 10.0);
      float col = floor(q.x * 95.0);
      float bits = step(.46, fract(sin(col * 31.13 + row * 19.76) * 44.67));
      float visible = step(col, mod(time * 43.0, 92.0) - row * 4.0);
      if (q.x > 0.0 && q.x < .64 && row >= 0.0 && row < 8.0) {
        lines = bits * visible * step(.28, fract(q.y * 10.0)) * step(.21, fract(q.x * 95.0));
      }
    } else {
      lines = network(p, time * .18) * .59;
      lines += exp(-abs(length(p) - (.14 + .025 * sin(time * 2.0))) * 117.0) * 1.05;
    }
    vec2 spacing = abs(fract(uv * vec2(20.0,12.0)) - .5);
    float grid = step(.478,max(spacing.x,spacing.y)) * .038;
    float glow = exp(-length(p * vec2(1.2,1.7)) * 3.35);
    float scan = .87 + .13 * sin(uv.y * 430.0);
    vec3 base = vec3(.071,.037,.020) + vec3(.16,.073,.032) * glow;
    vec3 result = base + (lines * scan + grid) * vec3(1.0,.48,.20);
    gl_FragColor = vec4(result,1.0);
  }
`;

type Position = [number, number, number];

function Block({ size, position, color, metalness = .25 }: { size: Position; position: Position; color: string; metalness?: number }) {
  return <mesh position={position} scale={size}>
    <boxGeometry />
    <meshStandardMaterial color={color} metalness={metalness} roughness={.54} />
  </mesh>;
}

function LightStrip({ size, position, color }: { size: Position; position: Position; color: string }) {
  return <mesh position={position} scale={size}>
    <boxGeometry />
    <meshBasicMaterial color={color} />
  </mesh>;
}

function Portal({ z, offset }: { z: number; offset: number }) {
  return <group position={[0, 0, z]}>
    {[-1, 1].map((side) => <group key={side}>
      <Block size={[.54, 4.7, .68]} position={[side * 4.12, 2.35, 0]} color="#3c3025" />
      <Block size={[.09, 4.3, .4]} position={[side * 3.84, 2.15, .13]} color="#9b572d" metalness={.66} />
      <LightStrip size={[.022, 3.55, .018]} position={[side * 3.77, 2.45, .36]} color={offset % 2 ? "#ec9b62" : "#ffe1b4"} />
      <LightStrip size={[.105, .022, spacing - .7]} position={[side * 3.59, .015, -spacing / 2]} color="#c17a4b" />
      <Block size={[.18, .078, spacing - .04]} position={[side * 3.8, .06, -spacing / 2]} color="#684731" />
    </group>)}
    <Block size={[8.78, .51, .67]} position={[0, 4.52, 0]} color="#483528" />
    <LightStrip size={[5.5, .032, .04]} position={[0, 4.24, .23]} color="#d9905d" />
  </group>;
}

function Exhibit({ index, art }: { index: number; art: Project["art"] }) {
  const side = index % 2 ? -1 : 1;
  const uniforms = useMemo(() => ({
    time: { value: 0 },
    mode: { value: renderModes[art] },
  }), [art]);
  useFrame(({ clock }) => { uniforms.time.value = clock.getElapsedTime(); });
  return <group position={[side * 2.51, 0, firstBay - index * spacing]} rotation={[0, -side * .48, 0]}>
    <Block size={[3.38, 2.04, .29]} position={[0, 2.1, -.11]} color="#171512" metalness={.54} />
    <Block size={[3.22, 1.88, .17]} position={[0, 2.1, .019]} color="#a66139" metalness={.56} />
    <mesh position={[0, 2.1, .116]}>
      <planeGeometry args={[3.07, 1.73]} />
      <shaderMaterial uniforms={uniforms} vertexShader={signalVertex} fragmentShader={signalFragment} toneMapped={false} />
    </mesh>
    <Block size={[2.46, .95, .54]} position={[0, .48, -.18]} color="#28231f" />
    <Block size={[3.53, .17, .81]} position={[0, 1.04, -.23]} color="#533d2d" metalness={.46} />
    <LightStrip size={[.32, .024, .03]} position={[-1.34, 1.151, .16]} color="#f2ac71" />
    <pointLight position={[0, 2.77, .53]} color="#e3a277" intensity={13} distance={6.7} decay={2} />
  </group>;
}

function CameraRide({ index, travel }: { index: number; travel?: RefObject<number> }) {
  const look = useRef(new THREE.Vector3(.55, 1.94, -9));
  useFrame(({ camera, pointer, size, clock }, delta) => {
    const position = travel?.current ?? index;
    const stop = Math.floor(position);
    const through = THREE.MathUtils.smoothstep(position - stop, .12, .86);
    const seat = stop + through;
    const firstSide = stop % 2 ? -1 : 1;
    const side = THREE.MathUtils.lerp(firstSide, -firstSide, through);
    const aspect = size.width / size.height;
    const narrow = aspect < 1;
    const fieldOfView = aspect < .52 ? 66 : 59;
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== fieldOfView) {
      camera.fov = fieldOfView;
      camera.updateProjectionMatrix();
    }
    const bay = firstBay - seat * spacing;
    const time = clock.getElapsedTime();
    const sway = Math.sin(time * .77) * .033;
    const damping = travel ? 5.3 : 2.38;
    const targetX = narrow ? side * .82 : -side * .24;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX + pointer.x * .19 + sway, damping, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, (narrow ? 1.33 : 1.83) + pointer.y * .075, damping, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, bay + (narrow ? 7.05 : 4.38), damping, delta);
    look.current.x = THREE.MathUtils.damp(look.current.x, side * (narrow ? 3.05 : .61) + pointer.x * .3, damping, delta);
    look.current.y = THREE.MathUtils.damp(look.current.y, narrow ? .89 : 1.97, damping, delta);
    look.current.z = THREE.MathUtils.damp(look.current.z, bay - 2.23, damping, delta);
    camera.lookAt(look.current);
  });
  return null;
}

export default function GalleryScene({ index, travel, active = true }: {
  index: number;
  travel?: RefObject<number>;
  active?: boolean;
}) {
  return <Canvas
    className="gallery-canvas"
    dpr={[1, 1.35]}
    frameloop={active ? "always" : "never"}
    camera={{ position: [0, 1.81, 4.8], fov: 59, near: .08, far: 56 }}
    gl={{ alpha: false, antialias: true, powerPreference: "low-power" }}
  >
    <color attach="background" args={["#17130f"]} />
    <fog attach="fog" args={["#1c1510", 6, 36]} />
    <ambientLight color="#d9bda5" intensity={.65} />
    <hemisphereLight args={["#dfb18b", "#30251d", 1.03]} />
    <pointLight position={[0, 3.52, 1.5]} color="#f4bd8b" intensity={25} decay={2} />
    <Block size={[9.2, .2, 50]} position={[0, -.12, -17.4]} color="#38312a" metalness={.21} />
    <Block size={[9.2, .24, 50]} position={[0, 4.76, -17.4]} color="#29221c" />
    <Block size={[.16, 4.7, 50]} position={[-4.57, 2.35, -17.4]} color="#3a3029" />
    <Block size={[.16, 4.7, 50]} position={[4.57, 2.35, -17.4]} color="#3a3029" />
    <Block size={[9.1, 4.7, .24]} position={[0, 2.35, -41.7]} color="#483526" />
    <LightStrip size={[.025, 3.8, .03]} position={[0, 2.31, -41.53]} color="#e4a271" />
    {Array.from({ length: 6 }, (_, i) => <Portal key={i} z={1.9 - i * spacing} offset={i} />)}
    {projects.map((project, i) => <Exhibit key={project.title} index={i} art={project.art} />)}
    <CameraRide index={index} travel={travel} />
  </Canvas>;
}
