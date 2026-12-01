window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Extreme Ultraviolet (EUV) Lithography Scanner - Generic Cutaway 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.euv = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during build to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();
  var _vA = new THREE.Vector3();
  var _vB = new THREE.Vector3();
  var _vDir = new THREE.Vector3();
  var _vUp = new THREE.Vector3(0, 1, 0);

  // ---------------------------------------------------------------------------
  // Master Parametric Spatial Constants
  // Assembled overall bounds: X [-1.92, +1.92] (3.84), Y [-1.30, +1.28] (2.58),
  // Z [-1.14, +1.08] (2.22) -> strictly within 4x4x4 and centered near (0,0,0).
  // ---------------------------------------------------------------------------
  var CORE_Z = 0.28;   // Z-center of main vacuum core, source, and handlers
  var OPT_X = -0.15;   // X-center of Projection Optics Barrel & Expose Chuck
  var MEAS_X = 0.36;   // X-center of Measure Wafer Chuck & Alignment Sensors

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Brand-neutral cleanroom & precision engineering finish, legible on light/dark bg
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
    // Structural Stainless, Titanium, Invar & Cleanroom Cabinetry
    steelHull: stdMat(0xb8c3ce, 0.30, 0.78),
    steelLight: stdMat(0xcbd5df, 0.24, 0.82),
    steelMid: stdMat(0x98a5b4, 0.36, 0.74),
    steelDark: stdMat(0x6b7887, 0.42, 0.66),
    titanium: stdMat(0xa2a8b2, 0.28, 0.80),
    invar: stdMat(0x8c99aa, 0.32, 0.72),
    granite: stdMat(0x616c7a, 0.56, 0.14),
    ceramic: stdMat(0xdce2e9, 0.34, 0.10),
    cabinetShell: stdMat(0xd2d9e1, 0.42, 0.22),
    cabinetTrim: stdMat(0x8795a6, 0.44, 0.46),
    chassisSlate: stdMat(0x607286, 0.38, 0.52),
    rubberBellow: stdMat(0x4e5865, 0.68, 0.12),

    // Optics, Silicon, Photomask & Precision Conductors
    copper: stdMat(0xd48450, 0.26, 0.84),
    copperDark: stdMat(0xb36d42, 0.34, 0.76),
    brass: stdMat(0xd4af5a, 0.25, 0.82),
    mirrorBragg: stdMat(0x8cbce0, 0.12, 0.90),
    mirrorRim: stdMat(0x739cb9, 0.22, 0.84),
    siliconWafer: stdMat(0x5f82ab, 0.16, 0.76),
    siliconDie: stdMat(0x789cc4, 0.20, 0.72),
    reticleQuartz: stdMat(0x526985, 0.18, 0.68),
    reticleChrome: stdMat(0xd2a85c, 0.22, 0.86),

    // Utility & Functional Accents
    coolPipe: stdMat(0x52a0be, 0.30, 0.62),
    warmPipe: stdMat(0xcb7c5c, 0.32, 0.62),
    h2Tank: stdMat(0xcdb672, 0.34, 0.58),
    laserAccent: stdMat(0xdc9d46, 0.34, 0.48),
    magnetA: stdMat(0x788ba0, 0.30, 0.74),
    magnetB: stdMat(0xa8b7c7, 0.30, 0.74),

    // Emissive Indicators & Plasma Source Core
    ledGreen: stdMat(0x54cf8e, 0.28, 0.14, { emissive: 0x1d7042, emissiveIntensity: 0.55 }),
    ledCyan: stdMat(0x58c8ec, 0.26, 0.14, { emissive: 0x1d6c88, emissiveIntensity: 0.55 }),
    ledAmber: stdMat(0xecae4c, 0.28, 0.14, { emissive: 0x845214, emissiveIntensity: 0.55 }),
    plasmaGlow: stdMat(0xbcecff, 0.10, 0.05, { emissive: 0x62d2ff, emissiveIntensity: 1.15 }),

    // Translucent Glass, FOUP Shells & Optical Beam Guides (MeshStandardMaterial ONLY)
    viewportGlass: stdMat(0xcde5f6, 0.10, 0.15, {
      transparent: true, opacity: 0.20, depthWrite: false, side: THREE.DoubleSide
    }),
    foupShell: stdMat(0xbad2e2, 0.22, 0.18, {
      transparent: true, opacity: 0.34, depthWrite: false
    }),
    euvBeam: stdMat(0x72daff, 0.14, 0.10, {
      emissive: 0x3ebcf7, emissiveIntensity: 0.75,
      transparent: true, opacity: 0.30, depthWrite: false, side: THREE.DoubleSide
    }),
    laserBeam: stdMat(0xffb860, 0.16, 0.10, {
      emissive: 0xea7e28, emissiveIntensity: 0.85,
      transparent: true, opacity: 0.46, depthWrite: false
    }),
    alignBeam: stdMat(0x60eba8, 0.16, 0.10, {
      emissive: 0x30c67c, emissiveIntensity: 0.72,
      transparent: true, opacity: 0.42, depthWrite: false
    })
  };

  // ---------------------------------------------------------------------------
  // Shared Unit Geometries for InstancedMesh (kept lean for < 100k total tris)
  // ---------------------------------------------------------------------------
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_HEX = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_DISC16 = new THREE.CylinderGeometry(1, 1, 1, 16);
  var GEO_SPHERE8 = new THREE.SphereGeometry(1, 8, 6);

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Assembly Helpers (Three.js r128 Core Only)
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
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs || 16), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  // Build an InstancedMesh from [{ x, y, z, sx, sy, sz, rx, ry, rz, color }, ...]
  function buildInstanced(geo, mat, items, useInstanceColor) {
    var count = items ? items.length : 0;
    if (count === 0) return new THREE.Group();
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required in Three.js r128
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

  // CCW rounded rectangle in XY plane
  function createRoundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);
    var s = new THREE.Shape();
    s.moveTo(-hw + rr, -hh);
    s.lineTo(hw - rr, -hh);
    if (rr > 0) s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    s.lineTo(hw, hh - rr);
    if (rr > 0) s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh);
    if (rr > 0) s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    s.lineTo(-hw, -hh + rr);
    if (rr > 0) s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    s.closePath();
    return s;
  }

  // CW rounded rectangular hole path in XY plane
  function createRoundedHolePath(cx, cy, w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);
    var p = new THREE.Path();
    p.moveTo(cx - hw + rr, cy + hh);
    p.lineTo(cx + hw - rr, cy + hh);
    if (rr > 0) p.quadraticCurveTo(cx + hw, cy + hh, cx + hw, cy + hh - rr);
    p.lineTo(cx + hw, cy - hh + rr);
    if (rr > 0) p.quadraticCurveTo(cx + hw, cy - hh, cx + hw - rr, cy - hh);
    p.lineTo(cx - hw + rr, cy - hh);
    if (rr > 0) p.quadraticCurveTo(cx - hw, cy - hh, cx - hw, cy - hh + rr);
    p.lineTo(cx - hw, cy + hh - rr);
    if (rr > 0) p.quadraticCurveTo(cx - hw, cy + hh, cx - hw + rr, cy + hh);
    p.closePath();
    return p;
  }

  // CW circular hole path in XY plane
  function createCircleHolePath(cx, cy, r) {
    var p = new THREE.Path();
    p.absarc(cx, cy, r, 0, Math.PI * 2, true);
    return p;
  }

  // Extruded horizontal slab in XZ spanning Y in [yBottom, yBottom + h]
  function createHorizontalSlabGeo(w, h, d, r, yBottom, holes, curveSegs) {
    var shape = createRoundedRectShape(w, d, r || 0);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        if (hl.circle) {
          shape.holes.push(createCircleHolePath(hl.cx, -hl.cz, hl.r));
        } else {
          shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hl.w, hl.d, hl.r || 0));
        }
      }
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: curveSegs || 8
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  // Thick-walled cylindrical shell (full ring or cutaway C-arc) centered at origin
  // axis = 'y' (vertical, gap centered at +Z when gapAngle > 0)
  // axis = 'x' (horizontal along X, gap centered at angle gapCenterRad in XY before rotateY(+PI/2))
  function createCutawayBarrelGeo(outerR, innerR, length, axis, startA, endA, segs) {
    var shape = new THREE.Shape();
    var full = (endA - startA) >= Math.PI * 1.999;
    if (full) {
      shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
      shape.holes.push(createCircleHolePath(0, 0, innerR));
    } else {
      shape.absarc(0, 0, outerR, startA, endA, false);
      shape.lineTo(Math.cos(endA) * innerR, Math.sin(endA) * innerR);
      shape.absarc(0, 0, innerR, endA, startA, true);
      shape.closePath();
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: length,
      bevelEnabled: false,
      curveSegments: segs || 22
    });
    geo.translate(0, 0, -length * 0.5);
    if (axis === 'y') {
      geo.rotateX(-Math.PI * 0.5);
    } else if (axis === 'x') {
      geo.rotateY(Math.PI * 0.5);
    }
    return geo;
  }

  // Smooth pipe from an array of [x, y, z] waypoints via CatmullRomCurve3
  function makePipe(pts, radius, mat, tubularSegs, radialSegs) {
    var vPts = [];
    for (var i = 0; i < pts.length; i++) {
      vPts.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(vPts, false, 'catmullrom', 0.22);
    var geo = new THREE.TubeGeometry(curve, tubularSegs || 18, radius, radialSegs || 8, false);
    return enableShadows(new THREE.Mesh(geo, mat));
  }

  // Tapered beam / strut connecting point A to point B
  function makeBeamSegment(a, b, rA, rB, mat, segs) {
    _vA.set(a[0], a[1], a[2]);
    _vB.set(b[0], b[1], b[2]);
    _vDir.subVectors(_vB, _vA);
    var len = _vDir.length();
    if (len < 1e-5) return new THREE.Group();
    var geo = new THREE.CylinderGeometry(rB, rA, len, segs || 12, 1, false);
    var m = new THREE.Mesh(geo, mat);
    m.position.copy(_vA).addScaledVector(_vDir, 0.5);
    _vDir.normalize();
    m.quaternion.setFromUnitVectors(_vUp, _vDir);
    return m;
  }

  // Precision curved optical mirror substrate + reflective Bragg face (LatheGeometry)
  // Local +Y is the optical reflective surface normal; sag > 0 = concave, sag < 0 = convex
  function buildOpticalMirror(radius, thickness, sag, innerHoleR, segs) {
    var grp = new THREE.Group();
    var rIn = innerHoleR || 0;
    var nProf = 7;
    var pts = [];
    var i, t, r, yFace;

    // 1. Ceramic/Zerodur mirror substrate body (outward normals verified: bot -> outer -> top -> inner)
    pts.push(new THREE.Vector2(rIn, -thickness * 0.5));
    pts.push(new THREE.Vector2(radius, -thickness * 0.5));
    pts.push(new THREE.Vector2(radius, thickness * 0.5));
    for (i = 0; i <= nProf; i++) {
      t = i / nProf;
      r = radius + (rIn - radius) * t;
      var rn = r / radius;
      yFace = thickness * 0.5 - sag * (1 - rn * rn);
      pts.push(new THREE.Vector2(r, yFace));
    }
    if (rIn > 0) {
      pts.push(new THREE.Vector2(rIn, -thickness * 0.5));
    }
    var bodyGeo = new THREE.LatheGeometry(pts, segs || 22);
    grp.add(enableShadows(new THREE.Mesh(bodyGeo, MAT.ceramic)));

    // 2. Gleaming Mo/Si Multilayer Bragg reflective top coating
    var coatPts = [];
    var rOuterCoat = radius * 0.94;
    var rInnerCoat = rIn > 0 ? rIn + 0.004 : 0;
    coatPts.push(new THREE.Vector2(rOuterCoat, thickness * 0.5 + 0.001));
    for (i = 0; i <= nProf; i++) {
      t = i / nProf;
      r = rOuterCoat + (rInnerCoat - rOuterCoat) * t;
      var rnc = r / radius;
      yFace = thickness * 0.5 + 0.003 - sag * (1 - rnc * rnc);
      coatPts.push(new THREE.Vector2(r, yFace));
    }
    // Close thin coating rim
    coatPts.push(new THREE.Vector2(rInnerCoat, thickness * 0.5 - 0.002 - sag * (1 - (rInnerCoat / radius) * (rInnerCoat / radius))));
    var coatGeo = new THREE.LatheGeometry(coatPts, segs || 22);
    grp.add(enableShadows(new THREE.Mesh(coatGeo, MAT.mirrorBragg)));

    // 3. Machined Titanium perimeter retainer collar + rear copper cooling ring
    var rimGeo = createCutawayBarrelGeo(radius + 0.010, radius - 0.003, thickness * 0.84, 'y', 0, Math.PI * 2, segs || 20);
    grp.add(enableShadows(new THREE.Mesh(rimGeo, MAT.mirrorRim)));

    var coolRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.62, 0.007, 6, 18),
      MAT.copper
    );
    coolRing.rotation.x = Math.PI * 0.5;
    coolRing.position.y = -thickness * 0.5 - 0.006;
    grp.add(enableShadows(coolRing));

    return grp;
  }

  // Detailed 300mm silicon wafer disc with lithographic die grid pattern
  function buildSiliconWafer(radius, thickness) {
    var grp = new THREE.Group();
    var h = thickness || 0.012;
    grp.add(makeCyl(radius, radius, h, 24, MAT.siliconWafer, 0, 0, 0));
    // Subtle beveled silicon edge ring
    var rim = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.003, h * 0.42, 6, 24), MAT.steelLight);
    rim.rotation.x = Math.PI * 0.5;
    grp.add(rim);

    // Instanced etched die grid inside wafer circle
    var dies = [];
    var step = radius * 0.26;
    var tile = step * 0.80;
    for (var ix = -3; ix <= 3; ix++) {
      for (var iz = -3; iz <= 3; iz++) {
        var dx = ix * step;
        var dz = iz * step;
        if (Math.sqrt(dx * dx + dz * dz) + tile * 0.65 < radius * 0.94) {
          dies.push({ x: dx, y: h * 0.5 + 0.0014, z: dz, sx: tile, sy: 0.0024, sz: tile });
        }
      }
    }
    grp.add(buildInstanced(GEO_BOX, MAT.siliconDie, dies));
    return grp;
  }

  // Helper to clamp explode parameter t safely
  function clampExplode(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) return 0;
    if (u > 1.15) return 1.15;
    return u;
  }

  // ===========================================================================
  // 1. FRAME PART A: Base Pedestal & Active Pneumatic Vibration Isolators
  // Bounds: X [-0.96, +0.96], Y [-1.30, -0.98], Z [-0.52, +1.08]
  // ===========================================================================
  function buildBaseFrame() {
    var group = new THREE.Group();
    group.name = 'Base_Frame_Vibration_Isolators';

    // Lower granite-damped steel base slab with central cable/vacuum sump cutout
    var baseGeo = createHorizontalSlabGeo(1.90, 0.11, 1.58, 0.06, -1.24, [
      { cx: 0, cz: 0, w: 0.72, d: 0.62, r: 0.05 }
    ], 8);
    var baseSlab = enableShadows(new THREE.Mesh(baseGeo, MAT.granite));
    baseSlab.position.set(0, 0, CORE_Z);
    group.add(baseSlab);

    // Upper machined steel perimeter flange cap: Y [-1.13, -1.10]
    var capGeo = createHorizontalSlabGeo(1.86, 0.03, 1.54, 0.05, -1.13, [
      { cx: 0, cz: 0, w: 0.82, d: 0.72, r: 0.05 }
    ], 8);
    var capMesh = enableShadows(new THREE.Mesh(capGeo, MAT.steelMid));
    capMesh.position.set(0, 0, CORE_Z);
    group.add(capMesh);

    // Structural perimeter reinforcing ribs & side lift pockets
    var ribs = [];
    for (var rx = -0.72; rx <= 0.73; rx += 0.36) {
      ribs.push({ x: rx, y: -1.185, z: CORE_Z + 0.795, sx: 0.04, sy: 0.10, sz: 0.025 });
      ribs.push({ x: rx, y: -1.185, z: CORE_Z - 0.795, sx: 0.04, sy: 0.10, sz: 0.025 });
    }
    for (var rz = -0.54; rz <= 0.55; rz += 0.36) {
      ribs.push({ x: -0.955, y: -1.185, z: CORE_Z + rz, sx: 0.025, sy: 0.10, sz: 0.04 });
      ribs.push({ x:  0.955, y: -1.185, z: CORE_Z + rz, sx: 0.025, sy: 0.10, sz: 0.04 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelLight, ribs));

    // Six heavy floor leveling pads: Y [-1.30, -1.24]
    var feet = [];
    var footXs = [-0.82, 0, 0.82];
    var footZs = [CORE_Z - 0.66, CORE_Z + 0.66];
    for (var fx = 0; fx < footXs.length; fx++) {
      for (var fz = 0; fz < footZs.length; fz++) {
        feet.push({ x: footXs[fx], y: -1.27, z: footZs[fz], sx: 0.085, sy: 0.06, sz: 0.085 });
      }
    }
    group.add(buildInstanced(GEO_DISC16, MAT.steelDark, feet));

    // Four Active Pneumatic Air-Mount Vibration Isolators at corners: Y [-1.10, -0.98]
    var isoCoords = [
      [-0.78, CORE_Z - 0.60],
      [ 0.78, CORE_Z - 0.60],
      [-0.78, CORE_Z + 0.60],
      [ 0.78, CORE_Z + 0.60]
    ];
    var isoFlanges = [];
    var isoBellows = [];
    var isoValves = [];
    for (var ii = 0; ii < isoCoords.length; ii++) {
      var ix = isoCoords[ii][0];
      var iz = isoCoords[ii][1];
      // Lower mounting flange & upper kinematic seat
      isoFlanges.push({ x: ix, y: -1.088, z: iz, sx: 0.105, sy: 0.024, sz: 0.105 });
      isoFlanges.push({ x: ix, y: -0.992, z: iz, sx: 0.098, sy: 0.024, sz: 0.098 });
      // Stacked pneumatic bellows rings
      isoBellows.push({ x: ix, y: -1.060, z: iz, sx: 0.088, sy: 0.028, sz: 0.088 });
      isoBellows.push({ x: ix, y: -1.032, z: iz, sx: 0.094, sy: 0.028, sz: 0.094 });
      isoBellows.push({ x: ix, y: -1.008, z: iz, sx: 0.084, sy: 0.022, sz: 0.084 });
      // Brass air-spring servo control valve on outer side
      var dirX = ix < 0 ? -1 : 1;
      isoValves.push({ x: ix + dirX * 0.105, y: -1.045, z: iz, sx: 0.032, sy: 0.038, sz: 0.032 });
    }
    group.add(buildInstanced(GEO_DISC16, MAT.steelLight, isoFlanges));
    group.add(buildInstanced(GEO_CYL12, MAT.rubberBellow, isoBellows));
    group.add(buildInstanced(GEO_BOX, MAT.brass, isoValves));

    // Pneumatic equalization manifold lines linking front/rear air-mounts
    group.add(makePipe([
      [-0.86, -1.06, CORE_Z - 0.56],
      [-0.86, -1.06, CORE_Z + 0.56]
    ], 0.011, MAT.copper, 10, 6));
    group.add(makePipe([
      [ 0.86, -1.06, CORE_Z - 0.56],
      [ 0.86, -1.06, CORE_Z + 0.56]
    ], 0.011, MAT.copper, 10, 6));

    return group;
  }

  // ===========================================================================
  // 1B. FRAME PART B: Ultra-Low-Expansion Suspended Metrology Frame Bridge
  // Bounds: X [-0.74, +0.74], Y [-0.96, +0.72], Z [CORE_Z-0.60, CORE_Z+0.60]
  // Clears Wafer Stage, POB Barrel, Illuminator, Alignment Sensors & Reticle Stage
  // ===========================================================================
  function buildMetrologyFrame() {
    var group = new THREE.Group();
    group.name = 'Metrology_Frame_Bridge';

    // Four vertical Invar kinematic corner columns: (x = +-0.69, z = CORE_Z +- 0.56)
    var colPositions = [
      [-0.69, CORE_Z - 0.55],
      [ 0.69, CORE_Z - 0.55],
      [-0.69, CORE_Z + 0.55],
      [ 0.69, CORE_Z + 0.55]
    ];
    var colBodies = [];
    var colCollars = [];
    var colFlexures = [];
    for (var i = 0; i < colPositions.length; i++) {
      var cx = colPositions[i][0];
      var cz = colPositions[i][1];
      // Lower pneumatic kinematic bellows seat: Y [-0.96, -0.84]
      colFlexures.push({ x: cx, y: -0.90, z: cz, sx: 0.052, sy: 0.12, sz: 0.052 });
      // Main vertical precision column: Y [-0.84, +0.66]
      colBodies.push({ x: cx, y: -0.09, z: cz, sx: 0.036, sy: 1.50, sz: 0.036 });
      // Machined stiffening collars along each column
      colCollars.push({ x: cx, y: -0.83, z: cz, sx: 0.050, sy: 0.03, sz: 0.050 });
      colCollars.push({ x: cx, y: -0.44, z: cz, sx: 0.046, sy: 0.025, sz: 0.046 });
      colCollars.push({ x: cx, y:  0.10, z: cz, sx: 0.052, sy: 0.03, sz: 0.052 });
      colCollars.push({ x: cx, y:  0.65, z: cz, sx: 0.048, sy: 0.03, sz: 0.048 });
    }
    group.add(buildInstanced(GEO_CYL12, MAT.invar, colBodies));
    group.add(buildInstanced(GEO_CYL12, MAT.steelLight, colCollars));
    group.add(buildInstanced(GEO_CYL12, MAT.rubberBellow, colFlexures));

    // Mid-level Invar Metrology Bridge Plate: Y [-0.04, +0.08]
    // Large cutout on left/center for Illuminator & POB; solid precision bridge deck on right for Align Sensors
    var midBridgeGeo = createHorizontalSlabGeo(1.48, 0.12, 1.20, 0.05, -0.04, [
      // Main open aperture for Illuminator (x: -0.64..-0.46) + POB Barrel (x: -0.435..+0.135)
      { cx: -0.245, cz: 0, w: 0.83, d: 0.78, r: 0.08 }
    ], 10);
    var midBridge = enableShadows(new THREE.Mesh(midBridgeGeo, MAT.invar));
    midBridge.position.set(0, 0, CORE_Z);
    group.add(midBridge);

    // Machined lightening pockets & bolt bosses on top of the right-hand sensor deck
    var deckDetails = [];
    for (var dx = 0.24; dx <= 0.56; dx += 0.16) {
      for (var dz = -0.28; dz <= 0.29; dz += 0.28) {
        deckDetails.push({ x: dx, y: 0.086, z: CORE_Z + dz, sx: 0.11, sy: 0.012, sz: 0.18 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelLight, deckDetails));

    // Three precision kinematic bipod pads on the bridge inner perimeter facing the POB barrel
    var bipodPads = [
      { x: OPT_X,        y: 0.02, z: CORE_Z - 0.375, sx: 0.12, sy: 0.06, sz: 0.04 },
      { x: OPT_X,        y: 0.02, z: CORE_Z + 0.375, sx: 0.12, sy: 0.06, sz: 0.04 },
      { x: OPT_X + 0.31, y: 0.02, z: CORE_Z,         sx: 0.04, sy: 0.06, sz: 0.12 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.brass, bipodPads));

    // Upper Reticle-Support Structural Ring Frame: Y [+0.66, +0.72]
    // Wide central opening (1.16 x 0.90) gives full clearance for EUV beam & Reticle Stage bottom
    var upperRingGeo = createHorizontalSlabGeo(1.46, 0.06, 1.18, 0.04, 0.66, [
      { cx: 0, cz: 0, w: 1.18, d: 0.92, r: 0.06 }
    ], 8);
    var upperRing = enableShadows(new THREE.Mesh(upperRingGeo, MAT.invar));
    upperRing.position.set(0, 0, CORE_Z);
    group.add(upperRing);

    // Subtle rear diagonal anti-sway stiffening trusses between rear columns (z = CORE_Z - 0.55)
    group.add(makeBeamSegment([-0.66, -0.80, CORE_Z - 0.55], [0.66, -0.04, CORE_Z - 0.55], 0.014, 0.014, MAT.steelMid, 8));
    group.add(makeBeamSegment([ 0.66, -0.80, CORE_Z - 0.55], [-0.66, -0.04, CORE_Z - 0.55], 0.014, 0.014, MAT.steelMid, 8));

    return group;
  }

  // ===========================================================================
  // 2A. VESSEL PART A: Main Cutaway Vacuum Chamber Structural Hull
  // Outer bounds: X [-0.82, +0.82], Y [-0.98, +1.28], Z [CORE_Z-0.70, CORE_Z+0.70]
  // Inner cavity: X [-0.78, +0.78], Y [-0.94, +1.18], Z [CORE_Z-0.66, CORE_Z+0.66]
  // ===========================================================================
  function buildVacuumVesselHull() {
    var group = new THREE.Group();
    group.name = 'Main_Vacuum_Chamber_Hull';

    var W = 1.64;
    var H = 2.20; // Y [-0.98, +1.22]
    var D = 1.40; // Z [CORE_Z - 0.70, CORE_Z + 0.70]
    var wallT = 0.04;
    var yMid = 0.12; // midpoint of [-0.98, +1.22]

    // 1. Bottom Vacuum Floor Plate: Y [-0.98, -0.94]
    group.add(makeBox(W, wallT, D, MAT.steelHull, 0, -0.96, CORE_Z));

    // 2. Top Vacuum Roof Plate with Central Service Dome: Y [+1.18, +1.22]
    var roofGeo = createHorizontalSlabGeo(W, wallT, D, 0.03, 1.18, [
      { cx: OPT_X, cz: 0, r: 0.24, circle: true }
    ], 16);
    var roofMesh = enableShadows(new THREE.Mesh(roofGeo, MAT.steelHull));
    roofMesh.position.set(0, 0, CORE_Z);
    group.add(roofMesh);

    // Top circular vacuum dome flange & transparent inspection skylight: Y [+1.22, +1.28]
    var domeRingGeo = createCutawayBarrelGeo(0.28, 0.21, 0.055, 'y', 0, Math.PI * 2, 22);
    var domeRing = enableShadows(new THREE.Mesh(domeRingGeo, MAT.steelLight));
    domeRing.position.set(OPT_X, 1.247, CORE_Z);
    group.add(domeRing);
    group.add(makeCyl(0.21, 0.21, 0.014, 20, MAT.viewportGlass, OPT_X, 1.262, CORE_Z));

    // Top radial stiffening ribs & vacuum gauges
    var topRibs = [
      { x: 0, y: 1.238, z: CORE_Z - 0.56, sx: 1.56, sy: 0.036, sz: 0.032 },
      { x: 0, y: 1.238, z: CORE_Z + 0.56, sx: 1.56, sy: 0.036, sz: 0.032 },
      { x: -0.66, y: 1.238, z: CORE_Z, sx: 0.032, sy: 0.036, sz: 1.16 },
      { x:  0.66, y: 1.238, z: CORE_Z, sx: 0.032, sy: 0.036, sz: 1.16 },
      { x:  0.34, y: 1.238, z: CORE_Z, sx: 0.032, sy: 0.036, sz: 1.16 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.steelMid, topRibs));

    // Top ion/Pirani vacuum pressure gauge stalks on right side of roof
    group.add(makeCyl(0.035, 0.042, 0.06, 12, MAT.steelLight, 0.48, 1.25, CORE_Z - 0.22));
    group.add(makeCyl(0.026, 0.026, 0.05, 12, MAT.brass, 0.48, 1.25, CORE_Z + 0.22));

    // 3. Rear Vacuum Bulkhead Wall: Z [CORE_Z - 0.70, CORE_Z - 0.66]
    group.add(makeBox(W, H - wallT * 2, wallT, MAT.steelHull, 0, yMid, CORE_Z - 0.68));
    // Rear stiffening ribs (external on -Z face, staying within z >= CORE_Z - 0.70)
    // Placed internally/flush so rear clearance to cabinets stays strictly preserved
    var rearRibs = [];
    for (var rr = -0.60; rr <= 0.61; rr += 0.40) {
      rearRibs.push({ x: rr, y: yMid, z: CORE_Z - 0.652, sx: 0.036, sy: H - 0.14, sz: 0.018 });
    }
    for (var ry = -0.60; ry <= 0.85; ry += 0.48) {
      rearRibs.push({ x: 0, y: ry, z: CORE_Z - 0.652, sx: W - 0.14, sy: 0.036, sz: 0.018 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelMid, rearRibs));

    // 4. Left Side Vacuum Wall with 2 real carved ports (Source IF + Reticle Gate Valve)
    // Wall spans X [-0.82, -0.78], Y [-0.94, +1.18] (h = 2.12, yMid = +0.12), Z [CORE_Z - 0.66, CORE_Z + 0.66] (d = 1.32)
    var leftShape = createRoundedRectShape(1.32, 2.12, 0.01);
    // Hole 1: Circular Source Intermediate Focus port at world (y = -0.48, z = CORE_Z) -> shape (sx = 0, sy = -0.60)
    leftShape.holes.push(createCircleHolePath(0, -0.48 - yMid, 0.165));
    // Hole 2: Rectangular Reticle Load-Lock slit port at world (y = +0.86, z = CORE_Z) -> shape (sx = 0, sy = +0.74)
    leftShape.holes.push(createRoundedHolePath(0, 0.86 - yMid, 0.36, 0.15, 0.02));
    var leftGeo = new THREE.ExtrudeGeometry(leftShape, { depth: wallT, bevelEnabled: false, curveSegments: 14 });
    leftGeo.rotateY(Math.PI * 0.5);
    var leftWall = enableShadows(new THREE.Mesh(leftGeo, MAT.steelHull));
    leftWall.position.set(-0.82, yMid, CORE_Z);
    group.add(leftWall);

    // Left port collars (CF flange for Source IF & rectangular gate-valve bezel for Reticle)
    var ifCollarGeo = createCutawayBarrelGeo(0.215, 0.165, 0.035, 'x', 0, Math.PI * 2, 20);
    var ifCollar = enableShadows(new THREE.Mesh(ifCollarGeo, MAT.steelLight));
    ifCollar.position.set(-0.805, -0.48, CORE_Z);
    group.add(ifCollar);

    var retBezelShape = createRoundedRectShape(0.44, 0.23, 0.025);
    retBezelShape.holes.push(createRoundedHolePath(0, 0, 0.36, 0.15, 0.02));
    var retBezelGeo = new THREE.ExtrudeGeometry(retBezelShape, { depth: 0.036, bevelEnabled: false, curveSegments: 8 });
    retBezelGeo.rotateY(Math.PI * 0.5);
    var retBezel = enableShadows(new THREE.Mesh(retBezelGeo, MAT.steelLight));
    retBezel.position.set(-0.822, 0.86, CORE_Z);
    group.add(retBezel);

    // 5. Right Side Vacuum Wall with Wafer Slit Valve Port + Upper Inspection Viewport
    var rightShape = createRoundedRectShape(1.32, 2.12, 0.01);
    // Hole 1: Rectangular Wafer Transfer Slit Valve at world (y = -0.58, z = CORE_Z)
    rightShape.holes.push(createRoundedHolePath(0, -0.58 - yMid, 0.46, 0.17, 0.02));
    // Hole 2: Circular side observation viewport at world (y = +0.46, z = CORE_Z)
    rightShape.holes.push(createCircleHolePath(0, 0.46 - yMid, 0.19));
    var rightGeo = new THREE.ExtrudeGeometry(rightShape, { depth: wallT, bevelEnabled: false, curveSegments: 14 });
    rightGeo.rotateY(Math.PI * 0.5);
    var rightWall = enableShadows(new THREE.Mesh(rightGeo, MAT.steelHull));
    rightWall.position.set(0.78, yMid, CORE_Z);
    group.add(rightWall);

    // Right Wafer Slit Valve flange bezel
    var wvBezelShape = createRoundedRectShape(0.54, 0.25, 0.025);
    wvBezelShape.holes.push(createRoundedHolePath(0, 0, 0.46, 0.17, 0.02));
    var wvBezelGeo = new THREE.ExtrudeGeometry(wvBezelShape, { depth: 0.036, bevelEnabled: false, curveSegments: 8 });
    wvBezelGeo.rotateY(Math.PI * 0.5);
    var wvBezel = enableShadows(new THREE.Mesh(wvBezelGeo, MAT.steelLight));
    wvBezel.position.set(0.786, -0.58, CORE_Z);
    group.add(wvBezel);

    // Right circular observation port ring + quartz glass pane
    var rPortGeo = createCutawayBarrelGeo(0.23, 0.185, 0.044, 'x', 0, Math.PI * 2, 20);
    var rPort = enableShadows(new THREE.Mesh(rPortGeo, MAT.steelLight));
    rPort.position.set(0.80, 0.46, CORE_Z);
    group.add(rPort);
    var rGlass = makeCyl(0.185, 0.185, 0.012, 20, MAT.viewportGlass, 0.80, 0.46, CORE_Z);
    rGlass.rotation.z = Math.PI * 0.5;
    group.add(rGlass);

    // 6. Front Cutaway Perimeter Sealing Flange (open panoramic +Z face at Z = CORE_Z + 0.66..+0.70)
    var frontFlangeShape = createRoundedRectShape(W, H, 0.03);
    frontFlangeShape.holes.push(createRoundedHolePath(0, 0, W - 0.16, H - 0.16, 0.04));
    var frontFlangeGeo = new THREE.ExtrudeGeometry(frontFlangeShape, { depth: 0.04, bevelEnabled: false, curveSegments: 8 });
    var frontFlange = enableShadows(new THREE.Mesh(frontFlangeGeo, MAT.steelLight));
    frontFlange.position.set(0, yMid, CORE_Z + 0.66);
    group.add(frontFlange);

    // O-ring seal groove line & InstancedMesh perimeter hex flange bolts on front cutaway lip
    var bolts = [];
    var bx, by;
    for (bx = -0.76; bx <= 0.77; bx += 0.19) {
      bolts.push({ x: bx, y: 1.18, z: CORE_Z + 0.704, sx: 0.014, sy: 0.010, sz: 0.014, rx: Math.PI * 0.5 });
      bolts.push({ x: bx, y: -0.94, z: CORE_Z + 0.704, sx: 0.014, sy: 0.010, sz: 0.014, rx: Math.PI * 0.5 });
    }
    for (by = -0.78; by <= 1.02; by += 0.22) {
      bolts.push({ x: -0.78, y: by, z: CORE_Z + 0.704, sx: 0.014, sy: 0.010, sz: 0.014, rx: Math.PI * 0.5 });
      bolts.push({ x:  0.78, y: by, z: CORE_Z + 0.704, sx: 0.014, sy: 0.010, sz: 0.014, rx: Math.PI * 0.5 });
    }
    // Bolts around top circular skylight dome
    for (var db = 0; db < 12; db++) {
      var a = (db / 12) * Math.PI * 2;
      bolts.push({
        x: OPT_X + Math.cos(a) * 0.255,
        y: 1.278,
        z: CORE_Z + Math.sin(a) * 0.255,
        sx: 0.012, sy: 0.010, sz: 0.012
      });
    }
    group.add(buildInstanced(GEO_HEX, MAT.steelDark, bolts));

    // Internal vacuum cryopump / baffle pods mounted in the upper rear corners (clear of all stages)
    var pumpPods = [
      { x: -0.60, y: 0.94, z: CORE_Z - 0.56, sx: 0.11, sy: 0.18, sz: 0.11 },
      { x:  0.58, y: 0.94, z: CORE_Z - 0.56, sx: 0.11, sy: 0.18, sz: 0.11 }
    ];
    group.add(buildInstanced(GEO_CYL12, MAT.steelMid, pumpPods));

    return group;
  }

  // ===========================================================================
  // 2B. VESSEL PART B: Front Panoramic Cutaway Viewport Frame & Glazing Pane
  // Bounds: X [-0.82, +0.82], Y [-0.98, +1.22], Z [CORE_Z + 0.67, CORE_Z + 0.74]
  // ===========================================================================
  function buildVesselFrontViewport() {
    var group = new THREE.Group();
    group.name = 'Vacuum_Chamber_Front_Viewport';

    var W = 1.62;
    var H = 2.18;
    var yMid = 0.12;
    var zFront = CORE_Z + 0.705;

    // Machined brushed-steel outer viewport bezel frame with giant panoramic opening
    var frameShape = createRoundedRectShape(W, H, 0.04);
    frameShape.holes.push(createRoundedHolePath(0, 0, W - 0.20, H - 0.20, 0.05));
    var frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.032, bevelEnabled: false, curveSegments: 8 });
    var frameMesh = enableShadows(new THREE.Mesh(frameGeo, MAT.steelMid));
    frameMesh.position.set(0, yMid, zFront);
    group.add(frameMesh);

    // Slim horizontal structural mullion bar separating upper reticle bay & main optics bay
    group.add(makeBox(W - 0.18, 0.032, 0.028, MAT.steelLight, 0, 0.68, zFront + 0.016));
    // Compact front vacuum gauge / interlock bezel on right side of mullion
    group.add(makeBox(0.14, 0.068, 0.036, MAT.chassisSlate, 0.56, 0.68, zFront + 0.022));
    group.add(makeBox(0.08, 0.026, 0.008, MAT.ledCyan, 0.56, 0.68, zFront + 0.041));

    // Semi-transparent crystal-clear quartz cutaway glazing pane
    var glassPane = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.20, H - 0.20, 0.008),
      MAT.viewportGlass
    );
    glassPane.position.set(0, yMid, zFront + 0.014);
    group.add(glassPane);

    // Eight quick-release vacuum clamp latches along left and right edges
    var latches = [];
    for (var ly = -0.74; ly <= 0.96; ly += 0.56) {
      latches.push({ x: -0.79, y: ly, z: zFront + 0.028, sx: 0.055, sy: 0.075, sz: 0.030 });
      latches.push({ x:  0.79, y: ly, z: zFront + 0.028, sx: 0.055, sy: 0.075, sz: 0.030 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelLight, latches));

    return group;
  }

  // ===========================================================================
  // 3. SRC: EUV LPP Light Source Vessel, Collector Mirror & CO2 Laser Input Port
  // Bounds: X [-1.92, -0.82], Y [-1.28, +0.04], Z [CORE_Z-0.40, CORE_Z+0.40]
  // ===========================================================================
  function buildEuvSource() {
    var group = new THREE.Group();
    group.name = 'EUV_LPP_Source_Module';

    var srcY = -0.48;
    var srcCX = -1.34;
    var barrelLen = 0.68; // X [-1.68, -1.00]
    var rOuter = 0.355;
    var rInner = 0.320;

    // 1. Thick-Walled Cutaway Cylindrical LPP Vacuum Vessel (open toward front-top +Z/+Y)
    // Shape gap centered at angle 0.84*PI -> after rotateY(+PI/2) faces (+Z, +Y)
    var gapCenter = 0.84 * Math.PI;
    var halfGap = 0.96;
    var barrelGeo = createCutawayBarrelGeo(
      rOuter, rInner, barrelLen, 'x',
      gapCenter + halfGap, gapCenter + Math.PI * 2 - halfGap, 24
    );
    var barrelMesh = enableShadows(new THREE.Mesh(barrelGeo, MAT.steelHull));
    barrelMesh.position.set(srcCX, srcY, CORE_Z);
    group.add(barrelMesh);

    // Four machined external stiffening flange rings (matching cutaway gap)
    var ringGeo = createCutawayBarrelGeo(
      rOuter + 0.036, rOuter - 0.004, 0.032, 'x',
      gapCenter + halfGap, gapCenter + Math.PI * 2 - halfGap, 24
    );
    var ringXs = [-1.66, -1.45, -1.23, -1.02];
    for (var ri = 0; ri < ringXs.length; ri++) {
      var ringM = enableShadows(new THREE.Mesh(ringGeo, MAT.steelLight));
      ringM.position.set(ringXs[ri], srcY, CORE_Z);
      group.add(ringM);
    }

    // Rear (-X) hemispherical/dished vacuum end bulkhead at X = -1.68 (with laser bore hole)
    var backBulkGeo = createCutawayBarrelGeo(rOuter + 0.025, 0.095, 0.04, 'x', 0, Math.PI * 2, 22);
    var backBulk = enableShadows(new THREE.Mesh(backBulkGeo, MAT.steelMid));
    backBulk.position.set(-1.69, srcY, CORE_Z);
    group.add(backBulk);

    // 2. Front-Right Tapered Intermediate Focus (IF) Nozzle Cone: X [-1.00, -0.82]
    // Connects smoothly into the main vessel's left circular IF port at X = -0.82
    var coneGeo = new THREE.CylinderGeometry(0.155, rOuter - 0.01, 0.18, 22, 1, true);
    coneGeo.rotateZ(-Math.PI * 0.5);
    var coneMesh = enableShadows(new THREE.Mesh(coneGeo, MAT.steelHull));
    coneMesh.position.set(-0.91, srcY, CORE_Z);
    group.add(coneMesh);
    // IF mating flange collar at X = -0.83
    var ifFlangeGeo = createCutawayBarrelGeo(0.205, 0.135, 0.028, 'x', 0, Math.PI * 2, 20);
    var ifFlange = enableShadows(new THREE.Mesh(ifFlangeGeo, MAT.steelLight));
    ifFlange.position.set(-0.834, srcY, CORE_Z);
    group.add(ifFlange);

    // Dynamic Gas Lock / Debris Mitigation Foil Trap vanes inside IF cone
    var vanes = [];
    for (var vi = 0; vi < 8; vi++) {
      var va = (vi / 8) * Math.PI * 2;
      vanes.push({
        x: -0.90,
        y: srcY + Math.sin(va) * 0.095,
        z: CORE_Z + Math.cos(va) * 0.095,
        sx: 0.09, sy: 0.008, sz: 0.065,
        rx: va
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.titanium, vanes));

    // 3. Ellipsoidal Normal-Incidence Collector Mirror inside vessel (facing +X toward IF)
    var collector = buildOpticalMirror(0.275, 0.042, 0.088, 0.048, 24);
    // Rotate so optical face (+Y) points along +X
    collector.rotation.z = -Math.PI * 0.5;
    collector.position.set(-1.53, srcY, CORE_Z);
    group.add(collector);

    // Collector rear tripod cooling struts anchored to rear bulkhead
    for (var cs = 0; cs < 3; cs++) {
      var ca = (cs / 3) * Math.PI * 2 + 0.4;
      group.add(makeBeamSegment(
        [-1.67, srcY + Math.sin(ca) * 0.22, CORE_Z + Math.cos(ca) * 0.22],
        [-1.56, srcY + Math.sin(ca) * 0.18, CORE_Z + Math.cos(ca) * 0.18],
        0.015, 0.015, MAT.copper, 8
      ));
    }

    // 4. CO2 Drive Laser Beam Delivery Port on the -X End: X [-1.92, -1.69]
    var laserPort = new THREE.Group();
    // Main stepped beam delivery tube & focusing lens barrel
    var lTube1 = makeCyl(0.098, 0.098, 0.14, 18, MAT.titanium, -1.78, srcY, CORE_Z);
    lTube1.rotation.z = Math.PI * 0.5;
    laserPort.add(lTube1);
    var lBellow = makeCyl(0.084, 0.084, 0.05, 14, MAT.rubberBellow, -1.87, srcY, CORE_Z);
    lBellow.rotation.z = Math.PI * 0.5;
    laserPort.add(lBellow);
    // High-power CO2 laser warning/identification ring & rear 45-deg turning mirror housing
    var lAccent = makeCyl(0.106, 0.106, 0.026, 18, MAT.laserAccent, -1.75, srcY, CORE_Z);
    lAccent.rotation.z = Math.PI * 0.5;
    laserPort.add(lAccent);
    laserPort.add(makeBox(0.085, 0.19, 0.19, MAT.chassisSlate, -1.878, srcY, CORE_Z));
    laserPort.add(makeCyl(0.068, 0.068, 0.024, 16, MAT.brass, -1.878, srcY - 0.105, CORE_Z));
    // Copper cooling water coils wrapped around focusing optics housing
    var lCoils = [];
    for (var lc = 0; lc < 3; lc++) {
      lCoils.push({ x: -1.72 - lc * 0.032, y: srcY, z: CORE_Z, sx: 0.104, sy: 0.010, sz: 0.104, rz: Math.PI * 0.5 });
    }
    laserPort.add(buildInstanced(GEO_DISC16, MAT.copper, lCoils));
    group.add(laserPort);

    // Translucent CO2 Drive Laser Beam traveling from -X port through collector bore to Sn Plasma target
    group.add(makeBeamSegment([-1.84, srcY, CORE_Z], [-1.24, srcY, CORE_Z], 0.020, 0.008, MAT.laserBeam, 10));

    // 5. Tin (Sn) Droplet Generator Column (Top), Plasma Pinch Core, and Tin Catcher (Bottom)
    var dropX = -1.24;
    // Top droplet generator assembly: Y [-0.14, +0.04]
    group.add(makeCyl(0.062, 0.070, 0.11, 14, MAT.steelLight, dropX, -0.075, CORE_Z));
    group.add(makeCyl(0.045, 0.045, 0.06, 12, MAT.brass, dropX, 0.01, CORE_Z));
    group.add(makeCyl(0.018, 0.010, 0.12, 10, MAT.steelDark, dropX, -0.19, CORE_Z));

    // Microscopic Tin Droplet stream descending vertically through focus
    var droplets = [];
    for (var dy = -0.27; dy >= -0.76; dy -= 0.055) {
      if (Math.abs(dy - srcY) < 0.03) continue;
      droplets.push({ x: dropX, y: dy, z: CORE_Z, sx: 0.010, sy: 0.010, sz: 0.010 });
    }
    group.add(buildInstanced(GEO_SPHERE8, MAT.steelLight, droplets));

    // Glowing 13.5 nm EUV Tin Plasma Pinch Core at focal point
    var plasmaCore = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), MAT.plasmaGlow);
    plasmaCore.position.set(dropX, srcY, CORE_Z);
    group.add(plasmaCore);

    // Translucent collected EUV cone focusing from Collector Mirror into Intermediate Focus port
    var euvCone = makeBeamSegment([-1.51, srcY, CORE_Z], [-0.82, srcY, CORE_Z], 0.24, 0.055, MAT.euvBeam, 18);
    group.add(euvCone);

    // Bottom Tin Catcher & Heated Drain Funnel: Y [-0.94, -0.78]
    group.add(makeCyl(0.055, 0.032, 0.08, 12, MAT.steelMid, dropX, -0.82, CORE_Z));
    group.add(makeCyl(0.046, 0.046, 0.10, 12, MAT.copperDark, dropX, -0.90, CORE_Z));

    // 6. Detachable Cutaway Front Service Cowling (slides slightly forward onExplode)
    var cowlGeo = createCutawayBarrelGeo(
      rOuter + 0.016, rOuter - 0.002, barrelLen - 0.06, 'x',
      gapCenter - 0.42, gapCenter + 0.42, 12
    );
    var cowlMesh = enableShadows(new THREE.Mesh(cowlGeo, MAT.viewportGlass));
    cowlMesh.position.set(srcCX, srcY, CORE_Z);
    group.add(cowlMesh);

    // 7. Source Support Saddle Cradle & Skid Frame: X [-1.68, -1.00], Y [-1.28, -0.82]
    // Cleanly outside Base Frame (x_min = -0.96)
    group.add(makeBox(0.68, 0.065, 0.62, MAT.granite, srcCX, -1.215, CORE_Z));
    // Twin vertical machined saddle plates gripping the source barrel underside
    var saddleXs = [-1.56, -1.12];
    for (var si = 0; si < saddleXs.length; si++) {
      group.add(makeBox(0.055, 0.34, 0.50, MAT.steelMid, saddleXs[si], -1.01, CORE_Z));
      group.add(makeBox(0.075, 0.04, 0.56, MAT.steelLight, saddleXs[si], -1.17, CORE_Z));
    }
    // Four skid leveling feet down to floor Y = -1.28
    var srcFeet = [
      { x: -1.62, y: -1.265, z: CORE_Z - 0.25, sx: 0.055, sy: 0.035, sz: 0.055 },
      { x: -1.06, y: -1.265, z: CORE_Z - 0.25, sx: 0.055, sy: 0.035, sz: 0.055 },
      { x: -1.62, y: -1.265, z: CORE_Z + 0.25, sx: 0.055, sy: 0.035, sz: 0.055 },
      { x: -1.06, y: -1.265, z: CORE_Z + 0.25, sx: 0.055, sy: 0.035, sz: 0.055 }
    ];
    group.add(buildInstanced(GEO_DISC16, MAT.steelDark, srcFeet));

    // Flange hex bolts around rear bulkhead & IF collar
    var sBolts = [];
    for (var sb = 0; sb < 12; sb++) {
      var a = (sb / 12) * Math.PI * 2;
      sBolts.push({
        x: -1.714, y: srcY + Math.sin(a) * 0.34, z: CORE_Z + Math.cos(a) * 0.34,
        sx: 0.012, sy: 0.012, sz: 0.012, rz: Math.PI * 0.5
      });
      sBolts.push({
        x: -0.822, y: srcY + Math.sin(a) * 0.18, z: CORE_Z + Math.cos(a) * 0.18,
        sx: 0.010, sy: 0.010, sz: 0.010, rz: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_HEX, MAT.steelDark, sBolts));

    // Smooth onExplode: service viewport cowling & laser port open slightly for full interior view
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      cowlMesh.position.y = srcY + 0.12 * u;
      cowlMesh.position.z = CORE_Z + 0.22 * u;
      laserPort.position.x = -0.14 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4A. POB PART A: Illuminator Optics Module (Field & Pupil Facet Mirrors)
  // Bounds: X [-0.64, -0.46], Y [-0.48, +0.62], Z [CORE_Z-0.20, CORE_Z+0.20]
  // ===========================================================================
  function buildIlluminatorOptics() {
    var group = new THREE.Group();
    group.name = 'EUV_Illuminator_Optics';

    var ix = -0.55;
    // Cutaway rectangular-chamfered vacuum illuminator housing (open front +Z face)
    // Back, left, right, bottom, top plates enclosing X [-0.64, -0.46], Y [-0.46, +0.60], Z [CORE_Z-0.19, CORE_Z+0.19]
    group.add(makeBox(0.18, 1.04, 0.024, MAT.titanium, ix, 0.07, CORE_Z - 0.18));
    group.add(makeBox(0.022, 1.04, 0.36, MAT.titanium, -0.63, 0.07, CORE_Z));
    group.add(makeBox(0.022, 1.04, 0.36, MAT.steelMid, -0.47, 0.07, CORE_Z));
    group.add(makeBox(0.18, 0.024, 0.36, MAT.steelLight, ix, -0.46, CORE_Z));
    group.add(makeBox(0.18, 0.024, 0.36, MAT.steelLight, ix,  0.60, CORE_Z));

    // External stiffening ribs & thermal water lines along left spine
    var illRibs = [];
    for (var ry = -0.32; ry <= 0.48; ry += 0.26) {
      illRibs.push({ x: -0.646, y: ry, z: CORE_Z, sx: 0.016, sy: 0.028, sz: 0.36 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelLight, illRibs));
    group.add(makePipe([
      [-0.645, -0.38, CORE_Z - 0.14],
      [-0.645,  0.52, CORE_Z - 0.14]
    ], 0.008, MAT.coolPipe, 8, 6));

    // 1. Intermediate Focus (IF) Entrance Turning Mirror at bottom (-0.56, -0.38, CORE_Z)
    var ifMirror = buildOpticalMirror(0.072, 0.018, 0.012, 0, 16);
    ifMirror.position.set(-0.56, -0.37, CORE_Z - 0.02);
    ifMirror.rotation.z = -Math.PI * 0.22;
    group.add(ifMirror);

    // 2. Field Facet Mirror (FFM) — iconic multi-strip arc honeycomb mirror array at mid-height
    var ffmGroup = new THREE.Group();
    ffmGroup.position.set(-0.56, 0.04, CORE_Z - 0.04);
    ffmGroup.rotation.z = -0.32;
    ffmGroup.rotation.x = 0.24;
    ffmGroup.add(makeCyl(0.092, 0.096, 0.020, 18, MAT.ceramic, 0, -0.012, 0));
    var ffmTiles = [];
    for (var row = -3; row <= 3; row++) {
      var halfSpan = Math.sqrt(Math.max(0.0005, 0.082 * 0.082 - (row * 0.022) * (row * 0.022)));
      ffmTiles.push({
        x: 0, y: 0.003, z: row * 0.022,
        sx: halfSpan * 1.75, sy: 0.006, sz: 0.016
      });
    }
    ffmGroup.add(buildInstanced(GEO_BOX, MAT.mirrorBragg, ffmTiles));
    group.add(ffmGroup);

    // 3. Pupil Facet Mirror (PFM) — circular array of micro-facet mirrors at upper-right
    var pfmGroup = new THREE.Group();
    pfmGroup.position.set(-0.54, 0.44, CORE_Z - 0.03);
    pfmGroup.rotation.z = -0.58;
    pfmGroup.add(makeCyl(0.088, 0.092, 0.018, 18, MAT.ceramic, 0, -0.010, 0));
    var pfmTiles = [];
    for (var ring = 0; ring < 3; ring++) {
      var rr = ring === 0 ? 0 : (ring === 1 ? 0.034 : 0.066);
      var cnt = ring === 0 ? 1 : (ring === 1 ? 6 : 12);
      for (var k = 0; k < cnt; k++) {
        var ang = (k / cnt) * Math.PI * 2;
        pfmTiles.push({
          x: Math.cos(ang) * rr,
          y: 0.004,
          z: Math.sin(ang) * rr,
          sx: 0.012, sy: 0.006, sz: 0.012
        });
      }
    }
    pfmGroup.add(buildInstanced(GEO_DISC16, MAT.mirrorBragg, pfmTiles));
    group.add(pfmGroup);

    // 4. Translucent Folded EUV Illumination Beam threading IF -> FFM -> PFM -> Reticle exit
    group.add(makeBeamSegment([-0.72, -0.46, CORE_Z], [-0.56, -0.37, CORE_Z - 0.02], 0.038, 0.044, MAT.euvBeam, 12));
    group.add(makeBeamSegment([-0.56, -0.37, CORE_Z - 0.02], [-0.56, 0.04, CORE_Z - 0.04], 0.044, 0.060, MAT.euvBeam, 12));
    group.add(makeBeamSegment([-0.56, 0.04, CORE_Z - 0.04], [-0.54, 0.44, CORE_Z - 0.03], 0.056, 0.050, MAT.euvBeam, 12));
    group.add(makeBeamSegment([-0.54, 0.44, CORE_Z - 0.03], [-0.30, 0.68, CORE_Z], 0.046, 0.036, MAT.euvBeam, 12));

    return group;
  }

  // ===========================================================================
  // 4B. POB PART B: Multi-Mirror Projection Optics Box (6 Bragg Mirrors M1-M6)
  // Center: (OPT_X = -0.15, CORE_Z = +0.28), Y [-0.40, +0.64], Outer R = 0.285
  // ===========================================================================
  function buildProjectionOpticsBarrel() {
    var group = new THREE.Group();
    group.name = 'Projection_Optics_Barrel_M1_M6';
    group.position.set(OPT_X, 0, CORE_Z);

    var rOut = 0.280;
    var rIn = 0.248;
    var yBot = -0.28;
    var yTop = 0.58;
    var bodyH = yTop - yBot; // 0.86
    var yMid = (yBot + yTop) * 0.5; // +0.15

    // 1. Thick-Walled Cutaway Cylindrical Titanium Vacuum Barrel (open 125-deg front window facing +Z)
    // Gap centered at -PI/2 -> after rotateX(-PI/2) faces +Z
    var halfGap = 1.08;
    var startA = -Math.PI * 0.5 + halfGap;
    var endA = Math.PI * 1.5 - halfGap;
    var barrelGeo = createCutawayBarrelGeo(rOut, rIn, bodyH, 'y', startA, endA, 26);
    var barrelMesh = enableShadows(new THREE.Mesh(barrelGeo, MAT.titanium));
    barrelMesh.position.set(0, yMid, 0);
    group.add(barrelMesh);

    // Circumferential Structural Stiffening Rings & Kinematic Metrology Lugs
    var ribGeo = createCutawayBarrelGeo(rOut + 0.018, rOut - 0.002, 0.026, 'y', startA, endA, 26);
    var ribYs = [-0.25, 0.02, 0.30, 0.56];
    for (var ri = 0; ri < ribYs.length; ri++) {
      var ribM = enableShadows(new THREE.Mesh(ribGeo, MAT.steelLight));
      ribM.position.set(0, ribYs[ri], 0);
      group.add(ribM);
    }

    // Top EUV Entrance Aperture Flange: Y [+0.58, +0.64]
    var topPlateGeo = createHorizontalSlabGeo(0.56, 0.042, 0.56, 0.27, 0.58, [
      { cx: 0, cz: 0, w: 0.22, d: 0.12, r: 0.03 }
    ], 12);
    group.add(enableShadows(new THREE.Mesh(topPlateGeo, MAT.steelLight)));
    group.add(makeBox(0.26, 0.020, 0.024, MAT.brass, 0, 0.63, -0.075));
    group.add(makeBox(0.26, 0.020, 0.024, MAT.brass, 0, 0.63,  0.075));

    // Bottom Tapered Reduction Exit Nozzle Cone: Y [-0.40, -0.28]
    var exitCone = new THREE.Mesh(
      new THREE.CylinderGeometry(rOut - 0.01, 0.125, 0.12, 22, 1, false),
      MAT.steelMid
    );
    exitCone.position.set(0, -0.34, 0);
    group.add(enableShadows(exitCone));
    // Precision lower optical exit aperture collar at Y = -0.395
    var exitRimGeo = createCutawayBarrelGeo(0.140, 0.088, 0.018, 'y', 0, Math.PI * 2, 20);
    var exitRim = enableShadows(new THREE.Mesh(exitRimGeo, MAT.brass));
    exitRim.position.set(0, -0.391, 0);
    group.add(exitRim);

    // External Thermal Conditioning Copper Cooling Loops hugging rear of barrel
    var coolLoopYs = [-0.12, 0.16, 0.44];
    for (var cl = 0; cl < coolLoopYs.length; cl++) {
      var cy = coolLoopYs[cl];
      group.add(makePipe([
        [-0.22, cy,  0.17],
        [-0.29, cy, -0.02],
        [-0.18, cy, -0.24],
        [ 0.00, cy, -0.295],
        [ 0.18, cy, -0.24],
        [ 0.29, cy, -0.02],
        [ 0.22, cy,  0.17]
      ], 0.008, MAT.copper, 18, 6));
    }

    // 2. Six (6) Precision Multilayer EUV Mirrors (M1 - M6) on Actuator Bipod Mounts
    var mirrorSpecs = [
      // M1: Upper-left concave mirror catching beam from Reticle
      { x: -0.095, y:  0.44, z: -0.04, r: 0.105, th: 0.026, sag:  0.016, hole: 0,     rx:  0.14, rz: -0.44, exZ: 0.10 },
      // M2: Upper-right convex mirror bouncing across
      { x:  0.100, y:  0.32, z: -0.04, r: 0.094, th: 0.024, sag: -0.012, hole: 0,     rx:  0.12, rz:  2.65, exZ: 0.14 },
      // M3: Mid-left concave mirror folding downward
      { x: -0.100, y:  0.18, z: -0.04, r: 0.108, th: 0.026, sag:  0.016, hole: 0,     rx:  0.10, rz: -0.42, exZ: 0.12 },
      // M4: Mid-right concave mirror redirecting down to M5
      { x:  0.098, y:  0.05, z: -0.04, r: 0.102, th: 0.026, sag:  0.015, hole: 0,     rx:  0.08, rz:  2.58, exZ: 0.15 },
      // M6: Giant Final Primary Concave Concentrator Mirror (facing DOWN toward Wafer, off-axis hole)
      { x:  0.000, y: -0.09, z: -0.02, r: 0.168, th: 0.032, sag:  0.026, hole: 0.036, rx:  0.05, rz:  Math.PI, exZ: 0.16 },
      // M5: Lower small convex secondary mirror facing UP into M6
      { x:  0.000, y: -0.23, z: -0.01, r: 0.074, th: 0.022, sag: -0.012, hole: 0,     rx: -0.06, rz:  0.00, exZ: 0.12 }
    ];

    var mirrorGroups = [];
    var mirrorBaseZs = [];
    var mirrorExZs = [];

    for (var mi = 0; mi < mirrorSpecs.length; mi++) {
      var ms = mirrorSpecs[mi];
      var mHold = new THREE.Group();
      mHold.position.set(ms.x, ms.y, ms.z);

      var mir = buildOpticalMirror(ms.r, ms.th, ms.sag, ms.hole, 22);
      mir.rotation.x = ms.rx;
      mir.rotation.z = ms.rz;
      mHold.add(mir);

      // Pair of precision piezo/Lorentz hexapod actuator struts anchoring mirror to barrel rear
      var anchorX = ms.x < 0 ? -0.22 : (ms.x > 0 ? 0.22 : 0.18);
      mHold.add(makeBeamSegment([0, 0, -0.01], [anchorX - ms.x, 0.02, -0.17 - ms.z], 0.008, 0.008, MAT.brass, 6));
      mHold.add(makeBeamSegment([0, 0, -0.01], [anchorX - ms.x, -0.02, -0.17 - ms.z], 0.008, 0.008, MAT.steelLight, 6));

      group.add(mHold);
      mirrorGroups.push(mHold);
      mirrorBaseZs.push(ms.z);
      mirrorExZs.push(ms.exZ);
    }

    // 3. Translucent Folded 13.5 nm EUV Exposure Optical Ray Path (Reticle -> M1..M6 -> Wafer Focus)
    var beamGroup = new THREE.Group();
    var rayPts = [
      [ 0.00,  0.64,  0.00], // Entrance from Reticle
      [-0.095, 0.44, -0.04], // M1
      [ 0.100, 0.32, -0.04], // M2
      [-0.100, 0.18, -0.04], // M3
      [ 0.098, 0.05, -0.04], // M4
      [ 0.000,-0.23, -0.01], // M5
      [ 0.000,-0.09, -0.02], // M6
      [ 0.000,-0.53,  0.00]  // Final 4x demagnified focus onto Expose Wafer
    ];
    var rayRadii = [0.026, 0.032, 0.028, 0.036, 0.032, 0.030, 0.072, 0.012];
    for (var bi = 0; bi < rayPts.length - 1; bi++) {
      beamGroup.add(makeBeamSegment(rayPts[bi], rayPts[bi + 1], rayRadii[bi], rayRadii[bi + 1], MAT.euvBeam, 12));
    }
    group.add(beamGroup);

    // 4. Removable Front Thermal Shield Baffle (slides gently forward-right onExplode)
    var shieldGeo = createCutawayBarrelGeo(rOut + 0.012, rOut - 0.002, bodyH - 0.14, 'y', -Math.PI * 0.5 - 0.46, -Math.PI * 0.5 + 0.46, 12);
    var shieldMesh = enableShadows(new THREE.Mesh(shieldGeo, MAT.viewportGlass));
    shieldMesh.position.set(0, yMid, 0);
    group.add(shieldMesh);

    // Smooth onExplode: mirrors gently step forward from cutaway barrel for crisp inspection
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      for (var k = 0; k < mirrorGroups.length; k++) {
        mirrorGroups[k].position.z = mirrorBaseZs[k] + mirrorExZs[k] * u;
      }
      shieldMesh.position.z = 0.26 * u;
    };

    return group;
  }

  // ===========================================================================
  // 5A. STAGE PART A: Upper Reticle Stage (Linear Motors, Chuck, EUV Photomask)
  // Bounds: X [-0.55, +0.25], Y [+0.75, +1.07], Z [CORE_Z-0.42, CORE_Z+0.42]
  // ===========================================================================
  function buildReticleStage() {
    var group = new THREE.Group();
    group.name = 'Upper_Reticle_Stage';
    group.position.set(OPT_X, 0, CORE_Z);

    // 1. Twin Granite/Ceramic Longitudinal Z-Scan Guideway Beams: X = -0.33 and +0.33
    group.add(makeBox(0.11, 0.14, 0.82, MAT.granite, -0.33, 0.85, 0));
    group.add(makeBox(0.11, 0.14, 0.82, MAT.granite,  0.33, 0.85, 0));
    // Front & rear end-stop bridge crossbars
    group.add(makeBox(0.77, 0.08, 0.06, MAT.steelMid, 0, 0.85, -0.38));
    group.add(makeBox(0.77, 0.08, 0.06, MAT.steelMid, 0, 0.85,  0.38));

    // Copper-wound Lorentz Linear Motor Stator Coils lining both inner guideways
    var coils = [];
    for (var cz = -0.30; cz <= 0.31; cz += 0.075) {
      coils.push({ x: -0.265, y: 0.85, z: cz, sx: 0.022, sy: 0.085, sz: 0.052 });
      coils.push({ x:  0.265, y: 0.85, z: cz, sx: 0.022, sy: 0.085, sz: 0.052 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.copper, coils));

    // Steel linear bearing precision guide rails on top of both beams
    group.add(makeBox(0.028, 0.022, 0.78, MAT.steelLight, -0.33, 0.93, 0));
    group.add(makeBox(0.028, 0.022, 0.78, MAT.steelLight,  0.33, 0.93, 0));

    // 2. REMA (Reticle Masking) Dynamic Exposure Slit Blades below reticle plane: Y = +0.765
    group.add(makeBox(0.46, 0.016, 0.14, MAT.steelDark, 0, 0.765, -0.14));
    group.add(makeBox(0.46, 0.016, 0.14, MAT.steelDark, 0, 0.765,  0.14));
    group.add(makeBox(0.12, 0.018, 0.14, MAT.brass, -0.17, 0.765, 0));
    group.add(makeBox(0.12, 0.018, 0.14, MAT.brass,  0.17, 0.765, 0));

    // 3. Moving Reticle Carrier Bridge & Electrostatic Reticle Chuck
    var carrier = new THREE.Group();
    // Lightweight machined ceramic carriage spanning between the twin Z rails
    carrier.add(makeBox(0.74, 0.075, 0.34, MAT.ceramic, 0, 0.965, 0));
    // Twin linear slider blocks wrapping around left/right guide rails
    carrier.add(makeBox(0.13, 0.095, 0.30, MAT.steelLight, -0.33, 0.945, 0));
    carrier.add(makeBox(0.13, 0.095, 0.30, MAT.steelLight,  0.33, 0.945, 0));
    // Top stiffening ribs & interferometer reference mirrors on front/back edges
    carrier.add(makeBox(0.48, 0.036, 0.022, MAT.steelLight, 0, 1.02, -0.15));
    carrier.add(makeBox(0.48, 0.036, 0.022, MAT.steelLight, 0, 1.02,  0.15));
    carrier.add(makeBox(0.40, 0.045, 0.014, MAT.mirrorBragg, 0, 0.97, 0.176));

    // Electrostatic clamping chuck plate (underside of carrier: Y = +0.90..+0.93)
    carrier.add(makeBox(0.32, 0.030, 0.30, MAT.steelMid, 0, 0.915, 0));

    // 4. Reflective 6-inch EUV Photomask (Reticle) clamped face-down beneath chuck
    var reticleGrp = new THREE.Group();
    reticleGrp.position.set(0, 0.878, 0);
    // Low-Thermal-Expansion Glass (ULE) quartz reticle plate
    reticleGrp.add(makeBox(0.26, 0.024, 0.26, MAT.reticleQuartz, 0, 0, 0));
    // Patterned reflective multilayer & chrome absorber die field on underside (facing POB)
    reticleGrp.add(makeBox(0.21, 0.004, 0.21, MAT.reticleChrome, 0, -0.013, 0));
    // Fine micro-circuit sub-pattern relief tiles on reticle active face
    var maskDies = [];
    for (var mx = -1; mx <= 1; mx++) {
      for (var mz = -1; mz <= 1; mz++) {
        maskDies.push({ x: mx * 0.064, y: -0.016, z: mz * 0.064, sx: 0.048, sy: 0.003, sz: 0.048 });
      }
    }
    reticleGrp.add(buildInstanced(GEO_BOX, MAT.mirrorBragg, maskDies));
    // Thin metallic pellicle frame rim
    reticleGrp.add(makeBox(0.25, 0.006, 0.012, MAT.steelLight, 0, -0.018, -0.12));
    reticleGrp.add(makeBox(0.25, 0.006, 0.012, MAT.steelLight, 0, -0.018,  0.12));
    carrier.add(reticleGrp);

    group.add(carrier);

    // Flexible vacuum drag-chain cable loop along rear-right side
    group.add(makePipe([
      [0.34, 0.86, -0.36],
      [0.37, 0.96, -0.28],
      [0.35, 0.99, -0.14]
    ], 0.011, MAT.rubberBellow, 12, 6));

    // Smooth onExplode: Reticle carriage scans forward and drops the EUV Reticle slightly below chuck
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      carrier.position.z = 0.14 * u;
      reticleGrp.position.y = 0.878 - 0.065 * u;
    };

    return group;
  }

  // ===========================================================================
  // 5B. STAGE PART B: Lower Dual-Stage Wafer Stage (Expose + Measure Chucks)
  // Bounds: X [-0.58, +0.62], Y [-0.92, -0.54], Z [CORE_Z-0.44, CORE_Z+0.44]
  // ===========================================================================
  function buildDualWaferStage() {
    var group = new THREE.Group();
    group.name = 'Lower_Dual_Wafer_Stage';

    // 1. Heavy Planar-Motor Magnetic Stator Base Platen: X [-0.58, +0.62], Y [-0.92, -0.82]
    var platCX = 0.02;
    group.add(makeBox(1.18, 0.082, 0.84, MAT.granite, platCX, -0.878, CORE_Z));
    // Machined perimeter cooling/power rail trim around stator platen
    group.add(makeBox(1.20, 0.036, 0.030, MAT.steelMid, platCX, -0.86, CORE_Z - 0.425));
    group.add(makeBox(1.20, 0.036, 0.030, MAT.steelMid, platCX, -0.86, CORE_Z + 0.425));
    group.add(makeBox(0.030, 0.036, 0.84, MAT.copper, -0.575, -0.86, CORE_Z));
    group.add(makeBox(0.030, 0.036, 0.84, MAT.copper,  0.615, -0.86, CORE_Z));

    // Halbach Permanent-Magnet Checkerboard Array on top surface of planar stator: Y = -0.833
    var magA = [];
    var magB = [];
    var nx = 14;
    var nz = 10;
    var tileW = 1.08 / nx;
    var tileD = 0.74 / nz;
    for (var ix = 0; ix < nx; ix++) {
      for (var iz = 0; iz < nz; iz++) {
        var mx = (platCX - 0.54) + (ix + 0.5) * tileW;
        var mz = (CORE_Z - 0.37) + (iz + 0.5) * tileD;
        var item = { x: mx, y: -0.832, z: mz, sx: tileW * 0.90, sy: 0.010, sz: tileD * 0.90 };
        if ((ix + iz) % 2 === 0) magA.push(item);
        else magB.push(item);
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.magnetA, magA));
    group.add(buildInstanced(GEO_BOX, MAT.magnetB, magB));

    // Helper to build one ultra-precision 6-DOF Wafer Stage Chuck + 300mm Silicon Wafer
    function makeWaferChuck(cx, isExpose) {
      var chuck = new THREE.Group();
      chuck.position.set(cx, 0, CORE_Z);

      // Lower magnetic levitation forcer coil footplate: Y [-0.818, -0.778]
      chuck.add(makeBox(0.41, 0.040, 0.41, MAT.copperDark, 0, -0.798, 0));
      // Four corner voice-coil Lorentz micro-actuators: Y [-0.778, -0.718]
      var acts = [];
      for (var ax = -1; ax <= 1; ax += 2) {
        for (var az = -1; az <= 1; az += 2) {
          acts.push({ x: ax * 0.165, y: -0.748, z: az * 0.165, sx: 0.036, sy: 0.056, sz: 0.036 });
        }
      }
      chuck.add(buildInstanced(GEO_CYL12, MAT.brass, acts));

      // Hollow lightweighted ceramic Mirror-Block carrier: Y [-0.728, -0.600]
      chuck.add(makeBox(0.42, 0.128, 0.42, MAT.ceramic, 0, -0.664, 0));
      // Polished optical interferometer plane mirrors bonded onto sides of mirror block
      chuck.add(makeBox(0.36, 0.092, 0.012, MAT.mirrorBragg, 0, -0.664,  0.214));
      chuck.add(makeBox(0.36, 0.092, 0.012, MAT.mirrorBragg, 0, -0.664, -0.214));
      chuck.add(makeBox(0.012, 0.092, 0.36, MAT.mirrorBragg, isExpose ? -0.214 : 0.214, -0.664, 0));

      // Circular Electrostatic Wafer Table (with radial burl pins revealed when wafer lifts!)
      chuck.add(makeCyl(0.184, 0.192, 0.024, 24, MAT.steelLight, 0, -0.588, 0));
      var pins = [];
      for (var pr = 0; pr < 12; pr++) {
        var pa = (pr / 12) * Math.PI * 2;
        pins.push({ x: Math.cos(pa) * 0.13, y: -0.573, z: Math.sin(pa) * 0.13, sx: 0.009, sy: 0.008, sz: 0.009 });
      }
      chuck.add(buildInstanced(GEO_CYL8, MAT.brass, pins));

      // Corner TIS (Transmission Image Sensor) calibration fiducial plate
      chuck.add(makeBox(0.055, 0.012, 0.040, MAT.brass, isExpose ? 0.16 : -0.16, -0.594, 0.16));

      // 300mm Silicon Wafer sitting atop electrostatic wafer table: Y = -0.562
      var wafer = buildSiliconWafer(0.172, 0.012);
      wafer.position.set(0, -0.562, 0);
      chuck.add(wafer);

      return { chuck: chuck, wafer: wafer, baseX: cx };
    }

    // Chuck 1 (Expose Side under POB at OPT_X = -0.15) & Chuck 2 (Measure Side under Align at MEAS_X = +0.36)
    var exposeUnit = makeWaferChuck(OPT_X, true);
    var measureUnit = makeWaferChuck(MEAS_X, false);
    group.add(exposeUnit.chuck);
    group.add(measureUnit.chuck);

    // Rear flexible water/vacuum cable umbilical loops
    group.add(makePipe([
      [-0.50, -0.84, CORE_Z - 0.36],
      [-0.36, -0.74, CORE_Z - 0.38],
      [-0.22, -0.70, CORE_Z - 0.22]
    ], 0.011, MAT.rubberBellow, 12, 6));
    group.add(makePipe([
      [ 0.56, -0.84, CORE_Z - 0.36],
      [ 0.48, -0.74, CORE_Z - 0.38],
      [ 0.38, -0.70, CORE_Z - 0.22]
    ], 0.011, MAT.rubberBellow, 12, 6));

    // Smooth onExplode: wafers hover slightly above chucks & twin chucks spread apart gently
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      exposeUnit.wafer.position.y = -0.562 + 0.095 * u;
      measureUnit.wafer.position.y = -0.562 + 0.095 * u;
      exposeUnit.chuck.position.x = exposeUnit.baseX - 0.055 * u;
      measureUnit.chuck.position.x = measureUnit.baseX + 0.055 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. ALIGN: Wafer Alignment Optics, Grazing-Incidence Level Sensor & Encoders
  // Bounds: X [+0.16, +0.62], Y [-0.40, -0.05], Z [CORE_Z-0.34, CORE_Z+0.34]
  // Mounted directly beneath Metrology Frame right deck & above Measure Wafer Chuck
  // ===========================================================================
  function buildAlignmentSensors() {
    var group = new THREE.Group();
    group.name = 'Alignment_And_Leveling_Sensors';

    // 1. Machined Invar Kinematic Sensor Mounting Baseplate: Y [-0.08, -0.05]
    group.add(makeBox(0.44, 0.028, 0.64, MAT.invar, 0.39, -0.066, CORE_Z));
    // Three brass kinematic ball-mount seats on top face
    var mounts = [
      { x: 0.22, y: -0.049, z: CORE_Z - 0.24, sx: 0.024, sy: 0.008, sz: 0.024 },
      { x: 0.56, y: -0.049, z: CORE_Z - 0.24, sx: 0.024, sy: 0.008, sz: 0.024 },
      { x: 0.39, y: -0.049, z: CORE_Z + 0.26, sx: 0.024, sy: 0.008, sz: 0.024 }
    ];
    group.add(buildInstanced(GEO_DISC16, MAT.brass, mounts));

    // 2. Central Multi-Wavelength Optical Alignment Microscope Column: center (MEAS_X, CORE_Z)
    group.add(makeBox(0.15, 0.08, 0.15, MAT.chassisSlate, MEAS_X, -0.12, CORE_Z));
    group.add(makeCyl(0.058, 0.064, 0.11, 18, MAT.titanium, MEAS_X, -0.215, CORE_Z));
    group.add(makeCyl(0.068, 0.068, 0.018, 18, MAT.brass, MEAS_X, -0.265, CORE_Z));
    group.add(makeCyl(0.046, 0.036, 0.09, 16, MAT.steelMid, MEAS_X, -0.320, CORE_Z));
    // Anti-reflective objective optical lens at nozzle tip
    group.add(makeCyl(0.028, 0.028, 0.016, 16, MAT.mirrorBragg, MEAS_X, -0.372, CORE_Z));
    // Vertical alignment probing laser ray down to measure wafer surface
    group.add(makeBeamSegment([MEAS_X, -0.38, CORE_Z], [MEAS_X, -0.54, CORE_Z], 0.010, 0.005, MAT.alignBeam, 10));

    // 3. Grazing-Incidence Optical Topography / Level Sensor Pair (Left Emitter + Right Receiver)
    var leftArm = new THREE.Group();
    leftArm.position.set(0.22, -0.22, CORE_Z + 0.04);
    leftArm.rotation.z = 0.52;
    leftArm.add(makeBox(0.068, 0.17, 0.072, MAT.steelLight, 0, 0, 0));
    leftArm.add(makeCyl(0.024, 0.020, 0.07, 12, MAT.chassisSlate, 0, -0.11, 0));
    leftArm.add(makeCyl(0.026, 0.026, 0.014, 12, MAT.brass, 0, -0.08, 0));
    group.add(leftArm);

    var rightArm = new THREE.Group();
    rightArm.position.set(0.50, -0.22, CORE_Z + 0.04);
    rightArm.rotation.z = -0.52;
    rightArm.add(makeBox(0.068, 0.17, 0.072, MAT.steelLight, 0, 0, 0));
    rightArm.add(makeCyl(0.024, 0.020, 0.07, 12, MAT.chassisSlate, 0, -0.11, 0));
    rightArm.add(makeCyl(0.026, 0.026, 0.014, 12, MAT.brass, 0, -0.08, 0));
    group.add(rightArm);

    // Grazing-incidence V-shaped leveling laser rays meeting on Measure Wafer surface
    group.add(makeBeamSegment([0.27, -0.34, CORE_Z + 0.04], [MEAS_X, -0.54, CORE_Z + 0.04], 0.006, 0.005, MAT.laserBeam, 8));
    group.add(makeBeamSegment([MEAS_X, -0.54, CORE_Z + 0.04], [0.45, -0.34, CORE_Z + 0.04], 0.005, 0.006, MAT.laserBeam, 8));

    // 4. Four Laser Interferometer / 2D Grating Encoder Readhead Modules
    var heads = [
      { x: 0.24, y: -0.17, z: CORE_Z - 0.23 },
      { x: 0.52, y: -0.17, z: CORE_Z - 0.23 },
      { x: 0.24, y: -0.17, z: CORE_Z + 0.24 },
      { x: 0.52, y: -0.17, z: CORE_Z + 0.24 }
    ];
    var headBodies = [];
    var headPrisms = [];
    var headLeds = [];
    for (var hi = 0; hi < heads.length; hi++) {
      var h = heads[hi];
      headBodies.push({ x: h.x, y: h.y, z: h.z, sx: 0.082, sy: 0.15, sz: 0.074 });
      headPrisms.push({ x: h.x, y: h.y - 0.082, z: h.z, sx: 0.048, sy: 0.020, sz: 0.048 });
      headLeds.push({ x: h.x, y: h.y + 0.04, z: h.z + 0.039, sx: 0.032, sy: 0.012, sz: 0.006 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelMid, headBodies));
    group.add(buildInstanced(GEO_BOX, MAT.brass, headPrisms));
    group.add(buildInstanced(GEO_BOX, MAT.ledGreen, headLeds));

    // Shielded fiber-optic sensor leads routed cleanly across mounting plate
    group.add(makePipe([
      [0.24, -0.10, CORE_Z - 0.22],
      [0.36, -0.10, CORE_Z - 0.14],
      [0.52, -0.10, CORE_Z - 0.22]
    ], 0.007, MAT.coolPipe, 12, 6));
    group.add(makePipe([
      [0.24, -0.10, CORE_Z + 0.22],
      [0.36, -0.10, CORE_Z + 0.16],
      [0.52, -0.10, CORE_Z + 0.22]
    ], 0.007, MAT.coolPipe, 12, 6));

    return group;
  }

  // ===========================================================================
  // 7. WHANDLER: Wafer Transfer SCARA Robot, Vacuum Load-Lock & 3 FOUP Load Ports
  // Bounds: X [+0.84, +1.92], Y [-1.28, +0.36], Z [-0.12, +1.06]
  // Base skid starts at X = +0.98 (strictly outside Base Frame X_max = +0.96)
  // ===========================================================================
  function buildWaferHandler() {
    var group = new THREE.Group();
    group.name = 'Wafer_Handler_And_FOUP_Interface';

    // 1. Vacuum Load-Lock & Slit Valve Transfer Chamber: X [+0.84, +1.22], Y [-0.78, -0.36]
    // Docks squarely against Main Vessel's right Wafer Slit Valve at X = +0.82, Y = -0.58
    group.add(makeBox(0.36, 0.032, 0.54, MAT.steelHull, 1.03, -0.76, CORE_Z)); // floor
    group.add(makeBox(0.36, 0.032, 0.54, MAT.steelHull, 1.03, -0.38, CORE_Z)); // roof
    group.add(makeBox(0.36, 0.36, 0.028, MAT.steelMid,  1.03, -0.57, CORE_Z - 0.256)); // rear wall
    // Front transparent vacuum inspection pane on load-lock
    group.add(makeBox(0.30, 0.30, 0.010, MAT.viewportGlass, 1.03, -0.57, CORE_Z + 0.26));
    // Mating flange collar on -X side docking to vessel
    group.add(makeBox(0.035, 0.26, 0.52, MAT.steelLight, 0.858, -0.57, CORE_Z));
    // Dual-slot internal wafer elevator buffer rack inside load-lock
    group.add(makeBox(0.24, 0.012, 0.32, MAT.steelLight, 1.03, -0.62, CORE_Z));
    group.add(makeBox(0.24, 0.012, 0.32, MAT.steelLight, 1.03, -0.52, CORE_Z));
    // Roughing vacuum pump cylinder tucked beneath load-lock (X = +1.08, strictly > +0.98)
    group.add(makeCyl(0.075, 0.075, 0.16, 14, MAT.steelDark, 1.09, -0.86, CORE_Z - 0.08));

    // 2. Cutaway Cleanroom EFEM Enclosure & Lower Pneumatic Base: X [+0.98, +1.90], Y [-1.28, +0.36]
    // Lower equipment cabinet base: Y [-1.24, -0.94]
    group.add(makeBox(0.90, 0.30, 0.82, MAT.cabinetShell, 1.44, -1.09, CORE_Z + 0.04));
    group.add(makeBox(0.86, 0.20, 0.016, MAT.chassisSlate, 1.44, -1.09, CORE_Z + 0.452));
    // Four leveling feet: Y [-1.28, -1.24]
    var wFeet = [
      { x: 1.04, y: -1.26, z: CORE_Z - 0.30, sx: 0.05, sy: 0.04, sz: 0.05 },
      { x: 1.84, y: -1.26, z: CORE_Z - 0.30, sx: 0.05, sy: 0.04, sz: 0.05 },
      { x: 1.04, y: -1.26, z: CORE_Z + 0.38, sx: 0.05, sy: 0.04, sz: 0.05 },
      { x: 1.84, y: -1.26, z: CORE_Z + 0.38, sx: 0.05, sy: 0.04, sz: 0.05 }
    ];
    group.add(buildInstanced(GEO_DISC16, MAT.steelDark, wFeet));

    // EFEM structural corner posts & cutaway rear/right panels: Y [-0.94, +0.20]
    var posts = [
      { x: 1.24, y: -0.37, z: CORE_Z - 0.34, sx: 0.045, sy: 1.14, sz: 0.045 },
      { x: 1.88, y: -0.37, z: CORE_Z - 0.34, sx: 0.045, sy: 1.14, sz: 0.045 },
      { x: 1.88, y: -0.37, z: CORE_Z + 0.42, sx: 0.045, sy: 1.14, sz: 0.045 },
      { x: 1.04, y: -0.37, z: CORE_Z + 0.42, sx: 0.045, sy: 1.14, sz: 0.045 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.cabinetTrim, posts));
    // Rear EFEM wall & right side cutaway glass panel
    group.add(makeBox(0.68, 1.12, 0.032, MAT.cabinetShell, 1.56, -0.37, CORE_Z - 0.34));
    group.add(makeBox(0.012, 0.96, 0.70, MAT.viewportGlass, 1.88, -0.37, CORE_Z + 0.04));

    // Top FFU (Fan Filter Unit) HEPA Hood Crown: Y [+0.20, +0.34]
    group.add(makeBox(0.88, 0.13, 0.80, MAT.cabinetShell, 1.46, 0.265, CORE_Z + 0.04));
    // HEPA louver grid bars on top of FFU
    var ffuLouvers = [];
    for (var lx = 1.10; lx <= 1.82; lx += 0.12) {
      ffuLouvers.push({ x: lx, y: 0.335, z: CORE_Z + 0.04, sx: 0.06, sy: 0.012, sz: 0.66 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.cabinetTrim, ffuLouvers));

    // Compact Cleanroom Signal Tower on outer front-right crown corner
    group.add(makeCyl(0.022, 0.022, 0.04, 10, MAT.steelMid, 1.86, 0.35, CORE_Z + 0.38));
    group.add(makeCyl(0.024, 0.024, 0.035, 10, MAT.ledGreen, 1.86, 0.385, CORE_Z + 0.38));
    group.add(makeCyl(0.024, 0.024, 0.035, 10, MAT.ledAmber, 1.86, 0.420, CORE_Z + 0.38));

    // 3. Articulated Dual-Blade SCARA Wafer Transfer Robot inside EFEM bay
    var robotBase = new THREE.Group();
    robotBase.position.set(1.48, -0.94, CORE_Z + 0.06);
    // Vertical Z-theta stainless lift column
    robotBase.add(makeCyl(0.072, 0.086, 0.34, 16, MAT.steelLight, 0, 0.17, 0));
    robotBase.add(makeCyl(0.092, 0.092, 0.036, 16, MAT.steelDark, 0, 0.02, 0));

    // Pivoting upper SCARA arm assembly (animates smoothly onExplode!)
    var scaraPivot = new THREE.Group();
    scaraPivot.position.set(0, 0.35, 0);
    // Shoulder housing & upper link arm pointing toward load-lock / FOUPs
    scaraPivot.add(makeCyl(0.064, 0.064, 0.06, 14, MAT.steelMid, 0, 0, 0));
    scaraPivot.add(makeBox(0.28, 0.044, 0.095, MAT.ceramic, -0.14, 0.01, 0));
    // Elbow bearing cap
    scaraPivot.add(makeCyl(0.052, 0.052, 0.066, 14, MAT.steelLight, -0.28, 0.015, 0));
    // Forearm link & forked ceramic end-effector blade carrying a live 300mm silicon wafer!
    var forearm = new THREE.Group();
    forearm.position.set(-0.28, 0.052, 0);
    forearm.rotation.y = 0.42;
    forearm.add(makeBox(0.22, 0.030, 0.072, MAT.steelLight, 0.11, 0, 0));
    // Forked ceramic end-effector paddles
    forearm.add(makeBox(0.18, 0.010, 0.024, MAT.ceramic, 0.27, 0.010, -0.052));
    forearm.add(makeBox(0.18, 0.010, 0.024, MAT.ceramic, 0.27, 0.010,  0.052));
    forearm.add(makeBox(0.045, 0.014, 0.135, MAT.steelMid, 0.19, 0.008, 0));
    // Live 300mm silicon wafer held on robot blade
    var liveWafer = buildSiliconWafer(0.148, 0.010);
    liveWafer.position.set(0.30, 0.022, 0);
    forearm.add(liveWafer);
    scaraPivot.add(forearm);
    robotBase.add(scaraPivot);
    group.add(robotBase);

    // Optical Wafer Pre-Aligner Station beside robot at (1.72, -0.78, CORE_Z - 0.16)
    group.add(makeCyl(0.068, 0.080, 0.28, 14, MAT.steelMid, 1.72, -0.80, CORE_Z - 0.16));
    group.add(makeCyl(0.095, 0.095, 0.018, 16, MAT.ceramic, 1.72, -0.65, CORE_Z - 0.16));
    group.add(makeBox(0.036, 0.09, 0.036, MAT.chassisSlate, 1.72, -0.60, CORE_Z - 0.26));

    // 4. Three (3) Front-Facing 300mm FOUP Load Ports & Translucent Wafer Cassettes
    // Positioned at Z [CORE_Z + 0.44, CORE_Z + 0.78] = [+0.72, +1.06]
    var foupGroup = new THREE.Group();
    var foupXs = [1.14, 1.46, 1.78];
    var foupWafers = [];
    var foupLeds = [];
    var foupHandles = [];

    for (var fi = 0; fi < foupXs.length; fi++) {
      var fx = foupXs[fi];
      // Load-port docking pedestal & operator control fascia: Y [-1.24, -0.70]
      group.add(makeBox(0.26, 0.52, 0.30, MAT.cabinetShell, fx, -0.98, CORE_Z + 0.58));
      group.add(makeBox(0.27, 0.032, 0.32, MAT.steelLight, fx, -0.71, CORE_Z + 0.58));
      // Front status LED bar on load port
      foupLeds.push({ x: fx, y: -0.76, z: CORE_Z + 0.735, sx: 0.16, sy: 0.018, sz: 0.010 });

      // Translucent FOUP Pod Shell resting on docking table: Y [-0.69, -0.27]
      foupGroup.add(makeBox(0.24, 0.022, 0.26, MAT.steelMid, fx, -0.68, CORE_Z + 0.58)); // pod base
      foupGroup.add(makeBox(0.24, 0.022, 0.26, MAT.cabinetShell, fx, -0.28, CORE_Z + 0.58)); // pod lid
      foupGroup.add(makeBox(0.24, 0.38, 0.25, MAT.foupShell, fx, -0.48, CORE_Z + 0.58)); // translucent shell
      // Top OHT (Overhead Hoist Transport) mushroom gripper flange
      foupHandles.push({ x: fx, y: -0.245, z: CORE_Z + 0.58, sx: 0.10, sy: 0.024, sz: 0.10 });
      foupHandles.push({ x: fx, y: -0.264, z: CORE_Z + 0.58, sx: 0.045, sy: 0.020, sz: 0.045 });

      // Stack of 10 visible 300mm Silicon Wafers inside each FOUP cassette
      for (var wi = 0; wi < 10; wi++) {
        foupWafers.push({
          x: fx,
          y: -0.64 + wi * 0.035,
          z: CORE_Z + 0.58,
          sx: 0.102, sy: 0.007, sz: 0.102
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.ledCyan, foupLeds));
    foupGroup.add(buildInstanced(GEO_DISC16, MAT.siliconWafer, foupWafers));
    foupGroup.add(buildInstanced(GEO_BOX, MAT.steelDark, foupHandles));
    group.add(foupGroup);

    // Smooth onExplode: SCARA robot arm swings gracefully & FOUP pods glide forward off dock
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      scaraPivot.rotation.y = -0.32 * u;
      forearm.rotation.y = 0.42 + 0.36 * u;
      foupGroup.position.z = 0.14 * u;
    };

    return group;
  }

  // ===========================================================================
  // 8. RHANDLER: Reticle Library Stocker, Dual-Pod Opener & Vacuum Transfer Arm
  // Bounds: X [-1.88, -0.84], Y [+0.16, +1.24], Z [CORE_Z-0.38, CORE_Z+0.38]
  // Cleanly positioned above Source (Y_max = +0.04) with 0.12 vertical gap
  // ===========================================================================
  function buildReticleHandler() {
    var group = new THREE.Group();
    group.name = 'Reticle_Handler_And_Library';

    // 1. Cantilevered Structural Support Chassis & Gusset Brackets: Y [+0.16, +0.26]
    group.add(makeBox(0.98, 0.068, 0.72, MAT.steelMid, -1.35, 0.21, CORE_Z));
    // Inner gusset brackets anchoring to the upper-left side of the main vessel
    group.add(makeBox(0.05, 0.36, 0.56, MAT.steelLight, -0.87, 0.38, CORE_Z));
    group.add(makeBeamSegment([-0.89, 0.22, CORE_Z - 0.24], [-1.24, 0.22, CORE_Z - 0.24], 0.022, 0.022, MAT.steelMid, 8));
    group.add(makeBeamSegment([-0.89, 0.22, CORE_Z + 0.24], [-1.24, 0.22, CORE_Z + 0.24], 0.022, 0.022, MAT.steelMid, 8));

    // 2. Cutaway Reticle Library Enclosure: X [-1.86, -1.24], Y [+0.24, +1.18]
    // Rear, left, top, bottom cleanroom walls; open cutaway front (+Z) with framing rails
    group.add(makeBox(0.62, 0.90, 0.030, MAT.cabinetShell, -1.55, 0.70, CORE_Z - 0.345));
    group.add(makeBox(0.032, 0.90, 0.70, MAT.cabinetShell, -1.85, 0.70, CORE_Z));
    group.add(makeBox(0.64, 0.065, 0.72, MAT.cabinetShell, -1.55, 1.155, CORE_Z));
    // Structural front framing rails & translucent cutaway side strip
    group.add(makeBox(0.042, 0.90, 0.042, MAT.cabinetTrim, -1.84, 0.70, CORE_Z + 0.34));
    group.add(makeBox(0.042, 0.90, 0.042, MAT.cabinetTrim, -1.26, 0.70, CORE_Z + 0.34));
    group.add(makeBox(0.54, 0.84, 0.008, MAT.viewportGlass, -1.55, 0.70, CORE_Z + 0.34));

    // Top OHT Reticle Pod Load Port on library roof: Y [+1.18, +1.25]
    group.add(makeBox(0.28, 0.045, 0.28, MAT.steelLight, -1.62, 1.205, CORE_Z + 0.08));
    group.add(makeBox(0.20, 0.018, 0.014, MAT.ledGreen, -1.62, 1.21, CORE_Z + 0.225));

    // 3. Eight-Slot Dual-Column EUV Dual-Pod Reticle Library Stocker inside cabinet
    var podShells = [];
    var podLids = [];
    var podReticles = [];
    var shelfBars = [];
    for (var col = 0; col < 2; col++) {
      var px = -1.70 + col * 0.26;
      for (var slot = 0; slot < 4; slot++) {
        var py = 0.34 + slot * 0.19;
        shelfBars.push({ x: px, y: py - 0.036, z: CORE_Z - 0.02, sx: 0.22, sy: 0.012, sz: 0.38 });
        // Leave slot (col=1, slot=2) held on the active elevator!
        if (col === 1 && slot === 2) continue;
        podShells.push({ x: px, y: py, z: CORE_Z - 0.02, sx: 0.185, sy: 0.048, sz: 0.20 });
        podLids.push({ x: px, y: py + 0.028, z: CORE_Z - 0.02, sx: 0.175, sy: 0.016, sz: 0.19 });
        podReticles.push({ x: px, y: py + 0.004, z: CORE_Z + 0.078, sx: 0.13, sy: 0.012, sz: 0.012 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelMid, shelfBars));
    group.add(buildInstanced(GEO_BOX, MAT.chassisSlate, podShells));
    group.add(buildInstanced(GEO_BOX, MAT.steelLight, podLids));
    group.add(buildInstanced(GEO_BOX, MAT.reticleChrome, podReticles));

    // Vertical Reticle Pod Elevator Rail & Moving Carrier Pod (animates onExplode!)
    group.add(makeCyl(0.014, 0.014, 0.82, 10, MAT.steelLight, -1.33, 0.70, CORE_Z + 0.18));
    var elevPod = new THREE.Group();
    elevPod.position.set(-1.44, 0.72, CORE_Z + 0.14);
    elevPod.add(makeBox(0.19, 0.024, 0.21, MAT.steelLight, 0, -0.028, 0));
    elevPod.add(makeBox(0.185, 0.048, 0.20, MAT.chassisSlate, 0, 0.010, 0));
    elevPod.add(makeBox(0.175, 0.016, 0.19, MAT.brass, 0, 0.040, 0));
    group.add(elevPod);

    // 4. EUV Dual-Pod Opener & Optical Particle Inspection Station: X [-1.24, -1.04]
    group.add(makeBox(0.20, 0.36, 0.44, MAT.steelHull, -1.14, 0.76, CORE_Z - 0.06));
    // Inspection optical arch with glowing green particle-scan stripe
    group.add(makeBox(0.16, 0.036, 0.30, MAT.chassisSlate, -1.14, 0.96, CORE_Z));
    group.add(makeBox(0.12, 0.008, 0.22, MAT.alignBeam, -1.14, 0.90, CORE_Z));
    // Nitrogen purge manifold tubes on underside of opener
    group.add(makePipe([
      [-1.16, 0.56, CORE_Z - 0.14],
      [-1.16, 0.38, CORE_Z - 0.14],
      [-1.24, 0.30, CORE_Z - 0.20]
    ], 0.009, MAT.coolPipe, 10, 6));

    // 5. Vacuum Reticle Load-Lock & Articulated Reticle Transfer Fork: X [-1.04, -0.84], Y [+0.74, +0.98]
    // Docks squarely against Main Vessel's upper-left Reticle Gate Valve at X = -0.82, Y = +0.86
    group.add(makeBox(0.20, 0.026, 0.42, MAT.steelHull, -0.94, 0.74, CORE_Z));
    group.add(makeBox(0.20, 0.026, 0.42, MAT.steelHull, -0.94, 0.98, CORE_Z));
    group.add(makeBox(0.20, 0.22, 0.024, MAT.steelMid,  -0.94, 0.86, CORE_Z - 0.198));
    group.add(makeBox(0.032, 0.22, 0.42, MAT.steelLight, -0.854, 0.86, CORE_Z));
    group.add(makeBox(0.16, 0.18, 0.008, MAT.viewportGlass, -0.94, 0.86, CORE_Z + 0.198));

    // Parallel-link transfer fork holding an active 6-inch EUV Reticle
    var transferArm = new THREE.Group();
    transferArm.position.set(-0.98, 0.855, CORE_Z);
    transferArm.add(makeBox(0.15, 0.012, 0.022, MAT.ceramic, 0.04, 0, -0.075));
    transferArm.add(makeBox(0.15, 0.012, 0.022, MAT.ceramic, 0.04, 0,  0.075));
    transferArm.add(makeBox(0.035, 0.016, 0.18, MAT.steelLight, -0.03, 0, 0));
    // Active EUV Reticle resting on fork
    transferArm.add(makeBox(0.15, 0.016, 0.15, MAT.reticleQuartz, 0.05, 0.014, 0));
    transferArm.add(makeBox(0.11, 0.004, 0.11, MAT.reticleChrome, 0.05, 0.024, 0));
    group.add(transferArm);

    // Smooth onExplode: library elevator glides upward & reticle transfer fork extends right
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      elevPod.position.y = 0.72 + 0.16 * u;
      transferArm.position.x = -0.98 + 0.12 * u;
    };

    return group;
  }

  // ===========================================================================
  // 9. COOLING: Ultra-Pure Cooling Water Manifold & Hydrogen Gas Utility Cabinet
  // Bounds: X [-1.72, -0.06], Y [-1.28, +1.22], Z [-1.14, -0.58]
  // ===========================================================================
  function buildCoolingAndHydrogenCabinet() {
    var group = new THREE.Group();
    group.name = 'Cooling_Water_And_Hydrogen_Cabinet';

    var cabCX = -0.89;
    var cabCZ = -0.86;
    var cabW = 1.66; // X [-1.72, -0.06]
    var cabD = 0.56; // Z [-1.14, -0.58]

    // 1. Modular Structural Utility Cabinet Frame (Cutaway front to reveal piping & tanks)
    group.add(makeBox(cabW, 0.07, cabD, MAT.granite, cabCX, -1.215, cabCZ)); // base plinth
    group.add(makeBox(cabW, 0.07, cabD, MAT.cabinetShell, cabCX, 1.185, cabCZ)); // roof crown
    group.add(makeBox(cabW, 2.34, 0.032, MAT.cabinetShell, cabCX, -0.015, cabCZ - cabD * 0.5 + 0.016)); // rear wall
    group.add(makeBox(0.036, 2.34, cabD, MAT.cabinetShell, -1.702, -0.015, cabCZ)); // outer left side wall
    // Center structural bay divider & front vertical corner posts
    var frameBars = [
      { x: -1.70, y: -0.015, z: cabCZ + cabD * 0.5 - 0.022, sx: 0.044, sy: 2.34, sz: 0.044 },
      { x: -0.90, y: -0.015, z: cabCZ + cabD * 0.5 - 0.022, sx: 0.040, sy: 2.34, sz: 0.044 },
      { x: -0.08, y: -0.015, z: cabCZ + cabD * 0.5 - 0.022, sx: 0.044, sy: 2.34, sz: 0.044 },
      { x: -0.08, y: -0.015, z: cabCZ - cabD * 0.5 + 0.022, sx: 0.044, sy: 2.34, sz: 0.044 },
      // Mid-height equipment shelf beams
      { x: cabCX, y: 0.44, z: cabCZ, sx: cabW - 0.08, sy: 0.032, sz: cabD - 0.08 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.cabinetTrim, frameBars));

    // Four leveling feet: Y [-1.28, -1.25]
    var cFeet = [
      { x: -1.64, y: -1.265, z: cabCZ - 0.22, sx: 0.055, sy: 0.032, sz: 0.055 },
      { x: -0.14, y: -1.265, z: cabCZ - 0.22, sx: 0.055, sy: 0.032, sz: 0.055 },
      { x: -1.64, y: -1.265, z: cabCZ + 0.22, sx: 0.055, sy: 0.032, sz: 0.055 },
      { x: -0.14, y: -1.265, z: cabCZ + 0.22, sx: 0.055, sy: 0.032, sz: 0.055 }
    ];
    group.add(buildInstanced(GEO_DISC16, MAT.steelDark, cFeet));

    // 2. LEFT BAY (X [-1.66, -0.92]): Hydrogen (H2) Buffer-Gas Purifier & Exhaust Conditioning
    // Three tall high-purity H2 buffer-gas cylinders with domed shoulders & brass regulators
    var h2Xs = [-1.52, -1.30, -1.08];
    var h2Necks = [];
    for (var hi = 0; hi < h2Xs.length; hi++) {
      var hx = h2Xs[hi];
      group.add(makeCyl(0.086, 0.086, 1.24, 18, MAT.h2Tank, hx, -0.54, cabCZ - 0.04));
      // Rounded shoulder dome + neck valve
      var dome = new THREE.Mesh(new THREE.SphereGeometry(0.086, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), MAT.h2Tank);
      dome.position.set(hx, 0.08, cabCZ - 0.04);
      group.add(enableShadows(dome));
      h2Necks.push({ x: hx, y: 0.21, z: cabCZ - 0.04, sx: 0.028, sy: 0.09, sz: 0.028 });
      h2Necks.push({ x: hx, y: 0.26, z: cabCZ - 0.04, sx: 0.042, sy: 0.035, sz: 0.042 });
      // Twin clamping retention straps around cylinders
      group.add(makeBox(0.19, 0.026, 0.19, MAT.steelDark, hx, -0.82, cabCZ - 0.04));
      group.add(makeBox(0.19, 0.026, 0.19, MAT.steelDark, hx, -0.22, cabCZ - 0.04));
    }
    group.add(buildInstanced(GEO_CYL12, MAT.brass, h2Necks));

    // Upper H2 Mass Flow Controller (MFC) Gas-Stick Manifold Block: Y [+0.50, +0.96]
    group.add(makeBox(0.68, 0.06, 0.16, MAT.steelLight, -1.30, 0.52, cabCZ));
    var mfcBlocks = [];
    var mfcGauges = [];
    for (var mi = 0; mi < 5; mi++) {
      var mx = -1.56 + mi * 0.13;
      mfcBlocks.push({ x: mx, y: 0.67, z: cabCZ + 0.02, sx: 0.082, sy: 0.22, sz: 0.11 });
      mfcGauges.push({ x: mx, y: 0.85, z: cabCZ + 0.08, sx: 0.036, sy: 0.018, sz: 0.036, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelMid, mfcBlocks));
    group.add(buildInstanced(GEO_DISC16, MAT.ceramic, mfcGauges));

    // Curved H2 gas header pipes connecting cylinders -> MFC manifold -> forward feedthrough
    group.add(makePipe([
      [-1.52, 0.28, cabCZ - 0.04],
      [-1.52, 0.38, cabCZ + 0.06],
      [-1.08, 0.38, cabCZ + 0.06],
      [-1.08, 0.28, cabCZ - 0.04]
    ], 0.015, MAT.h2Tank, 16, 8));
    group.add(makePipe([
      [-1.30, 0.38, cabCZ + 0.06],
      [-1.30, 0.50, cabCZ + 0.06]
    ], 0.016, MAT.h2Tank, 8, 8));
    group.add(makePipe([
      [-1.56, 0.96, cabCZ + 0.02],
      [-1.02, 0.96, cabCZ + 0.02],
      [-1.02, 1.04, cabCZ + 0.22]
    ], 0.018, MAT.h2Tank, 14, 8));

    // 3. RIGHT BAY (X [-0.86, -0.12]): Ultra-Pure Cooling Water (UPW) Conditioning & Heat Exchanger
    // Finned Stainless Plate Heat Exchanger Stack: X [-0.80, -0.46], Y [-1.14, -0.34]
    group.add(makeBox(0.30, 0.78, 0.04, MAT.steelLight, -0.63, -0.75, cabCZ - 0.14));
    group.add(makeBox(0.30, 0.78, 0.04, MAT.steelLight, -0.63, -0.75, cabCZ + 0.14));
    var hxPlates = [];
    for (var hp = 0; hp < 12; hp++) {
      hxPlates.push({
        x: -0.63, y: -0.75, z: cabCZ - 0.11 + hp * 0.020,
        sx: 0.27, sy: 0.72, sz: 0.009
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelMid, hxPlates));

    // Twin Vertical Circulating Pump & Deionizer Resin Columns: X = -0.26
    group.add(makeCyl(0.095, 0.095, 0.62, 16, MAT.coolPipe, -0.26, -0.84, cabCZ - 0.08));
    group.add(makeCyl(0.072, 0.072, 0.22, 14, MAT.steelDark, -0.26, -0.42, cabCZ - 0.08)); // pump motor
    group.add(makeCyl(0.082, 0.082, 0.56, 16, MAT.steelLight, -0.26, -0.86, cabCZ + 0.14));

    // Upper Horizontal Thermal Expansion Buffer Tank: Y [+0.62, +1.04]
    var bufTank = makeCyl(0.145, 0.145, 0.60, 20, MAT.steelHull, -0.49, 0.84, cabCZ - 0.02);
    bufTank.rotation.z = Math.PI * 0.5;
    group.add(bufTank);
    group.add(makeBox(0.04, 0.22, 0.24, MAT.steelDark, -0.68, 0.62, cabCZ - 0.02));
    group.add(makeBox(0.04, 0.22, 0.24, MAT.steelDark, -0.30, 0.62, cabCZ - 0.02));

    // Color-coded UPW Supply (cool blue-teal) & Return (warm copper-coral) Manifold Piping
    group.add(makePipe([
      [-0.74, -1.06, cabCZ + 0.18],
      [-0.74,  0.34, cabCZ + 0.18],
      [-0.48,  0.34, cabCZ + 0.18],
      [-0.48,  0.68, cabCZ + 0.18]
    ], 0.024, MAT.coolPipe, 18, 8));
    group.add(makePipe([
      [-0.52, -1.06, cabCZ + 0.18],
      [-0.52,  0.22, cabCZ + 0.18],
      [-0.24,  0.22, cabCZ + 0.18],
      [-0.24,  0.68, cabCZ + 0.18]
    ], 0.024, MAT.warmPipe, 18, 8));
    // Horizontal distribution header bar across front-top of cooling bay with 5 brass isolation valves
    group.add(makePipe([
      [-0.82, 0.54, cabCZ + 0.20],
      [-0.14, 0.54, cabCZ + 0.20]
    ], 0.022, MAT.coolPipe, 10, 8));
    var valves = [];
    var valveWheels = [];
    for (var vv = 0; vv < 4; vv++) {
      var vx = -0.74 + vv * 0.18;
      valves.push({ x: vx, y: 0.54, z: cabCZ + 0.20, sx: 0.048, sy: 0.052, sz: 0.048 });
      valveWheels.push({ x: vx, y: 0.54, z: cabCZ + 0.25, sx: 0.038, sy: 0.012, sz: 0.038, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.brass, valves));
    group.add(buildInstanced(GEO_DISC16, MAT.warmPipe, valveWheels));

    // Top exhaust ventilation fan ducts on cabinet crown
    group.add(makeCyl(0.16, 0.16, 0.04, 16, MAT.steelMid, -1.30, 1.23, cabCZ));
    group.add(makeCyl(0.16, 0.16, 0.04, 16, MAT.steelMid, -0.48, 1.23, cabCZ));

    return group;
  }

  // ===========================================================================
  // 10. ELEC: Electrical Power Distribution, Servo Amplifiers & Control Cabinet
  // Bounds: X [+0.06, +1.72], Y [-1.28, +1.22], Z [-1.14, -0.58]
  // ===========================================================================
  function buildElectricalCabinet() {
    var group = new THREE.Group();
    group.name = 'Electrical_And_Control_Cabinet';

    var cabCX = 0.89;
    var cabCZ = -0.86;
    var cabW = 1.66; // X [+0.06, +1.72]
    var cabD = 0.56; // Z [-1.14, -0.58]

    // 1. Three-Bay 19-Inch Industrial Cleanroom Rack Enclosure (Cutaway Open Front)
    group.add(makeBox(cabW, 0.07, cabD, MAT.granite, cabCX, -1.215, cabCZ)); // base plinth
    group.add(makeBox(cabW, 0.07, cabD, MAT.cabinetShell, cabCX, 1.185, cabCZ)); // crown roof
    group.add(makeBox(cabW, 2.34, 0.032, MAT.cabinetShell, cabCX, -0.015, cabCZ - cabD * 0.5 + 0.016)); // rear bulkhead
    group.add(makeBox(0.036, 2.34, cabD, MAT.cabinetShell, 1.702, -0.015, cabCZ)); // outer right wall

    // Four vertical rack-bay partition rails (creating 3 distinct bays)
    var bayXs = [0.08, 0.62, 1.16, 1.70];
    var uprights = [];
    for (var bi = 0; bi < bayXs.length; bi++) {
      uprights.push({ x: bayXs[bi], y: -0.015, z: cabCZ + cabD * 0.5 - 0.022, sx: 0.038, sy: 2.34, sz: 0.042 });
      if (bi === 0 || bi === 1 || bi === 2) {
        uprights.push({ x: bayXs[bi], y: -0.015, z: cabCZ - cabD * 0.5 + 0.022, sx: 0.038, sy: 2.34, sz: 0.042 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.cabinetTrim, uprights));

    // Four leveling feet: Y [-1.28, -1.25]
    var eFeet = [
      { x: 0.14, y: -1.265, z: cabCZ - 0.22, sx: 0.055, sy: 0.032, sz: 0.055 },
      { x: 1.64, y: -1.265, z: cabCZ - 0.22, sx: 0.055, sy: 0.032, sz: 0.055 },
      { x: 0.14, y: -1.265, z: cabCZ + 0.22, sx: 0.055, sy: 0.032, sz: 0.055 },
      { x: 1.64, y: -1.265, z: cabCZ + 0.22, sx: 0.055, sy: 0.032, sz: 0.055 }
    ];
    group.add(buildInstanced(GEO_DISC16, MAT.steelDark, eFeet));

    // 2. BAY 1 (X [+0.10, +0.60]): Real-Time Metrology & Stage Compute Blade Rack
    var bay1X = 0.35;
    var bladeBodies = [];
    var bladeHandles = [];
    var bladeLedsGreen = [];
    var bladeLedsCyan = [];
    for (var bl = 0; bl < 9; bl++) {
      var by = -1.04 + bl * 0.225;
      bladeBodies.push({ x: bay1X, y: by, z: cabCZ + 0.02, sx: 0.48, sy: 0.185, sz: 0.44 });
      // Twin brushed-metal pull handles on left/right of each faceplate
      bladeHandles.push({ x: bay1X - 0.21, y: by, z: cabCZ + 0.252, sx: 0.018, sy: 0.12, sz: 0.022 });
      bladeHandles.push({ x: bay1X + 0.21, y: by, z: cabCZ + 0.252, sx: 0.018, sy: 0.12, sz: 0.022 });
      // Status LED indicator bars
      if (bl % 3 === 0) {
        bladeLedsCyan.push({ x: bay1X - 0.12, y: by + 0.04, z: cabCZ + 0.244, sx: 0.08, sy: 0.016, sz: 0.008 });
      } else {
        bladeLedsGreen.push({ x: bay1X - 0.12, y: by + 0.04, z: cabCZ + 0.244, sx: 0.08, sy: 0.016, sz: 0.008 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisSlate, bladeBodies));
    group.add(buildInstanced(GEO_BOX, MAT.steelLight, bladeHandles));
    group.add(buildInstanced(GEO_BOX, MAT.ledGreen, bladeLedsGreen));
    group.add(buildInstanced(GEO_BOX, MAT.ledCyan, bladeLedsCyan));

    // Top optical fiber patch panel & neatly routed fiber cable harness in Bay 1
    group.add(makeBox(0.48, 0.14, 0.42, MAT.steelMid, bay1X, 1.02, cabCZ + 0.02));
    group.add(makePipe([
      [0.20, 1.02, cabCZ + 0.24],
      [0.14, 0.62, cabCZ + 0.26],
      [0.14, -0.30, cabCZ + 0.26]
    ], 0.012, MAT.coolPipe, 14, 6));

    // 3. BAY 2 (X [+0.64, +1.14]): High-Current Linear/Planar Stage Servo Drive Amplifiers
    var bay2X = 0.89;
    var ampBodies = [];
    var ampFins = [];
    var dcCaps = [];
    for (var ai = 0; ai < 4; ai++) {
      var ay = -0.92 + ai * 0.50;
      ampBodies.push({ x: bay2X, y: ay, z: cabCZ - 0.02, sx: 0.46, sy: 0.42, sz: 0.36 });
      // Extruded vertical aluminum heatsink fins across front of each servo drive
      for (var fi = -4; fi <= 4; fi++) {
        ampFins.push({
          x: bay2X + fi * 0.046,
          y: ay,
          z: cabCZ + 0.195,
          sx: 0.014, sy: 0.36, sz: 0.068
        });
      }
    }
    // High-capacitance DC-Link capacitor bank row at top of Bay 2: Y = +0.96
    for (var ci = 0; ci < 5; ci++) {
      dcCaps.push({ x: 0.70 + ci * 0.095, y: 0.96, z: cabCZ + 0.04, sx: 0.038, sy: 0.24, sz: 0.038 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelMid, ampBodies));
    group.add(buildInstanced(GEO_BOX, MAT.steelLight, ampFins));
    group.add(buildInstanced(GEO_CYL12, MAT.chassisSlate, dcCaps));

    // Twin vertical solid copper DC-Link power busbars running up the side of Bay 2
    group.add(makeBox(0.026, 2.04, 0.024, MAT.copper, 1.13, -0.02, cabCZ + 0.14));
    group.add(makeBox(0.026, 2.04, 0.024, MAT.copperDark, 1.13, -0.02, cabCZ + 0.08));

    // 4. BAY 3 (X [+1.18, +1.68]): High-Voltage PDU, 3-Phase Copper Busbars & Isolation Transformer
    var bay3X = 1.43;
    // Heavy Isolation Transformer core & copper coil windings at bottom: Y [-1.16, -0.60]
    group.add(makeBox(0.42, 0.50, 0.38, MAT.steelDark, bay3X, -0.90, cabCZ));
    for (var tr = -1; tr <= 1; tr++) {
      group.add(makeCyl(0.062, 0.062, 0.38, 14, MAT.copper, bay3X + tr * 0.13, -0.90, cabCZ + 0.04));
    }

    // Mid-height 3-Phase Copper Busbar Distribution Array on white ceramic standoffs: Y [-0.46, +0.34]
    group.add(makeBox(0.46, 0.78, 0.04, MAT.chassisSlate, bay3X, -0.06, cabCZ - 0.10));
    var busbars = [];
    var standoffs = [];
    for (var ph = 0; ph < 4; ph++) {
      var px = 1.26 + ph * 0.11;
      busbars.push({ x: px, y: -0.06, z: cabCZ + 0.04, sx: 0.042, sy: 0.68, sz: 0.020 });
      standoffs.push({ x: px, y: -0.32, z: cabCZ - 0.02, sx: 0.024, sy: 0.024, sz: 0.095 });
      standoffs.push({ x: px, y:  0.20, z: cabCZ - 0.02, sx: 0.024, sy: 0.024, sz: 0.095 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.copper, busbars));
    group.add(buildInstanced(GEO_BOX, MAT.ceramic, standoffs));

    // Upper Main Breaker, Rotary Disconnect & Digital Power Metering Panel: Y [+0.44, +1.08]
    group.add(makeBox(0.46, 0.62, 0.38, MAT.cabinetShell, bay3X, 0.76, cabCZ + 0.02));
    // Industrial amber-gold safety bezel around rotary main disconnect
    group.add(makeBox(0.16, 0.16, 0.022, MAT.laserAccent, 1.32, 0.64, cabCZ + 0.215));
    group.add(makeBox(0.11, 0.032, 0.044, MAT.steelDark, 1.32, 0.64, cabCZ + 0.235));
    // Digital metering readout panel & status LEDs
    group.add(makeBox(0.20, 0.14, 0.020, MAT.chassisSlate, 1.54, 0.88, cabCZ + 0.215));
    group.add(makeBox(0.16, 0.08, 0.010, MAT.ledCyan, 1.54, 0.89, cabCZ + 0.228));
    group.add(makeBox(0.12, 0.022, 0.010, MAT.ledAmber, 1.32, 0.90, cabCZ + 0.220));

    // Top Cooling Exhaust Fans & Perforated Overhead Cable Ladder Crown: Y = +1.22
    var eFans = [
      { x: 0.35, y: 1.225, z: cabCZ, sx: 0.14, sy: 0.032, sz: 0.14 },
      { x: 0.89, y: 1.225, z: cabCZ, sx: 0.14, sy: 0.032, sz: 0.14 },
      { x: 1.43, y: 1.225, z: cabCZ, sx: 0.14, sy: 0.032, sz: 0.14 }
    ];
    group.add(buildInstanced(GEO_DISC16, MAT.steelMid, eFans));

    // Semi-transparent cutaway EMI door accent framing right edge of cabinet
    group.add(makeBox(0.46, 2.26, 0.010, MAT.viewportGlass, bay3X, -0.015, cabCZ + 0.268));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable EUV Lithography Scanner Modules
  // Allowed IDs ONLY: src, pob, stage, vessel, frame, whandler, rhandler, align, cooling, elec
  // All explode displacements satisfy |ex[i]| <= 3.0 with verified non-overlap.
  // ===========================================================================
  var parts = [];

  // 1. EUV Light Source Module (LPP Vacuum Vessel + CO2 Laser Input Port)
  parts.push({
    id: 'src',
    obj: buildEuvSource(),
    ex: [-1.65, -0.30, 0.15]
  });

  // 2. Illumination & Multi-Mirror Projection Optics Modules (2 coordinated entries)
  parts.push({
    id: 'pob',
    obj: buildIlluminatorOptics(),
    ex: [-0.95, 0.15, 0.35]
  });
  parts.push({
    id: 'pob',
    obj: buildProjectionOpticsBarrel(),
    ex: [-0.18, 0.05, 0.10]
  });

  // 3. Upper Reticle Stage & Lower Dual-Stage Wafer Stage (2 coordinated entries)
  parts.push({
    id: 'stage',
    obj: buildReticleStage(),
    ex: [-0.15, 0.62, 0.65]
  });
  parts.push({
    id: 'stage',
    obj: buildDualWaferStage(),
    ex: [0.05, -0.60, 1.25]
  });

  // 4. Main Cutaway Vacuum Chamber Hull & Front Panoramic Viewport (2 coordinated entries)
  parts.push({
    id: 'vessel',
    obj: buildVacuumVesselHull(),
    ex: [0.00, 2.78, 0.00]
  });
  parts.push({
    id: 'vessel',
    obj: buildVesselFrontViewport(),
    ex: [0.00, 0.15, 2.15]
  });

  // 5. Base Vibration Isolation Pedestal & Suspended Metrology Frame (2 coordinated entries)
  parts.push({
    id: 'frame',
    obj: buildBaseFrame(),
    ex: [0.00, -1.75, 0.00]
  });
  parts.push({
    id: 'frame',
    obj: buildMetrologyFrame(),
    ex: [0.00, -1.15, -0.10]
  });

  // 6. Wafer Handler SCARA Robot, Vacuum Load-Lock & 3x FOUP Load Ports
  parts.push({
    id: 'whandler',
    obj: buildWaferHandler(),
    ex: [1.65, -0.15, 0.30]
  });

  // 7. Reticle Handler Vacuum Arm & 8-Slot Reticle Library Stocker
  parts.push({
    id: 'rhandler',
    obj: buildReticleHandler(),
    ex: [-1.60, 0.90, 0.25]
  });

  // 8. Wafer Alignment Microscope, Grazing Leveling Sensors & Interferometer Readheads
  parts.push({
    id: 'align',
    obj: buildAlignmentSensors(),
    ex: [0.65, 0.18, 0.85]
  });

  // 9. Cooling Water Manifold & Hydrogen Buffer-Gas Utility Cabinet
  parts.push({
    id: 'cooling',
    obj: buildCoolingAndHydrogenCabinet(),
    ex: [-1.15, 0.00, -1.65]
  });

  // 10. Electrical Power Distribution, Servo Amplifiers & Control Cabinet
  parts.push({
    id: 'elec',
    obj: buildElectricalCabinet(),
    ex: [1.15, 0.00, -1.65]
  });

  return parts;
};
