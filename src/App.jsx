import { useRef, useMemo, useState, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Line, ScrollControls, useScroll, Html, SpotLight } from "@react-three/drei";
import * as THREE from "three";
import { AnimatePresence } from "framer-motion";

/* PARTICLE HELPERS */

function createParticleData(count) {
  const pos = new Float32Array(count * 3);
  const spd = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 60;     // Wider X spread
    pos[i * 3 + 1] = Math.random() * 30;         // Y from 0 (floor) up to 30 (sky)
    pos[i * 3 + 2] = (Math.random() - 0.5) * 40; // Deeper Z spread
    // Random fall speed between 0.5 and 2.5 units per second
    spd[i] = 0.5 + Math.random() * 2.0;
  }
  return { positions: pos, speeds: spd };
}

/* SECTION DATA */

const SECTIONS = [
  {
    name: "Home",
    icon: "🏠",
    tagline: "Welcome to DevlUp Labs",
    description: "Your command center for everything we build. Explore modules, discover content, and join the community.",
  },
  {
    name: "Timeline",
    icon: "📅",
    tagline: "Chronicle Your Journey",
    description: "Visualize your milestones and progress in an interactive, beautifully designed timeline experience.",
  },
  {
    name: "Videos",
    icon: "🎬",
    tagline: "Cinematic Storytelling",
    description: "Immersive video content crafted for maximum impact. High-quality production meets cutting-edge delivery.",
  },
  {
    name: "Podcast",
    icon: "🎙️",
    tagline: "Voices That Resonate",
    description: "Deep conversations and thought-provoking discussions. Listen to stories that shape perspectives.",
  },
  {
    name: "Blogs",
    icon: "✍️",
    tagline: "Words That Inspire",
    description: "In-depth articles and thought leadership pieces. Ideas distilled into eloquent, impactful narratives.",
  },
  {
    name: "Team",
    icon: "👥",
    tagline: "The Minds Behind the Vision",
    description: "A collective of passionate creators, engineers, and designers building the future together.",
  },
];

/* BUILDING BLOCK SHAPES */

const glowMat = (color) => ({ color, metalness: 0.1, roughness: 0.8, transparent: true });

function AnimatedBlock({ visible, children }) {
  const groupRef = useRef();
  const currentScale = useRef(0);

  useFrame((_, delta) => {
    const target = visible ? 1.8 : 0;
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, target, 1 - Math.exp(-4 * delta));
    if (groupRef.current) groupRef.current.scale.setScalar(currentScale.current);
  });

  return <group ref={groupRef} scale={0}>{children}</group>;
}

function HomeBlock() {
  return (
    <group position={[0, 0.45, 0]}>
      <mesh><boxGeometry args={[0.4, 0.35, 0.4]} /><meshPhysicalMaterial {...glowMat("#F43F5E")} /></mesh>
      <mesh position={[0, 0.27, 0]}><coneGeometry args={[0.35, 0.25, 4]} /><meshPhysicalMaterial {...glowMat("#FDA4AF")} /></mesh>
      <mesh position={[0, -0.08, 0.21]}><boxGeometry args={[0.1, 0.15, 0.02]} /><meshPhysicalMaterial {...glowMat("#e2e8f0")} /></mesh>
    </group>
  );
}

function TimelineBlock() {
  const steps = [
    { w: 0.5, h: 0.08, x: -0.15, y: 0.1 },
    { w: 0.4, h: 0.08, x: -0.05, y: 0.22 },
    { w: 0.3, h: 0.08, x: 0.05, y: 0.34 },
    { w: 0.2, h: 0.08, x: 0.15, y: 0.46 },
  ];
  return (
    <group position={[0, 0.15, 0]}>
      {steps.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, 0]}><boxGeometry args={[s.w, s.h, 0.35]} />
          <meshPhysicalMaterial {...glowMat(["#BE123C", "#E11D48", "#F43F5E", "#e2e8f0"][i])} /></mesh>
      ))}
      <mesh position={[0.15, 0.6, 0]}><cylinderGeometry args={[0.01, 0.01, 0.2, 8]} /><meshPhysicalMaterial {...glowMat("#e2e8f0")} /></mesh>
      <mesh position={[0.21, 0.63, 0]}><boxGeometry args={[0.1, 0.06, 0.01]} /><meshPhysicalMaterial {...glowMat("#F43F5E")} /></mesh>
    </group>
  );
}

function VideosBlock() {
  return (
    <group position={[0, 0.45, 0]}>
      <mesh><boxGeometry args={[0.55, 0.35, 0.04]} /><meshPhysicalMaterial {...glowMat("#2E1065")} /></mesh>
      <mesh position={[0, 0, -0.01]}><boxGeometry args={[0.6, 0.4, 0.02]} /><meshPhysicalMaterial {...glowMat("#8B5CF6")} /></mesh>
      <mesh position={[0, 0, 0.04]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.08, 0.14, 3]} /><meshPhysicalMaterial {...glowMat("#DDD6FE")} /></mesh>
    </group>
  );
}

function PodcastBlock() {
  return (
    <group position={[0, 0.25, 0]}>
      <mesh position={[0, 0.35, 0]}><sphereGeometry args={[0.12, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshPhysicalMaterial {...glowMat("#F59E0B")} /></mesh>
      <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.12, 0.12, 0.14, 32]} /><meshPhysicalMaterial {...glowMat("#FCD34D")} /></mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.025, 0.025, 0.3, 16]} /><meshPhysicalMaterial {...glowMat("#cbd5e1")} /></mesh>
      <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.15, 0.15, 0.03, 32]} /><meshPhysicalMaterial {...glowMat("#B45309")} /></mesh>
      {[0.16, 0.22, 0.28].map((r, i) => (
        <mesh key={i} position={[0, 0.33, 0]}><torusGeometry args={[r, 0.008, 8, 32, Math.PI]} />
          <meshPhysicalMaterial {...glowMat("#FDE68A")} opacity={0.5 - i * 0.12} /></mesh>
      ))}
    </group>
  );
}

function BlogsBlock() {
  return (
    <group position={[0, 0.3, 0]}>
      {[0, 0.06, 0.12].map((y, i) => (
        <mesh key={i} position={[0, y, -i * 0.03]}><boxGeometry args={[0.35, 0.04, 0.45]} />
          <meshPhysicalMaterial {...glowMat(["#e2e8f0", "#cbd5e1", "#94a3b8"][i])} opacity={0.85} /></mesh>
      ))}
      {[0.08, 0.02, -0.04, -0.1].map((z, i) => (
        <mesh key={`l-${i}`} position={[0, 0.15, z]}><boxGeometry args={[0.22 - i * 0.03, 0.008, 0.015]} />
          <meshPhysicalMaterial {...glowMat("#10B981")} /></mesh>
      ))}
      <mesh position={[0.22, 0.18, 0.05]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.012, 0.012, 0.25, 8]} />
        <meshPhysicalMaterial {...glowMat("#34D399")} /></mesh>
    </group>
  );
}

function TeamBlock() {
  const nodes = [
    { pos: [0, 0.55, 0], size: 0.09 },
    { pos: [-0.2, 0.35, 0.1], size: 0.07 },
    { pos: [0.2, 0.35, -0.1], size: 0.07 },
    { pos: [-0.12, 0.2, -0.15], size: 0.06 },
    { pos: [0.15, 0.2, 0.12], size: 0.06 },
  ];
  const cols = ["#D946EF", "#C084FC", "#E879F9", "#e2e8f0", "#A21CAF"];
  return (
    <group position={[0, 0.1, 0]}>
      {nodes.map((n, i) => (
        <group key={i}>
          <mesh position={n.pos}><sphereGeometry args={[n.size, 16, 16]} /><meshPhysicalMaterial {...glowMat(cols[i])} /></mesh>
          <mesh position={[n.pos[0], n.pos[1] - n.size - 0.04, n.pos[2]]}>
            <capsuleGeometry args={[n.size * 0.5, n.size * 0.6, 4, 8]} /><meshPhysicalMaterial {...glowMat(cols[i])} /></mesh>
        </group>
      ))}
      {[[0, 1], [0, 2], [1, 3], [2, 4], [1, 2], [3, 4]].map(([a, b], i) => (
        <Line key={`tl-${i}`} points={[nodes[a].pos, nodes[b].pos]} color="#D946EF" lineWidth={1} transparent opacity={0.4} />
      ))}
    </group>
  );
}

const BLOCK_COMPONENTS = [HomeBlock, TimelineBlock, VideosBlock, PodcastBlock, BlogsBlock, TeamBlock];

/* CORE 3D COMPONENTS */

function FloatingDisc({ position, color, scale = 1, isFocused, onClick, softness = 2.0 }) {
  const meshRef = useRef();
  const caseMatRef = useRef();
  const beamMatRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {

    const tCaseOp = isFocused ? 1.2 : 0.4;
    const tBeamOp = isFocused ? 0.8 : (hovered ? 0.15 : 0);

    if (caseMatRef.current) {
      // animate global opacity and time for holographic beams
      caseMatRef.current.uniforms.uGlobalOpacity.value = THREE.MathUtils.lerp(
        caseMatRef.current.uniforms.uGlobalOpacity.value,
        tCaseOp,
        1 - Math.exp(-4 * delta)
      );
      caseMatRef.current.uniforms.uTime.value += delta;
      // map component prop `softness` into shader beam softness
      if (caseMatRef.current.uniforms.uBeamSoftness) caseMatRef.current.uniforms.uBeamSoftness.value = softness;
    }
    if (beamMatRef.current) {
      beamMatRef.current.opacity = THREE.MathUtils.lerp(
        beamMatRef.current.opacity,
        tBeamOp,
        1 - Math.exp(-4 * delta)
      );
    }
  });

  return (
    <group
      ref={meshRef}
      position={position}
      scale={hovered ? scale * 1.05 : scale}
      onClick={onClick}
      onPointerOver={() => { setHovered(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = "default"; }}
    >
      <SpotLight
        color={color || "#00D2FF"}
        distance={15}
        angle={0.6}
        attenuation={4}
        anglePower={5}
        intensity={isFocused ? 20 : 0}
        opacity={isFocused ? 0.8 : 0}
        position={[0, 6, 0]}
        penumbra={1}
      />
      
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.4, 64]} />
        <meshStandardMaterial
          color="#050814"
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>

      
      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.45, 0.03, 16, 64]} />
        <meshBasicMaterial color="#FF004D" />
      </mesh>

      
      <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.45, 0.03, 16, 64]} />
        <meshBasicMaterial color="#FF004D" />
      </mesh>

      
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.48, 1.48, 0.42, 64, 1, true]} />
        <meshBasicMaterial
          color="#FF0080"
          transparent
          opacity={0.25}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 4.0, 64, 1, true]} />
        <meshBasicMaterial color="#1b0223ff" />
        <shaderMaterial
          ref={caseMatRef}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          uniforms={{
            uTime: { value: 0 },
            uColorInner: { value: new THREE.Color('#FF0080') },
            uColorOuter: { value: new THREE.Color('#00E5FF') },
            uGlobalOpacity: { value: 1.2 },
            uBeamCount: { value: 2500 },
            uBeamSoftness: { value: 5},
            uHeight: { value: 1.0 },
            uRadius: { value: 1.45 },
            uNoiseScale: { value: 2.5 },
            uNoiseSpeed: { value: 0.6 },
            uRotation: { value: 0 }
          }}
          vertexShader={
            `varying vec2 vUv;
             varying vec3 vPosition;
             void main() {
               vUv = uv;
               vPosition = position;
               gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
             }`
          }
          fragmentShader={
            `
            precision mediump float;
            varying vec2 vUv;
            varying vec3 vPosition;

            uniform float uTime;
            uniform vec3 uColorInner;
            uniform vec3 uColorOuter;
            uniform float uGlobalOpacity;
            uniform float uBeamCount;
            uniform float uBeamSoftness;
            uniform float uHeight;
            uniform float uRadius;
            uniform float uNoiseScale;
            uniform float uNoiseSpeed;
            uniform float uRotation;

            // cheap hash
            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123);
            }

            // simple noise
            float noise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              float a = hash(i);
              float b = hash(i + vec2(1.0, 0.0));
              float c = hash(i + vec2(0.0, 1.0));
              float d = hash(i + vec2(1.0, 1.0));
              vec2 u = f * f * (3.0 - 2.0 * f);
              return mix(a, b, u.x) + (c - a)*u.y*(1.0 - u.x) + (d - b)*u.x*u.y;
            }

            void main() {
              // vUv.x maps around circumference (0..1), vUv.y maps height (0..1)
              float theta = vUv.x * 6.28318530718 + uRotation; // angle
              float y = vUv.y; // 0..1

              // sample noise to offset beam centers and animate
              float n = noise(vec2(theta * uNoiseScale, y * uNoiseScale) + vec2(uTime * uNoiseSpeed));
              float phase = (n - 0.5) * 2.0;

              // beam pattern using cosine lobes repeated around circle
              float p = theta * uBeamCount + phase * 1.2;
              float lob = max(0.0, cos(p));
              float beam = pow(lob, 1.0 + uBeamSoftness * 2.0);

              // vertical falloff (strong near bottom)
              float vfall = pow(1.0 - smoothstep(0.0, uHeight, y * uHeight), uBeamSoftness);

              // radial halo: small modulation using position x/z distance from ideal radius
              float radial = 1.0 - abs(length(vec2(vPosition.x, vPosition.z)) - uRadius) / (uRadius * 0.6);
              radial = clamp(radial, 0.0, 1.0);

              float intensity = beam * vfall * radial;

              // add a broad ambient glow driven by noise for shimmer
              float shimmer = noise(vec2(theta * 1.5, uTime * 0.5)) * 0.25;
              intensity += shimmer * 0.35;

              vec3 col = mix(uColorInner, uColorOuter, clamp(beam * 2.0, 0.0, 1.0));
              vec3 outCol = col * intensity * uGlobalOpacity * 1.6;

              gl_FragColor = vec4(outCol, clamp(intensity * uGlobalOpacity, 0.0, 1.0));
            }
          `
          }
        />
      </mesh>


      
      <mesh position={[0, 0.201, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 1.45, 64]} />
        <meshBasicMaterial
          color="#110114ff"
          transparent
          opacity={0.2}
        />
      </mesh>

      
      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.45, 64]} />
        <meshBasicMaterial
          color="#050814"
        />
      </mesh>

      
      {[0.4, 0.65, 0.9].map((r, i) => (
        <mesh key={i} position={[0, 0.202, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.02, 64]} />
          <meshBasicMaterial
            color="#20010aff"
            transparent
            opacity={0.15 + (i * 0.15)}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      
      <mesh position={[0, 0.205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.15, 32]} />
        <meshBasicMaterial
          transparent
          opacity={1.0}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      
      <mesh position={[0, 0.203, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 32]} />
        <meshBasicMaterial
          color="#00E5FF"
          transparent
          opacity={hovered ? 0.8 : 0.6}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

const HOME_POS = new THREE.Vector3(0, 3, 10);
const HOME_LOOKAT = new THREE.Vector3(0, 0, 0);

function CameraAnimator({ focusedIndex }) {
  const { camera, scene } = useThree();
  const targetPos = useRef(new THREE.Vector3());
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const targetLookAt = useRef(new THREE.Vector3());
  const outDir = useRef(new THREE.Vector3());
  const damping = 2.5;

  // Save the camera position before focusing so we can return to it exactly
  const savedPos = useRef(new THREE.Vector3(0, 3, 10));
  const savedLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const isAnimatingBack = useRef(false);
  const prevFocused = useRef(null);

  const worldTarget = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const targetSet = focusedIndex !== null;

    // Detect clicking a disc
    if (targetSet && prevFocused.current === null) {
      savedPos.current.copy(camera.position);
      savedLookAt.current.set(0, 0, 0);
      currentLookAt.current.set(0, 0, 0);
      isAnimatingBack.current = false;
    }

    // Detect closing the disc
    if (!targetSet && prevFocused.current !== null) {
      isAnimatingBack.current = true;
    }
    prevFocused.current = focusedIndex;

    const lerpFactor = 1 - Math.exp(-damping * delta);

    if (targetSet) {
      // Animate TO disc: safely compute real world position even if parent is rotating
      const discObj = scene.getObjectByName(`disc-${focusedIndex}`);
      if (!discObj) return;
      discObj.getWorldPosition(worldTarget.current);

      outDir.current.set(worldTarget.current.x, 0, worldTarget.current.z).normalize();
      const hDist = 5;
      const vDist = hDist * Math.tan(THREE.MathUtils.degToRad(25));

      targetPos.current.set(
        worldTarget.current.x + outDir.current.x * hDist,
        worldTarget.current.y + vDist,
        worldTarget.current.z + outDir.current.z * hDist
      );
      targetLookAt.current.set(worldTarget.current.x, worldTarget.current.y + 0.4, worldTarget.current.z);

      camera.position.lerp(targetPos.current, lerpFactor);
      currentLookAt.current.lerp(targetLookAt.current, lerpFactor);
      camera.lookAt(currentLookAt.current);
    } else if (isAnimatingBack.current) {
      // Animate BACK to saved position
      camera.position.lerp(savedPos.current, lerpFactor);
      currentLookAt.current.lerp(savedLookAt.current, lerpFactor);
      camera.lookAt(currentLookAt.current);

      if (camera.position.distanceTo(savedPos.current) < 0.05) {
        isAnimatingBack.current = false;
      }
    }
  });

  return null;
}

function ParallaxRig({ children, enabled }) {
  const groupRef = useRef();
  const { pointer } = useThree();

  useFrame(() => {
    if (groupRef.current && enabled) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, pointer.x * 0.15, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -pointer.y * 0.1, 0.05);
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

function FallingGlowField({ count = 600 }) {
  const points = useRef();

  // Create random initial positions and falling speeds
  const { positions, speeds } = useMemo(() => createParticleData(count), [count]);

  useFrame((_, delta) => {
    if (!points.current) return;
    const arr = points.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      // Move particle down
      arr[i * 3 + 1] -= speeds[i] * delta;

      // Add a slight wavy horizontal drift as it falls
      arr[i * 3] += Math.sin(arr[i * 3 + 1] * 0.5 + i) * 0.01;

      // If it hits the floor (y <= 0), reset it back to the top of the scene
      if (arr[i * 3 + 1] < 0) {
        arr[i * 3 + 1] = 30 + Math.random() * 5;     // Respawn high in the sky
        arr[i * 3] = (Math.random() - 0.5) * 60;     // New random X
        arr[i * 3 + 2] = (Math.random() - 0.5) * 40; // New random Z
      }
    }
    points.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        color="#a7f3d0" // Glowing cyan/green tint matching aurora
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/* PENGUIN */

function PenguinModel() {
  return (
    <group>
      
      <mesh position={[0, 0.22, 0]}>
        <capsuleGeometry args={[0.1, 0.16, 8, 16]} />
        <meshPhysicalMaterial
          color="#0c1a3a" metalness={0.5} roughness={0.25}
          clearcoat={1} clearcoatRoughness={0.05}
        />
      </mesh>

      
      <mesh position={[0, 0.2, 0.06]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshPhysicalMaterial
          color="#f0f4f8" metalness={0.2} roughness={0.3}
          clearcoat={0.8}
        />
      </mesh>

      
      <mesh position={[0, 0.4, 0]}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshPhysicalMaterial
          color="#0c1a3a" metalness={0.5} roughness={0.25}
          clearcoat={1} clearcoatRoughness={0.05}
        />
      </mesh>

      
      <mesh position={[0, 0.39, 0.055]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshPhysicalMaterial color="#f0f4f8" metalness={0.15} roughness={0.3} />
      </mesh>

      
      {[-0.03, 0.03].map((x, i) => (
        <group key={`eye-${i}`}>
          <mesh position={[x, 0.42, 0.07]}>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[x + 0.005, 0.425, 0.085]}>
            <sphereGeometry args={[0.006, 8, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}

      
      <mesh position={[0, 0.385, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.018, 0.05, 8]} />
        <meshPhysicalMaterial
          color="#b0bec5" metalness={0.85} roughness={0.1}
          clearcoat={1}
        />
      </mesh>

      
      <mesh position={[-0.12, 0.24, 0]} rotation={[0, 0, 0.35]}>
        <capsuleGeometry args={[0.025, 0.1, 4, 8]} />
        <meshPhysicalMaterial
          color="#155e75" metalness={0.5} roughness={0.2}
          clearcoat={1} emissive="#0e7490" emissiveIntensity={0.15}
        />
      </mesh>

      
      <mesh position={[0.12, 0.24, 0]} rotation={[0, 0, -0.35]}>
        <capsuleGeometry args={[0.025, 0.1, 4, 8]} />
        <meshPhysicalMaterial
          color="#155e75" metalness={0.5} roughness={0.2}
          clearcoat={1} emissive="#0e7490" emissiveIntensity={0.15}
        />
      </mesh>

      
      {[-0.04, 0.04].map((x, i) => (
        <mesh key={`foot-${i}`} position={[x, 0.05, 0.04]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[0.05, 0.02, 0.07]} />
          <meshPhysicalMaterial
            color="#e67e22" metalness={0.4} roughness={0.35}
            clearcoat={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

function HoppingPenguin({ focusedIndex, discData }) {
  const groupRef = useRef();
  const currentDisc = useRef(0);
  const nextDisc = useRef(1);
  const hopProgress = useRef(0);
  const currentScale = useRef(0);

  // Hop timing
  const freeHopDuration = 1.8;
  const tourHopDuration = 1.2;   // faster hops during tour
  const pauseDuration = 0.9;
  const tourPauseDuration = 0.3;
  const freeGravity = 5.0;
  const tourGravity = 2.0;       // much lower gravity → flatter arc in tour
  const maxY = 3.5;              // cap max height so it never leaves the screen
  const smoothRotY = useRef(0);
  const phase = useRef('pause'); // 'pause' | 'hop'
  const phaseTimer = useRef(0);

  // Tour mode state
  const mode = useRef('free');        // 'free' | 'tour' | 'done'
  const tourRoute = useRef([]);       // ordered list of disc indices to hop TO
  const tourStep = useRef(0);         // which hop we're on (0-indexed)
  const prevFocused = useRef(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // --- Detect focusedIndex changes ---
    if (focusedIndex !== prevFocused.current) {
      if (focusedIndex !== null && prevFocused.current === null) {
        // Disc was clicked → build tour of the other 4 discs
        const otherDiscs = [0, 1, 2, 3, 4, 5].filter(i => i !== focusedIndex);
        // Sort in circular order starting from nearest to current position
        const curPos = currentDisc.current;
        let startIdx = otherDiscs.indexOf(curPos);
        if (startIdx === -1) startIdx = 0;
        // Build route: the penguin will HOP to each of these in order
        const ordered = [...otherDiscs.slice(startIdx), ...otherDiscs.slice(0, startIdx)];

        tourRoute.current = ordered;
        tourStep.current = 0;
        mode.current = 'tour';
        // Don't teleport — keep penguin where it is and start first hop immediately
        nextDisc.current = ordered[0];
        phase.current = 'hop';
        phaseTimer.current = 0;
        hopProgress.current = 0;
      } else if (focusedIndex === null && prevFocused.current !== null) {
        // Unfocused → back to free roaming
        mode.current = 'free';
        phase.current = 'pause';
        phaseTimer.current = 0;
      }
      prevFocused.current = focusedIndex;
    }

    // --- Scale: visible in 'free' and 'tour', hidden in 'done' ---
    const shouldShow = mode.current === 'free' || mode.current === 'tour';
    const targetScale = shouldShow ? 0.9 : 0;
    currentScale.current = THREE.MathUtils.lerp(
      currentScale.current, targetScale, 1 - Math.exp(-3.5 * delta)
    );
    groupRef.current.scale.setScalar(currentScale.current);
    if (currentScale.current < 0.01) return;

    phaseTimer.current += delta;
    const t = state.clock.getElapsedTime();
    const isTour = mode.current === 'tour';
    const currentPause = isTour ? tourPauseDuration : pauseDuration;
    const hopDur = isTour ? tourHopDuration : freeHopDuration;
    const g = isTour ? tourGravity : freeGravity;

    if (phase.current === 'pause') {
      const disc = discData[currentDisc.current];
      groupRef.current.position.set(
        disc.position[0],
        disc.position[1] + 0.12,
        disc.position[2]
      );

      const angleToCenter = Math.atan2(-disc.position[0], -disc.position[2]);
      smoothRotY.current = THREE.MathUtils.lerp(smoothRotY.current, angleToCenter, 1 - Math.exp(-4 * delta));
      groupRef.current.rotation.y = smoothRotY.current;

      groupRef.current.rotation.x = Math.sin(t * 2.5) * 0.03;
      groupRef.current.rotation.z = Math.sin(t * 3) * 0.04;

      if (phaseTimer.current >= currentPause) {
        if (isTour) {
          // Advance to next hop in the tour
          tourStep.current += 1;
          if (tourStep.current >= tourRoute.current.length) {
            // Tour complete → fade out
            mode.current = 'done';
            return;
          }
          nextDisc.current = tourRoute.current[tourStep.current];
        } else {
          nextDisc.current = (currentDisc.current + 1) % discData.length;
        }
        phase.current = 'hop';
        phaseTimer.current = 0;
        hopProgress.current = 0;
      }
    } else {
      // Hopping — PROJECTILE MOTION
      hopProgress.current = Math.min(phaseTimer.current / hopDur, 1);
      const p = hopProgress.current;
      const tSec = p * hopDur;

      const from = discData[currentDisc.current];
      const to = discData[nextDisc.current];

      // Horizontal: constant velocity
      const x = THREE.MathUtils.lerp(from.position[0], to.position[0], p);
      const z = THREE.MathUtils.lerp(from.position[2], to.position[2], p);

      // Vertical: projectile motion y = y0 + v0*t − ½g*t²
      const y0 = from.position[1] + 0.12;
      const yEnd = to.position[1] + 0.12;
      const T = hopDur;
      const v0 = (yEnd - y0 + 0.5 * g * T * T) / T;
      const yRaw = y0 + v0 * tSec - 0.5 * g * tSec * tSec;
      const y = Math.min(yRaw, maxY); // clamp so arc stays on screen

      groupRef.current.position.set(x, y, z);

      const angleOfTravel = Math.atan2(
        to.position[0] - from.position[0],
        to.position[2] - from.position[2]
      );
      smoothRotY.current = THREE.MathUtils.lerp(smoothRotY.current, angleOfTravel, 1 - Math.exp(-6 * delta));
      groupRef.current.rotation.y = smoothRotY.current;

      const vy = v0 - g * tSec;
      const tiltAngle = Math.atan2(-vy, 3.0) * 0.6;
      groupRef.current.rotation.x = tiltAngle;
      groupRef.current.rotation.z = Math.sin(p * Math.PI * 2) * 0.04;

      if (p >= 1) {
        currentDisc.current = nextDisc.current;
        phase.current = 'pause';
        phaseTimer.current = 0;
      }
    }
  });

  return (
    <group ref={groupRef} scale={0}>
      <PenguinModel />
    </group>
  );
}

/* ABOUT-US COMPONENTS */

function AboutRings({ progress = 0 }) {
  const groupRef = useRef();
  const matsRef = useRef([]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // subtle rotation and scale in
    groupRef.current.rotation.y += 0.02 * delta;
    const targetScale = 0.6 + progress * 1.4;
    const cur = groupRef.current.scale.x;
    const next = THREE.MathUtils.lerp(cur, targetScale, 1 - Math.exp(-6 * delta));
    groupRef.current.scale.setScalar(next);

    // fade materials
    matsRef.current.forEach((m) => {
      if (!m) return;
      m.opacity = THREE.MathUtils.lerp(m.opacity ?? 0, progress * 0.85, 1 - Math.exp(-6 * delta));
    });
  });

  const ringColors = ["#FF0080", "#8B5CF6", "#00E5FF"];

  return (
    <group ref={groupRef} position={[0, 1.2, 0]}>
      {ringColors.map((c, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, i * 0.02, 0]}>
          <ringGeometry args={[0.8 + i * 0.4, 0.9 + i * 0.4, 128]} />
          <meshBasicMaterial
            ref={(el) => (matsRef.current[i] = el)}
            color={c}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Center badge / title disc */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.06} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}

function GeoNetwork({ progress = 0, count = 18 }) {
  const groupRef = useRef();
  const nodes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = 1.2 + Math.random() * 2.2;
      arr.push([Math.cos(angle) * r * (0.6 + Math.random() * 0.6), (Math.random() - 0.5) * 0.6, Math.sin(angle) * r * (0.6 + Math.random() * 0.6)]);
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // rise a bit and fade in
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, -1.2 + progress * 2.2, 1 - Math.exp(-4 * delta));
    groupRef.current.rotation.y += 0.01 * delta;
  });

  // build line connections (nearest-neighbor style)
  const connections = useMemo(() => {
    const conns = [];
    for (let i = 0; i < nodes.length; i++) {
      // connect to two nearest
      const dists = nodes.map((p, j) => ({ j, d: (p[0] - nodes[i][0]) ** 2 + (p[1] - nodes[i][1]) ** 2 + (p[2] - nodes[i][2]) ** 2 }));
      dists.sort((a, b) => a.d - b.d);
      conns.push([i, dists[1].j]);
      conns.push([i, dists[2].j]);
    }
    return conns;
  }, [nodes]);

  return (
    <group ref={groupRef} position={[0, -1.2, 0]}>
      {nodes.map((p, i) => (
        <mesh key={`n-${i}`} position={p}>
          <sphereGeometry args={[0.04 + (i % 3) * 0.01, 8, 8]} />
          <meshBasicMaterial color={i % 2 ? '#C084FC' : '#00E5FF'} transparent opacity={0.0 + progress * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}

      {connections.map((c, i) => (
        <Line key={`ln-${i}`} points={[nodes[c[0]], nodes[c[1]]]} color="#A78BFA" lineWidth={1} transparent opacity={0.0 + progress * 0.7} />
      ))}
    </group>
  );
}


/* SCENE */

function AuroraBackground() {
  const meshRef = useRef();

  const shader = useMemo(() => ({
    uniforms: {
      time: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec2 vUv;

      // Simple hash for stars
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec2 uv = vUv;
        float t = time * 0.15;

        // ── Deep navy sky background ──
        vec3 skyDark  = vec3(0.02, 0.04, 0.12);
        vec3 skyMid   = vec3(0.04, 0.08, 0.22);
        vec3 sky = mix(skyDark, skyMid, uv.y);

        // ── Stars ──
        float starField = 0.0;
        for (float i = 1.0; i <= 3.0; i += 1.0) {
          vec2 grid = floor(uv * 120.0 * i);
          float h = hash(grid + i * 17.0);
          if (h > 0.985) {
            float twinkle = sin(time * 2.0 + h * 100.0) * 0.5 + 0.5;
            starField += twinkle * smoothstep(0.985, 1.0, h);
          }
        }
        sky += vec3(0.7, 0.8, 1.0) * starField * 0.6;

        // ── Aurora rays radiating upward ──
        // Remap X so center = 0
        float cx = uv.x - 0.5;

        // Multiple curtain layers with different speeds and frequencies
        float ray1 = sin(cx * 12.0 + t * 1.5 + sin(cx * 5.0 + t) * 2.0) * 0.5 + 0.5;
        float ray2 = sin(cx * 18.0 - t * 1.2 + cos(cx * 8.0 - t * 0.7) * 1.5) * 0.5 + 0.5;
        float ray3 = sin(cx * 7.0 + t * 0.8 + sin(cx * 3.0 + t * 1.3) * 3.0) * 0.5 + 0.5;
        float ray4 = sin(cx * 25.0 - t * 2.0) * 0.5 + 0.5;

        float rays = ray1 * 0.4 + ray2 * 0.3 + ray3 * 0.2 + ray4 * 0.1;

        // Vertical fade: aurora strongest near bottom, fading upward
        float vFade = smoothstep(0.0, 0.15, uv.y) * smoothstep(0.95, 0.3, uv.y);

        // Horizontal fade: slightly dimmer at edges
        float hFade = smoothstep(0.0, 0.2, uv.x) * smoothstep(1.0, 0.8, uv.x);

        float aurora = rays * vFade * hFade;

        // ── Aurora colors: red → blue → deep purple ──
        vec3 redBright   = vec3(1.0, 0.15, 0.3);
        vec3 blueGlow    = vec3(0.2, 0.3, 1.0);
        vec3 purpleDeep  = vec3(0.4, 0.1, 0.8);

        // Mix colors based on vertical position 
        vec3 auroraColor = mix(redBright, blueGlow, uv.y * 1.5);
        auroraColor = mix(auroraColor, purpleDeep, uv.y * uv.y);

        // Brighten the core of rays
        float coreBrightness = pow(rays, 2.0) * vFade * 0.6;
        auroraColor += vec3(0.3, 0.9, 0.5) * coreBrightness;

        // ── Final composite ──
        vec3 finalColor = sky + auroraColor * aurora * 1.5;

        // Overall alpha
        float alpha = max(aurora * 0.9, starField * 0.3);
        alpha = max(alpha, length(sky - skyDark) * 0.5);

        gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 1.0));
      }
    `
  }), []);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.time.value = clock.getElapsedTime();
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 12, -18]} rotation={[0.15, 0, 0]}>
      <cylinderGeometry args={[40, 40, 22, 64, 1, true, -Math.PI / 1.5, Math.PI * 1.33]} />
      <shaderMaterial
        attach="material"
        args={[shader]}
        transparent={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function FlowingGrid() {
  const meshRef = useRef();
  const scroll = useScroll();
  const count = 40;
  const size = 65 / count;

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const hoveredIdRef = useRef(null);

  const [showAbout, setShowAbout] = useState(false);
  const [aboutOpacity, setAboutOpacity] = useState(0);
  const aboutAnim = useRef(0);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const time = _.clock.elapsedTime;
    const offset = scroll ? scroll.offset : 0;

    // Auto-close if the user scrolls back up
    if (showAbout && offset <= 0.15) {
      setShowAbout(false);
    }

    const activation = THREE.MathUtils.smoothstep(offset, 0.15, 0.5);

    // Animate the "About Us" open/close transition
    const newAboutAnim = THREE.MathUtils.lerp(
      aboutAnim.current,
      showAbout ? 1 : 0,
      1 - Math.exp(-4 * delta)
    );
    aboutAnim.current = newAboutAnim;
    setAboutOpacity(newAboutAnim);

    const hoveredId = hoveredIdRef.current;
    let i = 0;
    for (let x = 0; x < count; x++) {
      for (let z = 0; z < count; z++) {
        // Random hash for this cell
        const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;

        const posX = (x - count / 2) * size + size / 2;
        const posZ = (z - count / 2) * size + size / 2;

        const distFromCenter = Math.sqrt(posX * posX + posZ * posZ);
        const edgeFade = Math.max(0, 1.0 - distFromCenter / 30.0);

        // Calculate proximity to hover
        const hoverIntensity = hoveredId === i && !showAbout ? 1.0 : 0.0;

        // Smoothly reduce grid activity to a flat plane when 'showAbout' is true
        const currentActivation = activation * (1 - aboutAnim.current);

        const heightAnim = Math.sin(time * (1.0 + h * 2.0) + h * 10.0) * 0.5 + 0.5;

        let blockHeight = 0.03 + (heightAnim * h * 4.0 * currentActivation * edgeFade);
        let targetX = posX;
        let targetY = blockHeight / 2;
        let targetZ = posZ;
        let scaleX = size * 0.9;
        let scaleY = blockHeight;
        let scaleZ = size * 0.9;
        let rotX = 0;

        // Is this block part of the 8 blocks forming the screen? (Row behind center)
        const isScreenBlock = (x >= 16 && x <= 23 && z === 23);

        if (aboutAnim.current > 0.001) {
          if (isScreenBlock) {
            // Re-arrange into a solid, seamless wall
            scaleX = THREE.MathUtils.lerp(scaleX, size * 1.01, aboutAnim.current); // slightly overlap to remove gaps
            scaleY = THREE.MathUtils.lerp(scaleY, 4.5, aboutAnim.current); // raised screen height

            targetY = THREE.MathUtils.lerp(targetY, 4.5 / 2, aboutAnim.current); // shift Y up so it doesn't sink 
          }
        }

        dummy.rotation.set(rotX, 0, 0);
        dummy.position.set(targetX, targetY, targetZ);
        dummy.scale.set(scaleX, scaleY, scaleZ);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);

        // Update colors based on hover or 'About' state
        if (isScreenBlock && aboutAnim.current > 0.1) {
          color.set("#050814").lerp(new THREE.Color("#FF004D"), aboutAnim.current * 0.8); // Screens brilliantly glow crimson
        } else if (hoverIntensity > 0) {
          color.set("#050814").lerp(new THREE.Color("#FF004D"), hoverIntensity + 0.2);
        } else {
          color.set("#050814");
        }
        meshRef.current.setColorAt(i, color);

        i++;
      }
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh
  ref={meshRef}
  args={[null, null, count * count]}
  castShadow
  receiveShadow
  position={[0, -0.1, 0]}
  onPointerMove={(e) => {
    e.stopPropagation();
    if (scroll && scroll.offset > 0.15) hoveredIdRef.current = e.instanceId;
  }}
  onPointerOut={() => { hoveredIdRef.current = null; }}
  onClick={(e) => {
    e.stopPropagation();
    if (scroll && scroll.offset > 0.15) {
      setShowAbout(!showAbout);
    }
  }}
>
  <boxGeometry args={[1, 1, 1]} />

  <meshStandardMaterial
    color="#000000"
    metalness={0}
    roughness={1}
  />

</instancedMesh>

      {/* About Us UI overlay bound to the world position in front of screen */}
      {showAbout && (
        <Html position={[0, 2.5, 5.4]} transform center opacity={aboutOpacity} scale={0.7}>
          <div
            className="w-[850px] p-10 text-left bg-black/60 backdrop-blur-3xl border border-cyan-500/50 rounded-3xl shadow-[0_0_60px_-15px_rgba(0,229,255,0.4)] relative overflow-hidden"
            style={{ opacity: aboutOpacity }}
          >
            {/* Cool background glow effect inside the panel */}
            <div className="absolute top-[-50%] left-[-10%] w-[120%] h-[120%] bg-cyan-500/10 blur-[100px] pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-6">
              <div className="inline-block px-4 py-1.5 rounded-full border border-cyan-400/30 bg-cyan-900/30 text-cyan-300 text-sm font-bold tracking-widest uppercase w-max mb-1">
                Who We Are
              </div>

              <h1 className="text-6xl font-black bg-clip-text text-transparent bg-gradient-to-br from-white via-cyan-200 to-blue-600 tracking-tight leading-none drop-shadow-lg">
                DevlUp Labs.
              </h1>

              <p className="text-slate-300 text-xl font-light leading-relaxed max-w-2xl mt-2 drop-shadow-md">
                We are a collective of visionaries, engineers, and creatives dedicated to pushing the boundaries of web technology. We don't just build software — we craft immersive digital realities.
              </p>

              <div className="grid grid-cols-3 gap-6 mt-6">
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-inner">
                  <div className="text-cyan-400 text-4xl font-black mb-1 drop-shadow-[0_0_10px_rgba(0,229,255,0.8)]">50+</div>
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-widest">Projects Shipped</div>
                </div>
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-inner">
                  <div className="text-cyan-400 text-4xl font-black mb-1 drop-shadow-[0_0_10px_rgba(0,229,255,0.8)]">3D</div>
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-widest">Web Experiences</div>
                </div>
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-inner">
                  <div className="text-cyan-400 text-4xl font-black mb-1 drop-shadow-[0_0_10px_rgba(0,229,255,0.8)]">100%</div>
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-widest">Innovation</div>
                </div>
              </div>

              <div className="flex justify-end mt-4">
                <button
                  className="px-8 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold tracking-wider hover:scale-105 hover:shadow-[0_0_30px_rgba(0,229,255,0.6)] transition-all duration-300 flex items-center gap-3 border border-cyan-300/50"
                  onClick={() => setShowAbout(false)}
                >
                  Return to Grid
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                </button>
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

const X_RADIUS = 6.5;
const Z_RADIUS = 6.5;
const DISC_DATA = [0, 1, 2, 3, 4, 5].map((i) => {
  const angle = (i * Math.PI * 2) / 6; // 0°, 60°, 120°, 180°, 240°, 300°
  return {
    position: [
      Math.sin(angle) * X_RADIUS,
      1.2, // Raised to match the new ring height (was 0.6 when ring was 0.2)
      Math.cos(angle) * Z_RADIUS,
    ],
    color: ["#F43F5E", "#E11D48", "#8B5CF6", "#F59E0B", "#10B981", "#D946EF"][i],
    speed: [0.8, 1.1, 0.6, 0.9, 1.3, 0.7][i],
    rotSpeed: [1.2, 0.8, 1.5, 1.0, 0.7, 1.3][i],
    scale: [1.15, 1.1, 0.9, 0.9, 1.1, 1.0][i],
  };
});

function Scene({ focusedIndex, setFocusedIndex }) {
  const ringGroupRef = useRef();
  const { gl } = useThree();
  const isDragging = useRef(false);
  const previousX = useRef(0);
  const targetRotationY = useRef(0);
  const scroll = useScroll();



  // Custom drag logic to rotate ONLY the ring instead of moving the camera
  useEffect(() => {
    const canvas = gl.domElement;
    const onPointerDown = (e) => {
      if (e.button !== 2 || focusedIndex !== null) return; // Only allow right-click (button 2)
      isDragging.current = true;
      previousX.current = e.clientX;
    };
    const onPointerMove = (e) => {
      if (isDragging.current && focusedIndex === null) {
        const deltaX = e.clientX - previousX.current;
        targetRotationY.current += deltaX * 0.005; // Drag sensitivity
        previousX.current = e.clientX;
      }
    };
    const onPointerUp = (e) => {
      if (e.button === 2) {
        isDragging.current = false;
      }
    };
    const onContextMenu = (e) => {
      e.preventDefault(); // Prevent right-click menu from appearing
    };
    const onWheel = (e) => {
      if (focusedIndex === null && Math.abs(e.deltaX) > 0) {
        targetRotationY.current += e.deltaX * 0.01; // Spin purely via horizontal scroll
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('wheel', onWheel, { capture: true, passive: true });

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('wheel', onWheel, { capture: true });
    };
  }, [gl, focusedIndex]);

  useFrame((_, delta) => {
    if (ringGroupRef.current) {
      ringGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        ringGroupRef.current.rotation.y,
        targetRotationY.current,
        1 - Math.exp(-8 * delta) // Smoothly spin
      );

      const offset = scroll ? scroll.offset : 0;

      // Calculate a disappearing scale and downward sink translation
      const vanishScale = Math.max(0, 1 - offset * 3);
      const sinkDepth = - (offset * 12);

      ringGroupRef.current.scale.setScalar(vanishScale);
      ringGroupRef.current.position.y = sinkDepth;
    }
  });

  const handleDiscClick = useCallback((index) => {
    setFocusedIndex(index);
  }, [setFocusedIndex]);

  const handleBackgroundClick = useCallback((e) => {
    if (e.object?.geometry?.type === "CylinderGeometry") return;
    setFocusedIndex(null);
  }, [setFocusedIndex]);

  return (
    <>
      <color attach="background" args={['#050814']} />
      <fog attach="fog" args={['#050814', 8, 30]} />

      {/* Red/Blue Themed Lighting */}
      <ambientLight intensity={1} color="#ffffff" />
      <directionalLight position={[5, 10, 5]} intensity={0} color="#00D2FF" castShadow shadow-mapSize={[2048, 2048]} />
      <spotLight position={[0, 15, 0]} angle={0.6} penumbra={1} intensity={2} color="#E2E8F0" castShadow distance={40} />
      <spotLight position={[5, 12, 5]} angle={0.4} penumbra={0.8} intensity={4.0} color="#FF004D" distance={30} />
      <spotLight position={[-5, 12, -5]} angle={0.4} penumbra={0.8} intensity={4.0} color="#3A0CA3" distance={30} />
      <pointLight position={[0, 3, 0]} intensity={2.0} color="#16090cff" distance={15} />

      <Environment preset="city" background={false} />
      <CameraAnimator focusedIndex={focusedIndex} />

      
      <FlowingGrid />
      <group onClick={handleBackgroundClick}>
        {/* Floor */}
        <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
         <meshPhysicalMaterial
  color="#ff7575ff"
  metalness={0.25}
  roughness={0.35}
  emissive="#dfe3ecff"
  emissiveIntensity={0.85}
/>
        </mesh>

        {/* Back Wall */}
        <mesh position={[0, 30, -30]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#d4d7e4ff" roughness={0.8} metalness={1} />
        </mesh>

        {/* Left Wall */}
        <mesh position={[-30, 30, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#d6dae8ff" roughness={0.8} metalness={0} />
        </mesh>

        {/* Right Wall */}
        <mesh position={[30, 30, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#050814" roughness={0.8} metalness={0} />
        </mesh>
      </group>

      
      <group ref={ringGroupRef}>
        <ParallaxRig enabled={focusedIndex === null}>
          
          <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.8, 0]} scale={[X_RADIUS, Z_RADIUS, 1]}>
            {/* Dark solid base ring */}
            <mesh>
              <torusGeometry args={[1, 0.18, 16, 100]} />
              <meshStandardMaterial
                color="#001829"
                roughness={0.8}
                metalness={0.3}
              />
            </mesh>

            {/* Bright neon primary outer glow (Magenta/Red) */}
            <mesh>
              <torusGeometry args={[1, 0.2, 16, 100]} />
              <meshBasicMaterial
                color="#FF004D"
                transparent
                opacity={0.35}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* Thinner inner accent glow (Deep Blue) */}
            <mesh>
              <torusGeometry args={[1, 0.08, 12, 100]} />
              <meshBasicMaterial
                color="#3A0CA3"
                transparent
                opacity={0.7}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>



          
          {DISC_DATA.map((disc, i) => {
            const BlockComp = BLOCK_COMPONENTS[i];
            return (
              <group key={i}>
                <FloatingDisc
                  {...disc}
                  isFocused={focusedIndex === i}
                  onClick={(e) => { e.stopPropagation(); handleDiscClick(i); }}
                />
                <group position={disc.position} name={`disc-${i}`}>
                  <AnimatedBlock visible={focusedIndex === null || focusedIndex === i}>
                    <BlockComp />
                  </AnimatedBlock>
                </group>
              </group>
            );
          })}

        </ParallaxRig>
      </group>
        {/* ======================================================== */}
        {/* About Us area - appears as ring/discs sink away (on scroll) */}
        {/* ======================================================== */}
        {(() => {
          const aboutProg = THREE.MathUtils.clamp(((scroll ? scroll.offset : 0) - 0.35) / 0.65, 0, 1);
          return (
            <group position={[0, -2.5, 0]}>
              <AboutRings progress={aboutProg} />
              <GeoNetwork progress={aboutProg} />
            </group>
          );
        })()}
    </>
  );
}

/* SIDEBAR COMPONENT */

function DiscSidebar({ focusedIndex, setFocusedIndex }) {
  return (
    <AnimatePresence>
      {focusedIndex !== null && (
        <motion.div
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute right-0 top-0 h-screen w-full sm:w-[500px] bg-black/60 backdrop-blur-2xl border-l border-[#FF0080]/30 shadow-[-30px_0_80px_-20px_rgba(255,0,128,0.3)] z-50 flex flex-col pointer-events-auto"
        >
          {/* Close button */}
          <button
            onClick={() => setFocusedIndex(null)}
            className="absolute top-8 right-8 p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white border border-white/10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>

          {/* Content */}
          <div className="flex-1 p-12 flex flex-col pt-28 overflow-y-auto">
            <div className="text-7xl mb-8 drop-shadow-[0_0_20px_rgba(255,0,128,0.6)]">
              {SECTIONS[focusedIndex].icon}
            </div>

            <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-[#FF0080] mb-3 tracking-tight">
              {SECTIONS[focusedIndex].name}
            </h2>

            <h3 className="text-2xl font-bold text-indigo-300 uppercase tracking-widest mb-10">
              {SECTIONS[focusedIndex].tagline}
            </h3>

            <div className="w-16 h-1.5 bg-gradient-to-r from-[#FF0080] to-indigo-500 rounded-full mb-10" />

            <p className="text-slate-300 text-xl leading-relaxed font-light">
              {SECTIONS[focusedIndex].description}
            </p>

            <div className="mt-auto pt-16">
              <button
                onClick={() => setFocusedIndex(null)}
                className="w-full py-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-[#FF0080] text-white text-lg font-bold tracking-widest uppercase hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,0,128,0.5)] transition-all duration-300 border border-white/20"
              >
                Return to View
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* APP */

export default function App() {
  const [focusedIndex, setFocusedIndex] = useState(null);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-[1]">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 5, 15], fov: 55 }}
          gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
        >
          <ScrollControls pages={1} damping={0.2} distance={1.5}>
            <Scene focusedIndex={focusedIndex} setFocusedIndex={setFocusedIndex} />
          </ScrollControls>
        </Canvas>
      </div>

      {/* 2D UI Overlay Layer */}
      <div className="absolute inset-0 pointer-events-none z-[10] overflow-hidden">
        <DiscSidebar focusedIndex={focusedIndex} setFocusedIndex={setFocusedIndex} />
      </div>
    </div>
  );
}

