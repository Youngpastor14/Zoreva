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

const MAX_ROT_Y = THREE.MathUtils.degToRad(25); // Strict ±25° readability clamp
const CAN_RADIUS = 0.68;

// Pre-allocated math helpers outside render loop (zero GC)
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
 * Custom irregular teardrop/beaded water droplet geometry (not a plain sphere).
 * Flat back sits flush on the aluminium surface; domed face bulges slightly lower
 * under gravity so studio reflections read as authentic clinging water.
 */
function createIrregularDropletGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.022, 12, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Flatten back side so droplet adheres tightly to the can
    if (z < 0) z *= 0.25;

    // Slight gravity sag: wider & fuller near bottom, tapered slightly at top
    const sag = 1.0 - y * 5.2;
    x *= Math.max(0.76, sag);
    // Subtle organic asymmetry
    x += Math.sin(y * 90 + z * 40) * 0.0016;
    y *= 1.18;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted soft hibiscus petal geometry for atmospheric background depth.
 */
function createPetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.34);
  shape.bezierCurveTo(-0.22, -0.18, -0.32, 0.18, -0.12, 0.34);
  shape.bezierCurveTo(-0.02, 0.4, 0.02, 0.4, 0.12, 0.34);
  shape.bezierCurveTo(0.32, 0.18, 0.22, -0.18, 0, -0.34);

  const geo = new THREE.ShapeGeometry(shape, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Gentle organic cup curve along both axes
    const cup = (x * x) * 1.4 - (y * y) * 0.55;
    pos.setZ(i, cup);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Chamfered ice cube geometry for subtle chilled depth around the hero.
 */
function createIceCubeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const s = 0.24;
  const r = 0.055;
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.055,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

/**
 * Fits the complete 330ml can inside the canvas with generous breathing room
 * on every viewport aspect ratio from 360px portrait phones to widescreen desktops.
 */
function ResponsiveCameraRig() {
  const { camera, size } = useThree();

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = Math.max(0.45, size.width / Math.max(1, size.height));
    const vFov = THREE.MathUtils.degToRad(persp.fov);

    // Full can height (~2.68) + slight margin for base shadow & pull tab = 3.55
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
  currentLife: number; // 1 = full size, shrinks to 0 when swept up by a sliding drop
}

interface SlidingDrop {
  angle: number;
  baseAngle: number;
  y: number;
  vy: number;
  radius: number;
  scale: number;
  phase: 'waiting' | 'gathering' | 'sliding' | 'falling';
  timer: number;
  waitDuration: number;
  wobblePhase: number;
  fallX: number;
  fallZ: number;
  trail: { angle: number; y: number; r: number; age: number; scale: number }[];
  trailSpawnAcc: number;
}

const MAX_TRAIL_BEADS_PER_DROP = 22;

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
  const petalsGroupRef = useRef<THREE.Group>(null);
  const iceGroupRef = useRef<THREE.Group>(null);

  const [fontsVersion, setFontsVersion] = useState(0);

  // Re-bake high-res label once Fraunces & Inter finish loading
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

  // Flavour change full 360° celebratory spin tracker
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

  // Procedural label texture
  const labelTexture = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createCanLabelTexture(flavour, maxAniso);
  }, [flavour, gl, fontsVersion]);

  useEffect(() => {
    return () => {
      labelTexture.dispose();
    };
  }, [labelTexture]);

  // Procedural mist condensation normal/roughness maps + brushed aluminum + shadow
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

  // Accurate 330ml aluminium can composite geometries
  const geometries = useMemo(() => {
    // Label sleeve sitting tightly between lower taper and upper shoulder
    const labelGeo = new THREE.CylinderGeometry(
      CAN_RADIUS + 0.002,
      CAN_RADIUS + 0.002,
      2.06,
      96,
      1,
      true
    );
    labelGeo.rotateY(Math.PI);

    // Solid internal aluminium core
    const coreGeo = new THREE.CylinderGeometry(
      CAN_RADIUS - 0.004,
      CAN_RADIUS - 0.004,
      2.06,
      48
    );

    // Concave bottom dome + foot rim + lower taper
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

    // Smooth curved tapered shoulder + neck + rolled top chime + recessed lid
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

    // Lid recessed seam groove
    const grooveGeo = new THREE.TorusGeometry(0.475, 0.011, 12, 64);
    grooveGeo.rotateX(Math.PI / 2);

    // Scored drink aperture ellipse ring
    const scoreShape = new THREE.Shape();
    scoreShape.absellipse(0, 0, 0.145, 0.175, 0, Math.PI * 2, false, 0);
    const scoreGeo = new THREE.ShapeGeometry(scoreShape, 32);
    scoreGeo.rotateX(-Math.PI / 2);

    // Realistic beveled pull tab with finger loop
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

    // Irregular water droplet + trail bead geometries
    const dropletGeo = createIrregularDropletGeometry();
    const petalGeo = createPetalGeometry();
    const iceGeo = createIceCubeGeometry();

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
      petalGeo,
      iceGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const staticDropCount = isSoftwareGl || isMobileOrWeak ? 74 : 168;
  const slidingDropCount = isSoftwareGl || isMobileOrWeak ? 4 : 6;
  const totalTrailBeads = slidingDropCount * MAX_TRAIL_BEADS_PER_DROP;

  // Deterministic static droplet distribution across the curved can body & shoulder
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
      // Bias slightly more droplets onto the front viewing arc for crisp macro realism
      const biasFront = i % 3 !== 0;
      const angle = biasFront
        ? (rand() - 0.5) * Math.PI * 1.15
        : rand() * Math.PI * 2;
      const y = -0.96 + rand() * 2.12;
      const sizeBase = 0.42 + Math.pow(rand(), 1.8) * 1.38;
      arr.push({
        angle,
        y,
        radius: buildCanRadiusAtY(y) + 0.004,
        scaleX: sizeBase * (0.86 + rand() * 0.28),
        scaleY: sizeBase * (1.02 + rand() * 0.42),
        scaleZ: sizeBase * (0.45 + rand() * 0.24),
        formDelay: rand() * 1.1,
        currentLife: 1,
      });
    }
    staticDropsRefData.current = arr;
  }

  // Gravity-driven sliding drop pool
  const slidingDropsRefData = useRef<SlidingDrop[] | null>(null);
  if (
    !slidingDropsRefData.current ||
    slidingDropsRefData.current.length !== slidingDropCount
  ) {
    const angles = [-0.58, 0.34, -0.18, 0.62, -0.82, 0.14];
    slidingDropsRefData.current = Array.from(
      { length: slidingDropCount },
      (_, i) => ({
        angle: angles[i % angles.length],
        baseAngle: angles[i % angles.length],
        y: 0.72 + (i % 3) * 0.18,
        vy: 0,
        radius: buildCanRadiusAtY(0.75) + 0.006,
        scale: 0.2,
        phase: 'waiting',
        timer: i * 1.35 + 1.2,
        waitDuration: 3.4 + (i % 3) * 1.6,
        wobblePhase: i * 2.1,
        fallX: 0,
        fallZ: 0,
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

    // 1. Load rise-in ease (0 -> 1 over ~1.1s)
    const riseProgress = reducedMotion
      ? 1
      : 1 - Math.pow(1 - Math.min(1, age / 1.15), 3);
    const riseY = (1 - riseProgress) * -0.9;

    // 2. Gradual frost mist & droplet emergence after can settles
    const frostProgress = reducedMotion
      ? 1
      : THREE.MathUtils.clamp((age - 0.35) / 1.45, 0, 1);

    if (labelMatRef.current) {
      const nScale = 0.04 + frostProgress * 0.42;
      _normalScaleVec.set(nScale, nScale);
      labelMatRef.current.normalScale.copy(_normalScaleVec);
    }

    // 3. Weighted rotation capped strictly at ±25°, plus single 360° flavour spin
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

      // Gentle return inertia when not dragging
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

    // 4. Smoothly tint rear rim accent light on flavour change
    if (rimLightRef.current) {
      _targetColor.set(flavour.theme.canGlow);
      rimLightRef.current.color.lerp(_targetColor, 1 - Math.exp(-5 * dt));
    }

    // 5. Update sliding gravity drops & their fading wet trails
    const sDrops = slidingDropsRefData.current;
    const sMesh = slidingDropsRef.current;
    const tMesh = trailBeadsRef.current;
    const staticDrops = staticDropsRefData.current;

    if (sDrops && sMesh && tMesh && staticDrops) {
      let trailCursor = 0;

      for (let i = 0; i < sDrops.length; i++) {
        const d = sDrops[i];

        // Age & fade existing trail beads
        for (let k = d.trail.length - 1; k >= 0; k--) {
          d.trail[k].age += dt;
          if (d.trail[k].age > 4.2) {
            d.trail.splice(k, 1);
          }
        }

        if (!reducedMotion && frostProgress > 0.75) {
          if (d.phase === 'waiting') {
            d.timer -= dt;
            d.scale = 0.001;
            if (d.timer <= 0) {
              d.phase = 'gathering';
              d.timer = 0.9;
              d.angle = d.baseAngle + (Math.sin(t + i * 3.1) * 0.16);
              d.y = 0.65 + (Math.cos(t * 0.7 + i) * 0.24);
              d.vy = 0;
              d.radius = buildCanRadiusAtY(d.y) + 0.006;
            }
          } else if (d.phase === 'gathering') {
            d.timer -= dt;
            const p = 1 - Math.max(0, d.timer / 0.9);
            d.scale = THREE.MathUtils.lerp(0.5, 1.85, p);
            if (d.timer <= 0) {
              d.phase = 'sliding';
              d.vy = 0.09;
              d.trailSpawnAcc = 0;
            }
          } else if (d.phase === 'sliding') {
            // Realistic sticky-slip gravity acceleration + subtle meander
            d.vy = Math.min(1.15, d.vy + dt * 0.34);
            const prevY = d.y;
            d.y -= d.vy * dt;
            d.angle += Math.sin(t * 6.5 + d.wobblePhase) * 0.06 * dt;
            d.radius = buildCanRadiusAtY(d.y) + 0.006;

            // Leave a wet glistening trail strip behind the drop
            d.trailSpawnAcc += Math.abs(prevY - d.y);
            if (d.trailSpawnAcc > 0.055) {
              d.trailSpawnAcc = 0;
              d.trail.unshift({
                angle: d.angle,
                y: prevY,
                r: buildCanRadiusAtY(prevY) + 0.003,
                age: 0,
                scale: 0.58 + Math.random() * 0.25,
              });
              if (d.trail.length > MAX_TRAIL_BEADS_PER_DROP) {
                d.trail.pop();
              }
            }

            // Pick up smaller static droplets in its downward path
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
              if (dAngle < 0.085 && dY < 0.065) {
                sd.currentLife = 0;
                d.scale = Math.min(2.35, d.scale + 0.14);
                d.vy += 0.05;
              }
            }

            // Detach and fall cleanly off the bottom rim
            if (d.y <= -1.16) {
              d.phase = 'falling';
              d.fallX = Math.sin(d.angle) * d.radius;
              d.fallZ = Math.cos(d.angle) * d.radius;
              d.vy = Math.max(0.85, d.vy);
            }
          } else if (d.phase === 'falling') {
            d.vy += dt * 3.8;
            d.y -= d.vy * dt;
            if (d.y < -2.4) {
              d.phase = 'waiting';
              d.timer = d.waitDuration;
              d.scale = 0.001;
            }
          }
        } else {
          d.scale = 0.001;
        }

        // Write sliding drop matrix
        if (d.phase === 'falling') {
          _dummy.position.set(d.fallX, d.y, d.fallZ);
          _dummy.rotation.set(0, d.angle, 0);
          _dummy.scale.set(d.scale * 0.72, d.scale * 1.45, d.scale * 0.72);
        } else {
          _dummy.position.set(
            Math.sin(d.angle) * d.radius,
            d.y,
            Math.cos(d.angle) * d.radius
          );
          _dummy.rotation.set(0, d.angle, 0);
          _dummy.scale.set(d.scale * 0.92, d.scale * 1.38, d.scale * 0.6);
        }
        _dummy.updateMatrix();
        sMesh.setMatrixAt(i, _dummy.matrix);

        // Write wet trail beads for this drop
        for (let k = 0; k < d.trail.length && trailCursor < totalTrailBeads; k++) {
          const tb = d.trail[k];
          const fade = Math.max(0, 1 - tb.age / 4.2);
          _dummy.position.set(
            Math.sin(tb.angle) * tb.r,
            tb.y,
            Math.cos(tb.angle) * tb.r
          );
          _dummy.rotation.set(0, tb.angle, 0);
          _dummy.scale.set(
            tb.scale * 0.55 * fade,
            tb.scale * 1.85 * fade,
            tb.scale * 0.24 * fade
          );
          _dummy.updateMatrix();
          tMesh.setMatrixAt(trailCursor++, _dummy.matrix);
        }
      }

      // Hide unused trail instances
      _dummy.position.set(0, -20, 0);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      while (trailCursor < totalTrailBeads) {
        tMesh.setMatrixAt(trailCursor++, _dummy.matrix);
      }

      sMesh.instanceMatrix.needsUpdate = true;
      tMesh.instanceMatrix.needsUpdate = true;
    }

    // 6. Update static droplets (gradual frost emergence + slow regrowth after being swept)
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

    // 7. Gentle subtle drift on deep hibiscus petals and ice cubes
    if (petalsGroupRef.current && !reducedMotion) {
      petalsGroupRef.current.children.forEach((child, idx) => {
        child.rotation.z += dt * (idx % 2 === 0 ? 0.06 : -0.05);
        child.rotation.x = Math.sin(t * 0.4 + idx * 1.4) * 0.28;
        child.position.y += Math.sin(t * 0.55 + idx * 1.9) * dt * 0.04;
      });
    }
    if (iceGroupRef.current && !reducedMotion) {
      iceGroupRef.current.children.forEach((child, idx) => {
        child.rotation.y += dt * (idx % 2 === 0 ? 0.08 : -0.07);
        child.rotation.x = Math.sin(t * 0.38 + idx * 2.1) * 0.22 + 0.3;
        child.position.y += Math.sin(t * 0.48 + idx * 1.2) * dt * 0.03;
      });
    }
  });

  return (
    <>
      <ResponsiveCameraRig />

      {/* Studio photography Environment built with drei Lightformers */}
      <Environment
        resolution={isSoftwareGl || isMobileOrWeak ? 128 : 256}
        frames={1}
        environmentIntensity={1.05}
      >
        {/* Primary warm softbox key light */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFF4E6"
          position={[4, 2.5, 4]}
          rotation={[0, -0.7, 0]}
          scale={[3.2, 6, 1]}
        />
        {/* Left vertical studio rim strip (iconic aluminum edge sheen) */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#FFF8F0"
          position={[-4.5, 0.4, 2.2]}
          rotation={[0, 1.05, 0]}
          scale={[0.42, 8.5, 1]}
        />
        {/* Right vertical studio rim strip */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#FFE8C2"
          position={[4.6, 0.2, 1.6]}
          rotation={[0, -1.1, 0]}
          scale={[0.38, 8.5, 1]}
        />
        {/* Soft overhead fill dome */}
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#FFF4E6"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={8}
        />
        {/* Subtle rear warm glow bounce */}
        <Lightformer
          form="circle"
          intensity={1.2}
          color={flavour.theme.gold}
          position={[0, -3.5, -2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={6}
        />
      </Environment>

      {/* Subtle directional key + cool/warm ambient balance */}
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

      {/* Subtle atmospheric hibiscus petals at varied depths (kept soft & behind can) */}
      <group ref={petalsGroupRef}>
        <mesh
          geometry={geometries.petalGeo}
          position={[-1.48, 0.72, -1.5]}
          rotation={[0.28, 0.4, 0.65]}
          scale={0.82}
        >
          <meshStandardMaterial
            color="#9C1238"
            roughness={0.72}
            metalness={0.04}
            side={THREE.DoubleSide}
            transparent
            opacity={0.58}
          />
        </mesh>
        <mesh
          geometry={geometries.petalGeo}
          position={[1.55, -0.58, -1.9]}
          rotation={[-0.22, -0.5, -0.85]}
          scale={0.95}
        >
          <meshStandardMaterial
            color="#D7193F"
            roughness={0.76}
            metalness={0.04}
            side={THREE.DoubleSide}
            transparent
            opacity={0.44}
          />
        </mesh>
        <mesh
          geometry={geometries.petalGeo}
          position={[1.28, 1.05, -2.5]}
          rotation={[0.32, 0.25, 1.25]}
          scale={0.68}
        >
          <meshStandardMaterial
            color="#6A0B26"
            roughness={0.8}
            metalness={0.04}
            side={THREE.DoubleSide}
            transparent
            opacity={0.48}
          />
        </mesh>
      </group>

      {/* Subtle chamfered ice cubes at deep chilled planes */}
      <group ref={iceGroupRef}>
        <mesh
          geometry={geometries.iceGeo}
          position={[-1.36, -0.82, -1.7]}
          rotation={[0.4, 0.6, 0.25]}
          scale={0.82}
        >
          <meshPhysicalMaterial
            color="#F2EBF0"
            roughness={0.14}
            metalness={0.06}
            clearcoat={1}
            clearcoatRoughness={0.08}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
        <mesh
          geometry={geometries.iceGeo}
          position={[1.44, 0.18, -2.1]}
          rotation={[0.25, -0.5, 0.4]}
          scale={0.72}
        >
          <meshPhysicalMaterial
            color="#FFF4E6"
            roughness={0.18}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.1}
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Main composite 330ml ZOREVA can */}
      <group ref={canGroupRef}>
        {/* Internal aluminium core */}
        <mesh geometry={geometries.coreGeo}>
          <meshStandardMaterial color="#CFC6BE" metalness={0.9} roughness={0.28} />
        </mesh>

        {/* Semi-gloss clearcoated label with mist normal & roughness maps */}
        <mesh geometry={geometries.labelGeo}>
          <meshPhysicalMaterial
            ref={labelMatRef}
            map={labelTexture}
            normalMap={mistMaps.normalMap}
            normalScale={[0.04, 0.04]}
            roughnessMap={mistMaps.roughnessMap}
            roughness={1.0}
            metalness={0.14}
            clearcoat={0.58}
            clearcoatRoughness={0.22}
          />
        </mesh>

        {/* Concave brushed aluminum bottom base */}
        <mesh geometry={geometries.bottomGeo}>
          <meshPhysicalMaterial
            map={aluminumMaps.albedo}
            roughnessMap={aluminumMaps.roughnessMap}
            roughness={1.0}
            metalness={0.96}
            clearcoat={0.18}
          />
        </mesh>

        {/* Tapered shoulder, neck & rolled top chime */}
        <mesh geometry={geometries.topGeo}>
          <meshPhysicalMaterial
            map={aluminumMaps.albedo}
            roughnessMap={aluminumMaps.roughnessMap}
            roughness={1.0}
            metalness={0.97}
            clearcoat={0.22}
          />
        </mesh>

        {/* Recessed lid groove */}
        <mesh geometry={geometries.grooveGeo} position={[0, 1.335, 0]}>
          <meshStandardMaterial color="#9E948C" metalness={0.92} roughness={0.32} />
        </mesh>

        {/* Scored drink aperture */}
        <mesh geometry={geometries.scoreGeo} position={[0, 1.336, 0.21]}>
          <meshStandardMaterial color="#B5ABA3" metalness={0.86} roughness={0.36} />
        </mesh>

        {/* Beveled pull tab */}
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

        {/* Central pull-tab rivet */}
        <mesh geometry={geometries.rivetGeo} position={[0, 1.348, -0.04]}>
          <meshStandardMaterial color="#B5ABA3" metalness={0.94} roughness={0.24} />
        </mesh>

        {/* Clear reflective/refractive static condensation droplets on the surface */}
        <instancedMesh
          ref={staticDropsRef}
          args={[geometries.dropletGeo, undefined, staticDropCount]}
          frustumCulled={false}
        >
          <meshPhysicalMaterial
            color="#DDE8EC"
            metalness={0.08}
            roughness={0.03}
            ior={1.333}
            reflectivity={1.0}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
            envMapIntensity={2.5}
            transparent
            opacity={0.44}
            depthWrite={false}
          />
        </instancedMesh>

        {/* Larger sliding gravity drops hugging the can */}
        <instancedMesh
          ref={slidingDropsRef}
          args={[geometries.dropletGeo, undefined, slidingDropCount]}
          frustumCulled={false}
        >
          <meshPhysicalMaterial
            color="#E8F1F4"
            metalness={0.1}
            roughness={0.02}
            ior={1.333}
            reflectivity={1.0}
            clearcoat={1.0}
            clearcoatRoughness={0.015}
            envMapIntensity={2.8}
            transparent
            opacity={0.56}
            depthWrite={false}
          />
        </instancedMesh>

        {/* Fading wet trails left behind sliding drops */}
        <instancedMesh
          ref={trailBeadsRef}
          args={[geometries.dropletGeo, undefined, totalTrailBeads]}
          frustumCulled={false}
        >
          <meshPhysicalMaterial
            color="#D0E0E5"
            metalness={0.06}
            roughness={0.05}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            envMapIntensity={2.2}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </instancedMesh>
      </group>

      {/* Soft grounded studio contact shadow */}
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
