import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Expand,
  Layers,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import {
  buildCabinetDoorAssembly,
  CabinetAssemblyHandles,
  CameraPresetId,
  createContactShadowTexture,
  createProceduralWoodTextures,
  detectSoftwareWebGL,
  FINISH_PRESETS,
  HARDWARE_PRESETS,
  SHEEN_PRESETS,
} from '../three/woodCabinetScene';

const CAMERA_PRESETS: Record<CameraPresetId, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  front: { pos: [0, 1.32, 3.65], target: [0, 1.24, 0], label: 'Front Elevation' },
  raking: { pos: [2.45, 1.55, 2.55], target: [0, 1.24, 0], label: 'Raking Light' },
  hardware: { pos: [1.35, 1.12, 1.48], target: [0.56, 1.06, 0.08], label: 'Brass Pull' },
  joinery: { pos: [-1.85, 1.68, 2.5], target: [0, 1.25, 0], label: 'Joinery Cutaway' },
};

// Scratch vectors outside animation loop to prevent per-frame GC
const _goalCamPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();

export interface FinishStudio3DProps {
  onRequestEstimateWithFinish?: (finishSummary: string) => void;
}

export default function FinishStudio3D({ onRequestEstimateWithFinish }: FinishStudio3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [finishId, setFinishId] = useState<string>(FINISH_PRESETS[0].id);
  const [sheenId, setSheenId] = useState<string>('satin');
  const [hardwareId, setHardwareId] = useState<string>('brass');
  const [exploded, setExploded] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('raking');
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [webglFallback, setWebglFallback] = useState<boolean>(false);

  const activeFinish = FINISH_PRESETS.find((f) => f.id === finishId) ?? FINISH_PRESETS[0];
  const activeSheen = SHEEN_PRESETS.find((s) => s.id === sheenId) ?? SHEEN_PRESETS[2];
  const activeHardware = HARDWARE_PRESETS.find((h) => h.id === hardwareId) ?? HARDWARE_PRESETS[0];

  // Mutable refs for live updates without tearing down WebGL context
  const stateRef = useRef({
    explodedTarget: 0,
    explodedCurrent: 0,
    cameraTransitioning: false,
    camTargetPos: new THREE.Vector3(...CAMERA_PRESETS.raking.pos),
    camTargetLook: new THREE.Vector3(...CAMERA_PRESETS.raking.target),
  });

  const handlesRef = useRef<CabinetAssemblyHandles | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const textureDisposalRef = useRef<THREE.Texture[]>([]);

  // Keyboard shortcut 'H' for Zen/Hide Controls mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.key === 'h' || e.key === 'H') &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)
      ) {
        if (isFullscreen) {
          setDockOpen((prev) => !prev);
        }
      }
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  // Mount Three.js scene ONCE in isolated ref container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    rendererRef.current = renderer;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(container.clientWidth, 320);
    const initH = Math.max(container.clientHeight, 420);
    renderer.setSize(initW, initH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFallback(true);
    };
    const onContextRestored = () => {
      setWebglFallback(false);
      requestRenderRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    // Scene, horizon fog & RoomEnvironment PBR reflections
    const scene = new THREE.Scene();
    const bgHex = 0x1c140f;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.048);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.raking.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.raking.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 1.45;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.update();

    // 3-Point Warm/Cool Studio Rig (<= 3 shadow casters)
    const hemiFill = new THREE.HemisphereLight(0xdce6f5, 0x3b2619, 0.85);
    scene.add(hemiFill);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    keyLight.position.set(3.4, 4.6, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.6;
      keyLight.shadow.camera.right = 2.6;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -1.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf6d598, 1.05);
    rimLight.position.set(-3.2, 2.6, -2.8);
    scene.add(rimLight);

    // Subtle studio floor plane + soft radial contact shadow (offset on Y to prevent Z-fighting)
    const floorGeo = new THREE.CircleGeometry(14, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x241913,
      roughness: 0.92,
      metalness: 0.02,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.022;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const contactTex = createContactShadowTexture();
    const shadowPlaneGeo = new THREE.PlaneGeometry(3.2, 1.85);
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.48,
    });
    const contactShadow = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    contactShadow.position.y = 0.002;
    scene.add(contactShadow);

    // Build 11-part composite cabinet door assembly
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const assembly = buildCabinetDoorAssembly(
      FINISH_PRESETS[0],
      SHEEN_PRESETS[2],
      HARDWARE_PRESETS[0],
      maxAniso,
      !isSoftwareGl
    );
    handlesRef.current = assembly;
    scene.add(assembly.rootGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced on-demand render loop with software-WebGL fence pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function applyExplodedOffsets(amount: number) {
      const a = handlesRef.current;
      if (!a) return;
      const doorW = 1.48;
      const doorH = 2.12;
      const stileW = 0.24;
      const railH = 0.24;
      const doorCenterY = 0.14 + 0.06 + 1.06;

      a.leftStile.position.x = -(doorW / 2 - stileW / 2) - amount * 0.28;
      a.rightStile.position.x = doorW / 2 - stileW / 2 + amount * 0.28;
      a.topRail.position.y = doorCenterY + (doorH / 2 - railH / 2) + amount * 0.22;
      a.bottomRail.position.y = doorCenterY - (doorH / 2 - railH / 2) - amount * 0.14;
      a.innerMolding.position.z = 0.012 + amount * 0.26;
      a.centerPanel.position.z = -0.01 - amount * 0.28;
      a.hardwareGroup.position.x = amount * 0.28;
      a.hardwareGroup.position.z = amount * 0.36;
      a.hingesGroup.position.x = -amount * 0.28;
      a.hingesGroup.position.z = -amount * 0.24;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const st = stateRef.current;
        let needsAnotherFrame = false;

        // Smooth exponential damping on exploded joinery view
        if (Math.abs(st.explodedCurrent - st.explodedTarget) > 0.001) {
          st.explodedCurrent = isSoftwareGl
            ? st.explodedTarget
            : THREE.MathUtils.damp(st.explodedCurrent, st.explodedTarget, 8, dt);
          applyExplodedOffsets(st.explodedCurrent);
          if (Math.abs(st.explodedCurrent - st.explodedTarget) > 0.001) {
            needsAnotherFrame = true;
          }
        }

        // Smooth exponential damping on scripted camera transitions
        if (st.cameraTransitioning) {
          _goalCamPos.copy(st.camTargetPos);
          _goalTarget.copy(st.camTargetLook);
          if (isSoftwareGl) {
            camera.position.copy(_goalCamPos);
            controls.target.copy(_goalTarget);
            st.cameraTransitioning = false;
          } else {
            const factor = 1 - Math.exp(-7.5 * dt);
            camera.position.lerp(_goalCamPos, factor);
            controls.target.lerp(_goalTarget, factor);
            if (
              camera.position.distanceTo(_goalCamPos) < 0.012 &&
              controls.target.distanceTo(_goalTarget) < 0.012
            ) {
              camera.position.copy(_goalCamPos);
              controls.target.copy(_goalTarget);
              st.cameraTransitioning = false;
            } else {
              needsAnotherFrame = true;
            }
          }
        }

        const controlsChanged = controls.update();
        if (controlsChanged && !isSoftwareGl) {
          needsAnotherFrame = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsAnotherFrame)) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    requestRenderRef.current = requestRender;

    // Cancel camera preset transition immediately when user interacts
    const onControlStart = () => {
      stateRef.current.cameraTransitioning = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Responsive container resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const width = Math.max(Math.floor(entry.contentRect.width), 280);
      const height = Math.max(Math.floor(entry.contentRect.height), 360);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      requestRender();
    });
    resizeObserver.observe(container);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      textureDisposalRef.current.forEach((t) => t.dispose());
      textureDisposalRef.current = [];
      assembly.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      contactTex.dispose();
      envRT.dispose();
      renderer.dispose();
      handlesRef.current = null;
      rendererRef.current = null;
    };
  }, []);

  // Update procedural wood finish texture when user switches wood/color preset
  useEffect(() => {
    const handles = handlesRef.current;
    const renderer = rendererRef.current;
    if (!handles || !renderer) return;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const newVert = createProceduralWoodTextures(activeFinish, maxAniso, false);
    const newHoriz = createProceduralWoodTextures(activeFinish, maxAniso, true);

    const oldMaps = [
      handles.woodVerticalMat.map,
      handles.woodVerticalMat.bumpMap,
      handles.woodHorizontalMat.map,
      handles.woodHorizontalMat.bumpMap,
    ];

    handles.woodVerticalMat.map = newVert.albedoMap;
    handles.woodVerticalMat.bumpMap = newVert.bumpMap;
    handles.woodVerticalMat.bumpScale = activeFinish.isOpaque ? 0.0025 : 0.012;
    handles.woodVerticalMat.needsUpdate = true;

    handles.woodHorizontalMat.map = newHoriz.albedoMap;
    handles.woodHorizontalMat.bumpMap = newHoriz.bumpMap;
    handles.woodHorizontalMat.bumpScale = activeFinish.isOpaque ? 0.0025 : 0.012;
    handles.woodHorizontalMat.needsUpdate = true;

    handles.moldingMat.map = newVert.albedoMap;
    handles.moldingMat.bumpMap = newVert.bumpMap;
    handles.moldingMat.needsUpdate = true;

    textureDisposalRef.current.push(newVert.albedoMap, newVert.bumpMap, newHoriz.albedoMap, newHoriz.bumpMap);
    oldMaps.forEach((m) => m?.dispose());

    requestRenderRef.current();
  }, [activeFinish]);

  // Update sheen / conversion varnish clearcoat properties
  useEffect(() => {
    const handles = handlesRef.current;
    if (!handles) return;

    for (const mat of [handles.woodVerticalMat, handles.woodHorizontalMat]) {
      mat.roughness = activeSheen.roughness;
      mat.clearcoat = activeSheen.clearcoat;
      mat.clearcoatRoughness = activeSheen.clearcoatRoughness;
      mat.needsUpdate = true;
    }

    handles.moldingMat.roughness = Math.min(0.95, activeSheen.roughness + 0.07);
    handles.moldingMat.clearcoat = activeSheen.clearcoat * 0.85;
    handles.moldingMat.clearcoatRoughness = Math.min(0.95, activeSheen.clearcoatRoughness + 0.06);
    handles.moldingMat.needsUpdate = true;

    requestRenderRef.current();
  }, [activeSheen]);

  // Update brushed metallic hardware preset
  useEffect(() => {
    const handles = handlesRef.current;
    if (!handles) return;
    handles.hardwareMat.color.set(activeHardware.colorHex);
    handles.hardwareMat.metalness = activeHardware.metalness;
    handles.hardwareMat.roughness = activeHardware.roughness;
    handles.hardwareMat.needsUpdate = true;
    requestRenderRef.current();
  }, [activeHardware]);

  // Update exploded joinery slider target
  useEffect(() => {
    stateRef.current.explodedTarget = exploded;
    requestRenderRef.current();
  }, [exploded]);

  const handleCameraPreset = (presetId: CameraPresetId) => {
    setCameraPreset(presetId);
    const preset = CAMERA_PRESETS[presetId];
    stateRef.current.camTargetPos.set(...preset.pos);
    stateRef.current.camTargetLook.set(...preset.target);
    stateRef.current.cameraTransitioning = true;
    if (presetId === 'joinery' && exploded < 0.35) {
      setExploded(0.75);
    }
    requestRenderRef.current();
  };

  const handleResetView = () => {
    setExploded(0);
    handleCameraPreset('raking');
  };

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#1C140F] flex flex-col'
          : 'relative w-full h-[600px] sm:h-[660px] rounded-xl overflow-hidden border border-[#2C1E16]/20 bg-[#1C140F]'
      }
    >
      {/* Dedicated WebGL Mount Container — completely isolated from React HUD overlays */}
      {!webglFallback ? (
        <div
          ref={mountRef}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D cabinetry finish and sheen visualizer"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#231812] text-[#F8F5F0]">
          <p className="font-serif text-2xl mb-2">Interactive 3D Preview Unavailable</p>
          <p className="text-sm text-[#EFEAE1]/75 max-w-md">
            WebGL rendering is paused on this device. Selected specification: {activeFinish.name} in{' '}
            {activeSheen.label} ({activeSheen.degrees}) with {activeHardware.label}.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Specification Header (zero occlusion of center viewport) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-4">
        <div className="pointer-events-auto bg-[#1E140F]/90 border border-[#D4A537]/25 rounded-lg px-4 py-2.5 text-[#F8F5F0]">
          <div className="text-xs text-[#D4A537] font-medium tracking-wide">
            3D Joinery &amp; Sheen Studio
          </div>
          <div className="font-serif text-base sm:text-lg leading-snug text-[#F8F5F0] mt-0.5">
            {activeFinish.name}
          </div>
          <div className="text-xs text-[#EFEAE1]/75 mt-0.5 flex flex-wrap items-center gap-x-2">
            <span>{activeSheen.label} ({activeSheen.degrees})</span>
            <span aria-hidden="true">·</span>
            <span>{activeHardware.label}</span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetView}
            className="h-10 px-3 rounded-lg bg-[#1E140F]/90 hover:bg-[#2C1E16] border border-[#F8F5F0]/15 text-[#F8F5F0] text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title="Reset camera and joinery"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="h-10 px-3 rounded-lg bg-[#1E140F]/90 hover:bg-[#2C1E16] border border-[#F8F5F0]/15 text-[#F8F5F0] text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title={isFullscreen ? 'Exit full screen' : 'Expand 3D studio'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Expand className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit Full' : 'Full Studio'}</span>
          </button>
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock (solid/rgba surface — NO backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className="pointer-events-auto mb-1.5 px-3.5 py-1.5 rounded-t-lg rounded-b-md bg-[#1E140F]/95 border border-[#D4A537]/30 text-[#F8F5F0] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#2C1E16] transition-colors whitespace-nowrap shrink-0"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#D4A537]" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#D4A537]" />
              <span>Show Finish Controls</span>
            </>
          )}
        </button>

        {dockOpen && (
          <div className="pointer-events-auto w-full max-w-[920px] rounded-xl bg-[#1E140F]/95 border border-[#F8F5F0]/15 p-3.5 sm:p-4 text-[#F8F5F0] shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
              {/* Finish Swatches */}
              <div className="lg:col-span-4">
                <div className="text-[11px] text-[#EFEAE1]/70 mb-1.5 flex items-center justify-between">
                  <span>Wood &amp; Conversion Varnish</span>
                  <span className="font-mono text-[#D4A537] truncate max-w-[140px]">{activeFinish.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  {FINISH_PRESETS.map((preset) => {
                    const selected = preset.id === finishId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setFinishId(preset.id)}
                        title={preset.name}
                        aria-label={`Select finish ${preset.name}`}
                        className={`w-8 h-8 rounded-md border transition-transform shrink-0 ${
                          selected
                            ? 'border-[#D4A537] ring-2 ring-[#D4A537]/50 scale-105'
                            : 'border-[#F8F5F0]/25 hover:scale-105'
                        }`}
                        style={{ backgroundColor: preset.swatchHex }}
                      />
                    );
                  })}
                  <div className="h-6 w-px bg-[#F8F5F0]/15 mx-0.5" />
                  {HARDWARE_PRESETS.map((hw) => {
                    const selected = hw.id === hardwareId;
                    return (
                      <button
                        key={hw.id}
                        type="button"
                        onClick={() => setHardwareId(hw.id)}
                        title={`Hardware: ${hw.label}`}
                        aria-label={`Select hardware ${hw.label}`}
                        className={`w-6 h-6 rounded-full border transition-transform shrink-0 ${
                          selected
                            ? 'border-[#D4A537] ring-2 ring-[#D4A537]/50 scale-110'
                            : 'border-[#F8F5F0]/25 hover:scale-105'
                        }`}
                        style={{ backgroundColor: hw.swatchHex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Sheen Selector */}
              <div className="lg:col-span-4">
                <div className="text-[11px] text-[#EFEAE1]/70 mb-1.5">
                  Topcoat Sheen ({activeSheen.degrees} Gloss Meter)
                </div>
                <div className="grid grid-cols-5 gap-1 bg-[#2C1E16] p-1 rounded-lg">
                  {SHEEN_PRESETS.map((s) => {
                    const active = s.id === sheenId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSheenId(s.id)}
                        className={`px-1.5 py-1.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#B8860B] text-[#1E140F] font-semibold'
                            : 'text-[#EFEAE1]/80 hover:text-white'
                        }`}
                      >
                        {s.degrees}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Exploded Joinery & Camera Presets */}
              <div className="lg:col-span-4 flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <Layers className="w-3.5 h-3.5 text-[#D4A537] shrink-0" />
                  <label htmlFor="exploded-joinery" className="text-[11px] text-[#EFEAE1]/80 whitespace-nowrap">
                    Explode Joinery
                  </label>
                  <input
                    id="exploded-joinery"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={exploded}
                    onChange={(e) => setExploded(parseFloat(e.target.value))}
                    className="craft-slider flex-1"
                  />
                  <span className="font-mono text-[11px] tabular-nums text-[#D4A537] w-8 text-right">
                    {Math.round(exploded * 100)}%
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1 overflow-x-auto">
                    <Camera className="w-3.5 h-3.5 text-[#EFEAE1]/50 shrink-0 mr-0.5" />
                    {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleCameraPreset(id)}
                        className={`px-2 py-1 rounded text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                          cameraPreset === id
                            ? 'bg-[#F8F5F0] text-[#2C1E16] font-semibold'
                            : 'bg-[#2C1E16] text-[#EFEAE1]/80 hover:text-white'
                        }`}
                      >
                        {CAMERA_PRESETS[id].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom spec line & direct estimate handoff */}
            <div className="mt-3 pt-2.5 border-t border-[#F8F5F0]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#EFEAE1]/70">
              <div className="truncate">
                <span className="text-[#D4A537]">Shop System:</span> {activeFinish.coatingNote}
              </div>
              {onRequestEstimateWithFinish && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestEstimateWithFinish(
                      `${activeFinish.name} (${activeSheen.label} ${activeSheen.degrees}) with ${activeHardware.label} hardware`
                    )
                  }
                  className="text-[#D4A537] hover:text-[#F8F5F0] font-medium transition-colors whitespace-nowrap shrink-0 text-left sm:text-right"
                >
                  Use this spec in quote request →
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
