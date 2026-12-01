window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// CoWoS Interposer Cutaway & Organic RDL Comparison - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.cowos_int = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during build to minimize allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Strict Shared Material Palette (MeshStandardMaterial ONLY)
  // Grayscale ramp strictly within [0x4c545d, 0x9aa3ad], copper 0xb87333,
  // beige 0xc9a66b, and vermilion 0xc8102e reserved for ONE focal detail only.
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, extra) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (extra) {
      if (extra.transparent !== undefined) cfg.transparent = extra.transparent;
      if (extra.opacity !== undefined) cfg.opacity = extra.opacity;
      if (extra.depthWrite !== undefined) cfg.depthWrite = extra.depthWrite;
      if (extra.side !== undefined) cfg.side = extra.side;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Silicon & Neutral Structural Grayscale [0x4c545d .. 0x9aa3ad]
    siDark: stdMat(0x4c545d, 0.34, 0.48),
    siBulk: stdMat(0x586069, 0.26, 0.62),
    siUpper: stdMat(0x636c75, 0.28, 0.56),
    siBezel: stdMat(0x6f7881, 0.34, 0.46),
    oxide: stdMat(0x7b838d, 0.40, 0.22),
    imdFilm: stdMat(0x7b838d, 0.32, 0.14, {
      transparent: true,
      opacity: 0.30,
      depthWrite: false
    }),
    imdFilmTop: stdMat(0x878f99, 0.30, 0.16, {
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    }),
    liner: stdMat(0x878f99, 0.34, 0.38),
    metalBright: stdMat(0x9199a3, 0.26, 0.72),
    solder: stdMat(0x9aa3ad, 0.22, 0.78),

    // Organic Mold Grayscale
    orgMold: stdMat(0x636c75, 0.50, 0.10),
    orgDielectricDark: stdMat(0x6f7881, 0.46, 0.12),

    // Copper Interconnects, TSVs, TIVs, RDL Routing, UBM Pads (0xb87333)
    copper: stdMat(0xb87333, 0.24, 0.84),
    copperSatin: stdMat(0xb87333, 0.36, 0.72),

    // Beige Organic Polyimide / High-k Dielectric (0xc9a66b)
    organicBeige: stdMat(0xc9a66b, 0.50, 0.08),
    organicMask: stdMat(0xc9a66b, 0.42, 0.10),
    highKBeige: stdMat(0xc9a66b, 0.32, 0.24),

    // Single Focal Accent: Primary Reticle Stitching Seam Strip ONLY (0xc8102e)
    stitchAccent: stdMat(0xc8102e, 0.30, 0.28)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Convert world (wx, wz) polygon into a guaranteed CCW THREE.Shape in (sx=wx, sy=-wz)
  function makeWorldPolyShape(worldPts) {
    var n = worldPts.length;
    var area2 = 0;
    var i, p0, p1, sx0, sy0, sx1, sy1;
    for (i = 0; i < n; i++) {
      p0 = worldPts[i];
      p1 = worldPts[(i + 1) % n];
      sx0 = p0[0];
      sy0 = -p0[1];
      sx1 = p1[0];
      sy1 = -p1[1];
      area2 += sx0 * sy1 - sx1 * sy0;
    }
    var shape = new THREE.Shape();
    if (area2 >= 0) {
      shape.moveTo(worldPts[0][0], -worldPts[0][1]);
      for (i = 1; i < n; i++) {
        shape.lineTo(worldPts[i][0], -worldPts[i][1]);
      }
    } else {
      shape.moveTo(worldPts[n - 1][0], -worldPts[n - 1][1]);
      for (i = n - 2; i >= 0; i--) {
        shape.lineTo(worldPts[i][0], -worldPts[i][1]);
      }
    }
    shape.closePath();
    return shape;
  }

  // CCW rounded rectangle in shape XY (maps to world XZ centered at (cx, cz))
  function createRoundedRectShapeAt(cx, cz, w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var cy = -cz;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);

    var shape = new THREE.Shape();
    shape.moveTo(cx - hw + rr, cy - hd);
    shape.lineTo(cx + hw - rr, cy - hd);
    if (rr > 0) shape.quadraticCurveTo(cx + hw, cy - hd, cx + hw, cy - hd + rr);
    shape.lineTo(cx + hw, cy + hd - rr);
    if (rr > 0) shape.quadraticCurveTo(cx + hw, cy + hd, cx + hw - rr, cy + hd);
    shape.lineTo(cx - hw + rr, cy + hd);
    if (rr > 0) shape.quadraticCurveTo(cx - hw, cy + hd, cx - hw, cy + hd - rr);
    shape.lineTo(cx - hw, cy - hd + rr);
    if (rr > 0) shape.quadraticCurveTo(cx - hw, cy - hd, cx - hw + rr, cy - hd);
    shape.closePath();
    return shape;
  }

  // CW rounded rectangular hole path in shape XY (world center (cx, cz))
  function createRectHolePath(cx, cz, w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var cy = -cz;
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

  // CW circular/polygonal hole path in shape XY (world center (wx, wz))
  function createCircleHolePath(wx, wz, radius, segs) {
    var n = segs || 8;
    var cy = -wz;
    var path = new THREE.Path();
    for (var i = 0; i < n; i++) {
      var a = -(i / n) * Math.PI * 2;
      var px = wx + Math.cos(a) * radius;
      var py = cy + Math.sin(a) * radius;
      if (i === 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    path.closePath();
    return path;
  }

  // Extrude a prepared 2D shape into horizontal world slab spanning Y in [yBottom, yBottom + h]
  function extrudeShapeSlab(shape, h, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 1 : 0,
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

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz }
  function buildInstanced(geo, mat, items, skipShadow) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required for Three.js r128 InstancedMesh
    if (!skipShadow) enableShadows(mesh);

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

  function clamp01(v) {
    if (!isFinite(v) || v < 0) return 0;
    if (v > 1) return 1;
    return v;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (Centered at origin, closed bounds <= 4x4x4)
  // Assembled envelope: X in [-1.82, +1.82] (3.64), Z in [-1.28, +1.28] (2.56),
  //                     Y in [-0.364, +0.360] (0.724)
  // ---------------------------------------------------------------------------
  // Left Hero Block: Silicon Interposer Cutaway
  var SI_X0 = -1.82;
  var SI_X1 = 0.54;
  var SI_CX = (SI_X0 + SI_X1) * 0.5; // -0.64
  var SI_W = SI_X1 - SI_X0;          // 2.36
  var SI_Z0 = -1.28;
  var SI_Z1 = 1.28;
  var SI_D = SI_Z1 - SI_Z0;          // 2.56

  // Front-Right Silicon Cutaway Notch (exposes freestanding TSV pillar array)
  var SI_CUT_X = -0.26;
  var SI_CUT_Z = 0.24;

  // Front-Left Open-Front Deep Trench Capacitor (iCap) Bay in Upper Silicon
  var ICAP_BAY_X0 = -1.64;
  var ICAP_BAY_X1 = -0.74;
  var ICAP_BAY_Z0 = 0.28;
  var ICAP_BAY_Z1 = SI_Z1; // Open front wall at +1.28

  // Right Comparison Coupon: Organic RDL Interposer + Embedded LSI Silicon Bridges
  var ORG_X0 = 0.78;
  var ORG_X1 = 1.82;
  var ORG_CX = (ORG_X0 + ORG_X1) * 0.5; // +1.30
  var ORG_W = ORG_X1 - ORG_X0;          // 1.04
  var ORG_Z0 = -1.28;
  var ORG_Z1 = 1.28;
  var ORG_D = ORG_Z1 - ORG_Z0;          // 2.56

  // Two Embedded LSI Silicon Bridge Cavities inside Organic RDL Comparison Coupon
  var LSI_ZS = [-0.58, 0.58];
  var LSI_CAV_W = 0.56;
  var LSI_CAV_D = 0.64;
  var LSI_W = 0.50;
  var LSI_D = 0.58;

  // Stepped RDL Cutaway Terraces (M1 extends furthest, M4 steps furthest back)
  var RDL_SPECS = [
    { name: 'RDL_M1', y0: 0.102, y1: 0.144, cutX: 0.06,  cutZ: 0.56, exY: 0.30 },
    { name: 'RDL_M2', y0: 0.152, y1: 0.194, cutX: -0.10, cutZ: 0.40, exY: 0.78 },
    { name: 'RDL_M3', y0: 0.202, y1: 0.244, cutX: -0.26, cutZ: 0.24, exY: 1.26 },
    { name: 'RDL_M4', y0: 0.252, y1: 0.298, cutX: -0.42, cutZ: 0.08, exY: 1.74 }
  ];

  // Shared Unit Geometries for InstancedMesh
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_CYL6_OPEN = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  var GEO_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_CYL8_OPEN = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
  var GEO_SPHERE_C4 = new THREE.SphereGeometry(0.028, 7, 5);
  var GEO_SPHERE_UBUMP = new THREE.SphereGeometry(1, 6, 4);

  // ---------------------------------------------------------------------------
  // Precomputed Canonical Coordinates (Shared across TSV/Si, RDL/uBump, Org/TIV)
  // Guarantees concentric alignment and zero interpenetration
  // ---------------------------------------------------------------------------
  var TSV_XS = [-1.73, -1.48, -1.23, -0.98, -0.61, -0.39, -0.15, 0.04, 0.23, 0.42];
  var TSV_ZS = [-1.14, -0.89, -0.64, -0.39, -0.14, 0.11, 0.38, 0.63, 0.88, 1.13];

  var TSV_POINTS = [];      // All 88 TSV pillars (72 bored inside si + 16 exposed cutaway)
  var SI_HOLE_POINTS = [];  // Exact 72 bored through-holes inside si
  (function computeTsvGrid() {
    for (var ix = 0; ix < TSV_XS.length; ix++) {
      var x = TSV_XS[ix];
      for (var iz = 0; iz < TSV_ZS.length; iz++) {
        var z = TSV_ZS[iz];
        // Skip interior of iCap bay
        if (x > ICAP_BAY_X0 - 0.02 && x < ICAP_BAY_X1 + 0.02 && z > ICAP_BAY_Z0 - 0.04) {
          continue;
        }
        var inCutaway = (x > SI_CUT_X && z > SI_CUT_Z);
        TSV_POINTS.push({ x: x, z: z, exposed: inCutaway });
        if (!inCutaway) {
          SI_HOLE_POINTS.push({ x: x, z: z });
        }
      }
    }
  })();

  // Silicon Interposer Top Micro-Bump Coordinates (shared by RDL_M4 UBM pads & ubump)
  var SI_UBUMP_PTS = [];
  (function computeSiUbumps() {
    var m4CutX = RDL_SPECS[3].cutX; // -0.42
    var m4CutZ = RDL_SPECS[3].cutZ; // +0.08

    function canPlaceSiBump(x, z) {
      if (x < SI_X0 + 0.085 || x > SI_X1 - 0.085) return false;
      if (z < SI_Z0 + 0.085 || z > SI_Z1 - 0.085) return false;
      // Clear of reticle stitch streets (|x - SI_CX| < 0.085, |z| < 0.085)
      if (Math.abs(x - SI_CX) < 0.085 || Math.abs(z) < 0.085) return false;
      // Clear of M4 cutaway notch
      if (x > m4CutX - 0.065 && z > m4CutZ - 0.065) return false;
      return true;
    }

    // Q0 (Back-Left: Compute Die A) & Q1 (Back-Right: Compute Die B)
    var qXs = [
      -1.66, -1.48, -1.30, -1.12, -0.94, -0.78,
      -0.50, -0.34, -0.16, 0.02, 0.20, 0.38
    ];
    var qBackZs = [-1.14, -0.94, -0.74, -0.54, -0.34, -0.15];
    var ix, iz, bx, bz, fine;
    for (ix = 0; ix < qXs.length; ix++) {
      bx = qXs[ix];
      for (iz = 0; iz < qBackZs.length; iz++) {
        bz = qBackZs[iz];
        if (!canPlaceSiBump(bx, bz)) continue;
        // Inner PHY columns adjacent to reticle stitching seam use finer bump pitch
        fine = (Math.abs(bx - SI_CX) < 0.20);
        SI_UBUMP_PTS.push({ x: bx, z: bz, r: fine ? 0.0135 : 0.0165 });
      }
    }

    // Extra dense PHY columns along both sides of the central vertical stitch seam (Back Half)
    var phyZs = [-1.04, -0.84, -0.64, -0.44, -0.24];
    for (iz = 0; iz < phyZs.length; iz++) {
      SI_UBUMP_PTS.push({ x: SI_CX - 0.14, z: phyZs[iz], r: 0.013 });
      SI_UBUMP_PTS.push({ x: SI_CX + 0.14, z: phyZs[iz], r: 0.013 });
    }

    // Q2 (Front-Left: High-Bandwidth Memory Stack Landing Zone over iCap Bay)
    var memXs = [-1.64, -1.49, -1.34, -1.19, -1.04, -0.89, -0.76];
    var memZs = [0.16, 0.33, 0.50, 0.67, 0.84, 1.01, 1.15];
    for (ix = 0; ix < memXs.length; ix++) {
      for (iz = 0; iz < memZs.length; iz++) {
        if (!canPlaceSiBump(memXs[ix], memZs[iz])) continue;
        SI_UBUMP_PTS.push({ x: memXs[ix], z: memZs[iz], r: 0.0145 });
      }
    }

    // Q3 intact western rim (between stitch seam and M4 cutaway cliff)
    var q3Zs = [0.20, 0.42, 0.64, 0.86, 1.08];
    for (iz = 0; iz < q3Zs.length; iz++) {
      if (canPlaceSiBump(-0.52, q3Zs[iz])) {
        SI_UBUMP_PTS.push({ x: -0.52, z: q3Zs[iz], r: 0.015 });
      }
    }
  })();

  // Organic RDL + Embedded LSI Comparison Coupon Micro-Bump Coordinates
  var LSI_UBUMP_PTS = []; // Ultra-fine pitch above the 2 LSI silicon bridges
  var ORG_UBUMP_PTS = []; // Coarser pitch above the surrounding organic RDL
  (function computeOrgUbumps() {
    var bi, cz, col, row, bx, bz;
    // Ultra-fine-pitch bump columns directly over both embedded LSI silicon bridges
    for (bi = 0; bi < LSI_ZS.length; bi++) {
      cz = LSI_ZS[bi];
      var cols = [-0.18, -0.115, 0.115, 0.18];
      for (col = 0; col < cols.length; col++) {
        for (row = -3; row <= 3; row++) {
          LSI_UBUMP_PTS.push({
            x: ORG_CX + cols[col],
            z: cz + row * 0.072,
            r: 0.0115,
            bridgeIdx: bi
          });
        }
      }
    }

    // Coarser-pitch power/I/O micro-bumps on surrounding organic RDL surface
    var coarseXs = [0.90, 1.70];
    var coarseZs = [-1.12, -0.84, -0.56, -0.28, 0.0, 0.28, 0.56, 0.84, 1.12];
    for (col = 0; col < coarseXs.length; col++) {
      for (row = 0; row < coarseZs.length; row++) {
        bx = coarseXs[col];
        bz = coarseZs[row];
        // Leave inner front cutaway strip clean
        if (bx < 0.96 && bz > 0.18) continue;
        ORG_UBUMP_PTS.push({ x: bx, z: bz, r: 0.0185 });
      }
    }
    // Center & outer transverse coarse rows between/outside the 2 LSI windows
    var midXs = [1.10, 1.30, 1.50];
    var midZs = [-1.12, -0.09, 0.09, 1.12];
    for (col = 0; col < midXs.length; col++) {
      for (row = 0; row < midZs.length; row++) {
        ORG_UBUMP_PTS.push({ x: midXs[col], z: midZs[row], r: 0.0185 });
      }
    }
  })();

  // Organic RDL Through-Mold Copper Via (TIV) Coordinates
  var ORG_TIV_PTS = [];
  (function computeOrgTivs() {
    var i, z;
    // Left edge facing silicon interposer: back half bored inside mold, front half exposed on cutaway step!
    var leftZs = [-1.10, -0.82, -0.54, -0.26, 0.02, 0.34, 0.60, 0.86, 1.10];
    for (i = 0; i < leftZs.length; i++) {
      z = leftZs[i];
      ORG_TIV_PTS.push({
        x: z > 0.18 ? 0.86 : 0.89,
        z: z,
        exposed: z > 0.18
      });
    }
    // Right edge bored inside mold
    var rightZs = [-1.10, -0.82, -0.54, -0.26, 0.02, 0.30, 0.58, 0.86, 1.10];
    for (i = 0; i < rightZs.length; i++) {
      ORG_TIV_PTS.push({ x: 1.71, z: rightZs[i], exposed: false });
    }
    // Back, center-divider, and front transverse TIVs
    var transXs = [1.10, 1.30, 1.50];
    var transZs = [-1.10, -0.09, 0.09, 1.10];
    for (var ix = 0; ix < transXs.length; ix++) {
      for (var iz = 0; iz < transZs.length; iz++) {
        ORG_TIV_PTS.push({ x: transXs[ix], z: transZs[iz], exposed: false });
      }
    }
  })();

  // Helper: check whether point (x, z) is safely inside an L-cutaway RDL layer
  function insideCutaway(x, z, cutX, cutZ, margin) {
    var m = margin || 0;
    if (x < SI_X0 + m || x > SI_X1 - m || z < SI_Z0 + m || z > SI_Z1 - m) return false;
    if (x > cutX - m && z > cutZ - m) return false;
    return true;
  }

  // ===========================================================================
  // 1. SI: Cutaway Silicon Interposer Substrate (with 72 real bored TSV holes
  //    and open-front carved Deep Trench Capacitor bay)
  // ===========================================================================
  function buildSiliconSubstrate() {
    var group = new THREE.Group();
    group.name = 'Silicon_Interposer_Substrate';

    var holeRadius = 0.034; // Concentric clearance around TSV liner radius 0.027

    // Lower silicon polygon (full L-shape with front-right TSV cutaway notch)
    var lowerPoly = [
      [SI_X0, SI_Z0],
      [SI_X1, SI_Z0],
      [SI_X1, SI_CUT_Z],
      [SI_CUT_X, SI_CUT_Z],
      [SI_CUT_X, SI_Z1],
      [SI_X0, SI_Z1]
    ];

    // Upper silicon polygon (same L-shape + carved open-front iCap cavity bay)
    var upperPoly = [
      [SI_X0, SI_Z0],
      [SI_X1, SI_Z0],
      [SI_X1, SI_CUT_Z],
      [SI_CUT_X, SI_CUT_Z],
      [SI_CUT_X, SI_Z1],
      [ICAP_BAY_X1, SI_Z1],
      [ICAP_BAY_X1, ICAP_BAY_Z0],
      [ICAP_BAY_X0, ICAP_BAY_Z0],
      [ICAP_BAY_X0, SI_Z1],
      [SI_X0, SI_Z1]
    ];

    function attachTsvHoles(shape) {
      for (var i = 0; i < SI_HOLE_POINTS.length; i++) {
        var hp = SI_HOLE_POINTS[i];
        shape.holes.push(createCircleHolePath(hp.x, hp.z, holeRadius, 8));
      }
      return shape;
    }

    // 1A. Backside SiN Passivation Film: [-0.298, -0.288]
    group.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(attachTsvHoles(makeWorldPolyShape(lowerPoly)), 0.010, -0.298),
      MAT.siDark
    )));

    // 1B. Lower Bulk Mono-Crystalline Silicon Wafer: [-0.288, -0.102]
    group.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(attachTsvHoles(makeWorldPolyShape(lowerPoly)), 0.186, -0.288),
      MAT.siBulk
    )));

    // 1C. Upper Active Silicon Tier (with carved open-front iCap bay): [-0.102, +0.086]
    group.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(attachTsvHoles(makeWorldPolyShape(upperPoly)), 0.188, -0.102),
      MAT.siUpper
    )));

    // 1D. Top Thermal SiO2 Isolation Film: [+0.086, +0.094]
    group.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(attachTsvHoles(makeWorldPolyShape(upperPoly)), 0.008, 0.086),
      MAT.oxide
    )));

    // 1E. Cutaway Section Wall Oxide Trim & iCap Cavity Copper Floor Ground Ring
    var trims = [
      // Thin SiO2 cross-section strata band along front-right cutaway cliff walls
      { x: SI_CUT_X + 0.002, y: -0.102, z: (SI_CUT_Z + SI_Z1) * 0.5, sx: 0.004, sy: 0.010, sz: SI_Z1 - SI_CUT_Z - 0.02 },
      { x: (SI_CUT_X + SI_X1) * 0.5, y: -0.102, z: SI_CUT_Z + 0.002, sx: SI_X1 - SI_CUT_X - 0.02, sy: 0.010, sz: 0.004 },
      // Outer wafer-edge horizontal strata micro-bevel accents on left & back walls
      { x: SI_X0 - 0.002, y: -0.102, z: 0, sx: 0.004, sy: 0.008, sz: SI_D - 0.04 },
      { x: SI_CX, y: -0.102, z: SI_Z0 - 0.002, sx: SI_W - 0.04, sy: 0.008, sz: 0.004 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.liner, trims));

    // Recessed copper collector ground contact frame on the iCap bay floor (revealed when iCap slides out)
    var bayCx = (ICAP_BAY_X0 + ICAP_BAY_X1) * 0.5;
    var bayCz = (ICAP_BAY_Z0 + ICAP_BAY_Z1) * 0.5;
    var bayW = ICAP_BAY_X1 - ICAP_BAY_X0;
    var bayD = ICAP_BAY_Z1 - ICAP_BAY_Z0;
    var bayFloorPads = [
      { x: bayCx, y: -0.1005, z: ICAP_BAY_Z0 + 0.05, sx: bayW - 0.08, sy: 0.003, sz: 0.036 },
      { x: ICAP_BAY_X0 + 0.05, y: -0.1005, z: bayCz, sx: 0.036, sy: 0.003, sz: bayD - 0.08 },
      { x: ICAP_BAY_X1 - 0.05, y: -0.1005, z: bayCz, sx: 0.036, sy: 0.003, sz: bayD - 0.08 }
    ];
    // Interior copper contact traces on bay floor
    for (var fi = -2; fi <= 2; fi++) {
      bayFloorPads.push({
        x: bayCx + fi * 0.14,
        y: -0.1005,
        z: bayCz + 0.02,
        sx: 0.018,
        sy: 0.003,
        sz: bayD - 0.14
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.copperSatin, bayFloorPads));

    return group;
  }

  // ===========================================================================
  // 2. TSV: Through-Silicon Via Copper Pillar Array + Oxide Liner Sleeves + C4 Bumps
  //    Uses InstancedMesh; slides cleanly straight down out of the 72 si bore holes
  // ===========================================================================
  function buildTsvArray() {
    var group = new THREE.Group();
    group.name = 'Through_Silicon_Via_Array';

    var cuPillars = [];
    var oxideSleeves = [];
    var botFlanges = [];
    var topRings = [];
    var c4Balls = [];

    for (var i = 0; i < TSV_POINTS.length; i++) {
      var p = TSV_POINTS[i];
      // Core electroplated copper TSV pillar: [-0.300, +0.100] (h = 0.400)
      cuPillars.push({ x: p.x, y: -0.100, z: p.z, sx: 0.020, sy: 0.400, sz: 0.020 });
      // Concentric SiO2 isolation barrier sleeve: [-0.288, +0.090] (h = 0.378)
      oxideSleeves.push({ x: p.x, y: -0.099, z: p.z, sx: 0.027, sy: 0.378, sz: 0.027 });
      // Bottom backside copper UBM landing flange: [-0.312, -0.300]
      botFlanges.push({ x: p.x, y: -0.306, z: p.z, sx: 0.031, sy: 0.012, sz: 0.031 });
      // Top TSV capture pad ring (above silicon oxide): [+0.096, +0.100]
      topRings.push({ x: p.x, y: 0.098, z: p.z, sx: 0.026, sy: 0.004, sz: 0.026 });
      // Bottom C4 solder ball: [-0.363, -0.313]
      c4Balls.push({ x: p.x, y: -0.338, z: p.z, sx: 1.0, sy: 0.90, sz: 1.0 });
    }

    group.add(buildInstanced(GEO_CYL8, MAT.copper, cuPillars));
    group.add(buildInstanced(GEO_CYL8_OPEN, MAT.liner, oxideSleeves));
    group.add(buildInstanced(GEO_CYL6, MAT.copperSatin, botFlanges));
    group.add(buildInstanced(GEO_CYL6, MAT.copper, topRings));
    group.add(buildInstanced(GEO_SPHERE_C4, MAT.solder, c4Balls));

    return group;
  }

  // ===========================================================================
  // 3. ICAP: Integrated Deep Trench Capacitor Array (InstancedMesh)
  //    Sits cleanly inside the front-left carved bay of si; slides forward out
  //    on explode and lifts its top interdigitated VDD/VSS comb bus once clear
  // ===========================================================================
  function buildDeepTrenchCap() {
    var group = new THREE.Group();
    group.name = 'Integrated_Deep_Trench_Capacitor';

    var x0 = -1.60;
    var x1 = -0.78;
    var z0 = 0.32;
    var z1 = 1.24;
    var cx = (x0 + x1) * 0.5; // -1.19
    var cz = (z0 + z1) * 0.5; // +0.78
    var w = x1 - x0;          // 0.82
    var d = z1 - z0;          // 0.92

    // Bottom doped-silicon collector baseplate: [-0.098, -0.086]
    group.add(makeBoxMesh(w, 0.012, d, MAT.siDark, cx, -0.092, cz));

    // Perimeter trench guard walls on Back (-Z), Left (-X), Right (+X); Front (+Z) open for cross-section
    var wallParts = [
      { x: cx, y: -0.014, z: z0 + 0.014, sx: w, sy: 0.144, sz: 0.028 },
      { x: x0 + 0.014, y: -0.014, z: cz + 0.014, sx: 0.028, sy: 0.144, sz: d - 0.028 },
      { x: x1 - 0.014, y: -0.014, z: cz + 0.014, sx: 0.028, sy: 0.144, sz: d - 0.028 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.siBulk, wallParts));

    // Dense 9 x 10 Vertical Deep Trench Array (rows 0..8 cylindrical, front row 9 sectioned MIM fins)
    var cols = 9;
    var rows = 10;
    var trenchWalls = [];
    var highKCollars = [];
    var cuCores = [];

    var secSiRibs = [];
    var secHighK = [];
    var secCuFills = [];

    var colSpan = w - 0.13;
    var rowSpan = d - 0.12;
    var ix, iz, px, pz;

    for (iz = 0; iz < rows; iz++) {
      pz = z0 + 0.075 + (iz / (rows - 1)) * rowSpan;
      var isFrontSection = (iz === rows - 1);

      for (ix = 0; ix < cols; ix++) {
        px = x0 + 0.065 + (ix / (cols - 1)) * colSpan;
        if (!isFrontSection) {
          // Etched silicon deep-trench wall cylinder: [-0.086, +0.044]
          trenchWalls.push({ x: px, y: -0.021, z: pz, sx: 0.027, sy: 0.130, sz: 0.027 });
          // High-k beige MIM dielectric collar ring: [+0.044, +0.058]
          highKCollars.push({ x: px, y: 0.051, z: pz, sx: 0.022, sy: 0.014, sz: 0.022 });
          // Inner electroplated copper trench electrode pin: [+0.058, +0.074]
          cuCores.push({ x: px, y: 0.066, z: pz, sx: 0.013, sy: 0.016, sz: 0.013 });
        } else {
          // Exposed front-face deep-trench cross-section showing full-depth MIM sandwich!
          secSiRibs.push({ x: px - 0.032, y: -0.018, z: pz, sx: 0.014, sy: 0.136, sz: 0.032 });
          secHighK.push({ x: px, y: -0.014, z: pz, sx: 0.046, sy: 0.144, sz: 0.024 });
          secCuFills.push({ x: px, y: -0.006, z: pz + 0.006, sx: 0.024, sy: 0.160, sz: 0.022 });
        }
      }
      if (isFrontSection) {
        // Rightmost closing silicon trench rib on front cross-section row
        secSiRibs.push({ x: x1 - 0.036, y: -0.018, z: pz, sx: 0.014, sy: 0.136, sz: 0.032 });
      }
    }

    group.add(buildInstanced(GEO_CYL6_OPEN, MAT.siUpper, trenchWalls));
    group.add(buildInstanced(GEO_CYL6, MAT.highKBeige, highKCollars));
    group.add(buildInstanced(GEO_CYL6, MAT.copper, cuCores));

    group.add(buildInstanced(GEO_BOX, MAT.siUpper, secSiRibs));
    group.add(buildInstanced(GEO_BOX, MAT.highKBeige, secHighK));
    group.add(buildInstanced(GEO_BOX, MAT.copper, secCuFills));

    // Top Interdigitated VDD / VSS Power Comb Bus: [+0.076, +0.090]
    // Wrapped in its own sub-group so onExplode(t) gently lifts it once clear of RDL_M1
    var combGroup = new THREE.Group();
    combGroup.name = 'iCap_Interdigitated_Comb_Bus';

    var vddBars = [
      // Left VDD collector spine
      { x: x0 + 0.024, y: 0.083, z: cz, sx: 0.036, sy: 0.014, sz: d - 0.04 }
    ];
    var vssBars = [
      // Right VSS collector spine
      { x: x1 - 0.024, y: 0.083, z: cz, sx: 0.036, sy: 0.014, sz: d - 0.04 }
    ];

    for (iz = 0; iz < rows; iz++) {
      pz = z0 + 0.075 + (iz / (rows - 1)) * rowSpan;
      if (iz % 2 === 0) {
        // VDD finger from left spine across electrodes, stopping short of right spine
        vddBars.push({ x: cx - 0.025, y: 0.083, z: pz, sx: w - 0.11, sy: 0.012, sz: 0.026 });
      } else {
        // VSS finger from right spine across electrodes, stopping short of left spine
        vssBars.push({ x: cx + 0.025, y: 0.083, z: pz, sx: w - 0.11, sy: 0.012, sz: 0.026 });
      }
    }

    combGroup.add(buildInstanced(GEO_BOX, MAT.copper, vddBars));
    combGroup.add(buildInstanced(GEO_BOX, MAT.metalBright, vssBars));
    group.add(combGroup);

    // Once iCap clears the RDL overhang forward (t > 0.70), gently lift the comb bus to reveal trench tops
    group.userData.onExplode = function (t) {
      var u = clamp01(Number(t));
      var lift = clamp01((u - 0.70) / 0.30);
      var smooth = lift * lift * (3 - 2 * lift);
      combGroup.position.y = smooth * 0.18;
    };

    return group;
  }

  // ===========================================================================
  // 4. RDL: Multi-Layer Back-End-of-Line Redistribution Layers (4 Separate Entries)
  //    Stepped stair-case cutaway exposing M1 X-routing, M2 Z-serpentines,
  //    M3 die-to-die high-density parallel buses & 45-deg fanout, M4 power grid + UBMs
  // ===========================================================================
  function buildRdlLayer(layerIdx) {
    var spec = RDL_SPECS[layerIdx];
    var group = new THREE.Group();
    group.name = spec.name;

    var y0 = spec.y0;
    var y1 = spec.y1;
    var yMid = (y0 + y1) * 0.5;
    var cutX = spec.cutX;
    var cutZ = spec.cutZ;

    // 4A. Crisp Opaque Architectural Perimeter Seal Frame around the 6 edges of the L-polygon
    var bw = 0.032;
    var bh = 0.024;
    var frameBars = [
      { x: SI_CX, y: yMid, z: SI_Z0 + bw * 0.5, sx: SI_W, sy: bh, sz: bw },
      { x: SI_X0 + bw * 0.5, y: yMid, z: 0, sx: bw, sy: bh, sz: SI_D - bw * 2 },
      { x: SI_X1 - bw * 0.5, y: yMid, z: (SI_Z0 + bw + cutZ) * 0.5, sx: bw, sy: bh, sz: cutZ - (SI_Z0 + bw) },
      { x: (cutX + SI_X1 - bw) * 0.5, y: yMid, z: cutZ - bw * 0.5, sx: (SI_X1 - bw) - cutX, sy: bh, sz: bw },
      { x: cutX - bw * 0.5, y: yMid, z: (cutZ + SI_Z1 - bw) * 0.5, sx: bw, sy: bh, sz: (SI_Z1 - bw) - cutZ },
      { x: (SI_X0 + cutX) * 0.5, y: yMid, z: SI_Z1 - bw * 0.5, sx: cutX - SI_X0, sy: bh, sz: bw }
    ];
    group.add(buildInstanced(GEO_BOX, layerIdx === 3 ? MAT.siUpper : MAT.siBezel, frameBars));

    // 4B. Translucent Inter-Metal Dielectric (IMD) Oxide Sheet strictly inset inside frame
    var inset = bw + 0.002;
    var imdPoly = [
      [SI_X0 + inset, SI_Z0 + inset],
      [SI_X1 - inset, SI_Z0 + inset],
      [SI_X1 - inset, cutZ - inset],
      [cutX - inset, cutZ - inset],
      [cutX - inset, SI_Z1 - inset],
      [SI_X0 + inset, SI_Z1 - inset]
    ];
    var imdMesh = new THREE.Mesh(
      extrudeShapeSlab(makeWorldPolyShape(imdPoly), 0.014, yMid - 0.007),
      layerIdx === 3 ? MAT.imdFilmTop : MAT.imdFilm
    );
    imdMesh.castShadow = false;
    imdMesh.receiveShadow = true;
    group.add(imdMesh);

    // 4C. Layer-Specific Copper Routing, Serpentine Delay Lines, 45-Deg Fanouts & Micro-Vias
    var traces = [];
    var vias = [];
    var pads = [];
    var traceY = yMid;
    var traceH = 0.011;
    var i, j, x, z, segX0, segX1, segZ0, segZ1;

    function pushHTrace(xa, xb, zz, wZ, yOverride, hOverride) {
      var left = Math.max(xa, SI_X0 + 0.05);
      var right = Math.min(xb, SI_X1 - 0.05);
      if (zz > cutZ - 0.05) {
        right = Math.min(right, cutX - 0.05);
      }
      if (right - left < 0.04) return;
      traces.push({
        x: (left + right) * 0.5,
        y: yOverride !== undefined ? yOverride : traceY,
        z: zz,
        sx: right - left,
        sy: hOverride !== undefined ? hOverride : traceH,
        sz: wZ
      });
    }

    function pushVTrace(xx, za, zb, wX, yOverride, hOverride) {
      var back = Math.max(za, SI_Z0 + 0.05);
      var front = Math.min(zb, SI_Z1 - 0.05);
      if (xx > cutX - 0.05) {
        front = Math.min(front, cutZ - 0.05);
      }
      if (front - back < 0.04) return;
      traces.push({
        x: xx,
        y: yOverride !== undefined ? yOverride : traceY,
        z: (back + front) * 0.5,
        sx: wX,
        sy: hOverride !== undefined ? hOverride : traceH,
        sz: front - back
      });
    }

    if (layerIdx === 0) {
      // M1: Bottom TSV capture V0 vias + dense X-direction routing + iCap power straps + V1 vias
      for (i = 0; i < TSV_POINTS.length; i++) {
        var tp = TSV_POINTS[i];
        if (!insideCutaway(tp.x, tp.z, cutX, cutZ, 0.045)) continue;
        pads.push({ x: tp.x, y: y0 + 0.008, z: tp.z, sx: 0.028, sy: 0.016, sz: 0.028 });
      }
      // Horizontal X-routing buses
      for (j = -11; j <= 11; j++) {
        z = j * 0.102;
        if (Math.abs(z) < 0.04) continue;
        pushHTrace(SI_X0 + 0.06, SI_X1 - 0.06, z, (j % 4 === 0) ? 0.024 : 0.013);
      }
      // Power feed straps linking iCap bay power rails into M1
      pushVTrace(-1.58, 0.30, 1.22, 0.030);
      pushVTrace(-0.80, 0.30, 1.22, 0.030);

      // V1 vertical copper micro-vias rising to top of M1
      for (i = 0; i < 8; i++) {
        x = -1.62 + i * 0.29;
        for (j = 0; j < 7; j++) {
          z = -1.08 + j * 0.36;
          if (!insideCutaway(x, z, RDL_SPECS[1].cutX, RDL_SPECS[1].cutZ, 0.06)) continue;
          vias.push({ x: x, y: y1 - 0.009, z: z, sx: 0.014, sy: 0.018, sz: 0.014 });
        }
      }
    } else if (layerIdx === 1) {
      // M2: Orthogonal Z-direction routing buses + serpentine delay-matching meanders + V2 vias
      for (i = 0; i < 16; i++) {
        x = -1.70 + i * 0.145;
        if (Math.abs(x - SI_CX) < 0.05) continue;
        // Split cleanly into back & front buses around serpentine zone
        pushVTrace(x, SI_Z0 + 0.06, -0.18, (i % 4 === 0) ? 0.022 : 0.013);
        pushVTrace(x, 0.18, SI_Z1 - 0.06, (i % 4 === 0) ? 0.022 : 0.013);
      }
      // Signature high-speed differential serpentine / meander delay-matching traces in center corridor
      var serpBaseXs = [-1.52, -1.20, -0.88, -0.36, -0.04, 0.28];
      for (i = 0; i < serpBaseXs.length; i++) {
        x = serpBaseXs[i];
        for (j = 0; j < 5; j++) {
          z = -0.14 + j * 0.07;
          if (!insideCutaway(x, z, cutX, cutZ, 0.08)) continue;
          var dir = (j % 2 === 0) ? 1 : -1;
          pushHTrace(x - 0.08, x + 0.08, z, 0.012);
          pushVTrace(x + dir * 0.074, z, z + 0.07, 0.012);
        }
      }
      // V2 vertical copper micro-vias
      for (i = 0; i < 8; i++) {
        x = -1.62 + i * 0.29;
        for (j = 0; j < 7; j++) {
          z = -1.08 + j * 0.36;
          if (!insideCutaway(x, z, RDL_SPECS[2].cutX, RDL_SPECS[2].cutZ, 0.06)) continue;
          vias.push({ x: x, y: y1 - 0.009, z: z, sx: 0.014, sy: 0.018, sz: 0.014 });
        }
      }
    } else if (layerIdx === 2) {
      // M3: High-bandwidth parallel die-to-die link lanes crossing the central stitching boundary
      //     + 45-degree diagonal fanout escape buses + V3 vias
      for (j = 0; j < 18; j++) {
        z = -1.10 + j * 0.062;
        if (Math.abs(z) < 0.03) continue;
        // Dense parallel die-to-die bridge lanes straddling x = SI_CX (-0.64)
        pushHTrace(-1.38, 0.14, z, 0.015);
      }
      // Front-left memory channel parallel bus linking back compute die to front HBM landing zone
      for (i = 0; i < 10; i++) {
        x = -1.66 + i * 0.105;
        pushVTrace(x, -0.35, 1.18, 0.014);
      }
      // 45-degree diagonal escape fan-out traces on back-right & back-left corners
      for (i = 0; i < 6; i++) {
        var offset = i * 0.072;
        var diagLen = 0.42;
        if (insideCutaway(0.18 + offset * 0.35, -0.82 + offset * 0.35, cutX, cutZ, 0.08)) {
          traces.push({
            x: 0.16 + offset * 0.30,
            y: traceY,
            z: -0.92 + offset * 0.45,
            sx: diagLen,
            sy: traceH,
            sz: 0.013,
            ry: Math.PI * 0.25
          });
        }
        traces.push({
          x: -1.44 - offset * 0.30,
          y: traceY,
          z: -0.92 + offset * 0.45,
          sx: diagLen,
          sy: traceH,
          sz: 0.013,
          ry: -Math.PI * 0.25
        });
      }
      // V3 vertical copper micro-vias
      for (i = 0; i < 7; i++) {
        x = -1.60 + i * 0.30;
        for (j = 0; j < 7; j++) {
          z = -1.08 + j * 0.36;
          if (!insideCutaway(x, z, RDL_SPECS[3].cutX, RDL_SPECS[3].cutZ, 0.06)) continue;
          vias.push({ x: x, y: y1 - 0.009, z: z, sx: 0.014, sy: 0.018, sz: 0.014 });
        }
      }
    } else {
      // M4: Heavy top power/ground mesh grid + perimeter guard ring + concentric UBM micro-bump pads
      for (i = 0; i < 10; i++) {
        x = -1.68 + i * 0.235;
        pushVTrace(x, SI_Z0 + 0.06, SI_Z1 - 0.06, 0.022, yMid - 0.002, 0.012);
      }
      for (j = 0; j < 11; j++) {
        z = -1.16 + j * 0.232;
        pushHTrace(SI_X0 + 0.06, SI_X1 - 0.06, z, 0.022, yMid - 0.002, 0.012);
      }
      // Concentric circular copper UBM landing pads directly underneath every Silicon Interposer micro-bump
      for (i = 0; i < SI_UBUMP_PTS.length; i++) {
        var bp = SI_UBUMP_PTS[i];
        pads.push({ x: bp.x, y: y1 - 0.006, z: bp.z, sx: bp.r * 1.25, sy: 0.012, sz: bp.r * 1.25 });
      }
    }

    if (traces.length > 0) {
      group.add(buildInstanced(GEO_BOX, MAT.copper, traces));
    }
    if (vias.length > 0) {
      group.add(buildInstanced(GEO_CYL6_OPEN, MAT.copperSatin, vias));
    }
    if (pads.length > 0) {
      group.add(buildInstanced(GEO_CYL6, layerIdx === 3 ? MAT.copper : MAT.copperSatin, pads));
    }

    return group;
  }

  // ===========================================================================
  // 5. STITCH: 2x2 Lithographic Reticle Stitching Framing, Stitched Micro-Bridges,
  //    Optical Alignment Verniers & THE SINGLE VERMILION SEAM INDICATOR (0xc8102e)
  // ===========================================================================
  function buildReticleStitch() {
    var group = new THREE.Group();
    group.name = 'Reticle_Stitching_Seam';

    var yBase = 0.304;
    var m4CutX = RDL_SPECS[3].cutX; // -0.42
    var m4CutZ = RDL_SPECS[3].cutZ; // +0.08

    // 5A. Outer 2x2 Reticle Exposure Field Boundary Rails (following intact M4 perimeter)
    var frameW = 0.024;
    var frameH = 0.008;
    var frameBars = [
      // Outer reticle border
      { x: SI_CX, y: yBase, z: SI_Z0 + 0.018, sx: SI_W - 0.02, sy: frameH, sz: frameW },
      { x: SI_X0 + 0.018, y: yBase, z: 0, sx: frameW, sy: frameH, sz: SI_D - 0.06 },
      { x: SI_X1 - 0.018, y: yBase, z: (SI_Z0 + 0.03 + m4CutZ) * 0.5, sx: frameW, sy: frameH, sz: m4CutZ - SI_Z0 - 0.03 },
      { x: (m4CutX + SI_X1 - 0.03) * 0.5, y: yBase, z: m4CutZ - 0.018, sx: SI_X1 - m4CutX - 0.03, sy: frameH, sz: frameW },
      { x: m4CutX - 0.018, y: yBase, z: (m4CutZ + SI_Z1 - 0.03) * 0.5, sx: frameW, sy: frameH, sz: SI_Z1 - m4CutZ - 0.03 },
      { x: (SI_X0 + m4CutX) * 0.5, y: yBase, z: SI_Z1 - 0.018, sx: m4CutX - SI_X0 - 0.02, sy: frameH, sz: frameW },
      // Horizontal Z = 0 Reticle Stitching Street Rails (cleanly split around central vertical seam)
      { x: (SI_X0 + 0.04 + SI_CX - 0.028) * 0.5, y: yBase + 0.001, z: 0, sx: (SI_CX - 0.028) - (SI_X0 + 0.04), sy: frameH + 0.002, sz: 0.016 },
      { x: (SI_CX + 0.028 + SI_X1 - 0.04) * 0.5, y: yBase + 0.001, z: 0, sx: (SI_X1 - 0.04) - (SI_CX + 0.028), sy: frameH + 0.002, sz: 0.016 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.liner, frameBars));

    // 5B. Double-Exposure Stitched Copper Micro-Bridge Ticks crossing both stitch seams
    var stitchBridges = [];
    var i, z, x;
    // Along vertical primary stitch seam (x = SI_CX): flanking copper overlay stitch fingers
    for (i = -12; i <= 12; i++) {
      z = i * 0.095;
      if (Math.abs(z) < 0.05) continue;
      stitchBridges.push({ x: SI_CX - 0.026, y: yBase, z: z, sx: 0.026, sy: 0.006, sz: 0.016 });
      stitchBridges.push({ x: SI_CX + 0.026, y: yBase, z: z, sx: 0.026, sy: 0.006, sz: 0.016 });
    }
    // Along horizontal stitch seam (z = 0): perpendicular overlay stitch fingers
    for (i = -10; i <= 10; i++) {
      x = SI_CX + i * 0.105;
      if (Math.abs(x - SI_CX) < 0.07 || x < SI_X0 + 0.08 || x > SI_X1 - 0.08) continue;
      stitchBridges.push({ x: x, y: yBase, z: -0.024, sx: 0.016, sy: 0.006, sz: 0.022 });
      stitchBridges.push({ x: x, y: yBase, z: 0.024, sx: 0.016, sy: 0.006, sz: 0.022 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.copper, stitchBridges));

    // 5C. Lithographic Optical Overlay Alignment Vernier Targets (crosshairs at corners & seam ends)
    var vernierCenters = [
      [SI_X0 + 0.055, SI_Z0 + 0.055],
      [SI_X1 - 0.055, SI_Z0 + 0.055],
      [SI_X0 + 0.055, SI_Z1 - 0.055],
      [m4CutX - 0.055, SI_Z1 - 0.055],
      [SI_X1 - 0.055, m4CutZ - 0.055],
      [SI_X0 + 0.055, 0],
      [SI_X1 - 0.055, 0]
    ];
    var verniers = [];
    for (i = 0; i < vernierCenters.length; i++) {
      var vc = vernierCenters[i];
      verniers.push({ x: vc[0], y: yBase + 0.005, z: vc[1], sx: 0.044, sy: 0.004, sz: 0.008 });
      verniers.push({ x: vc[0], y: yBase + 0.005, z: vc[1], sx: 0.008, sy: 0.004, sz: 0.044 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.solder, verniers));

    // 5D. SOLE VERMILION (0xc8102e) ELEMENT IN THE ENTIRE MODEL:
    //     Primary Central Reticle Stitching Seam Indicator Ridge
    var primarySeamRidge = makeBoxMesh(0.018, 0.014, SI_D - 0.08, MAT.stitchAccent, SI_CX, 0.309, 0);
    primarySeamRidge.name = 'Primary_Reticle_Stitch_Seam';
    group.add(primarySeamRidge);

    return group;
  }

  // ===========================================================================
  // 6. UBUMP: Micro-Bump Arrays (InstancedMesh: Electroplated Cu Pillars + Solder Domes)
  //    Instance A: Silicon Interposer (4 chiplet landing zones)
  //    Instance B: Organic RDL + Embedded LSI Comparison Coupon (dual-pitch contrast)
  // ===========================================================================
  function buildMicroBumpArray(points, name) {
    var group = new THREE.Group();
    group.name = name;

    var cuPillars = [];
    var solderDomes = [];

    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      var r = p.r;
      // Copper micro-pillar base: [+0.300, +0.332] (h = 0.032)
      cuPillars.push({
        x: p.x,
        y: 0.316,
        z: p.z,
        sx: r * 0.88,
        sy: 0.032,
        sz: r * 0.88
      });
      // SnAg solder dome cap: [+0.332, +0.358]
      solderDomes.push({
        x: p.x,
        y: 0.344,
        z: p.z,
        sx: r * 1.05,
        sy: r * 0.86,
        sz: r * 1.05
      });
    }

    group.add(buildInstanced(GEO_CYL6, MAT.copper, cuPillars));
    group.add(buildInstanced(GEO_SPHERE_UBUMP, MAT.solder, solderDomes));

    return group;
  }

  // ===========================================================================
  // 7. ORGRDL: Organic RDL Interposer Comparison Coupon (Side-by-Side Specimen)
  //    Multi-layer beige polyimide / copper buildup stack, molded carrier with
  //    2 real carved LSI cavities, bored Through-Mold Vias (TIVs) + exposed side TIVs,
  //    and animated internal buildup separation via onExplode(t)
  // ===========================================================================
  function buildOrganicRdlCoupon() {
    var group = new THREE.Group();
    group.name = 'Organic_RDL_Interposer_Coupon';

    var tivHoleR = 0.032;

    // Helper: create organic layer shape with optional 2 LSI cavities, TIV holes, and inner-front cutaway step
    function makeOrganicShape(withLsiHoles, withTivHoles, withSideStep) {
      var shape;
      if (withSideStep) {
        // Cut back inner-left front strip (x < 0.94, z > 0.18) to expose vertical TIV pillars!
        shape = makeWorldPolyShape([
          [ORG_X0, ORG_Z0],
          [ORG_X1, ORG_Z0],
          [ORG_X1, ORG_Z1],
          [0.94, ORG_Z1],
          [0.94, 0.18],
          [ORG_X0, 0.18]
        ]);
      } else {
        shape = createRoundedRectShapeAt(ORG_CX, 0, ORG_W, ORG_D, 0.03);
      }

      var i;
      if (withLsiHoles) {
        for (i = 0; i < LSI_ZS.length; i++) {
          shape.holes.push(createRectHolePath(ORG_CX, LSI_ZS[i], LSI_CAV_W, LSI_CAV_D, 0.016));
        }
      }
      if (withTivHoles) {
        for (i = 0; i < ORG_TIV_PTS.length; i++) {
          var tp = ORG_TIV_PTS[i];
          if (tp.exposed && withSideStep) continue;
          shape.holes.push(createCircleHolePath(tp.x, tp.z, tivHoleR, 8));
        }
      }
      return shape;
    }

    // --- Sub-group 7A: Bottom Coarse C4 Solder Ball Grid + Pads ---
    var c4Sub = new THREE.Group();
    var c4Balls = [];
    var c4Pads = [];
    var c4Xs = [0.92, 1.11, 1.30, 1.49, 1.68];
    var c4Zs = [-1.12, -0.84, -0.56, -0.28, 0.0, 0.28, 0.56, 0.84, 1.12];
    for (var ix = 0; ix < c4Xs.length; ix++) {
      for (var iz = 0; iz < c4Zs.length; iz++) {
        c4Balls.push({ x: c4Xs[ix], y: -0.338, z: c4Zs[iz], sx: 1.0, sy: 0.90, sz: 1.0 });
        c4Pads.push({ x: c4Xs[ix], y: -0.306, z: c4Zs[iz], sx: 0.032, sy: 0.012, sz: 0.032 });
      }
    }
    c4Sub.add(buildInstanced(GEO_SPHERE_C4, MAT.solder, c4Balls));
    c4Sub.add(buildInstanced(GEO_CYL6, MAT.copperSatin, c4Pads));
    group.add(c4Sub);

    // --- Sub-group 7B: Lower Organic RDL Buildup Stack (alternating beige polyimide + Cu planes) ---
    var lowerRdlSub = new THREE.Group();
    // Bottom beige organic solder mask: [-0.298, -0.268]
    lowerRdlSub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(false, false, false), 0.030, -0.298),
      MAT.organicBeige
    )));
    // Lower copper redistribution plane 1: [-0.266, -0.252]
    lowerRdlSub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(createRoundedRectShapeAt(ORG_CX, 0, ORG_W - 0.014, ORG_D - 0.014, 0.025), 0.014, -0.266),
      MAT.copper
    )));
    // Lower-mid organic buildup dielectric core: [-0.250, -0.200]
    lowerRdlSub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(false, false, false), 0.050, -0.250),
      MAT.orgDielectricDark
    )));
    // Lower copper redistribution plane 2: [-0.198, -0.184]
    lowerRdlSub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(createRoundedRectShapeAt(ORG_CX, 0, ORG_W - 0.014, ORG_D - 0.014, 0.025), 0.014, -0.198),
      MAT.copper
    )));
    // Cavity-floor beige organic dielectric: [-0.182, -0.150]
    lowerRdlSub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(false, false, false), 0.032, -0.182),
      MAT.organicBeige
    )));
    // Copper anchor floor pads inside both LSI cavities: [-0.150, -0.146]
    var cavFloors = [];
    for (var bi = 0; bi < LSI_ZS.length; bi++) {
      cavFloors.push({
        x: ORG_CX,
        y: -0.148,
        z: LSI_ZS[bi],
        sx: LSI_CAV_W - 0.04,
        sy: 0.004,
        sz: LSI_CAV_D - 0.04
      });
    }
    lowerRdlSub.add(buildInstanced(GEO_BOX, MAT.copperSatin, cavFloors));
    group.add(lowerRdlSub);

    // --- Sub-group 7C: Molded Organic Carrier Body + Through-Mold Copper Vias (TIVs) ---
    var carrierSub = new THREE.Group();
    // Molded epoxy carrier slab with 2 LSI cavities, TIV holes, and front-left TIV showcase cutaway: [-0.150, +0.118]
    carrierSub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(true, true, true), 0.268, -0.150),
      MAT.orgMold
    )));

    // Thick Through-Mold Copper Vias (TIVs) passing through carrier & exposed along cutaway step
    var tivPillars = [];
    var tivRings = [];
    for (var ti = 0; ti < ORG_TIV_PTS.length; ti++) {
      var pt = ORG_TIV_PTS[ti];
      // Vertical copper TIV column: [-0.148, +0.118] (h = 0.266)
      tivPillars.push({ x: pt.x, y: -0.015, z: pt.z, sx: 0.025, sy: 0.266, sz: 0.025 });
      tivRings.push({ x: pt.x, y: 0.116, z: pt.z, sx: 0.030, sy: 0.004, sz: 0.030 });
    }
    carrierSub.add(buildInstanced(GEO_CYL8, MAT.copper, tivPillars));
    carrierSub.add(buildInstanced(GEO_CYL6, MAT.copperSatin, tivRings));
    group.add(carrierSub);

    // --- Sub-group 7D: Upper Organic RDL Layer 1 (Beige Polyimide + Copper Plane, w/ 2 LSI windows) ---
    var upperRdl1Sub = new THREE.Group();
    upperRdl1Sub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(true, false, true), 0.042, 0.120),
      MAT.organicBeige
    )));
    upperRdl1Sub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(true, false, true), 0.010, 0.162),
      MAT.copper
    )));
    group.add(upperRdl1Sub);

    // --- Sub-group 7E: Upper Organic RDL Layer 2 + Top Passivation Mask + Coarse Routing & UBM Pads ---
    var upperRdl2Sub = new THREE.Group();
    upperRdl2Sub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(true, false, true), 0.042, 0.174),
      MAT.orgDielectricDark
    )));
    upperRdl2Sub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(true, false, true), 0.012, 0.216),
      MAT.copper
    )));
    // Top beige organic passivation mask frame with 2 LSI bridge windows: [+0.230, +0.284]
    upperRdl2Sub.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(makeOrganicShape(true, false, true), 0.054, 0.230),
      MAT.organicMask
    )));

    // Top coarse copper redistribution traces & power rails on organic surface: [+0.284, +0.296]
    var orgTraces = [
      // Outer right & left-back perimeter power rails
      { x: 1.76, y: 0.290, z: 0, sx: 0.024, sy: 0.012, sz: ORG_D - 0.16 },
      { x: 0.84, y: 0.290, z: -0.55, sx: 0.024, sy: 0.012, sz: 1.30 },
      // Transverse coarse redistribution rails between/outside LSI windows
      { x: ORG_CX, y: 0.290, z: -1.20, sx: ORG_W - 0.16, sy: 0.012, sz: 0.024 },
      { x: ORG_CX, y: 0.290, z: -0.18, sx: ORG_W - 0.16, sy: 0.012, sz: 0.022 },
      { x: ORG_CX, y: 0.290, z: 0.18, sx: 0.78, sy: 0.012, sz: 0.022 },
      { x: 1.38, y: 0.290, z: 1.20, sx: 0.76, sy: 0.012, sz: 0.024 }
    ];
    // Short radial fan-out traces connecting coarse pads toward LSI windows
    for (var fi = -2; fi <= 2; fi++) {
      var fz = fi * 0.22;
      orgTraces.push({ x: 1.64, y: 0.290, z: fz, sx: 0.10, sy: 0.010, sz: 0.016 });
    }
    upperRdl2Sub.add(buildInstanced(GEO_BOX, MAT.copper, orgTraces));

    // Coarse circular copper UBM landing pads under organic RDL micro-bumps: [+0.286, +0.298]
    var orgPads = [];
    for (var pi = 0; pi < ORG_UBUMP_PTS.length; pi++) {
      var op = ORG_UBUMP_PTS[pi];
      orgPads.push({ x: op.x, y: 0.292, z: op.z, sx: op.r * 1.25, sy: 0.012, sz: op.r * 1.25 });
    }
    upperRdl2Sub.add(buildInstanced(GEO_CYL6, MAT.copper, orgPads));
    group.add(upperRdl2Sub);

    // Smooth zero-allocation vertical expansion of the multi-layer organic buildup stack during explode
    group.userData.onExplode = function (t) {
      var u = clamp01(Number(t));
      c4Sub.position.y = -0.42 * u;
      lowerRdlSub.position.y = -0.22 * u;
      upperRdl1Sub.position.y = 0.16 * u;
      upperRdl2Sub.position.y = 0.32 * u;
    };

    return group;
  }

  // ===========================================================================
  // 8. LSI: Embedded Local Silicon Interconnect Bridges (2 Independent Entries)
  //    Precision beveled silicon dies nestled inside carved cavities of orgrdl,
  //    carrying ultra-fine parallel copper interconnect lanes & fine-pitch UBM pads
  // ===========================================================================
  function buildLsiBridge(bridgeIdx) {
    var cz = LSI_ZS[bridgeIdx];
    var group = new THREE.Group();
    group.name = bridgeIdx === 0 ? 'Embedded_LSI_Bridge_Back' : 'Embedded_LSI_Bridge_Front';
    group.position.set(ORG_CX, 0, cz);

    // 8A. Underside Copper Anchor / Backside TSV Contact Pads: [-0.142, -0.132]
    var botPads = [];
    for (var bx = -1; bx <= 1; bx++) {
      for (var bz = -2; bz <= 2; bz++) {
        botPads.push({
          x: bx * 0.14,
          y: -0.137,
          z: bz * 0.10,
          sx: 0.022,
          sy: 0.010,
          sz: 0.022
        });
      }
    }
    group.add(buildInstanced(GEO_CYL6, MAT.copperSatin, botPads));

    // 8B. Main Beveled Mono-Crystalline Silicon Bridge Body: [-0.132, +0.192]
    var bodyShape = createRoundedRectShapeAt(0, 0, LSI_W, LSI_D, 0.018);
    group.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(bodyShape, 0.324, -0.132, {
        bevelSize: 0.008,
        bevelThickness: 0.008,
        curveSegments: 4
      }),
      MAT.siBulk
    )));

    // 8C. Stepped Oxide Isolation Shoulder Collar: [+0.192, +0.222]
    var shoulderShape = createRoundedRectShapeAt(0, 0, LSI_W - 0.024, LSI_D - 0.024, 0.014);
    group.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(shoulderShape, 0.030, 0.192),
      MAT.oxide
    )));

    // 8D. Fine-Pitch BEOL Top Dielectric Cap: [+0.222, +0.264]
    var capShape = createRoundedRectShapeAt(0, 0, LSI_W - 0.040, LSI_D - 0.040, 0.012);
    group.add(enableShadows(new THREE.Mesh(
      extrudeShapeSlab(capShape, 0.042, 0.222),
      MAT.liner
    )));

    // 8E. Metallic Seal Rim + 14 Ultra-Fine Parallel Copper Bridge Interconnect Lanes: [+0.264, +0.280]
    var sealRim = [
      { x: 0, y: 0.270, z: -(LSI_D * 0.5 - 0.032), sx: LSI_W - 0.05, sy: 0.012, sz: 0.014 },
      { x: 0, y: 0.270, z: (LSI_D * 0.5 - 0.032), sx: LSI_W - 0.05, sy: 0.012, sz: 0.014 },
      { x: -(LSI_W * 0.5 - 0.032), y: 0.270, z: 0, sx: 0.014, sy: 0.012, sz: LSI_D - 0.07 },
      { x: (LSI_W * 0.5 - 0.032), y: 0.270, z: 0, sx: 0.014, sy: 0.012, sz: LSI_D - 0.07 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.metalBright, sealRim));

    // Ultra-dense fine-pitch parallel copper lanes bridging left-to-right across the silicon die
    var laneCount = 14;
    var laneSpanZ = LSI_D - 0.11;
    var lanes = [];
    for (var li = 0; li < laneCount; li++) {
      var lz = -laneSpanZ * 0.5 + (li / (laneCount - 1)) * laneSpanZ;
      lanes.push({
        x: 0,
        y: 0.273,
        z: lz,
        sx: LSI_W - 0.095,
        sy: 0.012,
        sz: 0.011
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.copper, lanes));

    // 8F. Fine-Pitch Copper UBM Micro-Bump Landing Pads along both landing zones: [+0.280, +0.298]
    var lsiPads = [];
    for (var pi = 0; pi < LSI_UBUMP_PTS.length; pi++) {
      var lp = LSI_UBUMP_PTS[pi];
      if (lp.bridgeIdx !== bridgeIdx) continue;
      lsiPads.push({
        x: lp.x - ORG_CX,
        y: 0.289,
        z: lp.z - cz,
        sx: lp.r * 1.25,
        sy: 0.018,
        sz: lp.r * 1.25
      });
    }
    group.add(buildInstanced(GEO_CYL6, MAT.copper, lsiPads));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Exploded Model Entries
  // Allowed IDs ONLY: 'si', 'tsv', 'rdl', 'stitch', 'icap', 'lsi', 'orgrdl', 'ubump'
  // Every ex component has |ex[i]| <= 3.0
  // ===========================================================================
  var parts = [];

  // 1. Through-Silicon Via Copper Pillar Array + Bottom C4 Bumps
  parts.push({
    id: 'tsv',
    obj: buildTsvArray(),
    ex: [-0.25, -1.35, 0]
  });

  // 2. Cutaway Silicon Interposer Substrate (with 72 bored TSV holes & iCap bay)
  parts.push({
    id: 'si',
    obj: buildSiliconSubstrate(),
    ex: [-0.25, -0.35, 0]
  });

  // 3. Integrated Deep Trench Capacitor Array (slides cleanly forward out of open bay)
  parts.push({
    id: 'icap',
    obj: buildDeepTrenchCap(),
    ex: [-0.25, 0.22, 1.45]
  });

  // 4. Four Stacked Multi-Layer BEOL Redistribution Layers (M1 .. M4)
  for (var rdlIdx = 0; rdlIdx < RDL_SPECS.length; rdlIdx++) {
    parts.push({
      id: 'rdl',
      obj: buildRdlLayer(rdlIdx),
      ex: [-0.25, RDL_SPECS[rdlIdx].exY, 0]
    });
  }

  // 5. Reticle Stitching Exposure Field Framing + Single Vermilion Seam Ridge
  parts.push({
    id: 'stitch',
    obj: buildReticleStitch(),
    ex: [-0.25, 2.22, 0]
  });

  // 6A. Silicon Interposer Micro-Bump Array
  parts.push({
    id: 'ubump',
    obj: buildMicroBumpArray(SI_UBUMP_PTS, 'Silicon_Interposer_MicroBumps'),
    ex: [-0.25, 2.72, 0]
  });

  // 7. Side-by-Side Organic RDL Interposer Comparison Coupon
  parts.push({
    id: 'orgrdl',
    obj: buildOrganicRdlCoupon(),
    ex: [0.85, -0.35, 0]
  });

  // 8. Two Embedded LSI Silicon Bridges inside the Organic RDL Comparison Coupon
  for (var lsiIdx = 0; lsiIdx < LSI_ZS.length; lsiIdx++) {
    parts.push({
      id: 'lsi',
      obj: buildLsiBridge(lsiIdx),
      ex: [0.85, 0.95, 0]
    });
  }

  // 6B. Organic RDL + LSI Comparison Micro-Bump Array (Dual-Pitch Contrast)
  parts.push({
    id: 'ubump',
    obj: buildMicroBumpArray(LSI_UBUMP_PTS.concat(ORG_UBUMP_PTS), 'Organic_LSI_Comparison_MicroBumps'),
    ex: [0.85, 1.95, 0]
  });

  return parts;
};
