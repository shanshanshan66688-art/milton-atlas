window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Plasma Etch Process Chamber - Cutaway Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.etchchamber = function (THREE) {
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
  // Designed to read crisply against both light and dark backgrounds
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
    // Anodized Aluminum & Stainless Steel Structural Metals
    aluBody: stdMat(0xb6c2ce, 0.34, 0.78),
    aluMachined: stdMat(0xcfd8e2, 0.24, 0.84),
    aluDark: stdMat(0x7c8a98, 0.38, 0.72),
    aluRib: stdMat(0x9aa8b6, 0.32, 0.76),
    steel: stdMat(0xa6b2be, 0.26, 0.85),
    steelBright: stdMat(0xc4cfd9, 0.20, 0.88),
    boltMetal: stdMat(0x6e7b88, 0.30, 0.82),
    darkAperture: stdMat(0x3b444f, 0.62, 0.35),

    // Liner, Showerhead & Silicon Parts
    linerBody: stdMat(0x90a0b0, 0.36, 0.68),
    linerBaffle: stdMat(0x8293a4, 0.40, 0.62),
    showerDisc: stdMat(0x8a99aa, 0.28, 0.72),
    showerPlenum: stdMat(0xaebbc8, 0.32, 0.78),
    siliconWafer: stdMat(0x5a7ba0, 0.16, 0.78),
    waferGrid: stdMat(0x7698bd, 0.22, 0.74),
    sicRing: stdMat(0x6d7d90, 0.28, 0.64),

    // Ceramics, Quartz, Dielectric Window & Plasma-Resistant Coating
    ceramicWindow: stdMat(0xe4eaf0, 0.28, 0.08),
    ceramicEsc: stdMat(0xdfe5ec, 0.36, 0.08),
    ceramicPost: stdMat(0xd6dde5, 0.42, 0.06),
    coatingShell: stdMat(0xf0f4f8, 0.40, 0.05),
    coatingAccent: stdMat(0xdce5ee, 0.44, 0.08),
    quartzRing: stdMat(0xcbdbe8, 0.16, 0.14, { transparent: true, opacity: 0.74 }),
    glassLens: stdMat(0x9ec5e6, 0.10, 0.16, { transparent: true, opacity: 0.62 }),

    // Conductors, Seals & Instrumentation
    copperCoil: stdMat(0xd68956, 0.22, 0.86),
    copperBright: stdMat(0xe29b68, 0.20, 0.88),
    goldContact: stdMat(0xddb254, 0.22, 0.84),
    sealOring: stdMat(0x525d69, 0.68, 0.08),
    fiberJacket: stdMat(0x5982a8, 0.44, 0.18),
    actuatorBody: stdMat(0x6c7c8e, 0.40, 0.56),
    valveGate: stdMat(0xbcc7d2, 0.25, 0.82)
  };

  // ---------------------------------------------------------------------------
  // Geometry & Instancing Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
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

  // Create a solid annular sector (270-deg cutaway cylinder wall) spanning Y in [y0, y0 + h].
  // After rotateX(-PI/2): shape (x, y) -> world (x, z = -y).
  // Angle a from 0 to 1.5*PI leaves front-right quadrant (+X, +Z) cleanly cut away.
  function createCutawayRingGeo(rIn, rOut, y0, h, startAng, endAng, segs) {
    var a0 = startAng !== undefined ? startAng : 0;
    var a1 = endAng !== undefined ? endAng : Math.PI * 1.5;
    var n = segs || 48;
    var shape = new THREE.Shape();
    var i, a;
    shape.moveTo(Math.cos(a0) * rOut, Math.sin(a0) * rOut);
    for (i = 1; i <= n; i++) {
      a = a0 + (a1 - a0) * (i / n);
      shape.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
    }
    for (i = n; i >= 0; i--) {
      a = a0 + (a1 - a0) * (i / n);
      shape.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
    }
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 1
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, y0, 0);
    return geo;
  }

  // Full 360-degree annular ring spanning Y in [y0, y0 + h]
  function createFullRingGeo(rIn, rOut, y0, h, segs) {
    var n = segs || 48;
    var shape = new THREE.Shape();
    shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    if (rIn > 0.001) {
      var hole = new THREE.Path();
      hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: n
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, y0, 0);
    return geo;
  }

  // Rounded rectangle shape in XY plane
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

  // Rounded rectangular hole path (CW)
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

  // Custom 3D Curve: Planar Spiral RF Induction Coil (ES6 class extends THREE.Curve)
  class PlanarSpiralCurve extends THREE.Curve {
    constructor(rStart, rEnd, turns, yHeight, phaseOffset) {
      super();
      this.rStart = rStart;
      this.rEnd = rEnd;
      this.turns = turns;
      this.yHeight = yHeight;
      this.phaseOffset = phaseOffset || 0;
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var ang = this.phaseOffset + t * this.turns * Math.PI * 2;
      var r = this.rStart + (this.rEnd - this.rStart) * t;
      return target.set(Math.cos(ang) * r, this.yHeight, -Math.sin(ang) * r);
    }
  }

  // Custom 3D Curve: Smooth spline path for optical fiber probe cable
  class SmoothPolylineCurve extends THREE.Curve {
    constructor(points) {
      super();
      this.spline = new THREE.CatmullRomCurve3(points);
    }
    getPoint(t, optionalTarget) {
      return this.spline.getPoint(t, optionalTarget);
    }
  }

  // Shared Unit Geometries for InstancedMesh
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_HEX = new THREE.CylinderGeometry(1, 1, 1, 6);

  // ---------------------------------------------------------------------------
  // Master Parametric Constants (Closed state fits cleanly inside 4 x 4 x 4)
  // ---------------------------------------------------------------------------
  var CUT_A0 = 0.0;
  var CUT_A1 = Math.PI * 1.5; // Opens front-right quadrant (+X, +Z)

  var BODY_R_OUT = 1.44;
  var BODY_R_IN = 1.24;
  var BODY_Y0 = -1.06;

  var LINER_R_OUT = 1.20;
  var LINER_R_IN = 1.135;

  var COAT_R_OUT = 1.126;
  var COAT_R_IN = 1.106;

  var ENDPOINT_ANG = 22 * Math.PI / 180; // Front-right-back (+X, -Z), clearly visible
  var ENDPOINT_Y = 0.16;

  // Helper to convert polar (r, angle) in shape coords to world (x, z)
  function polarX(r, a) { return Math.cos(a) * r; }
  function polarZ(r, a) { return -Math.sin(a) * r; }

  // ===========================================================================
  // 1. BODY: Cutaway Aluminum Process Chamber with Slit Valve & Viewport
  // ===========================================================================
  function buildBody() {
    var group = new THREE.Group();
    group.name = 'Process_Chamber_Body';

    // Lower pumping port neck (360-deg ring mating to pendulum valve at Y = -1.06)
    group.add(enableShadows(new THREE.Mesh(
      createFullRingGeo(0.58, 0.78, BODY_Y0, 0.12, 40),
      MAT.aluMachined
    )));

    // Lower chamber floor plate (270-deg cutaway, central throat R = 0.58)
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(0.58, BODY_R_OUT + 0.04, -0.94, 0.10, CUT_A0, CUT_A1, 48),
      MAT.aluBody
    )));

    // Main cylindrical chamber wall: Y = [-0.84, 0.62], R = [1.24, 1.44]
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(BODY_R_IN, BODY_R_OUT, -0.84, 1.46, CUT_A0, CUT_A1, 48),
      MAT.aluBody
    )));

    // Upper rabbeted wall section (recessed inner step R = 1.31 to seat liner lip)
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(1.31, BODY_R_OUT, 0.62, 0.08, CUT_A0, CUT_A1, 48),
      MAT.aluBody
    )));

    // Top main sealing flange: Y = [0.70, 0.82], R = [1.31, 1.60]
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(1.31, 1.60, 0.70, 0.12, CUT_A0, CUT_A1, 48),
      MAT.aluMachined
    )));

    // Top flange O-ring seal groove (dark elastomeric ring recessed on top face)
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(1.365, 1.395, 0.816, 0.008, CUT_A0 + 0.01, CUT_A1 - 0.01, 48),
      MAT.sealOring
    )));

    // Three external cooling-jacket stiffening ribs wrapped around outer wall
    var ribYs = [-0.56, -0.14, 0.34];
    for (var ri = 0; ri < ribYs.length; ri++) {
      group.add(enableShadows(new THREE.Mesh(
        createCutawayRingGeo(BODY_R_OUT - 0.01, BODY_R_OUT + 0.055, ribYs[ri], 0.075, CUT_A0, CUT_A1, 48),
        MAT.aluRib
      )));
    }

    // Bright machined cross-section face strips on the two cutaway planes (a = 0 and a = 1.5*PI)
    var cutTrim = [
      { x: (BODY_R_IN + BODY_R_OUT) * 0.5, y: -0.11, z: 0.003, sx: BODY_R_OUT - BODY_R_IN - 0.01, sy: 1.44, sz: 0.006 },
      { x: 0.003, y: -0.11, z: (BODY_R_IN + BODY_R_OUT) * 0.5, sx: 0.006, sy: 1.44, sz: BODY_R_OUT - BODY_R_IN - 0.01 },
      { x: 1.455, y: 0.76, z: 0.003, sx: 0.28, sy: 0.11, sz: 0.006 },
      { x: 0.003, y: 0.76, z: 1.455, sx: 0.006, sy: 0.11, sz: 0.28 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.steelBright, cutTrim));

    // Top flange socket-head cap bolts + lower pumping flange bolts
    var bolts = [];
    for (var bi = 0; bi < 16; bi++) {
      var ba = 0.09 + (bi / 15) * (CUT_A1 - 0.18);
      bolts.push({
        x: polarX(1.50, ba), y: 0.835, z: polarZ(1.50, ba),
        sx: 0.036, sy: 0.032, sz: 0.036
      });
    }
    for (var lbi = 0; lbi < 12; lbi++) {
      var lba = (lbi / 12) * Math.PI * 2;
      bolts.push({
        x: polarX(0.69, lba), y: -1.072, z: polarZ(0.69, lba),
        sx: 0.028, sy: 0.024, sz: 0.028
      });
    }
    group.add(buildInstanced(GEO_HEX, MAT.boltMetal, bolts));

    // Four lower structural mounting brackets / feet around chamber bottom
    var feet = [];
    var footAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.15, Math.PI * 1.42];
    for (var fi = 0; fi < footAngles.length; fi++) {
      var fa = footAngles[fi];
      feet.push({
        x: polarX(1.48, fa), y: -0.90, z: polarZ(1.48, fa),
        sx: 0.22, sy: 0.14, sz: 0.16, ry: fa
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.aluDark, feet));

    // --- Wafer Transfer Slit Valve Port (-X side, facing x = -1) ---
    var slitGrp = new THREE.Group();
    slitGrp.position.set(-BODY_R_OUT - 0.10, -0.10, 0);

    // Thick rectangular port boss with real horizontal wafer slot cutout
    var slitShape = createRoundedRectShape(1.16, 0.42, 0.06);
    slitShape.holes.push(createRoundedHolePath(0, 0, 0.88, 0.13, 0.04));
    var slitGeo = new THREE.ExtrudeGeometry(slitShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2
    });
    slitGeo.rotateY(-Math.PI * 0.5);
    slitGeo.translate(0.11, 0, 0);
    slitGrp.add(enableShadows(new THREE.Mesh(slitGeo, MAT.aluMachined)));

    // Dark recessed interior wafer transfer tunnel throat
    var throat = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.125, 0.86),
      MAT.darkAperture
    ));
    throat.position.set(0.05, 0, 0);
    slitGrp.add(throat);

    // Perimeter 10 hex bolts on slit valve face
    var slitBolts = [];
    for (var sb = -2; sb <= 2; sb++) {
      slitBolts.push({ x: -0.13, y: 0.155, z: sb * 0.23, sx: 0.022, sy: 0.022, sz: 0.022, rz: Math.PI * 0.5 });
      slitBolts.push({ x: -0.13, y: -0.155, z: sb * 0.23, sx: 0.022, sy: 0.022, sz: 0.022, rz: Math.PI * 0.5 });
    }
    slitGrp.add(buildInstanced(GEO_HEX, MAT.boltMetal, slitBolts));
    group.add(slitGrp);

    // --- Optical Inspection Viewport (Front-Left, angle = 228 deg -> -X, +Z) ---
    var vpAng = 228 * Math.PI / 180;
    var vpGrp = new THREE.Group();
    vpGrp.position.set(polarX(BODY_R_OUT + 0.04, vpAng), 0.18, polarZ(BODY_R_OUT + 0.04, vpAng));
    vpGrp.rotation.y = vpAng;

    var vpCollar = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.28, 0.18, 28),
      MAT.aluMachined
    ));
    vpCollar.rotation.z = Math.PI * 0.5;
    vpGrp.add(vpCollar);

    var vpBore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.19, 24),
      MAT.darkAperture
    );
    vpBore.rotation.z = Math.PI * 0.5;
    vpGrp.add(vpBore);

    var vpGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.172, 0.172, 0.03, 24),
      MAT.glassLens
    );
    vpGlass.rotation.z = Math.PI * 0.5;
    vpGlass.position.x = 0.082;
    vpGrp.add(vpGlass);

    var vpBezel = enableShadows(new THREE.Mesh(
      new THREE.TorusGeometry(0.205, 0.026, 10, 28),
      MAT.steel
    ));
    vpBezel.rotation.y = Math.PI * 0.5;
    vpBezel.position.x = 0.095;
    vpGrp.add(vpBezel);

    var vpBolts = [];
    for (var vb = 0; vb < 8; vb++) {
      var va = (vb / 8) * Math.PI * 2;
      vpBolts.push({
        x: 0.11, y: Math.sin(va) * 0.225, z: Math.cos(va) * 0.225,
        sx: 0.018, sy: 0.022, sz: 0.018, rz: Math.PI * 0.5
      });
    }
    vpGrp.add(buildInstanced(GEO_HEX, MAT.boltMetal, vpBolts));
    group.add(vpGrp);

    // --- Endpoint Detection Port Boss on Chamber Wall (angle = 22 deg, +X/-Z) ---
    var epBoss = new THREE.Group();
    epBoss.position.set(polarX(BODY_R_OUT - 0.02, ENDPOINT_ANG), ENDPOINT_Y, polarZ(BODY_R_OUT - 0.02, ENDPOINT_ANG));
    epBoss.rotation.y = ENDPOINT_ANG;
    var epFlangeSeat = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.23, 0.14, 24),
      MAT.aluMachined
    ));
    epFlangeSeat.rotation.z = Math.PI * 0.5;
    epBoss.add(epFlangeSeat);
    var epHole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.15, 20),
      MAT.darkAperture
    );
    epHole.rotation.z = Math.PI * 0.5;
    epBoss.add(epHole);
    group.add(epBoss);

    // --- Rear Cooling Water & Vacuum Gauge Manifold Ports (-Z side) ---
    var coolPorts = [];
    for (var cp = -1; cp <= 1; cp += 2) {
      coolPorts.push({
        x: cp * 0.34, y: -0.35, z: -BODY_R_OUT - 0.09,
        sx: 0.055, sy: 0.18, sz: 0.055, rx: Math.PI * 0.5
      });
      coolPorts.push({
        x: cp * 0.34, y: 0.12, z: -BODY_R_OUT - 0.09,
        sx: 0.055, sy: 0.18, sz: 0.055, rx: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.steel, coolPorts));

    return group;
  }

  // ===========================================================================
  // 2. LINER: Thin-Walled Removable Chamber Liner with Exhaust Perforation Ring
  // ===========================================================================
  function buildLiner() {
    var group = new THREE.Group();
    group.name = 'Chamber_Inner_Liner';

    // Main thin-walled cylindrical liner: Y = [-0.74, 0.62], R = [1.135, 1.20]
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(LINER_R_IN, LINER_R_OUT, -0.74, 1.36, CUT_A0, CUT_A1, 48),
      MAT.linerBody
    )));

    // Upper hanging lip flange that seats cleanly on chamber rabbet: Y = [0.62, 0.68], R = [1.135, 1.29]
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(LINER_R_IN, 1.29, 0.62, 0.06, CUT_A0, CUT_A1, 48),
      MAT.aluMachined
    )));

    // Lower horizontal plasma-confinement exhaust baffle ring: Y = [-0.58, -0.53], R = [0.87, 1.135]
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(0.87, LINER_R_IN + 0.005, -0.58, 0.05, CUT_A0, CUT_A1, 48),
      MAT.linerBaffle
    )));

    // Inner vertical stiffening lip on baffle ring
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(0.87, 0.90, -0.63, 0.05, CUT_A0, CUT_A1, 48),
      MAT.linerBaffle
    )));

    // Ring of 24 radial exhaust perforation holes around lower liner wall (Y = -0.655)
    var wallHoles = [];
    var wallHoleRims = [];
    for (var i = 0; i < 24; i++) {
      var a = 0.08 + (i / 23) * (CUT_A1 - 0.16);
      var hx = polarX((LINER_R_IN + LINER_R_OUT) * 0.5, a);
      var hz = polarZ((LINER_R_IN + LINER_R_OUT) * 0.5, a);
      wallHoles.push({
        x: hx, y: -0.655, z: hz,
        sx: 0.042, sy: 0.072, sz: 0.042,
        ry: a, rz: Math.PI * 0.5
      });
      wallHoleRims.push({
        x: polarX(LINER_R_IN - 0.002, a), y: -0.655, z: polarZ(LINER_R_IN - 0.002, a),
        sx: 0.054, sy: 0.008, sz: 0.054,
        ry: a, rz: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.darkAperture, wallHoles));
    group.add(buildInstanced(GEO_CYL, MAT.aluMachined, wallHoleRims));

    // Ring of 26 vertical pumping perforation holes across the horizontal exhaust baffle
    var baffleHoles = [];
    for (var j = 0; j < 26; j++) {
      var ba = 0.07 + (j / 25) * (CUT_A1 - 0.14);
      var rMid = (j % 2 === 0) ? 0.965 : 1.045;
      baffleHoles.push({
        x: polarX(rMid, ba), y: -0.555, z: polarZ(rMid, ba),
        sx: 0.036, sy: 0.056, sz: 0.036
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.darkAperture, baffleHoles));

    // Wafer transfer slot aperture frame on -X side of liner
    var linerSlit = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.135, 0.84),
      MAT.darkAperture
    ));
    linerSlit.position.set(-1.168, -0.10, 0);
    group.add(linerSlit);

    // Optical endpoint viewing slot in liner wall at ENDPOINT_ANG
    var epSlot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.085, 16),
      MAT.darkAperture
    );
    epSlot.position.set(polarX(1.168, ENDPOINT_ANG), ENDPOINT_Y, polarZ(1.168, ENDPOINT_ANG));
    epSlot.rotation.y = ENDPOINT_ANG;
    epSlot.rotation.z = Math.PI * 0.5;
    group.add(epSlot);

    return group;
  }

  // ===========================================================================
  // 3. COATING: Thin Plasma-Resistant Ceramic Coating Shell (Y2O3 Thermal Spray)
  // ===========================================================================
  function buildCoating() {
    var group = new THREE.Group();
    group.name = 'Plasma_Resistant_Coating';

    // Main light-colored thin ceramic protective shell lining the plasma zone
    // R = [1.106, 1.126], Y = [-0.52, 0.62], 270-deg cutaway
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(COAT_R_IN, COAT_R_OUT, -0.52, 1.14, CUT_A0, CUT_A1, 48),
      MAT.coatingShell
    )));

    // Upper plasma-facing lip coating collar
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(COAT_R_IN - 0.015, COAT_R_OUT + 0.04, 0.62, 0.018, CUT_A0, CUT_A1, 48),
      MAT.coatingShell
    )));

    // Lower baffle-top thin ceramic coating layer
    group.add(enableShadows(new THREE.Mesh(
      createCutawayRingGeo(0.88, COAT_R_IN + 0.004, -0.526, 0.012, CUT_A0, CUT_A1, 48),
      MAT.coatingShell
    )));

    // Subtle horizontal thermal-spray pass bands on inner face so shell reads cleanly
    var bandYs = [-0.30, 0.06, 0.42];
    for (var bi = 0; bi < bandYs.length; bi++) {
      group.add(enableShadows(new THREE.Mesh(
        createCutawayRingGeo(COAT_R_IN - 0.004, COAT_R_IN + 0.002, bandYs[bi], 0.024, CUT_A0 + 0.01, CUT_A1 - 0.01, 48),
        MAT.coatingAccent
      )));
    }

    // Matching wafer-slot cutout indicator on -X side of coating shell
    var coatSlit = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.125, 0.80),
      MAT.darkAperture
    );
    coatSlit.position.set(-1.116, -0.10, 0);
    group.add(coatSlit);

    return group;
  }

  // ===========================================================================
  // 4. ESC: Electrostatic Chuck + Silicon Wafer + Pedestal Base + Lift Pins
  // ===========================================================================
  function buildEsc() {
    var group = new THREE.Group();
    group.name = 'Electrostatic_Chuck_Assembly';

    // --- Pedestal Base & Cantilevered Spider Support (Y = -0.84 to -0.42) ---
    var stem = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.28, 0.42, 28),
      MAT.steel
    ));
    stem.position.y = -0.63;
    group.add(stem);

    // Corrugated vacuum bellows rings around stem
    var bellowsGeo = new THREE.TorusGeometry(0.285, 0.018, 8, 28);
    var bellowsItems = [];
    for (var bi = 0; bi < 6; bi++) {
      bellowsItems.push({
        x: 0, y: -0.75 + bi * 0.048, z: 0,
        rx: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(bellowsGeo, MAT.steelBright, bellowsItems));

    // Three radial spider support struts connecting stem to chamber floor rim
    var struts = [];
    for (var si = 0; si < 3; si++) {
      var sa = (si / 3) * Math.PI * 2 + Math.PI / 6;
      struts.push({
        x: polarX(0.46, sa), y: -0.81, z: polarZ(0.46, sa),
        sx: 0.44, sy: 0.06, sz: 0.09, ry: sa
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.aluDark, struts));

    // RF power feed rod & Helium cooling conduit running alongside central stem
    var rfRod = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.40, 14),
      MAT.copperCoil
    ));
    rfRod.position.set(0.16, -0.62, 0.10);
    group.add(rfRod);

    var heTube = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.40, 12),
      MAT.steelBright
    ));
    heTube.position.set(-0.15, -0.62, 0.12);
    group.add(heTube);

    // --- Thermal Cooling Baseplate (Y = -0.42 to -0.24, R = 0.75) ---
    var basePlate = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.72, 0.18, 48),
      MAT.aluMachined
    ));
    basePlate.position.y = -0.33;
    group.add(basePlate);

    group.add(enableShadows(new THREE.Mesh(
      createFullRingGeo(0.745, 0.768, -0.36, 0.05, 48),
      MAT.aluRib
    )));

    // --- Ceramic Electrostatic Chuck Puck (Y = -0.24 to -0.142, R = 0.662) ---
    var escPuck = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.662, 0.668, 0.098, 48),
      MAT.ceramicEsc
    ));
    escPuck.position.y = -0.191;
    group.add(escPuck);

    // Concentric Helium backside-cooling gas distribution rings on ESC top surface
    var heRingRs = [0.22, 0.42, 0.59];
    for (var hr = 0; hr < heRingRs.length; hr++) {
      var ring = new THREE.Mesh(
        new THREE.TorusGeometry(heRingRs[hr], 0.008, 8, 40),
        MAT.goldContact
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = -0.141;
      group.add(ring);
    }

    // Embossed ceramic wafer-support micro-mesas on ESC top surface
    var mesas = [];
    for (var mr = 0; mr < 3; mr++) {
      var rad = 0.14 + mr * 0.18;
      var cnt = 8 + mr * 6;
      for (var mc = 0; mc < cnt; mc++) {
        var ma = (mc / cnt) * Math.PI * 2;
        mesas.push({
          x: Math.cos(ma) * rad, y: -0.139, z: Math.sin(ma) * rad,
          sx: 0.020, sy: 0.006, sz: 0.020
        });
      }
    }
    group.add(buildInstanced(GEO_CYL, MAT.ceramicPost, mesas));

    // --- Three Ceramic Wafer Lift Pins (rise smoothly during explode) ---
    var pinBaseY = -0.24;
    var pins = [];
    var pinGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.18, 10);
    for (var pi = 0; pi < 3; pi++) {
      var pa = (pi / 3) * Math.PI * 2 + Math.PI / 6;
      var pin = enableShadows(new THREE.Mesh(pinGeo, MAT.ceramicPost));
      pin.position.set(Math.cos(pa) * 0.34, pinBaseY, Math.sin(pa) * 0.34);
      group.add(pin);
      pins.push(pin);
    }

    // --- 300mm Silicon Wafer (Y = -0.134 to -0.114, R = 0.655) ---
    var waferGrp = new THREE.Group();
    var waferBaseY = -0.124;
    waferGrp.position.y = waferBaseY;

    var waferDisc = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.655, 0.655, 0.018, 48),
      MAT.siliconWafer
    ));
    waferGrp.add(waferDisc);

    // Subtle photolithography die-grid lines on wafer top
    var gridBars = [];
    for (var gx = -4; gx <= 4; gx++) {
      var pos = gx * 0.125;
      var chord = 2 * Math.sqrt(Math.max(0.01, 0.62 * 0.62 - pos * pos));
      gridBars.push({ x: pos, y: 0.010, z: 0, sx: 0.008, sy: 0.002, sz: chord });
      gridBars.push({ x: 0, y: 0.010, z: pos, sx: chord, sy: 0.002, sz: 0.008 });
    }
    waferGrp.add(buildInstanced(GEO_BOX, MAT.waferGrid, gridBars));

    // Wafer orientation notch marker at +Z edge
    var notch = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.020, 0.024), MAT.darkAperture);
    notch.position.set(0, 0.001, 0.648);
    waferGrp.add(notch);

    group.add(waferGrp);

    // Smoothly lift silicon wafer on its 3 ceramic lift pins during explode to reveal ESC surface
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var lift = 0.24 * u;
      waferGrp.position.y = waferBaseY + lift;
      for (var k = 0; k < pins.length; k++) {
        pins[k].position.y = pinBaseY + lift * 0.88;
      }
    };

    return group;
  }

  // ===========================================================================
  // 5. EDGERING: Stepped Silicon-Carbide Focus Ring & Quartz Insulator Collar
  // ===========================================================================
  function buildEdgeRing() {
    var group = new THREE.Group();
    group.name = 'Edge_Focus_Ring';

    // Inner stepped SiC plasma focus ring via LatheGeometry (R = 0.668..0.79, Y = -0.232..-0.095)
    var pts = [
      new THREE.Vector2(0.672, -0.232),
      new THREE.Vector2(0.785, -0.232),
      new THREE.Vector2(0.785, -0.108),
      new THREE.Vector2(0.750, -0.095),
      new THREE.Vector2(0.690, -0.095),
      new THREE.Vector2(0.668, -0.122),
      new THREE.Vector2(0.668, -0.155),
      new THREE.Vector2(0.672, -0.155),
      new THREE.Vector2(0.672, -0.232)
    ];
    var sicGeo = new THREE.LatheGeometry(pts, 48);
    group.add(enableShadows(new THREE.Mesh(sicGeo, MAT.sicRing)));

    // Outer quartz insulator cover ring (R = 0.788..0.855, Y = -0.235..-0.125)
    var qPts = [
      new THREE.Vector2(0.788, -0.235),
      new THREE.Vector2(0.855, -0.235),
      new THREE.Vector2(0.855, -0.140),
      new THREE.Vector2(0.835, -0.125),
      new THREE.Vector2(0.788, -0.125),
      new THREE.Vector2(0.788, -0.235)
    ];
    var quartzGeo = new THREE.LatheGeometry(qPts, 48);
    group.add(enableShadows(new THREE.Mesh(quartzGeo, MAT.quartzRing)));

    // Precision top alignment index grooves (6 radial tick marks around focus ring)
    var ticks = [];
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2;
      ticks.push({
        x: Math.cos(a) * 0.725, y: -0.094, z: Math.sin(a) * 0.725,
        sx: 0.038, sy: 0.004, sz: 0.012, ry: -a
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.aluMachined, ticks));

    return group;
  }

  // ===========================================================================
  // 6. SHOWERHEAD: Upper Electrode / Gas Distribution Plate with Dense Orifices
  // ===========================================================================
  function buildShowerhead() {
    var group = new THREE.Group();
    group.name = 'Gas_Distribution_Showerhead';

    // Lower perforated silicon/anodized-aluminum gas distribution plate: Y = [0.44, 0.53], R = 0.96
    var mainDisc = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.94, 0.09, 48),
      MAT.showerDisc
    ));
    mainDisc.position.y = 0.485;
    group.add(mainDisc);

    // Outer stepped mounting clamp flange: Y = [0.53, 0.61], R = 1.05
    var clampFlange = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.05, 0.08, 48),
      MAT.showerPlenum
    ));
    clampFlange.position.y = 0.57;
    group.add(clampFlange);

    // Upper dual-zone gas plenum dome / backing plate: Y = [0.61, 0.68], R = 0.88
    var plenum = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.89, 0.07, 44),
      MAT.aluMachined
    ));
    plenum.position.y = 0.645;
    group.add(plenum);

    // Central process-gas inlet manifold hub on top of plenum
    var inletHub = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.19, 0.09, 24),
      MAT.steelBright
    ));
    inletHub.position.y = 0.715;
    group.add(inletHub);

    // Six radial gas-distribution stiffening ribs on top of plenum
    var ribs = [];
    for (var ri = 0; ri < 6; ri++) {
      var ra = (ri / 6) * Math.PI * 2;
      ribs.push({
        x: Math.cos(ra) * 0.48, y: 0.688, z: Math.sin(ra) * 0.48,
        sx: 0.58, sy: 0.022, sz: 0.036, ry: -ra
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.aluRib, ribs));

    // Dense concentric array of ~227 gas-injection micro-orifices on bottom face
    var holes = [];
    holes.push({ x: 0, y: 0.438, z: 0, sx: 0.017, sy: 0.008, sz: 0.017 });
    var ringRadii = [0.11, 0.22, 0.33, 0.44, 0.55, 0.66, 0.77, 0.86];
    var ringCounts = [8, 14, 20, 26, 32, 38, 42, 46];
    for (var r = 0; r < ringRadii.length; r++) {
      var rad = ringRadii[r];
      var cnt = ringCounts[r];
      for (var c = 0; c < cnt; c++) {
        var ang = (c / cnt) * Math.PI * 2 + (r % 2) * (Math.PI / cnt);
        holes.push({
          x: Math.cos(ang) * rad,
          y: 0.438,
          z: Math.sin(ang) * rad,
          sx: 0.016, sy: 0.008, sz: 0.016
        });
      }
    }
    group.add(buildInstanced(GEO_CYL, MAT.darkAperture, holes));

    // Outer flange perimeter retaining bolts (12 hex bolts)
    var bolts = [];
    for (var bi = 0; bi < 12; bi++) {
      var ba = (bi / 12) * Math.PI * 2;
      bolts.push({
        x: Math.cos(ba) * 0.965, y: 0.622, z: Math.sin(ba) * 0.965,
        sx: 0.026, sy: 0.026, sz: 0.026
      });
    }
    group.add(buildInstanced(GEO_HEX, MAT.boltMetal, bolts));

    return group;
  }

  // ===========================================================================
  // 7. WINDOW: Ceramic Dielectric Window + Planar Spiral RF Induction Coil
  // ===========================================================================
  function buildWindow() {
    var group = new THREE.Group();
    group.name = 'Dielectric_Window_And_RF_Coil';

    // --- Ceramic Dielectric Window Plate (Y = 0.82 to 0.96, R = 1.38) ---
    var windowLower = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 1.34, 0.08, 56),
      MAT.ceramicWindow
    ));
    windowLower.position.y = 0.86;
    group.add(windowLower);

    var windowUpper = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.42, 0.06, 56),
      MAT.ceramicWindow
    ));
    windowUpper.position.y = 0.93;
    group.add(windowUpper);

    // Metallic perimeter vacuum-clamp retaining ring around ceramic window
    group.add(enableShadows(new THREE.Mesh(
      createFullRingGeo(1.37, 1.54, 0.94, 0.075, 56),
      MAT.aluMachined
    )));

    // 16 clamp bolts around window retaining ring
    var clampBolts = [];
    for (var bi = 0; bi < 16; bi++) {
      var ba = (bi / 16) * Math.PI * 2;
      clampBolts.push({
        x: Math.cos(ba) * 1.46, y: 1.03, z: Math.sin(ba) * 1.46,
        sx: 0.028, sy: 0.028, sz: 0.028
      });
    }
    group.add(buildInstanced(GEO_HEX, MAT.boltMetal, clampBolts));

    // Central gas-feedthrough ceramic boss on window
    var centerBoss = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.17, 0.12, 24),
      MAT.steel
    ));
    centerBoss.position.y = 1.01;
    group.add(centerBoss);

    // --- Planar Spiral RF Induction Coil Sub-Assembly (lifts gently on explode) ---
    var coilGrp = new THREE.Group();
    var coilBaseY = 0;

    // 8 Ceramic insulator standoff posts supporting the spiral coil above the window
    var posts = [];
    for (var pi = 0; pi < 4; pi++) {
      var pa = (pi / 4) * Math.PI * 2 + Math.PI / 4;
      posts.push({ x: Math.cos(pa) * 0.56, y: 1.04, z: Math.sin(pa) * 0.56, sx: 0.036, sy: 0.16, sz: 0.036 });
      posts.push({ x: Math.cos(pa) * 1.06, y: 1.04, z: Math.sin(pa) * 1.06, sx: 0.036, sy: 0.16, sz: 0.036 });
    }
    coilGrp.add(buildInstanced(GEO_CYL, MAT.ceramicPost, posts));

    // Dual-interleaved planar spiral copper RF coils
    var spiralA = new PlanarSpiralCurve(0.28, 1.18, 2.5, 1.14, 0);
    var spiralB = new PlanarSpiralCurve(0.28, 1.18, 2.5, 1.14, Math.PI);
    coilGrp.add(enableShadows(new THREE.Mesh(
      new THREE.TubeGeometry(spiralA, 110, 0.046, 12, false),
      MAT.copperCoil
    )));
    coilGrp.add(enableShadows(new THREE.Mesh(
      new THREE.TubeGeometry(spiralB, 110, 0.046, 12, false),
      MAT.copperBright
    )));

    // Vertical copper RF feed risers from inner & outer coil terminals up to RF bridge
    var riserCoords = [
      [0.28, 0], [-0.28, 0],
      [-1.18, 0], [1.18, 0]
    ];
    for (var rc = 0; rc < riserCoords.length; rc++) {
      var rx = riserCoords[rc][0];
      var rz = riserCoords[rc][1];
      var riser = enableShadows(new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.038, 0.30, 12),
        MAT.copperCoil
      ));
      riser.position.set(rx, 1.29, rz);
      coilGrp.add(riser);
    }

    // Horizontal copper busbar bridge connecting coil feeds to central RF matchbox
    var busBar = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 0.042, 0.11),
      MAT.copperBright
    ));
    busBar.position.set(0, 1.44, 0);
    coilGrp.add(busBar);

    // Compact top RF matching / power distribution terminal housing (Y = 1.46 to 1.70)
    var rfBox = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.22, 0.42),
      MAT.aluMachined
    ));
    rfBox.position.set(0, 1.57, 0);
    coilGrp.add(rfBox);

    var rfConn = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.085, 0.09, 20),
      MAT.goldContact
    ));
    rfConn.position.set(0, 1.71, 0);
    coilGrp.add(rfConn);

    var shieldStruts = [
      { x: -0.68, y: 1.46, z: 0, sx: 0.09, sy: 0.08, sz: 0.15 },
      { x:  0.68, y: 1.46, z: 0, sx: 0.09, sy: 0.08, sz: 0.15 }
    ];
    coilGrp.add(buildInstanced(GEO_BOX, MAT.ceramicPost, shieldStruts));

    group.add(coilGrp);

    // Gently lift the planar spiral RF coil off the ceramic window during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      coilGrp.position.y = coilBaseY + 0.34 * u;
    };

    return group;
  }

  // ===========================================================================
  // 8. VALVE: Lower Pressure-Control Pendulum Throttle Valve & Actuator
  // ===========================================================================
  function buildValve() {
    var group = new THREE.Group();
    group.name = 'Pressure_Control_Pendulum_Valve';

    // Top ISO mounting flange mating cleanly to chamber bottom at Y = -1.06
    group.add(enableShadows(new THREE.Mesh(
      createFullRingGeo(0.58, 0.78, -1.14, 0.08, 40),
      MAT.aluMachined
    )));

    // Valve main racetrack/oval body housing (extends toward -X to house pendulum gate)
    var bodyShape = createRoundedRectShape(2.14, 1.50, 0.72);
    bodyShape.holes.push(createRoundedHolePath(0.32, 0, 1.16, 1.16, 0.56));
    var housingGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      bevelSegments: 2,
      curveSegments: 16
    });
    housingGeo.rotateX(-Math.PI * 0.5);
    housingGeo.translate(-0.32, -1.50, 0);
    group.add(enableShadows(new THREE.Mesh(housingGeo, MAT.aluBody)));

    // Bottom turbo-pump adapter flange: Y = [-1.62, -1.52], R = [0.58, 0.76]
    group.add(enableShadows(new THREE.Mesh(
      createFullRingGeo(0.58, 0.76, -1.62, 0.10, 40),
      MAT.steel
    )));

    // Top & bottom flange bolt circles
    var vBolts = [];
    for (var bi = 0; bi < 12; bi++) {
      var ba = (bi / 12) * Math.PI * 2;
      vBolts.push({ x: Math.cos(ba) * 0.69, y: -1.145, z: Math.sin(ba) * 0.69, sx: 0.025, sy: 0.024, sz: 0.025 });
      vBolts.push({ x: Math.cos(ba) * 0.68, y: -1.632, z: Math.sin(ba) * 0.68, sx: 0.025, sy: 0.024, sz: 0.025 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.boltMetal, vBolts));

    // --- Swinging Pendulum Gate Plate & Pivot Arm (pivots at x = -0.92, z = 0) ---
    var pivotGrp = new THREE.Group();
    pivotGrp.position.set(-0.92, -1.32, 0);

    var shaft = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.50, 20),
      MAT.steelBright
    ));
    pivotGrp.add(shaft);

    var arm = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.055, 0.22),
      MAT.steel
    ));
    arm.position.set(0.46, 0, 0);
    pivotGrp.add(arm);

    var gateDisc = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.065, 36),
      MAT.valveGate
    ));
    gateDisc.position.set(0.92, 0, 0);
    pivotGrp.add(gateDisc);

    var gateSeal = new THREE.Mesh(
      new THREE.TorusGeometry(0.51, 0.016, 8, 36),
      MAT.sealOring
    );
    gateSeal.rotation.x = Math.PI * 0.5;
    gateSeal.position.set(0.92, 0.035, 0);
    pivotGrp.add(gateSeal);

    var baseSwing = 0.38;
    pivotGrp.rotation.y = baseSwing;
    group.add(pivotGrp);

    // --- Servo / Stepper Actuator Tower & Control Module on -X Pivot End ---
    var actuator = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 0.30, 24),
      MAT.actuatorBody
    ));
    actuator.position.set(-0.92, -1.65, 0);
    group.add(actuator);

    var encoderCap = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.10, 20),
      MAT.steel
    ));
    encoderCap.position.set(-0.92, -1.09, 0);
    group.add(encoderCap);

    var ctrlBox = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.32, 0.44),
      MAT.actuatorBody
    ));
    ctrlBox.position.set(-1.46, -1.32, 0);
    group.add(ctrlBox);

    var plugs = [
      { x: -1.60, y: -1.25, z: -0.10, sx: 0.04, sy: 0.06, sz: 0.06 },
      { x: -1.60, y: -1.39, z:  0.10, sx: 0.04, sy: 0.06, sz: 0.06 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.goldContact, plugs));

    // Smoothly swing pendulum gate open on explode so both gate and pumping bore are clearly visible
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      pivotGrp.rotation.y = baseSwing + 0.52 * u;
    };

    return group;
  }

  // ===========================================================================
  // 9. ENDPOINT: Optical Emission Spectroscopy Endpoint Window & Fiber Probe
  // ===========================================================================
  function buildEndpoint() {
    var group = new THREE.Group();
    group.name = 'Endpoint_Detection_Window_Probe';

    // Positioned on the outer chamber port at ENDPOINT_ANG (22 deg, +X/-Z), Y = 0.16
    group.position.set(
      polarX(BODY_R_OUT + 0.05, ENDPOINT_ANG),
      ENDPOINT_Y,
      polarZ(BODY_R_OUT + 0.05, ENDPOINT_ANG)
    );
    group.rotation.y = ENDPOINT_ANG;

    var flange = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.195, 0.055, 24),
      MAT.steelBright
    ));
    flange.rotation.z = Math.PI * 0.5;
    flange.position.x = 0.028;
    group.add(flange);

    var bolts = [];
    for (var bi = 0; bi < 6; bi++) {
      var ba = (bi / 6) * Math.PI * 2;
      bolts.push({
        x: 0.062, y: Math.sin(ba) * 0.155, z: Math.cos(ba) * 0.155,
        sx: 0.016, sy: 0.022, sz: 0.016, rz: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_HEX, MAT.boltMetal, bolts));

    var lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.045, 24),
      MAT.glassLens
    );
    lens.rotation.z = Math.PI * 0.5;
    lens.position.x = 0.024;
    group.add(lens);

    var oRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.012, 8, 24),
      MAT.sealOring
    );
    oRing.rotation.y = Math.PI * 0.5;
    oRing.position.x = -0.002;
    group.add(oRing);

    var barrel = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.088, 0.18, 20),
      MAT.aluDark
    ));
    barrel.rotation.z = Math.PI * 0.5;
    barrel.position.x = 0.14;
    group.add(barrel);

    var focusRing = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.086, 0.086, 0.055, 16),
      MAT.aluMachined
    ));
    focusRing.rotation.z = Math.PI * 0.5;
    focusRing.position.x = 0.17;
    group.add(focusRing);

    var sma = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.065, 6),
      MAT.goldContact
    ));
    sma.rotation.z = Math.PI * 0.5;
    sma.position.x = 0.255;
    group.add(sma);

    // Armored optical fiber probe cable looping smoothly down to compact OES sensor block
    var fiberCurve = new SmoothPolylineCurve([
      new THREE.Vector3(0.28, 0.0, 0.0),
      new THREE.Vector3(0.39, -0.02, 0.0),
      new THREE.Vector3(0.41, -0.18, 0.04),
      new THREE.Vector3(0.32, -0.34, 0.02),
      new THREE.Vector3(0.20, -0.38, 0.0)
    ]);
    group.add(enableShadows(new THREE.Mesh(
      new THREE.TubeGeometry(fiberCurve, 28, 0.018, 8, false),
      MAT.fiberJacket
    )));

    var sensorBox = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.12, 0.14),
      MAT.actuatorBody
    ));
    sensorBox.position.set(0.12, -0.38, 0);
    group.add(sensorBox);

    var sensorLed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10),
      MAT.goldContact
    );
    sensorLed.rotation.z = Math.PI * 0.5;
    sensorLed.position.set(0.214, -0.35, 0.03);
    group.add(sensorLed);

    return group;
  }

  // ===========================================================================
  // Assemble All 9 Required Chamber Components
  // Allowed IDs ONLY: body, liner, showerhead, window, edgering, esc, valve, endpoint, coating
  // ===========================================================================
  var parts = [];

  parts.push({
    id: 'valve',
    obj: buildValve(),
    ex: [0, -1.65, 0]
  });

  parts.push({
    id: 'body',
    obj: buildBody(),
    ex: [0, -0.45, 0]
  });

  parts.push({
    id: 'liner',
    obj: buildLiner(),
    ex: [-1.45, 0.40, -0.95]
  });

  parts.push({
    id: 'coating',
    obj: buildCoating(),
    ex: [-0.72, 0.88, -0.48]
  });

  parts.push({
    id: 'esc',
    obj: buildEsc(),
    ex: [0.45, -0.15, 0.45]
  });

  parts.push({
    id: 'edgering',
    obj: buildEdgeRing(),
    ex: [0.45, 0.62, 0.45]
  });

  parts.push({
    id: 'showerhead',
    obj: buildShowerhead(),
    ex: [0, 1.35, 0]
  });

  parts.push({
    id: 'window',
    obj: buildWindow(),
    ex: [0, 2.25, 0]
  });

  parts.push({
    id: 'endpoint',
    obj: buildEndpoint(),
    ex: [1.55, 0.25, -0.62]
  });

  return parts;
};
