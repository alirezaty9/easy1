import * as THREE from 'three';
import type { PCBuild } from '@/src/types';
import {
  createLabelTexture,
  createPcbTexture,
  createWalnutTexture,
} from './materialsAndTextures';

export interface BuiltPcSceneRefs {
  root: THREE.Group;
  fans: THREE.Object3D[];
  glassPanel: THREE.Group;
  explodableParts: Array<{
    group: THREE.Object3D;
    basePos: THREE.Vector3;
    explodeOffset: THREE.Vector3;
  }>;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createFanAssembly(
  radius: number,
  depth: number,
  frameMat: THREE.Material,
  bladeMat: THREE.Material,
  ledMat: THREE.Material | null,
  disposables: BuiltPcSceneRefs['disposables']
): { container: THREE.Group; rotor: THREE.Group } {
  const container = new THREE.Group();
  const rotor = new THREE.Group();

  const outerGeo = new THREE.CylinderGeometry(radius, radius, depth, 24, 1, true);
  outerGeo.rotateX(Math.PI / 2);
  disposables.geometries.push(outerGeo);
  const outerMesh = new THREE.Mesh(outerGeo, frameMat);
  container.add(outerMesh);

  if (ledMat) {
    const ringGeo = new THREE.TorusGeometry(radius * 0.92, radius * 0.045, 8, 28);
    disposables.geometries.push(ringGeo);
    const ring = new THREE.Mesh(ringGeo, ledMat);
    ring.position.z = depth * 0.45;
    container.add(ring);
  }

  const hubGeo = new THREE.CylinderGeometry(radius * 0.25, radius * 0.25, depth * 0.75, 16);
  hubGeo.rotateX(Math.PI / 2);
  disposables.geometries.push(hubGeo);
  rotor.add(new THREE.Mesh(hubGeo, frameMat));

  const bladeGeo = new THREE.BoxGeometry(radius * 0.68, radius * 0.16, depth * 0.35);
  disposables.geometries.push(bladeGeo);
  const bladeCount = 7;
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = angle;
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.x = radius * 0.54;
    blade.rotation.x = 0.42;
    pivot.add(blade);
    rotor.add(pivot);
  }

  container.add(rotor);
  return { container, rotor };
}

export function buildPcMeshGroup(
  build: PCBuild,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltPcSceneRefs {
  const root = new THREE.Group();
  const fans: THREE.Object3D[] = [];
  const explodableParts: BuiltPcSceneRefs['explodableParts'] = [];
  const disposables: BuiltPcSceneRefs['disposables'] = {
    geometries: [],
    materials: [],
    textures: [],
  };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.textures.push(t);
    return t;
  };

  // Determine case dimensions & finish
  const caseId = build.case?.id ?? '';
  const isItx = caseId === 'case-nzxt-h1-mini';
  const isMatx = caseId === 'case-asus-ap201';
  const hasWalnut = caseId === 'case-fractal-north' || caseId === 'case-nzxt-h1-mini';
  const isLightSilver = caseId === 'case-asus-ap201';

  const caseH = isItx ? 1.32 : isMatx ? 1.56 : 1.98;
  const caseD = isItx ? 1.36 : isMatx ? 1.72 : 1.96; // along X (front = +X, rear = -X)
  const caseW = isItx ? 0.72 : 0.94; // along Z (glass = +Z, backplate = -Z)

  // Shared PBR Materials (distinct roughness & metalness contrasts)
  const chassisMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isLightSilver ? 0xd4d6db : 0x1e2026,
      roughness: isLightSilver ? 0.42 : 0.52,
      metalness: isLightSilver ? 0.55 : 0.38,
    })
  );
  const innerMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isLightSilver ? 0xbfc3ca : 0x16181d,
      roughness: 0.62,
      metalness: 0.28,
    })
  );
  const brushedAlumMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbd0d8,
      roughness: 0.22,
      metalness: 0.92,
      anisotropy: 0.7,
    })
  );
  const copperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb87344,
      roughness: 0.28,
      metalness: 0.88,
    })
  );
  const darkFanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x14151a,
      roughness: 0.58,
      metalness: 0.15,
    })
  );
  const bladeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c303a,
      roughness: 0.4,
      metalness: 0.25,
    })
  );
  const indigoLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      emissive: 0x4f46e5,
      emissiveIntensity: 1.55,
      roughness: 0.25,
    })
  );
  const rubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x101114,
      roughness: 0.9,
      metalness: 0.0,
    })
  );

  // 1. CASE SHELL (Bottom-center grounded at y = 0)
  const caseGroup = new THREE.Group();
  const footH = 0.06;
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.062, footH, 16));
  const footOffsets = [
    [-caseD * 0.4, -caseW * 0.36],
    [caseD * 0.4, -caseW * 0.36],
    [-caseD * 0.4, caseW * 0.36],
    [caseD * 0.4, caseW * 0.36],
  ];
  footOffsets.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, rubberMat);
    foot.position.set(fx, footH / 2, fz);
    foot.castShadow = true;
    caseGroup.add(foot);
  });

  const baseY = footH;
  const wallT = 0.04;

  // Bottom panel
  const bottomPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(caseD, wallT, caseW)),
    chassisMat
  );
  bottomPlate.position.set(0, baseY + wallT / 2, 0);
  bottomPlate.receiveShadow = true;
  caseGroup.add(bottomPlate);

  // Top panel + mesh cutout accent
  const topPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(caseD, wallT, caseW)),
    chassisMat
  );
  topPlate.position.set(0, baseY + caseH - wallT / 2, 0);
  topPlate.castShadow = true;
  caseGroup.add(topPlate);

  // Motherboard tray / Back panel (-Z)
  const backWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(caseD, caseH, wallT)),
    innerMetalMat
  );
  backWall.position.set(0, baseY + caseH / 2, -caseW / 2 + wallT / 2);
  backWall.receiveShadow = true;
  caseGroup.add(backWall);

  // Rear exhaust wall (-X)
  const rearWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(wallT, caseH, caseW)),
    chassisMat
  );
  rearWall.position.set(-caseD / 2 + wallT / 2, baseY + caseH / 2, 0);
  rearWall.castShadow = true;
  caseGroup.add(rearWall);

  // Rear exhaust fan
  const rearFan = createFanAssembly(0.18, 0.045, darkFanMat, bladeMat, indigoLedMat, disposables);
  rearFan.container.rotation.y = Math.PI / 2;
  rearFan.container.position.set(-caseD / 2 + 0.075, baseY + caseH * 0.72, -0.05);
  caseGroup.add(rearFan.container);
  fans.push(rearFan.rotor);

  // Front bezel (+X)
  const frontBezel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(wallT * 1.2, caseH, caseW)),
    chassisMat
  );
  frontBezel.position.set(caseD / 2 - wallT / 2, baseY + caseH / 2, 0);
  frontBezel.castShadow = true;
  caseGroup.add(frontBezel);

  // Walnut slats for Fractal North / Terra aesthetic
  if (hasWalnut) {
    const walnutTex = trackTex(createWalnutTexture(maxAnisotropy));
    const walnutMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        roughness: 0.65,
        metalness: 0.05,
      })
    );
    const slatGeo = trackGeo(new THREE.BoxGeometry(0.025, caseH * 0.88, 0.045));
    const slatCount = 8;
    for (let i = 0; i < slatCount; i++) {
      const zPos = -caseW * 0.38 + (i / (slatCount - 1)) * (caseW * 0.76);
      const slat = new THREE.Mesh(slatGeo, walnutMat);
      slat.position.set(caseD / 2 + 0.014, baseY + caseH / 2, zPos);
      caseGroup.add(slat);
    }
  } else {
    // Dual front intake fans inside chassis
    const intakeCount = isItx ? 1 : 2;
    for (let i = 0; i < intakeCount; i++) {
      const intakeFan = createFanAssembly(0.19, 0.045, darkFanMat, bladeMat, indigoLedMat, disposables);
      intakeFan.container.rotation.y = Math.PI / 2;
      intakeFan.container.position.set(
        caseD / 2 - 0.08,
        baseY + caseH * (intakeCount === 1 ? 0.55 : 0.46 + i * 0.26),
        0
      );
      caseGroup.add(intakeFan.container);
      fans.push(intakeFan.rotor);
    }
  }

  // PSU Shroud at bottom
  const shroudH = isItx ? 0.28 : 0.38;
  const shroudTopY = baseY + wallT + shroudH;
  if (!isItx) {
    const shroudTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(caseD - 0.14, 0.025, caseW - 0.08)),
      innerMetalMat
    );
    shroudTop.position.set(-0.02, shroudTopY, 0);
    shroudTop.receiveShadow = true;
    caseGroup.add(shroudTop);

    const shroudFront = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(caseD * 0.56, shroudH, 0.025)),
      innerMetalMat
    );
    shroudFront.position.set(caseD * 0.18, baseY + wallT + shroudH / 2, caseW * 0.41);
    caseGroup.add(shroudFront);
  }

  root.add(caseGroup);

  // 2. MOTHERBOARD
  const mbGroup = new THREE.Group();
  const mbZ = -caseW / 2 + wallT + 0.035;
  const mbCenterY = shroudTopY + (caseH - shroudH) * 0.5;
  const mbCenterX = -caseD * 0.08;

  if (build.motherboard) {
    const ff = build.motherboard.formFactor;
    const mbW = ff === 'ITX' ? 0.64 : ff === 'mATX' ? 0.84 : 0.94;
    const mbH = ff === 'ITX' ? 0.64 : ff === 'mATX' ? 0.88 : 1.12;
    const accentColor =
      build.motherboard.brand === 'Asus'
        ? '#6366f1'
        : build.motherboard.brand === 'MSI'
        ? '#ef4444'
        : '#38bdf8';

    const pcbTex = trackTex(createPcbTexture(maxAnisotropy, accentColor));
    const pcbMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: pcbTex,
        roughness: 0.45,
        metalness: 0.2,
      })
    );

    const pcb = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(mbW, mbH, 0.024)),
      pcbMat
    );
    pcb.castShadow = true;
    pcb.receiveShadow = true;
    mbGroup.add(pcb);

    // VRM Heatsinks (left & top)
    const vrmLeft = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.11, mbH * 0.44, 0.07)),
      brushedAlumMat
    );
    vrmLeft.position.set(-mbW * 0.38, mbH * 0.16, 0.045);
    vrmLeft.castShadow = true;
    mbGroup.add(vrmLeft);

    const vrmTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(mbW * 0.42, 0.085, 0.065)),
      brushedAlumMat
    );
    vrmTop.position.set(-mbW * 0.06, mbH * 0.41, 0.045);
    mbGroup.add(vrmTop);

    // Chipset Heatsink (bottom-right)
    const chipsetSink = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.22, 0.18, 0.04)),
      chassisMat
    );
    chipsetSink.position.set(mbW * 0.24, -mbH * 0.28, 0.03);
    mbGroup.add(chipsetSink);

    // CPU Socket plate
    const socketPlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.19, 0.19, 0.016)),
      brushedAlumMat
    );
    socketPlate.position.set(-mbW * 0.05, mbH * 0.16, 0.018);
    mbGroup.add(socketPlate);

    // RAM DIMM Slots (2 or 4)
    const slotCount = build.motherboard.ramSlots;
    const slotGeo = trackGeo(new THREE.BoxGeometry(0.018, mbH * 0.34, 0.018));
    for (let s = 0; s < slotCount; s++) {
      const slot = new THREE.Mesh(slotGeo, darkFanMat);
      slot.position.set(mbW * 0.2 + s * 0.034, mbH * 0.16, 0.02);
      mbGroup.add(slot);
    }

    // PCIe x16 Armored Slot
    const pcieSlot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.022, 0.025)),
      brushedAlumMat
    );
    pcieSlot.position.set(-mbW * 0.12, -mbH * 0.1, 0.022);
    mbGroup.add(pcieSlot);
  } else {
    // Empty motherboard outline placeholder plate
    const ghostMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x272a33,
        roughness: 0.7,
        metalness: 0.1,
        transparent: true,
        opacity: 0.45,
      })
    );
    const ghostPlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.84, 1.0, 0.012)),
      ghostMat
    );
    mbGroup.add(ghostPlate);
  }

  mbGroup.position.set(mbCenterX, mbCenterY, mbZ);
  root.add(mbGroup);

  const mbWRef = build.motherboard?.formFactor === 'ITX' ? 0.64 : build.motherboard?.formFactor === 'mATX' ? 0.84 : 0.94;
  const mbHRef = build.motherboard?.formFactor === 'ITX' ? 0.64 : build.motherboard?.formFactor === 'mATX' ? 0.88 : 1.12;
  const cpuPos = new THREE.Vector3(
    mbCenterX - mbWRef * 0.05,
    mbCenterY + mbHRef * 0.16,
    mbZ + 0.032
  );

  // 3. CPU
  if (build.cpu) {
    const cpuGroup = new THREE.Group();
    const isAmd = build.cpu.brand === 'AMD';
    const subMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isAmd ? 0x166534 : 0x1e40af,
        roughness: 0.45,
        metalness: 0.2,
      })
    );
    const substrate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.15, 0.15, 0.01)),
      subMat
    );
    cpuGroup.add(substrate);

    const ihs = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.125, 0.125, 0.015)),
      brushedAlumMat
    );
    ihs.position.z = 0.011;
    cpuGroup.add(ihs);

    cpuGroup.position.copy(cpuPos);
    root.add(cpuGroup);
    explodableParts.push({
      group: cpuGroup,
      basePos: cpuPos.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 0.12),
    });
  }

  // 4. RAM STICKS
  if (build.ram) {
    const ramGroup = new THREE.Group();
    const sticks = build.ram.sticks;
    const totalSlots = build.motherboard?.ramSlots ?? 4;
    const stickGeo = trackGeo(new THREE.BoxGeometry(0.016, mbHRef * 0.33, 0.085));
    const topLedGeo = trackGeo(new THREE.BoxGeometry(0.014, mbHRef * 0.32, 0.012));

    const indices =
      sticks === 1
        ? [1]
        : sticks === 2 && totalSlots === 4
        ? [1, 3]
        : sticks === 2
        ? [0, 1]
        : [0, 1, 2, 3];

    indices.forEach((slotIdx) => {
      const xOff = mbWRef * 0.2 + slotIdx * 0.034;
      const stick = new THREE.Mesh(stickGeo, chassisMat);
      stick.position.set(xOff, 0, 0);
      stick.castShadow = true;
      ramGroup.add(stick);

      const ledBar = new THREE.Mesh(topLedGeo, indigoLedMat);
      ledBar.position.set(xOff, 0, 0.045);
      ramGroup.add(ledBar);
    });

    const ramBasePos = new THREE.Vector3(
      mbCenterX,
      mbCenterY + mbHRef * 0.16,
      mbZ + 0.065
    );
    ramGroup.position.copy(ramBasePos);
    root.add(ramGroup);
    explodableParts.push({
      group: ramGroup,
      basePos: ramBasePos.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 0.26),
    });
  }

  // 5. STORAGE DRIVES (M.2 NVMe on board + SATA in lower bay)
  if (build.storage.length > 0) {
    const storageGroup = new THREE.Group();
    const nvmeDrives = build.storage.filter((s) => s.formFactor === 'M.2 2280');
    const bayDrives = build.storage.filter((s) => s.formFactor !== 'M.2 2280');

    nvmeDrives.forEach((drive, i) => {
      const m2 = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.22, 0.055, 0.014)),
        brushedAlumMat
      );
      m2.position.set(
        mbCenterX - mbWRef * 0.08,
        mbCenterY - mbHRef * 0.02 - i * 0.16,
        mbZ + 0.024
      );
      storageGroup.add(m2);
      if (drive.brand === 'Samsung') {
        const sticker = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.14, 0.04, 0.004)),
          darkFanMat
        );
        sticker.position.set(m2.position.x, m2.position.y, m2.position.z + 0.008);
        storageGroup.add(sticker);
      }
    });

    bayDrives.forEach((_, i) => {
      const driveBox = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.24, 0.05, 0.18)),
        brushedAlumMat
      );
      driveBox.position.set(caseD * 0.26, baseY + wallT + 0.09 + i * 0.08, 0.15);
      storageGroup.add(driveBox);
    });

    root.add(storageGroup);
    explodableParts.push({
      group: storageGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0, 0, 0.18),
    });
  }

  // 6. GPU (Scaled dynamically by gpu.lengthMm)
  if (build.gpu) {
    const gpuGroup = new THREE.Group();
    const gpuLenScale = THREE.MathUtils.clamp(build.gpu.lengthMm / 300, 0.72, 1.24);
    const gpuLen = 0.78 * gpuLenScale;
    const gpuHeight = 0.11 + (build.gpu.slotsWidth - 2) * 0.032;
    const gpuDepth = 0.34;

    const gpuBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(gpuLen, gpuHeight, gpuDepth)),
      chassisMat
    );
    gpuBody.castShadow = true;
    gpuBody.receiveShadow = true;
    gpuGroup.add(gpuBody);

    // Metallic backplate
    const backplate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(gpuLen * 0.99, 0.012, gpuDepth * 0.98)),
      brushedAlumMat
    );
    backplate.position.y = gpuHeight / 2 + 0.007;
    gpuGroup.add(backplate);

    // Side RGB / Accent light bar
    const gpuAccentMat =
      build.gpu.chipsetBrand === 'AMD'
        ? trackMat(
            new THREE.MeshStandardMaterial({
              color: 0xef4444,
              emissive: 0xdc2626,
              emissiveIntensity: 1.4,
            })
          )
        : indigoLedMat;
    const lightBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(gpuLen * 0.45, 0.018, 0.012)),
      gpuAccentMat
    );
    lightBar.position.set(0, gpuHeight * 0.22, gpuDepth / 2 + 0.004);
    gpuGroup.add(lightBar);

    // Axial fans underneath GPU
    const gpuFanCount = build.gpu.lengthMm > 270 ? 3 : 2;
    for (let f = 0; f < gpuFanCount; f++) {
      const fX = -gpuLen * 0.32 + (f / (gpuFanCount - 1)) * (gpuLen * 0.64);
      const gpuFan = createFanAssembly(0.11, 0.018, darkFanMat, bladeMat, null, disposables);
      gpuFan.container.rotation.x = Math.PI / 2;
      gpuFan.container.position.set(fX, -gpuHeight / 2 - 0.004, 0);
      gpuGroup.add(gpuFan.container);
      fans.push(gpuFan.rotor);
    }

    const gpuBasePos = new THREE.Vector3(
      mbCenterX - mbWRef * 0.12 + gpuLen * 0.26,
      mbCenterY - mbHRef * 0.12,
      mbZ + gpuDepth / 2 + 0.03
    );
    gpuGroup.position.copy(gpuBasePos);
    root.add(gpuGroup);
    explodableParts.push({
      group: gpuGroup,
      basePos: gpuBasePos.clone(),
      explodeOffset: new THREE.Vector3(0, -0.08, 0.44),
    });
  }

  // 7. CPU COOLER (Air tower vs Low-profile vs 240/360 AIO Liquid)
  if (build.cooler) {
    const coolerGroup = new THREE.Group();
    if (build.cooler.coolerType === 'air') {
      const isLowProfile = build.cooler.heightMm < 80;
      const isDualTower = build.cooler.maxTdpSupportW >= 240;

      if (isLowProfile) {
        const finBlock = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.24, 0.24, 0.07)),
          brushedAlumMat
        );
        coolerGroup.add(finBlock);
        const lowFan = createFanAssembly(0.1, 0.025, darkFanMat, bladeMat, null, disposables);
        lowFan.container.position.z = 0.048;
        coolerGroup.add(lowFan.container);
        fans.push(lowFan.rotor);
      } else {
        const towerCount = isDualTower ? 2 : 1;
        for (let t = 0; t < towerCount; t++) {
          const xOff = towerCount === 2 ? (t === 0 ? -0.11 : 0.11) : 0;
          const stack = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.15, 0.34, 0.28)),
            brushedAlumMat
          );
          stack.position.set(xOff, 0, 0.17);
          stack.castShadow = true;
          coolerGroup.add(stack);

          const topCap = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.155, 0.345, 0.018)),
            chassisMat
          );
          topCap.position.set(xOff, 0, 0.315);
          coolerGroup.add(topCap);
        }

        // Copper heatpipes
        const pipeGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 8));
        pipeGeo.rotateX(Math.PI / 2);
        for (let p = -1; p <= 1; p++) {
          const pipe = new THREE.Mesh(pipeGeo, copperMat);
          pipe.position.set(0, p * 0.08, 0.15);
          coolerGroup.add(pipe);
        }

        // Tower fan facing front (+X)
        const towerFan = createFanAssembly(0.145, 0.04, darkFanMat, bladeMat, indigoLedMat, disposables);
        towerFan.container.rotation.y = Math.PI / 2;
        towerFan.container.position.set(isDualTower ? 0.21 : 0.1, 0, 0.17);
        coolerGroup.add(towerFan.container);
        fans.push(towerFan.rotor);
      }

      const coolerBase = new THREE.Vector3(cpuPos.x, cpuPos.y, cpuPos.z + 0.02);
      coolerGroup.position.copy(coolerBase);
      root.add(coolerGroup);
      explodableParts.push({
        group: coolerGroup,
        basePos: coolerBase.clone(),
        explodeOffset: new THREE.Vector3(0, 0.05, 0.48),
      });
    } else {
      // AIO Liquid Cooler: Pump block on CPU + Braided Tubes + Top Radiator
      const pumpBlock = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.115, 0.09, 24)),
        chassisMat
      );
      pumpBlock.rotation.x = Math.PI / 2;
      pumpBlock.position.set(cpuPos.x, cpuPos.y, cpuPos.z + 0.055);
      coolerGroup.add(pumpBlock);

      const pumpRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.08, 0.01, 8, 24)),
        indigoLedMat
      );
      pumpRing.position.set(cpuPos.x, cpuPos.y, cpuPos.z + 0.102);
      coolerGroup.add(pumpRing);

      // Top Radiator (240mm or 360mm)
      const radFansCount = build.cooler.radiatorSizeMm === 360 ? 3 : 2;
      const radLen = radFansCount === 3 ? 1.18 : 0.82;
      const radY = baseY + caseH - wallT - 0.065;
      const radiator = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(radLen, 0.07, 0.34)),
        chassisMat
      );
      radiator.position.set(0.05, radY, 0);
      coolerGroup.add(radiator);

      for (let f = 0; f < radFansCount; f++) {
        const fX = 0.05 - radLen * 0.34 + (f / (radFansCount - 1)) * (radLen * 0.68);
        const radFan = createFanAssembly(0.145, 0.04, darkFanMat, bladeMat, indigoLedMat, disposables);
        radFan.container.rotation.x = Math.PI / 2;
        radFan.container.position.set(fX, radY - 0.055, 0);
        coolerGroup.add(radFan.container);
        fans.push(radFan.rotor);
      }

      // Braided cooling tubes connecting pump to top radiator
      const tubeCurve1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cpuPos.x + 0.06, cpuPos.y + 0.04, cpuPos.z + 0.06),
        new THREE.Vector3(cpuPos.x + 0.24, cpuPos.y + 0.22, cpuPos.z + 0.22),
        new THREE.Vector3(0.28, radY - 0.22, 0.14),
        new THREE.Vector3(0.32, radY - 0.04, 0.06),
      ]);
      const tubeCurve2 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cpuPos.x + 0.06, cpuPos.y - 0.03, cpuPos.z + 0.06),
        new THREE.Vector3(cpuPos.x + 0.28, cpuPos.y + 0.16, cpuPos.z + 0.24),
        new THREE.Vector3(0.34, radY - 0.26, 0.12),
        new THREE.Vector3(0.38, radY - 0.04, 0.02),
      ]);
      [tubeCurve1, tubeCurve2].forEach((curve) => {
        const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 24, 0.018, 10, false));
        const tubeMesh = new THREE.Mesh(tubeGeo, rubberMat);
        coolerGroup.add(tubeMesh);
      });

      root.add(coolerGroup);
      explodableParts.push({
        group: coolerGroup,
        basePos: new THREE.Vector3(0, 0, 0),
        explodeOffset: new THREE.Vector3(0, 0.14, 0.16),
      });
    }
  }

  // 8. PSU + Braided 24-pin ATX Cable
  if (build.psu) {
    const psuGroup = new THREE.Group();
    const psuTex = trackTex(
      createLabelTexture(
        `${build.psu.wattage}W`,
        build.psu.efficiency,
        '#14151a',
        '#6366f1',
        maxAnisotropy
      )
    );
    const psuSideMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: psuTex,
        roughness: 0.38,
        metalness: 0.3,
      })
    );
    const psuMaterials = [
      chassisMat,
      chassisMat,
      chassisMat,
      chassisMat,
      psuSideMat,
      chassisMat,
    ];
    const psuBox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.5, 0.28, 0.42)),
      psuMaterials
    );
    psuBox.position.set(-caseD * 0.28, baseY + wallT + 0.15, -0.08);
    psuBox.castShadow = true;
    psuGroup.add(psuBox);

    // Braided 24-pin power cable sweeping cleanly to motherboard right edge
    const atxCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-caseD * 0.06, shroudTopY - 0.02, mbZ + 0.04),
      new THREE.Vector3(mbCenterX + mbWRef * 0.56, mbCenterY - 0.15, mbZ + 0.12),
      new THREE.Vector3(mbCenterX + mbWRef * 0.47, mbCenterY + 0.06, mbZ + 0.03),
    ]);
    const atxCable = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(atxCurve, 20, 0.022, 8, false)),
      rubberMat
    );
    psuGroup.add(atxCable);

    root.add(psuGroup);
    explodableParts.push({
      group: psuGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(-0.18, 0, 0.22),
    });
  }

  // 9. TEMPERED GLASS SIDE PANEL (+Z)
  const glassPanel = new THREE.Group();
  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.05,
      roughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.22 : 0.92,
      ior: 1.5,
      thickness: 0.04,
      depthWrite: false,
    })
  );
  const glassPane = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(caseD - 0.08, caseH - 0.08, 0.018)),
    glassMat
  );
  glassPane.renderOrder = 10;
  glassPanel.add(glassPane);

  // Subtle dark border trim around glass
  const trimTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(caseD - 0.06, 0.04, 0.022)),
    chassisMat
  );
  trimTop.position.y = (caseH - 0.08) / 2;
  glassPanel.add(trimTop);

  const trimBottom = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(caseD - 0.06, 0.04, 0.022)),
    chassisMat
  );
  trimBottom.position.y = -(caseH - 0.08) / 2;
  glassPanel.add(trimBottom);

  const glassBasePos = new THREE.Vector3(0, baseY + caseH / 2, caseW / 2 + 0.005);
  glassPanel.position.copy(glassBasePos);
  root.add(glassPanel);

  // Center root nicely around world origin on X/Z while keeping Y=0 flush on floor
  root.position.set(0, 0, 0);

  return {
    root,
    fans,
    glassPanel,
    explodableParts,
    disposables,
  };
}
