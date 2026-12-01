window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// RV Reducer (2-Stage Planetary + Cycloidal Pinwheel) - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.rvred = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to minimize allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _qA = new THREE.Quaternion();
  var _qB = new THREE.Quaternion();
  var _axisX = new THREE.Vector3(1, 0, 0);
  var _axisZ = new THREE.Vector3(0, 0, 1);

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Generic industrial engineering metallurgy legible on dark & light themes
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Housing & machined steel casing
    housingBody: stdMat(0x8e9ba8, 0.34, 0.78),
    housingMachined: stdMat(0xaebbc8, 0.23, 0.83),
    housingRecess: stdMat(0x6d7987, 0.42, 0.70),

    // Stage 1 spur gears & input shaft (case-hardened alloy steel)
    gearTooth: stdMat(0xbcc4cc, 0.22, 0.85),
    gearWeb: stdMat(0x8995a3, 0.38, 0.74),
    shaftGround: stdMat(0xc8cfd7, 0.18, 0.88),
    shaftSatin: stdMat(0x84909e, 0.34, 0.78),
    keyBrass: stdMat(0xd0a85b, 0.26, 0.82),

    // Dual-eccentric crankshafts
    crankCam: stdMat(0xd0d7df, 0.16, 0.89),
    crankBody: stdMat(0x808e9c, 0.34, 0.78),
    crankSpline: stdMat(0xa6b2be, 0.26, 0.82),

    // Two 180-degree phased cycloidal discs (subtle cool vs warm tool steel)
    cycloA: stdMat(0x8fa9c4, 0.25, 0.81),
    cycloATooth: stdMat(0xb4c6d9, 0.19, 0.86),
    cycloB: stdMat(0xb8ae9f, 0.25, 0.81),
    cycloBTooth: stdMat(0xd4ccc0, 0.19, 0.86),

    // Needle pins (mirror-lapped bearing chrome steel)
    pinChrome: stdMat(0xdce3ea, 0.13, 0.91),
    pinEnd: stdMat(0x9ca8b5, 0.28, 0.82),

    // Planetary carrier, columns & output flange
    carrierBody: stdMat(0x9ca9b6, 0.30, 0.77),
    carrierFace: stdMat(0xbecad6, 0.21, 0.83),
    carrierDark: stdMat(0x687482, 0.40, 0.72),
    boltSteel: stdMat(0x606c7a, 0.36, 0.78),
    dowelBronze: stdMat(0xc99254, 0.28, 0.82),

    // Main angular-contact bearings & crank bearings
    bearingRace: stdMat(0xc2cbd4, 0.19, 0.86),
    bearingBall: stdMat(0xe3e9ef, 0.10, 0.92),
    bearingCage: stdMat(0xd1a554, 0.28, 0.80),
    needleCage: stdMat(0xc98f52, 0.30, 0.79),

    // Elastomer oil seals (FKM terracotta-rust lip, zinc shell, stainless spring)
    sealElastomer: stdMat(0xb6654e, 0.60, 0.06),
    sealShell: stdMat(0x9ba7b4, 0.30, 0.80),
    sealSpring: stdMat(0xd8dfe6, 0.20, 0.88),

    // Housing oil plugs & copper crush washers
    plugBrass: stdMat(0xd6aa55, 0.26, 0.84),
    washerCopper: stdMat(0xd07e4d, 0.30, 0.82)
  };

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (coaxial along X; assembled ~1.98 x 3.48 x 3.48)
  // ---------------------------------------------------------------------------
  var TWO_PI = Math.PI * 2;
  var CRANK_ANGLES = [0, TWO_PI / 3, (2 * TWO_PI) / 3];               // 0, 120, 240 deg
  var COL_ANGLES = [Math.PI / 3, Math.PI, (5 * Math.PI) / 3];         // 60, 180, 300 deg

  // Outer housing & main bearing envelope
  var HOUSING_FLANGE_R = 1.74;
  var HOUSING_BODY_R = 1.54;
  var MB_OUT_R = 1.38;
  var MB_IN_R = 1.14;
  var MB_PITCH_R = 1.26;
  var MB_BALL_R = 0.055;
  var MB_BALL_COUNT = 34;

  // Stage 2 cycloidal pinwheel parameters (exact conjugate meshing)
  var PIN_COUNT = 24;
  var PIN_CIRCLE_R = 1.26;
  var PIN_R = 0.078;
  var CYCLO_ECC = 0.038;
  var CYCLO_CLEAR = 0.004;

  // Stage 1 planetary spur gear parameters (exact meshing with 3 symmetric cranks)
  var CRANK_R = 0.65;
  var SUN_TEETH = 15;
  var PLANET_TEETH = 24;
  var GEAR_MOD = (2 * CRANK_R) / (SUN_TEETH + PLANET_TEETH); // 0.033333...

  // Crankshaft & crank bearing radii
  var CRANK_JOURNAL_R = 0.124;
  var CRANK_CAM_R = 0.172;
  var NEEDLE_R = 0.020;
  var NEEDLE_PITCH_R = 0.194;
  var CYCLO_CRANK_BORE_R = 0.218;
  var CYCLO_CENTER_BORE_R = 0.300;
  var TAPER_OUT_R = 0.260;
  var TAPER_IN_R = 0.126;

  // Axial coordinates (assembled state, centered near X = 0)
  var X_HOUSING_REAR = -0.48;
  var X_HOUSING_FRONT = 0.55;
  var X_PIN_HALF = 0.22;
  var X_CYCLO_A0 = -0.20;
  var X_CYCLO_A1 = -0.02;
  var X_CYCLO_B0 = 0.02;
  var X_CYCLO_B1 = 0.20;
  var X_MB_REAR0 = -0.44;
  var X_MB_REAR1 = -0.26;
  var X_MB_FRONT0 = 0.26;
  var X_MB_FRONT1 = 0.44;
  var X_PLANET0 = -0.72;
  var X_PLANET1 = -0.52;

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 core ONLY)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required in Three.js r128
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      _pos.set(it.x || 0, it.y || 0, it.z || 0);
      if (it.qx !== undefined) {
        _quat.set(it.qx, it.qy, it.qz, it.qw);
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

  // Revolved profile around X axis from [[x, r], ...] ordered CCW in (r, x):
  // outer wall increasing x, +x face decreasing r, inner wall decreasing x, -x face increasing r
  function createTurnedX(ptsXR, segments) {
    var v2 = [];
    for (var i = 0; i < ptsXR.length; i++) {
      v2.push(new THREE.Vector2(Math.max(0, ptsXR[i][1]), ptsXR[i][0]));
    }
    var geo = new THREE.LatheGeometry(v2, segments || 48);
    geo.rotateZ(-Math.PI * 0.5); // +Y -> +X
    geo.computeVertexNormals();
    return geo;
  }

  // Extrude 2D shape in (sx, sy) = (-z, y) along +X spanning exact [x0, x1]
  function createExtrudedX(shape, x0, x1, opts) {
    opts = opts || {};
    var bevelEnabled = Boolean(opts.bevelEnabled && opts.bevelSize > 0 && opts.bevelThickness > 0);
    var bt = bevelEnabled ? opts.bevelThickness : 0;
    var depth = Math.max(0.002, (x1 - x0) - 2 * bt);

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bt,
      bevelSize: bevelEnabled ? opts.bevelSize : 0,
      bevelSegments: bevelEnabled ? (opts.bevelSegments || 1) : 0,
      curveSegments: opts.curveSegments || 12
    });
    // Map extrusion +Z -> +X, shape +Y -> +Y, shape +X -> -Z
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0 + bt, 0, 0);
    return geo;
  }

  // Outer circle Shape (CCW in sx = -z, sy = y)
  function circleShapeCCW(r, segs) {
    var shape = new THREE.Shape();
    for (var i = 0; i < segs; i++) {
      var a = (i / segs) * TWO_PI;
      var sx = -r * Math.sin(a);
      var sy = r * Math.cos(a);
      if (i === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
    }
    shape.closePath();
    return shape;
  }

  // Circular hole Path (CW in sx = -z, sy = y) centered at world (cy, cz)
  function circlePathCW(cy, cz, r, segs) {
    var path = new THREE.Path();
    for (var i = segs; i >= 0; i--) {
      var a = (i / segs) * TWO_PI;
      var wy = cy + r * Math.cos(a);
      var wz = cz + r * Math.sin(a);
      var sx = -wz;
      var sy = wy;
      if (i === segs) path.moveTo(sx, sy);
      else path.lineTo(sx, sy);
    }
    path.closePath();
    return path;
  }

  // Rounded fan/trapezoid Shape (CCW) or Hole Path (CW) in (sx, sy) = (-z, y)
  function buildRoundedSector(rIn, rOut, thetaCenter, halfAngle, cornerR, arcSegs, isHole) {
    var cr = Math.min(cornerR, (rOut - rIn) * 0.35);
    var daOut = cr / rOut;
    var daIn = cr / rIn;
    var a1 = thetaCenter - halfAngle;
    var a2 = thetaCenter + halfAngle;
    var pts = [];

    function pushPolar(r, a) {
      pts.push([-r * Math.sin(a), r * Math.cos(a)]);
    }

    function pushCornerArc(rArc, aArc, rRad, aRad, rCorner, aCorner) {
      var x0 = -rArc * Math.sin(aArc);
      var y0 = rArc * Math.cos(aArc);
      var xc = -rCorner * Math.sin(aCorner);
      var yc = rCorner * Math.cos(aCorner);
      var x1 = -rRad * Math.sin(aRad);
      var y1 = rRad * Math.cos(aRad);
      for (var k = 1; k <= 3; k++) {
        var t = k / 3;
        var mt = 1 - t;
        pts.push([
          mt * mt * x0 + 2 * mt * t * xc + t * t * x1,
          mt * mt * y0 + 2 * mt * t * yc + t * t * y1
        ]);
      }
    }

    var i;
    // Outer arc a1 -> a2 (CCW)
    for (i = 0; i <= arcSegs; i++) {
      pushPolar(rOut, (a1 + daOut) + (i / arcSegs) * ((a2 - daOut) - (a1 + daOut)));
    }
    // Corner (rOut, a2) -> radial inward
    pushCornerArc(rOut, a2 - daOut, rOut - cr, a2, rOut, a2);
    pushPolar(rIn + cr, a2);
    // Corner (rIn, a2) -> inner arc
    pushCornerArc(rIn + cr, a2, rIn, a2 - daIn, rIn, a2);
    // Inner arc a2 -> a1
    for (i = 1; i <= arcSegs; i++) {
      pushPolar(rIn, (a2 - daIn) - (i / arcSegs) * ((a2 - daIn) - (a1 + daIn)));
    }
    // Corner (rIn, a1) -> radial outward
    pushCornerArc(rIn, a1 + daIn, rIn + cr, a1, rIn, a1);
    pushPolar(rOut - cr, a1);
    // Corner (rOut, a1) -> outer arc start
    pushCornerArc(rOut - cr, a1, rOut, a1 + daOut, rOut, a1);

    var poly = isHole ? new THREE.Path() : new THREE.Shape();
    if (isHole) {
      for (i = pts.length - 1; i >= 0; i--) {
        if (i === pts.length - 1) poly.moveTo(pts[i][0], pts[i][1]);
        else poly.lineTo(pts[i][0], pts[i][1]);
      }
    } else {
      for (i = 0; i < pts.length; i++) {
        if (i === 0) poly.moveTo(pts[i][0], pts[i][1]);
        else poly.lineTo(pts[i][0], pts[i][1]);
      }
    }
    poly.closePath();
    return poly;
  }

  // Involute-approximated spur gear Shape (CCW in sx = -z, sy = y)
  function createSpurGearShape(teeth, mod, phaseOffset, bevelShrink) {
    var bs = bevelShrink || 0;
    var rPitch = teeth * mod * 0.5;
    var rAdd = rPitch + 0.92 * mod - bs;
    var rMid = rPitch + 0.46 * mod - bs * 0.5;
    var rRoot = rPitch - 1.20 * mod - bs;
    var dTheta = TWO_PI / teeth;
    var angComp = bs / rPitch;

    var wRoot = dTheta * 0.305 - angComp;
    var wPitch = dTheta * 0.242 - angComp;
    var wMid = dTheta * 0.194 - angComp;
    var wTip = dTheta * 0.130 - angComp;

    var shape = new THREE.Shape();
    var first = true;

    function addPolar(r, a) {
      var sx = -r * Math.sin(a);
      var sy = r * Math.cos(a);
      if (first) {
        shape.moveTo(sx, sy);
        first = false;
      } else {
        shape.lineTo(sx, sy);
      }
    }

    for (var i = 0; i < teeth; i++) {
      var a0 = i * dTheta + (phaseOffset || 0);
      addPolar(rRoot, a0 - wRoot);
      addPolar(rPitch, a0 - wPitch);
      addPolar(rMid, a0 - wMid);
      addPolar(rAdd, a0 - wTip);
      addPolar(rAdd, a0 + wTip);
      addPolar(rMid, a0 + wMid);
      addPolar(rPitch, a0 + wPitch);
      addPolar(rRoot, a0 + wRoot);
    }
    shape.closePath();
    return shape;
  }

  // Splined shaft Shape (CCW) or internal splined bore Path (CW)
  function createSplineContour(teeth, rRoot, rTip, isHole) {
    var dTheta = TWO_PI / teeth;
    var pts = [];
    for (var i = 0; i < teeth; i++) {
      var a0 = i * dTheta;
      var specs = [
        [rRoot, a0 - dTheta * 0.30],
        [rTip, a0 - dTheta * 0.18],
        [rTip, a0 + dTheta * 0.18],
        [rRoot, a0 + dTheta * 0.30]
      ];
      for (var k = 0; k < specs.length; k++) {
        pts.push([-specs[k][0] * Math.sin(specs[k][1]), specs[k][0] * Math.cos(specs[k][1])]);
      }
    }
    var poly = isHole ? new THREE.Path() : new THREE.Shape();
    var idx;
    if (isHole) {
      for (idx = pts.length - 1; idx >= 0; idx--) {
        if (idx === pts.length - 1) poly.moveTo(pts[idx][0], pts[idx][1]);
        else poly.lineTo(pts[idx][0], pts[idx][1]);
      }
    } else {
      for (idx = 0; idx < pts.length; idx++) {
        if (idx === 0) poly.moveTo(pts[idx][0], pts[idx][1]);
        else poly.lineTo(pts[idx][0], pts[idx][1]);
      }
    }
    poly.closePath();
    return poly;
  }

  // Exact conjugate 23-lobe curtate epitrochoid inward-offset cycloidal disc Shape
  // isDiscB = false -> valley at +Y (eccentric center +e in Y)
  // isDiscB = true  -> valley at -Y (eccentric center -e in Y, 180-deg phase offset)
  function createCycloShape(isDiscB, bevelSize) {
    var bs = bevelSize || 0;
    var N = PIN_COUNT;
    var Rp = PIN_CIRCLE_R;
    var e = CYCLO_ECC;
    var rOff = PIN_R + CYCLO_CLEAR + bs;
    var samples = (N - 1) * 12; // 276 smooth outer profile vertices
    var sign = isDiscB ? -1 : 1;

    var shape = new THREE.Shape();
    for (var i = 0; i < samples; i++) {
      var phi = (i / samples) * TWO_PI;
      var c1 = Math.cos(phi);
      var s1 = Math.sin(phi);
      var cN = Math.cos(N * phi);
      var sN = Math.sin(N * phi);

      var u = Rp * c1 - e * cN;
      var v = Rp * s1 - e * sN;
      var du = -Rp * s1 + e * N * sN;
      var dv = Rp * c1 - e * N * cN;
      var invLen = 1 / Math.sqrt(du * du + dv * dv);

      // Inward offset by rOff along (-dv, +du) / len
      var uOff = (u - rOff * dv * invLen) * sign;
      var vOff = (v + rOff * du * invLen) * sign;

      // Map (y, z) = (uOff, vOff) -> shape (sx, sy) = (-vOff, uOff)
      var sx = -vOff;
      var sy = uOff;
      if (i === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
    }
    shape.closePath();

    // 1. Central through-bore (compensated +bs for bevel)
    shape.holes.push(circlePathCW(0, 0, CYCLO_CENTER_BORE_R + bs, 30));

    // 2. Three crankshaft needle-bearing bores at 0, 120, 240 deg
    var k;
    for (k = 0; k < 3; k++) {
      var ca = CRANK_ANGLES[k];
      shape.holes.push(
        circlePathCW(CRANK_R * Math.cos(ca), CRANK_R * Math.sin(ca), CYCLO_CRANK_BORE_R + bs, 26)
      );
    }

    // 3. Three fan-shaped carrier-column clearance windows at 60, 180, 300 deg
    for (k = 0; k < 3; k++) {
      var colA = COL_ANGLES[k];
      shape.holes.push(
        buildRoundedSector(0.470 - bs, 0.930 + bs, colA, 0.340, 0.068, 8, true)
      );
    }

    return shape;
  }

  // Housing central ring with 24 real semi-cylindrical concave pin grooves
  function createHousingPinRingShape() {
    var shape = circleShapeCCW(HOUSING_BODY_R, 64);

    var N = PIN_COUNT;
    var Rp = PIN_CIRCLE_R;
    var rg = PIN_R + 0.003;
    var dPhi = 2 * Math.asin(rg / (2 * Rp));
    var alpha0 = Math.acos(-rg / (2 * Rp));
    var grooveArcSteps = 6;

    var hole = new THREE.Path();
    var first = true;

    function addPt(wy, wz) {
      var sx = -wz;
      var sy = wy;
      if (first) {
        hole.moveTo(sx, sy);
        first = false;
      } else {
        hole.lineTo(sx, sy);
      }
    }

    // Traverse pins in CW order (decreasing phi)
    for (var i = N - 1; i >= 0; i--) {
      var phi = (i / N) * TWO_PI;
      var erY = Math.cos(phi);
      var erZ = Math.sin(phi);
      var etY = -Math.sin(phi);
      var etZ = Math.cos(phi);

      // Outward semi-circular pin groove from +alpha0 down to -alpha0
      for (var s = 0; s <= grooveArcSteps; s++) {
        var al = alpha0 - (s / grooveArcSteps) * (2 * alpha0);
        var ca = Math.cos(al);
        var sa = Math.sin(al);
        var wy = Rp * erY + rg * (ca * erY + sa * etY);
        var wz = Rp * erZ + rg * (ca * erZ + sa * etZ);
        addPt(wy, wz);
      }

      // Cylindrical bore land arc at Rp between pin i and pin i - 1
      var phiPrevEnd = phi - dPhi;
      var phiNextStart = ((i - 1) / N) * TWO_PI + dPhi;
      var mid1 = phiPrevEnd + (phiNextStart - phiPrevEnd) * 0.35;
      var mid2 = phiPrevEnd + (phiNextStart - phiPrevEnd) * 0.65;
      addPt(Rp * Math.cos(mid1), Rp * Math.sin(mid1));
      addPt(Rp * Math.cos(mid2), Rp * Math.sin(mid2));
    }
    hole.closePath();
    shape.holes.push(hole);
    return shape;
  }

  // ---------------------------------------------------------------------------
  // Shared Reusable Unit Geometries (InstancedMesh & Multi-Instance Parts)
  // ---------------------------------------------------------------------------
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_MB_BALL = new THREE.SphereGeometry(MB_BALL_R, 10, 7);

  // Chamfered needle pin geometry (aligned along X, length 0.44)
  var GEO_NEEDLE_PIN = createTurnedX([
    [-X_PIN_HALF, 0.001],
    [-X_PIN_HALF, PIN_R - 0.011],
    [-X_PIN_HALF + 0.011, PIN_R],
    [X_PIN_HALF - 0.011, PIN_R],
    [X_PIN_HALF, PIN_R - 0.011],
    [X_PIN_HALF, 0.001]
  ], 18);

  // Crank needle roller geometry (aligned along X, length 0.118, radius 0.020)
  var GEO_CRANK_NEEDLE = createTurnedX([
    [-0.059, 0.001],
    [-0.059, NEEDLE_R - 0.003],
    [-0.055, NEEDLE_R],
    [0.055, NEEDLE_R],
    [0.059, NEEDLE_R - 0.003],
    [0.059, 0.001]
  ], 10);

  // Tapered conical roller (aligned along X, small end at -X, big end at +X)
  var GEO_TAPER_ROLLER = new THREE.CylinderGeometry(0.028, 0.022, 0.114, 10);
  GEO_TAPER_ROLLER.rotateZ(-Math.PI * 0.5);

  // Shared planet gear geometries (instantiated 3x with matching mesh phase)
  var PLANET_BEVEL = 0.0025;
  var planetRimShape = createSpurGearShape(PLANET_TEETH, GEAR_MOD, 0, PLANET_BEVEL);
  planetRimShape.holes.push(circlePathCW(0, 0, 0.312 + PLANET_BEVEL, 28));
  var GEO_PLANET_RIM = createExtrudedX(planetRimShape, X_PLANET0, X_PLANET1, {
    bevelEnabled: true,
    bevelSize: PLANET_BEVEL,
    bevelThickness: 0.006,
    bevelSegments: 1
  });

  var planetWebShape = circleShapeCCW(0.318, 28);
  planetWebShape.holes.push(circlePathCW(0, 0, 0.168, 20));
  for (var pHole = 0; pHole < 6; pHole++) {
    var phA = (pHole / 6) * TWO_PI + Math.PI / 6;
    planetWebShape.holes.push(circlePathCW(0.244 * Math.cos(phA), 0.244 * Math.sin(phA), 0.044, 14));
  }
  var GEO_PLANET_WEB = createExtrudedX(planetWebShape, X_PLANET0 + 0.045, X_PLANET1 - 0.045, {
    bevelEnabled: false
  });

  var planetHubShape = circleShapeCCW(0.172, 24);
  planetHubShape.holes.push(createSplineContour(12, 0.114, 0.125, true));
  var GEO_PLANET_HUB = createExtrudedX(planetHubShape, X_PLANET0 + 0.004, X_PLANET1 - 0.004, {
    bevelEnabled: true,
    bevelSize: 0.003,
    bevelThickness: 0.004,
    bevelSegments: 1
  });

  // Shared crankshaft geometries (instantiated 3x)
  var GEO_CRANK_CORE = createTurnedX([
    [-0.515, 0.001],
    [-0.515, 0.132],
    [-0.508, 0.140],
    [-0.452, 0.140],
    [-0.448, 0.124],
    [-0.252, 0.124],
    [-0.248, 0.142],
    [-0.212, 0.142],
    [-0.206, 0.124],
    [0.206, 0.124],
    [0.212, 0.142],
    [0.248, 0.142],
    [0.252, 0.124],
    [0.436, 0.124],
    [0.446, 0.114],
    [0.446, 0.064],
    [0.432, 0.056],
    [0.432, 0.001]
  ], 28);

  var GEO_CRANK_SPLINE = createExtrudedX(createSplineContour(12, 0.110, 0.122, false), -0.722, -0.512, {
    bevelEnabled: true,
    bevelSize: 0.002,
    bevelThickness: 0.003,
    bevelSegments: 1
  });

  var GEO_CRANK_RETAIN = createTurnedX([
    [-0.750, 0.001],
    [-0.750, 0.088],
    [-0.742, 0.098],
    [-0.734, 0.098],
    [-0.734, 0.134],
    [-0.720, 0.134],
    [-0.720, 0.001]
  ], 22);

  var GEO_CRANK_CAM = createTurnedX([
    [-0.088, 0.001],
    [-0.088, CRANK_CAM_R - 0.008],
    [-0.080, CRANK_CAM_R],
    [0.080, CRANK_CAM_R],
    [0.088, CRANK_CAM_R - 0.008],
    [0.088, 0.001]
  ], 32);

  var GEO_CRANK_CENTER_COLLAR = createTurnedX([
    [-0.024, 0.118],
    [-0.024, 0.136],
    [-0.018, 0.142],
    [0.018, 0.142],
    [0.024, 0.136],
    [0.024, 0.118],
    [-0.024, 0.118]
  ], 24);

  // Shared tapered roller bearing cup, cone & cage rings (centered at local X = 0)
  var GEO_TAPER_CUP = createTurnedX([
    [-0.088, TAPER_OUT_R - 0.006],
    [-0.082, TAPER_OUT_R],
    [0.082, TAPER_OUT_R],
    [0.088, TAPER_OUT_R - 0.006],
    [0.088, 0.232],
    [0.072, 0.228],
    [-0.072, 0.197],
    [-0.088, 0.197],
    [-0.088, TAPER_OUT_R - 0.006]
  ], 30);

  var GEO_TAPER_CONE = createTurnedX([
    [-0.088, 0.150],
    [-0.068, 0.150],
    [-0.064, 0.147],
    [0.062, 0.165],
    [0.066, 0.188],
    [0.088, 0.188],
    [0.088, TAPER_IN_R + 0.005],
    [0.082, TAPER_IN_R],
    [-0.082, TAPER_IN_R],
    [-0.088, TAPER_IN_R + 0.005],
    [-0.088, 0.150]
  ], 30);

  var GEO_TAPER_CAGE_RING_S = createTurnedX([
    [-0.074, 0.184],
    [-0.056, 0.186],
    [-0.056, 0.168],
    [-0.074, 0.166],
    [-0.074, 0.184]
  ], 26);

  var GEO_TAPER_CAGE_RING_L = createTurnedX([
    [0.056, 0.214],
    [0.074, 0.216],
    [0.074, 0.198],
    [0.056, 0.196],
    [0.056, 0.214]
  ], 26);

  // Shared needle bearing cage rings (centered at local X = 0)
  var GEO_NEEDLE_CAGE_RING = createTurnedX([
    [-0.007, 0.204],
    [0.007, 0.204],
    [0.007, 0.184],
    [-0.007, 0.184],
    [-0.007, 0.204]
  ], 24);

  // ===========================================================================
  // 1. INPUT: Input Pinion / Sun Gear Shaft (15T Spur Gear + Keyed Coupling)
  // ===========================================================================
  function buildInputShaft() {
    var group = new THREE.Group();
    group.name = 'Input_Pinion_Shaft';

    // Integral 15-tooth involute spur pinion gear: x in [-0.73, -0.51]
    var sunBevel = 0.0025;
    var sunShape = createSpurGearShape(SUN_TEETH, GEAR_MOD, 0, sunBevel);
    var sunGeo = createExtrudedX(sunShape, -0.730, -0.510, {
      bevelEnabled: true,
      bevelSize: sunBevel,
      bevelThickness: 0.006,
      bevelSegments: 1
    });
    group.add(enableShadows(new THREE.Mesh(sunGeo, MAT.gearTooth)));

    // Precision multi-stepped ground shaft body: x in [-1.12, -0.48]
    var shaftGeo = createTurnedX([
      [-1.120, 0.001],
      [-1.120, 0.055],
      [-1.106, 0.055],
      [-1.120, 0.068],
      [-1.120, 0.156],
      [-1.104, 0.172],
      [-0.905, 0.172],
      [-0.905, 0.158], // Circlip groove
      [-0.892, 0.158],
      [-0.892, 0.172],
      [-0.880, 0.172],
      [-0.874, 0.208], // Input oil seal journal
      [-0.764, 0.208],
      [-0.758, 0.194], // Undercut relief neck
      [-0.730, 0.194],
      [-0.730, 0.206],
      [-0.510, 0.206],
      [-0.506, 0.165], // Front pilot nose
      [-0.488, 0.165],
      [-0.480, 0.154],
      [-0.480, 0.001]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(shaftGeo, MAT.shaftGround)));

    // Retaining snap-ring seated in shaft groove
    var snapRingGeo = createTurnedX([
      [-0.903, 0.186],
      [-0.894, 0.186],
      [-0.894, 0.160],
      [-0.903, 0.160],
      [-0.903, 0.186]
    ], 28);
    group.add(enableShadows(new THREE.Mesh(snapRingGeo, MAT.boltSteel)));

    // Parallel brass/steel feather key seated along +Y coupling keyway
    var keyMesh = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.172, 0.042, 0.046), MAT.keyBrass));
    keyMesh.position.set(-1.006, 0.176, 0);
    group.add(keyMesh);

    // Subtle gear-face machining relief ring on -X & +X faces of sun gear
    var faceRingGeo = createTurnedX([
      [-0.732, 0.204],
      [-0.728, 0.204],
      [-0.728, 0.172],
      [-0.732, 0.172],
      [-0.732, 0.204]
    ], 28);
    group.add(enableShadows(new THREE.Mesh(faceRingGeo, MAT.shaftSatin)));

    return group;
  }

  // ===========================================================================
  // 2. PLANET: Three (3) 24-Tooth Spur Planetary Gears at 0, 120, 240 deg
  // ===========================================================================
  function buildPlanetGear(index) {
    var angle = CRANK_ANGLES[index];
    var group = new THREE.Group();
    group.name = 'Planet_Gear_' + index;
    group.position.set(0, CRANK_R * Math.cos(angle), CRANK_R * Math.sin(angle));

    // Align tooth valley directly toward sun gear tooth at angle (exact conjugate phase)
    var toothPhase = angle + Math.PI / PLANET_TEETH;

    var gearSub = new THREE.Group();
    gearSub.rotation.x = toothPhase;

    // 24-tooth hardened outer rim
    gearSub.add(enableShadows(new THREE.Mesh(GEO_PLANET_RIM, MAT.gearTooth)));
    // Recessed 6-hole lightened web
    gearSub.add(enableShadows(new THREE.Mesh(GEO_PLANET_WEB, MAT.gearWeb)));
    // Splined central mounting hub
    gearSub.add(enableShadows(new THREE.Mesh(GEO_PLANET_HUB, MAT.shaftGround)));

    // Chamfered hub step collars on both sides of the web
    var collarGeo = createTurnedX([
      [X_PLANET0 + 0.012, 0.186],
      [X_PLANET0 + 0.046, 0.186],
      [X_PLANET0 + 0.046, 0.166],
      [X_PLANET0 + 0.012, 0.166],
      [X_PLANET0 + 0.012, 0.186]
    ], 24);
    gearSub.add(enableShadows(new THREE.Mesh(collarGeo, MAT.shaftSatin)));

    var collarGeo2 = createTurnedX([
      [X_PLANET1 - 0.046, 0.186],
      [X_PLANET1 - 0.012, 0.186],
      [X_PLANET1 - 0.012, 0.166],
      [X_PLANET1 - 0.046, 0.166],
      [X_PLANET1 - 0.046, 0.186]
    ], 24);
    gearSub.add(enableShadows(new THREE.Mesh(collarGeo2, MAT.shaftSatin)));

    group.add(gearSub);
    return group;
  }

  // ===========================================================================
  // 3. CRANK: Three (3) Dual-Eccentric Crankshafts (180-deg Offset Cam Lobes)
  // ===========================================================================
  function buildCrankshaft(index) {
    var angle = CRANK_ANGLES[index];
    var group = new THREE.Group();
    group.name = 'Crankshaft_' + index;
    group.position.set(0, CRANK_R * Math.cos(angle), CRANK_R * Math.sin(angle));

    // Main concentric shaft core with front/rear tapered bearing journals & thrust shoulders
    group.add(enableShadows(new THREE.Mesh(GEO_CRANK_CORE, MAT.crankBody)));

    // 12-tooth external planet-mounting spline
    group.add(enableShadows(new THREE.Mesh(GEO_CRANK_SPLINE, MAT.crankSpline)));

    // Rear retaining washer & snap collar
    group.add(enableShadows(new THREE.Mesh(GEO_CRANK_RETAIN, MAT.boltSteel)));

    // Center inter-cam spacer shoulder separating Cam A & Cam B
    group.add(enableShadows(new THREE.Mesh(GEO_CRANK_CENTER_COLLAR, MAT.crankBody)));

    // Eccentric Cam A (x in [-0.198, -0.022], shifted +CYCLO_ECC in world Y)
    var camA = enableShadows(new THREE.Mesh(GEO_CRANK_CAM, MAT.crankCam));
    camA.position.set(-0.110, CYCLO_ECC, 0);
    group.add(camA);

    // Eccentric Cam B (x in [+0.022, +0.198], shifted -CYCLO_ECC in world Y -> 180 deg offset)
    var camB = enableShadows(new THREE.Mesh(GEO_CRANK_CAM, MAT.crankCam));
    camB.position.set(0.110, -CYCLO_ECC, 0);
    group.add(camB);

    // Oil-feed lubrication dimples on the maximum-eccentricity crown of each cam lobe
    var oilDots = [
      { x: -0.110, y: CYCLO_ECC + CRANK_CAM_R - 0.002, z: 0, sx: 0.024, sy: 0.008, sz: 0.024 },
      { x: 0.110, y: -CYCLO_ECC - CRANK_CAM_R + 0.002, z: 0, sx: 0.024, sy: 0.008, sz: 0.024 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.housingRecess, oilDots));

    return group;
  }

  // ===========================================================================
  // 4. CYCLO: Two (2) 23-Lobe Cycloidal Discs (180-deg Out of Phase)
  // ===========================================================================
  function buildCycloDisc(isDiscB) {
    var group = new THREE.Group();
    group.name = isDiscB ? 'Cycloidal_Disc_B' : 'Cycloidal_Disc_A';

    // Exact assembled eccentric offset (+e for Disc A, -e for Disc B along Y)
    group.position.set(0, isDiscB ? -CYCLO_ECC : CYCLO_ECC, 0);

    var x0 = isDiscB ? X_CYCLO_B0 : X_CYCLO_A0;
    var x1 = isDiscB ? X_CYCLO_B1 : X_CYCLO_A1;
    var bs = 0.005;
    var matBody = isDiscB ? MAT.cycloB : MAT.cycloA;
    var matRim = isDiscB ? MAT.cycloBTooth : MAT.cycloATooth;

    // Main precision-extruded 23-lobe cycloidal disc with 7 real through-holes
    var discShape = createCycloShape(isDiscB, bs);
    var discGeo = createExtrudedX(discShape, x0, x1, {
      bevelEnabled: true,
      bevelSize: bs,
      bevelThickness: 0.007,
      bevelSegments: 1,
      curveSegments: 8
    });
    group.add(enableShadows(new THREE.Mesh(discGeo, matBody)));

    // Ground bearing-bore reinforcement rings around the 3 crank bores (both faces)
    var ringGeo = createTurnedX([
      [-0.004, CYCLO_CRANK_BORE_R + 0.042],
      [0.004, CYCLO_CRANK_BORE_R + 0.042],
      [0.004, CYCLO_CRANK_BORE_R + 0.003],
      [-0.004, CYCLO_CRANK_BORE_R + 0.003],
      [-0.004, CYCLO_CRANK_BORE_R + 0.042]
    ], 26);

    var boreRings = [];
    for (var k = 0; k < 3; k++) {
      var ca = CRANK_ANGLES[k];
      var ry = CRANK_R * Math.cos(ca);
      var rz = CRANK_R * Math.sin(ca);
      boreRings.push({ x: x0 + 0.002, y: ry, z: rz });
      boreRings.push({ x: x1 - 0.002, y: ry, z: rz });
    }
    group.add(buildInstanced(ringGeo, matRim, boreRings));

    // Ground center-bore chamfer collar rings on both faces
    var centerRimGeo = createTurnedX([
      [-0.004, CYCLO_CENTER_BORE_R + 0.045],
      [0.004, CYCLO_CENTER_BORE_R + 0.045],
      [0.004, CYCLO_CENTER_BORE_R + 0.003],
      [-0.004, CYCLO_CENTER_BORE_R + 0.003],
      [-0.004, CYCLO_CENTER_BORE_R + 0.045]
    ], 32);
    group.add(buildInstanced(centerRimGeo, matRim, [
      { x: x0 + 0.002, y: 0, z: 0 },
      { x: x1 - 0.002, y: 0, z: 0 }
    ]));

    // Phase-timing index marker dimples on +Y (Disc A) or -Y (Disc B) to visualize 180-deg offset
    var markDir = isDiscB ? -1 : 1;
    var indexMarks = [
      { x: x0 - 0.001, y: markDir * 1.03, z: 0, sx: 0.006, sy: 0.056, sz: 0.024 },
      { x: x1 + 0.001, y: markDir * 1.03, z: 0, sx: 0.006, sy: 0.056, sz: 0.024 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.dowelBronze, indexMarks));

    return group;
  }

  // ===========================================================================
  // 5. PINS: Ring of 24 Precision-Lapped Cylindrical Needle Pins
  // ===========================================================================
  function buildNeedlePins() {
    var group = new THREE.Group();
    group.name = 'Needle_Pin_Ring';

    var items = [];
    var cosA = [];
    var sinA = [];
    for (var i = 0; i < PIN_COUNT; i++) {
      var a = (i / PIN_COUNT) * TWO_PI;
      var c = Math.cos(a);
      var s = Math.sin(a);
      cosA.push(c);
      sinA.push(s);
      items.push({ x: 0, y: PIN_CIRCLE_R * c, z: PIN_CIRCLE_R * s });
    }

    var pinMesh = buildInstanced(GEO_NEEDLE_PIN, MAT.pinChrome, items);
    group.add(pinMesh);

    // Subtle radial breathing during explosion so each cylindrical pin stands out crisply
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var rNow = PIN_CIRCLE_R + 0.036 * u;
      var arr = pinMesh.instanceMatrix.array;
      for (var k = 0; k < PIN_COUNT; k++) {
        arr[k * 16 + 13] = rNow * cosA[k];
        arr[k * 16 + 14] = rNow * sinA[k];
      }
      pinMesh.instanceMatrix.needsUpdate = true;
    };

    return group;
  }

  // ===========================================================================
  // 6. HOUSING: Pin-Gear Housing (24 Real Pin Grooves, Bolted Flange, Oil Plugs)
  // ===========================================================================
  function buildHousing() {
    var group = new THREE.Group();
    group.name = 'Pin_Gear_Housing';

    // 1. Central pin-tooth barrel with 24 real carved semi-cylindrical pin grooves: x in [-0.22, +0.22]
    var pinRingGeo = createExtrudedX(createHousingPinRingShape(), -X_PIN_HALF, X_PIN_HALF, {
      bevelEnabled: false
    });
    group.add(enableShadows(new THREE.Mesh(pinRingGeo, MAT.housingMachined)));

    // 2. Stepped outer mounting flange with 12 real through bolt holes: x in [-0.14, +0.16]
    var flangeBevel = 0.008;
    var flangeShape = circleShapeCCW(HOUSING_FLANGE_R - flangeBevel, 60);
    flangeShape.holes.push(circlePathCW(0, 0, HOUSING_BODY_R - 0.006 + flangeBevel, 56));
    for (var bi = 0; bi < 12; bi++) {
      var ba = (bi / 12) * TWO_PI;
      flangeShape.holes.push(
        circlePathCW(1.635 * Math.cos(ba), 1.635 * Math.sin(ba), 0.056 + flangeBevel, 14)
      );
    }
    var flangeGeo = createExtrudedX(flangeShape, -0.140, 0.160, {
      bevelEnabled: true,
      bevelSize: flangeBevel,
      bevelThickness: 0.010,
      bevelSegments: 1
    });
    group.add(enableShadows(new THREE.Mesh(flangeGeo, MAT.housingBody)));

    // 3. Front bearing & output-seal housing barrel: x in [+0.22, +0.55]
    // Internal shoulder steps down to R=1.256 at x=+0.22..+0.26 to retain pins & back front bearing
    var frontBarrelGeo = createTurnedX([
      [0.218, HOUSING_BODY_R],
      [0.345, HOUSING_BODY_R],
      [0.365, 1.500],
      [0.534, 1.500],
      [X_HOUSING_FRONT, 1.484],
      [X_HOUSING_FRONT, 1.394],
      [0.538, MB_OUT_R],
      [X_MB_FRONT0, MB_OUT_R],
      [X_MB_FRONT0, 1.256],
      [0.218, 1.256],
      [0.218, HOUSING_BODY_R]
    ], 56);
    group.add(enableShadows(new THREE.Mesh(frontBarrelGeo, MAT.housingBody)));

    // 4. Rear bearing & motor-adapter housing barrel: x in [-0.48, -0.22]
    var rearBarrelGeo = createTurnedX([
      [X_HOUSING_REAR, 1.484],
      [-0.464, 1.500],
      [-0.340, 1.500],
      [-0.320, HOUSING_BODY_R],
      [-0.218, HOUSING_BODY_R],
      [-0.218, 1.256],
      [X_MB_REAR1, 1.256],
      [X_MB_REAR1, MB_OUT_R],
      [-0.466, MB_OUT_R],
      [X_HOUSING_REAR, 1.394],
      [X_HOUSING_REAR, 1.418],
      [-0.468, 1.422], // Rear O-ring groove step
      [-0.468, 1.462],
      [X_HOUSING_REAR, 1.466],
      [X_HOUSING_REAR, 1.484]
    ], 56);
    group.add(enableShadows(new THREE.Mesh(rearBarrelGeo, MAT.housingBody)));

    // 5. Machined bright front & rear pilot register bands on outer barrel
    var frontTrimGeo = createTurnedX([
      [0.445, 1.504],
      [0.532, 1.504],
      [0.532, 1.496],
      [0.445, 1.496],
      [0.445, 1.504]
    ], 52);
    group.add(enableShadows(new THREE.Mesh(frontTrimGeo, MAT.housingMachined)));

    // 6. Twelve (12) radial stiffening gusset ribs between flange bolt holes
    var ribGeo = new THREE.BoxGeometry(0.16, 0.145, 0.044);
    var ribs = [];
    for (var ri = 0; ri < 12; ri++) {
      var ra = ((ri + 0.5) / 12) * TWO_PI;
      var ry = 1.575 * Math.cos(ra);
      var rz = 1.575 * Math.sin(ra);
      ribs.push({ x: 0.235, y: ry, z: rz, rx: ra });
      ribs.push({ x: -0.215, y: ry, z: rz, rx: ra });
    }
    group.add(buildInstanced(ribGeo, MAT.housingBody, ribs));

    // 7. Three (3) Brass Hex Oil Fill / Drain / Level Plugs with Copper Crush Washers at 60, 180, 300 deg
    var plugSpecs = [
      { angle: COL_ANGLES[0], x: 0.34 },
      { angle: COL_ANGLES[1], x: 0.34 },
      { angle: COL_ANGLES[2], x: -0.32 }
    ];
    var hexHeadGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.056, 6);
    var plugStemGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.060, 14);
    var washerGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.014, 16);
    var animatedPlugs = [];

    for (var pi = 0; pi < plugSpecs.length; pi++) {
      var ps = plugSpecs[pi];
      var plugGrp = new THREE.Group();
      var cy = Math.cos(ps.angle);
      var cz = Math.sin(ps.angle);
      var baseR = 1.512;

      plugGrp.position.set(ps.x, baseR * cy, baseR * cz);
      // Local +Y aligned radially outward along (0, cos a, sin a) via rotateX(a)
      plugGrp.rotation.x = ps.angle;

      var washerMesh = enableShadows(new THREE.Mesh(washerGeo, MAT.washerCopper));
      washerMesh.position.y = 0.004;
      plugGrp.add(washerMesh);

      var headMesh = enableShadows(new THREE.Mesh(hexHeadGeo, MAT.plugBrass));
      headMesh.position.y = 0.038;
      plugGrp.add(headMesh);

      var stemMesh = enableShadows(new THREE.Mesh(plugStemGeo, MAT.plugBrass));
      stemMesh.position.y = -0.026;
      plugGrp.add(stemMesh);

      group.add(plugGrp);
      animatedPlugs.push({ obj: plugGrp, x: ps.x, cy: cy, cz: cz, baseR: baseR });
    }

    // Subtle radial unscrewing of the 3 oil plugs during explosion
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var k = 0; k < animatedPlugs.length; k++) {
        var p = animatedPlugs[k];
        var r = p.baseR + 0.14 * u;
        p.obj.position.set(p.x, r * p.cy, r * p.cz);
      }
    };

    return group;
  }

  // ===========================================================================
  // 7A. CARRIER PART 1: Front Output Flange + 3 Integral Fan-Shaped Columns
  // ===========================================================================
  function buildFrontCarrier() {
    var group = new THREE.Group();
    group.name = 'Front_Output_Carrier';

    // 1. Front bearing hub section with 3 real tapered-bearing pockets & central bore: x in [+0.24, +0.46]
    var hubShape = circleShapeCCW(MB_IN_R - 0.003, 52);
    hubShape.holes.push(circlePathCW(0, 0, CYCLO_CENTER_BORE_R, 28));
    var k;
    for (k = 0; k < 3; k++) {
      var ca = CRANK_ANGLES[k];
      hubShape.holes.push(
        circlePathCW(CRANK_R * Math.cos(ca), CRANK_R * Math.sin(ca), TAPER_OUT_R + 0.002, 24)
      );
    }
    var hubGeo = createExtrudedX(hubShape, 0.240, 0.456, {
      bevelEnabled: false
    });
    group.add(enableShadows(new THREE.Mesh(hubGeo, MAT.carrierBody)));

    // 2. Output oil seal journal & bearing back shoulder: x in [+0.454, +0.574]
    var sealJournalGeo = createTurnedX([
      [0.454, 1.116],
      [0.574, 1.116],
      [0.574, CYCLO_CENTER_BORE_R],
      [0.454, CYCLO_CENTER_BORE_R],
      [0.454, 1.116]
    ], 52);
    group.add(enableShadows(new THREE.Mesh(sealJournalGeo, MAT.shaftGround)));

    // 3. Precision CNC output mounting flange with 12 real mounting bolt holes & 2 dowel holes: x in [+0.572, +0.800]
    var fBevel = 0.008;
    var outFlangeShape = circleShapeCCW(1.440 - fBevel, 60);
    outFlangeShape.holes.push(circlePathCW(0, 0, CYCLO_CENTER_BORE_R + fBevel, 28));
    for (var bi = 0; bi < 12; bi++) {
      var ba = (bi / 12) * TWO_PI;
      outFlangeShape.holes.push(
        circlePathCW(1.235 * Math.cos(ba), 1.235 * Math.sin(ba), 0.052 + fBevel, 12)
      );
    }
    // Two precision locating dowel pin holes at 15 deg and 195 deg
    outFlangeShape.holes.push(circlePathCW(1.235 * Math.cos(Math.PI / 12), 1.235 * Math.sin(Math.PI / 12), 0.042 + fBevel, 12));
    outFlangeShape.holes.push(circlePathCW(1.235 * Math.cos((13 * Math.PI) / 12), 1.235 * Math.sin((13 * Math.PI) / 12), 0.042 + fBevel, 12));

    var outFlangeGeo = createExtrudedX(outFlangeShape, 0.572, 0.800, {
      bevelEnabled: true,
      bevelSize: fBevel,
      bevelThickness: 0.010,
      bevelSegments: 1
    });
    group.add(enableShadows(new THREE.Mesh(outFlangeGeo, MAT.carrierFace)));

    // 4. Stepped front centering pilot boss & recessed center register: x in [+0.800, +0.860]
    var pilotGeo = createTurnedX([
      [0.798, 0.880],
      [0.848, 0.880],
      [0.860, 0.866],
      [0.860, 0.440],
      [0.822, 0.428],
      [0.822, CYCLO_CENTER_BORE_R + 0.012],
      [0.798, CYCLO_CENTER_BORE_R],
      [0.798, 0.880]
    ], 48);
    group.add(enableShadows(new THREE.Mesh(pilotGeo, MAT.carrierFace)));

    // 5. Machined counterbore accent rings around the 12 output mounting bolt holes
    var cbRingGeo = createTurnedX([
      [-0.004, 0.080],
      [0.004, 0.080],
      [0.004, 0.054],
      [-0.004, 0.054],
      [-0.004, 0.080]
    ], 16);
    var cbItems = [];
    for (var ci = 0; ci < 12; ci++) {
      var cba = (ci / 12) * TWO_PI;
      cbItems.push({ x: 0.800, y: 1.235 * Math.cos(cba), z: 1.235 * Math.sin(cba) });
    }
    group.add(buildInstanced(cbRingGeo, MAT.carrierDark, cbItems));

    // 6. Three (3) integral fan-shaped carrier columns passing cleanly through both cycloidal discs: x in [-0.238, +0.244]
    var colBevel = 0.006;
    for (k = 0; k < 3; k++) {
      var colA = COL_ANGLES[k];
      var colShape = buildRoundedSector(0.552 + colBevel, 0.848 - colBevel, colA, 0.195, 0.048, 8, false);
      // Real tapped M10 bolt bore down each column axis for rear flange clamping screw
      colShape.holes.push(circlePathCW(0.700 * Math.cos(colA), 0.700 * Math.sin(colA), 0.056 + colBevel, 14));
      var colGeo = createExtrudedX(colShape, -0.238, 0.244, {
        bevelEnabled: true,
        bevelSize: colBevel,
        bevelThickness: 0.008,
        bevelSegments: 1
      });
      group.add(enableShadows(new THREE.Mesh(colGeo, MAT.carrierBody)));
    }

    // 7. Three (3) bronze precision alignment dowel bushings protruding slightly from column mating faces
    var dowelGeo = createTurnedX([
      [-0.264, 0.082],
      [-0.258, 0.088],
      [-0.234, 0.088],
      [-0.234, 0.062],
      [-0.264, 0.062],
      [-0.264, 0.082]
    ], 20);
    var dowelItems = [];
    for (k = 0; k < 3; k++) {
      var da = COL_ANGLES[k];
      dowelItems.push({ x: 0, y: 0.700 * Math.cos(da), z: 0.700 * Math.sin(da) });
    }
    group.add(buildInstanced(dowelGeo, MAT.dowelBronze, dowelItems));

    return group;
  }

  // ===========================================================================
  // 7B. CARRIER PART 2: Rear Carrier Support Flange + 3 Clamping Cap Screws
  // ===========================================================================
  function buildRearCarrier() {
    var group = new THREE.Group();
    group.name = 'Rear_Carrier_Support_Flange';

    // 1. Rear support flange plate: x in [-0.46, -0.24], outer R=1.137 (fits inside rear main bearing)
    var rBevel = 0.007;
    var rearShape = circleShapeCCW(MB_IN_R - 0.003 - rBevel, 52);
    rearShape.holes.push(circlePathCW(0, 0, 0.290 + rBevel, 28));
    var k;
    // Three rear tapered roller bearing pockets at 0, 120, 240 deg
    for (k = 0; k < 3; k++) {
      var ca = CRANK_ANGLES[k];
      rearShape.holes.push(
        circlePathCW(CRANK_R * Math.cos(ca), CRANK_R * Math.sin(ca), TAPER_OUT_R + 0.002 + rBevel, 24)
      );
    }
    // Three bolt counterbore through-holes at 60, 180, 300 deg aligning with carrier columns
    for (k = 0; k < 3; k++) {
      var ba = COL_ANGLES[k];
      rearShape.holes.push(
        circlePathCW(0.700 * Math.cos(ba), 0.700 * Math.sin(ba), 0.092 + rBevel, 16)
      );
    }
    var rearGeo = createExtrudedX(rearShape, -0.460, -0.240, {
      bevelEnabled: true,
      bevelSize: rBevel,
      bevelThickness: 0.008,
      bevelSegments: 1
    });
    group.add(enableShadows(new THREE.Mesh(rearGeo, MAT.carrierBody)));

    // 2. Machined outer bearing-journal rim trim ring
    var rimGeo = createTurnedX([
      [-0.450, MB_IN_R - 0.002],
      [-0.250, MB_IN_R - 0.002],
      [-0.250, MB_IN_R - 0.020],
      [-0.450, MB_IN_R - 0.020],
      [-0.450, MB_IN_R - 0.002]
    ], 48);
    group.add(enableShadows(new THREE.Mesh(rimGeo, MAT.carrierFace)));

    // 3. Three (3) heavy M10 socket-head cap screws bolting rear flange to the 3 carrier columns
    var boltBodyGeo = createTurnedX([
      [-0.472, 0.001],
      [-0.472, 0.044], // Hex socket recess floor
      [-0.442, 0.044],
      [-0.472, 0.052],
      [-0.472, 0.084],
      [-0.464, 0.090], // Socket head OD
      [-0.398, 0.090],
      [-0.398, 0.054], // Bolt shank
      [-0.162, 0.054],
      [-0.152, 0.044],
      [-0.152, 0.001]
    ], 20);

    var boltWasherGeo = createTurnedX([
      [-0.398, 0.112],
      [-0.382, 0.112],
      [-0.382, 0.056],
      [-0.398, 0.056],
      [-0.398, 0.112]
    ], 20);

    var boltGroup = new THREE.Group();
    for (k = 0; k < 3; k++) {
      var colA = COL_ANGLES[k];
      var by = 0.700 * Math.cos(colA);
      var bz = 0.700 * Math.sin(colA);

      var bMesh = enableShadows(new THREE.Mesh(boltBodyGeo, MAT.boltSteel));
      bMesh.position.set(0, by, bz);
      boltGroup.add(bMesh);

      var wMesh = enableShadows(new THREE.Mesh(boltWasherGeo, MAT.carrierFace));
      wMesh.position.set(0, by, bz);
      boltGroup.add(wMesh);
    }
    group.add(boltGroup);

    // Smoothly back the 3 clamping bolts out of the rear support flange during explosion
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      boltGroup.position.x = -0.15 * u;
    };

    return group;
  }

  // ===========================================================================
  // 8. MAINBEARING: Pair of Large Angular-Contact Ball Bearings (O-Arrangement)
  // ===========================================================================
  function buildMainBearing(isFront) {
    var group = new THREE.Group();
    group.name = isFront ? 'Front_Main_Angular_Bearing' : 'Rear_Main_Angular_Bearing';

    var xMid = isFront ? (X_MB_FRONT0 + X_MB_FRONT1) * 0.5 : (X_MB_REAR0 + X_MB_REAR1) * 0.5;
    group.position.set(xMid, 0, 0);

    // Mirror front vs rear bearing to form authentic back-to-back (O-arrangement) pair
    var mirror = isFront ? 1 : -1;

    // 1. Outer race with asymmetric angular-contact raceway shoulder (local x in [-0.089, +0.089])
    var outerRacePts = [
      [-0.089, MB_OUT_R - 0.008],
      [-0.081, MB_OUT_R - 0.002],
      [0.081, MB_OUT_R - 0.002],
      [0.089, MB_OUT_R - 0.008],
      [0.089, 1.320], // Low counterbore side
      [0.056, 1.320],
      [0.026, 1.318],
      [0.000, 1.314], // Raceway groove bottom
      [-0.036, 1.304],
      [-0.064, 1.286], // High thrust shoulder side
      [-0.089, 1.286],
      [-0.089, MB_OUT_R - 0.008]
    ];
    var outerRace = enableShadows(new THREE.Mesh(createTurnedX(outerRacePts, 52), MAT.bearingRace));
    outerRace.scale.x = mirror;
    group.add(outerRace);

    // 2. Inner race with matching opposite asymmetric angular-contact raceway
    var innerRacePts = [
      [-0.089, 1.202], // Low side
      [-0.056, 1.202],
      [-0.026, 1.204],
      [0.000, 1.208], // Raceway groove bottom
      [0.036, 1.218],
      [0.064, 1.236], // High thrust shoulder side
      [0.089, 1.236],
      [0.089, MB_IN_R + 0.008],
      [0.081, MB_IN_R + 0.002],
      [-0.081, MB_IN_R + 0.002],
      [-0.089, MB_IN_R + 0.008],
      [-0.089, 1.202]
    ];
    var innerRace = enableShadows(new THREE.Mesh(createTurnedX(innerRacePts, 52), MAT.bearingRace));
    innerRace.scale.x = mirror;
    group.add(innerRace);

    // 3. Ball complement (34 chrome steel balls) + machined brass crown retainer cage
    var cageSub = new THREE.Group();
    var ballItems = [];
    var bridgeItems = [];
    for (var i = 0; i < MB_BALL_COUNT; i++) {
      var a = (i / MB_BALL_COUNT) * TWO_PI;
      ballItems.push({ x: 0, y: MB_PITCH_R * Math.cos(a), z: MB_PITCH_R * Math.sin(a) });

      var ab = ((i + 0.5) / MB_BALL_COUNT) * TWO_PI;
      bridgeItems.push({
        x: 0,
        y: MB_PITCH_R * Math.cos(ab),
        z: MB_PITCH_R * Math.sin(ab),
        rx: ab,
        sx: 0.118,
        sy: 0.042,
        sz: 0.022
      });
    }
    cageSub.add(buildInstanced(GEO_MB_BALL, MAT.bearingBall, ballItems));
    cageSub.add(buildInstanced(GEO_UNIT_BOX, MAT.bearingCage, bridgeItems));

    // Brass cage end rings framing the ball pockets
    var cageRingGeo = createTurnedX([
      [-0.012, MB_PITCH_R + 0.024],
      [0.012, MB_PITCH_R + 0.024],
      [0.012, MB_PITCH_R - 0.024],
      [-0.012, MB_PITCH_R - 0.024],
      [-0.012, MB_PITCH_R + 0.024]
    ], 44);
    cageSub.add(buildInstanced(cageRingGeo, MAT.bearingCage, [
      { x: -0.056, y: 0, z: 0 },
      { x: 0.056, y: 0, z: 0 }
    ]));
    group.add(cageSub);

    // Subtle axial separation of outer race, ball/cage ring, and inner race on explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      outerRace.position.x = -0.048 * mirror * u;
      innerRace.position.x = 0.048 * mirror * u;
    };

    return group;
  }

  // ===========================================================================
  // 9A. CRANKBEARING PART 1: Tapered Roller Bearings (3 Rear + 3 Front)
  // ===========================================================================
  function buildTaperedBearing(crankIndex, isFront) {
    var angle = CRANK_ANGLES[crankIndex];
    var xMid = isFront ? (X_MB_FRONT0 + X_MB_FRONT1) * 0.5 : (X_MB_REAR0 + X_MB_REAR1) * 0.5;

    var group = new THREE.Group();
    group.name = (isFront ? 'Front' : 'Rear') + '_Tapered_Bearing_' + crankIndex;
    group.position.set(xMid, CRANK_R * Math.cos(angle), CRANK_R * Math.sin(angle));

    // Mirror front tapered roller bearings by 180 deg around Y for O-arrangement
    var body = new THREE.Group();
    if (isFront) {
      body.rotation.y = Math.PI;
    }

    // Outer cup & inner cone
    body.add(enableShadows(new THREE.Mesh(GEO_TAPER_CUP, MAT.bearingRace)));
    body.add(enableShadows(new THREE.Mesh(GEO_TAPER_CONE, MAT.bearingRace)));

    // 14 conical rollers tilted along the tapered raceway cone angle (0.18 rad)
    var rollerCount = 14;
    var rPitch = 0.184;
    var tilt = 0.18;
    var rollerItems = [];
    var cageBarItems = [];

    for (var i = 0; i < rollerCount; i++) {
      var phi = (i / rollerCount) * TWO_PI;
      _qA.setFromAxisAngle(_axisX, phi);
      _qB.setFromAxisAngle(_axisZ, tilt);
      _quat.copy(_qA).multiply(_qB);

      rollerItems.push({
        x: 0,
        y: rPitch * Math.cos(phi),
        z: rPitch * Math.sin(phi),
        qx: _quat.x,
        qy: _quat.y,
        qz: _quat.z,
        qw: _quat.w
      });

      var phiBar = ((i + 0.5) / rollerCount) * TWO_PI;
      _qA.setFromAxisAngle(_axisX, phiBar);
      _quat.copy(_qA).multiply(_qB);
      cageBarItems.push({
        x: 0,
        y: (rPitch + 0.008) * Math.cos(phiBar),
        z: (rPitch + 0.008) * Math.sin(phiBar),
        qx: _quat.x,
        qy: _quat.y,
        qz: _quat.z,
        qw: _quat.w,
        sx: 0.128,
        sy: 0.015,
        sz: 0.014
      });
    }

    body.add(buildInstanced(GEO_TAPER_ROLLER, MAT.bearingBall, rollerItems));
    body.add(buildInstanced(GEO_UNIT_BOX, MAT.needleCage, cageBarItems));
    body.add(enableShadows(new THREE.Mesh(GEO_TAPER_CAGE_RING_S, MAT.needleCage)));
    body.add(enableShadows(new THREE.Mesh(GEO_TAPER_CAGE_RING_L, MAT.needleCage)));

    group.add(body);
    return group;
  }

  // ===========================================================================
  // 9B. CRANKBEARING PART 2: Crank Eccentric Needle Roller Bearings (3 A + 3 B)
  // ===========================================================================
  function buildNeedleBearing(crankIndex, isDiscB) {
    var angle = CRANK_ANGLES[crankIndex];
    var eccY = isDiscB ? -CYCLO_ECC : CYCLO_ECC;
    var xMid = isDiscB ? (X_CYCLO_B0 + X_CYCLO_B1) * 0.5 : (X_CYCLO_A0 + X_CYCLO_A1) * 0.5;

    var group = new THREE.Group();
    group.name = (isDiscB ? 'DiscB' : 'DiscA') + '_Needle_Bearing_' + crankIndex;
    // Centered on exact assembled Cam A (+e) or Cam B (-e) axis for zero interpenetration
    group.position.set(xMid, CRANK_R * Math.cos(angle) + eccY, CRANK_R * Math.sin(angle));

    var needleCount = 20;
    var needleItems = [];
    var barItems = [];
    for (var i = 0; i < needleCount; i++) {
      var a = (i / needleCount) * TWO_PI;
      needleItems.push({
        x: 0,
        y: NEEDLE_PITCH_R * Math.cos(a),
        z: NEEDLE_PITCH_R * Math.sin(a)
      });

      var ab = ((i + 0.5) / needleCount) * TWO_PI;
      barItems.push({
        x: 0,
        y: NEEDLE_PITCH_R * Math.cos(ab),
        z: NEEDLE_PITCH_R * Math.sin(ab),
        rx: ab,
        sx: 0.128,
        sy: 0.016,
        sz: 0.011
      });
    }

    group.add(buildInstanced(GEO_CRANK_NEEDLE, MAT.bearingBall, needleItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.needleCage, barItems));
    group.add(buildInstanced(GEO_NEEDLE_CAGE_RING, MAT.needleCage, [
      { x: -0.063, y: 0, z: 0 },
      { x: 0.063, y: 0, z: 0 }
    ]));

    return group;
  }

  // ===========================================================================
  // 10. SEAL: Front Output Lip Oil Seal, Input Shaft Lip Seal & Rear O-Ring
  // ===========================================================================
  function buildLipOilSeal(name, x0, x1, rIn, rOut, segs) {
    var group = new THREE.Group();
    group.name = name;

    var w = x1 - x0;
    var rMid = rIn + (rOut - rIn) * 0.52;

    // 1. Stamped zinc-plated steel outer reinforcing U-shell
    var shellGeo = createTurnedX([
      [x0 + 0.004, rOut - 0.004],
      [x0 + 0.008, rOut],
      [x1 - 0.008, rOut],
      [x1 - 0.004, rOut - 0.004],
      [x1 - 0.004, rMid + 0.012],
      [x1 - 0.018, rMid + 0.012],
      [x1 - 0.018, rOut - 0.018],
      [x0 + 0.004, rOut - 0.018],
      [x0 + 0.004, rOut - 0.004]
    ], segs);
    group.add(enableShadows(new THREE.Mesh(shellGeo, MAT.sealShell)));

    // 2. Molded FKM Viton elastomer dual-lip sealing body (main oil lip + outer dust lip)
    var lipGeo = createTurnedX([
      [x0, rOut - 0.016],
      [x1 - 0.016, rOut - 0.016],
      [x1 - 0.016, rMid + 0.014],
      [x1, rMid + 0.014],
      [x1, rIn + 0.022],
      [x1 - w * 0.16, rIn + 0.002], // Outer dust exclusion lip
      [x0 + w * 0.52, rIn + 0.028], // Inter-lip grease pocket
      [x0 + w * 0.22, rIn],         // Primary spring-loaded oil sealing lip
      [x0, rIn + 0.036],
      [x0, rIn + 0.056],            // Garter spring cavity wall
      [x0 + w * 0.45, rIn + 0.056],
      [x0 + w * 0.45, rMid],
      [x0, rMid],
      [x0, rOut - 0.016]
    ], segs);
    group.add(enableShadows(new THREE.Mesh(lipGeo, MAT.sealElastomer)));

    // 3. Coiled stainless garter spring nested inside the primary lip groove
    var springR = rIn + 0.034;
    var springTube = Math.min(0.011, (rOut - rIn) * 0.055);
    var springGeo = new THREE.TorusGeometry(springR, springTube, 8, segs);
    springGeo.rotateY(Math.PI * 0.5);
    springGeo.translate(x0 + w * 0.26, 0, 0);
    group.add(enableShadows(new THREE.Mesh(springGeo, MAT.sealSpring)));

    return group;
  }

  function buildRearHousingORing() {
    var group = new THREE.Group();
    group.name = 'Rear_Housing_ORing_Seal';

    var oRingGeo = new THREE.TorusGeometry(1.442, 0.020, 12, 60);
    oRingGeo.rotateY(Math.PI * 0.5);
    oRingGeo.translate(-0.486, 0, 0);
    group.add(enableShadows(new THREE.Mesh(oRingGeo, MAT.sealElastomer)));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable RV Reducer Parts
  // Allowed IDs ONLY:
  // 'input', 'planet', 'crank', 'cyclo', 'pins', 'housing',
  // 'carrier', 'mainbearing', 'crankbearing', 'seal'
  // ===========================================================================
  var parts = [];
  var k, ang, cy, cz;

  // 1. Input Pinion / Sun Gear Shaft (far left, -X)
  parts.push({
    id: 'input',
    obj: buildInputShaft(),
    ex: [-2.98, 0, 0]
  });

  // 2. Input Shaft Lip Oil Seal
  parts.push({
    id: 'seal',
    obj: buildLipOilSeal('Input_Shaft_Oil_Seal', -0.860, -0.770, 0.212, 0.415, 36),
    ex: [-2.38, 0, 0]
  });

  // 3. Three (3) Stage-1 Planetary Spur Gears (axial pull + symmetric radial bloom)
  for (k = 0; k < 3; k++) {
    ang = CRANK_ANGLES[k];
    cy = Math.cos(ang);
    cz = Math.sin(ang);
    parts.push({
      id: 'planet',
      obj: buildPlanetGear(k),
      ex: [-2.20, 0.32 * cy, 0.32 * cz]
    });
  }

  // 4. Three (3) Rear Crankshaft Tapered Roller Bearings
  for (k = 0; k < 3; k++) {
    ang = CRANK_ANGLES[k];
    cy = Math.cos(ang);
    cz = Math.sin(ang);
    parts.push({
      id: 'crankbearing',
      obj: buildTaperedBearing(k, false),
      ex: [-2.06, 0.22 * cy, 0.22 * cz]
    });
  }

  // 5. Rear Carrier Support Flange + 3 Clamping Cap Screws
  parts.push({
    id: 'carrier',
    obj: buildRearCarrier(),
    ex: [-1.66, 0, 0]
  });

  // 6. Rear Main Angular-Contact Ball Bearing
  parts.push({
    id: 'mainbearing',
    obj: buildMainBearing(false),
    ex: [-1.26, 0, 0]
  });

  // 7. Cycloidal Disc A (23-lobe epitrochoid, +e eccentric phase)
  parts.push({
    id: 'cyclo',
    obj: buildCycloDisc(false),
    ex: [-1.12, 0, 0]
  });

  // 8. Three (3) Crankshaft Needle Roller Bearings for Cycloidal Disc A
  for (k = 0; k < 3; k++) {
    ang = CRANK_ANGLES[k];
    cy = Math.cos(ang);
    cz = Math.sin(ang);
    parts.push({
      id: 'crankbearing',
      obj: buildNeedleBearing(k, false),
      ex: [-0.78, 0.30 * cy, 0.30 * cz]
    });
  }

  // 9. Rear Housing-to-Motor Flange O-Ring Seal
  parts.push({
    id: 'seal',
    obj: buildRearHousingORing(),
    ex: [-0.25, 0, 0]
  });

  // 10. Pin-Gear Housing (24 carved pin grooves, bolted flange, brass oil plugs)
  parts.push({
    id: 'housing',
    obj: buildHousing(),
    ex: [-0.15, 0, 0]
  });

  // 11. Three (3) Dual-Eccentric Crankshafts (bloom symmetrically outside housing)
  for (k = 0; k < 3; k++) {
    ang = CRANK_ANGLES[k];
    cy = Math.cos(ang);
    cz = Math.sin(ang);
    parts.push({
      id: 'crank',
      obj: buildCrankshaft(k),
      ex: [-0.15, 1.55 * cy, 1.55 * cz]
    });
  }

  // 12. Ring of 24 Precision Needle Pins
  parts.push({
    id: 'pins',
    obj: buildNeedlePins(),
    ex: [0.84, 0, 0]
  });

  // 13. Cycloidal Disc B (23-lobe epitrochoid, 180-deg offset -e phase)
  parts.push({
    id: 'cyclo',
    obj: buildCycloDisc(true),
    ex: [1.22, 0, 0]
  });

  // 14. Three (3) Crankshaft Needle Roller Bearings for Cycloidal Disc B
  for (k = 0; k < 3; k++) {
    ang = CRANK_ANGLES[k];
    cy = Math.cos(ang);
    cz = Math.sin(ang);
    parts.push({
      id: 'crankbearing',
      obj: buildNeedleBearing(k, true),
      ex: [1.56, 0.30 * cy, 0.30 * cz]
    });
  }

  // 15. Front Main Angular-Contact Ball Bearing
  parts.push({
    id: 'mainbearing',
    obj: buildMainBearing(true),
    ex: [1.66, 0, 0]
  });

  // 16. Front Large-Diameter Output Lip Oil Seal
  parts.push({
    id: 'seal',
    obj: buildLipOilSeal('Front_Output_Oil_Seal', 0.460, 0.540, 1.120, 1.378, 52),
    ex: [1.80, 0, 0]
  });

  // 17. Three (3) Front Crankshaft Tapered Roller Bearings
  for (k = 0; k < 3; k++) {
    ang = CRANK_ANGLES[k];
    cy = Math.cos(ang);
    cz = Math.sin(ang);
    parts.push({
      id: 'crankbearing',
      obj: buildTaperedBearing(k, true),
      ex: [2.24, 0.22 * cy, 0.22 * cz]
    });
  }

  // 18. Front Output Carrier Flange + 3 Integral Fan-Shaped Columns (far right, +X)
  parts.push({
    id: 'carrier',
    obj: buildFrontCarrier(),
    ex: [2.98, 0, 0]
  });

  return parts;
};
