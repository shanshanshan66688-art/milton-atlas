window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// HBM DRAM Core Die - Layered Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.hbm_die = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during construction to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Tuned for clear legibility against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Thinned Silicon Substrate & Raw Wafer Comparison
    siThin: stdMat(0x7d8790, 0.22, 0.68),
    siRawBody: stdMat(0x69727b, 0.30, 0.56),
    siRawTop: stdMat(0x9098a0, 0.18, 0.74),
    siGrindLine: stdMat(0xb87333, 0.26, 0.72),
    siBackPassiv: stdMat(0x6a747d, 0.36, 0.24),
    sealRing: stdMat(0xafb5bb, 0.24, 0.78),

    // Metals & Interconnects
    copper: stdMat(0xb87333, 0.25, 0.80),
    copperLight: stdMat(0xc9a66b, 0.23, 0.82),
    copperDark: stdMat(0xb87333, 0.32, 0.74),
    gold: stdMat(0xc9a66b, 0.22, 0.82),
    solder: stdMat(0xb9bec3, 0.22, 0.78),

    // Central TSV Corridor
    tsvLiner: stdMat(0xaab1b7, 0.30, 0.22),
    tsvCarrier: stdMat(0x77818b, 0.34, 0.42),

    // Memory Array Banks
    arrayBase: stdMat(0x707a83, 0.24, 0.64),
    arrayMat: stdMat(0x8d959d, 0.26, 0.62),
    arrayGrateA: stdMat(0xaab1b7, 0.20, 0.72),
    arrayGrateB: stdMat(0x7e8891, 0.28, 0.60),

    // Peripheral Decoding & Control Circuitry
    periphBase: stdMat(0x646d75, 0.34, 0.38),
    periphCell: stdMat(0x818b94, 0.28, 0.48),
    periphControl: stdMat(0x949ca4, 0.26, 0.56),

    // Edge Interface / PHY
    phyBase: stdMat(0x78828c, 0.26, 0.58),
    phyDriver: stdMat(0x98a0a7, 0.24, 0.64),
    phyShield: stdMat(0xa5acb3, 0.26, 0.76),

    // Wafer Testing & Redundancy Fuse Repair
    fuseBase: stdMat(0x747e88, 0.34, 0.44),
    fuseBlown: stdMat(0x747e88, 0.50, 0.20),
    probePcb: stdMat(0x69727b, 0.38, 0.12),
    probeCeramic: stdMat(0xcbcfd2, 0.36, 0.10),
    probeClamp: stdMat(0xa6adb3, 0.26, 0.78),
    probeNeedle: stdMat(0xc9a66b, 0.20, 0.86),

    // Magnified Process Node Nanostructure
    nodeFrame: stdMat(0xa7aeb4, 0.26, 0.76),
    nodeSi: stdMat(0x808a93, 0.22, 0.66),
    nodeSti: stdMat(0xb9bfc4, 0.34, 0.16),
    nodeGate: stdMat(0x879099, 0.24, 0.68),
    nodeHighK: stdMat(0x9ea5ac, 0.26, 0.24),
    nodeCapMetal: stdMat(0xbfc4c8, 0.22, 0.80),
    nodeSupport: stdMat(0x9ba2a9, 0.34, 0.22),
    nodeTopPlate: stdMat(0x9ba3aa, 0.24, 0.74)
  };

  // ---------------------------------------------------------------------------
  // Custom Curve Class for Cantilever Probe Needles (ES6 extends THREE.Curve)
  // ---------------------------------------------------------------------------
  class ProbeNeedleCurve extends THREE.Curve {
    constructor(zSpan, yTotal, kneeY) {
      super();
      this.zSpan = zSpan;
      this.yTotal = yTotal;
      this.kneeY = kneeY;
    }

    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var mt = 1 - t;
      var mt2 = mt * mt;
      var mt3 = mt2 * mt;
      var t2 = t * t;
      var y = mt3 * this.yTotal + 3 * mt2 * t * this.yTotal + 3 * mt * t2 * this.kneeY;
      var z = mt3 * (-this.zSpan) + 3 * mt2 * t * (-0.38 * this.zSpan);
      target.set(0, y, z);
      return target;
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 core compatible)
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

  // CCW rounded rectangle in XY (after rotateX(-PI/2): shape +Y -> world -Z)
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

  // CW rounded rectangular hole path in shape XY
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

  // Extruded horizontal slab spanning local Y in [yBottom, yBottom + h]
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
    var innerChamfer = pin1Chamfer > 0 ? Math.max(0.008, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        if (hl.circle) {
          var cp = new THREE.Path();
          cp.absarc(hl.cx, -hl.cz, hl.r, 0, Math.PI * 2, true);
          shape.holes.push(cp);
        } else {
          var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
          var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
          var hr = hl.r || 0;
          shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hr));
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
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Curved outer-edge wafer coupon geometry (CCW shape in XY -> rotated into XZ)
  function createWaferCouponGeometry(yBottom, h, wInner, wPeak, halfD, notchDepth, notchHalfD) {
    var r0 = 0.020;
    var shape = new THREE.Shape();
    shape.moveTo(r0, -halfD);
    shape.lineTo(wInner, -halfD);
    shape.quadraticCurveTo(wPeak + 0.026, -halfD * 0.52, wPeak, -notchHalfD);
    shape.lineTo(wPeak - notchDepth, 0);
    shape.lineTo(wPeak, notchHalfD);
    shape.quadraticCurveTo(wPeak + 0.026, halfD * 0.52, wInner, halfD);
    shape.lineTo(r0, halfD);
    shape.quadraticCurveTo(0, halfD, 0, halfD - r0);
    shape.lineTo(0, -halfD + r0);
    shape.quadraticCurveTo(0, -halfD, r0, -halfD);
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 8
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

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, useInstanceColor) {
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
  // Master Parametric Dimensions (fits cleanly inside 4 x 4 x 4 centered near origin)
  // ---------------------------------------------------------------------------
  var DIE_CX = -0.16;
  var DIE_TOP_Y = -0.18;
  var DIE_CZ = 0.04;

  var DIE_W = 2.68;       // Local X: [-1.34, +1.34]
  var DIE_D = 2.44;       // Local Z: [-1.22, +1.22]
  var THIN_SI_H = 0.056;  // Ultra-thin back-ground silicon thickness
  var PASSIV_H = 0.010;   // Backside SiN dielectric film thickness
  var RAW_WAFER_H = 0.450; // Un-thinned raw wafer comparison height (~8x thicker)

  // Carved central TSV corridor slot in thinned silicon (local coordinates)
  var TSV_SLOT_CZ = -0.06;
  var TSV_SLOT_W = 0.46;  // X: [-0.23, +0.23]
  var TSV_SLOT_D = 1.44;  // Z: [-0.78, +0.66]

  // 8 Memory Array Banks: 4 columns x 2 rows (non-overlapping with periph & TSV)
  var BANK_W = 0.390;
  var BANK_D = 0.650;
  var BANK_XS = [-1.050, -0.550, 0.550, 1.050];
  var BANK_ZS = [-0.460, 0.340];

  // Front Edge Interface / PHY Zone (local Z: [+0.82, +1.14])
  var PHY_CZ = 0.98;
  var PHY_W = 2.52;
  var PHY_D = 0.32;

  // North Redundancy Fuse Bank & Wafer-Test KGD Pad Strip (local Z: [-1.14, -0.92])
  var FUSE_CZ = -1.03;
  var FUSE_W = 2.48;
  var FUSE_D = 0.22;
  var PROBE_PAD_Z = FUSE_CZ - 0.045; // -1.075

  // Shared 16 probe pad X positions (2 groups of 8 flanking center)
  var PROBE_XS = [];
  var pi;
  for (pi = 0; pi < 8; pi++) {
    PROBE_XS.push(-0.92 + pi * 0.114);
  }
  for (pi = 0; pi < 8; pi++) {
    PROBE_XS.push(0.122 + pi * 0.114);
  }

  // Shared Unit Geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_CYL_12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_BALL_UBUMP = new THREE.SphereGeometry(1, 7, 5);
  var GEO_BALL_TSV = new THREE.SphereGeometry(1, 6, 4);
  var GEO_PROBE_TIP = new THREE.ConeGeometry(0.007, 0.026, 6);
  GEO_PROBE_TIP.rotateX(Math.PI);

  // ===========================================================================
  // 1. THIN: Ultra-Thin Back-Ground Silicon Substrate + Raw Wafer Comparison
  // ===========================================================================
  function buildThinSubstrate() {
    var group = new THREE.Group();
    group.name = 'Thinned_Silicon_Substrate_And_Raw_Wafer';
    group.position.set(DIE_CX, DIE_TOP_Y, DIE_CZ);

    var tsvHole = [{ cx: 0, cz: TSV_SLOT_CZ, w: TSV_SLOT_W, d: TSV_SLOT_D, r: 0.018 }];

    // --- Backside SiN Passivation Layer: [-0.066, -0.056] ---
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(DIE_W - 0.012, PASSIV_H, DIE_D - 0.012, 0.026, -(THIN_SI_H + PASSIV_H), {
        holes: tsvHole,
        curveSegments: 4
      }),
      MAT.siBackPassiv
    )));

    // --- Ultra-Thin Back-Ground Silicon Core Body: [-0.056, 0.000] ---
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(DIE_W, THIN_SI_H, DIE_D, 0.028, -THIN_SI_H, {
        bevelSize: 0.005,
        bevelThickness: 0.004,
        pin1Chamfer: 0.11,
        holes: tsvHole,
        curveSegments: 4
      }),
      MAT.siThin
    )));

    // --- Top Perimeter Metallic Guard / Scribe Seal Ring: [0.000, +0.010] ---
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(DIE_W - 0.012, 0.010, DIE_D - 0.012, 0.024, 0.0, {
        pin1Chamfer: 0.105,
        holes: [{ cx: 0, cz: 0, w: DIE_W - 0.080, d: DIE_D - 0.080, r: 0.016 }],
        curveSegments: 4
      }),
      MAT.sealRing
    )));

    // --- Subtle Etched Scribe Alignment Crosses & Backside Copper RDL / Thermal Bumps ---
    var backTraces = [];
    var backBumps = [];
    var backPads = [];
    var s, r, c;

    // Backside copper thermal/ground redistribution straps outside central TSV slot
    for (s = -1; s <= 1; s += 2) {
      for (r = -5; r <= 5; r++) {
        backTraces.push({
          x: s * 0.78,
          y: -0.068,
          z: -0.06 + r * 0.145,
          sx: 0.88,
          sy: 0.004,
          sz: 0.022
        });
      }
      // Outer thermal/mechanical support micro-bump columns on underside
      for (c = 0; c < 3; c++) {
        var bx = s * (0.48 + c * 0.34);
        for (r = -5; r <= 5; r++) {
          var bz = -0.06 + r * 0.155;
          backPads.push({ x: bx, y: -0.070, z: bz, sx: 0.024, sy: 0.006, sz: 0.024 });
          backBumps.push({ x: bx, y: -0.082, z: bz, sx: 0.018, sy: 0.013, sz: 0.018 });
        }
      }
    }

    // Backside front & rear perimeter power rails
    backTraces.push({ x: 0, y: -0.068, z: 0.98, sx: 2.34, sy: 0.004, sz: 0.036 });
    backTraces.push({ x: 0, y: -0.068, z: -1.03, sx: 2.34, sy: 0.004, sz: 0.036 });

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, backTraces));
    group.add(buildInstanced(GEO_CYL_8, MAT.gold, backPads));
    group.add(buildInstanced(GEO_BALL_UBUMP, MAT.solder, backBumps));

    // Pin-1 Gold Chamfer Corner Marker at Front-Left (-X, +Z) of thinned silicon
    var p1Shape = new THREE.Shape();
    p1Shape.moveTo(-1.28, -1.16);
    p1Shape.lineTo(-1.17, -1.16);
    p1Shape.lineTo(-1.28, -1.05);
    p1Shape.closePath();
    var p1Geo = new THREE.ExtrudeGeometry(p1Shape, { depth: 0.005, bevelEnabled: false });
    p1Geo.rotateX(-Math.PI * 0.5);
    p1Geo.translate(0, 0.010, 0);
    group.add(enableShadows(new THREE.Mesh(p1Geo, MAT.gold)));

    // --- Side-by-Side Un-Thinned Raw Silicon Wafer Comparison Coupon (+X side) ---
    var waferGrp = new THREE.Group();
    waferGrp.name = 'Raw_Wafer_Thickness_Reference';
    var waferBaseX = DIE_W * 0.5 + 0.16; // +1.50 local -> +1.34 world
    waferGrp.position.set(waferBaseX, 0, 0);

    var wInner = 0.30;
    var wPeak = 0.38;
    var wHalfD = 0.82;
    var notchD = 0.032;
    var notchH = 0.042;

    // Lower bulk silicon removed by back-grinding: [-0.450, -0.068]
    waferGrp.add(enableShadows(new THREE.Mesh(
      createWaferCouponGeometry(-RAW_WAFER_H, RAW_WAFER_H - 0.068, wInner, wPeak, wHalfD, notchD, notchH),
      MAT.siRawBody
    )));

    // Warm copper-amber back-grinding target plane collar: [-0.068, -0.056] (aligns with thinned die bottom!)
    waferGrp.add(enableShadows(new THREE.Mesh(
      createWaferCouponGeometry(-0.068, 0.012, wInner + 0.005, wPeak + 0.005, wHalfD + 0.005, notchD, notchH),
      MAT.siGrindLine
    )));

    // Upper active silicon stratum matching thinned die thickness: [-0.056, 0.000]
    waferGrp.add(enableShadows(new THREE.Mesh(
      createWaferCouponGeometry(-0.056, 0.056, wInner, wPeak, wHalfD, notchD, notchH),
      MAT.siRawTop
    )));

    // Wafer top dicing-street grid + inner cut-face thickness scale ticks & grind striations
    var waferLines = [];
    // Horizontal reticle streets on top polished wafer surface
    for (r = -3; r <= 3; r++) {
      waferLines.push({
        x: 0.16,
        y: 0.002,
        z: r * 0.22,
        sx: 0.26,
        sy: 0.003,
        sz: 0.008
      });
    }
    // Vertical reticle street on top surface
    waferLines.push({ x: 0.15, y: 0.002, z: 0, sx: 0.008, sy: 0.003, sz: 1.54 });

    // Subtle horizontal wafer-backside thickness graduation grooves on inner face facing thinned die
    for (r = 1; r <= 6; r++) {
      var gy = -0.068 - r * 0.058;
      waferLines.push({
        x: -0.003,
        y: gy,
        z: 0,
        sx: 0.006,
        sy: 0.006,
        sz: 1.50
      });
    }
    // Vertical caliper reference brackets near front & back ends of inner cut face
    for (s = -1; s <= 1; s += 2) {
      waferLines.push({
        x: -0.004,
        y: -RAW_WAFER_H * 0.5,
        z: s * 0.72,
        sx: 0.008,
        sy: RAW_WAFER_H - 0.02,
        sz: 0.014
      });
    }
    waferGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.sealRing, waferLines));

    // Amber thickness bracket caps highlighting the thinned stratum vs full wafer on inner face
    var gaugeCaps = [
      { x: -0.006, y: -0.004, z: 0.72, sx: 0.012, sy: 0.008, sz: 0.055 },
      { x: -0.006, y: -0.062, z: 0.72, sx: 0.012, sy: 0.008, sz: 0.075 },
      { x: -0.006, y: -RAW_WAFER_H + 0.005, z: 0.72, sx: 0.012, sy: 0.008, sz: 0.055 }
    ];
    waferGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.siGrindLine, gaugeCaps));

    group.add(waferGrp);

    // Smoothly shift the raw wafer reference slightly outward when exploded
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      waferGrp.position.x = waferBaseX + 0.28 * u;
    };

    return group;
  }

  // ===========================================================================
  // 2. TSVAREA: Central High-Density Through-Silicon Via (TSV) Array
  // Uses InstancedMesh for copper pillars, SiO2 liners, top pads & bottom bumps
  // ===========================================================================
  function buildTsvArea() {
    var group = new THREE.Group();
    group.name = 'Central_TSV_Array_Zone';
    group.position.set(DIE_CX, DIE_TOP_Y, DIE_CZ);

    var kozW = TSV_SLOT_W - 0.020; // 0.440 (clears thin hole wall by 0.010 each side)
    var kozD = TSV_SLOT_D - 0.020; // 1.420

    // --- Keep-Out Zone (KOZ) Dielectric Oxide Matrix Carrier: [-0.050, -0.002] ---
    var frameBars = [
      // Left & right KOZ structural rails
      { x: -kozW * 0.5 + 0.018, y: -0.026, z: TSV_SLOT_CZ, sx: 0.036, sy: 0.048, sz: kozD },
      { x:  kozW * 0.5 - 0.018, y: -0.026, z: TSV_SLOT_CZ, sx: 0.036, sy: 0.048, sz: kozD },
      // North & south KOZ end bulkheads
      { x: 0, y: -0.026, z: TSV_SLOT_CZ - kozD * 0.5 + 0.018, sx: kozW - 0.072, sy: 0.048, sz: 0.036 },
      { x: 0, y: -0.026, z: TSV_SLOT_CZ + kozD * 0.5 - 0.018, sx: kozW - 0.072, sy: 0.048, sz: 0.036 },
      // 3 Horizontal channel-cluster separator ribs dividing the 4 TSV channel banks
      { x: 0, y: -0.026, z: TSV_SLOT_CZ - 0.340, sx: kozW - 0.072, sy: 0.046, sz: 0.034 },
      { x: 0, y: -0.026, z: TSV_SLOT_CZ,         sx: kozW - 0.072, sy: 0.046, sz: 0.034 },
      { x: 0, y: -0.026, z: TSV_SLOT_CZ + 0.340, sx: kozW - 0.072, sy: 0.046, sz: 0.034 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.tsvCarrier, frameBars));

    // Thin center dielectric support web at mid-height of TSV barrels
    group.add(makeBoxMesh(kozW - 0.074, 0.014, kozD - 0.074, MAT.tsvCarrier, 0, -0.026, TSV_SLOT_CZ));

    // Copper KOZ electrostatic guard rails along top left & right edges
    var kozGuards = [
      { x: -kozW * 0.5 + 0.018, y: 0.004, z: TSV_SLOT_CZ, sx: 0.018, sy: 0.010, sz: kozD - 0.02 },
      { x:  kozW * 0.5 - 0.018, y: 0.004, z: TSV_SLOT_CZ, sx: 0.018, sy: 0.010, sz: kozD - 0.02 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, kozGuards));

    // --- 4 Channel Banks x 6 Rows x 6 Columns = 144 Through-Silicon Vias ---
    var tsvBarrels = [];
    var tsvLiners = [];
    var tsvTopPads = [];
    var tsvBotBumps = [];
    var tsvStraps = [];

    var bankCenterZs = [
      TSV_SLOT_CZ - 0.510,
      TSV_SLOT_CZ - 0.170,
      TSV_SLOT_CZ + 0.170,
      TSV_SLOT_CZ + 0.510
    ];

    var b, row, col;
    for (b = 0; b < bankCenterZs.length; b++) {
      var bz0 = bankCenterZs[b];
      for (row = 0; row < 6; row++) {
        var vz = bz0 - 0.125 + row * 0.050;
        for (col = 0; col < 6; col++) {
          // Slight central power/signal split between columns 2 and 3
          var vx = col < 3
            ? -0.148 + col * 0.052
            :  0.044 + (col - 3) * 0.052;

          // Vertical electroplated copper TSV pillar barrel: [-0.070, +0.036]
          tsvBarrels.push({ x: vx, y: -0.017, z: vz, sx: 0.0125, sy: 0.106, sz: 0.0125 });

          // Concentric pale-cyan SiO2 isolation liner collar: [-0.056, +0.002]
          tsvLiners.push({ x: vx, y: -0.027, z: vz, sx: 0.0175, sy: 0.058, sz: 0.0175 });

          // Top M1 landing micro-pad cap: [+0.036, +0.045]
          tsvTopPads.push({ x: vx, y: 0.0405, z: vz, sx: 0.017, sy: 0.009, sz: 0.017 });

          // Bottom backside micro-bump ball: centered at -0.078
          tsvBotBumps.push({ x: vx, y: -0.078, z: vz, sx: 0.0155, sy: 0.0115, sz: 0.0155 });
        }

        // Top M1 horizontal copper routing strap connecting left & right 3-TSV groups
        tsvStraps.push({ x: -0.096, y: 0.047, z: vz, sx: 0.132, sy: 0.004, sz: 0.011 });
        tsvStraps.push({ x:  0.096, y: 0.047, z: vz, sx: 0.132, sy: 0.004, sz: 0.011 });
      }
    }

    group.add(buildInstanced(GEO_CYL_8, MAT.copper, tsvBarrels));
    group.add(buildInstanced(GEO_CYL_8, MAT.tsvLiner, tsvLiners));

    // Group top M1 pad caps and bottom micro-bumps so they gently separate vertically on explode
    var topCapGrp = new THREE.Group();
    topCapGrp.add(buildInstanced(GEO_CYL_8, MAT.gold, tsvTopPads));
    topCapGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copperLight, tsvStraps));
    group.add(topCapGrp);

    var botBumpGrp = new THREE.Group();
    botBumpGrp.add(buildInstanced(GEO_BALL_TSV, MAT.solder, tsvBotBumps));
    group.add(botBumpGrp);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      topCapGrp.position.y = 0.11 * u;
      botBumpGrp.position.y = -0.12 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3. PERIPH: Peripheral Decoders, Sense-Amp Stripes, Control & Global Buses
  // ===========================================================================
  function buildPeriph() {
    var group = new THREE.Group();
    group.name = 'Peripheral_Decoder_And_Control_Strips';
    group.position.set(DIE_CX, DIE_TOP_Y, DIE_CZ);

    // Base CMOS peripheral strips positioned strictly between arrays, TSV, PHY & Fuse zones
    var baseStrips = [
      // North continuous refresh / charge-pump / timing spine: Z [-0.88, -0.80]
      { x: 0, y: 0.019, z: -0.84, sx: 2.58, sy: 0.030, sz: 0.080 },
      // South continuous channel-control / I/O bridge spine: Z [+0.68, +0.76]
      { x: 0, y: 0.019, z:  0.72, sx: 2.58, sy: 0.030, sz: 0.080 },

      // Left & right inner TSV-buffer / main-decoder vertical spines: |X| [0.24, 0.34]
      { x: -0.29, y: 0.019, z: -0.06, sx: 0.100, sy: 0.030, sz: 1.48 },
      { x:  0.29, y: 0.019, z: -0.06, sx: 0.100, sy: 0.030, sz: 1.48 },

      // Left & right mid-column Row-Decoder (RDEC) vertical spines: |X| [0.76, 0.84]
      { x: -0.80, y: 0.019, z: -0.06, sx: 0.080, sy: 0.030, sz: 1.48 },
      { x:  0.80, y: 0.019, z: -0.06, sx: 0.080, sy: 0.030, sz: 1.48 },

      // Left & right outer VDD/VSS power-ring perimeter rails: |X| [1.26, 1.29]
      { x: -1.275, y: 0.019, z: -0.06, sx: 0.030, sy: 0.030, sz: 1.48 },
      { x:  1.275, y: 0.019, z: -0.06, sx: 0.030, sy: 0.030, sz: 1.48 },

      // Left & right mid-row Column-Decoder & Global Sense-Amp crossbars: Z [-0.12, 0.00]
      { x: -0.765, y: 0.019, z: -0.06, sx: 0.99, sy: 0.030, sz: 0.120 },
      { x:  0.765, y: 0.019, z: -0.06, sx: 0.99, sy: 0.030, sz: 0.120 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.periphBase, baseStrips));

    var logicCells = [];
    var controlMacros = [];
    var copperBuses = [];
    var viaPosts = [];
    var s, i, j, cz;

    for (s = -1; s <= 1; s += 2) {
      // Inner TSV-buffer standard-cell decoder blocks along |X| = 0.29
      for (i = 0; i < 12; i++) {
        cz = -0.72 + i * 0.12;
        if (Math.abs(cz + 0.06) < 0.07) continue;
        logicCells.push({ x: s * 0.29, y: 0.039, z: cz, sx: 0.068, sy: 0.010, sz: 0.084 });
        // Short copper bus stubs interfacing toward TSV corridor
        copperBuses.push({ x: s * 0.252, y: 0.046, z: cz, sx: 0.022, sy: 0.005, sz: 0.016 });
      }

      // Mid-column Row-Decoder (RDEC) standard-cell tiles along |X| = 0.80
      for (i = 0; i < 12; i++) {
        cz = -0.72 + i * 0.12;
        if (Math.abs(cz + 0.06) < 0.07) continue;
        logicCells.push({ x: s * 0.80, y: 0.039, z: cz, sx: 0.056, sy: 0.010, sz: 0.080 });
        // Lateral wordline tap bars reaching left & right bank borders
        copperBuses.push({ x: s * 0.80, y: 0.046, z: cz, sx: 0.074, sy: 0.004, sz: 0.014 });
      }

      // Mid-row Column-Decoder (CDEC) & Sense-Amp blocks along Z = -0.06
      for (i = 0; i < 8; i++) {
        var cx = s * (0.40 + i * 0.112);
        if (Math.abs(Math.abs(cx) - 0.80) < 0.045) continue;
        logicCells.push({ x: cx, y: 0.039, z: -0.06, sx: 0.082, sy: 0.010, sz: 0.084 });
      }

      // 3 Parallel horizontal M2/M3 global data bus rails along mid-row spine
      for (j = -1; j <= 1; j++) {
        copperBuses.push({
          x: s * 0.76,
          y: 0.048,
          z: -0.06 + j * 0.028,
          sx: 0.98,
          sy: 0.005,
          sz: 0.011
        });
      }

      // Dual vertical global power & clock buses along inner & mid spines
      copperBuses.push({ x: s * 0.322, y: 0.048, z: -0.06, sx: 0.012, sy: 0.005, sz: 1.54 });
      copperBuses.push({ x: s * 0.822, y: 0.048, z: -0.06, sx: 0.011, sy: 0.005, sz: 1.54 });
      copperBuses.push({ x: s * 1.275, y: 0.042, z: -0.06, sx: 0.016, sy: 0.006, sz: 1.56 });

      // Corner DLL, Clock-Tree PLL & Charge-Pump Control Macros on North & South spines
      controlMacros.push({ x: s * 1.05, y: 0.041, z: -0.84, sx: 0.34, sy: 0.014, sz: 0.062 });
      controlMacros.push({ x: s * 0.55, y: 0.041, z: -0.84, sx: 0.34, sy: 0.014, sz: 0.062 });
      controlMacros.push({ x: s * 1.05, y: 0.041, z:  0.72, sx: 0.34, sy: 0.014, sz: 0.062 });
      controlMacros.push({ x: s * 0.55, y: 0.041, z:  0.72, sx: 0.34, sy: 0.014, sz: 0.062 });

      // Power via posts at spine intersections
      var vxList = [0.29, 0.80, 1.275];
      var vzList = [-0.84, -0.06, 0.72];
      for (i = 0; i < vxList.length; i++) {
        for (j = 0; j < vzList.length; j++) {
          viaPosts.push({ x: s * vxList[i], y: 0.052, z: vzList[j], sx: 0.014, sy: 0.008, sz: 0.014 });
        }
      }
    }

    // Center North & South charge-pump & channel-arbiter bridges spanning across TSV ends
    controlMacros.push({ x: 0, y: 0.041, z: -0.84, sx: 0.38, sy: 0.014, sz: 0.062 });
    controlMacros.push({ x: 0, y: 0.041, z:  0.72, sx: 0.38, sy: 0.014, sz: 0.062 });

    // Continuous North & South global power distribution rails
    copperBuses.push({ x: 0, y: 0.051, z: -0.865, sx: 2.52, sy: 0.005, sz: 0.013 });
    copperBuses.push({ x: 0, y: 0.051, z: -0.815, sx: 2.52, sy: 0.005, sz: 0.013 });
    copperBuses.push({ x: 0, y: 0.051, z:  0.695, sx: 2.52, sy: 0.005, sz: 0.013 });
    copperBuses.push({ x: 0, y: 0.051, z:  0.745, sx: 2.52, sy: 0.005, sz: 0.013 });

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.periphCell, logicCells));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.periphControl, controlMacros));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, copperBuses));
    group.add(buildInstanced(GEO_CYL_8, MAT.gold, viaPosts));

    return group;
  }

  // ===========================================================================
  // 4. ARRAY: 8 Independent DRAM Memory Array Bank Macros (4 Cols x 2 Rows)
  // Each bank features 2x4 MAT sub-arrays, fine bitline gratings & M2/M3 straps
  // ===========================================================================
  var GEO_BANK_SLAB = createExtrudedSlabGeometry(BANK_W, 0.036, BANK_D, 0.014, 0.006, {
    bevelSize: 0.004,
    bevelThickness: 0.003,
    curveSegments: 4
  });

  function buildMemoryArrayBank(colIdx, rowIdx) {
    var group = new THREE.Group();
    group.name = 'DRAM_Memory_Array_Bank_C' + colIdx + '_R' + rowIdx;
    group.position.set(DIE_CX + BANK_XS[colIdx], DIE_TOP_Y, DIE_CZ + BANK_ZS[rowIdx]);

    // --- Active Silicon / Buried-Wordline Bank Base Slab: [0.006, 0.042] ---
    group.add(enableShadows(new THREE.Mesh(GEO_BANK_SLAB, MAT.arrayBase)));

    // --- 2 Cols x 4 Rows = 8 Sub-Array MATs with High-Density Micro-Texture ---
    var matTiles = [];
    var grateBright = [];
    var grateSub = [];
    var wordlineStraps = [];
    var topPowerRails = [];
    var cornerVias = [];

    var matW = 0.162;
    var matD = 0.132;
    var matXs = [-0.095, 0.095];
    var matZs = [-0.234, -0.078, 0.078, 0.234];

    var mx, mz, k;
    for (mx = 0; mx < matXs.length; mx++) {
      for (mz = 0; mz < matZs.length; mz++) {
        var cx = matXs[mx];
        var cz = matZs[mz];

        // Raised DRAM MAT cell-array block: [0.042, 0.062]
        matTiles.push({ x: cx, y: 0.052, z: cz, sx: matW, sy: 0.020, sz: matD });

        // Fine diffraction-grating bitline micro-ribs across every MAT: [0.062, 0.069]
        for (k = -3; k <= 3; k++) {
          var gz = cz + k * 0.0175;
          var targetArr = (k % 2 === 0) ? grateBright : grateSub;
          targetArr.push({
            x: cx,
            y: 0.0655,
            z: gz,
            sx: matW - 0.010,
            sy: 0.007,
            sz: 0.0095
          });
        }

        // Orthogonal copper main-wordline / column-select M2 straps: [0.069, 0.075]
        for (k = -1; k <= 1; k++) {
          wordlineStraps.push({
            x: cx + k * 0.048,
            y: 0.072,
            z: cz,
            sx: 0.0085,
            sy: 0.006,
            sz: matD - 0.006
          });
        }

        // Corner local via contacts on each MAT
        cornerVias.push({ x: cx - 0.068, y: 0.076, z: cz - 0.052, sx: 0.008, sy: 0.007, sz: 0.008 });
        cornerVias.push({ x: cx + 0.068, y: 0.076, z: cz + 0.052, sx: 0.008, sy: 0.007, sz: 0.008 });
      }
    }

    // Internal Sub-Wordline Driver (SWD) vertical center divider & 3 local SA dividers
    topPowerRails.push({ x: 0, y: 0.050, z: 0, sx: 0.016, sy: 0.016, sz: BANK_D - 0.032 });
    for (k = -1; k <= 1; k++) {
      topPowerRails.push({
        x: 0,
        y: 0.050,
        z: k * 0.156,
        sx: BANK_W - 0.032,
        sy: 0.016,
        sz: 0.014
      });
    }

    // Upper M3 longitudinal copper power-mesh rails spanning full bank: [0.078, 0.085]
    for (k = -2; k <= 2; k++) {
      wordlineStraps.push({
        x: k * 0.078,
        y: 0.0815,
        z: 0,
        sx: 0.009,
        sy: 0.006,
        sz: BANK_D - 0.024
      });
    }
    // Perimeter M3 tie bars along North & South bank edges
    wordlineStraps.push({ x: 0, y: 0.084, z: -BANK_D * 0.5 + 0.018, sx: BANK_W - 0.028, sy: 0.005, sz: 0.010 });
    wordlineStraps.push({ x: 0, y: 0.084, z:  BANK_D * 0.5 - 0.018, sx: BANK_W - 0.028, sy: 0.005, sz: 0.010 });

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.arrayMat, matTiles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.arrayGrateA, grateBright));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.arrayGrateB, grateSub));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperLight, wordlineStraps));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.periphCell, topPowerRails));
    group.add(buildInstanced(GEO_CYL_8, MAT.gold, cornerVias));

    return group;
  }

  // ===========================================================================
  // 5. PHY: Front Edge High-Bandwidth Interface, Transceivers & Bond-Pad Array
  // ===========================================================================
  function buildPhyEdge() {
    var group = new THREE.Group();
    group.name = 'Edge_Interface_PHY_Zone';
    group.position.set(DIE_CX, DIE_TOP_Y, DIE_CZ);

    // --- Main Beveled Silicon PHY Macro Carrier: [0.006, 0.042] ---
    var phySlab = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PHY_W, 0.036, PHY_D, 0.014, 0.006, {
        bevelSize: 0.004,
        bevelThickness: 0.003,
        curveSegments: 4
      }),
      MAT.phyBase
    ));
    phySlab.position.set(0, 0, PHY_CZ);
    group.add(phySlab);

    var driverTiles = [];
    var shieldWalls = [];
    var traceBars = [];
    var goldPads = [];
    var microBumps = [];

    // 8 Channel PHY Sub-Tiles along X with ground-shield channel dividers
    var chCount = 8;
    var chPitch = (PHY_W - 0.12) / chCount; // 0.300
    var ch, r, c;
    for (ch = 0; ch < chCount; ch++) {
      var chX = -(PHY_W - 0.12) * 0.5 + (ch + 0.5) * chPitch;

      // Rear I/O serializer & impedance-matched driver bank (facing core)
      driverTiles.push({
        x: chX,
        y: 0.049,
        z: PHY_CZ - 0.082,
        sx: chPitch - 0.040,
        sy: 0.014,
        sz: 0.105
      });

      // Mid ESD protection diode bar
      driverTiles.push({
        x: chX,
        y: 0.046,
        z: PHY_CZ - 0.005,
        sx: chPitch - 0.056,
        sy: 0.008,
        sz: 0.026
      });

      // Differential copper routing traces linking driver tile to front pad rows
      for (c = 0; c < 4; c++) {
        var tx = chX - 0.096 + c * 0.064;
        traceBars.push({
          x: tx,
          y: 0.0445,
          z: PHY_CZ + 0.030,
          sx: 0.012,
          sy: 0.005,
          sz: 0.195
        });

        // 3 Staggered high-density gold I/O pads & SnAg micro-bumps per trace lane (96 total)
        for (r = 0; r < 3; r++) {
          var pz = PHY_CZ + 0.032 + r * 0.044;
          var px = tx + (r % 2 === 1 ? 0.016 : -0.016);
          goldPads.push({ x: px, y: 0.049, z: pz, sx: 0.017, sy: 0.008, sz: 0.017 });
          microBumps.push({ x: px, y: 0.062, z: pz, sx: 0.0145, sy: 0.0115, sz: 0.0145 });
        }
      }

      // Metallic ground-shield wall between channels
      if (ch < chCount - 1) {
        shieldWalls.push({
          x: chX + chPitch * 0.5,
          y: 0.050,
          z: PHY_CZ,
          sx: 0.016,
          sy: 0.016,
          sz: PHY_D - 0.036
        });
      }
    }

    // Front & rear PHY edge metallic guard curbs
    shieldWalls.push({ x: 0, y: 0.047, z: PHY_CZ - PHY_D * 0.5 + 0.014, sx: PHY_W - 0.04, sy: 0.010, sz: 0.014 });
    shieldWalls.push({ x: 0, y: 0.047, z: PHY_CZ + PHY_D * 0.5 - 0.014, sx: PHY_W - 0.04, sy: 0.010, sz: 0.014 });

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.phyDriver, driverTiles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.phyShield, shieldWalls));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, traceBars));
    group.add(buildInstanced(GEO_CYL_8, MAT.gold, goldPads));
    group.add(buildInstanced(GEO_BALL_UBUMP, MAT.solder, microBumps));

    return group;
  }

  // ===========================================================================
  // 6A. TEST PART 1: North Redundancy Repair eFuse Strip & KGD Probe Pad Bank
  // ===========================================================================
  function buildFuseRepairBank() {
    var group = new THREE.Group();
    group.name = 'Redundancy_Repair_Fuse_Bank';
    group.position.set(DIE_CX, DIE_TOP_Y, DIE_CZ);

    // --- Beveled Redundancy & DFT Test Carrier Slab: [0.006, 0.038] ---
    var carrier = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(FUSE_W, 0.032, FUSE_D, 0.012, 0.006, {
        bevelSize: 0.003,
        bevelThickness: 0.003,
        curveSegments: 4
      }),
      MAT.fuseBase
    ));
    carrier.position.set(0, 0, FUSE_CZ);
    group.add(carrier);

    // Left & Right Spare-Row / Spare-Column Address Remap Control Macros
    var remapMacros = [
      { x: -1.11, y: 0.045, z: FUSE_CZ, sx: 0.18, sy: 0.014, sz: 0.165 },
      { x:  1.11, y: 0.045, z: FUSE_CZ, sx: 0.18, sy: 0.014, sz: 0.165 },
      // Central fuse-programming sense & latch block
      { x:  0.00, y: 0.045, z: FUSE_CZ, sx: 0.13, sy: 0.014, sz: 0.165 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.periphControl, remapMacros));

    // --- Gold Wafer-Test (KGD) Probe Landing Pads along North Edge (16 Pads) ---
    var testPads = [];
    var scrubMarks = [];
    var i;
    for (i = 0; i < PROBE_XS.length; i++) {
      var px = PROBE_XS[i];
      testPads.push({ x: px, y: 0.044, z: PROBE_PAD_Z, sx: 0.032, sy: 0.012, sz: 0.032 });
      // Subtle copper contact trace linking each KGD pad forward into the fuse array
      scrubMarks.push({ x: px, y: 0.041, z: FUSE_CZ - 0.008, sx: 0.011, sy: 0.006, sz: 0.068 });
    }
    group.add(buildInstanced(GEO_CYL_8, MAT.gold, testPads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, scrubMarks));

    // --- Redundancy Repair Metal eFuse / Laser-Fuse Links (Intact vs Blown) ---
    // 2 groups of 16 fuse links along the inner half of the fuse strip (Z = FUSE_CZ + 0.048)
    var fuseAnchors = [];
    var intactBridges = [];
    var blownStubs = [];
    var blownCraters = [];
    var fuseZ = FUSE_CZ + 0.048;

    // Deterministic pattern of blown fuses illustrating active defect remapping
    var blownSet = { 2: 1, 5: 1, 9: 1, 13: 1, 18: 1, 22: 1, 25: 1, 29: 1 };

    var fIdx = 0;
    for (var side = -1; side <= 1; side += 2) {
      for (i = 0; i < 16; i++) {
        var fx = side < 0
          ? -0.96 + i * 0.056
          :  0.12 + i * 0.056;

        // Top & bottom copper fuse-anchor terminals
        fuseAnchors.push({ x: fx, y: 0.043, z: fuseZ - 0.030, sx: 0.022, sy: 0.010, sz: 0.018 });
        fuseAnchors.push({ x: fx, y: 0.043, z: fuseZ + 0.030, sx: 0.022, sy: 0.010, sz: 0.018 });

        if (blownSet[fIdx]) {
          // Laser-trimmed / electrically blown open fuse link (severed gap + ablation zone)
          blownStubs.push({ x: fx, y: 0.044, z: fuseZ - 0.016, sx: 0.009, sy: 0.007, sz: 0.012 });
          blownStubs.push({ x: fx, y: 0.044, z: fuseZ + 0.016, sx: 0.009, sy: 0.007, sz: 0.012 });
          blownCraters.push({ x: fx, y: 0.0405, z: fuseZ, sx: 0.019, sy: 0.004, sz: 0.016 });
        } else {
          // Intact gold-copper fuse neck bridge
          intactBridges.push({ x: fx, y: 0.0445, z: fuseZ, sx: 0.009, sy: 0.007, sz: 0.046 });
        }
        fIdx++;
      }
    }

    // Common fuse programming power bus bar along inner edge
    fuseAnchors.push({ x: 0, y: 0.043, z: FUSE_CZ + 0.092, sx: FUSE_W - 0.08, sy: 0.008, sz: 0.014 });

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, fuseAnchors));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, intactBridges));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperLight, blownStubs));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.fuseBlown, blownCraters));

    return group;
  }

  // ===========================================================================
  // 6B. TEST PART 2: Wafer Probe Card Head & 16 Cantilever MEMS Probe Needles
  // Poised directly above the 16 KGD gold test pads with clean vertical clearance
  // ===========================================================================
  function buildProbeCardHead() {
    var group = new THREE.Group();
    group.name = 'Wafer_Probe_Card_Cantilever_Head';
    group.position.set(DIE_CX, DIE_TOP_Y, DIE_CZ);

    var tipClearY = 0.076;      // Needle cone bottom sits cleanly 0.026 above KGD pad top (0.050)
    var shaftEndY = tipClearY + 0.022; // 0.098
    var anchorY = 0.430;        // Anchor point inside ceramic needle guide bar
    var needleZSpan = 0.215;    // Horizontal cantilever reach from ceramic guide forward to PROBE_PAD_Z
    var guideCZ = PROBE_PAD_Z - needleZSpan; // -1.290

    // --- Space-Transformer Probe Card PCB Segment: [0.460, 0.520] ---
    var pcbW = 2.16;
    var pcbD = 0.34;
    var pcbCZ = PROBE_PAD_Z - 0.145; // Z: [-1.39, -1.05]
    var pcbSlab = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(pcbW, 0.056, pcbD, 0.036, 0.462, {
        bevelSize: 0.006,
        bevelThickness: 0.005,
        curveSegments: 5
      }),
      MAT.probePcb
    ));
    pcbSlab.position.set(0, 0, pcbCZ);
    group.add(pcbSlab);

    // --- Machined Aluminum Stiffener Clamp Bar on Top of Probe Card: [0.518, 0.562] ---
    var clampSlab = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(pcbW - 0.10, 0.044, 0.14, 0.020, 0.518, {
        bevelSize: 0.005,
        bevelThickness: 0.004,
        curveSegments: 4
      }),
      MAT.probeClamp
    ));
    clampSlab.position.set(0, 0, pcbCZ - 0.045);
    group.add(clampSlab);

    // --- Alumina Ceramic Needle Guide Ring / Epoxy Collar Underneath PCB: [0.402, 0.462] ---
    var guideSlab = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(pcbW - 0.12, 0.060, 0.14, 0.018, 0.402, {
        bevelSize: 0.004,
        bevelThickness: 0.004,
        curveSegments: 4
      }),
      MAT.probeCeramic
    ));
    guideSlab.position.set(0, 0, guideCZ);
    group.add(guideSlab);

    // Lower precision alignment guide comb near mid-span of cantilever needles
    var midGuide = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(pcbW - 0.18, 0.022, 0.048, 0.008, 0.315, {
        curveSegments: 4
      }),
      MAT.probeCeramic
    ));
    midGuide.position.set(0, 0, PROBE_PAD_Z - 0.115);
    group.add(midGuide);

    // --- Coaxial Tester-Interface Pogo Pins & Traces on Top of Probe Card ---
    var pogoPins = [];
    var pogoBases = [];
    var pcbTraces = [];
    var i;
    for (i = 0; i < PROBE_XS.length; i++) {
      var px = PROBE_XS[i];
      pogoBases.push({ x: px, y: 0.526, z: pcbCZ + 0.095, sx: 0.018, sy: 0.016, sz: 0.018 });
      pogoPins.push({ x: px, y: 0.568, z: pcbCZ + 0.095, sx: 0.009, sy: 0.072, sz: 0.009 });
      pcbTraces.push({ x: px, y: 0.520, z: pcbCZ + 0.055, sx: 0.011, sy: 0.004, sz: 0.085 });
    }
    // 4 Corner mounting shoulder bolts on aluminum stiffener clamp
    var boltXs = [-0.96, -0.42, 0.42, 0.96];
    for (i = 0; i < boltXs.length; i++) {
      pogoBases.push({ x: boltXs[i], y: 0.572, z: pcbCZ - 0.045, sx: 0.032, sy: 0.020, sz: 0.032 });
    }
    group.add(buildInstanced(GEO_CYL_8, MAT.gold, pogoBases));
    group.add(buildInstanced(GEO_CYL_8, MAT.solder, pogoPins));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperLight, pcbTraces));

    // --- 16 Smooth S-Curved Cantilever MEMS Probe Needles (TubeGeometry + ProbeNeedleCurve) ---
    var needleCurve = new ProbeNeedleCurve(needleZSpan, anchorY - shaftEndY, 0.105);
    var needleGeo = new THREE.TubeGeometry(needleCurve, 16, 0.0075, 6, false);

    var needleItems = [];
    var tipItems = [];
    var anchorCollars = [];

    for (i = 0; i < PROBE_XS.length; i++) {
      var nx = PROBE_XS[i];
      needleItems.push({ x: nx, y: shaftEndY, z: PROBE_PAD_Z });
      tipItems.push({ x: nx, y: shaftEndY - 0.011, z: PROBE_PAD_Z });
      anchorCollars.push({ x: nx, y: anchorY, z: guideCZ + 0.068, sx: 0.014, sy: 0.014, sz: 0.016, rx: Math.PI * 0.5 });
    }

    group.add(buildInstanced(needleGeo, MAT.probeNeedle, needleItems));
    group.add(buildInstanced(GEO_PROBE_TIP, MAT.probeNeedle, tipItems));
    group.add(buildInstanced(GEO_CYL_8, MAT.copper, anchorCollars));

    return group;
  }

  // ===========================================================================
  // 7. NODE: Magnified 1T1C DRAM Process Node Cutaway Microstructure
  // Hovering above the die: FinFET / Buried-Wordline + Bitlines + MIM Capacitors
  // Supports multi-sublayer internal micro-explosion via onExplode(t)
  // ===========================================================================
  function buildProcessNodeCutaway() {
    var group = new THREE.Group();
    group.name = 'Process_Node_1T1C_Microstructure';
    group.position.set(DIE_CX, DIE_TOP_Y + 0.36, DIE_CZ - 0.04);

    // 5 Internal nanolayer sub-groups for crisp vertical micro-explosion
    var baseGrp = new THREE.Group();
    var gateGrp = new THREE.Group();
    var bitGrp = new THREE.Group();
    var capGrp = new THREE.Group();
    var topGrp = new THREE.Group();
    group.add(baseGrp);
    group.add(gateGrp);
    group.add(bitGrp);
    group.add(capGrp);
    group.add(topGrp);

    var finZs = [-0.24, 0.00, 0.24];
    var gateXs = [-0.24, 0.00, 0.24];
    var capXs = [-0.36, -0.12, 0.12, 0.36];
    var blZs = [-0.12, 0.12];
    var i, j, k;

    // -------------------------------------------------------------------------
    // Sub-layer 0: Inspection Stage Bezel + Silicon P-Well + STI + Active Fins
    // -------------------------------------------------------------------------
    // Precision chamfered inspection bezel stage: [0.000, 0.028]
    baseGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.08, 0.028, 0.90, 0.028, 0.0, {
        bevelSize: 0.005,
        bevelThickness: 0.004,
        curveSegments: 5
      }),
      MAT.nodeFrame
    )));

    // 4 Corner reticle alignment lugs around the inspection bezel
    var cornerLugs = [];
    for (i = -1; i <= 1; i += 2) {
      for (j = -1; j <= 1; j += 2) {
        cornerLugs.push({ x: i * 0.515, y: 0.032, z: j * 0.425, sx: 0.070, sy: 0.012, sz: 0.022 });
        cornerLugs.push({ x: i * 0.535, y: 0.032, z: j * 0.400, sx: 0.022, sy: 0.012, sz: 0.070 });
      }
    }
    baseGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, cornerLugs));

    // Cutaway Monocrystalline Silicon Substrate Bulk: [0.028, 0.118]
    baseGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.96, 0.090, 0.78, 0.012, 0.028, {
        bevelSize: 0.004,
        bevelThickness: 0.004,
        curveSegments: 4
      }),
      MAT.nodeSi
    )));

    // Shallow Trench Isolation (STI) Oxide Strips between the 3 active fins: [0.118, 0.132]
    var stiZs = [-0.335, -0.12, 0.12, 0.335];
    var stiDs = [0.090, 0.156, 0.156, 0.090];
    var stiBars = [];
    for (i = 0; i < stiZs.length; i++) {
      stiBars.push({ x: 0, y: 0.125, z: stiZs[i], sx: 0.92, sy: 0.014, sz: stiDs[i] });
    }
    baseGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.nodeSti, stiBars));

    // 3 Extruded Trapezoidal Active Silicon Fins along X: [0.118, 0.215]
    var finShape = new THREE.Shape();
    finShape.moveTo(-0.034, 0.0);
    finShape.lineTo( 0.034, 0.0);
    finShape.lineTo( 0.022, 0.097);
    finShape.lineTo(-0.022, 0.097);
    finShape.closePath();
    var finLen = 0.88;
    var finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: finLen,
      bevelEnabled: false,
      curveSegments: 2
    });
    finGeo.translate(0, 0, -finLen * 0.5);
    finGeo.rotateY(Math.PI * 0.5);

    var finInstances = [];
    var epiCaps = [];
    for (i = 0; i < finZs.length; i++) {
      finInstances.push({ x: 0, y: 0.118, z: finZs[i] });
      // Raised doped epitaxial source/drain contact islands on each fin between gates
      for (j = 0; j < capXs.length; j++) {
        epiCaps.push({ x: capXs[j], y: 0.217, z: finZs[i], sx: 0.064, sy: 0.008, sz: 0.052 });
      }
    }
    baseGrp.add(buildInstanced(finGeo, MAT.nodeSi, finInstances));
    baseGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.siRawTop, epiCaps));

    // -------------------------------------------------------------------------
    // Sub-layer 1: 3 Wrap-Around Metal Gate / Buried Wordline Fin Bridges
    // Shaped as non-clipping trough segments + top saddle bridges over high-k oxide
    // -------------------------------------------------------------------------
    var gateMetalBars = [];
    var highKCollars = [];
    var gateEndStuds = [];

    var troughSegs = [
      { z0: -0.365, z1: -0.278 },
      { z0: -0.202, z1: -0.038 },
      { z0:  0.038, z1:  0.202 },
      { z0:  0.278, z1:  0.365 }
    ];

    for (i = 0; i < gateXs.length; i++) {
      var gx = gateXs[i];

      // Vertical gate fill walls sitting cleanly inside the STI trenches between fins
      for (k = 0; k < troughSegs.length; k++) {
        var seg = troughSegs[k];
        var segLen = seg.z1 - seg.z0;
        var segMid = (seg.z0 + seg.z1) * 0.5;
        gateMetalBars.push({ x: gx, y: 0.190, z: segMid, sx: 0.050, sy: 0.114, sz: segLen });
      }

      // Saddle bridges arcing cleanly OVER each of the 3 silicon fins + cyan high-k oxide liners
      for (j = 0; j < finZs.length; j++) {
        var fz = finZs[j];
        // Top high-k gate dielectric film sitting directly on fin crest: [0.215, 0.223]
        highKCollars.push({ x: gx, y: 0.219, z: fz, sx: 0.056, sy: 0.008, sz: 0.052 });
        // Left & right high-k dielectric cheek walls flanking fin shoulders
        highKCollars.push({ x: gx, y: 0.174, z: fz - 0.034, sx: 0.056, sy: 0.082, sz: 0.008 });
        highKCollars.push({ x: gx, y: 0.174, z: fz + 0.034, sx: 0.056, sy: 0.082, sz: 0.008 });

        // Metal gate bridge crowning the high-k film: [0.223, 0.252]
        gateMetalBars.push({ x: gx, y: 0.2375, z: fz, sx: 0.050, sy: 0.029, sz: 0.078 });
      }

      // Wordline end contact vias along North & South cutaway faces
      gateEndStuds.push({ x: gx, y: 0.260, z: -0.335, sx: 0.018, sy: 0.024, sz: 0.018 });
      gateEndStuds.push({ x: gx, y: 0.260, z:  0.335, sx: 0.018, sy: 0.024, sz: 0.018 });
    }

    gateGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.nodeGate, gateMetalBars));
    gateGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.nodeHighK, highKCollars));
    gateGrp.add(buildInstanced(GEO_CYL_8, MAT.copper, gateEndStuds));

    // -------------------------------------------------------------------------
    // Sub-layer 2: Elevated Copper Bitline Rails, Dielectric Spacers & Contacts
    // -------------------------------------------------------------------------
    var blRails = [];
    var blSpacers = [];
    var blContacts = [];

    for (i = 0; i < blZs.length; i++) {
      var bz = blZs[i];
      // Main elevated copper bitline rail running along X: [0.295, 0.329]
      blRails.push({ x: 0, y: 0.312, z: bz, sx: 0.90, sy: 0.034, sz: 0.036 });
      // Flanked dielectric SiO2 spacer side-cladding
      blSpacers.push({ x: 0, y: 0.312, z: bz - 0.023, sx: 0.88, sy: 0.030, sz: 0.008 });
      blSpacers.push({ x: 0, y: 0.312, z: bz + 0.023, sx: 0.88, sy: 0.030, sz: 0.008 });

      // Direct-contact vertical bitline vias rising from trench channels halfway between gates
      for (j = 0; j < capXs.length; j++) {
        blContacts.push({ x: capXs[j], y: 0.214, z: bz, sx: 0.015, sy: 0.162, sz: 0.015 });
      }
    }

    bitGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copperLight, blRails));
    bitGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.nodeSti, blSpacers));
    bitGrp.add(buildInstanced(GEO_CYL_8, MAT.copperDark, blContacts));

    // -------------------------------------------------------------------------
    // Sub-layer 3: 12 High-Aspect-Ratio Cylindrical MIM DRAM Storage Capacitors
    // Plus 2 Perforated SiN Mechanical Supporter Plates with Real Circular Holes
    // -------------------------------------------------------------------------
    var sncPlugs = [];
    var capOuterWalls = [];
    var capHighKRims = [];
    var capInnerCores = [];
    var plateHoles = [];

    for (i = 0; i < capXs.length; i++) {
      for (j = 0; j < finZs.length; j++) {
        var cx = capXs[i];
        var cz = finZs[j];

        // Storage-Node Contact (SNC) vertical copper plug rising from fin epi cap: [0.221, 0.365]
        sncPlugs.push({ x: cx, y: 0.293, z: cz, sx: 0.020, sy: 0.144, sz: 0.020 });

        // Tall cylindrical TiN outer storage electrode: [0.365, 0.655]
        capOuterWalls.push({ x: cx, y: 0.510, z: cz, sx: 0.050, sy: 0.290, sz: 0.050 });

        // Exposed cyan high-k dielectric film ring at top of cylinder: [0.655, 0.669]
        capHighKRims.push({ x: cx, y: 0.662, z: cz, sx: 0.040, sy: 0.014, sz: 0.040 });

        // Inner copper-gold upper electrode core peeking cleanly above: [0.669, 0.681]
        capInnerCores.push({ x: cx, y: 0.675, z: cz, sx: 0.026, sy: 0.012, sz: 0.026 });

        plateHoles.push({ circle: true, cx: cx, cz: cz, r: 0.056 });
      }
    }

    capGrp.add(buildInstanced(GEO_CYL_8, MAT.copper, sncPlugs));
    capGrp.add(buildInstanced(GEO_CYL_12, MAT.nodeCapMetal, capOuterWalls));
    capGrp.add(buildInstanced(GEO_CYL_12, MAT.nodeHighK, capHighKRims));
    capGrp.add(buildInstanced(GEO_CYL_8, MAT.gold, capInnerCores));

    // Two perforated SiN mechanical supporter plates stabilizing the tall capacitor pillars
    var supGeo = createExtrudedSlabGeometry(0.92, 0.012, 0.70, 0.014, 0.0, {
      holes: plateHoles,
      curveSegments: 8
    });
    var supLower = enableShadows(new THREE.Mesh(supGeo, MAT.nodeSupport));
    supLower.position.y = 0.458;
    capGrp.add(supLower);

    var supUpper = enableShadows(new THREE.Mesh(supGeo, MAT.nodeSupport));
    supUpper.position.y = 0.582;
    capGrp.add(supUpper);

    // -------------------------------------------------------------------------
    // Sub-layer 4: Cutaway Common Top Plate Electrode + Upper M1/M2 Interconnects
    // Covers rear 2 rows of capacitors so front row stays fully exposed in cutaway
    // -------------------------------------------------------------------------
    var topPlate = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.92, 0.028, 0.44, 0.012, 0.684, {
        bevelSize: 0.004,
        bevelThickness: 0.003,
        curveSegments: 4
      }),
      MAT.nodeTopPlate
    ));
    topPlate.position.set(0, 0, -0.14); // Z: [-0.36, +0.08], exposing front row at +0.24!
    topGrp.add(topPlate);

    var topMetal = [];
    var topVias = [];
    // Upper M1 copper buses running along X
    for (i = 0; i < 3; i++) {
      var mz = -0.28 + i * 0.14;
      topMetal.push({ x: 0, y: 0.728, z: mz, sx: 0.86, sy: 0.014, sz: 0.024 });
    }
    // Upper M2 copper power straps running orthogonally along Z
    for (i = 0; i < capXs.length; i++) {
      topMetal.push({ x: capXs[i], y: 0.758, z: -0.14, sx: 0.026, sy: 0.016, sz: 0.40 });
      topVias.push({ x: capXs[i], y: 0.718, z: -0.28, sx: 0.011, sy: 0.016, sz: 0.011 });
      topVias.push({ x: capXs[i], y: 0.743, z: -0.14, sx: 0.011, sy: 0.020, sz: 0.011 });
      topVias.push({ x: capXs[i], y: 0.718, z:  0.00, sx: 0.011, sy: 0.016, sz: 0.011 });
    }
    topGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, topMetal));
    topGrp.add(buildInstanced(GEO_CYL_8, MAT.gold, topVias));

    // Smooth vertical micro-explosion across all 5 internal nanolayers
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      gateGrp.position.y = 0.08 * u;
      bitGrp.position.y = 0.16 * u;
      capGrp.position.y = 0.25 * u;
      topGrp.position.y = 0.36 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable HBM DRAM Core Die Components
  // Allowed IDs ONLY: 'array', 'periph', 'tsvarea', 'phy', 'thin', 'node', 'test'
  // ===========================================================================
  var parts = [];

  // 1. Thinned Silicon Substrate + Side-by-Side Un-Thinned Raw Wafer Comparison
  parts.push({
    id: 'thin',
    obj: buildThinSubstrate(),
    ex: [0, -1.55, 0]
  });

  // 2. Central Through-Silicon Via (TSV) Pillar Array Zone
  parts.push({
    id: 'tsvarea',
    obj: buildTsvArea(),
    ex: [0, -0.68, 0]
  });

  // 3. Peripheral Decoders, Sense-Amp Stripes & Global Bus Spine
  parts.push({
    id: 'periph',
    obj: buildPeriph(),
    ex: [0, -0.02, 0]
  });

  // 4. Eight Independent DRAM Memory Array Banks (4 columns x 2 rows)
  var colFanX = [-0.50, -0.18, 0.18, 0.50];
  var rowFanZ = [-0.24, 0.18];
  for (var col = 0; col < BANK_XS.length; col++) {
    for (var row = 0; row < BANK_ZS.length; row++) {
      parts.push({
        id: 'array',
        obj: buildMemoryArrayBank(col, row),
        ex: [colFanX[col], 0.70, rowFanZ[row]]
      });
    }
  }

  // 5. Front Edge Interface / PHY Pad & Micro-Bump Array
  parts.push({
    id: 'phy',
    obj: buildPhyEdge(),
    ex: [0, 0.44, 1.10]
  });

  // 6. Testing & Redundancy Repair: Fuse Bank + Cantilever Wafer Probe Card Head
  parts.push({
    id: 'test',
    obj: buildFuseRepairBank(),
    ex: [0, 0.44, -0.96]
  });
  parts.push({
    id: 'test',
    obj: buildProbeCardHead(),
    ex: [0, 1.36, -0.96]
  });

  // 7. Magnified Process Node Cutaway Diorama (Hovering Above Die)
  parts.push({
    id: 'node',
    obj: buildProcessNodeCutaway(),
    ex: [0, 1.76, 0]
  });

  return parts;
};

// 整体等比缩放到约 4 个单位以内（位置、尺寸、爆炸位移同比）
window.GEMINI_MODELS.hbm_die = (function (build, k) {
  return function (THREE) {
    var parts = build(THREE);
    parts.forEach(function (e) { e.obj.position.multiplyScalar(k); e.obj.scale.multiplyScalar(k); e.ex = e.ex.map(function (v) { return v * k; }); });
    return parts;
  };
})(window.GEMINI_MODELS.hbm_die, 0.95);
