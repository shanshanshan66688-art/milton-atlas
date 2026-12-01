window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// NVIDIA GB200 NVL72 1U/1OU Battery Backup Unit & Li-Ion Capacitor Shelf (BBU)
// Procedural Exploded 3D Model (Three.js r128 UMD)

window.GEMINI_MODELS.bbu = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during build to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Tuned to read crisply against both light and dark viewer backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, extra) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (extra) {
      var keys = Object.keys(extra);
      for (var i = 0; i < keys.length; i++) {
        cfg[keys[i]] = extra[keys[i]];
      }
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Structural Chassis & Metals
    chassisSteel: stdMat(0xadb8c4, 0.36, 0.72),
    chassisDark: stdMat(0x6b7786, 0.42, 0.60),
    aluBright: stdMat(0xc4ced8, 0.25, 0.80),
    aluMid: stdMat(0x9aa7b5, 0.32, 0.76),
    lidGlass: stdMat(0xa9c6df, 0.16, 0.12, {
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    }),
    steelFastener: stdMat(0xc8d2dc, 0.22, 0.86),
    nickelStrip: stdMat(0xd0d8e0, 0.19, 0.88),
    brassNut: stdMat(0xd1a854, 0.25, 0.82),

    // Industrial Accents & Latches
    latchBlue: stdMat(0x4689c8, 0.38, 0.20),
    nvAccent: stdMat(0x5ab84a, 0.36, 0.18),
    hvOrange: stdMat(0xdb7338, 0.42, 0.08),
    insulatorRed: stdMat(0xc8544e, 0.44, 0.08),
    kapton: stdMat(0xd6983a, 0.32, 0.15),

    // Cylindrical Li-Ion Cells
    cellWrapA: stdMat(0x3c91a8, 0.34, 0.12),
    cellWrapB: stdMat(0x4ba2b8, 0.34, 0.12),
    cellInsulator: stdMat(0xdde4eb, 0.54, 0.05),
    cellHolder: stdMat(0x525e6e, 0.54, 0.08),

    // Li-Ion Capacitor Bank
    licAlu: stdMat(0xc0cad4, 0.22, 0.84),
    licSleeve: stdMat(0x4f68ab, 0.36, 0.14),
    licCradle: stdMat(0x5c6b7e, 0.48, 0.18),

    // PCBs & Electronic Components
    pcbGreen: stdMat(0x368862, 0.42, 0.08),
    pcbBlue: stdMat(0x3c6898, 0.40, 0.10),
    icPkg: stdMat(0x4e5866, 0.46, 0.12),
    ferrite: stdMat(0x586270, 0.52, 0.22),
    goldPad: stdMat(0xd9ac4e, 0.22, 0.84),
    mlccTan: stdMat(0xb68152, 0.45, 0.10),
    resistorBlue: stdMat(0x507ea8, 0.48, 0.10),
    elecCap: stdMat(0x5b7698, 0.32, 0.38),
    connWhite: stdMat(0xd6dde4, 0.50, 0.05),
    thermalPad: stdMat(0x7faac8, 0.62, 0.04),

    // High-Current Copper Busbars & Blind-Mate Clips
    copperPos: stdMat(0xd5814b, 0.24, 0.85),
    copperNeg: stdMat(0xb76e42, 0.30, 0.80),
    silverClip: stdMat(0xd5dde6, 0.18, 0.90),
    shuntManganin: stdMat(0x8e897a, 0.38, 0.72),

    // Fans & Front Panel
    fanFrame: stdMat(0x566271, 0.48, 0.14),
    fanBlade: stdMat(0x6b7a8c, 0.38, 0.20),
    fanGrille: stdMat(0xbac6d2, 0.24, 0.84),
    handleGrip: stdMat(0x4f5b6a, 0.56, 0.16),
    badgePlate: stdMat(0x4b5868, 0.38, 0.44),

    // Front Status LEDs
    ledGreen: stdMat(0x4ae07c, 0.20, 0.05, { emissive: 0x22c55e, emissiveIntensity: 0.95 }),
    ledCyan: stdMat(0x3ec0f8, 0.20, 0.05, { emissive: 0x0ea5e9, emissiveIntensity: 0.90 }),
    ledAmber: stdMat(0xf5a828, 0.22, 0.05, { emissive: 0xd97706, emissiveIntensity: 0.65 })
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
    var rr = Math.min(r || 0, hw * 0.48, hh * 0.48);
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

  // CW rounded rectangular hole path in shape XY
  function createRoundedHolePath(cx, cy, w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.48, hh * 0.48);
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

  // CW circular polygon hole path in shape XY (deterministic across r128)
  function createCircleHolePath(cx, cy, radius, segs) {
    var n = segs || 24;
    var path = new THREE.Path();
    for (var i = 0; i < n; i++) {
      var a = -(i / n) * Math.PI * 2;
      var px = cx + Math.cos(a) * radius;
      var py = cy + Math.sin(a) * radius;
      if (i === 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    path.closePath();
    return path;
  }

  // Horizontal extruded slab spanning world Y in [yBottom, yBottom + h]
  // Holes use world { cx, cz, w, d, r }
  function createHorizontalSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;
    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR);
    var holes = opts.holes;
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

  // Vertical extruded plate in XY spanning world Z in [zBack, zBack + thickness]
  // Holes use { cx, cy, w, h, r } or { cx, cy, circleR, segs }
  function createVerticalPlateGeometry(w, h, thickness, r, zBack, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && thickness > bevelThickness * 2.1;
    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerH = bevelEnabled ? h - bevelSize * 2 : h;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? thickness - bevelThickness * 2 : thickness;

    var shape = createRoundedRectShape(innerW, innerH, innerR);
    var holes = opts.holes;
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        if (hl.circleR !== undefined) {
          shape.holes.push(createCircleHolePath(hl.cx, hl.cy, hl.circleR, hl.segs || 24));
        } else {
          shape.holes.push(createRoundedHolePath(hl.cx, hl.cy, hl.w, hl.h, hl.r || 0));
        }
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

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCylMesh(rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz }
  function buildInstanced(geo, mat, items) {
    if (!items || items.length === 0) return new THREE.Group();
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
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

  function clampExplode(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) return 0;
    if (u > 1.15) return 1.15;
    return u;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (10.0 units wide, centered at origin)
  // Front = +Z (handle/vents/fans), Rear = -Z (ORv3 48V busbar clip)
  // ---------------------------------------------------------------------------
  var CHASSIS_W = 9.36;    // X: -4.68 .. +4.68
  var FRONT_W = 10.00;     // X: -5.00 .. +5.00 (with rack mounting ears)
  var CHASSIS_H = 1.64;    // Y: -0.82 .. +0.82
  var FLOOR_Y1 = -0.74;    // Interior floor top
  var LID_Y0 = 0.74;       // Interior ceiling / lid underside
  var Z_REAR = -4.80;      // Rear bulkhead outer face
  var Z_FRONT = 4.60;      // Front flange face
  var CHASSIS_D = Z_FRONT - Z_REAR; // 9.40
  var CHASSIS_CZ = (Z_REAR + Z_FRONT) * 0.5; // -0.10

  // Shared Unit Geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_HEX = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_CYL_10 = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_CYL_12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_CYL_16 = new THREE.CylinderGeometry(1, 1, 1, 16);
  var GEO_CYL_OPEN_16 = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true);
  var GEO_CELL_SHOULDER = new THREE.CylinderGeometry(0.172, 0.193, 0.026, 10);

  // ===========================================================================
  // 1A. SHELL PART 1: Bottom & Side 1U Drawer Chassis Tray + Slide Rails
  // ===========================================================================
  function buildShellTray() {
    var group = new THREE.Group();
    group.name = 'BBU_Drawer_Chassis_Tray';

    // Bottom structural floor plate: y = -0.82 .. -0.74
    var floorGeo = createHorizontalSlabGeometry(CHASSIS_W, 0.08, CHASSIS_D, 0.06, -0.82);
    floorGeo.translate(0, 0, CHASSIS_CZ);
    group.add(enableShadows(new THREE.Mesh(floorGeo, MAT.chassisSteel)));

    // Stamped longitudinal floor stiffening beads (underside & interior)
    var floorBeads = [];
    var beadXs = [-3.60, -1.80, 0.0, 1.80, 3.60];
    for (var bi = 0; bi < beadXs.length; bi++) {
      floorBeads.push({ x: beadXs[bi], y: -0.828, z: CHASSIS_CZ, sx: 0.24, sy: 0.018, sz: 8.20 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, floorBeads));

    // Left & Right side walls + upper folded mounting flanges (for top lid screws)
    var wallH = LID_Y0 - (-0.82); // 1.56
    var wallCY = (-0.82 + LID_Y0) * 0.5;
    for (var s = -1; s <= 1; s += 2) {
      // Main side wall
      group.add(makeBoxMesh(0.08, wallH, CHASSIS_D, MAT.chassisSteel, s * (CHASSIS_W * 0.5 - 0.04), wallCY, CHASSIS_CZ));
      // Folded top mounting flange lip
      group.add(makeBoxMesh(0.24, 0.04, CHASSIS_D - 0.12, MAT.aluMid, s * (CHASSIS_W * 0.5 - 0.16), LID_Y0 - 0.02, CHASSIS_CZ));
      // Telescoping rack slide rail C-channel on outer wall
      var railX = s * (CHASSIS_W * 0.5 + 0.04);
      group.add(makeBoxMesh(0.08, 0.44, CHASSIS_D - 0.60, MAT.aluMid, railX, -0.04, CHASSIS_CZ - 0.08));
      group.add(makeBoxMesh(0.05, 0.07, CHASSIS_D - 0.50, MAT.aluBright, railX + s * 0.02, 0.15, CHASSIS_CZ - 0.08));
      group.add(makeBoxMesh(0.05, 0.07, CHASSIS_D - 0.50, MAT.aluBright, railX + s * 0.02, -0.23, CHASSIS_CZ - 0.08));
      group.add(makeBoxMesh(0.03, 0.14, CHASSIS_D - 1.10, MAT.steelFastener, railX + s * 0.04, -0.04, CHASSIS_CZ - 0.08));
    }

    // Slide rail mounting rivets & lid captive PEM nut inserts
    var rivets = [];
    var pemNuts = [];
    var rZs = [-3.80, -2.00, 0.0, 2.00, 3.70];
    for (var ri = 0; ri < rZs.length; ri++) {
      rivets.push({ x: -CHASSIS_W * 0.5 - 0.08, y: -0.04, z: rZs[ri], sx: 0.035, sy: 0.03, sz: 0.035, rz: Math.PI * 0.5 });
      rivets.push({ x:  CHASSIS_W * 0.5 + 0.08, y: -0.04, z: rZs[ri], sx: 0.035, sy: 0.03, sz: 0.035, rz: Math.PI * 0.5 });
    }
    var screwZs = [-3.80, 0.0, 3.80];
    for (var si = 0; si < screwZs.length; si++) {
      pemNuts.push({ x: -4.48, y: LID_Y0 - 0.02, z: screwZs[si], sx: 0.065, sy: 0.045, sz: 0.065 });
      pemNuts.push({ x:  4.48, y: LID_Y0 - 0.02, z: screwZs[si], sx: 0.065, sy: 0.045, sz: 0.065 });
    }
    group.add(buildInstanced(GEO_CYL_10, MAT.steelFastener, rivets));
    group.add(buildInstanced(GEO_CYL_HEX, MAT.brassNut, pemNuts));

    // Rear Bulkhead Wall with real carved central ORv3 connector window & exhaust vent bays
    var rearHoles = [
      { cx: 0.0, cy: 0.0, w: 3.68, h: 1.14, r: 0.05 },      // Central ORv3 + Signal connector cutout
      { cx: -3.26, cy: 0.02, w: 1.96, h: 1.02, r: 0.05 },   // Left rear exhaust vent window
      { cx:  3.26, cy: 0.02, w: 1.96, h: 1.02, r: 0.05 }    // Right rear exhaust vent window
    ];
    var rearGeo = createVerticalPlateGeometry(CHASSIS_W, wallH, 0.08, 0.04, Z_REAR, {
      holes: rearHoles,
      curveSegments: 4
    });
    rearGeo.translate(0, wallCY, 0);
    group.add(enableShadows(new THREE.Mesh(rearGeo, MAT.chassisSteel)));

    // Rear exhaust horizontal louver slats & vertical support bars inside left & right exhaust cutouts
    var rearSlats = [];
    for (var side = -1; side <= 1; side += 2) {
      var ventX = side * 3.26;
      for (var ly = -4; ly <= 4; ly++) {
        rearSlats.push({
          x: ventX,
          y: 0.02 + ly * 0.11,
          z: Z_REAR + 0.04,
          sx: 1.94,
          sy: 0.026,
          sz: 0.05,
          rx: 0.35
        });
      }
      rearSlats.push({ x: ventX - 0.48, y: 0.02, z: Z_REAR + 0.04, sx: 0.03, sy: 1.02, sz: 0.06 });
      rearSlats.push({ x: ventX + 0.48, y: 0.02, z: Z_REAR + 0.04, sx: 0.03, sy: 1.02, sz: 0.06 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, rearSlats));

    // Internal structural zone divider baffles (low height so busbars clear cleanly above)
    var baffles = [
      // Left divider between cells (z >= -1.58) and BMS (z <= -1.86)
      { x: -2.35, y: -0.44, z: -1.72, sx: 4.10, sy: 0.58, sz: 0.05 },
      // Right divider between LiC (z >= -0.25) and DC-DC (z <= -0.58)
      { x:  2.50, y: -0.44, z: -0.42, sx: 3.84, sy: 0.58, sz: 0.05 },
      // Central channel guide curbs flanking the busbar spine
      { x: -0.07, y: -0.56, z:  0.80, sx: 0.04, sy: 0.34, sz: 4.65 },
      { x:  0.52, y: -0.56, z:  1.40, sx: 0.04, sy: 0.34, sz: 3.45 },
      // Front fan bay mounting stop rail on floor
      { x:  0.0,  y: -0.68, z:  3.46, sx: 8.80, sy: 0.10, sz: 0.06 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, baffles));

    return group;
  }

  // ===========================================================================
  // 1B. SHELL PART 2: Top Cover Lid with Semi-Transparent Inspection Window
  // ===========================================================================
  function buildShellLid() {
    var group = new THREE.Group();
    group.name = 'BBU_Top_Cover_Lid';

    // Outer brushed-aluminum sheet-metal lid frame with large viewing cutout
    var winW = 8.12;
    var winD = 7.72;
    var winCZ = -0.18;
    var lidGeo = createHorizontalSlabGeometry(CHASSIS_W + 0.06, 0.07, CHASSIS_D, 0.07, LID_Y0, {
      bevelSize: 0.014,
      bevelThickness: 0.010,
      curveSegments: 5,
      holes: [{ cx: 0, cz: winCZ - CHASSIS_CZ, w: winW, d: winD, r: 0.14 }]
    });
    lidGeo.translate(0, 0, CHASSIS_CZ);
    group.add(enableShadows(new THREE.Mesh(lidGeo, MAT.aluBright)));

    // Semi-transparent smoked polycarbonate inspection window pane
    var glassGeo = createHorizontalSlabGeometry(winW + 0.12, 0.036, winD + 0.12, 0.12, LID_Y0 + 0.018);
    glassGeo.translate(0, 0, winCZ);
    var glassMesh = new THREE.Mesh(glassGeo, MAT.lidGlass);
    glassMesh.receiveShadow = true;
    group.add(glassMesh);

    // Slim aluminum structural stiffening cross-bars over the glass window
    var lidRibs = [
      { x: 0.22, y: LID_Y0 + 0.065, z: winCZ, sx: 0.10, sy: 0.024, sz: winD + 0.08 },
      { x: 0.0,  y: LID_Y0 + 0.065, z: -0.42, sx: winW + 0.08, sy: 0.024, sz: 0.09 },
      // Inner bezel gasket trim framing the window
      { x: 0.0, y: LID_Y0 + 0.068, z: winCZ - winD * 0.5, sx: winW + 0.08, sy: 0.018, sz: 0.07 },
      { x: 0.0, y: LID_Y0 + 0.068, z: winCZ + winD * 0.5, sx: winW + 0.08, sy: 0.018, sz: 0.07 },
      { x: -winW * 0.5, y: LID_Y0 + 0.068, z: winCZ, sx: 0.07, sy: 0.018, sz: winD + 0.08 },
      { x:  winW * 0.5, y: LID_Y0 + 0.068, z: winCZ, sx: 0.07, sy: 0.018, sz: winD + 0.08 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluMid, lidRibs));

    // 6 Knurled captive cover screws along left & right edges
    var capScrews = [];
    var screwCollars = [];
    var screwZs = [-3.80, 0.0, 3.80];
    for (var i = 0; i < screwZs.length; i++) {
      for (var s = -1; s <= 1; s += 2) {
        capScrews.push({ x: s * 4.48, y: LID_Y0 + 0.092, z: screwZs[i], sx: 0.095, sy: 0.052, sz: 0.095 });
        screwCollars.push({ x: s * 4.48, y: LID_Y0 + 0.072, z: screwZs[i], sx: 0.135, sy: 0.014, sz: 0.135 });
      }
    }
    group.add(buildInstanced(GEO_CYL_12, MAT.steelFastener, capScrews));
    group.add(buildInstanced(GEO_CYL_12, MAT.chassisDark, screwCollars));

    // Copper EMI shielding finger-stock along side underside rims
    var emiFingers = [];
    for (var ez = -4.2; ez <= 4.0; ez += 0.55) {
      emiFingers.push({ x: -4.64, y: LID_Y0 - 0.008, z: ez, sx: 0.05, sy: 0.018, sz: 0.16 });
      emiFingers.push({ x:  4.64, y: LID_Y0 - 0.008, z: ez, sx: 0.05, sy: 0.018, sz: 0.16 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, emiFingers));

    // Top-front technical specification & HV caution label badge
    group.add(makeBoxMesh(2.20, 0.016, 0.50, MAT.badgePlate, 2.55, LID_Y0 + 0.074, 4.18));
    group.add(makeBoxMesh(0.42, 0.020, 0.36, MAT.hvOrange, 1.72, LID_Y0 + 0.076, 4.18));
    group.add(makeBoxMesh(1.42, 0.020, 0.06, MAT.nvAccent, 2.84, LID_Y0 + 0.076, 4.04));
    group.add(makeBoxMesh(1.42, 0.018, 0.16, MAT.aluBright, 2.84, LID_Y0 + 0.075, 4.24));

    return group;
  }

  // ===========================================================================
  // 2. CELLS: 90-Cell Cylindrical 21700 Li-Ion Array (15S6P) + Nickel Bus Strips
  // Supports dynamic vertical separation of retainer & nickel strips on explode
  // ===========================================================================
  function buildCellsArray() {
    var group = new THREE.Group();
    group.name = 'Cylindrical_LiIon_Cell_Array';

    var COLS = 9;
    var ROWS = 10;
    var PITCH_X = 0.455;
    var PITCH_Z = 0.455;
    var X0 = -4.08;
    var Z0 = -1.28;
    var CX = X0 + (COLS - 1) * PITCH_X * 0.5; // -2.26
    var CZ = Z0 + (ROWS - 1) * PITCH_Z * 0.5; // +0.7675
    var SPAN_W = (COLS - 1) * PITCH_X + 0.52; // 4.16
    var SPAN_D = (ROWS - 1) * PITCH_Z + 0.52; // 4.615

    // Bottom silicone thermal interface pad resting on chassis floor
    group.add(makeBoxMesh(SPAN_W - 0.12, 0.024, SPAN_D - 0.12, MAT.thermalPad, CX, -0.715, CZ));

    // Lower negative nickel collector ribbons (visible from underside)
    var botStrips = [];
    for (var rz = 0; rz < ROWS; rz++) {
      botStrips.push({
        x: CX,
        y: -0.688,
        z: Z0 + rz * PITCH_Z,
        sx: (COLS - 1) * PITCH_X + 0.24,
        sy: 0.016,
        sz: 0.18
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.nickelStrip, botStrips));

    // Lower molded cell-holder honeycomb retainer frame
    var lowerFrame = [];
    // Outer frame rails
    lowerFrame.push({ x: CX, y: -0.54, z: CZ - SPAN_D * 0.5, sx: SPAN_W + 0.08, sy: 0.20, sz: 0.07 });
    lowerFrame.push({ x: CX, y: -0.54, z: CZ + SPAN_D * 0.5, sx: SPAN_W + 0.08, sy: 0.20, sz: 0.07 });
    lowerFrame.push({ x: CX - SPAN_W * 0.5, y: -0.54, z: CZ, sx: 0.07, sy: 0.20, sz: SPAN_D });
    lowerFrame.push({ x: CX + SPAN_W * 0.5, y: -0.54, z: CZ, sx: 0.07, sy: 0.20, sz: SPAN_D });
    // Inter-cell lattice walls
    var ix, iz;
    for (ix = 0; ix < COLS - 1; ix++) {
      lowerFrame.push({
        x: X0 + (ix + 0.5) * PITCH_X,
        y: -0.54,
        z: CZ,
        sx: 0.042,
        sy: 0.18,
        sz: SPAN_D - 0.08
      });
    }
    for (iz = 0; iz < ROWS - 1; iz++) {
      lowerFrame.push({
        x: CX,
        y: -0.54,
        z: Z0 + (iz + 0.5) * PITCH_Z,
        sx: SPAN_W - 0.08,
        sy: 0.18,
        sz: 0.042
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cellHolder, lowerFrame));

    // 90 Cylindrical 21700-class Li-Ion Cells: sleeve, shoulder, white ring, pos button, neg cap
    var sleevesA = [];
    var sleevesB = [];
    var shoulders = [];
    var rings = [];
    var posCaps = [];
    var negCaps = [];

    for (ix = 0; ix < COLS; ix++) {
      var cx = X0 + ix * PITCH_X;
      for (iz = 0; iz < ROWS; iz++) {
        var cz = Z0 + iz * PITCH_Z;
        // Alternate series-row sleeve shade slightly for crisp visual grouping
        var targetSleeves = (iz % 2 === 0) ? sleevesA : sleevesB;
        targetSleeves.push({ x: cx, y: -0.09, z: cz, sx: 0.194, sy: 1.10, sz: 0.194 });
        shoulders.push({ x: cx, y: 0.473, z: cz, sx: 1, sy: 1, sz: 1 });
        rings.push({ x: cx, y: 0.494, z: cz, sx: 0.162, sy: 0.018, sz: 0.162 });
        posCaps.push({ x: cx, y: 0.522, z: cz, sx: 0.084, sy: 0.042, sz: 0.084 });
        negCaps.push({ x: cx, y: -0.654, z: cz, sx: 0.172, sy: 0.024, sz: 0.172 });
      }
    }
    group.add(buildInstanced(GEO_CYL_12, MAT.cellWrapA, sleevesA));
    group.add(buildInstanced(GEO_CYL_12, MAT.cellWrapB, sleevesB));
    group.add(buildInstanced(GEO_CELL_SHOULDER, MAT.steelFastener, shoulders));
    group.add(buildInstanced(GEO_CYL_10, MAT.cellInsulator, rings));
    group.add(buildInstanced(GEO_CYL_10, MAT.steelFastener, posCaps));
    group.add(buildInstanced(GEO_CYL_10, MAT.steelFastener, negCaps));

    // Pack main output terminal blocks mounted on right side facing central busbar spine
    // Positive pack output lug (front-right of cell pack, z = +2.20)
    group.add(makeBoxMesh(0.24, 0.24, 0.44, MAT.insulatorRed, -0.26, 0.30, 2.20));
    group.add(makeBoxMesh(0.26, 0.06, 0.34, MAT.copperPos, -0.26, 0.45, 2.20));
    group.add(makeCylMesh(0.055, 0.055, 0.14, 8, MAT.brassNut, -0.26, 0.52, 2.20));
    // Negative pack output lug (rear-right of cell pack, z = -1.25)
    group.add(makeBoxMesh(0.24, 0.18, 0.44, MAT.cellHolder, -0.26, 0.16, -1.25));
    group.add(makeBoxMesh(0.26, 0.06, 0.34, MAT.copperNeg, -0.26, 0.28, -1.25));
    group.add(makeCylMesh(0.055, 0.055, 0.14, 8, MAT.brassNut, -0.26, 0.35, -1.25));

    // Rear voltage-sense / NTC balance harness connector facing BMS
    group.add(makeBoxMesh(0.96, 0.18, 0.16, MAT.connWhite, CX, 0.36, -1.52));
    var sensePins = [];
    for (var sp = -5; sp <= 5; sp++) {
      sensePins.push({ x: CX + sp * 0.076, y: 0.36, z: -1.60, sx: 0.022, sy: 0.022, sz: 0.08 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldPad, sensePins));

    // --- Upper Molded Cell Retainer Frame (lifts slightly during explode) ---
    var upperRetainerGroup = new THREE.Group();
    var upperFrame = [];
    upperFrame.push({ x: CX, y: 0.36, z: CZ - SPAN_D * 0.5, sx: SPAN_W + 0.08, sy: 0.18, sz: 0.07 });
    upperFrame.push({ x: CX, y: 0.36, z: CZ + SPAN_D * 0.5, sx: SPAN_W + 0.08, sy: 0.18, sz: 0.07 });
    upperFrame.push({ x: CX - SPAN_W * 0.5, y: 0.36, z: CZ, sx: 0.07, sy: 0.18, sz: SPAN_D });
    upperFrame.push({ x: CX + SPAN_W * 0.5, y: 0.36, z: CZ, sx: 0.07, sy: 0.18, sz: SPAN_D });
    for (ix = 0; ix < COLS - 1; ix++) {
      upperFrame.push({
        x: X0 + (ix + 0.5) * PITCH_X,
        y: 0.36,
        z: CZ,
        sx: 0.042,
        sy: 0.16,
        sz: SPAN_D - 0.08
      });
    }
    for (iz = 0; iz < ROWS - 1; iz++) {
      upperFrame.push({
        x: CX,
        y: 0.36,
        z: Z0 + (iz + 0.5) * PITCH_Z,
        sx: SPAN_W - 0.08,
        sy: 0.16,
        sz: 0.042
      });
    }
    upperRetainerGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.cellHolder, upperFrame));
    // 4 Corner brass tie-rod collars
    var tieCollars = [
      { x: CX - SPAN_W * 0.47, y: 0.46, z: CZ - SPAN_D * 0.47, sx: 0.07, sy: 0.04, sz: 0.07 },
      { x: CX + SPAN_W * 0.47, y: 0.46, z: CZ - SPAN_D * 0.47, sx: 0.07, sy: 0.04, sz: 0.07 },
      { x: CX - SPAN_W * 0.47, y: 0.46, z: CZ + SPAN_D * 0.47, sx: 0.07, sy: 0.04, sz: 0.07 },
      { x: CX + SPAN_W * 0.47, y: 0.46, z: CZ + SPAN_D * 0.47, sx: 0.07, sy: 0.04, sz: 0.07 }
    ];
    upperRetainerGroup.add(buildInstanced(GEO_CYL_HEX, MAT.brassNut, tieCollars));
    group.add(upperRetainerGroup);

    // --- Top Stamped Nickel Interconnect Strips + Spot-Weld Dimples (lifts on explode) ---
    var nickelGroup = new THREE.Group();
    var strips = [];
    var weldDots = [];
    var kaptonTabs = [];

    for (iz = 0; iz < ROWS; iz++) {
      var rowZ = Z0 + iz * PITCH_Z;
      // Primary horizontal stamped nickel collector strip across all 9 cells in row
      strips.push({
        x: CX,
        y: 0.556,
        z: rowZ,
        sx: (COLS - 1) * PITCH_X + 0.18,
        sy: 0.018,
        sz: 0.135
      });

      // Individual transverse weld tabs & paired spot-weld dots on every cell positive cap
      for (ix = 0; ix < COLS; ix++) {
        var cellX = X0 + ix * PITCH_X;
        strips.push({ x: cellX, y: 0.552, z: rowZ, sx: 0.14, sy: 0.014, sz: 0.21 });
        weldDots.push({ x: cellX - 0.032, y: 0.568, z: rowZ, sx: 0.020, sy: 0.010, sz: 0.020 });
        weldDots.push({ x: cellX + 0.032, y: 0.568, z: rowZ, sx: 0.020, sy: 0.010, sz: 0.020 });
      }

      // Serpentine series bridge linking row iz to row iz + 1 on alternating ends
      if (iz < ROWS - 1) {
        var bridgeSide = (iz % 2 === 0) ? 1 : -1;
        var bridgeX = CX + bridgeSide * ((COLS - 1) * PITCH_X * 0.5 + 0.12);
        strips.push({
          x: bridgeX,
          y: 0.556,
          z: rowZ + PITCH_Z * 0.5,
          sx: 0.15,
          sy: 0.018,
          sz: PITCH_Z + 0.12
        });
      }
    }

    // Amber Kapton insulating carrier strips along left & right edges + top sense flex ribbon
    kaptonTabs.push({ x: CX - SPAN_W * 0.48, y: 0.540, z: CZ, sx: 0.12, sy: 0.012, sz: SPAN_D - 0.16 });
    kaptonTabs.push({ x: CX + SPAN_W * 0.48, y: 0.540, z: CZ, sx: 0.12, sy: 0.012, sz: SPAN_D - 0.16 });
    kaptonTabs.push({ x: CX, y: 0.574, z: CZ - 0.20, sx: 0.34, sy: 0.010, sz: SPAN_D - 0.45 });

    nickelGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.nickelStrip, strips));
    nickelGroup.add(buildInstanced(GEO_CYL_HEX, MAT.aluMid, weldDots));
    nickelGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.kapton, kaptonTabs));
    group.add(nickelGroup);

    // Zero-allocation explode hook: reveals cell top caps, white rings & retainer beneath nickel bus
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      upperRetainerGroup.position.y = 0.22 * u;
      nickelGroup.position.y = 0.48 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3. LIC: 25-Can High-Power Lithium-Ion Capacitor (LiC) Peak-Shaving Bank
  // Supports dynamic vertical separation of top copper collector straps on explode
  // ===========================================================================
  function buildLicBank() {
    var group = new THREE.Group();
    group.name = 'LiIon_Capacitor_Bank';

    var COLS = 5;
    var ROWS = 5;
    var PITCH_X = 0.70;
    var PITCH_Z = 0.65;
    var X0 = 1.11;
    var Z0 = 0.15;
    var CX = X0 + (COLS - 1) * PITCH_X * 0.5; // +2.51
    var CZ = Z0 + (ROWS - 1) * PITCH_Z * 0.5; // +1.45
    var FRAME_W = 3.66;
    var FRAME_D = 3.38;

    // Aluminum base thermal transfer plate + clamping cradle frame
    group.add(makeBoxMesh(FRAME_W, 0.06, FRAME_D, MAT.aluMid, CX, -0.68, CZ));

    var cradleParts = [
      // Lower & upper perimeter clamping bars
      { x: CX, y: -0.52, z: CZ - FRAME_D * 0.5 + 0.05, sx: FRAME_W, sy: 0.18, sz: 0.09 },
      { x: CX, y: -0.52, z: CZ + FRAME_D * 0.5 - 0.05, sx: FRAME_W, sy: 0.18, sz: 0.09 },
      { x: CX - FRAME_W * 0.5 + 0.05, y: -0.52, z: CZ, sx: 0.09, sy: 0.18, sz: FRAME_D },
      { x: CX + FRAME_W * 0.5 - 0.05, y: -0.52, z: CZ, sx: 0.09, sy: 0.18, sz: FRAME_D },
      { x: CX, y:  0.28, z: CZ - FRAME_D * 0.5 + 0.05, sx: FRAME_W, sy: 0.14, sz: 0.08 },
      { x: CX, y:  0.28, z: CZ + FRAME_D * 0.5 - 0.05, sx: FRAME_W, sy: 0.14, sz: 0.08 },
      { x: CX - FRAME_W * 0.5 + 0.05, y:  0.28, z: CZ, sx: 0.08, sy: 0.14, sz: FRAME_D },
      { x: CX + FRAME_W * 0.5 - 0.05, y:  0.28, z: CZ, sx: 0.08, sy: 0.14, sz: FRAME_D }
    ];
    // Internal X/Z damping separator bars between capacitor rows/columns
    var ix, iz;
    for (ix = 0; ix < COLS - 1; ix++) {
      cradleParts.push({ x: X0 + (ix + 0.5) * PITCH_X, y: -0.12, z: CZ, sx: 0.05, sy: 0.88, sz: FRAME_D - 0.16 });
    }
    for (iz = 0; iz < ROWS - 1; iz++) {
      cradleParts.push({ x: CX, y: -0.12, z: Z0 + (iz + 0.5) * PITCH_Z, sx: FRAME_W - 0.16, sy: 0.88, sz: 0.05 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.licCradle, cradleParts));

    // 4 Corner steel tie-rods clamping top & bottom cradle frames
    var tieRods = [
      { x: CX - FRAME_W * 0.47, y: -0.10, z: CZ - FRAME_D * 0.47, sx: 0.045, sy: 1.16, sz: 0.045 },
      { x: CX + FRAME_W * 0.47, y: -0.10, z: CZ - FRAME_D * 0.47, sx: 0.045, sy: 1.16, sz: 0.045 },
      { x: CX - FRAME_W * 0.47, y: -0.10, z: CZ + FRAME_D * 0.47, sx: 0.045, sy: 1.16, sz: 0.045 },
      { x: CX + FRAME_W * 0.47, y: -0.10, z: CZ + FRAME_D * 0.47, sx: 0.045, sy: 1.16, sz: 0.045 }
    ];
    group.add(buildInstanced(GEO_CYL_10, MAT.steelFastener, tieRods));

    // 25 Large Cylindrical Li-Ion Capacitor Cans
    var cans = [];
    var sleeves = [];
    var ventRims = [];
    var ventCross = [];
    var studs = [];
    var posCollars = [];

    for (ix = 0; ix < COLS; ix++) {
      var cx = X0 + ix * PITCH_X;
      for (iz = 0; iz < ROWS; iz++) {
        var cz = Z0 + iz * PITCH_Z;
        // Raw brushed aluminum can body
        cans.push({ x: cx, y: -0.07, z: cz, sx: 0.278, sy: 1.14, sz: 0.278 });
        // Cobalt-indigo radial shrink jacket leaving bright top & bottom metallic lips
        sleeves.push({ x: cx, y: -0.08, z: cz, sx: 0.285, sy: 0.88, sz: 0.285 });
        // Top rolled rim collar
        ventRims.push({ x: cx, y: 0.506, z: cz, sx: 0.245, sy: 0.018, sz: 0.245 });
        // Embossed X-score pressure relief vent on top dome
        ventCross.push({ x: cx, y: 0.517, z: cz, sx: 0.14, sy: 0.008, sz: 0.016, ry: Math.PI * 0.25 });
        ventCross.push({ x: cx, y: 0.517, z: cz, sx: 0.14, sy: 0.008, sz: 0.016, ry: -Math.PI * 0.25 });
        // Twin M4 threaded terminal posts per capacitor
        studs.push({ x: cx - 0.11, y: 0.545, z: cz, sx: 0.038, sy: 0.09, sz: 0.038 });
        studs.push({ x: cx + 0.11, y: 0.545, z: cz, sx: 0.038, sy: 0.09, sz: 0.038 });
        // Red positive terminal insulating collar
        posCollars.push({ x: cx - 0.11, y: 0.518, z: cz, sx: 0.062, sy: 0.018, sz: 0.062 });
      }
    }
    group.add(buildInstanced(GEO_CYL_16, MAT.licAlu, cans));
    group.add(buildInstanced(GEO_CYL_OPEN_16, MAT.licSleeve, sleeves));
    group.add(buildInstanced(GEO_CYL_16, MAT.aluBright, ventRims));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, ventCross));
    group.add(buildInstanced(GEO_CYL_HEX, MAT.brassNut, studs));
    group.add(buildInstanced(GEO_CYL_10, MAT.insulatorRed, posCollars));

    // Left-side main LiC bank output terminal lugs facing central busbar spine
    // Positive lug at z = +2.10
    group.add(makeBoxMesh(0.24, 0.24, 0.42, MAT.insulatorRed, 0.76, 0.30, 2.10));
    group.add(makeBoxMesh(0.28, 0.06, 0.34, MAT.copperPos, 0.76, 0.45, 2.10));
    group.add(makeCylMesh(0.055, 0.055, 0.14, 8, MAT.brassNut, 0.76, 0.52, 2.10));
    // Negative lug at z = +0.10
    group.add(makeBoxMesh(0.24, 0.18, 0.42, MAT.licCradle, 0.76, 0.16, 0.10));
    group.add(makeBoxMesh(0.28, 0.06, 0.34, MAT.copperNeg, 0.76, 0.28, 0.10));
    group.add(makeCylMesh(0.055, 0.055, 0.14, 8, MAT.brassNut, 0.76, 0.35, 0.10));

    // Active LiC Balancing Daughter-Board Strip along rear face of LiC bank
    group.add(makeBoxMesh(3.20, 0.22, 0.05, MAT.pcbGreen, CX, 0.18, -0.21));
    var balChips = [];
    for (var bc = 0; bc < 5; bc++) {
      balChips.push({ x: X0 + bc * PITCH_X, y: 0.18, z: -0.245, sx: 0.18, sy: 0.12, sz: 0.03 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPkg, balChips));

    // --- Top Heavy Copper Shunt Collector Busbars + Hex Nuts (lifts on explode) ---
    var topBusGroup = new THREE.Group();
    var busPosBars = [];
    var busNegBars = [];
    var hexNuts = [];

    for (iz = 0; iz < ROWS; iz++) {
      var rZ = Z0 + iz * PITCH_Z;
      // Series inter-can copper jumper straps along X
      for (ix = 0; ix < COLS - 1; ix++) {
        var xA = X0 + ix * PITCH_X + 0.11;
        var xB = X0 + (ix + 1) * PITCH_X - 0.11;
        var midX = (xA + xB) * 0.5;
        var barList = (iz % 2 === 0) ? busPosBars : busNegBars;
        barList.push({ x: midX, y: 0.562, z: rZ, sx: (xB - xA) + 0.12, sy: 0.026, sz: 0.14 });
      }
      // Serpentine row-to-row heavy copper U-bridge
      if (iz < ROWS - 1) {
        var endX = (iz % 2 === 0) ? (X0 + (COLS - 1) * PITCH_X + 0.11) : (X0 - 0.11);
        busPosBars.push({ x: endX, y: 0.562, z: rZ + PITCH_Z * 0.5, sx: 0.16, sy: 0.028, sz: PITCH_Z + 0.12 });
      }
      // Clamping hex nuts on all 50 terminal studs
      for (ix = 0; ix < COLS; ix++) {
        var cX = X0 + ix * PITCH_X;
        hexNuts.push({ x: cX - 0.11, y: 0.588, z: rZ, sx: 0.062, sy: 0.034, sz: 0.062 });
        hexNuts.push({ x: cX + 0.11, y: 0.588, z: rZ, sx: 0.062, sy: 0.034, sz: 0.062 });
      }
    }

    topBusGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, busPosBars));
    topBusGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.copperNeg, busNegBars));
    topBusGroup.add(buildInstanced(GEO_CYL_HEX, MAT.steelFastener, hexNuts));
    group.add(topBusGroup);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      topBusGroup.position.y = 0.42 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. BMS: Multi-Layer Battery Management System PCB + Protection Stage
  // ===========================================================================
  function buildBmsBoard() {
    var group = new THREE.Group();
    group.name = 'Battery_Management_System_PCB';

    var CX = -2.35;
    var CZ = -3.18;
    var PCB_W = 4.04;
    var PCB_D = 2.60;
    var PCB_Y0 = -0.44;
    var PCB_Y1 = -0.36;

    // 6 Brass hexagonal mounting standoffs + pan-head top screws
    var standoffs = [];
    var screws = [];
    var soXs = [CX - 1.82, CX, CX + 1.82];
    var soZs = [CZ - 1.12, CZ + 1.12];
    for (var sx = 0; sx < soXs.length; sx++) {
      for (var sz = 0; sz < soZs.length; sz++) {
        standoffs.push({ x: soXs[sx], y: -0.58, z: soZs[sz], sx: 0.085, sy: 0.28, sz: 0.085 });
        screws.push({ x: soXs[sx], y: PCB_Y1 + 0.022, z: soZs[sz], sx: 0.075, sy: 0.036, sz: 0.075 });
      }
    }
    group.add(buildInstanced(GEO_CYL_HEX, MAT.brassNut, standoffs));
    group.add(buildInstanced(GEO_CYL_10, MAT.steelFastener, screws));

    // Multi-layer emerald solder-mask PCB with exposed copper inner-plane band
    var pcbGeo = createHorizontalSlabGeometry(PCB_W, 0.08, PCB_D, 0.08, PCB_Y0, {
      bevelSize: 0.008,
      bevelThickness: 0.006
    });
    pcbGeo.translate(CX, 0, CZ);
    group.add(enableShadows(new THREE.Mesh(pcbGeo, MAT.pcbGreen)));

    // Exposed copper edge laminate band
    var edgeCuGeo = createHorizontalSlabGeometry(PCB_W + 0.006, 0.014, PCB_D + 0.006, 0.08, PCB_Y0 + 0.033);
    edgeCuGeo.translate(CX, 0, CZ);
    group.add(enableShadows(new THREE.Mesh(edgeCuGeo, MAT.copperPos)));

    // Top surface gold routing traces & isolation barrier line
    var traces = [];
    for (var ti = 0; ti < 10; ti++) {
      traces.push({ x: -3.70 + ti * 0.24, y: PCB_Y1 + 0.004, z: -2.42, sx: 0.028, sy: 0.006, sz: 0.92 });
    }
    traces.push({ x: -2.35, y: PCB_Y1 + 0.004, z: -3.12, sx: 3.40, sy: 0.006, sz: 0.032 });
    traces.push({ x: -2.35, y: PCB_Y1 + 0.004, z: -3.28, sx: 3.40, sy: 0.006, sz: 0.032 });
    traces.push({ x: -1.15, y: PCB_Y1 + 0.004, z: -2.65, sx: 0.95, sy: 0.008, sz: 0.14 });
    traces.push({ x: -1.15, y: PCB_Y1 + 0.004, z: -3.02, sx: 0.95, sy: 0.008, sz: 0.14 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldPad, traces));

    // White galvanic isolation boundary silkscreen line before rear telemetry zone
    group.add(makeBoxMesh(2.50, 0.008, 0.038, MAT.connWhite, -2.95, PCB_Y1 + 0.004, -3.72));

    // --- Main Safety ARM MCU + 3 Multi-Channel Battery AFE Monitor ICs ---
    var icBodies = [
      // Main ARM Safety MCU (QFP)
      { x: -3.45, y: PCB_Y1 + 0.038, z: -3.24, sx: 0.46, sy: 0.072, sz: 0.46 },
      // 3 x 16-Channel Cell-Monitoring AFE ICs
      { x: -3.55, y: PCB_Y1 + 0.034, z: -2.56, sx: 0.44, sy: 0.064, sz: 0.30 },
      { x: -2.65, y: PCB_Y1 + 0.034, z: -2.56, sx: 0.44, sy: 0.064, sz: 0.30 },
      { x: -1.75, y: PCB_Y1 + 0.034, z: -2.56, sx: 0.44, sy: 0.064, sz: 0.30 },
      // Secondary CAN/PMBus controller + EEPROM
      { x: -2.40, y: PCB_Y1 + 0.032, z: -3.32, sx: 0.34, sy: 0.060, sz: 0.34 },
      // 3 x Galvanic Isolation Transformers / Opto-Isolators across isolation barrier
      { x: -3.65, y: PCB_Y1 + 0.065, z: -3.76, sx: 0.28, sy: 0.125, sz: 0.22 },
      { x: -3.15, y: PCB_Y1 + 0.065, z: -3.76, sx: 0.28, sy: 0.125, sz: 0.22 },
      { x: -2.65, y: PCB_Y1 + 0.065, z: -3.76, sx: 0.28, sy: 0.125, sz: 0.22 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPkg, icBodies));

    // Silver gull-wing IC lead frames around MCU and AFE chips
    var icLeads = [];
    for (var p = -3; p <= 3; p++) {
      // MCU 4 sides
      icLeads.push({ x: -3.45 + p * 0.056, y: PCB_Y1 + 0.015, z: -3.24 - 0.255, sx: 0.022, sy: 0.024, sz: 0.06 });
      icLeads.push({ x: -3.45 + p * 0.056, y: PCB_Y1 + 0.015, z: -3.24 + 0.255, sx: 0.022, sy: 0.024, sz: 0.06 });
      icLeads.push({ x: -3.45 - 0.255, y: PCB_Y1 + 0.015, z: -3.24 + p * 0.056, sx: 0.06, sy: 0.024, sz: 0.022 });
      icLeads.push({ x: -3.45 + 0.255, y: PCB_Y1 + 0.015, z: -3.24 + p * 0.056, sx: 0.06, sy: 0.024, sz: 0.022 });
    }
    var afeXs = [-3.55, -2.65, -1.75];
    for (var ai = 0; ai < afeXs.length; ai++) {
      for (var ap = -3; ap <= 3; ap++) {
        icLeads.push({ x: afeXs[ai] + ap * 0.054, y: PCB_Y1 + 0.014, z: -2.56 - 0.175, sx: 0.020, sy: 0.022, sz: 0.055 });
        icLeads.push({ x: afeXs[ai] + ap * 0.054, y: PCB_Y1 + 0.014, z: -2.56 + 0.175, sx: 0.020, sy: 0.022, sz: 0.055 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelFastener, icLeads));

    // --- 2 Rows x 14 Precision Cell-Balancing Power Resistors ---
    var balRes = [];
    var smdCaps = [];
    var endCaps = [];
    for (var ri = 0; ri < 14; ri++) {
      var rx = -3.92 + ri * 0.185;
      for (var row = 0; row < 2; row++) {
        var rz = -2.18 - row * 0.14;
        balRes.push({ x: rx, y: PCB_Y1 + 0.026, z: rz, sx: 0.10, sy: 0.046, sz: 0.072 });
        endCaps.push({ x: rx - 0.058, y: PCB_Y1 + 0.026, z: rz, sx: 0.024, sy: 0.048, sz: 0.076 });
        endCaps.push({ x: rx + 0.058, y: PCB_Y1 + 0.026, z: rz, sx: 0.024, sy: 0.048, sz: 0.076 });
      }
    }
    // SMD decoupling MLCCs scattered along AFE & MCU rails
    for (var ci = 0; ci < 18; ci++) {
      var mx = -3.90 + ci * 0.16;
      var mz = (ci % 2 === 0) ? -2.90 : -3.56;
      smdCaps.push({ x: mx, y: PCB_Y1 + 0.022, z: mz, sx: 0.072, sy: 0.038, sz: 0.048 });
      endCaps.push({ x: mx - 0.042, y: PCB_Y1 + 0.022, z: mz, sx: 0.018, sy: 0.040, sz: 0.052 });
      endCaps.push({ x: mx + 0.042, y: PCB_Y1 + 0.022, z: mz, sx: 0.018, sy: 0.040, sz: 0.052 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.resistorBlue, balRes));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccTan, smdCaps));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelFastener, endCaps));

    // --- 4 Front JST/Molex Balance & NTC Headers + Rear Telemetry Header ---
    var headers = [
      { x: -3.65, y: PCB_Y1 + 0.095, z: -1.97, sx: 0.62, sy: 0.18, sz: 0.16 },
      { x: -2.85, y: PCB_Y1 + 0.095, z: -1.97, sx: 0.62, sy: 0.18, sz: 0.16 },
      { x: -2.05, y: PCB_Y1 + 0.095, z: -1.97, sx: 0.62, sy: 0.18, sz: 0.16 },
      { x: -1.35, y: PCB_Y1 + 0.095, z: -1.97, sx: 0.44, sy: 0.18, sz: 0.16 },
      // Rear isolated telemetry header facing rear signal connector
      { x: -3.05, y: PCB_Y1 + 0.105, z: -4.32, sx: 0.98, sy: 0.20, sz: 0.20 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.connWhite, headers));

    var hdrPins = [];
    for (var hp = 0; hp < 18; hp++) {
      hdrPins.push({ x: -3.88 + hp * 0.16, y: PCB_Y1 + 0.11, z: -1.90, sx: 0.022, sy: 0.022, sz: 0.08 });
    }
    for (var rp = -5; rp <= 5; rp++) {
      hdrPins.push({ x: -3.05 + rp * 0.075, y: PCB_Y1 + 0.11, z: -4.42, sx: 0.022, sy: 0.022, sz: 0.09 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldPad, hdrPins));

    // --- High-Current Protection & Pre-Charge Stage (Right side of BMS) ---
    // 2 Heavy-duty sealed DC safety/precharge relays
    group.add(makeBoxMesh(0.46, 0.44, 0.44, MAT.icPkg, -1.04, PCB_Y1 + 0.22, -3.96));
    group.add(makeBoxMesh(0.46, 0.44, 0.44, MAT.icPkg, -1.04, PCB_Y1 + 0.22, -3.40));
    group.add(makeBoxMesh(0.36, 0.02, 0.26, MAT.hvOrange, -1.04, PCB_Y1 + 0.445, -3.96));
    group.add(makeBoxMesh(0.36, 0.02, 0.26, MAT.hvOrange, -1.04, PCB_Y1 + 0.445, -3.40));

    // Back-to-back Protection MOSFET Bank with miniature extruded finned copper-alu heat spreader
    var protFets = [];
    for (var fi = 0; fi < 5; fi++) {
      protFets.push({ x: -0.96, y: PCB_Y1 + 0.036, z: -2.92 + fi * 0.18, sx: 0.24, sy: 0.068, sz: 0.14 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPkg, protFets));
    // Miniature finned spreader over protection MOSFETs
    group.add(makeBoxMesh(0.30, 0.06, 0.96, MAT.aluBright, -0.96, PCB_Y1 + 0.10, -2.56));
    var miniFins = [];
    for (var mf = -2; mf <= 2; mf++) {
      miniFins.push({ x: -0.96 + mf * 0.06, y: PCB_Y1 + 0.22, z: -2.56, sx: 0.022, sy: 0.19, sz: 0.94 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluBright, miniFins));

    // Heavy copper BMS bus-tap landing pads (mating with busbar taps at z = -2.35 and -2.95)
    group.add(makeBoxMesh(0.28, 0.56, 0.30, MAT.copperPos, -0.58, PCB_Y1 + 0.28, -2.35));
    group.add(makeCylMesh(0.048, 0.048, 0.12, 8, MAT.brassNut, -0.58, PCB_Y1 + 0.60, -2.35));
    group.add(makeBoxMesh(0.28, 0.56, 0.30, MAT.copperNeg, -0.58, PCB_Y1 + 0.28, -2.95));
    group.add(makeCylMesh(0.048, 0.048, 0.12, 8, MAT.brassNut, -0.58, PCB_Y1 + 0.60, -2.95));

    // 4 Small SMD Aluminum Electrolytic Caps near power regulation section
    var bmsCaps = [
      { x: -1.78, y: PCB_Y1 + 0.14, z: -3.98, sx: 0.11, sy: 0.26, sz: 0.11 },
      { x: -1.78, y: PCB_Y1 + 0.14, z: -3.66, sx: 0.11, sy: 0.26, sz: 0.11 },
      { x: -2.14, y: PCB_Y1 + 0.14, z: -4.08, sx: 0.11, sy: 0.26, sz: 0.11 },
      { x: -2.14, y: PCB_Y1 + 0.14, z: -3.76, sx: 0.11, sy: 0.26, sz: 0.11 }
    ];
    group.add(buildInstanced(GEO_CYL_12, MAT.licAlu, bmsCaps));

    return group;
  }

  // ===========================================================================
  // 5. DCDC: Bidirectional 48V DC-DC Converter Module + Finned Heatsink
  // Supports lifting heatsink & thermal pad during explode to reveal SiC MOSFETs
  // ===========================================================================
  function buildDcDcModule() {
    var group = new THREE.Group();
    group.name = 'Bidirectional_48V_DCDC_Converter';

    var CX = 2.48;
    var CZ = -2.54;
    var PCB_W = 3.74;
    var PCB_D = 3.84;
    var PCB_Y0 = -0.60;
    var PCB_Y1 = -0.50;

    // Aluminum structural thermal carrier baseplate resting on floor
    var baseGeo = createHorizontalSlabGeometry(PCB_W + 0.08, 0.07, PCB_D + 0.08, 0.06, -0.72);
    baseGeo.translate(CX, 0, CZ);
    group.add(enableShadows(new THREE.Mesh(baseGeo, MAT.aluMid)));

    // Heavy-copper cobalt-blue 6-layer Power PCB
    var pcbGeo = createHorizontalSlabGeometry(PCB_W, 0.10, PCB_D, 0.06, PCB_Y0, {
      bevelSize: 0.008,
      bevelThickness: 0.006
    });
    pcbGeo.translate(CX, 0, CZ);
    group.add(enableShadows(new THREE.Mesh(pcbGeo, MAT.pcbBlue)));

    // Visible heavy-copper internal power plane bands on PCB edge
    var cuBand1 = createHorizontalSlabGeometry(PCB_W + 0.008, 0.018, PCB_D + 0.008, 0.06, PCB_Y0 + 0.025);
    cuBand1.translate(CX, 0, CZ);
    group.add(enableShadows(new THREE.Mesh(cuBand1, MAT.copperPos)));
    var cuBand2 = createHorizontalSlabGeometry(PCB_W + 0.008, 0.018, PCB_D + 0.008, 0.06, PCB_Y0 + 0.060);
    cuBand2.translate(CX, 0, CZ);
    group.add(enableShadows(new THREE.Mesh(cuBand2, MAT.copperPos)));

    // Heavy copper power-pour bus tracks on top of DC-DC PCB
    var pours = [
      { x: 1.55, y: PCB_Y1 + 0.006, z: -2.42, sx: 0.96, sy: 0.010, sz: 3.10 },
      { x: 2.78, y: PCB_Y1 + 0.006, z: -2.42, sx: 0.96, sy: 0.010, sz: 3.10 },
      { x: 3.84, y: PCB_Y1 + 0.006, z: -2.60, sx: 0.72, sy: 0.010, sz: 3.10 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, pours));

    // --- 2 High-Frequency Planar Power Transformers (x = +1.66, z = -1.65 & -3.15) ---
    var xfmrZs = [-1.65, -3.15];
    for (var xi = 0; xi < xfmrZs.length; xi++) {
      var xz = xfmrZs[xi];
      // Lower & upper ferrite E-core halves
      group.add(makeBoxMesh(0.84, 0.14, 0.88, MAT.ferrite, 1.66, PCB_Y1 + 0.07, xz));
      group.add(makeBoxMesh(0.84, 0.14, 0.88, MAT.ferrite, 1.66, PCB_Y1 + 0.56, xz));
      // Ferrite outer legs & center core post
      group.add(makeBoxMesh(0.18, 0.36, 0.84, MAT.ferrite, 1.66 - 0.33, PCB_Y1 + 0.315, xz));
      group.add(makeBoxMesh(0.18, 0.36, 0.84, MAT.ferrite, 1.66 + 0.33, PCB_Y1 + 0.315, xz));
      group.add(makeCylMesh(0.15, 0.15, 0.36, 12, MAT.ferrite, 1.66, PCB_Y1 + 0.315, xz));
      // 4 Stacked planar copper winding plates protruding through ferrite core window
      for (var wl = 0; wl < 4; wl++) {
        group.add(makeBoxMesh(0.56, 0.036, 1.06, MAT.copperPos, 1.66, PCB_Y1 + 0.19 + wl * 0.082, xz));
      }
      // Amber Kapton inter-winding insulation separators
      group.add(makeBoxMesh(0.52, 0.016, 1.00, MAT.kapton, 1.66, PCB_Y1 + 0.232, xz));
      group.add(makeBoxMesh(0.52, 0.016, 1.00, MAT.kapton, 1.66, PCB_Y1 + 0.396, xz));
    }

    // --- 2 Copper-Wound Toroidal Filter Inductors (x = +3.84, z = -1.25 & -2.05) ---
    var toroGeo = new THREE.TorusGeometry(0.24, 0.105, 10, 18);
    var windItems = [];
    var toroZs = [-1.25, -2.05];
    for (var ti = 0; ti < toroZs.length; ti++) {
      var tz = toroZs[ti];
      var toro = enableShadows(new THREE.Mesh(toroGeo, MAT.ferrite));
      toro.position.set(3.84, PCB_Y1 + 0.38, tz);
      toro.rotation.y = Math.PI * 0.5;
      group.add(toro);

      // Cradle base under toroid
      group.add(makeBoxMesh(0.32, 0.08, 0.56, MAT.icPkg, 3.84, PCB_Y1 + 0.04, tz));

      // 14 Gleaming copper wire windings wrapped radially around the torus
      var nWinds = 14;
      for (var wi = 0; wi < nWinds; wi++) {
        var ang = (wi / nWinds) * Math.PI * 2;
        var wy = PCB_Y1 + 0.38 + Math.sin(ang) * 0.24;
        var wz = tz + Math.cos(ang) * 0.24;
        windItems.push({
          x: 3.84,
          y: wy,
          z: wz,
          sx: 0.245,
          sy: 0.044,
          sz: 0.245,
          rx: ang
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, windItems));

    // --- 6 Tall Bulk Electrolytic DC-Link Capacitors (x = +3.62 & +4.06, z = -2.85, -3.40, -3.95) ---
    var capBodies = [];
    var capTops = [];
    var capXs = [3.62, 4.06];
    var capZs = [-2.85, -3.40, -3.95];
    for (var cix = 0; cix < capXs.length; cix++) {
      for (var ciz = 0; ciz < capZs.length; ciz++) {
        capBodies.push({ x: capXs[cix], y: PCB_Y1 + 0.40, z: capZs[ciz], sx: 0.175, sy: 0.80, sz: 0.175 });
        capTops.push({ x: capXs[cix], y: PCB_Y1 + 0.806, z: capZs[ciz], sx: 0.155, sy: 0.016, sz: 0.155 });
      }
    }
    group.add(buildInstanced(GEO_CYL_12, MAT.elecCap, capBodies));
    group.add(buildInstanced(GEO_CYL_12, MAT.licAlu, capTops));

    // --- PWM Controller IC, Gate Drivers & Decoupling Ceramic Bank (Left strip x = +0.86) ---
    var ctrlIcs = [
      { x: 0.88, y: PCB_Y1 + 0.036, z: -2.90, sx: 0.30, sy: 0.068, sz: 0.30 },
      { x: 0.88, y: PCB_Y1 + 0.032, z: -3.42, sx: 0.24, sy: 0.060, sz: 0.24 },
      { x: 0.88, y: PCB_Y1 + 0.032, z: -3.86, sx: 0.24, sy: 0.060, sz: 0.24 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPkg, ctrlIcs));

    var dcdcMlccs = [];
    for (var dm = 0; dm < 14; dm++) {
      dcdcMlccs.push({ x: 2.20, y: PCB_Y1 + 0.028, z: -1.00 - dm * 0.22, sx: 0.10, sy: 0.052, sz: 0.072 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccTan, dcdcMlccs));

    // --- Input & Regulated 48V Output Power Terminal Lugs ---
    // Input + (z = -1.10) & Input - (z = -2.05) on left edge facing central busbar spine
    group.add(makeBoxMesh(0.28, 0.72, 0.32, MAT.copperPos, 0.78, PCB_Y1 + 0.36, -1.10));
    group.add(makeCylMesh(0.052, 0.052, 0.14, 8, MAT.brassNut, 0.78, PCB_Y1 + 0.76, -1.10));
    group.add(makeBoxMesh(0.28, 0.72, 0.32, MAT.copperNeg, 0.78, PCB_Y1 + 0.36, -2.05));
    group.add(makeCylMesh(0.052, 0.052, 0.14, 8, MAT.brassNut, 0.78, PCB_Y1 + 0.76, -2.05));

    // Rear 48V Regulated Output + (x = +1.38) & Output - (x = +2.18) feeding rear busbar to conn
    group.add(makeBoxMesh(0.32, 0.76, 0.28, MAT.copperPos, 1.38, PCB_Y1 + 0.38, -4.24));
    group.add(makeCylMesh(0.055, 0.055, 0.14, 8, MAT.brassNut, 1.38, PCB_Y1 + 0.80, -4.24));
    group.add(makeBoxMesh(0.32, 0.62, 0.28, MAT.copperNeg, 2.18, PCB_Y1 + 0.31, -4.24));
    group.add(makeCylMesh(0.055, 0.055, 0.14, 8, MAT.brassNut, 2.18, PCB_Y1 + 0.66, -4.24));

    // --- 12 SiC/GaN Full-Bridge Power MOSFETs (revealed when heatsink lifts on explode!) ---
    var fets = [];
    var fetTabs = [];
    for (var row = 0; row < 6; row++) {
      var fz = -1.15 - row * 0.50;
      for (var col = -1; col <= 1; col += 2) {
        var fx = 2.78 + col * 0.22;
        fets.push({ x: fx, y: PCB_Y1 + 0.044, z: fz, sx: 0.28, sy: 0.084, sz: 0.30 });
        fetTabs.push({ x: fx, y: PCB_Y1 + 0.090, z: fz, sx: 0.22, sy: 0.012, sz: 0.24 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPkg, fets));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, fetTabs));

    // --- Silicone Thermal Gap Pad (lifts halfway on explode) ---
    var thermalGroup = new THREE.Group();
    thermalGroup.add(makeBoxMesh(0.92, 0.045, 3.04, MAT.thermalPad, 2.78, PCB_Y1 + 0.125, -2.42));
    group.add(thermalGroup);

    // --- Extruded 11-Fin Longitudinal Aluminum Heatsink (lifts on explode!) ---
    var heatsinkGroup = new THREE.Group();
    // Solid extruded heatsink base block
    heatsinkGroup.add(makeBoxMesh(0.98, 0.14, 3.12, MAT.aluBright, 2.78, PCB_Y1 + 0.22, -2.42));
    // 11 Crisp longitudinal cooling fins aligned with front-to-back fan airflow
    var fins = [];
    var nFins = 11;
    var finSpanX = 0.92;
    for (var fi = 0; fi < nFins; fi++) {
      var finX = 2.78 - finSpanX * 0.5 + (fi / (nFins - 1)) * finSpanX;
      fins.push({ x: finX, y: PCB_Y1 + 0.68, z: -2.42, sx: 0.030, sy: 0.78, sz: 3.12 });
    }
    heatsinkGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.aluBright, fins));

    // 4 Spring-loaded corner clamping screws securing heatsink to PCB
    var hsScrews = [
      { x: 2.34, y: PCB_Y1 + 0.33, z: -0.92, sx: 0.055, sy: 0.10, sz: 0.055 },
      { x: 3.22, y: PCB_Y1 + 0.33, z: -0.92, sx: 0.055, sy: 0.10, sz: 0.055 },
      { x: 2.34, y: PCB_Y1 + 0.33, z: -3.92, sx: 0.055, sy: 0.10, sz: 0.055 },
      { x: 3.22, y: PCB_Y1 + 0.33, z: -3.92, sx: 0.055, sy: 0.10, sz: 0.055 }
    ];
    heatsinkGroup.add(buildInstanced(GEO_CYL_HEX, MAT.steelFastener, hsScrews));
    group.add(heatsinkGroup);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      thermalGroup.position.y = 0.26 * u;
      heatsinkGroup.position.y = 0.55 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. BUSBAR: Internal Laminated Copper Busbars + Pyro-Fuse + Shunt + Bolts
  // ===========================================================================
  function buildBusbarSystem() {
    var group = new THREE.Group();
    group.name = 'Internal_Laminated_Copper_Busbars';

    var SPINE_X = 0.22;
    var POS_Y = 0.45;
    var INS_Y = 0.365;
    var NEG_Y = 0.28;

    // --- Main Central Laminated Busbar Spine (Positive upper, Kapton mid, Negative lower) ---
    // Positive (+48V) copper rail: split cleanly around inline ceramic pyro-fuse at z = +0.95
    var posBars = [
      { x: SPINE_X, y: POS_Y, z: 1.84, sx: 0.34, sy: 0.058, sz: 1.18 },   // Front segment to cells/lic +
      { x: SPINE_X, y: POS_Y, z: -0.82, sx: 0.34, sy: 0.058, sz: 2.86 },  // Mid segment to dcdc/bms +
      // Tap branches from Positive rail
      { x: -0.05, y: POS_Y + 0.01, z: 2.20, sx: 0.62, sy: 0.052, sz: 0.28 },  // -> cells +
      { x:  0.50, y: POS_Y + 0.01, z: 2.10, sx: 0.66, sy: 0.052, sz: 0.28 },  // -> lic +
      { x:  0.52, y: 0.34, z: -1.10, sx: 0.64, sy: 0.052, sz: 0.26 },         // -> dcdc input +
      { x:  0.22, y: 0.40, z: -1.10, sx: 0.24, sy: 0.14, sz: 0.26 },          // step drop to dcdc +
      { x: -0.18, y: 0.32, z: -2.35, sx: 0.94, sy: 0.048, sz: 0.24 },         // -> bms + tap
      { x:  0.22, y: 0.38, z: -2.35, sx: 0.24, sy: 0.14, sz: 0.24 },          // step drop to bms +
      // Rear Regulated 48V Output Positive Trunk: dcdc (x=+1.38, z=-4.24) -> conn (x=-0.46, z=-4.62)
      { x:  1.38, y: 0.32, z: -4.40, sx: 0.28, sy: 0.058, sz: 0.44 },
      { x:  0.46, y: 0.32, z: -4.56, sx: 2.12, sy: 0.058, sz: 0.22 },
      { x: -0.46, y: 0.32, z: -4.64, sx: 0.26, sy: 0.058, sz: 0.22 }
    ];

    // Negative (RTN) copper rail: split cleanly around inline manganin shunt at z = -0.25
    var negBars = [
      { x: SPINE_X, y: NEG_Y, z: 1.15, sx: 0.34, sy: 0.058, sz: 2.34 },   // Front segment to lic -
      { x: SPINE_X, y: NEG_Y, z: -1.80, sx: 0.34, sy: 0.058, sz: 2.52 },  // Rear segment to cells/dcdc/bms -
      // Tap branches from Negative rail
      { x: -0.05, y: NEG_Y + 0.01, z: -1.25, sx: 0.62, sy: 0.052, sz: 0.28 }, // -> cells -
      { x:  0.50, y: NEG_Y + 0.01, z:  0.10, sx: 0.66, sy: 0.052, sz: 0.28 }, // -> lic -
      { x:  0.52, y: NEG_Y + 0.01, z: -2.05, sx: 0.64, sy: 0.052, sz: 0.26 }, // -> dcdc input -
      { x: -0.18, y: NEG_Y + 0.01, z: -2.95, sx: 0.94, sy: 0.048, sz: 0.24 }, // -> bms - tap
      // Rear Regulated 48V Output Negative Trunk: dcdc (x=+2.18, z=-4.24) -> conn (x=+0.46, z=-4.62)
      { x:  2.18, y: 0.16, z: -4.40, sx: 0.28, sy: 0.058, sz: 0.44 },
      { x:  1.32, y: 0.16, z: -4.56, sx: 2.00, sy: 0.058, sz: 0.22 },
      { x:  0.46, y: 0.16, z: -4.64, sx: 0.26, sy: 0.058, sz: 0.22 }
    ];

    // Amber Kapton / Nomex Dielectric Separator Sheets between Positive & Negative rails
    var insulators = [
      { x: SPINE_X, y: INS_Y, z: -0.10, sx: 0.42, sy: 0.024, sz: 4.88 },
      { x: 0.92,    y: 0.24,  z: -4.56, sx: 1.60, sy: 0.024, sz: 0.28 }
    ];

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, posBars));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperNeg, negBars));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.kapton, insulators));

    // --- Inline High-Current Bolt-Down Ceramic Pyro-Fuse (on + busbar at z = +0.95) ---
    group.add(makeBoxMesh(0.38, 0.22, 0.56, MAT.connWhite, SPINE_X, POS_Y + 0.08, 0.95));
    group.add(makeBoxMesh(0.30, 0.05, 0.84, MAT.copperPos, SPINE_X, POS_Y + 0.03, 0.95));
    group.add(makeCylMesh(0.08, 0.09, 0.12, 10, MAT.hvOrange, SPINE_X, POS_Y + 0.23, 0.95));
    group.add(makeBoxMesh(0.14, 0.025, 0.24, MAT.insulatorRed, SPINE_X, POS_Y + 0.195, 0.78));

    // --- Inline Precision Manganin Current-Sense Shunt (on - busbar at z = -0.25) ---
    group.add(makeBoxMesh(0.32, 0.075, 0.42, MAT.shuntManganin, SPINE_X, NEG_Y, -0.25));
    group.add(makeBoxMesh(0.36, 0.09, 0.14, MAT.copperNeg, SPINE_X, NEG_Y, -0.02));
    group.add(makeBoxMesh(0.36, 0.09, 0.14, MAT.copperNeg, SPINE_X, NEG_Y, -0.48));

    // --- Fluted White Ceramic/Nylon Mounting Standoffs along Central Spine ---
    var standoffs = [];
    var stZs = [1.80, 0.45, -0.85, -2.15];
    for (var si = 0; si < stZs.length; si++) {
      standoffs.push({ x: SPINE_X, y: 0.15, z: stZs[si], sx: 0.09, sy: 0.20, sz: 0.09 });
    }
    group.add(buildInstanced(GEO_CYL_HEX, MAT.connWhite, standoffs));

    // --- Machined Hex Flange Bolts & Stainless Washers at Every Busbar Junction ---
    var boltCoords = [
      // Cell pack terminals
      [-0.26, POS_Y + 0.04, 2.20], [-0.26, NEG_Y + 0.04, -1.25],
      // LiC bank terminals
      [ 0.76, POS_Y + 0.04, 2.10], [ 0.76, NEG_Y + 0.04,  0.10],
      // Inline pyro-fuse end bolts (2 per side)
      [SPINE_X - 0.08, POS_Y + 0.06, 1.32], [SPINE_X + 0.08, POS_Y + 0.06, 1.32],
      [SPINE_X - 0.08, POS_Y + 0.06, 0.58], [SPINE_X + 0.08, POS_Y + 0.06, 0.58],
      // Inline current-shunt bolts
      [SPINE_X - 0.09, NEG_Y + 0.055, -0.02], [SPINE_X + 0.09, NEG_Y + 0.055, -0.02],
      [SPINE_X - 0.09, NEG_Y + 0.055, -0.48], [SPINE_X + 0.09, NEG_Y + 0.055, -0.48],
      // DC-DC input & output bolts
      [ 0.78, 0.37, -1.10], [ 0.78, NEG_Y + 0.04, -2.05],
      [ 1.38, 0.355, -4.24], [ 2.18, 0.195, -4.24],
      // BMS tap bolts
      [-0.58, 0.35, -2.35], [-0.58, NEG_Y + 0.04, -2.95],
      // Rear ORv3 connector lug bolts
      [-0.46, 0.355, -4.64], [ 0.46, 0.195, -4.64],
      // Spine splice bolts
      [SPINE_X, POS_Y + 0.035, 2.15], [SPINE_X, POS_Y + 0.035, -1.10],
      [SPINE_X, NEG_Y + 0.035, 0.10], [SPINE_X, NEG_Y + 0.035, -2.05]
    ];

    var bolts = [];
    var washers = [];
    for (var bi = 0; bi < boltCoords.length; bi++) {
      var bc = boltCoords[bi];
      washers.push({ x: bc[0], y: bc[1], z: bc[2], sx: 0.095, sy: 0.016, sz: 0.095 });
      bolts.push({ x: bc[0], y: bc[1] + 0.034, z: bc[2], sx: 0.068, sy: 0.056, sz: 0.068 });
    }
    group.add(buildInstanced(GEO_CYL_10, MAT.aluBright, washers));
    group.add(buildInstanced(GEO_CYL_HEX, MAT.steelFastener, bolts));

    return group;
  }

  // ===========================================================================
  // 7. CONN: Rear OCP ORv3 Blind-Mate 48V Busbar Clip & Telemetry Connector
  // ===========================================================================
  function buildRearConnector() {
    var group = new THREE.Group();
    group.name = 'ORv3_Rear_Busbar_Clip_Connector';

    // Steel mounting flange sitting flush on rear bulkhead (z = -4.80)
    var flangeGeo = createVerticalPlateGeometry(3.64, 1.12, 0.07, 0.06, Z_REAR - 0.04, {
      holes: [
        { cx: -0.46, cy: 0.0, w: 0.56, h: 0.72, r: 0.04 },
        { cx:  0.46, cy: 0.0, w: 0.56, h: 0.72, r: 0.04 }
      ],
      curveSegments: 4
    });
    group.add(enableShadows(new THREE.Mesh(flangeGeo, MAT.aluMid)));

    // 4 Corner stainless flange mounting bolts
    var fBolts = [
      { x: -1.64, y:  0.42, z: Z_REAR - 0.06, sx: 0.058, sy: 0.055, sz: 0.058, rx: Math.PI * 0.5 },
      { x: -1.64, y: -0.42, z: Z_REAR - 0.06, sx: 0.058, sy: 0.055, sz: 0.058, rx: Math.PI * 0.5 },
      { x:  1.64, y:  0.42, z: Z_REAR - 0.06, sx: 0.058, sy: 0.055, sz: 0.058, rx: Math.PI * 0.5 },
      { x:  1.64, y: -0.42, z: Z_REAR - 0.06, sx: 0.058, sy: 0.055, sz: 0.058, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_CYL_HEX, MAT.steelFastener, fBolts));

    // High-Voltage Safety-Orange Molded Shroud with Twin Vertical Busbar Clip Bays
    var shroudW = 2.08;
    var shroudH = 0.98;
    var shroudGeo = createVerticalPlateGeometry(shroudW, shroudH, 0.62, 0.06, Z_REAR - 0.62, {
      holes: [
        { cx: -0.46, cy: 0.0, w: 0.56, h: 0.72, r: 0.04 }, // +48V Clip Bay
        { cx:  0.46, cy: 0.0, w: 0.56, h: 0.72, r: 0.04 }  // RTN Clip Bay
      ],
      curveSegments: 4
    });
    group.add(enableShadows(new THREE.Mesh(shroudGeo, MAT.hvOrange)));

    // Central barrier rib & top/bottom protective hood lips extending slightly past clip tips
    group.add(makeBoxMesh(0.14, 0.96, 0.14, MAT.hvOrange, 0.0, 0.0, Z_REAR - 0.66));
    group.add(makeBoxMesh(0.42, 0.04, 0.08, MAT.insulatorRed, -0.46, 0.495, Z_REAR - 0.34));
    group.add(makeBoxMesh(0.42, 0.04, 0.08, MAT.icPkg,  0.46, 0.495, Z_REAR - 0.34));

    // --- Twin Multi-Finger Silver-Plated Copper Crown Spring Clips (母排夹片) ---
    var clipFingers = [];
    var clipBacks = [];
    var bayXs = [-0.46, 0.46];

    for (var bi = 0; bi < bayXs.length; bi++) {
      var bx = bayXs[bi];
      // 2 Opposing clamping jaws (left & right of the vertical rack busbar throat)
      for (var jaw = -1; jaw <= 1; jaw += 2) {
        // 6 Individual stacked spring-contact fingers per jaw (24 fingers total!)
        for (var fi = 0; fi < 6; fi++) {
          var fy = -0.275 + fi * 0.11;
          // Rear angled entry lead-in flare (guides onto rack busbar)
          clipFingers.push({
            x: bx + jaw * 0.115,
            y: fy,
            z: Z_REAR - 0.53,
            sx: 0.032,
            sy: 0.082,
            sz: 0.16,
            ry: jaw * -0.32
          });
          // Inner high-pressure pinching contact crown
          clipFingers.push({
            x: bx + jaw * 0.082,
            y: fy,
            z: Z_REAR - 0.37,
            sx: 0.036,
            sy: 0.082,
            sz: 0.19,
            ry: jaw * 0.14
          });
          // Outer copper leaf spring backing
          clipBacks.push({
            x: bx + jaw * 0.135,
            y: fy,
            z: Z_REAR - 0.24,
            sx: 0.034,
            sy: 0.088,
            sz: 0.32
          });
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.silverClip, clipFingers));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, clipBacks));

    // Internal solid copper terminal tails protruding inward to bolt onto rear busbar trunk
    // Positive tail (x = -0.46, y = +0.32)
    group.add(makeBoxMesh(0.28, 0.52, 0.14, MAT.copperPos, -0.46, 0.06, Z_REAR + 0.08));
    group.add(makeBoxMesh(0.28, 0.06, 0.24, MAT.copperPos, -0.46, 0.26, Z_REAR + 0.16));
    group.add(makeCylMesh(0.050, 0.050, 0.12, 8, MAT.brassNut, -0.46, 0.33, Z_REAR + 0.16));
    // Negative tail (x = +0.46, y = +0.16)
    group.add(makeBoxMesh(0.28, 0.36, 0.14, MAT.copperNeg,  0.46, -0.02, Z_REAR + 0.08));
    group.add(makeBoxMesh(0.28, 0.06, 0.24, MAT.copperNeg,  0.46, 0.10, Z_REAR + 0.16));
    group.add(makeCylMesh(0.050, 0.050, 0.12, 8, MAT.brassNut,  0.46, 0.17, Z_REAR + 0.16));

    // --- Dual Tapered Stainless-Steel Blind-Mate Alignment Guide Pins ---
    for (var s = -1; s <= 1; s += 2) {
      var gx = s * 1.24;
      // Base hex shoulder
      group.add(makeCylMesh(0.11, 0.11, 0.12, 6, MAT.steelFastener, gx, 0.0, Z_REAR - 0.10, Math.PI * 0.5, 0, 0));
      // Cylindrical shaft
      group.add(makeCylMesh(0.075, 0.075, 0.42, 12, MAT.steelFastener, gx, 0.0, Z_REAR - 0.36, Math.PI * 0.5, 0, 0));
      // Tapered bullet nose
      group.add(makeCylMesh(0.075, 0.022, 0.18, 12, MAT.steelFastener, gx, 0.0, Z_REAR - 0.65, Math.PI * 0.5, 0, 0));
    }

    // --- Adjacent Blind-Mate 16-Pin CAN / PMBus Signal Drawer Connector ---
    var sigX = -1.48;
    var sigY = 0.0;
    var sigShroud = createVerticalPlateGeometry(0.42, 0.66, 0.38, 0.04, Z_REAR - 0.42, {
      holes: [{ cx: 0, cy: 0, w: 0.28, h: 0.52, r: 0.02 }],
      curveSegments: 4
    });
    sigShroud.translate(sigX, sigY, 0);
    group.add(enableShadows(new THREE.Mesh(sigShroud, MAT.icPkg)));
    group.add(makeBoxMesh(0.32, 0.56, 0.08, MAT.icPkg, sigX, sigY, Z_REAR - 0.06));

    // 2 x 8 Recessed gold signal contact pins
    var sigPins = [];
    for (var col = -1; col <= 1; col += 2) {
      for (var row = 0; row < 8; row++) {
        sigPins.push({
          x: sigX + col * 0.055,
          y: -0.21 + row * 0.06,
          z: Z_REAR - 0.22,
          sx: 0.020,
          sy: 0.020,
          sz: 0.24
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldPad, sigPins));

    return group;
  }

  // ===========================================================================
  // 8. FAN: Front 4-Fan 1U High-Static-Pressure Axial Cooling Bank
  // Features swept curved blades, circular-bore housings, chrome wire grilles,
  // and dynamic blade rotation + grille separation via onExplode(t)
  // ===========================================================================
  function buildFanBank() {
    var group = new THREE.Group();
    group.name = 'Front_1U_Axial_Fan_Bank';

    var FAN_Z = 3.98;
    var FAN_SIZE = 1.38;
    var FAN_DEPTH = 0.60;
    var BORE_R = 0.59;
    var FAN_XS = [-2.76, -0.92, 0.92, 2.76];

    // Modular quick-release brushed-aluminum fan carrier rails + blue tool-less pull tabs
    group.add(makeBoxMesh(8.26, 0.055, 0.70, MAT.aluMid, 0.0, -0.695, FAN_Z));
    group.add(makeBoxMesh(8.26, 0.055, 0.70, MAT.aluMid, 0.0,  0.695, FAN_Z));
    group.add(makeBoxMesh(0.10, 1.38, 0.70, MAT.aluMid, -4.08, 0.0, FAN_Z));
    group.add(makeBoxMesh(0.10, 1.38, 0.70, MAT.aluMid,  4.08, 0.0, FAN_Z));
    // Inter-fan structural divider columns
    var divXs = [-1.84, 0.0, 1.84];
    for (var di = 0; di < divXs.length; di++) {
      group.add(makeBoxMesh(0.12, 1.36, 0.56, MAT.chassisDark, divXs[di], 0.0, FAN_Z));
    }
    // OCP Blue tool-less top latch tabs
    group.add(makeBoxMesh(0.56, 0.06, 0.24, MAT.latchBlue, -1.84, 0.725, FAN_Z + 0.14));
    group.add(makeBoxMesh(0.56, 0.06, 0.24, MAT.latchBlue,  1.84, 0.725, FAN_Z + 0.14));

    // Shared geometries across all 4 fans
    var frameGeo = createVerticalPlateGeometry(FAN_SIZE, FAN_SIZE, FAN_DEPTH, 0.10, -FAN_DEPTH * 0.5, {
      holes: [{ cx: 0, cy: 0, circleR: BORE_R, segs: 26 }],
      curveSegments: 4
    });

    // Sculpted swept airfoil blade shape (tapered curved paddle rotated to 34° pitch)
    var bladeShape = new THREE.Shape();
    bladeShape.moveTo(0.18, -0.055);
    bladeShape.quadraticCurveTo(0.38, -0.105, 0.56, -0.045);
    bladeShape.lineTo(0.57, 0.065);
    bladeShape.quadraticCurveTo(0.37, 0.115, 0.18, 0.055);
    bladeShape.closePath();
    var bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.026,
      bevelEnabled: false,
      curveSegments: 5
    });
    bladeGeo.translate(0, 0, -0.013);

    var ringGeo1 = new THREE.TorusGeometry(0.20, 0.015, 5, 18);
    var ringGeo2 = new THREE.TorusGeometry(0.39, 0.015, 5, 22);
    var ringGeo3 = new THREE.TorusGeometry(0.57, 0.016, 5, 24);

    var rotors = [];
    var grilleGroup = new THREE.Group();
    var cornerScrews = [];
    var fanPlugs = [];

    for (var fi = 0; fi < FAN_XS.length; fi++) {
      var fx = FAN_XS[fi];

      // Outer fan housing with true circular bore
      var housing = enableShadows(new THREE.Mesh(frameGeo, MAT.fanFrame));
      housing.position.set(fx, 0.0, FAN_Z);
      group.add(housing);

      // 4 Corner vibration-isolation screws (front face)
      for (var sx = -1; sx <= 1; sx += 2) {
        for (var sy = -1; sy <= 1; sy += 2) {
          cornerScrews.push({
            x: fx + sx * 0.56,
            y: sy * 0.56,
            z: FAN_Z + FAN_DEPTH * 0.5 + 0.02,
            sx: 0.048,
            sy: 0.04,
            sz: 0.048,
            rx: Math.PI * 0.5
          });
        }
      }

      // 4-Pin PWM power header plug on top of each fan frame
      fanPlugs.push({ x: fx + 0.34, y: 0.65, z: FAN_Z - 0.14, sx: 0.24, sy: 0.10, sz: 0.14 });

      // Rear motor stator boss + 4 angled aerodynamic exit stator vanes
      group.add(makeCylMesh(0.22, 0.22, 0.10, 14, MAT.fanFrame, fx, 0.0, FAN_Z - 0.23, Math.PI * 0.5, 0, 0));
      for (var st = 0; st < 4; st++) {
        var stAng = (st * Math.PI * 0.5) + Math.PI * 0.25;
        var strut = makeBoxMesh(0.42, 0.055, 0.07, MAT.fanFrame,
          fx + Math.cos(stAng) * 0.38,
          Math.sin(stAng) * 0.38,
          FAN_Z - 0.24);
        strut.rotation.z = stAng;
        strut.rotation.x = 0.28;
        group.add(strut);
      }

      // Rotating 7-Blade Swept Airfoil Impeller Rotor
      var rotor = new THREE.Group();
      rotor.position.set(fx, 0.0, FAN_Z + 0.04);
      // Central motor hub + shiny machined spinner cap
      rotor.add(makeCylMesh(0.215, 0.225, 0.36, 16, MAT.fanBlade, 0, 0, 0, Math.PI * 0.5, 0, 0));
      rotor.add(makeCylMesh(0.11, 0.11, 0.025, 14, MAT.aluBright, 0, 0, 0.185, Math.PI * 0.5, 0, 0));

      var nBlades = 7;
      for (var bi = 0; bi < nBlades; bi++) {
        var bPivot = new THREE.Group();
        bPivot.rotation.z = (bi / nBlades) * Math.PI * 2;
        var bMesh = enableShadows(new THREE.Mesh(bladeGeo, MAT.fanBlade));
        // Pitch the blade 34 degrees about radial X axis to scoop airflow cleanly
        bMesh.rotation.x = 0.60;
        bMesh.rotation.y = 0.10;
        bPivot.add(bMesh);
        rotor.add(bPivot);
      }
      group.add(rotor);
      rotors.push(rotor);

      // Front Protective Chrome Wire Finger-Guard Grille (slides slightly forward on explode)
      var gZ = FAN_Z + FAN_DEPTH * 0.5 + 0.05;
      var r1 = enableShadows(new THREE.Mesh(ringGeo1, MAT.fanGrille));
      r1.position.set(fx, 0, gZ);
      grilleGroup.add(r1);
      var r2 = enableShadows(new THREE.Mesh(ringGeo2, MAT.fanGrille));
      r2.position.set(fx, 0, gZ);
      grilleGroup.add(r2);
      var r3 = enableShadows(new THREE.Mesh(ringGeo3, MAT.fanGrille));
      r3.position.set(fx, 0, gZ);
      grilleGroup.add(r3);

      // 2 Crossed diagonal wire support spokes per grille
      var sp1 = makeBoxMesh(1.48, 0.024, 0.024, MAT.fanGrille, fx, 0, gZ + 0.012);
      sp1.rotation.z = Math.PI * 0.25;
      grilleGroup.add(sp1);
      var sp2 = makeBoxMesh(1.48, 0.024, 0.024, MAT.fanGrille, fx, 0, gZ + 0.012);
      sp2.rotation.z = -Math.PI * 0.25;
      grilleGroup.add(sp2);
    }

    group.add(grilleGroup);
    group.add(buildInstanced(GEO_CYL_10, MAT.steelFastener, cornerScrews));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.connWhite, fanPlugs));

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      grilleGroup.position.z = 0.24 * u;
      for (var i = 0; i < rotors.length; i++) {
        // Alternate gentle rotation spin across paired fans as drawer opens
        rotors[i].rotation.z = (i % 2 === 0 ? 1 : -1) * u * Math.PI * 0.85;
      }
    };

    return group;
  }

  // ===========================================================================
  // 9. HANDLE: Front Faceplate, Intake Vents, Dual Pull Handles & Status LEDs
  // ===========================================================================
  function buildFrontHandleAssembly() {
    var group = new THREE.Group();
    group.name = 'Front_Faceplate_Handles_LEDs';

    // Full 10.0-unit-wide machined brushed-aluminum front faceplate with real carved vent windows
    var faceHoles = [
      { cx: -1.78, cy: -0.08, w: 3.16, h: 1.04, r: 0.06 }, // Left intake grille window
      { cx:  1.78, cy: -0.08, w: 3.16, h: 1.04, r: 0.06 }, // Right intake grille window
      // 4 Slotted rack-mount ear holes
      { cx: -4.76, cy:  0.46, w: 0.22, h: 0.14, r: 0.06 },
      { cx: -4.76, cy: -0.46, w: 0.22, h: 0.14, r: 0.06 },
      { cx:  4.76, cy:  0.46, w: 0.22, h: 0.14, r: 0.06 },
      { cx:  4.76, cy: -0.46, w: 0.22, h: 0.14, r: 0.06 }
    ];
    var faceGeo = createVerticalPlateGeometry(FRONT_W, CHASSIS_H, 0.16, 0.06, Z_FRONT, {
      bevelSize: 0.015,
      bevelThickness: 0.012,
      holes: faceHoles,
      curveSegments: 5
    });
    group.add(enableShadows(new THREE.Mesh(faceGeo, MAT.aluBright)));

    // Subtle dark-slate perimeter chamfer trim & center mullion accent
    var trimBars = [
      { x: 0.0, y:  0.79, z: Z_FRONT + 0.165, sx: 9.20, sy: 0.045, sz: 0.025 },
      { x: 0.0, y: -0.79, z: Z_FRONT + 0.165, sx: 9.20, sy: 0.045, sz: 0.025 },
      { x: 0.0, y: -0.08, z: Z_FRONT + 0.155, sx: 0.22, sy: 1.08, sz: 0.045 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, trimBars));

    // --- Perforated Front Intake Ventilation Louvers inside Left & Right Windows ---
    var louvers = [];
    var ventCenters = [-1.78, 1.78];
    for (var vi = 0; vi < ventCenters.length; vi++) {
      var vx = ventCenters[vi];
      // 9 Angled horizontal airflow intake louvers per window
      for (var ly = -4; ly <= 4; ly++) {
        louvers.push({
          x: vx,
          y: -0.08 + ly * 0.11,
          z: Z_FRONT + 0.085,
          sx: 3.12,
          sy: 0.026,
          sz: 0.095,
          rx: -0.32
        });
      }
      // 5 Vertical structural stiffening mullions creating perforated grid cells
      for (var lx = -2; lx <= 2; lx++) {
        louvers.push({
          x: vx + lx * 0.56,
          y: -0.08,
          z: Z_FRONT + 0.08,
          sx: 0.032,
          sy: 1.02,
          sz: 0.09
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, louvers));

    // --- Dual Ergonomic Front D-Pull Handles & OCP Blue Cam-Ejector Latches ---
    for (var s = -1; s <= 1; s += 2) {
      var hx = s * 4.02;
      // Forged top & bottom mounting bracket arms protruding forward (+Z)
      group.add(makeBoxMesh(0.22, 0.18, 0.62, MAT.aluMid, hx,  0.56, Z_FRONT + 0.45));
      group.add(makeBoxMesh(0.22, 0.18, 0.62, MAT.aluMid, hx, -0.56, Z_FRONT + 0.45));
      // Angled front gusset collars
      group.add(makeCylMesh(0.115, 0.115, 0.10, 14, MAT.aluBright, hx,  0.56, Z_FRONT + 0.72));
      group.add(makeCylMesh(0.115, 0.115, 0.10, 14, MAT.aluBright, hx, -0.56, Z_FRONT + 0.72));
      // Vertical dark-slate ergonomic cylindrical pull grip bar
      group.add(makeCylMesh(0.102, 0.102, 1.08, 16, MAT.handleGrip, hx, 0.0, Z_FRONT + 0.72));

      // Machined anti-slip grip rings along handle cylinder
      var gripRings = [];
      for (var gr = -3; gr <= 3; gr++) {
        gripRings.push({ x: hx, y: gr * 0.125, z: Z_FRONT + 0.72, sx: 0.110, sy: 0.024, sz: 0.110 });
      }
      group.add(buildInstanced(GEO_CYL_12, MAT.aluMid, gripRings));

      // OCP Blue spring-loaded thumb release cam latch nestled beside each handle
      var latchX = hx - s * 0.28;
      group.add(makeBoxMesh(0.18, 0.56, 0.28, MAT.latchBlue, latchX, -0.02, Z_FRONT + 0.28));
      group.add(makeBoxMesh(0.19, 0.07, 0.30, MAT.nvAccent,  latchX,  0.18, Z_FRONT + 0.29));

      // Captive knurled rack-mount thumbscrews on outer ears (x = +-4.76)
      group.add(makeCylMesh(0.105, 0.105, 0.22, 12, MAT.steelFastener, s * 4.76, 0.0, Z_FRONT + 0.26, Math.PI * 0.5, 0, 0));
      group.add(makeCylMesh(0.135, 0.135, 0.04, 12, MAT.chassisDark,   s * 4.76, 0.0, Z_FRONT + 0.17, Math.PI * 0.5, 0, 0));
    }

    // --- Top-Center Recessed Status LED Indicator Bar (5 Glowing Status LEDs) ---
    var ledZ = Z_FRONT + 0.175;
    group.add(makeBoxMesh(3.24, 0.26, 0.045, MAT.badgePlate, 0.0, 0.61, ledZ));
    // Thin NVIDIA green branding accent stripe under LED legend
    group.add(makeBoxMesh(3.16, 0.026, 0.052, MAT.nvAccent, 0.0, 0.49, ledZ));

    var ledSpecs = [
      { x: -1.16, mat: MAT.ledGreen }, // PWR
      { x: -0.58, mat: MAT.ledGreen }, // BBU READY
      { x:  0.00, mat: MAT.ledCyan  }, // LiC PEAK SHAVE
      { x:  0.58, mat: MAT.ledCyan  }, // PMC COMM
      { x:  1.16, mat: MAT.ledAmber }  // FAULT / WARN
    ];
    var ledBezels = [];
    for (var li = 0; li < ledSpecs.length; li++) {
      var ls = ledSpecs[li];
      ledBezels.push({ x: ls.x, y: 0.615, z: ledZ + 0.018, sx: 0.072, sy: 0.026, sz: 0.072, rx: Math.PI * 0.5 });
      group.add(makeCylMesh(0.052, 0.052, 0.036, 12, ls.mat, ls.x, 0.615, ledZ + 0.028, Math.PI * 0.5, 0, 0));
    }
    group.add(buildInstanced(GEO_CYL_12, MAT.aluBright, ledBezels));

    // --- Front-Left Service Ports (PMBus RJ45 + USB-C) & Front-Right Nameplate ---
    // Recessed diagnostic port bezel (x = -2.85, y = +0.61)
    group.add(makeBoxMesh(1.06, 0.24, 0.04, MAT.badgePlate, -2.75, 0.61, ledZ));
    // Miniature RJ45 management socket
    group.add(makeBoxMesh(0.24, 0.17, 0.06, MAT.chassisDark, -3.02, 0.61, ledZ + 0.01));
    group.add(makeBoxMesh(0.16, 0.04, 0.07, MAT.goldPad,     -3.02, 0.58, ledZ + 0.015));
    // Miniature USB-C service port
    group.add(makeBoxMesh(0.22, 0.09, 0.06, MAT.chassisDark, -2.56, 0.61, ledZ + 0.01));
    group.add(makeBoxMesh(0.15, 0.025, 0.07, MAT.aluBright,  -2.56, 0.61, ledZ + 0.015));

    // Front-right metallic model & serial nameplate (x = +2.75, y = +0.61)
    group.add(makeBoxMesh(1.18, 0.24, 0.04, MAT.badgePlate,  2.75, 0.61, ledZ));
    group.add(makeBoxMesh(0.86, 0.04, 0.048, MAT.aluBright,  2.75, 0.64, ledZ + 0.006));
    group.add(makeBoxMesh(0.62, 0.03, 0.048, MAT.nvAccent,   2.63, 0.56, ledZ + 0.006));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable BBU Shelf Subsystems
  // Allowed IDs ONLY: 'cells', 'lic', 'bms', 'dcdc', 'busbar', 'conn', 'fan', 'shell', 'handle'
  // ===========================================================================
  var parts = [];

  // 1. Drawer Enclosure Shell (Separable Bottom Chassis Tray + Semi-Transparent Top Cover Lid)
  parts.push({
    id: 'shell',
    obj: buildShellTray(),
    ex: [0, -2.55, 0]
  });
  parts.push({
    id: 'shell',
    obj: buildShellLid(),
    ex: [0, 4.05, 0]
  });

  // 2. Cylindrical Li-Ion Battery Cell Array (Front-Left Quadrant)
  parts.push({
    id: 'cells',
    obj: buildCellsArray(),
    ex: [-1.85, 0.25, 0.75]
  });

  // 3. Lithium-Ion Capacitor Peak-Shaving Bank (Front-Right Quadrant)
  parts.push({
    id: 'lic',
    obj: buildLicBank(),
    ex: [1.95, 0.25, 0.75]
  });

  // 4. Battery Management System PCB (Rear-Left Quadrant)
  parts.push({
    id: 'bms',
    obj: buildBmsBoard(),
    ex: [-1.85, 0.95, -1.35]
  });

  // 5. Bidirectional 48V DC-DC Power Converter Module (Rear-Right Quadrant)
  parts.push({
    id: 'dcdc',
    obj: buildDcDcModule(),
    ex: [1.95, 0.95, -1.35]
  });

  // 6. Internal Laminated Copper Busbar System + Pyro-Fuse + Shunt (Upper Central Layer)
  parts.push({
    id: 'busbar',
    obj: buildBusbarSystem(),
    ex: [0, 2.55, 0]
  });

  // 7. Front 4-Fan 1U High-Static-Pressure Axial Cooling Bank (Telescopes Forward)
  parts.push({
    id: 'fan',
    obj: buildFanBank(),
    ex: [0, 0, 2.35]
  });

  // 8. Front Faceplate, Intake Vents, Dual Pull Handles & Status LEDs (Telescopes Outermost Front)
  parts.push({
    id: 'handle',
    obj: buildFrontHandleAssembly(),
    ex: [0, 0, 4.35]
  });

  // 9. Rear OCP ORv3 48V Blind-Mate Busbar Clip & Telemetry Connector (Telescopes Rearward)
  parts.push({
    id: 'conn',
    obj: buildRearConnector(),
    ex: [0, 0, -2.85]
  });

  return parts;
};
