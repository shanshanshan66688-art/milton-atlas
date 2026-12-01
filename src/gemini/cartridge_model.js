window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// NVIDIA GB200 NVL72 NVLink Backplane Copper Cable Cartridge - Procedural 3D Model (Three.js r128 UMD)

window.GEMINI_MODELS.cart = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _up = new THREE.Vector3(0, 1, 0);
  var _dir = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Crisp contrast against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Die-Cast & Sheet-Metal Cartridge Housing
    housingChassis: stdMat(0x8896a4, 0.34, 0.74),
    housingCover:   stdMat(0x98a6b4, 0.29, 0.78),
    housingTrim:    stdMat(0x6d7d8f, 0.38, 0.66),
    housingBadge:   stdMat(0x4b8071, 0.46, 0.16),

    // Backplane Connectors (connA & connB)
    connLcp:        stdMat(0x4a5c73, 0.48, 0.08),
    connLcpInner:   stdMat(0x627792, 0.44, 0.10),
    connCage:       stdMat(0xa6b3c0, 0.25, 0.82),
    connKeyA:       stdMat(0x5ea686, 0.42, 0.12),
    connKeyB:       stdMat(0x6592b8, 0.42, 0.12),

    // Wafer Contact Assemblies
    waferFrame:     stdMat(0x528270, 0.44, 0.10),
    waferSpine:     stdMat(0x6c7d92, 0.45, 0.12),
    waferShield:    stdMat(0xb2c0cd, 0.24, 0.82),
    waferGold:      stdMat(0xdeb252, 0.22, 0.85),

    // Twinax Differential Cable Bundle & Terminations
    twinaxA:        stdMat(0x5682a8, 0.38, 0.24),
    twinaxB:        stdMat(0x6998ba, 0.35, 0.26),
    twinaxC:        stdMat(0x7d90a6, 0.33, 0.38),
    ferrule:        stdMat(0xb9c4cf, 0.24, 0.84),
    copper:         stdMat(0xd48754, 0.26, 0.82),

    // EMI Shields, BeCu Gaskets & Cable Organizer Combs
    shieldPlate:    stdMat(0xb3c0cc, 0.24, 0.84),
    shieldGasket:   stdMat(0xca9756, 0.28, 0.78),
    combBody:       stdMat(0x5b6e84, 0.46, 0.14),

    // Latches & Blind-Mate Guide Pins
    latchArm:       stdMat(0x59a384, 0.36, 0.34),
    latchHardware:  stdMat(0xaebac6, 0.25, 0.84),
    guidePin:       stdMat(0xc4cfd9, 0.20, 0.88),
    guideCollar:    stdMat(0x7c8a98, 0.32, 0.76)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // CCW rounded rectangle in XY
  function createRoundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);

    var shape = new THREE.Shape();
    shape.moveTo(-hw + rr, -hh);
    shape.lineTo(hw - rr, -hh);
    if (rr > 0) shape.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    shape.lineTo(hw, hh - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hh, hw - rr, hh);
    shape.lineTo(-hw + rr, hh);
    if (rr > 0) shape.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    shape.lineTo(-hw, -hh + rr);
    if (rr > 0) shape.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    shape.closePath();
    return shape;
  }

  // CW rounded rectangular hole path in XY
  function createRoundedHolePath(cx, cy, w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);

    var path = new THREE.Path();
    path.moveTo(cx - hw + rr, cy + hh);
    path.lineTo(cx + hw - rr, cy + hh);
    if (rr > 0) path.quadraticCurveTo(cx + hw, cy + hh, cx + hw, cy + hh - rr);
    path.lineTo(cx + hw, cy - hh + rr);
    if (rr > 0) path.quadraticCurveTo(cx + hw, cy - hh, cx + hw - rr, cy - hh);
    path.lineTo(cx - hw + rr, cy - hh);
    if (rr > 0) path.quadraticCurveTo(cx - hw, cy - hh, cx - hw, cy - hh + rr);
    path.lineTo(cx - hw, cy + hh - rr);
    if (rr > 0) path.quadraticCurveTo(cx - hw, cy + hh, cx - hw + rr, cy + hh);
    path.closePath();
    return path;
  }

  // Extruded vertical panel in XY spanning world Z in [zBack, zBack + d]
  function createPanelGeometry(w, h, d, r, zBack, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var holes = opts.holes || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && d > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerH = bevelEnabled ? h - bevelSize * 2 : h;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? d - bevelThickness * 2 : d;

    var shape = createRoundedRectShape(innerW, innerH, innerR);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
        var hh = hl.h + (bevelEnabled ? bevelSize * 2 : 0);
        shape.holes.push(createRoundedHolePath(hl.cx, hl.cy, hw, hh, hl.r || 0));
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
    geo.translate(0, 0, zBack + (bevelEnabled ? bevelThickness : 0));
    return geo;
  }

  // Merge multiple BufferGeometries (r128 UMD has no BufferGeometryUtils)
  function mergeGeometries(geos) {
    var totalVerts = 0;
    var totalIndices = 0;
    var i, g, pos, idx;

    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      pos = g.attributes.position;
      if (!pos) continue;
      if (!g.attributes.normal) g.computeVertexNormals();
      totalVerts += pos.count;
      idx = g.index;
      totalIndices += idx ? idx.count : pos.count;
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var indices = totalVerts > 65535
      ? new Uint32Array(totalIndices)
      : new Uint16Array(totalIndices);

    var vOffset = 0;
    var iOffset = 0;
    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      pos = g.attributes.position;
      if (!pos) continue;
      var norm = g.attributes.normal;
      var count = pos.count;
      positions.set(pos.array, vOffset * 3);
      normals.set(norm.array, vOffset * 3);
      idx = g.index;
      var k;
      if (idx) {
        var idxArr = idx.array;
        for (k = 0; k < idxArr.length; k++) {
          indices[iOffset + k] = idxArr[k] + vOffset;
        }
        iOffset += idxArr.length;
      } else {
        for (k = 0; k < count; k++) {
          indices[iOffset + k] = vOffset + k;
        }
        iOffset += count;
      }
      vOffset += count;
    }

    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    out.setIndex(new THREE.BufferAttribute(indices, 1));
    out.computeBoundingSphere();
    return out;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, quat }
  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required for Three.js r128 InstancedMesh
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      _pos.set(it.x || 0, it.y || 0, it.z || 0);
      if (it.quat) {
        _quat.copy(it.quat);
      } else if (it.rx || it.ry || it.rz) {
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
  // Master Parametric Dimensions (Overall width ≈ 1.00, centered at origin)
  // ---------------------------------------------------------------------------
  var CART_W = 0.94;
  var CART_H = 1.68;
  var CONN_Y = 0.68; // connA at +0.68, connB at -0.68
  var GUIDE_X = 0.415;

  var NUM_COLS = 6;  // 6 wafer columns across X
  var NUM_ROWS = 6;  // 6 twinax pairs per wafer column (36 twinax cables total)
  var COL_XS = [-0.275, -0.165, -0.055, 0.055, 0.165, 0.275];
  var Z_LAYERS = [-0.105, -0.079, -0.053, -0.027, -0.001, 0.025];

  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_FERRULE = new THREE.CylinderGeometry(0.0155, 0.0155, 0.032, 8);
  var GEO_CYL_BOSS = new THREE.CylinderGeometry(1, 1, 1, 12);

  // ===========================================================================
  // 1. HOUSING: Rear Die-Cast Chassis Tray & Front Perforated Aluminum Cover
  // ===========================================================================
  function buildRearHousing() {
    var group = new THREE.Group();
    group.name = 'Cartridge_Rear_Housing';

    // Main die-cast aluminum backplate: z in [-0.190, -0.145]
    group.add(enableShadows(new THREE.Mesh(
      createPanelGeometry(CART_W, CART_H, 0.045, 0.045, -0.190, {
        bevelSize: 0.008, bevelThickness: 0.007, curveSegments: 5
      }),
      MAT.housingChassis
    )));

    // Perimeter machined sidewalls & top/bottom connector cradle walls: z in [-0.145, 0.005]
    var wallParts = [];
    // Left & Right structural rails (with recessed pocket clearance for latch arms)
    for (var sx = -1; sx <= 1; sx += 2) {
      var railX = sx * 0.445;
      wallParts.push(new THREE.BoxGeometry(0.050, 0.34, 0.150).translate(railX, 0.67, -0.070));
      wallParts.push(new THREE.BoxGeometry(0.050, 0.34, 0.150).translate(railX, -0.67, -0.070));
      // Inner recessed channel wall behind latch pocket
      wallParts.push(new THREE.BoxGeometry(0.024, 0.96, 0.130).translate(sx * 0.402, 0, -0.080));
      // Internal twinax compartment guide walls
      wallParts.push(new THREE.BoxGeometry(0.018, 0.88, 0.115).translate(sx * 0.352, 0, -0.087));
    }
    // Top & bottom end-caps framing connA & connB cutouts
    wallParts.push(new THREE.BoxGeometry(0.84, 0.038, 0.150).translate(0, 0.821, -0.070));
    wallParts.push(new THREE.BoxGeometry(0.84, 0.038, 0.150).translate(0, -0.821, -0.070));
    // Upper & lower internal bulkhead ribs separating connector bay from cable cavity
    wallParts.push(new THREE.BoxGeometry(0.76, 0.022, 0.024).translate(0, 0.545, -0.133));
    wallParts.push(new THREE.BoxGeometry(0.76, 0.022, 0.024).translate(0, -0.545, -0.133));

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(wallParts), MAT.housingChassis)));

    // External cooling & stiffening ribs + recessed nameplate on rear face
    var rearTrim = [];
    for (var rx = -3; rx <= 3; rx++) {
      rearTrim.push({ x: rx * 0.095, y: 0, z: -0.194, sx: 0.028, sy: 1.36, sz: 0.010 });
    }
    // Top & bottom bumper trim bars
    rearTrim.push({ x: 0, y: 0.77, z: -0.194, sx: 0.78, sy: 0.042, sz: 0.012 });
    rearTrim.push({ x: 0, y: -0.77, z: -0.194, sx: 0.78, sy: 0.042, sz: 0.012 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.housingTrim, rearTrim));

    // Recessed NVLink cartridge serial / ID nameplate on rear face
    group.add(makeBoxMesh(0.38, 0.18, 0.008, MAT.housingBadge, 0, 0, -0.197));

    // 4 corner M2.5 assembly fastener boss collars & inner screw heads
    var bosses = [
      { x: -0.43, y:  0.80, z: -0.193, sx: 0.024, sy: 0.012, sz: 0.024, rx: Math.PI * 0.5 },
      { x:  0.43, y:  0.80, z: -0.193, sx: 0.024, sy: 0.012, sz: 0.024, rx: Math.PI * 0.5 },
      { x: -0.43, y: -0.80, z: -0.193, sx: 0.024, sy: 0.012, sz: 0.024, rx: Math.PI * 0.5 },
      { x:  0.43, y: -0.80, z: -0.193, sx: 0.024, sy: 0.012, sz: 0.024, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_CYL_BOSS, MAT.latchHardware, bosses));

    return group;
  }

  function buildFrontHousing() {
    var group = new THREE.Group();
    group.name = 'Cartridge_Front_Housing';

    // Real carved connector & blind-mate guide-pin windows in the front aluminum cover
    var coverHoles = [
      { cx: 0, cy:  CONN_Y, w: 0.725, h: 0.252, r: 0.018 },
      { cx: 0, cy: -CONN_Y, w: 0.725, h: 0.252, r: 0.018 },
      { cx: -GUIDE_X, cy:  CONN_Y, w: 0.072, h: 0.072, r: 0.035 },
      { cx:  GUIDE_X, cy:  CONN_Y, w: 0.072, h: 0.072, r: 0.035 },
      { cx: -GUIDE_X, cy: -CONN_Y, w: 0.072, h: 0.072, r: 0.035 },
      { cx:  GUIDE_X, cy: -CONN_Y, w: 0.072, h: 0.072, r: 0.035 }
    ];

    // Front aluminum cover plate: z in [0.148, 0.190]
    group.add(enableShadows(new THREE.Mesh(
      createPanelGeometry(CART_W, CART_H, 0.042, 0.045, 0.148, {
        bevelSize: 0.008, bevelThickness: 0.007, curveSegments: 5, holes: coverHoles
      }),
      MAT.housingCover
    )));

    // Overlapping mating lip skirts along left/right & top/bottom edges: z in [0.004, 0.148]
    var lipParts = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      lipParts.push(new THREE.BoxGeometry(0.026, 0.34, 0.144).translate(sx * 0.457, 0.67, 0.076));
      lipParts.push(new THREE.BoxGeometry(0.026, 0.34, 0.144).translate(sx * 0.457, -0.67, 0.076));
    }
    lipParts.push(new THREE.BoxGeometry(0.86, 0.024, 0.144).translate(0, 0.828, 0.076));
    lipParts.push(new THREE.BoxGeometry(0.86, 0.024, 0.144).translate(0, -0.828, 0.076));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(lipParts), MAT.housingCover)));

    // Front face embossed EMI/airflow ribs, port bezels & central identification badge
    var frontTrim = [];
    for (var vy = -5; vy <= 5; vy++) {
      frontTrim.push({ x: -0.26, y: vy * 0.068, z: 0.194, sx: 0.24, sy: 0.022, sz: 0.008 });
      frontTrim.push({ x:  0.26, y: vy * 0.068, z: 0.194, sx: 0.24, sy: 0.022, sz: 0.008 });
    }
    // Connector window bezel collars
    for (var cs = -1; cs <= 1; cs += 2) {
      var cy = cs * CONN_Y;
      frontTrim.push({ x: 0, y: cy + 0.136, z: 0.194, sx: 0.76, sy: 0.018, sz: 0.010 });
      frontTrim.push({ x: 0, y: cy - 0.136, z: 0.194, sx: 0.76, sy: 0.018, sz: 0.010 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.housingTrim, frontTrim));

    // Front NVLink-5 cartridge identification badge
    group.add(makeBoxMesh(0.20, 0.42, 0.008, MAT.housingBadge, 0, 0, 0.196));

    return group;
  }

  // ===========================================================================
  // 2. CONNECTORS: Upper (connA) & Lower (connB) Blind-Mate Backplane Ports
  // ===========================================================================
  function buildBackplaneConnector(isUpper) {
    var group = new THREE.Group();
    group.name = isUpper ? 'NVLink_Connector_A_Upper' : 'NVLink_Connector_B_Lower';
    var cy = isUpper ? CONN_Y : -CONN_Y;
    group.position.set(0, cy, 0);

    // Outer blind-mate LCP shroud with hollow front mating cavity: z in [-0.025, 0.228]
    var shroudGeo = createPanelGeometry(0.70, 0.232, 0.253, 0.014, -0.025, {
      bevelSize: 0.006,
      bevelThickness: 0.008,
      curveSegments: 4,
      holes: [{ cx: 0, cy: 0, w: 0.640, h: 0.172, r: 0.008 }]
    });
    group.add(enableShadows(new THREE.Mesh(shroudGeo, MAT.connLcp)));

    // Rear wafer-alignment manifold collar behind the shroud: z in [-0.048, -0.022]
    var rearBridge = [];
    rearBridge.push(new THREE.BoxGeometry(0.68, 0.022, 0.028).translate(0,  0.104, -0.036));
    rearBridge.push(new THREE.BoxGeometry(0.68, 0.022, 0.028).translate(0, -0.104, -0.036));
    for (var w = 0; w <= NUM_COLS; w++) {
      var sepX = -0.330 + w * 0.110;
      rearBridge.push(new THREE.BoxGeometry(0.014, 0.192, 0.026).translate(sepX, 0, -0.036));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(rearBridge), MAT.connLcpInner)));

    // Stainless steel EMI shield cage sleeve wrapping the connector shroud
    var cageParts = [];
    cageParts.push(new THREE.BoxGeometry(0.712, 0.009, 0.180).translate(0,  0.118, 0.075));
    cageParts.push(new THREE.BoxGeometry(0.712, 0.009, 0.180).translate(0, -0.118, 0.075));
    cageParts.push(new THREE.BoxGeometry(0.009, 0.236, 0.180).translate(-0.353, 0, 0.075));
    cageParts.push(new THREE.BoxGeometry(0.009, 0.236, 0.180).translate( 0.353, 0, 0.075));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(cageParts), MAT.connCage)));

    // EMI ground spring fingers around connector bezel
    var fingers = [];
    for (var fi = -7; fi <= 7; fi++) {
      var fx = fi * 0.042;
      fingers.push({ x: fx, y:  0.124, z: 0.115, sx: 0.020, sy: 0.007, sz: 0.032, rx: -0.18 });
      fingers.push({ x: fx, y: -0.124, z: 0.115, sx: 0.020, sy: 0.007, sz: 0.032, rx:  0.18 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.shieldGasket, fingers));

    // Asymmetric polarity keying block (left on connA, right on connB)
    var keySide = isUpper ? -1 : 1;
    group.add(makeBoxMesh(0.038, 0.056, 0.120, isUpper ? MAT.connKeyA : MAT.connKeyB, keySide * 0.326, 0, 0.155));

    return group;
  }

  // ===========================================================================
  // 3. WAFER: High-Density Differential Contact Wafer Stacks inside connA & connB
  // Supports subtle lateral blade fan-out via onExplode(t)
  // ===========================================================================
  function buildWaferStack(isUpper) {
    var group = new THREE.Group();
    group.name = isUpper ? 'Wafer_Stack_Upper' : 'Wafer_Stack_Lower';
    var cy = isUpper ? CONN_Y : -CONN_Y;
    group.position.set(0, cy, 0);

    var bladeMeshes = [];
    var shieldItems = [];
    var shieldBaseXs = [];
    var shieldCols = [];

    var goldItems = [];
    var goldBaseXs = [];
    var goldCols = [];

    // Build shared single wafer blade geometry (carrier + rear stepped termination teeth)
    var bladeGeos = [];
    bladeGeos.push(new THREE.BoxGeometry(0.022, 0.172, 0.132).translate(0, 0, 0.018));
    // Rear stepped termination tabs matching the 6 twinax rows
    for (var r = 0; r < NUM_ROWS; r++) {
      var localY = isUpper ? (0.075 - r * 0.030) : (-0.075 + r * 0.030);
      var localZ = -0.048 + r * 0.003;
      bladeGeos.push(new THREE.BoxGeometry(0.026, 0.022, 0.018).translate(0, localY, localZ));
    }
    var singleBladeGeo = mergeGeometries(bladeGeos);

    for (var c = 0; c < NUM_COLS; c++) {
      var bx = COL_XS[c];
      var blade = enableShadows(new THREE.Mesh(singleBladeGeo, MAT.waferFrame));
      blade.position.set(bx, 0, 0);
      group.add(blade);
      bladeMeshes.push(blade);

      // Stamped metallic ground shield plate on the right face of each wafer blade
      shieldItems.push({ x: bx + 0.014, y: 0, z: 0.036, sx: 0.005, sy: 0.176, sz: 0.168 });
      shieldBaseXs.push(bx + 0.014);
      shieldCols.push(c);

      for (var r2 = 0; r2 < NUM_ROWS; r2++) {
        var py = isUpper ? (0.075 - r2 * 0.030) : (-0.075 + r2 * 0.030);
        var pz = -0.056 + r2 * 0.003;

        // 2 differential gold mating contact blades protruding forward into connector shroud
        goldItems.push({ x: bx - 0.0055, y: py, z: 0.138, sx: 0.005, sy: 0.011, sz: 0.118 });
        goldBaseXs.push(bx - 0.0055);
        goldCols.push(c);

        goldItems.push({ x: bx + 0.0055, y: py, z: 0.138, sx: 0.005, sy: 0.011, sz: 0.118 });
        goldBaseXs.push(bx + 0.0055);
        goldCols.push(c);

        // Rear gold twinax weld/solder termination pads
        goldItems.push({ x: bx - 0.0055, y: py, z: pz, sx: 0.006, sy: 0.012, sz: 0.014 });
        goldBaseXs.push(bx - 0.0055);
        goldCols.push(c);

        goldItems.push({ x: bx + 0.0055, y: py, z: pz, sx: 0.006, sy: 0.012, sz: 0.014 });
        goldBaseXs.push(bx + 0.0055);
        goldCols.push(c);
      }
    }

    var shieldsInst = buildInstanced(GEO_UNIT_BOX, MAT.waferShield, shieldItems);
    var goldInst = buildInstanced(GEO_UNIT_BOX, MAT.waferGold, goldItems);
    group.add(shieldsInst);
    group.add(goldInst);

    // Transverse polymer retention tie-bars holding the wafer pack together
    var spineMesh = enableShadows(new THREE.Mesh(
      mergeGeometries([
        new THREE.BoxGeometry(0.60, 0.014, 0.022).translate(0,  0.088, 0.015),
        new THREE.BoxGeometry(0.60, 0.014, 0.022).translate(0, -0.088, 0.015)
      ]),
      MAT.waferSpine
    ));
    group.add(spineMesh);

    // Zero-allocation explode hook: fans the 6 wafer blades laterally to expose internal pins & shields
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      var spread = 0.026 * u;
      var i;
      for (i = 0; i < NUM_COLS; i++) {
        bladeMeshes[i].position.x = COL_XS[i] + (i - 2.5) * spread;
      }

      var shArr = shieldsInst.instanceMatrix.array;
      for (i = 0; i < shieldBaseXs.length; i++) {
        shArr[i * 16 + 12] = shieldBaseXs[i] + (shieldCols[i] - 2.5) * spread;
      }
      shieldsInst.instanceMatrix.needsUpdate = true;

      var gdArr = goldInst.instanceMatrix.array;
      for (i = 0; i < goldBaseXs.length; i++) {
        gdArr[i * 16 + 12] = goldBaseXs[i] + (goldCols[i] - 2.5) * spread;
      }
      goldInst.instanceMatrix.needsUpdate = true;

      spineMesh.scale.x = 1 + 0.22 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. TWINAX: 36 Bundled Curved Differential Twinax Cables + Ferrules + Leads
  // Merged per Z-layer (6 meshes) with gentle Z fan-out via onExplode(t)
  // ===========================================================================
  function buildTwinaxBundle() {
    var group = new THREE.Group();
    group.name = 'Twinax_Cable_Harness';

    var layerMats = [
      MAT.twinaxA, MAT.twinaxB, MAT.twinaxC,
      MAT.twinaxA, MAT.twinaxB, MAT.twinaxC
    ];

    var layerMeshes = [];
    var ferruleItems = [];
    var ferruleBaseZs = [];
    var ferruleRows = [];

    var leadItems = [];
    var leadBaseZs = [];
    var leadRows = [];

    for (var r = 0; r < NUM_ROWS; r++) {
      var tubeGeos = [];
      var zLayer = Z_LAYERS[r];
      var yTop =  CONN_Y + (0.075 - r * 0.030);
      var yBot = -CONN_Y + (-0.075 + r * 0.030);
      var zPad = -0.048 + r * 0.003;

      for (var c = 0; c < NUM_COLS; c++) {
        var xCol = COL_XS[c];
        // Smooth length-matched S-arch spline from upper wafer pad through 3 combs to lower wafer pad
        var p0 = new THREE.Vector3(xCol, yTop, zPad - 0.008);
        var p1 = new THREE.Vector3(xCol, yTop - 0.032, (zPad + zLayer) * 0.5);
        var p2 = new THREE.Vector3(xCol, 0.52, zLayer);
        var p3 = new THREE.Vector3(xCol * 1.10, 0.26, zLayer * 1.06);
        var p4 = new THREE.Vector3(xCol * 0.94, 0.00, zLayer);
        var p5 = new THREE.Vector3(xCol * 1.10, -0.26, zLayer * 1.06);
        var p6 = new THREE.Vector3(xCol, -0.52, zLayer);
        var p7 = new THREE.Vector3(xCol, yBot + 0.032, (zPad + zLayer) * 0.5);
        var p8 = new THREE.Vector3(xCol, yBot, zPad - 0.008);

        var curve = new THREE.CatmullRomCurve3(
          [p0, p1, p2, p3, p4, p5, p6, p7, p8],
          false,
          'centripetal',
          0.5
        );
        tubeGeos.push(new THREE.TubeGeometry(curve, 24, 0.0115, 7, false));

        // Upper & lower crimp ferrules oriented along cable exit tangent
        var ends = [
          { pt: p0, next: p1, yOff: yTop, zOff: zPad - 0.014, sign: 1 },
          { pt: p8, next: p7, yOff: yBot, zOff: zPad - 0.014, sign: -1 }
        ];
        for (var e = 0; e < ends.length; e++) {
          var end = ends[e];
          _dir.subVectors(end.next, end.pt).normalize();
          var q = new THREE.Quaternion().setFromUnitVectors(_up, _dir);
          var fPos = new THREE.Vector3().copy(end.pt).addScaledVector(_dir, 0.014);
          ferruleItems.push({ x: fPos.x, y: fPos.y, z: fPos.z, quat: q });
          ferruleBaseZs.push(fPos.z);
          ferruleRows.push(r);

          // Twin differential copper conductor stubs bridging ferrule into wafer termination pads
          leadItems.push({ x: xCol - 0.0055, y: end.yOff, z: zPad - 0.005, sx: 0.0045, sy: 0.0045, sz: 0.016 });
          leadBaseZs.push(zPad - 0.005);
          leadRows.push(r);

          leadItems.push({ x: xCol + 0.0055, y: end.yOff, z: zPad - 0.005, sx: 0.0045, sy: 0.0045, sz: 0.016 });
          leadBaseZs.push(zPad - 0.005);
          leadRows.push(r);
        }
      }

      var layerMesh = enableShadows(new THREE.Mesh(mergeGeometries(tubeGeos), layerMats[r]));
      group.add(layerMesh);
      layerMeshes.push(layerMesh);
    }

    var ferrulesInst = buildInstanced(GEO_CYL_FERRULE, MAT.ferrule, ferruleItems);
    var leadsInst = buildInstanced(GEO_UNIT_BOX, MAT.copper, leadItems);
    group.add(ferrulesInst);
    group.add(leadsInst);

    // Zero-allocation explode hook: gently separates the 6 Z-layers so every cable path is legible
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      var zFan = 0.022 * u;
      var i;
      for (i = 0; i < NUM_ROWS; i++) {
        layerMeshes[i].position.z = (i - 2.5) * zFan;
      }

      var fArr = ferrulesInst.instanceMatrix.array;
      for (i = 0; i < ferruleBaseZs.length; i++) {
        fArr[i * 16 + 14] = ferruleBaseZs[i] + (ferruleRows[i] - 2.5) * zFan;
      }
      ferrulesInst.instanceMatrix.needsUpdate = true;

      var lArr = leadsInst.instanceMatrix.array;
      for (i = 0; i < leadBaseZs.length; i++) {
        lArr[i * 16 + 14] = leadBaseZs[i] + (leadRows[i] - 2.5) * zFan;
      }
      leadsInst.instanceMatrix.needsUpdate = true;
    };

    return group;
  }

  // ===========================================================================
  // 5. SHIELD: Front & Rear Stamped EMI Shields, BeCu Gaskets & Cable Combs
  // ===========================================================================
  function buildFrontShield() {
    var group = new THREE.Group();
    group.name = 'Front_EMI_Shield_And_Comb_Cap';

    // Stamped stainless EMI shield plate with upper & lower connector cutouts: z in [0.095, 0.105]
    var plateGeo = createPanelGeometry(0.84, 1.54, 0.010, 0.024, 0.095, {
      curveSegments: 4,
      holes: [
        { cx: 0, cy:  CONN_Y, w: 0.725, h: 0.252, r: 0.016 },
        { cx: 0, cy: -CONN_Y, w: 0.725, h: 0.252, r: 0.016 }
      ]
    });
    group.add(enableShadows(new THREE.Mesh(plateGeo, MAT.shieldPlate)));

    // Stamped stiffening louver ribs + front comb locking caps (at y = +/-0.52)
    var capGeos = [];
    for (var sy = -1; sy <= 1; sy += 2) {
      // Front cable-retention comb cap bar pressing against front twinax layer
      capGeos.push(new THREE.BoxGeometry(0.70, 0.028, 0.048).translate(0, sy * 0.52, 0.071));
    }
    // Stiffening cross-rails in center shield region
    capGeos.push(new THREE.BoxGeometry(0.76, 0.022, 0.010).translate(0,  0.26, 0.110));
    capGeos.push(new THREE.BoxGeometry(0.76, 0.022, 0.010).translate(0, -0.26, 0.110));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(capGeos), MAT.combBody)));

    // Perimeter BeCu (beryllium-copper) EMI spring-finger contact strips
    var gaskets = [];
    for (var gi = -8; gi <= 8; gi++) {
      gaskets.push({ x: -0.422, y: gi * 0.082, z: 0.100, sx: 0.010, sy: 0.036, sz: 0.026 });
      gaskets.push({ x:  0.422, y: gi * 0.082, z: 0.100, sx: 0.010, sy: 0.036, sz: 0.026 });
    }
    for (var gj = -5; gj <= 5; gj++) {
      gaskets.push({ x: gj * 0.068, y:  0.772, z: 0.100, sx: 0.032, sy: 0.010, sz: 0.026 });
      gaskets.push({ x: gj * 0.068, y: -0.772, z: 0.100, sx: 0.032, sy: 0.010, sz: 0.026 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.shieldGasket, gaskets));

    return group;
  }

  function buildRearShieldAndCombs() {
    var group = new THREE.Group();
    group.name = 'Rear_EMI_Shield_And_Cable_Combs';

    // Rear stamped stainless EMI liner plate: z in [-0.142, -0.132]
    group.add(enableShadows(new THREE.Mesh(
      createPanelGeometry(0.78, 1.50, 0.010, 0.020, -0.142, { curveSegments: 4 }),
      MAT.shieldPlate
    )));

    // 3 Precision Slotted Cable-Organizer Combs (at y = +0.52, 0.0, -0.52)
    // Comb teeth sit cleanly in the 7 inter-column gaps at x = -0.33, -0.22, -0.11, 0, +0.11, +0.22, +0.33
    var combGeos = [];
    var clipGeos = [];
    var combYs = [0.52, 0.0, -0.52];
    for (var ci = 0; ci < combYs.length; ci++) {
      var cy = combYs[ci];
      var xScale = ci === 1 ? 0.94 : 1.0; // Center comb matches waisted cable bundle

      // Rear backing spine behind Z_LAYERS[0] (-0.105)
      combGeos.push(new THREE.BoxGeometry(0.72 * xScale, 0.032, 0.016).translate(0, cy, -0.125));

      // 7 comb separator teeth projecting forward between the 6 twinax columns
      for (var ti = 0; ti <= NUM_COLS; ti++) {
        var tx = (-0.330 + ti * 0.110) * xScale;
        combGeos.push(new THREE.BoxGeometry(0.020, 0.028, 0.156).translate(tx, cy, -0.044));
      }

      // Stainless retention saddle clips locking each comb onto the shield liner
      for (var sx = -1; sx <= 1; sx += 2) {
        clipGeos.push(new THREE.BoxGeometry(0.036, 0.046, 0.034).translate(sx * 0.365 * xScale, cy, -0.126));
      }
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(combGeos), MAT.combBody)));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(clipGeos), MAT.shieldPlate)));

    // Rear perimeter grounding spring tabs
    var tabs = [];
    for (var ti2 = -6; ti2 <= 6; ti2++) {
      tabs.push({ x: -0.392, y: ti2 * 0.105, z: -0.132, sx: 0.012, sy: 0.036, sz: 0.022 });
      tabs.push({ x:  0.392, y: ti2 * 0.105, z: -0.132, sx: 0.012, sy: 0.036, sz: 0.022 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.shieldGasket, tabs));

    return group;
  }

  // ===========================================================================
  // 6. LATCH: Side Spring-Loaded Release Latches & Blind-Mate Guide Pins
  // ===========================================================================
  function buildLatchSide(side) {
    // side = -1 for Left, +1 for Right
    var group = new THREE.Group();
    group.name = side < 0 ? 'Latch_And_GuidePins_Left' : 'Latch_And_GuidePins_Right';

    // --- Upper & Lower Precision Blind-Mate Guide Pins (at y = +/-0.68) ---
    var pinGeos = [];
    var collarGeos = [];
    for (var py = -1; py <= 1; py += 2) {
      var gy = py * CONN_Y;
      var gx = side * GUIDE_X;

      // Cylindrical stainless shaft: z in [-0.04, +0.235]
      var shaft = new THREE.CylinderGeometry(0.022, 0.022, 0.275, 12);
      shaft.rotateX(Math.PI * 0.5);
      shaft.translate(gx, gy, 0.0975);
      pinGeos.push(shaft);

      // Conical bullet-nose blind-mate lead-in tip: z in [+0.235, +0.285]
      var tip = new THREE.CylinderGeometry(0.007, 0.022, 0.050, 12);
      tip.rotateX(Math.PI * 0.5);
      tip.translate(gx, gy, 0.260);
      pinGeos.push(tip);

      // Stepped floating alignment collar & retention washer
      var collar = new THREE.CylinderGeometry(0.033, 0.033, 0.052, 12);
      collar.rotateX(Math.PI * 0.5);
      collar.translate(gx, gy, -0.024);
      collarGeos.push(collar);

      var ring = new THREE.CylinderGeometry(0.029, 0.029, 0.016, 12);
      ring.rotateX(Math.PI * 0.5);
      ring.translate(gx, gy, 0.145);
      collarGeos.push(ring);
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(pinGeos), MAT.guidePin)));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(collarGeos), MAT.guideCollar)));

    // --- Fixed Stainless Latch Mounting Rail & Pivot Bracket ---
    var railGeos = [];
    railGeos.push(new THREE.BoxGeometry(0.020, 0.94, 0.088).translate(side * 0.432, 0, 0.015));
    // Upper & lower guide-pin support brackets tying pins to the latch rail
    railGeos.push(new THREE.BoxGeometry(0.050, 0.068, 0.046).translate(side * 0.425,  CONN_Y, -0.032));
    railGeos.push(new THREE.BoxGeometry(0.050, 0.068, 0.046).translate(side * 0.425, -CONN_Y, -0.032));
    // Spring-steel flex leaf & pivot boss
    railGeos.push(new THREE.BoxGeometry(0.012, 0.36, 0.052).translate(side * 0.448, 0, 0.020));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(railGeos), MAT.latchHardware)));

    // --- Pivoting Anodized Release Latch Arm & Locking Pawl Hooks ---
    var leverGroup = new THREE.Group();
    leverGroup.position.set(side * 0.464, 0, 0.025);

    var armGeos = [];
    // Main ergonomic latch handle bar
    armGeos.push(new THREE.BoxGeometry(0.028, 0.84, 0.072));
    // Flared finger-grip release tab at center
    armGeos.push(new THREE.BoxGeometry(0.038, 0.24, 0.088).translate(side * 0.018, 0, 0.010));
    // Upper & lower locking pawl hooks facing forward/outward to engage rack cage
    armGeos.push(new THREE.BoxGeometry(0.044, 0.048, 0.068).translate(side * 0.012,  0.405, 0.036));
    armGeos.push(new THREE.BoxGeometry(0.044, 0.048, 0.068).translate(side * 0.012, -0.405, 0.036));
    // Tactile thumb-grip serration ridges
    for (var ri = -4; ri <= 4; ri++) {
      armGeos.push(new THREE.BoxGeometry(0.010, 0.014, 0.078).translate(side * 0.038, ri * 0.024, 0.010));
    }
    leverGroup.add(enableShadows(new THREE.Mesh(mergeGeometries(armGeos), MAT.latchArm)));
    group.add(leverGroup);

    // Subtle unlatching rotation during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      leverGroup.rotation.z = -side * 0.085 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Explodable Cartridge Components
  // Allowed IDs ONLY: 'housing', 'twinax', 'connA', 'connB', 'wafer', 'shield', 'latch'
  // ===========================================================================
  var parts = [];

  // 1. Housing (Rear Die-Cast Chassis & Front Perforated Aluminum Cover)
  parts.push({
    id: 'housing',
    obj: buildRearHousing(),
    ex: [0, 0, -1.08]
  });
  parts.push({
    id: 'housing',
    obj: buildFrontHousing(),
    ex: [0, 0, 1.08]
  });

  // 2. Shield & Cable Organizer Combs (Rear Liner + 3 Combs, Front EMI Shield + Caps)
  parts.push({
    id: 'shield',
    obj: buildRearShieldAndCombs(),
    ex: [0, 0, -0.58]
  });
  parts.push({
    id: 'shield',
    obj: buildFrontShield(),
    ex: [0, 0, 0.58]
  });

  // 3. Central 36-Pair Curved Twinax Cable Harness
  parts.push({
    id: 'twinax',
    obj: buildTwinaxBundle(),
    ex: [0, 0, 0]
  });

  // 4. Wafer Contact Stacks (inside connA & connB when closed; stair-stepped outward)
  parts.push({
    id: 'wafer',
    obj: buildWaferStack(true),
    ex: [0, 0.34, 0.16]
  });
  parts.push({
    id: 'wafer',
    obj: buildWaferStack(false),
    ex: [0, -0.34, 0.16]
  });

  // 5. Upper & Lower Blind-Mate Backplane Connectors
  parts.push({
    id: 'connA',
    obj: buildBackplaneConnector(true),
    ex: [0, 0.68, 0.32]
  });
  parts.push({
    id: 'connB',
    obj: buildBackplaneConnector(false),
    ex: [0, -0.68, 0.32]
  });

  // 6. Left & Right Spring-Loaded Latches & Blind-Mate Guide Pins
  parts.push({
    id: 'latch',
    obj: buildLatchSide(-1),
    ex: [-0.60, 0, 0.18]
  });
  parts.push({
    id: 'latch',
    obj: buildLatchSide(1),
    ex: [0.60, 0, 0.18]
  });

  return parts;
};
