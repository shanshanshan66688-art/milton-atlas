window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// HBM3E 8-Hi Stacked Memory Cutaway - Procedural 3D Model (Three.js r128 UMD)
// Exaggerated vertical thickness to reveal base logic die, 8 DRAM core dies,
// Through-Silicon Vias (TSVs), inter-die micro-bumps, and MR-MUF encapsulation.

window.GEMINI_MODELS.hbm = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid GC allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();

  // Deterministic PRNG for procedural silica filler grain placement
  var _rngState = 133791;
  function nextRand() {
    _rngState = (_rngState * 1664525 + 1013904223) >>> 0;
    return _rngState / 4294967296;
  }

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium lightness)
  // Tuned to read clearly against both dark and light viewer backgrounds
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
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Metals & Interconnects (TSVs, Cu pillars, UBM rings, SnAg micro-bumps)
    copper: stdMat(0xd2814c, 0.25, 0.82),
    copperBright: stdMat(0xe0955e, 0.22, 0.84),
    copperDark: stdMat(0xb26a3f, 0.34, 0.74),
    gold: stdMat(0xd9ab4e, 0.22, 0.84),
    solder: stdMat(0xa0aebc, 0.22, 0.78),
    solderBright: stdMat(0xb2bfcc, 0.19, 0.80),

    // Base Logic / Buffer Control Die
    baseSilicon: stdMat(0x4a7b8e, 0.22, 0.68),
    baseActive: stdMat(0x3d6678, 0.28, 0.62),
    basePhy: stdMat(0x5b91a6, 0.20, 0.72),
    baseIo: stdMat(0x688ea3, 0.24, 0.68),
    baseSeal: stdMat(0x87a5b8, 0.24, 0.76),

    // 8 Stacked HBM3E DRAM Core Dies (subtle even/odd contrast + thicker top die)
    dramEven: stdMat(0x6280a2, 0.21, 0.68),
    dramOdd: stdMat(0x7593b4, 0.21, 0.68),
    dramTop: stdMat(0x829fbe, 0.18, 0.74),
    dramBank: stdMat(0x4d6887, 0.28, 0.60),
    dramSubArray: stdMat(0x597596, 0.26, 0.64),
    dramPeriph: stdMat(0x6b7f99, 0.25, 0.66),
    dramTsvZone: stdMat(0x506c8a, 0.24, 0.70),
    dramSeal: stdMat(0x8ea3ba, 0.22, 0.76),

    // MR-MUF Outer Cutaway Mold Shell & Semi-Transparent Inter-Die Underfill
    moldOuter: stdMat(0x4b5563, 0.56, 0.08),
    moldCutFace: stdMat(0x5e6b7c, 0.48, 0.10),
    moldFiller: stdMat(0x8896a8, 0.40, 0.14),
    moldMark: stdMat(0x9ba8b8, 0.38, 0.16),
    mufFilm: stdMat(0x628f96, 0.30, 0.10, {
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    }),
    mufCutEdge: stdMat(0x7cb0b8, 0.28, 0.14, {
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    })
  };

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (planar ~11 x 10, exaggerated height ~7.53)
  // Bottom of micro-bump array rests cleanly at y = 0.000
  // ---------------------------------------------------------------------------
  var BASE_W = 11.00;
  var BASE_D = 10.00;

  var BUMP_Y0 = 0.00;
  var BUMP_Y1 = 0.34;

  var BASE_Y0 = BUMP_Y1;        // 0.34
  var BASE_H = 0.72;
  var BASE_Y1 = BASE_Y0 + BASE_H; // 1.06

  var NUM_DRAM = 8;
  var DRAM_W = 10.20;
  var DRAM_D = 9.20;
  var DRAM_H = 0.38;
  var DRAM_TOP_H = 0.58;        // Top DRAM die slightly thicker (authentic HBM3E)
  var GAP_H = 0.36;             // Exaggerated inter-die gap for micro-bumps & MR-MUF
  var LAYER_PITCH = DRAM_H + GAP_H; // 0.74

  var STACK_TOP_Y = BASE_Y1 + (NUM_DRAM - 1) * LAYER_PITCH + GAP_H + DRAM_TOP_H; // 7.18

  // Outer MR-MUF cutaway mold envelope (intact back-left, saw-cut front & right)
  var MOLD_XMIN = -5.88;
  var MOLD_XMAX = 4.20;
  var MOLD_ZMIN = -5.38;
  var MOLD_ZMAX = 3.80;
  var MOLD_CAP_CUTX = -1.60;
  var MOLD_CAP_CUTZ = -1.40;
  var MOLD_CAP_Y0 = STACK_TOP_Y + 0.02;  // 7.20
  var MOLD_CAP_Y1 = MOLD_CAP_Y0 + 0.26;  // 7.46
  var MOLD_CROWN_Y1 = MOLD_CAP_Y1 + 0.07; // 7.53

  // Explode displacement parameters (strictly increasing in Y, zero interpenetration)
  var EX_BUMP_Y = -1.40;
  var EX_BASE_Y = -0.30;
  var EX_LAYER_STEP = 1.10;
  var EX_TSV_REL = 0.48;
  var EX_MUF_REL = 0.96;
  var EX_MOLD = [-2.20, 9.00, -2.00];

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Merging Helpers (Three.js r128 UMD compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Merge an array of BufferGeometries (handles mixed indexed & non-indexed inputs)
  function mergeGeometries(geos) {
    var nonIndexed = [];
    var totalVerts = 0;
    var i, g, posAttr;

    for (i = 0; i < geos.length; i++) {
      g = geos[i].index ? geos[i].toNonIndexed() : geos[i].clone();
      if (!g.getAttribute('normal')) {
        g.computeVertexNormals();
      }
      posAttr = g.getAttribute('position');
      if (!posAttr || posAttr.count === 0) {
        g.dispose();
        continue;
      }
      totalVerts += posAttr.count;
      nonIndexed.push(g);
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
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    return merged;
  }

  // Build one indexed BufferGeometry from an array of axis-aligned boxes:
  // { x, y, z, sx, sy, sz }
  function makeMergedBoxes(boxes) {
    var count = boxes.length;
    var vCount = count * 24;
    var iCount = count * 36;
    var pos = new Float32Array(vCount * 3);
    var norm = new Float32Array(vCount * 3);
    var idx = vCount > 65535 ? new Uint32Array(iCount) : new Uint16Array(iCount);

    var vo = 0;
    var io = 0;

    function pushQuad(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, nx, ny, nz) {
      var p = vo * 3;
      pos[p] = x0; pos[p + 1] = y0; pos[p + 2] = z0;
      pos[p + 3] = x1; pos[p + 4] = y1; pos[p + 5] = z1;
      pos[p + 6] = x2; pos[p + 7] = y2; pos[p + 8] = z2;
      pos[p + 9] = x3; pos[p + 10] = y3; pos[p + 11] = z3;

      norm[p] = nx; norm[p + 1] = ny; norm[p + 2] = nz;
      norm[p + 3] = nx; norm[p + 4] = ny; norm[p + 5] = nz;
      norm[p + 6] = nx; norm[p + 7] = ny; norm[p + 8] = nz;
      norm[p + 9] = nx; norm[p + 10] = ny; norm[p + 11] = nz;

      idx[io] = vo;
      idx[io + 1] = vo + 1;
      idx[io + 2] = vo + 2;
      idx[io + 3] = vo;
      idx[io + 4] = vo + 2;
      idx[io + 5] = vo + 3;

      vo += 4;
      io += 6;
    }

    for (var i = 0; i < count; i++) {
      var b = boxes[i];
      var hx = b.sx * 0.5;
      var hy = b.sy * 0.5;
      var hz = b.sz * 0.5;
      var x0 = b.x - hx;
      var x1 = b.x + hx;
      var y0 = b.y - hy;
      var y1 = b.y + hy;
      var z0 = b.z - hz;
      var z1 = b.z + hz;

      // +X face
      pushQuad(x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1, 1, 0, 0);
      // -X face
      pushQuad(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0, -1, 0, 0);
      // +Y face
      pushQuad(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0, 0, 1, 0);
      // -Y face
      pushQuad(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1, 0, -1, 0);
      // +Z face
      pushQuad(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 0, 0, 1);
      // -Z face
      pushQuad(x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0, 0, 0, -1);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }

  // CCW rounded rectangle in shape XY (after rotateX(-PI/2): shape +Y -> world -Z)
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

  // Horizontal extruded rounded slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var pin1Chamfer = opts.pin1Chamfer || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0
      ? Math.max(0.02, pin1Chamfer - (bevelEnabled ? bevelSize : 0))
      : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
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

  // Horizontal L-cutaway slab covering [xMin, xMax] x [zMin, zMax] minus (x > cutX && z > cutZ).
  // roundMode: 'backLeftOnly' rounds only (-X, -Z); 'outerThree' rounds all 3 intact corners.
  function createLCutawaySlabGeometry(xMin, xMax, zMin, zMax, cutX, cutZ, r, yBottom, h, roundMode) {
    // Map world Z -> shape Y via sy = -z (so zMin -> syMax, zMax -> syMin)
    var syMin = -zMax;
    var syMax = -zMin;
    var syCut = -cutZ;
    var rr = Math.min(r || 0, (cutX - xMin) * 0.44, (syMax - syCut) * 0.44);
    var roundAll = roundMode === 'outerThree';

    var shape = new THREE.Shape();
    if (roundAll && rr > 0) {
      shape.moveTo(xMin + rr, syMin);
      shape.lineTo(cutX, syMin);
      shape.lineTo(cutX, syCut);
      shape.lineTo(xMax, syCut);
      shape.lineTo(xMax, syMax - rr);
      shape.quadraticCurveTo(xMax, syMax, xMax - rr, syMax);
      shape.lineTo(xMin + rr, syMax);
      shape.quadraticCurveTo(xMin, syMax, xMin, syMax - rr);
      shape.lineTo(xMin, syMin + rr);
      shape.quadraticCurveTo(xMin, syMin, xMin + rr, syMin);
    } else {
      shape.moveTo(xMin, syMin);
      shape.lineTo(cutX, syMin);
      shape.lineTo(cutX, syCut);
      shape.lineTo(xMax, syCut);
      shape.lineTo(xMax, syMax);
      shape.lineTo(xMin + rr, syMax);
      if (rr > 0) {
        shape.quadraticCurveTo(xMin, syMax, xMin, syMax - rr);
      }
      shape.lineTo(xMin, syMin);
    }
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

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, castShadow) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
    if (castShadow !== false) {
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
      if (it.color !== undefined) {
        _color.setHex(it.color);
        mesh.setColorAt(i, _color);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
    return mesh;
  }

  // ---------------------------------------------------------------------------
  // Shared Primitive Geometries for InstancedMesh
  // ---------------------------------------------------------------------------
  var GEO_CYL_UNIT = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_CYL_TSV = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_SPHERE_BUMP = new THREE.SphereGeometry(1, 10, 7);
  var GEO_SPHERE_UBUMP = new THREE.SphereGeometry(1, 8, 6);
  var GEO_SPHERE_FILLER = new THREE.SphereGeometry(1, 6, 4);

  // ---------------------------------------------------------------------------
  // Canonical Inter-Die TSV & Micro-Bump Coordinate Layout
  // Shared by Base Die top pads, DRAM top pads, and all 8 TSV/micro-bump arrays
  // ---------------------------------------------------------------------------
  var INTER_DIE_SITES = (function () {
    var sites = [];
    var i, j;

    // 1. Central high-density 1024-bit Signal TSV Spine (6 cols x 20 rows = 120 TSVs)
    // Organized into 4 channel clusters along Z with realistic lane dividers
    var sigXs = [-0.66, -0.40, -0.14, 0.14, 0.40, 0.66];
    var sigZs = [
      -3.85, -3.48, -3.11, -2.74, -2.37,
      -1.75, -1.38, -1.01, -0.64, -0.27,
       0.27,  0.64,  1.01,  1.38,  1.75,
       2.37,  2.74,  3.11,  3.48,  3.85
    ];
    for (i = 0; i < sigXs.length; i++) {
      for (j = 0; j < sigZs.length; j++) {
        sites.push({ x: sigXs[i], z: sigZs[j], kind: 'signal' });
      }
    }

    // 2. Horizontal Mid-Axis Power / Ground TSV rows (20 TSVs)
    var midXs = [-3.95, -3.30, -2.65, -2.00, -1.35, 1.35, 2.00, 2.65, 3.30, 3.95];
    for (i = 0; i < midXs.length; i++) {
      sites.push({ x: midXs[i], z: -0.16, kind: 'power' });
      sites.push({ x: midXs[i], z:  0.16, kind: 'power' });
    }

    // 3. Outer Left & Right Edge Power / Thermal TSV Columns (22 TSVs)
    for (j = -5; j <= 5; j++) {
      sites.push({ x: -4.55, z: j * 0.75, kind: 'power' });
      sites.push({ x:  4.55, z: j * 0.75, kind: 'power' });
    }

    // 4. Outer Front & Back Edge Power / Thermal TSV Rows (16 TSVs)
    var fbXs = [-4.00, -3.20, -2.40, -1.60, 1.60, 2.40, 3.20, 4.00];
    for (i = 0; i < fbXs.length; i++) {
      sites.push({ x: fbXs[i], z: -4.12, kind: 'power' });
      sites.push({ x: fbXs[i], z:  4.12, kind: 'power' });
    }

    // 5. Mid-Bank Vertical Power Distribution TSV Columns (16 TSVs)
    var pwrZs = [-3.60, -2.75, -1.85, -0.95, 0.95, 1.85, 2.75, 3.60];
    for (j = 0; j < pwrZs.length; j++) {
      sites.push({ x: -2.82, z: pwrZs[j], kind: 'power' });
      sites.push({ x:  2.82, z: pwrZs[j], kind: 'power' });
    }

    // 6. Distributed Quadrant Thermal / Mechanical Micro-Bumps (64 sites, no TSV shaft)
    var thXs = [-4.05, -3.48, -2.15, -1.48, 1.48, 2.15, 3.48, 4.05];
    var thZs = [-3.12, -2.34, -1.56, -0.82, 0.82, 1.56, 2.34, 3.12];
    for (i = 0; i < thXs.length; i++) {
      for (j = 0; j < thZs.length; j++) {
        sites.push({ x: thXs[i], z: thZs[j], kind: 'thermal' });
      }
    }

    return sites;
  })();

  // ===========================================================================
  // 1. BUMP: Bottom Interposer-Interface Micro-Bump Array (InstancedMesh)
  // ===========================================================================
  function buildBottomBumps() {
    var group = new THREE.Group();
    group.name = 'Bottom_Interposer_MicroBumps';

    var ubmPads = [];
    var solderBalls = [];
    var cuPillars = [];

    function pushJoint(x, z, r) {
      // Bottom gold UBM landing pad: [0.000, 0.030]
      ubmPads.push({ x: x, y: 0.015, z: z, sx: r * 1.08, sy: 0.030, sz: r * 1.08 });
      // Middle SnAg solder micro-bump oblate barrel: [0.015, 0.265]
      solderBalls.push({ x: x, y: 0.140, z: z, sx: r * 1.16, sy: 0.125, sz: r * 1.16 });
      // Upper copper pillar bonded to base die underside: [0.210, 0.340]
      cuPillars.push({ x: x, y: 0.275, z: z, sx: r * 0.90, sy: 0.130, sz: r * 0.90 });
    }

    var ix, iz, bx, bz;

    // Zone A: Ultra-dense 1024-bit HBM3E PHY I/O micro-bump rows along front (+Z) edge
    // Divided into 4 dual-channel groups along X
    for (ix = 0; ix < 36; ix++) {
      // Skip 3 narrow channel-group divider lanes
      if (ix === 9 || ix === 18 || ix === 27) continue;
      bx = -4.90 + (ix / 35) * 9.80;
      for (iz = 0; iz < 6; iz++) {
        bz = 2.95 + (iz / 5) * 1.62;
        // Clear front-left Pin-1 chamfer zone
        if (bx - bz < -9.45) continue;
        pushJoint(bx, bz, 0.082);
      }
    }

    // Zone B: Core power / ground / command micro-bump grid beneath logic & DRAM stack
    for (ix = 0; ix < 24; ix++) {
      bx = -4.85 + (ix / 23) * 9.70;
      for (iz = 0; iz < 17; iz++) {
        bz = -4.15 + (iz / 16) * 6.50;
        // Subtle horizontal power-domain moat around z = -0.90
        if (Math.abs(bz + 0.90) < 0.14) continue;
        pushJoint(bx, bz, 0.112);
      }
    }

    // Zone C: Back (-Z) Direct Access & calibration perimeter micro-bump row
    for (ix = 0; ix < 22; ix++) {
      bx = -4.75 + (ix / 21) * 9.50;
      pushJoint(bx, -4.60, 0.095);
    }

    group.add(buildInstanced(GEO_CYL_UNIT, MAT.gold, ubmPads));
    group.add(buildInstanced(GEO_SPHERE_BUMP, MAT.solderBright, solderBalls));
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.copper, cuPillars));

    return group;
  }

  // ===========================================================================
  // 2. BASEDIE: Bottom Base Logic / Buffer Control Die (11.0 x 10.0)
  // Geometric surface detail: 1024-bit PHY, TSV spine, logic macros, test pads
  // ===========================================================================
  function buildBaseDie() {
    var group = new THREE.Group();
    group.name = 'Base_Logic_Control_Die';

    var chamfer = 0.42;
    var cornerR = 0.12;

    // 1. Underside flip-chip active RDL metallization plate: [0.340, 0.372]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(BASE_W - 0.16, 0.032, BASE_D - 0.16, cornerR - 0.02, BASE_Y0, {
        pin1Chamfer: chamfer - 0.04,
        curveSegments: 5
      }),
      MAT.copperDark
    )));

    // 2. Main beveled crystalline logic silicon body: [0.372, 0.992]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(BASE_W, 0.620, BASE_D, cornerR, 0.372, {
        bevelSize: 0.025,
        bevelThickness: 0.022,
        pin1Chamfer: chamfer,
        curveSegments: 5
      }),
      MAT.baseSilicon
    )));

    // 3. Exposed side-wall BEOL copper routing layer bands (4 merged perimeter rings)
    var beolBandYs = [0.405, 0.455, 0.925, 0.962];
    var beolGeos = [];
    var i, j;
    for (i = 0; i < beolBandYs.length; i++) {
      beolGeos.push(createExtrudedSlabGeometry(
        BASE_W + 0.014, 0.018, BASE_D + 0.014, cornerR, beolBandYs[i], {
          pin1Chamfer: chamfer,
          curveSegments: 5
        }
      ));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(beolGeos), MAT.copper)));
    for (i = 0; i < beolGeos.length; i++) beolGeos[i].dispose();

    // --- Top Surface Architectural Micro-Relief: [0.992, 1.058] ---
    var ySurf = 0.992;

    // 4. Perimeter metallic seal ring (trimmed clear of front-left Pin-1 chamfer)
    var sealBoxes = [
      { x: 0, y: ySurf + 0.016, z: -4.90, sx: 10.76, sy: 0.032, sz: 0.10 },
      { x: 0.22, y: ySurf + 0.016, z: 4.90, sx: 10.32, sy: 0.032, sz: 0.10 },
      { x: -5.40, y: ySurf + 0.016, z: -0.22, sx: 0.10, sy: 0.032, sz: 9.32 },
      { x: 5.40, y: ySurf + 0.016, z: 0, sx: 0.10, sy: 0.032, sz: 9.76 }
    ];
    group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(sealBoxes), MAT.baseSeal)));

    // 5. Front 1024-bit HBM3E PHY Transceiver Bank (8 dual-channel PHY macro tiles)
    // Extends out onto the exposed front step-ledge so always visible in cutaway
    var phyBoxes = [];
    for (i = 0; i < 8; i++) {
      var px = -4.34 + i * 1.24;
      // Main PHY macro tile
      phyBoxes.push({ x: px, y: ySurf + 0.018, z: 4.18, sx: 1.04, sy: 0.036, sz: 1.18 });
      // Sub-channel serializer/deserializer micro-bars on top of each PHY tile
      phyBoxes.push({ x: px - 0.25, y: ySurf + 0.042, z: 4.44, sx: 0.36, sy: 0.016, sz: 0.44 });
      phyBoxes.push({ x: px + 0.25, y: ySurf + 0.042, z: 4.44, sx: 0.36, sy: 0.016, sz: 0.44 });
    }
    group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(phyBoxes), MAT.basePhy)));

    // 6. Core Logic Macros: Channel Controllers, ECC/Repair Engines & Thermal Monitors
    var logicBoxes = [];
    var quadXs = [-3.95, -2.55, -1.55, 1.55, 2.55, 3.95];
    var quadWs = [1.05, 1.28, 0.56, 0.56, 1.28, 1.05];
    var rowZs = [-3.35, -1.85, -0.55, 0.85, 2.35];
    var rowDs = [1.26, 1.32, 0.92, 1.32, 1.26];
    for (i = 0; i < quadXs.length; i++) {
      for (j = 0; j < rowZs.length; j++) {
        logicBoxes.push({
          x: quadXs[i],
          y: ySurf + 0.015,
          z: rowZs[j],
          sx: quadWs[i],
          sy: 0.030,
          sz: rowDs[j]
        });
      }
    }
    group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(logicBoxes), MAT.baseActive)));

    // 7. Peripheral I/O, IEEE 1500 BIST / TAP Logic & Central TSV Spine Base
    var ioBoxes = [
      // Central TSV redistribution spine substrate
      { x: 0, y: ySurf + 0.014, z: -0.35, sx: 1.88, sy: 0.028, sz: 7.95 },
      // Right-edge IEEE 1500 Direct Access & BIST controller blocks
      { x: 4.86, y: ySurf + 0.016, z: -2.35, sx: 0.44, sy: 0.032, sz: 3.40 },
      { x: 4.86, y: ySurf + 0.016, z:  1.45, sx: 0.44, sy: 0.032, sz: 3.40 },
      // Left-edge power management / voltage regulator strip
      { x: -4.86, y: ySurf + 0.016, z: -0.45, sx: 0.44, sy: 0.032, sz: 7.40 },
      // Back-edge clock / PLL / calibration strip
      { x: 0, y: ySurf + 0.016, z: -4.46, sx: 9.20, sy: 0.032, sz: 0.48 }
    ];
    group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(ioBoxes), MAT.baseIo)));

    // 8. Copper TSV Distribution Busbars, PHY Fan-Out Traces & Power Grid Rails
    var cuBoxes = [];
    // 5 parallel copper TSV power/clock spine rails
    var spineXs = [-0.82, -0.27, 0, 0.27, 0.82];
    for (i = 0; i < spineXs.length; i++) {
      cuBoxes.push({ x: spineXs[i], y: ySurf + 0.036, z: -0.35, sx: 0.055, sy: 0.020, sz: 7.80 });
    }
    // Fine copper fan-out traces connecting logic/TSV area to the front PHY bank
    for (i = -12; i <= 12; i++) {
      if (i % 4 === 0 && i !== 0) continue;
      cuBoxes.push({ x: i * 0.37, y: ySurf + 0.036, z: 3.32, sx: 0.042, sy: 0.016, sz: 0.64 });
    }
    // Exposed front-ledge PHY micro-bus lanes
    for (i = -15; i <= 15; i++) {
      cuBoxes.push({ x: i * 0.31, y: ySurf + 0.044, z: 4.72, sx: 0.038, sy: 0.014, sz: 0.22 });
    }
    // Horizontal power distribution rails separating logic rows
    var pwrRailZs = [-4.12, -2.60, -1.10, 0.16, 1.60, 3.08];
    for (i = 0; i < pwrRailZs.length; i++) {
      cuBoxes.push({ x: -2.95, y: ySurf + 0.033, z: pwrRailZs[i], sx: 3.60, sy: 0.014, sz: 0.055 });
      cuBoxes.push({ x:  2.95, y: ySurf + 0.033, z: pwrRailZs[i], sx: 3.60, sy: 0.014, sz: 0.055 });
    }
    group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(cuBoxes), MAT.copperBright)));

    // 9. Gold Direct Access (DA) Test Pads on Exposed Right (+X) & Front (+Z) Ledges
    var goldBoxes = [];
    // Right exposed ledge (+X, always visible outside DRAM footprint x = 5.10..5.50)
    for (i = 0; i < 22; i++) {
      var gz = -4.20 + (i / 21) * 8.40;
      goldBoxes.push({ x: 5.23, y: ySurf + 0.032, z: gz, sx: 0.17, sy: 0.024, sz: 0.21 });
    }
    // Front exposed ledge (+Z, outer test/probe pads along z = 4.77)
    for (i = 0; i < 16; i++) {
      var gx = -4.25 + (i / 15) * 8.85;
      goldBoxes.push({ x: gx, y: ySurf + 0.038, z: 4.77, sx: 0.19, sy: 0.020, sz: 0.12 });
    }
    // Back & left perimeter fiducial pads
    goldBoxes.push({ x:  5.20, y: ySurf + 0.032, z: -4.68, sx: 0.20, sy: 0.024, sz: 0.20 });
    goldBoxes.push({ x: -5.20, y: ySurf + 0.032, z: -4.68, sx: 0.20, sy: 0.024, sz: 0.20 });
    goldBoxes.push({ x:  5.20, y: ySurf + 0.032, z:  4.68, sx: 0.20, sy: 0.024, sz: 0.20 });
    group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(goldBoxes), MAT.gold)));

    // Pin-1 Gold Orientation Triangle near front-left chamfered corner (-X, +Z)
    var triShape = new THREE.Shape();
    triShape.moveTo(0, 0);
    triShape.lineTo(0.28, 0);
    triShape.lineTo(0, 0.28);
    triShape.closePath();
    var triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.024, bevelEnabled: false });
    triGeo.rotateX(-Math.PI * 0.5);
    var pin1Tri = enableShadows(new THREE.Mesh(triGeo, MAT.gold));
    pin1Tri.position.set(-5.06, ySurf + 0.024, 4.82);
    group.add(pin1Tri);

    // 10. Top Copper TSV Landing Micro-Pads aligned with TSV Layer 1
    var baseTsvPads = [];
    for (i = 0; i < INTER_DIE_SITES.length; i++) {
      var st = INTER_DIE_SITES[i];
      if (st.kind === 'thermal') continue;
      var pr = st.kind === 'signal' ? 0.068 : 0.088;
      baseTsvPads.push({ x: st.x, y: ySurf + 0.048, z: st.z, sx: pr, sy: 0.020, sz: pr });
    }
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.copper, baseTsvPads));

    return group;
  }

  // ===========================================================================
  // 3. DRAM: Shared Geometry Assets + Builder for Each of the 8 DRAM Core Dies
  // ===========================================================================
  function buildDramReliefGeometries(halfH) {
    var ySurf = halfH - 0.034;
    var i, qx, qz, bx, bz, sx, sz;

    // Underside flip-chip active circuit metallization + side-visible BEOL copper stripe
    var botPlate = createExtrudedSlabGeometry(
      DRAM_W - 0.14, 0.022, DRAM_D - 0.14, 0.06, -halfH, { curveSegments: 4 }
    );
    var sideStripe = createExtrudedSlabGeometry(
      DRAM_W + 0.008, 0.022, DRAM_D + 0.008, 0.08, -halfH + 0.036, { curveSegments: 4 }
    );
    var activeGeo = mergeGeometries([botPlate, sideStripe]);
    botPlate.dispose();
    sideStripe.dispose();

    // 16 Memory Bank Groups (4 quadrants x 2 cols x 2 rows) + 96 Sub-Array Mats
    var bankBoxes = [];
    var subBoxes = [];
    var bankColXs = [1.84, 3.74];
    var bankColWs = [1.44, 1.32];
    var bankRowZs = [1.38, 3.20];
    var bankRowDs = [1.56, 1.56];

    for (qx = -1; qx <= 1; qx += 2) {
      for (qz = -1; qz <= 1; qz += 2) {
        for (bx = 0; bx < 2; bx++) {
          for (bz = 0; bz < 2; bz++) {
            var cx = qx * bankColXs[bx];
            var cz = qz * bankRowZs[bz];
            var bw = bankColWs[bx];
            var bd = bankRowDs[bz];

            bankBoxes.push({
              x: cx,
              y: ySurf + 0.009,
              z: cz,
              sx: bw,
              sy: 0.018,
              sz: bd
            });

            // 2 x 3 memory sub-array mats & sense-amplifier blocks inside each bank group
            var matW = (bw - 0.20) * 0.5;
            var matD = (bd - 0.26) / 3;
            for (sx = -0.5; sx <= 0.5; sx += 1.0) {
              for (sz = -1; sz <= 1; sz++) {
                subBoxes.push({
                  x: cx + sx * (matW + 0.07),
                  y: ySurf + 0.022,
                  z: cz + sz * (matD + 0.07),
                  sx: matW,
                  sy: 0.010,
                  sz: matD
                });
              }
            }
          }
        }
      }
    }

    // Horizontal Mid-Axis Peripheral Circuits, Row/Column Decoders & Outer I/O Strips
    var periphBoxes = [
      // Left & right horizontal peripheral logic / command-decoder spines
      { x: -2.82, y: ySurf + 0.010, z: 0, sx: 3.68, sy: 0.020, sz: 0.70 },
      { x:  2.82, y: ySurf + 0.010, z: 0, sx: 3.68, sy: 0.020, sz: 0.70 },
      // Vertical inter-bank column decoder spines
      { x: -2.82, y: ySurf + 0.009, z: -2.30, sx: 0.34, sy: 0.018, sz: 3.65 },
      { x: -2.82, y: ySurf + 0.009, z:  2.30, sx: 0.34, sy: 0.018, sz: 3.65 },
      { x:  2.82, y: ySurf + 0.009, z: -2.30, sx: 0.34, sy: 0.018, sz: 3.65 },
      { x:  2.82, y: ySurf + 0.009, z:  2.30, sx: 0.34, sy: 0.018, sz: 3.65 },
      // Outer left & right voltage generator / thermal sensor peripheral bars
      { x: -4.64, y: ySurf + 0.009, z: 0, sx: 0.30, sy: 0.018, sz: 8.15 },
      { x:  4.64, y: ySurf + 0.009, z: 0, sx: 0.30, sy: 0.018, sz: 8.15 },
      // Outer front & back wordline driver strips
      { x: -2.80, y: ySurf + 0.008, z: -4.16, sx: 3.50, sy: 0.016, sz: 0.24 },
      { x:  2.80, y: ySurf + 0.008, z: -4.16, sx: 3.50, sy: 0.016, sz: 0.24 },
      { x: -2.80, y: ySurf + 0.008, z:  4.16, sx: 3.50, sy: 0.016, sz: 0.24 },
      { x:  2.80, y: ySurf + 0.008, z:  4.16, sx: 3.50, sy: 0.016, sz: 0.24 }
    ];

    // Central TSV Band Substrate & Channel Segment Dividers
    var tsvZoneBoxes = [
      { x: 0, y: ySurf + 0.007, z: 0, sx: 1.72, sy: 0.014, sz: 8.48 },
      { x: 0, y: ySurf + 0.014, z: -2.06, sx: 1.72, sy: 0.018, sz: 0.09 },
      { x: 0, y: ySurf + 0.014, z:  0.00, sx: 1.72, sy: 0.018, sz: 0.09 },
      { x: 0, y: ySurf + 0.014, z:  2.06, sx: 1.72, sy: 0.018, sz: 0.09 }
    ];

    // Central Copper TSV Spine Busbars & Inter-Bank Power Mesh Rails
    var cuBusBoxes = [];
    var railXs = [-0.78, -0.27, 0, 0.27, 0.78];
    for (i = 0; i < railXs.length; i++) {
      cuBusBoxes.push({ x: railXs[i], y: ySurf + 0.017, z: 0, sx: 0.044, sy: 0.018, sz: 8.30 });
    }
    // Horizontal copper power buses between bank rows & along mid-axis
    var hBusZs = [-4.12, -2.29, -0.16, 0.16, 2.29, 4.12];
    for (i = 0; i < hBusZs.length; i++) {
      cuBusBoxes.push({ x: -2.82, y: ySurf + 0.020, z: hBusZs[i], sx: 3.60, sy: 0.012, sz: 0.044 });
      cuBusBoxes.push({ x:  2.82, y: ySurf + 0.020, z: hBusZs[i], sx: 3.60, sy: 0.012, sz: 0.044 });
    }
    // Vertical copper power busbars along bank dividers & outer TSV edge
    var vBusXs = [-4.55, -2.82, 2.82, 4.55];
    for (i = 0; i < vBusXs.length; i++) {
      cuBusBoxes.push({ x: vBusXs[i], y: ySurf + 0.020, z: 0, sx: 0.044, sy: 0.012, sz: 8.15 });
    }

    // Perimeter Metallic Seal Ring & Corner Alignment Fiducials
    var sealBoxes = [
      { x: 0, y: ySurf + 0.010, z: -4.46, sx: 10.00, sy: 0.020, sz: 0.09 },
      { x: 0, y: ySurf + 0.010, z:  4.46, sx: 10.00, sy: 0.020, sz: 0.09 },
      { x: -4.96, y: ySurf + 0.010, z: 0, sx: 0.09, sy: 0.020, sz: 9.00 },
      { x:  4.96, y: ySurf + 0.010, z: 0, sx: 0.09, sy: 0.020, sz: 9.00 },
      { x: -4.78, y: ySurf + 0.014, z: -4.28, sx: 0.22, sy: 0.022, sz: 0.22 },
      { x:  4.78, y: ySurf + 0.014, z: -4.28, sx: 0.22, sy: 0.022, sz: 0.22 },
      { x: -4.78, y: ySurf + 0.014, z:  4.28, sx: 0.22, sy: 0.022, sz: 0.22 },
      { x:  4.78, y: ySurf + 0.014, z:  4.28, sx: 0.22, sy: 0.022, sz: 0.22 }
    ];

    return {
      slab: createExtrudedSlabGeometry(DRAM_W, halfH * 2 - 0.056, DRAM_D, 0.08, -halfH + 0.022, {
        bevelSize: 0.018,
        bevelThickness: 0.016,
        curveSegments: 4
      }),
      active: activeGeo,
      banks: makeMergedBoxes(bankBoxes),
      subArrays: makeMergedBoxes(subBoxes),
      periph: makeMergedBoxes(periphBoxes),
      tsvZone: makeMergedBoxes(tsvZoneBoxes),
      cuBus: makeMergedBoxes(cuBusBoxes),
      seal: makeMergedBoxes(sealBoxes),
      ySurf: ySurf
    };
  }

  // Share geometry buffers across layers 1..7; build matching taller set for thicker top die 8
  var DRAM_STD_GEOS = buildDramReliefGeometries(DRAM_H * 0.5);
  var DRAM_TOP_GEOS = buildDramReliefGeometries(DRAM_TOP_H * 0.5);

  function buildDramDie(layerIdx, dramBottomY) {
    var isTop = layerIdx === NUM_DRAM;
    var h = isTop ? DRAM_TOP_H : DRAM_H;
    var geos = isTop ? DRAM_TOP_GEOS : DRAM_STD_GEOS;
    var siliconMat = isTop
      ? MAT.dramTop
      : (layerIdx % 2 === 1 ? MAT.dramEven : MAT.dramOdd);

    var group = new THREE.Group();
    group.name = 'HBM3E_DRAM_Die_' + layerIdx;
    group.position.set(0, dramBottomY + h * 0.5, 0);

    group.add(enableShadows(new THREE.Mesh(geos.slab, siliconMat)));
    group.add(enableShadows(new THREE.Mesh(geos.active, MAT.copperDark)));
    group.add(enableShadows(new THREE.Mesh(geos.banks, MAT.dramBank)));
    group.add(enableShadows(new THREE.Mesh(geos.subArrays, MAT.dramSubArray)));
    group.add(enableShadows(new THREE.Mesh(geos.periph, MAT.dramPeriph)));
    group.add(enableShadows(new THREE.Mesh(geos.tsvZone, MAT.dramTsvZone)));
    group.add(enableShadows(new THREE.Mesh(geos.cuBus, MAT.copperBright)));
    group.add(enableShadows(new THREE.Mesh(geos.seal, MAT.dramSeal)));

    // Top-surface copper TSV landing micro-pads aligned with the canonical TSV array
    var padItems = [];
    for (var i = 0; i < INTER_DIE_SITES.length; i++) {
      var st = INTER_DIE_SITES[i];
      if (st.kind === 'thermal') continue;
      var pr = st.kind === 'signal' ? 0.064 : 0.082;
      padItems.push({
        x: st.x,
        y: geos.ySurf + 0.024,
        z: st.z,
        sx: pr,
        sy: 0.014,
        sz: pr
      });
    }
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.copper, padItems));

    // Top die crowning gold die-ID / thermal alignment marks on the exposed corner
    if (isTop) {
      var topMarks = [
        { x: 4.38, y: geos.ySurf + 0.025, z: 3.92, sx: 0.28, sy: 0.014, sz: 0.10 },
        { x: 4.47, y: geos.ySurf + 0.025, z: 3.74, sx: 0.10, sy: 0.014, sz: 0.28 },
        { x: 0.00, y: geos.ySurf + 0.026, z: 4.32, sx: 1.56, sy: 0.014, sz: 0.10 }
      ];
      group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(topMarks), MAT.gold)));
    }

    return group;
  }

  // ===========================================================================
  // 4. TSV: Per-Layer Through-Silicon Via Copper Shafts + Inter-Die Micro-Bumps
  // 100% InstancedMesh; spans local y in [-0.240, +0.350] relative to gapBottom
  // ===========================================================================
  function buildInterDieTsvLayer(layerIdx, gapBottomY) {
    var group = new THREE.Group();
    group.name = 'HBM3E_TSV_MicroBumps_L' + layerIdx;
    group.position.set(0, gapBottomY, 0);

    var tsvShafts = [];
    var ubmRings = [];
    var solderBumps = [];
    var cuPillars = [];

    for (var i = 0; i < INTER_DIE_SITES.length; i++) {
      var st = INTER_DIE_SITES[i];
      var isSignal = st.kind === 'signal';
      var isThermal = st.kind === 'thermal';

      // Through-Silicon Via (TSV) copper cylinder passing through the silicon die below
      // Sits cleanly inside the opaque silicon at t=0, and slides out cleanly when exploded!
      if (!isThermal) {
        var rShaft = isSignal ? 0.048 : 0.062;
        tsvShafts.push({
          x: st.x,
          y: -0.1125, // spans [-0.240, +0.015]
          z: st.z,
          sx: rShaft,
          sy: 0.255,
          sz: rShaft
        });
      }

      var rUbm = isSignal ? 0.068 : 0.088;
      var rBump = isSignal ? 0.074 : 0.096;
      var rPillar = isSignal ? 0.056 : 0.074;

      // Lower gold UBM landing ring: [+0.010, +0.042]
      ubmRings.push({ x: st.x, y: 0.026, z: st.z, sx: rUbm, sy: 0.032, sz: rUbm });
      // Upper gold UBM wetting cap: [+0.320, +0.350]
      ubmRings.push({ x: st.x, y: 0.335, z: st.z, sx: rUbm, sy: 0.030, sz: rUbm });

      // SnAg solder micro-bump barrel: [+0.030, +0.220]
      solderBumps.push({ x: st.x, y: 0.125, z: st.z, sx: rBump, sy: 0.095, sz: rBump });

      // Upper copper micro-pillar: [+0.200, +0.335]
      cuPillars.push({ x: st.x, y: 0.2675, z: st.z, sx: rPillar, sy: 0.135, sz: rPillar });
    }

    group.add(buildInstanced(GEO_CYL_TSV, MAT.copper, tsvShafts));
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.gold, ubmRings));
    group.add(buildInstanced(GEO_SPHERE_UBUMP, MAT.solder, solderBumps));
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.copperBright, cuPillars));

    return group;
  }

  // ===========================================================================
  // 5A. MUF PART 1: Translucent Inter-Die MR-MUF Underfill Film Layers (x8)
  // Cut away in the front-right quadrant to expose raw signal & thermal TSVs
  // ===========================================================================
  var MUF_CUT_X = -0.10; // Slices down the middle of the front central TSV spine!
  var MUF_CUT_Z = 0.80;

  var GEO_INTER_MUF_SHEET = createLCutawaySlabGeometry(
    -5.16, 5.16, -4.66, 4.66,
    MUF_CUT_X, MUF_CUT_Z,
    0.10, 0.10, 0.16,
    'outerThree'
  );

  var GEO_INTER_MUF_RIM = makeMergedBoxes([
    // Cutaway edge facing +X along x = MUF_CUT_X
    { x: MUF_CUT_X - 0.012, y: 0.18, z: (MUF_CUT_Z + 4.66) * 0.5, sx: 0.026, sy: 0.16, sz: 4.66 - MUF_CUT_Z },
    // Cutaway edge facing +Z along z = MUF_CUT_Z
    { x: (MUF_CUT_X + 5.16) * 0.5, y: 0.18, z: MUF_CUT_Z - 0.012, sx: 5.16 - MUF_CUT_X, sy: 0.16, sz: 0.026 }
  ]);

  function buildInterDieMufLayer(layerIdx, gapBottomY) {
    var group = new THREE.Group();
    group.name = 'HBM3E_MR_MUF_Underfill_L' + layerIdx;
    group.position.set(0, gapBottomY, 0);

    var filmMesh = new THREE.Mesh(GEO_INTER_MUF_SHEET, MAT.mufFilm);
    filmMesh.castShadow = false;
    filmMesh.receiveShadow = true;
    group.add(filmMesh);

    var rimMesh = new THREE.Mesh(GEO_INTER_MUF_RIM, MAT.mufCutEdge);
    rimMesh.castShadow = false;
    rimMesh.receiveShadow = false;
    group.add(rimMesh);

    // Smoothly boost translucent MR-MUF film readability as layers separate during explode
    if (layerIdx === 1) {
      group.userData.onExplode = function (t) {
        var u = Number(t);
        if (!isFinite(u) || u < 0) u = 0;
        if (u > 1) u = 1;
        MAT.mufFilm.opacity = 0.32 + 0.18 * u;
        MAT.mufCutEdge.opacity = 0.62 + 0.20 * u;
      };
    }

    return group;
  }

  // ===========================================================================
  // 5B. MUF PART 2: Outer Cutaway MR-MUF Epoxy Molding Shell
  // Encases intact back (-Z) & left (-X) walls + stepped base pocket + top cap;
  // precision saw-cut along z = +3.80 & x = +4.20 with silica filler texture
  // ===========================================================================
  function buildOuterMoldCutaway() {
    var group = new THREE.Group();
    group.name = 'HBM3E_Outer_MR_MUF_Cutaway_Mold';

    // 1. Main 4-tier stepped molded shell merged into one crisp BufferGeometry
    var tierBase = createLCutawaySlabGeometry(
      MOLD_XMIN, MOLD_XMAX, MOLD_ZMIN, MOLD_ZMAX,
      -5.52, -5.02, 0.16, BASE_Y0, 1.08 - BASE_Y0, 'backLeftOnly'
    );
    var tierDram = createLCutawaySlabGeometry(
      MOLD_XMIN, MOLD_XMAX, MOLD_ZMIN, MOLD_ZMAX,
      -5.12, -4.62, 0.16, 1.08, MOLD_CAP_Y0 - 1.08, 'backLeftOnly'
    );
    var tierCap = createLCutawaySlabGeometry(
      MOLD_XMIN, MOLD_XMAX, MOLD_ZMIN, MOLD_ZMAX,
      MOLD_CAP_CUTX, MOLD_CAP_CUTZ, 0.16, MOLD_CAP_Y0, MOLD_CAP_Y1 - MOLD_CAP_Y0, 'backLeftOnly'
    );
    var tierCrown = createLCutawaySlabGeometry(
      MOLD_XMIN + 0.08, MOLD_XMAX, MOLD_ZMIN + 0.08, MOLD_ZMAX,
      MOLD_CAP_CUTX, MOLD_CAP_CUTZ, 0.12, MOLD_CAP_Y1, MOLD_CROWN_Y1 - MOLD_CAP_Y1, 'backLeftOnly'
    );

    var moldBodyGeo = mergeGeometries([tierBase, tierDram, tierCap, tierCrown]);
    tierBase.dispose();
    tierDram.dispose();
    tierCap.dispose();
    tierCrown.dispose();
    group.add(enableShadows(new THREE.Mesh(moldBodyGeo, MAT.moldOuter)));

    // 2. Lighter-toned precision saw-cut cross-section faces on all cutaway planes
    var cutFaceBoxes = [
      // Front saw-cut plane (z = MOLD_ZMAX, facing +Z)
      { x: -5.70, y: 0.71, z: MOLD_ZMAX + 0.005, sx: 0.34, sy: 0.72, sz: 0.010 },
      { x: -5.50, y: 4.14, z: MOLD_ZMAX + 0.005, sx: 0.74, sy: 6.12, sz: 0.010 },
      { x: -3.74, y: 7.33, z: MOLD_ZMAX + 0.005, sx: 4.26, sy: 0.25, sz: 0.010 },
      { x: -3.70, y: 7.492, z: MOLD_ZMAX + 0.005, sx: 4.18, sy: 0.066, sz: 0.010 },

      // Right saw-cut plane (x = MOLD_XMAX, facing +X)
      { x: MOLD_XMAX + 0.005, y: 0.71, z: -5.20, sx: 0.010, sy: 0.72, sz: 0.34 },
      { x: MOLD_XMAX + 0.005, y: 4.14, z: -5.00, sx: 0.010, sy: 6.12, sz: 0.74 },
      { x: MOLD_XMAX + 0.005, y: 7.33, z: -3.39, sx: 0.010, sy: 0.25, sz: 3.96 },
      { x: MOLD_XMAX + 0.005, y: 7.492, z: -3.35, sx: 0.010, sy: 0.066, sz: 3.88 },

      // Top cap interior cutaway vertical edges
      { x: MOLD_CAP_CUTX + 0.005, y: 7.365, z: (MOLD_CAP_CUTZ + MOLD_ZMAX) * 0.5, sx: 0.010, sy: 0.315, sz: MOLD_ZMAX - MOLD_CAP_CUTZ },
      { x: (MOLD_CAP_CUTX + MOLD_XMAX) * 0.5, y: 7.365, z: MOLD_CAP_CUTZ + 0.005, sx: MOLD_XMAX - MOLD_CAP_CUTX, sy: 0.315, sz: 0.010 }
    ];
    group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(cutFaceBoxes), MAT.moldCutFace)));

    // 3. Embedded spherical silica filler micro-grains along the saw-cut epoxy faces
    var fillerItems = [];
    var k, fx, fy, fz, fr;

    function addFillerRectZ(zPos, x0, x1, y0, y1, count) {
      for (k = 0; k < count; k++) {
        fx = x0 + nextRand() * (x1 - x0);
        fy = y0 + nextRand() * (y1 - y0);
        fr = 0.032 + nextRand() * 0.038;
        fillerItems.push({ x: fx, y: fy, z: zPos, sx: fr, sy: fr, sz: fr * 0.35 });
      }
    }

    function addFillerRectX(xPos, z0, z1, y0, y1, count) {
      for (k = 0; k < count; k++) {
        fz = z0 + nextRand() * (z1 - z0);
        fy = y0 + nextRand() * (y1 - y0);
        fr = 0.032 + nextRand() * 0.038;
        fillerItems.push({ x: xPos, y: fy, z: fz, sx: fr * 0.35, sy: fr, sz: fr });
      }
    }

    // Front saw-cut wall silica grains
    addFillerRectZ(MOLD_ZMAX + 0.012, -5.80, -5.60, 0.44, 0.98, 10);
    addFillerRectZ(MOLD_ZMAX + 0.012, -5.78, -5.22, 1.20, 7.10, 72);
    addFillerRectZ(MOLD_ZMAX + 0.012, -5.76, -1.70, 7.26, 7.45, 24);
    // Right saw-cut wall silica grains
    addFillerRectX(MOLD_XMAX + 0.012, -5.30, -5.10, 0.44, 0.98, 10);
    addFillerRectX(MOLD_XMAX + 0.012, -5.28, -4.72, 1.20, 7.10, 72);
    addFillerRectX(MOLD_XMAX + 0.012, -5.26, -1.50, 7.26, 7.45, 24);
    // Top cap interior cutaway edges
    addFillerRectX(MOLD_CAP_CUTX + 0.012, MOLD_CAP_CUTZ + 0.12, MOLD_ZMAX - 0.12, 7.26, 7.46, 20);
    addFillerRectZ(MOLD_CAP_CUTZ + 0.012, MOLD_CAP_CUTX + 0.12, MOLD_XMAX - 0.12, 7.26, 7.46, 20);

    group.add(buildInstanced(GEO_SPHERE_FILLER, MAT.moldFiller, fillerItems, false));

    // 4. Top Mold Package Laser-Etched Relief Markings & Ejector Pin Index Bars
    var markY = MOLD_CROWN_Y1 + 0.008;
    var markBoxes = [
      // Back-top package identification header bars (symbolic HBM3E laser mark)
      { x: -3.20, y: markY, z: -4.45, sx: 2.80, sy: 0.016, sz: 0.24 },
      { x: -3.45, y: markY, z: -3.95, sx: 2.30, sy: 0.016, sz: 0.14 },
      { x: -3.65, y: markY, z: -3.55, sx: 1.90, sy: 0.016, sz: 0.12 },
      // Right-back barcode-style lot identification dashes
      { x: 0.20, y: markY, z: -4.35, sx: 1.40, sy: 0.016, sz: 0.18 },
      { x: 2.15, y: markY, z: -4.35, sx: 1.60, sy: 0.016, sz: 0.18 },
      { x: 0.85, y: markY, z: -3.88, sx: 2.70, sy: 0.016, sz: 0.12 },
      // Left-wing JEDEC alignment trim bar
      { x: -3.85, y: markY, z: 1.10, sx: 0.16, sy: 0.016, sz: 3.40 },
      // Recessed-look outer molding parting seam accent along intact back & left sides
      { x: MOLD_XMIN - 0.004, y: 1.08, z: (MOLD_ZMIN + MOLD_ZMAX) * 0.5, sx: 0.012, sy: 0.04, sz: MOLD_ZMAX - MOLD_ZMIN - 0.36 },
      { x: (MOLD_XMIN + MOLD_XMAX) * 0.5, y: 1.08, z: MOLD_ZMIN - 0.004, sx: MOLD_XMAX - MOLD_XMIN - 0.36, sy: 0.04, sz: 0.012 }
    ];
    group.add(enableShadows(new THREE.Mesh(makeMergedBoxes(markBoxes), MAT.moldMark)));

    // Pin-1 circular dimple & molding ejector pin marks on top overmold cap
    var topDots = [
      { x: -5.18, y: markY + 0.002, z: -4.65, sx: 0.28, sy: 0.018, sz: 0.28 },
      { x: -5.12, y: markY + 0.001, z:  2.85, sx: 0.22, sy: 0.014, sz: 0.22 },
      { x:  3.25, y: markY + 0.001, z: -4.65, sx: 0.22, sy: 0.014, sz: 0.22 }
    ];
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.moldMark, topDots, false));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable HBM3E Cutaway Entries
  // Allowed IDs ONLY: 'basedie', 'dram', 'tsv', 'muf', 'bump'
  // ===========================================================================
  var parts = [];

  // 1. Bottom Micro-Bump Array (moves downward on explode)
  parts.push({
    id: 'bump',
    obj: buildBottomBumps(),
    ex: [0, EX_BUMP_Y, 0]
  });

  // 2. Base Logic / Buffer Control Die
  parts.push({
    id: 'basedie',
    obj: buildBaseDie(),
    ex: [0, EX_BASE_Y, 0]
  });

  // 3. Eight Stacked HBM3E DRAM Dies + Inter-Die TSV/Micro-Bump Arrays + MR-MUF Films
  for (var k = 1; k <= NUM_DRAM; k++) {
    var gapBottomY = BASE_Y1 + (k - 1) * LAYER_PITCH;
    var dramBottomY = gapBottomY + GAP_H;
    var prevExY = EX_BASE_Y + (k - 1) * EX_LAYER_STEP;

    parts.push({
      id: 'tsv',
      obj: buildInterDieTsvLayer(k, gapBottomY),
      ex: [0, prevExY + EX_TSV_REL, 0]
    });

    parts.push({
      id: 'muf',
      obj: buildInterDieMufLayer(k, gapBottomY),
      ex: [0, prevExY + EX_MUF_REL, 0]
    });

    parts.push({
      id: 'dram',
      obj: buildDramDie(k, dramBottomY),
      ex: [0, prevExY + EX_LAYER_STEP, 0]
    });
  }

  // 4. Outer Cutaway MR-MUF Epoxy Molding Shell (lifts upward and back-left clear of stack)
  parts.push({
    id: 'muf',
    obj: buildOuterMoldCutaway(),
    ex: EX_MOLD
  });

  return parts;
};
