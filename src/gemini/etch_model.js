window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Semiconductor Etch / Deposition Cluster Tool - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.etch = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (zero per-frame allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Generic industrial cleanroom palette; crisp against light & dark backdrops
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    panelLight:   stdMat(0xcfd7e0, 0.40, 0.14),
    panelMid:     stdMat(0x9ca8b8, 0.42, 0.24),
    panelDark:    stdMat(0x6d7a8a, 0.46, 0.34),
    frameSteel:   stdMat(0x5a6778, 0.44, 0.56),
    alumBody:     stdMat(0xb6c2ce, 0.28, 0.78),
    alumMachined: stdMat(0xc5d0dc, 0.24, 0.82),
    stainless:    stdMat(0xd0dae4, 0.20, 0.86),
    darkTrim:     stdMat(0x4b5666, 0.50, 0.36),
    glassTint:    stdMat(0x8cb4cc, 0.14, 0.28),
    copper:       stdMat(0xcf8250, 0.25, 0.82),
    brass:        stdMat(0xcca552, 0.28, 0.80),
    wafer:        stdMat(0x5c80a8, 0.16, 0.76),
    ceramic:      stdMat(0xdfe4ea, 0.36, 0.08),
    accentBlue:   stdMat(0x4f84b8, 0.38, 0.22),
    accentTeal:   stdMat(0x4a8f8f, 0.40, 0.18),
    hoseBlue:     stdMat(0x5482ad, 0.54, 0.10),
    hoseRed:      stdMat(0xb8625a, 0.54, 0.10),
    safetyYellow: stdMat(0xdab64c, 0.38, 0.12),
    ledGreen:     stdMat(0x4cc27e, 0.24, 0.12),
    ledAmber:     stdMat(0xe2aa3c, 0.24, 0.12),
    ledRed:       stdMat(0xdc5650, 0.24, 0.12),
    ledBlue:      stdMat(0x4c9ae0, 0.24, 0.12)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 core only)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function makeBox(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCyl(rTop, rBot, h, segs, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeTube(pts, radius, tubularSegs, radialSegs, mat) {
    var vecs = [];
    for (var i = 0; i < pts.length; i++) {
      vecs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(vecs);
    var geo = new THREE.TubeGeometry(curve, tubularSegs || 16, radius, radialSegs || 8, false);
    return enableShadows(new THREE.Mesh(geo, mat));
  }

  // Regular hexagonal slab spanning world Y in [yBottom, yBottom + h]
  // Flat faces point along 0 (+Z), 60, 120, 180 (-Z), 240, 300 degrees
  function createHexSlabGeo(circumR, h, yBottom, holeR, bevel) {
    var shape = new THREE.Shape();
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3;
      var sx = Math.cos(a) * circumR;
      var sy = Math.sin(a) * circumR;
      if (i === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
    }
    shape.closePath();

    if (holeR && holeR > 0) {
      var hole = new THREE.Path();
      hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }

    var bv = bevel || 0;
    var depth = bv > 0 ? Math.max(0.004, h - bv * 2) : h;
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bv > 0,
      bevelThickness: bv,
      bevelSize: bv,
      bevelSegments: bv > 0 ? 2 : 0,
      curveSegments: 24
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bv > 0 ? bv : 0), 0);
    return geo;
  }

  // Hollow cylindrical ring extruded along Y in [yBottom, yBottom + h]
  function createRingWallGeo(outerR, innerR, h, yBottom, segs) {
    var shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    var hole = new THREE.Path();
    hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: segs || 24
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  // Build an InstancedMesh from [{ x, y, z, sx, sy, sz, rx, ry, rz }]
  function buildInstanced(geo, mat, items) {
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

  // Shared unit geometries for InstancedMesh
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_CYL12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_HEX_BOLT = new THREE.CylinderGeometry(1, 1, 1, 6);

  // Build a 300mm silicon wafer assembly (radius ~0.15)
  function buildWafer(radius, y) {
    var g = new THREE.Group();
    g.position.y = y || 0;
    g.add(makeCyl(radius, radius, 0.008, 24, MAT.wafer, 0, 0, 0));
    g.add(makeCyl(radius * 0.86, radius * 0.86, 0.0095, 24, MAT.accentBlue, 0, 0.0005, 0));
    // Subtle die grid lines on wafer top
    var lines = [];
    for (var k = -2; k <= 2; k++) {
      var off = k * radius * 0.34;
      var len = Math.sqrt(Math.max(0.01, radius * radius * 0.72 - off * off)) * 2;
      lines.push({ x: off, y: 0.0055, z: 0, sx: 0.003, sy: 0.0012, sz: len });
      lines.push({ x: 0, y: 0.0055, z: off, sx: len, sy: 0.0012, sz: 0.003 });
    }
    g.add(buildInstanced(GEO_BOX, MAT.stainless, lines));
    return g;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Layout (Fits cleanly within ~3.5 x 1.9 x 3.6, Y-up)
  // ---------------------------------------------------------------------------
  var Y_FLOOR = -0.85;
  var TRANSFER_Z = -0.05;
  var HEX_APOTHEM = 0.50;
  var HEX_CIRCUM = HEX_APOTHEM / Math.cos(Math.PI / 6); // ~0.5774
  var CH_DIST = 1.00; // Transfer center to process chamber center

  // 4 Process Chamber angles (0 = +Z, +90 deg = +X)
  var CH_ANGLES_DEG = [-60, -120, 120, 60];

  // ===========================================================================
  // 1. TRANSFER: Central Hexagonal Vacuum Transfer Chamber + Dual-Arm Robot
  // ===========================================================================
  function buildTransfer() {
    var group = new THREE.Group();
    group.name = 'Transfer_Chamber';
    group.position.set(0, 0, TRANSFER_Z);

    // --- Support Frame & Leveling Feet (Y = -0.85 to -0.18) ---
    var legItems = [];
    var footItems = [];
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3;
      var lx = Math.cos(a) * 0.44;
      var lz = Math.sin(a) * 0.44;
      legItems.push({ x: lx, y: -0.515, z: lz, sx: 0.045, sy: 0.67, sz: 0.045 });
      footItems.push({ x: lx, y: Y_FLOOR + 0.014, z: lz, sx: 0.042, sy: 0.028, sz: 0.042 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.frameSteel, legItems));
    group.add(buildInstanced(GEO_CYL12, MAT.darkTrim, footItems));

    // Lower hexagonal frame tie-ring
    group.add(enableShadows(new THREE.Mesh(
      createHexSlabGeo(0.46, 0.04, -0.70, 0.36, 0),
      MAT.frameSteel
    )));

    // Central magnetic-fluid vacuum robot drive motor housing descending below chamber
    group.add(makeCyl(0.14, 0.14, 0.36, 18, MAT.alumBody, 0, -0.36, 0));
    group.add(makeCyl(0.165, 0.165, 0.03, 18, MAT.stainless, 0, -0.20, 0));
    group.add(makeCyl(0.11, 0.11, 0.10, 16, MAT.darkTrim, 0, -0.56, 0));

    // --- Main Hexagonal Vacuum Chamber Body (Hollow Cavity: Y = -0.18 to +0.16) ---
    // Solid vacuum chamber floor plate: [-0.18, -0.09]
    group.add(enableShadows(new THREE.Mesh(
      createHexSlabGeo(HEX_CIRCUM, 0.09, -0.18, 0, 0.008),
      MAT.alumBody
    )));
    // Hollow hexagonal vacuum chamber walls: [-0.09, +0.16]
    group.add(enableShadows(new THREE.Mesh(
      createHexSlabGeo(HEX_CIRCUM, 0.25, -0.09, 0.415, 0.005),
      MAT.alumBody
    )));
    // Inner dark anodized vacuum liner floor ring
    group.add(makeCyl(0.41, 0.41, 0.012, 24, MAT.panelDark, 0, -0.086, 0));

    // 6 Facet Slit-Valve Mounting Flanges around the hexagon perimeter
    var flangeBolts = [];
    for (var f = 0; f < 6; f++) {
      var fDeg = f * 60; // 0=+Z, 60, 120, 180=-Z, 240, 300
      var fRad = (fDeg * Math.PI) / 180;
      var nx = Math.sin(fRad);
      var nz = Math.cos(fRad);
      var fGrp = new THREE.Group();
      fGrp.position.set(nx * HEX_APOTHEM, 0.02, nz * HEX_APOTHEM);
      fGrp.rotation.y = fRad;

      if (f === 0) {
        // Front face (+Z): dual loadlock slit port bezels
        fGrp.add(makeBox(0.21, 0.16, 0.024, MAT.stainless, -0.145, 0, 0.01));
        fGrp.add(makeBox(0.15, 0.034, 0.030, MAT.darkTrim, -0.145, 0.01, 0.012));
        fGrp.add(makeBox(0.21, 0.16, 0.024, MAT.stainless,  0.145, 0, 0.01));
        fGrp.add(makeBox(0.15, 0.034, 0.030, MAT.darkTrim,  0.145, 0.01, 0.012));
      } else if (f === 3) {
        // Rear face (-Z): vacuum gauge tree & service blank flange
        fGrp.add(makeBox(0.28, 0.16, 0.026, MAT.stainless, 0, 0, 0.01));
        fGrp.add(makeCyl(0.032, 0.032, 0.09, 12, MAT.stainless, -0.06, 0.03, 0.06));
        fGrp.add(makeCyl(0.024, 0.024, 0.07, 10, MAT.accentBlue, 0.06, 0.03, 0.05));
      } else {
        // 4 Process chamber slit port collars
        fGrp.add(makeBox(0.32, 0.16, 0.026, MAT.stainless, 0, 0, 0.01));
        fGrp.add(makeBox(0.22, 0.036, 0.032, MAT.darkTrim, 0, 0.01, 0.012));
      }
      group.add(fGrp);
    }

    // --- Internal Dual-Arm Vacuum Transfer Robot Holding Two 300mm Wafers ---
    var robotGrp = new THREE.Group();
    robotGrp.name = 'Vacuum_Transfer_Robot';
    robotGrp.position.set(0, -0.07, 0);

    // Central rotary hub turret
    robotGrp.add(makeCyl(0.088, 0.096, 0.13, 18, MAT.stainless, 0, 0.065, 0));
    robotGrp.add(makeCyl(0.065, 0.065, 0.025, 16, MAT.alumMachined, 0, 0.14, 0));

    var robotArms = [];
    var armConfigs = [
      { angle: -Math.PI * 0.34, y: 0.085, dir: 1 },
      { angle:  Math.PI * 0.66, y: 0.118, dir: -1 }
    ];

    for (var ai = 0; ai < armConfigs.length; ai++) {
      var cfg = armConfigs[ai];
      var arm = new THREE.Group();
      arm.rotation.y = cfg.angle;
      arm.position.y = cfg.y;

      // Upper frog-leg links
      var linkA = makeBox(0.028, 0.014, 0.15, MAT.alumMachined, -0.036, 0, 0.075);
      linkA.rotation.y = 0.22;
      arm.add(linkA);
      var linkB = makeBox(0.028, 0.014, 0.15, MAT.alumMachined,  0.036, 0, 0.075);
      linkB.rotation.y = -0.22;
      arm.add(linkB);

      // Elbow pivot pins
      arm.add(makeCyl(0.016, 0.016, 0.022, 10, MAT.stainless, -0.052, 0, 0.14));
      arm.add(makeCyl(0.016, 0.016, 0.022, 10, MAT.stainless,  0.052, 0, 0.14));

      // Forearm links converging on wrist
      var foreA = makeBox(0.024, 0.014, 0.14, MAT.stainless, -0.028, 0.008, 0.20);
      foreA.rotation.y = -0.24;
      arm.add(foreA);
      var foreB = makeBox(0.024, 0.014, 0.14, MAT.stainless,  0.028, 0.008, 0.20);
      foreB.rotation.y =  0.24;
      arm.add(foreB);

      // Ceramic forked end-effector blade + 300mm silicon wafer
      var wrist = new THREE.Group();
      wrist.position.set(0, 0.016, 0.255);
      wrist.add(makeCyl(0.024, 0.024, 0.018, 12, MAT.stainless, 0, 0, 0));
      wrist.add(makeBox(0.064, 0.007, 0.055, MAT.ceramic, 0, 0.004, 0.025));
      wrist.add(makeBox(0.016, 0.006, 0.11, MAT.ceramic, -0.032, 0.004, 0.095));
      wrist.add(makeBox(0.016, 0.006, 0.11, MAT.ceramic,  0.032, 0.004, 0.095));
      wrist.add(buildWafer(0.115, 0.012));
      arm.add(wrist);

      robotGrp.add(arm);
      robotArms.push({ wrist: wrist, baseZ: 0.255 });
    }
    group.add(robotGrp);

    // --- Removable Machined Top Lid (Lifts smoothly on explode via onExplode) ---
    var lidGrp = new THREE.Group();
    lidGrp.name = 'Transfer_Top_Lid';

    // Beveled hexagonal lid plate: [0.16, 0.215]
    lidGrp.add(enableShadows(new THREE.Mesh(
      createHexSlabGeo(HEX_CIRCUM + 0.012, 0.055, 0.16, 0, 0.008),
      MAT.alumMachined
    )));
    // Central recessed circular quartz inspection viewport + stainless clamp ring
    lidGrp.add(makeCyl(0.245, 0.255, 0.018, 24, MAT.stainless, 0, 0.222, 0));
    lidGrp.add(makeCyl(0.205, 0.205, 0.020, 24, MAT.glassTint, 0, 0.223, 0));

    // Perimeter hex flange bolts + viewport clamp bolts via InstancedMesh
    for (var b = 0; b < 18; b++) {
      var ba = (b / 18) * Math.PI * 2;
      flangeBolts.push({
        x: Math.cos(ba) * 0.228,
        y: 0.233,
        z: Math.sin(ba) * 0.228,
        sx: 0.009, sy: 0.008, sz: 0.009
      });
    }
    for (var h = 0; h < 6; h++) {
      var ha1 = (h * Math.PI) / 3;
      var ha2 = ((h + 1) * Math.PI) / 3;
      for (var s = 0; s < 4; s++) {
        var frac = (s + 0.5) / 4;
        var bx = (Math.cos(ha1) * (1 - frac) + Math.cos(ha2) * frac) * (HEX_CIRCUM - 0.045);
        var bz = (Math.sin(ha1) * (1 - frac) + Math.sin(ha2) * frac) * (HEX_CIRCUM - 0.045);
        flangeBolts.push({ x: bx, y: 0.218, z: bz, sx: 0.010, sy: 0.010, sz: 0.010 });
      }
    }
    lidGrp.add(buildInstanced(GEO_HEX_BOLT, MAT.darkTrim, flangeBolts));

    // 3 Lifting eyebolt bosses + pressure gauge on top lid
    for (var e = 0; e < 3; e++) {
      var ea = (e * 2 * Math.PI) / 3 + Math.PI / 6;
      var ex = Math.cos(ea) * 0.36;
      var ez = Math.sin(ea) * 0.36;
      lidGrp.add(makeCyl(0.022, 0.026, 0.025, 10, MAT.stainless, ex, 0.228, ez));
      var eye = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 14), MAT.stainless));
      eye.position.set(ex, 0.252, ez);
      eye.rotation.y = ea;
      lidGrp.add(eye);
    }

    group.add(lidGrp);

    // Zero-allocation explode hook: lifts top lid to reveal dual-arm robot & wafers
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      lidGrp.position.y = 0.62 * u;
      for (var k = 0; k < robotArms.length; k++) {
        robotArms[k].wrist.position.z = robotArms[k].baseZ + 0.055 * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // 2. LOADLOCK: Dual Vacuum Load Lock Chambers with Pneumatic Slit/Gate Valves
  // ===========================================================================
  function buildLoadLock(side) {
    // side = -1 (left) or +1 (right)
    var group = new THREE.Group();
    group.name = side < 0 ? 'LoadLock_Left' : 'LoadLock_Right';
    group.position.set(side * 0.145, 0, 0.715); // Spans Z = 0.45 to 0.98

    // Support legs & base cross-brace down to Y_FLOOR (-0.85)
    var legs = [
      { x: -0.095, y: -0.50, z: -0.18, sx: 0.032, sy: 0.70, sz: 0.032 },
      { x:  0.095, y: -0.50, z: -0.18, sx: 0.032, sy: 0.70, sz: 0.032 },
      { x: -0.095, y: -0.50, z:  0.18, sx: 0.032, sy: 0.70, sz: 0.032 },
      { x:  0.095, y: -0.50, z:  0.18, sx: 0.032, sy: 0.70, sz: 0.032 },
      { x:  0,     y: -0.74, z:  0,    sx: 0.21,  sy: 0.028, sz: 0.38 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.frameSteel, legs));

    // Main machined vacuum loadlock vessel body (Z in [-0.21, +0.21], Y in [-0.15, +0.16])
    group.add(makeBox(0.24, 0.31, 0.42, MAT.alumBody, 0, 0.005, 0));
    // Machined upper & lower flange collars
    group.add(makeBox(0.256, 0.026, 0.436, MAT.alumMachined, 0, 0.165, 0));
    group.add(makeBox(0.256, 0.022, 0.436, MAT.alumMachined, 0, -0.145, 0));

    // Top quartz inspection viewport + clamp bezel + bolts
    group.add(makeBox(0.16, 0.016, 0.24, MAT.stainless, 0, 0.184, 0));
    group.add(makeBox(0.125, 0.019, 0.20, MAT.glassTint, 0, 0.185, 0));

    var bolts = [];
    for (var bz = -2; bz <= 2; bz++) {
      bolts.push({ x: -0.074, y: 0.194, z: bz * 0.052, sx: 0.007, sy: 0.007, sz: 0.007 });
      bolts.push({ x:  0.074, y: 0.194, z: bz * 0.052, sx: 0.007, sy: 0.007, sz: 0.007 });
    }
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.darkTrim, bolts));

    // Front (+Z, EFEM side) & Rear (-Z, Transfer side) Pneumatic Slit / Gate Valves
    for (var s = -1; s <= 1; s += 2) {
      var vz = s * 0.238;
      // Gate valve housing block
      group.add(makeBox(0.248, 0.26, 0.052, MAT.stainless, 0, 0.01, vz));
      // Recessed wafer transfer slit aperture
      group.add(makeBox(0.16, 0.032, 0.058, MAT.darkTrim, 0, 0.03, vz));
      // Dual bottom pneumatic actuator cylinders driving the gate blade
      group.add(makeCyl(0.022, 0.022, 0.18, 10, MAT.alumMachined, -0.068, -0.20, vz));
      group.add(makeCyl(0.022, 0.022, 0.18, 10, MAT.alumMachined,  0.068, -0.20, vz));
      group.add(makeCyl(0.028, 0.028, 0.018, 10, MAT.accentBlue,  -0.068, -0.29, vz));
      group.add(makeCyl(0.028, 0.028, 0.018, 10, MAT.accentBlue,   0.068, -0.29, vz));
    }

    // Outer side N2 vent / roughing vacuum valve manifold & pressure sensor
    var sx = side * 0.135;
    group.add(makeCyl(0.024, 0.024, 0.16, 10, MAT.stainless, sx, -0.04, 0.06));
    group.add(makeCyl(0.030, 0.030, 0.04, 10, MAT.accentBlue, sx, 0.06, 0.06));
    group.add(makeBox(0.045, 0.075, 0.065, MAT.panelMid, sx, 0.02, -0.08));
    // Bottom vacuum pumping tee
    group.add(makeCyl(0.045, 0.045, 0.14, 12, MAT.stainless, 0, -0.22, 0));

    return group;
  }

  // ===========================================================================
  // 3. EFEM: Equipment Front-End Module (3 FOUP Load Ports + Atmospheric Robot)
  // ===========================================================================
  function buildEfem() {
    var group = new THREE.Group();
    group.name = 'EFEM_Front_End_Module';
    // Main enclosure spans X in [-0.83, +0.83], Z in [+0.98, +1.54], Y in [-0.85, +0.86]
    var Z_CENTER = 1.26;
    var EFEM_W = 1.66;
    var EFEM_D = 0.56;

    // --- Lower Base Plinth & Sub-Controller Bay (Y = -0.85 to -0.18) ---
    group.add(makeBox(EFEM_W, 0.07, EFEM_D, MAT.frameSteel, 0, Y_FLOOR + 0.035, Z_CENTER));
    group.add(makeBox(EFEM_W - 0.02, 0.60, EFEM_D - 0.02, MAT.panelLight, 0, -0.48, Z_CENTER));
    // Lower front service access panels & recessed louvers
    var frontPanels = [];
    for (var pi = -1; pi <= 1; pi++) {
      frontPanels.push({ x: pi * 0.52, y: -0.48, z: Z_CENTER + EFEM_D * 0.5 - 0.004, sx: 0.44, sy: 0.50, sz: 0.012 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.panelMid, frontPanels));

    // --- Upper Clean Mini-Environment Frame (Hollow Front/Side Viewable Bay: Y = -0.18 to +0.66) ---
    // Rear cleanroom wall (with dual loadlock docking cutouts)
    group.add(makeBox(EFEM_W, 0.84, 0.045, MAT.panelLight, 0, 0.24, 1.002));
    // Left & Right structural corner pillars + side glass panels
    var pillars = [
      { x: -0.80, y: 0.24, z: 1.01, sx: 0.06, sy: 0.84, sz: 0.06 },
      { x:  0.80, y: 0.24, z: 1.01, sx: 0.06, sy: 0.84, sz: 0.06 },
      { x: -0.80, y: 0.24, z: 1.51, sx: 0.06, sy: 0.84, sz: 0.06 },
      { x:  0.80, y: 0.24, z: 1.51, sx: 0.06, sy: 0.84, sz: 0.06 },
      // Front upper cross-header above load ports
      { x:  0,    y: 0.62, z: 1.515, sx: EFEM_W, sy: 0.08, sz: 0.05 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.panelMid, pillars));

    // Side polycarbonate/glass panels (slightly recessed)
    group.add(makeBox(0.018, 0.72, 0.44, MAT.glassTint, -0.81, 0.24, Z_CENTER));
    group.add(makeBox(0.018, 0.72, 0.44, MAT.glassTint,  0.81, 0.24, Z_CENTER));

    // Internal cleanroom deck floor
    group.add(makeBox(EFEM_W - 0.08, 0.03, EFEM_D - 0.08, MAT.stainless, 0, -0.17, Z_CENTER));

    // --- Internal Atmospheric Wafer-Handling Robot on Linear Track ---
    // Precision linear rail along X
    group.add(makeBox(1.24, 0.032, 0.11, MAT.frameSteel, 0, -0.14, Z_CENTER));
    group.add(makeBox(1.22, 0.010, 0.016, MAT.stainless, 0, -0.12, Z_CENTER - 0.034));
    group.add(makeBox(1.22, 0.010, 0.016, MAT.stainless, 0, -0.12, Z_CENTER + 0.034));

    var atmRobot = new THREE.Group();
    atmRobot.position.set(-0.08, -0.115, Z_CENTER);
    // Carriage & Z-axis telescopic column
    atmRobot.add(makeBox(0.16, 0.04, 0.14, MAT.alumMachined, 0, 0.02, 0));
    atmRobot.add(makeCyl(0.055, 0.062, 0.34, 16, MAT.alumBody, 0, 0.20, 0));
    atmRobot.add(makeCyl(0.042, 0.042, 0.10, 14, MAT.stainless, 0, 0.40, 0));
    // Articulated SCARA arm links
    var upperArm = makeBox(0.20, 0.024, 0.056, MAT.panelLight, 0.08, 0.43, 0);
    upperArm.rotation.y = 0.28;
    atmRobot.add(upperArm);
    var foreArm = makeBox(0.18, 0.020, 0.046, MAT.alumMachined, 0.16, 0.455, -0.07);
    foreArm.rotation.y = -0.65;
    atmRobot.add(foreArm);
    // Atmospheric end-effector + 300mm wafer
    var efBlade = new THREE.Group();
    efBlade.position.set(0.20, 0.47, -0.14);
    efBlade.add(makeBox(0.035, 0.008, 0.12, MAT.ceramic, 0, 0, 0));
    efBlade.add(buildWafer(0.105, 0.010));
    atmRobot.add(efBlade);
    group.add(atmRobot);

    // Side Optical Wafer Pre-Aligner inside left EFEM bay
    group.add(makeCyl(0.045, 0.055, 0.16, 14, MAT.alumBody, -0.62, -0.075, Z_CENTER - 0.04));
    group.add(makeCyl(0.022, 0.022, 0.05, 12, MAT.stainless, -0.62, 0.03, Z_CENTER - 0.04));
    group.add(makeBox(0.055, 0.09, 0.035, MAT.accentBlue, -0.62, 0.06, Z_CENTER - 0.12));

    // --- Top ULPA Fan Filter Unit (FFU) Hood & Signal Tower (Lifts on explode) ---
    var ffuGrp = new THREE.Group();
    ffuGrp.name = 'EFEM_FFU_Hood';
    ffuGrp.add(makeBox(EFEM_W + 0.02, 0.18, EFEM_D + 0.02, MAT.panelLight, 0, 0.75, Z_CENTER));
    ffuGrp.add(makeBox(EFEM_W - 0.08, 0.03, EFEM_D - 0.08, MAT.panelMid, 0, 0.855, Z_CENTER));
    // 3 Top FFU fan motor intake grilles
    var fanGrilles = [];
    for (var fi = -1; fi <= 1; fi++) {
      fanGrilles.push({ x: fi * 0.48, y: 0.874, z: Z_CENTER, sx: 0.16, sy: 0.014, sz: 0.16 });
    }
    ffuGrp.add(buildInstanced(GEO_CYL12, MAT.darkTrim, fanGrilles));

    // Front decorative cleanroom accent strip
    ffuGrp.add(makeBox(EFEM_W - 0.04, 0.024, 0.016, MAT.accentBlue, 0, 0.72, Z_CENTER + EFEM_D * 0.5 + 0.012));

    // 4-Color Signal Tower Light on front-right roof corner (reaches Y = +1.05)
    ffuGrp.add(makeCyl(0.014, 0.018, 0.09, 10, MAT.stainless, 0.72, 0.89, Z_CENTER + 0.16));
    ffuGrp.add(makeCyl(0.024, 0.024, 0.032, 12, MAT.ledBlue,  0.72, 0.945, Z_CENTER + 0.16));
    ffuGrp.add(makeCyl(0.024, 0.024, 0.032, 12, MAT.ledGreen, 0.72, 0.978, Z_CENTER + 0.16));
    ffuGrp.add(makeCyl(0.024, 0.024, 0.032, 12, MAT.ledAmber, 0.72, 1.011, Z_CENTER + 0.16));
    ffuGrp.add(makeCyl(0.024, 0.024, 0.026, 12, MAT.ledRed,   0.72, 1.040, Z_CENTER + 0.16));
    group.add(ffuGrp);

    // --- 3 Front 300mm FOUP Load Ports (X = -0.52, 0.00, +0.52; Z = 1.54 to 1.85) ---
    var foupPods = [];
    var lpXs = [-0.52, 0.0, 0.52];
    for (var li = 0; li < lpXs.length; li++) {
      var lx = lpXs[li];
      // Load port vertical pedestal cabinet
      group.add(makeBox(0.38, 0.78, 0.28, MAT.panelLight, lx, -0.46, 1.68));
      group.add(makeBox(0.34, 0.025, 0.29, MAT.alumMachined, lx, -0.06, 1.685));
      // BOLTS docking frame plate on EFEM front face
      group.add(makeBox(0.42, 0.52, 0.035, MAT.panelMid, lx, 0.22, 1.54));
      group.add(makeBox(0.30, 0.34, 0.042, MAT.darkTrim, lx, 0.18, 1.545));
      // Load port status LED bar (green/blue)
      group.add(makeBox(0.18, 0.016, 0.012, MAT.ledGreen, lx - 0.06, 0.44, 1.562));
      group.add(makeBox(0.08, 0.016, 0.012, MAT.ledBlue,  lx + 0.10, 0.44, 1.562));

      // Docked 300mm FOUP Wafer Carrier Pod (slides slightly forward on explode)
      var pod = new THREE.Group();
      pod.position.set(lx, -0.045, 1.71);
      // Kinematic base plate
      pod.add(makeBox(0.31, 0.022, 0.24, MAT.darkTrim, 0, 0.011, 0));
      // Main translucent-tinted FOUP shell
      pod.add(makeBox(0.32, 0.28, 0.26, MAT.panelLight, 0, 0.16, 0));
      // Front inspection window showing stacked wafers inside FOUP
      pod.add(makeBox(0.24, 0.20, 0.014, MAT.glassTint, 0, 0.16, 0.13));
      // Top OHT overhead hoist transport mushroom flange
      pod.add(makeBox(0.12, 0.018, 0.12, MAT.panelMid, 0, 0.31, 0));
      pod.add(makeBox(0.055, 0.026, 0.055, MAT.darkTrim, 0, 0.325, 0));
      pod.add(makeBox(0.11, 0.014, 0.11, MAT.panelMid, 0, 0.342, 0));
      // Side ergonomic carry handles
      pod.add(makeBox(0.016, 0.12, 0.03, MAT.accentBlue, -0.168, 0.16, 0));
      pod.add(makeBox(0.016, 0.12, 0.03, MAT.accentBlue,  0.168, 0.16, 0));
      group.add(pod);
      foupPods.push({ obj: pod, baseZ: 1.71 });
    }

    // Smoothly lift FFU hood & slide FOUP pods forward during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      ffuGrp.position.y = 0.36 * u;
      for (var k = 0; k < foupPods.length; k++) {
        foupPods[k].obj.position.z = foupPods[k].baseZ + 0.26 * u;
      }
      atmRobot.position.x = -0.08 + 0.16 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. CHAMBER: Cylindrical Etch / Deposition Process Chamber Module (4x)
  // ===========================================================================
  function buildProcessChamber(index, angleDeg) {
    var rad = (angleDeg * Math.PI) / 180;
    var dirX = Math.sin(rad);
    var dirZ = Math.cos(rad);
    var cx = dirX * CH_DIST;
    var cz = TRANSFER_Z + dirZ * CH_DIST;

    var group = new THREE.Group();
    group.name = 'Process_Chamber_' + (index + 1);
    group.position.set(cx, 0, cz);
    // Local -Z points directly back toward the central transfer chamber!
    group.rotation.y = rad;

    // --- Support Frame Stand (4 perimeter legs leaving bottom open for TMP) ---
    var legPts = [
      [-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]
    ];
    var standBoxes = [];
    var standFeet = [];
    for (var li = 0; li < legPts.length; li++) {
      var lx = legPts[li][0];
      var lz = legPts[li][1];
      standBoxes.push({ x: lx, y: -0.545, z: lz, sx: 0.038, sy: 0.61, sz: 0.038 });
      standFeet.push({ x: lx, y: Y_FLOOR + 0.014, z: lz, sx: 0.036, sy: 0.028, sz: 0.036 });
    }
    // Horizontal cross-ties at bottom & top of stand
    standBoxes.push({ x: 0, y: -0.76, z: -0.25, sx: 0.50, sy: 0.032, sz: 0.032 });
    standBoxes.push({ x: 0, y: -0.76, z:  0.25, sx: 0.50, sy: 0.032, sz: 0.032 });
    standBoxes.push({ x: -0.25, y: -0.76, z: 0, sx: 0.032, sy: 0.032, sz: 0.50 });
    standBoxes.push({ x:  0.25, y: -0.76, z: 0, sx: 0.032, sy: 0.032, sz: 0.50 });
    group.add(buildInstanced(GEO_BOX, MAT.frameSteel, standBoxes));
    group.add(buildInstanced(GEO_CYL12, MAT.darkTrim, standFeet));

    // Chamber mounting ring collar: [-0.26, -0.22]
    group.add(enableShadows(new THREE.Mesh(
      createRingWallGeo(0.35, 0.19, 0.04, -0.26, 24),
      MAT.frameSteel
    )));

    // --- Main Cylindrical Vacuum Process Chamber Body: [-0.22, +0.20] ---
    // Bottom annular chamber floor plate (central bore for turbo pump)
    group.add(enableShadows(new THREE.Mesh(
      createRingWallGeo(0.32, 0.145, 0.05, -0.22, 24),
      MAT.alumBody
    )));
    // Hollow cylindrical vacuum wall (R = 0.32 outer, 0.255 inner)
    group.add(enableShadows(new THREE.Mesh(
      createRingWallGeo(0.32, 0.255, 0.37, -0.17, 28),
      MAT.alumBody
    )));
    // Upper & lower machined vacuum flange rings
    group.add(enableShadows(new THREE.Mesh(
      createRingWallGeo(0.348, 0.255, 0.034, 0.17, 28),
      MAT.alumMachined
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingWallGeo(0.342, 0.255, 0.028, -0.215, 28),
      MAT.alumMachined
    )));
    // Exterior thermal heater-jacket band around chamber barrel
    group.add(enableShadows(new THREE.Mesh(
      createRingWallGeo(0.328, 0.321, 0.18, -0.08, 28),
      MAT.panelMid
    )));

    // --- Internal Electrostatic Chuck (ESC) Wafer Pedestal + 300mm Wafer ---
    group.add(makeCyl(0.065, 0.08, 0.18, 16, MAT.stainless, 0, -0.09, 0));
    group.add(makeCyl(0.185, 0.175, 0.048, 24, MAT.ceramic, 0, 0.022, 0));
    // Quartz focus/edge ring around wafer
    group.add(enableShadows(new THREE.Mesh(
      createRingWallGeo(0.182, 0.142, 0.016, 0.044, 24),
      MAT.glassTint
    )));
    group.add(buildWafer(0.138, 0.052));

    // --- Slit Valve Bridge Adapter on Transfer-Facing Side (local -Z) ---
    // Connects chamber outer wall (-0.32) to transfer facet (-0.50)
    group.add(makeBox(0.28, 0.18, 0.19, MAT.stainless, 0, 0.02, -0.405));
    group.add(makeBox(0.31, 0.21, 0.04, MAT.alumMachined, 0, 0.02, -0.325));
    // Vertical pneumatic slit-valve actuator cylinder underneath bridge
    group.add(makeCyl(0.026, 0.026, 0.17, 10, MAT.alumMachined, -0.085, -0.14, -0.41));
    group.add(makeCyl(0.026, 0.026, 0.17, 10, MAT.alumMachined,  0.085, -0.14, -0.41));

    // --- Side Optical Emission Spectroscopy (OES) Viewport & Capacitance Manometer ---
    // Viewport on local +X side
    var vp = makeCyl(0.052, 0.052, 0.075, 14, MAT.stainless, 0.335, 0.04, 0);
    vp.rotation.z = Math.PI * 0.5;
    group.add(vp);
    var vpGlass = makeCyl(0.036, 0.036, 0.082, 14, MAT.glassTint, 0.338, 0.04, 0);
    vpGlass.rotation.z = Math.PI * 0.5;
    group.add(vpGlass);
    // Pressure manometer on local -X side
    var manoPipe = makeCyl(0.018, 0.018, 0.08, 10, MAT.stainless, -0.34, 0.05, 0.06);
    manoPipe.rotation.z = Math.PI * 0.5;
    group.add(manoPipe);
    group.add(makeCyl(0.034, 0.034, 0.09, 12, MAT.accentBlue, -0.375, 0.10, 0.06));

    // --- Upper Plasma Lid, Ceramic Dielectric Dome & Copper ICP Coil (Lifts on explode) ---
    var lidGrp = new THREE.Group();
    lidGrp.name = 'Chamber_Plasma_Lid_' + (index + 1);

    // Bolted stainless/aluminum top lid flange: [0.204, 0.244]
    lidGrp.add(makeCyl(0.345, 0.348, 0.040, 28, MAT.alumMachined, 0, 0.224, 0));
    // 16 Flange hex bolts via InstancedMesh
    var lidBolts = [];
    for (var bi = 0; bi < 16; bi++) {
      var ba = (bi / 16) * Math.PI * 2;
      lidBolts.push({
        x: Math.cos(ba) * 0.312,
        y: 0.248,
        z: Math.sin(ba) * 0.312,
        sx: 0.010, sy: 0.010, sz: 0.010
      });
    }
    lidGrp.add(buildInstanced(GEO_HEX_BOLT, MAT.darkTrim, lidBolts));

    // Ceramic plasma source dielectric dome / showerhead housing: [0.244, 0.365]
    lidGrp.add(makeCyl(0.21, 0.245, 0.11, 24, MAT.ceramic, 0, 0.299, 0));
    lidGrp.add(makeCyl(0.16, 0.21, 0.028, 24, MAT.alumMachined, 0, 0.366, 0));

    // 3-turn Copper ICP RF induction coil rings wrapping the ceramic dome
    for (var ct = 0; ct < 3; ct++) {
      var coil = enableShadows(new THREE.Mesh(
        new THREE.TorusGeometry(0.248 - ct * 0.010, 0.010, 8, 28),
        MAT.copper
      ));
      coil.rotation.x = Math.PI * 0.5;
      coil.position.y = 0.270 + ct * 0.032;
      lidGrp.add(coil);
    }

    // Top central process gas injection nozzle hub
    lidGrp.add(makeCyl(0.055, 0.068, 0.032, 16, MAT.stainless, 0, 0.392, 0));

    group.add(lidGrp);

    // Lift plasma lid & ICP coil on explode to expose the ESC pedestal & wafer
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      lidGrp.position.y = 0.26 * u;
    };

    return group;
  }

  // ===========================================================================
  // 5. RF: RF Power Generator & Impedance Matching Network Box (4x, above chambers)
  // ===========================================================================
  function buildRfUnit(index, angleDeg) {
    var rad = (angleDeg * Math.PI) / 180;
    var dirX = Math.sin(rad);
    var dirZ = Math.cos(rad);
    var cx = dirX * CH_DIST;
    var cz = TRANSFER_Z + dirZ * CH_DIST;

    var group = new THREE.Group();
    group.name = 'RF_System_' + (index + 1);
    group.position.set(cx, 0, cz);
    group.rotation.y = rad;

    // --- RF Impedance Matching Network Box (directly above chamber dome: Y = 0.41..0.63) ---
    group.add(makeBox(0.26, 0.21, 0.24, MAT.alumBody, 0, 0.52, 0));
    group.add(makeBox(0.275, 0.022, 0.255, MAT.alumMachined, 0, 0.63, 0));
    // Copper RF output feedthrough collar & busbar descending to ICP coil
    group.add(makeCyl(0.032, 0.032, 0.055, 12, MAT.copper, 0, 0.405, 0));
    group.add(makeBox(0.022, 0.08, 0.012, MAT.copper, 0.09, 0.40, 0.06));
    // Dual stepper-motor vacuum variable capacitor tuning barrels on top of matchbox
    group.add(makeCyl(0.034, 0.034, 0.065, 12, MAT.darkTrim, -0.06, 0.67, -0.04));
    group.add(makeCyl(0.034, 0.034, 0.065, 12, MAT.darkTrim,  0.06, 0.67, -0.04));
    // Matchbox side heat-sink cooling fins via InstancedMesh
    var fins = [];
    for (var fi = -3; fi <= 3; fi++) {
      fins.push({ x: -0.136, y: 0.52, z: fi * 0.028, sx: 0.014, sy: 0.16, sz: 0.008 });
      fins.push({ x:  0.136, y: 0.52, z: fi * 0.028, sx: 0.014, sy: 0.16, sz: 0.008 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.stainless, fins));

    // --- Cantilevered RF Power Generator Chassis (outward +Z side: Y = 0.44..0.68) ---
    group.add(makeBox(0.24, 0.20, 0.22, MAT.panelLight, 0, 0.56, 0.26));
    // Mounting bracket rails connecting generator to matchbox
    group.add(makeBox(0.025, 0.03, 0.16, MAT.frameSteel, -0.10, 0.45, 0.15));
    group.add(makeBox(0.025, 0.03, 0.16, MAT.frameSteel,  0.10, 0.45, 0.15));
    // Front instrument bezel, digital readout & status LEDs on outward (+Z) face
    group.add(makeBox(0.20, 0.14, 0.012, MAT.panelDark, 0, 0.57, 0.372));
    group.add(makeBox(0.11, 0.045, 0.016, MAT.glassTint, -0.03, 0.59, 0.374));
    group.add(makeBox(0.022, 0.016, 0.018, MAT.ledGreen,  0.06, 0.60, 0.374));
    group.add(makeBox(0.022, 0.016, 0.018, MAT.ledAmber,  0.06, 0.57, 0.374));
    // Brass N-type RF coax connector & curved rigid coaxial jumper cable
    group.add(makeCyl(0.016, 0.016, 0.035, 10, MAT.brass, 0, 0.67, 0.22));
    group.add(makeCyl(0.016, 0.016, 0.035, 10, MAT.brass, 0, 0.65, 0.06));
    group.add(makeTube([
      [0, 0.68, 0.22],
      [0, 0.74, 0.18],
      [0, 0.74, 0.10],
      [0, 0.66, 0.06]
    ], 0.011, 14, 8, MAT.copper));

    return group;
  }

  // ===========================================================================
  // 6A. PUMP (4x): Under-Chamber Turbomolecular Pump + Pendulum Throttle Valve
  // ===========================================================================
  function buildTurboPump(index, angleDeg) {
    var rad = (angleDeg * Math.PI) / 180;
    var dirX = Math.sin(rad);
    var dirZ = Math.cos(rad);
    var cx = dirX * CH_DIST;
    var cz = TRANSFER_Z + dirZ * CH_DIST;

    var group = new THREE.Group();
    group.name = 'Turbo_Pump_' + (index + 1);
    group.position.set(cx, 0, cz);
    group.rotation.y = rad;

    // --- Motorized Pendulum / Throttle APC Valve (Y = -0.34 to -0.26) ---
    group.add(makeCyl(0.155, 0.155, 0.024, 18, MAT.stainless, 0, -0.272, 0));
    group.add(makeBox(0.28, 0.064, 0.24, MAT.alumMachined, 0.03, -0.314, 0));
    // Side stepper motor actuator for throttle blade
    group.add(makeCyl(0.044, 0.044, 0.11, 12, MAT.accentBlue, 0.15, -0.36, 0));

    // --- High-Vacuum Turbomolecular Pump (TMP) Body (Y = -0.68 to -0.34) ---
    group.add(makeCyl(0.142, 0.142, 0.022, 18, MAT.stainless, 0, -0.358, 0));
    group.add(makeCyl(0.122, 0.128, 0.26, 18, MAT.alumBody, 0, -0.495, 0));
    // Machined cooling fin rings around TMP barrel
    var finRings = [];
    for (var rf = 0; rf < 5; rf++) {
      finRings.push({ x: 0, y: -0.41 - rf * 0.042, z: 0, sx: 0.138, sy: 0.012, sz: 0.138 });
    }
    group.add(buildInstanced(GEO_CYL12, MAT.alumMachined, finRings));

    // Bottom magnetic bearing housing & side TMP power controller box
    group.add(makeCyl(0.095, 0.088, 0.075, 16, MAT.darkTrim, 0, -0.66, 0));
    group.add(makeBox(0.075, 0.15, 0.10, MAT.panelMid, -0.155, -0.52, 0));
    group.add(makeBox(0.012, 0.022, 0.032, MAT.ledGreen, -0.194, -0.47, 0));

    // Foreline roughing exhaust elbow & flexible stainless bellows stub (pointing inward -Z)
    group.add(makeTube([
      [0, -0.62, -0.09],
      [0, -0.62, -0.18],
      [0, -0.71, -0.22],
      [0, -0.75, -0.28]
    ], 0.026, 12, 8, MAT.stainless));

    return group;
  }

  // ===========================================================================
  // 6B. PUMP (1x): Floor-Standing Twin Dry Roughing Pump Skid
  // ===========================================================================
  function buildDryPumpSkid() {
    var group = new THREE.Group();
    group.name = 'Dry_Roughing_Pump_Skid';
    group.position.set(0, 0, -0.82); // X in [-0.36, +0.36], Z in [-1.04, -0.60]

    // Heavy painted steel skid frame with leveling pads (Y = -0.85 to -0.78)
    group.add(makeBox(0.72, 0.055, 0.44, MAT.frameSteel, 0, Y_FLOOR + 0.045, 0));
    var pads = [
      { x: -0.31, y: Y_FLOOR + 0.012, z: -0.17, sx: 0.04, sy: 0.024, sz: 0.04 },
      { x:  0.31, y: Y_FLOOR + 0.012, z: -0.17, sx: 0.04, sy: 0.024, sz: 0.04 },
      { x: -0.31, y: Y_FLOOR + 0.012, z:  0.17, sx: 0.04, sy: 0.024, sz: 0.04 },
      { x:  0.31, y: Y_FLOOR + 0.012, z:  0.17, sx: 0.04, sy: 0.024, sz: 0.04 }
    ];
    group.add(buildInstanced(GEO_CYL12, MAT.darkTrim, pads));

    // Twin Multi-Stage Dry Screw / Roots Vacuum Pump Modules (left & right)
    var ribItems = [];
    for (var s = -1; s <= 1; s += 2) {
      var px = s * 0.18;
      // Main pump stator block
      group.add(makeBox(0.26, 0.24, 0.32, MAT.panelMid, px, -0.64, 0.02));
      // Drive motor cylinder at front (+Z)
      var motor = makeCyl(0.088, 0.088, 0.16, 14, MAT.accentBlue, px, -0.65, 0.16);
      motor.rotation.x = Math.PI * 0.5;
      group.add(motor);
      // Cooling rib fins on top & sides of pump body
      for (var r = -3; r <= 3; r++) {
        ribItems.push({ x: px, y: -0.515, z: r * 0.036, sx: 0.25, sy: 0.018, sz: 0.012 });
      }
      // Top Roots booster lobe housing + vertical vacuum foreline inlet port
      group.add(makeCyl(0.068, 0.068, 0.22, 14, MAT.alumBody, px, -0.45, -0.02));
      group.add(makeCyl(0.045, 0.045, 0.08, 12, MAT.stainless, px, -0.37, -0.02));
      group.add(makeCyl(0.058, 0.058, 0.016, 12, MAT.stainless, px, -0.335, -0.02));
      // Rear exhaust silencer & N2 purge pressure gauge
      group.add(makeCyl(0.036, 0.036, 0.18, 10, MAT.stainless, px, -0.56, -0.18));
      group.add(makeCyl(0.022, 0.022, 0.014, 10, MAT.brass, px + s * 0.08, -0.49, 0.14));
    }
    group.add(buildInstanced(GEO_BOX, MAT.alumMachined, ribItems));

    // Cross-connecting stainless exhaust header manifold
    var hdr = makeCyl(0.028, 0.028, 0.44, 12, MAT.stainless, 0, -0.47, -0.18);
    hdr.rotation.z = Math.PI * 0.5;
    group.add(hdr);

    return group;
  }

  // ===========================================================================
  // 7. ELEC: Main Electrical & PLC Control Cabinet (Rear-Left)
  // ===========================================================================
  function buildElecCabinet() {
    var group = new THREE.Group();
    group.name = 'Electrical_Control_Cabinet';
    group.position.set(-1.36, 0, -1.46); // X in [-1.72, -1.00], Z in [-1.72, -1.20]

    var W = 0.72, D = 0.52, H = 1.60;
    // Steel plinth base (Y = -0.85 to -0.77)
    group.add(makeBox(W, 0.08, D, MAT.frameSteel, 0, Y_FLOOR + 0.04, 0));
    // Main sheet-metal enclosure (Y = -0.77 to +0.83)
    group.add(makeBox(W, H, D, MAT.panelLight, 0, -0.77 + H * 0.5, 0));
    // Top roof trim & cable gland bulkhead
    group.add(makeBox(W + 0.02, 0.03, D + 0.02, MAT.panelMid, 0, 0.845, 0));
    group.add(makeBox(0.38, 0.05, 0.22, MAT.frameSteel, -0.08, 0.88, -0.06));

    // Double hinged doors on front (+Z) & rear (-Z) inspection panels
    group.add(makeBox(0.325, 1.46, 0.018, MAT.panelMid, -0.172, 0.03, D * 0.5 + 0.008));
    group.add(makeBox(0.325, 1.46, 0.018, MAT.panelMid,  0.172, 0.03, D * 0.5 + 0.008));
    // Chrome swing handles & hinges
    var hardware = [
      { x: -0.045, y: 0.06, z: D * 0.5 + 0.024, sx: 0.022, sy: 0.14, sz: 0.018 },
      { x:  0.045, y: 0.06, z: D * 0.5 + 0.024, sx: 0.022, sy: 0.14, sz: 0.018 },
      { x: -0.34,  y:  0.54, z: D * 0.5 + 0.018, sx: 0.016, sy: 0.05, sz: 0.016 },
      { x: -0.34,  y: -0.46, z: D * 0.5 + 0.018, sx: 0.016, sy: 0.05, sz: 0.016 },
      { x:  0.34,  y:  0.54, z: D * 0.5 + 0.018, sx: 0.016, sy: 0.05, sz: 0.016 },
      { x:  0.34,  y: -0.46, z: D * 0.5 + 0.018, sx: 0.016, sy: 0.05, sz: 0.016 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.darkTrim, hardware));

    // Recessed HMI Operator Display Screen on upper-left door
    group.add(makeBox(0.24, 0.18, 0.022, MAT.darkTrim, -0.17, 0.44, D * 0.5 + 0.016));
    group.add(makeBox(0.20, 0.14, 0.025, MAT.glassTint, -0.17, 0.44, D * 0.5 + 0.018));

    // Main Rotary Disconnect Switch & Red EMO Mushroom Button on upper-right door
    group.add(makeBox(0.08, 0.08, 0.020, MAT.safetyYellow, 0.17, 0.48, D * 0.5 + 0.016));
    group.add(makeBox(0.055, 0.018, 0.032, MAT.ledRed, 0.17, 0.48, D * 0.5 + 0.026));
    group.add(makeCyl(0.032, 0.032, 0.018, 12, MAT.safetyYellow, 0.17, 0.35, D * 0.5 + 0.018));
    var emo = makeCyl(0.022, 0.022, 0.026, 12, MAT.ledRed, 0.17, 0.35, D * 0.5 + 0.028);
    emo.rotation.x = Math.PI * 0.5;
    group.add(emo);

    // Status indicator LEDs row
    group.add(makeCyl(0.012, 0.012, 0.016, 10, MAT.ledGreen, -0.22, 0.28, D * 0.5 + 0.02));
    group.add(makeCyl(0.012, 0.012, 0.016, 10, MAT.ledBlue,  -0.17, 0.28, D * 0.5 + 0.02));
    group.add(makeCyl(0.012, 0.012, 0.016, 10, MAT.ledAmber, -0.12, 0.28, D * 0.5 + 0.02));

    // Lower ventilation louver slats via InstancedMesh
    var louvers = [];
    for (var lv = 0; lv < 7; lv++) {
      louvers.push({ x: -0.17, y: -0.44 - lv * 0.032, z: D * 0.5 + 0.019, sx: 0.22, sy: 0.012, sz: 0.010 });
      louvers.push({ x:  0.17, y: -0.44 - lv * 0.032, z: D * 0.5 + 0.019, sx: 0.22, sy: 0.012, sz: 0.010 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.frameSteel, louvers));

    // Secondary status beacon light on top-right corner
    group.add(makeCyl(0.012, 0.014, 0.06, 10, MAT.stainless, 0.24, 0.88, 0.12));
    group.add(makeCyl(0.022, 0.022, 0.038, 12, MAT.ledGreen, 0.24, 0.925, 0.12));
    group.add(makeCyl(0.022, 0.022, 0.034, 12, MAT.ledAmber, 0.24, 0.960, 0.12));

    return group;
  }

  // ===========================================================================
  // 8. GASBOX: Process Gas Delivery Cabinet with Rows of MFCs & Micro-Tubing
  // ===========================================================================
  function buildGasBox() {
    var group = new THREE.Group();
    group.name = 'Gas_Box_MFC_Cabinet';
    group.position.set(-0.44, 0, -1.46); // X in [-0.82, -0.06], Z in [-1.71, -1.21]

    var W = 0.76, D = 0.50;
    // Lower plinth & frame shell (open front so 3 tiers of MFCs & tubing are visible!)
    group.add(makeBox(W, 0.08, D, MAT.frameSteel, 0, Y_FLOOR + 0.04, 0));
    // Rear stainless backplane wall
    group.add(makeBox(W, 1.38, 0.04, MAT.stainless, 0, -0.08, -D * 0.5 + 0.02));
    // Left & Right cabinet walls
    group.add(makeBox(0.04, 1.38, D, MAT.panelLight, -W * 0.5 + 0.02, -0.08, 0));
    group.add(makeBox(0.04, 1.38, D, MAT.panelLight,  W * 0.5 - 0.02, -0.08, 0));
    // Top roof & exhaust extraction plenum duct collar
    group.add(makeBox(W + 0.02, 0.05, D + 0.02, MAT.panelMid, 0, 0.635, 0));
    group.add(makeCyl(0.085, 0.095, 0.12, 16, MAT.stainless, 0, 0.71, -0.06));
    group.add(makeCyl(0.105, 0.105, 0.016, 16, MAT.alumMachined, 0, 0.77, -0.06));

    // --- 3 Tiers of Mass Flow Controllers (MFCs: 3 x 7 = 21 Gas Sticks) ---
    var mfcBodies = [];
    var mfcCaps = [];
    var mfcValves = [];
    var mfcPipes = [];
    var tierYs = [-0.46, -0.02, 0.36];

    for (var ti = 0; ti < tierYs.length; ti++) {
      var ty = tierYs[ti];
      // Horizontal stainless mounting din-rail & manifold substrate bar
      group.add(makeBox(W - 0.10, 0.036, 0.14, MAT.alumMachined, 0, ty - 0.09, -0.06));
      // Horizontal common supply/mixing header rail
      var header = makeCyl(0.014, 0.014, W - 0.14, 10, MAT.stainless, 0, ty + 0.115, -0.10);
      header.rotation.z = Math.PI * 0.5;
      group.add(header);

      for (var mi = -3; mi <= 3; mi++) {
        var mx = mi * 0.088;
        // MFC rectangular metallic body
        mfcBodies.push({ x: mx, y: ty, z: -0.02, sx: 0.046, sy: 0.13, sz: 0.12 });
        // Digital electronics cap / status top on each MFC
        mfcCaps.push({ x: mx, y: ty + 0.072, z: -0.02, sx: 0.048, sy: 0.022, sz: 0.124 });
        // Pneumatic ALD/diaphragm shutoff valve cylinders front & rear of each MFC
        mfcValves.push({ x: mx, y: ty - 0.03, z:  0.09, sx: 0.018, sy: 0.07, sz: 0.018 });
        mfcValves.push({ x: mx, y: ty - 0.03, z: -0.13, sx: 0.018, sy: 0.07, sz: 0.018 });
        // Vertical 1/4-inch stainless micro-tubing risers to upper manifold
        mfcPipes.push({ x: mx, y: ty + 0.05, z: -0.13, sx: 0.007, sy: 0.15, sz: 0.007 });
        mfcPipes.push({ x: mx, y: ty + 0.09, z:  0.09, sx: 0.007, sy: 0.12, sz: 0.007 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.alumBody, mfcBodies));
    group.add(buildInstanced(GEO_BOX, MAT.accentBlue, mfcCaps));
    group.add(buildInstanced(GEO_CYL12, MAT.stainless, mfcValves));
    group.add(buildInstanced(GEO_CYL8, MAT.stainless, mfcPipes));

    // Pressure regulator dial gauges along the bottom-front manifold bar
    var gauges = [];
    for (var gi = -2; gi <= 2; gi++) {
      gauges.push({ x: gi * 0.13, y: -0.64, z: 0.14, sx: 0.028, sy: 0.018, sz: 0.028, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_CYL12, MAT.brass, gauges));

    // Top-outward overhead gas delivery tubing bundle (4 curved stainless tubes)
    for (var gt = -1.5; gt <= 1.5; gt += 1.0) {
      group.add(makeTube([
        [gt * 0.08, 0.55, 0.08],
        [gt * 0.08, 0.68, 0.12],
        [gt * 0.08, 0.72, 0.24]
      ], 0.008, 10, 8, MAT.stainless));
    }

    // --- Front Framed Safety Glass Door (slides forward on explode to reveal MFCs) ---
    var doorGrp = new THREE.Group();
    doorGrp.position.set(0, -0.06, D * 0.5 + 0.01);
    doorGrp.add(makeBox(W - 0.04, 0.045, 0.022, MAT.panelMid, 0,  0.64, 0));
    doorGrp.add(makeBox(W - 0.04, 0.045, 0.022, MAT.panelMid, 0, -0.64, 0));
    doorGrp.add(makeBox(0.045, 1.32, 0.022, MAT.panelMid, -W * 0.5 + 0.042, 0, 0));
    doorGrp.add(makeBox(0.045, 1.32, 0.022, MAT.panelMid,  W * 0.5 - 0.042, 0, 0));
    // Translucent-style thin side sight strips leaving center crisp & legible
    doorGrp.add(makeBox(W - 0.16, 0.02, 0.016, MAT.accentBlue, 0, 0.58, 0.006));
    doorGrp.add(makeBox(0.022, 0.16, 0.022, MAT.darkTrim, W * 0.5 - 0.042, 0, 0.02));
    group.add(doorGrp);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      doorGrp.position.z = D * 0.5 + 0.01 + 0.28 * u;
    };

    return group;
  }

  // ===========================================================================
  // 9. CHILLER: Dual-Channel Recirculating Temperature Control Unit
  // ===========================================================================
  function buildChiller() {
    var group = new THREE.Group();
    group.name = 'Temperature_Chiller_Unit';
    group.position.set(0.48, 0, -1.46); // X in [+0.14, +0.82], Z in [-1.72, -1.20]

    var W = 0.68, D = 0.52, H = 1.16;
    // Heavy caster wheels & leveling feet under steel chassis base
    var wheels = [
      { x: -0.26, y: Y_FLOOR + 0.032, z: -0.19, sx: 0.032, sy: 0.028, sz: 0.032, rz: Math.PI * 0.5 },
      { x:  0.26, y: Y_FLOOR + 0.032, z: -0.19, sx: 0.032, sy: 0.028, sz: 0.032, rz: Math.PI * 0.5 },
      { x: -0.26, y: Y_FLOOR + 0.032, z:  0.19, sx: 0.032, sy: 0.028, sz: 0.032, rz: Math.PI * 0.5 },
      { x:  0.26, y: Y_FLOOR + 0.032, z:  0.19, sx: 0.032, sy: 0.028, sz: 0.032, rz: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_CYL12, MAT.darkTrim, wheels));
    group.add(makeBox(W, 0.06, D, MAT.frameSteel, 0, Y_FLOOR + 0.08, 0));

    // Main insulated chiller cabinet housing (Y = -0.74 to +0.42)
    group.add(makeBox(W, H, D, MAT.panelLight, 0, -0.74 + H * 0.5, 0));
    // Accent teal top fascia band
    group.add(makeBox(W + 0.012, 0.14, D + 0.012, MAT.accentTeal, 0, 0.32, 0));
    group.add(makeBox(W + 0.02, 0.028, D + 0.02, MAT.panelMid, 0, 0.43, 0));

    // Front Condenser Heat-Exchanger Louver Grille (InstancedMesh)
    group.add(makeBox(0.54, 0.56, 0.02, MAT.darkTrim, 0, -0.36, D * 0.5 + 0.004));
    var slats = [];
    for (var si = 0; si < 11; si++) {
      slats.push({ x: 0, y: -0.60 + si * 0.048, z: D * 0.5 + 0.014, sx: 0.50, sy: 0.016, sz: 0.014 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.panelMid, slats));

    // Front Dual-Zone Digital Temperature Controller Panel
    group.add(makeBox(0.46, 0.16, 0.022, MAT.panelDark, 0, 0.08, D * 0.5 + 0.01));
    group.add(makeBox(0.15, 0.06, 0.026, MAT.glassTint, -0.11, 0.09, D * 0.5 + 0.012));
    group.add(makeBox(0.15, 0.06, 0.026, MAT.glassTint,  0.11, 0.09, D * 0.5 + 0.012));
    group.add(makeBox(0.03, 0.016, 0.026, MAT.ledGreen, -0.18, 0.03, D * 0.5 + 0.012));
    group.add(makeBox(0.03, 0.016, 0.026, MAT.ledBlue,  -0.12, 0.03, D * 0.5 + 0.012));

    // Top Coolant Reservoir Fill Cap & Sight Level Gauge
    group.add(makeCyl(0.048, 0.052, 0.05, 14, MAT.darkTrim, -0.18, 0.465, 0.06));
    group.add(makeCyl(0.016, 0.016, 0.22, 10, MAT.glassTint, 0.27, 0.08, D * 0.5 + 0.018));

    // --- Insulated Coolant Supply & Return Hose Manifolds + Quick-Connects ---
    var portXs = [-0.14, -0.05, 0.05, 0.14];
    for (var pi = 0; pi < portXs.length; pi++) {
      var px = portXs[pi];
      var isSupply = (pi % 2 === 0);
      // Top brass quick-disconnect bulkhead fitting
      group.add(makeCyl(0.020, 0.022, 0.06, 10, MAT.brass, px, 0.47, -0.08));
      // Curved flexible braided coolant hose looping forward toward process chambers
      group.add(makeTube([
        [px, 0.49, -0.08],
        [px, 0.58, -0.02],
        [px, 0.56,  0.14],
        [px, 0.46,  0.24]
      ], 0.015, 14, 8, isSupply ? MAT.hoseBlue : MAT.hoseRed));
      // End coupling collar
      var endFit = makeCyl(0.020, 0.020, 0.032, 10, MAT.stainless, px, 0.45, 0.25);
      endFit.rotation.x = Math.PI * 0.35;
      group.add(endFit);
    }

    return group;
  }

  // ===========================================================================
  // 10. ABATEMENT: Point-of-Use Exhaust Gas Wet Scrubber / Abatement Tower
  // ===========================================================================
  function buildAbatement() {
    var group = new THREE.Group();
    group.name = 'Exhaust_Abatement_Scrubber';
    group.position.set(1.36, 0, -1.46); // X in [+1.03, +1.69], Z in [-1.76, -1.16]

    // Lower Containment Sump Tank & Steel Skid Base (Y = -0.85 to -0.35)
    group.add(makeBox(0.64, 0.06, 0.56, MAT.frameSteel, 0, Y_FLOOR + 0.03, 0));
    group.add(makeBox(0.60, 0.44, 0.52, MAT.panelLight, 0, -0.57, 0));
    group.add(makeBox(0.62, 0.03, 0.54, MAT.panelMid, 0, -0.34, 0));
    // Sump inspection window & status indicator panel
    group.add(makeBox(0.24, 0.14, 0.018, MAT.panelDark, -0.10, -0.52, 0.265));
    group.add(makeBox(0.18, 0.08, 0.022, MAT.glassTint, -0.10, -0.52, 0.268));
    group.add(makeBox(0.026, 0.016, 0.024, MAT.ledGreen, 0.14, -0.46, 0.265));
    group.add(makeBox(0.026, 0.016, 0.024, MAT.ledAmber, 0.19, -0.46, 0.265));

    // --- Main Vertical Cylindrical Packed-Bed Wet Scrubber Column (Y = -0.33 to +0.72) ---
    var colX = -0.07;
    var colZ = -0.02;
    group.add(makeCyl(0.185, 0.185, 1.04, 24, MAT.stainless, colX, 0.19, colZ));

    // 4 Bolted Section Flange Rings along the scrubber column
    var flangeYs = [-0.30, 0.04, 0.38, 0.70];
    var colBolts = [];
    for (var fi = 0; fi < flangeYs.length; fi++) {
      var fy = flangeYs[fi];
      group.add(makeCyl(0.215, 0.215, 0.026, 24, MAT.alumMachined, colX, fy, colZ));
      for (var bi = 0; bi < 12; bi++) {
        var ba = (bi / 12) * Math.PI * 2;
        colBolts.push({
          x: colX + Math.cos(ba) * 0.20,
          y: fy + 0.016,
          z: colZ + Math.sin(ba) * 0.20,
          sx: 0.008, sy: 0.008, sz: 0.008
        });
      }
    }
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.darkTrim, colBolts));

    // Circular sight-glass portholes on front of scrubber tower
    for (var si = 0; si < 2; si++) {
      var sy = 0.21 + si * 0.33;
      var port = makeCyl(0.042, 0.042, 0.045, 14, MAT.alumMachined, colX, sy, colZ + 0.175);
      port.rotation.x = Math.PI * 0.5;
      group.add(port);
      var pGlass = makeCyl(0.028, 0.028, 0.050, 14, MAT.glassTint, colX, sy, colZ + 0.178);
      pGlass.rotation.x = Math.PI * 0.5;
      group.add(pGlass);
    }

    // Top Mist-Eliminator Conical Reducer & Flanged Exhaust Vent Stack (reaches Y = +0.99)
    group.add(makeCyl(0.092, 0.185, 0.12, 22, MAT.stainless, colX, 0.77, colZ));
    group.add(makeCyl(0.092, 0.092, 0.15, 20, MAT.stainless, colX, 0.905, colZ));
    group.add(makeCyl(0.118, 0.118, 0.020, 20, MAT.alumMachined, colX, 0.985, colZ));
    // Exhaust butterfly damper handle on stack
    group.add(makeBox(0.10, 0.016, 0.016, MAT.accentBlue, colX + 0.11, 0.90, colZ));

    // --- Adjacent Thermal / Burn Reaction Chamber Column (+X side) ---
    var rxX = 0.20;
    var rxZ = 0.02;
    group.add(makeCyl(0.095, 0.095, 0.72, 18, MAT.panelMid, rxX, 0.03, rxZ));
    group.add(makeCyl(0.112, 0.112, 0.024, 18, MAT.alumMachined, rxX, 0.39, rxZ));
    group.add(makeCyl(0.112, 0.112, 0.024, 18, MAT.alumMachined, rxX, -0.32, rxZ));
    // Crossover quench duct connecting reaction chamber to wet scrubber
    group.add(makeTube([
      [rxX, 0.40, rxZ],
      [rxX, 0.52, rxZ],
      [colX + 0.16, 0.52, colZ]
    ], 0.036, 12, 10, MAT.stainless));

    // External Recirculation Spray Pipe Loop & Inlet Exhaust Pipe Stub
    group.add(makeTube([
      [colX - 0.18, -0.34, colZ + 0.10],
      [colX - 0.22, -0.10, colZ + 0.12],
      [colX - 0.22,  0.56, colZ + 0.12],
      [colX - 0.14,  0.56, colZ + 0.06]
    ], 0.016, 16, 8, MAT.hoseBlue));
    // Process exhaust inlet manifold stub (pointing toward dry pumps)
    group.add(makeTube([
      [rxX, 0.24, rxZ + 0.09],
      [rxX, 0.24, rxZ + 0.24],
      [rxX - 0.08, 0.16, rxZ + 0.28]
    ], 0.026, 10, 8, MAT.stainless));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Cluster Tool Components
  // Allowed IDs ONLY: efem, loadlock, transfer, chamber, rf, gasbox, pump, chiller, abatement, elec
  // ===========================================================================
  var parts = [];

  // 1. Central Transfer Chamber & Dual-Arm Vacuum Robot
  parts.push({
    id: 'transfer',
    obj: buildTransfer(),
    ex: [0, 0, 0]
  });

  // 2. Dual Vacuum Load Locks (Left & Right)
  parts.push({
    id: 'loadlock',
    obj: buildLoadLock(-1),
    ex: [-0.28, 0.12, 0.72]
  });
  parts.push({
    id: 'loadlock',
    obj: buildLoadLock(1),
    ex: [0.28, 0.12, 0.72]
  });

  // 3. Equipment Front-End Module (EFEM) with 3 FOUP Load Ports
  parts.push({
    id: 'efem',
    obj: buildEfem(),
    ex: [0, 0, 1.55]
  });

  // 4, 5, 6A. 4x Process Chambers + 4x RF Power/Match Units + 4x Under-Chamber Turbo Pumps
  for (var i = 0; i < CH_ANGLES_DEG.length; i++) {
    var deg = CH_ANGLES_DEG[i];
    var rad = (deg * Math.PI) / 180;
    var dx = Math.sin(rad);
    var dz = Math.cos(rad);

    parts.push({
      id: 'chamber',
      obj: buildProcessChamber(i, deg),
      ex: [+(dx * 1.15).toFixed(3), 0.10, +(dz * 1.15).toFixed(3)]
    });

    parts.push({
      id: 'rf',
      obj: buildRfUnit(i, deg),
      ex: [+(dx * 1.35).toFixed(3), 1.05, +(dz * 1.35).toFixed(3)]
    });

    parts.push({
      id: 'pump',
      obj: buildTurboPump(i, deg),
      ex: [+(dx * 1.15).toFixed(3), -0.88, +(dz * 1.15).toFixed(3)]
    });
  }

  // 6B. Floor-Standing Twin Dry Roughing Pump Skid
  parts.push({
    id: 'pump',
    obj: buildDryPumpSkid(),
    ex: [0, -1.05, -0.65]
  });

  // 7. Main Electrical & PLC Control Cabinet
  parts.push({
    id: 'elec',
    obj: buildElecCabinet(),
    ex: [-1.45, 0, -1.25]
  });

  // 8. Process Gas Delivery Cabinet & MFC Manifold
  parts.push({
    id: 'gasbox',
    obj: buildGasBox(),
    ex: [-0.45, 0.20, -1.55]
  });

  // 9. Recirculating Temperature Control Unit (Chiller)
  parts.push({
    id: 'chiller',
    obj: buildChiller(),
    ex: [0.55, -0.10, -1.55]
  });

  // 10. Exhaust Gas Abatement / Wet Scrubber Tower
  parts.push({
    id: 'abatement',
    obj: buildAbatement(),
    ex: [1.45, 0.15, -1.25]
  });

  return parts;
};
