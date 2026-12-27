import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { FlavourConfig } from '../data/brand';
import {
  createBrushedAluminumMaps,
  createCanLabelTexture,
  createCondensationMaps,
  createContactShadowTexture,
} from '../lib/canLabel';
import { createFlatDropletGeometry } from './HeroCan3D';

const CAN_RADIUS = 0.68;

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

function StillCameraRig() {
  const { camera, size } = useThree();
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = Math.max(0.45, size.width / Math.max(1, size.height));
    const vFov = THREE.MathUtils.degToRad(persp.fov);
    const distForHeight = 3.5 / (2 * Math.tan(vFov / 2));
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const distForWidth = 1.95 / (2 * Math.tan(hFov / 2));
    persp.position.set(0, 0.08, Math.max(distForHeight, distForWidth));
    persp.lookAt(0, 0.02, 0);
    persp.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function StillCanMesh({ flavour }: { flavour: FlavourConfig }) {
  const { gl, invalidate } = useThree();
  const dropsRef = useRef<THREE.InstancedMesh>(null);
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

  const labelTexture = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createCanLabelTexture(flavour, maxAniso);
  }, [flavour, gl, fontsVersion]);

  const mistMaps = useMemo(() => createCondensationMaps(), []);
  const aluminumMaps = useMemo(() => createBrushedAluminumMaps(), []);
  const shadowTex = useMemo(() => createContactShadowTexture(), []);

  useEffect(() => {
    invalidate();
  }, [labelTexture, invalidate]);

  useEffect(() => {
    return () => {
      labelTexture.dispose();
    };
  }, [labelTexture]);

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

    const bottomGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, -1.08),
        new THREE.Vector2(0.24, -1.11),
        new THREE.Vector2(0.42, -1.18),
        new THREE.Vector2(0.51, -1.245),
        new THREE.Vector2(0.56, -1.245),
        new THREE.Vector2(0.585, -1.19),
        new THREE.Vector2(0.64, -1.11),
        new THREE.Vector2(CAN_RADIUS + 0.002, -1.028),
      ],
      96
    );

    const topGeo = new THREE.LatheGeometry(
      [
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
      ],
      96
    );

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

    return { labelGeo, coreGeo, bottomGeo, topGeo, grooveGeo, scoreGeo, tabGeo, rivetGeo, dropletGeo };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const dropCount = 110;

  useEffect(() => {
    const mesh = dropsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let s = 4421;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < dropCount; i++) {
      const angle = (rand() - 0.5) * Math.PI * 1.1;
      const y = -0.92 + rand() * 1.94;
      const r = buildCanRadiusAtY(y) + 0.0018;
      const overLogo = Math.abs(angle) < 0.34 && y > -0.1 && y < 0.36;
      const sz = overLogo ? 0.3 + rand() * 0.38 : 0.36 + Math.pow(rand(), 1.8) * 0.85;
      dummy.position.set(Math.sin(angle) * r, y, Math.cos(angle) * r);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(sz * 0.9, sz * 1.12, sz * 0.3);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [invalidate]);

  return (
    <>
      <StillCameraRig />

      <Environment resolution={128} frames={1} environmentIntensity={1.05}>
        <Lightformer form="rect" intensity={2.6} color="#FFF4E6" position={[4, 2.5, 4]} rotation={[0, -0.7, 0]} scale={[3.2, 6, 1]} />
        <Lightformer form="rect" intensity={4.2} color="#FFF8F0" position={[-4.5, 0.4, 2.2]} rotation={[0, 1.05, 0]} scale={[0.42, 8.5, 1]} />
        <Lightformer form="rect" intensity={3.6} color="#FFE8C2" position={[4.6, 0.2, 1.6]} rotation={[0, -1.1, 0]} scale={[0.38, 8.5, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#FFF4E6" position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={8} />
      </Environment>

      <hemisphereLight args={['#FFF4E6', '#2B0B17', 0.45]} />
      <directionalLight position={[3.5, 4.2, 4.8]} intensity={1.35} color="#FFF4E6" />
      <pointLight position={[0.4, 0.8, -3.4]} intensity={6.5} distance={10} decay={2} color={flavour.theme.canGlow} />

      <group rotation={[-0.03, -0.1, -0.04]}>
        <mesh geometry={geometries.coreGeo}>
          <meshStandardMaterial color="#CFC6BE" metalness={0.9} roughness={0.28} />
        </mesh>

        <mesh geometry={geometries.labelGeo}>
          <meshPhysicalMaterial
            map={labelTexture}
            normalMap={mistMaps.normalMap}
            normalScale={[0.2, 0.2]}
            roughnessMap={mistMaps.roughnessMap}
            roughness={1.0}
            metalness={0.14}
            clearcoat={0.58}
            clearcoatRoughness={0.22}
          />
        </mesh>

        <mesh geometry={geometries.bottomGeo}>
          <meshPhysicalMaterial map={aluminumMaps.albedo} roughnessMap={aluminumMaps.roughnessMap} roughness={1.0} metalness={0.96} clearcoat={0.18} />
        </mesh>

        <mesh geometry={geometries.topGeo}>
          <meshPhysicalMaterial map={aluminumMaps.albedo} roughnessMap={aluminumMaps.roughnessMap} roughness={1.0} metalness={0.97} clearcoat={0.22} />
        </mesh>

        <mesh geometry={geometries.grooveGeo} position={[0, 1.335, 0]}>
          <meshStandardMaterial color="#9E948C" metalness={0.92} roughness={0.32} />
        </mesh>

        <mesh geometry={geometries.scoreGeo} position={[0, 1.336, 0.21]}>
          <meshStandardMaterial color="#B5ABA3" metalness={0.86} roughness={0.36} />
        </mesh>

        <mesh geometry={geometries.tabGeo} position={[0, 1.362, -0.05]} rotation={[0.04, 0, 0]}>
          <meshPhysicalMaterial color="#EEE7E1" metalness={0.96} roughness={0.2} clearcoat={0.25} />
        </mesh>

        <mesh geometry={geometries.rivetGeo} position={[0, 1.348, -0.04]}>
          <meshStandardMaterial color="#B5ABA3" metalness={0.94} roughness={0.24} />
        </mesh>

        <instancedMesh ref={dropsRef} args={[geometries.dropletGeo, undefined, dropCount]} frustumCulled={false}>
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
      </group>

      <mesh position={[0, -1.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.1, 2.1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.78} />
      </mesh>
    </>
  );
}

export default function StoryCanStill({ flavour }: { flavour: FlavourConfig }) {
  return (
    <div
      className="w-full h-full flex items-center justify-center"
      role="img"
      aria-label={`Still 3D render of the chilled ZOREVA ${flavour.name} 330ml can with fine condensation`}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [0, 0.08, 5.8], fov: 34 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <StillCanMesh flavour={flavour} />
      </Canvas>
    </div>
  );
}
