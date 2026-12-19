import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const atmosphereVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uLightX;
  uniform float uLightY;
  varying vec2 vUv;

  float mistLayer(vec2 p, float t) {
    float m1 = sin(p.x * 2.2 + t * 0.14) * cos(p.y * 1.8 - t * 0.11);
    float m2 = sin((p.x * 1.5 - p.y * 1.9) + t * 0.1) * 0.6;
    float m3 = cos(p.x * 3.8 + p.y * 2.8 - t * 0.18) * 0.35;
    return clamp((m1 + m2 + m3) * 0.25 + 0.45, 0.0, 1.0);
  }

  void main() {
    vec2 uv = vUv;

    // Smoothly shifting moonlight shafts & atmospheric glow per active page
    float dx = uv.x - uLightX;
    float dy = uv.y - uLightY;
    float beamEnvelope = exp(-dx * dx * 6.5) * smoothstep(0.08, 0.98, uv.y);
    float ray1 = 0.5 + 0.5 * sin((uv.x - uLightX * 0.3) * 18.0 + uTime * 0.18);
    float ray2 = 0.5 + 0.5 * sin((uv.x + uLightX * 0.2) * 31.0 - uTime * 0.14);
    float lightShafts = beamEnvelope * (0.45 + 0.35 * ray1 + 0.2 * ray2);

    // Subtle radial halo following the page light anchor
    float radialGlow = exp(-(dx * dx * 3.2 + dy * dy * 4.5));

    // Gentle organic night mist drifting smoothly across pages
    vec2 mistUv = vec2(uv.x * 1.6 - uLightX * 0.35, uv.y * 1.4 - uScroll * 0.55);
    float mist = mistLayer(mistUv, uTime);
    float mistMask = smoothstep(0.22, 0.95, mist) * (0.24 + 0.2 * radialGlow);

    vec3 voidBase = vec3(0.016, 0.025, 0.044);
    vec3 deepMist = vec3(0.038, 0.095, 0.18);
    vec3 moonRay = vec3(0.16, 0.42, 0.74);

    vec3 col = mix(voidBase, deepMist, mistMask * 0.48);
    col += moonRay * (lightShafts * 0.18 + radialGlow * 0.09);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const bokehVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (220.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const bokehFragmentShader = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;

    // Very soft, dimmed sapphire bokeh so foreground typography stays the hero
    float disc = pow(smoothstep(0.5, 0.05, dist), 1.8);
    vec3 col = mix(vec3(0.08, 0.26, 0.48), vec3(0.22, 0.52, 0.78), disc * 0.55);

    gl_FragColor = vec4(col, disc * vAlpha);
  }
`;

const wingVertexShader = /* glsl */ `
  uniform float uFlap;
  uniform float uSide;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vLocalPos = position;

    // Fluid membrane flex: wing tips lag gracefully behind the root during each flap
    float span = clamp(position.x / 1.6, 0.0, 1.0);
    float flexZ = -uFlap * (span * span) * 0.44;
    float camberZ = sin(span * 3.14159) * 0.085;

    vec3 pos = position;
    pos.z += (flexZ + camberZ) * uSide;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const wingFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vLocalPos;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 1.8);

    float r = length(vLocalPos.xy);
    float angle = atan(vLocalPos.y, max(0.001, vLocalPos.x));

    float veinWave = abs(sin(angle * 7.0 + r * 1.1));
    float veinMask = smoothstep(0.8, 0.97, veinWave);
    float outerBand = smoothstep(0.75, 1.45, r);
    float cellWindow = smoothstep(0.25, 0.72, sin(angle * 10.0) * sin(r * 7.5));

    float shimmer = 0.92 + 0.08 * sin(uTime * 2.0);

    vec3 cellDark = vec3(0.06, 0.2, 0.45);
    vec3 midBlue = vec3(0.28, 0.62, 0.92);
    vec3 iceEdge = vec3(0.76, 0.91, 1.0);

    vec3 col = mix(iceEdge, midBlue, smoothstep(0.12, 0.88, r));
    col = mix(col, cellDark, outerBand * 0.62 * (1.0 - veinMask));
    col = mix(col, iceEdge, veinMask * 0.55 + cellWindow * outerBand * 0.35);
    col += iceEdge * fresnel * 0.38;
    col *= shimmer;

    float alpha = (0.78 - outerBand * 0.26 * (1.0 - veinMask)) * uOpacity;
    gl_FragColor = vec4(col, clamp(alpha, 0.28, 0.85));
  }
`;

const auraVertexShader = /* glsl */ `
  attribute float aLife;
  attribute float aSize;
  varying float vLife;

  void main() {
    vLife = aLife;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (210.0 / max(1.0, -mvPosition.z)) * (0.35 + 0.65 * aLife);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const auraFragmentShader = /* glsl */ `
  varying float vLife;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;

    float sparkle = pow(1.0 - dist * 2.0, 2.8);
    vec3 coreCol = vec3(0.84, 0.95, 1.0);
    vec3 outerCol = vec3(0.24, 0.68, 0.98);
    vec3 col = mix(outerCol, coreCol, sparkle);

    gl_FragColor = vec4(col, sparkle * vLife * 0.78);
  }
`;

function createHaloTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(186, 230, 253, 0.36)');
  grad.addColorStop(0.4, 'rgba(56, 189, 248, 0.14)');
  grad.addColorStop(0.75, 'rgba(14, 165, 233, 0.03)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function createSilkyWingGeometry(isForewing) {
  const shape = new THREE.Shape();
  if (isForewing) {
    shape.moveTo(0, 0.04);
    shape.bezierCurveTo(0.24, 0.72, 0.88, 1.32, 1.44, 1.08);
    shape.bezierCurveTo(1.66, 0.96, 1.46, 0.38, 1.1, 0.06);
    shape.bezierCurveTo(0.78, -0.18, 0.32, -0.14, 0, -0.04);
  } else {
    shape.moveTo(0, -0.02);
    shape.bezierCurveTo(0.42, -0.04, 0.9, -0.18, 0.92, -0.5);
    shape.bezierCurveTo(0.92, -0.74, 0.68, -0.88, 0.54, -1.02);
    shape.bezierCurveTo(0.66, -1.42, 0.86, -1.84, 0.98, -2.14);
    shape.bezierCurveTo(0.86, -2.06, 0.68, -1.72, 0.42, -1.2);
    shape.bezierCurveTo(0.28, -0.94, 0.12, -0.68, 0, -0.02);
  }

  return new THREE.ShapeGeometry(shape, 32);
}

function SwallowtailButterfly({
  groupRef,
  bodyBobRef,
  scale = 1,
  opacity = 1,
  foreGeo,
  hindGeo,
  haloTexture,
  flapSpeed,
  flapAmp = 0.68,
  phase,
  motionEnabled,
  showHalo = true,
  perchBlendRef = null,
}) {
  const leftForeRef = useRef(null);
  const rightForeRef = useRef(null);
  const leftHindRef = useRef(null);
  const rightHindRef = useRef(null);
  const accumPhaseRef = useRef(phase);
  const currentSpeedRef = useRef(flapSpeed);
  const currentAmpRef = useRef(flapAmp);

  const rightUniforms = useMemo(
    () => ({
      uTime: { value: phase },
      uFlap: { value: 0 },
      uSide: { value: 1 },
      uOpacity: { value: opacity },
    }),
    [phase, opacity]
  );

  const leftUniforms = useMemo(
    () => ({
      uTime: { value: phase },
      uFlap: { value: 0 },
      uSide: { value: 1 },
      uOpacity: { value: opacity },
    }),
    [phase, opacity]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const perchBlend = perchBlendRef ? perchBlendRef.current : 0;

    // Smoothly slow wingbeat when perched on a letter, speed up when flying
    const targetSpeed = THREE.MathUtils.lerp(flapSpeed, 1.45, perchBlend);
    const targetAmp = THREE.MathUtils.lerp(flapAmp, 0.34, perchBlend);

    currentSpeedRef.current = THREE.MathUtils.lerp(currentSpeedRef.current, targetSpeed, dt * 3.5);
    currentAmpRef.current = THREE.MathUtils.lerp(currentAmpRef.current, targetAmp, dt * 3.5);

    if (motionEnabled) {
      accumPhaseRef.current += dt * currentSpeedRef.current;
    }

    const p = accumPhaseRef.current;
    const strokeWave = motionEnabled
      ? Math.sin(p) + 0.22 * Math.sin(p * 2.0)
      : 0.35;

    const restOpen = THREE.MathUtils.lerp(0.24, 0.42, perchBlend);
    const foreFlap = motionEnabled ? strokeWave * currentAmpRef.current + restOpen : 0.42;
    const hindFlap = motionEnabled
      ? (Math.sin(p - 0.38) + 0.2 * Math.sin((p - 0.38) * 2.0)) * (currentAmpRef.current * 0.9) + restOpen * 0.85
      : 0.35;

    if (rightForeRef.current && leftForeRef.current && rightHindRef.current && leftHindRef.current) {
      rightForeRef.current.rotation.y = -foreFlap;
      leftForeRef.current.rotation.y = foreFlap;
      rightHindRef.current.rotation.y = -hindFlap;
      leftHindRef.current.rotation.y = hindFlap;
    }

    if (bodyBobRef?.current && motionEnabled) {
      const bobScale = THREE.MathUtils.lerp(0.045, 0.012, perchBlend);
      bodyBobRef.current.position.y = -strokeWave * bobScale;
      bodyBobRef.current.rotation.x = Math.cos(p) * THREE.MathUtils.lerp(0.06, 0.02, perchBlend);
    }

    if (motionEnabled) {
      const t = state.clock.elapsedTime + phase;
      rightUniforms.uTime.value = t;
      leftUniforms.uTime.value = t;
      rightUniforms.uFlap.value = strokeWave * (1.0 - perchBlend * 0.45);
      leftUniforms.uFlap.value = strokeWave * (1.0 - perchBlend * 0.45);
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      <group ref={bodyBobRef}>
        {showHalo && (
          <sprite scale={[3.2, 3.2, 1]}>
            <spriteMaterial
              map={haloTexture}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        )}

        <mesh position={[0, 0.02, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.042, 0.19, 8, 14]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#0EA5E9" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, -0.02, -0.18]} rotation={[Math.PI / 2 + 0.14, 0, 0]}>
          <capsuleGeometry args={[0.028, 0.32, 8, 14]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0.04, 0.25]}>
          <sphereGeometry args={[0.046, 14, 14]} />
          <meshStandardMaterial color="#BAE6FD" emissive="#38BDF8" emissiveIntensity={0.5} />
        </mesh>

        <mesh position={[-0.038, 0.12, 0.35]} rotation={[-0.48, 0, 0.25]}>
          <cylinderGeometry args={[0.004, 0.006, 0.24, 8]} />
          <meshBasicMaterial color="#BAE6FD" transparent opacity={0.8} />
        </mesh>
        <mesh position={[0.038, 0.12, 0.35]} rotation={[-0.48, 0, -0.25]}>
          <cylinderGeometry args={[0.004, 0.006, 0.24, 8]} />
          <meshBasicMaterial color="#BAE6FD" transparent opacity={0.8} />
        </mesh>

        <group ref={rightForeRef} position={[0.02, 0.02, 0.05]}>
          <mesh geometry={foreGeo}>
            <shaderMaterial
              vertexShader={wingVertexShader}
              fragmentShader={wingFragmentShader}
              uniforms={rightUniforms}
              side={THREE.DoubleSide}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>

        <group ref={leftForeRef} position={[-0.02, 0.02, 0.05]} scale={[-1, 1, 1]}>
          <mesh geometry={foreGeo}>
            <shaderMaterial
              vertexShader={wingVertexShader}
              fragmentShader={wingFragmentShader}
              uniforms={leftUniforms}
              side={THREE.DoubleSide}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>

        <group ref={rightHindRef} position={[0.02, -0.02, -0.05]}>
          <mesh geometry={hindGeo}>
            <shaderMaterial
              vertexShader={wingVertexShader}
              fragmentShader={wingFragmentShader}
              uniforms={rightUniforms}
              side={THREE.DoubleSide}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>

        <group ref={leftHindRef} position={[-0.02, -0.02, -0.05]} scale={[-1, 1, 1]}>
          <mesh geometry={hindGeo}>
            <shaderMaterial
              vertexShader={wingVertexShader}
              fragmentShader={wingFragmentShader}
              uniforms={leftUniforms}
              side={THREE.DoubleSide}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

const PAGE_FALLBACK_X = [-1.45, 1.65, -1.45, 1.45];

function getElementWorldPosition(el, camera, viewportSize, targetZ, offsetX = 0, offsetY = 0.12) {
  const d = camera.position.z - targetZ;
  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * d;
  const halfW = halfH * (viewportSize.width / Math.max(1, viewportSize.height));

  if (!el) return null;

  const rect = el.getBoundingClientRect();
  const ndcX = ((rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth)) * 2 - 1;
  const ndcY = -((rect.top + rect.height * 0.15) / Math.max(1, window.innerHeight)) * 2 + 1;

  const wx = THREE.MathUtils.clamp(ndcX * halfW + offsetX, -halfW * 0.88, halfW * 0.88);
  const wy = THREE.MathUtils.clamp(ndcY * halfH + offsetY, -halfH * 0.78, halfH * 0.78);

  return new THREE.Vector3(wx, wy, targetZ);
}

function getPerchWorldPosition(pageIdx, camera, viewportSize, targetZ) {
  const el = document.querySelector(`[data-perch="${pageIdx}"]`);
  const worldPos = getElementWorldPosition(el, camera, viewportSize, targetZ, 0, 0.22);
  if (worldPos) return worldPos;
  return new THREE.Vector3(PAGE_FALLBACK_X[pageIdx] ?? 0, 0.15, targetZ);
}

function MiniSwallowtail({
  index,
  config,
  activePageRef,
  scrollProgressRef,
  motionEnabled,
  foreGeo,
  hindGeo,
  haloTexture,
}) {
  const groupRef = useRef(null);
  const bodyBobRef = useRef(null);
  const velRef = useRef(new THREE.Vector3(0, 0, 0));
  const perchBlendRef = useRef(0);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime + config.phase;
    const pageIdx = Math.min(PAGE_FALLBACK_X.length - 1, Math.max(0, activePageRef.current));
    const scroll = scrollProgressRef.current;
    const targetZ = config.baseZ + Math.sin(scroll * Math.PI) * 0.2;

    const babyEls = document.querySelectorAll(`[data-baby-perch="${pageIdx}"]`);
    const targetEl = babyEls.length > 0 ? babyEls[index % babyEls.length] : null;
    const slotOffset = Math.floor(index / Math.max(1, babyEls.length));
    const offsetX = slotOffset === 0 ? 0 : (index % 2 === 0 ? 0.14 : -0.14);
    const offsetY = 0.1 + slotOffset * 0.08;

    const elPos = getElementWorldPosition(targetEl, state.camera, state.size, targetZ, offsetX, offsetY);
    const microHoverX = motionEnabled ? Math.sin(t * 0.9) * 0.03 : 0;
    const microHoverY = motionEnabled ? Math.cos(t * 1.1) * 0.025 : 0;

    const targetX = (elPos ? elPos.x : config.baseX) + microHoverX;
    const targetY = (elPos ? elPos.y : config.baseY) + microHoverY;

    // Smooth critically-damped spring flight to each letter perch
    const stiffness = 7.2;
    const damping = 4.6;
    velRef.current.x += ((targetX - group.position.x) * stiffness - velRef.current.x * damping) * dt;
    velRef.current.y += ((targetY - group.position.y) * stiffness - velRef.current.y * damping) * dt;
    velRef.current.z += ((targetZ - group.position.z) * stiffness - velRef.current.z * damping) * dt;

    group.position.addScaledVector(velRef.current, dt);

    const distToPerch = Math.hypot(
      targetX - group.position.x,
      targetY - group.position.y,
      targetZ - group.position.z
    );
    const targetPerch = THREE.MathUtils.clamp(1.0 - distToPerch / 0.45, 0, 1);
    perchBlendRef.current = THREE.MathUtils.lerp(perchBlendRef.current, targetPerch, dt * 4.0);

    const vx = velRef.current.x;
    const restFacing = index % 2 === 0 ? 0.88 : -0.88;
    const targetRotY = vx > 0.08 ? 0.95 : vx < -0.08 ? -0.95 : restFacing;
    group.rotation.y = THREE.MathUtils.lerp(
      group.rotation.y,
      targetRotY + THREE.MathUtils.clamp(vx * 0.25, -0.35, 0.35),
      dt * 4.0
    );
    group.rotation.x = THREE.MathUtils.lerp(
      group.rotation.x,
      THREE.MathUtils.lerp(0.56, 0.42, perchBlendRef.current),
      dt * 4.0
    );
    group.rotation.z = THREE.MathUtils.lerp(
      group.rotation.z,
      THREE.MathUtils.clamp(-vx * 0.18, -0.25, 0.25),
      dt * 4.0
    );
  });

  return (
    <SwallowtailButterfly
      groupRef={groupRef}
      bodyBobRef={bodyBobRef}
      scale={config.scale}
      opacity={0.74}
      foreGeo={foreGeo}
      hindGeo={hindGeo}
      haloTexture={haloTexture}
      flapSpeed={config.flapSpeed}
      flapAmp={0.62}
      phase={config.phase}
      motionEnabled={motionEnabled}
      showHalo
      perchBlendRef={perchBlendRef}
    />
  );
}

function ButterflySwarmScene({ scrollProgressRef, activePageRef, motionEnabled }) {
  const mainGroupRef = useRef(null);
  const mainBodyBobRef = useRef(null);
  const butterflyPosRef = useRef(new THREE.Vector3(-1.45, 0.15, 0.45));
  const velRef = useRef(new THREE.Vector3(0, 0, 0));
  const perchBlendRef = useRef(0);
  const auraGeoRef = useRef(null);
  const spawnCursor = useRef(0);

  const forewingGeo = useMemo(() => createSilkyWingGeometry(true), []);
  const hindwingGeo = useMemo(() => createSilkyWingGeometry(false), []);
  const haloTexture = useMemo(() => createHaloTexture(), []);

  const babyConfigs = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const spread = (i - 5.5) * 0.42;
        return {
          id: `baby-${i}`,
          baseX: spread,
          baseY: -1.15 - (i % 4) * 0.32,
          baseZ: -0.6 + (i % 5) * 0.32,
          scale: 0.095 + (i % 4) * 0.025,
          phase: i * 1.25,
          speedX: 0.48 + (i % 5) * 0.1,
          speedY: 1.0 + (i % 3) * 0.2,
          speedZ: 0.42 + (i % 4) * 0.12,
          radiusX: 0.42 + (i % 3) * 0.22,
          radiusZ: 0.3 + (i % 3) * 0.15,
          flapSpeed: 5.8 + (i % 5) * 0.7,
        };
      }),
    []
  );

  const particleCount = 220;
  const particleState = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const lives = new Float32Array(particleCount);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 5.0;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 3.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.0;
      lives[i] = Math.random() * 0.45;
      sizes[i] = 0.28 + Math.random() * 0.65;
    }

    return { positions, velocities, lives, sizes };
  }, []);

  useFrame((state, delta) => {
    const butterfly = mainGroupRef.current;
    if (!butterfly) return;

    const dt = Math.min(delta, 0.05);
    const pageIdx = Math.min(PAGE_FALLBACK_X.length - 1, Math.max(0, activePageRef.current));
    const scroll = scrollProgressRef.current;
    const targetZ = 0.45 + Math.sin(scroll * Math.PI) * 0.25;

    // Target the exact heading letter [data-perch="pageIdx"] on the active page
    const perchTarget = getPerchWorldPosition(pageIdx, state.camera, state.size, targetZ);

    // Smooth spring physics so flight & landing on the letter feel organic, never stiff
    const stiffness = 8.5;
    const damping = 5.2;
    velRef.current.x += ((perchTarget.x - butterfly.position.x) * stiffness - velRef.current.x * damping) * dt;
    velRef.current.y += ((perchTarget.y - butterfly.position.y) * stiffness - velRef.current.y * damping) * dt;
    velRef.current.z += ((perchTarget.z - butterfly.position.z) * stiffness - velRef.current.z * damping) * dt;

    butterfly.position.addScaledVector(velRef.current, dt);
    butterflyPosRef.current.copy(butterfly.position);

    const distToPerch = butterfly.position.distanceTo(perchTarget);
    const targetPerch = THREE.MathUtils.clamp(1.0 - distToPerch / 0.55, 0, 1);
    perchBlendRef.current = THREE.MathUtils.lerp(perchBlendRef.current, targetPerch, dt * 4.0);

    const vx = velRef.current.x;
    const facingDir = vx > 0.08 ? 1.02 : vx < -0.08 ? -1.02 : pageIdx % 2 === 0 ? 0.92 : -0.92;
    const targetRotY = facingDir + THREE.MathUtils.clamp(vx * 0.25, -0.35, 0.35);
    const targetRotX = THREE.MathUtils.lerp(0.62, 0.45, perchBlendRef.current);
    const targetRotZ = THREE.MathUtils.clamp(-vx * 0.18, -0.28, 0.28);

    butterfly.rotation.y = THREE.MathUtils.lerp(butterfly.rotation.y, targetRotY, dt * 4.2);
    butterfly.rotation.x = THREE.MathUtils.lerp(butterfly.rotation.x, targetRotX, dt * 4.2);
    butterfly.rotation.z = THREE.MathUtils.lerp(butterfly.rotation.z, targetRotZ, dt * 4.2);

    const geo = auraGeoRef.current;
    if (geo) {
      const posAttr = geo.attributes.position;
      const lifeAttr = geo.attributes.aLife;
      const sizeAttr = geo.attributes.aSize;

      if (motionEnabled) {
        for (let s = 0; s < 3; s += 1) {
          const idx = spawnCursor.current;
          spawnCursor.current = (idx + 1) % particleCount;

          if (s < 2) {
            const wingSide = s === 0 ? -0.24 : 0.24;
            particleState.positions[idx * 3] =
              butterfly.position.x + wingSide + (Math.random() - 0.5) * 0.34;
            particleState.positions[idx * 3 + 1] =
              butterfly.position.y - 0.14 + (Math.random() - 0.5) * 0.24;
            particleState.positions[idx * 3 + 2] =
              butterfly.position.z + (Math.random() - 0.5) * 0.2;
          } else {
            particleState.positions[idx * 3] =
              butterfly.position.x * 0.65 + (Math.random() - 0.5) * 4.4;
            particleState.positions[idx * 3 + 1] = -0.8 - Math.random() * 1.4;
            particleState.positions[idx * 3 + 2] = (Math.random() - 0.5) * 1.4;
          }

          particleState.velocities[idx * 3] = (Math.random() - 0.5) * 0.24 - vx * 0.15;
          particleState.velocities[idx * 3 + 1] = -0.22 - Math.random() * 0.2;
          particleState.velocities[idx * 3 + 2] = (Math.random() - 0.5) * 0.2;

          particleState.lives[idx] = 1.0;
          particleState.sizes[idx] = 0.26 + Math.random() * 0.62;
        }
      }

      for (let i = 0; i < particleCount; i += 1) {
        if (particleState.lives[i] > 0) {
          particleState.positions[i * 3] += particleState.velocities[i * 3] * dt;
          particleState.positions[i * 3 + 1] += particleState.velocities[i * 3 + 1] * dt;
          particleState.positions[i * 3 + 2] += particleState.velocities[i * 3 + 2] * dt;
          particleState.lives[i] = Math.max(0, particleState.lives[i] - dt * 0.6);
        }
      }

      posAttr.needsUpdate = true;
      lifeAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
    }
  });

  return (
    <>
      <SwallowtailButterfly
        groupRef={mainGroupRef}
        bodyBobRef={mainBodyBobRef}
        scale={0.54}
        opacity={0.9}
        foreGeo={forewingGeo}
        hindGeo={hindwingGeo}
        haloTexture={haloTexture}
        flapSpeed={4.8}
        flapAmp={0.68}
        phase={0}
        motionEnabled={motionEnabled}
        showHalo
        perchBlendRef={perchBlendRef}
      />

      {babyConfigs.map((cfg, index) => (
        <MiniSwallowtail
          key={cfg.id}
          index={index}
          config={cfg}
          activePageRef={activePageRef}
          scrollProgressRef={scrollProgressRef}
          motionEnabled={motionEnabled}
          foreGeo={forewingGeo}
          hindGeo={hindwingGeo}
          haloTexture={haloTexture}
        />
      ))}

      <points>
        <bufferGeometry ref={auraGeoRef}>
          <bufferAttribute
            attach="attributes-position"
            args={[particleState.positions, 3]}
          />
          <bufferAttribute attach="attributes-aLife" args={[particleState.lives, 1]} />
          <bufferAttribute attach="attributes-aSize" args={[particleState.sizes, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={auraVertexShader}
          fragmentShader={auraFragmentShader}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

const PAGE_LIGHT_TARGETS = [
  { x: 0.34, y: 0.86 },
  { x: 0.72, y: 0.78 },
  { x: 0.28, y: 0.74 },
  { x: 0.62, y: 0.82 },
];

function NightAtmosphere({ scrollProgressRef, activePageRef, motionEnabled }) {
  const matRef = useRef(null);
  const bokehRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uLightX: { value: 0.34 },
      uLightY: { value: 0.86 },
    }),
    []
  );

  const bokehCount = 95;
  const bokehData = useMemo(() => {
    const positions = new Float32Array(bokehCount * 3);
    const sizes = new Float32Array(bokehCount);
    const alphas = new Float32Array(bokehCount);

    for (let i = 0; i < bokehCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 12.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
      positions[i * 3 + 2] = -3.4 + Math.random() * 3.8;
      sizes[i] = 0.25 + Math.random() * 0.95;
      alphas[i] = 0.025 + Math.random() * 0.065;
    }

    return { positions, sizes, alphas };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scroll = scrollProgressRef.current;
    const pageIdx = Math.min(PAGE_LIGHT_TARGETS.length - 1, Math.max(0, activePageRef.current));
    const lightTarget = PAGE_LIGHT_TARGETS[pageIdx];

    if (matRef.current) {
      if (motionEnabled) {
        matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      }
      matRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uScroll.value,
        scroll,
        dt * 2.4
      );
      matRef.current.uniforms.uLightX.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uLightX.value,
        lightTarget.x,
        dt * 1.4
      );
      matRef.current.uniforms.uLightY.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uLightY.value,
        lightTarget.y,
        dt * 1.4
      );
    }

    if (bokehRef.current) {
      const targetX = (lightTarget.x - 0.5) * -0.9;
      const targetY = scroll * 1.15;
      bokehRef.current.position.x = THREE.MathUtils.lerp(bokehRef.current.position.x, targetX, dt * 1.4);
      bokehRef.current.position.y = THREE.MathUtils.lerp(bokehRef.current.position.y, targetY, dt * 2.0);
      if (motionEnabled) {
        bokehRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.06;
      }
    }
  });

  return (
    <>
      <mesh position={[0, 0, -4.2]}>
        <planeGeometry args={[22, 14]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
          uniforms={uniforms}
          depthWrite={false}
        />
      </mesh>

      <points ref={bokehRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[bokehData.positions, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[bokehData.sizes, 1]} />
          <bufferAttribute attach="attributes-aAlpha" args={[bokehData.alphas, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={bokehVertexShader}
          fragmentShader={bokehFragmentShader}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

function createHDPetalGeometry() {
  // High-resolution parametric 3D petal mesh (24 x 32 segments) for HD curves & veins
  const geo = new THREE.PlaneGeometry(1, 1.38, 24, 32);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const rawX = pos.getX(i); // -0.5 .. 0.5
    const rawY = pos.getY(i); // -0.69 .. 0.69
    const v = (rawY + 0.69) / 1.38; // 0 (base) .. 1 (tip)
    const u = rawX * 2.0; // -1 .. 1

    // Sculpted lotus/peony petal silhouette
    const widthProfile = Math.pow(Math.sin(v * Math.PI), 0.68) * (0.58 - v * 0.1);
    const x = u * widthProfile;
    const y = v * 1.38;

    // 3D cupping + delicate outward tip curl + fine longitudinal petal veins
    const cup = (u * u) * 0.24 * Math.sin(v * Math.PI);
    const tipCurl = -Math.pow(Math.max(0, v - 0.62) / 0.38, 2.0) * 0.26;
    const veins = Math.cos(u * Math.PI * 7.0) * 0.008 * Math.sin(v * Math.PI);
    const arch = Math.sin(v * Math.PI) * 0.14;

    pos.setXYZ(i, x, y, cup + tipCurl + veins + arch);
  }

  geo.computeVertexNormals();
  return geo;
}

const petalVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vHeight;

  void main() {
    vUv = uv;
    vHeight = clamp(position.y / 1.38, 0.0, 1.0);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const petalFragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vHeight;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 1.9);

    // Subtle studio moonlight shading across the 3D petal curvature
    vec3 keyDir = normalize(vec3(0.35, 0.85, 0.5));
    float diffuse = max(dot(normal, keyDir), 0.0);

    // Delicate longitudinal silk veins
    float vein = 0.5 + 0.5 * cos((vUv.x - 0.5) * 44.0);
    float veinGlow = smoothstep(0.75, 1.0, vein) * (0.25 + 0.55 * vHeight);

    float pulse = 0.94 + 0.06 * sin(uTime * 1.4);

    vec3 deepRoot = vec3(0.025, 0.06, 0.13);
    vec3 sapphireMid = vec3(0.08, 0.26, 0.52);
    vec3 iceTip = vec3(0.42, 0.78, 0.98);
    vec3 rimGlow = vec3(0.78, 0.94, 1.0);

    vec3 col = mix(deepRoot, sapphireMid, smoothstep(0.05, 0.65, vHeight) + diffuse * 0.28);
    col = mix(col, iceTip, smoothstep(0.58, 1.0, vHeight) * 0.58 + veinGlow * 0.22);
    col += rimGlow * fresnel * 0.52;
    col *= pulse;

    float alpha = (0.48 + vHeight * 0.34 + fresnel * 0.22) * uOpacity;
    gl_FragColor = vec4(col, clamp(alpha, 0.18, 0.86));
  }
`;

function BloomingFlower({ config, petalGeo, scrollProgressRef, motionEnabled }) {
  const flowerRef = useRef(null);
  const innerRefs = useRef([]);
  const midRefs = useRef([]);
  const outerRefs = useRef([]);

  const petalMatUniforms = useMemo(
    () => ({
      uOpacity: { value: config.opacity },
      uTime: { value: config.phase },
    }),
    [config.opacity, config.phase]
  );

  const stamens = useMemo(
    () =>
      Array.from({ length: 10 }, (_, idx) => {
        const angle = (idx / 10) * Math.PI * 2;
        return {
          angle,
          tilt: 0.26 + (idx % 3) * 0.08,
          height: 0.28 + (idx % 2) * 0.08,
        };
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime + config.phase;
    const scroll = scrollProgressRef.current;

    if (motionEnabled) {
      petalMatUniforms.uTime.value = t;
    }

    // Smoothly bloom from graceful half-open bud to lush full bloom as user scrolls & breathes
    const targetBloom = THREE.MathUtils.clamp(
      0.52 + Math.sin(scroll * Math.PI * 0.85) * 0.42 + (motionEnabled ? Math.sin(t * 0.48) * 0.08 : 0),
      0.35,
      1.05
    );

    innerRefs.current.forEach((mesh) => {
      if (!mesh) return;
      const targetTilt = THREE.MathUtils.lerp(-0.22, -0.52, targetBloom);
      mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetTilt, dt * 2.2);
    });

    midRefs.current.forEach((mesh) => {
      if (!mesh) return;
      const targetTilt = THREE.MathUtils.lerp(-0.48, -0.92, targetBloom);
      mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetTilt, dt * 2.2);
    });

    outerRefs.current.forEach((mesh) => {
      if (!mesh) return;
      const targetTilt = THREE.MathUtils.lerp(-0.75, -1.24, targetBloom);
      mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetTilt, dt * 2.2);
    });

    if (flowerRef.current && motionEnabled) {
      flowerRef.current.rotation.z = Math.sin(t * 0.35) * 0.04;
      flowerRef.current.rotation.y = config.rotY + Math.sin(t * 0.22) * 0.08;
    }
  });

  const innerCount = 5;
  const midCount = 7;
  const outerCount = 9;

  return (
    <group
      ref={flowerRef}
      position={[config.x, config.y, config.z]}
      rotation={[0.52, config.rotY, 0]}
      scale={config.scale}
    >
      {/* Luminous Flower Core & Stamen Filaments */}
      <mesh position={[0, 0.08, 0]}>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial
          color="#BAE6FD"
          emissive="#38BDF8"
          emissiveIntensity={0.85}
          roughness={0.3}
        />
      </mesh>

      {stamens.map((s, idx) => (
        <group key={`stamen-${idx}`} rotation={[0, s.angle, 0]}>
          <group rotation={[s.tilt, 0, 0]}>
            <mesh position={[0, s.height * 0.5, 0]}>
              <cylinderGeometry args={[0.006, 0.01, s.height, 8]} />
              <meshBasicMaterial color="#7DD3FC" transparent opacity={0.75} />
            </mesh>
            <mesh position={[0, s.height, 0]}>
              <sphereGeometry args={[0.024, 10, 10]} />
              <meshBasicMaterial color="#E0F2FE" />
            </mesh>
          </group>
        </group>
      ))}

      {/* Inner Cupped Petals */}
      {Array.from({ length: innerCount }, (_, i) => (
        <group key={`inner-${i}`} rotation={[0, (i / innerCount) * Math.PI * 2, 0]}>
          <mesh
            ref={(el) => {
              innerRefs.current[i] = el;
            }}
            geometry={petalGeo}
            rotation={[-0.36, 0, 0]}
            scale={[0.68, 0.68, 0.68]}
          >
            <shaderMaterial
              vertexShader={petalVertexShader}
              fragmentShader={petalFragmentShader}
              uniforms={petalMatUniforms}
              side={THREE.DoubleSide}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Middle Staggered Petals */}
      {Array.from({ length: midCount }, (_, i) => (
        <group key={`mid-${i}`} rotation={[0, ((i + 0.5) / midCount) * Math.PI * 2, 0]}>
          <mesh
            ref={(el) => {
              midRefs.current[i] = el;
            }}
            geometry={petalGeo}
            rotation={[-0.68, 0, 0]}
            scale={[0.88, 0.88, 0.88]}
          >
            <shaderMaterial
              vertexShader={petalVertexShader}
              fragmentShader={petalFragmentShader}
              uniforms={petalMatUniforms}
              side={THREE.DoubleSide}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Outer Blooming Petals */}
      {Array.from({ length: outerCount }, (_, i) => (
        <group key={`outer-${i}`} rotation={[0, (i / outerCount) * Math.PI * 2, 0]}>
          <mesh
            ref={(el) => {
              outerRefs.current[i] = el;
            }}
            geometry={petalGeo}
            rotation={[-0.98, 0, 0]}
          >
            <shaderMaterial
              vertexShader={petalVertexShader}
              fragmentShader={petalFragmentShader}
              uniforms={petalMatUniforms}
              side={THREE.DoubleSide}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BotanicalHorizon({ scrollProgressRef, motionEnabled }) {
  const groupRef = useRef(null);
  const petalGeo = useMemo(() => createHDPetalGeometry(), []);

  const blossoms = useMemo(
    () => [
      { x: -3.25, y: -2.45, z: -1.25, scale: 0.92, rotY: 0.25, opacity: 0.62, phase: 0.0 },
      { x: -1.45, y: -2.62, z: -0.65, scale: 1.12, rotY: -0.35, opacity: 0.78, phase: 1.2 },
      { x: 0.32, y: -2.72, z: -0.95, scale: 1.24, rotY: 0.12, opacity: 0.74, phase: 2.4 },
      { x: 2.15, y: -2.55, z: -0.75, scale: 1.04, rotY: -0.22, opacity: 0.76, phase: 3.6 },
      { x: 3.55, y: -2.4, z: -1.35, scale: 0.88, rotY: 0.42, opacity: 0.58, phase: 4.8 },
    ],
    []
  );

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const scroll = scrollProgressRef.current;
    // Slide smoothly out during mid-sections, rising back gracefully near the footer
    const targetY = -scroll * 2.1 + Math.max(0, scroll - 0.72) * 1.55;
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, dt * 2.2);

    if (motionEnabled) {
      group.rotation.z = Math.sin(state.clock.elapsedTime * 0.22) * 0.012;
    }
  });

  return (
    <group ref={groupRef}>
      {blossoms.map((b, bIdx) => (
        <BloomingFlower
          key={`blossom-${bIdx}`}
          config={b}
          petalGeo={petalGeo}
          scrollProgressRef={scrollProgressRef}
          motionEnabled={motionEnabled}
        />
      ))}
    </group>
  );
}

const CAMERA_PAGE_TARGETS = [
  { pos: [0, -0.15, 7.0], look: [0, 0, 0] },
  { pos: [0.45, -0.25, 6.25], look: [0.15, -0.1, 0] },
  { pos: [-0.4, -0.1, 6.55], look: [-0.12, 0.05, 0] },
  { pos: [0.2, -0.2, 6.0], look: [0.08, -0.05, 0] },
];

function CameraRig({ activePageRef, motionEnabled }) {
  const lookTarget = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((state, delta) => {
    if (!motionEnabled) return;
    const dt = Math.min(delta, 0.05);
    const pageIdx = Math.min(CAMERA_PAGE_TARGETS.length - 1, Math.max(0, activePageRef.current));
    const target = CAMERA_PAGE_TARGETS[pageIdx];

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, target.pos[0], dt * 1.6);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, target.pos[1], dt * 1.6);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, target.pos[2], dt * 1.6);

    lookTarget.current.x = THREE.MathUtils.lerp(lookTarget.current.x, target.look[0], dt * 1.6);
    lookTarget.current.y = THREE.MathUtils.lerp(lookTarget.current.y, target.look[1], dt * 1.6);
    lookTarget.current.z = THREE.MathUtils.lerp(lookTarget.current.z, target.look[2], dt * 1.6);

    state.camera.lookAt(lookTarget.current);
  });

  return null;
}

export default function Scene3D({ scrollProgressRef, activePageRef, motionEnabled }) {
  return (
    <div className="canvas-backdrop" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, -0.15, 7.0], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[0, 6, 4]} intensity={1.35} color="#BAE6FD" />
        <CameraRig activePageRef={activePageRef} motionEnabled={motionEnabled} />
        <NightAtmosphere
          scrollProgressRef={scrollProgressRef}
          activePageRef={activePageRef}
          motionEnabled={motionEnabled}
        />
        <BotanicalHorizon scrollProgressRef={scrollProgressRef} motionEnabled={motionEnabled} />
        <ButterflySwarmScene
          scrollProgressRef={scrollProgressRef}
          activePageRef={activePageRef}
          motionEnabled={motionEnabled}
        />
      </Canvas>
    </div>
  );
}
