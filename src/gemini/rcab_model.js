window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Industrial Robot Control Cabinet & 6-Axis Servo Drive System - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.rcab = function (THREE) {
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
  // Neutral generic industrial palette legible on both light and dark backdrops
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, extra) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (extra) {
      if (extra.emissive !== undefined) cfg.emissive = extra.emissive;
      if (extra.emissiveIntensity !== undefined) cfg.emissiveIntensity = extra.emissiveIntensity;
      if (extra.transparent !== undefined) cfg.transparent = extra.transparent;
      if (extra.opacity !== undefined) cfg.opacity = extra.opacity;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Sheet metal enclosure & structural steel
    cabPaint: stdMat(0xd2dae2, 0.44, 0.16),
    cabPaintInner: stdMat(0xc0cad4, 0.50, 0.16),
    cabFrame: stdMat(0x6d7c8c, 0.42, 0.44),
    plinthDark: stdMat(0x4b5664, 0.52, 0.34),
    gasket: stdMat(0x404954, 0.78, 0.04),
    galvSteel: stdMat(0xb4bec8, 0.36, 0.72),
    alumBright: stdMat(0xc8d2dc, 0.28, 0.78),
    alumMid: stdMat(0xa3afb9, 0.34, 0.74),
    alumDark: stdMat(0x7c8a98, 0.38, 0.68),
    steelChrome: stdMat(0xd4dee6, 0.20, 0.86),

    // Conductors, PCBs & electronic packages
    copper: stdMat(0xd4834c, 0.26, 0.82),
    copperDark: stdMat(0xb66c3e, 0.34, 0.76),
    gold: stdMat(0xdcb24a, 0.22, 0.84),
    pcbGreen: stdMat(0x348c66, 0.44, 0.08),
    pcbTeal: stdMat(0x307e84, 0.44, 0.08),
    pcbBlue: stdMat(0x3c70a0, 0.44, 0.08),
    icPackage: stdMat(0x46505e, 0.48, 0.14),
    ceramic: stdMat(0xe6e4dc, 0.36, 0.04),
    capBlue: stdMat(0x4a7ea8, 0.36, 0.22),
    capSilver: stdMat(0xcdd6de, 0.24, 0.82),
    mlccTan: stdMat(0xb48458, 0.46, 0.10),

    // Generic IEC modular housings, safety & cable jackets
    moduleBody: stdMat(0xcad4de, 0.46, 0.14),
    moduleLight: stdMat(0xdce3ea, 0.44, 0.12),
    moduleSlate: stdMat(0x5c6a7a, 0.46, 0.18),
    ductBlueGrey: stdMat(0x6e859c, 0.50, 0.08),
    safetyAmber: stdMat(0xde9c36, 0.42, 0.10),
    accentCoral: stdMat(0xd1584c, 0.40, 0.10),
    accentOrange: stdMat(0xd8803c, 0.46, 0.08),
    accentTeal: stdMat(0x4a8c9e, 0.46, 0.10),
    cableDark: stdMat(0x4e5a68, 0.60, 0.08),
    cableGrey: stdMat(0x8e9aa6, 0.56, 0.10),
    glassBezel: stdMat(0x384656, 0.18, 0.40),
    polyShield: stdMat(0xc0d2e0, 0.22, 0.10, { transparent: true, opacity: 0.42 }),

    // Indicator LEDs
    ledGreen: stdMat(0x48cc86, 0.28, 0.10, { emissive: 0x165e36, emissiveIntensity: 0.45 }),
    ledCyan: stdMat(0x4ebcd8, 0.28, 0.10, { emissive: 0x144c60, emissiveIntensity: 0.40 }),
    ledAmber: stdMat(0xe8ac3c, 0.28, 0.10, { emissive: 0x64420e, emissiveIntensity: 0.40 }),
    ledRed: stdMat(0xe2584c, 0.28, 0.10, { emissive: 0x681812, emissiveIntensity: 0.42 })
  };

  // ---------------------------------------------------------------------------
  // Shared Unit Geometries for InstancedMesh
  // ---------------------------------------------------------------------------
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL8 = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  var GEO_CYL12 = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  var GEO_HEX = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function clampExplode(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) u = 0;
    if (u > 1.15) u = 1.15;
    return u;
  }

  function makeBox(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCyl(rt, rb, h, seg, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 12), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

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

  // CCW rounded rectangle in XY
  function createRoundedRectShape(w, h, r) {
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

  // CW rectangular hole path in XY
  function createRectHolePath(cx, cy, w, h, r) {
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

  // CW circular hole path in XY
  function createCircleHolePath(cx, cy, radius) {
    var path = new THREE.Path();
    path.absarc(cx, cy, radius, 0, Math.PI * 2, true);
    return path;
  }

  // Vertical XY extruded panel centered on Z in [-depth/2, +depth/2]
  function createPanelWithHoles(w, h, depth, r, holes, curveSegs) {
    var shape = createRoundedRectShape(w, h, r || 0);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        if (hl.circle) {
          shape.holes.push(createCircleHolePath(hl.cx, hl.cy, hl.radius));
        } else {
          shape.holes.push(createRectHolePath(hl.cx, hl.cy, hl.w, hl.h, hl.r || 0));
        }
      }
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: false,
      curveSegments: curveSegs || 8
    });
    geo.translate(0, 0, -depth * 0.5);
    return geo;
  }

  // Smooth 3D tube along array of [x, y, z] control points
  function createTube(pointsArr, radius, tubularSegs, radialSegs, mat) {
    var pts = [];
    for (var i = 0; i < pointsArr.length; i++) {
      pts.push(new THREE.Vector3(pointsArr[i][0], pointsArr[i][1], pointsArr[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(pts);
    var geo = new THREE.TubeGeometry(curve, tubularSegs || 20, radius, radialSegs || 8, false);
    return enableShadows(new THREE.Mesh(geo, mat));
  }

  // Reusable industrial axial fan builder (returns { group, rotor })
  function createAxialFan(size, depth, bladeCount, ringCount, isVerticalAxis) {
    var g = new THREE.Group();
    var rOuter = size * 0.44;
    var rHub = size * 0.15;

    // Outer flanged square housing with circular venturi bore
    var housingGeo = createPanelWithHoles(size, size, depth, size * 0.08, [
      { circle: true, cx: 0, cy: 0, radius: rOuter }
    ], 14);
    var housing = enableShadows(new THREE.Mesh(housingGeo, MAT.moduleSlate));
    if (isVerticalAxis) housing.rotation.x = Math.PI * 0.5;
    g.add(housing);

    // Corner rubber antivibration grommets + mounting screws
    var halfC = size * 0.41;
    var groms = [];
    for (var gx = -1; gx <= 1; gx += 2) {
      for (var gy = -1; gy <= 1; gy += 2) {
        if (isVerticalAxis) {
          groms.push({ x: gx * halfC, y: 0, z: gy * halfC, sx: size * 0.09, sy: depth + 0.012, sz: size * 0.09 });
        } else {
          groms.push({ x: gx * halfC, y: gy * halfC, z: 0, sx: size * 0.09, sy: depth + 0.012, sz: size * 0.09, rx: Math.PI * 0.5 });
        }
      }
    }
    g.add(buildInstanced(GEO_CYL8, MAT.steelChrome, groms));

    // Stator motor mount struts on back face
    var strutItems = [];
    for (var s = 0; s < 4; s++) {
      var sa = (s * Math.PI * 0.5) + Math.PI * 0.25;
      var sr = (rOuter + rHub) * 0.5;
      if (isVerticalAxis) {
        strutItems.push({
          x: Math.cos(sa) * sr,
          y: depth * 0.34,
          z: Math.sin(sa) * sr,
          sx: rOuter - rHub,
          sy: 0.014,
          sz: 0.018,
          ry: -sa
        });
      } else {
        strutItems.push({
          x: Math.cos(sa) * sr,
          y: Math.sin(sa) * sr,
          z: depth * 0.34,
          sx: rOuter - rHub,
          sy: 0.018,
          sz: 0.014,
          rz: sa
        });
      }
    }
    g.add(buildInstanced(GEO_BOX, MAT.alumDark, strutItems));

    // Rotating impeller rotor (hub + pitched aerodynamic blades)
    var rotor = new THREE.Group();
    if (isVerticalAxis) {
      rotor.add(makeCyl(rHub, rHub * 1.04, depth * 0.72, 14, MAT.alumDark, 0, 0, 0));
      rotor.add(makeCyl(rHub * 0.52, rHub * 0.52, depth * 0.76, 12, MAT.steelChrome, 0, 0, 0));
    } else {
      rotor.add(makeCyl(rHub, rHub * 1.04, depth * 0.72, 14, MAT.alumDark, 0, 0, 0, Math.PI * 0.5, 0, 0));
      rotor.add(makeCyl(rHub * 0.52, rHub * 0.52, depth * 0.76, 12, MAT.steelChrome, 0, 0, 0, Math.PI * 0.5, 0, 0));
    }

    var bladeLen = rOuter - rHub - 0.014;
    var bladeW = size * 0.16;
    var bladeT = 0.012;
    var bladeGeo = new THREE.BoxGeometry(bladeLen, bladeW, bladeT);
    for (var b = 0; b < bladeCount; b++) {
      var ang = (b / bladeCount) * Math.PI * 2;
      var holder = new THREE.Group();
      var blade = enableShadows(new THREE.Mesh(bladeGeo, MAT.alumMid));
      if (isVerticalAxis) {
        holder.rotation.y = ang;
        blade.position.set(rHub + bladeLen * 0.48, 0, 0);
        blade.rotation.x = 0.52;
      } else {
        holder.rotation.z = ang;
        blade.position.set(rHub + bladeLen * 0.48, 0, 0);
        blade.rotation.x = 0.48;
      }
      holder.add(blade);
      rotor.add(holder);
    }
    g.add(rotor);

    // Concentric chrome wire finger-guard rings on exposed side
    var guardZ = -depth * 0.5 - 0.012;
    for (var ri = 1; ri <= ringCount; ri++) {
      var rr = rHub * 0.8 + ((rOuter - rHub * 0.7) * ri) / ringCount;
      var ring = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(rr, 0.006, 6, 18), MAT.steelChrome));
      if (isVerticalAxis) {
        ring.rotation.x = Math.PI * 0.5;
        ring.position.y = guardZ;
      } else {
        ring.position.z = guardZ;
      }
      g.add(ring);
    }
    // Cross-wires tying guard rings to corners
    var crossWires = [];
    for (var cw = 0; cw < 2; cw++) {
      if (isVerticalAxis) {
        crossWires.push({ x: 0, y: guardZ - 0.004, z: 0, sx: size * 0.88, sy: 0.009, sz: 0.009, ry: cw * Math.PI * 0.5 + Math.PI * 0.25 });
      } else {
        crossWires.push({ x: 0, y: 0, z: guardZ - 0.004, sx: size * 0.88, sy: 0.009, sz: 0.009, rz: cw * Math.PI * 0.5 + Math.PI * 0.25 });
      }
    }
    g.add(buildInstanced(GEO_BOX, MAT.steelChrome, crossWires));

    return { group: g, rotor: rotor };
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Cabinet Constants (Assembled bbox <= 4.0 x 4.0 x 4.0)
  // ---------------------------------------------------------------------------
  var CAB_W = 2.24;       // x in [-1.12, +1.12]
  var CAB_Y0 = -1.52;     // main steel floor bottom
  var CAB_Y1 = 1.54;      // main steel roof underside
  var CAB_H = CAB_Y1 - CAB_Y0; // 3.06
  var CAB_Z0 = -1.54;     // rear exterior wall
  var CAB_Z1 = 0.18;      // front frame face
  var CAB_D = CAB_Z1 - CAB_Z0; // 1.72
  var CAB_ZC = (CAB_Z0 + CAB_Z1) * 0.5; // -0.68
  var CAB_YC = (CAB_Y0 + CAB_Y1) * 0.5; // +0.01

  // ===========================================================================
  // 1A. ENCLOSURE PART 1: Main Industrial Cabinet Chassis, Plinth, Bulkhead,
  //     Wiring Ducts, Lifting Eyebolts, Side/Top Panels & Rear Double Doors
  // ===========================================================================
  function buildCabinetChassis() {
    var group = new THREE.Group();
    group.name = 'Enclosure_Cabinet_Chassis';

    // --- 1. Heavy Welded Base Plinth & Leveling Feet (y in [-1.78, -1.52]) ---
    var plinthW = CAB_W + 0.02;
    var plinthD = CAB_D + 0.02;
    var plinthY = -1.63;
    // Four corner plinth blocks + recessed side/front aprons with forklift cutouts
    group.add(makeBox(plinthW, 0.04, plinthD, MAT.plinthDark, 0, -1.54, CAB_ZC));
    group.add(makeBox(plinthW, 0.036, plinthD, MAT.plinthDark, 0, -1.72, CAB_ZC));
    // Front & rear plinth rails with center forklift slot
    for (var pzSide = -1; pzSide <= 1; pzSide += 2) {
      var pz = CAB_ZC + pzSide * (plinthD * 0.5 - 0.035);
      group.add(makeBox(0.46, 0.15, 0.07, MAT.plinthDark, -0.89, plinthY, pz));
      group.add(makeBox(0.46, 0.15, 0.07, MAT.plinthDark,  0.89, plinthY, pz));
      group.add(makeBox(0.32, 0.15, 0.07, MAT.plinthDark,  0.00, plinthY, pz));
    }
    // Left & right plinth side walls
    group.add(makeBox(0.06, 0.15, plinthD - 0.14, MAT.plinthDark, -plinthW * 0.5 + 0.03, plinthY, CAB_ZC));
    group.add(makeBox(0.06, 0.15, plinthD - 0.14, MAT.plinthDark,  plinthW * 0.5 - 0.03, plinthY, CAB_ZC));
    // 4 machined steel leveling feet (y down to -1.78) + floor anchor brackets
    var feetPos = [
      [-1.00, CAB_Z0 + 0.12], [1.00, CAB_Z0 + 0.12],
      [-1.00, CAB_Z1 - 0.12], [1.00, CAB_Z1 - 0.12]
    ];
    for (var fi = 0; fi < feetPos.length; fi++) {
      group.add(makeCyl(0.065, 0.075, 0.042, 12, MAT.alumDark, feetPos[fi][0], -1.758, feetPos[fi][1]));
      group.add(makeCyl(0.030, 0.030, 0.040, 8, MAT.steelChrome, feetPos[fi][0], -1.725, feetPos[fi][1]));
    }

    // --- 2. Welded Tubular Corner Posts & Perimeter Structural Frame ---
    var postW = 0.065;
    var cornerCoords = [
      [-CAB_W * 0.5 + postW * 0.5, CAB_Z0 + postW * 0.5],
      [ CAB_W * 0.5 - postW * 0.5, CAB_Z0 + postW * 0.5],
      [-CAB_W * 0.5 + postW * 0.5, CAB_Z1 - postW * 0.5],
      [ CAB_W * 0.5 - postW * 0.5, CAB_Z1 - postW * 0.5]
    ];
    for (var ci = 0; ci < cornerCoords.length; ci++) {
      group.add(makeBox(postW, CAB_H, postW, MAT.cabFrame, cornerCoords[ci][0], CAB_YC, cornerCoords[ci][1]));
    }
    // Bottom floor pan & horizontal frame beams
    group.add(makeBox(CAB_W - 0.04, 0.04, CAB_D - 0.04, MAT.cabPaintInner, 0, CAB_Y0 + 0.02, CAB_ZC));
    // Top perimeter structural frame rails (open center for internal roof fan airflow)
    group.add(makeBox(CAB_W, 0.055, 0.065, MAT.cabFrame, 0, CAB_Y1 - 0.027, CAB_Z1 - 0.032));
    group.add(makeBox(CAB_W, 0.055, 0.065, MAT.cabFrame, 0, CAB_Y1 - 0.027, CAB_Z0 + 0.032));
    group.add(makeBox(0.065, 0.055, CAB_D, MAT.cabFrame, -CAB_W * 0.5 + 0.032, CAB_Y1 - 0.027, CAB_ZC));
    group.add(makeBox(0.065, 0.055, CAB_D, MAT.cabFrame,  CAB_W * 0.5 - 0.032, CAB_Y1 - 0.027, CAB_ZC));
    // Mid-depth structural tie rails supporting the central bulkhead
    group.add(makeBox(0.05, CAB_H - 0.08, 0.06, MAT.cabFrame, -CAB_W * 0.5 + 0.03, CAB_YC, -0.79));
    group.add(makeBox(0.05, CAB_H - 0.08, 0.06, MAT.cabFrame,  CAB_W * 0.5 - 0.03, CAB_YC, -0.79));

    // Front cabinet door-seat bezel strips (around main upper door opening y in [-1.04, +1.52])
    group.add(makeBox(CAB_W, 0.04, 0.05, MAT.cabPaint, 0, -1.04, CAB_Z1 - 0.025)); // horizontal divider above cable bay
    // Lower front recessed cable-interface apron (y in [-1.52, -1.04], cutout for cable bulkhead plate)
    var apronGeo = createPanelWithHoles(CAB_W - 0.04, 0.44, 0.045, 0.01, [
      { cx: 0, cy: 0, w: 1.90, h: 0.34, r: 0.012 }
    ], 6);
    var apron = enableShadows(new THREE.Mesh(apronGeo, MAT.cabPaint));
    apron.position.set(0, -1.28, 0.10);
    group.add(apron);
    // Horizontal internal shelf separating breaker/power tier from lower cable bay (y = -1.06)
    group.add(makeBox(CAB_W - 0.12, 0.03, 0.86, MAT.galvSteel, 0, -1.055, -0.33));

    // --- 3. Central Galvanized Mounting Bulkhead Plate (z = -0.79) with REAL IGBT Cutout ---
    // Cutout matches IGBT power stage pass-through: world x in [-0.98, +0.98], y in [-0.47, +0.51]
    var bulkheadGeo = createPanelWithHoles(2.12, 2.98, 0.052, 0.012, [
      { cx: 0, cy: 0.01, w: 1.96, h: 0.98, r: 0.018 }
    ], 6);
    var bulkhead = enableShadows(new THREE.Mesh(bulkheadGeo, MAT.galvSteel));
    bulkhead.position.set(0, CAB_YC, -0.79);
    group.add(bulkhead);

    // EPDM thermal-isolation gasket lip framing the bulkhead IGBT window
    var winFrame = [
      { x: 0, y:  0.515, z: -0.79, sx: 2.00, sy: 0.022, sz: 0.062 },
      { x: 0, y: -0.475, z: -0.79, sx: 2.00, sy: 0.022, sz: 0.062 },
      { x: -0.985, y: 0.02, z: -0.79, sx: 0.022, sy: 0.98, sz: 0.062 },
      { x:  0.985, y: 0.02, z: -0.79, sx: 0.022, sy: 0.98, sz: 0.062 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.gasket, winFrame));

    // --- 4. Slotted Industrial Wiring Ducts (Panduit-style combs), DIN Rails & Copper PE Busbar ---
    var ductYs = [0.56, -0.505];
    var ductBoxes = [];
    var ductTeeth = [];
    for (var di = 0; di < ductYs.length; di++) {
      var dy = ductYs[di];
      // Base channel + front snap cover
      ductBoxes.push({ x: 0, y: dy, z: -0.725, sx: 2.00, sy: 0.068, sz: 0.065 });
      ductBoxes.push({ x: 0, y: dy, z: -0.688, sx: 2.01, sy: 0.072, sz: 0.012 });
      // Slotted wire-routing finger teeth along top and bottom of each duct
      for (var ti = -18; ti <= 18; ti++) {
        ductTeeth.push({ x: ti * 0.052, y: dy + 0.036, z: -0.722, sx: 0.022, sy: 0.012, sz: 0.055 });
        ductTeeth.push({ x: ti * 0.052, y: dy - 0.036, z: -0.722, sx: 0.022, sy: 0.012, sz: 0.055 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.ductBlueGrey, ductBoxes));
    group.add(buildInstanced(GEO_BOX, MAT.alumDark, ductTeeth));

    // Top-tier & lower-tier horizontal galvanized DIN mounting rails on bulkhead
    var dinRails = [
      { x: 0, y: 0.94, z: -0.752, sx: 2.02, sy: 0.070, sz: 0.018 },
      { x: 0, y: -0.78, z: -0.752, sx: 2.02, sy: 0.070, sz: 0.018 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.steelChrome, dinRails));

    // Protective Earth (PE) copper grounding busbar + brass terminal screws along bottom-front rail
    group.add(makeBox(1.88, 0.036, 0.024, MAT.copper, 0, -1.46, -0.58));
    var peScrews = [];
    for (var ps = -8; ps <= 8; ps++) {
      peScrews.push({ x: ps * 0.105, y: -1.46, z: -0.562, sx: 0.022, sy: 0.018, sz: 0.022, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.gold, peScrews));

    // --- 5. Removable Left & Right Side Panels (slide outward on explode) ---
    function buildSidePanel(side) {
      var sg = new THREE.Group();
      var sx = side * (CAB_W * 0.5 - 0.012);
      // Folded bevel sheet-steel side skin
      sg.add(makeBox(0.026, CAB_H - 0.06, CAB_D - 0.08, MAT.cabPaint, sx, CAB_YC, CAB_ZC));
      // Stamped recessed panel border trim
      sg.add(makeBox(0.010, CAB_H - 0.24, CAB_D - 0.26, MAT.cabPaintInner, sx + side * 0.012, CAB_YC, CAB_ZC));
      // Rear thermal-zone side intake louver grille (at z in [-1.42, -0.92])
      var louvers = [];
      for (var ly = -1.24; ly <= 1.28; ly += 0.095) {
        if (Math.abs(ly - 0.02) < 0.10) continue; // solid center stiffener band
        louvers.push({
          x: sx + side * 0.018,
          y: ly,
          z: -1.16,
          sx: 0.014,
          sy: 0.036,
          sz: 0.44,
          rz: side * 0.28
        });
      }
      sg.add(buildInstanced(GEO_BOX, MAT.cabFrame, louvers));
      // 4 quarter-turn panel fasteners + top/bottom recessed grip handles
      var fast = [
        { x: sx + side * 0.018, y:  1.26, z: -0.10, sx: 0.032, sy: 0.018, sz: 0.032, rz: Math.PI * 0.5 },
        { x: sx + side * 0.018, y: -1.24, z: -0.10, sx: 0.032, sy: 0.018, sz: 0.032, rz: Math.PI * 0.5 },
        { x: sx + side * 0.018, y:  1.26, z: -1.44, sx: 0.032, sy: 0.018, sz: 0.032, rz: Math.PI * 0.5 },
        { x: sx + side * 0.018, y: -1.24, z: -1.44, sx: 0.032, sy: 0.018, sz: 0.032, rz: Math.PI * 0.5 }
      ];
      sg.add(buildInstanced(GEO_CYL8, MAT.steelChrome, fast));
      sg.add(makeBox(0.018, 0.24, 0.075, MAT.plinthDark, sx + side * 0.016, 0.02, -0.34));
      return sg;
    }

    var leftSidePanel = buildSidePanel(-1);
    var rightSidePanel = buildSidePanel(1);
    group.add(leftSidePanel);
    group.add(rightSidePanel);

    // --- 6. Hinged Double Rear Maintenance Doors (swing open backward on explode) ---
    function buildRearDoor(side) {
      // side = -1 (left hinge at x = -1.09, z = -1.54), +1 (right hinge at x = +1.09, z = -1.54)
      var pivot = new THREE.Group();
      pivot.position.set(side * 1.09, CAB_YC, CAB_Z0);
      var leafW = 1.075;
      var cx = -side * (leafW * 0.5);

      // Door skin
      pivot.add(makeBox(leafW, CAB_H - 0.08, 0.026, MAT.cabPaint, cx, 0, -0.013));
      // Inner perimeter frame + gasket
      pivot.add(makeBox(leafW - 0.08, CAB_H - 0.20, 0.012, MAT.cabPaintInner, cx, 0, 0.005));
      // Upper exhaust & lower intake louver arrays for rear thermal plenum airflow
      var slats = [];
      for (var r1 = 0; r1 < 10; r1++) {
        slats.push({ x: cx, y: 0.68 + r1 * 0.072, z: -0.026, sx: leafW - 0.22, sy: 0.028, sz: 0.016, rx: -0.32 });
      }
      for (var r2 = 0; r2 < 10; r2++) {
        slats.push({ x: cx, y: -1.32 + r2 * 0.072, z: -0.026, sx: leafW - 0.22, sy: 0.028, sz: 0.016, rx: -0.32 });
      }
      // Middle louver slots behind IGBT heatsink
      for (var r3 = 0; r3 < 10; r3++) {
        slats.push({ x: cx, y: -0.34 + r3 * 0.072, z: -0.026, sx: leafW - 0.22, sy: 0.028, sz: 0.016, rx: -0.32 });
      }
      pivot.add(buildInstanced(GEO_BOX, MAT.cabFrame, slats));

      // 3 rear corner hinges + center cam latch
      var hinges = [
        { x: 0, y:  1.12, z: -0.018, sx: 0.032, sy: 0.11, sz: 0.032 },
        { x: 0, y:  0.00, z: -0.018, sx: 0.032, sy: 0.11, sz: 0.032 },
        { x: 0, y: -1.12, z: -0.018, sx: 0.032, sy: 0.11, sz: 0.032 }
      ];
      pivot.add(buildInstanced(GEO_CYL8, MAT.steelChrome, hinges));
      pivot.add(makeBox(0.05, 0.14, 0.022, MAT.plinthDark, -side * (leafW - 0.07), 0, -0.032));
      return pivot;
    }

    var rearLeftDoor = buildRearDoor(-1);
    var rearRightDoor = buildRearDoor(1);
    group.add(rearLeftDoor);
    group.add(rearRightDoor);

    // --- 7. Removable Top Roof Cap, Exhaust Hood & 4 Forged Lifting Eyebolts ---
    var topRoof = new THREE.Group();
    // Main overhanging drip-edge roof cap (y in [1.54, 1.62])
    topRoof.add(makeBox(CAB_W + 0.04, 0.068, CAB_D + 0.04, MAT.cabPaint, 0, CAB_Y1 + 0.034, CAB_ZC));
    // Raised top thermal exhaust plenum hood (y in [1.61, 1.68])
    topRoof.add(makeBox(1.76, 0.065, 0.62, MAT.cabFrame, 0, CAB_Y1 + 0.095, -1.12));
    topRoof.add(makeBox(1.84, 0.024, 0.68, MAT.cabPaint, 0, CAB_Y1 + 0.135, -1.12));
    // Front inspection hatch cover plate on top roof
    topRoof.add(makeBox(1.66, 0.020, 0.66, MAT.cabPaintInner, 0, CAB_Y1 + 0.076, -0.32));

    // 4 forged steel M16 lifting eyebolts (top reaches y = +1.76)
    var eyeCoords = [
      [-1.00, CAB_Z0 + 0.14], [1.00, CAB_Z0 + 0.14],
      [-1.00, CAB_Z1 - 0.14], [1.00, CAB_Z1 - 0.14]
    ];
    for (var ei = 0; ei < eyeCoords.length; ei++) {
      var ex = eyeCoords[ei][0];
      var ez = eyeCoords[ei][1];
      topRoof.add(makeCyl(0.048, 0.056, 0.026, 10, MAT.steelChrome, ex, CAB_Y1 + 0.078, ez));
      var ring = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.018, 8, 16), MAT.steelChrome));
      ring.position.set(ex, CAB_Y1 + 0.142, ez);
      ring.rotation.y = Math.PI * 0.25 * (ex * ez > 0 ? 1 : -1);
      topRoof.add(ring);
    }
    group.add(topRoof);

    // Dynamic cutaway animation: side panels slide out, top roof lifts, rear double doors swing open
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      leftSidePanel.position.x = -0.92 * u;
      rightSidePanel.position.x = 0.92 * u;
      topRoof.position.y = 0.56 * u;
      var doorU = Math.min(1, u * 1.15);
      rearLeftDoor.rotation.y = 1.98 * doorU;   // swings ~113 deg backward-left
      rearRightDoor.rotation.y = -1.98 * doorU; // swings ~113 deg backward-right
    };

    return group;
  }

  // ===========================================================================
  // 1B. ENCLOSURE PART 2: Half-Open Hinged Front Door Assembly
  //     (Assembled at -39 deg semi-open; swings to -85 deg on explode)
  // ===========================================================================
  function buildFrontDoor() {
    var group = new THREE.Group();
    group.name = 'Enclosure_Front_Door';
    // Pivot sits right on the left-front cabinet hinge axis
    group.position.set(-1.11, 0.24, 0.19);

    var DOOR_W = 2.22;
    var DOOR_H = 2.56; // world y in [-1.04, +1.52]
    var DOOR_T = 0.052;
    var BASE_ANGLE = -0.68; // -39 deg half-open in assembled state
    var OPEN_ANGLE = -1.48; // -85 deg wide open when exploded

    var leaf = new THREE.Group();
    leaf.rotation.y = BASE_ANGLE;
    group.add(leaf);

    // --- Outer Folded Sheet-Steel Door Leaf ---
    leaf.add(makeBox(DOOR_W, DOOR_H, DOOR_T, MAT.cabPaint, DOOR_W * 0.5, 0, DOOR_T * 0.5));
    // Crisp chamfered outer perimeter flange step
    leaf.add(makeBox(DOOR_W - 0.06, DOOR_H - 0.06, 0.012, MAT.moduleLight, DOOR_W * 0.5, 0, DOOR_T + 0.004));

    // --- 3 Machined Lift-Off Hinges Along Left Pivot Edge (local x = 0) ---
    var hingeYs = [-0.94, 0.0, 0.94];
    for (var hi = 0; hi < hingeYs.length; hi++) {
      leaf.add(makeCyl(0.022, 0.022, 0.12, 10, MAT.steelChrome, -0.012, hingeYs[hi], 0.012));
      leaf.add(makeBox(0.055, 0.050, 0.018, MAT.cabFrame, 0.020, hingeYs[hi], 0.008));
    }

    // --- Interior Door Details (visible in semi-open & exploded states!) ---
    // 1. Continuous EPDM perimeter foam seal gasket on inner face (z = -0.005)
    var gasketBars = [
      { x: DOOR_W * 0.5, y:  DOOR_H * 0.5 - 0.045, z: -0.005, sx: DOOR_W - 0.08, sy: 0.028, sz: 0.014 },
      { x: DOOR_W * 0.5, y: -DOOR_H * 0.5 + 0.045, z: -0.005, sx: DOOR_W - 0.08, sy: 0.028, sz: 0.014 },
      { x: 0.045,          y: 0, z: -0.005, sx: 0.028, sy: DOOR_H - 0.12, sz: 0.014 },
      { x: DOOR_W - 0.045, y: 0, z: -0.005, sx: 0.028, sy: DOOR_H - 0.12, sz: 0.014 }
    ];
    leaf.add(buildInstanced(GEO_BOX, MAT.gasket, gasketBars));

    // 2. Welded perforated internal stiffening U-channels
    var stiffBars = [
      { x: 0.16,          y: 0, z: -0.014, sx: 0.055, sy: DOOR_H - 0.24, sz: 0.024 },
      { x: DOOR_W - 0.16, y: 0, z: -0.014, sx: 0.055, sy: DOOR_H - 0.24, sz: 0.024 },
      { x: DOOR_W * 0.5,  y:  DOOR_H * 0.5 - 0.15, z: -0.014, sx: DOOR_W - 0.36, sy: 0.050, sz: 0.024 },
      { x: DOOR_W * 0.5,  y: -DOOR_H * 0.5 + 0.15, z: -0.014, sx: DOOR_W - 0.36, sy: 0.050, sz: 0.024 }
    ];
    leaf.add(buildInstanced(GEO_BOX, MAT.cabPaintInner, stiffBars));

    // 3. 3-Point Vertical Cam-Lock Linkage Rod along interior right edge
    leaf.add(makeBox(0.085, 0.16, 0.036, MAT.alumDark, DOOR_W - 0.11, 0.0, -0.022));
    leaf.add(makeCyl(0.011, 0.011, DOOR_H - 0.26, 8, MAT.steelChrome, DOOR_W - 0.11, 0.0, -0.024));
    var rodGuides = [
      { x: DOOR_W - 0.11, y:  0.88, z: -0.020, sx: 0.05, sy: 0.035, sz: 0.028 },
      { x: DOOR_W - 0.11, y: -0.88, z: -0.020, sx: 0.05, sy: 0.035, sz: 0.028 },
      { x: DOOR_W - 0.05, y:  1.14, z: -0.024, sx: 0.09, sy: 0.026, sz: 0.016 },
      { x: DOOR_W - 0.05, y: -1.14, z: -0.024, sx: 0.09, sy: 0.026, sz: 0.016 }
    ];
    leaf.add(buildInstanced(GEO_BOX, MAT.alumMid, rodGuides));

    // 4. Sheet-Metal Wiring Schematic Pocket on lower-center interior door
    leaf.add(makeBox(0.76, 0.44, 0.048, MAT.cabPaintInner, 1.24, -0.62, -0.026));
    leaf.add(makeBox(0.68, 0.34, 0.012, MAT.ceramic, 1.24, -0.56, -0.032)); // white schematic card peeking out
    // Braided copper earthing strap near lower hinge
    leaf.add(createTube([[0.12, -0.82, -0.012], [0.06, -0.88, -0.045], [0.02, -0.94, -0.018]], 0.012, 10, 6, MAT.copperDark));

    // 5. Rear housings of HMI & E-stop switch block on interior face
    leaf.add(makeBox(0.74, 0.46, 0.055, MAT.moduleSlate, 1.22, 0.56, -0.028));
    leaf.add(makeBox(0.24, 0.24, 0.062, MAT.moduleSlate, 0.56, -0.82, -0.031)); // rear disconnect coupler

    // --- Exterior Door Details (local z >= DOOR_T) ---
    var zExt = DOOR_T + 0.010;

    // 1. Operator Status & Control Panel Bezel (upper-mid exterior)
    leaf.add(makeBox(0.84, 0.54, 0.026, MAT.moduleSlate, 1.22, 0.56, zExt + 0.010));
    leaf.add(makeBox(0.50, 0.34, 0.012, MAT.glassBezel, 1.09, 0.60, zExt + 0.022)); // recessed diagnostic display
    // Subtle schematic bar telemetry on display
    var dispBars = [
      { x: 0.96, y: 0.68, z: zExt + 0.029, sx: 0.16, sy: 0.022, sz: 0.004 },
      { x: 1.18, y: 0.68, z: zExt + 0.029, sx: 0.18, sy: 0.022, sz: 0.004 },
      { x: 1.08, y: 0.58, z: zExt + 0.029, sx: 0.36, sy: 0.014, sz: 0.004 },
      { x: 1.04, y: 0.51, z: zExt + 0.029, sx: 0.28, sy: 0.014, sz: 0.004 }
    ];
    leaf.add(buildInstanced(GEO_BOX, MAT.ledCyan, dispBars));

    // Status LEDs along bottom of operator panel
    leaf.add(makeCyl(0.018, 0.018, 0.016, 10, MAT.ledGreen, 0.90, 0.36, zExt + 0.024, Math.PI * 0.5, 0, 0));
    leaf.add(makeCyl(0.018, 0.018, 0.016, 10, MAT.ledCyan,  1.00, 0.36, zExt + 0.024, Math.PI * 0.5, 0, 0));
    leaf.add(makeCyl(0.018, 0.018, 0.016, 10, MAT.ledAmber, 1.10, 0.36, zExt + 0.024, Math.PI * 0.5, 0, 0));
    leaf.add(makeCyl(0.018, 0.018, 0.016, 10, MAT.ledRed,   1.20, 0.36, zExt + 0.024, Math.PI * 0.5, 0, 0));

    // Right column of operator panel: Mode Key-Switch, Illuminated Start/Reset, and Emergency Stop Mushroom!
    // Key switch (Auto / Manual)
    leaf.add(makeCyl(0.036, 0.040, 0.028, 12, MAT.steelChrome, 1.48, 0.72, zExt + 0.026, Math.PI * 0.5, 0, 0));
    leaf.add(makeBox(0.014, 0.056, 0.032, MAT.plinthDark, 1.48, 0.72, zExt + 0.046));
    // Illuminated pushbuttons (Servo On + Fault Reset)
    leaf.add(makeCyl(0.032, 0.036, 0.024, 12, MAT.ledGreen, 1.48, 0.56, zExt + 0.024, Math.PI * 0.5, 0, 0));
    leaf.add(makeCyl(0.032, 0.036, 0.024, 12, MAT.ledCyan,  1.48, 0.43, zExt + 0.024, Math.PI * 0.5, 0, 0));

    // Emergency Stop Mushroom Button (mounted on dedicated amber-yellow escutcheon plate)
    leaf.add(makeBox(0.20, 0.20, 0.018, MAT.safetyAmber, 1.84, 0.62, zExt + 0.010));
    leaf.add(makeCyl(0.026, 0.030, 0.044, 12, MAT.accentCoral, 1.84, 0.62, zExt + 0.032, Math.PI * 0.5, 0, 0));
    leaf.add(makeCyl(0.058, 0.048, 0.030, 16, MAT.accentCoral, 1.84, 0.62, zExt + 0.062, Math.PI * 0.5, 0, 0));

    // 2. Interlocked Main Rotary Disconnect Handle (aligned with internal breaker shaft at world x ~ -0.55, y ~ -0.58)
    // Local x = 0.56, local y = -0.82 -> when closed, world x = -0.55, y = -0.58!
    leaf.add(makeBox(0.26, 0.26, 0.022, MAT.safetyAmber, 0.56, -0.82, zExt + 0.012));
    leaf.add(makeCyl(0.068, 0.074, 0.028, 16, MAT.moduleSlate, 0.56, -0.82, zExt + 0.032, Math.PI * 0.5, 0, 0));
    // Pistol-grip rotary isolator lever (pointing vertically ON)
    leaf.add(makeBox(0.048, 0.16, 0.042, MAT.accentCoral, 0.56, -0.78, zExt + 0.058));
    leaf.add(makeBox(0.042, 0.048, 0.032, MAT.steelChrome, 0.56, -0.71, zExt + 0.064));

    // 3. Flush Industrial Swing-Handle Latch on Right Door Edge
    leaf.add(makeBox(0.095, 0.34, 0.020, MAT.plinthDark, DOOR_W - 0.11, 0.0, zExt + 0.008));
    leaf.add(makeBox(0.046, 0.22, 0.026, MAT.steelChrome, DOOR_W - 0.11, -0.02, zExt + 0.024));
    leaf.add(makeCyl(0.020, 0.020, 0.018, 10, MAT.alumDark, DOOR_W - 0.11, 0.11, zExt + 0.022, Math.PI * 0.5, 0, 0));

    // 4. Lower-Right Filtered Air Intake Louver Grille on Exterior Door
    leaf.add(makeBox(0.76, 0.62, 0.020, MAT.cabFrame, 1.48, -0.66, zExt + 0.008));
    var doorLouvers = [];
    for (var dl = 0; dl < 8; dl++) {
      doorLouvers.push({
        x: 1.48,
        y: -0.90 + dl * 0.068,
        z: zExt + 0.022,
        sx: 0.66,
        sy: 0.028,
        sz: 0.018,
        rx: 0.34
      });
    }
    leaf.add(buildInstanced(GEO_BOX, MAT.cabPaint, doorLouvers));

    // Smoothly swing door wider on explode while group translates clear of left-side modules
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      leaf.rotation.y = BASE_ANGLE + (OPEN_ANGLE - BASE_ANGLE) * u;
    };

    return group;
  }

  // ===========================================================================
  // 2. CPU: Main Motion Controller Card Cage & Multi-Board CPU/DSP Stack
  //    Assembled world span: x[-1.00,-0.10], y[+0.62,+1.26], z[-0.70,+0.06]
  // ===========================================================================
  function buildCpuController() {
    var group = new THREE.Group();
    group.name = 'Main_Controller_CPU_CardCage';
    group.position.set(-0.55, 0.94, -0.32);

    var W = 0.90;
    var H = 0.64;
    var D = 0.76;

    // --- Aluminum Card Cage Chassis (left/right walls, bottom floor, rear backplane) ---
    group.add(makeBox(0.026, H, D - 0.04, MAT.alumMid, -W * 0.5 + 0.013, 0, -0.02));
    group.add(makeBox(0.026, H, D - 0.04, MAT.alumMid,  W * 0.5 - 0.013, 0, -0.02));
    group.add(makeBox(W - 0.04, 0.024, D - 0.04, MAT.alumMid, 0, -H * 0.5 + 0.012, -0.02));
    // Rear passive backplane PCB + bus connectors
    group.add(makeBox(W - 0.06, H - 0.06, 0.022, MAT.pcbGreen, 0, 0, -D * 0.5 + 0.02));
    var bpConns = [];
    for (var bc = 0; bc < 3; bc++) {
      bpConns.push({ x: -0.26 + bc * 0.26, y: 0, z: -D * 0.5 + 0.048, sx: 0.048, sy: 0.44, sz: 0.036 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.icPackage, bpConns));

    // Removable top perforated EMI shield lid (lifts up slightly on explode!)
    var topShield = new THREE.Group();
    topShield.add(makeBox(W, 0.022, D - 0.04, MAT.alumBright, 0, H * 0.5 - 0.011, -0.02));
    var topVents = [];
    for (var vx = -5; vx <= 5; vx++) {
      topVents.push({ x: vx * 0.072, y: H * 0.5 + 0.002, z: -0.02, sx: 0.032, sy: 0.006, sz: 0.54 });
    }
    topShield.add(buildInstanced(GEO_BOX, MAT.plinthDark, topVents));
    group.add(topShield);

    // Card guide rails inside bottom floor
    var guides = [];
    for (var gi = 0; gi < 3; gi++) {
      guides.push({ x: -0.26 + gi * 0.26, y: -H * 0.5 + 0.030, z: 0.0, sx: 0.036, sy: 0.016, sz: D - 0.12 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.ductBlueGrey, guides));

    // --- Board Slot 1 (Left, x = -0.26): Main Motion CPU Blade (fixed in cage) ---
    var cpuBlade = new THREE.Group();
    cpuBlade.position.set(-0.26, 0, 0.02);
    // Multi-layer emerald PCB
    cpuBlade.add(makeBox(0.018, H - 0.08, D - 0.10, MAT.pcbGreen, 0, 0, -0.01));
    // Machined finned aluminum CPU heatsink + copper heat spreader on right face (+X)
    cpuBlade.add(makeBox(0.016, 0.20, 0.20, MAT.copper, 0.016, 0.04, -0.06));
    cpuBlade.add(makeBox(0.022, 0.22, 0.22, MAT.alumBright, 0.032, 0.04, -0.06));
    var cpuFins = [];
    for (var cf = -6; cf <= 6; cf++) {
      cpuFins.push({ x: 0.068, y: 0.04 + cf * 0.016, z: -0.06, sx: 0.056, sy: 0.005, sz: 0.21 });
    }
    cpuBlade.add(buildInstanced(GEO_BOX, MAT.alumBright, cpuFins));
    // Dual industrial DDR4 SODIMM memory modules + white retention latches
    cpuBlade.add(makeBox(0.016, 0.26, 0.068, MAT.pcbBlue, 0.024, -0.11, 0.15));
    cpuBlade.add(makeBox(0.016, 0.26, 0.068, MAT.pcbBlue, 0.052, -0.11, 0.15));
    // Lithium CMOS coin battery in silver clip + crystal oscillator
    cpuBlade.add(makeCyl(0.038, 0.038, 0.014, 12, MAT.capSilver, 0.018, 0.19, 0.16, 0, 0, Math.PI * 0.5));
    cpuBlade.add(makeBox(0.016, 0.036, 0.026, MAT.capSilver, 0.016, 0.18, -0.22));
    // SMD decoupling MLCCs & voltage-regulator inductors on CPU blade
    var cpuSmds = [];
    for (var s1 = 0; s1 < 6; s1++) {
      cpuSmds.push({ x: 0.022, y: -0.20 + s1 * 0.048, z: -0.22, sx: 0.026, sy: 0.030, sz: 0.030 });
    }
    for (var s2 = 0; s2 < 10; s2++) {
      cpuSmds.push({ x: 0.014, y: -0.22 + s2 * 0.046, z: 0.04, sx: 0.012, sy: 0.018, sz: 0.024 });
    }
    cpuBlade.add(buildInstanced(GEO_BOX, MAT.icPackage, cpuSmds));
    // Gold rear edge connector strip
    cpuBlade.add(makeBox(0.020, 0.42, 0.026, MAT.gold, 0, 0, -D * 0.5 + 0.05));
    // Brushed aluminum front faceplate + ejector levers + ports
    cpuBlade.add(makeBox(0.24, H - 0.04, 0.022, MAT.alumBright, 0.04, 0, D * 0.5 - 0.03));
    cpuBlade.add(makeBox(0.06, 0.032, 0.065, MAT.moduleSlate, 0.04,  H * 0.5 - 0.04, D * 0.5 + 0.01));
    cpuBlade.add(makeBox(0.06, 0.032, 0.065, MAT.moduleSlate, 0.04, -H * 0.5 + 0.04, D * 0.5 + 0.01));
    // Dual shielded RJ45 Ethernet ports + USB ports + status LEDs
    cpuBlade.add(makeBox(0.056, 0.064, 0.036, MAT.steelChrome, 0.01,  0.14, D * 0.5 - 0.014));
    cpuBlade.add(makeBox(0.056, 0.064, 0.036, MAT.steelChrome, 0.01,  0.05, D * 0.5 - 0.014));
    cpuBlade.add(makeBox(0.032, 0.052, 0.028, MAT.steelChrome, 0.09,  0.12, D * 0.5 - 0.016));
    cpuBlade.add(makeBox(0.032, 0.052, 0.028, MAT.steelChrome, 0.09,  0.04, D * 0.5 - 0.016));
    // Recessed 2-digit 7-segment diagnostic status window
    cpuBlade.add(makeBox(0.088, 0.115, 0.016, MAT.glassBezel, 0.04, -0.09, D * 0.5 - 0.016));
    cpuBlade.add(makeBox(0.056, 0.020, 0.006, MAT.ledGreen,   0.04, -0.09, D * 0.5 - 0.007));
    // LED status column
    cpuBlade.add(makeBox(0.016, 0.016, 0.012, MAT.ledGreen, -0.04,  0.20, D * 0.5 - 0.014));
    cpuBlade.add(makeBox(0.016, 0.016, 0.012, MAT.ledCyan,  -0.04,  0.16, D * 0.5 - 0.014));
    cpuBlade.add(makeBox(0.016, 0.016, 0.012, MAT.ledAmber, -0.04,  0.12, D * 0.5 - 0.014));
    group.add(cpuBlade);

    // --- Board Slot 2 (Center, x = +0.02): Real-Time FPGA / Trajectory DSP Blade (slides forward on explode!) ---
    var dspBlade = new THREE.Group();
    dspBlade.position.set(0.02, 0, 0.02);
    dspBlade.add(makeBox(0.018, H - 0.08, D - 0.10, MAT.pcbTeal, 0, 0, -0.01));
    // Large BGA Trajectory FPGA + anodized pin-fin heatsink
    dspBlade.add(makeBox(0.022, 0.16, 0.16, MAT.icPackage, 0.016, 0.06, -0.04));
    var fpgaPins = [];
    for (var px = -2; px <= 2; px++) {
      for (var pz = -2; pz <= 2; pz++) {
        fpgaPins.push({ x: 0.042, y: 0.06 + px * 0.028, z: -0.04 + pz * 0.028, sx: 0.036, sy: 0.014, sz: 0.014 });
      }
    }
    dspBlade.add(buildInstanced(GEO_BOX, MAT.alumDark, fpgaPins));
    // Industrial CFast / NVMe carrier module + SMD array
    dspBlade.add(makeBox(0.022, 0.13, 0.18, MAT.alumBright, 0.018, -0.14, 0.10));
    var dspCaps = [];
    for (var dc = 0; dc < 8; dc++) {
      dspCaps.push({ x: 0.022, y: -0.20 + dc * 0.056, z: -0.22, sx: 0.026, sy: 0.028, sz: 0.026, rz: Math.PI * 0.5 });
    }
    dspBlade.add(buildInstanced(GEO_CYL12, MAT.capSilver, dspCaps));
    dspBlade.add(makeBox(0.020, 0.42, 0.026, MAT.gold, 0, 0, -D * 0.5 + 0.05));
    // Faceplate + thumbscrews + fiber/servo-ring ports
    dspBlade.add(makeBox(0.24, H - 0.04, 0.022, MAT.alumBright, 0.04, 0, D * 0.5 - 0.03));
    dspBlade.add(makeBox(0.058, 0.032, 0.062, MAT.accentTeal, 0.04,  H * 0.5 - 0.04, D * 0.5 + 0.01));
    dspBlade.add(makeBox(0.058, 0.032, 0.062, MAT.accentTeal, 0.04, -H * 0.5 + 0.04, D * 0.5 + 0.01));
    dspBlade.add(makeBox(0.072, 0.052, 0.032, MAT.moduleSlate, 0.04,  0.10, D * 0.5 - 0.014));
    dspBlade.add(makeBox(0.072, 0.052, 0.032, MAT.moduleSlate, 0.04,  0.02, D * 0.5 - 0.014));
    dspBlade.add(makeBox(0.072, 0.088, 0.028, MAT.steelChrome, 0.04, -0.10, D * 0.5 - 0.014)); // CFast door
    dspBlade.add(makeCyl(0.018, 0.018, 0.022, 10, MAT.steelChrome, 0.12,  0.22, D * 0.5 - 0.012, Math.PI * 0.5, 0, 0));
    dspBlade.add(makeCyl(0.018, 0.018, 0.022, 10, MAT.steelChrome, 0.12, -0.22, D * 0.5 - 0.012, Math.PI * 0.5, 0, 0));
    group.add(dspBlade);

    // --- Board Slot 3 (Right, x = +0.28): Real-Time Axis Bus & Storage Carrier Blade ---
    var busBlade = new THREE.Group();
    busBlade.position.set(0.28, 0, 0.02);
    busBlade.add(makeBox(0.018, H - 0.08, D - 0.10, MAT.pcbGreen, 0, 0, -0.01));
    // 6-channel servo-bus optical/PHY transceivers + copper shielding cans
    var phys = [];
    for (var pi = 0; pi < 4; pi++) {
      phys.push({ x: 0.018, y: -0.16 + pi * 0.105, z: 0.06, sx: 0.020, sy: 0.068, sz: 0.11 });
    }
    busBlade.add(buildInstanced(GEO_BOX, MAT.alumBright, phys));
    // SMD tan MLCC banks
    var mlccs = [];
    for (var m1 = 0; m1 < 12; m1++) {
      mlccs.push({ x: 0.014, y: -0.22 + m1 * 0.040, z: -0.14, sx: 0.012, sy: 0.018, sz: 0.032 });
    }
    busBlade.add(buildInstanced(GEO_BOX, MAT.mlccTan, mlccs));
    busBlade.add(makeBox(0.020, 0.42, 0.026, MAT.gold, 0, 0, -D * 0.5 + 0.05));
    // Faceplate + 2 rotary hex ID switches + dual RJ45 + debug port
    busBlade.add(makeBox(0.24, H - 0.04, 0.022, MAT.alumBright, 0.04, 0, D * 0.5 - 0.03));
    busBlade.add(makeCyl(0.022, 0.022, 0.016, 8, MAT.safetyAmber, 0.04,  0.18, D * 0.5 - 0.014, Math.PI * 0.5, 0, 0));
    busBlade.add(makeCyl(0.022, 0.022, 0.016, 8, MAT.safetyAmber, 0.04,  0.11, D * 0.5 - 0.014, Math.PI * 0.5, 0, 0));
    busBlade.add(makeBox(0.056, 0.064, 0.034, MAT.steelChrome, 0.04, -0.02, D * 0.5 - 0.014));
    busBlade.add(makeBox(0.056, 0.064, 0.034, MAT.steelChrome, 0.04, -0.12, D * 0.5 - 0.014));
    busBlade.add(makeBox(0.018, 0.018, 0.012, MAT.ledGreen, -0.03,  0.18, D * 0.5 - 0.014));
    busBlade.add(makeBox(0.018, 0.018, 0.012, MAT.ledCyan,  -0.03,  0.13, D * 0.5 - 0.014));
    group.add(busBlade);

    // Explode hook: lift EMI top cover and pull center DSP blade partway out of card cage
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      topShield.position.y = 0.16 * u;
      dspBlade.position.z = 0.02 + 0.24 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3. SAFETY: Dual-Channel SIL3 Safety Control Board & Force-Guided Relays
  //    Assembled world span: x[-0.02,+0.44], y[+0.62,+1.26], z[-0.70,+0.06]
  // ===========================================================================
  function buildSafetyBoard() {
    var group = new THREE.Group();
    group.name = 'Safety_Control_Board';
    group.position.set(0.21, 0.94, -0.32);

    var W = 0.46;
    var H = 0.64;
    var D = 0.76;

    // --- Protective U-Frame Housing with Distinctive Generic Safety Amber Front Bezel ---
    group.add(makeBox(0.024, H, D - 0.04, MAT.moduleSlate, -W * 0.5 + 0.012, 0, -0.02));
    group.add(makeBox(W - 0.04, 0.024, D - 0.04, MAT.moduleSlate, 0,  H * 0.5 - 0.012, -0.02));
    group.add(makeBox(W - 0.04, 0.024, D - 0.04, MAT.moduleSlate, 0, -H * 0.5 + 0.012, -0.02));
    group.add(makeBox(W - 0.04, H - 0.04, 0.022, MAT.galvSteel, 0, 0, -D * 0.5 + 0.015)); // rear DIN clip backplate

    // Removable right side inspection cover (slides right on explode to reveal dual-MCU PCB & relays!)
    var sideCover = new THREE.Group();
    sideCover.add(makeBox(0.020, H - 0.02, D - 0.06, MAT.moduleBody, W * 0.5 - 0.010, 0, -0.02));
    // Safety amber diagnostic stripe + vent slots on side cover
    sideCover.add(makeBox(0.024, 0.055, D - 0.14, MAT.safetyAmber, W * 0.5 - 0.008, H * 0.5 - 0.075, -0.02));
    var sVents = [];
    for (var sv = -3; sv <= 3; sv++) {
      sVents.push({ x: W * 0.5 + 0.002, y: -0.14 + sv * 0.048, z: -0.02, sx: 0.006, sy: 0.018, sz: 0.44 });
    }
    sideCover.add(buildInstanced(GEO_BOX, MAT.plinthDark, sVents));
    group.add(sideCover);

    // --- Internal Dual-Redundant Safety PCB (Channel A + Channel B) ---
    group.add(makeBox(0.020, H - 0.08, D - 0.12, MAT.pcbTeal, -0.06, 0, -0.02));

    // Twin mirrored safety MCUs (redundant dual-channel processing)
    group.add(makeBox(0.024, 0.11, 0.11, MAT.icPackage, -0.038,  0.14, -0.16));
    group.add(makeBox(0.024, 0.11, 0.11, MAT.icPackage, -0.038, -0.14, -0.16));
    // Copper isolation-barrier trace band separating Channel A & Channel B
    group.add(makeBox(0.008, 0.016, 0.54, MAT.gold, -0.047, 0.0, -0.02));

    // 4 Chunky Force-Guided Safety Relays (signature safety board feature!)
    for (var ri = 0; ri < 4; ri++) {
      var ry = -0.18 + ri * 0.122;
      group.add(makeBox(0.145, 0.092, 0.18, MAT.safetyAmber, 0.025, ry, 0.06));
      group.add(makeBox(0.150, 0.026, 0.16, MAT.ceramic,     0.026, ry + 0.034, 0.06));
      // Copper coil terminal pins protruding through PCB
      group.add(makeBox(0.045, 0.014, 0.014, MAT.copper, -0.068, ry, 0.02));
      group.add(makeBox(0.045, 0.014, 0.014, MAT.copper, -0.068, ry, 0.10));
    }

    // Optical isolation barrier: vertical row of 8 dual-inline optocoupler ICs + SMD array
    var optos = [];
    for (var oi = 0; oi < 8; oi++) {
      optos.push({ x: -0.038, y: -0.22 + oi * 0.062, z: -0.06, sx: 0.020, sy: 0.034, sz: 0.044 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.ceramic, optos));

    var sCaps = [];
    for (var sc = 0; sc < 6; sc++) {
      sCaps.push({ x: -0.026, y: -0.20 + sc * 0.08, z: -0.28, sx: 0.032, sy: 0.042, sz: 0.032, rz: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_CYL12, MAT.capBlue, sCaps));

    // --- Front Faceplate: Safety Amber Bezel, Dual E-Stop/STO Pluggable Terminal Blocks & LEDs ---
    group.add(makeBox(W - 0.01, H - 0.02, 0.026, MAT.safetyAmber, 0, 0, D * 0.5 - 0.022));
    group.add(makeBox(W - 0.08, 0.13, 0.014, MAT.moduleSlate, 0, 0.21, D * 0.5 - 0.006)); // upper diagnostic header

    // 6 dual-channel safety status LEDs (CH-A, CH-B, STO, E-STOP, GUARD, FAULT)
    var ledColors = [MAT.ledGreen, MAT.ledGreen, MAT.ledCyan, MAT.ledAmber, MAT.ledGreen, MAT.ledRed];
    for (var li = 0; li < 6; li++) {
      group.add(makeBox(0.024, 0.018, 0.012, ledColors[li], -0.125 + li * 0.050, 0.21, D * 0.5 + 0.004));
    }

    // 4 removable 6-pole safety terminal blocks (E-Stop, Safe Torque Off, Guard Lock, Enabling)
    var termScrews = [];
    for (var tb = 0; tb < 4; tb++) {
      var ty = 0.08 - tb * 0.115;
      group.add(makeBox(0.32, 0.082, 0.056, MAT.accentOrange, 0, ty, D * 0.5 + 0.006));
      for (var tp = 0; tp < 6; tp++) {
        termScrews.push({
          x: -0.125 + tp * 0.050,
          y: ty,
          z: D * 0.5 + 0.035,
          sx: 0.024,
          sy: 0.010,
          sz: 0.024,
          rx: Math.PI * 0.5
        });
      }
    }
    group.add(buildInstanced(GEO_CYL8, MAT.steelChrome, termScrews));

    // Captive stainless thumbscrews top & bottom
    group.add(makeCyl(0.020, 0.020, 0.026, 10, MAT.steelChrome, -0.17,  0.27, D * 0.5, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.020, 0.020, 0.026, 10, MAT.steelChrome,  0.17, -0.27, D * 0.5, Math.PI * 0.5, 0, 0));

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      sideCover.position.x = 0.22 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. IO: Fieldbus Bus Coupler + 6 Modular DIN-Rail I/O Slices
  //    Assembled world span: x[+0.50,+1.02], y[+0.62,+1.26], z[-0.70,+0.06]
  // ===========================================================================
  function buildIoBusModule() {
    var group = new THREE.Group();
    group.name = 'Fieldbus_And_IO_Modules';
    group.position.set(0.76, 0.94, -0.32);

    var W = 0.52;
    var H = 0.64;
    var D = 0.76;

    // Dedicated steel DIN rail + left/right mechanical end clamps + rear bus PCB strip
    group.add(makeBox(W, 0.14, 0.036, MAT.galvSteel, 0, 0, -D * 0.5 + 0.03));
    group.add(makeBox(0.032, 0.26, 0.14, MAT.alumDark, -W * 0.5 + 0.016, 0, -D * 0.5 + 0.09));
    group.add(makeBox(0.032, 0.26, 0.14, MAT.alumDark,  W * 0.5 - 0.016, 0, -D * 0.5 + 0.09));
    // Exposed rear backplane bus PCB carrying gold slice-to-slice contacts
    group.add(makeBox(W - 0.06, 0.16, 0.018, MAT.pcbBlue, 0, 0.0, -D * 0.5 + 0.062));

    // --- Left Unit: Industrial Ethernet / Fieldbus Coupler (width 0.14) ---
    var coupler = new THREE.Group();
    coupler.position.set(-0.165, 0, 0.03);
    coupler.add(makeBox(0.135, H - 0.04, D - 0.12, MAT.moduleBody, 0, 0, 0));
    // Upper/lower ventilation bezel steps
    coupler.add(makeBox(0.128, 0.11, 0.036, MAT.moduleSlate, 0,  0.22, D * 0.5 - 0.05));
    coupler.add(makeBox(0.128, 0.11, 0.036, MAT.moduleSlate, 0, -0.22, D * 0.5 - 0.05));
    // Dual industrial RJ45 Fieldbus IN / OUT ports (angled slightly downward like real couplers)
    coupler.add(makeBox(0.068, 0.072, 0.044, MAT.steelChrome, 0,  0.06, D * 0.5 - 0.04));
    coupler.add(makeBox(0.068, 0.072, 0.044, MAT.steelChrome, 0, -0.05, D * 0.5 - 0.04));
    // 2 rotary node-address hex dials + 4 diagnostic LEDs
    coupler.add(makeCyl(0.018, 0.018, 0.018, 8, MAT.safetyAmber, -0.028, 0.15, D * 0.5 - 0.048, Math.PI * 0.5, 0, 0));
    coupler.add(makeCyl(0.018, 0.018, 0.018, 8, MAT.safetyAmber,  0.028, 0.15, D * 0.5 - 0.048, Math.PI * 0.5, 0, 0));
    coupler.add(makeBox(0.022, 0.016, 0.012, MAT.ledGreen, -0.032, 0.23, D * 0.5 - 0.028));
    coupler.add(makeBox(0.022, 0.016, 0.012, MAT.ledCyan,   0.000, 0.23, D * 0.5 - 0.028));
    coupler.add(makeBox(0.022, 0.016, 0.012, MAT.ledAmber,  0.032, 0.23, D * 0.5 - 0.028));
    // Lower 24V field-power feed-in plug
    coupler.add(makeBox(0.095, 0.085, 0.046, MAT.accentOrange, 0, -0.22, D * 0.5 - 0.024));
    group.add(coupler);

    // --- 5 Modular I/O Slices (DI, DO, AI, AO, High-Speed Counter) ---
    var sliceMats = [MAT.accentTeal, MAT.accentOrange, MAT.capBlue, MAT.safetyAmber, MAT.pcbGreen];
    var slices = [];
    var sliceBaseXs = [];

    for (var si = 0; si < 5; si++) {
      var sx = -0.052 + si * 0.068;
      var sl = new THREE.Group();
      sl.position.set(sx, 0, 0.03);

      // Molded slice body
      sl.add(makeBox(0.060, H - 0.06, D - 0.14, MAT.moduleLight, 0, 0, -0.01));
      // Gold side-bus power/data contact strips (revealed when slices fan slightly on explode!)
      sl.add(makeBox(0.006, 0.16, 0.12, MAT.gold, -0.031, 0.0, -0.12));
      sl.add(makeBox(0.006, 0.16, 0.12, MAT.gold,  0.031, 0.0, -0.12));
      // Color-coded I/O type top coding strip
      sl.add(makeBox(0.056, 0.055, 0.030, sliceMats[si], 0, 0.24, D * 0.5 - 0.062));
      // Top & bottom snap-release DIN latches
      sl.add(makeBox(0.026, 0.034, 0.055, MAT.safetyAmber, 0,  H * 0.5 - 0.035, -0.02));
      sl.add(makeBox(0.026, 0.034, 0.055, MAT.safetyAmber, 0, -H * 0.5 + 0.035, -0.02));

      // 2x8 spring-clamp wire push-in terminal ports + orange release buttons + channel LEDs
      var ports = [];
      var levers = [];
      var leds = [];
      for (var ch = 0; ch < 8; ch++) {
        var cy = 0.16 - ch * 0.048;
        ports.push({ x: -0.012, y: cy, z: D * 0.5 - 0.064, sx: 0.014, sy: 0.016, sz: 0.020 });
        levers.push({ x:  0.012, y: cy, z: D * 0.5 - 0.060, sx: 0.014, sy: 0.012, sz: 0.024 });
        if (ch < 4) {
          leds.push({ x: -0.012 + (ch % 2) * 0.024, y: 0.215 - Math.floor(ch / 2) * 0.018, z: D * 0.5 - 0.048, sx: 0.010, sy: 0.008, sz: 0.008 });
        }
      }
      sl.add(buildInstanced(GEO_BOX, MAT.plinthDark, ports));
      sl.add(buildInstanced(GEO_BOX, MAT.accentOrange, levers));
      sl.add(buildInstanced(GEO_BOX, si % 2 === 0 ? MAT.ledGreen : MAT.ledCyan, leds));

      group.add(sl);
      slices.push(sl);
      sliceBaseXs.push(sx);
    }

    // Fan the 5 modular I/O slices slightly apart on explode to showcase gold side-bus contacts
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      coupler.position.x = -0.165 - 0.06 * u;
      for (var i = 0; i < slices.length; i++) {
        slices[i].position.x = sliceBaseXs[i] + (i + 1) * 0.042 * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // 5. DRIVE: 6-Axis Modular Servo Drive Array (Six Individual Cartridges)
  //    Each spans width 0.29, height 0.94, depth 0.58; pitched 0.33 across X
  // ===========================================================================
  function buildServoDrive(axisIdx) {
    var group = new THREE.Group();
    group.name = 'Servo_Drive_Axis_J' + (axisIdx + 1);
    var cx = -0.825 + axisIdx * 0.33;
    group.position.set(cx, 0.03, -0.21);

    var W = 0.29;
    var H = 0.94;
    var D = 0.58;

    // --- Anodized Aluminum Cold-Plate Back + Right Structural Side Wall ---
    group.add(makeBox(W, H, 0.030, MAT.alumBright, 0, 0, -D * 0.5 + 0.015)); // rear cold-plate mating to IGBT
    group.add(makeBox(0.022, H - 0.02, D - 0.04, MAT.alumMid, W * 0.5 - 0.011, 0, 0)); // right side wall
    // Top & bottom vented mounting flanges with mounting ears
    group.add(makeBox(W, 0.026, D - 0.02, MAT.alumBright, 0,  H * 0.5 - 0.013, 0));
    group.add(makeBox(W, 0.026, D - 0.02, MAT.alumBright, 0, -H * 0.5 + 0.013, 0));

    // Left windowed frame (left side partially open so internal drive PCB, caps & chokes show!)
    var leftFrame = [
      { x: -W * 0.5 + 0.011, y:  H * 0.5 - 0.06, z: 0, sx: 0.022, sy: 0.09, sz: D - 0.04 },
      { x: -W * 0.5 + 0.011, y: -H * 0.5 + 0.06, z: 0, sx: 0.022, sy: 0.09, sz: D - 0.04 },
      { x: -W * 0.5 + 0.011, y: 0, z:  D * 0.5 - 0.04, sx: 0.022, sy: H - 0.14, sz: 0.06 },
      { x: -W * 0.5 + 0.011, y: 0, z: -D * 0.5 + 0.05, sx: 0.022, sy: H - 0.14, sz: 0.06 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.alumMid, leftFrame));

    // --- Internal Servo Control & Power-Stage Electronics (clearly visible when fanned out!) ---
    // Vertical emerald servo control PCB
    group.add(makeBox(0.016, H - 0.12, D - 0.12, MAT.pcbGreen, 0.035, 0, -0.01));
    // 4 Cylindrical Electrolytic DC-Bus Filter Capacitors inside drive
    var caps = [];
    var capTops = [];
    for (var ci = 0; ci < 4; ci++) {
      var cy = -0.26 + ci * 0.175;
      caps.push({ x: -0.045, y: cy, z: -0.08, sx: 0.092, sy: 0.115, sz: 0.092, rz: Math.PI * 0.5 });
      capTops.push({ x: -0.104, y: cy, z: -0.08, sx: 0.082, sy: 0.012, sz: 0.082, rz: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_CYL12, MAT.capBlue, caps));
    group.add(buildInstanced(GEO_CYL12, MAT.capSilver, capTops));

    // 2 Toroidal Current-Sense / EMC Ferrite Chokes with copper windings
    for (var ti = 0; ti < 2; ti++) {
      var tor = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.018, 6, 14), MAT.copperDark));
      tor.position.set(-0.045, -0.24 + ti * 0.16, 0.11);
      tor.rotation.y = Math.PI * 0.5;
      group.add(tor);
    }

    // Current-control DSP chip + optical gate-drive ICs + SMD array on PCB
    var drvChips = [
      { x: 0.016, y:  0.22, z: 0.09, sx: 0.018, sy: 0.088, sz: 0.088 },
      { x: 0.016, y:  0.08, z: 0.10, sx: 0.016, sy: 0.056, sz: 0.068 },
      { x: 0.016, y: -0.05, z: 0.10, sx: 0.016, sy: 0.056, sz: 0.068 }
    ];
    for (var sm = 0; sm < 8; sm++) {
      drvChips.push({ x: 0.018, y: -0.32 + sm * 0.09, z: -0.20, sx: 0.014, sy: 0.022, sz: 0.026 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.icPackage, drvChips));

    // Rear blind-mate power/gate header connecting to IGBT power module behind it
    group.add(makeBox(0.14, 0.24, 0.032, MAT.gold, 0, -0.02, -D * 0.5 - 0.008));

    // --- Top High-Voltage Copper DC-Bus Quick-Link Bridge Bar ---
    group.add(makeBox(W + 0.036, 0.024, 0.092, MAT.safetyAmber, 0, H * 0.5 + 0.010, -0.10));
    group.add(makeBox(W + 0.042, 0.012, 0.036, MAT.copper,      0, H * 0.5 + 0.022, -0.10));

    // --- Front Brushed Industrial Servo Bezel (local z = +D/2) ---
    var zF = D * 0.5;
    group.add(makeBox(W - 0.01, H - 0.02, 0.028, MAT.moduleBody, 0, 0, zF - 0.014));
    // Upper dark faceplate section (status display + bus ports + encoder)
    group.add(makeBox(W - 0.04, 0.44, 0.016, MAT.moduleSlate, 0, 0.14, zF + 0.002));
    // Top & bottom ventilation slots on front bezel
    var fVents = [];
    for (var fv = 0; fv < 4; fv++) {
      fVents.push({ x: 0, y:  0.40 + fv * 0.016, z: zF + 0.004, sx: 0.20, sy: 0.008, sz: 0.010 });
      fVents.push({ x: 0, y: -0.43 + fv * 0.016, z: zF + 0.004, sx: 0.20, sy: 0.008, sz: 0.010 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.plinthDark, fVents));

    // Compact Axis 7-Segment / OLED Status Window + 3 Status LEDs
    group.add(makeBox(0.13, 0.075, 0.012, MAT.glassBezel, -0.02, 0.28, zF + 0.010));
    group.add(makeBox(0.075, 0.018, 0.006, axisIdx < 3 ? MAT.ledCyan : MAT.ledGreen, -0.02, 0.28, zF + 0.016));
    group.add(makeBox(0.018, 0.014, 0.010, MAT.ledGreen,  0.085, 0.305, zF + 0.012));
    group.add(makeBox(0.018, 0.014, 0.010, MAT.ledCyan,   0.085, 0.280, zF + 0.012));
    group.add(makeBox(0.018, 0.014, 0.010, MAT.ledAmber,  0.085, 0.255, zF + 0.012));

    // Dual Daisy-Chain Real-Time Servo-Bus RJ45 Ports
    group.add(makeBox(0.068, 0.056, 0.028, MAT.steelChrome, -0.048, 0.17, zF + 0.012));
    group.add(makeBox(0.068, 0.056, 0.028, MAT.steelChrome,  0.048, 0.17, zF + 0.012));

    // High-Density MDR 20-Pin Absolute Encoder Feedback Shell
    group.add(makeBox(0.145, 0.082, 0.032, MAT.steelChrome, 0, 0.05, zF + 0.014));
    group.add(makeBox(0.105, 0.044, 0.014, MAT.plinthDark,  0, 0.05, zF + 0.026));

    // Lower Pluggable 4-Pole U/V/W + PE Motor Power Terminal Plug (slides slightly forward on explode!)
    var motorPlug = new THREE.Group();
    motorPlug.add(makeBox(0.21, 0.14, 0.062, MAT.accentOrange, 0, -0.18, zF + 0.018));
    var mScrews = [];
    for (var ms = 0; ms < 4; ms++) {
      mScrews.push({ x: -0.072 + ms * 0.048, y: -0.18, z: zF + 0.050, sx: 0.024, sy: 0.010, sz: 0.024, rx: Math.PI * 0.5 });
      // Copper mating forks visible on rear of plug when it pulls out
      mScrews.push({ x: -0.072 + ms * 0.048, y: -0.18, z: zF - 0.024, sx: 0.018, sy: 0.032, sz: 0.018, rx: Math.PI * 0.5 });
    }
    motorPlug.add(buildInstanced(GEO_CYL8, MAT.steelChrome, mScrews));
    // Braided cable shield clamp ear below motor plug
    motorPlug.add(makeBox(0.13, 0.046, 0.038, MAT.galvSteel, 0, -0.29, zF + 0.012));
    group.add(motorPlug);

    // Recessed pull-handle bar at bottom
    group.add(makeBox(0.14, 0.020, 0.028, MAT.alumDark, 0, -0.36, zF + 0.014));

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      motorPlug.position.z = 0.09 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. IGBT: 6-Axis Power Module Stage, Laminated Copper Busbars,
  //          Copper Heatpipes & Massive Rear Extruded Finned Heatsink
  //    Assembled world span: x[-0.98,+0.98], y[-0.46,+0.50], z[-1.46,-0.56]
  // ===========================================================================
  function buildIgbtPowerStage() {
    var group = new THREE.Group();
    group.name = 'IGBT_Power_Module_And_Heatsink';
    group.position.set(0, 0.02, -1.01);

    // Local Z mapping:
    //   Rear heatsink fins:       z in [-0.44, +0.06]  (world -1.45..-0.95)
    //   Baseplate + gasket lip:   z in [+0.06, +0.16]  (world -0.95..-0.85)
    //   Copper heatpipes:         z in [+0.14, +0.18]  (world -0.87..-0.83)
    //   3 Dual-Axis IGBT bricks:  z in [+0.18, +0.34]  (world -0.83..-0.67)
    //   Copper DC busbars & PCB:  z in [+0.34, +0.44]  (world -0.67..-0.57)

    // --- 1. Heavy Machined Aluminum Heatsink Baseplate & Bulkhead Mounting Flange ---
    group.add(makeBox(2.02, 1.02, 0.044, MAT.alumBright, 0, 0, 0.145)); // gasketed flange sitting behind bulkhead
    group.add(makeBox(1.92, 0.92, 0.072, MAT.alumMid,    0, 0, 0.092)); // thick thermal spreader mass

    // 38 Dense Vertical Extruded Aluminum Cooling Fins (extending into rear plenum)
    var finCount = 38;
    var finItems = [];
    for (var fi = 0; fi < finCount; fi++) {
      var fx = -0.925 + (fi / (finCount - 1)) * 1.85;
      finItems.push({ x: fx, y: 0, z: -0.19, sx: 0.015, sy: 0.90, sz: 0.48 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.alumBright, finItems));
    // Two horizontal structural air-guide tie bars across rear fin tips
    group.add(makeBox(1.90, 0.028, 0.032, MAT.alumDark, 0,  0.30, -0.415));
    group.add(makeBox(1.90, 0.028, 0.032, MAT.alumDark, 0, -0.30, -0.415));

    // Perimeter flange M6 mounting bolts (visible around heatsink flange)
    var flBolts = [];
    for (var fb = -4; fb <= 4; fb++) {
      flBolts.push({ x: fb * 0.23, y:  0.485, z: 0.12, sx: 0.026, sy: 0.022, sz: 0.026, rx: Math.PI * 0.5 });
      flBolts.push({ x: fb * 0.23, y: -0.485, z: 0.12, sx: 0.026, sy: 0.022, sz: 0.026, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.steelChrome, flBolts));

    // --- 2. Six Embedded Copper Heatpipes Spreading Thermal Load Across Baseplate ---
    for (var hp = 0; hp < 6; hp++) {
      var hy = -0.34 + hp * 0.136;
      group.add(createTube([
        [-0.86, hy, 0.165],
        [-0.42, hy + (hp % 2 === 0 ? 0.025 : -0.025), 0.172],
        [ 0.00, hy, 0.172],
        [ 0.42, hy + (hp % 2 === 0 ? -0.025 : 0.025), 0.172],
        [ 0.86, hy, 0.165]
      ], 0.016, 16, 8, MAT.copper));
    }

    // --- 3. Three Dual-Channel High-Current IGBT Power Modules (Axes 1-2, 3-4, 5-6) ---
    var igbtXs = [-0.62, 0.0, 0.62];
    var m5Bolts = [];
    var termNuts = [];
    var creepRibs = [];

    for (var mi = 0; mi < 3; mi++) {
      var mx = igbtXs[mi];
      // Nickel-plated copper thermal baseplate
      group.add(makeBox(0.56, 0.72, 0.022, MAT.copper, mx, 0, 0.195));
      // Bright ceramic DBC (Direct Bond Copper) stepped insulator rim
      group.add(makeBox(0.50, 0.64, 0.018, MAT.ceramic, mx, 0, 0.214));
      // Molded industrial resin IGBT power brick housing
      group.add(makeBox(0.46, 0.58, 0.105, MAT.icPackage, mx, 0, 0.275));
      // High-voltage creepage barrier ribs across brick face
      for (var cr = -2; cr <= 2; cr++) {
        creepRibs.push({ x: mx, y: cr * 0.11, z: 0.332, sx: 0.44, sy: 0.016, sz: 0.022 });
      }
      // 4 M5 corner hold-down socket bolts on copper baseplate
      for (var bx = -1; bx <= 1; bx += 2) {
        for (var by = -1; by <= 1; by += 2) {
          m5Bolts.push({ x: mx + bx * 0.25, y: by * 0.32, z: 0.214, sx: 0.024, sy: 0.022, sz: 0.024, rx: Math.PI * 0.5 });
        }
      }
      // 6 Heavy M6 power bus terminal posts & nuts (DC+, DC-, U1, V1, W1, U2/V2/W2)
      for (var tx = -1; tx <= 1; tx++) {
        for (var ty = -1; ty <= 1; ty += 2) {
          termNuts.push({ x: mx + tx * 0.14, y: ty * 0.18, z: 0.345, sx: 0.036, sy: 0.036, sz: 0.036, rx: Math.PI * 0.5 });
        }
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.moduleSlate, creepRibs));
    group.add(buildInstanced(GEO_HEX, MAT.steelChrome, m5Bolts));
    group.add(buildInstanced(GEO_HEX, MAT.gold, termNuts));

    // --- 4. Laminated Planar Copper DC+ / DC- Busbars & Snubber Film Capacitors ---
    // DC+ copper planar bar, dielectric insulator sheet, DC- copper planar bar
    group.add(makeBox(1.78, 0.14, 0.016, MAT.copper,    0,  0.20, 0.368));
    group.add(makeBox(1.80, 0.15, 0.008, MAT.ceramic,   0,  0.20, 0.382));
    group.add(makeBox(1.78, 0.14, 0.016, MAT.copperDark, 0, 0.20, 0.396));
    // Lower 3-phase output busbar combs
    group.add(makeBox(1.74, 0.08, 0.016, MAT.copper, 0, -0.20, 0.368));

    // 6 Blue Polypropylene DC-Link Snubber Film Capacitors mounted on busbar
    var snubbers = [];
    for (var sn = 0; sn < 6; sn++) {
      snubbers.push({ x: -0.75 + sn * 0.30, y: 0.20, z: 0.422, sx: 0.16, sy: 0.11, sz: 0.042 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.capBlue, snubbers));

    // --- 5. Front Gate-Driver Mezzanine PCB (z = +0.415) ---
    var gatePcb = new THREE.Group();
    gatePcb.add(makeBox(1.74, 0.24, 0.018, MAT.pcbTeal, 0, -0.02, 0.408));
    // 6 Isolated Gate-Drive Pulse Transformers + optocoupler banks + gold blind-mate headers
    var xfmr = [];
    var hdrs = [];
    for (var gx = 0; gx < 6; gx++) {
      var gpx = -0.75 + gx * 0.30;
      xfmr.push({ x: gpx - 0.05, y: -0.02, z: 0.430, sx: 0.068, sy: 0.082, sz: 0.032 });
      xfmr.push({ x: gpx + 0.05, y:  0.04, z: 0.426, sx: 0.042, sy: 0.032, sz: 0.022 });
      hdrs.push({ x: gpx + 0.05, y: -0.05, z: 0.432, sx: 0.072, sy: 0.056, sz: 0.026 });
    }
    gatePcb.add(buildInstanced(GEO_BOX, MAT.icPackage, xfmr));
    gatePcb.add(buildInstanced(GEO_BOX, MAT.gold, hdrs));
    group.add(gatePcb);

    // Subtle explode reveal: gate-driver PCB lifts slightly forward from IGBT bricks
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      gatePcb.position.z = 0.14 * u;
    };

    return group;
  }

  // ===========================================================================
  // 7. POWER: 3-Phase Active Rectifier, Line Choke, DC-Link Bulk Cap Bank & 24V SMPS
  //    Assembled world span: x[+0.04,+1.00], y[-1.02,-0.54], z[-0.73,+0.07]
  // ===========================================================================
  function buildPowerRectifier() {
    var group = new THREE.Group();
    group.name = 'Power_Rectifier_And_PSU';
    group.position.set(0.52, -0.78, -0.33);

    var W = 0.96;
    var H = 0.48;
    var D = 0.80;

    // --- Left/Center Sub-Unit: 3-Phase Rectifier & DC-Link Bulk Capacitor Bank (x in [-0.48, +0.12]) ---
    var rectX = -0.18;
    var rectW = 0.60;
    // Galvanized mounting base & side wall
    group.add(makeBox(rectW, 0.026, D - 0.04, MAT.galvSteel, rectX, -H * 0.5 + 0.013, 0));
    group.add(makeBox(rectW, H - 0.04, 0.024, MAT.alumMid,   rectX, 0, -D * 0.5 + 0.012));

    // Internal 3-Phase Laminated Silicon-Steel E-Core Line Choke with Thick Copper Coils (rear-left)
    group.add(makeBox(0.36, 0.24, 0.16, MAT.alumDark, rectX - 0.08, -0.05, -0.18));
    // 3 vertical wound copper coil windings around the 3 E-core legs
    for (var lc = -1; lc <= 1; lc++) {
      var lcx = rectX - 0.08 + lc * 0.11;
      group.add(makeCyl(0.048, 0.048, 0.17, 14, MAT.copper, lcx, -0.05, -0.18));
      group.add(makeCyl(0.051, 0.051, 0.020, 14, MAT.safetyAmber, lcx,  0.04, -0.18)); // insulation bobbin
      group.add(makeCyl(0.051, 0.051, 0.020, 14, MAT.safetyAmber, lcx, -0.14, -0.18));
    }

    // 6 Large Cylindrical Aluminum Electrolytic DC-Link Bulk Capacitors (2 rows x 3 cols)
    var bulkCaps = [];
    var bulkTops = [];
    var bulkStuds = [];
    for (var cx = 0; cx < 3; cx++) {
      for (var cz = 0; cz < 2; cz++) {
        var bx = rectX - 0.16 + cx * 0.16;
        var bz = 0.04 + cz * 0.17;
        bulkCaps.push({ x: bx, y: -0.02, z: bz, sx: 0.125, sy: 0.34, sz: 0.125 });
        bulkTops.push({ x: bx, y:  0.154, z: bz, sx: 0.112, sy: 0.014, sz: 0.112 });
        bulkStuds.push({ x: bx - 0.024, y: 0.168, z: bz, sx: 0.018, sy: 0.020, sz: 0.018 });
        bulkStuds.push({ x: bx + 0.024, y: 0.168, z: bz, sx: 0.018, sy: 0.020, sz: 0.018 });
      }
    }
    group.add(buildInstanced(GEO_CYL12, MAT.capBlue, bulkCaps));
    group.add(buildInstanced(GEO_CYL12, MAT.capSilver, bulkTops));
    group.add(buildInstanced(GEO_CYL8, MAT.steelChrome, bulkStuds));

    // Heavy Laminated Copper DC+ / DC- Busbars bridging across all 6 bulk capacitors
    group.add(makeBox(0.42, 0.014, 0.042, MAT.copper,     rectX, 0.176, 0.04));
    group.add(makeBox(0.42, 0.014, 0.042, MAT.copperDark, rectX, 0.176, 0.21));
    // Bridge rectifier module & pre-charge relay on right side of sub-unit
    group.add(makeBox(0.14, 0.18, 0.16, MAT.icPackage, rectX + 0.21, -0.06, -0.18));
    group.add(makeBox(0.10, 0.14, 0.12, MAT.ceramic,   rectX + 0.21,  0.10, -0.18));

    // Removable Perforated Aluminum Rectifier Hood Cover (lifts on explode to reveal choke + cap bank!)
    var rectHood = new THREE.Group();
    rectHood.add(makeBox(rectW, 0.022, D - 0.04, MAT.alumBright, rectX, H * 0.5 - 0.011, 0));
    rectHood.add(makeBox(0.022, H - 0.04, D - 0.04, MAT.alumMid, rectX - rectW * 0.5 + 0.011, 0, 0));
    rectHood.add(makeBox(0.022, H - 0.04, D - 0.04, MAT.alumMid, rectX + rectW * 0.5 - 0.011, 0, 0));
    // Top ventilation slot array
    var hoodVents = [];
    for (var hv = -4; hv <= 4; hv++) {
      hoodVents.push({ x: rectX + hv * 0.056, y: H * 0.5 + 0.002, z: 0, sx: 0.024, sy: 0.006, sz: 0.62 });
    }
    rectHood.add(buildInstanced(GEO_BOX, MAT.plinthDark, hoodVents));
    group.add(rectHood);

    // Front Faceplate of 3-Phase Rectifier: L1/L2/L3/PE High-Current Terminal Block & Status LEDs
    group.add(makeBox(rectW, H - 0.02, 0.026, MAT.moduleBody, rectX, 0, D * 0.5 - 0.013));
    group.add(makeBox(0.38, 0.14, 0.056, MAT.moduleSlate, rectX - 0.06, -0.10, D * 0.5 + 0.016)); // L1/L2/L3/PE block
    var acLugs = [];
    for (var al = 0; al < 4; al++) {
      acLugs.push({ x: rectX - 0.20 + al * 0.092, y: -0.10, z: D * 0.5 + 0.045, sx: 0.036, sy: 0.016, sz: 0.036, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.copper, acLugs));
    // DC Bus Voltage Test Jacks (Red DC+ / Slate DC-) & Status LEDs
    group.add(makeCyl(0.020, 0.020, 0.022, 10, MAT.accentCoral, rectX + 0.19,  0.04, D * 0.5 + 0.012, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.020, 0.020, 0.022, 10, MAT.plinthDark,  rectX + 0.19, -0.04, D * 0.5 + 0.012, Math.PI * 0.5, 0, 0));
    group.add(makeBox(0.028, 0.020, 0.012, MAT.ledGreen, rectX - 0.20, 0.14, D * 0.5 + 0.004));
    group.add(makeBox(0.028, 0.020, 0.012, MAT.ledAmber, rectX - 0.13, 0.14, D * 0.5 + 0.004));
    group.add(makeBox(0.028, 0.020, 0.012, MAT.ledRed,   rectX - 0.06, 0.14, D * 0.5 + 0.004));

    // --- Right Sub-Unit: 24V DC Industrial Control Power Supply (SMPS, x in [+0.16, +0.48]) ---
    var smpsX = 0.32;
    var smpsW = 0.30;
    group.add(makeBox(smpsW, H - 0.02, D - 0.08, MAT.alumBright, smpsX, 0, -0.01));
    // Finned anodized heatsink grooves along right outer side of SMPS
    var smpsFins = [];
    for (var sf = -5; sf <= 5; sf++) {
      smpsFins.push({ x: smpsX + smpsW * 0.5 + 0.012, y: 0, z: -0.01 + sf * 0.058, sx: 0.024, sy: H - 0.06, sz: 0.014 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.alumMid, smpsFins));
    // Front perforated grille, 24V green terminal block, voltage trim pot & DC-OK LED
    group.add(makeBox(smpsW - 0.04, 0.22, 0.014, MAT.moduleSlate, smpsX,  0.07, D * 0.5 - 0.042));
    group.add(makeBox(smpsW - 0.06, 0.11, 0.046, MAT.pcbGreen,    smpsX, -0.14, D * 0.5 - 0.024));
    group.add(makeCyl(0.018, 0.018, 0.016, 8, MAT.safetyAmber, smpsX - 0.06, 0.14, D * 0.5 - 0.032, Math.PI * 0.5, 0, 0));
    group.add(makeBox(0.024, 0.018, 0.010, MAT.ledGreen,       smpsX + 0.06, 0.14, D * 0.5 - 0.032));

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      rectHood.position.y = 0.20 * u;
    };

    return group;
  }

  // ===========================================================================
  // 8. BREAKER: 3-Pole Main MCCB Rotary Isolator, Main Contactor, 4 MCBs & EMI Filter
  //    Assembled world span: x[-1.00,-0.06], y[-1.02,-0.54], z[-0.73,+0.07]
  // ===========================================================================
  function buildMainBreakerPanel() {
    var group = new THREE.Group();
    group.name = 'Main_Breaker_And_Contactor';
    group.position.set(-0.53, -0.78, -0.33);

    var W = 0.94;
    var H = 0.48;
    var D = 0.80;

    // Sub-mounting galvanized steel backplate & DIN rail
    group.add(makeBox(W, H, 0.024, MAT.galvSteel, 0, 0, -D * 0.5 + 0.012));
    group.add(makeBox(W - 0.04, 0.10, 0.028, MAT.steelChrome, 0, 0, -D * 0.5 + 0.038));

    // --- 1. Left: 3-Pole Main Molded-Case Circuit Breaker (MCCB) & Rotary Shaft ---
    var mccbX = -0.27;
    group.add(makeBox(0.36, 0.44, 0.34, MAT.moduleBody,  mccbX, 0, -0.18));
    group.add(makeBox(0.32, 0.36, 0.08, MAT.moduleSlate, mccbX, 0,  0.02));
    // 3-phase copper line/load bus lugs top & bottom with clear polycarbonate terminal shields
    var mccbLugs = [];
    for (var ph = -1; ph <= 1; ph++) {
      mccbLugs.push({ x: mccbX + ph * 0.105, y:  0.22, z: -0.22, sx: 0.056, sy: 0.052, sz: 0.14 });
      mccbLugs.push({ x: mccbX + ph * 0.105, y: -0.22, z: -0.22, sx: 0.056, sy: 0.052, sz: 0.14 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.copper, mccbLugs));
    group.add(makeBox(0.35, 0.08, 0.20, MAT.polyShield, mccbX,  0.22, -0.19));
    group.add(makeBox(0.35, 0.08, 0.20, MAT.polyShield, mccbX, -0.22, -0.19));

    // Rotary actuator gearbox + square steel through-door extension shaft (extends toward front door handle!)
    group.add(makeBox(0.16, 0.16, 0.09, MAT.safetyAmber, mccbX, 0.02, 0.09));
    group.add(makeCyl(0.046, 0.052, 0.05, 12, MAT.plinthDark, mccbX, 0.02, 0.14, Math.PI * 0.5, 0, 0));
    // Square steel coupling shaft (reaches local z = +0.40 -> world z = +0.07, clear of door!)
    group.add(makeBox(0.032, 0.032, 0.28, MAT.steelChrome, mccbX, 0.02, 0.26));
    // Red manual Trip-Test button & mechanical ON/OFF indicator flag
    group.add(makeCyl(0.018, 0.018, 0.022, 10, MAT.accentCoral, mccbX + 0.10, -0.10, 0.068, Math.PI * 0.5, 0, 0));
    group.add(makeBox(0.044, 0.024, 0.012, MAT.ledGreen,        mccbX - 0.09, -0.10, 0.066));

    // --- 2. Center: Heavy 3-Phase Electromagnetic Main Contactor ---
    var contX = 0.09;
    group.add(makeBox(0.28, 0.36, 0.34, MAT.moduleSlate, contX, -0.02, -0.18));
    // Ribbed arc-chute upper housing + side auxiliary contact block
    group.add(makeBox(0.26, 0.26, 0.12, MAT.moduleBody,  contX,  0.00,  0.03));
    group.add(makeBox(0.048, 0.24, 0.26, MAT.moduleLight, contX + 0.16, -0.02, -0.10)); // side aux block
    // 3-phase copper jumper busbars linking MCCB load lugs to Contactor line terminals
    for (var jb = -1; jb <= 1; jb++) {
      var jy = 0.12 + jb * 0.04;
      group.add(createTube([
        [mccbX + jb * 0.105, -0.22, -0.20 + jb * 0.02],
        [-0.08, -0.25, -0.16 + jb * 0.02],
        [contX + jb * 0.082, -0.22, -0.18 + jb * 0.02]
      ], 0.016, 12, 8, MAT.copper));
    }
    // Contactor screw cage terminals + central blue/slate mechanical state plunger
    var contScrews = [];
    for (var cs = -1; cs <= 1; cs++) {
      contScrews.push({ x: contX + cs * 0.078, y:  0.14, z: 0.075, sx: 0.032, sy: 0.016, sz: 0.032, rx: Math.PI * 0.5 });
      contScrews.push({ x: contX + cs * 0.078, y: -0.14, z: 0.075, sx: 0.032, sy: 0.016, sz: 0.032, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.steelChrome, contScrews));
    group.add(makeBox(0.068, 0.056, 0.036, MAT.capBlue, contX, 0.00, 0.105)); // mechanical test plunger

    // --- 3. Right: 4 Modular DIN-Rail MCBs + Rear Metallic EMI Line Filter ---
    // Metallic 3-phase EMI Line Filter tucked right behind the MCBs
    group.add(makeBox(0.18, 0.40, 0.18, MAT.alumBright, 0.36, 0.0, -0.28));
    // 4 Modular Miniature Circuit Breakers (MCBs) side-by-side
    var mcbToggles = [];
    var mcbScrews = [];
    for (var mb = 0; mb < 4; mb++) {
      var mbx = 0.275 + mb * 0.054;
      group.add(makeBox(0.048, 0.34, 0.24, MAT.moduleLight, mbx, 0, -0.05));
      group.add(makeBox(0.044, 0.14, 0.07, MAT.moduleBody,  mbx, 0,  0.09));
      mcbToggles.push({
        x: mbx, y: 0.02, z: 0.142,
        sx: 0.032, sy: 0.058, sz: 0.048,
        rx: mb < 3 ? -0.35 : 0.35 // 3 ON, 1 spare tripped/OFF for realistic visual detail
      });
      mcbScrews.push({ x: mbx, y:  0.13, z: 0.072, sx: 0.022, sy: 0.012, sz: 0.022, rx: Math.PI * 0.5 });
      mcbScrews.push({ x: mbx, y: -0.13, z: 0.072, sx: 0.022, sy: 0.012, sz: 0.022, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.accentTeal, mcbToggles));
    group.add(buildInstanced(GEO_CYL8, MAT.steelChrome, mcbScrews));
    // Top copper comb busbar bridging the 4 MCBs
    group.add(makeBox(0.22, 0.024, 0.028, MAT.copper, 0.356, 0.18, -0.01));

    return group;
  }

  // ===========================================================================
  // 9. REGEN: Dynamic Braking / Regenerative Resistor Bank (Lower-Rear Plenum)
  //    Assembled world span: x[-0.94,+0.94], y[-1.40,-0.64], z[-1.43,-0.87]
  // ===========================================================================
  function buildRegenResistorBank() {
    var group = new THREE.Group();
    group.name = 'Regenerative_Braking_Resistors';
    group.position.set(0, -1.02, -1.15);

    var W = 1.88;
    var H = 0.76;
    var D = 0.56;

    // --- Perforated Stainless Steel Heat-Dissipation Cage Frame ---
    group.add(makeBox(W, 0.028, D, MAT.galvSteel, 0,  H * 0.5 - 0.014, 0));
    group.add(makeBox(W, 0.028, D, MAT.galvSteel, 0, -H * 0.5 + 0.014, 0));
    group.add(makeBox(0.028, H, D, MAT.galvSteel, -W * 0.5 + 0.014, 0, 0));
    group.add(makeBox(0.028, H, D, MAT.galvSteel,  W * 0.5 - 0.014, 0, 0));
    // Front mounting flanges with slots facing bulkhead
    group.add(makeBox(W, H - 0.04, 0.020, MAT.alumMid, 0, 0, D * 0.5 - 0.010));

    // Removable Rear Louvered Protective Guard Grille (slides backward on explode to expose resistors!)
    var rearGuard = new THREE.Group();
    rearGuard.add(makeBox(W, 0.034, 0.022, MAT.alumDark, 0,  H * 0.5 - 0.018, -D * 0.5 + 0.011));
    rearGuard.add(makeBox(W, 0.034, 0.022, MAT.alumDark, 0, -H * 0.5 + 0.018, -D * 0.5 + 0.011));
    rearGuard.add(makeBox(0.034, H, 0.022, MAT.alumDark, -W * 0.5 + 0.018, 0, -D * 0.5 + 0.011));
    rearGuard.add(makeBox(0.034, H, 0.022, MAT.alumDark,  W * 0.5 - 0.018, 0, -D * 0.5 + 0.011));
    var guardSlats = [];
    for (var gs = 0; gs < 12; gs++) {
      guardSlats.push({
        x: 0,
        y: -0.30 + gs * 0.055,
        z: -D * 0.5 + 0.012,
        sx: W - 0.08,
        sy: 0.018,
        sz: 0.018,
        rx: 0.38
      });
    }
    rearGuard.add(buildInstanced(GEO_BOX, MAT.galvSteel, guardSlats));
    group.add(rearGuard);

    // --- 4 Heavy Extruded Aluminum-Housed Wirewound Braking Resistors (2 rows x 2 depth / 4 stacked tiers) ---
    var resYs = [-0.24, -0.08, 0.08, 0.24];
    var resFins = [];
    var standoffs = [];
    var endCaps = [];
    var coilRibs = [];

    for (var ri = 0; ri < 4; ri++) {
      var ry = resYs[ri];
      var rz = (ri % 2 === 0) ? -0.05 : 0.04;
      var bodyW = 1.46;

      // Extruded ribbed aluminum resistor housing core
      group.add(makeBox(bodyW, 0.095, 0.145, MAT.alumBright, -0.05, ry, rz));
      // Longitudinal cooling fins along top, bottom & rear of each resistor
      for (var fz = -2; fz <= 2; fz++) {
        resFins.push({ x: -0.05, y: ry + 0.056, z: rz + fz * 0.028, sx: bodyW - 0.04, sy: 0.022, sz: 0.010 });
        resFins.push({ x: -0.05, y: ry - 0.056, z: rz + fz * 0.028, sx: bodyW - 0.04, sy: 0.022, sz: 0.010 });
      }
      // Visible corrugated nichrome/steel resistive element strip peeking through central rear window
      for (var cr = -12; cr <= 12; cr++) {
        coilRibs.push({ x: -0.05 + cr * 0.052, y: ry, z: rz - 0.078, sx: 0.018, sy: 0.068, sz: 0.014 });
      }
      // White glazed ceramic end-seals & ceramic standoff insulator bushings
      endCaps.push({ x: -0.05 - bodyW * 0.5 - 0.022, y: ry, z: rz, sx: 0.044, sy: 0.088, sz: 0.132 });
      endCaps.push({ x: -0.05 + bodyW * 0.5 + 0.022, y: ry, z: rz, sx: 0.044, sy: 0.088, sz: 0.132 });
      standoffs.push({ x: -0.68, y: ry, z: rz + 0.11, sx: 0.052, sy: 0.095, sz: 0.052, rx: Math.PI * 0.5 });
      standoffs.push({ x:  0.58, y: ry, z: rz + 0.11, sx: 0.052, sy: 0.095, sz: 0.052, rx: Math.PI * 0.5 });

      // High-temperature braided fiberglass insulated lead wires curving to side ceramic terminal block
      group.add(createTube([
        [0.70, ry, rz],
        [0.79, ry, rz - 0.02],
        [0.84, ry * 0.55, 0.08]
      ], 0.013, 12, 8, ri % 2 === 0 ? MAT.accentOrange : MAT.ceramic));
    }
    group.add(buildInstanced(GEO_BOX, MAT.alumMid, resFins));
    group.add(buildInstanced(GEO_BOX, MAT.copperDark, coilRibs));
    group.add(buildInstanced(GEO_BOX, MAT.ceramic, endCaps));
    group.add(buildInstanced(GEO_CYL12, MAT.ceramic, standoffs));

    // Side High-Temp Glazed Ceramic Terminal Block + Copper Jumpers + Bi-Metallic Thermal Cutoff Switch
    group.add(makeBox(0.11, 0.44, 0.16, MAT.ceramic, 0.84, 0, 0.08));
    var tBolts = [];
    for (var tb = 0; tb < 4; tb++) {
      tBolts.push({ x: 0.84, y: -0.15 + tb * 0.10, z: -0.01, sx: 0.030, sy: 0.026, sz: 0.030, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.copper, tBolts));
    // Round thermal overload thermostat (Klixon) clipped onto upper-middle resistor
    group.add(makeCyl(0.042, 0.042, 0.038, 12, MAT.accentCoral, 0.0, 0.08, -0.06, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.026, 0.026, 0.046, 10, MAT.steelChrome, 0.0, 0.08, -0.06, Math.PI * 0.5, 0, 0));

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      rearGuard.position.z = -0.26 * u;
    };

    return group;
  }

  // ===========================================================================
  // 10A. FAN PART 1: Upper-Rear Air-to-Air Heat Exchanger & Triple Axial Fan Bank
  //      Assembled world span: x[-0.98,+0.98], y[+0.60,+1.46], z[-1.46,-0.86]
  // ===========================================================================
  function buildRearHeatExchangerFan() {
    var group = new THREE.Group();
    group.name = 'Heat_Exchanger_And_Rear_Fan_Bank';
    group.position.set(0, 1.03, -1.16);

    var W = 1.96;
    var H = 0.86;

    // --- Front Half: Cross-Flow Aluminum Plate-Fin Heat Exchanger Core (z in [-0.02, +0.29]) ---
    var hxCore = new THREE.Group();
    // Perimeter manifold frame + EPDM sealing gasket facing bulkhead
    hxCore.add(makeBox(W, 0.042, 0.28, MAT.alumDark, 0,  H * 0.5 - 0.021, 0.14));
    hxCore.add(makeBox(W, 0.042, 0.28, MAT.alumDark, 0, -H * 0.5 + 0.021, 0.14));
    hxCore.add(makeBox(0.046, H, 0.28, MAT.alumDark, -W * 0.5 + 0.023, 0, 0.14));
    hxCore.add(makeBox(0.046, H, 0.28, MAT.alumDark,  W * 0.5 - 0.023, 0, 0.14));
    hxCore.add(makeBox(W + 0.02, H + 0.02, 0.016, MAT.gasket, 0, 0, 0.286));

    // 34 Thin Stacked Horizontal Corrugated Aluminum Heat-Exchange Plates
    var plateItems = [];
    for (var pl = 0; pl < 34; pl++) {
      var py = -0.375 + (pl / 33) * 0.75;
      plateItems.push({ x: 0, y: py, z: 0.14, sx: W - 0.10, sy: 0.008, sz: 0.25 });
    }
    hxCore.add(buildInstanced(GEO_BOX, MAT.alumBright, plateItems));

    // 8 Vertical Copper Thermal Transfer Pipes piercing through all 34 heat-exchanger plates
    var copperPipes = [];
    for (var cp = 0; cp < 8; cp++) {
      var cpx = -0.78 + (cp / 7) * 1.56;
      copperPipes.push({ x: cpx, y: 0, z: 0.14, sx: 0.036, sy: H - 0.06, sz: 0.036 });
      // Top & bottom copper return U-bends peeking on outer manifolds
      hxCore.add(makeCyl(0.022, 0.022, 0.038, 8, MAT.copperDark, cpx,  H * 0.5 + 0.006, 0.14));
      hxCore.add(makeCyl(0.022, 0.022, 0.038, 8, MAT.copperDark, cpx, -H * 0.5 - 0.006, 0.14));
    }
    hxCore.add(buildInstanced(GEO_CYL12, MAT.copper, copperPipes));
    group.add(hxCore);

    // --- Rear Half: Triple Industrial Axial Exhaust Fan Cassette (z in [-0.29, -0.04]) ---
    // Separates backward slightly on explode so the plate-fin heat exchanger core shines!
    var fanCassette = new THREE.Group();
    var fanXs = [-0.60, 0.0, 0.60];
    var fanSize = 0.56;

    // Sheet-metal mounting plenum plate with 3 circular venturi cutouts
    var shroudGeo = createPanelWithHoles(W, H, 0.032, 0.014, [
      { circle: true, cx: fanXs[0], cy: 0, radius: fanSize * 0.44 },
      { circle: true, cx: fanXs[1], cy: 0, radius: fanSize * 0.44 },
      { circle: true, cx: fanXs[2], cy: 0, radius: fanSize * 0.44 }
    ], 14);
    var shroud = enableShadows(new THREE.Mesh(shroudGeo, MAT.cabFrame));
    shroud.position.set(0, 0, -0.06);
    fanCassette.add(shroud);

    // 3 Complete High-Static-Pressure Axial Fans with spinning rotors + chrome wire guards
    var rotors = [];
    for (var fi = 0; fi < 3; fi++) {
      var fanObj = createAxialFan(fanSize, 0.16, 7, 4, false);
      fanObj.group.position.set(fanXs[fi], 0, -0.16);
      fanCassette.add(fanObj.group);
      rotors.push(fanObj.rotor);
    }

    // Top-right fan-power junction box + status sensor conduit
    fanCassette.add(makeBox(0.22, 0.10, 0.10, MAT.moduleSlate, 0.80, 0.36, -0.14));
    fanCassette.add(makeBox(0.024, 0.024, 0.014, MAT.ledGreen, 0.80, 0.36, -0.194));
    group.add(fanCassette);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      fanCassette.position.z = -0.34 * u;
      for (var i = 0; i < rotors.length; i++) {
        rotors[i].rotation.z = u * Math.PI * 1.45 * (i % 2 === 0 ? 1 : -1);
      }
    };

    return group;
  }

  // ===========================================================================
  // 10B. FAN PART 2: Top-Bay Internal Circulation Blower Tray (above CPU/Safety/IO)
  //      Assembled world span: x[-0.96,+0.96], y[+1.30,+1.48], z[-0.70,+0.06]
  // ===========================================================================
  function buildTopCirculationFanTray() {
    var group = new THREE.Group();
    group.name = 'Internal_Top_Circulation_Fan_Tray';
    group.position.set(0, 1.39, -0.32);

    var W = 1.92;
    var H = 0.16;
    var D = 0.74;

    // Slim anodized pull-out drawer tray with 2 circular airflow cutouts
    var trayPlateGeo = createPanelWithHoles(W, D, 0.024, 0.012, [
      { circle: true, cx: -0.46, cy: 0, radius: 0.25 },
      { circle: true, cx:  0.46, cy: 0, radius: 0.25 }
    ], 14);
    var trayPlate = enableShadows(new THREE.Mesh(trayPlateGeo, MAT.alumMid));
    trayPlate.rotation.x = Math.PI * 0.5;
    trayPlate.position.y = -0.02;
    group.add(trayPlate);

    // Tray perimeter frame rails + front pull bezel + knurled thumbscrews
    group.add(makeBox(W, H, 0.026, MAT.alumBright, 0, 0,  D * 0.5 - 0.013)); // front bezel
    group.add(makeBox(W, H, 0.024, MAT.alumMid,    0, 0, -D * 0.5 + 0.012)); // rear wall
    group.add(makeBox(0.024, H, D, MAT.alumMid, -W * 0.5 + 0.012, 0, 0));
    group.add(makeBox(0.024, H, D, MAT.alumMid,  W * 0.5 - 0.012, 0, 0));
    // Front pull handle + dual thumbscrews + airflow status LED
    group.add(makeBox(0.32, 0.024, 0.036, MAT.moduleSlate, 0, 0, D * 0.5 + 0.016));
    group.add(makeCyl(0.022, 0.022, 0.028, 10, MAT.steelChrome, -0.84, 0, D * 0.5 + 0.012, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.022, 0.022, 0.028, 10, MAT.steelChrome,  0.84, 0, D * 0.5 + 0.012, Math.PI * 0.5, 0, 0));
    group.add(makeBox(0.028, 0.020, 0.010, MAT.ledGreen, 0.56, 0, D * 0.5 + 0.005));

    // 2 Horizontal Low-Profile Circulation Axial Fans blowing downward onto CPU/Safety/IO
    var trayRotors = [];
    var fanXs = [-0.46, 0.46];
    for (var tf = 0; tf < 2; tf++) {
      var f = createAxialFan(0.56, 0.11, 7, 3, true);
      f.group.position.set(fanXs[tf], 0.01, 0);
      group.add(f.group);
      trayRotors.push(f.rotor);
    }

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      trayRotors[0].rotation.y =  u * Math.PI * 1.4;
      trayRotors[1].rotation.y = -u * Math.PI * 1.4;
    };

    return group;
  }

  // ===========================================================================
  // 11. CABLE: Robot Connection Bulkhead, Heavy Circular & Rectangular Aviation
  //            Plugs, Gold Pin Inserts & Sweeping Umbilical Cable Harnesses
  //     Assembled world anchor: (0, -1.28, +0.08) in lower-front interface bay
  // ===========================================================================
  function buildRobotCables() {
    var group = new THREE.Group();
    group.name = 'Robot_Connection_Cables_And_Aviation_Plugs';
    group.position.set(0, -1.28, 0.08);

    // --- 1. Machined Anodized Bulkhead Connector Plate + Sealing Gasket + 8 Flange Bolts ---
    group.add(makeBox(1.88, 0.32, 0.044, MAT.alumDark,   0, 0, -0.005)); // recessed carrier body
    group.add(makeBox(1.98, 0.38, 0.020, MAT.alumBright, 0, 0,  0.052)); // outer flange rim sitting flush on apron
    group.add(makeBox(1.96, 0.36, 0.010, MAT.gasket,     0, 0,  0.040)); // neoprene perimeter seal

    var plateBolts = [];
    for (var pb = 0; pb < 4; pb++) {
      var bx = -0.88 + pb * 0.586;
      plateBolts.push({ x: bx, y:  0.155, z: 0.068, sx: 0.026, sy: 0.016, sz: 0.026, rx: Math.PI * 0.5 });
      plateBolts.push({ x: bx, y: -0.155, z: 0.068, sx: 0.026, sy: 0.016, sz: 0.026, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.steelChrome, plateBolts));
    // External brass earth-bonding stud on far-left of plate
    group.add(makeCyl(0.020, 0.020, 0.045, 10, MAT.gold, -0.92, 0, 0.078, Math.PI * 0.5, 0, 0));

    // --- 2. Fixed Bulkhead Receptacles with Gleaming Gold Multi-Pin Inserts ---
    // (Revealed cleanly when the mating aviation plugs pull forward via onExplode!)
    var circSpecs = [
      { x: -0.70, y: 0.00, r: 0.064, pins: 7,  label: 'TeachPendant' },
      { x: -0.34, y: 0.00, r: 0.095, pins: 12, label: 'MotorPower1' },
      { x:  0.04, y: 0.00, r: 0.095, pins: 12, label: 'MotorPower2' },
      { x:  0.40, y: 0.00, r: 0.080, pins: 16, label: 'EncoderBrake' }
    ];

    var goldPins = [];
    for (var ci = 0; ci < circSpecs.length; ci++) {
      var cs = circSpecs[ci];
      // Square 4-bolt bulkhead receptacle flange + cylindrical bayonet barrel
      group.add(makeBox(cs.r * 2.35, cs.r * 2.35, 0.022, MAT.alumMid, cs.x, cs.y, 0.072));
      group.add(makeCyl(cs.r, cs.r * 1.04, 0.075, 16, MAT.alumDark, cs.x, cs.y, 0.112, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(cs.r * 0.78, cs.r * 0.78, 0.026, 14, MAT.plinthDark, cs.x, cs.y, 0.138, Math.PI * 0.5, 0, 0));
      // Gold multi-pin contact array protruding inside the receptacle cavity
      goldPins.push({ x: cs.x, y: cs.y, z: 0.158, sx: 0.012, sy: 0.036, sz: 0.012, rx: Math.PI * 0.5 });
      var ringPins = cs.pins - 1;
      for (var kp = 0; kp < ringPins; kp++) {
        var ang = (kp / ringPins) * Math.PI * 2;
        var pr = cs.r * 0.48;
        goldPins.push({
          x: cs.x + Math.cos(ang) * pr,
          y: cs.y + Math.sin(ang) * pr,
          z: 0.158,
          sx: 0.011,
          sy: 0.034,
          sz: 0.011,
          rx: Math.PI * 0.5
        });
      }
    }
    // Rightmost Rectangular Heavy-Duty Multipole Receptacle (Main AC / Field I/O Harting-style base)
    var rectX = 0.75;
    group.add(makeBox(0.24, 0.17, 0.076, MAT.alumMid, rectX, 0, 0.10));
    group.add(makeBox(0.18, 0.11, 0.044, MAT.ceramic, rectX, 0, 0.128));
    for (var rxp = -2; rxp <= 2; rxp++) {
      goldPins.push({ x: rectX + rxp * 0.032, y:  0.024, z: 0.158, sx: 0.012, sy: 0.034, sz: 0.012, rx: Math.PI * 0.5 });
      goldPins.push({ x: rectX + rxp * 0.032, y: -0.024, z: 0.158, sx: 0.012, sy: 0.034, sz: 0.012, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_CYL8, MAT.gold, goldPins));

    // --- 3. Rear-Side Internal Shielded Wire Pigtails & Snap-On EMC Ferrite Cores ---
    var rearMats = [MAT.cableGrey, MAT.accentOrange, MAT.accentOrange, MAT.accentTeal, MAT.cableDark];
    var rearXs = [-0.70, -0.34, 0.04, 0.40, 0.75];
    for (var rp = 0; rp < 5; rp++) {
      var rx0 = rearXs[rp];
      group.add(createTube([
        [rx0, 0.0, -0.02],
        [rx0 * 0.94, 0.02, -0.22],
        [rx0 * 0.88, 0.07, -0.44]
      ], rp === 1 || rp === 2 ? 0.032 : 0.024, 14, 8, rearMats[rp]));
      // Snap-on cylindrical EMC ferrite suppression core
      group.add(makeCyl(0.042, 0.042, 0.085, 12, MAT.icPackage, rx0 * 0.94, 0.02, -0.22, Math.PI * 0.5, 0, 0));
    }

    // --- 4. Detachable External Aviation Plugs + Sweeping Umbilical Cables (pull forward on explode!) ---
    var harness = new THREE.Group();
    var knurlRibs = [];

    for (var pi = 0; pi < circSpecs.length; pi++) {
      var ps = circSpecs[pi];
      // Knurled machined aluminum bayonet coupling nut
      harness.add(makeCyl(ps.r * 1.12, ps.r * 1.12, 0.088, 16, MAT.alumBright, ps.x, ps.y, 0.168, Math.PI * 0.5, 0, 0));
      // Accent anodized locking color ring
      var ringMat = pi === 0 ? MAT.alumDark : (pi < 3 ? MAT.accentOrange : MAT.accentTeal);
      harness.add(makeCyl(ps.r * 1.15, ps.r * 1.15, 0.020, 16, ringMat, ps.x, ps.y, 0.198, Math.PI * 0.5, 0, 0));
      // Rear plug body shell + stepped rubber strain-relief boot + stainless gland nut
      harness.add(makeCyl(ps.r * 0.92, ps.r * 0.84, 0.092, 14, MAT.alumMid, ps.x, ps.y, 0.252, Math.PI * 0.5, 0, 0));
      harness.add(makeCyl(ps.r * 0.68, ps.r * 0.50, 0.086, 12, MAT.gasket,  ps.x, ps.y, 0.332, Math.PI * 0.5, 0, 0));

      // Radial knurling grip flutes around coupling nut (InstancedMesh!)
      var numFlutes = 16;
      for (var kf = 0; kf < numFlutes; kf++) {
        var fa = (kf / numFlutes) * Math.PI * 2;
        var kr = ps.r * 1.12;
        knurlRibs.push({
          x: ps.x + Math.cos(fa) * kr,
          y: ps.y + Math.sin(fa) * kr,
          z: 0.165,
          sx: 0.011,
          sy: 0.011,
          sz: 0.072,
          rz: fa
        });
      }
    }
    harness.add(buildInstanced(GEO_BOX, MAT.alumDark, knurlRibs));

    // Rectangular Heavy-Duty Industrial Multipole Hood + Stainless Locking Bail Latch
    harness.add(makeBox(0.24, 0.17, 0.13, MAT.alumBright, rectX, 0, 0.20));
    harness.add(makeBox(0.26, 0.022, 0.09, MAT.steelChrome, rectX,  0.095, 0.17)); // top bail latch
    harness.add(makeBox(0.26, 0.022, 0.09, MAT.steelChrome, rectX, -0.095, 0.17)); // bottom bail latch
    harness.add(makeCyl(0.056, 0.044, 0.088, 12, MAT.gasket, rectX, 0, 0.305, Math.PI * 0.5, 0, 0));

    // 5 Sweeping 3D Curved Robot Umbilical Cables (strictly inside assembled 4x4x4 envelope!)
    // Local y down to -0.36 (world -1.64), local z out to +0.94 (world +1.02), local x in [-0.94, +1.22]
    var cableDefs = [
      // 1. Teach Pendant / Hand-Controller Cable (sweeps gently left-forward)
      {
        r: 0.026, mat: MAT.cableGrey,
        pts: [[-0.70, 0.00, 0.36], [-0.74, -0.08, 0.58], [-0.86, -0.22, 0.74], [-0.94, -0.28, 0.88]]
      },
      // 2. Heavy Servo Motor Power Umbilical #1 (Axes J1-J3, IEC high-voltage orange-ochre)
      {
        r: 0.044, mat: MAT.accentOrange,
        pts: [[-0.34, 0.00, 0.36], [-0.26, -0.10, 0.62], [-0.04, -0.24, 0.80], [0.28, -0.30, 0.90]]
      },
      // 3. Heavy Servo Motor Power Umbilical #2 (Axes J4-J6, IEC high-voltage orange-ochre)
      {
        r: 0.044, mat: MAT.accentOrange,
        pts: [[0.04, 0.00, 0.36], [0.12, -0.10, 0.62], [0.32, -0.23, 0.80], [0.62, -0.29, 0.89]]
      },
      // 4. Shielded Absolute Encoder & Brake Feedback Umbilical (slate-teal)
      {
        r: 0.034, mat: MAT.accentTeal,
        pts: [[0.40, 0.00, 0.36], [0.48, -0.09, 0.60], [0.68, -0.21, 0.78], [0.94, -0.27, 0.86]]
      },
      // 5. Heavy 3-Phase AC Supply / External Fieldbus Trunk Cable (slate-dark)
      {
        r: 0.038, mat: MAT.cableDark,
        pts: [[0.75, 0.00, 0.34], [0.88, -0.08, 0.54], [1.06, -0.20, 0.70], [1.20, -0.28, 0.82]]
      }
    ];

    for (var cd = 0; cd < cableDefs.length; cd++) {
      var def = cableDefs[cd];
      harness.add(createTube(def.pts, def.r, 26, 10, def.mat));

      // Finished machined aluminum flying-end connector barrel on each cable tip
      var pLast = def.pts[def.pts.length - 1];
      var pPrev = def.pts[def.pts.length - 2];
      var dir = new THREE.Vector3(pLast[0] - pPrev[0], pLast[1] - pPrev[1], pLast[2] - pPrev[2]).normalize();
      var tipGroup = new THREE.Group();
      tipGroup.position.set(pLast[0], pLast[1], pLast[2]);
      tipGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      tipGroup.add(makeCyl(def.r * 1.38, def.r * 1.25, 0.09, 12, MAT.alumBright, 0, 0.02, 0));
      tipGroup.add(makeCyl(def.r * 1.10, def.r * 1.10, 0.03, 12, MAT.gold,       0, 0.075, 0));
      harness.add(tipGroup);
    }

    // Machined aluminum twin-umbilical strain-relief clamp saddle bundling the 2 orange motor cables
    harness.add(makeBox(0.46, 0.052, 0.068, MAT.alumDark, 0.14, -0.235, 0.80));
    harness.add(makeCyl(0.018, 0.018, 0.066, 8, MAT.steelChrome, -0.06, -0.235, 0.80));
    harness.add(makeCyl(0.018, 0.018, 0.066, 8, MAT.steelChrome,  0.34, -0.235, 0.80));

    group.add(harness);

    // Explode hook: detach external aviation plugs + cable harness forward from gold pin receptacles!
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      harness.position.z = 0.28 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Robot Controller Components
  // Allowed IDs ONLY (all 11 present, zero extras):
  //   'enclosure', 'cpu', 'drive', 'power', 'igbt', 'safety',
  //   'io', 'regen', 'fan', 'breaker', 'cable'
  // ===========================================================================
  var parts = [];

  // 1. Enclosure (Main Cabinet Chassis + Half-Open Hinged Front Door)
  parts.push({
    id: 'enclosure',
    obj: buildCabinetChassis(),
    ex: [0, 0, -0.15]
  });
  parts.push({
    id: 'enclosure',
    obj: buildFrontDoor(),
    ex: [-1.48, 0, 0.62]
  });

  // 2. Main Controller Card Cage & CPU/DSP Board Stack
  parts.push({
    id: 'cpu',
    obj: buildCpuController(),
    ex: [-0.95, 0.72, 1.35]
  });

  // 3. Dual-Channel Safety Control Board
  parts.push({
    id: 'safety',
    obj: buildSafetyBoard(),
    ex: [0.05, 0.92, 1.50]
  });

  // 4. Modular Fieldbus Coupler & DIN-Rail I/O Slices
  parts.push({
    id: 'io',
    obj: buildIoBusModule(),
    ex: [1.00, 0.72, 1.35]
  });

  // 5. Six Modular Servo Drives in One Horizontal Row (Axes J1..J6)
  var driveZOffsets = [-0.06, 0.01, 0.08, 0.08, 0.01, -0.06];
  for (var axis = 0; axis < 6; axis++) {
    parts.push({
      id: 'drive',
      obj: buildServoDrive(axis),
      ex: [-0.90 + axis * 0.36, 0.04, 1.65 + driveZOffsets[axis]]
    });
  }

  // 6. 6-Axis IGBT Power Module & Rear Extruded Finned Heatsink
  parts.push({
    id: 'igbt',
    obj: buildIgbtPowerStage(),
    ex: [0, 0.05, -1.65]
  });

  // 7. 3-Phase Active Rectifier, Line Choke, DC-Link Bulk Capacitors & 24V SMPS
  parts.push({
    id: 'power',
    obj: buildPowerRectifier(),
    ex: [0.95, -0.68, 1.30]
  });

  // 8. Main 3-Pole MCCB Isolator, Main Contactor, 4 MCBs & EMI Filter
  parts.push({
    id: 'breaker',
    obj: buildMainBreakerPanel(),
    ex: [-0.95, -0.68, 1.30]
  });

  // 9. Dynamic Braking / Regenerative Resistor Bank
  parts.push({
    id: 'regen',
    obj: buildRegenResistorBank(),
    ex: [0, -0.78, -1.70]
  });

  // 10. Cooling Fan & Heat Exchanger System (Upper-Rear HX+Fans & Top Circulation Tray)
  parts.push({
    id: 'fan',
    obj: buildRearHeatExchangerFan(),
    ex: [0, 0.85, -1.75]
  });
  parts.push({
    id: 'fan',
    obj: buildTopCirculationFanTray(),
    ex: [0, 1.15, 0.55]
  });

  // 11. Robot Connection Bulkhead, Aviation Plugs & Sweeping Umbilical Cables
  parts.push({
    id: 'cable',
    obj: buildRobotCables(),
    ex: [0.10, -0.78, 1.95]
  });

  return parts;
};
