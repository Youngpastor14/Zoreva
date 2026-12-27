import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { FlavourConfig } from '../data/brand';
import {
  createBrushedAluminumMaps,
  createCanLabelTexture,
  createCondensationMaps,
  createContactShadowTexture,
} from '../lib/canLabel';

interface HeroCan3DProps {
  flavour: FlavourConfig;
  reducedMotion: boolean;
  isVisible: boolean;
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

const isMobileOrWeak = (() => {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowMem = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4;
  const narrow = window.innerWidth < 768;
  return lowMem || lowCores || narrow;
})();

const MAX_ROT_Y = THREE.MathUtils.degToRad(25);
const CAN_RADIUS = 0.68;

const _dummy = new THREE.Object3D();
const _targetColor = new THREE.Color();
const _normalScaleVec = new THREE.Vector2();

function buildCanRadiusAtY(y: number): number {
  if (y < -1.16) return 0.59;
  if (y < -1.03) {
    const t = (y + 1.16) / 0.13;
    return THREE.MathUtils.lerp(0.58, CAN_RADIUS, t);
  }
  if (y <= 1.03) return CAN_RADIUS;
  if (y <= 1.26) {
    const t = (y - 1.03) / 0.23;
    return THREE.MathUtils.lerp(CAN_RADIUS, 0.558, t);
  }
  return 0.558;
}

/**
 * Smaller, flatter, organic clinging water droplet geometry.
 * Back sits flush on the aluminium/label surface with zero gap.
 */
export function createFlatDropletGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.0135, 12, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    if (z < 0) {
      z *= 0.12;
    } else {
      z *= 0.48;
    }

    const sag = 1.0 - y * 6.5;
    x *= Math.max(0.78, sag);
    x += Math.sin(y * 120 + z * 50) * 0.0008;
    y *= 1.14;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function ResponsiveCameraRig() {
  const { camera, size } = useThree();

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = Math.max(0.45, size.width / Math.max(1, size.height));
    const vFov = THREE.MathUtils.degToRad(persp.fov);

    const targetHeight = 3.65;
    const targetWidth = 2.05;

    const distForHeight = targetHeight / (2 * Math.tan(vFov / 2));
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const distForWidth = targetWidth / (2 * Math.tan(hFov / 2));

    const idealZ = Math.max(distForHeight, distForWidth);
    persp.position.set(0, 0.06, idealZ);
    persp.lookAt(0, 0.02, 0);
    persp.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

interface StaticDrop {
  angle: number;
  y: number;
  radius: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  formDelay: number;
  currentLife: number;
}

interface SlidingDrop {
  angle: number;
  baseAngle: number;
  y: number;
  vy: number;
  radius: number;
  scale: number;
  phase: 'waiting' | 'gathering' | 'sliding';
  timer: number;
  waitDuration: number;
  wobblePhase: number;
  trail: { angle: number; y: number; r: number; age: number; scale: number }[];
  trailSpawnAcc: number;
}

const MAX_TRAIL_BEADS_PER_DROP = 20;

function ZorevaHeroScene({
  flavour,
  reducedMotion,
  pointerRef,
  dragTargetYRef,
  isDraggingRef,
}: {
  flavour: FlavourConfig;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  dragTargetYRef: React.MutableRefObject<number>;
  isDraggingRef: React.MutableRefObject<boolean>;
}) {
  const { gl } = useThree();
  const canGroupRef = useRef<THREE.Group>(null);
  const labelMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const staticDropsRef = useRef<THREE.InstancedMesh>(null);
  const slidingDropsRef = useRef<THREE.InstancedMesh>(null);
  const trailBeadsRef = useRef<THREE.InstancedMesh>(null);

  const [fontsVersion, setFontsVersion] = useState(0);

  useEffect(() => {
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsVersion((v) => v + 1);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const prevFlavourIdRef = useRef<string>(flavour.id);
  const spinOffsetRef = useRef(0);
  const spinTargetRef = useRef(0);

  useEffect(() => {
    if (prevFlavourIdRef.current !== flavour.id) {
      prevFlavourIdRef.current = flavour.id;
      if (!reducedMotion) {
        spinTargetRef.current += Math.PI * 2;
      }
    }
  }, [flavour.id, reducedMotion]);

  const labelTexture = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createCanLabelTexture(flavour, maxAniso);
  }, [flavour, gl, fontsVersion]);

  useEffect(() => {
    return () => {
      labelTexture.dispose();
    };
  }, [labelTexture]);

  const mistMaps = useMemo(() => createCondensationMaps(), []);
  const aluminumMaps = useMemo(() => createBrushedAluminumMaps(), []);
  const shadowTex = useMemo(() => createContactShadowTexture(), []);

  useEffect(() => {
    return () => {
      mistMaps.normalMap.dispose();
      mistMaps.roughnessMap.dispose();
      aluminumMaps.albedo.dispose();
      aluminumMaps.roughnessMap.dispose();
      shadowTex.dispose();
    };
  }, [mistMaps, aluminumMaps, shadowTex]);

  const geometries = useMemo(() => {
    const labelGeo = new THREE.CylinderGeometry(
      CAN_RADIUS + 0.002,
      CAN_RADIUS + 0.002,
      2.06,
      96,
      1,
      true
    );
    labelGeo.rotateY(Math.PI);

    const coreGeo = new THREE.CylinderGeometry(
      CAN_RADIUS - 0.004,
      CAN_RADIUS - 0.004,
      2.06,
      48
    );

    const bottomPoints = [
      new THREE.Vector2(0.0, -1.08),
      new THREE.Vector2(0.24, -1.11),
      new THREE.Vector2(0.42, -1.18),
      new THREE.Vector2(0.51, -1.245),
      new THREE.Vector2(0.56, -1.245),
      new THREE.Vector2(0.585, -1.19),
      new THREE.Vector2(0.64, -1.11),
      new THREE.Vector2(CAN_RADIUS + 0.002, -1.028),
    ];
    const bottomGeo = new THREE.LatheGeometry(bottomPoints, 96);

    const topPoints = [
      new THREE.Vector2(CAN_RADIUS + 0.002, 1.028),
      new THREE.Vector2(0.672, 1.09),
      new THREE.Vector2(0.642, 1.155),
      new THREE.Vector2(0.598, 1.225),
      new THREE.Vector2(0.562, 1.285),
      new THREE.Vector2(0.556, 1.32),
      new THREE.Vector2(0.592, 1.348),
      new THREE.Vector2(0.598, 1.384),
      new THREE.Vector2(0.57, 1.406),
      new THREE.Vector2(0.532, 1.386),
      new THREE.Vector2(0.52, 1.334),
      new THREE.Vector2(0.0, 1.332),
    ];
    const topGeo = new THREE.LatheGeometry(topPoints, 96);

    const grooveGeo = new THREE.TorusGeometry(0.475, 0.011, 12, 64);
    grooveGeo.rotateX(Math.PI / 2);

    const scoreShape = new THREE.Shape();
    scoreShape.absellipse(0, 0, 0.145, 0.175, 0, Math.PI * 2, false, 0);
    const scoreGeo = new THREE.ShapeGeometry(scoreShape, 32);
    scoreGeo.rotateX(-Math.PI / 2);

    const tabShape = new THREE.Shape();
    tabShape.moveTo(-0.075, -0.2);
    tabShape.bezierCurveTo(-0.095, -0.26, 0.095, -0.26, 0.075, -0.2);
    tabShape.lineTo(0.112, 0.11);
    tabShape.bezierCurveTo(0.122, 0.2, -0.122, 0.2, -0.112, 0.11);
    tabShape.closePath();

    const hole = new THREE.Path();
    hole.absellipse(0, 0.04, 0.056, 0.074, 0, Math.PI * 2, true, 0);
    tabShape.holes.push(hole);

    const tabGeo = new THREE.ExtrudeGeometry(tabShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.007,
      bevelSegments: 2,
    });
    tabGeo.rotateX(Math.PI / 2);

    const rivetGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.03, 20);
    const dropletGeo = createFlatDropletGeometry();

    return {
      labelGeo,
      coreGeo,
      bottomGeo,
      topGeo,
      grooveGeo,
      scoreGeo,
      tabGeo,
      rivetGeo,
      dropletGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const staticDropCount = isSoftwareGl || isMobileOrWeak ? 78 : 172;
  const slidingDropCount = isSoftwareGl || isMobileOrWeak ? 3 : 5;
  const totalTrailBeads = slidingDropCount * MAX_TRAIL_BEADS_PER_DROP;

  const staticDropsRefData = useRef<StaticDrop[] | null>(null);
  if (
    !staticDropsRefData.current ||
    staticDropsRefData.current.length !== staticDropCount
  ) {
    const arr: StaticDrop[] = [];
    let s = 7243;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < staticDropCount; i++) {
      // Keep direct center wordmark extra readable with smaller droplets mostly on flanks & lower/upper bands
      const angle =
        i % 3 !== 0 ? (rand() - 0.5) * Math.PI * 1.15 : rand() * Math.PI * 2;
      const y = -0.94 + rand() * 1.98;
      const overLogo = Math.abs(angle) < 0.34 && y > -0.1 && y < 0.36;
      const sizeBase = overLogo
        ? 0.32 + rand() * 0.42
        : 0.38 + Math.pow(rand(), 1.9) * 0.92;
      arr.push({
        angle,
        y,
        // Seated right on the surface so nothing ever floats
        radius: buildCanRadiusAtY(y) + 0.0018,
        scaleX: sizeBase * (0.86 + rand() * 0.24),
        scaleY: sizeBase * (1.0 + rand() * 0.32),
        scaleZ: sizeBase * (0.28 + rand() * 0.14),
        formDelay: rand() * 1.0,
        currentLife: 1,
      });
    }
    staticDropsRefData.current = arr;
  }

  const slidingDropsRefData = useRef<SlidingDrop[] | null>(null);
  if (
    !slidingDropsRefData.current ||
    slidingDropsRefData.current.length !== slidingDropCount
  ) {
    const angles = [-0.52, 0.46, -0.34, 0.62, -0.7];
    slidingDropsRefData.current = Array.from(
      { length: slidingDropCount },
      (_, i) => ({
        angle: angles[i % angles.length],
        baseAngle: angles[i % angles.length],
        y: 0.72 + (i % 3) * 0.16,
        vy: 0,
        radius: buildCanRadiusAtY(0.75) + 0.0022,
        scale: 0.001,
        phase: 'waiting',
        timer: i * 1.5 + 1.4,
        waitDuration: 3.8 + (i % 3) * 1.8,
        wobblePhase: i * 2.1,
        trail: [],
        trailSpawnAcc: 0,
      })
    );
  }

  const mountTimeRef = useRef<number | null>(null);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (mountTimeRef.current === null) {
      mountTimeRef.current = state.clock.getElapsedTime();
    }
    const age = state.clock.getElapsedTime() - mountTimeRef.current;
    const t = state.clock.getElapsedTime();

    const riseProgress = reducedMotion
      ? 1
      : 1 - Math.pow(1 - Math.min(1, age / 1.15), 3);
    const riseY = (1 - riseProgress) * -0.9;

    const frostProgress = reducedMotion
      ? 1
      : THREE.MathUtils.clamp((age - 0.35) / 1.45, 0, 1);

    // Keep mist normal subtle so the 4K label text stays razor sharp
    if (labelMatRef.current) {
      const nScale = 0.02 + frostProgress * 0.22;
      _normalScaleVec.set(nScale, nScale);
      labelMatRef.current.normalScale.copy(_normalScaleVec);
    }

    spinOffsetRef.current = THREE.MathUtils.damp(
      spinOffsetRef.current,
      spinTargetRef.current,
      3.8,
      dt
    );

    if (canGroupRef.current) {
      const idleYaw = reducedMotion
        ? 0
        : Math.sin(t * 0.36) * THREE.MathUtils.degToRad(9);
      const pointerYaw = reducedMotion
        ? 0
        : pointerRef.current.x * THREE.MathUtils.degToRad(14);
      const targetLocalYaw = isDraggingRef.current
        ? dragTargetYRef.current
        : THREE.MathUtils.clamp(
            dragTargetYRef.current * 0.96 + pointerYaw * 0.35 + idleYaw * 0.55,
            -MAX_ROT_Y,
            MAX_ROT_Y
          );

      if (!isDraggingRef.current) {
        dragTargetYRef.current = THREE.MathUtils.damp(
          dragTargetYRef.current,
          0,
          1.4,
          dt
        );
      }

      const finalYaw = targetLocalYaw + spinOffsetRef.current;
      const targetRotX = reducedMotion ? -0.02 : -0.025 + pointerRef.current.y * 0.07;
      const targetRotZ = reducedMotion ? -0.035 : -0.045 - pointerRef.current.x * 0.025;
      const breathY = reducedMotion ? 0 : Math.sin(t * 0.95) * 0.035;

      canGroupRef.current.rotation.y = THREE.MathUtils.damp(
        canGroupRef.current.rotation.y,
        finalYaw,
        5.0,
        dt
      );
      canGroupRef.current.rotation.x = THREE.MathUtils.damp(
        canGroupRef.current.rotation.x,
        targetRotX,
        4.2,
        dt
      );
      canGroupRef.current.rotation.z = THREE.MathUtils.damp(
        canGroupRef.current.rotation.z,
        targetRotZ,
        4.2,
        dt
      );
      canGroupRef.current.position.y = THREE.MathUtils.damp(
        canGroupRef.current.position.y,
        riseY + breathY,
        4.6,
        dt
      );
    }

    if (rimLightRef.current) {
      _targetColor.set(flavour.theme.canGlow);
      rimLightRef.current.color.lerp(_targetColor, 1 - Math.exp(-5 * dt));
    }

    // Surface-locked sliding drops (reset cleanly at lower rim so none float in air)
    const sDrops = slidingDropsRefData.current;
    const sMesh = slidingDropsRef.current;
    const tMesh = trailBeadsRef.current;
    const staticDrops = staticDropsRefData.current;

    if (sDrops && sMesh && tMesh && staticDrops) {
      let trailCursor = 0;

      for (let i = 0; i < sDrops.length; i++) {
        const d = sDrops[i];

        for (let k = d.trail.length - 1; k >= 0; k--) {
          d.trail[k].age += dt;
          if (d.trail[k].age > 4.0) {
            d.trail.splice(k, 1);
          }
        }

        if (!reducedMotion && frostProgress > 0.75) {
          if (d.phase === 'waiting') {
            d.timer -= dt;
            d.scale = 0.001;
            if (d.timer <= 0) {
              d.phase = 'gathering';
              d.timer = 0.85;
              d.angle = d.baseAngle + Math.sin(t + i * 3.1) * 0.14;
              d.y = 0.68 + Math.cos(t * 0.7 + i) * 0.2;
              d.vy = 0;
              d.radius = buildCanRadiusAtY(d.y) + 0.0022;
            }
          } else if (d.phase === 'gathering') {
            d.timer -= dt;
            const p = 1 - Math.max(0, d.timer / 0.85);
            d.scale = THREE.MathUtils.lerp(0.4, 1.28, p);
            if (d.timer <= 0) {
              d.phase = 'sliding';
              d.vy = 0.08;
              d.trailSpawnAcc = 0;
            }
          } else if (d.phase === 'sliding') {
            d.vy = Math.min(0.95, d.vy + dt * 0.28);
            const prevY = d.y;
            d.y -= d.vy * dt;
            d.angle += Math.sin(t * 6.0 + d.wobblePhase) * 0.05 * dt;
            d.radius = buildCanRadiusAtY(d.y) + 0.0022;

            d.trailSpawnAcc += Math.abs(prevY - d.y);
            if (d.trailSpawnAcc > 0.052) {
              d.trailSpawnAcc = 0;
              d.trail.unshift({
                angle: d.angle,
                y: prevY,
                r: buildCanRadiusAtY(prevY) + 0.0014,
                age: 0,
                scale: 0.44 + Math.random() * 0.18,
              });
              if (d.trail.length > MAX_TRAIL_BEADS_PER_DROP) {
                d.trail.pop();
              }
            }

            for (let j = 0; j < staticDrops.length; j++) {
              const sd = staticDrops[j];
              if (sd.currentLife <= 0.1) continue;
              const dAngle = Math.abs(
                Math.atan2(
                  Math.sin(sd.angle - d.angle),
                  Math.cos(sd.angle - d.angle)
                )
              );
              const dY = Math.abs(sd.y - d.y);
              if (dAngle < 0.07 && dY < 0.055) {
                sd.currentLife = 0;
                d.scale = Math.min(1.62, d.scale + 0.08);
                d.vy += 0.04;
              }
            }

            // Terminate right at the lower rim so no droplet ever detaches and floats
            if (d.y <= -1.03) {
              d.phase = 'waiting';
              d.timer = d.waitDuration;
              d.scale = 0.001;
            }
          }
        } else {
          d.scale = 0.001;
        }

        _dummy.position.set(
          Math.sin(d.angle) * d.radius,
          d.y,
          Math.cos(d.angle) * d.radius
        );
        _dummy.rotation.set(0, d.angle, 0);
        _dummy.scale.set(d.scale * 0.85, d.scale * 1.28, d.scale * 0.38);
        _dummy.updateMatrix();
        sMesh.setMatrixAt(i, _dummy.matrix);

        for (let k = 0; k < d.trail.length && trailCursor < totalTrailBeads; k++) {
          const tb = d.trail[k];
          const fade = Math.max(0, 1 - tb.age / 4.0);
          _dummy.position.set(
            Math.sin(tb.angle) * tb.r,
            tb.y,
            Math.cos(tb.angle) * tb.r
          );
          _dummy.rotation.set(0, tb.angle, 0);
          _dummy.scale.set(
            tb.scale * 0.45 * fade,
            tb.scale * 1.7 * fade,
            tb.scale * 0.16 * fade
          );
          _dummy.updateMatrix();
          tMesh.setMatrixAt(trailCursor++, _dummy.matrix);
        }
      }

      _dummy.position.set(0, -20, 0);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      while (trailCursor < totalTrailBeads) {
        tMesh.setMatrixAt(trailCursor++, _dummy.matrix);
      }

      sMesh.instanceMatrix.needsUpdate = true;
      tMesh.instanceMatrix.needsUpdate = true;
    }

    const stMesh = staticDropsRef.current;
    if (stMesh && staticDrops) {
      for (let i = 0; i < staticDrops.length; i++) {
        const sd = staticDrops[i];
        if (sd.currentLife < 1) {
          sd.currentLife = Math.min(1, sd.currentLife + dt * 0.1);
        }
        const emerge = reducedMotion
          ? 1
          : THREE.MathUtils.clamp((age - 0.55 - sd.formDelay) / 0.85, 0, 1);
        const factor = emerge * sd.currentLife;

        _dummy.position.set(
          Math.sin(sd.angle) * sd.radius,
          sd.y,
          Math.cos(sd.angle) * sd.radius
        );
        _dummy.rotation.set(0, sd.angle, 0);
        _dummy.scale.set(
          sd.scaleX * factor,
          sd.scaleY * factor,
          sd.scaleZ * factor
        );
        _dummy.updateMatrix();
        stMesh.setMatrixAt(i, _dummy.matrix);
      }
      stMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <ResponsiveCameraRig />

      <Environment
        resolution={isSoftwareGl || isMobileOrWeak ? 128 : 256}
        frames={1}
        environmentIntensity={1.05}
      >
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFF4E6"
          position={[4, 2.5, 4]}
          rotation={[0, -0.7, 0]}
          scale={[3.2, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#FFF8F0"
          position={[-4.5, 0.4, 2.2]}
          rotation={[0, 1.05, 0]}
          scale={[0.42, 8.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#FFE8C2"
          position={[4.6, 0.2, 1.6]}
          rotation={[0, -1.1, 0]}
          scale={[0.38, 8.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#FFF4E6"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={8}
        />
        <Lightformer
          form="circle"
          intensity={1.2}
          color={flavour.theme.gold}
          position={[0, -3.5, -2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={6}
        />
      </Environment>

      <hemisphereLight args={['#FFF4E6', '#2B0B17', 0.45]} />
      <directionalLight
        position={[3.5, 4.2, 4.8]}
        intensity={1.35}
        color="#FFF4E6"
      />
      <pointLight
        ref={rimLightRef}
        position={[0.4, 0.8, -3.4]}
        intensity={6.5}
        distance={10}
        decay={2}
        color={flavour.theme.canGlow}
      />

      <group ref={canGroupRef}>
        <mesh geometry={geometries.coreGeo}>
          <meshStandardMaterial color="#CFC6BE" metalness={0.9} roughness={0.28} />
        </mesh>

        <mesh geometry={geometries.labelGeo}>
          <meshPhysicalMaterial
            ref={labelMatRef}
            map={labelTexture}
            normalMap={mistMaps.normalMap}
            normalScale={[0.02, 0.02]}
            roughnessMap={mistMaps.roughnessMap}
            roughness={1.0}
            metalness={0.14}
            clearcoat={0.58}
            clearcoatRoughness={0.22}
          />
        </mesh>

        <mesh geometry={geometries.bottomGeo}>
          <meshPhysicalMaterial
            map={aluminumMaps.albedo}
            roughnessMap={aluminumMaps.roughnessMap}
            roughness={1.0}
            metalness={0.96}
            clearcoat={0.18}
          />
        </mesh>

        <mesh geometry={geometries.topGeo}>
          <meshPhysicalMaterial
            map={aluminumMaps.albedo}
            roughnessMap={aluminumMaps.roughnessMap}
            roughness={1.0}
            metalness={0.97}
            clearcoat={0.22}
          />
        </mesh>

        <mesh geometry={geometries.grooveGeo} position={[0, 1.335, 0]}>
          <meshStandardMaterial color="#9E948C" metalness={0.92} roughness={0.32} />
        </mesh>

        <mesh geometry={geometries.scoreGeo} position={[0, 1.336, 0.21]}>
          <meshStandardMaterial color="#B5ABA3" metalness={0.86} roughness={0.36} />
        </mesh>

        <mesh
          geometry={geometries.tabGeo}
          position={[0, 1.362, -0.05]}
          rotation={[0.04, 0, 0]}
        >
          <meshPhysicalMaterial
            color="#EEE7E1"
            metalness={0.96}
            roughness={0.2}
            clearcoat={0.25}
          />
        </mesh>

        <mesh geometry={geometries.rivetGeo} position={[0, 1.348, -0.04]}>
          <meshStandardMaterial color="#B5ABA3" metalness={0.94} roughness={0.24} />
        </mesh>

        {/* Smaller, clearer, flatter surface-bound condensation droplets */}
        <instancedMesh
          ref={staticDropsRef}
          args={[geometries.dropletGeo, undefined, staticDropCount]}
          frustumCulled={false}
        >
          <meshPhysicalMaterial
            color="#EEF5F7"
            metalness={0.08}
            roughness={0.02}
            ior={1.333}
            reflectivity={1.0}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
            envMapIntensity={2.6}
            transparent
            opacity={0.32}
            depthWrite={false}
          />
        </instancedMesh>

        {/* Surface-locked sliding drops */}
        <instancedMesh
          ref={slidingDropsRef}
          args={[geometries.dropletGeo, undefined, slidingDropCount]}
          frustumCulled={false}
        >
          <meshPhysicalMaterial
            color="#F0F7F9"
            metalness={0.1}
            roughness={0.02}
            ior={1.333}
            reflectivity={1.0}
            clearcoat={1.0}
            clearcoatRoughness={0.015}
            envMapIntensity={2.8}
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </instancedMesh>

        {/* Subtle fading wet trail behind sliding drops */}
        <instancedMesh
          ref={trailBeadsRef}
          args={[geometries.dropletGeo, undefined, totalTrailBeads]}
          frustumCulled={false}
        >
          <meshPhysicalMaterial
            color="#E0EDF0"
            metalness={0.06}
            roughness={0.04}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            envMapIntensity={2.2}
            transparent
            opacity={0.2}
            depthWrite={false}
          />
        </instancedMesh>
      </group>

      <mesh position={[0, -1.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.1, 2.1]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          depthWrite={false}
          opacity={0.78}
        />
      </mesh>
    </>
  );
}

export default function HeroCan3D({
  flavour,
  reducedMotion,
  isVisible,
}: HeroCan3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragTargetYRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastDragXRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastDragXRef.current = e.clientX;
      el.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);

      if (isDraggingRef.current) {
        const dx = e.clientX - lastDragXRef.current;
        lastDragXRef.current = e.clientX;
        dragTargetYRef.current = THREE.MathUtils.clamp(
          dragTargetYRef.current + dx * 0.0085,
          -MAX_ROT_Y,
          MAX_ROT_Y
        );
      }
    };

    const endDrag = () => {
      isDraggingRef.current = false;
    };

    const onPointerLeave = () => {
      if (!isDraggingRef.current) {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
    el.addEventListener('pointerleave', onPointerLeave);

    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', endDrag);
      el.removeEventListener('pointercancel', endDrag);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-pan-y cursor-grab active:cursor-grabbing"
      aria-label={`Interactive 3D ZOREVA ${flavour.name} sparkling zobo can`}
    >
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        dpr={isSoftwareGl ? 1 : isMobileOrWeak ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.06, 5.8], fov: 34 }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <ZorevaHeroScene
          flavour={flavour}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          dragTargetYRef={dragTargetYRef}
          isDraggingRef={isDraggingRef}
        />
      </Canvas>
    </div>
  );
}
