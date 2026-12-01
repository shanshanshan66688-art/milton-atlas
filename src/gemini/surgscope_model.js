window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// 3D Stereoscopic Endoscope & Surgical Imaging Chain - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.surgscope = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Custom 3D Curve (ES6 class extending THREE.Curve)
  // ---------------------------------------------------------------------------
  class CubicSplineCurve extends THREE.Curve {
    constructor(points) {
      super();
      this.curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
    }
    getPoint(t, optionalTarget) {
      return this.curve.getPoint(t, optionalTarget);
    }
  }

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
  // Neutral medical-engineering industrial design, crisp on light & dark backdrops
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
      if (extra.emissive !== undefined) cfg.emissive = extra.emissive;
      if (extra.emissiveIntensity !== undefined) cfg.emissiveIntensity = extra.emissiveIntensity;
      if (extra.side !== undefined) cfg.side = extra.side;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Structural enclosures & brushed metals
    chassisLight: stdMat(0xd4dce3, 0.36, 0.22),
    chassisMid: stdMat(0xb6c2ce, 0.38, 0.30),
    chassisDark: stdMat(0x5d6a78, 0.42, 0.35),
    bezelFace: stdMat(0x7d8b99, 0.34, 0.42),
    aluBrushed: stdMat(0xc3cdd6, 0.28, 0.78),
    aluDark: stdMat(0x8896a5, 0.32, 0.72),
    steelShaft: stdMat(0xd0d8e0, 0.20, 0.86),
    titanium: stdMat(0x9ca8b4, 0.28, 0.76),
    gripPolymer: stdMat(0x53606e, 0.68, 0.06),
    cableJacket: stdMat(0x5b6a7a, 0.56, 0.12),
    cableRib: stdMat(0x738496, 0.48, 0.18),

    // Electronics, PCBs, Copper & Gold
    pcbGreen: stdMat(0x3a8468, 0.42, 0.10),
    pcbTeal: stdMat(0x357a84, 0.42, 0.12),
    icPackage: stdMat(0x4c5866, 0.36, 0.22),
    copper: stdMat(0xd18250, 0.26, 0.82),
    brass: stdMat(0xcfa85c, 0.28, 0.78),
    gold: stdMat(0xdcb152, 0.22, 0.84),
    solder: stdMat(0xb0bcc8, 0.24, 0.78),

    // Optics, Sensors, Light Engine & NIR Fluorescence
    glassLens: stdMat(0x7ec8e3, 0.10, 0.18, { transparent: true, opacity: 0.74 }),
    glassCoat: stdMat(0x59b2d6, 0.12, 0.25, { transparent: true, opacity: 0.82 }),
    glassClear: stdMat(0xcce6f2, 0.08, 0.12, { transparent: true, opacity: 0.46 }),
    cmosDie: stdMat(0x476f9e, 0.16, 0.72),
    cmosCeramic: stdMat(0xc9c2b2, 0.44, 0.08),
    fiberGlow: stdMat(0xd8eef8, 0.22, 0.12, { emissive: 0x8cc9e8, emissiveIntensity: 0.35 }),
    lightEmissive: stdMat(0xeef6fc, 0.20, 0.10, { emissive: 0xbce0f5, emissiveIntensity: 0.45 }),
    nirAccent: stdMat(0x6c63b5, 0.28, 0.55),
    nirFilter: stdMat(0x7d6cd4, 0.14, 0.24, { transparent: true, opacity: 0.76, emissive: 0x4b3f99, emissiveIntensity: 0.22 }),
    emeraldFilter: stdMat(0x4cb896, 0.14, 0.22, { transparent: true, opacity: 0.76 }),
    amberFilter: stdMat(0xdba052, 0.14, 0.22, { transparent: true, opacity: 0.76 }),

    // Display & Status Indicators
    screenPanel: stdMat(0x44576b, 0.22, 0.28),
    screenGrid: stdMat(0x79b8d4, 0.26, 0.22, { emissive: 0x3b7694, emissiveIntensity: 0.28 }),
    polarizerFilm: stdMat(0x8bb6cc, 0.14, 0.22, { transparent: true, opacity: 0.36 }),
    ledGreen: stdMat(0x5cd496, 0.25, 0.10, { emissive: 0x36a86e, emissiveIntensity: 0.45 }),
    ledCyan: stdMat(0x63c7e6, 0.25, 0.10, { emissive: 0x389bb8, emissiveIntensity: 0.45 }),
    ledAmber: stdMat(0xe6b45c, 0.25, 0.10, { emissive: 0xb88632, emissiveIntensity: 0.40 }),
    buttonCap: stdMat(0x9cb0c4, 0.40, 0.18)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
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

  function makeCyl(rTop, rBot, h, segs, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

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

  function createCircleHolePath(cx, cy, radius, segs) {
    var path = new THREE.Path();
    var n = segs || 20;
    for (var i = 0; i <= n; i++) {
      var a = -(i / n) * Math.PI * 2;
      var px = cx + Math.cos(a) * radius;
      var py = cy + Math.sin(a) * radius;
      if (i === 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    path.closePath();
    return path;
  }

  // Hollow cylindrical tube along X axis spanning [x0, x0 + length]
  function createHollowTubeX(rOuter, rInner, length, x0, segs) {
    var n = segs || 28;
    var shape = new THREE.Shape();
    shape.absarc(0, 0, rOuter, 0, Math.PI * 2, false);
    var hole = new THREE.Path();
    hole.absarc(0, 0, rInner, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: length,
      bevelEnabled: false,
      curveSegments: n
    });
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0, 0, 0);
    return geo;
  }

  // Horizontal extruded slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabY(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;
    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR);
    if (opts.holes) {
      for (var i = 0; i < opts.holes.length; i++) {
        var hl = opts.holes[i];
        shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hl.w, hl.d, hl.r || 0));
      }
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: opts.curveSegments || 6
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Vertical plate in XY extruded along +Z starting at zBack
  function createPanelZ(w, h, thickness, r, zBack, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && thickness > bevelThickness * 2.1;
    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerH = bevelEnabled ? h - bevelSize * 2 : h;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? thickness - bevelThickness * 2 : thickness;

    var shape = createRoundedRectShape(innerW, innerH, innerR);
    if (opts.rectHoles) {
      for (var i = 0; i < opts.rectHoles.length; i++) {
        var rh = opts.rectHoles[i];
        shape.holes.push(createRoundedHolePath(rh.cx, rh.cy, rh.w, rh.h, rh.r || 0));
      }
    }
    if (opts.circleHoles) {
      for (var j = 0; j < opts.circleHoles.length; j++) {
        var ch = opts.circleHoles[j];
        shape.holes.push(createCircleHolePath(ch.cx, ch.cy, ch.r, ch.segs || 20));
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
    geo.translate(0, 0, zBack + (bevelEnabled ? bevelThickness : 0));
    return geo;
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

  // Shared unit geometries for InstancedMesh
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_CYL_LOW = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_SPH = new THREE.SphereGeometry(1, 10, 8);

  // ---------------------------------------------------------------------------
  // Master Layout Constants (Assembled fits well inside 4 x 4 x 4 centered at 0)
  // ---------------------------------------------------------------------------
  var CCU_W = 2.60;
  var CCU_H = 0.64;
  var CCU_D = 1.60;
  var CCU_Y = -0.85;       // spans y in [-1.17, -0.53]
  var CCU_Z = -0.20;       // spans z in [-1.00, +0.60]

  var SCOPE_Y = -0.18;
  var SCOPE_Z = 1.06;
  var STEREO_DZ = 0.052;   // half inter-pupillary spacing of dual micro-objectives & sensors

  // ===========================================================================
  // 1A. CCU PART 1: Rackmount Camera Control Unit Chassis + FPGA/ISP Mainboard
  // ===========================================================================
  function buildCcuChassis() {
    var group = new THREE.Group();
    group.name = 'CCU_Rack_Chassis';
    group.position.set(0, CCU_Y, CCU_Z);

    var wallT = 0.045;
    var yBot = -CCU_H * 0.5;       // -0.32
    var yTop = CCU_H * 0.5 - 0.04; // +0.28 (top lid occupies +0.28..+0.32)
    var innerH = yTop - yBot - wallT;
    var midY = yBot + wallT + innerH * 0.5;

    // Bottom structural chassis plate
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabY(CCU_W, wallT, CCU_D, 0.04, yBot, { bevelSize: 0.008, bevelThickness: 0.006 }),
      MAT.chassisMid
    )));

    // Four machined anti-vibration rubber/aluminum equipment feet underneath
    var feet = [];
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        feet.push({ x: fx * 1.06, y: yBot - 0.024, z: fz * 0.58, sx: 0.11, sy: 0.046, sz: 0.11 });
      }
    }
    group.add(buildInstanced(GEO_CYL, MAT.gripPolymer, feet));

    // Left, right & rear enclosure walls (open top & open bays for light + fluor modules)
    group.add(makeBox(wallT, innerH, CCU_D - 0.08, MAT.chassisLight, -CCU_W * 0.5 + wallT * 0.5, midY, 0));
    group.add(makeBox(wallT, innerH, CCU_D - 0.08, MAT.chassisLight,  CCU_W * 0.5 - wallT * 0.5, midY, 0));
    group.add(makeBox(CCU_W - 0.04, innerH, wallT, MAT.chassisMid, 0, midY, -CCU_D * 0.5 + wallT * 0.5));

    // Side ventilation louver slots (InstancedMesh on left & right walls)
    var sideVents = [];
    for (var svSide = -1; svSide <= 1; svSide += 2) {
      for (var svi = 0; svi < 11; svi++) {
        sideVents.push({
          x: svSide * (CCU_W * 0.5 + 0.003),
          y: midY,
          z: -0.56 + svi * 0.085,
          sx: 0.008,
          sy: 0.30,
          sz: 0.032
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisDark, sideVents));

    // Rackmount front ears with mounting slots & pull handles
    for (var earS = -1; earS <= 1; earS += 2) {
      var earX = earS * (CCU_W * 0.5 + 0.075);
      group.add(makeBox(0.15, CCU_H - 0.04, 0.042, MAT.aluBrushed, earX, 0, CCU_D * 0.5 - 0.025));
      // Mounting screw bosses on rack ear
      group.add(makeCyl(0.024, 0.024, 0.052, 12, MAT.chassisDark, earX + earS * 0.02,  0.18, CCU_D * 0.5 - 0.025, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.024, 0.024, 0.052, 12, MAT.chassisDark, earX + earS * 0.02, -0.18, CCU_D * 0.5 - 0.025, Math.PI * 0.5, 0, 0));
      // Compact rack pull handle
      var hX = earS * (CCU_W * 0.5 - 0.05);
      group.add(makeCyl(0.016, 0.016, 0.11, 10, MAT.aluDark, hX,  0.16, CCU_D * 0.5 + 0.05, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.016, 0.016, 0.11, 10, MAT.aluDark, hX, -0.16, CCU_D * 0.5 + 0.05, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.018, 0.018, 0.35, 10, MAT.aluBrushed, hX, 0, CCU_D * 0.5 + 0.10, 0, 0, 0));
    }

    // Front bezel plate with real circular apertures for fluor (left), video (center), and light (right)
    var frontPanelGeo = createPanelZ(CCU_W, innerH + 0.03, 0.048, 0.03, CCU_D * 0.5 - 0.048, {
      bevelSize: 0.008,
      bevelThickness: 0.006,
      circleHoles: [
        { cx: -0.74, cy: 0.0, r: 0.105, segs: 20 }, // NIR fluorescence port aperture
        { cx:  0.00, cy: -0.05, r: 0.088, segs: 20 }, // Digital video umbilical receptacle
        { cx:  0.74, cy: 0.0, r: 0.125, segs: 20 }  // High-power light-guide output aperture
      ]
    });
    var frontPanel = enableShadows(new THREE.Mesh(frontPanelGeo, MAT.bezelFace));
    frontPanel.position.y = midY;
    group.add(frontPanel);

    // Front bezel accent trim bar & OLED status strip (center upper)
    group.add(makeBox(0.56, 0.11, 0.016, MAT.screenPanel, 0, midY + 0.13, CCU_D * 0.5 + 0.004));
    group.add(makeBox(0.48, 0.022, 0.018, MAT.screenGrid, 0, midY + 0.15, CCU_D * 0.5 + 0.006));
    group.add(makeBox(0.32, 0.014, 0.018, MAT.ledCyan, -0.08, midY + 0.11, CCU_D * 0.5 + 0.006));

    // Front tactile membrane buttons + status LEDs
    var frontBtns = [];
    for (var bi = -2; bi <= 2; bi++) {
      frontBtns.push({ x: bi * 0.085, y: midY - 0.19, z: CCU_D * 0.5 + 0.008, sx: 0.055, sy: 0.034, sz: 0.016 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.buttonCap, frontBtns));
    group.add(makeCyl(0.015, 0.015, 0.018, 10, MAT.ledGreen, -0.34, midY + 0.14, CCU_D * 0.5 + 0.006, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.015, 0.015, 0.018, 10, MAT.ledCyan,  -0.34, midY + 0.08, CCU_D * 0.5 + 0.006, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.015, 0.015, 0.018, 10, MAT.ledAmber,  0.34, midY + 0.14, CCU_D * 0.5 + 0.006, Math.PI * 0.5, 0, 0));

    // Central digital camera-head connector bulkhead (in center front aperture)
    group.add(makeCyl(0.095, 0.095, 0.06, 20, MAT.aluBrushed, 0, midY - 0.05, CCU_D * 0.5 - 0.01, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.068, 0.068, 0.065, 18, MAT.chassisDark, 0, midY - 0.05, CCU_D * 0.5 - 0.005, Math.PI * 0.5, 0, 0));
    // Gold contact pins inside central receptacle
    var rPins = [];
    for (var pi = 0; pi < 8; pi++) {
      var pa = (pi / 8) * Math.PI * 2;
      rPins.push({
        x: Math.cos(pa) * 0.038,
        y: midY - 0.05 + Math.sin(pa) * 0.038,
        z: CCU_D * 0.5 + 0.005,
        sx: 0.008, sy: 0.035, sz: 0.008,
        rx: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_CYL_LOW, MAT.gold, rPins));

    // Internal bay divider walls (separating left fluor bay, center I/O spine, right light bay)
    // Positioned at x = ±0.245, spanning z in [-0.14, +0.72] (world z in [-0.34, +0.52])
    group.add(makeBox(0.022, innerH - 0.06, 0.86, MAT.chassisMid, -0.245, midY - 0.02, 0.29));
    group.add(makeBox(0.022, innerH - 0.06, 0.86, MAT.chassisMid,  0.245, midY - 0.02, 0.29));
    // Rear bay bulkhead at local z = -0.14 (world z = -0.34), separating front optical bays from rear ISP board
    group.add(makeBox(CCU_W - 0.12, innerH - 0.08, 0.024, MAT.chassisMid, 0, midY - 0.03, -0.14));

    // Central front interconnect PCB spine (between the two divider walls)
    group.add(makeBox(0.42, 0.026, 0.78, MAT.pcbTeal, 0, yBot + 0.09, 0.28));
    group.add(makeBox(0.24, 0.06, 0.26, MAT.icPackage, 0, yBot + 0.13, 0.34));

    // --- Rear Half: Main FPGA / 3D Image Signal Processor (ISP) Mainboard ---
    var boardY = yBot + wallT + 0.045;
    group.add(makeBox(2.36, 0.032, 0.56, MAT.pcbGreen, 0, boardY, -0.45));

    // Dual FPGA/ISP image processing SoCs with extruded aluminum finned heatsinks
    var finItems = [];
    for (var sIdx = -1; sIdx <= 1; sIdx += 2) {
      var chipX = sIdx * 0.56;
      var chipZ = -0.46;
      group.add(makeBox(0.44, 0.032, 0.36, MAT.icPackage, chipX, boardY + 0.032, chipZ));
      group.add(makeBox(0.42, 0.028, 0.34, MAT.copper, chipX, boardY + 0.062, chipZ));
      for (var fi = -5; fi <= 5; fi++) {
        finItems.push({
          x: chipX + fi * 0.038,
          y: boardY + 0.175,
          z: chipZ,
          sx: 0.012,
          sy: 0.20,
          sz: 0.32
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.aluBrushed, finItems));

    // Memory & power-stage SMD array on rear ISP mainboard
    var smds = [];
    for (var mx = -10; mx <= 10; mx++) {
      if (Math.abs(mx) >= 3 && Math.abs(mx) <= 7) continue;
      smds.push({ x: mx * 0.105, y: boardY + 0.032, z: -0.24, sx: 0.065, sy: 0.032, sz: 0.085 });
    }
    for (var rx = -3; rx <= 3; rx++) {
      smds.push({ x: rx * 0.085, y: boardY + 0.045, z: -0.52, sx: 0.055, sy: 0.058, sz: 0.055 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.icPackage, smds));

    // Rear I/O Panel Ports: 4x 12G-SDI BNC jacks, 2x DisplayPort/HDMI, Optical Fiber SFP, AC Power Inlet
    var bncPorts = [];
    for (var bi2 = 0; bi2 < 4; bi2++) {
      bncPorts.push({
        x: -0.92 + bi2 * 0.16,
        y: midY - 0.04,
        z: -CCU_D * 0.5 - 0.03,
        sx: 0.042, sy: 0.075, sz: 0.042,
        rx: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.gold, bncPorts));
    // DisplayPort / Fiber cages & AC inlet on rear wall
    group.add(makeBox(0.18, 0.09, 0.06, MAT.aluDark, -0.05, midY - 0.04, -CCU_D * 0.5 - 0.01));
    group.add(makeBox(0.18, 0.09, 0.06, MAT.aluDark,  0.18, midY - 0.04, -CCU_D * 0.5 - 0.01));
    group.add(makeBox(0.32, 0.20, 0.06, MAT.gripPolymer, 0.88, midY - 0.02, -CCU_D * 0.5 - 0.01));

    // Dual rear exhaust fan grilles
    for (var fanX = -0.35; fanX <= 0.52; fanX += 0.87) {
      group.add(makeCyl(0.16, 0.16, 0.03, 18, MAT.chassisDark, fanX, midY, -CCU_D * 0.5 - 0.008, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.055, 0.055, 0.036, 12, MAT.aluDark, fanX, midY, -CCU_D * 0.5 - 0.010, Math.PI * 0.5, 0, 0));
    }

    return group;
  }

  // ===========================================================================
  // 1B. CCU PART 2: Removable Top Enclosure Lid with Cooling Perforations
  // ===========================================================================
  function buildCcuTopLid() {
    var group = new THREE.Group();
    group.name = 'CCU_Top_Cover';
    group.position.set(0, CCU_Y, CCU_Z);

    var yLid = CCU_H * 0.5 - 0.04; // +0.28 to +0.32 (world -0.57 to -0.53)
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabY(CCU_W, 0.040, CCU_D, 0.04, yLid, { bevelSize: 0.008, bevelThickness: 0.006 }),
      MAT.chassisLight
    )));

    // Subtle machined top-cover recessed thermal vent louvers (left & right wings)
    var topSlots = [];
    for (var side = -1; side <= 1; side += 2) {
      for (var row = 0; row < 10; row++) {
        topSlots.push({
          x: side * 0.96,
          y: yLid + 0.041,
          z: -0.46 + row * 0.095,
          sx: 0.34,
          sy: 0.004,
          sz: 0.030
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisDark, topSlots));

    // Fastener screws along perimeter of lid
    var screws = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz++) {
        screws.push({ x: sx * 1.22, y: yLid + 0.042, z: sz * 0.62, sx: 0.020, sy: 0.008, sz: 0.020 });
      }
    }
    group.add(buildInstanced(GEO_CYL_LOW, MAT.aluDark, screws));

    return group;
  }

  // ===========================================================================
  // 2. LIGHT: High-Intensity Surgical Light Source Module (Front-Right CCU Bay)
  // ===========================================================================
  function buildLightModule() {
    var group = new THREE.Group();
    group.name = 'Light_Source_Module';
    // Seated cleanly in CCU front-right bay: x in [+0.28, +1.20], y in [-1.10, -0.59], z in [-0.28, +0.54]
    group.position.set(0.74, CCU_Y - 0.01, CCU_Z + 0.34);

    // Machined aluminum base carrier sled
    group.add(makeBox(0.84, 0.036, 0.72, MAT.aluDark, 0, -0.21, 0));

    // Copper thermal spreader block + dual copper heatpipes
    group.add(makeBox(0.46, 0.075, 0.30, MAT.copper, 0, -0.155, -0.02));
    for (var hp = -1; hp <= 1; hp += 2) {
      group.add(makeCyl(0.024, 0.024, 0.60, 12, MAT.copper, hp * 0.14, -0.14, -0.04, Math.PI * 0.5, 0, 0));
    }

    // Dense extruded aluminum cooling heatsink fin stack (InstancedMesh)
    var fins = [];
    for (var fi = -9; fi <= 9; fi++) {
      fins.push({
        x: fi * 0.042,
        y: 0.04,
        z: -0.10,
        sx: 0.013,
        sy: 0.34,
        sz: 0.44
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.aluBrushed, fins));

    // Top retaining shroud bridge over heatsink
    group.add(makeBox(0.82, 0.026, 0.14, MAT.chassisDark, 0, 0.22, -0.10));

    // Rear axial cooling blower fan housing + hub + 7 blades
    group.add(makeBox(0.44, 0.40, 0.08, MAT.chassisDark, 0, 0.02, -0.35));
    group.add(makeCyl(0.068, 0.068, 0.095, 14, MAT.aluDark, 0, 0.02, -0.35, Math.PI * 0.5, 0, 0));
    var blades = [];
    for (var bl = 0; bl < 7; bl++) {
      var ba = (bl / 7) * Math.PI * 2;
      blades.push({
        x: Math.cos(ba) * 0.115,
        y: 0.02 + Math.sin(ba) * 0.115,
        z: -0.35,
        sx: 0.11, sy: 0.042, sz: 0.018,
        rx: 0.35, ry: 0, rz: ba
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.aluBrushed, blades));

    // High-power LED / Laser-Phosphor Emitter Chamber & Condenser Optics
    group.add(makeCyl(0.145, 0.155, 0.22, 24, MAT.titanium, 0, 0.0, 0.18, Math.PI * 0.5, 0, 0));
    // Luminous emitter core visible inside condenser
    group.add(makeCyl(0.072, 0.072, 0.05, 18, MAT.lightEmissive, 0, 0.0, 0.24, Math.PI * 0.5, 0, 0));
    // Front optical condenser & light-guide output turret (exits cleanly into front bezel aperture)
    group.add(makeCyl(0.112, 0.122, 0.14, 24, MAT.aluBrushed, 0, 0.0, 0.34, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.092, 0.092, 0.08, 22, MAT.gold, 0, 0.0, 0.41, Math.PI * 0.5, 0, 0));
    // Optical collimator front lens
    group.add(makeCyl(0.074, 0.074, 0.024, 20, MAT.glassLens, 0, 0.0, 0.44, Math.PI * 0.5, 0, 0));

    // Constant-current LED driver PCB mounted vertically on inner side
    group.add(makeBox(0.024, 0.26, 0.54, MAT.pcbGreen, -0.41, -0.04, 0.0));
    var drvChips = [
      { x: -0.43, y:  0.03, z: -0.12, sx: 0.022, sy: 0.08, sz: 0.09 },
      { x: -0.43, y: -0.07, z:  0.06, sx: 0.022, sy: 0.07, sz: 0.08 },
      { x: -0.43, y:  0.04, z:  0.16, sx: 0.022, sy: 0.06, sz: 0.07 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.icPackage, drvChips));

    return group;
  }

  // ===========================================================================
  // 3. FLUOR: Near-Infrared (NIR) Fluorescence Excitation & Filter Module
  // ===========================================================================
  function buildFluorModule() {
    var group = new THREE.Group();
    group.name = 'NIR_Fluorescence_Module';
    // Seated cleanly in CCU front-left bay: x in [-1.20, -0.28], y in [-1.10, -0.59], z in [-0.28, +0.54]
    group.position.set(-0.74, CCU_Y - 0.01, CCU_Z + 0.34);

    // Anodized optical bench baseplate
    group.add(makeBox(0.84, 0.038, 0.72, MAT.aluDark, 0, -0.21, 0));

    // 805nm NIR Laser Diode Excitation Sub-Assembly (rear-left of optical bench)
    group.add(makeBox(0.32, 0.22, 0.30, MAT.nirAccent, -0.22, -0.06, -0.14));
    // Miniature copper TEC cooler + cooling fins on laser diode block
    group.add(makeBox(0.30, 0.032, 0.28, MAT.copper, -0.22, 0.065, -0.14));
    var laserFins = [];
    for (var lf = -4; lf <= 4; lf++) {
      laserFins.push({ x: -0.22 + lf * 0.034, y: 0.145, z: -0.14, sx: 0.011, sy: 0.13, sz: 0.26 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.aluBrushed, laserFins));

    // Laser collimating tube feeding forward into the dichroic beamsplitter
    group.add(makeCyl(0.056, 0.056, 0.22, 18, MAT.titanium, -0.22, -0.02, 0.09, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.042, 0.042, 0.022, 16, MAT.nirFilter, -0.22, -0.02, 0.20, Math.PI * 0.5, 0, 0));

    // Precision Dichroic Beamsplitter Cube Housing (center-front of optical bench)
    group.add(makeBox(0.24, 0.24, 0.24, MAT.chassisDark, 0.02, -0.02, 0.18));
    // Translucent dichroic optical cube + 45-degree internal splitter plane
    group.add(makeBox(0.18, 0.18, 0.18, MAT.glassClear, 0.02, -0.02, 0.18));
    var diagPlate = makeBox(0.21, 0.16, 0.010, MAT.nirFilter, 0.02, -0.02, 0.18);
    diagPlate.rotation.y = Math.PI * 0.25;
    group.add(diagPlate);

    // Optical coupling tube connecting laser collimator to dichroic cube
    group.add(makeCyl(0.048, 0.048, 0.16, 16, MAT.brass, -0.11, -0.02, 0.18, 0, 0, Math.PI * 0.5));

    // Motorized 4-Position Optical Filter Wheel (right side of optical bench, rotates subtly on explode)
    var wheelGroup = new THREE.Group();
    wheelGroup.position.set(0.22, 0.01, -0.04);

    // Anodized filter carousel disc with 4 filter mounts
    wheelGroup.add(makeCyl(0.175, 0.175, 0.028, 28, MAT.aluBrushed, 0, 0, 0, Math.PI * 0.5, 0, 0));
    wheelGroup.add(makeCyl(0.046, 0.046, 0.052, 16, MAT.gold, 0, 0, 0, Math.PI * 0.5, 0, 0));

    var filterMats = [MAT.nirFilter, MAT.emeraldFilter, MAT.glassLens, MAT.amberFilter];
    for (var wi = 0; wi < 4; wi++) {
      var wa = (wi / 4) * Math.PI * 2 + Math.PI * 0.25;
      var fx = Math.cos(wa) * 0.105;
      var fy = Math.sin(wa) * 0.105;
      // Brass filter bezel ring + optical filter glass disc
      wheelGroup.add(makeCyl(0.048, 0.048, 0.036, 16, MAT.brass, fx, fy, 0, Math.PI * 0.5, 0, 0));
      wheelGroup.add(makeCyl(0.038, 0.038, 0.040, 16, filterMats[wi], fx, fy, 0, Math.PI * 0.5, 0, 0));
    }
    group.add(wheelGroup);

    // Stepper motor driving the filter wheel from behind
    group.add(makeCyl(0.075, 0.075, 0.12, 18, MAT.chassisDark, 0.22, 0.01, -0.15, Math.PI * 0.5, 0, 0));

    // Front NIR fiber-coupling output barrel (aligns with CCU front-left bezel aperture)
    group.add(makeCyl(0.088, 0.098, 0.16, 22, MAT.aluBrushed, 0.0, 0.0, 0.35, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.070, 0.070, 0.06, 20, MAT.nirAccent, 0.0, 0.0, 0.42, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.052, 0.052, 0.022, 18, MAT.nirFilter, 0.0, 0.0, 0.445, Math.PI * 0.5, 0, 0));

    // NIR Driver & Filter Controller PCB along bottom-right
    group.add(makeBox(0.34, 0.024, 0.38, MAT.pcbTeal, 0.22, -0.175, 0.14));
    group.add(makeBox(0.11, 0.036, 0.11, MAT.icPackage, 0.22, -0.15, 0.14));

    // Subtle rotation of filter wheel during explode to showcase optical filter channels
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      wheelGroup.rotation.z = u * 0.85;
    };

    return group;
  }

  // ===========================================================================
  // 4A. DISPLAY PART 1: 3D Stereoscopic Surgical Monitor Chassis & Stand
  // ===========================================================================
  function buildDisplayMain() {
    var group = new THREE.Group();
    group.name = 'Stereo_Display_Main';

    // Weighted desktop pedestal base resting cleanly above CCU top cover (y = -0.53 -> base at -0.524)
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabY(1.32, 0.058, 0.62, 0.08, -0.524, { bevelSize: 0.010, bevelThickness: 0.008 }),
      MAT.chassisMid
    )));
    // Brushed aluminum top accent plate on stand base
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabY(1.16, 0.014, 0.48, 0.06, -0.466),
      MAT.aluBrushed
    )));

    // Articulated vertical support column & tilt knuckle
    group.add(makeBox(0.24, 0.96, 0.11, MAT.aluDark, 0, 0.01, -0.54));
    group.add(makeBox(0.16, 0.88, 0.04, MAT.chassisLight, 0, 0.01, -0.48));
    // Rear tilt hinge cylinder & VESA mounting yoke
    group.add(makeCyl(0.062, 0.062, 0.30, 18, MAT.titanium, 0, 0.50, -0.50, 0, 0, Math.PI * 0.5));
    group.add(makeBox(0.46, 0.42, 0.045, MAT.aluDark, 0, 0.52, -0.445));

    // VESA corner bolts
    var vesaBolts = [];
    for (var vx = -1; vx <= 1; vx += 2) {
      for (var vy = -1; vy <= 1; vy += 2) {
        vesaBolts.push({ x: vx * 0.17, y: 0.52 + vy * 0.15, z: -0.47, sx: 0.022, sy: 0.016, sz: 0.022, rx: Math.PI * 0.5 });
      }
    }
    group.add(buildInstanced(GEO_CYL_LOW, MAT.steelShaft, vesaBolts));

    // Main Monitor Rear Housing & Beveled Perimeter Frame (centered at y = +0.55, z = -0.37)
    var monW = 2.52;
    var monH = 1.46;
    var monY = 0.55;
    var monZ = -0.42;

    // Rear housing shell
    var rearShell = enableShadows(new THREE.Mesh(
      createPanelZ(monW, monH, 0.11, 0.06, monZ, { bevelSize: 0.018, bevelThickness: 0.014 }),
      MAT.chassisLight
    ));
    rearShell.position.y = monY;
    group.add(rearShell);

    // Rear recessed thermal ventilation louvers (InstancedMesh)
    var rearVents = [];
    for (var rvSide = -1; rvSide <= 1; rvSide += 2) {
      for (var rvi = 0; rvi < 12; rvi++) {
        rearVents.push({
          x: rvSide * 0.72,
          y: monY - 0.36 + rvi * 0.065,
          z: monZ - 0.004,
          sx: 0.62,
          sy: 0.022,
          sz: 0.010
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisDark, rearVents));

    // Rear video input bay (SDI & DisplayPort connectors on lower-rear)
    group.add(makeBox(0.76, 0.14, 0.036, MAT.chassisDark, 0, monY - 0.52, monZ - 0.012));
    var rearPorts = [
      { x: -0.24, y: monY - 0.52, z: monZ - 0.036, sx: 0.032, sy: 0.04, sz: 0.032, rx: Math.PI * 0.5 },
      { x: -0.12, y: monY - 0.52, z: monZ - 0.036, sx: 0.032, sy: 0.04, sz: 0.032, rx: Math.PI * 0.5 },
      { x:  0.12, y: monY - 0.52, z: monZ - 0.036, sx: 0.032, sy: 0.04, sz: 0.032, rx: Math.PI * 0.5 },
      { x:  0.24, y: monY - 0.52, z: monZ - 0.036, sx: 0.032, sy: 0.04, sz: 0.032, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_CYL_LOW, MAT.gold, rearPorts));

    // Active LCD Backlight & Dual-Channel Stereoscopic Display Matrix (front face at z = -0.31)
    group.add(makeBox(monW - 0.16, monH - 0.22, 0.022, MAT.screenPanel, 0, monY + 0.02, -0.305));

    // Geometric Stereo Calibration Reticle & Dual-View HUD Frame (neutral engineering graphic, no logos)
    var hudBars = [
      // Left & Right stereoscopic channel viewport frames
      { x: -0.56, y: monY + 0.44, z: -0.292, sx: 0.94, sy: 0.012, sz: 0.006 },
      { x: -0.56, y: monY - 0.36, z: -0.292, sx: 0.94, sy: 0.012, sz: 0.006 },
      { x:  0.56, y: monY + 0.44, z: -0.292, sx: 0.94, sy: 0.012, sz: 0.006 },
      { x:  0.56, y: monY - 0.36, z: -0.292, sx: 0.94, sy: 0.012, sz: 0.006 },
      // Center vertical stereo divider
      { x:  0.00, y: monY + 0.04, z: -0.292, sx: 0.010, sy: 0.86, sz: 0.006 },
      // Dual crosshair reticles (left eye & right eye alignment targets)
      { x: -0.56, y: monY + 0.04, z: -0.292, sx: 0.24, sy: 0.009, sz: 0.006 },
      { x: -0.56, y: monY + 0.04, z: -0.292, sx: 0.009, sy: 0.24, sz: 0.006 },
      { x:  0.56, y: monY + 0.04, z: -0.292, sx: 0.24, sy: 0.009, sz: 0.006 },
      { x:  0.56, y: monY + 0.04, z: -0.292, sx: 0.009, sy: 0.24, sz: 0.006 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.screenGrid, hudBars));

    // Twin circular optical field-of-view rings inside left & right stereo channels
    var ringGeo = new THREE.RingGeometry(0.24, 0.262, 32);
    var ringL = new THREE.Mesh(ringGeo, MAT.screenGrid);
    ringL.position.set(-0.56, monY + 0.04, -0.290);
    group.add(ringL);
    var ringR = new THREE.Mesh(ringGeo, MAT.screenGrid);
    ringR.position.set(0.56, monY + 0.04, -0.290);
    group.add(ringR);

    // Lower chin status LEDs & soft-key controls
    group.add(makeCyl(0.014, 0.014, 0.014, 10, MAT.ledGreen, -0.98, monY - 0.64, -0.305, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.014, 0.014, 0.014, 10, MAT.ledCyan,  -0.91, monY - 0.64, -0.305, Math.PI * 0.5, 0, 0));
    var monBtns = [];
    for (var mb = 0; mb < 5; mb++) {
      monBtns.push({ x: 0.56 + mb * 0.095, y: monY - 0.64, z: -0.304, sx: 0.052, sy: 0.024, sz: 0.012 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.buttonCap, monBtns));

    return group;
  }

  // ===========================================================================
  // 4B. DISPLAY PART 2: Front 3D Circular-Polarizer Optical Plate & Stereo Bezel
  // ===========================================================================
  function buildDisplayPolarizer() {
    var group = new THREE.Group();
    group.name = 'Stereo_Display_Polarizer';

    var monW = 2.52;
    var monH = 1.46;
    var monY = 0.55;

    // Machined slim outer stereo bezel frame with real screen cutout
    var bezelGeo = createPanelZ(monW, monH, 0.036, 0.055, -0.286, {
      bevelSize: 0.008,
      bevelThickness: 0.006,
      rectHoles: [{ cx: 0, cy: 0.02, w: monW - 0.18, h: monH - 0.24, r: 0.02 }]
    });
    var bezel = enableShadows(new THREE.Mesh(bezelGeo, MAT.bezelFace));
    bezel.position.y = monY;
    group.add(bezel);

    // Micro-retarder / circular-polarizer 3D optical glass sheet seated cleanly inside bezel
    group.add(makeBox(monW - 0.17, monH - 0.23, 0.012, MAT.polarizerFilm, 0, monY + 0.02, -0.268));

    // Top stereo IR-emitter / 3D sync bar mounted along upper bezel edge
    group.add(makeBox(0.54, 0.044, 0.042, MAT.chassisDark, 0, monY + monH * 0.5 - 0.025, -0.262));
    group.add(makeBox(0.32, 0.016, 0.014, MAT.nirAccent, 0, monY + monH * 0.5 - 0.025, -0.238));

    return group;
  }

  // ===========================================================================
  // 5A. LENS PART 1: Dual Stereoscopic Micro-Objective Lens Assemblies
  // Features dynamic axial separation of optical elements via onExplode(t)
  // ===========================================================================
  function buildDualObjectiveLenses() {
    var group = new THREE.Group();
    group.name = 'Dual_Stereo_Objective_Lenses';
    group.position.set(0, SCOPE_Y, SCOPE_Z);

    var animatedElements = [];

    // Build Left (dz = -STEREO_DZ) and Right (dz = +STEREO_DZ) parallel optical channels
    for (var ch = -1; ch <= 1; ch += 2) {
      var dz = ch * STEREO_DZ;

      // Precision anodized outer objective lens barrel (x in [-1.58, -1.17])
      var barrel = makeCyl(0.042, 0.042, 0.41, 22, MAT.aluDark, -1.375, 0, dz, 0, 0, Math.PI * 0.5);
      group.add(barrel);

      // Machined brass retaining thread rings at front & rear of each objective barrel
      group.add(makeCyl(0.044, 0.044, 0.028, 22, MAT.brass, -1.565, 0, dz, 0, 0, Math.PI * 0.5));
      group.add(makeCyl(0.044, 0.044, 0.028, 22, MAT.brass, -1.195, 0, dz, 0, 0, Math.PI * 0.5));

      // Element 1: Front Sapphire Protective Window (x = -1.605)
      var winGrp = new THREE.Group();
      winGrp.position.set(-1.605, 0, dz);
      winGrp.add(makeCyl(0.039, 0.039, 0.016, 20, MAT.glassClear, 0, 0, 0, 0, 0, Math.PI * 0.5));
      winGrp.add(makeCyl(0.043, 0.043, 0.018, 20, MAT.steelShaft, 0.004, 0, 0, 0, 0, Math.PI * 0.5));
      group.add(winGrp);
      animatedElements.push({ obj: winGrp, bx: -1.605, dx: -0.46 });

      // Element 2: Front Meniscus Wide-Angle Coated Glass Lens (x = -1.525)
      var lens1 = new THREE.Group();
      lens1.position.set(-1.525, 0, dz);
      lens1.add(makeCyl(0.036, 0.036, 0.026, 20, MAT.glassCoat, 0, 0, 0, 0, 0, Math.PI * 0.5));
      var dome1 = enableShadows(new THREE.Mesh(GEO_SPH, MAT.glassLens));
      dome1.scale.set(0.016, 0.034, 0.034);
      dome1.position.x = -0.010;
      lens1.add(dome1);
      group.add(lens1);
      animatedElements.push({ obj: lens1, bx: -1.525, dx: -0.32 });

      // Element 3: Aperture Stop Iris Ring & Spacer (x = -1.435)
      var stopRing = makeCyl(0.038, 0.038, 0.020, 20, MAT.chassisDark, -1.435, 0, dz, 0, 0, Math.PI * 0.5);
      group.add(stopRing);
      animatedElements.push({ obj: stopRing, bx: -1.435, dx: -0.18 });

      // Element 4: Achromatic Doublet Relay Group (x = -1.325)
      var doublet = new THREE.Group();
      doublet.position.set(-1.325, 0, dz);
      doublet.add(makeCyl(0.035, 0.035, 0.042, 20, MAT.glassLens, 0, 0, 0, 0, 0, Math.PI * 0.5));
      doublet.add(makeCyl(0.037, 0.037, 0.016, 20, MAT.brass, 0.022, 0, 0, 0, 0, Math.PI * 0.5));
      group.add(doublet);
      animatedElements.push({ obj: doublet, bx: -1.325, dx: -0.06 });

      // Element 5: Rear Focusing Field Lens + NIR Cut/Pass Filter Window (x = -1.215)
      var rearLens = makeCyl(0.034, 0.034, 0.022, 20, MAT.nirFilter, -1.215, 0, dz, 0, 0, Math.PI * 0.5);
      group.add(rearLens);
      animatedElements.push({ obj: rearLens, bx: -1.215, dx: 0.04 });
    }

    // Precision optical bridge clamp tying left & right stereo barrels for exact inter-pupillary alignment
    group.add(makeBox(0.14, 0.068, STEREO_DZ * 2 + 0.02, MAT.titanium, -1.36, 0, 0));

    // Twin Upper & Lower Fiber-Optic Illumination Light-Guide Exit Bundles flanking the dual objectives
    for (var il = -1; il <= 1; il += 2) {
      var dy = il * 0.078;
      group.add(makeCyl(0.022, 0.022, 0.42, 14, MAT.aluBrushed, -1.38, dy, 0, 0, 0, Math.PI * 0.5));
      group.add(makeCyl(0.017, 0.017, 0.024, 14, MAT.fiberGlow, -1.595, dy, 0, 0, 0, Math.PI * 0.5));
    }

    // Zero-allocation per-frame explode hook: fans out the multi-element lenses axially along -X
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var i = 0; i < animatedElements.length; i++) {
        var el = animatedElements[i];
        el.obj.position.x = el.bx + el.dx * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // 5B. LENS PART 2: Hollow Stainless Endoscope Outer Shaft & Distal Tip Sleeve
  // ===========================================================================
  function buildScopeShaft() {
    var group = new THREE.Group();
    group.name = 'Endoscope_Optical_Shaft';
    group.position.set(0, SCOPE_Y, SCOPE_Z);

    // Hollow surgical-grade stainless steel outer shaft (rOuter=0.132, rInner=0.110)
    // Spans x in [-1.59, +0.18], completely clearing inner lenses & sensors (r <= 0.102)
    group.add(enableShadows(new THREE.Mesh(
      createHollowTubeX(0.132, 0.110, 1.77, -1.59, 32),
      MAT.steelShaft
    )));

    // Distal tapered ceramic/titanium atraumatic tip collar (hollow)
    group.add(enableShadows(new THREE.Mesh(
      createHollowTubeX(0.136, 0.112, 0.065, -1.615, 32),
      MAT.titanium
    )));

    // Depth-graduation laser-etched measurement rings along shaft (InstancedMesh)
    var rings = [];
    for (var ri = 0; ri < 7; ri++) {
      rings.push({
        x: -1.38 + ri * 0.22,
        y: 0,
        z: 0,
        sx: 0.1345,
        sy: 0.012,
        sz: 0.1345,
        rz: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.chassisDark, rings));

    // Proximal shaft locking collar & strain flange (hollow, x in [+0.12, +0.195])
    group.add(enableShadows(new THREE.Mesh(
      createHollowTubeX(0.165, 0.112, 0.075, 0.12, 28),
      MAT.aluBrushed
    )));
    // Gold optical alignment index ring on proximal collar
    group.add(enableShadows(new THREE.Mesh(
      createHollowTubeX(0.169, 0.156, 0.016, 0.145, 28),
      MAT.gold
    )));

    return group;
  }

  // ===========================================================================
  // 6A. SENSOR PART 1: Dual Chip-on-Tip CMOS Image Sensors + Micro-PCBs + Flex Bus
  // ===========================================================================
  function buildDualSensors() {
    var group = new THREE.Group();
    group.name = 'Dual_CMOS_Image_Sensors';
    group.position.set(0, SCOPE_Y, SCOPE_Z);

    var smdItems = [];
    var padItems = [];

    // Left (dz = -STEREO_DZ) and Right (dz = +STEREO_DZ) CMOS Sensor Packages behind the lenses
    for (var ch = -1; ch <= 1; ch += 2) {
      var dz = ch * STEREO_DZ;

      // 1. Optical cover glass directly facing -X toward rear of objective lens (x = -1.148)
      group.add(makeBox(0.008, 0.082, 0.082, MAT.glassClear, -1.148, 0, dz));

      // 2. Iridescent active pixel CMOS silicon die (x = -1.136)
      group.add(makeBox(0.014, 0.074, 0.074, MAT.cmosDie, -1.136, 0, dz));

      // 3. Ceramic LCC chip carrier substrate (x = -1.116)
      group.add(makeBox(0.026, 0.094, 0.094, MAT.cmosCeramic, -1.116, 0, dz));

      // 4. Gold perimeter wire-bond / solder castellation pads around ceramic carrier
      for (var p = -2; p <= 2; p++) {
        padItems.push({ x: -1.112, y:  0.048, z: dz + p * 0.016, sx: 0.018, sy: 0.006, sz: 0.008 });
        padItems.push({ x: -1.112, y: -0.048, z: dz + p * 0.016, sx: 0.018, sy: 0.006, sz: 0.008 });
      }

      // 5. Miniature vertical sensor head PCB behind ceramic carrier (x = -1.088)
      group.add(makeBox(0.022, 0.098, 0.098, MAT.pcbGreen, -1.088, 0, dz));

      // 6. Horizontal miniature readout/amplifier daughter-PCB extending rearward (x in [-1.07, -0.78])
      group.add(makeBox(0.29, 0.016, 0.088, MAT.pcbTeal, -0.925, 0, dz));

      // 7. Miniature SMD capacitors & ADC/regulator ICs on top & bottom of daughter-PCB
      smdItems.push({ x: -0.99, y:  0.018, z: dz, sx: 0.068, sy: 0.020, sz: 0.056 });
      smdItems.push({ x: -0.87, y:  0.016, z: dz - 0.018, sx: 0.036, sy: 0.016, sz: 0.024 });
      smdItems.push({ x: -0.87, y:  0.016, z: dz + 0.018, sx: 0.036, sy: 0.016, sz: 0.024 });
      smdItems.push({ x: -0.94, y: -0.016, z: dz, sx: 0.052, sy: 0.016, sz: 0.044 });

      // 8. Shielded copper/polyimide high-speed flex ribbon running back to proximal handle (x in [-0.78, +0.15])
      group.add(makeBox(0.93, 0.010, 0.046, MAT.copper, -0.315, 0.014, dz));
      group.add(makeBox(0.93, 0.008, 0.042, MAT.aluDark, -0.315, -0.012, dz));
    }

    group.add(buildInstanced(GEO_BOX, MAT.icPackage, smdItems));
    group.add(buildInstanced(GEO_BOX, MAT.gold, padItems));

    // Twin internal quartz illumination fiber bundles running parallel to the flex ribbons
    for (var fb = -1; fb <= 1; fb += 2) {
      group.add(makeCyl(0.014, 0.014, 1.32, 10, MAT.fiberGlow, -0.50, fb * 0.066, 0, 0, 0, Math.PI * 0.5));
    }

    // Internal structural spine & rear board-to-board micro-connector plug at x = +0.155
    group.add(makeBox(0.036, 0.115, 0.135, MAT.chassisDark, 0.155, 0, 0));
    group.add(makeBox(0.016, 0.085, 0.105, MAT.gold, 0.178, 0, 0));

    return group;
  }

  // ===========================================================================
  // 6B. SENSOR PART 2: Proximal Camera Head Housing & LVDS Serializer Electronics
  // ===========================================================================
  function buildCameraHandle() {
    var group = new THREE.Group();
    group.name = 'Endoscope_Camera_Head';
    group.position.set(0, SCOPE_Y, SCOPE_Z);

    // Front optical rotation coupler collar (x in [+0.20, +0.30])
    group.add(makeCyl(0.172, 0.185, 0.10, 28, MAT.aluBrushed, 0.25, 0, 0, 0, 0, Math.PI * 0.5));

    // Main ergonomic machined camera head body (x in [+0.30, +0.76])
    group.add(makeCyl(0.185, 0.172, 0.46, 28, MAT.chassisLight, 0.53, 0, 0, 0, 0, Math.PI * 0.5));

    // Tactile anti-slip polymer grip rings around camera head (InstancedMesh)
    var gripRings = [];
    for (var gi = 0; gi < 4; gi++) {
      gripRings.push({
        x: 0.36 + gi * 0.105,
        y: 0,
        z: 0,
        sx: 0.186,
        sy: 0.038,
        sz: 0.186,
        rz: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.gripPolymer, gripRings));

    // Top control console bridge with 3 programmable surgical imaging buttons (WB / Capture / NIR)
    group.add(makeBox(0.34, 0.056, 0.12, MAT.chassisDark, 0.52, 0.182, 0));
    group.add(makeCyl(0.028, 0.030, 0.024, 14, MAT.buttonCap, 0.41, 0.214, 0, 0, 0, 0));
    group.add(makeCyl(0.028, 0.030, 0.024, 14, MAT.ledCyan,   0.52, 0.214, 0, 0, 0, 0));
    group.add(makeCyl(0.028, 0.030, 0.024, 14, MAT.nirAccent, 0.63, 0.214, 0, 0, 0, 0));

    // Rear tapered tailpiece & strain-relief socket (x in [+0.76, +0.86])
    group.add(makeCyl(0.168, 0.105, 0.10, 24, MAT.titanium, 0.81, 0, 0, 0, 0, Math.PI * 0.5));

    // Visible internal LVDS serializer PCB & gold connector pins at front mating face (revealed when exploded)
    group.add(makeBox(0.022, 0.13, 0.15, MAT.pcbGreen, 0.205, 0, 0));
    group.add(makeBox(0.018, 0.08, 0.09, MAT.icPackage, 0.216, 0, 0));

    return group;
  }

  // ===========================================================================
  // 7. CABLE: Composite Fiber-Optic Light-Guide & Shielded Video Umbilical Cable
  // ===========================================================================
  function buildUmbilicalCable() {
    var group = new THREE.Group();
    group.name = 'Composite_Umbilical_Cable';

    var hostPortY = CCU_Y - 0.01;       // -0.86
    var hostPortZ = CCU_Z + CCU_D * 0.5; // +0.60

    // --- Main Thick Composite Umbilical Curve (Host Light-Guide Port -> Endoscope Rear) ---
    var mainPts = [
      new THREE.Vector3(0.74, hostPortY, hostPortZ + 0.08),
      new THREE.Vector3(0.78, hostPortY, hostPortZ + 0.30),
      new THREE.Vector3(1.24, hostPortY + 0.04, 0.96),
      new THREE.Vector3(1.48, -0.54, 1.08),
      new THREE.Vector3(1.36, SCOPE_Y - 0.04, SCOPE_Z + 0.06),
      new THREE.Vector3(1.06, SCOPE_Y, SCOPE_Z),
      new THREE.Vector3(0.88, SCOPE_Y, SCOPE_Z)
    ];
    var mainCurve = new CubicSplineCurve(mainPts);
    var mainTubeGeo = new THREE.TubeGeometry(mainCurve, 52, 0.056, 16, false);
    group.add(enableShadows(new THREE.Mesh(mainTubeGeo, MAT.cableJacket)));

    // --- Secondary Shielded Video Branch (Host Center Video Port -> Y-Manifold on Main Cable) ---
    var branchPts = [
      new THREE.Vector3(0.00, CCU_Y - 0.05, hostPortZ + 0.06),
      new THREE.Vector3(0.06, CCU_Y - 0.05, hostPortZ + 0.24),
      new THREE.Vector3(0.42, hostPortY, hostPortZ + 0.31),
      new THREE.Vector3(0.80, hostPortY, hostPortZ + 0.30)
    ];
    var branchCurve = new CubicSplineCurve(branchPts);
    var branchTubeGeo = new THREE.TubeGeometry(branchCurve, 30, 0.034, 12, false);
    group.add(enableShadows(new THREE.Mesh(branchTubeGeo, MAT.cableJacket)));

    // --- Secondary NIR Fiber Excitation Patch Branch (Host Left Fluor Port -> Y-Manifold) ---
    var nirPts = [
      new THREE.Vector3(-0.74, hostPortY, hostPortZ + 0.06),
      new THREE.Vector3(-0.68, hostPortY - 0.06, hostPortZ + 0.28),
      new THREE.Vector3(-0.10, hostPortY - 0.09, hostPortZ + 0.34),
      new THREE.Vector3( 0.56, hostPortY - 0.04, hostPortZ + 0.33),
      new THREE.Vector3( 0.80, hostPortY, hostPortZ + 0.30)
    ];
    var nirCurve = new CubicSplineCurve(nirPts);
    var nirTubeGeo = new THREE.TubeGeometry(nirCurve, 36, 0.024, 10, false);
    group.add(enableShadows(new THREE.Mesh(nirTubeGeo, MAT.nirAccent)));

    // Precision Y-Combiner Manifold Cuff where Light + Video + NIR merge into the thick umbilical
    group.add(makeCyl(0.078, 0.074, 0.14, 20, MAT.aluDark, 0.80, hostPortY, hostPortZ + 0.30, 0, 0, Math.PI * 0.5));
    group.add(makeCyl(0.082, 0.082, 0.024, 20, MAT.gold, 0.80, hostPortY, hostPortZ + 0.30, 0, 0, Math.PI * 0.5));

    // --- Host-End Push-Pull Connectors (Light-Guide, Center Video, NIR Fluor) ---
    // 1. Light-Guide Bayonet Plug at (+0.74, hostPortY, hostPortZ)
    group.add(makeCyl(0.082, 0.086, 0.12, 22, MAT.aluBrushed, 0.74, hostPortY, hostPortZ + 0.07, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.066, 0.066, 0.05, 18, MAT.gold, 0.74, hostPortY, hostPortZ + 0.01, Math.PI * 0.5, 0, 0));
    // 2. Center Digital Video Push-Pull Plug at (0.00, CCU_Y - 0.05, hostPortZ)
    group.add(makeCyl(0.062, 0.066, 0.11, 20, MAT.aluBrushed, 0.00, CCU_Y - 0.05, hostPortZ + 0.06, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.052, 0.052, 0.020, 18, MAT.ledCyan, 0.00, CCU_Y - 0.05, hostPortZ + 0.09, Math.PI * 0.5, 0, 0));
    // 3. Left NIR Optical Fiber Plug at (-0.74, hostPortY, hostPortZ)
    group.add(makeCyl(0.056, 0.060, 0.10, 18, MAT.aluBrushed, -0.74, hostPortY, hostPortZ + 0.055, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.044, 0.044, 0.020, 16, MAT.nirAccent, -0.74, hostPortY, hostPortZ + 0.085, Math.PI * 0.5, 0, 0));

    // --- Endoscope-End Threaded Coupling Nut & Ribbed Strain-Relief Boot ---
    group.add(makeCyl(0.084, 0.090, 0.09, 22, MAT.aluBrushed, 0.90, SCOPE_Y, SCOPE_Z, 0, 0, Math.PI * 0.5));
    group.add(makeCyl(0.072, 0.072, 0.022, 20, MAT.gold, 0.865, SCOPE_Y, SCOPE_Z, 0, 0, Math.PI * 0.5));

    // Ribbed flexible strain-relief rings at endoscope rear (InstancedMesh)
    var bootRings = [];
    for (var br = 0; br < 6; br++) {
      var rStep = 0.078 - br * 0.0035;
      bootRings.push({
        x: 0.955 + br * 0.024,
        y: SCOPE_Y,
        z: SCOPE_Z,
        sx: rStep,
        sy: 0.013,
        sz: rStep,
        rz: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.cableRib, bootRings));

    // Protective spiral armor / cable management clamping collars along main umbilical
    var cableCollars = [];
    var collarTs = [0.24, 0.42, 0.60, 0.78];
    for (var ci = 0; ci < collarTs.length; ci++) {
      var pt = mainCurve.getPoint(collarTs[ci]);
      var tan = mainCurve.getTangent(collarTs[ci]).normalize();
      var q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
      var e = new THREE.Euler().setFromQuaternion(q);
      cableCollars.push({
        x: pt.x, y: pt.y, z: pt.z,
        sx: 0.063, sy: 0.042, sz: 0.063,
        rx: e.x, ry: e.y, rz: e.z
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.titanium, cableCollars));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Imaging Chain Components
  // Allowed IDs ONLY: 'lens', 'sensor', 'light', 'cable', 'ccu', 'display', 'fluor'
  // ===========================================================================
  var parts = [];

  // 1. Camera Control Unit (Rackmount Host Chassis + Removable Top Cover)
  parts.push({
    id: 'ccu',
    obj: buildCcuChassis(),
    ex: [0, -1.25, -0.45]
  });
  parts.push({
    id: 'ccu',
    obj: buildCcuTopLid(),
    ex: [0, -0.22, -1.55]
  });

  // 2. High-Intensity Light Source Module (Heatsink, Blower & Condenser)
  parts.push({
    id: 'light',
    obj: buildLightModule(),
    ex: [1.45, -0.75, 0.65]
  });

  // 3. NIR Fluorescence Excitation & Motorized Filter-Wheel Module
  parts.push({
    id: 'fluor',
    obj: buildFluorModule(),
    ex: [-1.45, -0.75, 0.65]
  });

  // 4. 3D Stereoscopic Display (Monitor + Front Circular-Polarizer Layer)
  parts.push({
    id: 'display',
    obj: buildDisplayMain(),
    ex: [0, 1.45, -0.95]
  });
  parts.push({
    id: 'display',
    obj: buildDisplayPolarizer(),
    ex: [0, 1.45, -0.15]
  });

  // 5. Dual Stereoscopic Objective Lenses + Hollow Rigid Optical Shaft
  parts.push({
    id: 'lens',
    obj: buildDualObjectiveLenses(),
    ex: [-1.65, 0.55, 1.05]
  });
  parts.push({
    id: 'lens',
    obj: buildScopeShaft(),
    ex: [-0.75, 0.15, 0.85]
  });

  // 6. Dual CMOS Image Sensors + Proximal Camera Head Electronics
  parts.push({
    id: 'sensor',
    obj: buildDualSensors(),
    ex: [-0.20, 0.95, 1.05]
  });
  parts.push({
    id: 'sensor',
    obj: buildCameraHandle(),
    ex: [0.65, 0.55, 1.05]
  });

  // 7. Composite Fiber-Optic Light-Guide & Shielded Video Umbilical Cable
  parts.push({
    id: 'cable',
    obj: buildUmbilicalCable(),
    ex: [1.75, 0.25, 0.85]
  });

  return parts;
};
