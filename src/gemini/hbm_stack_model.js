window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// High Bandwidth Memory (HBM) 8-Hi Stack & 2.5D SiP Context - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.hbm_stack = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Tuned to read crisply against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Silicon & Wafer Dies
    baseSi: stdMat(0x6f7982, 0.24, 0.66),
    baseBlockA: stdMat(0x88919a, 0.24, 0.64),
    baseBlockB: stdMat(0x626b74, 0.28, 0.60),
    baseActive: stdMat(0xb87333, 0.28, 0.74),
    dramEven: stdMat(0x8d959d, 0.22, 0.68),
    dramOdd: stdMat(0xa3aab0, 0.22, 0.68),
    dramBank: stdMat(0x76818b, 0.26, 0.62),
    dramSubRib: stdMat(0x969ea6, 0.24, 0.66),
    dramRowDec: stdMat(0xb4babf, 0.22, 0.72),
    dramSeal: stdMat(0xb5bbc0, 0.22, 0.76),
    dummySi: stdMat(0xafb5bb, 0.18, 0.74),
    dummyBack: stdMat(0x929ba3, 0.26, 0.66),

    // Metals, TSVs & Micro-Bumps
    copper: stdMat(0xc9a66b, 0.24, 0.82),
    copperDark: stdMat(0xb87333, 0.32, 0.76),
    copperBright: stdMat(0xc9a66b, 0.20, 0.84),
    gold: stdMat(0xc9a66b, 0.22, 0.84),
    solder: stdMat(0xb9bfc4, 0.22, 0.78),
    solderBright: stdMat(0xccd0d3, 0.20, 0.80),
    linerOxide: stdMat(0xd4d7da, 0.30, 0.30),

    // Translucent MR-MUF / NCF Inter-Layer Underfill
    mufBody: new THREE.MeshStandardMaterial({
      color: 0x858e97,
      roughness: 0.30,
      metalness: 0.08,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    }),
    mufFillet: new THREE.MeshStandardMaterial({
      color: 0x9da4ab,
      roughness: 0.26,
      metalness: 0.10,
      transparent: true,
      opacity: 0.66,
      depthWrite: false
    }),

    // Quarter-Cutaway EMC Encapsulation Mold
    moldOuter: stdMat(0x7b858f, 0.50, 0.14),
    moldCut: stdMat(0xaab0b6, 0.40, 0.18),
    moldMark: stdMat(0xb8bec3, 0.36, 0.22),
    moldDimple: stdMat(0x68727b, 0.56, 0.12),

    // 2.5D SiP Context Diorama (Substrate, Silicon Interposer, Generic Compute SoC)
    subGreen: stdMat(0x626b73, 0.44, 0.08),
    subCore: stdMat(0x78828c, 0.52, 0.06),
    interposerSi: stdMat(0x858e97, 0.26, 0.58),
    interposerRdl: stdMat(0xc9a66b, 0.24, 0.80),
    socDie: stdMat(0x7a848d, 0.20, 0.72),
    socTile: stdMat(0x979fa7, 0.24, 0.68),
    socPhy: stdMat(0x7b858e, 0.24, 0.68),
    mlccBody: stdMat(0xb87333, 0.46, 0.10),
    mlccCap: stdMat(0xbbc0c5, 0.24, 0.78),
    calloutAmber: stdMat(0xc9a66b, 0.24, 0.78)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 Core Only)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // CCW rounded rectangle in XY (after rotateX(-PI/2): shape +Y -> world -Z, shape -Y -> world +Z)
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

  // CW regular N-gon hole path in shape XY coordinates (used for TSV via openings)
  function createOctagonHolePath(cx, cy, radius) {
    var path = new THREE.Path();
    var segs = 8;
    var step = (Math.PI * 2) / segs;
    var offset = Math.PI / segs;
    for (var i = 0; i < segs; i++) {
      // Negative angle sweep guarantees CW winding inside CCW outer shape
      var a = offset - i * step;
      var px = cx + Math.cos(a) * radius;
      var py = cy + Math.sin(a) * radius;
      if (i === 0) {
        path.moveTo(px, py);
      } else {
        path.lineTo(px, py);
      }
    }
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
    var octHoles = opts.octHoles || null;
    var hasHoles = (holes && holes.length > 0) || (octHoles && octHoles.length > 0);
    var bevelEnabled = !hasHoles && bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0 ? Math.max(0.008, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
    var i;
    if (holes && holes.length > 0) {
      for (i = 0; i < holes.length; i++) {
        var hl = holes[i];
        // Map world (cx, cz) to shape (cx, -cz)
        shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hl.w, hl.d, hl.r || 0));
      }
    }
    if (octHoles && octHoles.length > 0) {
      for (i = 0; i < octHoles.length; i++) {
        var oh = octHoles[i];
        shape.holes.push(createOctagonHolePath(oh.cx, -oh.cz, oh.r));
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: opts.curveSegments || 5
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Extruded 3/4-wrap frame with front-right (+X, +Z) quadrant cleanly removed
  function createCutawayRingGeometry(outerW, outerD, innerW, innerD, h, yBottom, outerR, pin1Chamfer) {
    var ox = outerW * 0.5;
    var oy = outerD * 0.5;
    var ix = innerW * 0.5;
    var iy = innerD * 0.5;
    var wallMin = Math.min(ox - ix, oy - iy);
    var rr = Math.min(outerR || 0, wallMin * 0.72, ox * 0.25, oy * 0.25);
    var c0 = pin1Chamfer > 0 ? Math.min(pin1Chamfer, wallMin * 0.90, ox * 0.28) : rr;

    // Shape XY maps to world (x, -z); cut-away (+X, +Z) corresponds to (x > 0, y < 0)
    var shape = new THREE.Shape();
    shape.moveTo(0, -oy);
    shape.lineTo(0, -iy);
    shape.lineTo(-ix, -iy);
    shape.lineTo(-ix, iy);
    shape.lineTo(ix, iy);
    shape.lineTo(ix, 0);
    shape.lineTo(ox, 0);
    shape.lineTo(ox, oy - rr);
    if (rr > 0) shape.quadraticCurveTo(ox, oy, ox - rr, oy);
    shape.lineTo(-ox + rr, oy);
    if (rr > 0) shape.quadraticCurveTo(-ox, oy, -ox, oy - rr);
    shape.lineTo(-ox, -oy + c0);
    if (pin1Chamfer > 0) {
      shape.lineTo(-ox + c0, -oy);
    } else if (rr > 0) {
      shape.quadraticCurveTo(-ox, -oy, -ox + rr, -oy);
    }
    shape.lineTo(0, -oy);
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 5
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz }
  function buildInstanced(geo, mat, items, skipShadows) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
    if (!skipShadows) {
      enableShadows(mesh);
    }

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
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (Assembled Envelope: 3.38 x 1.45 x 1.92 <= 4)
  // Centered near origin (0, 0, 0), Y axis up
  // ---------------------------------------------------------------------------
  var STACK_CX = -0.81; // Hero HBM stack center X (Mold X: [-1.69, +0.07])
  var SIP_CX = 1.00;    // 2.5D SiP context center X (SiP X: [+0.31, +1.69])

  var BASE_W = 1.54;
  var BASE_D = 1.70;
  var BASE_Y0 = -0.618;
  var BASE_Y1 = -0.470; // Height 0.148

  var CORE_W = 1.44;
  var CORE_D = 1.60;
  var CORE_H = 0.064;
  var GAP_H = 0.056;
  var PITCH = CORE_H + GAP_H; // 0.120
  var NUM_CORES = 8;
  var NUM_GAPS = NUM_CORES + 1; // 9 inter-layer gaps (base->c0..c7->dummy)

  var DUMMY_W = 1.44;
  var DUMMY_D = 1.60;
  var DUMMY_Y0 = BASE_Y1 + NUM_CORES * PITCH + GAP_H; // +0.546
  var DUMMY_H = 0.170;
  var DUMMY_Y1 = DUMMY_Y0 + DUMMY_H; // +0.716

  var FILL_W = 1.47;
  var FILL_D = 1.63;

  var MOLD_W = 1.76;
  var MOLD_D = 1.92;

  // 32 Through-Silicon Vias (4 columns x 8 rows along central TSV corridor)
  var TSV_XS = [-0.135, -0.045, 0.045, 0.135];
  var TSV_ZS = [-0.560, -0.400, -0.240, -0.080, 0.080, 0.240, 0.400, 0.560];
  var TSV_RADIUS = 0.0135;
  var TSV_HOLE_R = 0.0195; // Octagon apothem = 0.0180 > 0.0135 (clean clearance)

  var TSV_Y0 = BASE_Y1 + 0.001; // -0.469
  var TSV_Y1 = BASE_Y1 + NUM_CORES * PITCH - 0.001; // +0.489 (top of core[7])
  var TSV_H0 = TSV_Y1 - TSV_Y0; // 0.958
  var TSV_CY0 = (TSV_Y0 + TSV_Y1) * 0.5; // +0.010

  // Explode displacement schedule (all components strictly within [-3, +3])
  var EX_BUMP_Y = -2.42;
  var EX_BASE_Y = -1.92;
  var EX_CORE_START = -1.35;
  var EX_CORE_STEP = 0.44;
  var EX_DUMMY_Y = 2.42;

  var CORE_EX_Y = [];
  var k;
  for (k = 0; k < NUM_CORES; k++) {
    CORE_EX_Y.push(EX_CORE_START + k * EX_CORE_STEP);
  }
  // Gap explode Y positions centered cleanly between adjacent layers at t = 1
  var BOND_EX_Y = [-1.62];
  for (k = 1; k < NUM_CORES; k++) {
    BOND_EX_Y.push((CORE_EX_Y[k - 1] + CORE_EX_Y[k]) * 0.5);
  }
  BOND_EX_Y.push(2.02);

  // TSV exact anchor transform from base top to core[7] top across t in [0, 1]
  var TSV_Y0_EX = TSV_Y0 + EX_BASE_Y;
  var TSV_Y1_EX = TSV_Y1 + CORE_EX_Y[NUM_CORES - 1];
  var TSV_H1 = TSV_Y1_EX - TSV_Y0_EX;
  var TSV_CY1 = (TSV_Y0_EX + TSV_Y1_EX) * 0.5;
  var TSV_EX_Y = TSV_CY1 - TSV_CY0; // -0.095

  // ---------------------------------------------------------------------------
  // Shared Geometries for InstancedMesh & Repeated Layers
  // ---------------------------------------------------------------------------
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_6 = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_CYL_6_OPEN = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  var GEO_CYL_10 = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_BUMP_BALL = new THREE.SphereGeometry(0.036, 7, 5);
  var GEO_UBUMP_DOME = new THREE.SphereGeometry(0.016, 6, 4);
  var GEO_SIP_BALL = new THREE.SphereGeometry(0.028, 6, 4);
  var GEO_SIP_C4 = new THREE.SphereGeometry(0.015, 6, 4);

  // Precomputed octagon hole descriptors for DRAM Core Dies
  var CORE_OCT_HOLES = [];
  var xi, zi;
  for (xi = 0; xi < TSV_XS.length; xi++) {
    for (zi = 0; zi < TSV_ZS.length; zi++) {
      CORE_OCT_HOLES.push({ cx: TSV_XS[xi], cz: TSV_ZS[zi], r: TSV_HOLE_R });
    }
  }

  // Shared DRAM Core Silicon Wafer Geometry (with 32 real octagonal TSV openings)
  var GEO_CORE_SLAB = createExtrudedSlabGeometry(CORE_W, 0.056, CORE_D, 0.016, -CORE_H * 0.5, {
    octHoles: CORE_OCT_HOLES,
    curveSegments: 4
  });

  // Shared MR-MUF / NCF Perforated Underfill Sheet Geometry (5 clean cutouts)
  var FILL_HOLES = [
    // Central TSV + signal micro-bump corridor window
    { cx: 0, cz: 0, w: 0.50, d: 1.24, r: 0.022 },
    // 4 DRAM bank thermal/power micro-bump array windows
    { cx: -0.465, cz: -0.390, w: 0.28, d: 0.42, r: 0.018 },
    { cx:  0.465, cz: -0.390, w: 0.28, d: 0.42, r: 0.018 },
    { cx: -0.465, cz:  0.390, w: 0.28, d: 0.42, r: 0.018 },
    { cx:  0.465, cz:  0.390, w: 0.28, d: 0.42, r: 0.018 }
  ];
  var GEO_FILL_SHEET = createExtrudedSlabGeometry(FILL_W, 0.036, FILL_D, 0.018, -0.018, {
    holes: FILL_HOLES,
    curveSegments: 4
  });
  var GEO_FILL_RIM = createExtrudedSlabGeometry(FILL_W + 0.010, 0.046, FILL_D + 0.010, 0.020, -0.023, {
    holes: [{ cx: 0, cz: 0, w: FILL_W - 0.050, d: FILL_D - 0.050, r: 0.014 }],
    curveSegments: 4
  });

  // ===========================================================================
  // 1. BUMP: Bottom Micro-Bump / C4 Interposer Array Under Base Logic Die
  // ===========================================================================
  function buildBottomBumps() {
    var group = new THREE.Group();
    group.name = 'Bottom_Bump_Array';
    group.position.set(STACK_CX, 0, 0);

    var balls = [];
    var pillars = [];
    var pads = [];

    // Main power/ground bump grid (9 cols x 10 rows on left/center region)
    var nx = 9;
    var nz = 10;
    for (var ix = 0; ix < nx; ix++) {
      var bx = -0.62 + (ix / (nx - 1)) * 0.94; // [-0.62, +0.32]
      for (var iz = 0; iz < nz; iz++) {
        var bz = -0.70 + (iz / (nz - 1)) * 1.40;
        pads.push({ x: bx, y: -0.622, z: bz, sx: 0.032, sy: 0.006, sz: 0.032 });
        pillars.push({ x: bx, y: -0.646, z: bz, sx: 0.025, sy: 0.042, sz: 0.025 });
        balls.push({ x: bx, y: -0.692, z: bz, sx: 1.0, sy: 0.88, sz: 1.0 });
      }
    }

    // Ultra-dense 1024-bit PHY micro-bump band along the +X processor-facing edge
    var phyXs = [0.46, 0.56, 0.65];
    var phyRows = 13;
    for (var px = 0; px < phyXs.length; px++) {
      for (var pz = 0; pz < phyRows; pz++) {
        var zPos = -0.68 + (pz / (phyRows - 1)) * 1.36;
        pads.push({ x: phyXs[px], y: -0.622, z: zPos, sx: 0.025, sy: 0.006, sz: 0.025 });
        pillars.push({ x: phyXs[px], y: -0.646, z: zPos, sx: 0.020, sy: 0.042, sz: 0.020 });
        balls.push({ x: phyXs[px], y: -0.692, z: zPos, sx: 0.80, sy: 0.85, sz: 0.80 });
      }
    }

    group.add(buildInstanced(GEO_CYL_6, MAT.gold, pads));
    group.add(buildInstanced(GEO_CYL_6, MAT.copper, pillars));
    group.add(buildInstanced(GEO_BUMP_BALL, MAT.solder, balls));

    return group;
  }

  // ===========================================================================
  // 2. BASE: Wider & Thicker Base Logic / Buffer Control Die
  // ===========================================================================
  function buildBaseDie() {
    var group = new THREE.Group();
    group.name = 'Base_Logic_Die';
    group.position.set(STACK_CX, 0, 0);

    // Underside flip-chip active metallization plate: [-0.618, -0.613]
    group.add(makeBoxMesh(BASE_W - 0.06, 0.005, BASE_D - 0.06, MAT.baseActive, 0, -0.6155, 0));

    // Main beveled crystalline silicon base wafer: [-0.613, -0.478]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(BASE_W, 0.135, BASE_D, 0.020, -0.613, {
        bevelSize: 0.008, bevelThickness: 0.006, curveSegments: 5
      }),
      MAT.baseSi
    )));

    var yTop = -0.474;
    var rH = 0.006;

    // Metallic perimeter seal ring around top surface
    var sealParts = [
      { x: 0, y: yTop, z: -BASE_D * 0.5 + 0.026, sx: BASE_W - 0.04, sy: rH, sz: 0.016 },
      { x: 0, y: yTop, z:  BASE_D * 0.5 - 0.026, sx: BASE_W - 0.04, sy: rH, sz: 0.016 },
      { x: -BASE_W * 0.5 + 0.026, y: yTop, z: 0, sx: 0.016, sy: rH, sz: BASE_D - 0.04 },
      { x:  BASE_W * 0.5 - 0.026, y: yTop, z: 0, sx: 0.016, sy: rH, sz: BASE_D - 0.04 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dramSeal, sealParts));

    // Exposed outer step-ledge gold BIST / probe test pads (visible past DRAM stack)
    var goldPads = [];
    for (var gi = -6; gi <= 6; gi++) {
      goldPads.push({ x: gi * 0.11, y: yTop + 0.001, z: -BASE_D * 0.5 + 0.048, sx: 0.028, sy: 0.004, sz: 0.018 });
      goldPads.push({ x: gi * 0.11, y: yTop + 0.001, z:  BASE_D * 0.5 - 0.048, sx: 0.028, sy: 0.004, sz: 0.018 });
    }
    for (var gj = -6; gj <= 6; gj++) {
      goldPads.push({ x: -BASE_W * 0.5 + 0.048, y: yTop + 0.001, z: gj * 0.115, sx: 0.018, sy: 0.004, sz: 0.028 });
      goldPads.push({ x:  BASE_W * 0.5 - 0.048, y: yTop + 0.001, z: gj * 0.115, sx: 0.018, sy: 0.004, sz: 0.028 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, goldPads));

    // Architectural Logic Macro Blocks (PHY I/O on +X, Controllers/ECC on -X, Power/PLL on N/S)
    var blocksA = [];
    var blocksB = [];
    // 4 Wideband PHY I/O transceiver tiles along +X (processor-facing) edge
    var phyZs = [-0.525, -0.175, 0.175, 0.525];
    for (var pi = 0; pi < phyZs.length; pi++) {
      blocksA.push({ x: 0.51, y: yTop, z: phyZs[pi], sx: 0.32, sy: rH, sz: 0.29 });
      blocksB.push({ x: 0.275, y: yTop, z: phyZs[pi], sx: 0.11, sy: rH, sz: 0.26 });
    }
    // Left-side Channel Control, ECC, Refresh & Test Logic Blocks
    for (var li = 0; li < phyZs.length; li++) {
      blocksA.push({ x: -0.47, y: yTop, z: phyZs[li], sx: 0.36, sy: rH, sz: 0.27 });
      blocksB.push({ x: -0.25, y: yTop, z: phyZs[li], sx: 0.06, sy: rH, sz: 0.24 });
    }
    // North & South PLL / Thermal Sensor / Power Regulation strips
    blocksB.push({ x: 0, y: yTop, z: -0.715, sx: 1.12, sy: rH, sz: 0.095 });
    blocksB.push({ x: 0, y: yTop, z:  0.715, sx: 1.12, sy: rH, sz: 0.095 });

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.baseBlockA, blocksA));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.baseBlockB, blocksB));

    // Copper RDL routing bus lines fanning out from central TSV spine toward PHY & logic macros
    var rdlTraces = [];
    for (var rz = -6; rz <= 6; rz++) {
      var tz = rz * 0.105;
      rdlTraces.push({ x:  0.34, y: yTop + 0.0032, z: tz, sx: 0.34, sy: 0.0024, sz: 0.016 });
      rdlTraces.push({ x: -0.34, y: yTop + 0.0032, z: tz, sx: 0.30, sy: 0.0024, sz: 0.014 });
    }
    // Longitudinal central TSV power rails
    rdlTraces.push({ x: -0.185, y: yTop + 0.0028, z: 0, sx: 0.016, sy: 0.003, sz: 1.32 });
    rdlTraces.push({ x:  0.185, y: yTop + 0.0028, z: 0, sx: 0.016, sy: 0.003, sz: 1.32 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, rdlTraces));

    // 32 Copper TSV Landing Pads right under the vertical TSV copper pillars
    var tsvPads = [];
    for (var tx = 0; tx < TSV_XS.length; tx++) {
      for (var tzi = 0; tzi < TSV_ZS.length; tzi++) {
        tsvPads.push({
          x: TSV_XS[tx],
          y: yTop + 0.0018,
          z: TSV_ZS[tzi],
          sx: 0.022,
          sy: 0.004,
          sz: 0.022
        });
      }
    }
    group.add(buildInstanced(GEO_CYL_10, MAT.copperBright, tsvPads));

    return group;
  }

  // ===========================================================================
  // 3. CORE: Stacked Thin DRAM Core Dies (8 Instances with Real TSV Via Holes)
  // ===========================================================================
  function buildCoreDie(layerIdx) {
    var centerY = BASE_Y1 + layerIdx * PITCH + GAP_H + CORE_H * 0.5;
    var group = new THREE.Group();
    group.name = 'DRAM_Core_Die_' + layerIdx;
    group.position.set(STACK_CX, centerY, 0);

    var slabMat = (layerIdx % 2 === 0) ? MAT.dramEven : MAT.dramOdd;
    group.add(enableShadows(new THREE.Mesh(GEO_CORE_SLAB, slabMat)));

    // Top surface architectural micro-relief sits in local Y [+0.024, +0.0315]
    var yTop = 0.0268;
    var rH = 0.0052;

    // Perimeter metallic seal guard ring
    var sealParts = [
      { x: 0, y: yTop, z: -CORE_D * 0.5 + 0.024, sx: CORE_W - 0.04, sy: rH, sz: 0.016 },
      { x: 0, y: yTop, z:  CORE_D * 0.5 - 0.024, sx: CORE_W - 0.04, sy: rH, sz: 0.016 },
      { x: -CORE_W * 0.5 + 0.024, y: yTop, z: 0, sx: 0.016, sy: rH, sz: CORE_D - 0.04 },
      { x:  CORE_W * 0.5 - 0.024, y: yTop, z: 0, sx: 0.016, sy: rH, sz: CORE_D - 0.04 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dramSeal, sealParts));

    // 8 DRAM Memory Bank Quadrants (4 on -X, 4 on +X) + Wordline/Bitline Micro-Ribs
    var bankTiles = [];
    var subRibs = [];
    var bankXs = [-0.465, 0.465];
    var bankZs = [-0.540, -0.180, 0.180, 0.540];
    for (var bx = 0; bx < bankXs.length; bx++) {
      for (var bz = 0; bz < bankZs.length; bz++) {
        var cx = bankXs[bx];
        var cz = bankZs[bz];
        bankTiles.push({ x: cx, y: yTop, z: cz, sx: 0.41, sy: rH, sz: 0.275 });
        // 3 fine sub-array wordline relief ribs per bank
        for (var sr = -1; sr <= 1; sr++) {
          subRibs.push({ x: cx + sr * 0.115, y: yTop + 0.0028, z: cz, sx: 0.072, sy: 0.0024, sz: 0.245 });
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dramBank, bankTiles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dramSubRib, subRibs));

    // Sense-amplifier & row/column decoder spines between banks (strictly outside TSV corridor)
    var decSpines = [];
    var decZs = [-0.360, 0.000, 0.360];
    for (var di = 0; di < decZs.length; di++) {
      decSpines.push({ x: -0.465, y: yTop + 0.0004, z: decZs[di], sx: 0.41, sy: rH, sz: 0.038 });
      decSpines.push({ x:  0.465, y: yTop + 0.0004, z: decZs[di], sx: 0.41, sy: rH, sz: 0.038 });
    }
    // Dielectric SiO2 guard strips framing the central TSV spine
    decSpines.push({ x: -0.205, y: yTop + 0.0004, z: 0, sx: 0.018, sy: rH, sz: 1.38 });
    decSpines.push({ x:  0.205, y: yTop + 0.0004, z: 0, sx: 0.018, sy: rH, sz: 1.38 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dramRowDec, decSpines));

    // Staggered copper RDL micro-bump landing bars inside TSV corridor (zero overlap with via holes)
    var rdlPads = [];
    var midZs = [-0.480, -0.320, -0.160, 0.000, 0.160, 0.320, 0.480];
    for (var mi = 0; mi < midZs.length; mi++) {
      rdlPads.push({ x: 0, y: yTop + 0.001, z: midZs[mi], sx: 0.34, sy: 0.0026, sz: 0.022 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, rdlPads));

    return group;
  }

  // ===========================================================================
  // 4. BOND: Inter-Layer Micro-Bump / Hybrid Bonding Interface (9 Instances)
  // Positioned strictly inside fill cutouts and staggered clear of all 32 TSVs
  // ===========================================================================
  var BOND_PILLAR_ITEMS = [];
  var BOND_DOME_ITEMS = [];
  (function precomputeBondItems() {
    var i, j, qx, qz, dx, dz;
    // 1. Central TSV-staggered signal micro-bumps (4 cols x 7 mid-rows = 28)
    var midZs = [-0.480, -0.320, -0.160, 0.000, 0.160, 0.320, 0.480];
    for (i = 0; i < TSV_XS.length; i++) {
      for (j = 0; j < midZs.length; j++) {
        BOND_PILLAR_ITEMS.push({ x: TSV_XS[i], y: -0.013, z: midZs[j], sx: 0.013, sy: 0.018, sz: 0.013 });
        BOND_DOME_ITEMS.push({ x: TSV_XS[i], y: 0.007, z: midZs[j], sx: 1.0, sy: 0.88, sz: 1.0 });
      }
    }
    // 2. Flanking clock/command/power signal bump columns (2 cols x 6 rows = 12)
    var flankXs = [-0.215, 0.215];
    var flankZs = [-0.500, -0.300, -0.100, 0.100, 0.300, 0.500];
    for (i = 0; i < flankXs.length; i++) {
      for (j = 0; j < flankZs.length; j++) {
        BOND_PILLAR_ITEMS.push({ x: flankXs[i], y: -0.013, z: flankZs[j], sx: 0.013, sy: 0.018, sz: 0.013 });
        BOND_DOME_ITEMS.push({ x: flankXs[i], y: 0.007, z: flankZs[j], sx: 0.95, sy: 0.88, sz: 0.95 });
      }
    }
    // 3. Four DRAM bank thermal & power delivery micro-bump grids (4 x 3 x 3 = 36)
    var quadXs = [-0.465, 0.465];
    var quadZs = [-0.390, 0.390];
    var offXs = [-0.100, 0.000, 0.100];
    var offZs = [-0.155, 0.000, 0.155];
    for (qx = 0; qx < quadXs.length; qx++) {
      for (qz = 0; qz < quadZs.length; qz++) {
        for (dx = 0; dx < offXs.length; dx++) {
          for (dz = 0; dz < offZs.length; dz++) {
            var bx = quadXs[qx] + offXs[dx];
            var bz = quadZs[qz] + offZs[dz];
            BOND_PILLAR_ITEMS.push({ x: bx, y: -0.013, z: bz, sx: 0.0135, sy: 0.018, sz: 0.0135 });
            BOND_DOME_ITEMS.push({ x: bx, y: 0.007, z: bz, sx: 1.0, sy: 0.88, sz: 1.0 });
          }
        }
      }
    }
  })();

  function buildBondLayer(gapIdx) {
    var gapCenterY = BASE_Y1 + gapIdx * PITCH + GAP_H * 0.5;
    var group = new THREE.Group();
    group.name = 'InterLayer_MicroBumps_' + gapIdx;
    group.position.set(STACK_CX, gapCenterY, 0);

    // Copper pillar micro-bump stubs + SnAg solder bonding domes (76 per layer)
    group.add(buildInstanced(GEO_CYL_6_OPEN, MAT.copper, BOND_PILLAR_ITEMS));
    group.add(buildInstanced(GEO_UBUMP_DOME, MAT.solderBright, BOND_DOME_ITEMS));

    return group;
  }

  // ===========================================================================
  // 5. FILL: MR-MUF / NCF Semi-Translucent Underfill Film (9 Instances)
  // ===========================================================================
  function buildFillLayer(gapIdx) {
    var gapCenterY = BASE_Y1 + gapIdx * PITCH + GAP_H * 0.5;
    var group = new THREE.Group();
    group.name = 'Underfill_MRMUF_Layer_' + gapIdx;
    group.position.set(STACK_CX, gapCenterY, 0);

    var sheet = new THREE.Mesh(GEO_FILL_SHEET, MAT.mufBody);
    sheet.renderOrder = 2;
    group.add(sheet);

    var rim = new THREE.Mesh(GEO_FILL_RIM, MAT.mufFillet);
    rim.renderOrder = 3;
    group.add(rim);

    return group;
  }

  // ===========================================================================
  // 6. TSV: 32 Fine Copper Through-Silicon Vias Piercing All DRAM Core Layers
  // Telescopes smoothly via onExplode(t) to remain anchored from Base to Core 7
  // ===========================================================================
  function buildTsvArray() {
    var group = new THREE.Group();
    group.name = 'TSV_Copper_Via_Array';
    group.position.set(STACK_CX, TSV_CY0, 0);

    var shaftItems = [];
    var capItems = [];
    for (var tx = 0; tx < TSV_XS.length; tx++) {
      for (var tz = 0; tz < TSV_ZS.length; tz++) {
        shaftItems.push({
          x: TSV_XS[tx],
          y: 0,
          z: TSV_ZS[tz],
          sx: TSV_RADIUS,
          sy: TSV_H0,
          sz: TSV_RADIUS
        });
        capItems.push({
          x: TSV_XS[tx],
          y: 0,
          z: TSV_ZS[tz],
          sx: TSV_RADIUS * 1.24,
          sy: 0.008,
          sz: TSV_RADIUS * 1.24
        });
      }
    }

    var shaftInst = buildInstanced(GEO_CYL_10, MAT.copper, shaftItems);
    var botCapInst = buildInstanced(GEO_CYL_10, MAT.copperBright, capItems);
    var topCapInst = buildInstanced(GEO_CYL_10, MAT.copperBright, capItems);

    var halfH0 = TSV_H0 * 0.5;
    botCapInst.position.y = -halfH0 + 0.004;
    topCapInst.position.y = halfH0 - 0.004;

    group.add(shaftInst);
    group.add(botCapInst);
    group.add(topCapInst);

    // Keep TSV columns cleanly threading from Base Die top to top of Core Die 7 during explode
    var deltaH = TSV_H1 - TSV_H0;
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var curH = TSV_H0 + deltaH * u;
      var halfH = curH * 0.5;
      shaftInst.scale.y = curH / TSV_H0;
      botCapInst.position.y = -halfH + 0.004;
      topCapInst.position.y = halfH - 0.004;
    };

    return group;
  }

  // ===========================================================================
  // 7. DUMMY: Top Blank Thick Monocrystalline Thermal Silicon Wafer
  // ===========================================================================
  function buildDummyDie() {
    var group = new THREE.Group();
    group.name = 'Top_Dummy_Silicon_Die';
    group.position.set(STACK_CX, 0, 0);

    // Underside ground-finish thermal bonding face: [+0.546, +0.551]
    group.add(makeBoxMesh(DUMMY_W - 0.04, 0.005, DUMMY_D - 0.04, MAT.dummyBack, 0, DUMMY_Y0 + 0.0025, 0));

    // Main thick unpatterned blank silicon body: [+0.551, +0.713]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(DUMMY_W, DUMMY_H - 0.008, DUMMY_D, 0.018, DUMMY_Y0 + 0.005, {
        bevelSize: 0.009, bevelThickness: 0.007, curveSegments: 5
      }),
      MAT.dummySi
    )));

    // Subtle wafer-saw perimeter edge trim frame on polished blank top surface
    var topY = DUMMY_Y1 - 0.0015;
    var trimBars = [
      { x: 0, y: topY, z: -DUMMY_D * 0.5 + 0.028, sx: DUMMY_W - 0.045, sy: 0.003, sz: 0.014 },
      { x: 0, y: topY, z:  DUMMY_D * 0.5 - 0.028, sx: DUMMY_W - 0.045, sy: 0.003, sz: 0.014 },
      { x: -DUMMY_W * 0.5 + 0.028, y: topY, z: 0, sx: 0.014, sy: 0.003, sz: DUMMY_D - 0.045 },
      { x:  DUMMY_W * 0.5 - 0.028, y: topY, z: 0, sx: 0.014, sy: 0.003, sz: DUMMY_D - 0.045 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dramSeal, trimBars));

    // Tiny geometric corner index fiducial dot (generic, no brand marking)
    group.add(buildInstanced(GEO_CYL_10, MAT.linerOxide, [
      { x: -DUMMY_W * 0.5 + 0.085, y: topY + 0.0005, z: DUMMY_D * 0.5 - 0.085, sx: 0.024, sy: 0.003, sz: 0.024 }
    ]));

    return group;
  }

  // ===========================================================================
  // 8. MOLD: Quarter-Cutaway Epoxy Molding Compound (EMC) Outer Encapsulation
  // Front-right (+X, +Z) quadrant removed to reveal full internal 8-Hi stack
  // ===========================================================================
  function buildMoldEncapsulation() {
    var group = new THREE.Group();
    group.name = 'EMC_Mold_Cutaway';
    group.position.set(STACK_CX, 0, 0);

    var lowerInW = 1.57;
    var lowerInD = 1.73;
    var upperInW = 1.50;
    var upperInD = 1.66;
    var crownOutW = 1.72;
    var crownOutD = 1.88;
    var crownInW = 1.52;
    var crownInD = 1.68;

    // 1. Lower EMC skirt clearing wider Base Logic Die: [-0.618, -0.470]
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeometry(MOLD_W, MOLD_D, lowerInW, lowerInD, BASE_Y1 - BASE_Y0, BASE_Y0, 0.055, 0.085),
      MAT.moldOuter
    )));

    // 2. Main stepped EMC sidewall enclosing DRAM stack & dummy cap: [-0.470, +0.696]
    var midTop = DUMMY_Y1 - 0.020;
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeometry(MOLD_W, MOLD_D, upperInW, upperInD, midTop - BASE_Y1, BASE_Y1, 0.055, 0.085),
      MAT.moldOuter
    )));

    // 3. Top chamfered perimeter crown rim exposing top blank dummy silicon: [+0.696, +0.716]
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeometry(crownOutW, crownOutD, crownInW, crownInD, 0.020, midTop, 0.045, 0.072),
      MAT.moldOuter
    )));

    // 4. Highlighted bright CAD section cut-face plates on the two cutaway planes
    // Cut Face A at world x = 0 (facing +X), Cut Face B at world z = 0 (facing +Z)
    var cutPlates = [];
    var ox = MOLD_W * 0.5;
    var oy = MOLD_D * 0.5;
    var lix = lowerInW * 0.5;
    var liy = lowerInD * 0.5;
    var uix = upperInW * 0.5;
    var uiy = upperInD * 0.5;
    var lowerH = BASE_Y1 - BASE_Y0;
    var upperH = midTop - BASE_Y1;

    // Lower tier cut faces
    cutPlates.push({
      x: 0.0018, y: BASE_Y0 + lowerH * 0.5, z: (oy + liy) * 0.5,
      sx: 0.0032, sy: lowerH - 0.004, sz: (oy - liy) - 0.004
    });
    cutPlates.push({
      x: (ox + lix) * 0.5, y: BASE_Y0 + lowerH * 0.5, z: 0.0018,
      sx: (ox - lix) - 0.004, sy: lowerH - 0.004, sz: 0.0032
    });
    // Upper tier cut faces
    cutPlates.push({
      x: 0.0018, y: BASE_Y1 + upperH * 0.5, z: (oy + uiy) * 0.5,
      sx: 0.0032, sy: upperH - 0.004, sz: (oy - uiy) - 0.004
    });
    cutPlates.push({
      x: (ox + uix) * 0.5, y: BASE_Y1 + upperH * 0.5, z: 0.0018,
      sx: (ox - uix) - 0.004, sy: upperH - 0.004, sz: 0.0032
    });
    // Top crown cut faces
    var cox = crownOutW * 0.5;
    var coy = crownOutD * 0.5;
    var cix = crownInW * 0.5;
    var ciy = crownInD * 0.5;
    cutPlates.push({
      x: 0.0018, y: midTop + 0.010, z: (coy + ciy) * 0.5,
      sx: 0.0032, sy: 0.018, sz: (coy - ciy) - 0.004
    });
    cutPlates.push({
      x: (cox + cix) * 0.5, y: midTop + 0.010, z: 0.0018,
      sx: (cox - cix) - 0.004, sy: 0.018, sz: 0.0032
    });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.moldCut, cutPlates));

    // 5. Exterior mold details: side parting-line ribs & recessed molding gate dimples
    var extBars = [
      // Subtle mid-height mold parting seam trim along -X, -Z, and kept half-walls
      { x: -ox - 0.003, y: 0.04, z: 0, sx: 0.006, sy: 0.018, sz: MOLD_D - 0.22 },
      { x: 0, y: 0.04, z: -oy - 0.003, sx: MOLD_W - 0.22, sy: 0.018, sz: 0.006 },
      { x: ox + 0.003, y: 0.04, z: -oy * 0.5, sx: 0.006, sy: 0.018, sz: oy - 0.14 },
      { x: -ox * 0.5, y: 0.04, z: oy + 0.003, sx: ox - 0.14, sy: 0.018, sz: 0.006 },
      // Top flange orientation trim bars (generic alignment marks)
      { x: -0.81, y: DUMMY_Y1 + 0.0015, z: -0.05, sx: 0.020, sy: 0.003, sz: 1.48 },
      { x: 0.05, y: DUMMY_Y1 + 0.0015, z: -0.89, sx: 1.44, sy: 0.003, sz: 0.020 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.moldMark, extBars));

    // Molding ejector dimples on back (-Z) and left (-X) outer walls
    var dimples = [
      { x: -ox - 0.002, y: 0.42, z: -0.45, sx: 0.045, sy: 0.006, sz: 0.045, rz: Math.PI * 0.5 },
      { x: -ox - 0.002, y: 0.42, z:  0.45, sx: 0.045, sy: 0.006, sz: 0.045, rz: Math.PI * 0.5 },
      { x: -0.42, y: 0.42, z: -oy - 0.002, sx: 0.045, sy: 0.006, sz: 0.045, rx: Math.PI * 0.5 },
      { x:  0.42, y: 0.42, z: -oy - 0.002, sx: 0.045, sy: 0.006, sz: 0.045, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_CYL_10, MAT.moldDimple, dimples));

    // 6. Gold Pin-1 Orientation Triangle inset cleanly on the front-left chamfered top ledge
    var pinShape = new THREE.Shape();
    pinShape.moveTo(-0.835, -0.860);
    pinShape.lineTo(-0.780, -0.915);
    pinShape.lineTo(-0.780, -0.860);
    pinShape.closePath();
    var pinGeo = new THREE.ExtrudeGeometry(pinShape, { depth: 0.004, bevelEnabled: false });
    pinGeo.rotateX(-Math.PI * 0.5);
    pinGeo.translate(0, DUMMY_Y1, 0);
    group.add(enableShadows(new THREE.Mesh(pinGeo, MAT.gold)));

    return group;
  }

  // ===========================================================================
  // 9. SIP: 2.5D Packaging Context Schematic (Silicon Interposer + Large SoC + HBM)
  // Generic architecture showing side-by-side placement with zero brand markings
  // ===========================================================================
  function buildSipContext() {
    var group = new THREE.Group();
    group.name = 'SiP_2p5D_Context';
    group.position.set(SIP_CX, 0, 0);

    var SUB_W = 1.38;
    var SUB_D = 1.84;
    var INT_W = 1.22;
    var INT_D = 1.62;

    // --- Layer A: Organic Package Substrate + Bottom BGA Array + Perimeter MLCCs ---
    // Substrate Y: [-0.676, -0.578], bottom BGA balls reach -0.730 (coplanar with hero bump)
    var subGrp = new THREE.Group();
    subGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.022, SUB_D, 0.045, -0.676, { pin1Chamfer: 0.08 }),
      MAT.subGreen
    )));
    subGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.012, 0.054, SUB_D - 0.012, 0.040, -0.654, { pin1Chamfer: 0.075 }),
      MAT.subCore
    )));
    subGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.004, 0.008, SUB_D - 0.004, 0.042, -0.630, { pin1Chamfer: 0.078 }),
      MAT.copper
    )));
    subGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.022, SUB_D, 0.045, -0.600, { pin1Chamfer: 0.08 }),
      MAT.subGreen
    )));

    // Miniature BGA solder grid (8 x 10 = 80 balls)
    var bgaItems = [];
    for (var bx = 0; bx < 8; bx++) {
      var sx = -0.56 + (bx / 7) * 1.12;
      for (var bz = 0; bz < 10; bz++) {
        var sz = -0.78 + (bz / 9) * 1.56;
        bgaItems.push({ x: sx, y: -0.703, z: sz, sx: 1.0, sy: 0.90, sz: 1.0 });
      }
    }
    subGrp.add(buildInstanced(GEO_SIP_BALL, MAT.solder, bgaItems));

    // Perimeter SMD decoupling MLCC capacitors along North & South substrate margins
    var mlccBodies = [];
    var mlccCaps = [];
    for (var side = -1; side <= 1; side += 2) {
      for (var mi = -4; mi <= 4; mi++) {
        var mx = mi * 0.125;
        var mz = side * 0.855;
        mlccBodies.push({ x: mx, y: -0.560, z: mz, sx: 0.056, sy: 0.032, sz: 0.040 });
        mlccCaps.push({ x: mx - 0.035, y: -0.560, z: mz, sx: 0.016, sy: 0.034, sz: 0.042 });
        mlccCaps.push({ x: mx + 0.035, y: -0.560, z: mz, sx: 0.016, sy: 0.034, sz: 0.042 });
      }
    }
    subGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBody, mlccBodies));
    subGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccCap, mlccCaps));
    group.add(subGrp);

    // --- Layer B: 2.5D Passive Silicon Interposer + C4 Bumps + High-Density RDL Buses ---
    var intGrp = new THREE.Group();
    // C4 bump array beneath silicon interposer: [-0.576, -0.548]
    var c4Items = [];
    for (var cx = 0; cx < 6; cx++) {
      var u = -0.48 + (cx / 5) * 0.96;
      for (var cz = 0; cz < 8; cz++) {
        var v = -0.66 + (cz / 7) * 1.32;
        c4Items.push({ x: u, y: -0.562, z: v, sx: 1.0, sy: 0.86, sz: 1.0 });
      }
    }
    intGrp.add(buildInstanced(GEO_SIP_C4, MAT.solderBright, c4Items));

    // Silicon interposer plate: [-0.548, -0.474]
    intGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(INT_W, 0.074, INT_D, 0.022, -0.548, {
        bevelSize: 0.005, bevelThickness: 0.004, curveSegments: 4
      }),
      MAT.interposerSi
    )));

    // High-density parallel copper RDL interconnect lanes bridging Processor Die (+X) <-> HBM Stacks (-X)
    var rdlLanes = [];
    var hbmMiniZs = [-0.36, 0.36];
    for (var hi = 0; hi < hbmMiniZs.length; hi++) {
      for (var ln = -4; ln <= 4; ln++) {
        rdlLanes.push({
          x: -0.10,
          y: -0.472,
          z: hbmMiniZs[hi] + ln * 0.044,
          sx: 0.42,
          sy: 0.0035,
          sz: 0.015
        });
      }
    }
    // Perimeter power distribution copper frame on interposer top
    rdlLanes.push({ x: 0, y: -0.472, z: -0.765, sx: 1.12, sy: 0.003, sz: 0.022 });
    rdlLanes.push({ x: 0, y: -0.472, z:  0.765, sx: 1.12, sy: 0.003, sz: 0.022 });
    rdlLanes.push({ x: -0.565, y: -0.472, z: 0, sx: 0.022, sy: 0.003, sz: 1.54 });
    rdlLanes.push({ x:  0.565, y: -0.472, z: 0, sx: 0.022, sy: 0.003, sz: 1.54 });
    intGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.interposerRdl, rdlLanes));

    // Amber-gold callout mounting frame highlighting the foreground HBM stack footprint on the interposer
    var calloutBars = [
      { x: -0.355, y: -0.471, z: 0.36 - 0.255, sx: 0.44, sy: 0.006, sz: 0.022 },
      { x: -0.355, y: -0.471, z: 0.36 + 0.255, sx: 0.44, sy: 0.006, sz: 0.022 },
      { x: -0.355 - 0.21, y: -0.471, z: 0.36, sx: 0.022, sy: 0.006, sz: 0.53 },
      { x: -0.355 + 0.21, y: -0.471, z: 0.36, sx: 0.022, sy: 0.006, sz: 0.53 }
    ];
    intGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.calloutAmber, calloutBars));
    group.add(intGrp);

    // --- Layer C: Large Generic Processor / Compute SoC Die (+X side of interposer) ---
    var socGrp = new THREE.Group();
    var socX = 0.21;
    var socW = 0.62;
    var socD = 1.32;
    // Underside micro-bump interface plate: [-0.468, -0.456]
    socGrp.add(makeBoxMesh(socW - 0.04, 0.012, socD - 0.04, MAT.solderBright, socX, -0.462, 0));
    // Thick beveled silicon compute die: [-0.456, -0.260]
    var socSlab = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(socW, 0.196, socD, 0.018, -0.456, {
        bevelSize: 0.008, bevelThickness: 0.006, curveSegments: 4
      }),
      MAT.socDie
    ));
    socSlab.position.set(socX, 0, 0);
    socGrp.add(socSlab);

    // Generic symmetric compute tile grid + HBM PHY edge blocks (no brand marks)
    var socTiles = [];
    var tileXs = [socX - 0.03, socX + 0.17];
    var tileZs = [-0.45, -0.15, 0.15, 0.45];
    for (var tx = 0; tx < tileXs.length; tx++) {
      for (var tz = 0; tz < tileZs.length; tz++) {
        socTiles.push({ x: tileXs[tx], y: -0.257, z: tileZs[tz], sx: 0.165, sy: 0.005, sz: 0.245 });
      }
    }
    socGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.socTile, socTiles));

    // HBM PHY controller strips along the -X edge facing the two HBM stacks
    var socPhys = [
      { x: socX - 0.215, y: -0.257, z: -0.36, sx: 0.115, sy: 0.006, sz: 0.44 },
      { x: socX - 0.215, y: -0.257, z:  0.36, sx: 0.115, sy: 0.006, sz: 0.44 }
    ];
    socGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.socPhy, socPhys));

    // Perimeter seal ring on processor die
    var socSeals = [
      { x: socX, y: -0.257, z: -socD * 0.5 + 0.022, sx: socW - 0.03, sy: 0.005, sz: 0.014 },
      { x: socX, y: -0.257, z:  socD * 0.5 - 0.022, sx: socW - 0.03, sy: 0.005, sz: 0.014 },
      { x: socX - socW * 0.5 + 0.022, y: -0.257, z: 0, sx: 0.014, sy: 0.005, sz: socD - 0.03 },
      { x: socX + socW * 0.5 - 0.022, y: -0.257, z: 0, sx: 0.014, sy: 0.005, sz: socD - 0.03 }
    ];
    socGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.dramSeal, socSeals));
    group.add(socGrp);

    // --- Layer D: Two Side-by-Side Miniature HBM Stacks (-X side of interposer) ---
    function buildMiniHbm(zCenter, isHighlighted) {
      var mGrp = new THREE.Group();
      var mx = -0.355;
      var bw = 0.35;
      var bd = 0.42;
      var dw = 0.32;
      var dd = 0.39;

      // Miniature bottom bump standoff: [-0.468, -0.456]
      mGrp.add(makeBoxMesh(bw - 0.03, 0.012, bd - 0.03, MAT.solderBright, mx, -0.462, zCenter));
      // Miniature wider Base Logic Die: [-0.456, -0.424]
      mGrp.add(makeBoxMesh(bw, 0.032, bd, MAT.baseSi, mx, -0.440, zCenter));
      // 4 visible stacked DRAM core tiers: [-0.424, -0.304]
      for (var s = 0; s < 4; s++) {
        var sy = -0.412 + s * 0.030;
        mGrp.add(makeBoxMesh(dw, 0.022, dd, (s % 2 === 0) ? MAT.dramEven : MAT.dramOdd, mx, sy, zCenter));
        mGrp.add(makeBoxMesh(dw + 0.006, 0.006, dd + 0.006, MAT.mufFillet, mx, sy - 0.014, zCenter));
      }
      // Top blank dummy silicon cap (coplanar with processor die top at -0.260): [-0.304, -0.260]
      mGrp.add(makeBoxMesh(dw, 0.044, dd, MAT.dummySi, mx, -0.282, zCenter));

      if (isHighlighted) {
        // Subtle amber-gold top border accent linking this SiP slot to the hero exploded stack
        var hiRim = [
          { x: mx, y: -0.258, z: zCenter - dd * 0.5 + 0.016, sx: dw, sy: 0.005, sz: 0.016 },
          { x: mx, y: -0.258, z: zCenter + dd * 0.5 - 0.016, sx: dw, sy: 0.005, sz: 0.016 },
          { x: mx - dw * 0.5 + 0.016, y: -0.258, z: zCenter, sx: 0.016, sy: 0.005, sz: dd },
          { x: mx + dw * 0.5 - 0.016, y: -0.258, z: zCenter, sx: 0.016, sy: 0.005, sz: dd }
        ];
        mGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.calloutAmber, hiRim));
      }
      return mGrp;
    }

    var miniHbmBack = buildMiniHbm(-0.36, false);
    var miniHbmFront = buildMiniHbm(0.36, true);
    group.add(miniHbmBack);
    group.add(miniHbmFront);

    // Subtle internal 2.5D SiP layer separation on explode to expose C4 bumps & RDL lanes
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      intGrp.position.y = 0.14 * u;
      socGrp.position.y = 0.30 * u;
      miniHbmBack.position.y = 0.30 * u;
      miniHbmFront.position.y = 0.42 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Parts
  // Allowed IDs ONLY: 'core', 'base', 'tsv', 'bond', 'fill', 'mold', 'dummy', 'bump', 'sip'
  // ===========================================================================
  var parts = [];

  // 1. Bottom Micro-Bump / C4 Interposer Interface Array
  parts.push({
    id: 'bump',
    obj: buildBottomBumps(),
    ex: [0, EX_BUMP_Y, 0]
  });

  // 2. Wider Base Logic / Buffer Die
  parts.push({
    id: 'base',
    obj: buildBaseDie(),
    ex: [0, EX_BASE_Y, 0]
  });

  // 3. Eight Stacked DRAM Core Dies (8-Hi HBM Stack)
  for (k = 0; k < NUM_CORES; k++) {
    parts.push({
      id: 'core',
      obj: buildCoreDie(k),
      ex: [0, CORE_EX_Y[k], 0]
    });
  }

  // 4. Nine Inter-Layer Micro-Bump Bonding Arrays (Base->Core0..Core7->Dummy)
  for (k = 0; k < NUM_GAPS; k++) {
    parts.push({
      id: 'bond',
      obj: buildBondLayer(k),
      ex: [0, BOND_EX_Y[k], 0]
    });
  }

  // 5. Nine Semi-Translucent MR-MUF / NCF Inter-Layer Underfill Films
  for (k = 0; k < NUM_GAPS; k++) {
    parts.push({
      id: 'fill',
      obj: buildFillLayer(k),
      ex: [-1.68, BOND_EX_Y[k], 0.62]
    });
  }

  // 6. Through-Silicon Via (TSV) Copper Pillar Array (32 Vias, InstancedMesh)
  parts.push({
    id: 'tsv',
    obj: buildTsvArray(),
    ex: [0, TSV_EX_Y, 0]
  });

  // 7. Top Blank Thick Dummy Silicon Die
  parts.push({
    id: 'dummy',
    obj: buildDummyDie(),
    ex: [0, EX_DUMMY_Y, 0]
  });

  // 8. Quarter-Cutaway EMC Encapsulation Mold Shell
  parts.push({
    id: 'mold',
    obj: buildMoldEncapsulation(),
    ex: [-1.80, 0.08, -1.35]
  });

  // 9. 2.5D SiP Placement Schematic (Silicon Interposer + Large SoC + Side-by-Side HBM)
  parts.push({
    id: 'sip',
    obj: buildSipContext(),
    ex: [1.45, -0.15, 0]
  });

  return parts;
};
