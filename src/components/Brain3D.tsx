import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { REGION_BY_ID, type RegionId } from '../data/regions';
import { burden, heatColor, type Disease } from '../data/diseases';
import { pill } from './Controls';
import { Callout, HoverLabel } from './Page';

const MODEL_URL = `${import.meta.env.BASE_URL}models/brain.glb`;

/** Mesh names look like "hippocampus_lh"; strip the hemisphere suffix. */
function regionOf(name: string): RegionId | null {
  const id = name.replace(/_(lh|rh|mid)$/, '');
  return id in REGION_BY_ID ? (id as RegionId) : null;
}

const isCortexShell = (name: string) => {
  const r = regionOf(name);
  return name.startsWith('medialwall') || (r !== null && REGION_BY_ID[r].group === 'Cortex');
};

interface Props {
  disease: Disease | null;
  stage: number;
  selected: RegionId;
  onSelect: (id: RegionId) => void;
  viewSwitch: ReactNode;
}

interface SceneProps extends Omit<Props, 'viewSwitch'> {
  xray: boolean;
  slice: number; // 0..1, fraction of brain height kept from the bottom
  hovered: RegionId | null;
  onHover: (id: RegionId | null, e?: ThreeEvent<PointerEvent>) => void;
  callout: RefObject<HTMLDivElement | null>;
}

const TISSUE_CORTEX = new THREE.Color('#a8c6db');
const TISSUE_DEEP = new THREE.Color('#7fa6c2');
const SELECTED = new THREE.Color('#2c628b');

/**
 * Glass-like tissue: when see-through, surfaces facing the viewer fade away and
 * edges stay visible, so the folds still read against a light background.
 */
function makeTissue(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0 });
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `#include <opaque_fragment>
      if (opacity < 1.0) {
        float rim = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
        gl_FragColor.a = opacity * mix(0.35, 1.9, rim * rim);
      }`,
    );
  };
  return mat;
}

function BrainModel({ disease, stage, selected, onSelect, xray, slice, hovered, onHover, callout }: SceneProps) {
  const { scene } = useGLTF(MODEL_URL);
  const { gl } = useThree();

  // One material per mesh so each region can glow independently.
  const meshes = useMemo(() => {
    const list: THREE.Mesh[] = [];
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const m = o as THREE.Mesh;
        m.material = makeTissue();
        m.geometry.computeVertexNormals();
        list.push(m);
      }
    });
    return list;
  }, [scene]);

  const bounds = useMemo(() => new THREE.Box3().setFromObject(scene), [scene]);
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);
  const sliceY = THREE.MathUtils.lerp(bounds.min.y, bounds.max.y, slice);

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  useEffect(() => {
    clipPlane.constant = sliceY;
  }, [clipPlane, sliceY]);

  useEffect(() => {
    for (const m of meshes) {
      const mat = m.material as THREE.MeshStandardMaterial;
      const region = regionOf(m.name);
      const shell = isCortexShell(m.name);
      const b = disease && region ? burden(disease, region, stage) : 0;
      const isSelected = region === selected;
      const isHovered = region !== null && region === hovered;

      // Affected tissue keeps its heat color even when selected; the callout marks it.
      if (b > 0) mat.color.set(heatColor(b));
      else if (isSelected) mat.color.copy(SELECTED);
      else mat.color.copy(shell ? TISSUE_CORTEX : TISSUE_DEEP);
      mat.emissive.copy(mat.color);
      mat.emissiveIntensity = isHovered ? 0.35 : b > 0 ? 0.2 : 0;

      const glass = shell && xray;
      mat.transparent = glass;
      mat.opacity = glass ? (b > 0 || isSelected ? 0.5 : 0.3) : 1;
      mat.depthWrite = !glass;
      mat.side = THREE.DoubleSide; // shows the cut face when slicing
      mat.clippingPlanes = slice < 0.999 ? [clipPlane] : [];
      mat.needsUpdate = true;
      m.renderOrder = shell ? 1 : 0;
    }
  }, [meshes, disease, stage, selected, hovered, xray, slice, clipPlane]);

  // Centers of the selected region's meshes (one per hemisphere, or a single midline one).
  const centers = useMemo(
    () =>
      meshes
        .filter((m) => regionOf(m.name) === selected)
        .map((m) => new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3())),
    [meshes, selected],
  );

  // Keep the callout attached to whichever side of the region faces the viewer.
  const point = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }) => {
    if (!callout.current || centers.length === 0) return;
    const near = centers.reduce((a, c) => (c.distanceToSquared(camera.position) < a.distanceToSquared(camera.position) ? c : a));
    point.copy(near).project(camera);
    callout.current.style.setProperty('--x', String(THREE.MathUtils.clamp((point.x + 1) / 2, 0, 1)));
    callout.current.style.setProperty('--y', String(THREE.MathUtils.clamp((1 - point.y) / 2, 0, 1)));
  });

  /**
   * Pick the region under the pointer. Skips hits on the clipped-away part,
   * and in x-ray mode looks through the cortex to deep structures behind it.
   */
  const pick = (e: ThreeEvent<PointerEvent | MouseEvent>): RegionId | null => {
    const hits = e.intersections.filter((h) => slice >= 0.999 || h.point.y <= sliceY);
    const named = hits.map((h) => ({ h, r: regionOf(h.object.name) }));
    if (xray) {
      const deep = named.find(({ h, r }) => r && !isCortexShell(h.object.name));
      if (deep) return deep.r;
    }
    const first = named.find(({ h }) => !h.object.name.startsWith('medialwall'));
    return first?.r ?? null;
  };

  return (
    <group
      onPointerMove={(e) => {
        e.stopPropagation();
        onHover(pick(e), e);
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation();
        const r = pick(e);
        if (r) onSelect(r);
      }}
    >
      <primitive object={scene} />
      {slice < 0.999 && (
        <mesh position={[0, sliceY, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[1.9, 1.9]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

/** Aim slightly high so the brain sits low in the frame, leaving room for the callout. */
const TARGET_Y = 0.07;

/** Puts the camera back on the default left-lateral view. */
function CameraRig({ resetKey }: { resetKey: number }) {
  const { camera, controls, size } = useThree();
  // Step back on narrow screens so the whole brain fits.
  const back = Math.max(1, 1.3 / (size.width / size.height));
  useEffect(() => {
    camera.position.set(-2.8 * back, 0.48 * back, 0.64 * back);
    camera.lookAt(0, TARGET_Y, 0);
    (controls as unknown as { target?: THREE.Vector3; update?: () => void } | null)?.target?.set(0, TARGET_Y, 0);
    (controls as unknown as { update?: () => void } | null)?.update?.();
  }, [resetKey, camera, controls, back]);
  return null;
}

export default function Brain3D({ disease, stage, selected, onSelect, viewSwitch }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const callout = useRef<HTMLDivElement>(null);
  const [xray, setXray] = useState(true);
  const [slice, setSlice] = useState(1);
  const [autoRotate, setAutoRotate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hovered, setHovered] = useState<RegionId | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const onHover = (id: RegionId | null, e?: ThreeEvent<PointerEvent>) => {
    setHovered(id);
    const box = wrap.current?.getBoundingClientRect();
    if (id && e && box) setTip({ x: e.nativeEvent.clientX - box.left, y: e.nativeEvent.clientY - box.top });
    else setTip(null);
  };

  return (
    <div>
      <div
        ref={wrap}
        className={`relative h-[clamp(320px,54svh,600px)] w-full ${hovered ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <Canvas
          flat
          camera={{ fov: 35, near: 0.05, far: 50, position: [-2.8, 0.48, 0.64] }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          onPointerMissed={() => setHovered(null)}
        >
          <ambientLight intensity={1.7} />
          <directionalLight position={[-3, 4, 2]} intensity={1.7} />
          <directionalLight position={[3, 2, -3]} intensity={0.9} color="#dcebf5" />
          <Suspense fallback={null}>
            <BrainModel
              disease={disease}
              stage={stage}
              selected={selected}
              onSelect={onSelect}
              xray={xray}
              slice={slice}
              hovered={hovered}
              onHover={onHover}
              callout={callout}
            />
          </Suspense>
          <OrbitControls
            makeDefault
            enablePan={false}
            minDistance={1.3}
            maxDistance={5}
            autoRotate={autoRotate}
            autoRotateSpeed={0.5}
            onStart={() => setAutoRotate(false)}
          />
          <CameraRig resetKey={resetKey} />
        </Canvas>

        <Callout ref={callout} name={REGION_BY_ID[selected].name} />
        {hovered && hovered !== selected && tip && (
          <HoverLabel name={REGION_BY_ID[hovered].name} x={tip.x} y={tip.y} width={wrap.current?.clientWidth ?? 0} />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        {viewSwitch}
        <div className="flex flex-wrap gap-2">
          <button className={pill(xray)} onClick={() => setXray(!xray)} aria-pressed={xray}>
            See-through
          </button>
          <button className={pill(autoRotate)} onClick={() => setAutoRotate(!autoRotate)} aria-pressed={autoRotate}>
            Rotate
          </button>
          <button
            className={pill(false)}
            onClick={() => {
              setResetKey((k) => k + 1);
              setSlice(1);
            }}
          >
            Reset
          </button>
        </div>
        <label className="flex min-w-48 flex-1 items-center gap-3">
          Slice
          <input
            type="range"
            className="soft-range min-w-0 flex-1"
            min={0.15}
            max={1}
            step={0.01}
            value={slice}
            onChange={(e) => setSlice(Number(e.target.value))}
            aria-label="Slice height"
          />
        </label>
      </div>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
