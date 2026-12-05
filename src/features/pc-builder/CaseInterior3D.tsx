import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Eye, EyeOff, Layers, RotateCcw } from 'lucide-react';
import type { PCBuild } from '@/src/types';
import { toPersianDigits } from '@/src/utils/format';
import { buildPcMeshGroup, type BuiltPcSceneRefs } from './three/buildPcMeshGroup';
import { createContactShadowTexture } from './three/materialsAndTextures';

type CameraPreset = 'overview' | 'cpu-ram' | 'gpu-board';

interface CaseInterior3DProps {
  build: PCBuild;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; labelFa: string }
> = {
  overview: {
    pos: [1.85, 1.38, 2.55],
    target: [0, 0.98, 0],
    labelFa: 'نمای کلی داخل کیس',
  },
  'cpu-ram': {
    pos: [0.35, 1.48, 1.45],
    target: [-0.08, 1.24, -0.15],
    labelFa: 'پردازنده، رم و خنک‌کننده',
  },
  'gpu-board': {
    pos: [0.75, 0.88, 1.65],
    target: [0.05, 0.82, 0.05],
    labelFa: 'کارت گرافیک و پاور',
  },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _desiredPartPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function CaseInterior3D({ build }: CaseInterior3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const pcRefs = useRef<BuiltPcSceneRefs | null>(null);
  const isSoftwareGlRef = useRef<boolean>(false);

  const [glassOpen, setGlassOpen] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const glassOpenRef = useRef(glassOpen);
  const explodedRef = useRef(exploded);
  const cameraTransitionActiveRef = useRef(false);
  const desiredCamPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.pos));
  const desiredTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.target));

  useEffect(() => {
    glassOpenRef.current = glassOpen;
  }, [glassOpen]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  const handleSelectCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    const cfg = CAMERA_PRESETS[preset];
    desiredCamPosRef.current.set(...cfg.pos);
    desiredTargetRef.current.set(...cfg.target);
    cameraTransitionActiveRef.current = true;
  };

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    isSoftwareGlRef.current = isSoftwareGl;

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(360, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111319);
    scene.fog = new THREE.FogExp2(0x111319, 0.065);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 30);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // Mandatory studio environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced 3-point studio lighting + hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.9);
    keyLight.position.set(3.2, 4.5, 3.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 0.9);
    rimLight.position.set(-3.0, 2.4, -2.5);
    scene.add(rimLight);

    // Subtle interior illumination so inside components read clearly even with glass closed
    const interiorLight = new THREE.PointLight(0xe0e7ff, 1.2, 4.5, 1.5);
    interiorLight.position.set(0.15, 1.25, 0.65);
    scene.add(interiorLight);

    // Studio floor + soft radial contact shadow
    const floorGeo = new THREE.CircleGeometry(6, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x161820,
      roughness: 0.78,
      metalness: 0.12,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.002;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const contactTex = createContactShadowTexture();
    const contactGeo = new THREE.PlaneGeometry(2.8, 2.1);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    });
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.position.y = 0.002;
    scene.add(contactPlane);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.1;
    controls.maxDistance = 4.6;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    const onControlStart = () => {
      cameraTransitionActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // Build initial PC group
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const initialPc = buildPcMeshGroup(build, maxAniso, isSoftwareGl);
    pcRefs.current = initialPc;
    scene.add(initialPc.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let glassExplodeFactor = glassOpenRef.current ? 1 : 0;
    let partsExplodeFactor = explodedRef.current ? 1 : 0;

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);

      // Gentle fan spin
      const currentPc = pcRefs.current;
      if (currentPc) {
        const spinSpeed = delta * 5.2;
        for (let i = 0; i < currentPc.fans.length; i++) {
          currentPc.fans[i].rotation.z -= spinSpeed;
        }

        // Smooth damped glass open/close slide
        const targetGlass = glassOpenRef.current ? 1 : 0;
        glassExplodeFactor = THREE.MathUtils.damp(glassExplodeFactor, targetGlass, 7, delta);
        const baseZ = (build.case?.id === 'case-nzxt-h1-mini' ? 0.72 : 0.94) / 2 + 0.005;
        currentPc.glassPanel.position.z = baseZ + glassExplodeFactor * 0.72;
        currentPc.glassPanel.position.x = -glassExplodeFactor * 0.35;
        currentPc.glassPanel.visible = glassExplodeFactor < 0.96;

        // Smooth damped exploded view separation
        const targetExplode = explodedRef.current ? 1 : 0;
        partsExplodeFactor = THREE.MathUtils.damp(partsExplodeFactor, targetExplode, 6.5, delta);
        for (let i = 0; i < currentPc.explodableParts.length; i++) {
          const item = currentPc.explodableParts[i];
          _desiredPartPos
            .copy(item.basePos)
            .addScaledVector(item.explodeOffset, partsExplodeFactor);
          item.group.position.copy(_desiredPartPos);
        }
      }

      // Smooth damped camera preset transitions
      if (cameraTransitionActiveRef.current) {
        _targetPos.copy(desiredCamPosRef.current);
        _targetLook.copy(desiredTargetRef.current);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 6, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 6, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 6, delta);

        if (
          camera.position.distanceTo(_targetPos) < 0.01 &&
          controls.target.distanceTo(_targetLook) < 0.01
        ) {
          cameraTransitionActiveRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(360, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();

      if (pcRefs.current) {
        pcRefs.current.disposables.geometries.forEach((g) => g.dispose());
        pcRefs.current.disposables.materials.forEach((m) => m.dispose());
        pcRefs.current.disposables.textures.forEach((t) => t.dispose());
      }
      floorGeo.dispose();
      floorMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      contactTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild PC parts inside the live scene whenever build changes
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer) return;

    if (pcRefs.current) {
      scene.remove(pcRefs.current.root);
      pcRefs.current.disposables.geometries.forEach((g) => g.dispose());
      pcRefs.current.disposables.materials.forEach((m) => m.dispose());
      pcRefs.current.disposables.textures.forEach((t) => t.dispose());
    }

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const nextPc = buildPcMeshGroup(build, maxAniso, isSoftwareGlRef.current);
    pcRefs.current = nextPc;
    scene.add(nextPc.root);
  }, [build]);

  const installedCount = [
    build.cpu,
    build.motherboard,
    build.ram,
    build.storage.length > 0 ? build.storage : null,
    build.gpu,
    build.cooler,
    build.case,
    build.psu,
  ].filter(Boolean).length;

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] rounded-2xl overflow-hidden border border-line bg-surface-muted shadow-card select-none">
      {/* Isolated WebGL Canvas Container */}
      <div
        ref={mountRef}
        aria-label="نمای سه‌بعدی تعاملی داخل کیس اسمبل‌شده"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Minimal Top Spec Readout */}
      <div className="pointer-events-none absolute top-4 right-4 left-4 flex items-center justify-between gap-3">
        <div className="rounded-xl bg-surface/90 border border-line px-3.5 py-2 text-xs text-ink shadow-soft">
          <span className="font-bold">نمای سه‌بعدی داخل کیس</span>
          <span className="mx-2 text-ink-muted" aria-hidden="true">
            ·
          </span>
          <span className="text-ink-muted tabular-nums">
            {toPersianDigits(installedCount)} از {toPersianDigits(8)} قطعه نصب‌شده
          </span>
        </div>
        <div className="hidden sm:block rounded-xl bg-surface/90 border border-line px-3 py-1.5 text-[11px] text-ink-muted shadow-soft">
          برای چرخش بکشید · اسکرول برای بزرگنمایی
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock (no backdrop-blur over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(760px,94%)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-xl border border-b-0 border-line bg-surface/95 text-[11px] font-medium text-ink-muted hover:text-ink cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>نمایش ابزارهای نما</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>بستن ابزارها</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-2xl border border-line bg-surface/95 p-2.5 shadow-card flex flex-wrap items-center justify-between gap-2">
            {/* Camera Presets */}
            <div className="flex flex-wrap items-center gap-1">
              {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((presetKey) => (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() => handleSelectCameraPreset(presetKey)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    cameraPreset === presetKey
                      ? 'bg-accent text-on-accent'
                      : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  {CAMERA_PRESETS[presetKey].labelFa}
                </button>
              ))}
            </div>

            {/* Glass / Exploded / Reset */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGlassOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  glassOpen
                    ? 'border-accent/40 bg-accent-subtle text-accent-ink'
                    : 'border-line bg-surface-muted text-ink'
                }`}
              >
                {glassOpen ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{glassOpen ? 'شیشه باز' : 'بستن شیشه'}</span>
              </button>

              <button
                type="button"
                onClick={() => setExploded((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  exploded
                    ? 'border-accent/40 bg-accent-subtle text-accent-ink'
                    : 'border-line bg-surface-muted text-ink'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{exploded ? 'حالت مونتاژ' : 'نمای تفکیک‌شده'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setGlassOpen(true);
                  setExploded(false);
                  handleSelectCameraPreset('overview');
                }}
                aria-label="بازنشانی زاویه دوربین"
                title="بازنشانی دوربین"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-surface-muted text-ink-muted hover:text-ink cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
