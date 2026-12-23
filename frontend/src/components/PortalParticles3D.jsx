import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const blobVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    float wave = sin(position.x * 3.0 + uTime * 1.4) * cos(position.y * 2.8 - uTime * 1.1) * 0.22
               + sin(position.z * 3.4 + uTime * 1.2) * 0.14;
    vec3 displaced = position + normal * wave * (1.0 - uMorph * 0.4);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const blobFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.0);
    float spec = pow(max(dot(reflect(-normalize(vec3(0.4, 0.8, 0.6)), n), v), 0.0), 18.0);

    vec3 deepPurple = vec3(0.14, 0.04, 0.48);
    vec3 electric = vec3(0.36, 0.14, 0.92);
    vec3 lavender = vec3(0.75, 0.66, 1.0);

    vec3 col = mix(deepPurple, electric, 0.5 + fresnel * 0.5);
    col = mix(col, lavender, fresnel * 0.75) + vec3(1.0) * spec * 0.65;
    gl_FragColor = vec4(col, uOpacity);
  }
`;

const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uBurst;
  attribute vec3 aRingTarget;
  attribute float aSeed;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    vSeed = aSeed;
    vec3 basePos = position;
    vec3 ringPos = aRingTarget;

    // Gentle orbital swirl on the ring
    float angle = uTime * 0.25 + aSeed * 6.2831;
    ringPos.x += cos(angle) * 0.12;
    ringPos.y += sin(angle) * 0.12;

    vec3 finalPos = mix(basePos, ringPos, uBurst);
    vec4 mvPos = modelViewMatrix * vec4(finalPos, 1.0);
    gl_PointSize = (2.6 + aSeed * 2.4) * (5.8 / max(1.0, -mvPos.z));
    vAlpha = smoothstep(0.18, 0.65, uBurst);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const particleFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float dist = length(c);
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 1.8);
    vec3 c1 = vec3(0.23, 0.08, 0.85);
    vec3 c2 = vec3(0.73, 0.65, 1.0);
    vec3 c3 = vec3(0.78, 1.0, 0.18);

    vec3 col = mix(c1, c2, vSeed);
    if (vSeed > 0.92) col = mix(col, c3, 0.7);
    gl_FragColor = vec4(col, glow * vAlpha * 0.9);
  }
`;

function PortalScene({ portalProgressRef, motionEnabled, isMobile }) {
  const blobMatRef = useRef(null);
  const blobMeshRef = useRef(null);
  const pointsMatRef = useRef(null);
  const pointsRef = useRef(null);

  const blobUniforms = useMemo(() => ({ uTime: { value: 0 }, uMorph: { value: 0 }, uOpacity: { value: 1 } }), []);
  const particleUniforms = useMemo(() => ({ uTime: { value: 0 }, uBurst: { value: 0 } }), []);

  const particleCount = isMobile ? 1200 : 3400;
  const { positions, ringTargets, seeds } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const ring = new Float32Array(particleCount * 3);
    const seedArr = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rBlob = 1.15;
      pos[i * 3] = rBlob * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = rBlob * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = rBlob * Math.cos(phi);

      const ringAngle = (i / particleCount) * Math.PI * 2 + (i % 7) * 0.08;
      const ringRadius = 2.05 + ((i % 23) / 23) * 0.95;
      ring[i * 3] = Math.cos(ringAngle) * ringRadius;
      ring[i * 3 + 1] = Math.sin(ringAngle) * ringRadius;
      ring[i * 3 + 2] = ((i % 19) / 19 - 0.5) * 0.7;

      seedArr[i] = (i % 100) / 100;
    }

    return { positions: pos, ringTargets: ring, seeds: seedArr };
  }, [particleCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = portalProgressRef.current;
    const t = state.clock.elapsedTime;

    // Blob visible during first half (0..0.55), bursts into particle ring (0.35..0.9)
    const burst = THREE.MathUtils.clamp((p - 0.32) / 0.52, 0, 1);
    const blobOpacity = THREE.MathUtils.clamp(1.0 - (p - 0.35) / 0.32, 0, 1);

    if (blobMatRef.current) {
      if (motionEnabled) blobMatRef.current.uniforms.uTime.value = t;
      blobMatRef.current.uniforms.uMorph.value = THREE.MathUtils.lerp(
        blobMatRef.current.uniforms.uMorph.value,
        burst,
        dt * 5.0
      );
      blobMatRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        blobMatRef.current.uniforms.uOpacity.value,
        blobOpacity,
        dt * 6.0
      );
    }

    if (blobMeshRef.current) {
      const s = 0.85 + p * 0.45;
      blobMeshRef.current.scale.setScalar(s);
      if (motionEnabled) blobMeshRef.current.rotation.y += dt * 0.4;
    }

    if (pointsMatRef.current) {
      if (motionEnabled) pointsMatRef.current.uniforms.uTime.value = t;
      pointsMatRef.current.uniforms.uBurst.value = THREE.MathUtils.lerp(
        pointsMatRef.current.uniforms.uBurst.value,
        burst,
        dt * 4.5
      );
    }

    if (pointsRef.current && motionEnabled) {
      pointsRef.current.rotation.z += dt * 0.14;
    }
  });

  return (
    <>
      <mesh ref={blobMeshRef}>
        <icosahedronGeometry args={[1.15, isMobile ? 28 : 48]} />
        <shaderMaterial
          ref={blobMatRef}
          vertexShader={blobVertexShader}
          fragmentShader={blobFragmentShader}
          uniforms={blobUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aRingTarget" args={[ringTargets, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={pointsMatRef}
          vertexShader={particleVertexShader}
          fragmentShader={particleFragmentShader}
          uniforms={particleUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

export default function PortalParticles3D({ portalProgressRef, motionEnabled }) {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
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

  return (
    <div ref={containerRef} className="h-full w-full">
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        dpr={isMobile ? [1, 1.35] : [1, 2]}
        camera={{ position: [0, 0, 5.8], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <PortalScene
          portalProgressRef={portalProgressRef}
          motionEnabled={motionEnabled}
          isMobile={isMobile}
        />
      </Canvas>
    </div>
  );
}
