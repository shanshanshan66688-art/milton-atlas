window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// HBM Through-Silicon Via (TSV), Micro-Bump & Hybrid Bonding Process Cutaway Model (Three.js r128 UMD)
window.GEMINI_MODELS.hbm_tsv = function (THREE) {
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
  // Designed to remain crisp and legible against both light and dark backgrounds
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
      if (extra.emissive !== undefined) cfg.emissive = extra.emissive;
      if (extra.emissiveIntensity !== undefined) cfg.emissiveIntensity = extra.emissiveIntensity;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Silicon Substrate & Semiconductor Strata
    siBulk: stdMat(0x7e8892, 0.24, 0.66),
    siCutFace: stdMat(0x919aa2, 0.20, 0.70),
    siScallop: stdMat(0x6d7780, 0.32, 0.56),
    siBackOx: stdMat(0xa6adb3, 0.34, 0.22),
    siBeol: stdMat(0x949ca3, 0.34, 0.26),
    siPassivation: stdMat(0xa8aeb4, 0.30, 0.28),

    // Concentric TSV Liner & Barrier Sleeves
    sio2Liner: stdMat(0xa2a9af, 0.20, 0.16),
    sio2Flange: stdMat(0xb0b6bc, 0.22, 0.14),
    tanBarrier: stdMat(0xd2d5d8, 0.22, 0.82),
    seedAccent: stdMat(0xc9a66b, 0.26, 0.78),

    // Electroplated Copper & Redistribution Routing
    copper: stdMat(0xb87333, 0.24, 0.82),
    copperBright: stdMat(0xc9a66b, 0.18, 0.86),
    copperDark: stdMat(0xb87333, 0.30, 0.76),

    // Micro-Bump Stack (UBM / Cu Pillar / Ni Barrier / SnAg Solder)
    ubmGold: stdMat(0xc9a66b, 0.24, 0.82),
    nickelBarrier: stdMat(0xc6cace, 0.22, 0.84),
    solderCap: stdMat(0xdbdee1, 0.20, 0.78),

    // Translucent Capillary Underfill & Dispensing Nozzle
    underfillResin: stdMat(0x89929b, 0.22, 0.08, {
      transparent: true,
      opacity: 0.56,
      depthWrite: false
    }),
    underfillBead: stdMat(0x979fa6, 0.18, 0.10, {
      transparent: true,
      opacity: 0.74,
      depthWrite: false
    }),
    needleSteel: stdMat(0xd1d4d7, 0.20, 0.86),
    needleCollar: stdMat(0x8e979f, 0.32, 0.54),
    needleBarrel: stdMat(0xe0e3e5, 0.26, 0.12, {
      transparent: true,
      opacity: 0.74,
      depthWrite: false
    }),

    // Hybrid Bonding Flat Paired Dies (Direct Cu-Cu & SiO2-SiO2)
    hybridSiLower: stdMat(0x838d96, 0.22, 0.68),
    hybridSiUpper: stdMat(0x949ca4, 0.22, 0.68),
    hybridDielectric: stdMat(0xc1c6cb, 0.18, 0.16),
    dramBank: stdMat(0x75808a, 0.28, 0.60),

    // Thermo-Compression Bond Head (TCB Thermode & Actuator)
    tcbCollet: stdMat(0x6c767f, 0.30, 0.48),
    tcbHeater: stdMat(0xb87333, 0.26, 0.74, {
      emissive: 0xb87333,
      emissiveIntensity: 0.35
    }),
    tcbHeaterFin: stdMat(0xc9a66b, 0.24, 0.78, {
      emissive: 0xb87333,
      emissiveIntensity: 0.22
    }),
    tcbCeramic: stdMat(0xe4e6e8, 0.36, 0.08),
    tcbHousing: stdMat(0xbdc2c7, 0.26, 0.78),
    tcbShaft: stdMat(0xd8dbde, 0.18, 0.88),
    tcbBushing: stdMat(0xb87333, 0.26, 0.80),

    // Glass Support Carrier & Temporary Debonding Stack
    carrierGlass: stdMat(0xc3c7cb, 0.14, 0.12, {
      transparent: true,
      opacity: 0.58,
      depthWrite: false
    }),
    carrierRim: stdMat(0xb0b6bc, 0.24, 0.24),
    lthcFilm: stdMat(0x858e97, 0.32, 0.46),
    lthcTrack: stdMat(0xa0a8ae, 0.28, 0.52),
    tempAdhesive: stdMat(0xc9a66b, 0.26, 0.10, {
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    }),
    tempPattern: stdMat(0xc9a66b, 0.30, 0.14)
  };

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions
  // Assembled bounding box: X in [-1.88, +1.44], Y in [-1.36, +1.36], Z in [-1.44, +1.44]
  // Total assembled size ~ 3.32 x 2.72 x 2.88 (well within 4 x 4 x 4), centered near origin
  // ---------------------------------------------------------------------------
  var DIE_SIZE = 2.56;
  var DIE_HALF = DIE_SIZE * 0.5;   // 1.28
  var DIE_CORNER_R = 0.06;

  var CARRIER_SIZE = 2.88;
  var CARRIER_HALF = CARRIER_SIZE * 0.5; // 1.44

  // TSV 3x3 array (pitch 0.62), omitting (+0.62, +0.62) inside the removed front-right quadrant
  var TSV_PITCH = 0.62;
  var R_ETCH = 0.148;      // Deep silicon DRIE bore radius
  var R_SIO2_OUT = 0.141;  // Outer SiO2 isolation sleeve (0.007 radial clearance to wall, 0.0035 to scallops)
  var R_SIO2_IN = 0.118;   // Inner SiO2 isolation sleeve
  var R_BAR_OUT = 0.115;   // Outer Ta/TaN barrier sleeve (0.003 radial clearance)
  var R_BAR_IN = 0.097;    // Inner Ta/TaN barrier sleeve
  var R_CU = 0.094;        // Electroplated copper TSV pillar (0.003 radial clearance)

  var TSV_SITES = [
    // 5 full interior 360-degree vias
    { x: -TSV_PITCH, z: -TSV_PITCH, kind: 'full' },
    { x:  0.0,       z: -TSV_PITCH, kind: 'full' },
    { x:  TSV_PITCH, z: -TSV_PITCH, kind: 'full' },
    { x: -TSV_PITCH, z:  0.0,       kind: 'full' },
    { x: -TSV_PITCH, z:  TSV_PITCH, kind: 'full' },
    // 3 front-exposed cutaway vias
    { x:  0.0,       z:  0.0,       kind: 'hero270' },
    { x:  TSV_PITCH, z:  0.0,       kind: 'halfZ' },
    { x:  0.0,       z:  TSV_PITCH, kind: 'halfX' }
  ];

  // Micro-bump & Hybrid pad 7x7 array (pitch 0.31 = TSV_PITCH / 2), omitting front-right quadrant
  var UB_PITCH = 0.31;
  var UB_SITES = [];
  var UB_INTERIOR_SITES = [];
  (function initBumpSites() {
    for (var ix = -3; ix <= 3; ix++) {
      for (var iz = -3; iz <= 3; iz++) {
        var bx = ix * UB_PITCH;
        var bz = iz * UB_PITCH;
        if (bx > 0.01 && bz > 0.01) continue; // Removed front-right cutaway quadrant
        var item = { x: bx, z: bz };
        UB_SITES.push(item);
        if (bx < -0.05 || bz < -0.05) {
          UB_INTERIOR_SITES.push(item); // 33 interior bumps encapsulated by underfill
        }
      }
    }
  })();

  // Vertical stack coordinates (assembled state t = 0, strict non-overlapping clearances)
  var Y_CARRIER_BOT = -1.360;
  var Y_CARRIER_TOP = -1.120;
  var Y_LTHC_BOT = -1.116;
  var Y_LTHC_TOP = -1.090;
  var Y_ADH_BOT = -1.085;
  var Y_ADH_TOP = -1.005;

  var Y_ETCH_BOT = -0.990;
  var Y_ETCH_TOP = -0.230;

  var Y_UB_BOT = -0.210;
  var Y_UB_TOP = 0.040;

  var Y_HYB1_BOT = 0.046;
  var Y_HYB1_TOP = 0.260;
  var Y_HYB2_BOT = 0.2635;
  var Y_HYB2_TOP = 0.478;

  var Y_TCB_BOT = 0.490;

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 core ONLY)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Sample an arc into a THREE.Shape or THREE.Path via explicit lineTo (unambiguous winding)
  function sampleArc(pathObj, cx, cy, r, a0, a1, segs, moveFirst) {
    for (var i = 0; i <= segs; i++) {
      var ang = a0 + (a1 - a0) * (i / segs);
      var px = cx + Math.cos(ang) * r;
      var py = cy + Math.sin(ang) * r;
      if (i === 0 && moveFirst) {
        pathObj.moveTo(px, py);
      } else if (i > 0 || !moveFirst) {
        pathObj.lineTo(px, py);
      }
    }
  }

  // CW circular hole path in 2D shape coordinates (world z -> shape -z)
  function createCircularHolePath(cx, cy, r, segs) {
    var hole = new THREE.Path();
    sampleArc(hole, cx, cy, r, 0, -Math.PI * 2, segs || 16, true);
    hole.closePath();
    return hole;
  }

  // Merge an array of BufferGeometries into a single non-indexed BufferGeometry (r128 core)
  function mergeGeometries(geos) {
    var nonIndexed = [];
    var totalVerts = 0;
    var i, g, posAttr;

    for (i = 0; i < geos.length; i++) {
      g = geos[i].index ? geos[i].toNonIndexed() : geos[i];
      if (!g.attributes.normal) g.computeVertexNormals();
      posAttr = g.attributes.position;
      totalVerts += posAttr.count;
      nonIndexed.push(g);
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < nonIndexed.length; i++) {
      g = nonIndexed[i];
      positions.set(g.attributes.position.array, offset);
      normals.set(g.attributes.normal.array, offset);
      offset += g.attributes.position.array.length;
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    return merged;
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, useInstanceColor) {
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

  // Quarter-cutaway L-shaped slab (removes front-right quadrant world x > cutX, z > cutZ)
  // Shape coords: sx = world x, sy = -world z; after rotateX(-PI/2): extrude +z -> world +y
  function createCutawaySlabGeometry(size, height, cornerR, yBottom, opts) {
    opts = opts || {};
    var hw = size * 0.5;
    var hd = size * 0.5;
    var cr = Math.min(cornerR || 0.04, hw * 0.25);
    var cutX = opts.cutX !== undefined ? opts.cutX : 0;
    var cutZ = opts.cutZ !== undefined ? opts.cutZ : 0;
    var cutSy = -cutZ; // Shape Y coordinate of the Z cut plane
    var tsvNotches = !!opts.tsvNotches;
    var notchR = opts.notchR || R_ETCH;
    var wavyEdge = !!opts.wavyEdge;

    var shape = new THREE.Shape();

    if (tsvNotches) {
      // Exact CCW contour with 3 carved TSV notches along sx = 0 and sy = 0
      var P = TSV_PITCH;
      var R = notchR;
      shape.moveTo(0, -hd);
      shape.lineTo(0, -P - R);
      // 180-deg half-TSV notch at world (0, +P) -> shape (0, -P)
      sampleArc(shape, 0, -P, R, -Math.PI * 0.5, -Math.PI * 1.5, 14, false);
      shape.lineTo(0, -R);
      // 270-deg hero TSV notch at world (0, 0) -> shape (0, 0)
      sampleArc(shape, 0, 0, R, -Math.PI * 0.5, -Math.PI * 2.0, 20, false);
      shape.lineTo(P - R, 0);
      // 180-deg half-TSV notch at world (+P, 0) -> shape (+P, 0)
      sampleArc(shape, P, 0, R, Math.PI, 0, 14, false);
      shape.lineTo(hw, 0);
    } else if (wavyEdge) {
      // Capillary flow front along cutX and cutSy with subtle meniscus ripples
      var steps = 16;
      var s, f, wx, wy;
      shape.moveTo(cutX, -hd);
      for (s = 1; s <= steps; s++) {
        f = s / steps;
        wy = -hd + (cutSy - (-hd)) * f;
        wx = cutX + Math.sin(f * Math.PI * 4) * 0.010;
        shape.lineTo(wx, wy);
      }
      for (s = 1; s <= steps; s++) {
        f = s / steps;
        wx = cutX + (hw - cutX) * f;
        wy = cutSy - Math.sin(f * Math.PI * 4) * 0.010;
        shape.lineTo(wx, wy);
      }
    } else {
      shape.moveTo(cutX, -hd);
      shape.lineTo(cutX, cutSy);
      shape.lineTo(hw, cutSy);
    }

    // Remaining CCW outer perimeter with 3 rounded corners
    shape.lineTo(hw, hd - cr);
    sampleArc(shape, hw - cr, hd - cr, cr, 0, Math.PI * 0.5, 5, false);
    shape.lineTo(-hw + cr, hd);
    sampleArc(shape, -hw + cr, hd - cr, cr, Math.PI * 0.5, Math.PI, 5, false);
    shape.lineTo(-hw, -hd + cr);
    sampleArc(shape, -hw + cr, -hd + cr, cr, Math.PI, Math.PI * 1.5, 5, false);
    shape.lineTo(cutX, -hd);
    shape.closePath();

    // Optional circular interior holes (world x, z -> shape x, -z)
    if (opts.holes && opts.holes.length > 0) {
      for (var i = 0; i < opts.holes.length; i++) {
        var h = opts.holes[i];
        shape.holes.push(createCircularHolePath(h.x, -h.z, h.r, h.segs || 16));
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 6
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  // Watertight full or partial-arc hollow cylindrical sleeve (angles in shape XY, CCW)
  function createArcTubeGeometry(rOut, rIn, yBottom, height, aStart, aEnd, segs, wx, wz) {
    var span = aEnd - aStart;
    var shape = new THREE.Shape();
    var steps = segs || 20;

    if (span >= Math.PI * 1.999) {
      sampleArc(shape, 0, 0, rOut, 0, Math.PI * 2, steps, true);
      shape.closePath();
      shape.holes.push(createCircularHolePath(0, 0, rIn, steps));
    } else {
      sampleArc(shape, 0, 0, rOut, aStart, aEnd, steps, true);
      sampleArc(shape, 0, 0, rIn, aEnd, aStart, steps, false);
      shape.closePath();
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 4
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(wx || 0, yBottom, wz || 0);
    return geo;
  }

  // Watertight solid sector prism (used for 180-deg flat cross-sectioned Cu pillar)
  function createArcSolidGeometry(r, yBottom, height, aStart, aEnd, segs, wx, wz) {
    var shape = new THREE.Shape();
    shape.moveTo(0, 0);
    sampleArc(shape, 0, 0, r, aStart, aEnd, segs || 14, false);
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 4
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(wx || 0, yBottom, wz || 0);
    return geo;
  }

  // Standard chamfered/rounded square slab (used for TCB head tiers)
  function createChamferedBlockGeometry(w, h, d, chamfer, yBottom) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var c = Math.min(chamfer || 0.05, hw * 0.3, hd * 0.3);
    var shape = new THREE.Shape();
    shape.moveTo(-hw + c, -hd);
    shape.lineTo(hw - c, -hd);
    shape.lineTo(hw, -hd + c);
    shape.lineTo(hw, hd - c);
    shape.lineTo(hw - c, hd);
    shape.lineTo(-hw + c, hd);
    shape.lineTo(-hw, hd - c);
    shape.lineTo(-hw, -hd + c);
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false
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

  function makeCylMesh(rTop, rBot, h, segs, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  // Shared unit geometries for InstancedMesh arrays
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 14);
  var GEO_FINE_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);

  // Reflowed SnAg solder cap profile (LatheGeometry, y in [-0.044, +0.044], matches Ni & top UBM)
  var GEO_SOLDER_CAP = (function buildSolderCapGeo() {
    var pts = [
      new THREE.Vector2(0.000, -0.044),
      new THREE.Vector2(0.054, -0.044),
      new THREE.Vector2(0.060, -0.030),
      new THREE.Vector2(0.064, -0.012),
      new THREE.Vector2(0.065,  0.000),
      new THREE.Vector2(0.064,  0.014),
      new THREE.Vector2(0.060,  0.030),
      new THREE.Vector2(0.055,  0.044),
      new THREE.Vector2(0.000,  0.044)
    ];
    return new THREE.LatheGeometry(pts, 14);
  })();

  // ===========================================================================
  // 1. CARRIER: Glass Support Carrier + Laser-Release LTHC + Temporary Adhesive
  // Supports dynamic debonding separation via onExplode(t)
  // ===========================================================================
  function buildCarrier() {
    var group = new THREE.Group();
    group.name = 'Carrier_Temporary_Bonding';

    // --- 1A. Translucent Borosilicate Glass Carrier Wafer (y: -1.360..-1.120) ---
    var glassGeo = createCutawaySlabGeometry(CARRIER_SIZE, 0.240, 0.10, Y_CARRIER_BOT);
    var glassMesh = enableShadows(new THREE.Mesh(glassGeo, MAT.carrierGlass));
    glassMesh.renderOrder = 1;
    group.add(glassMesh);

    // Crisp opaque frosted edge frame bands around outer perimeter (clear silhouette on all backgrounds)
    var rimBars = [
      // Bottom & top perimeter bevel rails along -Z, -X, +Z (left half), +X (back half)
      { x: 0, y: Y_CARRIER_BOT + 0.010, z: -CARRIER_HALF + 0.014, sx: CARRIER_SIZE - 0.16, sy: 0.018, sz: 0.024 },
      { x: 0, y: Y_CARRIER_TOP - 0.010, z: -CARRIER_HALF + 0.014, sx: CARRIER_SIZE - 0.16, sy: 0.018, sz: 0.024 },
      { x: -CARRIER_HALF + 0.014, y: Y_CARRIER_BOT + 0.010, z: 0, sx: 0.024, sy: 0.018, sz: CARRIER_SIZE - 0.16 },
      { x: -CARRIER_HALF + 0.014, y: Y_CARRIER_TOP - 0.010, z: 0, sx: 0.024, sy: 0.018, sz: CARRIER_SIZE - 0.16 },
      { x: -CARRIER_HALF * 0.5, y: Y_CARRIER_BOT + 0.010, z: CARRIER_HALF - 0.014, sx: CARRIER_HALF - 0.10, sy: 0.018, sz: 0.024 },
      { x: -CARRIER_HALF * 0.5, y: Y_CARRIER_TOP - 0.010, z: CARRIER_HALF - 0.014, sx: CARRIER_HALF - 0.10, sy: 0.018, sz: 0.024 },
      { x: CARRIER_HALF - 0.014, y: Y_CARRIER_BOT + 0.010, z: -CARRIER_HALF * 0.5, sx: 0.024, sy: 0.018, sz: CARRIER_HALF - 0.10 },
      { x: CARRIER_HALF - 0.014, y: Y_CARRIER_TOP - 0.010, z: -CARRIER_HALF * 0.5, sx: 0.024, sy: 0.018, sz: CARRIER_HALF - 0.10 },
      // Vertical glass edge corner posts for structural definition
      { x: -CARRIER_HALF + 0.022, y: -1.240, z: -CARRIER_HALF + 0.022, sx: 0.024, sy: 0.220, sz: 0.024 },
      { x:  CARRIER_HALF - 0.022, y: -1.240, z: -CARRIER_HALF + 0.022, sx: 0.024, sy: 0.220, sz: 0.024 },
      { x: -CARRIER_HALF + 0.022, y: -1.240, z:  CARRIER_HALF - 0.022, sx: 0.024, sy: 0.220, sz: 0.024 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.carrierRim, rimBars));

    // Optical wafer alignment fiducials on exposed outer carrier ledge
    var fiducials = [
      { x: -1.35, y: Y_CARRIER_TOP + 0.002, z: -1.35, sx: 0.045, sy: 0.004, sz: 0.045 },
      { x:  1.35, y: Y_CARRIER_TOP + 0.002, z: -1.35, sx: 0.045, sy: 0.004, sz: 0.045 },
      { x: -1.35, y: Y_CARRIER_TOP + 0.002, z:  1.35, sx: 0.045, sy: 0.004, sz: 0.045 }
    ];
    group.add(buildInstanced(GEO_FINE_CYL, MAT.ubmGold, fiducials));

    // Laser-indexing tick marks along the exposed -X and -Z carrier handling margins
    var marginTicks = [];
    for (var ti = -5; ti <= 5; ti++) {
      marginTicks.push({ x: -1.36, y: Y_CARRIER_TOP + 0.0018, z: ti * 0.22, sx: 0.045, sy: 0.003, sz: 0.012 });
      marginTicks.push({ x: ti * 0.22, y: Y_CARRIER_TOP + 0.0018, z: -1.36, sx: 0.012, sy: 0.003, sz: 0.045 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.carrierRim, marginTicks));

    // --- 1B. Laser-Release (LTHC) Sacrificial Film (y: -1.116..-1.090) ---
    var lthcGroup = new THREE.Group();
    lthcGroup.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(2.66, Y_LTHC_TOP - Y_LTHC_BOT, 0.07, Y_LTHC_BOT),
      MAT.lthcFilm
    )));

    // Parallel laser-debond scan raster bands on top of LTHC film
    var scanStrips = [];
    for (var si = -5; si <= 5; si++) {
      var sz = si * 0.22;
      var lenX = sz > 0 ? 1.22 : 2.52;
      var cx = sz > 0 ? -0.65 : 0.0;
      scanStrips.push({ x: cx, y: Y_LTHC_TOP + 0.0012, z: sz, sx: lenX, sy: 0.0022, sz: 0.042 });
    }
    lthcGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.lthcTrack, scanStrips));
    group.add(lthcGroup);

    // --- 1C. Temporary Bonding Polymer Adhesive Layer (y: -1.085..-1.005) ---
    var adhGroup = new THREE.Group();
    var adhMesh = enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(2.60, Y_ADH_TOP - Y_ADH_BOT, 0.06, Y_ADH_BOT),
      MAT.tempAdhesive
    ));
    adhMesh.renderOrder = 2;
    adhGroup.add(adhMesh);

    // Subtle thermoplastic micro-release relief pattern on top of temporary adhesive
    var adhDots = [];
    for (var ax = -4; ax <= 4; ax++) {
      for (var az = -4; az <= 4; az++) {
        var px = ax * 0.28;
        var pz = az * 0.28;
        if (px > -0.05 && pz > -0.05) continue;
        adhDots.push({ x: px, y: Y_ADH_TOP + 0.002, z: pz, sx: 0.046, sy: 0.004, sz: 0.046 });
      }
    }
    adhGroup.add(buildInstanced(GEO_FINE_CYL, MAT.tempPattern, adhDots));
    group.add(adhGroup);

    // Smooth debonding split during explode: lifts LTHC and temporary adhesive off the glass carrier
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      lthcGroup.position.y = 0.16 * u;
      adhGroup.position.y = 0.34 * u;
    };

    return group;
  }

  // ===========================================================================
  // 2. ETCH: Quarter-Cutaway Silicon Die with 8 Bosch-Etched Deep TSV Bores
  // ===========================================================================
  function buildEtchSilicon() {
    var group = new THREE.Group();
    group.name = 'TSV_Deep_Etch_Silicon';

    // Interior 5 full 360-deg TSV hole definitions
    var innerHoles = [];
    var i;
    for (i = 0; i < TSV_SITES.length; i++) {
      if (TSV_SITES[i].kind === 'full') {
        innerHoles.push({ x: TSV_SITES[i].x, z: TSV_SITES[i].z, r: R_ETCH, segs: 20 });
      }
    }

    var slabOpts = { tsvNotches: true, notchR: R_ETCH, holes: innerHoles };

    // Multi-strata semiconductor wafer stack (all sharing exact quarter-cutaway & 8 TSV bores)
    // 1. Backside SiN / SiO2 passivation & CMP reveal film: [-0.990, -0.964]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.026, DIE_CORNER_R, -0.990, slabOpts),
      MAT.siBackOx
    )));
    // 2. Bulk crystalline silicon substrate: [-0.964, -0.286]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.678, DIE_CORNER_R, -0.964, slabOpts),
      MAT.siBulk
    )));
    // 3. FEOL active transistor / contact stratum: [-0.286, -0.268]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.018, DIE_CORNER_R, -0.286, slabOpts),
      MAT.siCutFace
    )));
    // 4. BEOL inter-metal dielectric (IMD) stratum: [-0.268, -0.244]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.024, DIE_CORNER_R, -0.268, slabOpts),
      MAT.siBeol
    )));
    // 5. Top passivation / etch hardmask stratum: [-0.244, -0.230]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.014, DIE_CORNER_R, -0.244, slabOpts),
      MAT.siPassivation
    )));

    // --- Bosch DRIE Etch Scalloping Ridges along the 3 Exposed Cutaway Bores ---
    var scallopGeos = [];
    var ringCount = 11;
    var ringH = 0.024;
    for (var r = 0; r < ringCount; r++) {
      var ry = -0.945 + (r / (ringCount - 1)) * 0.625;
      // Hero 270-deg bore at (0, 0)
      scallopGeos.push(createArcTubeGeometry(0.1478, 0.1446, ry, ringH, 0, Math.PI * 1.5, 18, 0, 0));
      // Half-sectioned 180-deg bore at (+0.62, 0)
      scallopGeos.push(createArcTubeGeometry(0.1478, 0.1446, ry, ringH, 0, Math.PI, 12, TSV_PITCH, 0));
      // Half-sectioned 180-deg bore at (0, +0.62)
      scallopGeos.push(createArcTubeGeometry(0.1478, 0.1446, ry, ringH, Math.PI * 0.5, Math.PI * 1.5, 12, 0, TSV_PITCH));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(scallopGeos), MAT.siScallop)));

    // --- Exposed BEOL Multi-Level Interconnect Micro-Bars on the Cutaway Walls ---
    var beolStrips = [];
    var beolYs = [-0.278, -0.262, -0.250];
    for (var bi = 0; bi < beolYs.length; bi++) {
      var by = beolYs[bi];
      // Along z = 0 cutaway face (segments between TSV bores)
      beolStrips.push({ x: 0.31, y: by, z: 0.0018, sx: 0.28, sy: 0.0045, sz: 0.003 });
      beolStrips.push({ x: 1.02, y: by, z: 0.0018, sx: 0.44, sy: 0.0045, sz: 0.003 });
      // Along x = 0 cutaway face (segments between TSV bores)
      beolStrips.push({ x: 0.0018, y: by, z: 0.31, sx: 0.003, sy: 0.0045, sz: 0.28 });
      beolStrips.push({ x: 0.0018, y: by, z: 1.02, sx: 0.003, sy: 0.0045, sz: 0.44 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, beolStrips));

    // --- Top Surface Perimeter Seal Ring & Copper RDL Routing Corridors ---
    // Kept strictly in clear corridors (x, z = +/-0.31, +/-0.93) away from TSV rims (r = 0.168)
    var rdlY = Y_ETCH_TOP + 0.0022;
    var rdlTraces = [
      // Outer die seal frame along intact edges
      { x: 0.0, y: rdlY, z: -DIE_HALF + 0.045, sx: DIE_SIZE - 0.10, sy: 0.004, sz: 0.024 },
      { x: -DIE_HALF + 0.045, y: rdlY, z: 0.0, sx: 0.024, sy: 0.004, sz: DIE_SIZE - 0.10 },
      { x: -DIE_HALF * 0.5, y: rdlY, z: DIE_HALF - 0.045, sx: DIE_HALF - 0.08, sy: 0.004, sz: 0.024 },
      { x: DIE_HALF - 0.045, y: rdlY, z: -DIE_HALF * 0.5, sx: 0.024, sy: 0.004, sz: DIE_HALF - 0.08 },
      // Horizontal RDL bus corridors along z = -0.93, -0.31, +0.31, +0.93
      { x: 0.0, y: rdlY, z: -0.93, sx: 2.30, sy: 0.0035, sz: 0.024 },
      { x: 0.0, y: rdlY, z: -0.31, sx: 2.30, sy: 0.0035, sz: 0.024 },
      { x: -0.62, y: rdlY, z: 0.31, sx: 1.06, sy: 0.0035, sz: 0.024 },
      { x: -0.62, y: rdlY, z: 0.93, sx: 1.06, sy: 0.0035, sz: 0.024 },
      // Vertical RDL bus corridors along x = -0.93, -0.31, +0.31, +0.93
      { x: -0.93, y: rdlY, z: 0.0, sx: 0.024, sy: 0.0035, sz: 2.30 },
      { x: -0.31, y: rdlY, z: 0.0, sx: 0.024, sy: 0.0035, sz: 2.30 },
      { x: 0.31, y: rdlY, z: -0.62, sx: 0.024, sy: 0.0035, sz: 1.06 },
      { x: 0.93, y: rdlY, z: -0.62, sx: 0.024, sy: 0.0035, sz: 1.06 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, rdlTraces));

    // Fine landing pads on RDL corridors directly beneath non-TSV micro-bumps
    var rdlPads = [];
    for (i = 0; i < UB_SITES.length; i++) {
      var u = UB_SITES[i];
      // Skip the 8 TSV centers (those receive Cu TSV nail-head pads directly)
      var isTsv = (Math.abs(u.x) < 0.01 || Math.abs(Math.abs(u.x) - TSV_PITCH) < 0.01) &&
                  (Math.abs(u.z) < 0.01 || Math.abs(Math.abs(u.z) - TSV_PITCH) < 0.01);
      if (isTsv) continue;
      rdlPads.push({ x: u.x, y: Y_ETCH_TOP + 0.004, z: u.z, sx: 0.072, sy: 0.006, sz: 0.072 });
    }
    group.add(buildInstanced(GEO_FINE_CYL, MAT.copperDark, rdlPads));

    return group;
  }

  // ===========================================================================
  // 3A. LINER PART 1: Outer Conformal SiO2 Dielectric Isolation Liner Sleeves
  // ===========================================================================
  function buildLinerSiO2() {
    var group = new THREE.Group();
    group.name = 'TSV_SiO2_Isolation_Liner';

    var bodyGeos = [];
    var flangeGeos = [];
    var sleeveBot = -0.986;
    var sleeveH = 0.756; // [-0.986, -0.230]
    var flangeBot = -0.229;
    var flangeH = 0.008; // [-0.229, -0.221]

    for (var i = 0; i < TSV_SITES.length; i++) {
      var s = TSV_SITES[i];
      var a0 = 0;
      var a1 = Math.PI * 2;
      var segs = 20;

      if (s.kind === 'hero270') {
        a0 = 0;
        a1 = Math.PI * 1.5;
        segs = 18;
      } else if (s.kind === 'halfZ') {
        a0 = 0;
        a1 = Math.PI;
        segs = 14;
      } else if (s.kind === 'halfX') {
        a0 = Math.PI * 0.5;
        a1 = Math.PI * 1.5;
        segs = 14;
      }

      bodyGeos.push(createArcTubeGeometry(R_SIO2_OUT, R_SIO2_IN, sleeveBot, sleeveH, a0, a1, segs, s.x, s.z));
      flangeGeos.push(createArcTubeGeometry(0.168, R_SIO2_IN, flangeBot, flangeH, a0, a1, segs, s.x, s.z));
    }

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(bodyGeos), MAT.sio2Liner)));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(flangeGeos), MAT.sio2Flange)));

    return group;
  }

  // ===========================================================================
  // 3B. LINER PART 2: Inner Ta/TaN Diffusion Barrier & Cu Seed Layer Sleeves
  // Stepped cutaway angles at hero & halfX vias reveal concentric layering
  // ===========================================================================
  function buildLinerBarrier() {
    var group = new THREE.Group();
    group.name = 'TSV_TaN_Barrier_Seed_Liner';

    var barrierGeos = [];
    var seedLipGeos = [];
    var barBot = -0.984;
    var barH = 0.761; // [-0.984, -0.223]
    var lipBot = -0.2225;
    var lipH = 0.0045; // [-0.2225, -0.218]

    for (var i = 0; i < TSV_SITES.length; i++) {
      var s = TSV_SITES[i];
      var a0 = 0;
      var a1 = Math.PI * 2;
      var segs = 20;

      if (s.kind === 'hero270') {
        // Telescopically stepped ~313-deg wrap past SiO2, leaving 47-deg front-right window
        a0 = -Math.PI * 0.12;
        a1 = Math.PI * 1.62;
        segs = 20;
      } else if (s.kind === 'halfZ') {
        // Flush 180-deg metallographic cross-section on +X cutaway wall
        a0 = 0;
        a1 = Math.PI;
        segs = 14;
      } else if (s.kind === 'halfX') {
        // Stepped 230-deg wrap protruding slightly from +Z cutaway wall
        a0 = Math.PI * 0.36;
        a1 = Math.PI * 1.64;
        segs = 16;
      }

      barrierGeos.push(createArcTubeGeometry(R_BAR_OUT, R_BAR_IN, barBot, barH, a0, a1, segs, s.x, s.z));
      seedLipGeos.push(createArcTubeGeometry(R_BAR_OUT - 0.001, R_BAR_IN + 0.001, lipBot, lipH, a0, a1, segs, s.x, s.z));
    }

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(barrierGeos), MAT.tanBarrier)));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(seedLipGeos), MAT.seedAccent)));

    return group;
  }

  // ===========================================================================
  // 4A. CU PART 1: Interior 5 Electroplated Copper TSV Pillars
  // ===========================================================================
  function buildCopperInterior() {
    var group = new THREE.Group();
    group.name = 'TSV_Copper_Pillars_Interior';

    var bodyItems = [];
    var topPadItems = [];
    var botTipItems = [];

    for (var i = 0; i < TSV_SITES.length; i++) {
      var s = TSV_SITES[i];
      if (s.kind !== 'full') continue;
      bodyItems.push({ x: s.x, y: -0.605, z: s.z, sx: R_CU, sy: 0.766, sz: R_CU });
      topPadItems.push({ x: s.x, y: -0.2175, z: s.z, sx: 0.114, sy: 0.009, sz: 0.114 });
      botTipItems.push({ x: s.x, y: -0.991, z: s.z, sx: 1, sy: 1, sz: 1 });
    }

    var tipGeo = new THREE.CylinderGeometry(R_CU, 0.082, 0.006, 16);
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.copper, bodyItems));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.copperBright, topPadItems));
    group.add(buildInstanced(tipGeo, MAT.copperBright, botTipItems));

    return group;
  }

  // ===========================================================================
  // 4B. CU PART 2: 3 Hero Front-Cutaway Electroplated Copper TSV Pillars
  // Includes full 360-deg center hero & left-wall pillars + 180-deg cleaved right-wall pillar
  // ===========================================================================
  function buildCopperHero() {
    var group = new THREE.Group();
    group.name = 'TSV_Copper_Pillars_Cutaway';

    var fullCylGeo = new THREE.CylinderGeometry(R_CU, R_CU, 0.766, 22);
    var topPadGeo = new THREE.CylinderGeometry(0.114, 0.114, 0.009, 22);
    var botTipGeo = new THREE.CylinderGeometry(R_CU, 0.082, 0.006, 22);
    var grainRingGeo = new THREE.CylinderGeometry(R_CU + 0.0008, R_CU + 0.0008, 0.012, 22);

    var ringItems = [];

    for (var i = 0; i < TSV_SITES.length; i++) {
      var s = TSV_SITES[i];
      if (s.kind === 'full') continue;

      if (s.kind === 'halfZ') {
        // True 180-deg flat metallographic cross-sectioned copper pillar at (+0.62, 0)
        var halfBody = enableShadows(new THREE.Mesh(
          createArcSolidGeometry(R_CU, -0.988, 0.766, 0, Math.PI, 16, s.x, s.z),
          MAT.copper
        ));
        var halfTop = enableShadows(new THREE.Mesh(
          createArcSolidGeometry(0.114, -0.222, 0.009, 0, Math.PI, 16, s.x, s.z),
          MAT.copperBright
        ));
        var halfBot = enableShadows(new THREE.Mesh(
          createArcSolidGeometry(0.088, -0.994, 0.006, 0, Math.PI, 16, s.x, s.z),
          MAT.copperBright
        ));
        // Subtle gleaming cleaved copper grain plane right on z = 0
        var cleavePlane = makeBoxMesh(R_CU * 1.92, 0.752, 0.002, MAT.copperBright, s.x, -0.605, s.z + 0.0012);
        group.add(halfBody);
        group.add(halfTop);
        group.add(halfBot);
        group.add(cleavePlane);
      } else {
        // Full 360-deg copper column at hero (0, 0) and left-wall (0, +0.62)
        var col = enableShadows(new THREE.Mesh(fullCylGeo, MAT.copper));
        col.position.set(s.x, -0.605, s.z);
        var pad = enableShadows(new THREE.Mesh(topPadGeo, MAT.copperBright));
        pad.position.set(s.x, -0.2175, s.z);
        var tip = enableShadows(new THREE.Mesh(botTipGeo, MAT.copperBright));
        tip.position.set(s.x, -0.991, s.z);
        group.add(col);
        group.add(pad);
        group.add(tip);

        // Subtle electroplating recrystallization rings along the gleaming copper column
        for (var k = 0; k < 5; k++) {
          ringItems.push({ x: s.x, y: -0.88 + k * 0.145, z: s.z });
        }
      }
    }

    if (ringItems.length > 0) {
      group.add(buildInstanced(grainRingGeo, MAT.copperBright, ringItems));
    }

    return group;
  }

  // ===========================================================================
  // 5. UBUMP: High-Density Micro-Bump Array (InstancedMesh)
  // 5-layer anatomy per bump: Bottom UBM + Cu Pillar + Ni Barrier + SnAg Cap + Top UBM
  // ===========================================================================
  function buildMicroBumps() {
    var group = new THREE.Group();
    group.name = 'Micro_Bump_Array';

    var botUbm = [];
    var cuPillars = [];
    var niDiscs = [];
    var solderCaps = [];
    var topUbm = [];

    for (var i = 0; i < UB_SITES.length; i++) {
      var u = UB_SITES[i];
      // Bottom UBM pad: [-0.210, -0.198]
      botUbm.push({ x: u.x, y: -0.204, z: u.z, sx: 0.068, sy: 0.012, sz: 0.068 });
      // Electroplated copper pillar: [-0.198, -0.076]
      cuPillars.push({ x: u.x, y: -0.137, z: u.z, sx: 0.054, sy: 0.122, sz: 0.054 });
      // Nickel diffusion barrier disc: [-0.076, -0.058]
      niDiscs.push({ x: u.x, y: -0.067, z: u.z, sx: 0.057, sy: 0.018, sz: 0.057 });
      // Reflowed SnAg solder dome cap: [-0.058, +0.030] (LatheGeometry centered at -0.014)
      solderCaps.push({ x: u.x, y: -0.014, z: u.z });
      // Top UBM landing pad: [+0.030, +0.040]
      topUbm.push({ x: u.x, y: 0.035, z: u.z, sx: 0.066, sy: 0.010, sz: 0.066 });
    }

    group.add(buildInstanced(GEO_UNIT_CYL, MAT.ubmGold, botUbm));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.copper, cuPillars));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.nickelBarrier, niDiscs));
    group.add(buildInstanced(GEO_SOLDER_CAP, MAT.solderCap, solderCaps));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.ubmGold, topUbm));

    return group;
  }

  // ===========================================================================
  // 6. UNDERFILL: Translucent Capillary Underfill Resin + Dispensing Needle
  // Real circular holes punched around all 33 interior micro-bumps (zero overlap)
  // ===========================================================================
  function buildUnderfill() {
    var group = new THREE.Group();
    group.name = 'Capillary_Underfill_Dispensing';

    // --- 6A. Translucent Underfill Slab with 33 Real Micro-Bump Clearances ---
    var ufHoles = [];
    for (var i = 0; i < UB_INTERIOR_SITES.length; i++) {
      ufHoles.push({
        x: UB_INTERIOR_SITES[i].x,
        z: UB_INTERIOR_SITES[i].z,
        r: 0.072, // Clears max micro-bump radius 0.068 by 0.004
        segs: 12
      });
    }

    // Recessed cutaway at x = -0.095, z = -0.095 leaves the 7 front-row bumps completely unobstructed
    var ufGeo = createCutawaySlabGeometry(2.54, 0.240, 0.05, -0.205, {
      cutX: -0.095,
      cutZ: -0.095,
      wavyEdge: true,
      holes: ufHoles
    });
    var ufMesh = enableShadows(new THREE.Mesh(ufGeo, MAT.underfillResin));
    ufMesh.renderOrder = 3;
    group.add(ufMesh);

    // --- 6B. Concave Capillary Edge Meniscus Fillet along -X Dispensing Side ---
    var filletShape = new THREE.Shape();
    // Cross-section in XY: flush against x = -1.272, curving down onto lower die edge
    filletShape.moveTo(-1.272, -0.205);
    filletShape.lineTo(-1.405, -0.205);
    filletShape.quadraticCurveTo(-1.315, -0.155, -1.292, -0.040);
    filletShape.quadraticCurveTo(-1.280, 0.015, -1.272, 0.035);
    filletShape.closePath();

    var filletGeo = new THREE.ExtrudeGeometry(filletShape, {
      depth: 2.42,
      bevelEnabled: false,
      curveSegments: 8
    });
    filletGeo.translate(0, 0, -1.21);
    var filletMesh = enableShadows(new THREE.Mesh(filletGeo, MAT.underfillBead));
    filletMesh.renderOrder = 4;
    group.add(filletMesh);

    // --- 6C. Precision Jetting / Dispensing Needle Sub-Assembly (on -X edge) ---
    var needleGrp = new THREE.Group();
    // Pivot right at the dispensing nozzle tip just outside the -X meniscus fillet
    var tipBaseX = -1.37;
    var tipBaseY = 0.04;
    var tipBaseZ = -0.32;
    needleGrp.position.set(tipBaseX, tipBaseY, tipBaseZ);
    // Tilt +28 deg around Z so local +Y leans outward toward -X (clear of hybrid dies & TCB)
    needleGrp.rotation.z = 0.488; // ~28 degrees

    // Flowing translucent resin droplet connecting nozzle tip down onto fillet
    var dropPts = [
      new THREE.Vector2(0.000, -0.105),
      new THREE.Vector2(0.032, -0.098),
      new THREE.Vector2(0.022, -0.065),
      new THREE.Vector2(0.016, -0.025),
      new THREE.Vector2(0.017,  0.002),
      new THREE.Vector2(0.000,  0.002)
    ];
    var dropMesh = enableShadows(new THREE.Mesh(new THREE.LatheGeometry(dropPts, 14), MAT.underfillBead));
    dropMesh.renderOrder = 5;
    needleGrp.add(dropMesh);

    // Precision stainless dispensing cannula (local y: 0.00..0.26)
    needleGrp.add(makeCylMesh(0.021, 0.017, 0.26, 14, MAT.needleSteel, 0, 0.13, 0));
    // Tapered stainless Luer-lock ferrule (local y: 0.26..0.33)
    needleGrp.add(makeCylMesh(0.056, 0.026, 0.07, 16, MAT.needleSteel, 0, 0.295, 0));
    // Anodized precision dispensing hub collar (local y: 0.33..0.41)
    needleGrp.add(makeCylMesh(0.078, 0.068, 0.08, 16, MAT.needleCollar, 0, 0.37, 0));
    // Knurled retention ring (local y: 0.41..0.435)
    needleGrp.add(makeCylMesh(0.088, 0.088, 0.025, 16, MAT.needleSteel, 0, 0.4225, 0));
    // Translucent polymer syringe cartridge barrel (local y: 0.435..0.815)
    var barrel = makeCylMesh(0.092, 0.092, 0.38, 18, MAT.needleBarrel, 0, 0.625, 0);
    barrel.renderOrder = 4;
    needleGrp.add(barrel);
    // Visible internal mint-jade underfill resin column inside barrel (local y: 0.445..0.725)
    var innerResin = makeCylMesh(0.074, 0.074, 0.28, 16, MAT.underfillBead, 0, 0.585, 0);
    innerResin.renderOrder = 3;
    needleGrp.add(innerResin);
    // Internal elastomeric plunger stopper (local y: 0.728..0.768)
    needleGrp.add(makeCylMesh(0.077, 0.077, 0.040, 16, MAT.tcbCollet, 0, 0.748, 0));
    // Top pneumatic adapter flange & bronze pressure fitting (local y: 0.815..0.895)
    needleGrp.add(makeCylMesh(0.102, 0.102, 0.036, 18, MAT.tcbHousing, 0, 0.833, 0));
    needleGrp.add(makeCylMesh(0.046, 0.046, 0.048, 14, MAT.tcbBushing, 0, 0.875, 0));

    group.add(needleGrp);

    // Subtle dispensing pullback motion when exploding
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      needleGrp.position.x = tipBaseX - 0.16 * u;
      needleGrp.position.y = tipBaseY + 0.08 * u;
    };

    return group;
  }

  // Helper: Build flush inlaid copper hybrid bonding pad array (40 main + 27 fine-pitch pads)
  function addHybridPadGrid(group, yMain, yFine) {
    var mainPads = [];
    var mainRings = [];
    var i;
    for (i = 0; i < UB_SITES.length; i++) {
      var u = UB_SITES[i];
      mainPads.push({ x: u.x, y: yMain, z: u.z, sx: 0.060, sy: 0.0036, sz: 0.060 });
      mainRings.push({ x: u.x, y: yMain - (yMain > 0.261 ? -0.0006 : 0.0006), z: u.z, sx: 0.069, sy: 0.0022, sz: 0.069 });
    }

    var finePads = [];
    var halfPitch = UB_PITCH * 0.5;
    for (var ix = -3; ix <= 2; ix++) {
      for (var iz = -3; iz <= 2; iz++) {
        var fx = ix * UB_PITCH + halfPitch;
        var fz = iz * UB_PITCH + halfPitch;
        if (fx > -0.05 && fz > -0.05) continue;
        finePads.push({ x: fx, y: yFine, z: fz, sx: 0.030, sy: 0.0032, sz: 0.030 });
      }
    }

    group.add(buildInstanced(GEO_FINE_CYL, MAT.tanBarrier, mainRings));
    group.add(buildInstanced(GEO_FINE_CYL, MAT.copperBright, mainPads));
    group.add(buildInstanced(GEO_FINE_CYL, MAT.copper, finePads));
  }

  // Helper: Internal vertical micro-TSV & BEOL copper cross-section strips on cutaway cliff faces
  function addHybridCutawayVias(group, yCenter, viaH, beolY) {
    var viaStrips = [];
    var coords = [0.0, 0.31, 0.62, 0.93];
    for (var i = 0; i < coords.length; i++) {
      var c = coords[i];
      // Exposed micro-vias along z = 0 cutaway face (x >= 0)
      viaStrips.push({ x: c, y: yCenter, z: 0.0018, sx: 0.026, sy: viaH, sz: 0.003 });
      // Exposed micro-vias along x = 0 cutaway face (z > 0)
      if (i > 0) {
        viaStrips.push({ x: 0.0018, y: yCenter, z: c, sx: 0.003, sy: viaH, sz: 0.026 });
      }
    }
    // Fine horizontal BEOL redistribution cross-section bars
    viaStrips.push({ x: 0.62, y: beolY, z: 0.0018, sx: 1.16, sy: 0.005, sz: 0.003 });
    viaStrips.push({ x: 0.0018, y: beolY, z: 0.62, sx: 0.003, sy: 0.005, sz: 1.16 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, viaStrips));
  }

  // ===========================================================================
  // 7A. HYBRID PART 1: Lower Flat Hybrid-Bonding Die (Cu-Cu Direct Bond Face UP)
  // ===========================================================================
  function buildHybridLower() {
    var group = new THREE.Group();
    group.name = 'Hybrid_Bonding_Lower_Die';

    // 1. Bottom micro-bump landing passivation film: [0.046, 0.062]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.016, DIE_CORNER_R, Y_HYB1_BOT),
      MAT.siBackOx
    )));
    // 2. Thinned silicon DRAM die body: [0.062, 0.232]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.170, DIE_CORNER_R, 0.062),
      MAT.hybridSiLower
    )));
    // 3. Top CMP-planarized SiO2/SiCN hybrid bonding dielectric plane: [0.232, 0.256]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.024, DIE_CORNER_R, 0.232),
      MAT.hybridDielectric
    )));

    // 4. Flush inlaid copper bonding pads on top plane (y = 0.2562..0.2600, ZERO bumps!)
    addHybridPadGrid(group, 0.2582, 0.2580);

    // 5. Cutaway wall vertical copper micro-via cross-sections linking bottom bumps to top Cu pads
    addHybridCutawayVias(group, 0.151, 0.178, 0.224);

    // 6. Subtle bottom micro-bump landing RDL strips visible when orbiting underneath
    var botRdl = [
      { x: 0.0, y: 0.0448, z: -0.62, sx: 2.10, sy: 0.0024, sz: 0.026 },
      { x: -0.62, y: 0.0448, z: 0.0, sx: 0.026, sy: 0.0024, sz: 2.10 },
      { x: 0.0, y: 0.0448, z: -0.93, sx: 2.10, sy: 0.0024, sz: 0.020 },
      { x: -0.93, y: 0.0448, z: 0.0, sx: 0.020, sy: 0.0024, sz: 2.10 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, botRdl));

    return group;
  }

  // ===========================================================================
  // 7B. HYBRID PART 2: Upper Flat Hybrid-Bonding Die (Cu-Cu Direct Bond Face DOWN)
  // Mates directly face-to-face with Lower Hybrid Die across a 0.0035 bumpless seam
  // ===========================================================================
  function buildHybridUpper() {
    var group = new THREE.Group();
    group.name = 'Hybrid_Bonding_Upper_Die';

    // 1. Bottom flush inlaid copper bonding pads (y = 0.2635..0.2671, exact mirror of Lower Die!)
    addHybridPadGrid(group, 0.2653, 0.2655);

    // 2. Bottom CMP-planarized SiO2/SiCN hybrid bonding dielectric plane: [0.2675, 0.2915]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.024, DIE_CORNER_R, 0.2675),
      MAT.hybridDielectric
    )));
    // 3. Thinned silicon DRAM die body: [0.2915, 0.466]
    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(DIE_SIZE, 0.1745, DIE_CORNER_R, 0.2915),
      MAT.hybridSiUpper
    )));

    // 4. Cutaway wall internal copper micro-vias ascending from hybrid bond pads
    addHybridCutawayVias(group, 0.376, 0.168, 0.304);

    // 5. Top Surface Architectural Micro-Relief (in the 3 intact quadrants: [0.466, 0.478])
    var topY = 0.4695;
    // Metallic perimeter seal ring along intact top outer edges
    var sealBars = [
      { x: 0.0, y: topY, z: -DIE_HALF + 0.048, sx: DIE_SIZE - 0.10, sy: 0.006, sz: 0.030 },
      { x: -DIE_HALF + 0.048, y: topY, z: 0.0, sx: 0.030, sy: 0.006, sz: DIE_SIZE - 0.10 },
      { x: -DIE_HALF * 0.5, y: topY, z: DIE_HALF - 0.048, sx: DIE_HALF - 0.08, sy: 0.006, sz: 0.030 },
      { x: DIE_HALF - 0.048, y: topY, z: -DIE_HALF * 0.5, sx: 0.030, sy: 0.006, sz: DIE_HALF - 0.08 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.nickelBarrier, sealBars));

    // DRAM memory bank array tiles cleanly placed inside the 3 intact quadrants
    var bankTiles = [];
    var bankSub = [];
    var quadCenters = [
      { cx: -0.64, cz: -0.64 },
      { cx:  0.64, cz: -0.64 },
      { cx: -0.64, cz:  0.64 }
    ];
    for (var qi = 0; qi < quadCenters.length; qi++) {
      var q = quadCenters[qi];
      bankTiles.push({ x: q.cx, y: topY, z: q.cz, sx: 0.96, sy: 0.006, sz: 0.96 });
      // 2x2 sub-bank arrays per quadrant
      for (var sx = -1; sx <= 1; sx += 2) {
        for (var sz = -1; sz <= 1; sz += 2) {
          bankSub.push({
            x: q.cx + sx * 0.23,
            y: topY + 0.0045,
            z: q.cz + sz * 0.23,
            sx: 0.36,
            sy: 0.004,
            sz: 0.36
          });
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dramBank, bankTiles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.siCutFace, bankSub));

    // Central cross copper TSV spine strips along intact top lanes
    var spineBars = [
      { x: -0.64, y: topY + 0.002, z: -0.055, sx: 1.08, sy: 0.005, sz: 0.055 },
      { x: -0.055, y: topY + 0.002, z: -0.64, sx: 0.055, sy: 0.005, sz: 1.08 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, spineBars));

    return group;
  }

  // ===========================================================================
  // 8. TCB: Thermo-Compression Bond Head (Ceramic Collet + Pulse Heater + Actuator)
  // Positioned directly above Upper Hybrid Die to apply downward heat & pressure
  // ===========================================================================
  function buildTcbHead() {
    var group = new THREE.Group();
    group.name = 'TCB_Thermo_Compression_Bond_Head';

    // --- 8A. Lower Thermal Contact & Pulse Heating Sub-Assembly ---
    // 1. Precision lapped SiC / ceramic vacuum collet platen: [0.490, 0.560]
    group.add(enableShadows(new THREE.Mesh(
      createChamferedBlockGeometry(1.94, 0.070, 1.94, 0.09, Y_TCB_BOT),
      MAT.tcbCollet
    )));

    // Underside vacuum chuck suction rings & radial vent grooves (visible from below when exploded)
    var vacDetails = [
      { x: 0, y: Y_TCB_BOT - 0.0018, z: -0.68, sx: 1.38, sy: 0.003, sz: 0.036 },
      { x: 0, y: Y_TCB_BOT - 0.0018, z:  0.68, sx: 1.38, sy: 0.003, sz: 0.036 },
      { x: -0.68, y: Y_TCB_BOT - 0.0018, z: 0, sx: 0.036, sy: 0.003, sz: 1.38 },
      { x:  0.68, y: Y_TCB_BOT - 0.0018, z: 0, sx: 0.036, sy: 0.003, sz: 1.38 },
      { x: 0, y: Y_TCB_BOT - 0.0018, z: -0.34, sx: 0.70, sy: 0.003, sz: 0.028 },
      { x: 0, y: Y_TCB_BOT - 0.0018, z:  0.34, sx: 0.70, sy: 0.003, sz: 0.028 },
      { x: -0.34, y: Y_TCB_BOT - 0.0018, z: 0, sx: 0.028, sy: 0.003, sz: 0.70 },
      { x:  0.34, y: Y_TCB_BOT - 0.0018, z: 0, sx: 0.028, sy: 0.003, sz: 0.70 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.tcbHousing, vacDetails));
    group.add(makeCylMesh(0.11, 0.11, 0.005, 16, MAT.tcbShaft, 0, Y_TCB_BOT - 0.0015, 0));

    // 2. Stepped metallic retention shoulder collar: [0.560, 0.585]
    group.add(enableShadows(new THREE.Mesh(
      createChamferedBlockGeometry(1.82, 0.025, 1.82, 0.08, 0.560),
      MAT.tcbHousing
    )));

    // 3. Heated Pulse-Thermode Core Block: [0.585, 0.790]
    group.add(enableShadows(new THREE.Mesh(
      createChamferedBlockGeometry(1.74, 0.205, 1.74, 0.08, 0.585),
      MAT.tcbHeater
    )));

    // Horizontal heat-distribution micro-fins wrapping all 4 flanks of the heater block
    var heaterFins = [];
    for (var fi = 0; fi < 5; fi++) {
      var fy = 0.612 + fi * 0.038;
      heaterFins.push({ x: 0, y: fy, z: -0.882, sx: 1.54, sy: 0.014, sz: 0.026 });
      heaterFins.push({ x: 0, y: fy, z:  0.882, sx: 1.54, sy: 0.014, sz: 0.026 });
      heaterFins.push({ x: -0.882, y: fy, z: 0, sx: 0.026, sy: 0.014, sz: 1.54 });
      heaterFins.push({ x:  0.882, y: fy, z: 0, sx: 0.026, sy: 0.014, sz: 1.54 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.tcbHeaterFin, heaterFins));

    // 4 Embedded Cylindrical Heater Cartridge Terminals on -X and +X flanks
    var cartRods = [];
    var cartInsulators = [];
    var cartCollars = [];
    var cartZs = [-0.36, 0.36];
    for (var cs = -1; cs <= 1; cs += 2) {
      for (var ci = 0; ci < cartZs.length; ci++) {
        var cz = cartZs[ci];
        cartRods.push({ x: cs * 0.935, y: 0.688, z: cz, sx: 0.042, sy: 0.14, sz: 0.042, rz: Math.PI * 0.5 });
        cartInsulators.push({ x: cs * 0.995, y: 0.688, z: cz, sx: 0.048, sy: 0.036, sz: 0.048, rz: Math.PI * 0.5 });
        cartCollars.push({ x: cs * 0.895, y: 0.688, z: cz, sx: 0.054, sy: 0.026, sz: 0.054, rz: Math.PI * 0.5 });
      }
    }
    group.add(buildInstanced(GEO_FINE_CYL, MAT.tcbHeaterFin, cartRods));
    group.add(buildInstanced(GEO_FINE_CYL, MAT.tcbCeramic, cartInsulators));
    group.add(buildInstanced(GEO_FINE_CYL, MAT.tcbBushing, cartCollars));

    // 2 Curved Thermocouple / Heater Power Leads routed up from +X and -X heater terminals
    for (var ls = -1; ls <= 1; ls += 2) {
      var leadCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ls * 1.01, 0.688, 0.36),
        new THREE.Vector3(ls * 1.11, 0.740, 0.36),
        new THREE.Vector3(ls * 1.10, 0.880, 0.30),
        new THREE.Vector3(ls * 0.88, 0.910, 0.24)
      ]);
      group.add(enableShadows(new THREE.Mesh(
        new THREE.TubeGeometry(leadCurve, 14, 0.015, 8, false),
        MAT.copperDark
      )));
    }

    // 4. Zirconia Ceramic Thermal Isolation Barrier Plate: [0.790, 0.880]
    group.add(enableShadows(new THREE.Mesh(
      createChamferedBlockGeometry(1.64, 0.090, 1.64, 0.08, 0.790),
      MAT.tcbCeramic
    )));

    // 5. Lower Gimbal Mounting Flange: [0.880, 0.935]
    group.add(enableShadows(new THREE.Mesh(
      createChamferedBlockGeometry(1.72, 0.055, 1.72, 0.10, 0.880),
      MAT.tcbHousing
    )));

    // 4 Hardened-Steel Vertical Guide Columns anchored on the lower mounting flange: [0.935, 1.240]
    var guideShafts = [];
    var guideCaps = [];
    var postCoords = [
      [-0.64, -0.64],
      [ 0.64, -0.64],
      [-0.64,  0.64],
      [ 0.64,  0.64]
    ];
    for (var pi = 0; pi < postCoords.length; pi++) {
      var px = postCoords[pi][0];
      var pz = postCoords[pi][1];
      guideShafts.push({ x: px, y: 1.088, z: pz, sx: 0.052, sy: 0.305, sz: 0.052 });
      guideCaps.push({ x: px, y: 1.246, z: pz, sx: 0.068, sy: 0.016, sz: 0.068 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.tcbShaft, guideShafts));
    group.add(buildInstanced(GEO_FINE_CYL, MAT.tcbHousing, guideCaps));

    // Central Piezo-Leveling / Load-Cell Cylinder resting on lower flange: [0.935, 1.115]
    group.add(makeCylMesh(0.46, 0.50, 0.180, 24, MAT.tcbHousing, 0, 1.025, 0));
    group.add(makeCylMesh(0.485, 0.485, 0.022, 24, MAT.tcbBushing, 0, 1.025, 0));

    // --- 8B. Upper Force-Actuator Yoke & Press Spindle (glides smoothly in onExplode) ---
    var actuatorGrp = new THREE.Group();

    // Upper machined actuator yoke plate: [1.115, 1.170]
    actuatorGrp.add(enableShadows(new THREE.Mesh(
      createChamferedBlockGeometry(1.56, 0.055, 1.56, 0.10, 1.115),
      MAT.tcbHousing
    )));

    // 4 Precision Bronze Linear Guide Bushings riding on the 4 steel guide shafts
    var bushings = [];
    for (pi = 0; pi < postCoords.length; pi++) {
      bushings.push({ x: postCoords[pi][0], y: 1.142, z: postCoords[pi][1], sx: 0.088, sy: 0.086, sz: 0.088 });
    }
    actuatorGrp.add(buildInstanced(GEO_UNIT_CYL, MAT.tcbBushing, bushings));

    // Stepped spindle housing boss & bronze force-sensor collar: [1.170, 1.238]
    actuatorGrp.add(makeCylMesh(0.32, 0.36, 0.050, 24, MAT.tcbHousing, 0, 1.195, 0));
    actuatorGrp.add(makeCylMesh(0.345, 0.345, 0.024, 24, MAT.tcbBushing, 0, 1.226, 0));

    // Main hardened-steel central press actuator piston spindle: [1.238, 1.360]
    actuatorGrp.add(makeCylMesh(0.22, 0.22, 0.112, 24, MAT.tcbShaft, 0, 1.294, 0));
    actuatorGrp.add(makeCylMesh(0.25, 0.25, 0.016, 24, MAT.tcbHousing, 0, 1.352, 0));

    group.add(actuatorGrp);

    // Subtle actuator stroke travel along the 4 guide shafts during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      actuatorGrp.position.y = 0.08 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Process Instances
  // Allowed IDs ONLY: 'etch', 'liner', 'cu', 'ubump', 'tcb', 'hybrid', 'underfill', 'carrier'
  // Every ex component satisfies |ex[i]| <= 3.0 with clean vertical & radial separation
  // ===========================================================================
  var parts = [];

  // 1. Temporary Bonding Carrier Wafer + Laser-Release LTHC + Adhesive
  parts.push({
    id: 'carrier',
    obj: buildCarrier(),
    ex: [0, -2.35, 0]
  });

  // 2. TSV Deep-Etch Silicon Cutaway Block (8 DRIE bores + Bosch scallops + BEOL/RDL)
  parts.push({
    id: 'etch',
    obj: buildEtchSilicon(),
    ex: [0, -1.60, 0]
  });

  // 3. Concentric TSV Liner & Barrier Sleeves (telescoping SiO2 outer + Ta/TaN inner)
  parts.push({
    id: 'liner',
    obj: buildLinerSiO2(),
    ex: [0, -0.68, 0]
  });
  parts.push({
    id: 'liner',
    obj: buildLinerBarrier(),
    ex: [0, -0.26, 0]
  });

  // 4. Electroplated Copper TSV Fill Pillars (interior 5 + hero front-cutaway 3)
  parts.push({
    id: 'cu',
    obj: buildCopperInterior(),
    ex: [0, 0.18, 0]
  });
  parts.push({
    id: 'cu',
    obj: buildCopperHero(),
    ex: [0, 0.32, 0]
  });

  // 5. Micro-Bump Array (40x InstancedMesh UBM + Cu Pillar + Ni + SnAg Solder Cap)
  parts.push({
    id: 'ubump',
    obj: buildMicroBumps(),
    ex: [0, 0.58, 0]
  });

  // 6. Translucent Capillary Underfill Resin + Edge Fillet + Dispensing Needle
  parts.push({
    id: 'underfill',
    obj: buildUnderfill(),
    ex: [-1.25, 0.98, 0]
  });

  // 7. Hybrid Bonding Paired Thin Dies (flat CMP SiO2 + direct Cu-Cu pads, bumpless)
  parts.push({
    id: 'hybrid',
    obj: buildHybridLower(),
    ex: [0, 1.26, 0]
  });
  parts.push({
    id: 'hybrid',
    obj: buildHybridUpper(),
    ex: [0, 1.86, 0]
  });

  // 8. Thermo-Compression Bonding (TCB) Head with Pulse Heater Block
  parts.push({
    id: 'tcb',
    obj: buildTcbHead(),
    ex: [0, 2.50, 0]
  });

  return parts;
};
