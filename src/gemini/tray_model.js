window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
/**
 * NVIDIA GB200 NVL72 1U Compute Tray — Procedural 3D Explodable Model
 * Target: Three.js r128 (UMD global THREE, MeshStandardMaterial only, zero external assets)
 */
window.GEMINI_MODELS = window.GEMINI_MODELS || {};

GEMINI_MODELS.tray = function (THREE) {
  'use strict';

  var items = [];
  var ALLOWED_IDS = {
    chassis: true,
    pcb: true,
    gpu: true,
    cpu: true,
    coldplate: true,
    vrm: true,
    nvconn: true,
    net: true,
    ssd: true
  };

  function register(id, obj, ex) {
    if (!ALLOWED_IDS[id]) {
      throw new Error('Invalid component id: ' + id);
    }
    items.push({ id: id, obj: obj, ex: ex });
  }

  // ---------------------------------------------------------------------------
  // Shared Materials (MeshStandardMaterial ONLY, mid-luminance for light & dark bg)
  // ---------------------------------------------------------------------------
  function stdMat(color, roughness, metalness, emissive, emissiveIntensity) {
    var opts = {
      color: color,
      roughness: roughness !== undefined ? roughness : 0.45,
      metalness: metalness !== undefined ? metalness : 0.35
    };
    if (emissive !== undefined) {
      opts.emissive = emissive;
      opts.emissiveIntensity = emissiveIntensity !== undefined ? emissiveIntensity : 0.35;
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  var mats = {
    // Chassis & sheet metal
    steelTray: stdMat(0x7d8796, 0.40, 0.72),
    steelLid: stdMat(0x8c96a6, 0.38, 0.68),
    steelDark: stdMat(0x525c6b, 0.46, 0.64),
    steelBright: stdMat(0xa3aebc, 0.30, 0.80),
    brassStandoff: stdMat(0xc49c48, 0.32, 0.84),
    nvidiaGreen: stdMat(0x66ad34, 0.36, 0.22, 0x2e5912, 0.18),
    fanFrame: stdMat(0x4a5464, 0.50, 0.28),
    fanBlade: stdMat(0x637083, 0.42, 0.25),

    // PCBs & substrates
    pcbBianca: stdMat(0x256e58, 0.55, 0.14),
    pcbBmc: stdMat(0x2e6e68, 0.54, 0.15),
    pcbNet: stdMat(0x2b5b88, 0.52, 0.16),
    substrate: stdMat(0x327562, 0.48, 0.18),
    interposer: stdMat(0x556478, 0.30, 0.52),

    // Silicon, memory & electronics
    siliconDie: stdMat(0x3f4b5e, 0.25, 0.58),
    hbmStack: stdMat(0x52627a, 0.28, 0.50),
    lpddrChip: stdMat(0x434d5e, 0.42, 0.30),
    lpddrCap: stdMat(0x7e8a9a, 0.34, 0.65),
    icBody: stdMat(0x465060, 0.48, 0.25),

    // Metals & contacts
    copper: stdMat(0xc77d4e, 0.30, 0.85),
    nickelPlate: stdMat(0x9ca7b5, 0.24, 0.86),
    goldContact: stdMat(0xd4a646, 0.28, 0.88),
    heatsinkAl: stdMat(0x8894a4, 0.34, 0.78),

    // VRM components
    inductor: stdMat(0x596270, 0.60, 0.26),
    inductorPad: stdMat(0xa7b2c0, 0.32, 0.78),
    capBlue: stdMat(0x4b7ca8, 0.42, 0.32),
    capTan: stdMat(0xb88b4e, 0.44, 0.22),

    // Liquid cooling
    hoseBody: stdMat(0x47515f, 0.66, 0.16),
    hoseFerrule: stdMat(0x95a1b0, 0.28, 0.82),
    qdcBlue: stdMat(0x3882c8, 0.30, 0.62),
    qdcRed: stdMat(0xc94646, 0.30, 0.62),

    // Connectors & cables
    connHousing: stdMat(0x5b6678, 0.42, 0.56),
    twinaxCable: stdMat(0x4c7c9e, 0.52, 0.22),
    osfpTabBlue: stdMat(0x3b86c4, 0.40, 0.20),
    ssdBezel: stdMat(0x566171, 0.44, 0.45),
    ledAmber: stdMat(0xd99b38, 0.30, 0.20, 0xb87614, 0.45),
    ledGreen: stdMat(0x52b848, 0.30, 0.20, 0x2c8a24, 0.45),
    ledBlue: stdMat(0x4a9ae0, 0.30, 0.20, 0x246eb0, 0.45)
  };

  // ---------------------------------------------------------------------------
  // Geometry Cache & Helpers
  // ---------------------------------------------------------------------------
  var geomCache = {};
  function boxGeom(w, h, d) {
    var k = 'b_' + w + '_' + h + '_' + d;
    if (!geomCache[k]) geomCache[k] = new THREE.BoxGeometry(w, h, d);
    return geomCache[k];
  }
  function cylGeom(rt, rb, h, seg) {
    var s = seg || 12;
    var k = 'c_' + rt + '_' + rb + '_' + h + '_' + s;
    if (!geomCache[k]) geomCache[k] = new THREE.CylinderGeometry(rt, rb, h, s);
    return geomCache[k];
  }

  function addBox(parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(boxGeom(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function addCyl(parent, rt, rb, h, seg, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(cylGeom(rt, rb, h, seg), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function makeInstanced(geom, mat, specs) {
    var count = specs.length;
    var im = new THREE.InstancedMesh(geom, mat, count);
    var dummy = new THREE.Object3D();
    for (var i = 0; i < count; i++) {
      var sp = specs[i];
      dummy.position.set(sp.x || 0, sp.y || 0, sp.z || 0);
      dummy.rotation.set(sp.rx || 0, sp.ry || 0, sp.rz || 0);
      dummy.scale.set(sp.sx || 1, sp.sy || 1, sp.sz || 1);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    return im;
  }

  function addFrameRect(parent, outerW, outerD, barThick, barH, mat, cx, cy, cz) {
    addBox(parent, outerW, barH, barThick, mat, cx, cy, cz + (outerD - barThick) * 0.5);
    addBox(parent, outerW, barH, barThick, mat, cx, cy, cz - (outerD - barThick) * 0.5);
    addBox(parent, barThick, barH, outerD - barThick * 2, mat, cx - (outerW - barThick) * 0.5, cy, cz);
    addBox(parent, barThick, barH, outerD - barThick * 2, mat, cx + (outerW - barThick) * 0.5, cy, cz);
  }

  // ---------------------------------------------------------------------------
  // Layout Constants (Tray ~8.8 W x 0.9 H x 16.0 D, Y up, Front +Z)
  // ---------------------------------------------------------------------------
  var PCB_Y = -0.26;
  var PCB_Z = -1.60;
  var LEFT_X = -2.10;
  var RIGHT_X = 2.10;
  var CPU_Z = 1.35;
  var GPU_FRONT_Z = -1.75;
  var GPU_REAR_Z = -4.60;

  // ---------------------------------------------------------------------------
  // 1. CHASSIS: Lower Tray Base, Side Rails, Rack Ears, Bulkheads
  // ---------------------------------------------------------------------------
  function buildChassisBase() {
    var g = new THREE.Group();
    g.position.set(0, 0, 0);

    // Bottom sheet-metal pan
    addBox(g, 8.80, 0.05, 16.00, mats.steelTray, 0, -0.425, 0);

    // Left and right U-channel walls
    for (var s = -1; s <= 1; s += 2) {
      var wx = s * 4.37;
      addBox(g, 0.06, 0.83, 16.00, mats.steelTray, wx, -0.005, 0);
      // Top & bottom return flanges
      addBox(g, 0.16, 0.035, 16.00, mats.steelDark, s * 4.32, 0.39, 0);
      // Side embossed stiffening ribs
      addBox(g, 0.02, 0.14, 14.4, mats.steelBright, s * 4.41, 0.0, 0);
    }

    // Slide-rail mounting T-studs along outer side walls (InstancedMesh)
    var studSpecs = [];
    var studZ = [-6.8, -4.6, -2.4, -0.2, 2.0, 4.2, 6.4];
    for (var i = 0; i < studZ.length; i++) {
      studSpecs.push({ x: -4.44, y: 0.0, z: studZ[i], rz: Math.PI * 0.5 });
      studSpecs.push({ x: 4.44, y: 0.0, z: studZ[i], rz: Math.PI * 0.5 });
    }
    g.add(makeInstanced(cylGeom(0.055, 0.055, 0.08, 10), mats.steelBright, studSpecs));

    // Front rack ears & ergonomic pull handles
    var earLatches = [];
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      var ex = s2 * 4.58;
      addBox(g, 0.40, 0.86, 0.08, mats.steelDark, ex, 0.0, 7.96);
      // Handle posts & grip bar
      addCyl(g, 0.04, 0.04, 0.24, 10, mats.steelBright, ex + s2 * 0.03, 0.24, 8.10, Math.PI * 0.5);
      addCyl(g, 0.04, 0.04, 0.24, 10, mats.steelBright, ex + s2 * 0.03, -0.24, 8.10, Math.PI * 0.5);
      addCyl(g, 0.045, 0.045, 0.56, 10, mats.steelBright, ex + s2 * 0.03, 0.0, 8.21);
      // NVIDIA green tool-less rack release latch
      var latch = addBox(g, 0.14, 0.24, 0.10, mats.nvidiaGreen, ex - s2 * 0.08, 0.0, 8.05);
      latch.userData.side = s2;
      earLatches.push(latch);
    }

    // Front lower bay frame & vertical bay dividers (z = +7.94)
    addBox(g, 8.68, 0.06, 0.16, mats.steelDark, 0, -0.37, 7.92);
    var divX = [-4.12, -3.57, -2.97, -2.20, -1.50, -0.41, 0.41, 1.50, 2.20, 2.97, 3.57, 4.12];
    var divSpecs = [];
    for (var d = 0; d < divX.length; d++) {
      divSpecs.push({ x: divX[d], y: -0.02, z: 7.40 });
    }
    g.add(makeInstanced(boxGeom(0.035, 0.72, 1.15), mats.steelDark, divSpecs));

    // Mid-chassis airflow baffle / fan bulkhead wall (z = +4.05)
    addBox(g, 8.68, 0.12, 0.07, mats.steelDark, 0, -0.34, 4.05);
    addBox(g, 8.68, 0.09, 0.07, mats.steelDark, 0, 0.34, 4.05);
    var pillarX = [-4.05, -2.60, -1.30, 0.0, 1.30, 2.60, 4.05];
    var pillarSpecs = [];
    for (var p = 0; p < pillarX.length; p++) {
      pillarSpecs.push({ x: pillarX[p], y: 0.0, z: 4.05 });
    }
    g.add(makeInstanced(boxGeom(0.08, 0.60, 0.08), mats.steelTray, pillarSpecs));

    // Rear blind-mate bulkhead frame (z = -7.96) with cutouts for NVLink & QDCs
    addBox(g, 8.68, 0.11, 0.08, mats.steelDark, 0, -0.34, -7.96);
    addBox(g, 8.68, 0.13, 0.08, mats.steelDark, 0, 0.32, -7.96);
    var rearPillarX = [-4.15, -2.98, -1.87, -0.68, 0.0, 0.68, 1.87, 2.98, 4.15];
    var rPillarSpecs = [];
    for (var rp = 0; rp < rearPillarX.length; rp++) {
      rPillarSpecs.push({ x: rearPillarX[rp], y: -0.01, z: -7.96 });
    }
    g.add(makeInstanced(boxGeom(0.14, 0.56, 0.08), mats.steelDark, rPillarSpecs));
    // Rear chassis blind-mate alignment cones
    addCyl(g, 0.03, 0.07, 0.22, 10, mats.steelBright, -4.18, -0.10, -8.10, -Math.PI * 0.5);
    addCyl(g, 0.03, 0.07, 0.22, 10, mats.steelBright, 4.18, -0.10, -8.10, -Math.PI * 0.5);

    // Center longitudinal cable/airflow divider between the 2 Bianca PCBs
    addBox(g, 0.06, 0.38, 10.6, mats.steelDark, 0, -0.21, -1.50);

    // PCB mounting brass standoffs (InstancedMesh)
    var standoffSpecs = [];
    var stZ = [-6.3, -4.6, -3.1, -1.75, -0.3, 1.35, 3.0];
    var stXOffsets = [-1.75, 0.0, 1.75];
    for (var sz = 0; sz < stZ.length; sz++) {
      for (var sx = 0; sx < stXOffsets.length; sx++) {
        standoffSpecs.push({ x: LEFT_X + stXOffsets[sx], y: -0.345, z: stZ[sz] });
        standoffSpecs.push({ x: RIGHT_X + stXOffsets[sx], y: -0.345, z: stZ[sz] });
      }
    }
    g.add(makeInstanced(cylGeom(0.055, 0.055, 0.11, 8), mats.brassStandoff, standoffSpecs));

    g.userData.onExplode = function (t) {
      for (var k = 0; k < earLatches.length; k++) {
        var l = earLatches[k];
        l.rotation.y = l.userData.side * t * 0.35;
      }
    };

    register('chassis', g, [0, -1.10, 0]);
  }

  // ---------------------------------------------------------------------------
  // 2. CHASSIS: Perforated Top Cover
  // ---------------------------------------------------------------------------
  function buildChassisTopLid() {
    var g = new THREE.Group();
    g.position.set(0, 0.4275, 0);

    // Main lid split around front perforated intake area so louvers are clearly seen
    addBox(g, 8.76, 0.045, 11.95, mats.steelLid, 0, 0, -1.95);
    // Front perforated bezel border + side rails
    addBox(g, 8.76, 0.045, 0.55, mats.steelLid, 0, 0, 7.68);
    addBox(g, 0.55, 0.045, 3.45, mats.steelLid, -4.105, 0, 5.70);
    addBox(g, 0.55, 0.045, 3.45, mats.steelLid, 4.105, 0, 5.70);

    // Side drop flanges
    addBox(g, 0.045, 0.13, 15.85, mats.steelDark, -4.36, -0.045, 0);
    addBox(g, 0.045, 0.13, 15.85, mats.steelDark, 4.36, -0.045, 0);

    // Embossed longitudinal structural ribs
    addBox(g, 0.22, 0.025, 11.4, mats.steelBright, -2.10, 0.028, -1.95);
    addBox(g, 0.22, 0.025, 11.4, mats.steelBright, 0.0, 0.028, -1.95);
    addBox(g, 0.22, 0.025, 11.4, mats.steelBright, 2.10, 0.028, -1.95);

    // Front louvered ventilation array (InstancedMesh)
    var louverSpecs = [];
    for (var r = 0; r < 14; r++) {
      var lz = 4.25 + r * 0.23;
      for (var c = 0; c < 8; c++) {
        var lx = -3.35 + c * 0.96;
        louverSpecs.push({ x: lx, y: 0.0, z: lz });
      }
    }
    g.add(makeInstanced(boxGeom(0.76, 0.032, 0.10), mats.steelDark, louverSpecs));

    // Captive knurled thumbscrews (InstancedMesh)
    var screwSpecs = [
      { x: -4.10, y: 0.04, z: 7.75 }, { x: 4.10, y: 0.04, z: 7.75 },
      { x: -4.10, y: 0.04, z: 3.80 }, { x: 4.10, y: 0.04, z: 3.80 },
      { x: -4.10, y: 0.04, z: -1.50 }, { x: 4.10, y: 0.04, z: -1.50 },
      { x: -4.10, y: 0.04, z: -7.50 }, { x: 4.10, y: 0.04, z: -7.50 },
      { x: 0.0, y: 0.04, z: -7.50 }, { x: 0.0, y: 0.04, z: 3.80 }
    ];
    g.add(makeInstanced(cylGeom(0.08, 0.08, 0.06, 12), mats.steelBright, screwSpecs));

    // NVIDIA GB200 NVL72 top service badge plate
    addBox(g, 2.20, 0.022, 0.68, mats.steelDark, 0, 0.032, 0.20);
    addBox(g, 2.04, 0.016, 0.12, mats.nvidiaGreen, 0, 0.044, 0.40);

    register('chassis', g, [0, 2.75, 0]);
  }

  // ---------------------------------------------------------------------------
  // 3. CHASSIS: Front 6-Fan Cooling Bar (Instanced blades + animated spin)
  // ---------------------------------------------------------------------------
  function buildFanBar() {
    var g = new THREE.Group();
    g.position.set(0, 0.0, 4.46);

    // Top & bottom aluminum fan carrier rails
    addBox(g, 8.20, 0.05, 0.62, mats.steelBright, 0, 0.37, 0);
    addBox(g, 8.20, 0.05, 0.62, mats.steelBright, 0, -0.37, 0);

    var fanX = [-3.30, -1.98, -0.66, 0.66, 1.98, 3.30];
    var rotors = [];

    // Outer frames (InstancedMesh)
    var frameSpecs = [];
    for (var i = 0; i < fanX.length; i++) {
      frameSpecs.push({ x: fanX[i], y: 0, z: 0 });
    }
    // 4 frame sides per fan via InstancedMesh
    var wallTopBot = [];
    var wallSides = [];
    var shroudSpecs = [];
    for (var j = 0; j < fanX.length; j++) {
      var fx = fanX[j];
      wallTopBot.push({ x: fx, y: 0.31, z: 0 });
      wallTopBot.push({ x: fx, y: -0.31, z: 0 });
      wallSides.push({ x: fx - 0.33, y: 0, z: 0 });
      wallSides.push({ x: fx + 0.33, y: 0, z: 0 });
      shroudSpecs.push({ x: fx, y: 0, z: 0, rx: Math.PI * 0.5 });

      // Individual spinning rotor with 7 instanced blades
      var rotor = new THREE.Group();
      rotor.position.set(fx, 0, 0);
      addCyl(rotor, 0.11, 0.11, 0.44, 14, mats.fanFrame, 0, 0, 0, Math.PI * 0.5);
      addCyl(rotor, 0.04, 0.04, 0.48, 10, mats.steelBright, 0, 0, 0, Math.PI * 0.5);

      var bladeSpecs = [];
      for (var b = 0; b < 7; b++) {
        var ang = (b / 7) * Math.PI * 2;
        bladeSpecs.push({
          x: Math.cos(ang) * 0.19,
          y: Math.sin(ang) * 0.19,
          z: 0,
          rx: 0.48,
          rz: ang
        });
      }
      rotor.add(makeInstanced(boxGeom(0.18, 0.03, 0.24), mats.fanBlade, bladeSpecs));
      g.add(rotor);
      rotors.push(rotor);
    }

    g.add(makeInstanced(boxGeom(0.72, 0.06, 0.54), mats.fanFrame, wallTopBot));
    g.add(makeInstanced(boxGeom(0.06, 0.56, 0.54), mats.fanFrame, wallSides));

    // Hot-swap green pull tabs on top of fan modules
    var tabSpecs = [];
    for (var k = 0; k < fanX.length; k++) {
      tabSpecs.push({ x: fanX[k], y: 0.38, z: 0.18 });
    }
    g.add(makeInstanced(boxGeom(0.24, 0.07, 0.12), mats.nvidiaGreen, tabSpecs));

    g.userData.onExplode = function (t) {
      for (var r = 0; r < rotors.length; r++) {
        rotors[r].rotation.z = t * Math.PI * 3.0 * (r % 2 === 0 ? 1 : -1);
      }
    };

    register('chassis', g, [0, 1.05, 0.45]);
  }

  // ---------------------------------------------------------------------------
  // 4. CHASSIS: BMC / HMC Management Daughterboard
  // ---------------------------------------------------------------------------
  function buildBmcBoard() {
    var g = new THREE.Group();
    g.position.set(0, -0.06, 6.25);

    // Management PCB
    addBox(g, 0.70, 0.045, 3.25, mats.pcbBmc, 0, 0, 0);
    // ASPEED BMC SoC + NVIDIA HMC RoT FPGA
    addBox(g, 0.30, 0.045, 0.30, mats.icBody, 0, 0.045, -0.55);
    addBox(g, 0.28, 0.040, 0.28, mats.siliconDie, 0, 0.042, 0.10);
    // DDR4 + QSPI flash + micro-inductors (InstancedMesh)
    var smdSpecs = [
      { x: -0.20, y: 0.04, z: -0.15 },
      { x: 0.20, y: 0.04, z: -0.15 },
      { x: -0.20, y: 0.04, z: 0.45 },
      { x: 0.20, y: 0.04, z: 0.45 },
      { x: 0.0, y: 0.04, z: -1.10 }
    ];
    g.add(makeInstanced(boxGeom(0.14, 0.035, 0.22), mats.lpddrChip, smdSpecs));

    // Rear mezzanine connector header
    addBox(g, 0.56, 0.08, 0.18, mats.connHousing, 0, -0.05, -1.45);

    // Front I/O Ports: RJ45 BMC Ethernet + Mini-DP + USB-C + Status LEDs
    addBox(g, 0.30, 0.24, 0.36, mats.steelBright, -0.16, 0.14, 1.54);
    addBox(g, 0.22, 0.12, 0.28, mats.steelBright, 0.18, 0.08, 1.56);
    addBox(g, 0.14, 0.07, 0.22, mats.steelDark, 0.18, 0.20, 1.58);
    // Status LED indicators
    addBox(g, 0.06, 0.08, 0.06, mats.ledGreen, -0.16, 0.30, 1.66);
    addBox(g, 0.06, 0.08, 0.06, mats.ledBlue, 0.0, 0.30, 1.66);
    addBox(g, 0.06, 0.08, 0.06, mats.ledAmber, 0.16, 0.30, 1.66);

    register('chassis', g, [0, 1.15, 0.95]);
  }

  // ---------------------------------------------------------------------------
  // 5. PCB: Two Side-by-Side Bianca Motherboards
  // ---------------------------------------------------------------------------
  function buildBiancaPcb(xCenter, exX) {
    var g = new THREE.Group();
    g.position.set(xCenter, PCB_Y, PCB_Z);

    // Main 16-layer PCB (3.92 W x 0.06 H x 10.4 D)
    addBox(g, 3.92, 0.06, 10.40, mats.pcbBianca, 0, 0, 0);

    // Perimeter copper ground edge strip
    addFrameRect(g, 3.90, 10.38, 0.04, 0.065, mats.copper, 0, 0, 0);

    // High-speed copper trace routing lanes between CPU & GPUs
    var traceSpecs = [];
    for (var t = -3; t <= 3; t++) {
      traceSpecs.push({ x: t * 0.16, y: 0.034, z: 1.45 });
      traceSpecs.push({ x: t * 0.16, y: 0.034, z: -1.55 });
    }
    g.add(makeInstanced(boxGeom(0.06, 0.008, 1.15), mats.copper, traceSpecs));

    // Front MCIO / PCIe Gen6 cable header sockets (z_local = +4.85)
    var mcioSpecs = [];
    for (var m = 0; m < 6; m++) {
      mcioSpecs.push({ x: -1.35 + m * 0.54, y: 0.075, z: 4.82 });
    }
    g.add(makeInstanced(boxGeom(0.36, 0.09, 0.24), mats.connHousing, mcioSpecs));

    // Rear 54V DC power busbar terminal lugs (z_local = -4.92)
    addBox(g, 0.55, 0.08, 0.26, mats.copper, -1.35, 0.07, -4.92);
    addBox(g, 0.55, 0.08, 0.26, mats.copper, 1.35, 0.07, -4.92);

    // PCB copper mounting pad rings (InstancedMesh)
    var padSpecs = [];
    var padZ = [-4.7, -3.0, -1.5, -0.15, 1.3, 2.95, 4.6];
    var padX = [-1.75, 0.0, 1.75];
    for (var pz = 0; pz < padZ.length; pz++) {
      for (var px = 0; px < padX.length; px++) {
        padSpecs.push({ x: padX[px], y: 0.033, z: padZ[pz] });
      }
    }
    g.add(makeInstanced(cylGeom(0.065, 0.065, 0.01, 10), mats.goldContact, padSpecs));

    register('pcb', g, [exX, -0.25, 0]);
  }

  // ---------------------------------------------------------------------------
  // 6. CPU: Grace CPU + Surrounding LPDDR5X Memory Packages (InstancedMesh)
  // ---------------------------------------------------------------------------
  function buildGraceCpu(xCenter, exX) {
    var g = new THREE.Group();
    g.position.set(xCenter, -0.17, CPU_Z);

    // Organic CPU package substrate
    addBox(g, 1.48, 0.045, 1.48, mats.substrate, 0, -0.025, 0);
    // Stainless steel retention bolster frame
    addFrameRect(g, 1.54, 1.54, 0.07, 0.055, mats.steelBright, 0, 0.005, 0);
    // Central 72-core Arm Neoverse V2 silicon / IHS
    addBox(g, 0.94, 0.055, 0.94, mats.siliconDie, 0, 0.025, 0);
    addBox(g, 0.82, 0.015, 0.82, mats.nickelPlate, 0, 0.055, 0);

    // 24x LPDDR5X DRAM BGA packages surrounding the Grace CPU (6 on each of 4 sides)
    var dramSpecs = [];
    var capSpecs = [];
    for (var i = 0; i < 6; i++) {
      var off = -0.65 + i * 0.26;
      // Front & Rear banks
      dramSpecs.push({ x: off, y: -0.01, z: 0.96 });
      dramSpecs.push({ x: off, y: -0.01, z: -0.96 });
      capSpecs.push({ x: off, y: 0.018, z: 0.96 });
      capSpecs.push({ x: off, y: 0.018, z: -0.96 });
      // Left & Right banks (rotated 90 deg)
      dramSpecs.push({ x: -0.96, y: -0.01, z: off, ry: Math.PI * 0.5 });
      dramSpecs.push({ x: 0.96, y: -0.01, z: off, ry: Math.PI * 0.5 });
      capSpecs.push({ x: -0.96, y: 0.018, z: off, ry: Math.PI * 0.5 });
      capSpecs.push({ x: 0.96, y: 0.018, z: off, ry: Math.PI * 0.5 });
    }
    g.add(makeInstanced(boxGeom(0.20, 0.045, 0.28), mats.lpddrChip, dramSpecs));
    g.add(makeInstanced(boxGeom(0.16, 0.012, 0.22), mats.lpddrCap, capSpecs));

    register('cpu', g, [exX, 0.45, 0]);
  }

  // ---------------------------------------------------------------------------
  // 7. GPU: Blackwell Dual-Die GPU Package + 8x HBM3e Stacks + SMD Ring
  // ---------------------------------------------------------------------------
  function buildBlackwellGpu(xCenter, zCenter, exX) {
    var g = new THREE.Group();
    g.position.set(xCenter, -0.17, zCenter);

    // Large organic BGA substrate
    addBox(g, 1.62, 0.045, 1.62, mats.substrate, 0, -0.025, 0);
    // Stainless steel stiffener frame
    addFrameRect(g, 1.62, 1.62, 0.07, 0.045, mats.steelBright, 0, 0.005, 0);
    // CoWoS-L Silicon Interposer
    addBox(g, 1.24, 0.025, 1.24, mats.interposer, 0, 0.008, 0);

    // Dual Reticle-Limit Blackwell Dies + Central NV-HBI Interconnect Bridge
    addBox(g, 0.38, 0.042, 0.84, mats.siliconDie, -0.22, 0.038, 0);
    addBox(g, 0.38, 0.042, 0.84, mats.siliconDie, 0.22, 0.038, 0);
    addBox(g, 0.08, 0.028, 0.72, mats.nickelPlate, 0, 0.032, 0);

    // 8x HBM3e Memory Stacks (4 Left + 4 Right) via InstancedMesh
    var hbmSpecs = [];
    for (var h = 0; h < 4; h++) {
      var hz = -0.36 + h * 0.24;
      hbmSpecs.push({ x: -0.52, y: 0.038, z: hz });
      hbmSpecs.push({ x: 0.52, y: 0.038, z: hz });
    }
    g.add(makeInstanced(boxGeom(0.16, 0.042, 0.19), mats.hbmStack, hbmSpecs));

    // Perimeter substrate decoupling MLCC capacitors (InstancedMesh)
    var mlccSpecs = [];
    for (var c = 0; c < 8; c++) {
      var co = -0.56 + c * 0.16;
      mlccSpecs.push({ x: co, y: 0.012, z: 0.70 });
      mlccSpecs.push({ x: co, y: 0.012, z: -0.70 });
      mlccSpecs.push({ x: -0.70, y: 0.012, z: co, ry: Math.PI * 0.5 });
      mlccSpecs.push({ x: 0.70, y: 0.012, z: co, ry: Math.PI * 0.5 });
    }
    g.add(makeInstanced(boxGeom(0.06, 0.024, 0.04), mats.capTan, mlccSpecs));

    register('gpu', g, [exX, 0.55, 0]);
  }

  // ---------------------------------------------------------------------------
  // 8. VRM: Multi-Phase Power Delivery Inductor, DrMOS & Capacitor Arrays
  // ---------------------------------------------------------------------------
  function buildVrmArray(xCenter, exX) {
    var g = new THREE.Group();
    g.position.set(xCenter, -0.20, PCB_Z);

    var inductorSpecs = [];
    var padSpecs = [];
    var drmosSpecs = [];
    var capBlueSpecs = [];
    var capTanSpecs = [];

    function addVrmBank(xSide, zStart, count, stepZ, signToSilicon) {
      for (var i = 0; i < count; i++) {
        var pz = zStart + i * stepZ;
        inductorSpecs.push({ x: xSide, y: 0.02, z: pz });
        padSpecs.push({ x: xSide, y: 0.068, z: pz });
        drmosSpecs.push({ x: xSide + signToSilicon * 0.18, y: -0.005, z: pz });
        capBlueSpecs.push({ x: xSide - signToSilicon * 0.18, y: 0.008, z: pz - 0.04 });
        capTanSpecs.push({ x: xSide - signToSilicon * 0.18, y: 0.005, z: pz + 0.05 });
      }
    }

    // Coordinates relative to PCB_Z = -1.60:
    // Rear GPU at z_local = -3.00, Front GPU at z_local = -0.15, CPU at z_local = +2.95
    // Rear GPU flanking VRM banks (8 left + 8 right)
    addVrmBank(-1.25, -3.77, 8, 0.22, 1);
    addVrmBank(1.25, -3.77, 8, 0.22, -1);
    // Front GPU flanking VRM banks (8 left + 8 right)
    addVrmBank(-1.25, -0.92, 8, 0.22, 1);
    addVrmBank(1.25, -0.92, 8, 0.22, -1);
    // Grace CPU flanking VRM banks (6 left + 6 right)
    addVrmBank(-1.42, 2.40, 6, 0.22, 1);
    addVrmBank(1.42, 2.40, 6, 0.22, -1);

    // Transverse VRM phase bank in front of CPU (z_local = +4.25)
    for (var t = 0; t < 8; t++) {
      var px = -0.84 + t * 0.24;
      inductorSpecs.push({ x: px, y: 0.02, z: 4.25 });
      padSpecs.push({ x: px, y: 0.068, z: 4.25 });
      drmosSpecs.push({ x: px, y: -0.005, z: 4.07 });
      capBlueSpecs.push({ x: px, y: 0.008, z: 4.43 });
    }

    g.add(makeInstanced(boxGeom(0.17, 0.09, 0.17), mats.inductor, inductorSpecs));
    g.add(makeInstanced(boxGeom(0.18, 0.012, 0.11), mats.inductorPad, padSpecs));
    g.add(makeInstanced(boxGeom(0.12, 0.035, 0.13), mats.icBody, drmosSpecs));
    g.add(makeInstanced(cylGeom(0.042, 0.042, 0.07, 10), mats.capBlue, capBlueSpecs));
    g.add(makeInstanced(boxGeom(0.08, 0.04, 0.06), mats.capTan, capTanSpecs));

    // Copper 54V/12V power distribution busbar rails along outer & inner edges
    addBox(g, 0.08, 0.05, 8.80, mats.copper, -1.68, 0.0, -0.25);
    addBox(g, 0.08, 0.05, 8.80, mats.copper, 1.68, 0.0, -0.25);

    register('vrm', g, [exX, 0.20, 0]);
  }

  // ---------------------------------------------------------------------------
  // 9. COLDPLATE: 6 Cold Plates, Rear Red/Blue QDCs, and Dynamic Liquid Hoses
  // ---------------------------------------------------------------------------
  var coldplateRecords = [];
  var qdcRecord = null;

  function buildColdPlate(xCenter, zCenter, size, isCpu, ex) {
    var g = new THREE.Group();
    g.position.set(xCenter, -0.04, zCenter);

    // Copper microchannel baseplate
    addBox(g, size, 0.06, size, mats.copper, 0, -0.03, 0);
    // Nickel-plated upper manifold cap with machined flow channels
    var capSize = size * 0.88;
    addBox(g, capSize, 0.075, capSize, mats.nickelPlate, 0, 0.035, 0);
    addBox(g, capSize * 0.72, 0.018, capSize * 0.16, mats.copper, 0, 0.075, -capSize * 0.18);
    addBox(g, capSize * 0.72, 0.018, capSize * 0.16, mats.copper, 0, 0.075, capSize * 0.18);

    // 4 spring-loaded corner retention screws
    var cOff = size * 0.44;
    var screwSpecs = [
      { x: -cOff, y: 0.02, z: -cOff },
      { x: cOff, y: 0.02, z: -cOff },
      { x: -cOff, y: 0.02, z: cOff },
      { x: cOff, y: 0.02, z: cOff }
    ];
    g.add(makeInstanced(cylGeom(0.05, 0.05, 0.09, 10), mats.steelBright, screwSpecs));

    // Port barb fitting positions (inlet & outlet local offsets)
    var inLocal = isCpu ? new THREE.Vector3(-0.42, 0.08, -0.52) : new THREE.Vector3(-0.45, 0.08, -0.56);
    var outLocal = isCpu
      ? new THREE.Vector3(xCenter < 0 ? 0.42 : 0.42, 0.08, -0.52)
      : new THREE.Vector3(-0.45, 0.08, 0.56);

    if (isCpu) {
      inLocal.set(-0.42, 0.08, -0.52);
      outLocal.set(0.42, 0.08, -0.52);
    }

    // Swivel elbow fittings on coldplate
    addCyl(g, 0.065, 0.065, 0.09, 12, mats.brassStandoff, inLocal.x, inLocal.y, inLocal.z);
    addCyl(g, 0.065, 0.065, 0.09, 12, mats.brassStandoff, outLocal.x, outLocal.y, outLocal.z);

    var rec = {
      base: g.position.clone(),
      ex: new THREE.Vector3(ex[0], ex[1], ex[2]),
      inLocal: inLocal,
      outLocal: outLocal
    };
    coldplateRecords.push(rec);

    register('coldplate', g, ex);
    return rec;
  }

  function buildQdcManifold() {
    var g = new THREE.Group();
    var ex = [0, 1.25, -1.25];
    g.position.set(0, -0.08, -7.65);

    // Cross-support bridge bracket holding the rear QDC blocks
    addBox(g, 7.60, 0.08, 0.24, mats.steelDark, 0, -0.14, 0.10);

    // Left Blue QDC (Cold Supply Inlet) at x = -3.45
    var blueCollar = new THREE.Group();
    blueCollar.position.set(-3.45, 0.0, -0.12);
    addCyl(blueCollar, 0.17, 0.17, 0.34, 16, mats.qdcBlue, 0, 0, 0, Math.PI * 0.5);
    addCyl(blueCollar, 0.19, 0.19, 0.10, 16, mats.qdcBlue, 0, 0, -0.05, Math.PI * 0.5);
    g.add(blueCollar);
    addCyl(g, 0.10, 0.14, 0.34, 14, mats.steelBright, -3.45, 0.0, -0.40, Math.PI * 0.5);
    // Supply splitter block + 2 barb outlets
    addBox(g, 0.44, 0.24, 0.32, mats.steelDark, -3.45, 0.0, 0.20);
    addCyl(g, 0.06, 0.06, 0.14, 10, mats.brassStandoff, -3.55, 0.06, 0.40, Math.PI * 0.5);
    addCyl(g, 0.06, 0.06, 0.14, 10, mats.brassStandoff, -3.32, 0.06, 0.40, Math.PI * 0.5);

    // Right Red QDC (Warm Return Outlet) at x = +3.45
    var redCollar = new THREE.Group();
    redCollar.position.set(3.45, 0.0, -0.12);
    addCyl(redCollar, 0.17, 0.17, 0.34, 16, mats.qdcRed, 0, 0, 0, Math.PI * 0.5);
    addCyl(redCollar, 0.19, 0.19, 0.10, 16, mats.qdcRed, 0, 0, -0.05, Math.PI * 0.5);
    g.add(redCollar);
    addCyl(g, 0.10, 0.14, 0.34, 14, mats.steelBright, 3.45, 0.0, -0.40, Math.PI * 0.5);
    // Return collector block + 2 barb inlets
    addBox(g, 0.44, 0.24, 0.32, mats.steelDark, 3.45, 0.0, 0.20);
    addCyl(g, 0.06, 0.06, 0.14, 10, mats.brassStandoff, 3.32, 0.10, 0.40, Math.PI * 0.5);
    addCyl(g, 0.06, 0.06, 0.14, 10, mats.brassStandoff, 3.55, 0.10, 0.40, Math.PI * 0.5);

    g.userData.onExplode = function (t) {
      blueCollar.position.z = -0.12 + t * 0.10;
      redCollar.position.z = -0.12 + t * 0.10;
    };

    qdcRecord = {
      base: g.position.clone(),
      ex: new THREE.Vector3(ex[0], ex[1], ex[2]),
      supLeft: new THREE.Vector3(-3.55, 0.06, 0.44),
      supRight: new THREE.Vector3(-3.32, 0.06, 0.44),
      retLeft: new THREE.Vector3(3.32, 0.10, 0.44),
      retRight: new THREE.Vector3(3.55, 0.10, 0.44)
    };

    register('coldplate', g, ex);
  }

  function buildDynamicLiquidHoses(cpL_cpu, cpL_gpuF, cpL_gpuR, cpR_cpu, cpR_gpuF, cpR_gpuR) {
    var g = new THREE.Group();
    g.position.set(0, 0, 0);

    var SEGS_PER_HOSE = 26;
    var HOSE_COUNT = 8;
    var totalSegs = SEGS_PER_HOSE * HOSE_COUNT;

    var hoseMesh = new THREE.InstancedMesh(cylGeom(0.052, 0.052, 1.0, 10), mats.hoseBody, totalSegs);
    var ferruleMesh = new THREE.InstancedMesh(cylGeom(0.066, 0.066, 0.09, 10), mats.hoseFerrule, HOSE_COUNT * 2);
    var bandBlueMesh = new THREE.InstancedMesh(cylGeom(0.064, 0.064, 0.06, 10), mats.qdcBlue, 12);
    var bandRedMesh = new THREE.InstancedMesh(cylGeom(0.064, 0.064, 0.06, 10), mats.qdcRed, 4);

    g.add(hoseMesh);
    g.add(ferruleMesh);
    g.add(bandBlueMesh);
    g.add(bandRedMesh);

    // Hose route definitions: [srcRec, srcLocal, dstRec, dstLocal, tanA, tanB, archY, isReturn]
    var routes = [
      // 0: Blue QDC -> Left Rear GPU
      [qdcRecord, qdcRecord.supLeft, cpL_gpuR, cpL_gpuR.inLocal, [0, 0.05, 1.1], [0, 0.05, -0.9], 0.08, false],
      // 1: Blue QDC -> Right Rear GPU (sweeps across rear channel)
      [qdcRecord, qdcRecord.supRight, cpR_gpuR, cpR_gpuR.inLocal, [0.4, 0.08, 0.9], [-0.4, 0.08, -1.1], 0.11, false],
      // 2: Left Rear GPU -> Left Front GPU
      [cpL_gpuR, cpL_gpuR.outLocal, cpL_gpuF, cpL_gpuF.inLocal, [0, 0.06, 0.55], [0, 0.06, -0.55], 0.06, false],
      // 3: Left Front GPU -> Left CPU
      [cpL_gpuF, cpL_gpuF.outLocal, cpL_cpu, cpL_cpu.inLocal, [0, 0.06, 0.55], [0, 0.06, -0.55], 0.06, false],
      // 4: Right Rear GPU -> Right Front GPU
      [cpR_gpuR, cpR_gpuR.outLocal, cpR_gpuF, cpR_gpuF.inLocal, [0, 0.06, 0.55], [0, 0.06, -0.55], 0.06, false],
      // 5: Right Front GPU -> Right CPU
      [cpR_gpuF, cpR_gpuF.outLocal, cpR_cpu, cpR_cpu.inLocal, [0, 0.06, 0.55], [0, 0.06, -0.55], 0.06, false],
      // 6: Left CPU return -> center channel -> Red QDC
      [cpL_cpu, cpL_cpu.outLocal, qdcRecord, qdcRecord.retLeft, [1.0, 0.16, -2.6], [-0.8, 0.16, 2.4], 0.22, true],
      // 7: Right CPU return -> outer right channel -> Red QDC
      [cpR_cpu, cpR_cpu.outLocal, qdcRecord, qdcRecord.retRight, [1.2, 0.14, -2.5], [0.4, 0.14, 2.5], 0.18, true]
    ];

    // Pre-allocated scratch math objects (zero allocations per frame)
    var p0 = new THREE.Vector3();
    var p1 = new THREE.Vector3();
    var p2 = new THREE.Vector3();
    var p3 = new THREE.Vector3();
    var cur = new THREE.Vector3();
    var nxt = new THREE.Vector3();
    var mid = new THREE.Vector3();
    var dir = new THREE.Vector3();
    var upAxis = new THREE.Vector3(0, 1, 0);
    var quat = new THREE.Quaternion();
    var scl = new THREE.Vector3();
    var mat4 = new THREE.Matrix4();

    function evalBezier(out, a, b, c, d, u) {
      var iu = 1 - u;
      var iu2 = iu * iu;
      var u2 = u * u;
      var w0 = iu2 * iu;
      var w1 = 3 * iu2 * u;
      var w2 = 3 * iu * u2;
      var w3 = u2 * u;
      out.set(
        a.x * w0 + b.x * w1 + c.x * w2 + d.x * w3,
        a.y * w0 + b.y * w1 + c.y * w2 + d.y * w3,
        a.z * w0 + b.z * w1 + c.z * w2 + d.z * w3
      );
    }

    function updateHoses(t) {
      var segIdx = 0;
      var ferIdx = 0;
      var blueIdx = 0;
      var redIdx = 0;

      for (var h = 0; h < routes.length; h++) {
        var r = routes[h];
        var src = r[0];
        var srcLoc = r[1];
        var dst = r[2];
        var dstLoc = r[3];
        var tanA = r[4];
        var tanB = r[5];
        var archY = r[6];
        var isReturn = r[7];

        p0.set(
          src.base.x + src.ex.x * t + srcLoc.x,
          src.base.y + src.ex.y * t + srcLoc.y,
          src.base.z + src.ex.z * t + srcLoc.z
        );
        p3.set(
          dst.base.x + dst.ex.x * t + dstLoc.x,
          dst.base.y + dst.ex.y * t + dstLoc.y,
          dst.base.z + dst.ex.z * t + dstLoc.z
        );

        p1.set(p0.x + tanA[0], p0.y + tanA[1] + archY, p0.z + tanA[2]);
        p2.set(p3.x + tanB[0], p3.y + tanB[1] + archY, p3.z + tanB[2]);

        for (var s = 0; s < SEGS_PER_HOSE; s++) {
          var u0 = s / SEGS_PER_HOSE;
          var u1 = (s + 1) / SEGS_PER_HOSE;
          evalBezier(cur, p0, p1, p2, p3, u0);
          evalBezier(nxt, p0, p1, p2, p3, u1);

          mid.addVectors(cur, nxt).multiplyScalar(0.5);
          dir.subVectors(nxt, cur);
          var len = dir.length();
          if (len > 1e-5) {
            dir.divideScalar(len);
            quat.setFromUnitVectors(upAxis, dir);
          } else {
            quat.identity();
          }

          scl.set(1, Math.max(len * 1.18, 0.01), 1);
          mat4.compose(mid, quat, scl);
          hoseMesh.setMatrixAt(segIdx++, mat4);

          if (s === 0 || s === SEGS_PER_HOSE - 1) {
            scl.set(1, 1, 1);
            mat4.compose(mid, quat, scl);
            ferruleMesh.setMatrixAt(ferIdx++, mat4);
          }
          if (s === 1 || s === SEGS_PER_HOSE - 2) {
            scl.set(1, 1, 1);
            mat4.compose(mid, quat, scl);
            if (isReturn) {
              bandRedMesh.setMatrixAt(redIdx++, mat4);
            } else {
              bandBlueMesh.setMatrixAt(blueIdx++, mat4);
            }
          }
        }
      }

      hoseMesh.instanceMatrix.needsUpdate = true;
      ferruleMesh.instanceMatrix.needsUpdate = true;
      bandBlueMesh.instanceMatrix.needsUpdate = true;
      bandRedMesh.instanceMatrix.needsUpdate = true;
    }

    updateHoses(0);
    g.userData.onExplode = updateHoses;

    register('coldplate', g, [0, 0, 0]);
  }

  // ---------------------------------------------------------------------------
  // 10. NVCONN: 4 Rear NVLink Blind-Mate Backplane Connector Assemblies
  // ---------------------------------------------------------------------------
  function buildNvlinkConn(xCenter, ex) {
    var g = new THREE.Group();
    g.position.set(xCenter, -0.17, -7.45);

    // Blind-mate die-cast shroud housing at rear panel
    addBox(g, 0.88, 0.34, 0.62, mats.connHousing, 0, 0, -0.22);
    // Mounting flange with retention wings
    addBox(g, 1.04, 0.38, 0.08, mats.steelBright, 0, 0, 0.04);

    // Twin tapered stainless blind-mate guide pins protruding out -Z
    for (var s = -1; s <= 1; s += 2) {
      addCyl(g, 0.045, 0.045, 0.34, 10, mats.steelBright, s * 0.38, 0, -0.56, Math.PI * 0.5);
      addCyl(g, 0.015, 0.045, 0.10, 10, mats.steelBright, s * 0.38, 0, -0.78, Math.PI * 0.5);
    }

    // 10 high-speed differential wafer blades + gold contact fingers (InstancedMesh)
    var waferSpecs = [];
    var contactSpecs = [];
    for (var w = 0; w < 10; w++) {
      var wx = -0.27 + w * 0.06;
      waferSpecs.push({ x: wx, y: 0, z: -0.26 });
      contactSpecs.push({ x: wx, y: 0, z: -0.52 });
    }
    g.add(makeInstanced(boxGeom(0.025, 0.24, 0.44), mats.icBody, waferSpecs));
    g.add(makeInstanced(boxGeom(0.020, 0.20, 0.14), mats.goldContact, contactSpecs));

    // 4 high-speed twinax ribbon jumper cables reaching forward to Bianca GPU edge
    var cableSpecs = [];
    for (var c = 0; c < 4; c++) {
      cableSpecs.push({ x: -0.24 + c * 0.16, y: -0.04, z: 0.42 });
    }
    g.add(makeInstanced(boxGeom(0.11, 0.045, 0.68), mats.twinaxCable, cableSpecs));
    addBox(g, 0.72, 0.08, 0.16, mats.connHousing, 0, -0.05, 0.72);

    register('nvconn', g, ex);
  }

  // ---------------------------------------------------------------------------
  // 11. NET: 4x ConnectX-7 NICs (OSFP Cages) & 2x BlueField-3 DPUs
  // ---------------------------------------------------------------------------
  function buildConnectX7Nic(xCenter, ex) {
    var g = new THREE.Group();
    g.position.set(xCenter, -0.04, 6.72);

    // Compact NIC PCB + rear MCIO connector
    addBox(g, 0.52, 0.04, 2.20, mats.pcbNet, 0, -0.10, -0.05);
    addBox(g, 0.40, 0.08, 0.22, mats.connHousing, 0, -0.05, -1.04);
    // ConnectX-7 ASIC beneath heatsink
    addBox(g, 0.28, 0.04, 0.28, mats.siliconDie, 0, -0.06, -0.35);

    // Extruded finned aluminum heatsink (InstancedMesh fins)
    addBox(g, 0.48, 0.04, 1.18, mats.heatsinkAl, 0, -0.02, -0.35);
    var finSpecs = [];
    for (var f = 0; f < 8; f++) {
      finSpecs.push({ x: -0.21 + f * 0.06, y: 0.06, z: -0.35 });
    }
    g.add(makeInstanced(boxGeom(0.022, 0.13, 1.16), mats.heatsinkAl, finSpecs));

    // Front OSFP Stainless EMI Cage (z_local = +0.85, protruding to front panel)
    addBox(g, 0.50, 0.03, 1.04, mats.steelBright, 0, 0.14, 0.78);
    addBox(g, 0.50, 0.03, 1.04, mats.steelBright, 0, -0.10, 0.78);
    addBox(g, 0.03, 0.24, 1.04, mats.steelBright, -0.235, 0.02, 0.78);
    addBox(g, 0.03, 0.24, 1.04, mats.steelBright, 0.235, 0.02, 0.78);
    // Riding heatsink atop OSFP cage
    addBox(g, 0.42, 0.06, 0.72, mats.heatsinkAl, 0, 0.18, 0.68);

    // Animated OSFP optical/DAC transceiver module inside cage
    var osfpModule = new THREE.Group();
    osfpModule.position.set(0, 0.02, 0.92);
    addBox(osfpModule, 0.39, 0.17, 0.66, mats.steelDark, 0, 0, 0);
    addBox(osfpModule, 0.34, 0.04, 0.14, mats.osfpTabBlue, 0, -0.04, 0.38);
    addBox(osfpModule, 0.26, 0.05, 0.04, mats.osfpTabBlue, 0, 0.02, 0.45);
    g.add(osfpModule);

    g.userData.onExplode = function (t) {
      osfpModule.position.z = 0.92 + t * 0.32;
    };

    register('net', g, ex);
  }

  function buildBlueField3Dpu(xCenter, ex) {
    var g = new THREE.Group();
    g.position.set(xCenter, -0.04, 6.62);

    // DPU PCB (wider 2-port card)
    addBox(g, 0.94, 0.045, 2.52, mats.pcbNet, 0, -0.10, -0.04);
    addBox(g, 0.76, 0.08, 0.24, mats.connHousing, 0, -0.05, -1.16);

    // BlueField-3 Arm+NIC SoC + 4x onboard DDR5 chips (InstancedMesh)
    addBox(g, 0.40, 0.04, 0.40, mats.siliconDie, 0, -0.06, -0.35);
    var ddrSpecs = [
      { x: -0.34, y: -0.06, z: -0.52 },
      { x: -0.34, y: -0.06, z: -0.18 },
      { x: 0.34, y: -0.06, z: -0.52 },
      { x: 0.34, y: -0.06, z: -0.18 }
    ];
    g.add(makeInstanced(boxGeom(0.14, 0.035, 0.22), mats.lpddrChip, ddrSpecs));

    // Full-width extruded aluminum heatsink (InstancedMesh 13 fins)
    addBox(g, 0.90, 0.04, 1.48, mats.heatsinkAl, 0, -0.02, -0.25);
    var finSpecs = [];
    for (var f = 0; f < 13; f++) {
      finSpecs.push({ x: -0.42 + f * 0.07, y: 0.06, z: -0.25 });
    }
    g.add(makeInstanced(boxGeom(0.024, 0.14, 1.46), mats.heatsinkAl, finSpecs));

    // Dual front QSFP112 / SFP+ EMI cages
    for (var p = -1; p <= 1; p += 2) {
      var px = p * 0.23;
      addBox(g, 0.40, 0.22, 0.88, mats.steelBright, px, 0.03, 0.94);
      addBox(g, 0.31, 0.14, 0.14, mats.steelDark, px, 0.03, 1.33);
      addBox(g, 0.22, 0.04, 0.10, mats.nvidiaGreen, px, -0.04, 1.42);
    }

    register('net', g, ex);
  }

  // ---------------------------------------------------------------------------
  // 12. SSD: 4x Front E1.S Hot-Swap NVMe SSDs
  // ---------------------------------------------------------------------------
  function buildE1sSsd(xCenter, ex) {
    var g = new THREE.Group();
    g.position.set(xCenter, -0.02, 6.84);

    // Aluminum thermal enclosure shell (vertical E1.S form factor)
    addBox(g, 0.26, 0.62, 2.18, mats.heatsinkAl, 0, 0, -0.06);
    // Side horizontal thermal cooling grooves (InstancedMesh)
    var ribSpecs = [];
    for (var r = 0; r < 5; r++) {
      var ry = -0.22 + r * 0.11;
      ribSpecs.push({ x: -0.14, y: ry, z: -0.06 });
      ribSpecs.push({ x: 0.14, y: ry, z: -0.06 });
    }
    g.add(makeInstanced(boxGeom(0.022, 0.04, 2.08), mats.steelBright, ribSpecs));

    // Rear EDSFF PCIe gold-finger PCB tongue
    addBox(g, 0.04, 0.42, 0.24, mats.pcbBianca, 0, -0.04, -1.24);
    addBox(g, 0.05, 0.34, 0.14, mats.goldContact, 0, -0.04, -1.29);

    // Front tool-less hot-swap carrier bezel
    addBox(g, 0.34, 0.66, 0.22, mats.ssdBezel, 0, 0, 1.10);
    // Activity/Status LED light-pipe
    addBox(g, 0.06, 0.14, 0.04, mats.ledGreen, -0.08, 0.20, 1.21);

    // Pivoting NVIDIA-green tool-less pull latch
    var latchPivot = new THREE.Group();
    latchPivot.position.set(0, -0.24, 1.20);
    addBox(latchPivot, 0.24, 0.38, 0.06, mats.nvidiaGreen, 0, 0.19, 0.03);
    addBox(latchPivot, 0.24, 0.06, 0.10, mats.steelBright, 0, 0.36, 0.05);
    g.add(latchPivot);

    g.userData.onExplode = function (t) {
      latchPivot.rotation.x = t * 0.62;
    };

    register('ssd', g, ex);
  }

  // ---------------------------------------------------------------------------
  // Assemble Full NVIDIA GB200 NVL72 1U Compute Tray
  // ---------------------------------------------------------------------------
  buildChassisBase();
  buildChassisTopLid();
  buildFanBar();
  buildBmcBoard();

  // Two side-by-side Bianca Motherboards
  buildBiancaPcb(LEFT_X, -0.45);
  buildBiancaPcb(RIGHT_X, 0.45);

  // Two Grace CPUs (+ 24 LPDDR5X each)
  buildGraceCpu(LEFT_X, -0.45);
  buildGraceCpu(RIGHT_X, 0.45);

  // Four Blackwell GPUs (2 per Bianca board)
  buildBlackwellGpu(LEFT_X, GPU_FRONT_Z, -0.45);
  buildBlackwellGpu(LEFT_X, GPU_REAR_Z, -0.45);
  buildBlackwellGpu(RIGHT_X, GPU_FRONT_Z, 0.45);
  buildBlackwellGpu(RIGHT_X, GPU_REAR_Z, 0.45);

  // Multi-phase VRM arrays surrounding CPUs and GPUs
  buildVrmArray(LEFT_X, -0.65);
  buildVrmArray(RIGHT_X, 0.65);

  // 6 Cold Plates + Rear Red/Blue QDCs + Dynamic Liquid Cooling Hoses
  var cpL_cpu = buildColdPlate(LEFT_X, CPU_Z, 1.46, true, [-0.45, 1.45, 0]);
  var cpL_gpuF = buildColdPlate(LEFT_X, GPU_FRONT_Z, 1.58, false, [-0.45, 1.55, 0]);
  var cpL_gpuR = buildColdPlate(LEFT_X, GPU_REAR_Z, 1.58, false, [-0.45, 1.55, 0]);
  var cpR_cpu = buildColdPlate(RIGHT_X, CPU_Z, 1.46, true, [0.45, 1.45, 0]);
  var cpR_gpuF = buildColdPlate(RIGHT_X, GPU_FRONT_Z, 1.58, false, [0.45, 1.55, 0]);
  var cpR_gpuR = buildColdPlate(RIGHT_X, GPU_REAR_Z, 1.58, false, [0.45, 1.55, 0]);

  buildQdcManifold();
  buildDynamicLiquidHoses(cpL_cpu, cpL_gpuF, cpL_gpuR, cpR_cpu, cpR_gpuF, cpR_gpuR);

  // 4 Rear NVLink Backplane Connectors
  buildNvlinkConn(-2.45, [-0.45, 0.15, -1.65]);
  buildNvlinkConn(-1.30, [-0.25, 0.25, -1.85]);
  buildNvlinkConn(1.30, [0.25, 0.25, -1.85]);
  buildNvlinkConn(2.45, [0.45, 0.15, -1.65]);

  // 4 ConnectX-7 NICs (with OSFP Cages) & 2 BlueField-3 DPUs
  buildConnectX7Nic(-2.55, [-0.30, 0.55, 1.75]);
  buildConnectX7Nic(-1.85, [-0.15, 0.65, 1.95]);
  buildBlueField3Dpu(-0.95, [-0.10, 0.90, 1.45]);
  buildBlueField3Dpu(0.95, [0.10, 0.90, 1.45]);
  buildConnectX7Nic(1.85, [0.15, 0.65, 1.95]);
  buildConnectX7Nic(2.55, [0.30, 0.55, 1.75]);

  // 4 Front E1.S Hot-Swap SSDs
  buildE1sSsd(-3.85, [-0.45, 0.20, 2.35]);
  buildE1sSsd(-3.30, [-0.25, 0.35, 2.05]);
  buildE1sSsd(3.30, [0.25, 0.35, 2.05]);
  buildE1sSsd(3.85, [0.45, 0.20, 2.35]);

  return items;
};
