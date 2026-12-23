import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const wavyOrbVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vDisplacement;

  float harmonicWave(vec3 p, float t) {
    float w1 = sin(p.x * 2.3 + t * 1.05) * cos(p.y * 2.5 - t * 0.85);
    float w2 = sin(p.z * 2.8 + t * 0.9) * cos(p.x * 1.9 + p.y * 2.1);
    float w3 = sin((p.x + p.y + p.z) * 3.2 - t * 0.7) * 0.42;
    return (w1 + w2 + w3) * 0.34;
  }

  void main() {
    float disp = harmonicWave(position, uTime);
    vDisplacement = disp;

    vec3 displaced = position + normal * (disp * 0.24);
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const wavyOrbFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vDisplacement;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    // Fresnel iridescent rim + crisp specular highlight
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.1);
    vec3 keyDir = normalize(vec3(-0.55, 0.75, 0.65));
    float diffuse = max(dot(normal, keyDir), 0.0);
    vec3 halfVec = normalize(keyDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 32.0);

    vec3 deepIndigo = vec3(0.09, 0.04, 0.32);
    vec3 electricPurple = vec3(0.28, 0.12, 0.88);
    vec3 lavenderGlow = vec3(0.78, 0.70, 1.0);
    vec3 crispWhite = vec3(0.98, 0.97, 1.0);

    vec3 col = mix(deepIndigo, electricPurple, diffuse * 0.75 + vDisplacement * 1.1 + 0.28);
    col = mix(col, lavenderGlow, clamp(fresnel * 0.92, 0.0, 1.0));
    col += crispWhite * spec * 0.65;

    float alpha = 0.86 + fresnel * 0.14;
    gl_FragColor = vec4(col, clamp(alpha, 0.82, 0.98));
  }
`;

function OrbitingRocks({ motionEnabled, isMobile }) {
  const rockRefs = useRef([]);

  const rocks = useMemo(() => {
    const count = isMobile ? 10 : 22;
    return Array.from({ length: count }, (_, i) => {
      const baseAngle = (i / count) * Math.PI * 2;
      return {
        baseAngle,
        radius: 1.88 + ((i * 7) % 5) * 0.14,
        zOffset: (((i * 13) % 7) - 3) * 0.12,
        speed: 0.36 + (i % 4) * 0.1,
        scale: [
          0.038 + (i % 3) * 0.016,
          0.028 + ((i + 1) % 3) * 0.015,
          0.034 + ((i + 2) % 3) * 0.014,
        ],
        spinSpeed: 0.6 + (i % 5) * 0.25,
        tone: i % 3 === 0 ? '#E9D5FF' : i % 3 === 1 ? '#A5B4FC' : '#64748B',
      };
    });
  }, [isMobile]);

  useFrame((state, delta) => {
    if (!motionEnabled) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    rockRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const r = rocks[idx];
      const angle = r.baseAngle + t * r.speed;
      mesh.position.x = Math.cos(angle) * r.radius;
      mesh.position.y = Math.sin(angle) * r.radius;
      mesh.position.z = r.zOffset + Math.sin(t * 1.4 + idx) * 0.04;
      mesh.rotation.x += dt * r.spinSpeed;
      mesh.rotation.y += dt * (r.spinSpeed * 0.8);
    });
  });

  return (
    <group>
      {rocks.map((r, idx) => (
        <mesh
          key={`rock-${idx}`}
          ref={(el) => {
            rockRefs.current[idx] = el;
          }}
          position={[
            Math.cos(r.baseAngle) * r.radius,
            Math.sin(r.baseAngle) * r.radius,
            r.zOffset,
          ]}
          scale={r.scale}
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={r.tone}
            metalness={0.78}
            roughness={0.32}
            emissive="#3B14D9"
            emissiveIntensity={0.22}
          />
        </mesh>
      ))}
    </group>
  );
}

function WavyOrbitCenterpiece({ pointerRef, motionEnabled, isMobile }) {
  const rootRef = useRef(null);
  const orbMatRef = useRef(null);
  const ringRef = useRef(null);
  const satRef = useRef(null);
  const angleRef = useRef(0.6);

  const orbUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const tiltZ = useMemo(() => THREE.MathUtils.degToRad(-25), []);
  const detail = isMobile ? 36 : 64;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const pointer = isMobile ? { x: 0, y: 0 } : pointerRef.current;

    if (rootRef.current) {
      if (motionEnabled) {
        rootRef.current.position.y = Math.sin(t * 0.95) * 0.08;
      }
      const targetRotX = -pointer.y * 0.26;
      const targetRotY = pointer.x * 0.34;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        dt * 4.0
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        dt * 4.0
      );
    }

    if (motionEnabled) {
      if (orbMatRef.current) {
        orbMatRef.current.uniforms.uTime.value = t;
      }
      if (ringRef.current) {
        ringRef.current.rotation.z = Math.sin(t * 0.4) * 0.08;
      }
      if (satRef.current) {
        angleRef.current += dt * 0.85;
        satRef.current.position.x = Math.cos(angleRef.current) * 2.02;
        satRef.current.position.y = Math.sin(angleRef.current) * 2.02;
      }
    }
  });

  return (
    <group ref={rootRef} scale={isMobile ? 0.78 : 0.9}>
      {/* Wavy Undulating 3D Sphere */}
      <mesh>
        <icosahedronGeometry args={[1.32, detail]} />
        <shaderMaterial
          ref={orbMatRef}
          vertexShader={wavyOrbVertexShader}
          fragmentShader={wavyOrbFragmentShader}
          uniforms={orbUniforms}
          transparent
        />
      </mesh>

      {/* Tilted (-25 deg) Chrome Orbital Ring + Glowing Satellite */}
      <group ref={ringRef} rotation={[0.62, 0.14, tiltZ]}>
        <mesh>
          <torusGeometry args={[2.02, 0.032, isMobile ? 16 : 28, isMobile ? 96 : 160]} />
          <meshStandardMaterial
            color="#F5F5F2"
            metalness={0.92}
            roughness={0.12}
            emissive="#B9A6FF"
            emissiveIntensity={0.25}
          />
        </mesh>

        <mesh ref={satRef} position={[Math.cos(0.6) * 2.02, Math.sin(0.6) * 2.02, 0]}>
          <sphereGeometry args={[0.11, 24, 24]} />
          <meshStandardMaterial
            color="#F5F5F2"
            emissive="#B9A6FF"
            emissiveIntensity={1.5}
          />
        </mesh>

        {/* Belt of Small Faceted Rocks Following the Orbit */}
        <OrbitingRocks motionEnabled={motionEnabled} isMobile={isMobile} />
      </group>
    </group>
  );
}

export default function HeroSculpture3D({ motionEnabled }) {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(true);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isMobile || !motionEnabled) return undefined;
    const onMove = (event) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -((event.clientY / window.innerHeight) * 2 - 1),
      };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isMobile, motionEnabled]);

  return (
    <div ref={containerRef} className="h-full w-full">
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0);
          scene.background = null;
        }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[-4, 5, 5]} intensity={2.2} color="#FFFFFF" />
        <pointLight position={[3, -2, 3]} intensity={2.0} color="#B9A6FF" />
        <WavyOrbitCenterpiece
          pointerRef={pointerRef}
          motionEnabled={motionEnabled}
          isMobile={isMobile}
        />
      </Canvas>
    </div>
  );
}
