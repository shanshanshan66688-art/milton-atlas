window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// NVIDIA GB200 NVL72 33kW 1RU Power Shelf (ORv3 6x 5.5kW + PMC) - Procedural 3D Model (Three.js r128 UMD)
GEMINI_MODELS.psu = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _qA = new THREE.Quaternion();
  var _qB = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var AXIS_X = new THREE.Vector3(1, 0, 0);
  var AXIS_Y = new THREE.Vector3(0, 1, 0);
  var AXIS_Z = new THREE.Vector3(0, 0, 1);

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Designed to stay crisp and legible against both dark and light backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, emissiveHex, emissiveIntensity) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (emissiveHex !== undefined) {
      cfg.emissive = emissiveHex;
      cfg.emissiveIntensity = emissiveIntensity || 0.35;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Shelf Chassis & Module Sheet Metal
    chassisSteel: stdMat(0xb2bdc8, 0.30, 0.76),
    chassisLight: stdMat(0xc6d0da, 0.26, 0.78),
    chassisInner: stdMat(0x909dab, 0.36, 0.70),
    chassisDark: stdMat(0x616f7e, 0.44, 0.56),
    modBody: stdMat(0xb8c3ce, 0.28, 0.76),
    modTrim: stdMat(0x82909f, 0.34, 0.70),
    modBezel: stdMat(0x6c7a89, 0.42, 0.48),
    handleMetal: stdMat(0xd4dce4, 0.22, 0.84),
    nvGreen: stdMat(0x76b900, 0.36, 0.14),
    labelPlate: stdMat(0xdde4ea, 0.50, 0.14),
    rackEar: stdMat(0xa5b1bd, 0.32, 0.78),

    // Copper Busbars, Contacts & Insulators
    copperBright: stdMat(0xdc884f, 0.22, 0.84),
    copperDeep: stdMat(0xc2703d, 0.30, 0.78),
    silverPlate: stdMat(0xd6e0ea, 0.20, 0.86),
    gold: stdMat(0xdeb34e, 0.22, 0.84),
    busShroud: stdMat(0xde7d3a, 0.44, 0.08),
    nomexInsul: stdMat(0xdce1e6, 0.62, 0.04),
    acSocket: stdMat(0x5b6775, 0.48, 0.24),

    // PCBs & Internal Power Electronics
    pcbGreen: stdMat(0x3c916a, 0.42, 0.08),
    pcbBlue: stdMat(0x4174a0, 0.40, 0.10),
    pcbTrace: stdMat(0x62b48c, 0.36, 0.26),
    solderTin: stdMat(0xbcc7d2, 0.24, 0.80),
    heatsinkAl: stdMat(0xc8d2dc, 0.26, 0.82),
    ferriteCore: stdMat(0x58626e, 0.46, 0.24),
    kaptonYellow: stdMat(0xe5b73b, 0.34, 0.10),
    filmCapBlue: stdMat(0x4e8ec9, 0.38, 0.08),
    filmCapRed: stdMat(0xcc5f4a, 0.40, 0.08),
    elecCapBody: stdMat(0x4275a6, 0.32, 0.22),
    elecCapStripe: stdMat(0xdec87e, 0.36, 0.30),
    elecCapTop: stdMat(0xcfd8e2, 0.22, 0.82),
    polyCapCan: stdMat(0xc5cfd9, 0.24, 0.80),
    polyCapBand: stdMat(0x4a82bd, 0.36, 0.12),
    icPackage: stdMat(0x525c69, 0.46, 0.16),
    dipRed: stdMat(0xce4d45, 0.44, 0.08),
    rj45Shield: stdMat(0xc2ccd6, 0.24, 0.84),
    rj45Cavity: stdMat(0x46505c, 0.58, 0.12),

    // Axial Cooling Fans
    fanFrame: stdMat(0x5f6c7b, 0.46, 0.18),
    fanBlade: stdMat(0x8898a8, 0.34, 0.28),
    fanHub: stdMat(0xa6b5c4, 0.30, 0.46),
    grommet: stdMat(0x707b87, 0.68, 0.06),

    // Status LEDs
    ledGreen: stdMat(0x4ae06c, 0.22, 0.05, 0x26a648, 0.45),
    ledAmber: stdMat(0xf2ae38, 0.22, 0.05, 0xbc7212, 0.38),
    ledBlue: stdMat(0x50aef5, 0.22, 0.05, 0x2274c0, 0.42)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Instancing Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function clampExplode(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) return 0;
    if (u > 1.15) return 1.15;
    return u;
  }

  // Merge an array of BufferGeometries (positions + normals) without BufferGeometryUtils
  function mergeGeometries(geos) {
    var nonIndexed = [];
    var totalVerts = 0;
    var i, g, posAttr;

    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      if (!g) continue;
      var ni = g.index ? g.toNonIndexed() : g.clone();
      if (!ni.getAttribute('normal')) {
        ni.computeVertexNormals();
      }
      posAttr = ni.getAttribute('position');
      if (!posAttr || posAttr.count === 0) continue;
      nonIndexed.push(ni);
      totalVerts += posAttr.count;
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < nonIndexed.length; i++) {
      g = nonIndexed[i];
      var p = g.getAttribute('position').array;
      var n = g.getAttribute('normal').array;
      positions.set(p, offset);
      normals.set(n, offset);
      offset += p.length;
      g.dispose();
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    return merged;
  }

  // CCW rounded rectangle in XY plane
  function createRoundedRectShapeXY(w, h, r) {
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

  // CW rounded rectangular hole path in XY plane
  function createRectHolePathXY(cx, cy, w, h, r) {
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

  // CW circular hole path in XY plane
  function createCircleHolePathXY(cx, cy, r) {
    var path = new THREE.Path();
    path.absarc(cx, cy, r, 0, Math.PI * 2, true);
    return path;
  }

  // Extruded vertical panel centered at z = 0, spanning [-d/2, +d/2]
  function createExtrudedPanelZ(w, h, d, r, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && d > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerH = bevelEnabled ? h - bevelSize * 2 : h;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? d - bevelThickness * 2 : d;

    var shape = createRoundedRectShapeXY(innerW, innerH, innerR);
    var i, hl;
    if (opts.rectHoles) {
      for (i = 0; i < opts.rectHoles.length; i++) {
        hl = opts.rectHoles[i];
        shape.holes.push(createRectHolePathXY(
          hl.cx,
          hl.cy,
          hl.w + (bevelEnabled ? bevelSize * 2 : 0),
          hl.h + (bevelEnabled ? bevelSize * 2 : 0),
          hl.r || 0
        ));
      }
    }
    if (opts.circleHoles) {
      for (i = 0; i < opts.circleHoles.length; i++) {
        hl = opts.circleHoles[i];
        shape.holes.push(createCircleHolePathXY(
          hl.cx,
          hl.cy,
          hl.r + (bevelEnabled ? bevelSize : 0)
        ));
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: opts.curveSegments || 10
    });
    geo.translate(0, 0, -depth * 0.5);
    return geo;
  }

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabY(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShapeXY(innerW, innerD, innerR);
    if (opts.holes) {
      for (var i = 0; i < opts.holes.length; i++) {
        var hl = opts.holes[i];
        shape.holes.push(createRectHolePathXY(
          hl.cx,
          -hl.cz,
          hl.w + (bevelEnabled ? bevelSize * 2 : 0),
          hl.d + (bevelEnabled ? bevelSize * 2 : 0),
          hl.r || 0
        ));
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

  function makeCylMesh(rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs || 16), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

  function makeBoxGeoAt(w, h, d, x, y, z, rx, ry, rz) {
    var g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    g.translate(x || 0, y || 0, z || 0);
    return g;
  }

  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential in Three.js r128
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
  // Master Parametric Dimensions (Assembled Bounding Box ~ 5.24 x 0.72 x 4.98)
  // +Z = Front (cold aisle, PSU bezels, fans, PMC RJ45s)
  // -Z = Rear (hot aisle, copper busbars, ORv3 blind-mate clips, AC inlets)
  // ---------------------------------------------------------------------------
  var SHELF_W = 4.84;
  var SHELF_H = 0.72;     // y in [-0.36, +0.36] (exaggerated slightly for internal clarity)
  var Z_FRONT = 2.16;     // Front plane of chassis & bezels
  var Z_MOD_REAR = -1.36; // Rear plane of PSU & PMC bays (midplane interface)
  var Z_REAR = -2.06;     // Rear bulkhead wall of chassis
  var SHELF_D = Z_FRONT - Z_REAR; // 4.22
  var SHELF_CZ = (Z_FRONT + Z_REAR) * 0.5; // +0.05

  var MOD_W = 0.65;
  var MOD_H = 0.60;       // y in [-0.30, +0.30]
  var MOD_D = Z_FRONT - Z_MOD_REAR; // 3.52
  var MOD_CZ = (Z_FRONT + Z_MOD_REAR) * 0.5; // +0.40

  // 3 Left PSUs + Center PMC (x = 0) + 3 Right PSUs (Module 5 is the opened cutaway module)
  var MOD_XS = [-2.01, -1.32, -0.63, 0.63, 1.32, 2.01];
  var MOD_EX = [
    [-0.32, 0.00, 0.45],
    [-0.20, 0.00, 0.78],
    [-0.08, 0.00, 1.11],
    [ 0.08, 0.00, 1.44],
    [ 0.24, 0.00, 1.77],
    [ 0.68, 0.00, 2.20] // Opened Module 5 pulled furthest forward & right for unobstructed showcase
  ];
  var OPEN_MOD_IDX = 5;

  // Fan offset inside each module bay (aligned with front bezel circular intake hole)
  var FAN_LOCAL_X = -0.025;
  var FAN_Z_CENTER = 1.83;
  var FAN_D = 0.34;
  var FAN_EXTRA_EX_Z = 1.08;

  // Shared unit & reusable geometries
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
  var GEO_UNIT_CYL_Z = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
  GEO_UNIT_CYL_Z.rotateX(Math.PI * 0.5);
  var GEO_SCREW_HEAD = new THREE.CylinderGeometry(0.026, 0.026, 0.014, 10);

  // Shared front bezel geometry for all 6 modules (with real circular fan intake cutout)
  var GEO_MOD_BEZEL = createExtrudedPanelZ(MOD_W, MOD_H, 0.056, 0.024, {
    bevelSize: 0.006,
    bevelThickness: 0.005,
    curveSegments: 14,
    circleHoles: [{ cx: FAN_LOCAL_X, cy: 0, r: 0.205 }]
  });

  // Shared fan housing geometry (outer chamfered square with real circular cylindrical bore)
  var GEO_FAN_FRAME = createExtrudedPanelZ(0.52, 0.50, FAN_D, 0.036, {
    bevelSize: 0.008,
    bevelThickness: 0.008,
    curveSegments: 18,
    circleHoles: [{ cx: 0, cy: 0, r: 0.214 }]
  });

  // Shared swept aerodynamic fan blade geometry (extends along +X from r=0.072 to 0.204)
  var GEO_FAN_BLADE = (function () {
    var s = new THREE.Shape();
    s.moveTo(0.072, -0.024);
    s.quadraticCurveTo(0.140, -0.036, 0.203, -0.018);
    s.quadraticCurveTo(0.208,  0.006, 0.200,  0.034);
    s.quadraticCurveTo(0.136,  0.030, 0.072,  0.022);
    s.closePath();
    var g = new THREE.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.0025,
      bevelSegments: 1,
      curveSegments: 6
    });
    g.translate(0, 0, -0.006);
    return g;
  })();

  // Shared fan rotor hub geometry (axis along Z)
  var GEO_FAN_HUB = new THREE.CylinderGeometry(0.082, 0.086, 0.19, 18);
  GEO_FAN_HUB.rotateX(Math.PI * 0.5);

  // Shared concentric protective finger-guard ring geometry for module bezels
  var GEO_FAN_GUARD = (function () {
    var geos = [];
    var ring1 = new THREE.TorusGeometry(0.145, 0.007, 8, 24);
    var ring2 = new THREE.TorusGeometry(0.072, 0.007, 8, 18);
    geos.push(ring1, ring2);
    geos.push(makeBoxGeoAt(0.405, 0.012, 0.010, 0, 0, 0));
    geos.push(makeBoxGeoAt(0.012, 0.405, 0.010, 0, 0, 0));
    return mergeGeometries(geos);
  })();

  // Shared pivoting D-ring metallic pull handle geometry (local origin at bottom pivot)
  var GEO_MOD_HANDLE = (function () {
    var geos = [];
    // Twin side arms projecting forward from pivot at (0, 0, 0) to z = +0.23
    geos.push(makeBoxGeoAt(0.024, 0.032, 0.23, -0.225, 0.0, 0.115));
    geos.push(makeBoxGeoAt(0.024, 0.032, 0.23,  0.145, 0.0, 0.115));
    // Rounded ergonomic crossbar grip spanning between the two arms
    var grip = new THREE.CylinderGeometry(0.020, 0.020, 0.394, 12);
    grip.rotateZ(Math.PI * 0.5);
    grip.translate(-0.040, 0.0, 0.230);
    geos.push(grip);
    // Pivot end caps
    var capL = new THREE.CylinderGeometry(0.022, 0.022, 0.036, 10);
    capL.rotateZ(Math.PI * 0.5);
    capL.translate(-0.225, 0.0, 0.0);
    var capR = capL.clone();
    capR.translate(0.370, 0.0, 0.0);
    geos.push(capL, capR);
    return mergeGeometries(geos);
  })();

  // Shared closed-module main sheet-metal body shell (hollowed front fan plenum)
  var GEO_CLOSED_MOD_SHELL = (function () {
    var geos = [];
    // Main continuous rear-to-mid enclosure block behind the front fan cavity (z: -1.34 to +1.62)
    geos.push(makeBoxGeoAt(MOD_W, MOD_H, 2.96, 0, 0, 0.14));
    // Front surround walls around the fan bay (z: +1.62 to +2.10) so the fan sits inside a real pocket!
    var wallD = 0.48;
    var wallZ = 1.86;
    geos.push(makeBoxGeoAt(MOD_W, 0.036, wallD, 0,  MOD_H * 0.5 - 0.018, wallZ)); // Top lip
    geos.push(makeBoxGeoAt(MOD_W, 0.036, wallD, 0, -MOD_H * 0.5 + 0.018, wallZ)); // Bottom lip
    geos.push(makeBoxGeoAt(0.034, MOD_H - 0.072, wallD, -MOD_W * 0.5 + 0.017, 0, wallZ)); // Left wall
    geos.push(makeBoxGeoAt(0.034, MOD_H - 0.072, wallD,  MOD_W * 0.5 - 0.017, 0, wallZ)); // Right wall
    return mergeGeometries(geos);
  })();

  // ---------------------------------------------------------------------------
  // 1A. SHELL PART 1: Top Cover Lid (lifts straight up on explode)
  // ---------------------------------------------------------------------------
  function buildShellTopCover() {
    var group = new THREE.Group();
    group.name = 'Shelf_Top_Cover';

    // Main beveled top brushed-steel lid: y in [0.320, 0.360], z in [-2.06, +2.16]
    var lidGeo = createExtrudedSlabY(SHELF_W, 0.040, SHELF_D, 0.032, 0.320, {
      bevelSize: 0.008,
      bevelThickness: 0.006,
      curveSegments: 6
    });
    var lidMesh = enableShadows(new THREE.Mesh(lidGeo, MAT.chassisLight));
    lidMesh.position.set(0, 0, SHELF_CZ);
    group.add(lidMesh);

    // Subtle recessed front & rear return flanges hooking over the chassis
    var flanges = [
      { x: 0, y: 0.312, z: Z_FRONT - 0.018, sx: SHELF_W - 0.04, sy: 0.022, sz: 0.032 },
      { x: 0, y: 0.312, z: Z_REAR + 0.018,  sx: SHELF_W - 0.04, sy: 0.022, sz: 0.032 },
      { x: -SHELF_W * 0.5 + 0.016, y: 0.312, z: SHELF_CZ, sx: 0.028, sy: 0.022, sz: SHELF_D - 0.06 },
      { x:  SHELF_W * 0.5 - 0.016, y: 0.312, z: SHELF_CZ, sx: 0.028, sy: 0.022, sz: SHELF_D - 0.06 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisSteel, flanges));

    // Embossed structural stiffening ribs aligned above each bay
    var ribs = [];
    var i;
    for (i = 0; i < MOD_XS.length; i++) {
      ribs.push({ x: MOD_XS[i], y: 0.364, z: 0.38, sx: 0.44, sy: 0.009, sz: 2.86 });
    }
    // Center PMC bay embossed rib
    ribs.push({ x: 0, y: 0.364, z: 0.38, sx: 0.32, sy: 0.009, sz: 2.86 });
    // Rear distribution transverse stiffener bar
    ribs.push({ x: 0, y: 0.364, z: -1.32, sx: 4.44, sy: 0.010, sz: 0.09 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisSteel, ribs));

    // Rear hot-aisle ventilation louver slots above the busbar distribution chamber
    var louvers = [];
    for (var lx = -10; lx <= 10; lx++) {
      if (Math.abs(lx) < 2) continue; // Keep center structural spine solid
      for (var lz = 0; lz < 4; lz++) {
        louvers.push({
          x: lx * 0.20,
          y: 0.362,
          z: -1.52 - lz * 0.125,
          sx: 0.135,
          sy: 0.006,
          sz: 0.052
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, louvers));

    // Top spec/safety nameplate badge (left-front & center-front)
    group.add(makeBoxMesh(0.92, 0.007, 0.34, MAT.labelPlate, -1.64, 0.364, 1.88));
    group.add(makeBoxMesh(0.76, 0.007, 0.22, MAT.nvGreen, 0.0, 0.364, 1.94));
    group.add(makeBoxMesh(0.70, 0.008, 0.14, MAT.labelPlate, 0.0, 0.365, 1.94));

    // Perimeter captive fasteners / Phillips mounting screws along left, right & rear edges
    var screws = [];
    var screwZs = [-1.96, -1.10, -0.15, 0.85, 1.96];
    for (i = 0; i < screwZs.length; i++) {
      screws.push({ x: -2.35, y: 0.365, z: screwZs[i] });
      screws.push({ x:  2.35, y: 0.365, z: screwZs[i] });
    }
    var rearXs = [-1.60, -0.75, 0.75, 1.60];
    for (i = 0; i < rearXs.length; i++) {
      screws.push({ x: rearXs[i], y: 0.365, z: -1.98 });
    }
    group.add(buildInstanced(GEO_SCREW_HEAD, MAT.handleMetal, screws));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 1B. SHELL PART 2: Lower Chassis Cage, Bay Dividers, Rack Ears & AC Inlets
  // ---------------------------------------------------------------------------
  function buildShellLowerChassis() {
    var group = new THREE.Group();
    group.name = 'Shelf_Lower_Chassis';

    // Bottom steel baseplate: y in [-0.360, -0.320]
    var baseGeo = createExtrudedSlabY(SHELF_W, 0.040, SHELF_D, 0.028, -0.360, {
      bevelSize: 0.006,
      bevelThickness: 0.005,
      curveSegments: 6
    });
    var baseMesh = enableShadows(new THREE.Mesh(baseGeo, MAT.chassisSteel));
    baseMesh.position.set(0, 0, SHELF_CZ);
    group.add(baseMesh);

    // Left & Right outer structural sidewalls (y in [-0.320, +0.320], thickness 0.060)
    group.add(makeBoxMesh(0.060, 0.640, SHELF_D, MAT.chassisSteel, -2.39, 0.0, SHELF_CZ));
    group.add(makeBoxMesh(0.060, 0.640, SHELF_D, MAT.chassisSteel,  2.39, 0.0, SHELF_CZ));

    // Top inward stiffening flanges along outer left & right walls
    group.add(makeBoxMesh(0.065, 0.022, SHELF_D - 0.08, MAT.chassisInner, -2.355, 0.309, SHELF_CZ));
    group.add(makeBoxMesh(0.065, 0.022, SHELF_D - 0.08, MAT.chassisInner,  2.355, 0.309, SHELF_CZ));

    // 6 Internal vertical sheet-metal bay guide dividers separating the 6 PSU bays & center PMC
    var divXs = [-1.665, -0.975, -0.280, 0.280, 0.975, 1.665];
    var divWallItems = [];
    var guideRailItems = [];
    var i;
    for (i = 0; i < divXs.length; i++) {
      // Main vertical divider wall (recessed height so interior modules remain visually crisp)
      divWallItems.push({
        x: divXs[i],
        y: -0.05,
        z: 0.38,
        sx: 0.016,
        sy: 0.54,
        sz: 3.46
      });
      // Rolled front entry lead-in flange
      divWallItems.push({
        x: divXs[i],
        y: -0.05,
        z: 2.13,
        sx: 0.026,
        sy: 0.54,
        sz: 0.036
      });
    }
    // Floor sliding guide tracks under every PSU module + PMC
    for (i = 0; i < MOD_XS.length; i++) {
      guideRailItems.push({ x: MOD_XS[i] - 0.22, y: -0.312, z: 0.40, sx: 0.034, sy: 0.016, sz: 3.36 });
      guideRailItems.push({ x: MOD_XS[i] + 0.22, y: -0.312, z: 0.40, sx: 0.034, sy: 0.016, sz: 3.36 });
    }
    guideRailItems.push({ x: -0.17, y: -0.312, z: 0.40, sx: 0.030, sy: 0.016, sz: 3.36 });
    guideRailItems.push({ x:  0.17, y: -0.312, z: 0.40, sx: 0.030, sy: 0.016, sz: 3.36 });

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisInner, divWallItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisLight, guideRailItems));

    // Front Rack-Mounting Ears (ORv3 / 21" rack flanges with real slotted mounting holes)
    var earGeo = createExtrudedPanelZ(0.22, 0.68, 0.052, 0.022, {
      bevelSize: 0.005,
      bevelThickness: 0.004,
      curveSegments: 8,
      rectHoles: [
        { cx: 0.01, cy:  0.21, w: 0.095, h: 0.052, r: 0.022 },
        { cx: 0.01, cy: -0.21, w: 0.095, h: 0.052, r: 0.022 }
      ],
      circleHoles: [
        { cx: 0.01, cy: 0.0, r: 0.030 }
      ]
    });
    var earL = enableShadows(new THREE.Mesh(earGeo, MAT.rackEar));
    earL.position.set(-2.51, 0.0, Z_FRONT - 0.06);
    var earR = enableShadows(new THREE.Mesh(earGeo, MAT.rackEar));
    earR.scale.x = -1; // Mirror slots symmetrically on right ear
    earR.position.set(2.51, 0.0, Z_FRONT - 0.06);
    group.add(earL, earR);

    // Front ear pull-handles & NVIDIA-green rack-lock thumbscrew knobs
    var thumbKnobs = [];
    for (var s = -1; s <= 1; s += 2) {
      group.add(makeBoxMesh(0.028, 0.44, 0.14, MAT.handleMetal, s * 2.55, 0.0, Z_FRONT + 0.04));
      group.add(makeBoxMesh(0.024, 0.18, 0.024, MAT.nvGreen, s * 2.55, 0.0, Z_FRONT + 0.115));
      thumbKnobs.push({ x: s * 2.50, y:  0.21, z: Z_FRONT + 0.025, sx: 0.072, sy: 0.072, sz: 0.075 });
      thumbKnobs.push({ x: s * 2.50, y: -0.21, z: Z_FRONT + 0.025, sx: 0.072, sy: 0.072, sz: 0.075 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_Z, MAT.handleMetal, thumbKnobs));

    // Side tool-less rack slide-rail mounting studs along outer left & right walls
    var studs = [];
    var studZs = [-1.62, -0.42, 0.78, 1.72];
    for (i = 0; i < studZs.length; i++) {
      studs.push({ x: -2.445, y: 0.0, z: studZs[i], sx: 0.052, sy: 0.065, sz: 0.065, rz: Math.PI * 0.5 });
      studs.push({ x:  2.445, y: 0.0, z: studZs[i], sx: 0.052, sy: 0.065, sz: 0.065, rz: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.handleMetal, studs));

    // Rear Bulkhead Wall with Open-Top Central U-Notch Window for the Rear Blind-Mate Busbar Clips
    // Left bulkhead panel (x in [-2.36, -0.66]) & Right bulkhead panel (x in [+0.66, +2.36])
    group.add(makeBoxMesh(1.70, 0.640, 0.044, MAT.chassisSteel, -1.51, 0.0, Z_REAR + 0.022));
    group.add(makeBoxMesh(1.70, 0.640, 0.044, MAT.chassisSteel,  1.51, 0.0, Z_REAR + 0.022));
    // Lower sill bridging underneath the central busbar clip opening (y in [-0.32, -0.255])
    group.add(makeBoxMesh(1.32, 0.065, 0.044, MAT.chassisSteel, 0.0, -0.2875, Z_REAR + 0.022));

    // Dual 3-Phase / High-Current AC Input Bulkhead Receptacles (Left & Right Rear Feed A / Feed B)
    var acSocketBoxes = [];
    var acPinItems = [];
    var acTrimItems = [];
    var feedXs = [-1.92, -1.16, 1.16, 1.92];
    for (i = 0; i < feedXs.length; i++) {
      var fx = feedXs[i];
      // Metallic mounting flange plate
      acTrimItems.push({ x: fx, y: 0.02, z: Z_REAR - 0.015, sx: 0.44, sy: 0.34, sz: 0.030 });
      // Molded industrial AC power inlet shroud housing
      acSocketBoxes.push({ x: fx, y: 0.02, z: Z_REAR - 0.085, sx: 0.34, sy: 0.25, sz: 0.14 });
      // Recessed socket face
      acTrimItems.push({ x: fx, y: 0.02, z: Z_REAR - 0.148, sx: 0.28, sy: 0.19, sz: 0.02 });
      // 4 heavy brass 3-phase + PE AC input contact pins inside each receptacle
      for (var p = 0; p < 4; p++) {
        var px = fx + (p - 1.5) * 0.062;
        acPinItems.push({ x: px, y: 0.02, z: Z_REAR - 0.125, sx: 0.024, sy: 0.024, sz: 0.095 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisLight, acTrimItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.acSocket, acSocketBoxes));
    group.add(buildInstanced(GEO_UNIT_CYL_Z, MAT.gold, acPinItems));

    // Rear exhaust ventilation slots flanking the AC inlets + brass chassis earth ground stud
    var rearVents = [];
    for (var rv = 0; rv < 5; rv++) {
      rearVents.push({ x: -1.54, y: -0.18 + rv * 0.09, z: Z_REAR - 0.004, sx: 0.20, sy: 0.036, sz: 0.012 });
      rearVents.push({ x:  1.54, y: -0.18 + rv * 0.09, z: Z_REAR - 0.004, sx: 0.20, sy: 0.036, sz: 0.012 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, rearVents));

    // Chassis earth ground lug on rear-right
    group.add(makeCylMesh(0.038, 0.038, 0.075, 12, MAT.gold, 2.24, -0.18, Z_REAR - 0.035, Math.PI * 0.5, 0, 0));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 2. BUSCLIP: Rear Laminated 50V/RTN Output Copper Busbars & ORv3 Blind-Mate Clips
  // Includes laminated vertical spread animation via onExplode(t)
  // ---------------------------------------------------------------------------
  function buildBusbarClipAssembly() {
    var group = new THREE.Group();
    group.name = 'Rear_Copper_Busbars_And_Clips';

    var posGroup = new THREE.Group(); // +50V DC Positive pole (upper busbar + left blind-mate clip)
    var midGroup = new THREE.Group(); // HV Nomex separator + PMBus distribution midplane PCB
    var negGroup = new THREE.Group(); // RTN / GND- pole (lower busbar + right blind-mate clip)
    group.add(posGroup, midGroup, negGroup);

    // Helper to build one ORv3 blind-mate spring-loaded rack busbar clip at (cx, cy)
    function populateBlindMateClip(targetGrp, cx, cy, poleSign) {
      // Stepped heavy copper bus-to-clip bridge strap connecting collector bar (z=-1.66) to clip (z=-2.08)
      targetGrp.add(makeBoxMesh(0.32, 0.088, 0.34, MAT.copperBright, cx, cy, -1.91));
      // Vertical transition block centering the clip jaws at y = 0.0
      targetGrp.add(makeBoxMesh(0.30, Math.abs(cy) + 0.15, 0.095, MAT.copperDeep, cx, cy * 0.45, -2.07));

      // Twin opposing laminated flexible copper shunt packs feeding left & right jaws
      targetGrp.add(makeBoxMesh(0.044, 0.30, 0.22, MAT.copperBright, cx - 0.115, 0.0, -2.20));
      targetGrp.add(makeBoxMesh(0.044, 0.30, 0.22, MAT.copperBright, cx + 0.115, 0.0, -2.20));

      // Twin opposing silver-plated copper jaw carriers flanking the central vertical rack-busbar slot
      targetGrp.add(makeBoxMesh(0.052, 0.34, 0.28, MAT.copperBright, cx - 0.072, 0.0, -2.35));
      targetGrp.add(makeBoxMesh(0.052, 0.34, 0.28, MAT.copperBright, cx + 0.072, 0.0, -2.35));

      // 2 x 6 louvered beryllium-copper spring contact fingers + silver-plated tips inside the mating jaw
      var fingerItems = [];
      var tipItems = [];
      for (var row = 0; row < 6; row++) {
        var fy = -0.135 + row * 0.054;
        // Left jaw finger angled inward toward slot center
        fingerItems.push({
          x: cx - 0.042, y: fy, z: -2.36,
          sx: 0.022, sy: 0.036, sz: 0.22, ry: 0.10
        });
        tipItems.push({
          x: cx - 0.024, y: fy, z: -2.44,
          sx: 0.024, sy: 0.034, sz: 0.075, ry: -0.18
        });
        // Right jaw finger angled inward toward slot center
        fingerItems.push({
          x: cx + 0.042, y: fy, z: -2.36,
          sx: 0.022, sy: 0.036, sz: 0.22, ry: -0.10
        });
        tipItems.push({
          x: cx + 0.024, y: fy, z: -2.44,
          sx: 0.024, sy: 0.034, sz: 0.075, ry: 0.18
        });
      }
      targetGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDeep, fingerItems));
      targetGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.silverPlate, tipItems));

      // High-Voltage Orange-Amber Protective Insulator Shroud framing the clip
      var shroudParts = [
        { x: cx - 0.165, y: 0.0, z: -2.30, sx: 0.034, sy: 0.42, sz: 0.42 },
        { x: cx + 0.165, y: 0.0, z: -2.30, sx: 0.034, sy: 0.42, sz: 0.42 },
        { x: cx, y:  0.210, z: -2.28, sx: 0.364, sy: 0.030, sz: 0.38 },
        { x: cx, y: -0.210, z: -2.28, sx: 0.364, sy: 0.030, sz: 0.38 },
        // Flared rear blind-mate lead-in guide horns
        { x: cx - 0.125, y: 0.0, z: -2.51, sx: 0.036, sy: 0.38, sz: 0.08, ry: -0.35 },
        { x: cx + 0.125, y: 0.0, z: -2.51, sx: 0.036, sy: 0.38, sz: 0.08, ry:  0.35 }
      ];
      targetGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.busShroud, shroudParts));

      // Floating alignment guide pins & stainless shoulder bolts
      var bolts = [
        { x: cx - 0.165, y:  0.14 * poleSign, z: -2.14, sx: 0.048, sy: 0.048, sz: 0.095 },
        { x: cx + 0.165, y: -0.14 * poleSign, z: -2.14, sx: 0.048, sy: 0.048, sz: 0.095 }
      ];
      targetGrp.add(buildInstanced(GEO_UNIT_CYL_Z, MAT.handleMetal, bolts));
    }

    // --- Upper +50V DC Positive Copper Collector Bar (y = +0.105, z = -1.66) ---
    posGroup.add(makeBoxMesh(4.42, 0.086, 0.24, MAT.copperBright, 0.0, 0.105, -1.66));

    // 6 forward-facing +50V copper blind-mate PSU mating forks + clamping bolts
    var posForks = [];
    var posTips = [];
    var posBolts = [];
    var i;
    for (i = 0; i < MOD_XS.length; i++) {
      var mx = MOD_XS[i];
      // Upper & lower fork tines receiving each PSU's positive power blade
      posForks.push({ x: mx - 0.11, y: 0.128, z: -1.46, sx: 0.14, sy: 0.026, sz: 0.22 });
      posForks.push({ x: mx - 0.11, y: 0.082, z: -1.46, sx: 0.14, sy: 0.026, sz: 0.22 });
      posTips.push({ x: mx - 0.11, y: 0.105, z: -1.365, sx: 0.135, sy: 0.068, sz: 0.032 });
      posBolts.push({ x: mx - 0.11, y: 0.156, z: -1.66, sx: 0.056, sy: 0.026, sz: 0.056 });
    }
    posGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDeep, posForks));
    posGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.silverPlate, posTips));
    posGroup.add(buildInstanced(GEO_UNIT_CYL, MAT.handleMetal, posBolts));
    populateBlindMateClip(posGroup, -0.34, 0.105, 1);

    // --- Lower RTN / GND- Negative Copper Collector Bar (y = -0.105, z = -1.66) ---
    negGroup.add(makeBoxMesh(4.42, 0.086, 0.24, MAT.copperBright, 0.0, -0.105, -1.66));

    var negForks = [];
    var negTips = [];
    var negBolts = [];
    for (i = 0; i < MOD_XS.length; i++) {
      var nx = MOD_XS[i];
      negForks.push({ x: nx + 0.11, y: -0.082, z: -1.46, sx: 0.14, sy: 0.026, sz: 0.22 });
      negForks.push({ x: nx + 0.11, y: -0.128, z: -1.46, sx: 0.14, sy: 0.026, sz: 0.22 });
      negTips.push({ x: nx + 0.11, y: -0.105, z: -1.365, sx: 0.135, sy: 0.068, sz: 0.032 });
      negBolts.push({ x: nx + 0.11, y: -0.156, z: -1.66, sx: 0.056, sy: 0.026, sz: 0.056 });
    }
    negGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDeep, negForks));
    negGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.silverPlate, negTips));
    negGroup.add(buildInstanced(GEO_UNIT_CYL, MAT.handleMetal, negBolts));
    populateBlindMateClip(negGroup, 0.34, -0.105, -1);

    // --- Middle Layer: White Nomex HV Insulating Barrier + PMBus Signal Midplane PCB ---
    midGroup.add(makeBoxMesh(4.48, 0.032, 0.30, MAT.nomexInsul, 0.0, 0.0, -1.66));
    // Central vertical HV divider wall between +50V clip and RTN clip
    midGroup.add(makeBoxMesh(0.036, 0.44, 0.56, MAT.nomexInsul, 0.0, 0.0, -2.24));

    // PMBus / Telemetry Signal Distribution Midplane PCB running under the busbar stack
    midGroup.add(makeBoxMesh(4.40, 0.034, 0.22, MAT.pcbGreen, 0.0, -0.225, -1.52));

    // 7 Forward-facing card-edge signal receptacles (6 PSUs + 1 center PMC) with gold pins
    var sigSockets = [];
    var sigPins = [];
    var allSlotXs = [-2.01, -1.32, -0.63, 0.0, 0.63, 1.32, 2.01];
    for (i = 0; i < allSlotXs.length; i++) {
      var sx = allSlotXs[i];
      sigSockets.push({ x: sx, y: -0.215, z: -1.40, sx: 0.26, sy: 0.078, sz: 0.088 });
      for (var k = -4; k <= 4; k++) {
        sigPins.push({ x: sx + k * 0.024, y: -0.215, z: -1.365, sx: 0.010, sy: 0.036, sz: 0.030 });
      }
    }
    midGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.icPackage, sigSockets));
    midGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, sigPins));

    // Secondary explode hook: subtly separates +50V and RTN laminated copper poles vertically
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      posGroup.position.y =  0.14 * u;
      negGroup.position.y = -0.14 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 3. CTRL: Shelf-Level Power Management Controller (PMC) with Dual RJ45 Ports
  // ---------------------------------------------------------------------------
  function buildPmcController() {
    var group = new THREE.Group();
    group.name = 'Shelf_PMC_Controller';

    var pmcW = 0.50;
    var pmcH = 0.56;

    // Anodized aluminum carrier sled base + low cutaway side guide rails
    group.add(makeBoxMesh(pmcW, 0.030, 3.48, MAT.chassisSteel, 0, -0.265, 0.40));
    group.add(makeBoxMesh(0.022, 0.24, 3.44, MAT.chassisInner, -pmcW * 0.5 + 0.011, -0.13, 0.40));
    group.add(makeBoxMesh(0.022, 0.24, 3.44, MAT.chassisInner,  pmcW * 0.5 - 0.011, -0.13, 0.40));

    // Main Multi-Layer Green PMC PCB + brass standoffs
    group.add(makeBoxMesh(0.45, 0.034, 3.40, MAT.pcbGreen, 0, -0.212, 0.39));

    // Rear gold-finger midplane card-edge tongue
    group.add(makeBoxMesh(0.24, 0.034, 0.14, MAT.pcbGreen, 0, -0.212, -1.35));
    var edgeFingers = [];
    for (var ef = -5; ef <= 5; ef++) {
      edgeFingers.push({ x: ef * 0.020, y: -0.193, z: -1.36, sx: 0.012, sy: 0.005, sz: 0.10 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, edgeFingers));

    // --- Front Faceplate (z = +2.14) with Dual RJ45 Network Ports, USB, LEDs & Eject Latch ---
    group.add(makeBoxMesh(pmcW, pmcH, 0.044, MAT.modBezel, 0, 0, 2.138));

    // Dual RJ45 Ethernet Management Network Ports (stacked side-by-side at upper half)
    var rjXs = [-0.115, 0.115];
    var rjPins = [];
    var i;
    for (i = 0; i < rjXs.length; i++) {
      var rx = rjXs[i];
      // Bright brushed-nickel RJ45 metallic EMI shield housing
      group.add(makeBoxMesh(0.180, 0.155, 0.24, MAT.rj45Shield, rx, 0.085, 2.075));
      // Stepped dark-slate RJ45 plug cavity (main rectangle + upper latch keyway notch)
      group.add(makeBoxMesh(0.140, 0.095, 0.06, MAT.rj45Cavity, rx, 0.072, 2.172));
      group.add(makeBoxMesh(0.064, 0.036, 0.06, MAT.rj45Cavity, rx, 0.128, 2.172));
      // Link (green) & Activity (amber) LEDs built into top-left & top-right corners of each RJ45 jack
      group.add(makeBoxMesh(0.026, 0.022, 0.022, MAT.ledGreen, rx - 0.062, 0.145, 2.192));
      group.add(makeBoxMesh(0.026, 0.022, 0.022, MAT.ledAmber, rx + 0.062, 0.145, 2.192));
      // 8 Gold spring contact pins inside each RJ45 port
      for (var p = 0; p < 8; p++) {
        rjPins.push({
          x: rx - 0.052 + p * 0.015,
          y: 0.046,
          z: 2.178,
          sx: 0.007,
          sy: 0.036,
          sz: 0.028,
          rx: 0.35
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, rjPins));

    // Secondary Management Ports: USB-C Service Console (left) & RS-485/CAN Daisy-Chain (right)
    group.add(makeBoxMesh(0.115, 0.056, 0.10, MAT.rj45Shield, -0.115, -0.075, 2.135));
    group.add(makeBoxMesh(0.084, 0.028, 0.03, MAT.rj45Cavity, -0.115, -0.075, 2.182));
    group.add(makeBoxMesh(0.125, 0.072, 0.10, MAT.rj45Shield,  0.115, -0.075, 2.135));
    group.add(makeBoxMesh(0.092, 0.044, 0.03, MAT.rj45Cavity,  0.115, -0.075, 2.182));

    // Top-row Shelf Status LEDs (Power, Health, Net, ID)
    group.add(makeBoxMesh(0.036, 0.026, 0.024, MAT.ledGreen, -0.15, 0.222, 2.162));
    group.add(makeBoxMesh(0.036, 0.026, 0.024, MAT.ledGreen, -0.05, 0.222, 2.162));
    group.add(makeBoxMesh(0.036, 0.026, 0.024, MAT.ledAmber,  0.05, 0.222, 2.162));
    group.add(makeBoxMesh(0.036, 0.026, 0.024, MAT.ledBlue,   0.15, 0.222, 2.162));

    // Animated PMC front thumb-latch & ejector pull tab
    var latchPivot = new THREE.Group();
    latchPivot.position.set(0, -0.215, 2.16);
    latchPivot.add(makeBoxMesh(0.28, 0.046, 0.16, MAT.handleMetal, 0, 0, 0.08));
    latchPivot.add(makeBoxMesh(0.14, 0.054, 0.045, MAT.nvGreen, 0, 0.005, 0.14));
    group.add(latchPivot);

    // --- On-Board PMC Electronics (richly visible when EMI cover lifts!) ---
    // Dual Ethernet Isolation Magnetics right behind the RJ45 jacks
    group.add(makeBoxMesh(0.16, 0.095, 0.24, MAT.icPackage, -0.115, -0.148, 1.66));
    group.add(makeBoxMesh(0.16, 0.095, 0.24, MAT.icPackage,  0.115, -0.148, 1.66));

    // Red 4-way Rack/Shelf Address DIP Switch with 4 white toggles
    group.add(makeBoxMesh(0.20, 0.062, 0.14, MAT.dipRed, 0.0, -0.164, 1.32));
    var toggles = [];
    for (i = 0; i < 4; i++) {
      toggles.push({ x: -0.066 + i * 0.044, y: -0.128, z: 1.32 + (i % 2 === 0 ? 0.015 : -0.015), sx: 0.022, sy: 0.028, sz: 0.038 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.labelPlate, toggles));

    // Central ARM / BMC Management SoC + Finned Aluminum Mini-Heatsink
    group.add(makeBoxMesh(0.28, 0.042, 0.28, MAT.icPackage, 0.0, -0.174, 0.78));
    group.add(makeBoxMesh(0.26, 0.024, 0.26, MAT.heatsinkAl, 0.0, -0.142, 0.78));
    var socFins = [];
    for (i = -3; i <= 3; i++) {
      socFins.push({ x: i * 0.036, y: -0.085, z: 0.78, sx: 0.012, sy: 0.095, sz: 0.25 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.heatsinkAl, socFins));

    // DDR4 RAM, eMMC Flash, PMBus Isolation ICs & Power Regulation Stage
    var pmcChips = [
      { x: -0.11, y: -0.176, z: 0.28, sx: 0.14, sy: 0.038, sz: 0.22 }, // DDR4
      { x:  0.11, y: -0.176, z: 0.28, sx: 0.13, sy: 0.038, sz: 0.18 }, // eMMC Flash
      { x: -0.12, y: -0.172, z: -0.52, sx: 0.12, sy: 0.044, sz: 0.18 }, // PMBus Iso 1
      { x:  0.12, y: -0.172, z: -0.52, sx: 0.12, sy: 0.044, sz: 0.18 }, // PMBus Iso 2
      { x: -0.12, y: -0.172, z: -0.86, sx: 0.12, sy: 0.044, sz: 0.18 }, // PMBus Iso 3
      { x:  0.12, y: -0.172, z: -0.86, sx: 0.12, sy: 0.044, sz: 0.18 }, // PMBus Iso 4
      { x:  0.00, y: -0.150, z: -1.12, sx: 0.14, sy: 0.090, sz: 0.14 }  // Buck choke
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPackage, pmcChips));

    // Bright Silver RTC Coin-Cell / Supercap + Crystal Oscillator Can + Solid Polymer Caps
    var pmcCans = [
      { x:  0.00, y: -0.150, z: -0.14, sx: 0.20, sy: 0.088, sz: 0.20 }, // RTC supercap/battery
      { x: -0.15, y: -0.172, z:  1.08, sx: 0.055, sy: 0.045, sz: 0.085 }, // Crystal can
      { x: -0.14, y: -0.148, z: -1.14, sx: 0.082, sy: 0.095, sz: 0.082 }, // Filter cap 1
      { x:  0.14, y: -0.148, z: -1.14, sx: 0.082, sy: 0.095, sz: 0.082 }  // Filter cap 2
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.polyCapCan, pmcCans));

    // Instanced PCB Copper Traces & Dense SMD Decoupling Passives
    var pmcTraces = [];
    var pmcSmds = [];
    for (var tz = -1.18; tz <= 1.50; tz += 0.24) {
      pmcSmds.push({ x: -0.19, y: -0.188, z: tz, sx: 0.026, sy: 0.016, sz: 0.044 });
      pmcSmds.push({ x:  0.19, y: -0.188, z: tz, sx: 0.026, sy: 0.016, sz: 0.044 });
    }
    for (var tr = -2; tr <= 2; tr++) {
      pmcTraces.push({ x: tr * 0.068, y: -0.193, z: 0.30, sx: 0.014, sy: 0.004, sz: 2.95 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.pcbTrace, pmcTraces));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.solderTin, pmcSmds));

    // Removable Slim Perforated Top EMI Shield Cover (lifts smoothly in onExplode!)
    var emiLid = new THREE.Group();
    emiLid.add(makeBoxMesh(pmcW - 0.01, 0.024, 3.42, MAT.chassisLight, 0, 0.264, 0.39));
    var emiSlots = [];
    for (var es = -6; es <= 6; es++) {
      emiSlots.push({ x: 0, y: 0.278, z: 0.35 + es * 0.22, sx: 0.34, sy: 0.005, sz: 0.075 });
    }
    emiLid.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, emiSlots));
    group.add(emiLid);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      emiLid.position.y = 0.36 * u;
      latchPivot.rotation.x = 0.48 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 4. FAN: Front High-Static-Pressure Axial Cooling Fan (1 per Module, 6 total)
  // Spins rotor smoothly during explode via onExplode(t)
  // ---------------------------------------------------------------------------
  function buildModuleFan(modIndex) {
    var group = new THREE.Group();
    group.name = 'PSU_Axial_Fan_' + modIndex;
    group.position.set(MOD_XS[modIndex] + FAN_LOCAL_X, 0.0, FAN_Z_CENTER);

    // Outer chamfered PBT square frame with real cylindrical bore
    group.add(enableShadows(new THREE.Mesh(GEO_FAN_FRAME, MAT.fanFrame)));

    // 4 Corner anti-vibration rubber grommets & mounting screw rings
    var grommets = [];
    for (var gx = -1; gx <= 1; gx += 2) {
      for (var gy = -1; gy <= 1; gy += 2) {
        grommets.push({
          x: gx * 0.205,
          y: gy * 0.195,
          z: 0.0,
          sx: 0.064,
          sy: 0.064,
          sz: FAN_D + 0.012
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL_Z, MAT.grommet, grommets));

    // Rear stator motor support struts (4 radial guide vanes at z = -0.145)
    var struts = [];
    for (var st = 0; st < 4; st++) {
      var sa = st * Math.PI * 0.5 + Math.PI * 0.25;
      _qA.setFromAxisAngle(AXIS_Z, sa);
      struts.push({
        x: Math.cos(sa) * 0.145,
        y: Math.sin(sa) * 0.145,
        z: -0.142,
        sx: 0.135,
        sy: 0.022,
        sz: 0.032,
        quat: _qA.clone()
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.fanFrame, struts));

    // 4-wire PWM fan power pigtail stub at bottom-right rear corner
    group.add(makeBoxMesh(0.056, 0.040, 0.095, MAT.labelPlate, 0.18, -0.19, -0.19));

    // Rotating Impeller Rotor Sub-Group (9 swept pitched aerodynamic blades)
    var rotor = new THREE.Group();
    rotor.position.set(0, 0, 0.022);

    rotor.add(enableShadows(new THREE.Mesh(GEO_FAN_HUB, MAT.fanFrame)));
    // Bright brushed-metallic rotor hub cap facing front (+Z)
    rotor.add(makeCylMesh(0.064, 0.064, 0.014, 16, MAT.fanHub, 0, 0, 0.098, Math.PI * 0.5, 0, 0));

    var bladeCount = 9;
    var bladeItems = [];
    for (var b = 0; b < bladeCount; b++) {
      var theta = (b / bladeCount) * Math.PI * 2;
      _qA.setFromAxisAngle(AXIS_Z, theta);
      _qB.setFromAxisAngle(AXIS_X, 0.62); // ~35.5 deg aerodynamic pitch
      var qBlade = new THREE.Quaternion().multiplyQuaternions(_qA, _qB);
      bladeItems.push({
        x: 0,
        y: 0,
        z: 0.01,
        quat: qBlade
      });
    }
    rotor.add(buildInstanced(GEO_FAN_BLADE, MAT.fanBlade, bladeItems));
    group.add(rotor);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      rotor.rotation.z = -u * Math.PI * 2.0;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 5A. MODULE (Closed): 5.5kW 48V/50V Server PSU Module (Modules 0..4)
  // Includes pivoting pull-handle & unlatching animation via onExplode(t)
  // ---------------------------------------------------------------------------
  function buildClosedPsuModule(modIndex) {
    var group = new THREE.Group();
    group.name = 'PSU_5_5kW_Module_' + modIndex;
    group.position.set(MOD_XS[modIndex], 0.0, 0.0);

    // Main brushed-aluminum module enclosure with real front fan recess
    group.add(enableShadows(new THREE.Mesh(GEO_CLOSED_MOD_SHELL, MAT.modBody)));

    // Front bezel with circular fan cutout + concentric finger guard
    var bezel = enableShadows(new THREE.Mesh(GEO_MOD_BEZEL, MAT.modBezel));
    bezel.position.set(0, 0, 2.132);
    group.add(bezel);

    var guard = enableShadows(new THREE.Mesh(GEO_FAN_GUARD, MAT.handleMetal));
    guard.position.set(FAN_LOCAL_X, 0, 2.154);
    group.add(guard);

    // Right-hand front status LEDs (AC OK green, DC OK green, Fault amber)
    group.add(makeBoxMesh(0.036, 0.024, 0.020, MAT.ledGreen, 0.252,  0.190, 2.164));
    group.add(makeBoxMesh(0.036, 0.024, 0.020, MAT.ledGreen, 0.252,  0.125, 2.164));
    group.add(makeBoxMesh(0.036, 0.024, 0.020, MAT.ledAmber, 0.252,  0.060, 2.164));

    // NVIDIA-green hot-swap locking release latch (slides inward when extracting)
    var latchBaseX = 0.254;
    var latch = makeBoxMesh(0.068, 0.235, 0.092, MAT.nvGreen, latchBaseX, -0.105, 2.198);
    group.add(latch);

    // Pivoting ergonomic metallic D-ring bail pull handle (below fan aperture)
    var handlePivot = new THREE.Group();
    handlePivot.position.set(0.0, -0.246, 2.168);
    handlePivot.add(enableShadows(new THREE.Mesh(GEO_MOD_HANDLE, MAT.handleMetal)));
    group.add(handlePivot);

    // Top spec-rating label plate, structural seam ribs & side EMI grounding spring clips
    group.add(makeBoxMesh(0.46, 0.008, 1.18, MAT.labelPlate, 0.0, 0.304, 0.55));
    group.add(makeBoxMesh(0.38, 0.009, 0.14, MAT.nvGreen,    0.0, 0.305, 1.02));

    var detailTrims = [
      // Recessed longitudinal seam strips along top edges
      { x: -0.285, y: 0.302, z: 0.32, sx: 0.024, sy: 0.008, sz: 3.15 },
      { x:  0.285, y: 0.302, z: 0.32, sx: 0.024, sy: 0.008, sz: 3.15 },
      // Side chassis guide ridges
      { x: -0.328, y: -0.16, z: 0.32, sx: 0.010, sy: 0.045, sz: 3.10 },
      { x:  0.328, y: -0.16, z: 0.32, sx: 0.010, sy: 0.045, sz: 3.10 }
    ];
    // Side EMI spring-finger grounding clips near front & rear
    for (var sc = 0; sc < 4; sc++) {
      var sz = -1.05 + sc * 0.92;
      detailTrims.push({ x: -0.329, y: 0.14, z: sz, sx: 0.012, sy: 0.095, sz: 0.048 });
      detailTrims.push({ x:  0.329, y: 0.14, z: sz, sx: 0.012, sy: 0.095, sz: 0.048 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.modTrim, detailTrims));

    // Rear perforated hot-aisle exhaust vents + Blind-Mate Copper Power Blades & PMBus Edge Connector
    var rearVents = [];
    for (var rv = 0; rv < 4; rv++) {
      rearVents.push({ x: -0.14 + rv * 0.094, y: 0.215, z: -1.344, sx: 0.056, sy: 0.095, sz: 0.012 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, rearVents));

    // Twin high-current blind-mate copper power blades (+50V upper-left, RTN lower-right)
    group.add(makeBoxMesh(0.115, 0.032, 0.11, MAT.copperBright, -0.11,  0.105, -1.375));
    group.add(makeBoxMesh(0.115, 0.032, 0.11, MAT.copperBright,  0.11, -0.105, -1.375));
    // Rear PMBus signal card-edge tongue with gold fingers
    group.add(makeBoxMesh(0.22, 0.030, 0.095, MAT.pcbGreen, 0.0, -0.215, -1.365));
    group.add(makeBoxMesh(0.20, 0.034, 0.055, MAT.gold,     0.0, -0.215, -1.385));

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      handlePivot.rotation.x = 0.44 * u;
      latch.position.x = latchBaseX - 0.030 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 5B. MODULE (Opened Cutaway): Module 5 Open Chassis + Detailed Main Power PCB
  // Exposes internal PFC, Bulk Caps, LLC & Sync Rectifier stages!
  // ---------------------------------------------------------------------------
  function buildOpenedPsuModule(modIndex) {
    var group = new THREE.Group();
    group.name = 'PSU_5_5kW_Module_' + modIndex + '_Opened';
    group.position.set(MOD_XS[modIndex], 0.0, 0.0);

    // Open U-channel cutaway chassis: solid bottom tray + full-height left wall + low cutaway right lip
    var openShellGeos = [
      // Bottom brushed-aluminum tray floor (y in [-0.300, -0.276])
      makeBoxGeoAt(MOD_W, 0.024, 3.46, 0.0, -0.288, 0.39),
      // Full-height left structural wall facing Module 4 (x in [-0.325, -0.303])
      makeBoxGeoAt(0.022, 0.576, 3.46, -0.314, 0.012, 0.39),
      // Rolled cutaway top edge lip along left wall (conveys opened sheet-metal cover!)
      makeBoxGeoAt(0.075, 0.020, 3.46, -0.287, 0.290, 0.39),
      // Low-profile cutaway right sidewall rail (only lower 22% so interior is wide open to camera!)
      makeBoxGeoAt(0.022, 0.128, 3.46,  0.314, -0.212, 0.39),
      // Rear cutaway frame sill holding the blind-mate connectors
      makeBoxGeoAt(MOD_W, 0.175, 0.028, 0.0, -0.190, -1.326),
      makeBoxGeoAt(0.11,  0.405, 0.028, -0.268, 0.098, -1.326)
    ];
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(openShellGeos), MAT.modBody)));

    // Front bezel frame + finger guard + LEDs + animated latch & handle (matches Modules 0..4)
    var bezel = enableShadows(new THREE.Mesh(GEO_MOD_BEZEL, MAT.modBezel));
    bezel.position.set(0, 0, 2.132);
    group.add(bezel);

    var guard = enableShadows(new THREE.Mesh(GEO_FAN_GUARD, MAT.handleMetal));
    guard.position.set(FAN_LOCAL_X, 0, 2.154);
    group.add(guard);

    group.add(makeBoxMesh(0.036, 0.024, 0.020, MAT.ledGreen, 0.252,  0.190, 2.164));
    group.add(makeBoxMesh(0.036, 0.024, 0.020, MAT.ledGreen, 0.252,  0.125, 2.164));
    group.add(makeBoxMesh(0.036, 0.024, 0.020, MAT.ledAmber, 0.252,  0.060, 2.164));

    var latchBaseX = 0.254;
    var latch = makeBoxMesh(0.068, 0.235, 0.092, MAT.nvGreen, latchBaseX, -0.105, 2.198);
    group.add(latch);

    var handlePivot = new THREE.Group();
    handlePivot.position.set(0.0, -0.246, 2.168);
    handlePivot.add(enableShadows(new THREE.Mesh(GEO_MOD_HANDLE, MAT.handleMetal)));
    group.add(handlePivot);

    // --- Detailed Multi-Layer Main Power PCB (y in [-0.252, -0.220]) ---
    group.add(makeBoxMesh(0.585, 0.032, 3.36, MAT.pcbGreen, 0.0, -0.236, 0.36));

    // Brass PCB mounting standoffs between aluminum tray and green PCB
    var standoffs = [];
    var stZs = [-1.18, -0.35, 0.55, 1.48];
    for (var s = 0; s < stZs.length; s++) {
      standoffs.push({ x: -0.24, y: -0.264, z: stZs[s], sx: 0.044, sy: 0.024, sz: 0.044 });
      standoffs.push({ x:  0.24, y: -0.264, z: stZs[s], sx: 0.044, sy: 0.024, sz: 0.044 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.gold, standoffs));

    // Heavy tinned-copper power tracks & landing pad matrix on top of Main PCB (revealed when stages lift!)
    var pcbTracks = [
      // Wide high-current AC/PFC & 400V DC bus pours
      { x: -0.14, y: -0.218, z:  0.88, sx: 0.095, sy: 0.005, sz: 1.24 },
      { x:  0.14, y: -0.218, z:  0.88, sx: 0.095, sy: 0.005, sz: 1.24 },
      { x: -0.135, y: -0.218, z: 0.18, sx: 0.088, sy: 0.005, sz: 0.72 },
      { x:  0.135, y: -0.218, z: 0.18, sx: 0.088, sy: 0.005, sz: 0.72 },
      // Secondary high-current 50V/110A output copper pours leading to rear blades
      { x: -0.12, y: -0.218, z: -0.82, sx: 0.140, sy: 0.006, sz: 0.94 },
      { x:  0.12, y: -0.218, z: -0.82, sx: 0.140, sy: 0.006, sz: 0.94 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.solderTin, pcbTracks));

    // Copper landing pads & through-hole rings under PFC, Caps & LLC zones
    var pcbPads = [];
    for (var pz = -1.16; pz <= 1.48; pz += 0.22) {
      pcbPads.push({ x: -0.22, y: -0.217, z: pz, sx: 0.036, sy: 0.005, sz: 0.036 });
      pcbPads.push({ x:  0.00, y: -0.217, z: pz, sx: 0.036, sy: 0.005, sz: 0.036 });
      pcbPads.push({ x:  0.22, y: -0.217, z: pz, sx: 0.036, sy: 0.005, sz: 0.036 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.gold, pcbPads));

    // Low-profile on-PCB telemetry/control components (DSP MCU, optocouplers, fan header, aux bias)
    var pcbIcs = [
      { x: -0.20, y: -0.204, z:  1.62, sx: 0.11, sy: 0.032, sz: 0.11 }, // Digital PFC/LLC DSP MCU
      { x:  0.02, y: -0.206, z:  1.62, sx: 0.07, sy: 0.026, sz: 0.14 }, // Telemetry IC
      { x:  0.18, y: -0.194, z:  1.60, sx: 0.09, sy: 0.052, sz: 0.07 }, // 4-pin PWM Fan Header
      { x: -0.24, y: -0.208, z: -0.14, sx: 0.05, sy: 0.022, sz: 0.08 }, // Isolation Optocoupler 1
      { x: -0.24, y: -0.208, z: -0.02, sx: 0.05, sy: 0.022, sz: 0.08 }, // Isolation Optocoupler 2
      { x: -0.24, y: -0.208, z:  0.10, sx: 0.05, sy: 0.022, sz: 0.08 }  // Isolation Optocoupler 3
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPackage, pcbIcs));

    // Tiny auxiliary standby flyback transformer (yellow Kapton cube near front-left)
    group.add(makeBoxMesh(0.11, 0.095, 0.11, MAT.kaptonYellow, -0.21, -0.172, 1.46));

    // Rear blind-mate high-current copper power blades (+50V, RTN) & gold-finger PMBus edge card
    group.add(makeBoxMesh(0.115, 0.034, 0.12, MAT.copperBright, -0.11,  0.105, -1.375));
    group.add(makeBoxMesh(0.034, 0.310, 0.06, MAT.copperBright, -0.11, -0.055, -1.305));
    group.add(makeBoxMesh(0.115, 0.034, 0.12, MAT.copperBright,  0.11, -0.105, -1.375));
    group.add(makeBoxMesh(0.034, 0.130, 0.06, MAT.copperBright,  0.11, -0.160, -1.305));
    group.add(makeBoxMesh(0.22, 0.032, 0.10, MAT.pcbGreen, 0.0, -0.225, -1.365));
    group.add(makeBoxMesh(0.20, 0.036, 0.06, MAT.gold,     0.0, -0.225, -1.385));

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      handlePivot.rotation.x = 0.44 * u;
      latch.position.x = latchBaseX - 0.030 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 6. PFC: EMI Filter, Interleaved Totem-Pole PFC Inductors & GaN/SiC Heatsink
  // Drawn inside Opened Module 5 (z in [+0.58, +1.52], sits on PCB y = -0.22)
  // ---------------------------------------------------------------------------
  function buildPfcStage() {
    var group = new THREE.Group();
    group.name = 'Module5_PFC_Inductors_And_Power_Stage';
    group.position.set(MOD_XS[OPEN_MOD_IDX], 0.0, 0.0);

    // --- A. EMI Input Filter Sub-Stage (z in [+1.20, +1.50]) ---
    // Common-mode toroidal ferrite choke (horizontal ring with radial copper wire wraps)
    var emiCx = -0.135;
    var emiCy = -0.105;
    var emiCz = 1.355;
    var emiCoreGeo = new THREE.TorusGeometry(0.082, 0.030, 10, 22);
    emiCoreGeo.rotateX(Math.PI * 0.5);
    var emiCore = enableShadows(new THREE.Mesh(emiCoreGeo, MAT.ferriteCore));
    emiCore.position.set(emiCx, emiCy, emiCz);
    group.add(emiCore);

    // Phenolic base under EMI choke
    group.add(makeBoxMesh(0.22, 0.022, 0.22, MAT.icPackage, emiCx, -0.205, emiCz));

    // 14 Radial copper magnet-wire coil wraps around the EMI toroid (2 split windings)
    var emiWindings = [];
    for (var ew = 0; ew < 14; ew++) {
      if (ew === 0 || ew === 7) continue; // Realistic dual-winding isolation gap
      var ea = (ew / 14) * Math.PI * 2;
      _qA.setFromAxisAngle(AXIS_Y, -ea);
      emiWindings.push({
        x: emiCx + Math.cos(ea) * 0.082,
        y: emiCy,
        z: emiCz + Math.sin(ea) * 0.082,
        sx: 0.072,
        sy: 0.074,
        sz: 0.016,
        quat: _qA.clone()
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, emiWindings));

    // Dual Blue X2 Safety Film Capacitors, Ceramic Input Fuse & Inrush Bypass Relay
    var x2Caps = [
      { x: 0.135, y: -0.125, z: 1.435, sx: 0.21, sy: 0.155, sz: 0.088 },
      { x: 0.135, y: -0.125, z: 1.315, sx: 0.21, sy: 0.155, sz: 0.088 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.filmCapBlue, x2Caps));
    // Yellow MOV surge suppressor disc & cylindrical ceramic fuse
    group.add(makeCylMesh(0.048, 0.048, 0.024, 14, MAT.kaptonYellow, 0.01, -0.145, 1.44, 0, 0, Math.PI * 0.5));
    group.add(makeCylMesh(0.026, 0.026, 0.16, 12, MAT.nomexInsul, 0.135, -0.175, 1.215, 0, 0, Math.PI * 0.5));
    group.add(makeCylMesh(0.028, 0.028, 0.032, 12, MAT.silverPlate, 0.062, -0.175, 1.215, 0, 0, Math.PI * 0.5));
    group.add(makeCylMesh(0.028, 0.028, 0.032, 12, MAT.silverPlate, 0.208, -0.175, 1.215, 0, 0, Math.PI * 0.5));

    // --- B. Dual Interleaved High-Current PFC Boost Inductors (z = +0.74 and +1.03, x = +0.115) ---
    // Upright toroidal cores oriented edge-on to airflow, wrapped tightly with bright thick copper turns!
    var pfcTorusGeo = new THREE.TorusGeometry(0.116, 0.044, 12, 24);
    pfcTorusGeo.rotateY(Math.PI * 0.5); // Ring lies in YZ plane (narrow along X so air flows past!)

    var pfcZs = [0.735, 1.035];
    var pfcCx = 0.125;
    var pfcCy = -0.025;
    var pfcCoils = [];
    var pfcLeads = [];
    var pfcBases = [];
    var i, w;

    for (i = 0; i < pfcZs.length; i++) {
      var cz = pfcZs[i];
      var coreMesh = enableShadows(new THREE.Mesh(pfcTorusGeo, MAT.ferriteCore));
      coreMesh.position.set(pfcCx, pfcCy, cz);
      group.add(coreMesh);

      // Molded inductor cradle base resting on PCB
      pfcBases.push({ x: pfcCx, y: -0.202, z: cz, sx: 0.165, sy: 0.032, sz: 0.24 });

      // 20 Thick bright-copper helical winding turns encircling the ferrite ring
      for (w = 0; w < 20; w++) {
        var wa = (w / 20) * Math.PI * 2;
        _qA.setFromAxisAngle(AXIS_X, -wa);
        pfcCoils.push({
          x: pfcCx,
          y: pfcCy + Math.sin(wa) * 0.116,
          z: cz + Math.cos(wa) * 0.116,
          sx: 0.106,
          sy: 0.017,
          sz: 0.104,
          quat: _qA.clone()
        });
      }

      // Twin heavy copper lead legs plunging into the PCB
      pfcLeads.push({ x: pfcCx - 0.038, y: -0.208, z: cz - 0.075, sx: 0.024, sy: 0.075, sz: 0.024 });
      pfcLeads.push({ x: pfcCx + 0.038, y: -0.208, z: cz + 0.075, sx: 0.024, sy: 0.075, sz: 0.024 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPackage, pfcBases));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, pfcCoils));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.copperDeep, pfcLeads));

    // --- C. Extruded Aluminum Finned PFC Heatsink & 4 GaN/SiC Totem-Pole Power MOSFETs ---
    // Heatsink baseplate along left wall (x = -0.24, z in [+0.60, +1.18], y in [-0.18, +0.20])
    group.add(makeBoxMesh(0.036, 0.38, 0.58, MAT.heatsinkAl, -0.155, 0.010, 0.89));

    // 8 Horizontal extruded airflow cooling fins projecting toward -X wall (parallel to Z airflow!)
    var pfcFins = [];
    for (var fn = 0; fn < 8; fn++) {
      pfcFins.push({
        x: -0.215,
        y: -0.162 + fn * 0.049,
        z: 0.89,
        sx: 0.112,
        sy: 0.013,
        sz: 0.58
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.heatsinkAl, pfcFins));

    // 4 SiC/GaN TO-247 Power MOSFETs clamped to the inner (+X) face of the heatsink
    var fetBodies = [];
    var fetTabs = [];
    var fetLeads = [];
    for (i = 0; i < 4; i++) {
      var fz = 0.675 + i * 0.142;
      // Metallic drain thermal tab
      fetTabs.push({ x: -0.132, y: -0.015, z: fz, sx: 0.012, sy: 0.175, sz: 0.112 });
      // Epoxy MOSFET package body
      fetBodies.push({ x: -0.114, y: -0.025, z: fz, sx: 0.028, sy: 0.142, sz: 0.106 });
      // 3 Tinned-copper TO-247 leads (Gate, Drain, Source) descending to PCB
      for (var ld = -1; ld <= 1; ld++) {
        fetLeads.push({
          x: -0.112,
          y: -0.155,
          z: fz + ld * 0.032,
          sx: 0.010,
          sy: 0.135,
          sz: 0.012
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.silverPlate, fetTabs));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPackage, fetBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.solderTin, fetLeads));

    // Vertical Blue PFC Digital Gate-Driver Daughterboard PCB right beside the MOSFETs
    group.add(makeBoxMesh(0.022, 0.24, 0.50, MAT.pcbBlue, -0.048, -0.085, 0.89));
    var drvChips = [];
    for (i = 0; i < 4; i++) {
      drvChips.push({ x: -0.032, y: -0.065, z: 0.68 + i * 0.138, sx: 0.016, sy: 0.052, sz: 0.056 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPackage, drvChips));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 7. CAPS: 450V High-Voltage DC-Link Bulk Electrolytic Capacitor Bank
  // Drawn inside Opened Module 5 (z in [-0.12, +0.52])
  // ---------------------------------------------------------------------------
  function buildBulkCapacitors() {
    var group = new THREE.Group();
    group.name = 'Module5_DC_Link_Bulk_Capacitors';
    group.position.set(MOD_XS[OPEN_MOD_IDX], 0.0, 0.0);

    var leftBank = new THREE.Group();
    var rightBank = new THREE.Group();
    group.add(leftBank, rightBank);

    // Helper to populate one column of 3 tall 450V bulk aluminum electrolytic capacitors
    function populateCapColumn(targetGrp, colX, stripeDir) {
      var capZs = [0.00, 0.20, 0.40];
      var sleeves = [];
      var topDiscs = [];
      var ventBars = [];
      var stripes = [];
      var bases = [];
      var pins = [];

      for (var r = 0; r < capZs.length; r++) {
        var cz = capZs[r];
        // Metallic-blue anodized sleeve cylinder (d = 0.172, h = 0.385, y in [-0.180, +0.205])
        sleeves.push({ x: colX, y: 0.012, z: cz, sx: 0.172, sy: 0.385, sz: 0.172 });
        // Exposed bright brushed-aluminum top crown disc
        topDiscs.push({ x: colX, y: 0.209, z: cz, sx: 0.148, sy: 0.014, sz: 0.148 });
        // Signature K-vent / cross pressure-relief score lines embossed on top aluminum cap
        ventBars.push({ x: colX, y: 0.217, z: cz, sx: 0.110, sy: 0.005, sz: 0.010, ry:  Math.PI * 0.25 });
        ventBars.push({ x: colX, y: 0.217, z: cz, sx: 0.110, sy: 0.005, sz: 0.010, ry: -Math.PI * 0.25 });
        // Negative polarity champagne-gold stripe along outer flank
        stripes.push({
          x: colX + stripeDir * 0.082,
          y: 0.012,
          z: cz,
          sx: 0.014,
          sy: 0.355,
          sz: 0.036
        });
        // Bottom phenolic seating disc
        bases.push({ x: colX, y: -0.186, z: cz, sx: 0.166, sy: 0.018, sz: 0.166 });
        // Twin radial snap-in tinned-copper leads plunging to the 400V DC busbar
        pins.push({ x: colX - 0.034, y: -0.208, z: cz, sx: 0.018, sy: 0.036, sz: 0.018 });
        pins.push({ x: colX + 0.034, y: -0.208, z: cz, sx: 0.018, sy: 0.036, sz: 0.018 });
      }

      targetGrp.add(buildInstanced(GEO_UNIT_CYL, MAT.elecCapBody, sleeves));
      targetGrp.add(buildInstanced(GEO_UNIT_CYL, MAT.elecCapTop, topDiscs));
      targetGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.chassisDark, ventBars));
      targetGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.elecCapStripe, stripes));
      targetGrp.add(buildInstanced(GEO_UNIT_CYL, MAT.icPackage, bases));
      targetGrp.add(buildInstanced(GEO_UNIT_CYL, MAT.solderTin, pins));

      // Heavy 400V DC-Link copper busbar rail bridging all 3 caps in the column
      targetGrp.add(makeBoxMesh(0.064, 0.016, 0.58, MAT.copperBright, colX, -0.206, 0.20));

      // Auxiliary high-frequency film snubber cap at the LLC-facing end (z = -0.095)
      targetGrp.add(makeBoxMesh(0.145, 0.135, 0.068, MAT.filmCapRed, colX, -0.128, -0.092));
    }

    populateCapColumn(leftBank, -0.135, -1);
    populateCapColumn(rightBank, 0.135,  1);

    // Central high-voltage ceramic balancing resistor & DC-bus bridge strap
    group.add(makeBoxMesh(0.24, 0.014, 0.055, MAT.copperDeep, 0.0, -0.204, 0.45));
    group.add(makeBoxMesh(0.055, 0.044, 0.36, MAT.nomexInsul, 0.0, -0.175, 0.20));

    // Subtly fan left & right bulk capacitor columns outward on explode to reveal copper busbars & leads
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      leftBank.position.x = -0.045 * u;
      rightBank.position.x = 0.045 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 8. LLC: LLC Resonant Transformers, Resonant Tank & Synchronous Rectification
  // Drawn inside Opened Module 5 (z in [-1.24, -0.19])
  // ---------------------------------------------------------------------------
  function buildLlcStage() {
    var group = new THREE.Group();
    group.name = 'Module5_LLC_Transformer_And_Sync_Rectifier';
    group.position.set(MOD_XS[OPEN_MOD_IDX], 0.0, 0.0);

    // --- A. LLC Resonant Tank (z in [-0.46, -0.19]): Resonant Inductor Lr + Film Caps Cr ---
    // Compact resonant inductor Lr (left side: ferrite core + yellow Kapton tape + copper leads)
    group.add(makeBoxMesh(0.21, 0.24, 0.21, MAT.ferriteCore, -0.14, -0.085, -0.325));
    group.add(makeBoxMesh(0.225, 0.12, 0.16, MAT.kaptonYellow, -0.14, -0.085, -0.325));
    group.add(makeBoxMesh(0.032, 0.14, 0.032, MAT.copperBright, -0.22, -0.155, -0.325));
    group.add(makeBoxMesh(0.032, 0.14, 0.032, MAT.copperBright, -0.06, -0.155, -0.325));

    // Resonant Polypropylene Capacitor Bank Cr (right side: 4 crisp red/blue film box caps)
    var crRed = [];
    var crBlue = [];
    var i;
    for (i = 0; i < 4; i++) {
      var crz = -0.225 - i * 0.064;
      if (i % 2 === 0) {
        crRed.push({ x: 0.135, y: -0.115, z: crz, sx: 0.23, sy: 0.175, sz: 0.052 });
      } else {
        crBlue.push({ x: 0.135, y: -0.115, z: crz, sx: 0.23, sy: 0.175, sz: 0.052 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.filmCapRed, crRed));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.filmCapBlue, crBlue));

    // --- B. Dual Main High-Power LLC Planar/Ferrite Transformers (z in [-0.88, -0.49]) ---
    var txXs = [-0.145, 0.145];
    var txZ = -0.685;
    var txCores = [];
    var txKaptons = [];
    var txCopperLayers = [];

    for (i = 0; i < txXs.length; i++) {
      var tx = txXs[i];
      // Upper & lower E/PQ ferrite core plates + front/rear outer magnetic legs
      txCores.push({ x: tx, y:  0.145, z: txZ, sx: 0.245, sy: 0.068, sz: 0.35 }); // Top core yoke
      txCores.push({ x: tx, y: -0.175, z: txZ, sx: 0.245, sy: 0.068, sz: 0.35 }); // Bottom core yoke
      txCores.push({ x: tx, y: -0.015, z: txZ - 0.145, sx: 0.240, sy: 0.255, sz: 0.056 }); // Rear leg
      txCores.push({ x: tx, y: -0.015, z: txZ + 0.145, sx: 0.240, sy: 0.255, sz: 0.056 }); // Front leg

      // Bright yellow Kapton insulated central winding bobbin
      txKaptons.push({ x: tx, y: -0.015, z: txZ, sx: 0.215, sy: 0.225, sz: 0.210 });

      // 4 Stacked heavy copper planar winding turns protruding cleanly out both sides of the bobbin!
      for (var ly = 0; ly < 4; ly++) {
        txCopperLayers.push({
          x: tx,
          y: -0.100 + ly * 0.056,
          z: txZ,
          sx: 0.258,
          sy: 0.022,
          sz: 0.235
        });
      }
      // Heavy secondary copper center-tap bus blades exiting rearward into the Sync Rectifier stage
      txCopperLayers.push({ x: tx - 0.045, y: -0.03, z: txZ - 0.215, sx: 0.036, sy: 0.22, sz: 0.11 });
      txCopperLayers.push({ x: tx + 0.045, y: -0.03, z: txZ - 0.215, sx: 0.036, sy: 0.22, sz: 0.11 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.ferriteCore, txCores));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.kaptonYellow, txKaptons));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, txCopperLayers));

    // --- C. Secondary Synchronous Rectification (SR) Stage & Output Filter (z in [-1.24, -0.90]) ---
    // Twin vertical heavy copper 50V/110A secondary collector busbars in center
    group.add(makeBoxMesh(0.032, 0.30, 0.32, MAT.copperBright, -0.048, -0.055, -1.06));
    group.add(makeBoxMesh(0.032, 0.30, 0.32, MAT.copperDeep,    0.048, -0.055, -1.06));
    // White insulating separator between secondary +50V and RTN vertical busbars
    group.add(makeBoxMesh(0.018, 0.31, 0.33, MAT.nomexInsul, 0.0, -0.055, -1.06));

    // Left & Right Finned Extruded Aluminum Synchronous Rectifier (SR) Heatsinks
    var srFins = [];
    for (var side = -1; side <= 1; side += 2) {
      // Inner heatsink spine
      group.add(makeBoxMesh(0.028, 0.31, 0.28, MAT.heatsinkAl, side * 0.155, -0.055, -1.04));
      // 6 Parallel airflow cooling fins extending outward along Z
      for (var sf = 0; sf < 6; sf++) {
        srFins.push({
          x: side * 0.215,
          y: -0.180 + sf * 0.050,
          z: -1.04,
          sx: 0.095,
          sy: 0.012,
          sz: 0.28
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.heatsinkAl, srFins));

    // 6 Low-Rds(on) Synchronous Rectifier MOSFETs clamped between copper busbars & SR heatsinks
    var srFets = [];
    for (var sSide = -1; sSide <= 1; sSide += 2) {
      for (var k = 0; k < 3; k++) {
        srFets.push({
          x: sSide * 0.118,
          y: -0.085,
          z: -0.945 - k * 0.092,
          sx: 0.036,
          sy: 0.125,
          sz: 0.072
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPackage, srFets));

    // Blue SR Digital Controller Daughterboard bridging across top of Synchronous Rectifier stage
    group.add(makeBoxMesh(0.36, 0.024, 0.16, MAT.pcbBlue, 0.0, 0.122, -1.02));

    // Output Filter Bank: 6 Solid-Polymer Aluminum Electrolytic Cans (silver cans with blue top ring)
    var polyCans = [];
    var polyBands = [];
    for (var pc = -1; pc <= 1; pc++) {
      var px = pc * 0.165;
      if (pc === 0) {
        // Two inner polymer caps flanking the copper busbar at the very rear edge
        polyCans.push({ x: -0.10, y: -0.115, z: -1.21, sx: 0.084, sy: 0.185, sz: 0.084 });
        polyCans.push({ x:  0.10, y: -0.115, z: -1.21, sx: 0.084, sy: 0.185, sz: 0.084 });
        polyBands.push({ x: -0.10, y: -0.020, z: -1.21, sx: 0.085, sy: 0.014, sz: 0.085 });
        polyBands.push({ x:  0.10, y: -0.020, z: -1.21, sx: 0.085, sy: 0.014, sz: 0.085 });
      } else {
        polyCans.push({ x: px * 1.15, y: -0.115, z: -1.21, sx: 0.084, sy: 0.185, sz: 0.084 });
        polyBands.push({ x: px * 1.15, y: -0.020, z: -1.21, sx: 0.085, sy: 0.014, sz: 0.085 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.polyCapCan, polyCans));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.polyCapBand, polyBands));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Power Shelf Parts
  // Allowed IDs ONLY: 'module', 'pfc', 'llc', 'caps', 'fan', 'busclip', 'ctrl', 'shell'
  // ===========================================================================
  var parts = [];
  var m;

  // 1. Shelf Outer Chassis Shell (Top Lid lifts up, Lower Chassis Cage drops down)
  parts.push({
    id: 'shell',
    obj: buildShellTopCover(),
    ex: [0.0, 2.05, -0.15]
  });
  parts.push({
    id: 'shell',
    obj: buildShellLowerChassis(),
    ex: [0.0, -1.25, -0.35]
  });

  // 2. Rear Output Copper Busbars & ORv3 Blind-Mate Busbar Clips (extracts rearward)
  parts.push({
    id: 'busclip',
    obj: buildBusbarClipAssembly(),
    ex: [0.0, 0.12, -1.75]
  });

  // 3. Center Shelf-Level Power Management Controller (PMC with Dual RJ45 ports)
  parts.push({
    id: 'ctrl',
    obj: buildPmcController(),
    ex: [0.0, 0.86, 1.35]
  });

  // 4. Six 5.5kW PSU Modules (5 closed + Module 5 opened cutaway) staggered progressively forward
  for (m = 0; m < MOD_XS.length; m++) {
    parts.push({
      id: 'module',
      obj: m === OPEN_MOD_IDX ? buildOpenedPsuModule(m) : buildClosedPsuModule(m),
      ex: [MOD_EX[m][0], MOD_EX[m][1], MOD_EX[m][2]]
    });
  }

  // 5. Six Front Axial Cooling Fans (1 per module, each pulling cleanly forward in front of its module)
  for (m = 0; m < MOD_XS.length; m++) {
    parts.push({
      id: 'fan',
      obj: buildModuleFan(m),
      ex: [MOD_EX[m][0], MOD_EX[m][1], MOD_EX[m][2] + FAN_EXTRA_EX_Z]
    });
  }

  // 6. Opened Module 5 Internal Power Stages (lifted cleanly above Module 5's open PCB tray)
  var openEx = MOD_EX[OPEN_MOD_IDX];
  parts.push({
    id: 'pfc',
    obj: buildPfcStage(),
    ex: [openEx[0], 0.96, openEx[2] + 0.22]
  });
  parts.push({
    id: 'caps',
    obj: buildBulkCapacitors(),
    ex: [openEx[0], 1.18, openEx[2]]
  });
  parts.push({
    id: 'llc',
    obj: buildLlcStage(),
    ex: [openEx[0], 0.96, openEx[2] - 0.22]
  });

  return parts;
};
