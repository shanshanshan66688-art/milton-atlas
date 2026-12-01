window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// NVIDIA GB200 Compute Tray Single GPU Direct-to-Chip Liquid Cooling Cold Plate
// Procedural 3D Exploded Model (Three.js r128 UMD, ~1.0 unit nominal plate width)
window.GEMINI_MODELS.coldplate = function (THREE) {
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
  // Tuned to read clearly against both light and dark viewer backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Electrolytic C11000 Copper Base & Skived Micro-Channel Fins
    copperBase: stdMat(0xd98754, 0.28, 0.76),
    copperLapped: stdMat(0xe59c6c, 0.20, 0.80),
    copperCavity: stdMat(0xc47244, 0.34, 0.72),
    copperFin: stdMat(0xe08f5b, 0.24, 0.78),
    copperFinWeb: stdMat(0xc97848, 0.30, 0.74),

    // Nickel-Plated CNC Top Cover & Jet-Impingement Manifold
    nickelCover: stdMat(0xbcc6d2, 0.26, 0.76),
    nickelBright: stdMat(0xd0d9e3, 0.20, 0.80),
    nickelRecess: stdMat(0x96a4b5, 0.34, 0.70),

    // Stainless Steel Retention Bracket & Spring-Loaded Fasteners
    steelBracket: stdMat(0xaab6c4, 0.30, 0.76),
    steelHardware: stdMat(0xc5cfd9, 0.22, 0.80),
    springWire: stdMat(0x8e9cab, 0.26, 0.78),

    // 90-Degree Low-Profile Swivel Coolant Fittings (Blue Inlet / Coral Outlet)
    fittingBody: stdMat(0xb6c2cf, 0.22, 0.80),
    brassFitting: stdMat(0xd6b064, 0.24, 0.80),
    inletAccent: stdMat(0x3a98d8, 0.32, 0.36),
    outletAccent: stdMat(0xd96548, 0.32, 0.36),

    // Molded Elastomer Face-Seal Gasket & Secondary O-Rings
    sealElastomer: stdMat(0x38a2b4, 0.46, 0.08),
    sealDark: stdMat(0x4c5d6f, 0.52, 0.08),

    // Engineered Indium-Graphite Thermal Interface Material (TIM) Layer
    timGraphite: stdMat(0x8997a6, 0.36, 0.56),
    timIndium: stdMat(0xb9c5d1, 0.26, 0.72),
    timFrame: stdMat(0xc6974e, 0.44, 0.14)
  };

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (1 unit ~= 100 mm, centered near origin)
  // ---------------------------------------------------------------------------
  var PLATE_W = 1.00;
  var PLATE_D = 0.94;
  var PLATE_R = 0.065;
  var PIN1_CHAMFER = 0.085;

  var CAV_W = 0.760;
  var CAV_D = 0.680;
  var CAV_R = 0.042;

  var GROOVE_IN_W = 0.799;
  var GROOVE_IN_D = 0.719;
  var GROOVE_OUT_W = 0.851;
  var GROOVE_OUT_D = 0.771;
  var SEAL_W = 0.825;
  var SEAL_D = 0.745;
  var SEAL_R = 0.0505;

  var CROWN_W = 0.770;
  var CROWN_D = 0.710;
  var CROWN_R = 0.044;

  var PORT_X = 0.210;
  var PORT_Z = -0.275;

  var BRACKET_EX = 0.512;
  var BRACKET_EZ = 0.482;

  // Vertical stack reference planes in closed (assembled) state
  var Y_TIM_BOT = -0.132;
  var Y_TIM_TOP = -0.118;
  var Y_BASE_STEP = -0.092;
  var Y_CAV_FLOOR = -0.044;
  var Y_FIN_BASE = -0.036;
  var Y_GROOVE_BOT = 0.012;
  var Y_FIN_TOP = 0.024;
  var Y_MATING = 0.032;
  var Y_FLANGE_TOP = 0.062;
  var Y_CROWN_TOP = 0.094;
  var Y_PORT_TOP = 0.104;

  // 14 Perimeter M3 lid screw locations (aligned between base and cover)
  var LID_SCREWS = [
    [-0.330, -0.432], [-0.110, -0.432], [0.110, -0.432], [0.330, -0.432],
    [-0.330,  0.432], [-0.110,  0.432], [0.110,  0.432], [0.330,  0.432],
    [-0.466, -0.240], [-0.466,  0.000], [-0.466, 0.240],
    [ 0.466, -0.240], [ 0.466,  0.000], [ 0.466, 0.240]
  ];

  // 4 Corner spring-loaded mounting screw centers (world X, Z)
  var MOUNT_CORNERS = [
    [-BRACKET_EX, -BRACKET_EZ],
    [ BRACKET_EX, -BRACKET_EZ],
    [ BRACKET_EX,  BRACKET_EZ],
    [-BRACKET_EX,  BRACKET_EZ]
  ];

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 core only)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Merge an array of BufferGeometries into a single non-indexed BufferGeometry
  // Preserves position & normal; disposes temporary intermediate clones
  function mergeGeometries(geos, disposeInputs) {
    var list = [];
    var totalVerts = 0;
    var i, src, g, pos, norm;

    for (i = 0; i < geos.length; i++) {
      src = geos[i];
      if (!src) continue;
      g = src.index ? src.toNonIndexed() : src.clone();
      if (!g.attributes.normal) {
        g.computeVertexNormals();
      }
      pos = g.attributes.position;
      if (pos && pos.count > 0) {
        list.push(g);
        totalVerts += pos.count;
      } else {
        g.dispose();
      }
      if (disposeInputs) {
        src.dispose();
      }
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < list.length; i++) {
      g = list[i];
      pos = g.attributes.position;
      norm = g.attributes.normal;
      positions.set(pos.array, offset * 3);
      normals.set(norm.array, offset * 3);
      offset += pos.count;
      g.dispose();
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.computeBoundingSphere();
    return merged;
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz }
  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required for Three.js r128 InstancedMesh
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

  // CCW rounded rectangle in shape XY
  // After rotateX(-PI/2): shape +Y -> world -Z, shape -Y -> world +Z
  // pin1Chamfer applies a 45-deg chamfer at shape (-hw, -hd) -> world (-hw, +hd)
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

  // CW circular hole path in shape XY
  function createCircleHolePath(cx, cy, r) {
    var path = new THREE.Path();
    path.absarc(cx, cy, r, 0, Math.PI * 2, true);
    return path;
  }

  // Horizontal extruded slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var pin1Chamfer = opts.pin1Chamfer || 0;
    var holes = opts.holes || null;
    var circleHoles = opts.circleHoles || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0
      ? Math.max(0.006, pin1Chamfer - (bevelEnabled ? bevelSize : 0))
      : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
    var i, hl;
    if (holes && holes.length > 0) {
      for (i = 0; i < holes.length; i++) {
        hl = holes[i];
        shape.holes.push(createRoundedHolePath(
          hl.cx,
          -hl.cz,
          hl.w + (bevelEnabled ? bevelSize * 2 : 0),
          hl.d + (bevelEnabled ? bevelSize * 2 : 0),
          hl.r || 0
        ));
      }
    }
    if (circleHoles && circleHoles.length > 0) {
      for (i = 0; i < circleHoles.length; i++) {
        hl = circleHoles[i];
        shape.holes.push(createCircleHolePath(
          hl.cx,
          -hl.cz,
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
      curveSegments: opts.curveSegments || 8
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Exact analytical horizontal rounded-rectangle O-ring loop (4 cylinders + 4 quarter tori)
  function createRoundedRectTubeGeometry(w, d, cornerR, tubeR, yCenter, radSegs, cornerSegs) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var R = Math.min(cornerR, hw * 0.48, hd * 0.48);
    var sx = w - 2 * R;
    var sz = d - 2 * R;
    var rSeg = radSegs || 12;
    var cSeg = cornerSegs || 8;
    var geos = [];
    var g;

    // Straight edges along X (front +Z and back -Z)
    if (sx > 0.0005) {
      g = new THREE.CylinderGeometry(tubeR, tubeR, sx, rSeg, 1, true);
      g.rotateZ(Math.PI * 0.5);
      g.translate(0, yCenter, hd);
      geos.push(g);

      g = new THREE.CylinderGeometry(tubeR, tubeR, sx, rSeg, 1, true);
      g.rotateZ(Math.PI * 0.5);
      g.translate(0, yCenter, -hd);
      geos.push(g);
    }

    // Straight edges along Z (right +X and left -X)
    if (sz > 0.0005) {
      g = new THREE.CylinderGeometry(tubeR, tubeR, sz, rSeg, 1, true);
      g.rotateX(Math.PI * 0.5);
      g.translate(hw, yCenter, 0);
      geos.push(g);

      g = new THREE.CylinderGeometry(tubeR, tubeR, sz, rSeg, 1, true);
      g.rotateX(Math.PI * 0.5);
      g.translate(-hw, yCenter, 0);
      geos.push(g);
    }

    // Four exact 90-degree corner arcs lying in the XZ plane
    var corners = [
      { cx:  hw - R, cz:  hd - R, rotY: 0 },
      { cx:  hw - R, cz: -hd + R, rotY: Math.PI * 0.5 },
      { cx: -hw + R, cz: -hd + R, rotY: Math.PI },
      { cx: -hw + R, cz:  hd - R, rotY: -Math.PI * 0.5 }
    ];
    for (var i = 0; i < 4; i++) {
      g = new THREE.TorusGeometry(R, tubeR, rSeg, cSeg, Math.PI * 0.5);
      g.rotateX(Math.PI * 0.5);
      g.rotateY(corners[i].rotY);
      g.translate(corners[i].cx, yCenter, corners[i].cz);
      geos.push(g);
    }

    return mergeGeometries(geos, true);
  }

  // Custom Curve subclass for precision ground-end helical compression spring
  function HelixCurve(radius, height, turns) {
    var c = new THREE.Curve();
    c.radius = radius; c.height = height; c.turns = turns;
    c.getPoint = HelixCurve_getPoint;
    return c;
  }
  var HelixCurve_getPoint = function (t, optionalTarget) {
    var target = optionalTarget || new THREE.Vector3();
    var angle = t * Math.PI * 2 * this.turns;
    var yNorm;
    if (t < 0.08) {
      var u0 = t / 0.08;
      yNorm = 0.04 * u0 * u0;
    } else if (t > 0.92) {
      var u1 = (1.0 - t) / 0.08;
      yNorm = 1.0 - 0.04 * u1 * u1;
    } else {
      yNorm = 0.04 + ((t - 0.08) / 0.84) * 0.92;
    }
    return target.set(
      Math.cos(angle) * this.radius,
      yNorm * this.height,
      Math.sin(angle) * this.radius
    );
  };

  function createHelixSpringGeometry(coilR, wireR, height, turns, tubularSegs, radialSegs) {
    var curve = new HelixCurve(coilR, height, turns);
    return new THREE.TubeGeometry(curve, tubularSegs || 60, wireR, radialSegs || 7, false);
  }

  // Helper to create a translated BoxGeometry for static merging
  function boxGeoAt(w, h, d, x, y, z) {
    var g = new THREE.BoxGeometry(w, h, d);
    g.translate(x || 0, y || 0, z || 0);
    return g;
  }

  // Helper to create a triangular-prism chevron arrow pointing along +/-Z or +/-X
  function createChevronGeometry(width, length, height, rotY, x, yBottom, z) {
    var hw = width * 0.5;
    var hl = length * 0.5;
    var s = new THREE.Shape();
    // Pointing along shape +Y (which maps to world -Z after rotateX(-PI/2))
    s.moveTo(0, hl);
    s.lineTo(hw, -hl);
    s.lineTo(hw * 0.45, -hl);
    s.lineTo(0, -hl * 0.05);
    s.lineTo(-hw * 0.45, -hl);
    s.lineTo(-hw, -hl);
    s.closePath();

    var g = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: false });
    g.rotateX(-Math.PI * 0.5);
    if (rotY) g.rotateY(rotY);
    g.translate(x || 0, yBottom || 0, z || 0);
    return g;
  }

  // Shared unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);

  // ===========================================================================
  // 1. TIM: Engineered Indium-Graphite Thermal Interface Layer (below base)
  // Patterned to match the NVIDIA B200 dual-die + 8x HBM3E package topography
  // ===========================================================================
  function buildTimLayer() {
    var group = new THREE.Group();
    group.name = 'Thermal_Interface_Layer';

    // 1. Kapton / Polyimide perimeter alignment frame with Pin-1 chamfer
    var frameGeo = createExtrudedSlabGeometry(0.700, 0.006, 0.580, 0.028, Y_TIM_TOP - 0.007, {
      pin1Chamfer: 0.048,
      holes: [{ cx: 0, cz: 0, w: 0.636, d: 0.516, r: 0.018 }],
      curveSegments: 6
    });
    group.add(enableShadows(new THREE.Mesh(frameGeo, MAT.timFrame)));

    // 2. Central graphite-metallic carrier foil spanning dual dies & HBM zone
    var carrierGeo = createExtrudedSlabGeometry(0.640, 0.006, 0.520, 0.018, Y_TIM_TOP - 0.0065, {
      curveSegments: 6
    });
    group.add(enableShadows(new THREE.Mesh(carrierGeo, MAT.timGraphite)));

    // 3. Twin Blackwell GPU Die raised Indium/PCM thermal contact pads
    var padGeos = [];
    for (var s = -1; s <= 1; s += 2) {
      var pGeo = createExtrudedSlabGeometry(0.198, 0.0135, 0.436, 0.014, Y_TIM_BOT, {
        bevelSize: 0.0025,
        bevelThickness: 0.002,
        curveSegments: 5
      });
      pGeo.translate(s * 0.118, 0, 0);
      padGeos.push(pGeo);
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(padGeos, true), MAT.timIndium)));

    // 4. Eight HBM3E stack Indium contact pads (4 left, 4 right) via InstancedMesh
    var hbmPadGeo = createExtrudedSlabGeometry(0.082, 0.0125, 0.092, 0.009, Y_TIM_BOT + 0.001, {
      bevelSize: 0.002,
      bevelThickness: 0.0018,
      curveSegments: 4
    });
    var hbmZs = [-0.168, -0.056, 0.056, 0.168];
    var hbmItems = [];
    for (var hs = -1; hs <= 1; hs += 2) {
      for (var hz = 0; hz < hbmZs.length; hz++) {
        hbmItems.push({ x: hs * 0.272, y: 0, z: hbmZs[hz] });
      }
    }
    group.add(buildInstanced(hbmPadGeo, MAT.timIndium, hbmItems));

    // 5. Fine embossed micro-channels on pad faces (anti-void thermal relief ribs)
    var ribItems = [];
    for (var ds = -1; ds <= 1; ds += 2) {
      var dcx = ds * 0.118;
      for (var rx = -3; rx <= 3; rx++) {
        // Top & underside longitudinal thermal channels
        ribItems.push({ x: dcx + rx * 0.025, y: Y_TIM_BOT - 0.0004, z: 0, sx: 0.007, sy: 0.0012, sz: 0.405 });
        ribItems.push({ x: dcx + rx * 0.025, y: Y_TIM_TOP - 0.0002, z: 0, sx: 0.007, sy: 0.0012, sz: 0.405 });
      }
    }
    for (var hhs = -1; hhs <= 1; hhs += 2) {
      for (var hhz = 0; hhz < hbmZs.length; hhz++) {
        ribItems.push({ x: hhs * 0.272, y: Y_TIM_BOT + 0.0005, z: hbmZs[hhz], sx: 0.058, sy: 0.0012, sz: 0.010 });
        ribItems.push({ x: hhs * 0.272, y: Y_TIM_TOP - 0.0002, z: hbmZs[hhz], sx: 0.058, sy: 0.0012, sz: 0.010 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.timGraphite, ribItems));

    return group;
  }

  // ===========================================================================
  // 2. BASE: CNC-Machined C11000 Copper Cold Plate Base
  // Stepped lapped contact foot, milled coolant cavity, O-ring gland groove,
  // central jet-impingement splitter ridge, and 14 tapped perimeter holes
  // ===========================================================================
  function buildCopperBase() {
    var group = new THREE.Group();
    group.name = 'Copper_Coldplate_Base';

    // 1. Bottom precision-lapped raised thermal contact pedestal ("cold head foot")
    var footGeos = [
      createExtrudedSlabGeometry(0.720, 0.026, 0.600, 0.032, Y_TIM_TOP, {
        bevelSize: 0.006,
        bevelThickness: 0.005,
        pin1Chamfer: 0.048,
        curveSegments: 7
      }),
      // Subtle mirror-lapped central contact pad face
      createExtrudedSlabGeometry(0.660, 0.002, 0.540, 0.022, Y_TIM_TOP - 0.0008, {
        curveSegments: 6
      })
    ];
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(footGeos, true), MAT.copperLapped)));

    // 2. Main CNC copper body: solid base floor + cavity wall + split O-ring groove rims
    var baseGeos = [];

    // Solid copper floor slab beneath coolant cavity: [-0.092, -0.044]
    baseGeos.push(createExtrudedSlabGeometry(PLATE_W, 0.048, PLATE_D, PLATE_R, Y_BASE_STEP, {
      bevelSize: 0.005,
      bevelThickness: 0.004,
      pin1Chamfer: PIN1_CHAMFER,
      curveSegments: 8
    }));

    // Lower milled cavity perimeter wall: [-0.044, +0.012]
    baseGeos.push(createExtrudedSlabGeometry(PLATE_W, 0.056, PLATE_D, PLATE_R, Y_CAV_FLOOR, {
      pin1Chamfer: PIN1_CHAMFER,
      holes: [{ cx: 0, cz: 0, w: CAV_W, d: CAV_D, r: CAV_R }],
      curveSegments: 8
    }));

    // Upper O-ring gland INNER retention lip: [+0.012, +0.032]
    baseGeos.push(createExtrudedSlabGeometry(GROOVE_IN_W, 0.020, GROOVE_IN_D, 0.045, Y_GROOVE_BOT, {
      holes: [{ cx: 0, cz: 0, w: CAV_W, d: CAV_D, r: CAV_R }],
      curveSegments: 8
    }));

    // Upper O-ring gland OUTER perimeter flange: [+0.012, +0.032]
    baseGeos.push(createExtrudedSlabGeometry(PLATE_W, 0.020, PLATE_D, PLATE_R, Y_GROOVE_BOT, {
      pin1Chamfer: PIN1_CHAMFER,
      holes: [{ cx: 0, cz: 0, w: GROOVE_OUT_W, d: GROOVE_OUT_D, r: 0.056 }],
      curveSegments: 8
    }));

    // Twin raised copper thermal plinths inside the cavity beneath the left/right fin cores
    // Leaves deep central jet-impingement trough + outer perimeter return collector galleries
    baseGeos.push(boxGeoAt(0.278, 0.008, 0.516, -0.176, Y_CAV_FLOOR + 0.004, 0));
    baseGeos.push(boxGeoAt(0.278, 0.008, 0.516,  0.176, Y_CAV_FLOOR + 0.004, 0));

    // Precision triangular-ridge copper flow splitter along X = 0 to split impinging jet left & right
    var ridgeShape = new THREE.Shape();
    ridgeShape.moveTo(-0.026, 0);
    ridgeShape.lineTo(0.026, 0);
    ridgeShape.lineTo(0.003, 0.018);
    ridgeShape.lineTo(-0.003, 0.018);
    ridgeShape.closePath();
    var ridgeGeo = new THREE.ExtrudeGeometry(ridgeShape, { depth: 0.510, bevelEnabled: false });
    ridgeGeo.translate(0, Y_CAV_FLOOR + 0.001, -0.255);
    baseGeos.push(ridgeGeo);

    // Tapered flow-guide ribs in the left & right outer return channels
    baseGeos.push(boxGeoAt(0.010, 0.012, 0.420, -0.348, Y_CAV_FLOOR + 0.006, 0.020));
    baseGeos.push(boxGeoAt(0.010, 0.012, 0.420,  0.348, Y_CAV_FLOOR + 0.006, 0.020));

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(baseGeos, true), MAT.copperBase)));

    // 3. Recessed darker-milled cavity floor, O-ring groove bottom, and side CNC relief flutes
    var cavityGeos = [];
    // Inner cavity floor liner
    cavityGeos.push(createExtrudedSlabGeometry(CAV_W - 0.004, 0.0025, CAV_D - 0.004, CAV_R - 0.002, Y_CAV_FLOOR - 0.0005, {
      curveSegments: 6
    }));
    // O-ring gland groove floor accent band
    cavityGeos.push(createExtrudedSlabGeometry(GROOVE_OUT_W - 0.002, 0.002, GROOVE_OUT_D - 0.002, 0.055, Y_GROOVE_BOT - 0.0005, {
      holes: [{ cx: 0, cz: 0, w: GROOVE_IN_W + 0.002, d: GROOVE_IN_D + 0.002, r: 0.046 }],
      curveSegments: 8
    }));
    // External CNC machined grip/lightening side grooves on all 4 vertical faces
    cavityGeos.push(boxGeoAt(0.006, 0.024, 0.460, -PLATE_W * 0.5 - 0.001, -0.028, 0));
    cavityGeos.push(boxGeoAt(0.006, 0.024, 0.460,  PLATE_W * 0.5 + 0.001, -0.028, 0));
    cavityGeos.push(boxGeoAt(0.480, 0.024, 0.006, 0, -0.028, -PLATE_D * 0.5 - 0.001));
    cavityGeos.push(boxGeoAt(0.480, 0.024, 0.006, 0, -0.028,  PLATE_D * 0.5 + 0.001));

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(cavityGeos, true), MAT.copperCavity)));

    // 4. 14 Tapped Perimeter M3 Lid Screw Holes (chamfered bright rings + dark bores)
    var holeRings = [];
    var holeBores = [];
    for (var i = 0; i < LID_SCREWS.length; i++) {
      var sx = LID_SCREWS[i][0];
      var sz = LID_SCREWS[i][1];
      holeRings.push({ x: sx, y: Y_MATING + 0.0004, z: sz, sx: 0.021, sy: 0.0014, sz: 0.021 });
      holeBores.push({ x: sx, y: Y_MATING + 0.0008, z: sz, sx: 0.013, sy: 0.0016, sz: 0.013 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.copperLapped, holeRings));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.sealDark, holeBores));

    // 5. Two Precision Stainless Alignment Dowel Pins (Poka-Yoke diagonal corners)
    var dowelItems = [
      { x: -0.450, y: Y_MATING + 0.006, z: -0.414, sx: 0.012, sy: 0.016, sz: 0.012 },
      { x:  0.450, y: Y_MATING + 0.006, z:  0.414, sx: 0.012, sy: 0.016, sz: 0.012 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelHardware, dowelItems));

    return group;
  }

  // ===========================================================================
  // 3. FINS: Dense Skived Copper Micro-Channel Fin Array (InstancedMesh)
  // Dual-die high-density GPU cores + 8 stepped HBM3E micro-fin clusters
  // ===========================================================================
  function buildMicroFins() {
    var group = new THREE.Group();
    group.name = 'Skived_Microchannel_Fins';

    var bankGroups = [];
    var hbmZs = [-0.184, -0.061, 0.061, 0.184];

    for (var side = -1; side <= 1; side += 2) {
      var bank = new THREE.Group();
      bank.name = side < 0 ? 'Fin_Bank_GPU0_Left' : 'Fin_Bank_GPU1_Right';

      var finItems = [];

      // Main Blackwell GPU Die high-density skived fin core: 64 razor-thin blades per die
      var gpuFinCount = 64;
      var gpuSpanZ = 0.496;
      var gpuLenX = 0.168;
      var gpuCx = side * 0.122; // Spans |x| in [0.038, 0.206]
      var gpuFinH = 0.056;
      var gpuFinY = Y_FIN_BASE + 0.004 + gpuFinH * 0.5;

      for (var i = 0; i < gpuFinCount; i++) {
        var fz = -gpuSpanZ * 0.5 + (i / (gpuFinCount - 1)) * gpuSpanZ;
        finItems.push({
          x: gpuCx,
          y: gpuFinY,
          z: fz,
          sx: gpuLenX,
          sy: gpuFinH,
          sz: 0.0030
        });
      }

      // Flanking 4x HBM3E stack micro-fin clusters: 11 blades per HBM stack (44 per side)
      var hbmFinCount = 11;
      var hbmClusterSpanZ = 0.092;
      var hbmLenX = 0.088;
      var hbmCx = side * 0.264; // Spans |x| in [0.220, 0.308]
      var hbmFinH = 0.048;      // Slightly stepped height marking HBM vs GPU core thermal zone
      var hbmFinY = Y_FIN_BASE + 0.004 + hbmFinH * 0.5;

      for (var h = 0; h < hbmZs.length; h++) {
        var cz = hbmZs[h];
        for (var j = 0; j < hbmFinCount; j++) {
          var hfz = cz - hbmClusterSpanZ * 0.5 + (j / (hbmFinCount - 1)) * hbmClusterSpanZ;
          finItems.push({
            x: hbmCx,
            y: hbmFinY,
            z: hfz,
            sx: hbmLenX,
            sy: hbmFinH,
            sz: 0.0032
          });
        }
      }

      // 108 densely packed micro-fins per bank -> 216 fins total via InstancedMesh
      bank.add(buildInstanced(GEO_UNIT_BOX, MAT.copperFin, finItems));

      // Skived copper carrier base web + end comb tie rails (anchors all fins into a solid insert)
      var webGeos = [
        // Wafer-thin brazed copper skived base sheet
        boxGeoAt(0.274, 0.0045, 0.508, side * 0.173, Y_FIN_BASE + 0.0022, 0),
        // Front & rear end-comb flow seal walls
        boxGeoAt(0.274, 0.012, 0.006, side * 0.173, Y_FIN_BASE + 0.008, -0.254),
        boxGeoAt(0.274, 0.012, 0.006, side * 0.173, Y_FIN_BASE + 0.008,  0.254),
        // Thin longitudinal header rib separating GPU core fins from HBM fins
        boxGeoAt(0.006, 0.014, 0.504, side * 0.213, Y_FIN_BASE + 0.009, 0)
      ];
      bank.add(enableShadows(new THREE.Mesh(mergeGeometries(webGeos, true), MAT.copperFinWeb)));

      group.add(bank);
      bankGroups.push({ obj: bank, dir: side });
    }

    // Subtle lateral split during explode to reveal the central jet-impingement channel
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var splitX = 0.028 * u;
      bankGroups[0].obj.position.x = bankGroups[0].dir * splitX;
      bankGroups[1].obj.position.x = bankGroups[1].dir * splitX;
    };

    return group;
  }

  // ===========================================================================
  // 4. SEAL: Molded Elastomer Perimeter O-Ring & Internal Plenum Spider-Gasket
  // ===========================================================================
  function buildSealGasket() {
    var group = new THREE.Group();
    group.name = 'Elastomer_O_Ring_Seal';

    var sealY = Y_GROOVE_BOT + 0.012; // y = 0.024 (seats cleanly in groove [0.012, 0.032])
    var geos = [];

    // 1. Primary perimeter racetrack O-ring matching base gland groove
    geos.push(createRoundedRectTubeGeometry(SEAL_W, SEAL_D, SEAL_R, 0.0115, sealY, 14, 8));

    // 2. Integrated internal jet-impingement hood divider gasket loop
    geos.push(createRoundedRectTubeGeometry(0.112, 0.510, 0.020, 0.0046, Y_FIN_TOP + 0.005, 10, 6));

    // 3. Two thin molded elastomer tie-bridges linking inner & outer seal into one piece
    geos.push(boxGeoAt(0.016, 0.0055, 0.125, 0, Y_FIN_TOP + 0.0045, -0.312));
    geos.push(boxGeoAt(0.016, 0.0055, 0.125, 0, Y_FIN_TOP + 0.0045,  0.312));

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(geos, true), MAT.sealElastomer)));

    // 4. Eight molded anti-drop retention locator nubs around perimeter O-ring
    var hw = SEAL_W * 0.5;
    var hd = SEAL_D * 0.5;
    var nubItems = [
      { x:  0.00, y: sealY, z: -hd - 0.011, sx: 0.032, sy: 0.012, sz: 0.014 },
      { x:  0.00, y: sealY, z:  hd + 0.011, sx: 0.032, sy: 0.012, sz: 0.014 },
      { x: -hw - 0.011, y: sealY, z:  0.00, sx: 0.014, sy: 0.012, sz: 0.032 },
      { x:  hw + 0.011, y: sealY, z:  0.00, sx: 0.014, sy: 0.012, sz: 0.032 },
      { x: -0.24, y: sealY, z: -hd - 0.010, sx: 0.020, sy: 0.011, sz: 0.012 },
      { x:  0.24, y: sealY, z: -hd - 0.010, sx: 0.020, sy: 0.011, sz: 0.012 },
      { x: -0.24, y: sealY, z:  hd + 0.010, sx: 0.020, sy: 0.011, sz: 0.012 },
      { x:  0.24, y: sealY, z:  hd + 0.010, sx: 0.020, sy: 0.011, sz: 0.012 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.sealElastomer, nubItems));

    return group;
  }

  // ===========================================================================
  // 5. COVER: CNC Nickel-Plated Top Cover & Integrated Jet-Impingement Manifold
  // ===========================================================================
  function buildTopCover() {
    var group = new THREE.Group();
    group.name = 'Nickel_Manifold_Top_Cover';

    // 1. Main stepped nickel-plated cover body (lower flange + upper raised crown)
    var coverGeos = [];

    // Lower perimeter clamping flange: [0.032, 0.062]
    coverGeos.push(createExtrudedSlabGeometry(PLATE_W, 0.030, PLATE_D, PLATE_R, Y_MATING, {
      bevelSize: 0.004,
      bevelThickness: 0.003,
      pin1Chamfer: PIN1_CHAMFER,
      curveSegments: 8
    }));

    // Upper central manifold crown (fits cleanly inside retention bracket window): [0.062, 0.094]
    coverGeos.push(createExtrudedSlabGeometry(CROWN_W, 0.032, CROWN_D, CROWN_R, Y_FLANGE_TOP, {
      bevelSize: 0.005,
      bevelThickness: 0.004,
      curveSegments: 8
    }));

    // Structural CNC top stiffener cross-ribs across left & right crown flanks
    for (var s = -1; s <= 1; s += 2) {
      coverGeos.push(boxGeoAt(0.180, 0.006, 0.016, s * 0.215, Y_CROWN_TOP + 0.003, -0.065));
      coverGeos.push(boxGeoAt(0.180, 0.006, 0.016, s * 0.215, Y_CROWN_TOP + 0.003,  0.075));
      coverGeos.push(boxGeoAt(0.180, 0.006, 0.016, s * 0.215, Y_CROWN_TOP + 0.003,  0.205));
    }

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(coverGeos, true), MAT.nickelCover)));

    // 2. Raised bright-machined flow-plenum sculpting + threaded port bosses + underside nozzle lips
    var brightGeos = [];

    // Central jet-impingement manifold spine along X = 0
    brightGeos.push(createExtrudedSlabGeometry(0.118, 0.009, 0.555, 0.026, Y_CROWN_TOP, {
      bevelSize: 0.003,
      bevelThickness: 0.0025,
      curveSegments: 6
    }));

    // Sculpted upper inlet distribution bridge from Inlet port (-0.21, -0.275) to central spine
    var inBridge = createExtrudedSlabGeometry(0.245, 0.0085, 0.088, 0.022, Y_CROWN_TOP, {
      bevelSize: 0.0025,
      bevelThickness: 0.002,
      curveSegments: 6
    });
    inBridge.rotateY(-0.24);
    inBridge.translate(-0.105, 0, -0.245);
    brightGeos.push(inBridge);

    // Sculpted outlet collector gallery bar along right-rear edge into Outlet port (+0.21, -0.275)
    var outGallery = createExtrudedSlabGeometry(0.066, 0.0075, 0.530, 0.020, Y_CROWN_TOP, {
      bevelSize: 0.002,
      bevelThickness: 0.0018,
      curveSegments: 6
    });
    outGallery.translate(0.322, 0, 0.010);
    brightGeos.push(outGallery);

    var outBridge = createExtrudedSlabGeometry(0.170, 0.008, 0.082, 0.020, Y_CROWN_TOP, {
      bevelSize: 0.002,
      bevelThickness: 0.0018,
      curveSegments: 6
    });
    outBridge.translate(0.265, 0, -0.268);
    brightGeos.push(outBridge);

    // Matching left-side return gallery manifold rib + front return bridge
    var leftGallery = createExtrudedSlabGeometry(0.056, 0.0065, 0.510, 0.018, Y_CROWN_TOP, {
      bevelSize: 0.002,
      bevelThickness: 0.0015,
      curveSegments: 6
    });
    leftGallery.translate(-0.326, 0, 0.020);
    brightGeos.push(leftGallery);

    var frontBridge = createExtrudedSlabGeometry(0.680, 0.0065, 0.056, 0.018, Y_CROWN_TOP, {
      bevelSize: 0.002,
      bevelThickness: 0.0015,
      curveSegments: 6
    });
    frontBridge.translate(0, 0, 0.292);
    brightGeos.push(frontBridge);

    // Two hollow machined port bosses (LatheGeometry with recessed threaded port sockets)
    var bossProfile = [
      new THREE.Vector2(0.066, 0.000),
      new THREE.Vector2(0.066, 0.008),
      new THREE.Vector2(0.060, 0.012),
      new THREE.Vector2(0.044, 0.012),
      new THREE.Vector2(0.036, 0.009),
      new THREE.Vector2(0.036, -0.012),
      new THREE.Vector2(0.001, -0.012)
    ];
    for (var ps = -1; ps <= 1; ps += 2) {
      var bGeo = new THREE.LatheGeometry(bossProfile, 24);
      bGeo.translate(ps * PORT_X, Y_CROWN_TOP - 0.002, PORT_Z);
      brightGeos.push(bGeo);
    }

    // Underside beveled jet-impingement nozzle lip walls flanking the central slot
    brightGeos.push(boxGeoAt(0.008, 0.007, 0.484, -0.024, Y_FIN_TOP + 0.0038, 0));
    brightGeos.push(boxGeoAt(0.008, 0.007, 0.484,  0.024, Y_FIN_TOP + 0.0038, 0));

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(brightGeos, true), MAT.nickelBright)));

    // 3. Underside Integrated Jet-Impingement Baffle Plate + Top Recessed Lightening Pockets
    var recessGeos = [];

    // Underside baffle plate [0.024, 0.032] with central jet slit & dual outer return slots
    recessGeos.push(createExtrudedSlabGeometry(0.744, 0.008, 0.664, 0.038, Y_FIN_TOP, {
      holes: [
        { cx:  0.000, cz: 0, w: 0.040, d: 0.470, r: 0.014 }, // Central jet impingement nozzle slit
        { cx: -0.336, cz: 0, w: 0.034, d: 0.500, r: 0.012 }, // Left outer return collector window
        { cx:  0.336, cz: 0, w: 0.034, d: 0.500, r: 0.012 }  // Right outer return collector window
      ],
      curveSegments: 6
    }));

    // Recessed CNC pocket accents on top crown left & right flanks
    for (var rs = -1; rs <= 1; rs += 2) {
      recessGeos.push(boxGeoAt(0.184, 0.0018, 0.380, rs * 0.205, Y_CROWN_TOP + 0.0004, 0.068));
    }

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(recessGeos, true), MAT.nickelRecess)));

    // 4. Semantic Color-Coded Directional Flow Chevrons on Top Manifold Crown
    // Blue inlet chevrons (entering at inlet & splitting left/right from central spine)
    var blueChevrons = [
      createChevronGeometry(0.042, 0.036, 0.0025, Math.PI, -PORT_X, Y_CROWN_TOP + 0.001, -0.155),
      createChevronGeometry(0.028, 0.024, 0.0022,  Math.PI * 0.5, -0.072, Y_CROWN_TOP + 0.0015, 0.005),
      createChevronGeometry(0.028, 0.024, 0.0022, -Math.PI * 0.5,  0.072, Y_CROWN_TOP + 0.0015, 0.005)
    ];
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(blueChevrons, true), MAT.inletAccent)));

    // Coral-red outlet chevron (pointing outward toward outlet fitting)
    var redChevrons = [
      createChevronGeometry(0.042, 0.036, 0.0025, 0, PORT_X, Y_CROWN_TOP + 0.001, -0.155)
    ];
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(redChevrons, true), MAT.outletAccent)));

    // 5. Fourteen Flush-Countersunk Stainless M3 Lid Screws + Recessed Hex/Torx Sockets
    var screwHeads = [];
    var screwSockets = [];
    for (var k = 0; k < LID_SCREWS.length; k++) {
      var lx = LID_SCREWS[k][0];
      var lz = LID_SCREWS[k][1];
      screwHeads.push({ x: lx, y: Y_FLANGE_TOP - 0.0005, z: lz, sx: 0.020, sy: 0.0032, sz: 0.020 });
      screwSockets.push({ x: lx, y: Y_FLANGE_TOP + 0.0010, z: lz, sx: 0.010, sy: 0.0014, sz: 0.010 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelHardware, screwHeads));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.sealDark, screwSockets));

    // Dark recessed threaded port bore cores for crisp depth inside the two port bosses
    var portBores = [
      { x: -PORT_X, y: Y_PORT_TOP - 0.007, z: PORT_Z, sx: 0.034, sy: 0.010, sz: 0.034 },
      { x:  PORT_X, y: Y_PORT_TOP - 0.007, z: PORT_Z, sx: 0.034, sy: 0.010, sz: 0.034 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.sealDark, portBores));

    return group;
  }

  // ===========================================================================
  // 6. BRACKET: Precision Stainless Retention Bracket + 4 Spring-Loaded Screws
  // Includes zero-allocation onExplode(t) spring decompression animation
  // ===========================================================================
  function buildRetentionBracket() {
    var group = new THREE.Group();
    group.name = 'Retention_Bracket_And_Spring_Screws';

    var Y_BRK_BOT = Y_FLANGE_TOP + 0.001; // 0.063 (sits cleanly atop cover flange)
    var BRK_H = 0.025;                    // top at 0.088
    var Y_BRK_TOP = Y_BRK_BOT + BRK_H;

    // 1. Custom C1-smooth gusseted stainless bolster frame with 4 diagonal corner ears
    var bw = 0.436;
    var bd = 0.402;
    var ex = BRACKET_EX;
    var ez = BRACKET_EZ;
    var earR = 0.066;
    var s45 = earR * Math.SQRT1_2;
    var iy = (ez - s45) - ((ex + s45) - bw);
    var ix = (ex - s45) - ((ez + s45) - bd);
    var f = 0.028;
    var f45 = f * Math.SQRT1_2;

    var brkShape = new THREE.Shape();
    brkShape.moveTo(-ix + f, -bd);
    brkShape.lineTo(ix - f, -bd);
    // Bottom-Right ear (+ex, -ez)
    brkShape.quadraticCurveTo(ix, -bd, ix + f45, -bd - f45);
    brkShape.lineTo(ex - s45, -ez - s45);
    brkShape.absarc(ex, -ez, earR, -Math.PI * 0.75, Math.PI * 0.25, false);
    brkShape.lineTo(bw + f45, -iy - f45);
    brkShape.quadraticCurveTo(bw, -iy, bw, -iy + f);
    // Right straight rail
    brkShape.lineTo(bw, iy - f);
    // Top-Right ear (+ex, +ez)
    brkShape.quadraticCurveTo(bw, iy, bw + f45, iy + f45);
    brkShape.lineTo(ex + s45, ez - s45);
    brkShape.absarc(ex, ez, earR, -Math.PI * 0.25, Math.PI * 0.75, false);
    brkShape.lineTo(ix + f45, bd + f45);
    brkShape.quadraticCurveTo(ix, bd, ix - f, bd);
    // Top straight rail
    brkShape.lineTo(-ix + f, bd);
    // Top-Left ear (-ex, +ez)
    brkShape.quadraticCurveTo(-ix, bd, -ix - f45, bd + f45);
    brkShape.lineTo(-ex + s45, ez + s45);
    brkShape.absarc(-ex, ez, earR, Math.PI * 0.25, Math.PI * 1.25, false);
    brkShape.lineTo(-bw - f45, iy + f45);
    brkShape.quadraticCurveTo(-bw, iy, -bw, iy - f);
    // Left straight rail
    brkShape.lineTo(-bw, -iy + f);
    // Bottom-Left ear (-ex, -ez)
    brkShape.quadraticCurveTo(-bw, -iy, -bw - f45, -iy - f45);
    brkShape.lineTo(-ex - s45, -ez + s45);
    brkShape.absarc(-ex, -ez, earR, Math.PI * 0.75, Math.PI * 1.75, false);
    brkShape.lineTo(-ix - f45, -bd - f45);
    brkShape.quadraticCurveTo(-ix, -bd, -ix + f, -bd);
    brkShape.closePath();

    // Central cutout window framing the cover's raised manifold crown
    brkShape.holes.push(createRoundedHolePath(0, 0, 0.796, 0.736, 0.048));
    // 4 circular mounting through-holes at corner ear centers
    for (var ci = 0; ci < 4; ci++) {
      brkShape.holes.push(createCircleHolePath(MOUNT_CORNERS[ci][0], -MOUNT_CORNERS[ci][1], 0.028));
    }

    var brkGeo = new THREE.ExtrudeGeometry(brkShape, {
      depth: BRK_H,
      bevelEnabled: false,
      curveSegments: 10
    });
    brkGeo.rotateX(-Math.PI * 0.5);
    brkGeo.translate(0, Y_BRK_BOT, 0);
    group.add(enableShadows(new THREE.Mesh(brkGeo, MAT.steelBracket)));

    // 2. Stamped top structural stiffening beads + 4 corner spring-seat collars + clamping pads
    var trimGeos = [];
    // Raised stiffening ribs along all 4 rails
    trimGeos.push(boxGeoAt(0.560, 0.006, 0.015,  0.000, Y_BRK_TOP + 0.003, -0.385));
    trimGeos.push(boxGeoAt(0.560, 0.006, 0.015,  0.000, Y_BRK_TOP + 0.003,  0.385));
    trimGeos.push(boxGeoAt(0.016, 0.006, 0.520, -0.417, Y_BRK_TOP + 0.003,  0.000));
    trimGeos.push(boxGeoAt(0.016, 0.006, 0.520,  0.417, Y_BRK_TOP + 0.003,  0.000));

    // 4 machined circular spring-seat collars on top of each ear
    var seatProfile = [
      new THREE.Vector2(0.056, 0.000),
      new THREE.Vector2(0.056, 0.006),
      new THREE.Vector2(0.051, 0.007),
      new THREE.Vector2(0.030, 0.007),
      new THREE.Vector2(0.028, 0.000)
    ];
    for (var si = 0; si < 4; si++) {
      var sg = new THREE.LatheGeometry(seatProfile, 20);
      sg.translate(MOUNT_CORNERS[si][0], Y_BRK_TOP, MOUNT_CORNERS[si][1]);
      trimGeos.push(sg);
    }

    // 4 underside thermal-load clamping pads transferring preload evenly onto cover flange
    trimGeos.push(boxGeoAt(0.180, 0.003, 0.024,  0.000, Y_BRK_BOT - 0.0005, -0.385));
    trimGeos.push(boxGeoAt(0.180, 0.003, 0.024,  0.000, Y_BRK_BOT - 0.0005,  0.385));
    trimGeos.push(boxGeoAt(0.024, 0.003, 0.180, -0.417, Y_BRK_BOT - 0.0005,  0.000));
    trimGeos.push(boxGeoAt(0.024, 0.003, 0.180,  0.417, Y_BRK_BOT - 0.0005,  0.000));

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(trimGeos, true), MAT.nickelBright)));

    // 3. Cross-tightening torque-sequence indicator dots (1-2-3-4) on diagonal gusset arms
    var dotItems = [];
    // Diagonal tightening order: 1 = Front-Left, 2 = Rear-Right, 3 = Rear-Left, 4 = Front-Right
    var seqCorners = [
      { cx: -0.448, cz:  0.418, count: 1, dx:  0.012, dz:  0.012 },
      { cx:  0.448, cz: -0.418, count: 2, dx:  0.012, dz:  0.012 },
      { cx: -0.448, cz: -0.418, count: 3, dx:  0.012, dz: -0.012 },
      { cx:  0.448, cz:  0.418, count: 4, dx:  0.012, dz: -0.012 }
    ];
    for (var qi = 0; qi < seqCorners.length; qi++) {
      var sc = seqCorners[qi];
      for (var d = 0; d < sc.count; d++) {
        var off = (d - (sc.count - 1) * 0.5);
        dotItems.push({
          x: sc.cx + off * sc.dx,
          y: Y_BRK_TOP + 0.0012,
          z: sc.cz + off * sc.dz,
          sx: 0.0048,
          sy: 0.0022,
          sz: 0.0048
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.brassFitting, dotItems));

    // 4. Four Captive Spring-Loaded Torx Shoulder Screws + True 3D Helical Compression Springs
    var Y_SPRING_BASE = Y_BRK_TOP + 0.006; // 0.094
    var SPRING_H = 0.062;

    // Shared helical spring geometry anchored at local y = 0
    var springGeo = createHelixSpringGeometry(0.036, 0.0066, SPRING_H, 5.5, 60, 7);

    // Shared machined shoulder screw geometry (local y = 0 sits at top of spring = 0.156)
    // Lower threaded shank extends down to local y = -0.224 (world y = -0.068)
    var screwProfile = [
      new THREE.Vector2(0.001, -0.224),
      new THREE.Vector2(0.015, -0.224),
      new THREE.Vector2(0.020, -0.219),
      // Fine M4 mounting threads
      new THREE.Vector2(0.020, -0.210),
      new THREE.Vector2(0.016, -0.207),
      new THREE.Vector2(0.020, -0.204),
      new THREE.Vector2(0.016, -0.201),
      new THREE.Vector2(0.020, -0.198),
      new THREE.Vector2(0.016, -0.195),
      new THREE.Vector2(0.020, -0.192),
      new THREE.Vector2(0.016, -0.189),
      new THREE.Vector2(0.020, -0.186),
      new THREE.Vector2(0.016, -0.183),
      new THREE.Vector2(0.020, -0.180),
      // Smooth captive guide shoulder passing through bracket ear & spring core
      new THREE.Vector2(0.023, -0.175),
      new THREE.Vector2(0.023, -0.002),
      // Wide preload spring-retainer flange washer
      new THREE.Vector2(0.048, -0.002),
      new THREE.Vector2(0.048,  0.007),
      new THREE.Vector2(0.038,  0.009),
      // Precision cylindrical cap screw head
      new THREE.Vector2(0.038,  0.022),
      new THREE.Vector2(0.034,  0.025),
      new THREE.Vector2(0.018,  0.025),
      new THREE.Vector2(0.016,  0.016),
      new THREE.Vector2(0.001,  0.016)
    ];
    var screwGeo = new THREE.LatheGeometry(screwProfile, 20);

    // Captive retaining E-clip washer beneath each bracket ear
    var clipGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.004, 14);
    var socketGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.003, 6);

    var springMeshes = [];
    var screwGroups = [];
    var SCREW_BASE_Y = Y_SPRING_BASE + SPRING_H; // 0.156

    for (var mi = 0; mi < 4; mi++) {
      var mx = MOUNT_CORNERS[mi][0];
      var mz = MOUNT_CORNERS[mi][1];

      // Helical compression spring seated on corner boss
      var spMesh = enableShadows(new THREE.Mesh(springGeo, MAT.springWire));
      spMesh.position.set(mx, Y_SPRING_BASE, mz);
      group.add(spMesh);
      springMeshes.push(spMesh);

      // Movable captive screw sub-assembly (head + shoulder + drive recess + e-clip)
      var scGrp = new THREE.Group();
      scGrp.position.set(mx, SCREW_BASE_Y, mz);

      scGrp.add(enableShadows(new THREE.Mesh(screwGeo, MAT.steelHardware)));

      var sock = enableShadows(new THREE.Mesh(socketGeo, MAT.sealDark));
      sock.position.set(0, 0.021, 0);
      scGrp.add(sock);

      var clip = enableShadows(new THREE.Mesh(clipGeo, MAT.brassFitting));
      clip.position.set(0, Y_BRK_BOT - 0.004 - SCREW_BASE_Y, 0);
      scGrp.add(clip);

      group.add(scGrp);
      screwGroups.push(scGrp);
    }

    // Zero-allocation spring decompression + screw lift animation during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var stretch = 1.0 + 0.24 * u;
      var liftY = SPRING_H * 0.24 * u;
      for (var i = 0; i < 4; i++) {
        springMeshes[i].scale.y = stretch;
        screwGroups[i].position.y = SCREW_BASE_Y + liftY;
      }
    };

    return group;
  }

  // ===========================================================================
  // 7 & 8. INLET / OUTLET: Low-Profile 90-Degree Swivel Quick-Disconnect Fittings
  // Shared factory producing matched cold-inlet (blue) & hot-outlet (coral) parts
  // ===========================================================================
  function buildCoolantFitting(isInlet) {
    var group = new THREE.Group();
    group.name = isInlet ? 'Coolant_Inlet_Fitting' : 'Coolant_Outlet_Fitting';
    group.position.set(isInlet ? -PORT_X : PORT_X, Y_PORT_TOP, PORT_Z);

    var accentMat = isInlet ? MAT.inletAccent : MAT.outletAccent;

    // 1. Lower G1/4-style threaded brass engagement stem + internal flow bore accent
    var threadProfile = [
      new THREE.Vector2(0.001, -0.016),
      new THREE.Vector2(0.028, -0.016),
      new THREE.Vector2(0.034, -0.013),
      new THREE.Vector2(0.030, -0.010),
      new THREE.Vector2(0.034, -0.007),
      new THREE.Vector2(0.030, -0.004),
      new THREE.Vector2(0.034, -0.001),
      new THREE.Vector2(0.034,  0.004),
      new THREE.Vector2(0.022,  0.004),
      new THREE.Vector2(0.022, -0.014),
      new THREE.Vector2(0.001, -0.014)
    ];
    var brassGeos = [new THREE.LatheGeometry(threadProfile, 20)];
    // Subtle internal brass check-valve sleeve visible inside the open barb tip
    var valveRing = new THREE.CylinderGeometry(0.0165, 0.0165, 0.018, 16, 1, true);
    valveRing.rotateX(Math.PI * 0.5);
    valveRing.translate(0, 0.072, -0.252);
    brassGeos.push(valveRing);
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(brassGeos, true), MAT.brassFitting)));

    // 2. Under-flange elastomer port face-seal O-ring
    var portOring = new THREE.TorusGeometry(0.041, 0.0052, 10, 22);
    portOring.rotateX(Math.PI * 0.5);
    portOring.translate(0, 0.003, 0);
    group.add(enableShadows(new THREE.Mesh(portOring, MAT.sealDark)));

    // 3. Main nickel-plated fitting body: Hex wrench nut + 90-deg elbow + stepped hollow barb
    var bodyGeos = [];

    // Hexagonal wrench nut base collar
    var hexNut = new THREE.CylinderGeometry(0.056, 0.056, 0.020, 6);
    hexNut.translate(0, 0.014, 0);
    bodyGeos.push(hexNut);

    // Machined flange washer directly below hex nut
    var baseWasher = new THREE.CylinderGeometry(0.050, 0.052, 0.005, 20);
    baseWasher.translate(0, 0.0045, 0);
    bodyGeos.push(baseWasher);

    // Vertical swivel neck above anodized collar
    var neck = new THREE.CylinderGeometry(0.026, 0.032, 0.010, 18);
    neck.translate(0, 0.036, 0);
    bodyGeos.push(neck);

    // Smooth 90-degree swept elbow bend: curves from (0, 0.038, 0) up/back to (0, 0.072, -0.034)
    var elbowBend = new THREE.TorusGeometry(0.034, 0.026, 14, 12, Math.PI * 0.5);
    elbowBend.rotateY(-Math.PI * 0.5);
    elbowBend.translate(0, 0.038, -0.034);
    bodyGeos.push(elbowBend);

    // Horizontal quick-disconnect collar + 3-stage serrated hose barb with hollow internal bore
    // Revolved around +Y, then rotated -90 deg around X so +Y maps to -Z
    var barbProfile = [
      new THREE.Vector2(0.026, 0.000),
      new THREE.Vector2(0.033, 0.006),
      new THREE.Vector2(0.033, 0.026),
      // Quick-disconnect gripping collar shoulder
      new THREE.Vector2(0.038, 0.030),
      new THREE.Vector2(0.038, 0.058),
      new THREE.Vector2(0.031, 0.064),
      new THREE.Vector2(0.025, 0.068),
      // Barb ridge 1
      new THREE.Vector2(0.025, 0.088),
      new THREE.Vector2(0.032, 0.092),
      new THREE.Vector2(0.024, 0.124),
      // Barb ridge 2
      new THREE.Vector2(0.024, 0.130),
      new THREE.Vector2(0.031, 0.134),
      new THREE.Vector2(0.023, 0.166),
      // Barb ridge 3
      new THREE.Vector2(0.023, 0.172),
      new THREE.Vector2(0.030, 0.176),
      new THREE.Vector2(0.022, 0.214),
      // Chamfered tip lip & hollow coolant flow bore
      new THREE.Vector2(0.022, 0.236),
      new THREE.Vector2(0.019, 0.242),
      new THREE.Vector2(0.017, 0.242),
      new THREE.Vector2(0.017, 0.180),
      new THREE.Vector2(0.001, 0.180)
    ];
    var barbGeo = new THREE.LatheGeometry(barbProfile, 22);
    barbGeo.rotateX(-Math.PI * 0.5);
    barbGeo.translate(0, 0.072, -0.034);
    bodyGeos.push(barbGeo);

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(bodyGeos, true), MAT.fittingBody)));

    // 4. Anodized Color-Coded Swivel ID Ring & Quick-Disconnect Sleeve Accent
    var accentGeos = [];
    // Vertical swivel base identification band
    var swivelBand = new THREE.CylinderGeometry(0.046, 0.046, 0.011, 22);
    swivelBand.translate(0, 0.0295, 0);
    accentGeos.push(swivelBand);

    // Horizontal quick-disconnect release ring band
    var qdBand = new THREE.CylinderGeometry(0.040, 0.040, 0.014, 22);
    qdBand.rotateX(Math.PI * 0.5);
    qdBand.translate(0, 0.072, -0.078);
    accentGeos.push(qdBand);

    group.add(enableShadows(new THREE.Mesh(mergeGeometries(accentGeos, true), accentMat)));

    return group;
  }

  // ===========================================================================
  // Assemble All 8 Independently Explodable Cold Plate Components
  // Allowed IDs ONLY: 'tim', 'base', 'fins', 'seal', 'cover', 'bracket', 'inlet', 'outlet'
  // ===========================================================================
  var parts = [
    {
      id: 'tim',
      obj: buildTimLayer(),
      ex: [0, -0.52, 0]
    },
    {
      id: 'base',
      obj: buildCopperBase(),
      ex: [0, -0.28, 0]
    },
    {
      id: 'fins',
      obj: buildMicroFins(),
      ex: [0, -0.04, 0]
    },
    {
      id: 'seal',
      obj: buildSealGasket(),
      ex: [0, 0.12, 0]
    },
    {
      id: 'cover',
      obj: buildTopCover(),
      ex: [0, 0.28, 0]
    },
    {
      id: 'bracket',
      obj: buildRetentionBracket(),
      ex: [0, 0.54, 0]
    },
    {
      id: 'inlet',
      obj: buildCoolantFitting(true),
      ex: [-0.16, 0.74, -0.14]
    },
    {
      id: 'outlet',
      obj: buildCoolantFitting(false),
      ex: [0.16, 0.74, -0.14]
    }
  ];

  return parts;
};
