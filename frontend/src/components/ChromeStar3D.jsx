import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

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
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 5,
    curveSegments: 32,
  });
  geo.center();
  return geo;
}

function ChromeStarMesh({ pointerRef, motionEnabled }) {
  const meshRef = useRef(null);
  const starGeo = useMemo(() => create4PointStarGeometry(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const dt = Math.min(delta, 0.05);
    const pointer = pointerRef.current;

    if (motionEnabled) {
      meshRef.current.rotation.y += dt * 0.38;
      const targetRotX = -pointer.y * 0.45 + Math.sin(state.clock.elapsedTime * 0.5) * 0.12;
      const targetRotZ = -pointer.x * 0.28;
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotX, dt * 4.0);
      meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, targetRotZ, dt * 4.0);
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, pointer.x * 0.25, dt * 3.5);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, pointer.y * 0.25, dt * 3.5);
    }
  });

  return (
    <mesh ref={meshRef} geometry={starGeo}>
      <meshStandardMaterial
        color="#F8FAFC"
        metalness={0.96}
        roughness={0.08}
        emissive="#3B14D9"
        emissiveIntensity={0.22}
      />
    </mesh>
  );
}

export default function ChromeStar3D({ motionEnabled }) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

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
    <Canvas
      dpr={isMobile ? [1, 1.35] : [1, 2]}
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 5]} intensity={3.0} color="#FFFFFF" />
      <pointLight position={[-4, -3, 3]} intensity={2.6} color="#B9A6FF" />
      <pointLight position={[3, -2, 2]} intensity={2.2} color="#C6FF2E" />
      <ChromeStarMesh pointerRef={pointerRef} motionEnabled={motionEnabled} />
    </Canvas>
  );
}
