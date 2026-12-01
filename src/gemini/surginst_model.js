window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Wristed Surgical Instrument - Procedural 3D Exploded Model (Three.js r128 UMD)
// Generic neutral engineering schematic: proximal housing, 4 drive discs & capstans,
// multi-stage guide & wrist pulleys, 8-strand tungsten cable harness, slender hollow
// shaft, 2-stage articulated wrist clevis, and opposing serrated jaws.
window.GEMINI_MODELS.surginst = function (THREE) {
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
  // Shared Material Palette (MeshStandardMaterial ONLY, neutral engineering tones)
  // Medium-high lightness for crisp readability on both dark and light backdrops
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    housingShell:   stdMat(0xd6dee6, 0.36, 0.12),
    housingTrim:    stdMat(0x9eabba, 0.34, 0.28),
    housingChassis: stdMat(0xb2bdc8, 0.30, 0.68),
    housingDark:    stdMat(0x627282, 0.48, 0.22),
    releaseBtn:     stdMat(0x5e98ab, 0.36, 0.18),

    steelBright:    stdMat(0xccd6e0, 0.22, 0.84),
    steelSatin:     stdMat(0xb4c0cc, 0.30, 0.78),
    steelDark:      stdMat(0x7e8d9c, 0.32, 0.72),

    shaftJacket:    stdMat(0x6c7e90, 0.42, 0.18),
    shaftRing:      stdMat(0xc4cfd9, 0.26, 0.78),

    discBody:       stdMat(0xc4ced8, 0.32, 0.36),
    discHub:        stdMat(0x8e9ca9, 0.28, 0.74),
    capstan:        stdMat(0xd4aa66, 0.26, 0.78),

    pulleyBrass:    stdMat(0xdab064, 0.24, 0.80),
    pulleySteel:    stdMat(0xbcc8d4, 0.24, 0.82),

    cablePrimary:   stdMat(0xd2dbe4, 0.26, 0.82),
    cableSecondary: stdMat(0x9fb5ca, 0.28, 0.78),
    goldContact:    stdMat(0xdeb456, 0.24, 0.82)
  };

  // ---------------------------------------------------------------------------
  // Custom Smooth-Corner Polyline Curve (ES6 class extends THREE.Curve)
  // Keeps shaft cable runs dead-straight while rounding corners cleanly over pulleys
  // ---------------------------------------------------------------------------
  class CablePathCurve extends THREE.Curve {
    constructor(points, cornerRadius) {
      super();
      this.pts = [];
      for (var i = 0; i < points.length; i++) {
        this.pts.push(new THREE.Vector3(points[i][0], points[i][1], points[i][2]));
      }
      this.radius = cornerRadius || 0.032;
      this.segments = [];
      this.totalLen = 0;
      this._buildSegments();
    }

    _buildSegments() {
      var pts = this.pts;
      var n = pts.length;
      if (n < 2) return;

      var prevEnd = pts[0].clone();
      for (var i = 1; i < n - 1; i++) {
        var pPrev = pts[i - 1];
        var pCurr = pts[i];
        var pNext = pts[i + 1];

        var vIn = new THREE.Vector3().subVectors(pCurr, pPrev);
        var vOut = new THREE.Vector3().subVectors(pNext, pCurr);
        var lenIn = vIn.length();
        var lenOut = vOut.length();
        if (lenIn < 1e-5 || lenOut < 1e-5) continue;

        vIn.divideScalar(lenIn);
        vOut.divideScalar(lenOut);

        var cut = Math.min(this.radius, lenIn * 0.42, lenOut * 0.42);
        var pStartCorner = pCurr.clone().addScaledVector(vIn, -cut);
        var pEndCorner = pCurr.clone().addScaledVector(vOut, cut);

        var straightLen = prevEnd.distanceTo(pStartCorner);
        if (straightLen > 1e-5) {
          this.segments.push({
            kind: 'line',
            a: prevEnd.clone(),
            b: pStartCorner.clone(),
            len: straightLen
          });
          this.totalLen += straightLen;
        }

        var quadLen = pStartCorner.distanceTo(pCurr) * 0.5 + pCurr.distanceTo(pEndCorner) * 0.5;
        if (quadLen > 1e-5) {
          this.segments.push({
            kind: 'quad',
            a: pStartCorner.clone(),
            c: pCurr.clone(),
            b: pEndCorner.clone(),
            len: quadLen
          });
          this.totalLen += quadLen;
        }
        prevEnd = pEndCorner;
      }

      var lastLen = prevEnd.distanceTo(pts[n - 1]);
      if (lastLen > 1e-5) {
        this.segments.push({
          kind: 'line',
          a: prevEnd.clone(),
          b: pts[n - 1].clone(),
          len: lastLen
        });
        this.totalLen += lastLen;
      }
    }

    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      if (this.segments.length === 0 || this.totalLen <= 0) {
        return out.copy(this.pts[0] || out.set(0, 0, 0));
      }
      var targetDist = Math.max(0, Math.min(1, t)) * this.totalLen;
      var acc = 0;
      for (var i = 0; i < this.segments.length; i++) {
        var seg = this.segments[i];
        if (targetDist <= acc + seg.len || i === this.segments.length - 1) {
          var u = seg.len > 1e-6 ? Math.max(0, Math.min(1, (targetDist - acc) / seg.len)) : 0;
          if (seg.kind === 'line') {
            out.lerpVectors(seg.a, seg.b, u);
          } else {
            var inv = 1 - u;
            out.set(
              inv * inv * seg.a.x + 2 * inv * u * seg.c.x + u * u * seg.b.x,
              inv * inv * seg.a.y + 2 * inv * u * seg.c.y + u * u * seg.b.y,
              inv * inv * seg.a.z + 2 * inv * u * seg.c.z + u * u * seg.b.z
            );
          }
          return out;
        }
        acc += seg.len;
      }
      return out.copy(this.pts[this.pts.length - 1]);
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  // CCW rounded rectangle in XY (after rotateX(-PI/2): shape +Y -> world -Z)
  function createRoundedRectShape(w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var shape = new THREE.Shape();
    shape.moveTo(-hw + rr, -hd);
    shape.lineTo(hw - rr, -hd);
    if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    shape.lineTo(hw, hd - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd + rr);
    if (rr > 0) shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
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

  // CW circular hole path in shape XY coordinates
  function createCircleHolePath(cx, cy, radius, segs) {
    var path = new THREE.Path();
    var s = segs || 20;
    for (var i = 0; i <= s; i++) {
      var a = -(i / s) * Math.PI * 2; // CW
      var x = cx + Math.cos(a) * radius;
      var y = cy + Math.sin(a) * radius;
      if (i === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    path.closePath();
    return path;
  }

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  // Centered at (cx, cz) in world XZ
  function createExtrudedSlab(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR);

    if (opts.rectHoles) {
      for (var i = 0; i < opts.rectHoles.length; i++) {
        var rh = opts.rectHoles[i];
        shape.holes.push(createRoundedHolePath(rh.cx, -rh.cz, rh.w, rh.d, rh.r || 0.02));
      }
    }
    if (opts.circleHoles) {
      for (var j = 0; j < opts.circleHoles.length; j++) {
        var ch = opts.circleHoles[j];
        shape.holes.push(createCircleHolePath(ch.cx, -ch.cz, ch.r, ch.segs || 20));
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
    geo.translate(opts.cx || 0, yBottom + (bevelEnabled ? bevelThickness : 0), opts.cz || 0);
    return geo;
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

  // Precision V-grooved pulley wheel (revolved around Y-axis, centered at Y=0)
  function createPulleyGeometry(outerR, grooveR, boreR, width, radialSegs) {
    var hw = width * 0.5;
    var fl = width * 0.22;
    var pts = [
      new THREE.Vector2(boreR, -hw),
      new THREE.Vector2(outerR - 0.002, -hw),
      new THREE.Vector2(outerR, -hw + 0.002),
      new THREE.Vector2(outerR, -hw + fl),
      new THREE.Vector2(grooveR, 0),
      new THREE.Vector2(outerR, hw - fl),
      new THREE.Vector2(outerR, hw - 0.002),
      new THREE.Vector2(outerR - 0.002, hw),
      new THREE.Vector2(boreR, hw),
      new THREE.Vector2(boreR, -hw)
    ];
    return new THREE.LatheGeometry(pts, radialSegs || 20);
  }

  // Hollow cylindrical tube aligned along the X-axis from x0 to x1
  function createHollowTubeX(x0, x1, rIn, rOut, radialSegs) {
    var len = x1 - x0;
    var bevel = Math.min(0.004, (rOut - rIn) * 0.25, len * 0.05);
    var pts = [
      new THREE.Vector2(rIn, 0),
      new THREE.Vector2(rOut - bevel, 0),
      new THREE.Vector2(rOut, bevel),
      new THREE.Vector2(rOut, len - bevel),
      new THREE.Vector2(rOut - bevel, len),
      new THREE.Vector2(rIn, len),
      new THREE.Vector2(rIn, 0)
    ];
    var geo = new THREE.LatheGeometry(pts, radialSegs || 28);
    // LatheGeometry revolves around +Y (0..len); rotateZ(-PI/2) maps +Y -> +X
    geo.rotateZ(-Math.PI * 0.5);
    geo.translate(x0, 0, 0);
    return geo;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (Assembled bounds: X[-1.92..+1.94], Y[-0.24..+0.26], Z[-0.48..+0.48])
  // Overall max span = 3.86 <= 4.0, centered at origin, Y-axis up
  // ---------------------------------------------------------------------------
  var HSG_X0 = -1.92;
  var HSG_X1 = -0.72;
  var HSG_CX = (HSG_X0 + HSG_X1) * 0.5; // -1.32
  var HSG_W = HSG_X1 - HSG_X0;          // 1.20
  var HSG_D = 0.90;                     // Z in [-0.45, +0.45]

  // 4 Drive Disc centers in world XZ (2x2 symmetric grid inside housing)
  var DISC_SPECS = [
    { name: 'DriveDisc_RL', cx: -1.62, cz: -0.22, ex: [-0.54, -1.55, -0.34], spinDir:  1 },
    { name: 'DriveDisc_RR', cx: -1.62, cz:  0.22, ex: [-0.54, -1.55,  0.34], spinDir: -1 },
    { name: 'DriveDisc_FL', cx: -1.18, cz: -0.22, ex: [-0.18, -1.55, -0.34], spinDir:  1 },
    { name: 'DriveDisc_FR', cx: -1.18, cz:  0.22, ex: [-0.18, -1.55,  0.34], spinDir: -1 }
  ];

  // Shaft & Wrist axial landmarks along +X
  var SHAFT_X0 = -0.72;
  var SHAFT_X1 =  1.08;
  var SHAFT_R_OUT = 0.086;
  var SHAFT_R_IN  = 0.064;

  var WRIST_PITCH_X = 1.28; // Stage 1 horizontal pitch pivot pin (along Z)
  var WRIST_YAW_X   = 1.54; // Stage 2 vertical yaw/jaw pivot pin (along Y)
  var JAW_TIP_X     = 1.94; // Distal tip of serrated jaws

  // Shared unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_HEX_BOLT = new THREE.CylinderGeometry(0.018, 0.018, 0.010, 6);
  var GEO_PULLEY_PROX = createPulleyGeometry(0.044, 0.032, 0.012, 0.022, 20);
  var GEO_PULLEY_WRIST_LG = createPulleyGeometry(0.040, 0.030, 0.016, 0.014, 20);
  var GEO_PULLEY_WRIST_SM = createPulleyGeometry(0.032, 0.023, 0.014, 0.012, 18);

  // ===========================================================================
  // 1A. HOUSING TOP: Upper Instrument Cover Shell + Dual Side Release Buttons
  // ===========================================================================
  function buildHousingTop() {
    var group = new THREE.Group();
    group.name = 'Housing_Upper_Cover';

    // Hollowed lower skirt of upper cover: y = 0.052..0.214 (clears internal capstans & pulleys)
    var skirtGeo = createExtrudedSlab(HSG_W, 0.162, HSG_D, 0.11, 0.052, {
      cx: HSG_CX,
      cz: 0,
      rectHoles: [{ cx: 0, cz: 0, w: HSG_W - 0.12, d: HSG_D - 0.12, r: 0.06 }]
    });
    group.add(enableShadows(new THREE.Mesh(skirtGeo, MAT.housingShell)));

    // Beveled top deck plate: y = 0.214..0.258
    var topDeckGeo = createExtrudedSlab(HSG_W - 0.012, 0.044, HSG_D - 0.012, 0.105, 0.214, {
      cx: HSG_CX,
      cz: 0,
      bevelSize: 0.018,
      bevelThickness: 0.014,
      curveSegments: 8
    });
    group.add(enableShadows(new THREE.Mesh(topDeckGeo, MAT.housingShell)));

    // Raised ergonomic grip spine & recessed engineering rib panel on top deck
    var spineGeo = createExtrudedSlab(0.84, 0.016, 0.36, 0.06, 0.256, {
      cx: -1.36,
      cz: 0,
      bevelSize: 0.006,
      bevelThickness: 0.005,
      curveSegments: 6
    });
    group.add(enableShadows(new THREE.Mesh(spineGeo, MAT.housingTrim)));

    // Tactile grip ribs along the top spine & rear thumb rest
    var gripRibs = [];
    for (var i = 0; i < 9; i++) {
      gripRibs.push({
        x: -1.70 + i * 0.085,
        y: 0.274,
        z: 0,
        sx: 0.022,
        sy: 0.007,
        sz: 0.26
      });
    }
    // Neutral status indicator bar on forward top slope
    gripRibs.push({ x: -0.84, y: 0.260, z: 0, sx: 0.055, sy: 0.008, sz: 0.28 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.releaseBtn, gripRibs));

    // Upper stepped front nose fairing over shaft exit: x = -0.82..-0.70
    var noseGeo = new THREE.CylinderGeometry(0.142, 0.162, 0.12, 20, 1, false, 0, Math.PI);
    noseGeo.rotateZ(-Math.PI * 0.5);
    noseGeo.rotateX(-Math.PI * 0.5);
    var noseMesh = enableShadows(new THREE.Mesh(noseGeo, MAT.housingTrim));
    noseMesh.position.set(-0.76, 0.052, 0);
    group.add(noseMesh);

    // Internal upper bearing bosses (4 sockets that align over the 4 drive capstan stub shafts)
    var bosses = [];
    for (var d = 0; d < DISC_SPECS.length; d++) {
      bosses.push({
        x: DISC_SPECS[d].cx,
        y: 0.185,
        z: DISC_SPECS[d].cz,
        sx: 0.056,
        sy: 0.056,
        sz: 0.056
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.housingChassis, bosses));

    // Flush perimeter M2.5 hex socket cover screws (8 bolts around top deck flange)
    var bolts = [
      { x: -1.82, y: 0.258, z: -0.35 }, { x: -1.82, y: 0.258, z:  0.35 },
      { x: -1.48, y: 0.258, z: -0.38 }, { x: -1.48, y: 0.258, z:  0.38 },
      { x: -1.14, y: 0.258, z: -0.38 }, { x: -1.14, y: 0.258, z:  0.38 },
      { x: -0.82, y: 0.258, z: -0.34 }, { x: -0.82, y: 0.258, z:  0.34 }
    ];
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, bolts));

    // Dual Side Release Buttons (on -Z and +Z flanks, ergonomic ribbed latch tabs)
    var btnRibs = [];
    for (var s = -1; s <= 1; s += 2) {
      // Recessed bezel frame
      group.add(makeBoxMesh(0.28, 0.115, 0.024, MAT.housingDark, -1.56, 0.132, s * 0.448));
      // Spring-loaded release button pad
      var btnGeo = createExtrudedSlab(0.23, 0.088, 0.036, 0.016, 0.088, {
        cx: -1.56,
        cz: s * 0.464,
        bevelSize: 0.005,
        bevelThickness: 0.005,
        curveSegments: 6
      });
      group.add(enableShadows(new THREE.Mesh(btnGeo, MAT.releaseBtn)));

      // Fine tactile ridges on outer button face
      for (var r = -3; r <= 3; r++) {
        btnRibs.push({
          x: -1.56 + r * 0.026,
          y: 0.132,
          z: s * 0.483,
          sx: 0.009,
          sy: 0.062,
          sz: 0.006
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.housingShell, btnRibs));

    // Side parting-line accent trim strips
    group.add(makeBoxMesh(0.62, 0.014, 0.014, MAT.housingTrim, -1.08, 0.060, -0.452));
    group.add(makeBoxMesh(0.62, 0.014, 0.014, MAT.housingTrim, -1.08, 0.060,  0.452));

    return group;
  }

  // ===========================================================================
  // 1B. HOUSING BASE: Lower Chassis Plate with 4 Real Drive Disc Bores & Nose Saddle
  // ===========================================================================
  function buildHousingBase() {
    var group = new THREE.Group();
    group.name = 'Housing_Lower_Chassis';

    // 4 real circular bores in the chassis plate aligned with the 4 drive discs
    var discHoles = [];
    for (var i = 0; i < DISC_SPECS.length; i++) {
      discHoles.push({
        cx: DISC_SPECS[i].cx - HSG_CX,
        cz: DISC_SPECS[i].cz,
        r: 0.152,
        segs: 24
      });
    }

    // Main machined aluminum chassis floor plate: y = -0.140..-0.090
    var floorGeo = createExtrudedSlab(HSG_W - 0.016, 0.050, HSG_D - 0.016, 0.10, -0.140, {
      cx: HSG_CX,
      cz: 0,
      circleHoles: discHoles,
      curveSegments: 8
    });
    group.add(enableShadows(new THREE.Mesh(floorGeo, MAT.housingChassis)));

    // Lower underside mounting skirt rim (frames the 4 drive discs on the bottom face): y = -0.198..-0.140
    var lowerRimGeo = createExtrudedSlab(HSG_W, 0.058, HSG_D, 0.11, -0.198, {
      cx: HSG_CX,
      cz: 0,
      rectHoles: [{ cx: 0, cz: 0, w: HSG_W - 0.12, d: HSG_D - 0.12, r: 0.06 }]
    });
    group.add(enableShadows(new THREE.Mesh(lowerRimGeo, MAT.housingShell)));

    // Upper perimeter mating wall of lower chassis: y = -0.090..+0.050
    var upperRimGeo = createExtrudedSlab(HSG_W, 0.140, HSG_D, 0.11, -0.090, {
      cx: HSG_CX,
      cz: 0,
      rectHoles: [{ cx: 0, cz: 0, w: HSG_W - 0.12, d: HSG_D - 0.12, r: 0.06 }]
    });
    group.add(enableShadows(new THREE.Mesh(upperRimGeo, MAT.housingShell)));

    // Internal machined bearing ring bezels around each of the 4 disc bores
    var ringGeo = new THREE.TorusGeometry(0.152, 0.011, 8, 24);
    ringGeo.rotateX(Math.PI * 0.5);
    var ringItems = [];
    for (var d = 0; d < DISC_SPECS.length; d++) {
      ringItems.push({ x: DISC_SPECS[d].cx, y: -0.090, z: DISC_SPECS[d].cz });
    }
    group.add(buildInstanced(ringGeo, MAT.steelSatin, ringItems));

    // Internal longitudinal stiffening rib between left & right drive banks (keeps central cable alley clean)
    group.add(makeBoxMesh(0.76, 0.022, 0.060, MAT.housingTrim, -1.40, -0.079, 0));

    // Front shaft mounting bulkhead collar (hollow bore so shaft passes cleanly without clipping)
    var noseCollar = enableShadows(new THREE.Mesh(
      createHollowTubeX(-0.82, -0.70, 0.098, 0.146, 24),
      MAT.housingChassis
    ));
    group.add(noseCollar);

    // Underside generic sterile-interface guide rails & 6-pin gold electrical ID contact pad array
    group.add(makeBoxMesh(0.96, 0.016, 0.028, MAT.housingDark, -1.32, -0.204, -0.415));
    group.add(makeBoxMesh(0.96, 0.016, 0.028, MAT.housingDark, -1.32, -0.204,  0.415));

    // Contact carrier block at rear underside
    group.add(makeBoxMesh(0.068, 0.016, 0.24, MAT.housingDark, -1.82, -0.148, 0));
    var contactPins = [];
    for (var p = 0; p < 6; p++) {
      contactPins.push({
        x: -1.82,
        y: -0.158,
        z: -0.085 + p * 0.034,
        sx: 0.014,
        sy: 0.008,
        sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.goldContact, contactPins));

    return group;
  }

  // ===========================================================================
  // 2. DISC: 4 Drive Coupling Discs & Helical-Grooved Capstan Spools
  // ===========================================================================
  function buildDriveDisc(spec) {
    var group = new THREE.Group();
    group.name = spec.name;
    group.position.set(spec.cx, 0, spec.cz);

    // 1. Underside Drive Coupling Disc Body: y = -0.204..-0.144 (revolved stepped profile)
    var discPts = [
      new THREE.Vector2(0.000, -0.194),
      new THREE.Vector2(0.118, -0.194),
      new THREE.Vector2(0.126, -0.204),
      new THREE.Vector2(0.140, -0.204),
      new THREE.Vector2(0.144, -0.198),
      new THREE.Vector2(0.144, -0.146),
      new THREE.Vector2(0.136, -0.144),
      new THREE.Vector2(0.095, -0.144),
      new THREE.Vector2(0.095, -0.088),
      new THREE.Vector2(0.000, -0.088)
    ];
    var discBody = enableShadows(new THREE.Mesh(
      new THREE.LatheGeometry(discPts, 28),
      MAT.discBody
    ));
    group.add(discBody);

    // 2. Underside Generic Dual-Dog Mechanical Coupling Interface (cross-bar + 2 engagement pins)
    group.add(makeBoxMesh(0.190, 0.016, 0.034, MAT.discHub, 0, -0.200, 0));
    var dogPins = [
      { x: -0.068, y: -0.206, z: 0, sx: 0.016, sy: 0.016, sz: 0.016 },
      { x:  0.068, y: -0.206, z: 0, sx: 0.016, sy: 0.016, sz: 0.016 },
      { x:  0.000, y: -0.204, z: 0, sx: 0.024, sy: 0.012, sz: 0.024 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelBright, dogPins));

    // Perimeter indexing teeth around coupling rim (12 radial notches)
    var knurls = [];
    for (var k = 0; k < 12; k++) {
      var a = (k / 12) * Math.PI * 2;
      knurls.push({
        x: Math.cos(a) * 0.143,
        y: -0.172,
        z: Math.sin(a) * 0.143,
        sx: 0.010,
        sy: 0.038,
        sz: 0.012,
        ry: -a
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.discHub, knurls));

    // 3. Bearing Collar passing through chassis bore: y = -0.138..-0.092
    var bearingRing = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.122, 0.122, 0.032, 24),
      MAT.steelSatin
    ));
    bearingRing.position.set(0, -0.115, 0);
    group.add(bearingRing);

    // 4. Upper Capstan Winding Spool: y = -0.088..+0.048
    var spoolPts = [
      new THREE.Vector2(0.000, -0.088),
      new THREE.Vector2(0.116, -0.088),
      new THREE.Vector2(0.118, -0.084),
      new THREE.Vector2(0.118, -0.072),
      new THREE.Vector2(0.082, -0.068),
      new THREE.Vector2(0.082,  0.028),
      new THREE.Vector2(0.118,  0.032),
      new THREE.Vector2(0.118,  0.044),
      new THREE.Vector2(0.114,  0.048),
      new THREE.Vector2(0.032,  0.048),
      new THREE.Vector2(0.032,  0.070),
      new THREE.Vector2(0.026,  0.074),
      new THREE.Vector2(0.000,  0.074)
    ];
    var spoolMesh = enableShadows(new THREE.Mesh(
      new THREE.LatheGeometry(spoolPts, 28),
      MAT.capstan
    ));
    group.add(spoolMesh);

    // Wound tungsten wire coils wrapped tightly around the capstan barrel (6 turns)
    var coilGeo = new THREE.TorusGeometry(0.086, 0.0055, 6, 24);
    coilGeo.rotateX(Math.PI * 0.5);
    var coils = [];
    for (var c = 0; c < 6; c++) {
      coils.push({ x: 0, y: -0.056 + c * 0.015, z: 0 });
    }
    group.add(buildInstanced(coilGeo, MAT.cablePrimary, coils));

    // Top retaining hex-socket cap screw & cable anchor clamp
    var topBolt = enableShadows(new THREE.Mesh(GEO_HEX_BOLT, MAT.steelDark));
    topBolt.position.set(0, 0.076, 0);
    group.add(topBolt);

    group.add(makeBoxMesh(0.026, 0.012, 0.022, MAT.steelBright, 0.076, 0.052, 0));

    // Subtle rotation during explode to demonstrate capstan actuation
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      group.rotation.y = spec.spinDir * 0.65 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3A. PULLEY (PROXIMAL): Housing Guide & Tensioner Pulley Bank
  // Redirects the 8 cables from the 4 capstans into the central hollow shaft
  // ===========================================================================
  function buildHousingPulleys() {
    var group = new THREE.Group();
    group.name = 'Proximal_Housing_Pulleys';

    // Machined aluminum pulley carrier manifold spanning across the front housing bay
    group.add(makeBoxMesh(0.11, 0.016, 0.56, MAT.housingChassis, -0.92, -0.068, 0));
    group.add(makeBoxMesh(0.11, 0.016, 0.56, MAT.housingChassis, -0.92,  0.048, 0));
    // Vertical side tie-posts joining upper and lower manifold plates
    group.add(makeBoxMesh(0.08, 0.116, 0.028, MAT.steelSatin, -0.92, -0.010, -0.265));
    group.add(makeBoxMesh(0.08, 0.116, 0.028, MAT.steelSatin, -0.92, -0.010,  0.265));

    // Rear tensioner cross-bridge between rear and front capstans
    group.add(makeBoxMesh(0.065, 0.014, 0.24, MAT.housingChassis, -1.40, -0.068, 0));
    group.add(makeBoxMesh(0.065, 0.014, 0.24, MAT.housingChassis, -1.40,  0.048, 0));

    var pulleyItems = [];
    var axleItems = [];

    // 8 Front funneling guide pulleys (4 vertical shafts x 2 stacked brass pulleys each)
    var frontZs = [-0.185, -0.088, 0.088, 0.185];
    var frontXs = [-0.94, -0.89, -0.89, -0.94];
    for (var i = 0; i < frontZs.length; i++) {
      var px = frontXs[i];
      var pz = frontZs[i];
      pulleyItems.push({ x: px, y: -0.032, z: pz, sx: 0.92, sy: 1.0, sz: 0.92 });
      pulleyItems.push({ x: px, y:  0.016, z: pz, sx: 0.92, sy: 1.0, sz: 0.92 });
      axleItems.push({ x: px, y: -0.010, z: pz, sx: 0.011, sy: 0.136, sz: 0.011 });
    }

    // 4 Rear tensioner idler pulleys (2 vertical shafts x 2 stacked pulleys at x = -1.40)
    var rearZs = [-0.068, 0.068];
    for (var j = 0; j < rearZs.length; j++) {
      var rz = rearZs[j];
      pulleyItems.push({ x: -1.40, y: -0.032, z: rz, sx: 0.85, sy: 0.95, sz: 0.85 });
      pulleyItems.push({ x: -1.40, y:  0.016, z: rz, sx: 0.85, sy: 0.95, sz: 0.85 });
      axleItems.push({ x: -1.40, y: -0.010, z: rz, sx: 0.010, sy: 0.132, sz: 0.010 });
    }

    group.add(buildInstanced(GEO_PULLEY_PROX, MAT.pulleyBrass, pulleyItems));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelBright, axleItems));

    // Tiny retaining E-clip washers on top of every pulley axle
    var clips = [];
    for (var c = 0; c < axleItems.length; c++) {
      clips.push({
        x: axleItems[c].x,
        y: 0.058,
        z: axleItems[c].z,
        sx: 0.018,
        sy: 0.005,
        sz: 0.018
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelDark, clips));

    return group;
  }

  // ===========================================================================
  // 3B. PULLEY (DISTAL): Articulated Wrist Idler & Drive Pulley Cluster
  // Coaxial pulley stacks around both the Stage 1 Pitch Pin and Stage 2 Yaw Pin
  // ===========================================================================
  function buildWristPulleys() {
    var group = new THREE.Group();
    group.name = 'Distal_Wrist_Pulleys';

    // Stage 1 Pitch-Axis Pulleys (axis along Z, so rotateX(PI/2) aligns Lathe Y -> Z)
    var pitchPulleys = [
      // 4 outer idler sheaves guiding jaw/yaw cables across the pitch joint
      { x: WRIST_PITCH_X, y: 0, z: -0.044, rx: Math.PI * 0.5 },
      { x: WRIST_PITCH_X, y: 0, z: -0.030, rx: Math.PI * 0.5 },
      { x: WRIST_PITCH_X, y: 0, z:  0.030, rx: Math.PI * 0.5 },
      { x: WRIST_PITCH_X, y: 0, z:  0.044, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_PULLEY_WRIST_LG, MAT.pulleyBrass, pitchPulleys));

    // Intermediate guide rollers inside the proximal wrist throat (x = 1.18)
    var throatRollers = [
      { x: 1.18, y: -0.034, z: -0.034, rx: Math.PI * 0.5, sx: 0.62, sy: 0.85, sz: 0.62 },
      { x: 1.18, y:  0.034, z: -0.034, rx: Math.PI * 0.5, sx: 0.62, sy: 0.85, sz: 0.62 },
      { x: 1.18, y: -0.034, z:  0.034, rx: Math.PI * 0.5, sx: 0.62, sy: 0.85, sz: 0.62 },
      { x: 1.18, y:  0.034, z:  0.034, rx: Math.PI * 0.5, sx: 0.62, sy: 0.85, sz: 0.62 }
    ];
    group.add(buildInstanced(GEO_PULLEY_WRIST_SM, MAT.pulleySteel, throatRollers));

    // Stage 2 Yaw/Jaw-Axis Pulleys (axis along Y, coaxial with vertical jaw pivot at x = 1.54)
    var yawPulleys = [
      { x: WRIST_YAW_X, y: -0.043, z: 0 },
      { x: WRIST_YAW_X, y:  0.043, z: 0 }
    ];
    group.add(buildInstanced(GEO_PULLEY_WRIST_SM, MAT.pulleyBrass, yawPulleys));

    // Precision bronze thrust washers flanking the wrist pulleys
    var washers = [
      { x: WRIST_PITCH_X, y: 0, z: -0.052, rx: Math.PI * 0.5, sx: 0.028, sy: 0.004, sz: 0.028 },
      { x: WRIST_PITCH_X, y: 0, z:  0.052, rx: Math.PI * 0.5, sx: 0.028, sy: 0.004, sz: 0.028 },
      { x: WRIST_YAW_X,   y: -0.050, z: 0, sx: 0.026, sy: 0.004, sz: 0.026 },
      { x: WRIST_YAW_X,   y:  0.050, z: 0, sx: 0.026, sy: 0.004, sz: 0.026 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.goldContact, washers));

    return group;
  }

  // ===========================================================================
  // 4. CABLE: 8-Strand Tungsten Drive Cable Harness (4 Antagonistic Pairs)
  // Runs cleanly from the 4 capstans, over proximal pulleys, through the hollow
  // shaft lumen (r = 0.038 < r_in = 0.064), and over wrist pulleys to the jaws
  // ===========================================================================
  function buildCableBundle() {
    var group = new THREE.Group();
    group.name = 'Tungsten_Cable_Harness';

    var R_CABLE = 0.0056;
    var R_LUMEN = 0.038;

    // 8 angular positions inside the hollow shaft lumen (evenly spaced around circle)
    // Indices 0..3: Jaw Left/Right pairs (bright tungsten); 4..7: Wrist Pitch/Yaw pairs (cool titanium)
    var cableDefs = [
      // Pair 0 (Left Jaw antagonistic pair — Front-Left capstan -> distal jaw hub)
      {
        mat: MAT.cablePrimary,
        pts: [
          [-1.18,  0.016, -0.138],
          [-0.94,  0.016, -0.150],
          [-0.78,  0.016, -0.035],
          [ 1.12,  0.016, -0.035],
          [ 1.28,  0.032, -0.044],
          [ 1.44,  0.020, -0.034],
          [ 1.54,  0.018, -0.040]
        ]
      },
      {
        mat: MAT.cablePrimary,
        pts: [
          [-1.18, -0.032, -0.298],
          [-0.94, -0.032, -0.220],
          [-0.78, -0.016, -0.035],
          [ 1.12, -0.016, -0.035],
          [ 1.28, -0.032, -0.044],
          [ 1.44, -0.018, -0.034],
          [ 1.54, -0.018, -0.040]
        ]
      },
      // Pair 1 (Right Jaw antagonistic pair — Front-Right capstan -> distal jaw hub)
      {
        mat: MAT.cablePrimary,
        pts: [
          [-1.18,  0.016,  0.138],
          [-0.94,  0.016,  0.150],
          [-0.78,  0.016,  0.035],
          [ 1.12,  0.016,  0.035],
          [ 1.28,  0.032,  0.044],
          [ 1.44,  0.020,  0.034],
          [ 1.54,  0.018,  0.040]
        ]
      },
      {
        mat: MAT.cablePrimary,
        pts: [
          [-1.18, -0.032,  0.298],
          [-0.94, -0.032,  0.220],
          [-0.78, -0.016,  0.035],
          [ 1.12, -0.016,  0.035],
          [ 1.28, -0.032,  0.044],
          [ 1.44, -0.018,  0.034],
          [ 1.54, -0.018,  0.040]
        ]
      },
      // Pair 2 (Wrist Pitch antagonistic pair — Rear-Left capstan -> wrist pitch clevis)
      {
        mat: MAT.cableSecondary,
        pts: [
          [-1.62,  0.016, -0.138],
          [-1.40,  0.016, -0.102],
          [-0.89,  0.016, -0.056],
          [-0.76,  0.035, -0.015],
          [ 1.12,  0.035, -0.015],
          [ 1.28,  0.034, -0.030],
          [ 1.38,  0.018, -0.022]
        ]
      },
      {
        mat: MAT.cableSecondary,
        pts: [
          [-1.62, -0.032, -0.138],
          [-1.40, -0.032, -0.102],
          [-0.89, -0.032, -0.056],
          [-0.76, -0.035, -0.015],
          [ 1.12, -0.035, -0.015],
          [ 1.28, -0.034, -0.030],
          [ 1.38, -0.018, -0.022]
        ]
      },
      // Pair 3 (Wrist Yaw antagonistic pair — Rear-Right capstan -> distal yaw drum)
      {
        mat: MAT.cableSecondary,
        pts: [
          [-1.62,  0.016,  0.138],
          [-1.40,  0.016,  0.102],
          [-0.89,  0.016,  0.056],
          [-0.76,  0.035,  0.015],
          [ 1.12,  0.035,  0.015],
          [ 1.28,  0.034,  0.030],
          [ 1.46,  0.043,  0.024],
          [ 1.54,  0.043,  0.026]
        ]
      },
      {
        mat: MAT.cableSecondary,
        pts: [
          [-1.62, -0.032,  0.138],
          [-1.40, -0.032,  0.102],
          [-0.89, -0.032,  0.056],
          [-0.76, -0.035,  0.015],
          [ 1.12, -0.035,  0.015],
          [ 1.28, -0.034,  0.030],
          [ 1.46, -0.043,  0.024],
          [ 1.54, -0.043,  0.026]
        ]
      }
    ];

    var crimpItems = [];
    for (var i = 0; i < cableDefs.length; i++) {
      var def = cableDefs[i];
      var curve = new CablePathCurve(def.pts, 0.034);
      var tubeGeo = new THREE.TubeGeometry(curve, 64, R_CABLE, 6, false);
      group.add(enableShadows(new THREE.Mesh(tubeGeo, def.mat)));

      // Swaged gold-brass crimp ferrule at the distal termination end
      var lastPt = def.pts[def.pts.length - 1];
      crimpItems.push({
        x: lastPt[0],
        y: lastPt[1],
        z: lastPt[2],
        rx: 0,
        ry: 0,
        rz: Math.PI * 0.5,
        sx: 0.0095,
        sy: 0.024,
        sz: 0.0095
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.goldContact, crimpItems));

    // Internal cable spacer guide rings along the shaft lumen (3 delicate PTFE/steel spacer rings)
    var spacerGeo = new THREE.TorusGeometry(R_LUMEN + 0.012, 0.005, 6, 20);
    spacerGeo.rotateY(Math.PI * 0.5);
    var spacers = [
      { x: -0.30, y: 0, z: 0 },
      { x:  0.22, y: 0, z: 0 },
      { x:  0.74, y: 0, z: 0 }
    ];
    group.add(buildInstanced(spacerGeo, MAT.housingTrim, spacers));

    return group;
  }

  // ===========================================================================
  // 5. SHAFT: Slender Hollow Endoscopic Shaft Tube with Collars & Depth Marks
  // ===========================================================================
  function buildShaft() {
    var group = new THREE.Group();
    group.name = 'Slender_Instrument_Shaft';

    // 1. Proximal Stainless Mounting Flange & Bayonet Collar: x = -0.72..-0.54
    var proxCollar = enableShadows(new THREE.Mesh(
      createHollowTubeX(SHAFT_X0, -0.60, SHAFT_R_IN, 0.118, 28),
      MAT.steelBright
    ));
    group.add(proxCollar);

    // Strain-relief tapered transition sleeve: x = -0.60..-0.48
    var taperPts = [
      new THREE.Vector2(SHAFT_R_IN, 0.00),
      new THREE.Vector2(0.114, 0.00),
      new THREE.Vector2(0.104, 0.04),
      new THREE.Vector2(0.094, 0.08),
      new THREE.Vector2(SHAFT_R_OUT + 0.002, 0.12),
      new THREE.Vector2(SHAFT_R_IN, 0.12),
      new THREE.Vector2(SHAFT_R_IN, 0.00)
    ];
    var taperGeo = new THREE.LatheGeometry(taperPts, 28);
    taperGeo.rotateZ(-Math.PI * 0.5);
    taperGeo.translate(-0.60, 0, 0);
    group.add(enableShadows(new THREE.Mesh(taperGeo, MAT.housingDark)));

    // Flush irrigation / purge port boss on proximal collar
    var purgeBoss = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.026, 0.055, 14),
      MAT.steelSatin
    ));
    purgeBoss.position.set(-0.66, 0.132, 0);
    group.add(purgeBoss);
    var purgeCap = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.014, 14),
      MAT.releaseBtn
    ));
    purgeCap.position.set(-0.66, 0.162, 0);
    group.add(purgeCap);

    // 2. Main Hollow Insulating Shaft Tube: x = -0.48..+0.94
    var mainTube = enableShadows(new THREE.Mesh(
      createHollowTubeX(-0.48, 0.94, SHAFT_R_IN, SHAFT_R_OUT, 32),
      MAT.shaftJacket
    ));
    group.add(mainTube);

    // Subtle laser-etched depth graduation rings along the shaft (6 rings)
    var ringGeo = new THREE.CylinderGeometry(SHAFT_R_OUT + 0.0018, SHAFT_R_OUT + 0.0018, 0.012, 28, 1, true);
    ringGeo.rotateZ(-Math.PI * 0.5);
    var gradRings = [];
    for (var g = 0; g < 6; g++) {
      gradRings.push({ x: -0.30 + g * 0.22, y: 0, z: 0 });
    }
    group.add(buildInstanced(ringGeo, MAT.shaftRing, gradRings));

    // 3. Distal Machined Stainless Steel Coupling Ferrule: x = +0.94..+1.08
    var distalFerrule = enableShadows(new THREE.Mesh(
      createHollowTubeX(0.94, SHAFT_X1, SHAFT_R_IN, SHAFT_R_OUT + 0.003, 28),
      MAT.steelBright
    ));
    group.add(distalFerrule);

    // Laser-weld seam accent ring at x = 0.94
    var weldGeo = new THREE.TorusGeometry(SHAFT_R_OUT + 0.003, 0.004, 6, 24);
    weldGeo.rotateY(Math.PI * 0.5);
    var weldRing = enableShadows(new THREE.Mesh(weldGeo, MAT.steelDark));
    weldRing.position.set(0.94, 0, 0);
    group.add(weldRing);

    return group;
  }

  // ===========================================================================
  // 6A. WRIST STAGE 1: Proximal Pitch Clevis Fork (pivots around Z-axis pin)
  // ===========================================================================
  function buildWristProximal() {
    var group = new THREE.Group();
    group.name = 'Wrist_Stage1_Proximal_Clevis';

    // Proximal hollow coupling shank mating with shaft distal ferrule: x = 1.08..1.17
    group.add(enableShadows(new THREE.Mesh(
      createHollowTubeX(1.08, 1.17, 0.062, SHAFT_R_OUT, 24),
      MAT.steelBright
    )));

    // Sculpted bifurcated clevis arm profile in XY plane (rounded ear at x = WRIST_PITCH_X = 1.28)
    var armShape = new THREE.Shape();
    armShape.moveTo(1.15, -0.064);
    armShape.lineTo(1.28, -0.056);
    armShape.absarc(1.28, 0, 0.056, -Math.PI * 0.5, Math.PI * 0.5, false);
    armShape.lineTo(1.15, 0.064);
    armShape.closePath();
    // Cross-pin bore hole at (1.28, 0)
    armShape.holes.push(createCircleHolePath(1.28, 0, 0.022, 16));

    var armGeo = new THREE.ExtrudeGeometry(armShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 12
    });

    // Front (-Z) and Back (+Z) clevis prongs flanking z = ±0.066
    var armNeg = enableShadows(new THREE.Mesh(armGeo, MAT.steelBright));
    armNeg.position.set(0, 0, -0.080);
    group.add(armNeg);

    var armPos = enableShadows(new THREE.Mesh(armGeo, MAT.steelBright));
    armPos.position.set(0, 0,  0.058);
    group.add(armPos);

    // Horizontal Pitch Pivot Pin (along Z-axis at x = 1.28)
    var pitchPin = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.020, 0.020, 0.172, 18),
      MAT.steelDark
    ));
    pitchPin.rotation.x = Math.PI * 0.5;
    pitchPin.position.set(WRIST_PITCH_X, 0, 0);
    group.add(pitchPin);

    // Chamfered pin end-caps
    var caps = [
      { x: WRIST_PITCH_X, y: 0, z: -0.088, rx: Math.PI * 0.5, sx: 0.026, sy: 0.008, sz: 0.026 },
      { x: WRIST_PITCH_X, y: 0, z:  0.088, rx: Math.PI * 0.5, sx: 0.026, sy: 0.008, sz: 0.026 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelSatin, caps));

    return group;
  }

  // ===========================================================================
  // 6B. WRIST STAGE 2: Distal Orthogonal Yaw/Jaw Clevis Fork (pivots around Y-axis pin)
  // ===========================================================================
  function buildWristDistal() {
    var group = new THREE.Group();
    group.name = 'Wrist_Stage2_Distal_Clevis';

    // Proximal pitch-pivot tongue (fits cleanly inside Stage 1 clevis between z = -0.022 and +0.022)
    var tongueShape = new THREE.Shape();
    tongueShape.absarc(1.28, 0, 0.048, Math.PI * 0.5, Math.PI * 1.5, false);
    tongueShape.lineTo(1.41, -0.052);
    tongueShape.lineTo(1.41,  0.052);
    tongueShape.closePath();
    tongueShape.holes.push(createCircleHolePath(1.28, 0, 0.022, 16));

    var tongueGeo = new THREE.ExtrudeGeometry(tongueShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 12
    });
    tongueGeo.translate(0, 0, -0.018);
    group.add(enableShadows(new THREE.Mesh(tongueGeo, MAT.steelSatin)));

    // Central machined bridge neck transitioning from Z-fork to orthogonal Y-fork (x = 1.38..1.44)
    group.add(makeBoxMesh(0.068, 0.118, 0.096, MAT.steelBright, 1.41, 0, 0));

    // Orthogonal Distal Fork Prongs (in XZ plane, extruded along Y, located at y = ±0.060)
    var forkShape = new THREE.Shape();
    forkShape.moveTo(1.42, -0.050);
    forkShape.lineTo(1.54, -0.046);
    forkShape.absarc(1.54, 0, 0.046, -Math.PI * 0.5, Math.PI * 0.5, false);
    forkShape.lineTo(1.42, 0.050);
    forkShape.closePath();
    forkShape.holes.push(createCircleHolePath(1.54, 0, 0.020, 16));

    var forkGeo = new THREE.ExtrudeGeometry(forkShape, {
      depth: 0.020,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 12
    });
    forkGeo.rotateX(-Math.PI * 0.5);

    var forkBot = enableShadows(new THREE.Mesh(forkGeo, MAT.steelBright));
    forkBot.position.set(0, -0.074, 0);
    group.add(forkBot);

    var forkTop = enableShadows(new THREE.Mesh(forkGeo, MAT.steelBright));
    forkTop.position.set(0,  0.054, 0);
    group.add(forkTop);

    // Vertical Yaw/Jaw Pivot Pin (along Y-axis at x = WRIST_YAW_X = 1.54)
    var yawPin = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.160, 18),
      MAT.steelDark
    ));
    yawPin.position.set(WRIST_YAW_X, 0, 0);
    group.add(yawPin);

    // Pin retaining end-caps
    var caps = [
      { x: WRIST_YAW_X, y: -0.082, z: 0, sx: 0.024, sy: 0.007, sz: 0.024 },
      { x: WRIST_YAW_X, y:  0.082, z: 0, sx: 0.024, sy: 0.007, sz: 0.024 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelSatin, caps));

    return group;
  }

  // ===========================================================================
  // 7. JAW: Opposing Serrated Fenestrated Surgical Forceps Jaws (Left & Right)
  // Pivots cleanly around WRIST_YAW_X = 1.54; dynamically opens on explode
  // ===========================================================================
  function buildJaw(side) {
    // side = -1 (Left/-Z jaw) or +1 (Right/+Z jaw)
    var group = new THREE.Group();
    group.name = side < 0 ? 'Distal_Jaw_Left' : 'Distal_Jaw_Right';
    group.position.set(WRIST_YAW_X, 0, 0);

    // 1. Stacked Cable-Drive Hub Drum (offset vertically along Y so left & right hubs never collide)
    // Left hub: y in [-0.032, -0.002], Right hub: y in [+0.002, +0.032]
    var hubY = side * 0.017;
    var hubGeo = createPulleyGeometry(0.042, 0.033, 0.018, 0.026, 22);
    var hubMesh = enableShadows(new THREE.Mesh(hubGeo, MAT.steelSatin));
    hubMesh.position.set(0, hubY, 0);
    group.add(hubMesh);

    // Hub transition shoulder connecting offset hub to the jaw blade
    group.add(makeBoxMesh(0.062, 0.024, 0.034, MAT.steelSatin, 0.038, hubY * 0.55, side * 0.022));

    // 2. Sculpted Tapered Jaw Blade in local XZ (x = 0.03..0.40 -> world x = 1.57..1.94)
    // Built in shape XY where shape X = local x, shape Y = -local z (after rotateX(-PI/2))
    var bladeH = 0.056;
    var bladeShape = new THREE.Shape();
    if (side < 0) {
      // Left jaw occupies local z in [-0.052, -0.006] -> shape Y in [+0.006, +0.052]
      bladeShape.moveTo(0.030, 0.008);
      bladeShape.lineTo(0.365, 0.007);
      bladeShape.quadraticCurveTo(0.402, 0.008, 0.400, 0.024);
      bladeShape.quadraticCurveTo(0.394, 0.040, 0.340, 0.044);
      bladeShape.lineTo(0.110, 0.052);
      bladeShape.quadraticCurveTo(0.055, 0.052, 0.030, 0.036);
      bladeShape.closePath();
    } else {
      // Right jaw occupies local z in [+0.006, +0.052] -> shape Y in [-0.052, -0.006]
      bladeShape.moveTo(0.030, -0.036);
      bladeShape.quadraticCurveTo(0.055, -0.052, 0.110, -0.052);
      bladeShape.lineTo(0.340, -0.044);
      bladeShape.quadraticCurveTo(0.394, -0.040, 0.400, -0.024);
      bladeShape.quadraticCurveTo(0.402, -0.008, 0.365, -0.007);
      bladeShape.lineTo(0.030, -0.008);
      bladeShape.closePath();
    }

    var bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: bladeH - 0.008,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 10
    });
    bladeGeo.rotateX(-Math.PI * 0.5);
    bladeGeo.translate(0, -(bladeH - 0.008) * 0.5, 0);
    group.add(enableShadows(new THREE.Mesh(bladeGeo, MAT.steelBright)));

    // Recessed atraumatic fenestration relief groove on outer face of jaw blade
    group.add(makeBoxMesh(0.20, 0.020, 0.008, MAT.steelDark, 0.215, 0, side * 0.046));

    // 3. Interlocking Precision Serration Teeth along inner biting surface (11 teeth per jaw)
    // Staggered by half a pitch between left & right jaws so teeth interlock cleanly
    var toothShape = new THREE.Shape();
    toothShape.moveTo(-0.009, 0);
    toothShape.lineTo( 0.009, 0);
    toothShape.lineTo( 0.003, 0.010);
    toothShape.lineTo(-0.003, 0.010);
    toothShape.closePath();
    var toothGeo = new THREE.ExtrudeGeometry(toothShape, {
      depth: bladeH - 0.008,
      bevelEnabled: false
    });
    toothGeo.rotateX(-Math.PI * 0.5);
    toothGeo.translate(0, -(bladeH - 0.008) * 0.5, 0);

    var teeth = [];
    var numTeeth = 11;
    var pitch = 0.024;
    var xStart = 0.095 + (side > 0 ? pitch * 0.5 : 0);
    for (var ti = 0; ti < numTeeth; ti++) {
      var tx = xStart + ti * pitch;
      if (tx > 0.365) break;
      teeth.push({
        x: tx,
        y: 0,
        z: side * 0.008,
        ry: side < 0 ? Math.PI : 0 // Point teeth inward toward z = 0
      });
    }
    group.add(buildInstanced(toothGeo, MAT.steelDark, teeth));

    // Open jaws slightly during explode to showcase the interlocking serrated biting surfaces
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      group.rotation.y = -side * 0.30 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Surgical Instrument Parts
  // Allowed IDs ONLY: 'housing', 'disc', 'cable', 'pulley', 'shaft', 'wrist', 'jaw'
  // ===========================================================================
  var parts = [];

  // 1. Proximal Instrument Housing (Upper Cover with Release Buttons + Lower Chassis)
  parts.push({
    id: 'housing',
    obj: buildHousingTop(),
    ex: [0, 1.55, 0]
  });
  parts.push({
    id: 'housing',
    obj: buildHousingBase(),
    ex: [-0.35, -0.58, 0]
  });

  // 2. Four Drive Discs & Helical Capstan Spools
  for (var d = 0; d < DISC_SPECS.length; d++) {
    parts.push({
      id: 'disc',
      obj: buildDriveDisc(DISC_SPECS[d]),
      ex: DISC_SPECS[d].ex
    });
  }

  // 3. Multi-Stage Guide & Wrist Pulley Banks (Proximal Housing + Distal Wrist)
  parts.push({
    id: 'pulley',
    obj: buildHousingPulleys(),
    ex: [-0.12, 0.72, 0]
  });
  parts.push({
    id: 'pulley',
    obj: buildWristPulleys(),
    ex: [0.70, 0.75, 0]
  });

  // 4. 8-Strand Tungsten Cable Harness (suspended cleanly above dropped shaft)
  parts.push({
    id: 'cable',
    obj: buildCableBundle(),
    ex: [0, 0.26, 0]
  });

  // 5. Slender Hollow Instrument Shaft
  parts.push({
    id: 'shaft',
    obj: buildShaft(),
    ex: [0.06, -0.78, 0]
  });

  // 6. Two-Stage Articulated Wrist Clevis Joint (Stage 1 Pitch + Stage 2 Yaw)
  parts.push({
    id: 'wrist',
    obj: buildWristProximal(),
    ex: [0.46, -0.22, 0]
  });
  parts.push({
    id: 'wrist',
    obj: buildWristDistal(),
    ex: [0.92, -0.22, 0]
  });

  // 7. Pair of Opposing Serrated Surgical Jaws
  parts.push({
    id: 'jaw',
    obj: buildJaw(-1),
    ex: [1.42, -0.14, -0.45]
  });
  parts.push({
    id: 'jaw',
    obj: buildJaw(1),
    ex: [1.42,  0.14,  0.45]
  });

  return parts;
};

// 整体等比缩放到约 4 个单位以内（位置、尺寸、爆炸位移同比）
window.GEMINI_MODELS.surginst = (function (build, k) {
  return function (THREE) {
    var parts = build(THREE);
    parts.forEach(function (e) { e.obj.position.multiplyScalar(k); e.obj.scale.multiplyScalar(k); e.ex = e.ex.map(function (v) { return v * k; }); });
    return parts;
  };
})(window.GEMINI_MODELS.surginst, 0.85);
