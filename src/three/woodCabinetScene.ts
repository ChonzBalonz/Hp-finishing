import * as THREE from 'three';

export interface FinishPreset {
  id: string;
  name: string;
  subtitle: string;
  baseHex: string;
  grainHex: string;
  deepGrainHex: string;
  isOpaque: boolean;
  swatchHex: string;
  coatingNote: string;
}

export interface SheenPreset {
  id: string;
  label: string;
  degrees: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}

export interface HardwarePreset {
  id: string;
  label: string;
  colorHex: string;
  metalness: number;
  roughness: number;
  swatchHex: string;
}

export type CameraPresetId = 'front' | 'raking' | 'hardware' | 'joinery';

export const FINISH_PRESETS: FinishPreset[] = [
  {
    id: 'espresso-walnut',
    name: 'Espresso Black Walnut',
    subtitle: 'Hand-rubbed NGR stain + 2K clear conversion varnish',
    baseHex: '#4E3424',
    grainHex: '#2F1D13',
    deepGrainHex: '#1D110A',
    isOpaque: false,
    swatchHex: '#3D261A',
    coatingNote: 'Mohawk NGR Walnut Dye · ML Campbell Krystal Clear',
  },
  {
    id: 'alabaster-linen',
    name: 'Warm Alabaster Linen',
    subtitle: 'Grain-filled opaque catalyzed conversion varnish',
    baseHex: '#EFE9DE',
    grainHex: '#E5DDD0',
    deepGrainHex: '#DDD4C5',
    isOpaque: true,
    swatchHex: '#EFE9DE',
    coatingNote: '2K High-Build Vinyl Sealer · Tinted Conversion Varnish',
  },
  {
    id: 'natural-white-oak',
    name: 'Rift-Sawn White Oak',
    subtitle: 'Non-yellowing waterborne 2K matte polyurethane',
    baseHex: '#C9A87C',
    grainHex: '#A68356',
    deepGrainHex: '#84633B',
    isOpaque: false,
    swatchHex: '#C29F70',
    coatingNote: 'Renner 2K Waterborne Raw-Look Catalyzed Urethane',
  },
  {
    id: 'heritage-mahogany',
    name: 'Heritage Mahogany',
    subtitle: 'Rich red-brown heirloom dye & rubbed satin lacquer',
    baseHex: '#5D281D',
    grainHex: '#3E160E',
    deepGrainHex: '#270B06',
    isOpaque: false,
    swatchHex: '#572318',
    coatingNote: 'Aniline Dye Wash · Pigmented Glaze · Catalyzed Lacquer',
  },
  {
    id: 'smoked-sage',
    name: 'Smoked Charcoal Sage',
    subtitle: 'Architectural opaque 2K polyurethane',
    baseHex: '#3B423D',
    grainHex: '#333A35',
    deepGrainHex: '#2B312D',
    isOpaque: true,
    swatchHex: '#3B423D',
    coatingNote: 'Kem Aqua Plus Surfacer · Custom Tinted 2K Poly',
  },
];

export const SHEEN_PRESETS: SheenPreset[] = [
  { id: 'flat', label: 'Dead Flat', degrees: '10°', roughness: 0.78, clearcoat: 0.12, clearcoatRoughness: 0.62 },
  { id: 'matte', label: 'Matte', degrees: '20°', roughness: 0.56, clearcoat: 0.35, clearcoatRoughness: 0.42 },
  { id: 'satin', label: 'Satin', degrees: '35°', roughness: 0.34, clearcoat: 0.68, clearcoatRoughness: 0.24 },
  { id: 'semigloss', label: 'Semi-Gloss', degrees: '60°', roughness: 0.19, clearcoat: 0.9, clearcoatRoughness: 0.12 },
  { id: 'gloss', label: 'Rubbed Gloss', degrees: '85°', roughness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.05 },
];

export const HARDWARE_PRESETS: HardwarePreset[] = [
  { id: 'brass', label: 'Brushed Brass', colorHex: '#C99C3B', metalness: 0.94, roughness: 0.2, swatchHex: '#C99C3B' },
  { id: 'bronze', label: 'Oil-Rubbed Bronze', colorHex: '#3A2D24', metalness: 0.86, roughness: 0.34, swatchHex: '#3A2D24' },
  { id: 'nickel', label: 'Satin Nickel', colorHex: '#C7C9CC', metalness: 0.92, roughness: 0.24, swatchHex: '#C2C5C9' },
];

export function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createProceduralWoodTextures(
  preset: FinishPreset,
  maxAnisotropy: number,
  horizontal = false
): { albedoMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const actx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  actx.fillStyle = preset.baseHex;
  actx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  if (horizontal) {
    actx.save();
    actx.translate(size / 2, size / 2);
    actx.rotate(Math.PI / 2);
    actx.translate(-size / 2, -size / 2);

    bctx.save();
    bctx.translate(size / 2, size / 2);
    bctx.rotate(Math.PI / 2);
    bctx.translate(-size / 2, -size / 2);
  }

  // Deterministic pseudo-random helper for consistent grain quality
  let seed = preset.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 1337);
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (preset.isOpaque) {
    // Factory HVLP grain-filled opaque finish: ultra-subtle micro-linear sheen grain
    for (let i = 0; i < 160; i++) {
      const x = rand() * size;
      const w = 0.6 + rand() * 1.4;
      actx.fillStyle = preset.grainHex;
      actx.globalAlpha = 0.08 + rand() * 0.09;
      actx.fillRect(x, 0, w, size);

      bctx.fillStyle = i % 2 === 0 ? '#858585' : '#7b7b7b';
      bctx.globalAlpha = 0.14;
      bctx.fillRect(x, 0, w, size);
    }
    actx.globalAlpha = 1;
    bctx.globalAlpha = 1;
  } else {
    // Natural cathedral grain rings and fine open pores
    const centerX = size * (0.38 + rand() * 0.24);
    for (let ring = 0; ring < 34; ring++) {
      const offset = (ring - 17) * 15;
      actx.beginPath();
      bctx.beginPath();
      for (let y = 0; y <= size; y += 8) {
        const wave =
          Math.sin(y * 0.012 + ring * 0.28) * 12 +
          Math.sin(y * 0.032 + ring * 0.7) * 3.5 +
          (ring % 5 === 0 ? Math.cos(y * 0.008) * 9 : 0);
        const x = centerX + offset + wave;
        if (y === 0) {
          actx.moveTo(x, y);
          bctx.moveTo(x, y);
        } else {
          actx.lineTo(x, y);
          bctx.lineTo(x, y);
        }
      }
      actx.strokeStyle = ring % 3 === 0 ? preset.deepGrainHex : preset.grainHex;
      actx.lineWidth = 1.2 + rand() * 3.2;
      actx.globalAlpha = 0.22 + rand() * 0.34;
      actx.stroke();

      bctx.strokeStyle = ring % 2 === 0 ? '#5c5c5c' : '#969696';
      bctx.lineWidth = 1.4 + rand() * 1.8;
      bctx.globalAlpha = 0.32;
      bctx.stroke();
    }

    // Fine vertical wood pores / vessels
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 14 + rand() * 52;
      actx.fillStyle = preset.deepGrainHex;
      actx.globalAlpha = 0.14 + rand() * 0.2;
      actx.fillRect(x, y, 1.1, len);

      bctx.fillStyle = '#484848';
      bctx.globalAlpha = 0.28;
      bctx.fillRect(x, y, 1.1, len);
    }
    actx.globalAlpha = 1;
    bctx.globalAlpha = 1;
  }

  if (horizontal) {
    actx.restore();
    bctx.restore();
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.anisotropy = maxAnisotropy;
  albedoMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { albedoMap, bumpMap };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(10, 6, 4, 0.72)');
  grad.addColorStop(0.55, 'rgba(12, 8, 5, 0.28)');
  grad.addColorStop(1, 'rgba(12, 8, 5, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface CabinetAssemblyHandles {
  rootGroup: THREE.Group;
  leftStile: THREE.Mesh;
  rightStile: THREE.Mesh;
  topRail: THREE.Mesh;
  bottomRail: THREE.Mesh;
  innerMolding: THREE.Mesh;
  centerPanel: THREE.Mesh;
  hardwareGroup: THREE.Group;
  hingesGroup: THREE.Group;
  woodVerticalMat: THREE.MeshPhysicalMaterial;
  woodHorizontalMat: THREE.MeshPhysicalMaterial;
  moldingMat: THREE.MeshPhysicalMaterial;
  hardwareMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

function createBeveledRectGeometry(
  width: number,
  height: number,
  depth: number,
  bevelSize = 0.012
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = width / 2 - bevelSize;
  const hh = height / 2 - bevelSize;
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - bevelSize * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize,
    bevelThickness: bevelSize,
  });
  geo.center();
  return geo;
}

function createFrameMoldingGeometry(
  outerW: number,
  outerH: number,
  innerW: number,
  innerH: number,
  depth: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const ow = outerW / 2;
  const oh = outerH / 2;
  shape.moveTo(-ow, -oh);
  shape.lineTo(ow, -oh);
  shape.lineTo(ow, oh);
  shape.lineTo(-ow, oh);
  shape.closePath();

  const hole = new THREE.Path();
  const iw = innerW / 2;
  const ih = innerH / 2;
  hole.moveTo(-iw, -ih);
  hole.lineTo(-iw, ih);
  hole.lineTo(iw, ih);
  hole.lineTo(iw, -ih);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.014,
    bevelThickness: 0.014,
  });
  geo.center();
  return geo;
}

export function buildCabinetDoorAssembly(
  initialFinish: FinishPreset,
  initialSheen: SheenPreset,
  initialHardware: HardwarePreset,
  maxAnisotropy: number,
  enableShadows: boolean
): CabinetAssemblyHandles {
  const rootGroup = new THREE.Group();
  // Bottom-center pivot sits flush on y = 0
  const plinthHeight = 0.14;
  const doorCenterY = plinthHeight + 0.06 + 1.06;

  const vertTex = createProceduralWoodTextures(initialFinish, maxAnisotropy, false);
  const horizTex = createProceduralWoodTextures(initialFinish, maxAnisotropy, true);

  const woodVerticalMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: vertTex.albedoMap,
    bumpMap: vertTex.bumpMap,
    bumpScale: initialFinish.isOpaque ? 0.0025 : 0.012,
    roughness: initialSheen.roughness,
    metalness: 0.0,
    clearcoat: initialSheen.clearcoat,
    clearcoatRoughness: initialSheen.clearcoatRoughness,
    reflectivity: 0.85,
  });

  const woodHorizontalMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: horizTex.albedoMap,
    bumpMap: horizTex.bumpMap,
    bumpScale: initialFinish.isOpaque ? 0.0025 : 0.012,
    roughness: initialSheen.roughness,
    metalness: 0.0,
    clearcoat: initialSheen.clearcoat,
    clearcoatRoughness: initialSheen.clearcoatRoughness,
    reflectivity: 0.85,
  });

  // Subtle roughness delta (+0.07) on recessed ogee molding for crisp light catch
  const moldingMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f0ec,
    map: vertTex.albedoMap,
    bumpMap: vertTex.bumpMap,
    bumpScale: 0.008,
    roughness: Math.min(0.95, initialSheen.roughness + 0.07),
    metalness: 0.0,
    clearcoat: initialSheen.clearcoat * 0.85,
    clearcoatRoughness: Math.min(0.95, initialSheen.clearcoatRoughness + 0.06),
  });

  const hardwareMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialHardware.colorHex),
    metalness: initialHardware.metalness,
    roughness: initialHardware.roughness,
    anisotropy: 0.85,
    anisotropyRotation: Math.PI / 2,
    clearcoat: 0.2,
    clearcoatRoughness: 0.25,
  });

  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x1b130e,
    roughness: 0.82,
    metalness: 0.05,
  });

  const hingeSteelMat = new THREE.MeshStandardMaterial({
    color: 0xa4a6a8,
    metalness: 0.88,
    roughness: 0.26,
  });

  const doorW = 1.48;
  const doorH = 2.12;
  const stileW = 0.24;
  const railH = 0.24;
  const doorDepth = 0.11;

  // Part 1 & 2: Left & Right Vertical Stiles
  const stileGeo = createBeveledRectGeometry(stileW, doorH, doorDepth, 0.012);
  const leftStile = new THREE.Mesh(stileGeo, woodVerticalMat);
  leftStile.position.set(-(doorW / 2 - stileW / 2), doorCenterY, 0);
  leftStile.castShadow = enableShadows;
  leftStile.receiveShadow = enableShadows;

  const rightStile = new THREE.Mesh(stileGeo, woodVerticalMat);
  rightStile.position.set(doorW / 2 - stileW / 2, doorCenterY, 0);
  rightStile.castShadow = enableShadows;
  rightStile.receiveShadow = enableShadows;

  // Part 3 & 4: Top & Bottom Horizontal Rails
  const railW = doorW - stileW * 2;
  const railGeo = createBeveledRectGeometry(railW, railH, doorDepth, 0.012);
  const topRail = new THREE.Mesh(railGeo, woodHorizontalMat);
  topRail.position.set(0, doorCenterY + (doorH / 2 - railH / 2), 0);
  topRail.castShadow = enableShadows;
  topRail.receiveShadow = enableShadows;

  const bottomRail = new THREE.Mesh(railGeo, woodHorizontalMat);
  bottomRail.position.set(0, doorCenterY - (doorH / 2 - railH / 2), 0);
  bottomRail.castShadow = enableShadows;
  bottomRail.receiveShadow = enableShadows;

  // Part 5: Stepped Inner Bevel / Ogee Molding Frame
  const innerW = railW;
  const innerH = doorH - railH * 2;
  const moldingGeo = createFrameMoldingGeometry(innerW + 0.01, innerH + 0.01, innerW - 0.11, innerH - 0.11, 0.042);
  const innerMolding = new THREE.Mesh(moldingGeo, moldingMat);
  innerMolding.position.set(0, doorCenterY, 0.012);
  innerMolding.castShadow = enableShadows;
  innerMolding.receiveShadow = enableShadows;

  // Part 6: Raised Beveled Center Panel
  const panelGeo = createBeveledRectGeometry(innerW - 0.04, innerH - 0.04, 0.064, 0.026);
  const centerPanel = new THREE.Mesh(panelGeo, woodVerticalMat);
  centerPanel.position.set(0, doorCenterY, -0.01);
  centerPanel.castShadow = enableShadows;
  centerPanel.receiveShadow = enableShadows;

  // Parts 7, 8, 9: Architectural Brushed Brass Bar Pull + Turned Lathe Standoffs + Rosettes
  const hardwareGroup = new THREE.Group();
  const pullX = doorW / 2 - stileW / 2;
  const pullY = doorCenterY - 0.18;
  const pullZ = doorDepth / 2;

  // Turned brass standoff collar (LatheGeometry)
  const standoffPoints = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.036, 0.012),
    new THREE.Vector2(0.024, 0.022),
    new THREE.Vector2(0.018, 0.095),
    new THREE.Vector2(0.024, 0.112),
    new THREE.Vector2(0.001, 0.112),
  ];
  const standoffGeo = new THREE.LatheGeometry(standoffPoints, 28);
  standoffGeo.rotateX(Math.PI / 2);

  const topStandoff = new THREE.Mesh(standoffGeo, hardwareMat);
  topStandoff.position.set(pullX, pullY + 0.24, pullZ);
  topStandoff.castShadow = enableShadows;

  const bottomStandoff = new THREE.Mesh(standoffGeo, hardwareMat);
  bottomStandoff.position.set(pullX, pullY - 0.24, pullZ);
  bottomStandoff.castShadow = enableShadows;

  // Main brushed bar grip (TubeGeometry along clean vertical profile)
  const pullCurve = new THREE.LineCurve3(
    new THREE.Vector3(pullX, pullY - 0.34, pullZ + 0.112),
    new THREE.Vector3(pullX, pullY + 0.34, pullZ + 0.112)
  );
  const pullBarGeo = new THREE.TubeGeometry(pullCurve, 12, 0.021, 24, false);
  const pullBar = new THREE.Mesh(pullBarGeo, hardwareMat);
  pullBar.castShadow = enableShadows;

  // Chamfered end-caps on the pull bar
  const capGeo = new THREE.CylinderGeometry(0.021, 0.018, 0.016, 24);
  const topCap = new THREE.Mesh(capGeo, hardwareMat);
  topCap.position.set(pullX, pullY + 0.348, pullZ + 0.112);
  const bottomCap = new THREE.Mesh(capGeo, hardwareMat);
  bottomCap.position.set(pullX, pullY - 0.348, pullZ + 0.112);
  bottomCap.rotation.x = Math.PI;

  hardwareGroup.add(topStandoff, bottomStandoff, pullBar, topCap, bottomCap);

  // Part 10: Concealed European Cup Hinges on the rear-left stile edge
  const hingesGroup = new THREE.Group();
  const hingeCupGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.024, 24);
  hingeCupGeo.rotateX(Math.PI / 2);
  const hingeArmGeo = new THREE.BoxGeometry(0.14, 0.042, 0.03);

  for (const offsetY of [0.68, -0.68]) {
    const cup = new THREE.Mesh(hingeCupGeo, hingeSteelMat);
    cup.position.set(-(doorW / 2 - 0.11), doorCenterY + offsetY, -doorDepth / 2 - 0.008);
    const arm = new THREE.Mesh(hingeArmGeo, hingeSteelMat);
    arm.position.set(-(doorW / 2 - 0.02), doorCenterY + offsetY, -doorDepth / 2 - 0.02);
    hingesGroup.add(cup, arm);
  }

  // Part 11: Chamfered Walnut Studio Plinth + Brass Cradle Brackets (flush at y = 0)
  const plinthGeo = createBeveledRectGeometry(1.88, plinthHeight, 0.56, 0.016);
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.set(0, plinthHeight / 2, 0);
  plinth.castShadow = enableShadows;
  plinth.receiveShadow = enableShadows;

  const cradleGeo = new THREE.BoxGeometry(0.12, 0.075, 0.16);
  const leftCradle = new THREE.Mesh(cradleGeo, hardwareMat);
  leftCradle.position.set(-0.48, plinthHeight + 0.032, 0);
  const rightCradle = new THREE.Mesh(cradleGeo, hardwareMat);
  rightCradle.position.set(0.48, plinthHeight + 0.032, 0);

  const plaqueGeo = new THREE.BoxGeometry(0.46, 0.052, 0.012);
  const plaque = new THREE.Mesh(plaqueGeo, hardwareMat);
  plaque.position.set(0, plinthHeight / 2, 0.285);

  rootGroup.add(
    leftStile,
    rightStile,
    topRail,
    bottomRail,
    innerMolding,
    centerPanel,
    hardwareGroup,
    hingesGroup,
    plinth,
    leftCradle,
    rightCradle,
    plaque
  );

  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    rootGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        geometries.add(obj.geometry);
      }
    });
    geometries.forEach((g) => g.dispose());
    vertTex.albedoMap.dispose();
    vertTex.bumpMap.dispose();
    horizTex.albedoMap.dispose();
    horizTex.bumpMap.dispose();
    woodVerticalMat.dispose();
    woodHorizontalMat.dispose();
    moldingMat.dispose();
    hardwareMat.dispose();
    plinthMat.dispose();
    hingeSteelMat.dispose();
  };

  return {
    rootGroup,
    leftStile,
    rightStile,
    topRail,
    bottomRail,
    innerMolding,
    centerPanel,
    hardwareGroup,
    hingesGroup,
    woodVerticalMat,
    woodHorizontalMat,
    moldingMat,
    hardwareMat,
    dispose,
  };
}
