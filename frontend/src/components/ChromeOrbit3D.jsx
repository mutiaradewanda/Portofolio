import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#090518');

    const topBox = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 6),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.6), side: THREE.DoubleSide })
    );
    topBox.position.set(-2, 6, 2);
    topBox.lookAt(0, 0, 0);
    envScene.add(topBox);

    const purpleBox = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.46, 0.16, 1.7), side: THREE.DoubleSide })
    );
    purpleBox.position.set(-6, -1, -4);
    purpleBox.lookAt(0, 0, 0);
    envScene.add(purpleBox);

    const lavenderBox = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 7),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.3, 2.0), side: THREE.DoubleSide })
    );
    lavenderBox.position.set(6, 1.5, 3);
    lavenderBox.lookAt(0, 0, 0);
    envScene.add(lavenderBox);

    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = envTex;

    return () => {
      scene.environment = null;
      envTex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function createSatelliteGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(233, 213, 255, 0.95)');
  grad.addColorStop(0.32, 'rgba(185, 166, 255, 0.48)');
  grad.addColorStop(0.68, 'rgba(109, 74, 240, 0.12)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const trailVertexShader = /* glsl */ `
  attribute float aProgress;
  varying float vProgress;

  void main() {
    vProgress = aProgress;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (18.0 * aProgress + 4.0) * (4.5 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const trailFragmentShader = /* glsl */ `
  varying float vProgress;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float dist = length(c);
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.0);
    vec3 col = mix(vec3(0.23, 0.08, 0.85), vec3(0.85, 0.78, 1.0), vProgress);
    gl_FragColor = vec4(col, glow * vProgress * 0.65);
  }
`;

function OrbitChromeAssembly({ pointerRef, motionEnabled, isMobile }) {
  const rootRef = useRef(null);
  const mainRingGroupRef = useRef(null);
  const gyroRingRef = useRef(null);
  const satelliteGroupRef = useRef(null);
  const trailGeoRef = useRef(null);
  const angleRef = useRef(0.65);

  const sphereSegs = isMobile ? 64 : 128;
  const torusRadial = isMobile ? 32 : 64;
  const torusTubular = isMobile ? 128 : 256;

  const glowTexture = useMemo(() => createSatelliteGlowTexture(), []);

  const mainRadius = 2.08;
  const trailCount = 28;
  const { trailPositions, trailProgress } = useMemo(() => {
    const pos = new Float32Array(trailCount * 3);
    const prog = new Float32Array(trailCount);
    for (let i = 0; i < trailCount; i += 1) {
      const a = 0.65 - i * 0.055;
      pos[i * 3] = Math.cos(a) * mainRadius;
      pos[i * 3 + 1] = Math.sin(a) * mainRadius;
      pos[i * 3 + 2] = 0;
      prog[i] = 1 - i / trailCount;
    }
    return { trailPositions: pos, trailProgress: prog };
  }, []);

  const ringTiltZ = useMemo(() => THREE.MathUtils.degToRad(-25), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const pointer = pointerRef.current;

    if (rootRef.current) {
      const targetRotX = -pointer.y * 0.38;
      const targetRotY = pointer.x * 0.52;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        dt * 4.2
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        dt * 4.2
      );
    }

    if (motionEnabled) {
      if (gyroRingRef.current) {
        gyroRingRef.current.rotation.z -= dt * 0.42;
        gyroRingRef.current.rotation.y -= dt * 0.24;
      }

      if (satelliteGroupRef.current) {
        angleRef.current += dt * 0.95;
        satelliteGroupRef.current.position.x = Math.cos(angleRef.current) * mainRadius;
        satelliteGroupRef.current.position.y = Math.sin(angleRef.current) * mainRadius;
      }

      if (!isMobile && trailGeoRef.current) {
        const posAttr = trailGeoRef.current.attributes.position;
        for (let i = 0; i < trailCount; i += 1) {
          const a = angleRef.current - i * 0.05;
          posAttr.array[i * 3] = Math.cos(a) * mainRadius;
          posAttr.array[i * 3 + 1] = Math.sin(a) * mainRadius;
          posAttr.array[i * 3 + 2] = 0;
        }
        posAttr.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={rootRef} scale={0.8}>
      <mesh>
        <sphereGeometry args={[1.02, sphereSegs, sphereSegs]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          metalness={1}
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.8}
        />
      </mesh>

      <group ref={mainRingGroupRef} rotation={[0.72, 0.12, ringTiltZ]}>
        <mesh>
          <torusGeometry args={[mainRadius, 0.225, torusRadial, torusTubular]} />
          <meshPhysicalMaterial
            color="#F8FAFC"
            metalness={1}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.9}
          />
        </mesh>

        {/* Satellite + Transparent Radial Glow Sprite */}
        <group
          ref={satelliteGroupRef}
          position={[Math.cos(0.65) * mainRadius, Math.sin(0.65) * mainRadius, 0]}
        >
          <mesh>
            <sphereGeometry args={[0.31, isMobile ? 24 : 48, isMobile ? 24 : 48]} />
            <meshStandardMaterial
              color="#E9D5FF"
              emissive="#B9A6FF"
              emissiveIntensity={1.2}
              roughness={0.2}
              metalness={0.25}
            />
          </mesh>
          <sprite scale={[1.65, 1.65, 1]}>
            <spriteMaterial
              map={glowTexture}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        </group>

        {!isMobile && (
          <points>
            <bufferGeometry ref={trailGeoRef}>
              <bufferAttribute attach="attributes-position" args={[trailPositions, 3]} />
              <bufferAttribute attach="attributes-aProgress" args={[trailProgress, 1]} />
            </bufferGeometry>
            <shaderMaterial
              vertexShader={trailVertexShader}
              fragmentShader={trailFragmentShader}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </points>
        )}
      </group>

      <group ref={gyroRingRef} rotation={[-0.68, 0.42, 0.55]}>
        <mesh>
          <torusGeometry args={[2.38, 0.068, torusRadial, torusTubular]} />
          <meshPhysicalMaterial
            color="#E2E8F0"
            metalness={1}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.7}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function ChromeOrbit3D({ motionEnabled }) {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(true);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onMove = (event) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -((event.clientY / window.innerHeight) * 2 - 1),
      };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div ref={containerRef} className="h-full w-full">
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 8.0], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0);
          scene.background = null;
        }}
      >
        <StudioEnvironment />

        <directionalLight position={[-4.5, 5.5, 4.5]} intensity={2.6} color="#FFFFFF" />
        <pointLight position={[0, 1.5, -5.5]} intensity={4.2} color="#3B14D9" />
        <pointLight position={[3, -2, -3.5]} intensity={2.4} color="#B9A6FF" />

        <OrbitChromeAssembly
          pointerRef={pointerRef}
          motionEnabled={motionEnabled}
          isMobile={isMobile}
        />
      </Canvas>
    </div>
  );
}
