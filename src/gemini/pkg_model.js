// NVIDIA Blackwell B200 GPU CoWoS-L Package - Procedural 3D Model (Three.js r128 UMD)
window.GEMINI_MODELS = window.GEMINI_MODELS || {};

window.GEMINI_MODELS.pkg = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium lightness)
  // Designed to remain crisp and legible against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // ABF Substrate
    subMask: stdMat(0x368864, 0.42, 0.08),
    subBuildup: stdMat(0x2f7556, 0.46, 0.08),
    subCore: stdMat(0x5c8c72, 0.54, 0.06),
    copper: stdMat(0xcf7f4e, 0.27, 0.80),
    copperDark: stdMat(0xb56c42, 0.34, 0.74),
    gold: stdMat(0xd6a84a, 0.23, 0.82),
    solder: stdMat(0x9ba8b6, 0.24, 0.76),
    solderBright: stdMat(0xa9b5c2, 0.22, 0.78),
    mlccBulk: stdMat(0xad794e, 0.46, 0.10),
    mlccFine: stdMat(0x926846, 0.48, 0.10),
    mlccCap: stdMat(0xa8b4c0, 0.25, 0.78),

    // CoWoS-L Organic RDL Interposer & LSI Silicon Bridges
    rdlBody: stdMat(0x4d6078, 0.44, 0.12),
    rdlFloor: stdMat(0x3f5066, 0.48, 0.14),
    rdlRim: stdMat(0x5b6f8a, 0.40, 0.16),
    lsiSilicon: stdMat(0x5b80ab, 0.20, 0.68),
    lsiRim: stdMat(0x7397bf, 0.24, 0.72),
    lsiTrace: stdMat(0xd89352, 0.24, 0.82),
    edtcSilicon: stdMat(0x7d6b94, 0.28, 0.54),

    // Blackwell GPU Dies
    dieSilicon: stdMat(0x5d6b85, 0.18, 0.74),
    dieSeal: stdMat(0x8a9bb3, 0.24, 0.76),
    dieGPC: stdMat(0x70809c, 0.22, 0.68),
    dieSM: stdMat(0x63738f, 0.26, 0.64),
    dieL2: stdMat(0x567294, 0.24, 0.68),
    dieNVHBI: stdMat(0x7b97b8, 0.20, 0.74),
    dieHBMPHY: stdMat(0x577a9e, 0.22, 0.70),
    dieSerDes: stdMat(0x536b88, 0.26, 0.65),
    dieActiveBottom: stdMat(0xc48554, 0.30, 0.74),

    // HBM3E Stacks (Base Control Die + 8 Stacked DRAM Dies)
    hbmBase: stdMat(0x4d7e91, 0.24, 0.66),
    hbmDramEven: stdMat(0x6683a3, 0.22, 0.68),
    hbmDramOdd: stdMat(0x7b97b5, 0.22, 0.68),
    hbmDramTop: stdMat(0x84a0bd, 0.20, 0.72),
    hbmBank: stdMat(0x556f8c, 0.28, 0.62),

    // Lid: TIM & Metal Stiffener Ring
    timBody: stdMat(0x7b8d9f, 0.34, 0.62),
    timHbm: stdMat(0x74879a, 0.36, 0.60),
    timRib: stdMat(0x92a4b6, 0.28, 0.68),
    timIndium: stdMat(0xa38368, 0.32, 0.70),
    stiffener: stdMat(0x9aa7b4, 0.28, 0.80),
    stiffenerTop: stdMat(0xa6b2be, 0.24, 0.82),
    stiffenerStep: stdMat(0x8493a3, 0.30, 0.78),
    stiffenerAdhesive: stdMat(0x4c5866, 0.60, 0.08),
    stiffenerBushing: stdMat(0x6d7a88, 0.30, 0.76)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // CCW rounded rectangle in XY (after rotateX(-PI/2): shape +Y -> world -Z, shape -Y -> world +Z)
  // pin1Chamfer > 0 applies a 45-degree chamfer at shape (-hw, -hd) -> world (-hw, +hd)
  function createRoundedRectShape(w, d, r, pin1Chamfer) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var c0 = pin1Chamfer > 0 ? Math.min(pin1Chamfer, hw * 0.45, hd * 0.45) : rr;

    var shape = new THREE.Shape();
    shape.moveTo(-hw + c0, -hd);
    shape.lineTo(hw - rr, -hd);
    if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    shape.lineTo(hw, hd - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd + c0);
    if (pin1Chamfer > 0) {
      shape.lineTo(-hw + c0, -hd);
    } else if (rr > 0) {
      shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    }
    shape.closePath();
    return shape;
  }

  // CW rounded rectangular hole path in shape XY coordinates
  function createRoundedHolePath(cx, cy, w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);

    var path = new THREE.Path();
    path.moveTo(cx - hw + rr, cy + hd);
    path.lineTo(cx + hw - rr, cy + hd);
    if (rr > 0) path.quadraticCurveTo(cx + hw, cy + hd, cx + hw, cy + hd - rr);
    path.lineTo(cx + hw, cy - hd + rr);
    if (rr > 0) path.quadraticCurveTo(cx + hw, cy - hd, cx + hw - rr, cy - hd);
    path.lineTo(cx - hw + rr, cy - hd);
    if (rr > 0) path.quadraticCurveTo(cx - hw, cy - hd, cx - hw, cy - hd + rr);
    path.lineTo(cx - hw, cy + hd - rr);
    if (rr > 0) path.quadraticCurveTo(cx - hw, cy + hd, cx - hw + rr, cy + hd);
    path.closePath();
    return path;
  }

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var pin1Chamfer = opts.pin1Chamfer || 0;
    var holes = opts.holes || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0 ? Math.max(0.01, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
        var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
        var hr = hl.r || 0;
        // Map world (cx, cz) to shape (cx, -cz)
        shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hr));
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: opts.curveSegments || 6
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, useInstanceColor) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      _pos.set(it.x || 0, it.y || 0, it.z || 0);
      if (it.rx || it.ry || it.rz) {
        _euler.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _quat.setFromEuler(_euler);
      } else {
        _quat.set(0, 0, 0, 1);
      }
      _scale.set(
        it.sx !== undefined ? it.sx : 1,
        it.sy !== undefined ? it.sy : 1,
        it.sz !== undefined ? it.sz : 1
      );
      _mat4.compose(_pos, _quat, _scale);
      mesh.setMatrixAt(i, _mat4);
      if (useInstanceColor && it.color !== undefined) {
        _color.setHex(it.color);
        mesh.setColorAt(i, _color);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (useInstanceColor && mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
    return mesh;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (1 unit ≈ 10 mm, package ≈ 7.5 x 7.5)
  // Top surface of ABF substrate sits cleanly at y = 0.000
  // ---------------------------------------------------------------------------
  var SUB_W = 7.50;
  var SUB_D = 7.50;
  var SUB_H = 0.240; // y = -0.240 to 0.000

  var RDL_W = 5.76;
  var RDL_D = 4.20;
  var RDL_Y0 = 0.068;
  var RDL_Y1 = 0.214;

  var DIE_W = 1.74;
  var DIE_D = 3.16;
  var DIE_CX = 0.93; // Left GPU at -0.93, Right GPU at +0.93 (0.12 center gap)
  var DIE_Y0 = 0.248;
  var DIE_Y1 = 0.432;

  var HBM_BASE_W = 0.80;
  var HBM_BASE_D = 0.82;
  var HBM_DRAM_W = 0.74;
  var HBM_DRAM_D = 0.76;
  var HBM_CX = 2.33; // Left HBMs at -2.33, Right HBMs at +2.33
  var HBM_ZS = [-1.41, -0.47, 0.47, 1.41];
  var HBM_ZFAN = [-0.36, -0.12, 0.12, 0.36];
  var HBM_EX_X = 0.72;
  var DIE_EX_X = 0.34;

  var STIFF_OUTER = 7.36;
  var STIFF_WIN_W = 6.52;
  var STIFF_WIN_D = 5.84;

  // Embedded LSI Silicon Bridges (4 central inter-GPU + 8 GPU-to-HBM) & 4 eDTCs
  var LSI_BRIDGES = [
    // 4 Central NV-HBI 10 TB/s inter-GPU silicon bridges
    { cx: 0.0, cz: -1.14, w: 0.54, d: 0.61, kind: 'nvhbi' },
    { cx: 0.0, cz: -0.38, w: 0.54, d: 0.61, kind: 'nvhbi' },
    { cx: 0.0, cz:  0.38, w: 0.54, d: 0.61, kind: 'nvhbi' },
    { cx: 0.0, cz:  1.14, w: 0.54, d: 0.61, kind: 'nvhbi' },
    // 4 Left GPU-to-HBM LSI silicon bridges
    { cx: -1.865, cz: -1.29, w: 0.46, d: 0.55, kind: 'hbm' },
    { cx: -1.865, cz: -0.47, w: 0.46, d: 0.61, kind: 'hbm' },
    { cx: -1.865, cz:  0.47, w: 0.46, d: 0.61, kind: 'hbm' },
    { cx: -1.865, cz:  1.29, w: 0.46, d: 0.55, kind: 'hbm' },
    // 4 Right GPU-to-HBM LSI silicon bridges
    { cx:  1.865, cz: -1.29, w: 0.46, d: 0.55, kind: 'hbm' },
    { cx:  1.865, cz: -0.47, w: 0.46, d: 0.61, kind: 'hbm' },
    { cx:  1.865, cz:  0.47, w: 0.46, d: 0.61, kind: 'hbm' },
    { cx:  1.865, cz:  1.29, w: 0.46, d: 0.55, kind: 'hbm' }
  ];

  var EDTC_BLOCKS = [
    { cx: -0.95, cz: -0.76, w: 0.52, d: 0.72 },
    { cx: -0.95, cz:  0.76, w: 0.52, d: 0.72 },
    { cx:  0.95, cz: -0.76, w: 0.52, d: 0.72 },
    { cx:  0.95, cz:  0.76, w: 0.52, d: 0.72 }
  ];

  // Shared unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_BALL_BGA = new THREE.SphereGeometry(0.056, 10, 7);
  var GEO_BALL_C4 = new THREE.SphereGeometry(0.036, 8, 6);
  var GEO_BALL_UBUMP = new THREE.SphereGeometry(0.017, 7, 5);
  var GEO_BALL_TSV = new THREE.SphereGeometry(0.011, 6, 4);
  var GEO_CYL_PAD = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_CYL_TIV = new THREE.CylinderGeometry(0.021, 0.021, 0.140, 8);

  // ===========================================================================
  // 1. SUBSTRATE: Multi-Layer ABF Substrate + Bottom BGA Array + Top MLCCs
  // ===========================================================================
  function buildSubstrate() {
    var group = new THREE.Group();
    group.name = 'ABF_Substrate';

    var subCornerR = 0.14;
    var pin1Chamfer = 0.38;

    // 5-layer ABF buildup + core lamination stack visible around all 4 edges
    // Bottom solder mask: [-0.240, -0.220]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.020, SUB_D, subCornerR, -0.240, {
        bevelSize: 0.005, bevelThickness: 0.004, pin1Chamfer: pin1Chamfer
      }),
      MAT.subMask
    )));
    // Lower ABF buildup dielectric: [-0.220, -0.162]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.014, 0.058, SUB_D - 0.014, subCornerR - 0.007, -0.220, {
        pin1Chamfer: pin1Chamfer - 0.007
      }),
      MAT.subBuildup
    )));
    // Embedded lower copper power plane edge bands
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.005, 0.006, SUB_D - 0.005, subCornerR - 0.002, -0.200, {
        pin1Chamfer: pin1Chamfer - 0.002
      }),
      MAT.copper
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.005, 0.006, SUB_D - 0.005, subCornerR - 0.002, -0.178, {
        pin1Chamfer: pin1Chamfer - 0.002
      }),
      MAT.copper
    )));
    // Central fiberglass / BT-resin core: [-0.162, -0.078]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.084, SUB_D, subCornerR, -0.162, {
        pin1Chamfer: pin1Chamfer
      }),
      MAT.subCore
    )));
    // Upper ABF buildup dielectric: [-0.078, -0.020]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.014, 0.058, SUB_D - 0.014, subCornerR - 0.007, -0.078, {
        pin1Chamfer: pin1Chamfer - 0.007
      }),
      MAT.subBuildup
    )));
    // Embedded upper copper power plane edge bands
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.005, 0.006, SUB_D - 0.005, subCornerR - 0.002, -0.064, {
        pin1Chamfer: pin1Chamfer - 0.002
      }),
      MAT.copper
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.005, 0.006, SUB_D - 0.005, subCornerR - 0.002, -0.042, {
        pin1Chamfer: pin1Chamfer - 0.002
      }),
      MAT.copper
    )));
    // Top green solder mask: [-0.020, 0.000]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.020, SUB_D, subCornerR, -0.020, {
        bevelSize: 0.005, bevelThickness: 0.004, pin1Chamfer: pin1Chamfer
      }),
      MAT.subMask
    )));

    // --- Bottom BGA Solder Ball Grid + Copper SMD Pads ---
    var bgaBalls = [];
    var bgaPads = [];
    var gridN = 42;
    var span = 6.92;
    var pitch = span / (gridN - 1);
    var halfSpan = span * 0.5;

    for (var ix = 0; ix < gridN; ix++) {
      for (var iz = 0; iz < gridN; iz++) {
        // Depopulate 4 diagonal corners (and Pin-1 chamfer clearance)
        var cornerDist = Math.abs(ix - (gridN - 1) * 0.5) + Math.abs(iz - (gridN - 1) * 0.5);
        if (cornerDist > 37.5) continue;

        var bx = -halfSpan + ix * pitch;
        var bz = -halfSpan + iz * pitch;

        // Depopulate central cavity for land-side decoupling capacitors (LSCs)
        if (Math.abs(bx) < 1.12 && Math.abs(bz) < 0.92) continue;

        bgaBalls.push({ x: bx, y: -0.294, z: bz, sx: 1, sy: 0.88, sz: 1 });
        bgaPads.push({ x: bx, y: -0.244, z: bz, sx: 0.058, sy: 0.008, sz: 0.058 });
      }
    }
    group.add(buildInstanced(GEO_BALL_BGA, MAT.solder, bgaBalls));
    group.add(buildInstanced(GEO_CYL_PAD, MAT.gold, bgaPads));

    // --- Underside Land-Side Decoupling Capacitors (LSCs in central BGA cavity) ---
    var lscBodies = [];
    var lscCaps = [];
    for (var lx = -2.5; lx <= 2.5; lx += 1.0) {
      for (var lz = -2; lz <= 2; lz += 1.0) {
        var cx = lx * 0.34;
        var cz = lz * 0.32;
        lscBodies.push({ x: cx, y: -0.266, z: cz, sx: 0.125, sy: 0.052, sz: 0.088 });
        lscCaps.push({ x: cx - 0.072, y: -0.266, z: cz, sx: 0.032, sy: 0.054, sz: 0.092 });
        lscCaps.push({ x: cx + 0.072, y: -0.266, z: cz, sx: 0.032, sy: 0.054, sz: 0.092 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBulk, lscBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccCap, lscCaps));

    // --- Top Surface: Central C4 Copper Landing Pad Matrix (revealed when exploded) ---
    var c4Pads = [];
    var c4NX = 28;
    var c4NZ = 20;
    for (var px = 0; px < c4NX; px++) {
      var u = -2.66 + (px / (c4NX - 1)) * 5.32;
      for (var pz = 0; pz < c4NZ; pz++) {
        var v = -1.90 + (pz / (c4NZ - 1)) * 3.80;
        c4Pads.push({ x: u, y: 0.003, z: v, sx: 0.042, sy: 0.006, sz: 0.042 });
      }
    }
    group.add(buildInstanced(GEO_CYL_PAD, MAT.copper, c4Pads));

    // Subtle recessed copper ground frame outlining the CoWoS-L interposer footprint
    var fpFrame = [
      { x: 0, y: 0.0025, z: -2.12, sx: 5.82, sy: 0.005, sz: 0.026 },
      { x: 0, y: 0.0025, z:  2.12, sx: 5.82, sy: 0.005, sz: 0.026 },
      { x: -2.90, y: 0.0025, z: 0, sx: 0.026, sy: 0.005, sz: 4.26 },
      { x:  2.90, y: 0.0025, z: 0, sx: 0.026, sy: 0.005, sz: 4.26 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, fpFrame));

    // --- Top Surface: Exposed Copper Fan-Out Traces in the MLCC Moat ---
    var traces = [];
    // North & South power/signal buses
    for (var ti = -14; ti <= 14; ti++) {
      var tx = ti * 0.195;
      traces.push({ x: tx, y: 0.0025, z: -2.50, sx: 0.024, sy: 0.004, sz: 0.72 });
      traces.push({ x: tx, y: 0.0025, z:  2.50, sx: 0.024, sy: 0.004, sz: 0.72 });
    }
    // East & West horizontal fan-out traces
    for (var tj = -10; tj <= 10; tj++) {
      var tz = tj * 0.19;
      traces.push({ x: -3.06, y: 0.0025, z: tz, sx: 0.34, sy: 0.004, sz: 0.022 });
      traces.push({ x:  3.06, y: 0.0025, z: tz, sx: 0.34, sy: 0.004, sz: 0.022 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, traces));

    // --- Top Surface: MLCC Decoupling Capacitor Banks (North, South, East, West) ---
    var mlccBulkBodies = [];
    var mlccFineBodies = [];
    var mlccEndCaps = [];
    var mlccLandPads = [];

    function pushMLCC(x, z, lenX, lenZ, h, isBulk, alongX) {
      var yBody = 0.004 + h * 0.5;
      if (alongX) {
        var capW = lenX * 0.22;
        var bodyW = lenX - capW * 2;
        (isBulk ? mlccBulkBodies : mlccFineBodies).push({
          x: x, y: yBody, z: z, sx: bodyW, sy: h, sz: lenZ
        });
        mlccEndCaps.push({ x: x - (bodyW + capW) * 0.5, y: yBody, z: z, sx: capW, sy: h * 1.03, sz: lenZ * 1.04 });
        mlccEndCaps.push({ x: x + (bodyW + capW) * 0.5, y: yBody, z: z, sx: capW, sy: h * 1.03, sz: lenZ * 1.04 });
        mlccLandPads.push({ x: x - lenX * 0.38, y: 0.003, z: z, sx: capW * 1.3, sy: 0.006, sz: lenZ * 1.15 });
        mlccLandPads.push({ x: x + lenX * 0.38, y: 0.003, z: z, sx: capW * 1.3, sy: 0.006, sz: lenZ * 1.15 });
      } else {
        var capD = lenZ * 0.22;
        var bodyD = lenZ - capD * 2;
        (isBulk ? mlccBulkBodies : mlccFineBodies).push({
          x: x, y: yBody, z: z, sx: lenX, sy: h, sz: bodyD
        });
        mlccEndCaps.push({ x: x, y: yBody, z: z - (bodyD + capD) * 0.5, sx: lenX * 1.04, sy: h * 1.03, sz: capD });
        mlccEndCaps.push({ x: x, y: yBody, z: z + (bodyD + capD) * 0.5, sx: lenX * 1.04, sy: h * 1.03, sz: capD });
        mlccLandPads.push({ x: x, y: 0.003, z: z - lenZ * 0.38, sx: lenX * 1.15, sy: 0.006, sz: capD * 1.3 });
        mlccLandPads.push({ x: x, y: 0.003, z: z + lenZ * 0.38, sx: lenX * 1.15, sy: 0.006, sz: capD * 1.3 });
      }
    }

    // North (z < 0) & South (z > 0) 3-row MLCC decoupling banks
    for (var s = -1; s <= 1; s += 2) {
      // Row 1 (inner, closest to interposer): dense fine 0201 caps oriented radially (along Z)
      for (var r1 = -16; r1 <= 16; r1++) {
        if (r1 % 6 === 0 && r1 !== 0) continue; // Realistic power-domain group gap
        pushMLCC(r1 * 0.168, s * 2.27, 0.068, 0.125, 0.052, false, false);
      }
      // Row 2 (middle): fine 0201 caps oriented tangentially (along X)
      for (var r2 = -12; r2 <= 12; r2++) {
        if (Math.abs(r2) === 6) continue;
        pushMLCC(r2 * 0.225, s * 2.49, 0.136, 0.070, 0.056, false, true);
      }
      // Row 3 (outer, inside stiffener window): larger bulk 0402 decoupling caps
      for (var r3 = -9; r3 <= 9; r3++) {
        pushMLCC(r3 * 0.288, s * 2.72, 0.184, 0.094, 0.074, true, true);
      }
    }

    // East (x > 0) & West (x < 0) high-frequency decoupling columns alongside HBM banks
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var c1 = -11; c1 <= 11; c1++) {
        if (c1 === -6 || c1 === 0 || c1 === 6) continue;
        pushMLCC(sx * 3.07, c1 * 0.174, 0.132, 0.072, 0.056, false, true);
      }
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBulk, mlccBulkBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccFine, mlccFineBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccCap, mlccEndCaps));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, mlccLandPads));

    // --- Pin-1 Gold Orientation Triangle & Optical Fiducial Targets ---
    // Pin-1 triangle inside front-left moat corner (-X, +Z) so always visible
    var triShape = new THREE.Shape();
    triShape.moveTo(0, 0);
    triShape.lineTo(0.24, 0);
    triShape.lineTo(0, 0.24);
    triShape.closePath();
    var triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.006, bevelEnabled: false });
    triGeo.rotateX(-Math.PI * 0.5);
    var pin1Inner = enableShadows(new THREE.Mesh(triGeo, MAT.gold));
    // Shape (+X, +Y) -> world (+X, -Z), placing right-angle apex at (-3.16, 0, +2.84)
    pin1Inner.position.set(-3.16, 0.001, 2.84);
    group.add(pin1Inner);

    // Optical alignment fiducials in the other 3 inner corners of the moat
    var fiducials = [
      { x:  3.08, y: 0.003, z:  2.72, sx: 0.075, sy: 0.006, sz: 0.075 },
      { x: -3.08, y: 0.003, z: -2.72, sx: 0.075, sy: 0.006, sz: 0.075 },
      { x:  3.08, y: 0.003, z: -2.72, sx: 0.075, sy: 0.006, sz: 0.075 }
    ];
    group.add(buildInstanced(GEO_CYL_PAD, MAT.gold, fiducials));

    return group;
  }

  // ===========================================================================
  // 2A. INTERPOSER PART 1: Organic RDL Carrier + C4 Bumps + Carved Bridge Cavities + TIVs
  // ===========================================================================
  function buildRdlInterposer() {
    var group = new THREE.Group();
    group.name = 'CoWoS_L_Organic_RDL_Interposer';

    // --- Bottom C4 Solder Bump Array connecting substrate to RDL bottom ---
    var c4Bumps = [];
    var c4NX = 28;
    var c4NZ = 20;
    for (var ix = 0; ix < c4NX; ix++) {
      var bx = -2.66 + (ix / (c4NX - 1)) * 5.32;
      for (var iz = 0; iz < c4NZ; iz++) {
        var bz = -1.90 + (iz / (c4NZ - 1)) * 3.80;
        c4Bumps.push({ x: bx, y: 0.037, z: bz, sx: 1, sy: 0.86, sz: 1 });
      }
    }
    group.add(buildInstanced(GEO_BALL_C4, MAT.solderBright, c4Bumps));

    // --- Lower Multi-Layer Copper RDL Redistribution Stack ---
    // Bottom copper RDL redistribution layer: [0.068, 0.078]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(RDL_W - 0.02, 0.010, RDL_D - 0.02, 0.05, RDL_Y0),
      MAT.copper
    )));
    // Lower continuous organic dielectric floor beneath pockets: [0.078, 0.132]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(RDL_W, 0.054, RDL_D, 0.06, 0.078),
      MAT.rdlFloor
    )));
    // Mid-plane copper RDL routing layer band visible on interposer edges: [0.102, 0.109]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(RDL_W + 0.006, 0.007, RDL_D + 0.006, 0.06, 0.102),
      MAT.copper
    )));

    // --- Upper Molded Organic Dielectric with 16 Real Carved Cavities ---
    var pocketMargin = 0.040; // 0.020 clearance on each side of embedded silicon
    var holes = [];
    var i, b, ed;
    for (i = 0; i < LSI_BRIDGES.length; i++) {
      b = LSI_BRIDGES[i];
      holes.push({ cx: b.cx, cz: b.cz, w: b.w + pocketMargin, d: b.d + pocketMargin, r: 0.016 });
    }
    for (i = 0; i < EDTC_BLOCKS.length; i++) {
      ed = EDTC_BLOCKS[i];
      holes.push({ cx: ed.cx, cz: ed.cz, w: ed.w + pocketMargin, d: ed.d + pocketMargin, r: 0.016 });
    }

    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(RDL_W, 0.082, RDL_D, 0.06, 0.132, {
        holes: holes,
        curveSegments: 5
      }),
      MAT.rdlBody
    )));

    // Thin copper bonding pad floor inside every carved pocket (visible when LSI bridges lift!)
    var pocketFloors = [];
    for (i = 0; i < holes.length; i++) {
      pocketFloors.push({
        x: holes[i].cx,
        y: 0.1335,
        z: holes[i].cz,
        sx: holes[i].w - 0.03,
        sy: 0.003,
        sz: holes[i].d - 0.03
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, pocketFloors));

    // --- Through-InFO Vias (TIVs): Vertical Copper Power/Ground Pillars ---
    // Populate across the organic RDL interposer outside all 16 embedded cavities
    var tivs = [];
    var tivNX = 30;
    var tivNZ = 22;
    for (var tx = 0; tx < tivNX; tx++) {
      var px = -2.74 + (tx / (tivNX - 1)) * 5.48;
      for (var tz = 0; tz < tivNZ; tz++) {
        var pz = -1.96 + (tz / (tivNZ - 1)) * 3.92;
        var insidePocket = false;
        for (i = 0; i < holes.length; i++) {
          var hl = holes[i];
          if (
            Math.abs(px - hl.cx) < hl.w * 0.5 + 0.055 &&
            Math.abs(pz - hl.cz) < hl.d * 0.5 + 0.055
          ) {
            insidePocket = true;
            break;
          }
        }
        if (insidePocket) continue;
        tivs.push({ x: px, y: 0.146, z: pz });
      }
    }
    group.add(buildInstanced(GEO_CYL_TIV, MAT.copper, tivs));

    // --- Top Surface Fine-Pitch Copper RDL Routing Traces ---
    var rdlTraces = [];
    // North & South SerDes / PCIe fan-out bus traces from GPU die edges to interposer edge
    for (var side = -1; side <= 1; side += 2) {
      for (var dieS = -1; dieS <= 1; dieS += 2) {
        var baseX = dieS * DIE_CX;
        for (var k = -6; k <= 6; k++) {
          rdlTraces.push({
            x: baseX + k * 0.11,
            y: 0.2155,
            z: side * 1.82,
            sx: 0.018,
            sy: 0.003,
            sz: 0.44
          });
        }
      }
      // Horizontal perimeter power distribution rails along north & south edges
      rdlTraces.push({ x: 0, y: 0.2155, z: side * 2.04, sx: 5.56, sy: 0.003, sz: 0.028 });
    }
    // East & West outer HBM power rails
    rdlTraces.push({ x: -2.81, y: 0.2155, z: 0, sx: 0.028, sy: 0.003, sz: 4.02 });
    rdlTraces.push({ x:  2.81, y: 0.2155, z: 0, sx: 0.028, sy: 0.003, sz: 4.02 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, rdlTraces));

    return group;
  }

  // ===========================================================================
  // 2B. INTERPOSER PART 2: 12 Embedded LSI Silicon Bridges + 4 eDTC Blocks
  // ===========================================================================
  function buildLsiBridges() {
    var group = new THREE.Group();
    group.name = 'CoWoS_L_Embedded_LSI_Bridges';

    var bridgeY0 = 0.135;
    var bridgeH = 0.080; // Top at 0.215 (flush with RDL top)

    var traceItems = [];
    var padItems = [];
    var bottomPadItems = [];

    for (var i = 0; i < LSI_BRIDGES.length; i++) {
      var b = LSI_BRIDGES[i];

      // Beveled crystalline silicon bridge body
      var slab = enableShadows(new THREE.Mesh(
        createExtrudedSlabGeometry(b.w, bridgeH, b.d, 0.014, bridgeY0, {
          bevelSize: 0.005, bevelThickness: 0.004, curveSegments: 4
        }),
        MAT.lsiSilicon
      ));
      slab.position.set(b.cx, 0, b.cz);
      group.add(slab);

      // Subtle top silicon metallization border rim
      var rimTop = makeBoxMesh(b.w - 0.03, 0.003, b.d - 0.03, MAT.lsiRim, b.cx, bridgeY0 + bridgeH + 0.0008, b.cz);
      group.add(rimTop);

      // High-density parallel copper-gold interconnect lanes bridging left-to-right
      var laneCount = b.kind === 'nvhbi' ? 14 : 12;
      var laneSpanZ = b.d - 0.09;
      for (var l = 0; l < laneCount; l++) {
        var lz = b.cz - laneSpanZ * 0.5 + (l / (laneCount - 1)) * laneSpanZ;
        traceItems.push({
          x: b.cx,
          y: bridgeY0 + bridgeH + 0.0032,
          z: lz,
          sx: b.w - 0.07,
          sy: 0.0028,
          sz: 0.011
        });
      }

      // Micro-bump landing pad columns along both left & right bridge landing zones
      var padRows = 9;
      var padSpanZ = b.d - 0.08;
      for (var endSide = -1; endSide <= 1; endSide += 2) {
        for (var col = 0; col < 2; col++) {
          var px = b.cx + endSide * (b.w * 0.5 - 0.048 - col * 0.036);
          for (var r = 0; r < padRows; r++) {
            var pz = b.cz - padSpanZ * 0.5 + (r / (padRows - 1)) * padSpanZ;
            padItems.push({
              x: px,
              y: bridgeY0 + bridgeH + 0.0042,
              z: pz,
              sx: 0.012,
              sy: 0.004,
              sz: 0.012
            });
          }
        }
      }

      // Underside TSV landing contacts (visible when orbiting beneath lifted bridges)
      for (var bx = -1; bx <= 1; bx++) {
        for (var bz = -2; bz <= 2; bz++) {
          bottomPadItems.push({
            x: b.cx + bx * (b.w * 0.28),
            y: bridgeY0 - 0.0015,
            z: b.cz + bz * (b.d * 0.18),
            sx: 0.022,
            sy: 0.004,
            sz: 0.022
          });
        }
      }
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.lsiTrace, traceItems));
    group.add(buildInstanced(GEO_CYL_PAD, MAT.solderBright, padItems));
    group.add(buildInstanced(GEO_CYL_PAD, MAT.gold, bottomPadItems));

    // --- 4 Embedded Deep Trench Capacitor (eDTC) Silicon Blocks under GPU Cores ---
    var edtcBars = [];
    for (var e = 0; e < EDTC_BLOCKS.length; e++) {
      var ed = EDTC_BLOCKS[e];
      var edSlab = enableShadows(new THREE.Mesh(
        createExtrudedSlabGeometry(ed.w, 0.076, ed.d, 0.014, bridgeY0 + 0.002, {
          bevelSize: 0.004, bevelThickness: 0.004, curveSegments: 4
        }),
        MAT.edtcSilicon
      ));
      edSlab.position.set(ed.cx, 0, ed.cz);
      group.add(edSlab);

      // Copper power-decoupling grid bars on top of each eDTC die
      for (var gx = -2; gx <= 2; gx++) {
        edtcBars.push({
          x: ed.cx + gx * 0.095,
          y: bridgeY0 + 0.0795,
          z: ed.cz,
          sx: 0.024,
          sy: 0.003,
          sz: ed.d - 0.08
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, edtcBars));

    return group;
  }

  // ===========================================================================
  // 3. DIE: Mirror-Symmetric Dual Reticle-Limit Blackwell GPU Dies
  // ===========================================================================
  function buildGpuDie(side) {
    // side = -1 for Left GPU Die, +1 for Right GPU Die
    var group = new THREE.Group();
    group.name = side < 0 ? 'Blackwell_GPU_Die_0' : 'Blackwell_GPU_Die_1';
    group.position.set(side * DIE_CX, 0, 0);

    // Direction toward the center NV-HBI seam vs outer HBM3E edge
    var innerDir = -side; // +1 for Left die, -1 for Right die
    var outerDir = side;  // -1 for Left die, +1 for Right die

    // --- Bottom Active Circuit Layer & Micro-Bump (uBump) Interface ---
    // Active flip-chip metallization plate on underside: [0.246, 0.252]
    group.add(makeBoxMesh(DIE_W - 0.05, 0.006, DIE_D - 0.05, MAT.dieActiveBottom, 0, 0.249, 0));

    var uBumps = [];
    // Core power/ground uBump grid
    for (var ix = -6; ix <= 6; ix++) {
      var bx = ix * 0.112;
      for (var iz = -11; iz <= 11; iz++) {
        var bz = iz * 0.125;
        uBumps.push({ x: bx, y: 0.233, z: bz, sx: 1, sy: 0.85, sz: 1 });
      }
    }
    // Ultra-dense NV-HBI PHY uBump columns along the inner edge facing the twin GPU die
    for (var nc = 0; nc < 2; nc++) {
      var nx = innerDir * (DIE_W * 0.5 - 0.055 - nc * 0.048);
      for (var nz = -16; nz <= 16; nz++) {
        uBumps.push({ x: nx, y: 0.233, z: nz * 0.088, sx: 0.78, sy: 0.82, sz: 0.78 });
      }
    }
    // Dense HBM3E PHY uBump columns along the outer edge facing the 4 HBM stacks
    for (var hc = 0; hc < 2; hc++) {
      var hx = outerDir * (DIE_W * 0.5 - 0.055 - hc * 0.048);
      for (var hz = -16; hz <= 16; hz++) {
        uBumps.push({ x: hx, y: 0.233, z: hz * 0.088, sx: 0.78, sy: 0.82, sz: 0.78 });
      }
    }
    group.add(buildInstanced(GEO_BALL_UBUMP, MAT.solderBright, uBumps));

    // --- Main Beveled Silicon Die Wafer Body: [0.252, 0.426] ---
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(DIE_W, 0.174, DIE_D, 0.022, 0.252, {
        bevelSize: 0.010, bevelThickness: 0.008, curveSegments: 4
      }),
      MAT.dieSilicon
    )));

    // --- Top Surface Architectural Micro-Relief: [0.426, 0.432] ---
    var yTop = 0.4285;
    var reliefH = 0.005;

    // Raised metallic perimeter seal ring
    var sealParts = [
      { x: 0, y: yTop, z: -DIE_D * 0.5 + 0.036, sx: DIE_W - 0.05, sy: reliefH, sz: 0.024 },
      { x: 0, y: yTop, z:  DIE_D * 0.5 - 0.036, sx: DIE_W - 0.05, sy: reliefH, sz: 0.024 },
      { x: -DIE_W * 0.5 + 0.036, y: yTop, z: 0, sx: 0.024, sy: reliefH, sz: DIE_D - 0.05 },
      { x:  DIE_W * 0.5 - 0.036, y: yTop, z: 0, sx: 0.024, sy: reliefH, sz: DIE_D - 0.05 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieSeal, sealParts));

    // Inner-edge NV-HBI 10 TB/s PHY blocks (4 transceiver tiles aligned with the 4 central LSI bridges)
    var nvhbiZs = [-1.14, -0.38, 0.38, 1.14];
    var nvhbiBlocks = [];
    for (var ni = 0; ni < nvhbiZs.length; ni++) {
      nvhbiBlocks.push({
        x: innerDir * (DIE_W * 0.5 - 0.145),
        y: yTop + 0.0005,
        z: nvhbiZs[ni],
        sx: 0.155,
        sy: reliefH + 0.001,
        sz: 0.56
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieNVHBI, nvhbiBlocks));

    // Outer-edge 4 HBM3E Memory Controller / PHY blocks
    var hbmPhyZs = [-1.24, -0.47, 0.47, 1.24];
    var hbmPhyBlocks = [];
    for (var hi = 0; hi < hbmPhyZs.length; hi++) {
      hbmPhyBlocks.push({
        x: outerDir * (DIE_W * 0.5 - 0.145),
        y: yTop + 0.0005,
        z: hbmPhyZs[hi],
        sx: 0.155,
        sy: reliefH + 0.001,
        sz: 0.52
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieHBMPHY, hbmPhyBlocks));

    // North & South NVLink 5 / PCIe Gen6 High-Speed I/O SerDes Strips
    group.add(makeBoxMesh(1.18, reliefH, 0.155, MAT.dieSerDes, 0, yTop, -1.41));
    group.add(makeBoxMesh(1.18, reliefH, 0.155, MAT.dieSerDes, 0, yTop,  1.41));

    // Central L2 Cache & Decompression Engine Spine
    group.add(makeBoxMesh(0.15, reliefH + 0.001, 2.52, MAT.dieL2, 0, yTop + 0.0004, 0));

    // 8 Graphics Processing Clusters (GPCs: 2 columns x 4 rows) + SM/Tensor sub-tile array
    var gpcTiles = [];
    var smSubTiles = [];
    var gpcXs = [-0.34, 0.34];
    var gpcZs = [-0.96, -0.32, 0.32, 0.96];
    for (var gx = 0; gx < gpcXs.length; gx++) {
      for (var gz = 0; gz < gpcZs.length; gz++) {
        var cx = gpcXs[gx];
        var cz = gpcZs[gz];
        gpcTiles.push({ x: cx, y: yTop, z: cz, sx: 0.45, sy: reliefH, sz: 0.56 });

        // 2 x 3 SM / Tensor Core micro-blocks per GPC
        for (var sx = -0.5; sx <= 0.5; sx += 1.0) {
          for (var sz = -1; sz <= 1; sz++) {
            smSubTiles.push({
              x: cx + sx * 0.185,
              y: yTop + 0.0022,
              z: cz + sz * 0.162,
              sx: 0.145,
              sy: 0.003,
              sz: 0.128
            });
          }
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieGPC, gpcTiles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieSM, smSubTiles));

    return group;
  }

  // ===========================================================================
  // 4. HBM: 8x HBM3E Stacks (1 Base Control Die + 8 Stacked DRAM Dies Each)
  // Supports dynamic per-layer vertical separation via obj.userData.onExplode(t)
  // ===========================================================================
  function buildHbmStack(side, rowIndex) {
    // side = -1 (left bank) or +1 (right bank), rowIndex = 0..3
    var group = new THREE.Group();
    group.name = 'HBM3E_' + (side < 0 ? 'L' : 'R') + rowIndex;
    group.position.set(side * HBM_CX, 0, HBM_ZS[rowIndex]);

    var gpuFacingDir = -side; // Points from this HBM stack toward its adjacent GPU die

    // --- Bottom Micro-Bump Array under Base Control Die: [0.218, 0.240] ---
    var baseBumps = [];
    for (var ix = -3; ix <= 3; ix++) {
      for (var iz = -3; iz <= 3; iz++) {
        baseBumps.push({
          x: ix * 0.105,
          y: 0.229,
          z: iz * 0.108,
          sx: 0.85,
          sy: 0.72,
          sz: 0.85
        });
      }
    }
    // Extra dense 1024-bit PHY micro-bump row along the GPU-facing edge
    for (var pz = -4; pz <= 4; pz++) {
      baseBumps.push({
        x: gpuFacingDir * 0.355,
        y: 0.229,
        z: pz * 0.082,
        sx: 0.72,
        sy: 0.72,
        sz: 0.72
      });
    }
    group.add(buildInstanced(GEO_BALL_UBUMP, MAT.solderBright, baseBumps));

    // --- Layer 0: Base Logic / Buffer Control Die (wider ledge: 0.80 x 0.82, y = 0.240..0.270) ---
    var baseDie = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(HBM_BASE_W, 0.030, HBM_BASE_D, 0.016, 0.240, {
        bevelSize: 0.004, bevelThickness: 0.003, curveSegments: 4
      }),
      MAT.hbmBase
    ));
    group.add(baseDie);

    // Golden-copper 1024-bit PHY interface strip on the GPU-facing edge of the base die
    group.add(makeBoxMesh(0.068, 0.005, 0.68, MAT.copper, gpuFacingDir * 0.345, 0.271, 0));
    // Central copper TSV bus spine on top of base control die
    group.add(makeBoxMesh(0.085, 0.0035, 0.68, MAT.copper, 0, 0.271, 0));

    // Exposed perimeter gold test pads along the base control die step-ledge
    var ledgePads = [];
    for (var lp = -3; lp <= 3; lp++) {
      ledgePads.push({ x: lp * 0.10, y: 0.271, z: -0.395, sx: 0.016, sy: 0.003, sz: 0.012 });
      ledgePads.push({ x: lp * 0.10, y: 0.271, z:  0.395, sx: 0.016, sy: 0.003, sz: 0.012 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, ledgePads));

    // --- Layers 1..8: Eight (8) Stacked HBM3E DRAM Core Dies (0.74 x 0.76) ---
    // Assembled top of Layer 8 lands at 0.270 + 8 * 0.02025 = 0.432 (coplanar with GPU dies!)
    var NUM_DRAM = 8;
    var PITCH = 0.02025;
    var GAP = 0.00575;
    var DRAM_H = 0.0145;
    var LAYER_EXPLODE_STEP = 0.095; // Layer k moves up by k * 0.095 at t = 1

    var dramGeo = createExtrudedSlabGeometry(HBM_DRAM_W, DRAM_H, HBM_DRAM_D, 0.012, -DRAM_H * 0.5, {
      bevelSize: 0.003, bevelThickness: 0.0022, curveSegments: 4
    });

    var dramSlabs = [];
    var dramBaseYs = [];

    var bankItems = [];
    var bankBaseYs = [];
    var bankLayerIdx = [];

    var tsvStripItems = [];
    var tsvStripBaseYs = [];
    var tsvStripLayerIdx = [];

    var interBumpItems = [];
    var interBumpBaseYs = [];
    var interBumpLayerIdx = [];

    for (var k = 1; k <= NUM_DRAM; k++) {
      var bottomY = 0.270 + (k - 1) * PITCH + GAP;
      var centerY = bottomY + DRAM_H * 0.5;
      var topY = bottomY + DRAM_H;

      var mat = k === NUM_DRAM
        ? MAT.hbmDramTop
        : (k % 2 === 1 ? MAT.hbmDramEven : MAT.hbmDramOdd);

      var slab = enableShadows(new THREE.Mesh(dramGeo, mat));
      slab.position.set(0, centerY, 0);
      group.add(slab);
      dramSlabs.push(slab);
      dramBaseYs.push(centerY);

      // 4 DRAM memory bank quadrant micro-reliefs on top of each DRAM die
      var bankY = topY + 0.0012;
      for (var bx = -1; bx <= 1; bx += 2) {
        for (var bz = -1; bz <= 1; bz += 2) {
          bankItems.push({
            x: bx * 0.195,
            y: bankY,
            z: bz * 0.185,
            sx: 0.235,
            sy: 0.0024,
            sz: 0.275
          });
          bankBaseYs.push(bankY);
          bankLayerIdx.push(k);
        }
      }

      // Central copper TSV (Through-Silicon Via) spine strip on top of each DRAM die
      var stripY = topY + 0.0014;
      tsvStripItems.push({
        x: 0,
        y: stripY,
        z: 0,
        sx: 0.082,
        sy: 0.0028,
        sz: 0.66
      });
      tsvStripBaseYs.push(stripY);
      tsvStripLayerIdx.push(k);

      // Inter-layer TSV micro-bumps underneath each DRAM die (bonded to its underside)
      var bumpY = bottomY - GAP * 0.45;
      // 2 dense central TSV columns (2 x 8 = 16 bumps)
      for (var tc = -1; tc <= 1; tc += 2) {
        for (var tr = 0; tr < 8; tr++) {
          interBumpItems.push({
            x: tc * 0.026,
            y: bumpY,
            z: -0.28 + (tr / 7) * 0.56,
            sx: 1.0,
            sy: 0.62,
            sz: 1.0
          });
          interBumpBaseYs.push(bumpY);
          interBumpLayerIdx.push(k);
        }
      }
      // 12 outer thermal/mechanical micro-bumps along left & right DRAM edges
      for (var ec = -1; ec <= 1; ec += 2) {
        for (var er = 0; er < 6; er++) {
          interBumpItems.push({
            x: ec * 0.285,
            y: bumpY,
            z: -0.26 + (er / 5) * 0.52,
            sx: 0.92,
            sy: 0.62,
            sz: 0.92
          });
          interBumpBaseYs.push(bumpY);
          interBumpLayerIdx.push(k);
        }
      }
    }

    var banksInst = buildInstanced(GEO_UNIT_BOX, MAT.hbmBank, bankItems);
    var tsvStripsInst = buildInstanced(GEO_UNIT_BOX, MAT.copper, tsvStripItems);
    var interBumpsInst = buildInstanced(GEO_BALL_TSV, MAT.gold, interBumpItems);
    group.add(banksInst);
    group.add(tsvStripsInst);
    group.add(interBumpsInst);

    // Zero-allocation per-frame explode hook: smoothly separates all 8 DRAM dies above the base control die
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      var idx;
      for (idx = 0; idx < NUM_DRAM; idx++) {
        dramSlabs[idx].position.y = dramBaseYs[idx] + (idx + 1) * LAYER_EXPLODE_STEP * u;
      }

      var bankArr = banksInst.instanceMatrix.array;
      for (idx = 0; idx < bankBaseYs.length; idx++) {
        bankArr[idx * 16 + 13] = bankBaseYs[idx] + bankLayerIdx[idx] * LAYER_EXPLODE_STEP * u;
      }
      banksInst.instanceMatrix.needsUpdate = true;

      var stripArr = tsvStripsInst.instanceMatrix.array;
      for (idx = 0; idx < tsvStripBaseYs.length; idx++) {
        stripArr[idx * 16 + 13] = tsvStripBaseYs[idx] + tsvStripLayerIdx[idx] * LAYER_EXPLODE_STEP * u;
      }
      tsvStripsInst.instanceMatrix.needsUpdate = true;

      var bumpArr = interBumpsInst.instanceMatrix.array;
      for (idx = 0; idx < interBumpBaseYs.length; idx++) {
        bumpArr[idx * 16 + 13] = interBumpBaseYs[idx] + interBumpLayerIdx[idx] * LAYER_EXPLODE_STEP * u;
      }
      interBumpsInst.instanceMatrix.needsUpdate = true;
    };

    return group;
  }

  // ===========================================================================
  // 5A. LID PART 1: Die-Top Thermal Interface Material (TIM) Pads
  // Follows GPU & HBM horizontal spread during explode via onExplode(t)
  // ===========================================================================
  function buildTimPads() {
    var group = new THREE.Group();
    group.name = 'Die_Top_TIM_Pads';

    var trackedPads = [];

    // --- 2 Large GPU Die-Top TIM Pads (Indium-Graphite Metallic Foil + Thermal Micro-Ribs) ---
    var gpuTimW = 1.66;
    var gpuTimD = 3.08;
    var gpuTimGeo = createExtrudedSlabGeometry(gpuTimW, 0.022, gpuTimD, 0.020, 0.438, {
      bevelSize: 0.004, bevelThickness: 0.003, curveSegments: 4
    });

    for (var s = -1; s <= 1; s += 2) {
      var padGrp = new THREE.Group();
      var baseX = s * DIE_CX;
      padGrp.position.set(baseX, 0, 0);

      // Indium thermal wettable underside film: [0.434, 0.438]
      padGrp.add(makeBoxMesh(gpuTimW - 0.04, 0.004, gpuTimD - 0.04, MAT.timIndium, 0, 0.436, 0));
      // Engineered metallic-graphite TIM pad body: [0.438, 0.460]
      padGrp.add(enableShadows(new THREE.Mesh(gpuTimGeo, MAT.timBody)));

      // Fine longitudinal heat-spreading micro-ribs on top: [0.460, 0.463]
      var ribs = [];
      for (var rx = -5; rx <= 5; rx++) {
        ribs.push({
          x: rx * 0.135,
          y: 0.4615,
          z: 0,
          sx: 0.036,
          sy: 0.003,
          sz: gpuTimD - 0.14
        });
      }
      // Perimeter embossed border bars
      ribs.push({ x: 0, y: 0.4615, z: -gpuTimD * 0.5 + 0.045, sx: gpuTimW - 0.08, sy: 0.003, sz: 0.028 });
      ribs.push({ x: 0, y: 0.4615, z:  gpuTimD * 0.5 - 0.045, sx: gpuTimW - 0.08, sy: 0.003, sz: 0.028 });
      padGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.timRib, ribs));

      group.add(padGrp);
      trackedPads.push({ obj: padGrp, bx: baseX, bz: 0, dx: s * DIE_EX_X, dz: 0 });
    }

    // --- 8 HBM3E-Top TIM Pads ---
    var hbmTimW = 0.70;
    var hbmTimD = 0.72;
    var hbmTimGeo = createExtrudedSlabGeometry(hbmTimW, 0.018, hbmTimD, 0.014, 0.438, {
      bevelSize: 0.003, bevelThickness: 0.0025, curveSegments: 4
    });

    for (var hs = -1; hs <= 1; hs += 2) {
      for (var hr = 0; hr < HBM_ZS.length; hr++) {
        var hPad = new THREE.Group();
        var hbx = hs * HBM_CX;
        var hbz = HBM_ZS[hr];
        hPad.position.set(hbx, 0, hbz);

        hPad.add(makeBoxMesh(hbmTimW - 0.03, 0.004, hbmTimD - 0.03, MAT.timIndium, 0, 0.436, 0));
        hPad.add(enableShadows(new THREE.Mesh(hbmTimGeo, MAT.timHbm)));

        // Subtle embossed thermal contact pattern on top of each HBM TIM pad
        var hRibs = [];
        for (var k = -2; k <= 2; k++) {
          hRibs.push({ x: k * 0.115, y: 0.4572, z: 0, sx: 0.028, sy: 0.0024, sz: hbmTimD - 0.12 });
        }
        hPad.add(buildInstanced(GEO_UNIT_BOX, MAT.timRib, hRibs));

        group.add(hPad);
        trackedPads.push({ obj: hPad, bx: hbx, bz: hbz, dx: hs * HBM_EX_X, dz: HBM_ZFAN[hr] });
      }
    }

    // Keep every TIM pad aligned right above its matching GPU die or HBM3E stack while exploding
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var i = 0; i < trackedPads.length; i++) {
        var p = trackedPads[i];
        p.obj.position.x = p.bx + p.dx * u;
        p.obj.position.z = p.bz + p.dz * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // 5B. LID PART 2: Machined Metal Perimeter Stiffener Ring
  // ===========================================================================
  function buildStiffenerRing() {
    var group = new THREE.Group();
    group.name = 'Metal_Stiffener_Ring';

    var outerR = 0.14;
    var winR = 0.12;
    var pin1Chamfer = 0.36;

    // 1. Bottom structural epoxy adhesive seal skirt: [0.002, 0.014]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(STIFF_OUTER - 0.05, 0.012, STIFF_OUTER - 0.05, outerR - 0.02, 0.002, {
        pin1Chamfer: pin1Chamfer - 0.02,
        holes: [{ cx: 0, cz: 0, w: STIFF_WIN_W + 0.05, d: STIFF_WIN_D + 0.05, r: winR }]
      }),
      MAT.stiffenerAdhesive
    )));

    // 2. Main machined brushed nickel-plated copper stiffener body: [0.014, 0.386]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(STIFF_OUTER, 0.372, STIFF_OUTER, outerR, 0.014, {
        pin1Chamfer: pin1Chamfer,
        holes: [{ cx: 0, cz: 0, w: STIFF_WIN_W, d: STIFF_WIN_D, r: winR }]
      }),
      MAT.stiffener
    )));

    // 3. Machined beveled crown tier (creates crisp specular step on inner & outer lips): [0.386, 0.422]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(STIFF_OUTER - 0.055, 0.036, STIFF_OUTER - 0.055, outerR - 0.02, 0.386, {
        pin1Chamfer: pin1Chamfer - 0.025,
        holes: [{ cx: 0, cz: 0, w: STIFF_WIN_W + 0.055, d: STIFF_WIN_D + 0.055, r: winR }]
      }),
      MAT.stiffenerTop
    )));

    // 4. Inner machined shoulder step accent ring: [0.382, 0.390]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(STIFF_WIN_W + 0.14, 0.008, STIFF_WIN_D + 0.14, winR + 0.02, 0.382, {
        holes: [{ cx: 0, cz: 0, w: STIFF_WIN_W + 0.004, d: STIFF_WIN_D + 0.004, r: winR }]
      }),
      MAT.stiffenerStep
    )));

    // 5. Four Corner Tooling / Alignment Dowel Collars on the Wide North & South Flanges
    var collarPositions = [
      [-3.16, -3.32],
      [ 3.16, -3.32],
      [-3.12,  3.30],
      [ 3.16,  3.32]
    ];
    var outerCollars = [];
    var innerBores = [];
    for (var ci = 0; ci < collarPositions.length; ci++) {
      var cx = collarPositions[ci][0];
      var cz = collarPositions[ci][1];
      outerCollars.push({ x: cx, y: 0.424, z: cz, sx: 0.125, sy: 0.008, sz: 0.125 });
      innerBores.push({ x: cx, y: 0.426, z: cz, sx: 0.068, sy: 0.007, sz: 0.068 });
    }
    group.add(buildInstanced(GEO_CYL_PAD, MAT.stiffenerBushing, outerCollars));
    group.add(buildInstanced(GEO_CYL_PAD, MAT.stiffenerAdhesive, innerBores));

    // 6. Machined North/South Stiffener Flange Structural Relief Bars + Side Indexing Tabs
    var detailBars = [
      // Recessed-look machined longitudinal stiffener trim strips on north & south top flanges
      { x: 0, y: 0.424, z: -3.32, sx: 4.80, sy: 0.005, sz: 0.095 },
      { x: 0, y: 0.424, z:  3.32, sx: 4.80, sy: 0.005, sz: 0.095 },
      // East & West side indexing / handling grip recesses
      { x: -3.682, y: 0.21, z: 0, sx: 0.012, sy: 0.16, sz: 0.64 },
      { x:  3.682, y: 0.21, z: 0, sx: 0.012, sy: 0.16, sz: 0.64 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.stiffenerStep, detailBars));

    // 7. Pin-1 Gold Orientation Marker on the Front-Left Chamfered Corner Top Flange
    var pinMark = new THREE.Shape();
    pinMark.moveTo(0, 0);
    pinMark.lineTo(0.18, 0);
    pinMark.lineTo(0, 0.18);
    pinMark.closePath();
    var pinMarkGeo = new THREE.ExtrudeGeometry(pinMark, { depth: 0.006, bevelEnabled: false });
    pinMarkGeo.rotateX(-Math.PI * 0.5);
    var pinMarkMesh = enableShadows(new THREE.Mesh(pinMarkGeo, MAT.gold));
    pinMarkMesh.position.set(-3.55, 0.421, 3.55);
    group.add(pinMarkMesh);

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Package Instances
  // Allowed IDs ONLY: 'substrate', 'interposer', 'die', 'hbm', 'lid'
  // ===========================================================================
  var parts = [];

  // 1. ABF Substrate (bottom BGA solder ball array + top MLCC decoupling capacitors)
  parts.push({
    id: 'substrate',
    obj: buildSubstrate(),
    ex: [0, -2.05, 0]
  });

  // 2. CoWoS-L Organic RDL Interposer + Embedded LSI Silicon Bridges (2 layered parts)
  parts.push({
    id: 'interposer',
    obj: buildRdlInterposer(),
    ex: [0, -0.85, 0]
  });
  parts.push({
    id: 'interposer',
    obj: buildLsiBridges(),
    ex: [0, 0.05, 0]
  });

  // 3. Dual Side-by-Side Blackwell GPU Dies
  parts.push({
    id: 'die',
    obj: buildGpuDie(-1),
    ex: [-DIE_EX_X, 0.98, 0]
  });
  parts.push({
    id: 'die',
    obj: buildGpuDie(1),
    ex: [DIE_EX_X, 0.98, 0]
  });

  // 4. Eight HBM3E Stacks (4 per side, each 1 base control die + 8 stacked DRAM dies)
  for (var side = -1; side <= 1; side += 2) {
    for (var row = 0; row < HBM_ZS.length; row++) {
      parts.push({
        id: 'hbm',
        obj: buildHbmStack(side, row),
        ex: [side * HBM_EX_X, 0.90, HBM_ZFAN[row]]
      });
    }
  }

  // 5. Lid Assembly: Die-Top TIM Pads & Perimeter Metal Stiffener Ring
  parts.push({
    id: 'lid',
    obj: buildTimPads(),
    ex: [0, 2.28, 0]
  });
  parts.push({
    id: 'lid',
    obj: buildStiffenerRing(),
    ex: [0, 3.02, 0]
  });

  return parts;
};
