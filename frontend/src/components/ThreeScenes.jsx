import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* -------------------------------------------------------------------------- */
/* 1. HERO 3D SCULPTURAL ORB (Reacts to scroll & pointer smoothly)            */
/* -------------------------------------------------------------------------- */
const heroOrbVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vWave;

  void main() {
    float wave = sin(position.x * 2.8 + uTime * 1.25 + uScroll * 4.0) * cos(position.y * 2.6 - uTime * 0.95) * 0.16
               + sin(position.z * 3.2 + uTime * 0.85) * 0.09;
    vWave = wave;
    vec3 displaced = position + normal * wave;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPosition = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const heroOrbFragment = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vWave;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.1);
    float light = max(dot(n, normalize(vec3(0.5, 0.8, 0.6))), 0.0);

    vec3 deepIndigo = vec3(0.08, 0.06, 0.24);
    vec3 electricBlue = vec3(0.28, 0.34, 0.96);
    vec3 violetGlow = vec3(0.72, 0.46, 1.0);

    vec3 col = mix(deepIndigo, electricBlue, light * 0.85 + vWave * 2.0 + 0.2);
    col = mix(col, violetGlow, fresnel * 0.92);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function HeroSculpture({ scrollProgressRef, motionEnabled }) {
  const groupRef = useRef(null);
  const matRef = useRef(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uScroll: { value: 0 } }), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scroll = scrollProgressRef ? scrollProgressRef.current : 0;
    const t = state.clock.elapsedTime;

    if (matRef.current) {
      if (motionEnabled) matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uScroll.value,
        scroll,
        dt * 4.0
      );
    }

    if (groupRef.current && motionEnabled) {
      groupRef.current.rotation.y += dt * 0.42;
      groupRef.current.rotation.x = Math.sin(t * 0.55) * 0.18 + scroll * 1.4;
      groupRef.current.rotation.z = Math.cos(t * 0.4) * 0.12;
      const targetScale = 1 + Math.min(0.22, scroll * 0.8);
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 3.5)
      );
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[1.38, 48]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={heroOrbVertex}
          fragmentShader={heroOrbFragment}
          uniforms={uniforms}
        />
      </mesh>
      <mesh rotation={[0.6, 0.4, 0]}>
        <torusGeometry args={[1.95, 0.022, 16, 100]} />
        <meshStandardMaterial color="#A5B4FC" emissive="#6366F1" emissiveIntensity={0.85} />
      </mesh>
      <mesh rotation={[-0.7, -0.5, 0.3]}>
        <torusGeometry args={[2.22, 0.012, 16, 100]} />
        <meshStandardMaterial color="#DDD6FE" emissive="#8B5CF6" emissiveIntensity={0.65} />
      </mesh>
    </group>
  );
}

export function HeroOrbCanvas({ scrollProgressRef, motionEnabled }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 4, 4]} intensity={2.4} color="#818CF8" />
      <HeroSculpture scrollProgressRef={scrollProgressRef} motionEnabled={motionEnabled} />
    </Canvas>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. FULL-HD 3D PARTICLE SPHERE (Scroll-driven zoom & organic morphing)      */
/* -------------------------------------------------------------------------- */
const particleSphereVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  attribute float aSeed;
  varying float vAmp;
  varying float vSeed;

  void main() {
    vSeed = aSeed;
    vec3 p = position;

    float n1 = sin(p.x * 2.2 + uTime * 0.95) * cos(p.y * 2.4 - uTime * 0.78) * sin(p.z * 2.1 + uTime * 0.65);
    float n2 = sin(p.y * 4.2 - uTime * 1.15) * cos(p.z * 3.8 + uTime * 0.92) * 0.48;
    float disp = (n1 + n2) * (0.4 + sin(uScroll * 3.14159) * 0.28);
    vAmp = disp;

    vec3 displaced = p + normalize(p) * disp;
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    gl_PointSize = (3.0 + aSeed * 2.4) * (6.2 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleSphereFragment = /* glsl */ `
  varying float vAmp;
  varying float vSeed;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float dist = length(c);
    if (dist > 0.5) discard;

    float alpha = pow(1.0 - dist * 2.0, 1.75);
    vec3 indigo = vec3(0.32, 0.28, 0.92);
    vec3 violet = vec3(0.72, 0.32, 0.96);
    vec3 magenta = vec3(0.95, 0.48, 0.88);

    vec3 col = mix(indigo, violet, clamp(vAmp * 1.8 + 0.5, 0.0, 1.0));
    col = mix(col, magenta, smoothstep(0.15, 0.45, vAmp) * 0.75 + vSeed * 0.25);

    gl_FragColor = vec4(col, alpha * 0.9);
  }
`;

function ParticleSphereMesh({ scrollProgressRef, motionEnabled }) {
  const pointsRef = useRef(null);
  const matRef = useRef(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uScroll: { value: 0 } }), []);

  const { positions, seeds } = useMemo(() => {
    const count = 4600;
    const pos = new Float32Array(count * 3);
    const seedArr = new Float32Array(count);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const r = 1.98;

      pos[i * 3] = Math.cos(theta) * radiusAtY * r;
      pos[i * 3 + 1] = y * r;
      pos[i * 3 + 2] = Math.sin(theta) * radiusAtY * r;
      seedArr[i] = (i % 97) / 97;
    }
    return { positions: pos, seeds: seedArr };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scroll = scrollProgressRef.current;

    if (matRef.current) {
      if (motionEnabled) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      matRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uScroll.value,
        scroll,
        dt * 3.0
      );
    }

    if (pointsRef.current && motionEnabled) {
      pointsRef.current.rotation.y += dt * 0.2;
      pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.28) * 0.16;
      const camTargetZ = 6.5 - Math.sin(scroll * Math.PI) * 1.15;
      state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, camTargetZ, dt * 2.5);
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={particleSphereVertex}
        fragmentShader={particleSphereFragment}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export function ParticleSphereCanvas({ scrollProgressRef, motionEnabled }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 6.2], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ParticleSphereMesh scrollProgressRef={scrollProgressRef} motionEnabled={motionEnabled} />
    </Canvas>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. SPLIT SHOWCASE 3D PANELS                                                */
/* -------------------------------------------------------------------------- */
function PanelVisualMesh({ variant, motionEnabled }) {
  const groupRef = useRef(null);

  useFrame((state, delta) => {
    if (!motionEnabled || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y += delta * 0.28;
    groupRef.current.rotation.x = Math.sin(t * 0.45 + variant) * 0.16;
  });

  if (variant === 0) {
    return (
      <group ref={groupRef} rotation={[0.35, 0.2, 0.15]}>
        {Array.from({ length: 8 }, (_, idx) => (
          <mesh key={idx} position={[0, (idx - 3.5) * 0.34, 0]} rotation={[Math.PI / 2, 0, idx * 0.2]}>
            <torusGeometry args={[1.05 - Math.abs(idx - 3.5) * 0.08, 0.12, 20, 48]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#3B82F6' : '#6366F1'}
              metalness={0.65}
              roughness={0.22}
            />
          </mesh>
        ))}
      </group>
    );
  }

  if (variant === 1) {
    return (
      <group ref={groupRef}>
        {[0.8, 1.25, 1.7, 2.15].map((radius, idx) => (
          <mesh key={radius} rotation={[0.2 * idx, 0.3 * idx, 0]}>
            <torusGeometry args={[radius, 0.025, 16, 90]} />
            <meshBasicMaterial color={idx === 0 ? '#E0F2FE' : '#60A5FA'} transparent opacity={0.78} />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.32, 24, 24]} />
          <meshBasicMaterial color="#EFF6FF" />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef} rotation={[-0.65, 0.2, 0]}>
      <mesh>
        <torusKnotGeometry args={[1.05, 0.28, 120, 24, 2, 3]} />
        <meshStandardMaterial color="#818CF8" metalness={0.75} roughness={0.2} wireframe />
      </mesh>
    </group>
  );
}

export function ShowcasePanelCanvas({ variant, motionEnabled }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 5.2], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 5, 4]} intensity={1.8} color="#93C5FD" />
      <pointLight position={[-3, -2, 3]} intensity={2.0} color="#6366F1" />
      <PanelVisualMesh variant={variant} motionEnabled={motionEnabled} />
    </Canvas>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. METALLIC 3D 4-POINT STAR SCULPTURE + FLOATING DEPTH TILES               */
/* -------------------------------------------------------------------------- */
function create4PointStarGeometry() {
  const shape = new THREE.Shape();
  const outer = 1.65;
  const inner = 0.42;
  shape.moveTo(0, outer);
  shape.quadraticCurveTo(inner * 0.45, inner * 0.45, outer, 0);
  shape.quadraticCurveTo(inner * 0.45, -inner * 0.45, 0, -outer);
  shape.quadraticCurveTo(-inner * 0.45, -inner * 0.45, -outer, 0);
  shape.quadraticCurveTo(-inner * 0.45, inner * 0.45, 0, outer);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 5,
    curveSegments: 32,
  });
  geo.center();
  return geo;
}

function ChromeStarMesh({ scrollProgressRef, motionEnabled }) {
  const meshRef = useRef(null);
  const starGeo = useMemo(() => create4PointStarGeometry(), []);

  useFrame((state, delta) => {
    if (!motionEnabled || !meshRef.current) return;
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef ? scrollProgressRef.current : 0;
    meshRef.current.rotation.y += delta * 0.48;
    meshRef.current.rotation.x = Math.sin(t * 0.55) * 0.22 + scroll * 0.8;
    meshRef.current.position.y = Math.sin(t * 0.9) * 0.14;
  });

  return (
    <mesh ref={meshRef} geometry={starGeo}>
      <meshStandardMaterial
        color="#E2E8F0"
        metalness={0.94}
        roughness={0.12}
        emissive="#312E81"
        emissiveIntensity={0.28}
      />
    </mesh>
  );
}

export function StarSculptureCanvas({ scrollProgressRef, motionEnabled }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 5]} intensity={2.6} color="#FFFFFF" />
      <pointLight position={[-4, -3, 3]} intensity={2.4} color="#6366F1" />
      <pointLight position={[3, -2, 2]} intensity={1.8} color="#A855F7" />
      <ChromeStarMesh scrollProgressRef={scrollProgressRef} motionEnabled={motionEnabled} />
    </Canvas>
  );
}
