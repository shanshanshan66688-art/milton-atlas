window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Generic 2.5D Advanced Package & HBM Interposer Substrate - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.hbm_sub = function (THREE) {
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
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Brand-neutral engineering palette legible on both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Organic ABF Substrate
    subMask: stdMat(0x5e676f, 0.40, 0.08),
    subBuildup: stdMat(0x50585e, 0.45, 0.08),
    subCore: stdMat(0x79838d, 0.52, 0.06),
    copper: stdMat(0xb87333, 0.26, 0.80),
    copperDark: stdMat(0xb87333, 0.33, 0.74),
    gold: stdMat(0xc9a66b, 0.22, 0.82),
    solder: stdMat(0xb0b6bc, 0.23, 0.76),
    mlccBulk: stdMat(0xb87333, 0.44, 0.10),
    mlccFine: stdMat(0xb87333, 0.46, 0.10),
    mlccCap: stdMat(0xbbc0c5, 0.24, 0.78),

    // C4 Bump Array
    c4Solder: stdMat(0xc2c7cb, 0.20, 0.78),
    c4Ubm: stdMat(0xc9a66b, 0.26, 0.80),

    // Silicon Interposer
    intBody: stdMat(0x717b84, 0.26, 0.56),
    intFloor: stdMat(0x606870, 0.34, 0.48),
    intTrace: stdMat(0xc9a66b, 0.24, 0.80),
    intPassiv: stdMat(0x8d969e, 0.32, 0.40),

    // Embedded Silicon Bridges
    bridgeSi: stdMat(0x848e97, 0.18, 0.70),
    bridgeRim: stdMat(0xa0a7ae, 0.22, 0.74),
    bridgeTrace: stdMat(0xc9a66b, 0.22, 0.82),

    // Multi-Layer Redistribution Layers (RDL M1 / M2 / M3)
    rdlSheet1: stdMat(0x808a93, 0.38, 0.18),
    rdlSheet2: stdMat(0x9098a0, 0.36, 0.18),
    rdlSheet3: stdMat(0x9fa7ae, 0.34, 0.20),
    rdlTraceM1: stdMat(0xb87333, 0.24, 0.80),
    rdlTraceM2: stdMat(0xc9a66b, 0.24, 0.80),
    rdlPadM3: stdMat(0xc9a66b, 0.22, 0.82),

    // Dual Side-by-Side Processor Dies & Simplified HBM Stack Location Blocks
    dieSi: stdMat(0x6f7982, 0.18, 0.72),
    dieSeal: stdMat(0xa2a9af, 0.24, 0.76),
    dieCore: stdMat(0x858e97, 0.22, 0.66),
    dieSub: stdMat(0x77828c, 0.26, 0.62),
    dieCache: stdMat(0x76808a, 0.24, 0.68),
    diePhy: stdMat(0x9ca3aa, 0.20, 0.74),
    dieIo: stdMat(0x6c767f, 0.26, 0.64),
    dieBottom: stdMat(0xb87333, 0.28, 0.76),
    hbmBase: stdMat(0x707a83, 0.24, 0.66),
    hbmBody: stdMat(0x8d959d, 0.22, 0.68),
    hbmGroove: stdMat(0x6c757e, 0.30, 0.58),
    hbmTop: stdMat(0x9ea5ac, 0.20, 0.72),

    // Perimeter Stiffener Ring & Top Machined Metal Heat Spreader Lid
    stiffAdh: stdMat(0x5e666e, 0.58, 0.10),
    stiffBody: stdMat(0xa6adb3, 0.27, 0.80),
    stiffCrown: stdMat(0xb7bcc1, 0.22, 0.82),
    stiffStep: stdMat(0x9199a1, 0.30, 0.76),
    ihsBody: stdMat(0xbbc0c5, 0.24, 0.82),
    ihsCrown: stdMat(0xc9cdd1, 0.20, 0.84),
    ihsCavity: stdMat(0x9da5ac, 0.32, 0.76),
    ihsPedestal: stdMat(0xb87333, 0.26, 0.82),
    timPad: stdMat(0x8d959d, 0.34, 0.60),
    timRib: stdMat(0xa9b0b6, 0.28, 0.68)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 core only)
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
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.05;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0 ? Math.max(0.008, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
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
      bevelSegments: bevelEnabled ? (opts.bevelSegments || 1) : 0,
      curveSegments: opts.curveSegments || 4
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

  // Extruded horizontal triangle from 3 world [x, z] points (CCW in shape (x, -z))
  function createTriangleMesh(pts, depth, yBottom, mat) {
    var shape = new THREE.Shape();
    shape.moveTo(pts[0][0], -pts[0][1]);
    shape.lineTo(pts[1][0], -pts[1][1]);
    shape.lineTo(pts[2][0], -pts[2][1]);
    shape.closePath();
    var geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return enableShadows(new THREE.Mesh(geo, mat));
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, useInstanceColor) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, count));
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
  // Master Parametric Dimensions
  // Assembled bounding box: 3.76 x 0.774 x 3.40 (centered at origin, Y up)
  // ---------------------------------------------------------------------------
  var SUB_W = 3.76;
  var SUB_D = 3.40;
  var Y_SUB_BOT = -0.320;
  var Y_SUB_TOP = -0.140;

  var C4_NX = 16;
  var C4_NZ = 11;
  var C4_SPAN_X = 2.70;
  var C4_SPAN_Z = 1.72;

  var INT_W = 3.04;
  var INT_D = 2.04;
  var Y_INT_BOT = -0.082;
  var Y_INT_TOP = 0.008;

  var RDL_W = 2.98;
  var RDL_D = 1.98;

  var DIE_W = 0.80;
  var DIE_D = 1.56;
  var DIE_CX = 0.45; // Dual side-by-side processor dies at x = -0.45 and +0.45
  var DIE_EX_X = 0.18;

  var HBM_W = 0.42;
  var HBM_D = 0.44;
  var HBM_CX = 1.18; // Six simplified HBM stack locations: 3 left, 3 right
  var HBM_ZS = [-0.54, 0.0, 0.54];
  var HBM_ZFAN = [-0.18, 0.0, 0.18];
  var HBM_EX_X = 0.42;

  var STIFF_W = 3.70;
  var STIFF_D = 3.34;
  var STIFF_WIN_W = 3.32;
  var STIFF_WIN_D = 2.74;

  // 9 Embedded Silicon Bridges (3 central die-to-die + 6 flanking die-to-HBM)
  var BRIDGES = [
    // 3 Central inter-die high-bandwidth silicon bridges
    { cx:  0.00, cz: -0.52, w: 0.30, d: 0.38, kind: 'center' },
    { cx:  0.00, cz:  0.00, w: 0.30, d: 0.38, kind: 'center' },
    { cx:  0.00, cz:  0.52, w: 0.30, d: 0.38, kind: 'center' },
    // 3 Left processor-to-HBM silicon bridges
    { cx: -0.91, cz: -0.54, w: 0.28, d: 0.34, kind: 'hbm' },
    { cx: -0.91, cz:  0.00, w: 0.28, d: 0.34, kind: 'hbm' },
    { cx: -0.91, cz:  0.54, w: 0.28, d: 0.34, kind: 'hbm' },
    // 3 Right processor-to-HBM silicon bridges
    { cx:  0.91, cz: -0.54, w: 0.28, d: 0.34, kind: 'hbm' },
    { cx:  0.91, cz:  0.00, w: 0.28, d: 0.34, kind: 'hbm' },
    { cx:  0.91, cz:  0.54, w: 0.28, d: 0.34, kind: 'hbm' }
  ];

  var POCKET_MARGIN = 0.024; // 0.012 clearance on every side of each silicon bridge
  var POCKET_HOLES = [];
  for (var bi = 0; bi < BRIDGES.length; bi++) {
    POCKET_HOLES.push({
      cx: BRIDGES[bi].cx,
      cz: BRIDGES[bi].cz,
      w: BRIDGES[bi].w + POCKET_MARGIN,
      d: BRIDGES[bi].d + POCKET_MARGIN,
      r: 0.012
    });
  }

  function inAnyPocket(x, z, pad) {
    for (var k = 0; k < POCKET_HOLES.length; k++) {
      var hl = POCKET_HOLES[k];
      if (
        Math.abs(x - hl.cx) < hl.w * 0.5 + pad &&
        Math.abs(z - hl.cz) < hl.d * 0.5 + pad
      ) {
        return true;
      }
    }
    return false;
  }

  // Shared unit geometries for InstancedMesh (tuned for crispness & <100k tri budget)
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_BALL_BGA = new THREE.SphereGeometry(0.048, 8, 4);
  var GEO_BALL_C4 = new THREE.SphereGeometry(0.029, 7, 4);
  var GEO_BALL_UBUMP = new THREE.SphereGeometry(0.011, 6, 3);
  var GEO_CYL_PAD = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_CYL_ROUND = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_CYL_TSV = new THREE.CylinderGeometry(0.013, 0.013, 0.088, 6);

  // ===========================================================================
  // 1. ABF: Multi-Layer Organic ABF Substrate + Bottom BGA Array + Top MLCCs
  // ===========================================================================
  function buildAbfSubstrate() {
    var group = new THREE.Group();
    group.name = 'ABF_Organic_Substrate';

    var subR = 0.11;
    var pin1 = 0.25;

    // 9-layer organic ABF buildup + copper planes + fiberglass core visible on all edges
    // Bottom solder mask: [-0.320, -0.304]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.016, SUB_D, subR, Y_SUB_BOT, {
        bevelSize: 0.004, bevelThickness: 0.003, pin1Chamfer: pin1
      }),
      MAT.subMask
    )));
    // Lower ABF buildup dielectric: [-0.304, -0.251]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.012, 0.053, SUB_D - 0.012, subR - 0.006, -0.304, {
        pin1Chamfer: pin1 - 0.006
      }),
      MAT.subBuildup
    )));
    // Exposed lower copper power/ground lamination bands
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.003, 0.006, SUB_D - 0.003, subR - 0.002, -0.289, {
        pin1Chamfer: pin1 - 0.002
      }),
      MAT.copper
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.003, 0.006, SUB_D - 0.003, subR - 0.002, -0.268, {
        pin1Chamfer: pin1 - 0.002
      }),
      MAT.copper
    )));
    // Central fiberglass / BT-resin core: [-0.251, -0.209]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.042, SUB_D, subR, -0.251, {
        pin1Chamfer: pin1
      }),
      MAT.subCore
    )));
    // Upper ABF buildup dielectric: [-0.209, -0.156]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.012, 0.053, SUB_D - 0.012, subR - 0.006, -0.209, {
        pin1Chamfer: pin1 - 0.006
      }),
      MAT.subBuildup
    )));
    // Exposed upper copper power/ground lamination bands
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.003, 0.006, SUB_D - 0.003, subR - 0.002, -0.196, {
        pin1Chamfer: pin1 - 0.002
      }),
      MAT.copper
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.003, 0.006, SUB_D - 0.003, subR - 0.002, -0.174, {
        pin1Chamfer: pin1 - 0.002
      }),
      MAT.copper
    )));
    // Top solder mask: [-0.156, -0.140]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.016, SUB_D, subR, -0.156, {
        bevelSize: 0.004, bevelThickness: 0.003, pin1Chamfer: pin1
      }),
      MAT.subMask
    )));

    // --- Bottom BGA Solder Ball Grid + Gold SMD Landing Pads ---
    var bgaBalls = [];
    var bgaPads = [];
    var bgaNX = 18;
    var bgaNZ = 16;
    var spanX = 3.34;
    var spanZ = 2.98;
    var halfX = spanX * 0.5;
    var halfZ = spanZ * 0.5;
    var pitchX = spanX / (bgaNX - 1);
    var pitchZ = spanZ / (bgaNZ - 1);

    for (var ix = 0; ix < bgaNX; ix++) {
      for (var iz = 0; iz < bgaNZ; iz++) {
        // Depopulate 4 diagonal corners (including Pin-1 chamfer clearance)
        var dxCorner = Math.abs(ix - (bgaNX - 1) * 0.5);
        var dzCorner = Math.abs(iz - (bgaNZ - 1) * 0.5);
        if (dxCorner + dzCorner > 14.2) continue;

        var bx = -halfX + ix * pitchX;
        var bz = -halfZ + iz * pitchZ;

        // Depopulate central cavity for land-side decoupling capacitors (LSCs)
        if (Math.abs(bx) < 0.62 && Math.abs(bz) < 0.48) continue;

        bgaBalls.push({ x: bx, y: -0.356, z: bz, sx: 1, sy: 0.86, sz: 1 });
        bgaPads.push({ x: bx, y: -0.323, z: bz, sx: 0.048, sy: 0.006, sz: 0.048 });
      }
    }
    group.add(buildInstanced(GEO_BALL_BGA, MAT.solder, bgaBalls));
    group.add(buildInstanced(GEO_CYL_PAD, MAT.gold, bgaPads));

    // --- Underside Land-Side Decoupling Capacitors (LSCs in central BGA cavity) ---
    var lscBodies = [];
    var lscCaps = [];
    for (var lx = -1.5; lx <= 1.5; lx += 1.0) {
      for (var lz = -1.5; lz <= 1.5; lz += 1.0) {
        var cx = lx * 0.28;
        var cz = lz * 0.22;
        lscBodies.push({ x: cx, y: -0.336, z: cz, sx: 0.092, sy: 0.032, sz: 0.064 });
        lscCaps.push({ x: cx - 0.056, y: -0.336, z: cz, sx: 0.022, sy: 0.034, sz: 0.068 });
        lscCaps.push({ x: cx + 0.056, y: -0.336, z: cz, sx: 0.022, sy: 0.034, sz: 0.068 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBulk, lscBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccCap, lscCaps));

    // --- Top Surface: Central C4 Copper Landing Pad Matrix (revealed when exploded) ---
    var c4Pads = [];
    for (var px = 0; px < C4_NX; px++) {
      var u = -C4_SPAN_X * 0.5 + (px / (C4_NX - 1)) * C4_SPAN_X;
      for (var pz = 0; pz < C4_NZ; pz++) {
        var v = -C4_SPAN_Z * 0.5 + (pz / (C4_NZ - 1)) * C4_SPAN_Z;
        c4Pads.push({ x: u, y: Y_SUB_TOP + 0.002, z: v, sx: 0.032, sy: 0.004, sz: 0.032 });
      }
    }
    group.add(buildInstanced(GEO_CYL_PAD, MAT.copper, c4Pads));

    // Recessed copper perimeter frame outlining the interposer footprint
    var fpFrame = [
      { x: 0, y: Y_SUB_TOP + 0.0015, z: -1.035, sx: 3.08, sy: 0.003, sz: 0.018 },
      { x: 0, y: Y_SUB_TOP + 0.0015, z:  1.035, sx: 3.08, sy: 0.003, sz: 0.018 },
      { x: -1.535, y: Y_SUB_TOP + 0.0015, z: 0, sx: 0.018, sy: 0.003, sz: 2.08 },
      { x:  1.535, y: Y_SUB_TOP + 0.0015, z: 0, sx: 0.018, sy: 0.003, sz: 2.08 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, fpFrame));

    // --- Top Surface: Exposed Copper Fan-Out Traces in the MLCC Moat ---
    var traces = [];
    for (var ti = -11; ti <= 11; ti++) {
      var tx = ti * 0.125;
      traces.push({ x: tx, y: Y_SUB_TOP + 0.0010, z: -1.20, sx: 0.015, sy: 0.002, sz: 0.30 });
      traces.push({ x: tx, y: Y_SUB_TOP + 0.0010, z:  1.20, sx: 0.015, sy: 0.002, sz: 0.30 });
    }
    for (var tj = -7; tj <= 7; tj++) {
      var tz = tj * 0.132;
      traces.push({ x: -1.59, y: Y_SUB_TOP + 0.0010, z: tz, sx: 0.11, sy: 0.002, sz: 0.014 });
      traces.push({ x:  1.59, y: Y_SUB_TOP + 0.0010, z: tz, sx: 0.11, sy: 0.002, sz: 0.014 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, traces));

    // --- Top Surface: MLCC Decoupling Capacitor Banks (North, South, East, West) ---
    var mlccBulkBodies = [];
    var mlccFineBodies = [];
    var mlccEndCaps = [];
    var mlccLandPads = [];

    function pushMLCC(x, z, lenX, lenZ, h, isBulk, alongX) {
      var yBody = Y_SUB_TOP + 0.0035 + h * 0.5;
      if (alongX) {
        var capW = lenX * 0.22;
        var bodyW = lenX - capW * 2;
        (isBulk ? mlccBulkBodies : mlccFineBodies).push({
          x: x, y: yBody, z: z, sx: bodyW, sy: h, sz: lenZ
        });
        mlccEndCaps.push({ x: x - (bodyW + capW) * 0.5, y: yBody, z: z, sx: capW, sy: h * 1.03, sz: lenZ * 1.04 });
        mlccEndCaps.push({ x: x + (bodyW + capW) * 0.5, y: yBody, z: z, sx: capW, sy: h * 1.03, sz: lenZ * 1.04 });
        mlccLandPads.push({ x: x - lenX * 0.38, y: Y_SUB_TOP + 0.0022, z: z, sx: capW * 1.3, sy: 0.004, sz: lenZ * 1.15 });
        mlccLandPads.push({ x: x + lenX * 0.38, y: Y_SUB_TOP + 0.0022, z: z, sx: capW * 1.3, sy: 0.004, sz: lenZ * 1.15 });
      } else {
        var capD = lenZ * 0.22;
        var bodyD = lenZ - capD * 2;
        (isBulk ? mlccBulkBodies : mlccFineBodies).push({
          x: x, y: yBody, z: z, sx: lenX, sy: h, sz: bodyD
        });
        mlccEndCaps.push({ x: x, y: yBody, z: z - (bodyD + capD) * 0.5, sx: lenX * 1.04, sy: h * 1.03, sz: capD });
        mlccEndCaps.push({ x: x, y: yBody, z: z + (bodyD + capD) * 0.5, sx: lenX * 1.04, sy: h * 1.03, sz: capD });
        mlccLandPads.push({ x: x, y: Y_SUB_TOP + 0.0022, z: z - lenZ * 0.38, sx: lenX * 1.15, sy: 0.004, sz: capD * 1.3 });
        mlccLandPads.push({ x: x, y: Y_SUB_TOP + 0.0022, z: z + lenZ * 0.38, sx: lenX * 1.15, sy: 0.004, sz: capD * 1.3 });
      }
    }

    // North & South 2-row decoupling banks inside stiffener window (|z| < 1.37)
    for (var s = -1; s <= 1; s += 2) {
      // Row 1 (inner, radial along Z): fine decoupling caps
      for (var r1 = -10; r1 <= 10; r1++) {
        if (Math.abs(r1) === 5) continue; // Power-domain group gap
        pushMLCC(r1 * 0.130, s * 1.13, 0.048, 0.088, 0.032, false, false);
      }
      // Row 2 (outer, tangential along X): larger bulk decoupling caps
      for (var r2 = -7; r2 <= 7; r2++) {
        if (Math.abs(r2) === 4) continue;
        pushMLCC(r2 * 0.180, s * 1.27, 0.118, 0.062, 0.042, true, true);
      }
    }

    // East & West decoupling columns alongside HBM banks (clear of interposer 1.52 & stiffener 1.66)
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var c1 = -5; c1 <= 5; c1++) {
        if (c1 === 0) continue;
        pushMLCC(sx * 1.59, c1 * 0.165, 0.060, 0.104, 0.034, false, false);
      }
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBulk, mlccBulkBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccFine, mlccFineBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccCap, mlccEndCaps));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, mlccLandPads));

    // --- Pin-1 Gold Orientation Triangle & Optical Alignment Fiducials ---
    group.add(createTriangleMesh(
      [[-1.56, 1.30], [-1.43, 1.30], [-1.56, 1.17]],
      0.004,
      Y_SUB_TOP + 0.0005,
      MAT.gold
    ));

    var fiducials = [
      { x:  1.52, y: Y_SUB_TOP + 0.002, z:  1.25, sx: 0.044, sy: 0.004, sz: 0.044 },
      { x: -1.52, y: Y_SUB_TOP + 0.002, z: -1.25, sx: 0.044, sy: 0.004, sz: 0.044 },
      { x:  1.52, y: Y_SUB_TOP + 0.002, z: -1.25, sx: 0.044, sy: 0.004, sz: 0.044 }
    ];
    group.add(buildInstanced(GEO_CYL_ROUND, MAT.gold, fiducials));

    return group;
  }

  // ===========================================================================
  // 2. C4: Controlled-Collapse Chip Connection (C4) Bump Array (InstancedMesh)
  // Spans cleanly between ABF C4 pads (-0.136) and Interposer underside (-0.082)
  // ===========================================================================
  function buildC4Array() {
    var group = new THREE.Group();
    group.name = 'C4_Solder_Bump_Array';

    var c4Balls = [];
    var c4UbmTop = [];

    for (var ix = 0; ix < C4_NX; ix++) {
      var bx = -C4_SPAN_X * 0.5 + (ix / (C4_NX - 1)) * C4_SPAN_X;
      for (var iz = 0; iz < C4_NZ; iz++) {
        var bz = -C4_SPAN_Z * 0.5 + (iz / (C4_NZ - 1)) * C4_SPAN_Z;
        // Slightly oblate C4 bump sphere: [-0.135, -0.084]
        c4Balls.push({ x: bx, y: -0.1095, z: bz, sx: 1.0, sy: 0.88, sz: 1.0 });
        // Copper-nickel Under-Bump Metallization (UBM) collar pad at interposer interface: [-0.087, -0.082]
        c4UbmTop.push({ x: bx, y: -0.0845, z: bz, sx: 0.030, sy: 0.005, sz: 0.030 });
      }
    }

    group.add(buildInstanced(GEO_BALL_C4, MAT.c4Solder, c4Balls));
    group.add(buildInstanced(GEO_CYL_PAD, MAT.c4Ubm, c4UbmTop));

    return group;
  }

  // ===========================================================================
  // 3. INTERPOSER: Thin Silicon Interposer with Carved Bridge Cavities,
  //    Through-Silicon Vias (TSVs), and Fine-Pitch Surface Routing Texture
  // ===========================================================================
  function buildInterposer() {
    var group = new THREE.Group();
    group.name = 'Silicon_Interposer';

    // Bottom backside redistribution rim: [-0.082, -0.076]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(INT_W - 0.016, 0.006, INT_D - 0.016, 0.032, Y_INT_BOT),
      MAT.copper
    )));
    // Lower continuous silicon carrier base beneath bridge cavities: [-0.076, -0.044]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(INT_W, 0.032, INT_D, 0.038, -0.076),
      MAT.intFloor
    )));
    // Mid-plane copper routing edge band visible around perimeter: [-0.053, -0.048]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(INT_W + 0.004, 0.005, INT_D + 0.004, 0.038, -0.053),
      MAT.copper
    )));
    // Upper silicon interposer wafer with 9 real carved cavities for embedded silicon bridges: [-0.044, +0.008]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(INT_W, 0.052, INT_D, 0.038, -0.044, {
        holes: POCKET_HOLES,
        curveSegments: 4
      }),
      MAT.intBody
    )));

    // Gleaming copper bonding floor inside every carved bridge pocket (revealed when bridges lift!)
    var pocketBeds = [];
    for (var pi = 0; pi < POCKET_HOLES.length; pi++) {
      var hl = POCKET_HOLES[pi];
      pocketBeds.push({
        x: hl.cx,
        y: -0.043,
        z: hl.cz,
        sx: hl.w - 0.016,
        sy: 0.002,
        sz: hl.d - 0.016
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, pocketBeds));

    // --- Through-Silicon Vias (TSVs): Vertical Copper Pillars outside pockets ---
    var tsvs = [];
    var tsvNX = 16;
    var tsvNZ = 11;
    for (var tx = 0; tx < tsvNX; tx++) {
      var px = -1.42 + (tx / (tsvNX - 1)) * 2.84;
      for (var tz = 0; tz < tsvNZ; tz++) {
        var pz = -0.92 + (tz / (tsvNZ - 1)) * 1.84;
        if (inAnyPocket(px, pz, 0.032)) continue;
        tsvs.push({ x: px, y: -0.0355, z: pz });
      }
    }
    group.add(buildInstanced(GEO_CYL_TSV, MAT.intTrace, tsvs));

    // --- Fine-Pitch Surface Routing Texture on Interposer Top ([+0.008, +0.010]) ---
    var tracesX = [];
    var tracesZ = [];
    var passivRibs = [];

    // Perimeter copper power/ground guard ring
    tracesX.push({ x: 0, y: Y_INT_TOP + 0.0009, z: -0.985, sx: INT_W - 0.08, sy: 0.0014, sz: 0.016 });
    tracesX.push({ x: 0, y: Y_INT_TOP + 0.0009, z:  0.985, sx: INT_W - 0.08, sy: 0.0014, sz: 0.016 });
    tracesZ.push({ x: -1.485, y: Y_INT_TOP + 0.0014, z: 0, sx: 0.016, sy: 0.0014, sz: INT_D - 0.08 });
    tracesZ.push({ x:  1.485, y: Y_INT_TOP + 0.0014, z: 0, sx: 0.016, sy: 0.0014, sz: INT_D - 0.08 });

    // North & South dense fine-pitch SerDes/I/O fan-out routing stripes (outside all pockets)
    for (var side = -1; side <= 1; side += 2) {
      for (var fi = -16; fi <= 16; fi++) {
        if (fi % 8 === 0 && fi !== 0) continue;
        tracesZ.push({
          x: fi * 0.082,
          y: Y_INT_TOP + 0.0010,
          z: side * 0.87,
          sx: 0.010,
          sy: 0.0012,
          sz: 0.17
        });
      }
      // Subtle horizontal bus rail separating active zone from I/O margin
      passivRibs.push({
        x: 0,
        y: Y_INT_TOP + 0.0004,
        z: side * 0.765,
        sx: 2.86,
        sy: 0.0008,
        sz: 0.014
      });
    }

    // Core silicon corridors under Left & Right Processor Dies (|x| in [0.22, 0.70]): dense fine traces
    for (var dSide = -1; dSide <= 1; dSide += 2) {
      // Longitudinal Z power/clock trunks
      for (var cxIdx = 0; cxIdx < 6; cxIdx++) {
        var rx = dSide * (0.24 + cxIdx * 0.088);
        tracesZ.push({
          x: rx,
          y: Y_INT_TOP + 0.0013,
          z: 0,
          sx: 0.009,
          sy: 0.0011,
          sz: 1.44
        });
      }
      // Fine transverse X distribution traces
      for (var rzIdx = -8; rzIdx <= 8; rzIdx++) {
        tracesX.push({
          x: dSide * 0.46,
          y: Y_INT_TOP + 0.0007,
          z: rzIdx * 0.086,
          sx: 0.48,
          sy: 0.0010,
          sz: 0.008
        });
      }
      // Outer HBM-zone fine routing corridors (|x| in [1.12, 1.42])
      for (var hxIdx = 0; hxIdx < 4; hxIdx++) {
        tracesZ.push({
          x: dSide * (1.13 + hxIdx * 0.095),
          y: Y_INT_TOP + 0.0011,
          z: 0,
          sx: 0.009,
          sy: 0.0011,
          sz: 1.46
        });
      }
      for (var hzIdx = -7; hzIdx <= 7; hzIdx++) {
        tracesX.push({
          x: dSide * 1.27,
          y: Y_INT_TOP + 0.0006,
          z: hzIdx * 0.102,
          sx: 0.30,
          sy: 0.0010,
          sz: 0.008
        });
      }
    }

    // Inter-pocket narrow bridge-separator routing traces (z = ±0.265)
    for (var zs = -1; zs <= 1; zs += 2) {
      passivRibs.push({ x: 0, y: Y_INT_TOP + 0.0005, z: zs * 0.265, sx: 2.84, sy: 0.0009, sz: 0.012 });
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.intPassiv, passivRibs));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.intTrace, tracesX));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.intTrace, tracesZ));

    return group;
  }

  // ===========================================================================
  // 4. BRIDGE: Embedded Local Silicon Interconnect Bridges (9 instances)
  // Seated flush inside the 9 carved pockets of the interposer at t = 0
  // ===========================================================================
  function buildBridge(spec, idx) {
    var group = new THREE.Group();
    group.name = 'Silicon_Bridge_' + spec.kind + '_' + idx;
    group.position.set(spec.cx, 0, spec.cz);

    var y0 = -0.040;
    var h = 0.045; // Top of slab at +0.005 (flush inside interposer top +0.008)

    // Beveled sapphire-crystalline silicon bridge slab
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(spec.w, h, spec.d, 0.010, y0, {
        bevelSize: 0.003, bevelThickness: 0.0025, curveSegments: 3
      }),
      MAT.bridgeSi
    )));

    // Top silicon metallization rim plate
    group.add(makeBoxMesh(spec.w - 0.022, 0.0016, spec.d - 0.022, MAT.bridgeRim, 0, y0 + h + 0.0008, 0));

    // Ultra-dense parallel copper-gold horizontal interconnect lanes spanning left-to-right
    var laneCount = spec.kind === 'center' ? 12 : 10;
    var laneSpanZ = spec.d - 0.064;
    var lanes = [];
    for (var l = 0; l < laneCount; l++) {
      var lz = -laneSpanZ * 0.5 + (l / (laneCount - 1)) * laneSpanZ;
      lanes.push({
        x: 0,
        y: y0 + h + 0.0024,
        z: lz,
        sx: spec.w - 0.044,
        sy: 0.0016,
        sz: 0.0075
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.bridgeTrace, lanes));

    // Fine-pitch micro-bump landing pad columns along both left & right bridge ends
    var padRows = spec.kind === 'center' ? 7 : 6;
    var padSpanZ = spec.d - 0.060;
    var topPads = [];
    for (var endSide = -1; endSide <= 1; endSide += 2) {
      for (var col = 0; col < 2; col++) {
        var px = endSide * (spec.w * 0.5 - 0.024 - col * 0.022);
        for (var r = 0; r < padRows; r++) {
          var pz = -padSpanZ * 0.5 + (r / (padRows - 1)) * padSpanZ;
          topPads.push({
            x: px,
            y: y0 + h + 0.0032,
            z: pz,
            sx: 0.009,
            sy: 0.0020,
            sz: 0.009
          });
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.c4Solder, topPads));

    // Underside TSV / power landing contacts visible when orbiting beneath lifted bridges
    var botPads = [];
    for (var bx = -1; bx <= 1; bx++) {
      for (var bz = -1; bz <= 1; bz++) {
        botPads.push({
          x: bx * (spec.w * 0.28),
          y: y0 - 0.0008,
          z: bz * (spec.d * 0.26),
          sx: 0.016,
          sy: 0.0016,
          sz: 0.016
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, botPads));

    return group;
  }

  // ===========================================================================
  // 5. RDL: Multi-Layer Fine-Pitch Redistribution Sheets (3 stacked thin sheets)
  // M1: Horizontal X-routing | M2: Orthogonal Z-routing & vias | M3: Top Pad Redistribution
  // ===========================================================================
  function buildRdlLayer(layerIdx) {
    var group = new THREE.Group();
    group.name = 'RDL_Layer_M' + (layerIdx + 1);

    // Non-overlapping thin stacked vertical bounds in closed state:
    // M1: [0.011, 0.0255] | M2: [0.027, 0.0431] | M3: [0.045, 0.0628]
    var sheetY0 = layerIdx === 0 ? 0.0134 : (layerIdx === 1 ? 0.0310 : 0.0490);
    var sheetH = 0.0090;
    var sheetTop = sheetY0 + sheetH;
    var sheetMat = layerIdx === 0 ? MAT.rdlSheet1 : (layerIdx === 1 ? MAT.rdlSheet2 : MAT.rdlSheet3);

    // Thin precision dielectric redistribution sheet
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(RDL_W, sheetH, RDL_D, 0.034, sheetY0, { curveSegments: 4 }),
      sheetMat
    )));

    // Perimeter copper edge seal ring on every RDL sheet
    var rimY = sheetTop + 0.0009;
    var rimItems = [
      { x: 0, y: rimY, z: -RDL_D * 0.5 + 0.022, sx: RDL_W - 0.04, sy: 0.0016, sz: 0.014 },
      { x: 0, y: rimY, z:  RDL_D * 0.5 - 0.022, sx: RDL_W - 0.04, sy: 0.0016, sz: 0.014 },
      { x: -RDL_W * 0.5 + 0.022, y: rimY, z: 0, sx: 0.014, sy: 0.0016, sz: RDL_D - 0.04 },
      { x:  RDL_W * 0.5 - 0.022, y: rimY, z: 0, sx: 0.014, sy: 0.0016, sz: RDL_D - 0.04 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, rimItems));

    // Underside vertical copper micro-via pillars connecting to the sheet/interposer below
    var vias = [];
    var viaH = layerIdx === 0 ? 0.0024 : 0.0040;
    var viaY = sheetY0 - viaH * 0.5;
    for (var vx = -6; vx <= 6; vx++) {
      for (var vz = -4; vz <= 4; vz++) {
        // Skip outer corners slightly for clean rounded shape margin
        if (Math.abs(vx) === 6 && Math.abs(vz) === 4) continue;
        vias.push({
          x: vx * 0.228,
          y: viaY,
          z: vz * 0.220,
          sx: 0.014,
          sy: viaH,
          sz: 0.014
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, vias));

    if (layerIdx === 0) {
      // --- M1: Dense Horizontal (X-axis) Redistribution Routing ---
      var m1Traces = [];
      // Fine parallel horizontal bus lanes across processor & HBM footprint zones
      for (var m1z = -10; m1z <= 10; m1z++) {
        var lz = m1z * 0.072;
        // Center die-to-die horizontal interconnect traces
        m1Traces.push({ x: 0, y: sheetTop + 0.0012, z: lz, sx: 1.62, sy: 0.0018, sz: 0.009 });
        // Left & right die-to-HBM horizontal escape traces
        m1Traces.push({ x: -1.12, y: sheetTop + 0.0012, z: lz, sx: 0.54, sy: 0.0018, sz: 0.0085 });
        m1Traces.push({ x:  1.12, y: sheetTop + 0.0012, z: lz, sx: 0.54, sy: 0.0018, sz: 0.0085 });
      }
      // North & South horizontal power distribution buses
      for (var ns = -1; ns <= 1; ns += 2) {
        for (var bRow = 0; bRow < 3; bRow++) {
          m1Traces.push({
            x: 0,
            y: sheetTop + 0.0012,
            z: ns * (0.81 + bRow * 0.052),
            sx: 2.74,
            sy: 0.0018,
            sz: 0.014
          });
        }
      }
      group.add(buildInstanced(GEO_UNIT_BOX, MAT.rdlTraceM1, m1Traces));
    } else if (layerIdx === 1) {
      // --- M2: Orthogonal Vertical (Z-axis) Routing & Power Mesh ---
      var m2Traces = [];
      for (var m2x = -16; m2x <= 16; m2x++) {
        var lx = m2x * 0.086;
        // Continuous Z-axis orthogonal signal/power traces
        m2Traces.push({ x: lx, y: sheetTop + 0.0012, z: 0, sx: 0.0095, sy: 0.0018, sz: 1.78 });
      }
      // Power-domain bus divider rails framing the two processor dies & flanking HBM lanes
      var dividers = [
        { x: 0, y: sheetTop + 0.0022, z: -0.82, sx: 2.80, sy: 0.0016, sz: 0.018 },
        { x: 0, y: sheetTop + 0.0022, z:  0.82, sx: 2.80, sy: 0.0016, sz: 0.018 },
        { x: -0.89, y: sheetTop + 0.0022, z: 0, sx: 0.018, sy: 0.0016, sz: 1.66 },
        { x:  0.89, y: sheetTop + 0.0022, z: 0, sx: 0.018, sy: 0.0016, sz: 1.66 }
      ];
      group.add(buildInstanced(GEO_UNIT_BOX, MAT.rdlTraceM2, m2Traces));
      group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, dividers));
    } else {
      // --- M3: Top Micro-Bump Landing Footprints & Escape Fingers ---
      var m3Frames = [];
      var m3Pads = [];

      // Footprint outlines + landing pad arrays for the 2 central processor dies
      for (var ds = -1; ds <= 1; ds += 2) {
        var dcx = ds * DIE_CX;
        m3Frames.push({ x: dcx, y: sheetTop + 0.0011, z: -DIE_D * 0.5, sx: DIE_W, sy: 0.0016, sz: 0.012 });
        m3Frames.push({ x: dcx, y: sheetTop + 0.0011, z:  DIE_D * 0.5, sx: DIE_W, sy: 0.0016, sz: 0.012 });
        m3Frames.push({ x: dcx - DIE_W * 0.5, y: sheetTop + 0.0011, z: 0, sx: 0.012, sy: 0.0016, sz: DIE_D });
        m3Frames.push({ x: dcx + DIE_W * 0.5, y: sheetTop + 0.0011, z: 0, sx: 0.012, sy: 0.0016, sz: DIE_D });

        for (var dx = -2; dx <= 2; dx++) {
          for (var dz = -4; dz <= 4; dz++) {
            m3Pads.push({
              x: dcx + dx * 0.145,
              y: sheetTop + 0.0020,
              z: dz * 0.165,
              sx: 0.022,
              sy: 0.0024,
              sz: 0.022
            });
          }
        }
      }

      // Footprint outlines + landing pad arrays for the 6 flanking HBM stack blocks
      for (var hs = -1; hs <= 1; hs += 2) {
        var hcx = hs * HBM_CX;
        for (var hr = 0; hr < HBM_ZS.length; hr++) {
          var hcz = HBM_ZS[hr];
          m3Frames.push({ x: hcx, y: sheetTop + 0.0011, z: hcz - HBM_D * 0.5, sx: HBM_W, sy: 0.0016, sz: 0.011 });
          m3Frames.push({ x: hcx, y: sheetTop + 0.0011, z: hcz + HBM_D * 0.5, sx: HBM_W, sy: 0.0016, sz: 0.011 });
          m3Frames.push({ x: hcx - HBM_W * 0.5, y: sheetTop + 0.0011, z: hcz, sx: 0.011, sy: 0.0016, sz: HBM_D });
          m3Frames.push({ x: hcx + HBM_W * 0.5, y: sheetTop + 0.0011, z: hcz, sx: 0.011, sy: 0.0016, sz: HBM_D });

          for (var px = -1; px <= 1; px++) {
            for (var pz = -1; pz <= 1; pz++) {
              m3Pads.push({
                x: hcx + px * 0.12,
                y: sheetTop + 0.0020,
                z: hcz + pz * 0.13,
                sx: 0.020,
                sy: 0.0024,
                sz: 0.020
              });
            }
          }
        }
      }

      // Short I/O escape routing fingers along North & South margins
      for (var ef = -11; ef <= 11; ef++) {
        m3Frames.push({ x: ef * 0.118, y: sheetTop + 0.0010, z: -0.88, sx: 0.010, sy: 0.0014, sz: 0.14 });
        m3Frames.push({ x: ef * 0.118, y: sheetTop + 0.0010, z:  0.88, sx: 0.010, sy: 0.0014, sz: 0.14 });
      }

      group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, m3Frames));
      group.add(buildInstanced(GEO_UNIT_BOX, MAT.rdlPadM3, m3Pads));
    }

    return group;
  }

  // ===========================================================================
  // 6A. GPU PART 1: Side-by-Side Generic Compute Processor Dies (2 instances)
  // ===========================================================================
  function buildProcessorDie(side) {
    var group = new THREE.Group();
    group.name = side < 0 ? 'Processor_Die_Left' : 'Processor_Die_Right';
    group.position.set(side * DIE_CX, 0, 0);

    var innerDir = -side; // Toward center die-to-die seam
    var outerDir = side;  // Toward outer HBM stacks

    // Active flip-chip metallization underside: [0.085, 0.090]
    group.add(makeBoxMesh(DIE_W - 0.036, 0.005, DIE_D - 0.036, MAT.dieBottom, 0, 0.0875, 0));

    // Flip-chip micro-bump array under processor die: [0.064, 0.086]
    var uBumps = [];
    // Core power/signal micro-bump grid (5 x 9 = 45)
    for (var ix = -2; ix <= 2; ix++) {
      for (var iz = -4; iz <= 4; iz++) {
        uBumps.push({ x: ix * 0.125, y: 0.075, z: iz * 0.155, sx: 1.0, sy: 0.90, sz: 1.0 });
      }
    }
    // Dense die-to-die interconnect PHY micro-bump columns along inner edge (2 x 9 = 18)
    for (var ic = 0; ic < 2; ic++) {
      var nx = innerDir * (DIE_W * 0.5 - 0.034 - ic * 0.028);
      for (var nz = -4; nz <= 4; nz++) {
        uBumps.push({ x: nx, y: 0.075, z: nz * 0.150, sx: 0.82, sy: 0.88, sz: 0.82 });
      }
    }
    // Dense memory PHY micro-bump columns along outer HBM-facing edge (2 x 9 = 18)
    for (var hc = 0; hc < 2; hc++) {
      var hx = outerDir * (DIE_W * 0.5 - 0.034 - hc * 0.028);
      for (var hz = -4; hz <= 4; hz++) {
        uBumps.push({ x: hx, y: 0.075, z: hz * 0.150, sx: 0.82, sy: 0.88, sz: 0.82 });
      }
    }
    group.add(buildInstanced(GEO_BALL_UBUMP, MAT.c4Solder, uBumps));

    // Main beveled crystalline silicon die body: [0.090, 0.209]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(DIE_W, 0.119, DIE_D, 0.016, 0.090, {
        bevelSize: 0.007, bevelThickness: 0.006, curveSegments: 4
      }),
      MAT.dieSi
    )));

    // Top surface generic architectural micro-relief: [0.209, 0.215]
    var yTop = 0.2112;
    var relH = 0.0040;

    // Raised metallic perimeter seal ring
    var sealParts = [
      { x: 0, y: yTop, z: -DIE_D * 0.5 + 0.022, sx: DIE_W - 0.032, sy: relH, sz: 0.015 },
      { x: 0, y: yTop, z:  DIE_D * 0.5 - 0.022, sx: DIE_W - 0.032, sy: relH, sz: 0.015 },
      { x: -DIE_W * 0.5 + 0.022, y: yTop, z: 0, sx: 0.015, sy: relH, sz: DIE_D - 0.032 },
      { x:  DIE_W * 0.5 - 0.022, y: yTop, z: 0, sx: 0.015, sy: relH, sz: DIE_D - 0.032 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieSeal, sealParts));

    // Inner-edge 3 die-to-die PHY transceiver blocks (aligned with central silicon bridges)
    var phyBlocks = [];
    var centerZs = [-0.52, 0.0, 0.52];
    for (var ci = 0; ci < centerZs.length; ci++) {
      phyBlocks.push({
        x: innerDir * (DIE_W * 0.5 - 0.072),
        y: yTop + 0.0004,
        z: centerZs[ci],
        sx: 0.074,
        sy: relH + 0.0008,
        sz: 0.34
      });
    }
    // Outer-edge 3 HBM memory controller / PHY blocks (aligned with flanking bridges & HBMs)
    for (var hi = 0; hi < HBM_ZS.length; hi++) {
      phyBlocks.push({
        x: outerDir * (DIE_W * 0.5 - 0.072),
        y: yTop + 0.0004,
        z: HBM_ZS[hi],
        sx: 0.074,
        sy: relH + 0.0008,
        sz: 0.32
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.diePhy, phyBlocks));

    // North & South High-Speed I/O SerDes Strips
    group.add(makeBoxMesh(0.54, relH, 0.080, MAT.dieIo, 0, yTop, -0.695));
    group.add(makeBoxMesh(0.54, relH, 0.080, MAT.dieIo, 0, yTop,  0.695));

    // Central Shared Cache & Interconnect Fabric Spine
    group.add(makeBoxMesh(0.074, relH + 0.0008, 1.24, MAT.dieCache, 0, yTop + 0.0004, 0));

    // 8 Compute Cluster Tiles (2 cols x 4 rows) + 2x2 sub-core blocks each
    var coreTiles = [];
    var subBlocks = [];
    var colXs = [-0.156, 0.156];
    var rowZs = [-0.465, -0.155, 0.155, 0.465];
    for (var gx = 0; gx < colXs.length; gx++) {
      for (var gz = 0; gz < rowZs.length; gz++) {
        var tcx = colXs[gx];
        var tcz = rowZs[gz];
        coreTiles.push({ x: tcx, y: yTop, z: tcz, sx: 0.205, sy: relH, sz: 0.270 });

        for (var sx = -0.5; sx <= 0.5; sx += 1.0) {
          for (var sz = -0.5; sz <= 0.5; sz += 1.0) {
            subBlocks.push({
              x: tcx + sx * 0.090,
              y: yTop + 0.0020,
              z: tcz + sz * 0.118,
              sx: 0.072,
              sy: 0.0026,
              sz: 0.096
            });
          }
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieCore, coreTiles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieSub, subBlocks));

    return group;
  }

  // ===========================================================================
  // 6B. GPU PART 2: Simplified Flanking HBM Stack Location Blocks (6 instances)
  // Assigned to id 'gpu' per spec; coplanar top (y = 0.215) with processor dies
  // ===========================================================================
  function buildHbmPlaceholder(side, rowIdx) {
    var group = new THREE.Group();
    group.name = 'HBM_Footprint_' + (side < 0 ? 'L' : 'R') + rowIdx;
    group.position.set(side * HBM_CX, 0, HBM_ZS[rowIdx]);

    var procFacingDir = -side;

    // Underside micro-bump array connecting to RDL M3 & flanking silicon bridge: [0.065, 0.085]
    var baseBumps = [];
    for (var ix = -1; ix <= 1; ix++) {
      for (var iz = -1; iz <= 1; iz++) {
        baseBumps.push({ x: ix * 0.115, y: 0.075, z: iz * 0.125, sx: 0.90, sy: 0.85, sz: 0.90 });
      }
    }
    // Extra dense interface micro-bump column along processor-facing edge
    for (var pz = -1.5; pz <= 1.5; pz += 1.0) {
      baseBumps.push({
        x: procFacingDir * 0.175,
        y: 0.075,
        z: pz * 0.085,
        sx: 0.78,
        sy: 0.85,
        sz: 0.78
      });
    }
    group.add(buildInstanced(GEO_BALL_UBUMP, MAT.c4Solder, baseBumps));

    // Base buffer logic die pedestal step: [0.086, 0.106]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(HBM_W, 0.020, HBM_D, 0.012, 0.086, {
        bevelSize: 0.003, bevelThickness: 0.002, curveSegments: 3
      }),
      MAT.hbmBase
    )));
    // Copper PHY interface strip on processor-facing ledge of base die
    group.add(makeBoxMesh(0.032, 0.003, 0.35, MAT.copper, procFacingDir * 0.184, 0.107, 0));

    // Simplified monolithic HBM stack body: [0.106, 0.211]
    var stackW = 0.372;
    var stackD = 0.392;
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(stackW, 0.105, stackD, 0.010, 0.106, {
        bevelSize: 0.003, bevelThickness: 0.0025, curveSegments: 3
      }),
      MAT.hbmBody
    )));

    // Four crisp horizontal stack-tier indicator bands around the simplified block
    var bandYs = [0.126, 0.146, 0.166, 0.186];
    var bands = [];
    for (var bi2 = 0; bi2 < bandYs.length; bi2++) {
      bands.push({
        x: 0,
        y: bandYs[bi2],
        z: 0,
        sx: stackW + 0.004,
        sy: 0.0035,
        sz: stackD + 0.004
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.hbmGroove, bands));

    // Top simplified 4-quadrant memory bank relief + central copper TSV spine: [0.211, 0.215]
    var topBanks = [
      { x: -0.095, y: 0.2128, z: -0.098, sx: 0.122, sy: 0.0032, sz: 0.142 },
      { x:  0.095, y: 0.2128, z: -0.098, sx: 0.122, sy: 0.0032, sz: 0.142 },
      { x: -0.095, y: 0.2128, z:  0.098, sx: 0.122, sy: 0.0032, sz: 0.142 },
      { x:  0.095, y: 0.2128, z:  0.098, sx: 0.122, sy: 0.0032, sz: 0.142 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.hbmTop, topBanks));
    group.add(makeBoxMesh(0.036, 0.0035, 0.33, MAT.copper, 0, 0.2130, 0));

    return group;
  }

  // ===========================================================================
  // 7A. LID PART 1: Machined Metal Perimeter Stiffener Ring
  // Mounts on the outer rim of the ABF substrate ([-0.138, +0.214])
  // ===========================================================================
  function buildStiffenerRing() {
    var group = new THREE.Group();
    group.name = 'Metal_Stiffener_Ring';

    var outerR = 0.10;
    var winR = 0.08;
    var pin1 = 0.24;

    // 1. Structural epoxy adhesive seal gasket: [-0.138, -0.128]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(STIFF_W - 0.04, 0.010, STIFF_D - 0.04, outerR - 0.015, -0.138, {
        pin1Chamfer: pin1 - 0.015,
        holes: [{ cx: 0, cz: 0, w: STIFF_WIN_W + 0.03, d: STIFF_WIN_D + 0.03, r: winR }]
      }),
      MAT.stiffAdh
    )));

    // 2. Main machined satin metal stiffener body: [-0.128, +0.188]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(STIFF_W, 0.316, STIFF_D, outerR, -0.128, {
        pin1Chamfer: pin1,
        holes: [{ cx: 0, cz: 0, w: STIFF_WIN_W, d: STIFF_WIN_D, r: winR }]
      }),
      MAT.stiffBody
    )));

    // 3. Stepped upper crown flange (precision seating rim for IHS lid): [+0.188, +0.210]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(STIFF_W - 0.04, 0.022, STIFF_D - 0.04, outerR - 0.015, 0.188, {
        pin1Chamfer: pin1 - 0.02,
        holes: [{ cx: 0, cz: 0, w: STIFF_WIN_W + 0.04, d: STIFF_WIN_D + 0.04, r: winR }]
      }),
      MAT.stiffCrown
    )));

    // 4. Inner machined shoulder accent lip sitting on exposed inner ledge: [+0.188, +0.193]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(STIFF_WIN_W + 0.036, 0.005, STIFF_WIN_D + 0.036, winR + 0.005, 0.188, {
        holes: [{ cx: 0, cz: 0, w: STIFF_WIN_W + 0.004, d: STIFF_WIN_D + 0.004, r: winR }]
      }),
      MAT.stiffStep
    )));

    // 5. Four Corner Tooling / Alignment Dowel Collars on Wide North & South Flanges
    var collarCoords = [
      [-1.44, -1.51],
      [ 1.44, -1.51],
      [-1.44,  1.51],
      [ 1.44,  1.51]
    ];
    var outerCollars = [];
    var innerBores = [];
    for (var ci = 0; ci < collarCoords.length; ci++) {
      outerCollars.push({ x: collarCoords[ci][0], y: 0.212, z: collarCoords[ci][1], sx: 0.068, sy: 0.004, sz: 0.068 });
      innerBores.push({ x: collarCoords[ci][0], y: 0.2135, z: collarCoords[ci][1], sx: 0.036, sy: 0.003, sz: 0.036 });
    }
    group.add(buildInstanced(GEO_CYL_ROUND, MAT.stiffStep, outerCollars));
    group.add(buildInstanced(GEO_CYL_ROUND, MAT.stiffAdh, innerBores));

    // 6. North/South Machined Flange Structural Trim Bars & East/West Side Index Tabs
    var detailBars = [
      { x: 0, y: 0.212, z: -1.51, sx: 2.28, sy: 0.004, sz: 0.052 },
      { x: 0, y: 0.212, z:  1.51, sx: 2.28, sy: 0.004, sz: 0.052 },
      { x: -1.854, y: 0.030, z: 0, sx: 0.008, sy: 0.11, sz: 0.36 },
      { x:  1.854, y: 0.030, z: 0, sx: 0.008, sy: 0.11, sz: 0.36 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.stiffStep, detailBars));

    // 7. Pin-1 Gold Orientation Triangle cleanly inset inside Front-Left Chamfered Top Flange
    group.add(createTriangleMesh(
      [[-1.74, 1.44], [-1.60, 1.58], [-1.60, 1.44]],
      0.0035,
      0.210,
      MAT.gold
    ));

    return group;
  }

  // ===========================================================================
  // 7B. LID PART 2: Top Machined Metal Heat Spreader (IHS) + Underside TIM Layer
  // TIM sub-assembly smoothly detaches slightly below IHS copper pedestals via onExplode(t)
  // ===========================================================================
  function buildHeatSpreaderLid() {
    var group = new THREE.Group();
    group.name = 'Integrated_Heat_Spreader_Lid';

    var flangeW = 3.64;
    var flangeD = 3.28;
    var flangeR = 0.09;
    var pin1 = 0.21;

    // 1. Underside perimeter seal bead resting on stiffener crown: [+0.216, +0.224]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(flangeW - 0.04, 0.008, flangeD - 0.04, flangeR - 0.01, 0.216, {
        pin1Chamfer: pin1 - 0.01,
        holes: [{ cx: 0, cz: 0, w: 3.34, d: 2.76, r: 0.075 }]
      }),
      MAT.stiffAdh
    )));

    // 2. Lower machined perimeter skirt framing the recessed die cavity: [+0.224, +0.258]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(flangeW, 0.034, flangeD, flangeR, 0.224, {
        pin1Chamfer: pin1,
        holes: [{ cx: 0, cz: 0, w: 3.08, d: 2.16, r: 0.075 }]
      }),
      MAT.ihsCavity
    )));

    // 3. Solid horizontal thermal spreader mid-plate closing the cavity ceiling: [+0.258, +0.274]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(flangeW - 0.02, 0.016, flangeD - 0.02, flangeR, 0.258, {
        pin1Chamfer: pin1,
        bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 1
      }),
      MAT.ihsBody
    )));

    // 4. Stepped beveled main heat-spreader crown: [+0.274, +0.376]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(3.18, 0.102, 2.60, 0.14, 0.274, {
        bevelSize: 0.042, bevelThickness: 0.030, bevelSegments: 2, curveSegments: 5
      }),
      MAT.ihsBody
    )));

    // 5. Brushed top thermal contact plateau (crisp machined chamfer highlight): [+0.376, +0.388]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(2.84, 0.012, 2.26, 0.10, 0.376, {
        bevelSize: 0.014, bevelThickness: 0.0045, bevelSegments: 1, curveSegments: 5
      }),
      MAT.ihsCrown
    )));

    // 6. Flange corner alignment dimples, subtle pressure-relief vent tab & Pin-1 marker
    var flangeFeatures = [
      { x: -1.66, y: 0.2755, z: -1.46, sx: 0.046, sy: 0.003, sz: 0.046 },
      { x:  1.66, y: 0.2755, z: -1.46, sx: 0.046, sy: 0.003, sz: 0.046 },
      { x:  1.66, y: 0.2755, z:  1.46, sx: 0.046, sy: 0.003, sz: 0.046 }
    ];
    group.add(buildInstanced(GEO_CYL_ROUND, MAT.stiffStep, flangeFeatures));
    // Subtle pressure-equalization vent slot accent on north flange
    group.add(makeBoxMesh(0.20, 0.003, 0.030, MAT.stiffAdh, 0, 0.2755, -1.52));
    // Pin-1 orientation gold triangle on front-left lid flange
    group.add(createTriangleMesh(
      [[-1.70, 1.43], [-1.58, 1.55], [-1.58, 1.43]],
      0.003,
      0.274,
      MAT.gold
    ));

    // 7. Underside Machined Copper Thermal Contact Pedestals: [+0.230, +0.258]
    var pedestals = [];
    // Two large pedestals above the 2 central processor dies
    pedestals.push({ x: -DIE_CX, y: 0.244, z: 0, sx: DIE_W - 0.02, sy: 0.028, sz: DIE_D - 0.04 });
    pedestals.push({ x:  DIE_CX, y: 0.244, z: 0, sx: DIE_W - 0.02, sy: 0.028, sz: DIE_D - 0.04 });
    // Six pedestals above the 6 HBM stack locations
    for (var ps = -1; ps <= 1; ps += 2) {
      for (var pr = 0; pr < HBM_ZS.length; pr++) {
        pedestals.push({ x: ps * HBM_CX, y: 0.244, z: HBM_ZS[pr], sx: 0.38, sy: 0.028, sz: 0.40 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.ihsPedestal, pedestals));

    // 8. Underside Thermal Interface Material (TIM) Contact Layer: [+0.216, +0.230]
    // Gently peels slightly below the IHS pedestals during explosion so both are clearly seen
    var timGroup = new THREE.Group();
    timGroup.name = 'Underside_TIM_Pads';

    var timBodies = [];
    var timRibs = [];

    // 2 Processor Die TIM pads + micro-ribs
    for (var ts = -1; ts <= 1; ts += 2) {
      var tcx = ts * DIE_CX;
      timBodies.push({ x: tcx, y: 0.2225, z: 0, sx: 0.75, sy: 0.013, sz: 1.48 });
      for (var rx = -3; rx <= 3; rx++) {
        timRibs.push({ x: tcx + rx * 0.095, y: 0.2165, z: 0, sx: 0.022, sy: 0.002, sz: 1.40 });
      }
    }
    // 6 HBM Footprint TIM pads + micro-ribs
    for (var hs = -1; hs <= 1; hs += 2) {
      for (var hr = 0; hr < HBM_ZS.length; hr++) {
        var hcx = hs * HBM_CX;
        var hcz = HBM_ZS[hr];
        timBodies.push({ x: hcx, y: 0.2225, z: hcz, sx: 0.35, sy: 0.013, sz: 0.37 });
        for (var hrx = -1; hrx <= 1; hrx++) {
          timRibs.push({ x: hcx + hrx * 0.095, y: 0.2165, z: hcz, sx: 0.020, sy: 0.002, sz: 0.32 });
        }
      }
    }
    timGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.timPad, timBodies));
    timGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.timRib, timRibs));
    group.add(timGroup);

    // Zero-allocation explode hook: cleanly reveals TIM film between dies & copper pedestals
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      timGroup.position.y = -0.18 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Package Instances
  // Allowed IDs ONLY: 'abf', 'c4', 'interposer', 'bridge', 'rdl', 'gpu', 'lid'
  // ===========================================================================
  var parts = [];

  // 1. Organic ABF Substrate (multi-layer buildup + bottom BGA balls + top MLCCs)
  parts.push({
    id: 'abf',
    obj: buildAbfSubstrate(),
    ex: [0, -1.90, 0]
  });

  // 2. C4 Solder Bump Interconnect Array (InstancedMesh)
  parts.push({
    id: 'c4',
    obj: buildC4Array(),
    ex: [0, -1.35, 0]
  });

  // 3. Silicon Interposer (carved cavities + TSVs + fine-pitch routing texture)
  parts.push({
    id: 'interposer',
    obj: buildInterposer(),
    ex: [0, -0.73, 0]
  });

  // 4. Nine Embedded Silicon Bridges (3 central die-to-die + 6 die-to-HBM)
  for (var bIdx = 0; bIdx < BRIDGES.length; bIdx++) {
    var bSpec = BRIDGES[bIdx];
    parts.push({
      id: 'bridge',
      obj: buildBridge(bSpec, bIdx),
      ex: [0, bSpec.kind === 'center' ? -0.12 : -0.22, 0]
    });
  }

  // 5. Three Stacked Multi-Layer RDL Sheets (M1 X-routing, M2 Z-routing, M3 Top Pads)
  for (var rdlIdx = 0; rdlIdx < 3; rdlIdx++) {
    parts.push({
      id: 'rdl',
      obj: buildRdlLayer(rdlIdx),
      ex: [0, 0.34 + rdlIdx * 0.33, 0]
    });
  }

  // 6. Dual Side-by-Side Processor Dies & 6 Simplified HBM Stack Location Blocks (all id: 'gpu')
  parts.push({
    id: 'gpu',
    obj: buildProcessorDie(-1),
    ex: [-DIE_EX_X, 1.42, 0]
  });
  parts.push({
    id: 'gpu',
    obj: buildProcessorDie(1),
    ex: [DIE_EX_X, 1.42, 0]
  });
  for (var hSide = -1; hSide <= 1; hSide += 2) {
    for (var hRow = 0; hRow < HBM_ZS.length; hRow++) {
      parts.push({
        id: 'gpu',
        obj: buildHbmPlaceholder(hSide, hRow),
        ex: [hSide * HBM_EX_X, 1.40, HBM_ZFAN[hRow]]
      });
    }
  }

  // 7. Lid Assembly: Perimeter Metal Stiffener Ring & Top Machined Metal Heat Spreader Lid
  parts.push({
    id: 'lid',
    obj: buildStiffenerRing(),
    ex: [0, 2.21, 0]
  });
  parts.push({
    id: 'lid',
    obj: buildHeatSpreaderLid(),
    ex: [0, 2.73, 0]
  });

  return parts;
};
