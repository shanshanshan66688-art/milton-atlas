window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// NVIDIA GB200 NVL72 NVLink Switch Tray (1U) - Procedural 3D Model (Three.js r128 UMD)
GEMINI_MODELS.sw = function (THREE) {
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
  // Legible against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, emissiveHex, emissiveInt) {
    var opts = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (emissiveHex !== undefined) {
      opts.emissive = emissiveHex;
      opts.emissiveIntensity = emissiveInt !== undefined ? emissiveInt : 0.45;
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  var MAT = {
    // Chassis & Front Panel
    chassisBody: stdMat(0x96a4b4, 0.36, 0.78),
    chassisLid: stdMat(0xa6b4c4, 0.32, 0.80),
    chassisRail: stdMat(0x8291a2, 0.34, 0.76),
    chassisDark: stdMat(0x637182, 0.48, 0.58),
    chassisHandle: stdMat(0x58a072, 0.34, 0.40),
    chassisBadge: stdMat(0x76b854, 0.30, 0.32),
    ledGreen: stdMat(0x70ec8e, 0.24, 0.10, 0x38b85a, 0.55),
    ledBlue: stdMat(0x62bcf4, 0.24, 0.10, 0x2e86cc, 0.50),
    ledAmber: stdMat(0xf4bc4e, 0.24, 0.10, 0xc88620, 0.45),

    // High-Layer Motherboard PCB
    pcbMask: stdMat(0x368666, 0.42, 0.08),
    pcbDielectric: stdMat(0x3e6f59, 0.48, 0.08),
    pcbCore: stdMat(0x5c8c75, 0.54, 0.06),
    copper: stdMat(0xd28350, 0.26, 0.82),
    copperDark: stdMat(0xb66c40, 0.34, 0.76),
    gold: stdMat(0xdcb050, 0.22, 0.84),
    solder: stdMat(0xaab6c4, 0.24, 0.78),
    icPackage: stdMat(0x556476, 0.42, 0.18),
    icCap: stdMat(0x8e9cab, 0.30, 0.74),
    mlccBody: stdMat(0xb07c52, 0.46, 0.10),

    // Dual NVSwitch4 ASICs & Cold Plates
    asicSub: stdMat(0x3a7d63, 0.42, 0.10),
    asicDie: stdMat(0x647794, 0.18, 0.76),
    asicDieActive: stdMat(0x7e97bc, 0.22, 0.72),
    asicSerdes: stdMat(0x5a7394, 0.24, 0.68),
    timIndium: stdMat(0x9eaab8, 0.28, 0.76),
    coldPlateCu: stdMat(0xd48452, 0.24, 0.84),
    coldPlateTop: stdMat(0x99a9b9, 0.28, 0.80),
    brass: stdMat(0xcfa854, 0.26, 0.82),

    // Backplane Connectors
    connHousing: stdMat(0x606f82, 0.44, 0.18),
    connShroud: stdMat(0x7e8d9e, 0.36, 0.58),
    connKey: stdMat(0x92a3b4, 0.32, 0.72),

    // Flyover Twinax Cables
    cableJacketA: stdMat(0x5a7896, 0.40, 0.14),
    cableJacketB: stdMat(0x708da8, 0.38, 0.16),
    cableBoot: stdMat(0x7e8c9a, 0.42, 0.26),
    cableLatch: stdMat(0xa2b0be, 0.30, 0.76),

    // Liquid Cooling Loop (Cold Blue Supply / Warm Coral Return)
    coolTube: stdMat(0x4caad8, 0.32, 0.24),
    hotTube: stdMat(0xdb7058, 0.32, 0.24),
    manifoldCool: stdMat(0x64b8e2, 0.28, 0.68),
    manifoldHot: stdMat(0xe28066, 0.28, 0.68),
    clampMetal: stdMat(0xa8b6c4, 0.28, 0.82),

    // Power Delivery & Busbar Clip
    busbarCopper: stdMat(0xd88854, 0.22, 0.86),
    busbarSilver: stdMat(0xbac6d2, 0.20, 0.86),
    vrmChoke: stdMat(0x667486, 0.46, 0.28),
    vrmDrMOS: stdMat(0x566476, 0.38, 0.22),
    vrmHeatsink: stdMat(0x92a2b2, 0.30, 0.78),
    capPolymer: stdMat(0x5f86a8, 0.34, 0.40)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function createRoundedRectShape(w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var shape = new THREE.Shape();
    shape.moveTo(-hw + rr, -hd);
    shape.lineTo(hw - rr, -hd);
    if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    shape.lineTo(hw, hd - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd + rr);
    if (rr > 0) shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    shape.closePath();
    return shape;
  }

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

  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var holes = opts.holes || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
        var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
        shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hl.r || 0));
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

  // Lightweight BufferGeometry merger for r128 UMD (no external BufferGeometryUtils)
  function mergeGeometries(geoList) {
    var nonIndexed = [];
    var totalVerts = 0;
    var i, g, ng, posAttr;

    for (i = 0; i < geoList.length; i++) {
      g = geoList[i];
      if (!g) continue;
      ng = g.index ? g.toNonIndexed() : g;
      if (!ng.getAttribute('normal')) {
        ng.computeVertexNormals();
      }
      posAttr = ng.getAttribute('position');
      if (posAttr && posAttr.count > 0) {
        nonIndexed.push(ng);
        totalVerts += posAttr.count;
      }
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < nonIndexed.length; i++) {
      ng = nonIndexed[i];
      var p = ng.getAttribute('position').array;
      var n = ng.getAttribute('normal').array;
      positions.set(p, offset);
      normals.set(n, offset);
      offset += p.length;
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    return merged;
  }

  function buildInstanced(geo, mat, items) {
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
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (centered at origin, longest side ~ 5.62)
  // Front bezel faces +Z, Rear blind-mate backplane faces -Z
  // ---------------------------------------------------------------------------
  var CHASSIS_W = 3.84;
  var CHASSIS_D = 5.26; // z in [-2.63, +2.63]; handles extend to +2.84, UQD/busbar to -2.78
  var CHASSIS_Y0 = -0.300;
  var CHASSIS_WALL_TOP = 0.256;
  var CHASSIS_LID_TOP = 0.290;

  var PCB_W = 3.52;
  var PCB_D = 4.96; // z in [-2.48, +2.48]
  var PCB_Y0 = -0.200;
  var PCB_Y1 = -0.060;

  var ASIC_CX = 0.82; // Left at -0.82, Right at +0.82
  var ASIC_CZ = 0.42; // Slightly forward of center to allow sweeping flyover fan-out to rear

  var BACKCONN_XS = [-1.54, -1.34, -1.14, -0.94, -0.74, -0.54]; // 6 ports per side (mirrored for +X)

  // Shared Unit Geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_PAD = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
  var GEO_CYL_CAP = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  var GEO_HEX_NUT = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);

  // ---------------------------------------------------------------------------
  // 1A. CHASSIS LOWER: 1U Tray, Side Rails, Rear Cutouts & Front Panel
  // ---------------------------------------------------------------------------
  function buildChassisLower() {
    var group = new THREE.Group();
    group.name = 'Chassis_1U_Lower_Tray';

    // Bottom sheet metal pan: [-0.300, -0.264]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(CHASSIS_W, 0.036, CHASSIS_D, 0.04, CHASSIS_Y0, {
        bevelSize: 0.006, bevelThickness: 0.005
      }),
      MAT.chassisBody
    )));

    // Stamped longitudinal floor stiffening channels on underside/floor
    var floorRibs = [];
    for (var rx = -1.40; rx <= 1.40; rx += 0.70) {
      floorRibs.push({ x: rx, y: -0.261, z: 0, sx: 0.075, sy: 0.008, sz: CHASSIS_D - 0.36 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisRail, floorRibs));

    // Left & Right side walls + rack slide-rail channels: [-0.264, +0.256]
    var wallH = CHASSIS_WALL_TOP - (-0.264);
    var wallCY = -0.264 + wallH * 0.5;
    for (var sx = -1; sx <= 1; sx += 2) {
      group.add(makeBoxMesh(0.044, wallH, CHASSIS_D - 0.08, MAT.chassisBody, sx * (CHASSIS_W * 0.5 - 0.022), wallCY, 0));
      // Outer slide-rail mounting channel
      group.add(makeBoxMesh(0.026, 0.14, CHASSIS_D - 0.24, MAT.chassisRail, sx * (CHASSIS_W * 0.5 + 0.008), 0.02, 0));
      // Top flange inward lip with captive lid screw bosses
      group.add(makeBoxMesh(0.095, 0.018, CHASSIS_D - 0.16, MAT.chassisRail, sx * (CHASSIS_W * 0.5 - 0.068), CHASSIS_WALL_TOP - 0.009, 0));
    }

    // Brass PCB mounting standoffs spanning chassis floor (-0.264) to PCB bottom (-0.200)
    var standoffs = [];
    var stXs = [-1.62, -0.82, 0.0, 0.82, 1.62];
    var stZs = [-2.28, -1.10, 0.42, 1.45, 2.34];
    for (var ix = 0; ix < stXs.length; ix++) {
      for (var iz = 0; iz < stZs.length; iz++) {
        standoffs.push({ x: stXs[ix], y: -0.232, z: stZs[iz], sx: 0.068, sy: 0.064, sz: 0.068 });
      }
    }
    group.add(buildInstanced(GEO_HEX_NUT, MAT.brass, standoffs));

    // Rear bulkhead frame with cutouts for backconn bays, center UQDs, and 48V busbar clip
    var rearZ = -CHASSIS_D * 0.5 + 0.022;
    var rearPillars = [
      // Outer corner posts
      { x: -1.80, y: wallCY, z: rearZ, sx: 0.22, sy: wallH, sz: 0.044 },
      { x:  1.80, y: wallCY, z: rearZ, sx: 0.22, sy: wallH, sz: 0.044 },
      // Dividers between backconn bays and central liquid/power bay
      { x: -0.43, y: wallCY, z: rearZ, sx: 0.055, sy: wallH, sz: 0.044 },
      { x:  0.43, y: wallCY, z: rearZ, sx: 0.055, sy: wallH, sz: 0.044 },
      // Lower sill beneath rear cutouts
      { x: 0, y: -0.215, z: rearZ, sx: CHASSIS_W - 0.08, sy: 0.098, sz: 0.044 },
      // Upper lintel above rear cutouts
      { x: 0, y: 0.228, z: rearZ, sx: CHASSIS_W - 0.08, sy: 0.056, sz: 0.044 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisBody, rearPillars));

    // Rear blind-mate rack guide pins (left & right outer rear alignment pins)
    var rearGuides = [
      { x: -1.80, y: 0.02, z: rearZ - 0.075, rx: Math.PI * 0.5, sx: 0.075, sy: 0.14, sz: 0.075 },
      { x:  1.80, y: 0.02, z: rearZ - 0.075, rx: Math.PI * 0.5, sx: 0.075, sy: 0.14, sz: 0.075 }
    ];
    group.add(buildInstanced(GEO_CYL_CAP, MAT.connKey, rearGuides));

    // --- Front Bezel / Faceplate (+Z at z = +2.608) ---
    var frontZ = CHASSIS_D * 0.5 - 0.022;
    // Top & bottom front bezel frame bars around recessed ventilation intake
    group.add(makeBoxMesh(CHASSIS_W, 0.095, 0.046, MAT.chassisBody, 0, CHASSIS_WALL_TOP - 0.048, frontZ));
    group.add(makeBoxMesh(CHASSIS_W, 0.095, 0.046, MAT.chassisBody, 0, -0.216, frontZ));
    group.add(makeBoxMesh(0.46, wallH, 0.046, MAT.chassisBody, -1.69, wallCY, frontZ));
    group.add(makeBoxMesh(0.46, wallH, 0.046, MAT.chassisBody,  1.69, wallCY, frontZ));

    // Recessed dark perforated ventilation backing + dense air-intake slot grid
    group.add(makeBoxMesh(2.94, 0.34, 0.020, MAT.chassisDark, 0, -0.004, frontZ - 0.010));
    var ventBars = [];
    for (var vx = -14; vx <= 14; vx++) {
      for (var vy = -2; vy <= 2; vy++) {
        ventBars.push({
          x: vx * 0.095,
          y: -0.004 + vy * 0.062,
          z: frontZ + 0.006,
          sx: 0.062,
          sy: 0.036,
          sz: 0.016
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisLid, ventBars));

    // Front Rack-Mount Ears + Ergonomic Pull Handles + NVIDIA Green Latch Triggers
    var emiFingers = [];
    for (var hs = -1; hs <= 1; hs += 2) {
      var earX = hs * (CHASSIS_W * 0.5 + 0.075);
      group.add(makeBoxMesh(0.15, wallH, 0.048, MAT.chassisRail, earX, wallCY, frontZ));
      // Captive rack thumbscrew on each ear
      group.add(enableShadows(new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.09, 12),
        MAT.clampMetal
      ))).position.set(earX, wallCY, frontZ + 0.055);
      group.children[group.children.length - 1].rotation.x = Math.PI * 0.5;

      // D-shaped front pull handle (2 posts + grip bar)
      var hX = hs * 1.66;
      group.add(makeBoxMesh(0.055, 0.065, 0.17, MAT.chassisLid, hX, 0.145, frontZ + 0.095));
      group.add(makeBoxMesh(0.055, 0.065, 0.17, MAT.chassisLid, hX, -0.145, frontZ + 0.095));
      group.add(makeBoxMesh(0.062, 0.355, 0.055, MAT.chassisRail, hX, 0, frontZ + 0.190));

      // NVIDIA Green quick-release thumb latch on each handle
      group.add(makeBoxMesh(0.072, 0.115, 0.070, MAT.chassisHandle, hX, 0.095, frontZ + 0.195));

      // Side EMI spring fingers
      for (var ez = -10; ez <= 10; ez++) {
        emiFingers.push({
          x: hs * (CHASSIS_W * 0.5 - 0.018),
          y: CHASSIS_WALL_TOP + 0.002,
          z: ez * 0.22,
          sx: 0.025,
          sy: 0.008,
          sz: 0.065
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, emiFingers));

    // Front-left NVIDIA NVLink Switch Tray green anodized badge + Status LEDs
    group.add(makeBoxMesh(0.56, 0.068, 0.018, MAT.chassisBadge, -1.08, 0.212, frontZ + 0.022));
    group.add(makeBoxMesh(0.42, 0.044, 0.018, MAT.chassisDark, 1.08, 0.212, frontZ + 0.022));

    // Front Status LED Array (Power OK, NVLink Active, Fault/UID)
    var greenLeds = [
      { x: 0.94, y: 0.212, z: frontZ + 0.032, sx: 0.036, sy: 0.022, sz: 0.014 },
      { x: 1.02, y: 0.212, z: frontZ + 0.032, sx: 0.036, sy: 0.022, sz: 0.014 }
    ];
    var blueLeds = [
      { x: 1.10, y: 0.212, z: frontZ + 0.032, sx: 0.036, sy: 0.022, sz: 0.014 },
      { x: 1.18, y: 0.212, z: frontZ + 0.032, sx: 0.036, sy: 0.022, sz: 0.014 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.ledGreen, greenLeds));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.ledBlue, blueLeds));
    group.add(makeBoxMesh(0.036, 0.022, 0.014, MAT.ledAmber, 1.26, 0.212, frontZ + 0.032));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 1B. CHASSIS TOP LID: Removable Stiffened 1U Cover + Air Baffles + Screws
  // ---------------------------------------------------------------------------
  function buildChassisTopLid() {
    var group = new THREE.Group();
    group.name = 'Chassis_1U_Top_Lid';

    var lidH = CHASSIS_LID_TOP - CHASSIS_WALL_TOP; // 0.034
    // Main top plate: [0.256, 0.290]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(CHASSIS_W - 0.02, lidH, CHASSIS_D - 0.02, 0.035, CHASSIS_WALL_TOP, {
        bevelSize: 0.006, bevelThickness: 0.005
      }),
      MAT.chassisLid
    )));

    // Stepped top service-hatch embossed bezel + longitudinal structural ribs
    group.add(makeBoxMesh(3.26, 0.012, 3.60, MAT.chassisBody, 0, CHASSIS_LID_TOP + 0.004, -0.35));
    var topRibs = [];
    for (var rx = -1.20; rx <= 1.20; rx += 0.60) {
      topRibs.push({ x: rx, y: CHASSIS_LID_TOP + 0.012, z: -0.35, sx: 0.085, sy: 0.008, sz: 3.30 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisLid, topRibs));

    // Green release slide-latch & service grip recess on front half of lid
    group.add(makeBoxMesh(0.42, 0.014, 0.14, MAT.chassisHandle, 0, CHASSIS_LID_TOP + 0.005, 1.92));
    group.add(makeBoxMesh(0.66, 0.010, 0.22, MAT.chassisDark, 0, CHASSIS_LID_TOP + 0.002, 1.92));

    // Captive knurled lid screws around perimeter
    var lidScrews = [];
    var sXs = [-1.84, 1.84];
    var sZs = [-2.35, -0.80, 0.80, 2.35];
    for (var i = 0; i < sXs.length; i++) {
      for (var j = 0; j < sZs.length; j++) {
        lidScrews.push({ x: sXs[i], y: CHASSIS_LID_TOP + 0.011, z: sZs[j], sx: 0.068, sy: 0.022, sz: 0.068 });
      }
    }
    group.add(buildInstanced(GEO_CYL_CAP, MAT.clampMetal, lidScrews));

    // Underside air-baffle skirts (directing front airflow around VRMs and cooling manifolds)
    var baffles = [
      { x: -1.62, y: CHASSIS_WALL_TOP - 0.025, z: 0.42, sx: 0.028, sy: 0.050, sz: 3.40 },
      { x:  1.62, y: CHASSIS_WALL_TOP - 0.025, z: 0.42, sx: 0.028, sy: 0.050, sz: 3.40 },
      { x:  0.00, y: CHASSIS_WALL_TOP - 0.022, z: 1.55, sx: 2.80, sy: 0.044, sz: 0.026 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, baffles));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 2. PCB: High-Layer-Count Motherboard (Lamination Stack + Traces + Vias + SMDs)
  // ---------------------------------------------------------------------------
  function buildPcb() {
    var group = new THREE.Group();
    group.name = 'HighLayer_Motherboard_PCB';

    var cornerR = 0.04;
    // Multi-layer stackup visible around all 4 PCB edges: [-0.200, -0.060]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PCB_W, 0.014, PCB_D, cornerR, -0.200),
      MAT.pcbMask
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PCB_W - 0.010, 0.032, PCB_D - 0.010, cornerR, -0.186),
      MAT.pcbDielectric
    )));
    // Central fiberglass core
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PCB_W, 0.048, PCB_D, cornerR, -0.154),
      MAT.pcbCore
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PCB_W - 0.010, 0.034, PCB_D - 0.010, cornerR, -0.106),
      MAT.pcbDielectric
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PCB_W, 0.012, PCB_D, cornerR, -0.072, {
        bevelSize: 0.003, bevelThickness: 0.002
      }),
      MAT.pcbMask
    )));

    // 6 Exposed internal copper power/ground plane bands gleaming on all 4 PCB edges
    var planeYs = [-0.180, -0.164, -0.142, -0.118, -0.096, -0.080];
    for (var pi = 0; pi < planeYs.length; pi++) {
      group.add(enableShadows(new THREE.Mesh(
        createExtrudedSlabGeometry(PCB_W + 0.006, 0.005, PCB_D + 0.006, cornerR, planeYs[pi]),
        MAT.copper
      )));
    }

    var yTop = PCB_Y1; // -0.060

    // --- 2 ASIC BGA/LGA Landing Pad Matrices & Keep-out Frames ---
    var asicPads = [];
    var asicFrames = [];
    for (var as = -1; as <= 1; as += 2) {
      var acx = as * ASIC_CX;
      // Copper keep-out border frame
      asicFrames.push({ x: acx, y: yTop + 0.002, z: ASIC_CZ - 0.45, sx: 0.92, sy: 0.004, sz: 0.022 });
      asicFrames.push({ x: acx, y: yTop + 0.002, z: ASIC_CZ + 0.45, sx: 0.92, sy: 0.004, sz: 0.022 });
      asicFrames.push({ x: acx - 0.45, y: yTop + 0.002, z: ASIC_CZ, sx: 0.022, sy: 0.004, sz: 0.92 });
      asicFrames.push({ x: acx + 0.45, y: yTop + 0.002, z: ASIC_CZ, sx: 0.022, sy: 0.004, sz: 0.92 });

      for (var gx = -5; gx <= 5; gx++) {
        for (var gz = -5; gz <= 5; gz++) {
          asicPads.push({
            x: acx + gx * 0.072,
            y: yTop + 0.002,
            z: ASIC_CZ + gz * 0.072,
            sx: 0.032,
            sy: 0.004,
            sz: 0.032
          });
        }
      }
    }
    group.add(buildInstanced(GEO_CYL_PAD, MAT.gold, asicPads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, asicFrames));

    // --- High-Speed SerDes Routing Zones & Inter-ASIC Crossbar Bus ---
    var traces = [];
    // Inter-ASIC NVLink high-speed parallel trace bus between Left & Right ASICs
    for (var it = -8; it <= 8; it++) {
      traces.push({ x: 0, y: yTop + 0.002, z: ASIC_CZ + it * 0.044, sx: 0.72, sy: 0.003, sz: 0.016 });
    }
    // Left & Right SerDes trace zones leading from ASICs to Flyover Headers and Rear Backplane
    for (var ts = -1; ts <= 1; ts += 2) {
      var txBase = ts * ASIC_CX;
      for (var k = -7; k <= 7; k++) {
        traces.push({ x: txBase + k * 0.056, y: yTop + 0.002, z: -0.32, sx: 0.014, sy: 0.003, sz: 0.56 });
        traces.push({ x: txBase + k * 0.056, y: yTop + 0.002, z: 1.06, sx: 0.014, sy: 0.003, sz: 0.34 });
      }
    }
    // Rear backplane fan-out routing zone (x = ±0.54 .. ±1.54, z = -2.26 .. -1.60)
    for (var bs = -1; bs <= 1; bs += 2) {
      for (var bi = 0; bi < BACKCONN_XS.length; bi++) {
        var bx = bs * Math.abs(BACKCONN_XS[bi]);
        for (var lane = -2; lane <= 2; lane++) {
          traces.push({ x: bx + lane * 0.026, y: yTop + 0.002, z: -1.94, sx: 0.012, sy: 0.003, sz: 0.62 });
        }
      }
    }
    // Heavy copper power pour strips along front VRM zone & center spine
    traces.push({ x: -0.82, y: yTop + 0.002, z: 1.48, sx: 1.10, sy: 0.004, sz: 0.42 });
    traces.push({ x:  0.82, y: yTop + 0.002, z: 1.48, sx: 1.10, sy: 0.004, sz: 0.42 });
    traces.push({ x:  0.00, y: yTop + 0.002, z: -1.30, sx: 0.38, sy: 0.004, sz: 1.75 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, traces));

    // --- Dense Plated Through-Hole Via Stitching Arrays ---
    var vias = [];
    // Perimeter EMI via fence
    for (var vx = -1.68; vx <= 1.68; vx += 0.14) {
      vias.push({ x: vx, y: yTop + 0.0025, z: -2.42, sx: 0.028, sy: 0.005, sz: 0.028 });
      vias.push({ x: vx, y: yTop + 0.0025, z:  2.42, sx: 0.028, sy: 0.005, sz: 0.028 });
    }
    for (var vz = -2.28; vz <= 2.28; vz += 0.14) {
      vias.push({ x: -1.70, y: yTop + 0.0025, z: vz, sx: 0.028, sy: 0.005, sz: 0.028 });
      vias.push({ x:  1.70, y: yTop + 0.0025, z: vz, sx: 0.028, sy: 0.005, sz: 0.028 });
    }
    // High-speed channel ground-stitching via matrices in mid-board routing bay
    for (var vs = -1; vs <= 1; vs += 2) {
      for (var vcol = -5; vcol <= 5; vcol++) {
        for (var vrow = 0; vrow < 8; vrow++) {
          vias.push({
            x: vs * 0.82 + vcol * 0.105,
            y: yTop + 0.0025,
            z: -0.75 - vrow * 0.13,
            sx: 0.026,
            sy: 0.005,
            sz: 0.026
          });
        }
      }
    }
    // Mounting hole gold annular rings
    var mXs = [-1.62, -0.82, 0.0, 0.82, 1.62];
    var mZs = [-2.28, -1.10, 0.42, 1.45, 2.34];
    for (var mx = 0; mx < mXs.length; mx++) {
      for (var mz = 0; mz < mZs.length; mz++) {
        vias.push({ x: mXs[mx], y: yTop + 0.003, z: mZs[mz], sx: 0.085, sy: 0.006, sz: 0.085 });
      }
    }
    group.add(buildInstanced(GEO_CYL_PAD, MAT.gold, vias));

    // --- Board-Level Small SMD Components, Clock / BMC / Retimer ICs ---
    var icBodies = [];
    var icHeatCaps = [];
    // Front BMC (Baseboard Management Controller), PCIe Switch, Clock Gen & Telemetry ICs
    var chips = [
      { x: -1.12, z: 2.18, w: 0.24, d: 0.24, h: 0.036 }, // BMC SoC
      { x: -0.68, z: 2.22, w: 0.14, d: 0.14, h: 0.024 }, // DDR4/SPI Flash
      { x:  0.00, z: 2.16, w: 0.20, d: 0.20, h: 0.032 }, // NVLink Clock Synthesizer
      { x:  0.54, z: 2.20, w: 0.18, d: 0.18, h: 0.028 }, // CPLD / Power Sequencer
      { x:  1.10, z: 2.18, w: 0.22, d: 0.22, h: 0.034 }, // PCIe Gen6 Telemetry/Mgmt
      { x: -0.22, z: -0.70, w: 0.14, d: 0.16, h: 0.024 }, // Mid-board Retimer/Buffer
      { x:  0.22, z: -0.70, w: 0.14, d: 0.16, h: 0.024 }
    ];
    for (var ci = 0; ci < chips.length; ci++) {
      var ch = chips[ci];
      icBodies.push({ x: ch.x, y: yTop + ch.h * 0.5, z: ch.z, sx: ch.w, sy: ch.h, sz: ch.d });
      icHeatCaps.push({ x: ch.x, y: yTop + ch.h + 0.004, z: ch.z, sx: ch.w * 0.72, sy: 0.008, sz: ch.d * 0.72 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPackage, icBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icCap, icHeatCaps));

    // Front-left RJ45 / OSFP Service Management Port Cage
    group.add(makeBoxMesh(0.24, 0.13, 0.26, MAT.connShroud, -1.46, yTop + 0.065, 2.30));

    // Dense SMD MLCC Decoupling Arrays around ASICs & ICs
    var mlccBodies = [];
    var mlccCaps = [];
    for (var ms = -1; ms <= 1; ms += 2) {
      var mcx = ms * ASIC_CX;
      for (var mi = -6; mi <= 6; mi++) {
        // North & South of each ASIC
        for (var mzSign = -1; mzSign <= 1; mzSign += 2) {
          var mzPos = ASIC_CZ + mzSign * 0.56;
          var mxPos = mcx + mi * 0.075;
          mlccBodies.push({ x: mxPos, y: yTop + 0.011, z: mzPos, sx: 0.034, sy: 0.018, sz: 0.044 });
          mlccCaps.push({ x: mxPos, y: yTop + 0.011, z: mzPos - 0.025, sx: 0.036, sy: 0.019, sz: 0.014 });
          mlccCaps.push({ x: mxPos, y: yTop + 0.011, z: mzPos + 0.025, sx: 0.036, sy: 0.019, sz: 0.014 });
        }
      }
      // East & West flanks of ASICs
      for (var mj = -4; mj <= 4; mj++) {
        var fz = ASIC_CZ + mj * 0.095;
        var fx = mcx + ms * 0.56;
        mlccBodies.push({ x: fx, y: yTop + 0.011, z: fz, sx: 0.044, sy: 0.018, sz: 0.034 });
        mlccCaps.push({ x: fx - 0.025, y: yTop + 0.011, z: fz, sx: 0.014, sy: 0.019, sz: 0.036 });
        mlccCaps.push({ x: fx + 0.025, y: yTop + 0.011, z: fz, sx: 0.014, sy: 0.019, sz: 0.036 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBody, mlccBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.solder, mlccCaps));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 3. ASIC: 2x NVSwitch4 ASICs + Skived Copper Cold Plates (with secondary onExplode)
  // ---------------------------------------------------------------------------
  function buildAsicAssembly(side) {
    // side = -1 (Left) or +1 (Right)
    var group = new THREE.Group();
    group.name = side < 0 ? 'NVSwitch4_ASIC_Left' : 'NVSwitch4_ASIC_Right';
    group.position.set(side * ASIC_CX, 0, ASIC_CZ);

    var yBase = PCB_Y1; // -0.060

    // --- Subgroup A: Socket Bolster & Organic Package Substrate (stationary relative to group) ---
    var subGrp = new THREE.Group();
    // Machined socket retention bolster frame around substrate
    var frameBars = [
      { x: 0, y: yBase + 0.016, z: -0.45, sx: 0.96, sy: 0.032, sz: 0.055 },
      { x: 0, y: yBase + 0.016, z:  0.45, sx: 0.96, sy: 0.032, sz: 0.055 },
      { x: -0.45, y: yBase + 0.016, z: 0, sx: 0.055, sy: 0.032, sz: 0.85 },
      { x:  0.45, y: yBase + 0.016, z: 0, sx: 0.055, sy: 0.032, sz: 0.85 }
    ];
    subGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, frameBars));

    // ASIC organic package substrate: [yBase + 0.008, yBase + 0.046]
    subGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.84, 0.038, 0.84, 0.020, yBase + 0.008, {
        bevelSize: 0.004, bevelThickness: 0.004
      }),
      MAT.asicSub
    )));

    // Underside BGA solder bumps visible when exploded
    var bgaBalls = [];
    for (var bx = -4; bx <= 4; bx++) {
      for (var bz = -4; bz <= 4; bz++) {
        bgaBalls.push({ x: bx * 0.085, y: yBase + 0.004, z: bz * 0.085, sx: 0.034, sy: 0.012, sz: 0.034 });
      }
    }
    subGrp.add(buildInstanced(GEO_CYL_PAD, MAT.solder, bgaBalls));

    // On-package MLCC decoupling ring around the die
    var pkgCaps = [];
    for (var pc = -4; pc <= 4; pc++) {
      pkgCaps.push({ x: pc * 0.072, y: yBase + 0.052, z: -0.35, sx: 0.036, sy: 0.014, sz: 0.024 });
      pkgCaps.push({ x: pc * 0.072, y: yBase + 0.052, z:  0.35, sx: 0.036, sy: 0.014, sz: 0.024 });
      pkgCaps.push({ x: -0.35, y: yBase + 0.052, z: pc * 0.072, sx: 0.024, sy: 0.014, sz: 0.036 });
      pkgCaps.push({ x:  0.35, y: yBase + 0.052, z: pc * 0.072, sx: 0.024, sy: 0.014, sz: 0.036 });
    }
    subGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBody, pkgCaps));
    group.add(subGrp);

    // --- Subgroup B: NVSwitch4 Silicon Die + Micro-Relief + Indium TIM ---
    var dieGrp = new THREE.Group();
    var dieY0 = yBase + 0.048; // -0.012
    var dieH = 0.044;
    dieGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.56, dieH, 0.56, 0.014, dieY0, {
        bevelSize: 0.006, bevelThickness: 0.005
      }),
      MAT.asicDie
    )));

    // Architectural silicon die tiles: 4 Crossbar Quadrants + Perimeter 200G SerDes PHY Banks
    var dieTop = dieY0 + dieH + 0.003;
    var dieTiles = [
      { x: -0.115, y: dieTop, z: -0.115, sx: 0.19, sy: 0.006, sz: 0.19 },
      { x:  0.115, y: dieTop, z: -0.115, sx: 0.19, sy: 0.006, sz: 0.19 },
      { x: -0.115, y: dieTop, z:  0.115, sx: 0.19, sy: 0.006, sz: 0.19 },
      { x:  0.115, y: dieTop, z:  0.115, sx: 0.19, sy: 0.006, sz: 0.19 }
    ];
    dieGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.asicDieActive, dieTiles));

    var serdesTiles = [
      { x: 0, y: dieTop, z: -0.245, sx: 0.44, sy: 0.005, sz: 0.045 },
      { x: 0, y: dieTop, z:  0.245, sx: 0.44, sy: 0.005, sz: 0.045 },
      { x: -0.245, y: dieTop, z: 0, sx: 0.045, sy: 0.005, sz: 0.44 },
      { x:  0.245, y: dieTop, z: 0, sx: 0.045, sy: 0.005, sz: 0.44 }
    ];
    dieGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.asicSerdes, serdesTiles));

    // Metallic Indium TIM foil layer on top of die
    dieGrp.add(makeBoxMesh(0.52, 0.012, 0.52, MAT.timIndium, 0, dieTop + 0.008, 0));
    group.add(dieGrp);

    // --- Subgroup C: Copper Liquid Cold Plate Base + Internal Skived Micro-Fin Array ---
    var cpBaseGrp = new THREE.Group();
    var cpY0 = yBase + 0.106; // +0.046
    var cpBaseH = 0.064;      // top at +0.110
    // Hollow machined copper cold plate housing with central micro-channel chamber
    cpBaseGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.86, 0.022, 0.86, 0.024, cpY0, {
        bevelSize: 0.005, bevelThickness: 0.004
      }),
      MAT.coldPlateCu
    )));
    cpBaseGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.86, cpBaseH - 0.022, 0.86, 0.024, cpY0 + 0.022, {
        holes: [{ cx: 0, cz: 0, w: 0.58, d: 0.58, r: 0.02 }]
      }),
      MAT.coldPlateCu
    )));

    // 21 Skived Copper Micro-Channel Fins inside the chamber (revealed during secondary explode!)
    var microFins = [];
    for (var fi = -10; fi <= 10; fi++) {
      microFins.push({
        x: fi * 0.025,
        y: cpY0 + 0.044,
        z: 0,
        sx: 0.011,
        sy: 0.044,
        sz: 0.54
      });
    }
    cpBaseGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, microFins));

    // Perimeter O-ring seal gasket around chamber
    var gasket = [
      { x: 0, y: cpY0 + cpBaseH + 0.001, z: -0.315, sx: 0.64, sy: 0.004, sz: 0.016 },
      { x: 0, y: cpY0 + cpBaseH + 0.001, z:  0.315, sx: 0.64, sy: 0.004, sz: 0.016 },
      { x: -0.315, y: cpY0 + cpBaseH + 0.001, z: 0, sx: 0.016, sy: 0.004, sz: 0.64 },
      { x:  0.315, y: cpY0 + cpBaseH + 0.001, z: 0, sx: 0.016, sy: 0.004, sz: 0.64 }
    ];
    cpBaseGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, gasket));
    group.add(cpBaseGrp);

    // --- Subgroup D: Nickel-Plated Cold Plate Cover Lid & Dual Liquid Barbs ---
    var cpLidGrp = new THREE.Group();
    var lidY0 = cpY0 + cpBaseH + 0.002; // +0.112
    cpLidGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.86, 0.036, 0.86, 0.024, lidY0, {
        bevelSize: 0.005, bevelThickness: 0.004
      }),
      MAT.coldPlateTop
    )));
    // Raised central flow-distributor plenum dome on lid
    cpLidGrp.add(makeBoxMesh(0.56, 0.014, 0.56, MAT.chassisLid, 0, lidY0 + 0.040, 0));

    // 8 Perimeter M3 retention screws clamping cold plate onto socket bolster
    var cpScrews = [
      { x: -0.36, y: lidY0 + 0.038, z: -0.36, sx: 0.044, sy: 0.012, sz: 0.044 },
      { x:  0.36, y: lidY0 + 0.038, z: -0.36, sx: 0.044, sy: 0.012, sz: 0.044 },
      { x: -0.36, y: lidY0 + 0.038, z:  0.36, sx: 0.044, sy: 0.012, sz: 0.044 },
      { x:  0.36, y: lidY0 + 0.038, z:  0.36, sx: 0.044, sy: 0.012, sz: 0.044 },
      { x:  0.00, y: lidY0 + 0.038, z: -0.38, sx: 0.040, sy: 0.012, sz: 0.040 },
      { x:  0.00, y: lidY0 + 0.038, z:  0.38, sx: 0.040, sy: 0.012, sz: 0.040 },
      { x: -0.38, y: lidY0 + 0.038, z:  0.00, sx: 0.040, sy: 0.012, sz: 0.040 },
      { x:  0.38, y: lidY0 + 0.038, z:  0.00, sx: 0.040, sy: 0.012, sz: 0.040 }
    ];
    cpLidGrp.add(buildInstanced(GEO_HEX_NUT, MAT.clampMetal, cpScrews));

    // Inlet (Cold Blue, inner X = -side * 0.14) and Outlet (Warm Red, outer X = +side * 0.14) ports
    var inX = -side * 0.14;
    var outX = side * 0.14;
    var portZ = -0.18;
    var portY = lidY0 + 0.058;

    cpLidGrp.add(buildInstanced(GEO_HEX_NUT, MAT.brass, [
      { x: inX, y: portY - 0.006, z: portZ, sx: 0.088, sy: 0.024, sz: 0.088 },
      { x: outX, y: portY - 0.006, z: portZ, sx: 0.088, sy: 0.024, sz: 0.088 }
    ]));
    cpLidGrp.add(buildInstanced(GEO_CYL_CAP, MAT.manifoldCool, [
      { x: inX, y: portY + 0.018, z: portZ, sx: 0.068, sy: 0.034, sz: 0.068 }
    ]));
    cpLidGrp.add(buildInstanced(GEO_CYL_CAP, MAT.manifoldHot, [
      { x: outX, y: portY + 0.018, z: portZ, sx: 0.068, sy: 0.034, sz: 0.068 }
    ]));

    group.add(cpLidGrp);

    // Zero-allocation secondary explode: reveals die, TIM, micro-channel fins, and lid
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      dieGrp.position.y = 0.14 * u;
      cpBaseGrp.position.y = 0.30 * u;
      cpLidGrp.position.y = 0.48 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 4. BACKCONN: Rear High-Speed Blind-Mate Backplane Connector Array
  // ---------------------------------------------------------------------------
  function buildBackConnBank(side) {
    // side = -1 (Left 6-cartridge bank) or +1 (Right 6-cartridge bank)
    var group = new THREE.Group();
    group.name = side < 0 ? 'Backplane_Connectors_Left' : 'Backplane_Connectors_Right';

    var yBase = PCB_Y1; // -0.060
    var cages = [];
    var housings = [];
    var latches = [];
    var pins = [];

    for (var i = 0; i < BACKCONN_XS.length; i++) {
      var cx = side * Math.abs(BACKCONN_XS[i]);

      // Metallic EMI shielding shell mounted on PCB rear edge
      cages.push({ x: cx, y: yBase + 0.115, z: -2.44, sx: 0.165, sy: 0.23, sz: 0.36 });
      // Protruding LCP blind-mate connector shroud facing rear (-Z)
      housings.push({ x: cx, y: yBase + 0.115, z: -2.65, sx: 0.152, sy: 0.21, sz: 0.16 });
      // Top anodized retention clip
      latches.push({ x: cx, y: yBase + 0.236, z: -2.42, sx: 0.148, sy: 0.018, sz: 0.32 });

      // 2 columns x 7 rows of dense gold blind-mate differential contact blades per cartridge
      for (var col = -1; col <= 1; col += 2) {
        for (var row = -3; row <= 3; row++) {
          pins.push({
            x: cx + col * 0.036,
            y: yBase + 0.115 + row * 0.024,
            z: -2.68,
            sx: 0.014,
            sy: 0.012,
            sz: 0.12
          });
        }
      }
    }

    // Precision guide-pin bayonets flanking each 6-port backplane bank
    var guides = [
      { x: side * 0.45, y: yBase + 0.115, z: -2.66, rx: Math.PI * 0.5, sx: 0.044, sy: 0.24, sz: 0.044 },
      { x: side * 1.66, y: yBase + 0.115, z: -2.66, rx: Math.PI * 0.5, sx: 0.044, sy: 0.24, sz: 0.044 }
    ];

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.connShroud, cages));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.connHousing, housings));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, latches));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, pins));
    group.add(buildInstanced(GEO_CYL_CAP, MAT.connKey, guides));

    // Shared PCB anchor crossbar tying the 6-module cartridge bank together
    group.add(makeBoxMesh(1.24, 0.024, 0.10, MAT.chassisRail, side * 1.04, yBase + 0.012, -2.26));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 5. FLYOVER: Intra-Board Twinax High-Speed Flyover Cable Harnesses
  // Sweeping bundled twinax cables from near-ASIC sockets to rear backplane
  // ---------------------------------------------------------------------------
  function buildFlyoverHarness(side) {
    // side = -1 (Left harness) or +1 (Right harness)
    var group = new THREE.Group();
    group.name = side < 0 ? 'Flyover_Twinax_Left' : 'Flyover_Twinax_Right';

    var yBase = PCB_Y1; // -0.060
    var nearHeaders = [];
    var nearLatches = [];
    var rearBoots = [];
    var combs = [];

    var geosA = [];
    var geosB = [];

    // 6 twinax cable bundles (paired into 2 strands each = 12 continuous 3D tubes per side)
    // Fanning from 3 near-ASIC flyover socket headers around ASIC (-0.82 / +0.82) to the 6 rear backplane ports
    var srcPoints = [
      { x: side * 0.54, z: -0.14 },
      { x: side * 0.82, z: -0.14 },
      { x: side * 1.10, z: -0.14 },
      { x: side * 1.38, z:  0.12 },
      { x: side * 1.38, z:  0.42 },
      { x: side * 1.38, z:  0.72 }
    ];

    for (var i = 0; i < BACKCONN_XS.length; i++) {
      var sx = srcPoints[i].x;
      var sz = srcPoints[i].z;
      var dx = side * Math.abs(BACKCONN_XS[i]);
      var dz = -2.24;

      // Near-ASIC flyover header plug & metal latch
      nearHeaders.push({ x: sx, y: yBase + 0.032, z: sz, sx: 0.135, sy: 0.058, sz: 0.11 });
      nearLatches.push({ x: sx, y: yBase + 0.064, z: sz, sx: 0.115, sy: 0.012, sz: 0.08 });

      // Rear strain-relief termination boot feeding into backplane cage
      rearBoots.push({ x: dx, y: yBase + 0.092, z: dz + 0.04, sx: 0.130, sy: 0.072, sz: 0.12 });

      // Dual parallel twinax cables per bundle (one Jacket A, one Jacket B)
      for (var strand = 0; strand < 2; strand++) {
        var off = (strand === 0 ? -0.024 : 0.024);
        var midY = yBase + 0.082 + (i % 2) * 0.024;
        var exitZ = i < 3 ? sz - 0.18 : sz - 0.12;
        var midX = i < 3 ? (sx + dx) * 0.5 : side * 1.48;

        var pts = [
          new THREE.Vector3(sx + off, yBase + 0.048, sz),
          new THREE.Vector3(sx + off, midY, exitZ),
          new THREE.Vector3(midX + off, midY + 0.015, (sz + dz) * 0.52),
          new THREE.Vector3(dx + off, yBase + 0.092, dz + 0.24),
          new THREE.Vector3(dx + off, yBase + 0.092, dz)
        ];
        var curve = new THREE.CatmullRomCurve3(pts);
        var tubeGeo = new THREE.TubeGeometry(curve, 22, 0.021, 7, false);
        if (strand === 0) {
          geosA.push(tubeGeo);
        } else {
          geosB.push(tubeGeo);
        }
      }
    }

    // Mid-span routing cable combs holding the twinax harnesses cleanly in lanes
    combs.push({ x: side * 1.04, y: yBase + 0.088, z: -1.12, sx: 1.18, sy: 0.042, sz: 0.075 });
    combs.push({ x: side * 1.44, y: yBase + 0.084, z: -0.38, sx: 0.22, sy: 0.042, sz: 0.075 });

    if (geosA.length > 0) {
      group.add(enableShadows(new THREE.Mesh(mergeGeometries(geosA), MAT.cableJacketA)));
    }
    if (geosB.length > 0) {
      group.add(enableShadows(new THREE.Mesh(mergeGeometries(geosB), MAT.cableJacketB)));
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cableBoot, nearHeaders));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cableLatch, nearLatches));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cableBoot, rearBoots));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, combs));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 6. COLDLOOP: Liquid Cooling Manifolds, Supply/Return Piping & Rear UQDs
  // ---------------------------------------------------------------------------
  function buildColdLoop() {
    var group = new THREE.Group();
    group.name = 'Liquid_Cooling_Manifold_Loop';

    // Cold Supply circuit (cyan-blue) & Warm Return circuit (coral-red)
    var coolGroup = new THREE.Group();
    var hotGroup = new THREE.Group();

    var coolTubes = [];
    var hotTubes = [];

    // Rear Blind-Mate UQD Quick-Disconnect Couplings at z = -2.68
    // Cold Supply UQD at x = -0.34, y = +0.155
    coolGroup.add(makeBoxMesh(0.16, 0.14, 0.20, MAT.clampMetal, -0.34, 0.155, -2.54));
    var uqdCoolCollar = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 14), MAT.manifoldCool));
    uqdCoolCollar.rotation.x = Math.PI * 0.5;
    uqdCoolCollar.position.set(-0.34, 0.155, -2.70);
    coolGroup.add(uqdCoolCollar);
    var uqdCoolTip = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.09, 12), MAT.brass));
    uqdCoolTip.rotation.x = Math.PI * 0.5;
    uqdCoolTip.position.set(-0.34, 0.155, -2.79);
    coolGroup.add(uqdCoolTip);

    // Hot Return UQD at x = +0.34, y = +0.155
    hotGroup.add(makeBoxMesh(0.16, 0.14, 0.20, MAT.clampMetal, 0.34, 0.155, -2.54));
    var uqdHotCollar = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 14), MAT.manifoldHot));
    uqdHotCollar.rotation.x = Math.PI * 0.5;
    uqdHotCollar.position.set(0.34, 0.155, -2.70);
    hotGroup.add(uqdHotCollar);
    var uqdHotTip = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.09, 12), MAT.brass));
    uqdHotTip.rotation.x = Math.PI * 0.5;
    uqdHotTip.position.set(0.34, 0.155, -2.79);
    hotGroup.add(uqdHotTip);

    // Central Supply Distribution Manifold Block (at x = -0.14, z = -0.30, y = 0.155)
    coolGroup.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.28, 0.085, 0.24, 0.02, 0.115, { bevelSize: 0.004, bevelThickness: 0.004 }),
      MAT.manifoldCool
    ))).position.set(-0.14, 0, -0.30);

    // Central Return Collector Manifold Block (at x = +0.14, z = -0.62, y = 0.205)
    hotGroup.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.28, 0.085, 0.24, 0.02, 0.165, { bevelSize: 0.004, bevelThickness: 0.004 }),
      MAT.manifoldHot
    ))).position.set(0.14, 0, -0.62);

    // Bleed / Pressure sensor valves on manifold blocks
    coolGroup.add(makeBoxMesh(0.065, 0.032, 0.065, MAT.brass, -0.14, 0.212, -0.30));
    hotGroup.add(makeBoxMesh(0.065, 0.032, 0.065, MAT.brass,  0.14, 0.262, -0.62));

    // --- Supply Tubing (Cold Cyan-Blue, lower plane y ~ 0.155) ---
    // Main trunk from Rear Cold UQD (-0.34, 0.155, -2.44) -> Supply Manifold (-0.14, 0.155, -0.36)
    coolTubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.155, -2.44),
      new THREE.Vector3(-0.28, 0.155, -1.65),
      new THREE.Vector3(-0.14, 0.155, -0.85),
      new THREE.Vector3(-0.14, 0.155, -0.36)
    ]), 24, 0.044, 10, false));

    // Supply branch to Left ASIC IN port (-0.82 - (-0.14) = -0.68, z = 0.24, y = 0.140)
    coolTubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.155, -0.26),
      new THREE.Vector3(-0.56, 0.158, -0.12),
      new THREE.Vector3(-0.68, 0.160,  0.10),
      new THREE.Vector3(-0.68, 0.132,  0.24)
    ]), 20, 0.034, 10, false));

    // Supply branch to Right ASIC IN port (+0.82 - (+0.14) = +0.68, z = 0.24, y = 0.140)
    coolTubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.155, -0.26),
      new THREE.Vector3( 0.42, 0.158, -0.10),
      new THREE.Vector3( 0.68, 0.160,  0.10),
      new THREE.Vector3( 0.68, 0.132,  0.24)
    ]), 22, 0.034, 10, false));

    // --- Return Tubing (Warm Coral-Red, upper plane y ~ 0.205, cleanly clearing Supply) ---
    // Left ASIC OUT port (-0.96, 0.132, 0.24) -> Return Collector (+0.04, 0.205, -0.56)
    hotTubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.96, 0.132,  0.24),
      new THREE.Vector3(-0.96, 0.205,  0.04),
      new THREE.Vector3(-0.56, 0.205, -0.36),
      new THREE.Vector3( 0.04, 0.205, -0.56)
    ]), 22, 0.034, 10, false));

    // Right ASIC OUT port (+0.96, 0.132, 0.24) -> Return Collector (+0.24, 0.205, -0.56)
    hotTubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3( 0.96, 0.132,  0.24),
      new THREE.Vector3( 0.96, 0.205,  0.04),
      new THREE.Vector3( 0.64, 0.205, -0.36),
      new THREE.Vector3( 0.24, 0.205, -0.56)
    ]), 22, 0.034, 10, false));

    // Main return trunk from Return Collector (+0.14, 0.205, -0.68) -> Rear Hot UQD (+0.34, 0.155, -2.44)
    hotTubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3( 0.14, 0.205, -0.68),
      new THREE.Vector3( 0.18, 0.205, -1.25),
      new THREE.Vector3( 0.34, 0.175, -1.95),
      new THREE.Vector3( 0.34, 0.155, -2.44)
    ]), 24, 0.044, 10, false));

    coolGroup.add(enableShadows(new THREE.Mesh(mergeGeometries(coolTubes), MAT.coolTube)));
    hotGroup.add(enableShadows(new THREE.Mesh(mergeGeometries(hotTubes), MAT.hotTube)));

    // Stainless compression hose clamps at manifold joints & UQDs
    coolGroup.add(buildInstanced(GEO_CYL_CAP, MAT.clampMetal, [
      { x: -0.34, y: 0.155, z: -2.40, rx: Math.PI * 0.5, sx: 0.104, sy: 0.045, sz: 0.104 },
      { x: -0.14, y: 0.155, z: -0.44, rx: Math.PI * 0.5, sx: 0.104, sy: 0.045, sz: 0.104 },
      { x: -0.68, y: 0.155, z:  0.24, sx: 0.086, sy: 0.035, sz: 0.086 },
      { x:  0.68, y: 0.155, z:  0.24, sx: 0.086, sy: 0.035, sz: 0.086 }
    ]));
    hotGroup.add(buildInstanced(GEO_CYL_CAP, MAT.clampMetal, [
      { x:  0.34, y: 0.155, z: -2.40, rx: Math.PI * 0.5, sx: 0.104, sy: 0.045, sz: 0.104 },
      { x:  0.14, y: 0.205, z: -0.76, rx: Math.PI * 0.5, sx: 0.104, sy: 0.045, sz: 0.104 },
      { x: -0.96, y: 0.155, z:  0.24, sx: 0.086, sy: 0.035, sz: 0.086 },
      { x:  0.96, y: 0.155, z:  0.24, sx: 0.086, sy: 0.035, sz: 0.086 }
    ]));

    group.add(coolGroup);
    group.add(hotGroup);

    // Secondary explode lifts the warm return loop slightly above the cold supply loop
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      hotGroup.position.y = 0.22 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 7A. PSU PART 1: Rear 48V ORv3 Blind-Mate Busbar Clip & IBC Converter Module
  // ---------------------------------------------------------------------------
  function buildPsuRearBusbar() {
    var group = new THREE.Group();
    group.name = 'PSU_48V_Busbar_Clip_IBC';

    var yBase = PCB_Y1; // -0.060

    // Insulating G10/LCP blind-mate busbar carrier housing at rear center (x = 0, z = -2.56)
    group.add(makeBoxMesh(0.42, 0.20, 0.30, MAT.connHousing, 0, yBase + 0.10, -2.54));
    // Central phase-isolation barrier fin between +48V and RTN busbar jaws
    group.add(makeBoxMesh(0.036, 0.22, 0.44, MAT.chassisDark, 0, yBase + 0.11, -2.62));

    // Twin Silver-Plated Blind-Mate Spring-Finger Busbar Jaw Pairs (+48V left, RTN right)
    var clipFingers = [];
    for (var pole = -1; pole <= 1; pole += 2) {
      var px = pole * 0.105;
      // Heavy copper blade core
      group.add(makeBoxMesh(0.095, 0.14, 0.28, MAT.busbarCopper, px, yBase + 0.10, -2.58));
      // 4 upper & lower silver-plated spring-contact fingers protruding to engage rack busbar
      for (var fi = -1.5; fi <= 1.5; fi += 1.0) {
        clipFingers.push({
          x: px + fi * 0.022,
          y: yBase + 0.135,
          z: -2.73,
          sx: 0.016,
          sy: 0.022,
          sz: 0.14
        });
        clipFingers.push({
          x: px + fi * 0.022,
          y: yBase + 0.065,
          z: -2.73,
          sx: 0.016,
          sy: 0.022,
          sz: 0.14
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.busbarSilver, clipFingers));

    // Twin 48V Copper Feeder Busbars running forward to IBC Brick
    group.add(makeBoxMesh(0.075, 0.028, 0.56, MAT.busbarCopper, -0.105, yBase + 0.024, -2.20));
    group.add(makeBoxMesh(0.075, 0.028, 0.56, MAT.busbarCopper,  0.105, yBase + 0.024, -2.20));

    // 48V-to-12V Isolated Intermediate Bus Converter (IBC) Brick + Finned Aluminum Cap
    group.add(makeBoxMesh(0.36, 0.085, 0.44, MAT.icPackage, 0, yBase + 0.044, -1.78));
    var ibcFins = [];
    for (var ix = -4; ix <= 4; ix++) {
      ibcFins.push({ x: ix * 0.040, y: yBase + 0.108, z: -1.78, sx: 0.018, sy: 0.045, sz: 0.42 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.vrmHeatsink, ibcFins));

    // Hot-swap eFuse FETs + Bulk 48V Input Polymer Capacitors
    var caps = [];
    for (var cx = -1; cx <= 1; cx += 2) {
      for (var cz = 0; cz < 3; cz++) {
        caps.push({
          x: cx * 0.15,
          y: yBase + 0.055,
          z: -2.08 - cz * 0.085,
          sx: 0.068,
          sy: 0.11,
          sz: 0.068
        });
      }
    }
    group.add(buildInstanced(GEO_CYL_CAP, MAT.capPolymer, caps));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 7B. PSU PART 2: On-Board Multi-Phase Core VRM Power Banks & Copper Rails
  // ---------------------------------------------------------------------------
  function buildPsuFrontVrm() {
    var group = new THREE.Group();
    group.name = 'PSU_Core_VRM_Power_Modules';

    var yBase = PCB_Y1; // -0.060
    var chokes = [];
    var drmos = [];
    var caps = [];
    var fins = [];
    var busbars = [];

    // Two symmetric 10-phase VRM banks positioned ahead of the two ASICs (z = 1.24 .. 1.92)
    for (var s = -1; s <= 1; s += 2) {
      var bx = s * ASIC_CX;

      // Heavy laminated output copper busbar feeding ASIC core rails
      busbars.push({ x: bx, y: yBase + 0.014, z: 1.18, sx: 1.12, sy: 0.024, sz: 0.11 });
      busbars.push({ x: bx, y: yBase + 0.014, z: 1.88, sx: 1.12, sy: 0.024, sz: 0.09 });

      // Finned extruded aluminum VRM heatsink rail over DrMOS power stages
      group.add(makeBoxMesh(1.14, 0.032, 0.20, MAT.vrmHeatsink, bx, yBase + 0.062, 1.54));
      for (var fi = -10; fi <= 10; fi++) {
        fins.push({ x: bx + fi * 0.052, y: yBase + 0.104, z: 1.54, sx: 0.020, sy: 0.054, sz: 0.19 });
      }

      // 10 Ferrite Power Inductors (Chokes) + 10 DrMOS Power Stages + Output Polymer Caps
      for (var ph = -4.5; ph <= 4.5; ph += 1.0) {
        var px = bx + ph * 0.112;
        chokes.push({ x: px, y: yBase + 0.038, z: 1.34, sx: 0.088, sy: 0.072, sz: 0.092 });
        drmos.push({ x: px, y: yBase + 0.022, z: 1.54, sx: 0.076, sy: 0.038, sz: 0.076 });
        caps.push({ x: px, y: yBase + 0.042, z: 1.74, sx: 0.068, sy: 0.082, sz: 0.068 });
      }
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.busbarCopper, busbars));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.vrmChoke, chokes));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.vrmDrMOS, drmos));
    group.add(buildInstanced(GEO_CYL_CAP, MAT.capPolymer, caps));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.vrmHeatsink, fins));

    return group;
  }

  // ---------------------------------------------------------------------------
  // Assemble All Independently Explodable Tray Subsystems
  // Allowed IDs ONLY: 'asic', 'pcb', 'backconn', 'flyover', 'coldloop', 'psu', 'chassis'
  // ---------------------------------------------------------------------------
  var parts = [];

  parts.push({
    id: 'chassis',
    obj: buildChassisLower(),
    ex: [0, -1.65, 0]
  });

  parts.push({
    id: 'pcb',
    obj: buildPcb(),
    ex: [0, -0.78, 0]
  });

  parts.push({
    id: 'psu',
    obj: buildPsuFrontVrm(),
    ex: [0, -0.08, 1.15]
  });

  parts.push({
    id: 'psu',
    obj: buildPsuRearBusbar(),
    ex: [0, -0.05, -1.35]
  });

  parts.push({
    id: 'backconn',
    obj: buildBackConnBank(-1),
    ex: [-0.42, 0.12, -1.25]
  });

  parts.push({
    id: 'backconn',
    obj: buildBackConnBank(1),
    ex: [0.42, 0.12, -1.25]
  });

  parts.push({
    id: 'flyover',
    obj: buildFlyoverHarness(-1),
    ex: [-0.36, 0.36, -0.18]
  });

  parts.push({
    id: 'flyover',
    obj: buildFlyoverHarness(1),
    ex: [0.36, 0.36, -0.18]
  });

  parts.push({
    id: 'asic',
    obj: buildAsicAssembly(-1),
    ex: [-0.38, 0.86, 0.12]
  });

  parts.push({
    id: 'asic',
    obj: buildAsicAssembly(1),
    ex: [0.38, 0.86, 0.12]
  });

  parts.push({
    id: 'coldloop',
    obj: buildColdLoop(),
    ex: [0, 1.72, 0]
  });

  parts.push({
    id: 'chassis',
    obj: buildChassisTopLid(),
    ex: [0, 2.50, 0]
  });

  return parts;
};
