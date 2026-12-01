window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Laser-Produced Plasma (LPP) EUV Light Source - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.euvsrc = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid transient allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var DEG = Math.PI / 180;

  // ---------------------------------------------------------------------------
  // Master Parametric Coordinates (Assembled envelope ~3.62 x 3.04 x 2.30, centered at origin)
  // Main EUV optical axis lies horizontally along +X at (y = Y_OPT, z = 0)
  // ---------------------------------------------------------------------------
  var Y_OPT = 0.22;         // Main EUV optical axis height
  var X_F1 = 0.06;          // Primary focus F1 (tin droplet / plasma interaction point)
  var X_F2 = 1.76;          // Secondary focus F2 (Intermediate Focus exit)

  var CH_R_IN = 0.72;       // Vacuum chamber inner wall radius
  var CH_R_OUT = 0.77;      // Vacuum chamber outer wall radius
  var CH_X0 = -0.62;        // Chamber rear bulkhead outer face
  var CH_X1 = 0.70;         // Chamber front IF mating flange outer face
  var CH_DRUM_X0 = -0.56;   // Main cylindrical drum start
  var CH_DRUM_X1 = 0.64;    // Main cylindrical drum end

  // Clamshell split angles in shape coordinates: y = Y_OPT + r*sin(phi), z = -r*cos(phi)
  // phi=0 -> -Z (H2), phi=90deg -> +Y (Droplet), phi=180deg -> +Z (Metro), phi=270deg -> -Y (Catcher)
  var PHI_SPLIT_A = -40 * DEG;
  var PHI_SPLIT_B = 140 * DEG;
  var PHI_SPLIT_C = 320 * DEG;

  // Lower sub-fab CO2 drive laser deck optical axis
  var DL_Y_AXIS = -1.24;
  var DL_X0 = -1.16;        // Drive laser output flange face
  var DL_X1 = 0.86;         // Drive laser input flange face (mates with seed laser)

  // Collector mathematical ellipsoid parameters (exact foci at X_F1 and X_F2)
  var ELL_XC = (X_F1 + X_F2) * 0.5; // 0.91
  var ELL_C = (X_F2 - X_F1) * 0.5;  // 0.85
  var ELL_A = 1.27;
  var ELL_B = Math.sqrt(ELL_A * ELL_A - ELL_C * ELL_C); // ~0.9436

  function ellipsoidR(x) {
    var u = (x - ELL_XC) / ELL_A;
    var v = 1 - u * u;
    return v > 0 ? ELL_B * Math.sqrt(v) : 0;
  }

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Crisp legibility on both dark and light viewer backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, extra) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) {
          cfg[k] = extra[k];
        }
      }
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // UHV stainless steel & machined aluminum
    steelMain: stdMat(0xb4bec8, 0.32, 0.76),
    steelLight: stdMat(0xc8d1da, 0.25, 0.80),
    steelMid: stdMat(0x95a2b0, 0.38, 0.72),
    steelDark: stdMat(0x6b7888, 0.42, 0.66),
    bellows: stdMat(0xbcc6d0, 0.28, 0.82),

    // Scientific enclosures & structural frames
    housingSlate: stdMat(0x6c8ca8, 0.38, 0.26),
    housingSlateLight: stdMat(0x84a3be, 0.35, 0.28),
    housingTeal: stdMat(0x5c9494, 0.38, 0.24),
    housingTealLight: stdMat(0x76adad, 0.34, 0.26),
    housingSilver: stdMat(0xcbd3dc, 0.34, 0.56),
    invarFrame: stdMat(0x7e8a98, 0.36, 0.62),
    ceramic: stdMat(0xdbe0e6, 0.46, 0.06),
    gasketSeal: stdMat(0x525e6b, 0.62, 0.14),

    // Thermal & optical metals
    copper: stdMat(0xd68554, 0.27, 0.82),
    copperDark: stdMat(0xb86e42, 0.35, 0.76),
    gold: stdMat(0xdeb356, 0.22, 0.86),
    brass: stdMat(0xd1a858, 0.30, 0.78),
    molybdenum: stdMat(0x8e99a8, 0.30, 0.82),
    moltenTin: stdMat(0xe0e8f2, 0.14, 0.90),

    // Collector multilayer optic & H2 gas system
    collectorMirror: stdMat(0x8ec5ea, 0.10, 0.88, {
      emissive: 0x1a3854,
      emissiveIntensity: 0.26,
      side: THREE.DoubleSide
    }),
    collectorBack: stdMat(0xa0acb8, 0.34, 0.76),
    h2Manifold: stdMat(0x76aac6, 0.34, 0.48),
    h2Shroud: stdMat(0x8db8cf, 0.36, 0.56),

    // Transmissive optical elements & physical beam guides
    diamondWin: stdMat(0xe2b658, 0.14, 0.20, {
      transparent: true,
      opacity: 0.74,
      emissive: 0x6b4610,
      emissiveIntensity: 0.24
    }),
    lensGlass: stdMat(0x7cb8da, 0.10, 0.24, {
      transparent: true,
      opacity: 0.68,
      emissive: 0x1a3d56,
      emissiveIntensity: 0.22
    }),
    laserBeam: stdMat(0xf07a48, 0.22, 0.05, {
      transparent: true,
      opacity: 0.30,
      emissive: 0xea5828,
      emissiveIntensity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    euvBeam: stdMat(0x7cbcff, 0.22, 0.05, {
      transparent: true,
      opacity: 0.17,
      emissive: 0x529af2,
      emissiveIntensity: 0.75,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    metroBeam: stdMat(0x6ad6a4, 0.22, 0.05, {
      transparent: true,
      opacity: 0.19,
      emissive: 0x42ba82,
      emissiveIntensity: 0.70,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    plasmaCore: stdMat(0xdcf4ff, 0.10, 0.05, {
      emissive: 0x92d6ff,
      emissiveIntensity: 1.45
    }),
    plasmaHalo: stdMat(0x88caff, 0.20, 0.00, {
      transparent: true,
      opacity: 0.36,
      emissive: 0x60b2ff,
      emissiveIntensity: 0.95,
      depthWrite: false
    }),

    // Subtle status indicators
    ledGreen: stdMat(0x5ad688, 0.25, 0.10, {
      emissive: 0x32b262,
      emissiveIntensity: 0.85
    }),
    ledAmber: stdMat(0xf2ba48, 0.25, 0.10, {
      emissive: 0xd89020,
      emissiveIntensity: 0.85
    })
  };

  // ---------------------------------------------------------------------------
  // Shared Unit Geometries for InstancedMesh
  // ---------------------------------------------------------------------------
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL_Y = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_HEX_BOLT_Y = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_HEX_BOLT_X = new THREE.CylinderGeometry(1, 1, 1, 6);
  GEO_HEX_BOLT_X.rotateZ(-Math.PI * 0.5);
  var GEO_DROPLET = new THREE.SphereGeometry(0.014, 10, 8);
  var GEO_TORUS_UNIT = new THREE.TorusGeometry(1, 0.12, 7, 20);
  GEO_TORUS_UNIT.rotateY(Math.PI * 0.5); // Lies in YZ plane (normal along +X)

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj, cast, recv) {
    obj.castShadow = cast !== undefined ? cast : true;
    obj.receiveShadow = recv !== undefined ? recv : true;
    return obj;
  }

  function buildInstanced(geo, mat, items, noShadow) {
    if (!items || items.length === 0) return new THREE.Group();
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required in Three.js r128 for InstancedMesh
    enableShadows(mesh, !noShadow, !noShadow);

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

  function makeBox(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCylY(rTop, rBot, len, segs, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, segs || 20), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCylX(rTop, rBot, len, segs, mat, x, y, z) {
    // After rotateZ(-PI/2): rTop sits at +X (+len/2), rBot sits at -X (-len/2)
    var g = new THREE.CylinderGeometry(rTop, rBot, len, segs || 20);
    g.rotateZ(-Math.PI * 0.5);
    var m = new THREE.Mesh(g, mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCylZ(rTop, rBot, len, segs, mat, x, y, z) {
    // After rotateX(+PI/2): rTop sits at +Z (+len/2), rBot sits at -Z (-len/2)
    var g = new THREE.CylinderGeometry(rTop, rBot, len, segs || 20);
    g.rotateX(Math.PI * 0.5);
    var m = new THREE.Mesh(g, mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makePipe(pts, radius, tubularSegs, radialSegs, mat) {
    var vecs = [];
    for (var i = 0; i < pts.length; i++) {
      vecs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(vecs);
    var geo = new THREE.TubeGeometry(curve, tubularSegs || 20, radius, radialSegs || 10, false);
    return enableShadows(new THREE.Mesh(geo, mat));
  }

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

  // Extruded rounded chassis block spanning world X in [x0, x0 + lenX], centered at (0, yC, zC)
  function createExtrudedBlockX(lenX, hY, dZ, r, x0, opts) {
    opts = opts || {};
    var bevel = opts.bevel || 0;
    var useBevel = bevel > 0 && lenX > bevel * 2.5;
    var shape = createRoundedRectShape(
      useBevel ? dZ - bevel * 2 : dZ,
      useBevel ? hY - bevel * 2 : hY,
      Math.max(0.002, (r || 0) - (useBevel ? bevel : 0))
    );
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: useBevel ? lenX - bevel * 2 : lenX,
      bevelEnabled: useBevel,
      bevelThickness: useBevel ? bevel : 0,
      bevelSize: useBevel ? bevel : 0,
      bevelSegments: useBevel ? 2 : 0,
      curveSegments: opts.curveSegments || 5
    });
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0 + (useBevel ? bevel : 0), 0, 0);
    return geo;
  }

  // Watertight chamfered hollow cylinder along +X from x0 to x1
  function createHollowCylXGeo(rIn, rOut, x0, x1, segs, chamfer) {
    var c = Math.min(chamfer || 0.003, (rOut - rIn) * 0.25, (x1 - x0) * 0.25);
    var pts = [
      new THREE.Vector2(rOut - c, x0),
      new THREE.Vector2(rOut, x0 + c),
      new THREE.Vector2(rOut, x1 - c),
      new THREE.Vector2(rOut - c, x1),
      new THREE.Vector2(rIn + c, x1),
      new THREE.Vector2(rIn, x1 - c),
      new THREE.Vector2(rIn, x0 + c),
      new THREE.Vector2(rIn + c, x0),
      new THREE.Vector2(rOut - c, x0)
    ];
    var geo = new THREE.LatheGeometry(pts, segs || 28);
    geo.rotateZ(-Math.PI * 0.5);
    return geo;
  }

  // Watertight chamfered hollow cylinder along +Y from y0 to y1
  function createHollowCylYGeo(rIn, rOut, y0, y1, segs, chamfer) {
    var c = Math.min(chamfer || 0.003, (rOut - rIn) * 0.25, (y1 - y0) * 0.25);
    var pts = [
      new THREE.Vector2(rOut - c, y0),
      new THREE.Vector2(rOut, y0 + c),
      new THREE.Vector2(rOut, y1 - c),
      new THREE.Vector2(rOut - c, y1),
      new THREE.Vector2(rIn + c, y1),
      new THREE.Vector2(rIn, y1 - c),
      new THREE.Vector2(rIn, y0 + c),
      new THREE.Vector2(rIn + c, y0),
      new THREE.Vector2(rOut - c, y0)
    ];
    return new THREE.LatheGeometry(pts, segs || 24);
  }

  // Solid-wall cylindrical shell arc spanning X in [x0, x1] and angle phi in [phi0, phi1]
  // World mapping (relative to chamber optical axis): y = r*sin(phi), z = -r*cos(phi)
  function createArcShellGeo(rIn, rOut, phi0, phi1, x0, x1, arcSegs) {
    var segs = Math.max(3, arcSegs || 16);
    var shape = new THREE.Shape();
    var i, a;
    for (i = 0; i <= segs; i++) {
      a = phi0 + (phi1 - phi0) * (i / segs);
      if (i === 0) {
        shape.moveTo(rOut * Math.cos(a), rOut * Math.sin(a));
      } else {
        shape.lineTo(rOut * Math.cos(a), rOut * Math.sin(a));
      }
    }
    for (i = segs; i >= 0; i--) {
      a = phi0 + (phi1 - phi0) * (i / segs);
      shape.lineTo(rIn * Math.cos(a), rIn * Math.sin(a));
    }
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: x1 - x0,
      bevelEnabled: false,
      curveSegments: 1
    });
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0, 0, 0);
    return geo;
  }

  // Hollow bolted radial vacuum port collar oriented at angle phiPort on the chamber
  function createPortCollar(cfg) {
    var g = new THREE.Group();
    g.position.set(cfg.x, 0, 0);
    g.rotation.x = cfg.phi - Math.PI * 0.5;

    var rFlangeStart = cfg.rEnd - cfg.flangeThick;
    // Neck tube
    g.add(enableShadows(new THREE.Mesh(
      createHollowCylYGeo(cfg.rIn, cfg.rOut, cfg.rStart, rFlangeStart + 0.004, 24, 0.002),
      cfg.matBody || MAT.steelMain
    )));
    // Bolted CF flange face
    g.add(enableShadows(new THREE.Mesh(
      createHollowCylYGeo(cfg.rIn, cfg.rFlange, rFlangeStart, cfg.rEnd, 24, 0.003),
      cfg.matFlange || MAT.steelLight
    )));
    // Optional viewport window glass inset inside the flange
    if (cfg.addWindow) {
      var win = new THREE.Mesh(
        new THREE.CylinderGeometry(cfg.rIn - 0.003, cfg.rIn - 0.003, 0.010, 20),
        MAT.lensGlass
      );
      win.position.set(0, cfg.rEnd - 0.012, 0);
      enableShadows(win, false, false);
      g.add(win);
    }
    // Flange bolt ring
    var bolts = [];
    var nBolts = cfg.boltCount || 8;
    var boltR = (cfg.rOut + cfg.rFlange) * 0.5;
    for (var i = 0; i < nBolts; i++) {
      var ang = (i / nBolts) * Math.PI * 2;
      bolts.push({
        x: Math.cos(ang) * boltR,
        y: cfg.rEnd + 0.006,
        z: Math.sin(ang) * boltR,
        sx: 0.009,
        sy: 0.012,
        sz: 0.009
      });
    }
    g.add(buildInstanced(GEO_HEX_BOLT_Y, MAT.steelDark, bolts));
    return g;
  }

  // Helper to push a circle of axial flange bolts facing +X or -X
  function pushAxialBolts(arr, xFace, yCenter, zCenter, boltR, count, radius, len, phase) {
    var ph = phase || 0;
    for (var i = 0; i < count; i++) {
      var a = ph + (i / count) * Math.PI * 2;
      arr.push({
        x: xFace,
        y: yCenter + Math.sin(a) * boltR,
        z: zCenter + Math.cos(a) * boltR,
        sx: len || 0.014,
        sy: radius || 0.010,
        sz: radius || 0.010
      });
    }
  }

  // ===========================================================================
  // 1. SEED: Master Oscillator Seed Laser Unit (Compact Precision Chassis)
  // ===========================================================================
  function buildSeedLaser() {
    var group = new THREE.Group();
    group.name = 'Seed_Laser_Master_Oscillator';

    var x0 = 0.94;
    var x1 = 1.66;
    var len = x1 - x0;
    var xMid = (x0 + x1) * 0.5;
    var yBot = -1.46;
    var yTop = -1.04;
    var hBody = yTop - yBot;
    var yMid = (yBot + yTop) * 0.5;
    var dZ = 0.58;

    // 4 vibration-isolation leveling feet resting on sub-fab floor y = -1.52
    var feetPads = [];
    var feetStems = [];
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        var px = xMid + fx * 0.28;
        var pz = fz * 0.22;
        feetPads.push({ x: px, y: -1.505, z: pz, sx: 0.044, sy: 0.030, sz: 0.044 });
        feetStems.push({ x: px, y: -1.475, z: pz, sx: 0.026, sy: 0.032, sz: 0.026 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL_Y, MAT.gasketSeal, feetPads));
    group.add(buildInstanced(GEO_UNIT_CYL_Y, MAT.steelMid, feetStems));

    // Main beveled anodized master-oscillator enclosure
    var bodyMesh = enableShadows(new THREE.Mesh(
      createExtrudedBlockX(len, hBody, dZ, 0.035, x0, { bevel: 0.010 }),
      MAT.housingTeal
    ));
    bodyMesh.position.set(0, yMid, 0);
    group.add(bodyMesh);

    // Brushed aluminum base plinth & top bezel frame
    var basePlate = enableShadows(new THREE.Mesh(
      createExtrudedBlockX(len + 0.02, 0.045, dZ + 0.02, 0.028, x0 - 0.01, { bevel: 0.005 }),
      MAT.housingSilver
    ));
    basePlate.position.set(0, yBot + 0.022, 0);
    group.add(basePlate);

    var topLid = enableShadows(new THREE.Mesh(
      createExtrudedBlockX(len - 0.05, 0.022, dZ - 0.05, 0.020, x0 + 0.025, { bevel: 0.004 }),
      MAT.housingTealLight
    ));
    topLid.position.set(0, yTop + 0.008, 0);
    group.add(topLid);

    // Top extruded heat-sink fin array (thermal stabilization for seed oscillator)
    var fins = [];
    for (var fi = -7; fi <= 7; fi++) {
      fins.push({
        x: xMid + fi * 0.038,
        y: yTop + 0.030,
        z: -0.05,
        sx: 0.010,
        sy: 0.028,
        sz: 0.34
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelLight, fins));

    // Front (+Z) diagnostic control face: recessed bezel, readout screen, interlock key & LEDs
    group.add(makeBox(0.56, 0.28, 0.016, MAT.housingSilver, xMid, yMid + 0.01, dZ * 0.5 + 0.002));
    group.add(makeBox(0.24, 0.11, 0.012, MAT.steelDark, xMid - 0.10, yMid + 0.04, dZ * 0.5 + 0.010));
    group.add(makeBox(0.20, 0.075, 0.008, MAT.h2Manifold, xMid - 0.10, yMid + 0.04, dZ * 0.5 + 0.015));

    // Status LED indicators & rotary interlock switches
    group.add(makeCylZ(0.012, 0.012, 0.016, 12, MAT.ledGreen, xMid + 0.10, yMid + 0.07, dZ * 0.5 + 0.012));
    group.add(makeCylZ(0.012, 0.012, 0.016, 12, MAT.ledAmber, xMid + 0.15, yMid + 0.07, dZ * 0.5 + 0.012));
    group.add(makeCylZ(0.022, 0.024, 0.026, 14, MAT.steelMid, xMid + 0.125, yMid - 0.03, dZ * 0.5 + 0.018));
    group.add(makeCylZ(0.016, 0.016, 0.022, 12, MAT.brass, xMid + 0.21, yMid - 0.03, dZ * 0.5 + 0.016));

    // Ventilation louver grille on front lower strip & rear (-Z) service panel
    var louvers = [];
    for (var li = 0; li < 6; li++) {
      louvers.push({
        x: xMid - 0.10,
        y: yMid - 0.09 + li * 0.016,
        z: dZ * 0.5 + 0.012,
        sx: 0.22,
        sy: 0.006,
        sz: 0.008
      });
      louvers.push({
        x: xMid,
        y: yMid - 0.10 + li * 0.036,
        z: -dZ * 0.5 - 0.006,
        sx: 0.48,
        sy: 0.010,
        sz: 0.010
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelDark, louvers));

    // Rear (+X) umbilical ports: RF timing sync, fiber trigger, & water-coolant quick-disconnects
    group.add(makeBox(0.022, 0.28, 0.42, MAT.housingSilver, x1 + 0.008, yMid, 0));
    group.add(makeCylX(0.022, 0.022, 0.045, 14, MAT.gold, x1 + 0.030, yMid + 0.07, 0.10));
    group.add(makeCylX(0.022, 0.022, 0.045, 14, MAT.gold, x1 + 0.030, yMid + 0.07, -0.10));
    group.add(makeCylX(0.018, 0.018, 0.052, 14, MAT.copper, x1 + 0.034, yMid - 0.06, 0.08));
    group.add(makeCylX(0.018, 0.018, 0.052, 14, MAT.copper, x1 + 0.034, yMid - 0.06, -0.08));

    // Machined side grab handles on +Z face corners
    for (var hs = -1; hs <= 1; hs += 2) {
      var hx = xMid + hs * 0.31;
      group.add(makeBox(0.016, 0.18, 0.016, MAT.steelLight, hx, yMid, dZ * 0.5 + 0.036));
      group.add(makeBox(0.016, 0.016, 0.036, MAT.steelMid, hx, yMid + 0.082, dZ * 0.5 + 0.020));
      group.add(makeBox(0.016, 0.016, 0.036, MAT.steelMid, hx, yMid - 0.082, dZ * 0.5 + 0.020));
    }

    // Left (-X) Optical Output Collimator & Coupling Bellows (mates flush at x = DL_X1 = +0.86)
    group.add(makeCylX(0.082, 0.088, 0.032, 24, MAT.steelLight, x0 - 0.016, DL_Y_AXIS, 0));
    var seedBellows = [];
    for (var bi = 0; bi < 4; bi++) {
      seedBellows.push({
        x: x0 - 0.034 - bi * 0.010,
        y: DL_Y_AXIS,
        z: 0,
        sx: 0.064,
        sy: 0.064,
        sz: 0.064
      });
    }
    group.add(buildInstanced(GEO_TORUS_UNIT, MAT.bellows, seedBellows));
    // Mating flange flush at x = 0.86 with amber ZnSe seed-output window visible when exploded
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.044, 0.086, DL_X1, DL_X1 + 0.018, 24, 0.002),
      MAT.steelLight
    )).translateY(DL_Y_AXIS));
    var znseWin = makeCylX(0.042, 0.042, 0.008, 20, MAT.diamondWin, DL_X1 + 0.008, DL_Y_AXIS, 0);
    enableShadows(znseWin, false, false);
    group.add(znseWin);

    var seedBolts = [];
    pushAxialBolts(seedBolts, DL_X1 + 0.020, DL_Y_AXIS, 0, 0.068, 6, 0.007, 0.010, 0);
    group.add(buildInstanced(GEO_HEX_BOLT_X, MAT.steelDark, seedBolts));

    return group;
  }

  // ===========================================================================
  // 2. DRIVELASER: Multi-Stage CO2 Drive Laser Amplifier (4-Stage Cascaded Train)
  // ===========================================================================
  function buildDriveLaser() {
    var group = new THREE.Group();
    group.name = 'CO2_Drive_Laser_Amplifier';

    var totalLen = DL_X1 - DL_X0; // 2.02
    var xCenter = (DL_X0 + DL_X1) * 0.5; // -0.15

    // 6 heavy pneumatic vibration-isolation legs (y = -1.52 .. -1.45)
    var legPads = [];
    var legBodies = [];
    var legXs = [-1.04, -0.15, 0.74];
    for (var lx = 0; lx < legXs.length; lx++) {
      for (var lz = -1; lz <= 1; lz += 2) {
        legPads.push({ x: legXs[lx], y: -1.505, z: lz * 0.25, sx: 0.052, sy: 0.030, sz: 0.052 });
        legBodies.push({ x: legXs[lx], y: -1.470, z: lz * 0.25, sx: 0.034, sy: 0.044, sz: 0.034 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL_Y, MAT.gasketSeal, legPads));
    group.add(buildInstanced(GEO_UNIT_CYL_Y, MAT.steelMid, legBodies));

    // Rigid optical bench baseplate (y = -1.45 .. -1.39)
    var bench = enableShadows(new THREE.Mesh(
      createExtrudedBlockX(totalLen, 0.062, 0.66, 0.022, DL_X0, { bevel: 0.006 }),
      MAT.housingSilver
    ));
    bench.position.set(0, -1.419, 0);
    group.add(bench);

    // Side structural alignment rail trims on optical bench
    group.add(makeBox(totalLen - 0.06, 0.018, 0.016, MAT.steelMid, xCenter, -1.419, 0.336));
    group.add(makeBox(totalLen - 0.06, 0.018, 0.016, MAT.steelMid, xCenter, -1.419, -0.336));

    // Input (+X, from seed) and Output (-X, to beamline) precision end bulkheads
    var endPlates = [
      { x0: DL_X0, x1: DL_X0 + 0.042, rHole: 0.060 },
      { x0: DL_X1 - 0.042, x1: DL_X1, rHole: 0.046 }
    ];
    for (var ep = 0; ep < endPlates.length; ep++) {
      var e = endPlates[ep];
      var eMid = (e.x0 + e.x1) * 0.5;
      group.add(makeBox(e.x1 - e.x0, 0.34, 0.52, MAT.steelMid, eMid, DL_Y_AXIS + 0.01, 0));
      var portRing = enableShadows(new THREE.Mesh(
        createHollowCylXGeo(e.rHole, e.rHole + 0.038, e.x0 - 0.004, e.x1 + 0.004, 24, 0.003),
        MAT.steelLight
      ));
      portRing.position.set(0, DL_Y_AXIS, 0);
      group.add(portRing);
    }

    // 4 Cascaded RF-Excited CO2 Amplifier Stages (PA1..PA4) along X
    var NUM_STAGES = 4;
    var stageLen = 0.40;
    var stagePitch = 0.475;
    var stageGroups = [];
    var stageBaseXs = [];

    for (var s = 0; s < NUM_STAGES; s++) {
      var sg = new THREE.Group();
      var sx = xCenter + (s - 1.5) * stagePitch;
      sg.position.set(sx, 0, 0);

      // Main cylindrical/beveled RF discharge cavity body
      var cavity = enableShadows(new THREE.Mesh(
        createExtrudedBlockX(stageLen, 0.29, 0.34, 0.052, -stageLen * 0.5, { bevel: 0.008 }),
        s % 2 === 0 ? MAT.housingSlate : MAT.housingSlateLight
      ));
      cavity.position.set(0, DL_Y_AXIS, 0);
      sg.add(cavity);

      // Twin machined aluminum end collars framing each stage
      sg.add(makeBox(0.026, 0.31, 0.365, MAT.steelLight, -stageLen * 0.5 + 0.014, DL_Y_AXIS, 0));
      sg.add(makeBox(0.026, 0.31, 0.365, MAT.steelLight, stageLen * 0.5 - 0.014, DL_Y_AXIS, 0));

      // Pedestal saddles bolting each cavity down to the optical bench
      sg.add(makeBox(0.045, 0.055, 0.44, MAT.invarFrame, -0.12, -1.372, 0));
      sg.add(makeBox(0.045, 0.055, 0.44, MAT.invarFrame, 0.12, -1.372, 0));

      // Top radial heat-exchanger cooling fin bank per stage (InstancedMesh)
      var stFins = [];
      for (var fi = -5; fi <= 5; fi++) {
        stFins.push({
          x: fi * 0.030,
          y: DL_Y_AXIS + 0.160,
          z: 0,
          sx: 0.008,
          sy: 0.030,
          sz: 0.25
        });
      }
      sg.add(buildInstanced(GEO_UNIT_BOX, MAT.steelLight, stFins));

      // Front (+Z) RF Impedance-Matching Power Module + Copper RF Feed Bus
      sg.add(makeBox(0.28, 0.20, 0.12, MAT.invarFrame, 0, DL_Y_AXIS - 0.01, 0.235));
      sg.add(makeBox(0.24, 0.14, 0.018, MAT.housingSilver, 0, DL_Y_AXIS - 0.01, 0.300));
      // RF module copper coaxial feed bars & status LED
      sg.add(makeCylZ(0.015, 0.015, 0.06, 12, MAT.copper, -0.07, DL_Y_AXIS + 0.05, 0.19));
      sg.add(makeCylZ(0.015, 0.015, 0.06, 12, MAT.copper, 0.07, DL_Y_AXIS + 0.05, 0.19));
      sg.add(makeCylZ(0.010, 0.010, 0.014, 10, MAT.ledGreen, 0.085, DL_Y_AXIS + 0.035, 0.312));
      // Side micro-fins on each RF module
      var rfFins = [];
      for (var rfi = -4; rfi <= 4; rfi++) {
        rfFins.push({
          x: rfi * 0.025,
          y: DL_Y_AXIS - 0.055,
          z: 0.312,
          sx: 0.007,
          sy: 0.048,
          sz: 0.016
        });
      }
      sg.add(buildInstanced(GEO_UNIT_BOX, MAT.steelDark, rfFins));

      // Rear (-Z) CO2 Gas Blower & Water-Cooling Manifold Tap Block
      sg.add(makeCylX(0.062, 0.062, 0.24, 16, MAT.steelMid, 0, DL_Y_AXIS - 0.03, -0.235));
      sg.add(makeCylZ(0.020, 0.020, 0.075, 12, MAT.copper, -0.08, DL_Y_AXIS + 0.04, -0.215));
      sg.add(makeCylZ(0.020, 0.020, 0.075, 12, MAT.copper, 0.08, DL_Y_AXIS + 0.04, -0.215));
      // Ceramic HV insulator feedthroughs on top edge
      sg.add(makeCylY(0.016, 0.018, 0.040, 12, MAT.ceramic, -0.11, DL_Y_AXIS + 0.165, 0.13));
      sg.add(makeCylY(0.016, 0.018, 0.040, 12, MAT.ceramic, 0.11, DL_Y_AXIS + 0.165, 0.13));

      // Inter-stage optical spatial-filter coupling bellows (on +X side of stages 0..2)
      if (s < NUM_STAGES - 1) {
        var cX = stageLen * 0.5 + (stagePitch - stageLen) * 0.5;
        sg.add(makeCylX(0.058, 0.058, stagePitch - stageLen + 0.012, 18, MAT.bellows, cX, DL_Y_AXIS, 0));
        sg.add(makeCylX(0.074, 0.074, 0.018, 18, MAT.gold, cX, DL_Y_AXIS, 0));
      }

      group.add(sg);
      stageGroups.push(sg);
      stageBaseXs.push(sx);
    }

    // Continuous Rear (-Z) Twin Copper Coolant & Gas-Circulation Header Pipes
    group.add(makeCylX(0.022, 0.022, totalLen - 0.14, 16, MAT.copper, xCenter, DL_Y_AXIS + 0.06, -0.315));
    group.add(makeCylX(0.022, 0.022, totalLen - 0.14, 16, MAT.copperDark, xCenter, DL_Y_AXIS - 0.08, -0.315));

    // Removable Top Instrumentation & Interlock Bus Bar (lifts slightly on explode!)
    var topRail = new THREE.Group();
    var topRailBaseY = -1.032;
    topRail.position.set(0, topRailBaseY, 0);
    topRail.add(makeBox(totalLen - 0.10, 0.024, 0.12, MAT.steelMid, xCenter, 0, -0.16));
    topRail.add(makeBox(totalLen - 0.16, 0.016, 0.045, MAT.gold, xCenter, 0.018, -0.16));
    for (var gi = 0; gi < 4; gi++) {
      var gx = xCenter + (gi - 1.5) * stagePitch;
      topRail.add(makeCylY(0.024, 0.024, 0.022, 14, MAT.brass, gx, 0.022, -0.16));
    }
    group.add(topRail);

    // Flange bolts on both ends
    var dlBolts = [];
    pushAxialBolts(dlBolts, DL_X0 - 0.008, DL_Y_AXIS, 0, 0.082, 8, 0.008, 0.012, 0);
    pushAxialBolts(dlBolts, DL_X1 + 0.008, DL_Y_AXIS, 0, 0.068, 6, 0.007, 0.010, 0);
    group.add(buildInstanced(GEO_HEX_BOLT_X, MAT.steelDark, dlBolts));

    // Zero-allocation explode hook: gently fans out the 4 amplifier stages & lifts top rail
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var i = 0; i < NUM_STAGES; i++) {
        stageGroups[i].position.x = stageBaseXs[i] + (i - 1.5) * 0.075 * u;
      }
      topRail.position.y = topRailBaseY + 0.16 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3. BEAMLINE: CO2 Beam Transport Conduit, Turning Mirrors & Focusing Optics
  // ===========================================================================
  function buildBeamline() {
    var group = new THREE.Group();
    group.name = 'CO2_Beam_Transport_And_Focusing_Optics';

    var xVert = -1.58; // Vertical periscope column centerline

    // --- 1. Lower Horizontal Entry Duct (mates flush with drivelaser at x = -1.16) ---
    var lowerFlange = enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.056, 0.105, DL_X0 - 0.024, DL_X0, 24, 0.003),
      MAT.steelLight
    ));
    lowerFlange.position.set(0, DL_Y_AXIS, 0);
    group.add(lowerFlange);

    // Corrugated isolation bellows + shielded beam pipe from -1.44 to -1.184
    group.add(makeCylX(0.074, 0.074, 0.256, 22, MAT.steelMain, -1.312, DL_Y_AXIS, 0));
    var lowBellows = [];
    for (var bi = 0; bi < 7; bi++) {
      lowBellows.push({
        x: -1.21 - bi * 0.016,
        y: DL_Y_AXIS,
        z: 0,
        sx: 0.088,
        sy: 0.088,
        sz: 0.088
      });
    }
    group.add(buildInstanced(GEO_TORUS_UNIT, MAT.bellows, lowBellows));

    // --- 2. Lower & Upper 90-Degree Water-Cooled Turning Mirror Housings (M1 & M2) ---
    function buildMirrorBox(cx, cy, isUpper) {
      var mg = new THREE.Group();
      mg.position.set(cx, cy, 0);

      // Machined square-chamfered mirror chamber housing
      var box = enableShadows(new THREE.Mesh(
        createExtrudedBlockX(0.26, 0.26, 0.26, 0.028, -0.13, { bevel: 0.006 }),
        MAT.steelMain
      ));
      mg.add(box);

      // Structural bolted corner plates & side inspection port
      mg.add(makeBox(0.20, 0.20, 0.28, MAT.steelMid, 0, 0, 0));
      mg.add(makeCylZ(0.068, 0.068, 0.292, 20, MAT.steelLight, 0, 0, 0));
      mg.add(makeCylZ(0.044, 0.044, 0.298, 18, MAT.lensGlass, 0, 0, 0));

      // 45-degree diagonal water-cooled gold-copper turning mirror carrier plate
      var diag = new THREE.Group();
      // Lower M1 reflects +X -> +Y (normal points +X,+Y, so plate on -X,-Y corner at +45 deg)
      // Upper M2 reflects +Y -> +X (normal points +X,-Y, so plate on -X,+Y corner at -45 deg)
      var angle = isUpper ? Math.PI * 0.25 : -Math.PI * 0.25;
      var offsetY = isUpper ? 0.095 : -0.095;
      diag.position.set(-0.095, offsetY, 0);
      diag.rotation.z = angle;

      // External mirror actuator bulkhead plate
      diag.add(makeBox(0.028, 0.24, 0.22, MAT.invarFrame, -0.014, 0, 0));
      // Visible gold-coated copper mirror substrate puck
      diag.add(makeCylX(0.082, 0.082, 0.026, 22, MAT.copper, 0.014, 0, 0));
      diag.add(makeCylX(0.076, 0.076, 0.006, 22, MAT.gold, 0.029, 0, 0));
      // Rear kinematic tip-tilt micrometer adjustment barrels (3-point piezo/screw mount)
      diag.add(makeCylX(0.018, 0.022, 0.068, 12, MAT.brass, -0.056, 0.065, 0));
      diag.add(makeCylX(0.018, 0.022, 0.068, 12, MAT.brass, -0.056, -0.055, 0.055));
      diag.add(makeCylX(0.018, 0.022, 0.068, 12, MAT.brass, -0.056, -0.055, -0.055));
      // Copper mirror cooling water unions
      diag.add(makeCylX(0.012, 0.012, 0.052, 10, MAT.copper, -0.048, 0, 0.075));
      diag.add(makeCylX(0.012, 0.012, 0.052, 10, MAT.copper, -0.048, 0, -0.075));

      mg.add(diag);
      return mg;
    }

    group.add(buildMirrorBox(xVert, DL_Y_AXIS, false));
    group.add(buildMirrorBox(xVert, Y_OPT, true));

    // --- 3. Vertical Riser Conduit & Reflective Beam-Expander Telescope ---
    var yVertMid = (DL_Y_AXIS + Y_OPT) * 0.5; // -0.51
    var vertSpan = Y_OPT - DL_Y_AXIS - 0.26;  // 1.20
    group.add(makeCylY(0.086, 0.086, vertSpan, 24, MAT.steelMain, xVert, yVertMid, 0));

    // Upper & lower vertical bellows expansion collars
    var vBellows = [];
    for (var vb = 0; vb < 6; vb++) {
      vBellows.push({
        x: xVert,
        y: DL_Y_AXIS + 0.19 + vb * 0.018,
        z: 0,
        rx: 0, ry: 0, rz: Math.PI * 0.5,
        sx: 0.102, sy: 0.102, sz: 0.102
      });
      vBellows.push({
        x: xVert,
        y: Y_OPT - 0.19 - vb * 0.018,
        z: 0,
        rx: 0, ry: 0, rz: Math.PI * 0.5,
        sx: 0.102, sy: 0.102, sz: 0.102
      });
    }
    group.add(buildInstanced(GEO_TORUS_UNIT, MAT.bellows, vBellows));

    // Mid-height Beam Expander Housing (magnifies CO2 beam diameter before final focusing)
    group.add(makeCylY(0.132, 0.132, 0.42, 24, MAT.housingSlate, xVert, yVertMid, 0));
    group.add(makeCylY(0.146, 0.146, 0.032, 24, MAT.steelLight, xVert, yVertMid + 0.20, 0));
    group.add(makeCylY(0.146, 0.146, 0.032, 24, MAT.steelLight, xVert, yVertMid - 0.20, 0));

    // External vertical cooling & purge-gas bypass pipes hugging the riser
    group.add(makeCylY(0.014, 0.014, vertSpan - 0.06, 12, MAT.copper, xVert + 0.125, yVertMid, 0.085));
    group.add(makeCylY(0.014, 0.014, vertSpan - 0.06, 12, MAT.copperDark, xVert + 0.125, yVertMid, -0.085));
    // Clamp brackets tying coolant pipes to the vertical beam column
    group.add(makeBox(0.14, 0.022, 0.21, MAT.invarFrame, xVert + 0.07, yVertMid + 0.34, 0));
    group.add(makeBox(0.14, 0.022, 0.21, MAT.invarFrame, xVert + 0.07, yVertMid - 0.34, 0));

    // --- 4. Horizontal Focusing Telescope, Z-Focus Stage & Chamber Entry Nose Cone ---
    // Stepped precision focusing optical barrel (x = -1.45 .. -0.62)
    group.add(makeCylX(0.128, 0.116, 0.24, 28, MAT.steelMain, -1.33, Y_OPT, 0));
    group.add(makeCylX(0.172, 0.172, 0.34, 28, MAT.housingSlateLight, -1.04, Y_OPT, 0));
    group.add(makeCylX(0.184, 0.184, 0.028, 28, MAT.steelLight, -1.21, Y_OPT, 0));
    group.add(makeCylX(0.184, 0.184, 0.028, 28, MAT.steelLight, -0.87, Y_OPT, 0));
    group.add(makeCylX(0.148, 0.156, 0.25, 28, MAT.steelMid, -0.745, Y_OPT, 0));

    // Precision axial focus-translation rails & servo stepper pod mounted atop focusing barrel
    group.add(makeBox(0.36, 0.032, 0.13, MAT.invarFrame, -1.04, Y_OPT + 0.186, 0));
    group.add(makeCylX(0.010, 0.010, 0.40, 10, MAT.steelLight, -1.04, Y_OPT + 0.205, 0.044));
    group.add(makeCylX(0.010, 0.010, 0.40, 10, MAT.steelLight, -1.04, Y_OPT + 0.205, -0.044));
    group.add(makeBox(0.12, 0.072, 0.088, MAT.housingTeal, -1.26, Y_OPT + 0.212, 0));

    // Heavy rear chamber vacuum interface flange (mates flush at x = CH_X0 = -0.62)
    var rearMating = enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.088, 0.228, CH_X0 - 0.038, CH_X0, 32, 0.004),
      MAT.steelLight
    ));
    rearMating.position.set(0, Y_OPT, 0);
    group.add(rearMating);

    // Internal vacuum-barrier nose cone passing cleanly through chamber rear bore (r = 0.165)
    // Ends at x = -0.50 (clear of collector back at -0.49 & H2 bore purge at -0.49)
    var nosePts = [
      new THREE.Vector2(0.132, CH_X0),
      new THREE.Vector2(0.086, -0.50),
      new THREE.Vector2(0.062, -0.50),
      new THREE.Vector2(0.092, CH_X0),
      new THREE.Vector2(0.132, CH_X0)
    ];
    var noseGeo = new THREE.LatheGeometry(nosePts, 28);
    noseGeo.rotateZ(-Math.PI * 0.5);
    var noseMesh = enableShadows(new THREE.Mesh(noseGeo, MAT.copper));
    noseMesh.position.set(0, Y_OPT, 0);
    group.add(noseMesh);

    // CVD Diamond vacuum-barrier optical window at the tip of the focusing nose cone
    var diamondDisc = makeCylX(0.060, 0.060, 0.010, 24, MAT.diamondWin, -0.508, Y_OPT, 0);
    enableShadows(diamondDisc, false, false);
    group.add(diamondDisc);

    // Subtle converging CO2 drive-laser beam cone passing through collector bore to F1
    var beamLen = X_F1 - (-0.50); // 0.56
    var beamMesh = makeCylX(0.006, 0.048, beamLen, 20, MAT.laserBeam, (-0.50 + X_F1) * 0.5, Y_OPT, 0);
    enableShadows(beamMesh, false, false);
    group.add(beamMesh);

    // Flange bolt circles on beamline interfaces
    var blBolts = [];
    pushAxialBolts(blBolts, CH_X0 - 0.042, Y_OPT, 0, 0.194, 12, 0.010, 0.014, 0);
    pushAxialBolts(blBolts, DL_X0 - 0.028, DL_Y_AXIS, 0, 0.088, 8, 0.008, 0.012, 0);
    group.add(buildInstanced(GEO_HEX_BOLT_X, MAT.steelDark, blBolts));

    return group;
  }

  // ===========================================================================
  // 4. COLLECTOR: Large-Aperture Ellipsoidal Multilayer Mirror Bowl (Center Hole)
  // ===========================================================================
  function buildCollector() {
    var group = new THREE.Group();
    group.name = 'Ellipsoidal_EUV_Collector_Mirror';
    group.position.set(0, Y_OPT, 0);

    var xBore = -0.350;  // Ellipsoid bore edge (r ~ 0.118)
    var xRim = -0.080;   // Ellipsoid front optical lip (r ~ 0.591)
    var rBore = ellipsoidR(xBore);
    var rRim = ellipsoidR(xRim);
    var rOuterRim = 0.635;
    var profSteps = 22;

    // --- 1. Precision Mo/Si Multilayer Reflective Front Surface ---
    var mirPts = [];
    var i, t, x, r;
    for (i = profSteps; i >= 0; i--) {
      t = i / profSteps;
      x = xBore + (xRim - xBore) * t;
      r = ellipsoidR(x);
      mirPts.push(new THREE.Vector2(r, x + 0.002));
    }
    var mirGeo = new THREE.LatheGeometry(mirPts, 48);
    mirGeo.rotateZ(-Math.PI * 0.5);
    var mirMesh = enableShadows(new THREE.Mesh(mirGeo, MAT.collectorMirror));
    group.add(mirMesh);

    // --- 2. Watertight Cooled Mirror Substrate Backing Shell ---
    var backPts = [];
    // Inner concave face (from rim down to central bore)
    for (i = profSteps; i >= 0; i--) {
      t = i / profSteps;
      x = xBore + (xRim - xBore) * t;
      r = ellipsoidR(x);
      backPts.push(new THREE.Vector2(r, x));
    }
    // Central laser bore cylindrical wall
    backPts.push(new THREE.Vector2(rBore, xBore - 0.062));
    // Rear convex thermal substrate profile sweeping back out to outer rim
    for (i = 0; i <= 14; i++) {
      t = i / 14;
      x = (xBore - 0.062) + ((xRim - 0.036) - (xBore - 0.062)) * Math.pow(t, 0.88);
      r = rBore + (rOuterRim - rBore) * Math.pow(t, 0.72);
      backPts.push(new THREE.Vector2(r, x));
    }
    // Outer cylindrical rim & front flat optical bezel
    backPts.push(new THREE.Vector2(rOuterRim, xRim));
    backPts.push(new THREE.Vector2(rRim, xRim));

    var backGeo = new THREE.LatheGeometry(backPts, 48);
    backGeo.rotateZ(-Math.PI * 0.5);
    group.add(enableShadows(new THREE.Mesh(backGeo, MAT.collectorBack)));

    // Precision front rim bezel collar + 3 gold optical alignment fiducials
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(rRim + 0.004, rOuterRim + 0.003, xRim - 0.012, xRim + 0.004, 48, 0.002),
      MAT.steelLight
    )));
    // Central laser bore protective bevel collar (leaves r = 0.115 clear opening)
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.115, 0.136, xBore - 0.064, xBore + 0.008, 32, 0.002),
      MAT.molybdenum
    )));

    var fidItems = [];
    for (var fi = 0; fi < 3; fi++) {
      var fa = fi * (Math.PI * 2 / 3) + 30 * DEG;
      fidItems.push({
        x: xRim + 0.005,
        y: Math.sin(fa) * (rRim + 0.022),
        z: -Math.cos(fa) * (rRim + 0.022),
        rx: fa, ry: 0, rz: 0,
        sx: 0.008, sy: 0.026, sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, fidItems));

    // --- 3. 18 Radial Rear Stiffening & Coolant-Channel Ribs ---
    var ribs = [];
    var nRibs = 18;
    for (var ri = 0; ri < nRibs; ri++) {
      var ra = (ri / nRibs) * Math.PI * 2;
      var ribR = 0.36;
      var ribX = -0.345;
      ribs.push({
        x: ribX,
        y: Math.sin(ra) * ribR,
        z: -Math.cos(ra) * ribR,
        rx: ra - Math.PI * 0.5,
        ry: 0,
        rz: 0.56,
        sx: 0.34,
        sy: 0.036,
        sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelMid, ribs));

    // --- 4. Rear Cooling Manifold & 3-Point Kinematic Mount (separates slightly on explode!) ---
    var rearManifold = new THREE.Group();
    rearManifold.name = 'Collector_Cooling_And_Kinematic_Mount';
    var rearBaseX = 0;

    // Rear annular mounting & coolant-distribution ring (x = -0.475 .. -0.425)
    rearManifold.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.145, 0.415, -0.470, -0.425, 36, 0.004),
      MAT.steelMain
    )));
    // Copper coolant torus gallery nested behind mirror backing
    var coolTorusGeo = new THREE.TorusGeometry(0.285, 0.024, 10, 36);
    coolTorusGeo.rotateY(Math.PI * 0.5);
    var coolTorus = enableShadows(new THREE.Mesh(coolTorusGeo, MAT.copper));
    coolTorus.position.set(-0.420, 0, 0);
    rearManifold.add(coolTorus);

    // Dual axial copper coolant supply & return quick-union stubs
    rearManifold.add(makeCylX(0.018, 0.018, 0.068, 12, MAT.copper, -0.486, 0.285, 0.05));
    rearManifold.add(makeCylX(0.018, 0.018, 0.068, 12, MAT.copperDark, -0.486, -0.285, -0.05));
    rearManifold.add(makeCylX(0.024, 0.024, 0.018, 6, MAT.brass, -0.506, 0.285, 0.05));
    rearManifold.add(makeCylX(0.024, 0.024, 0.018, 6, MAT.brass, -0.506, -0.285, -0.05));

    // 3 Kinematic Bipod Mounting Struts (120 deg intervals) to seat against chamber inner shoulder
    var strutBolts = [];
    for (var ki = 0; ki < 3; ki++) {
      var ka = (ki * 120 + 30) * DEG;
      var kGrp = new THREE.Group();
      kGrp.rotation.x = ka - Math.PI * 0.5;
      // Outer clevis mounting pad at r = 0.675 (inside chamber R_in = 0.72)
      kGrp.add(makeBox(0.044, 0.042, 0.11, MAT.invarFrame, -0.478, 0.665, 0));
      // Twin A-frame bipod legs from ring (r=0.39) out to clevis (r=0.65)
      for (var legS = -1; legS <= 1; legS += 2) {
        var leg = makeCylY(0.014, 0.014, 0.285, 10, MAT.steelLight, -0.455, 0.525, legS * 0.045);
        leg.rotation.x = legS * -0.18;
        kGrp.add(leg);
      }
      rearManifold.add(kGrp);
      strutBolts.push({
        x: -0.472,
        y: Math.sin(ka) * 0.36,
        z: -Math.cos(ka) * 0.36,
        sx: 0.016, sy: 0.011, sz: 0.011
      });
    }
    pushAxialBolts(strutBolts, -0.474, 0, 0, 0.365, 12, 0.009, 0.012, 0);
    rearManifold.add(buildInstanced(GEO_HEX_BOLT_X, MAT.steelDark, strutBolts));

    group.add(rearManifold);

    // Zero-allocation explode hook: subtly slides cooling manifold rearward to expose rear cooling ribs
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      rearManifold.position.x = rearBaseX - 0.22 * u;
    };

    return group;
  }

  // ===========================================================================
  // 5. H2: Hydrogen Buffer-Gas Flow Channels & Debris-Mitigation Assembly
  // ===========================================================================
  function buildH2System() {
    var group = new THREE.Group();
    group.name = 'Hydrogen_Gas_Flow_And_Debris_Mitigation';
    group.position.set(0, Y_OPT, 0);

    // --- 1. Annular H2 Laminar Curtain Injection Ring (around collector rim gap) ---
    // Spans x = -0.115 .. -0.045, r = 0.648 .. 0.702 (clears collector 0.635 & chamber 0.720)
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.648, 0.702, -0.115, -0.045, 44, 0.004),
      MAT.h2Manifold
    )));

    // 24 Circumferential H2 micro-jet nozzles directing laminar hydrogen across collector mirror
    var jets = [];
    var nJets = 24;
    for (var ji = 0; ji < nJets; ji++) {
      var ja = (ji / nJets) * Math.PI * 2;
      jets.push({
        x: -0.042,
        y: Math.sin(ja) * 0.660,
        z: -Math.cos(ja) * 0.660,
        rx: ja - Math.PI * 0.5,
        ry: 0,
        rz: -0.35,
        sx: 0.014,
        sy: 0.028,
        sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_Y, MAT.steelLight, jets));

    // --- 2. Central Laser-Bore Coaxial H2 Purge Nozzle Sleeve ---
    // Fits cleanly inside collector bore (r=0.115) & outside focused laser beam (r<=0.048)
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.082, 0.106, -0.490, -0.348, 28, 0.002),
      MAT.h2Manifold
    )));
    // Purge exit diffuser lip with 8 radial swirl ribs at x = -0.35
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.078, 0.110, -0.356, -0.342, 28, 0.002),
      MAT.brass
    )));
    // Slender rear purge feed pipe along -Z back wall connecting supply manifold to bore sleeve
    group.add(makePipe([
      [-0.085, 0, -0.680],
      [-0.320, 0, -0.680],
      [-0.485, 0, -0.560],
      [-0.485, 0, -0.100]
    ], 0.014, 24, 8, MAT.h2Manifold));

    // --- 3. Forward Conical Debris-Mitigation Liner & Radial Foil-Trap Vane Array ---
    // Located at x = +0.20 .. +0.63 (100% clear of x=+0.06 droplet/catcher/metro plane!)
    var linerPts = [
      new THREE.Vector2(0.688, 0.205),
      new THREE.Vector2(0.555, 0.625),
      new THREE.Vector2(0.398, 0.625),
      new THREE.Vector2(0.545, 0.205),
      new THREE.Vector2(0.688, 0.205)
    ];
    var linerGeo = new THREE.LatheGeometry(linerPts, 40);
    linerGeo.rotateZ(-Math.PI * 0.5);
    group.add(enableShadows(new THREE.Mesh(linerGeo, MAT.h2Shroud)));

    // Front & rear precision retainer rings of the foil-trap cartridge
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.535, 0.696, 0.198, 0.222, 40, 0.003),
      MAT.steelLight
    )));
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.392, 0.565, 0.608, 0.630, 40, 0.003),
      MAT.steelLight
    )));

    // 24 Thin Radial Debris-Mitigation Foil-Trap Vanes (traps tin ions & stray Sn droplets)
    var vanes = [];
    var nVanes = 24;
    for (var vi = 0; vi < nVanes; vi++) {
      var va = (vi / nVanes) * Math.PI * 2;
      var vMidR = 0.485;
      vanes.push({
        x: 0.415,
        y: Math.sin(va) * vMidR,
        z: -Math.cos(va) * vMidR,
        rx: va - Math.PI * 0.5,
        ry: 0,
        rz: 0.34,
        sx: 0.355,
        sy: 0.095,
        sz: 0.006
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.molybdenum, vanes));

    // Twin internal axial transfer ducts hugging the -Z inner chamber wall (phi = +-14 deg)
    for (var ts = -1; ts <= 1; ts += 2) {
      var ta = ts * 14 * DEG;
      var ty = Math.sin(ta) * 0.678;
      var tz = -Math.cos(ta) * 0.678;
      group.add(makeCylX(0.018, 0.018, 0.30, 12, MAT.h2Manifold, 0.075, ty, tz));
    }

    // --- 4. External -Z Hydrogen Supply Manifold, Mass-Flow Controller & Tin-Hydride Scrubber ---
    // Supply feed stub passing cleanly through chamber -Z supply port (x = -0.085, port rIn = 0.048)
    group.add(makeCylZ(0.030, 0.030, 0.29, 16, MAT.h2Manifold, -0.085, 0, -0.825));
    // Mating flange flush against chamber supply collar at z = -0.82
    group.add(makeCylZ(0.098, 0.098, 0.022, 20, MAT.steelLight, -0.085, 0, -0.831));

    // Mass-Flow Controller (MFC) valve block on -Z side (x = -0.34 .. -0.04, z = -1.04 .. -0.88)
    group.add(makeBox(0.28, 0.16, 0.14, MAT.housingSlate, -0.19, 0.02, -0.96));
    group.add(makeBox(0.24, 0.04, 0.16, MAT.steelLight, -0.19, 0.11, -0.96));
    group.add(makeCylY(0.028, 0.028, 0.055, 16, MAT.brass, -0.25, 0.155, -0.96));
    group.add(makeCylY(0.022, 0.022, 0.045, 14, MAT.ceramic, -0.13, 0.150, -0.96));

    // Exhaust / SnH4 Scrubber duct passing through chamber -Z exhaust port (x = +0.34, port rIn = 0.098)
    group.add(makeCylZ(0.080, 0.080, 0.28, 22, MAT.steelMain, 0.34, 0, -0.78));
    // Mating flange flush against chamber exhaust collar at z = -0.82
    group.add(makeCylZ(0.172, 0.172, 0.026, 24, MAT.steelLight, 0.34, 0, -0.833));

    // Cylindrical H2 Exhaust Scrubber & Recirculation Plenum (z = -1.11 .. -0.88)
    group.add(makeCylX(0.142, 0.142, 0.44, 24, MAT.h2Manifold, 0.32, 0.0, -0.97));
    group.add(makeCylX(0.156, 0.156, 0.026, 24, MAT.steelLight, 0.10, 0.0, -0.97));
    group.add(makeCylX(0.156, 0.156, 0.026, 24, MAT.steelLight, 0.54, 0.0, -0.97));
    // Scrubber heat-rejection radial cooling rings
    var scrubRings = [];
    for (var sri = 0; sri < 6; sri++) {
      scrubRings.push({
        x: 0.16 + sri * 0.064,
        y: 0,
        z: -0.97,
        sx: 0.156, sy: 0.156, sz: 0.156
      });
    }
    group.add(buildInstanced(GEO_TORUS_UNIT, MAT.steelLight, scrubRings));

    // Curved stainless H2 recirculation loop connecting scrubber back to MFC supply unit
    group.add(makePipe([
      [0.10, 0.06, -0.97],
      [0.02, 0.14, -1.03],
      [-0.08, 0.14, -1.03],
      [-0.14, 0.07, -0.97]
    ], 0.020, 18, 10, MAT.steelLight));
    group.add(makePipe([
      [0.10, -0.07, -0.97],
      [0.01, -0.14, -1.02],
      [-0.12, -0.12, -1.00],
      [-0.18, -0.05, -0.96]
    ], 0.018, 18, 10, MAT.copper));

    // Scrubber vacuum-pump discharge stub pointing downward-rear
    group.add(makeCylY(0.052, 0.064, 0.18, 18, MAT.steelMid, 0.42, -0.20, -0.97));
    group.add(makeCylY(0.084, 0.084, 0.022, 18, MAT.steelLight, 0.42, -0.295, -0.97));

    return group;
  }

  // ===========================================================================
  // 6A. CHAMBER (PART 1/2): Upper-Back Vacuum Vessel Clamshell Half
  // Spans phi in [-40 deg, +140 deg]; carries Droplet top port & H2 -Z ports
  // ===========================================================================
  function buildChamberUpperBack() {
    var group = new THREE.Group();
    group.name = 'Vacuum_Chamber_Upper_Back_Shell';
    group.position.set(0, Y_OPT, 0);

    var pA = PHI_SPLIT_A; // -40 deg
    var pB = PHI_SPLIT_B; // +140 deg

    // --- Segmented Solid-Wall Cylindrical Drum with True Open Port Cutouts ---
    // Contiguous X intervals: [-0.56,-0.14], [-0.14,-0.03], [-0.03,+0.15], [+0.15,+0.23], [+0.23,+0.45], [+0.45,+0.64]
    function addArc(rIn, rOut, a0, a1, x0, x1, segs, mat) {
      group.add(enableShadows(new THREE.Mesh(
        createArcShellGeo(rIn, rOut, a0, a1, x0, x1, segs),
        mat || MAT.steelMain
      )));
    }

    // Band 1: solid rear drum
    addArc(CH_R_IN, CH_R_OUT, pA, pB, -0.56, -0.14, 24);
    // Band 2: H2 supply port opening at x = -0.085, phi in [-4.8 deg, +4.8 deg]
    addArc(CH_R_IN, CH_R_OUT, pA, -4.8 * DEG, -0.14, -0.03, 6);
    addArc(CH_R_IN, CH_R_OUT, 4.8 * DEG, pB, -0.14, -0.03, 18);
    // Band 3: Top Droplet Generator port opening at x = +0.06, phi in [81.5 deg, 98.5 deg]
    addArc(CH_R_IN, CH_R_OUT, pA, 81.5 * DEG, -0.03, 0.15, 16);
    addArc(CH_R_IN, CH_R_OUT, 98.5 * DEG, pB, -0.03, 0.15, 8);
    // Band 4: solid mid bridge
    addArc(CH_R_IN, CH_R_OUT, pA, pB, 0.15, 0.23, 24);
    // Band 5: H2 exhaust port opening at x = +0.34, phi in [-9.2 deg, +9.2 deg]
    addArc(CH_R_IN, CH_R_OUT, pA, -9.2 * DEG, 0.23, 0.45, 6);
    addArc(CH_R_IN, CH_R_OUT, 9.2 * DEG, pB, 0.23, 0.45, 18);
    // Band 6: solid front drum
    addArc(CH_R_IN, CH_R_OUT, pA, pB, 0.45, 0.64, 24);

    // --- Rear Bulkhead & Front IF Mating End Flanges (true open central bores!) ---
    // Rear bulkhead (x = -0.62 .. -0.56, bore rIn = 0.165 for beamline entry)
    addArc(0.165, 0.835, pA, pB, CH_X0, CH_DRUM_X0, 24, MAT.steelLight);
    // Internal rear shoulder seating ring for collector kinematic struts
    addArc(0.650, CH_R_IN, pA, pB, -0.56, -0.52, 20, MAT.steelMid);
    // Front IF flange (x = +0.64 .. +0.70, bore rIn = 0.42 for EUV cone & ifocus)
    addArc(0.420, 0.835, pA, pB, CH_DRUM_X1, CH_X1, 24, MAT.steelLight);

    // Three external structural stiffening ribs (clear of all ports)
    var ribXs = [-0.44, -0.24, 0.54];
    for (var ri = 0; ri < ribXs.length; ri++) {
      addArc(CH_R_OUT, 0.818, pA, pB, ribXs[ri] - 0.016, ribXs[ri] + 0.016, 24, MAT.steelMid);
    }

    // --- Hollow Machined Vacuum Port Collars ---
    // 1. Top Droplet Generator Vacuum Port (x = +0.06, phi = +90 deg)
    group.add(createPortCollar({
      x: X_F1, phi: 90 * DEG,
      rStart: 0.70, rEnd: 0.87,
      rIn: 0.082, rOut: 0.130, rFlange: 0.172, flangeThick: 0.032, boltCount: 8
    }));
    // 2. Back -Z H2 Supply Port (x = -0.085, phi = 0 deg)
    group.add(createPortCollar({
      x: -0.085, phi: 0 * DEG,
      rStart: 0.70, rEnd: 0.82,
      rIn: 0.048, rOut: 0.076, rFlange: 0.102, flangeThick: 0.024, boltCount: 6
    }));
    // 3. Back -Z H2 Exhaust Port (x = +0.34, phi = 0 deg)
    group.add(createPortCollar({
      x: 0.34, phi: 0 * DEG,
      rStart: 0.70, rEnd: 0.82,
      rIn: 0.098, rOut: 0.142, rFlange: 0.178, flangeThick: 0.028, boltCount: 8
    }));

    // --- Longitudinal Clamshell Mating Flanges along phi = -40 deg (+u_t) & +140 deg (-u_t) ---
    var seamBolts = [];
    var seams = [
      { phi: pA, side: 1 },
      { phi: pB, side: -1 }
    ];
    for (var si = 0; si < seams.length; si++) {
      var sm = seams[si];
      var sg = new THREE.Group();
      sg.rotation.x = sm.phi - Math.PI * 0.5;
      var zOff = sm.side * 0.014;
      sg.add(makeBox(CH_DRUM_X1 - CH_DRUM_X0, 0.072, 0.024, MAT.steelLight, 0.04, CH_R_OUT + 0.034, zOff));
      // Dark Viton O-ring seal line along split edge
      sg.add(makeBox(CH_DRUM_X1 - CH_DRUM_X0 - 0.02, 0.028, 0.004, MAT.gasketSeal, 0.04, CH_R_IN + 0.025, sm.side * 0.002));
      for (var bx = -0.48; bx <= 0.56; bx += 0.13) {
        seamBolts.push({
          x: bx,
          y: Math.sin(sm.phi) * (CH_R_OUT + 0.044) + Math.cos(sm.phi) * (sm.side * 0.030),
          z: -Math.cos(sm.phi) * (CH_R_OUT + 0.044) + Math.sin(sm.phi) * (sm.side * 0.030),
          rx: sm.phi, ry: 0, rz: 0,
          sx: 0.010, sy: 0.014, sz: 0.010
        });
      }
      group.add(sg);
    }
    group.add(buildInstanced(GEO_HEX_BOLT_Y, MAT.steelDark, seamBolts));

    // --- Instrument Details: UHV Vacuum Gauge Head & Twin Overhead Lifting Lugs ---
    var gaugeGrp = new THREE.Group();
    gaugeGrp.position.set(-0.34, 0, 0);
    gaugeGrp.rotation.x = 55 * DEG - Math.PI * 0.5;
    gaugeGrp.add(makeCylY(0.032, 0.032, 0.10, 14, MAT.steelMid, 0, CH_R_OUT + 0.045, 0));
    gaugeGrp.add(makeCylY(0.048, 0.048, 0.065, 16, MAT.housingTeal, 0, CH_R_OUT + 0.125, 0));
    gaugeGrp.add(makeCylY(0.014, 0.014, 0.030, 10, MAT.brass, 0, CH_R_OUT + 0.172, 0));
    group.add(gaugeGrp);

    // Overhead crane lifting lugs along top-rear ribs
    var lugXs = [-0.44, 0.54];
    for (var li = 0; li < lugXs.length; li++) {
      var lg = new THREE.Group();
      lg.position.set(lugXs[li], 0, 0);
      lg.rotation.x = 90 * DEG - Math.PI * 0.5;
      lg.add(makeBox(0.026, 0.088, 0.082, MAT.steelMid, 0, 0.858, 0));
      lg.add(makeCylX(0.022, 0.022, 0.032, 14, MAT.steelDark, 0, 0.868, 0));
      group.add(lg);
    }

    // End flange bolt arcs
    var endBolts = [];
    for (var bi = 0; bi < 10; bi++) {
      var ba = pA + 10 * DEG + (bi / 9) * (pB - pA - 20 * DEG);
      var by = Math.sin(ba) * 0.800;
      var bz = -Math.cos(ba) * 0.800;
      endBolts.push({ x: CH_X0 - 0.008, y: by, z: bz, sx: 0.014, sy: 0.010, sz: 0.010 });
      endBolts.push({ x: CH_X1 + 0.008, y: by, z: bz, sx: 0.014, sy: 0.010, sz: 0.010 });
    }
    group.add(buildInstanced(GEO_HEX_BOLT_X, MAT.steelDark, endBolts));

    return group;
  }

  // ===========================================================================
  // 6B. CHAMBER (PART 2/2): Lower-Front Vacuum Vessel Clamshell Half
  // Spans phi in [+140 deg, +320 deg]; carries Metro viewports & Catcher bottom port
  // ===========================================================================
  function buildChamberLowerFront() {
    var group = new THREE.Group();
    group.name = 'Vacuum_Chamber_Lower_Front_Shell';
    group.position.set(0, Y_OPT, 0);

    var pB = PHI_SPLIT_B; // +140 deg
    var pC = PHI_SPLIT_C; // +320 deg

    function addArc(rIn, rOut, a0, a1, x0, x1, segs, mat) {
      group.add(enableShadows(new THREE.Mesh(
        createArcShellGeo(rIn, rOut, a0, a1, x0, x1, segs),
        mat || MAT.steelMain
      )));
    }

    // Band 1: solid rear-half drum
    addArc(CH_R_IN, CH_R_OUT, pB, pC, -0.56, -0.03, 24);
    // Band 2: Metrology upper (164 deg), Metrology lower (196 deg) & Catcher (270 deg) cutouts
    addArc(CH_R_IN, CH_R_OUT, pB, 157.5 * DEG, -0.03, 0.15, 4);
    addArc(CH_R_IN, CH_R_OUT, 170.5 * DEG, 189.5 * DEG, -0.03, 0.15, 4);
    addArc(CH_R_IN, CH_R_OUT, 202.5 * DEG, 261.5 * DEG, -0.03, 0.15, 10);
    addArc(CH_R_IN, CH_R_OUT, 278.5 * DEG, pC, -0.03, 0.15, 8);
    // Band 3: solid front-half drum
    addArc(CH_R_IN, CH_R_OUT, pB, pC, 0.15, 0.64, 24);

    // Rear bulkhead & front IF mating flanges (complementary 180 deg arcs)
    addArc(0.165, 0.835, pB, pC, CH_X0, CH_DRUM_X0, 24, MAT.steelLight);
    addArc(0.650, CH_R_IN, pB, pC, -0.56, -0.52, 20, MAT.steelMid);
    addArc(0.420, 0.835, pB, pC, CH_DRUM_X1, CH_X1, 24, MAT.steelLight);

    // External circumferential stiffening ribs
    var ribXs = [-0.44, -0.24, 0.54];
    for (var ri = 0; ri < ribXs.length; ri++) {
      addArc(CH_R_OUT, 0.818, pB, pC, ribXs[ri] - 0.016, ribXs[ri] + 0.016, 24, MAT.steelMid);
    }

    // --- Hollow Machined Port Collars ---
    // 1. Upper Front Metrology Viewport (x = +0.06, phi = 164 deg)
    group.add(createPortCollar({
      x: X_F1, phi: 164 * DEG,
      rStart: 0.70, rEnd: 0.82,
      rIn: 0.066, rOut: 0.106, rFlange: 0.132, flangeThick: 0.024, boltCount: 6,
      addWindow: true
    }));
    // 2. Lower Front Metrology Viewport (x = +0.06, phi = 196 deg)
    group.add(createPortCollar({
      x: X_F1, phi: 196 * DEG,
      rStart: 0.70, rEnd: 0.82,
      rIn: 0.066, rOut: 0.106, rFlange: 0.132, flangeThick: 0.024, boltCount: 6,
      addWindow: true
    }));
    // 3. Bottom Tin Catcher Vacuum Port (x = +0.06, phi = 270 deg)
    group.add(createPortCollar({
      x: X_F1, phi: 270 * DEG,
      rStart: 0.70, rEnd: 0.85,
      rIn: 0.086, rOut: 0.134, rFlange: 0.175, flangeThick: 0.032, boltCount: 8
    }));

    // Auxiliary front-right diagnostic inspection viewport (blinded service window at x = +0.36, phi = 192 deg)
    group.add(createPortCollar({
      x: 0.36, phi: 192 * DEG,
      rStart: 0.74, rEnd: 0.83,
      rIn: 0.056, rOut: 0.082, rFlange: 0.108, flangeThick: 0.022, boltCount: 6,
      addWindow: true
    }));

    // --- Longitudinal Clamshell Mating Flanges along phi = +140 deg (+u_t) & +320 deg (-u_t) ---
    var seamBolts = [];
    var seams = [
      { phi: pB, side: 1 },
      { phi: pC, side: -1 }
    ];
    for (var si = 0; si < seams.length; si++) {
      var sm = seams[si];
      var sg = new THREE.Group();
      sg.rotation.x = sm.phi - Math.PI * 0.5;
      var zOff = sm.side * 0.014;
      sg.add(makeBox(CH_DRUM_X1 - CH_DRUM_X0, 0.072, 0.024, MAT.steelLight, 0.04, CH_R_OUT + 0.034, zOff));
      for (var bx = -0.48; bx <= 0.56; bx += 0.13) {
        seamBolts.push({
          x: bx,
          y: Math.sin(sm.phi) * (CH_R_OUT + 0.044) + Math.cos(sm.phi) * (sm.side * 0.030),
          z: -Math.cos(sm.phi) * (CH_R_OUT + 0.044) + Math.sin(sm.phi) * (sm.side * 0.030),
          rx: sm.phi, ry: 0, rz: 0,
          sx: 0.010, sy: 0.014, sz: 0.010
        });
      }
      group.add(sg);
    }
    group.add(buildInstanced(GEO_HEX_BOLT_Y, MAT.steelDark, seamBolts));

    // Machined Vessel Support Trunnion Pads on lower flanks (clear of catcher & drivelaser)
    var padAngles = [232 * DEG, 308 * DEG];
    for (var pi = 0; pi < padAngles.length; pi++) {
      var pg = new THREE.Group();
      pg.position.set(-0.34, 0, 0);
      pg.rotation.x = padAngles[pi] - Math.PI * 0.5;
      pg.add(makeBox(0.28, 0.078, 0.16, MAT.invarFrame, 0, CH_R_OUT + 0.035, 0));
      pg.add(makeBox(0.22, 0.018, 0.12, MAT.steelLight, 0, CH_R_OUT + 0.080, 0));
      group.add(pg);
    }

    // End flange bolt arcs
    var endBolts = [];
    for (var bi = 0; bi < 10; bi++) {
      var ba = pB + 10 * DEG + (bi / 9) * (pC - pB - 20 * DEG);
      var by = Math.sin(ba) * 0.800;
      var bz = -Math.cos(ba) * 0.800;
      endBolts.push({ x: CH_X0 - 0.008, y: by, z: bz, sx: 0.014, sy: 0.010, sz: 0.010 });
      endBolts.push({ x: CH_X1 + 0.008, y: by, z: bz, sx: 0.014, sy: 0.010, sz: 0.010 });
    }
    group.add(buildInstanced(GEO_HEX_BOLT_X, MAT.steelDark, endBolts));

    return group;
  }

  // ===========================================================================
  // 7. DROPLET: Tin Droplet Generator (Heated Reservoir, Piezo Nozzle & Sn Stream)
  // ===========================================================================
  function buildDropletGenerator() {
    var group = new THREE.Group();
    group.name = 'Tin_Droplet_Generator_Assembly';
    group.position.set(X_F1, 0, 0);

    // Mating CF Flange sits flush atop chamber top port at y = Y_OPT + 0.87 = +1.09
    var yMating = Y_OPT + 0.87; // +1.09

    // --- 1. External Pressurized Molten-Tin Reservoir & Thermal Cartridge (y = +1.09 .. +1.52) ---
    // Lower CF mounting flange (mates at y = +1.09)
    group.add(makeCylY(0.172, 0.172, 0.028, 28, MAT.steelLight, 0, yMating + 0.014, 0));
    var flBolts = [];
    for (var bi = 0; bi < 8; bi++) {
      var ba = (bi / 8) * Math.PI * 2;
      flBolts.push({
        x: Math.cos(ba) * 0.148,
        y: yMating + 0.034,
        z: Math.sin(ba) * 0.148,
        sx: 0.009, sy: 0.014, sz: 0.009
      });
    }
    group.add(buildInstanced(GEO_HEX_BOLT_Y, MAT.steelDark, flBolts));

    // Precision 2-Axis Piezo-Steering & Thermal Break Collar (y = +1.12 .. +1.21)
    group.add(makeCylY(0.112, 0.120, 0.068, 24, MAT.steelMid, 0, yMating + 0.062, 0));
    group.add(makeCylY(0.128, 0.128, 0.022, 24, MAT.ceramic, 0, yMating + 0.095, 0));
    group.add(makeCylY(0.122, 0.122, 0.018, 24, MAT.gold, 0, yMating + 0.115, 0));
    // High-frequency piezo drive coaxial connector on +Z side
    group.add(makeCylZ(0.018, 0.018, 0.062, 12, MAT.gold, 0, yMating + 0.095, 0.140));

    // Pressurized Heated Molten-Tin Reservoir Cylinder (y = +1.21 .. +1.47)
    group.add(makeCylY(0.145, 0.145, 0.245, 28, MAT.steelMain, 0, yMating + 0.245, 0));
    // Copper thermal band-heater jackets wrapped around reservoir
    group.add(makeCylY(0.153, 0.153, 0.044, 28, MAT.copper, 0, yMating + 0.185, 0));
    group.add(makeCylY(0.153, 0.153, 0.044, 28, MAT.copper, 0, yMating + 0.255, 0));
    group.add(makeCylY(0.153, 0.153, 0.044, 28, MAT.copper, 0, yMating + 0.325, 0));

    // Radial thermal dissipation fins on upper reservoir cap
    var topCapFins = [];
    for (var fi = 0; fi < 12; fi++) {
      var fa = (fi / 12) * Math.PI * 2;
      topCapFins.push({
        x: Math.cos(fa) * 0.156,
        y: yMating + 0.365,
        z: Math.sin(fa) * 0.156,
        rx: 0, ry: -fa, rz: 0,
        sx: 0.024, sy: 0.032, sz: 0.008
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelLight, topCapFins));

    // Top High-Pressure Argon Gas Drive Cap & Pressure Gauge (reaches y = +1.52 max!)
    group.add(makeCylY(0.155, 0.155, 0.024, 28, MAT.steelLight, 0, yMating + 0.382, 0));
    group.add(makeCylY(0.052, 0.062, 0.036, 20, MAT.brass, 0, yMating + 0.412, 0));
    // Side pressure-regulator transducer gauge
    group.add(makeCylX(0.014, 0.014, 0.055, 10, MAT.brass, 0.072, yMating + 0.408, 0));
    group.add(makeCylZ(0.032, 0.032, 0.018, 16, MAT.housingSilver, 0.105, yMating + 0.408, 0));

    // --- 2. Internal Precision Micro-Capillary Droplet Nozzle (y = +0.62 .. +1.09) ---
    // Stem passes cleanly through chamber top port bore (rIn = 0.082 > stem r = 0.052)
    group.add(makeCylY(0.052, 0.046, 0.25, 22, MAT.steelMain, 0, yMating - 0.125, 0));
    // Thermal radiation shield sleeve around lower nozzle assembly
    group.add(makeCylY(0.062, 0.042, 0.11, 20, MAT.molybdenum, 0, yMating - 0.285, 0));
    // Precision fine tapered capillary nozzle tip terminating cleanly at y = +0.62
    group.add(makeCylY(0.032, 0.010, 0.14, 18, MAT.gold, 0, 0.690, 0));
    group.add(makeCylY(0.011, 0.006, 0.026, 14, MAT.ceramic, 0, 0.613, 0));

    // --- 3. High-Frequency Molten Tin (Sn) Droplet Stream (InstancedMesh) ---
    // Falls vertically from nozzle tip (y = +0.58) straight through F1 (y = +0.22) toward catcher (y = -0.12)
    var drops = [];
    // Upper intact droplets approaching F1
    var yTopDrop = 0.575;
    var nUpper = 10;
    for (var ui = 0; ui < nUpper; ui++) {
      var dy = yTopDrop - ui * 0.033; // Ends at +0.278 (just above pre-pulse pancake)
      drops.push({ x: 0, y: dy, z: 0, sx: 1.0, sy: 1.05, sz: 1.0 });
    }
    // Lower residual/unhit tin droplets descending below F1 into catcher funnel
    var nLower = 8;
    for (var li = 0; li < nLower; li++) {
      var ldy = 0.155 - li * 0.038; // +0.155 down to -0.111
      drops.push({ x: 0, y: ldy, z: 0, sx: 0.84, sy: 0.90, sz: 0.84 });
    }
    group.add(buildInstanced(GEO_DROPLET, MAT.moltenTin, drops));

    // --- 4. Dual-Pulse LPP Interaction: Pre-Pulsed Sn Target Disk & EUV Plasma Core at F1 ---
    // Flattened tin pancake target (pre-pulse shaped just above/entering F1)
    var pancake = makeCylX(0.024, 0.024, 0.006, 16, MAT.moltenTin, 0, Y_OPT + 0.034, 0);
    group.add(pancake);

    // Bright Laser-Produced Tin Plasma core + translucent EUV glow halo at y = Y_OPT = +0.22
    var plasmaGrp = new THREE.Group();
    plasmaGrp.position.set(0, Y_OPT, 0);
    var pCore = new THREE.Mesh(new THREE.SphereGeometry(0.030, 16, 12), MAT.plasmaCore);
    enableShadows(pCore, false, false);
    plasmaGrp.add(pCore);

    var pHalo = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), MAT.plasmaHalo);
    enableShadows(pHalo, false, false);
    plasmaGrp.add(pHalo);
    group.add(plasmaGrp);

    // Zero-allocation explode hook: highlights plasma burst scale cleanly when exploded
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var s = 1.0 + 0.35 * u;
      plasmaGrp.scale.set(s, s, s);
    };

    return group;
  }

  // ===========================================================================
  // 8. CATCHER: Refractory Tin Catcher Funnel, Anti-Splash Baffles & Heated Crucible
  // ===========================================================================
  function buildTinCatcher() {
    var group = new THREE.Group();
    group.name = 'Molten_Tin_Catcher_Assembly';
    group.position.set(X_F1, 0, 0);

    // Mating CF flange sits flush below chamber bottom port at y = Y_OPT - 0.85 = -0.63
    var yMating = Y_OPT - 0.85; // -0.63

    // --- 1. Internal Refractory Molybdenum Capture Funnel (y = -0.48 .. -0.16) ---
    // Outer radius 0.125 at top clears collector (-0.07) & H2 shroud (+0.20) cleanly!
    var funnelPts = [
      new THREE.Vector2(0.070, -0.50),
      new THREE.Vector2(0.124, -0.16),
      new THREE.Vector2(0.106, -0.16),
      new THREE.Vector2(0.052, -0.50),
      new THREE.Vector2(0.070, -0.50)
    ];
    group.add(enableShadows(new THREE.Mesh(new THREE.LatheGeometry(funnelPts, 32), MAT.molybdenum)));

    // 3 Nested Internal Anti-Splash Conical Louver Baffles inside funnel throat
    var bYs = [-0.21, -0.28, -0.35];
    var bRouts = [0.102, 0.088, 0.074];
    var bRins = [0.068, 0.056, 0.044];
    for (var bi = 0; bi < 3; bi++) {
      var bPts = [
        new THREE.Vector2(bRouts[bi], bYs[bi]),
        new THREE.Vector2(bRins[bi], bYs[bi] - 0.032),
        new THREE.Vector2(bRins[bi] + 0.008, bYs[bi] - 0.032),
        new THREE.Vector2(bRouts[bi], bYs[bi] + 0.008)
      ];
      group.add(enableShadows(new THREE.Mesh(new THREE.LatheGeometry(bPts, 24), MAT.steelLight)));
    }

    // Exterior thermal radiation shield collar around funnel neck
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylYGeo(0.074, 0.084, -0.49, -0.30, 24, 0.002),
      MAT.copperDark
    )));

    // --- 2. Vacuum Isolation Neck & Bottom CF Mounting Flange (y = -0.66 .. -0.49) ---
    // Neck radius 0.070 passes cleanly through chamber bottom port bore (rIn = 0.086)
    group.add(makeCylY(0.070, 0.070, 0.16, 24, MAT.steelMain, 0, -0.565, 0));
    group.add(makeCylY(0.175, 0.175, 0.028, 28, MAT.steelLight, 0, yMating - 0.014, 0));

    var cBolts = [];
    for (var ci = 0; ci < 8; ci++) {
      var ca = (ci / 8) * Math.PI * 2;
      cBolts.push({
        x: Math.cos(ca) * 0.150,
        y: yMating - 0.034,
        z: Math.sin(ca) * 0.150,
        sx: 0.009, sy: 0.014, sz: 0.009
      });
    }
    group.add(buildInstanced(GEO_HEX_BOLT_Y, MAT.steelDark, cBolts));

    // --- 3. Heated Molten-Tin Collection Crucible & Drain Valve (y = -0.94 .. -0.66) ---
    // Ceramic thermal insulation collar
    group.add(makeCylY(0.125, 0.135, 0.034, 24, MAT.ceramic, 0, yMating - 0.045, 0));
    // Heated cylindrical tin collection pot (y = -0.88 .. -0.69)
    group.add(makeCylY(0.140, 0.134, 0.185, 28, MAT.steelMid, 0, yMating - 0.155, 0));
    // Twin copper heater bands keeping collected tin molten for drainage
    group.add(makeCylY(0.148, 0.148, 0.036, 28, MAT.copper, 0, yMating - 0.115, 0));
    group.add(makeCylY(0.148, 0.148, 0.036, 28, MAT.copper, 0, yMating - 0.195, 0));

    // Vertical radial fin jacket around lower crucible
    var potFins = [];
    for (var pfi = 0; pfi < 12; pfi++) {
      var pfa = (pfi / 12) * Math.PI * 2;
      potFins.push({
        x: Math.cos(pfa) * 0.145,
        y: yMating - 0.155,
        z: Math.sin(pfa) * 0.145,
        rx: 0, ry: -pfa, rz: 0,
        sx: 0.018, sy: 0.145, sz: 0.008
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelLight, potFins));

    // Bottom tapered drain sump & heated drain shut-off stub (stops at y = -0.94, clear of drivelaser at -1.01!)
    group.add(makeCylY(0.130, 0.048, 0.048, 24, MAT.steelMain, 0, yMating - 0.270, 0));
    group.add(makeCylY(0.036, 0.036, 0.026, 16, MAT.brass, 0, -0.927, 0));

    // Side molten-tin level-sensor probe & thermocouple connector (+X side)
    group.add(makeCylX(0.016, 0.016, 0.068, 12, MAT.ceramic, 0.165, yMating - 0.155, 0));
    group.add(makeCylX(0.024, 0.024, 0.026, 12, MAT.brass, 0.205, yMating - 0.155, 0));

    return group;
  }

  // ===========================================================================
  // 9. METRO: Droplet Positioning Metrology High-Speed Cameras & Illumination
  // Mounted radially to +Z chamber viewports at phi = 164 deg & 196 deg (x = +0.06)
  // ===========================================================================
  function buildMetrology() {
    var group = new THREE.Group();
    group.name = 'Droplet_Position_Metrology_And_Illumination';
    group.position.set(X_F1, Y_OPT, 0);

    var phiCam = 164 * DEG; // Upper high-speed tracking camera (+16 deg above +Z)
    var phiIll = 196 * DEG; // Lower pulsed backlight illuminator (-16 deg below +Z)

    // --- 1. Upper Optical Barrel: High-Speed Line-Scan Droplet Tracking Camera ---
    var camGrp = new THREE.Group();
    camGrp.rotation.x = phiCam - Math.PI * 0.5; // Local +Y points radially outward along phiCam

    // Mating optical flange (mates flush at r = 0.82 on chamber upper metro viewport)
    camGrp.add(makeCylY(0.130, 0.130, 0.024, 24, MAT.steelLight, 0, 0.832, 0));
    // Stepped telecentric microscope objective lens barrel (r = 0.84 .. 1.02)
    camGrp.add(makeCylY(0.072, 0.082, 0.095, 24, MAT.invarFrame, 0, 0.890, 0));
    camGrp.add(makeCylY(0.088, 0.088, 0.024, 24, MAT.steelDark, 0, 0.945, 0)); // Knurled focus ring
    camGrp.add(makeCylY(0.064, 0.072, 0.065, 24, MAT.steelMid, 0, 0.985, 0));
    // Visible coated optical relay lens glass inside barrel entrance
    var camLens = makeCylY(0.056, 0.056, 0.012, 20, MAT.lensGlass, 0, 0.826, 0);
    enableShadows(camLens, false, false);
    camGrp.add(camLens);

    // Precision High-Speed CMOS Camera Head Body (r = 1.02 .. 1.16)
    camGrp.add(makeBox(0.165, 0.135, 0.155, MAT.housingTeal, 0, 1.088, 0));
    camGrp.add(makeBox(0.175, 0.022, 0.165, MAT.steelLight, 0, 1.028, 0));
    // Camera cooling fins along sides
    var camFins = [];
    for (var cfi = -3; cfi <= 3; cfi++) {
      camFins.push({ x: -0.090, y: 1.092, z: cfi * 0.020, sx: 0.016, sy: 0.095, sz: 0.007 });
      camFins.push({ x: 0.090, y: 1.092, z: cfi * 0.020, sx: 0.016, sy: 0.095, sz: 0.007 });
    }
    camGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.steelLight, camFins));
    // High-speed fiber & CoaXPress trigger ports + status LED on back of camera
    camGrp.add(makeCylY(0.016, 0.016, 0.036, 12, MAT.gold, -0.040, 1.170, 0.032));
    camGrp.add(makeCylY(0.016, 0.016, 0.036, 12, MAT.gold, 0.040, 1.170, 0.032));
    camGrp.add(makeCylY(0.010, 0.010, 0.016, 10, MAT.ledGreen, 0, 1.162, -0.042));

    // Subtle translucent metrology FOV sightline cone extending inward to droplet target F1
    var fovCone = makeCylY(0.046, 0.012, 0.72, 18, MAT.metroBeam, 0, 0.44, 0);
    enableShadows(fovCone, false, false);
    camGrp.add(fovCone);

    group.add(camGrp);

    // --- 2. Lower Optical Barrel: Pulsed Laser/LED Droplet Illumination Module ---
    var illGrp = new THREE.Group();
    illGrp.rotation.x = phiIll - Math.PI * 0.5;

    // Mating optical flange (mates flush at r = 0.82 on chamber lower metro viewport)
    illGrp.add(makeCylY(0.130, 0.130, 0.024, 24, MAT.steelLight, 0, 0.832, 0));
    // Collimating condenser lens barrel
    illGrp.add(makeCylY(0.070, 0.078, 0.092, 24, MAT.invarFrame, 0, 0.888, 0));
    illGrp.add(makeCylY(0.082, 0.082, 0.020, 24, MAT.brass, 0, 0.942, 0));
    var illLens = makeCylY(0.054, 0.054, 0.012, 20, MAT.lensGlass, 0, 0.826, 0);
    enableShadows(illLens, false, false);
    illGrp.add(illLens);

    // Pulsed Diode-Laser Illuminator Head with Copper Heat Spreader & Fiber Launch
    illGrp.add(makeCylY(0.078, 0.074, 0.145, 22, MAT.housingSlate, 0, 1.022, 0));
    illGrp.add(makeCylY(0.086, 0.086, 0.030, 22, MAT.copper, 0, 1.075, 0));
    illGrp.add(makeCylY(0.026, 0.032, 0.052, 14, MAT.gold, 0, 1.118, 0)); // Armored fiber launcher
    illGrp.add(makeCylZ(0.010, 0.010, 0.018, 10, MAT.ledAmber, 0.055, 1.025, 0.068));

    // Subtle translucent pulsed illumination light beam aimed straight onto droplet stream
    var illCone = makeCylY(0.044, 0.014, 0.72, 18, MAT.metroBeam, 0, 0.44, 0);
    enableShadows(illCone, false, false);
    illGrp.add(illCone);

    group.add(illGrp);

    // --- 3. Rigid Machined Invar Optical Metrology Bridge Plate & Micrometer Stages ---
    // Ties upper camera and lower illuminator into a thermally invariant metrology head
    var zBridge = 0.955;
    group.add(makeBox(0.32, 0.56, 0.028, MAT.invarFrame, 0, 0, zBridge));
    // Machined vertical stiffness ribs flanking the two barrels
    group.add(makeBox(0.028, 0.54, 0.095, MAT.steelLight, -0.146, 0, zBridge + 0.036));
    group.add(makeBox(0.028, 0.54, 0.095, MAT.steelLight, 0.146, 0, zBridge + 0.036));
    // Top and bottom micrometer fine-alignment stage adjusters
    group.add(makeCylX(0.016, 0.016, 0.068, 12, MAT.brass, -0.185, 0.19, zBridge + 0.038));
    group.add(makeCylX(0.016, 0.016, 0.068, 12, MAT.brass, 0.185, -0.19, zBridge + 0.038));
    // Inter-module armored synchronization conduit curving cleanly between illuminator and camera
    group.add(makePipe([
      [0.09, -0.25, 1.04],
      [0.19, -0.10, 1.06],
      [0.19, 0.10, 1.06],
      [0.09, 0.27, 1.05]
    ], 0.011, 16, 8, MAT.copper));

    return group;
  }

  // ===========================================================================
  // 10. IFOCUS: Intermediate Focus Exit Cone, Spectral Baffles & IF Gate Flange
  // Bolts flush to chamber front flange at x = +0.70, tapers to F2 at x = +1.76
  // ===========================================================================
  function buildIntermediateFocus() {
    var group = new THREE.Group();
    group.name = 'Intermediate_Focus_Exit_Cone';
    group.position.set(0, Y_OPT, 0);

    // --- 1. Heavy Chamber-Side Vacuum Mating Flange (x = +0.70 .. +0.76) ---
    group.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.395, 0.615, CH_X1, 0.758, 40, 0.004),
      MAT.steelLight
    )));
    var ifRearBolts = [];
    pushAxialBolts(ifRearBolts, 0.764, 0, 0, 0.555, 16, 0.010, 0.014, 0);
    group.add(buildInstanced(GEO_HEX_BOLT_X, MAT.steelDark, ifRearBolts));

    // --- 2. Watertight Hollow Tapered Vacuum Exit Cone (x = +0.758 .. +1.58) ---
    var conePts = [
      new THREE.Vector2(0.478, 0.758),
      new THREE.Vector2(0.168, 1.580),
      new THREE.Vector2(0.140, 1.580),
      new THREE.Vector2(0.415, 0.758),
      new THREE.Vector2(0.478, 0.758)
    ];
    var coneGeo = new THREE.LatheGeometry(conePts, 40);
    coneGeo.rotateZ(-Math.PI * 0.5);
    group.add(enableShadows(new THREE.Mesh(coneGeo, MAT.steelMain)));

    // 3 External machined structural stiffening ring collars along the cone
    var collarXs = [0.96, 1.22, 1.46];
    for (var ci = 0; ci < collarXs.length; ci++) {
      var cx = collarXs[ci];
      var frac = (cx - 0.758) / (1.580 - 0.758);
      var rAtX = 0.478 + (0.168 - 0.478) * frac;
      group.add(enableShadows(new THREE.Mesh(
        createHollowCylXGeo(rAtX - 0.004, rAtX + 0.032, cx - 0.015, cx + 0.015, 36, 0.003),
        MAT.steelMid
      )));
    }

    // 10 External Copper Water-Cooling Coil Rings hugging the tapered cone
    var coolCoils = [];
    for (var qi = 0; qi < 10; qi++) {
      var qx = 0.81 + qi * 0.076;
      if (Math.abs(qx - 0.96) < 0.025 || Math.abs(qx - 1.22) < 0.025 || Math.abs(qx - 1.46) < 0.025) {
        continue;
      }
      var qf = (qx - 0.758) / (1.580 - 0.758);
      var qr = 0.478 + (0.168 - 0.478) * qf + 0.016;
      coolCoils.push({
        x: qx, y: 0, z: 0,
        sx: qr, sy: qr, sz: qr
      });
    }
    var coilTorusGeo = new THREE.TorusGeometry(1, 0.032, 7, 26);
    coilTorusGeo.rotateY(Math.PI * 0.5);
    group.add(buildInstanced(coilTorusGeo, MAT.copper, coolCoils));

    // Top & bottom axial coolant supply/return collector rails following cone taper
    group.add(makePipe([
      [0.77, 0.505, 0],
      [1.18, 0.348, 0],
      [1.56, 0.205, 0]
    ], 0.015, 16, 8, MAT.copper));
    group.add(makePipe([
      [0.77, -0.505, 0],
      [1.18, -0.348, 0],
      [1.56, -0.205, 0]
    ], 0.015, 16, 8, MAT.copperDark));

    // --- 3. Internal Spectral-Purity & Debris-Lock Baffle Rings (telescopes on explode!) ---
    var baffleGrp = new THREE.Group();
    baffleGrp.name = 'IF_Internal_Spectral_Baffles';
    var bXs = [0.88, 1.06, 1.24, 1.42];
    for (var bi = 0; bi < bXs.length; bi++) {
      var bx = bXs[bi];
      var bf = (bx - 0.758) / (1.580 - 0.758);
      var rOuter = 0.410 + (0.138 - 0.410) * bf;
      var rInner = 0.305 + (0.095 - 0.305) * bf;
      baffleGrp.add(enableShadows(new THREE.Mesh(
        createHollowCylXGeo(rInner, rOuter, bx - 0.008, bx + 0.008, 32, 0.002),
        MAT.molybdenum
      )));
    }
    // 3 thin axial tie-rods holding the 4 internal baffles together as a removable cartridge
    for (var ti = 0; ti < 3; ti++) {
      var ta = (ti * 120 + 30) * DEG;
      baffleGrp.add(makePipe([
        [0.88, Math.sin(ta) * 0.355, -Math.cos(ta) * 0.355],
        [1.42, Math.sin(ta) * 0.165, -Math.cos(ta) * 0.165]
      ], 0.007, 8, 6, MAT.steelLight));
    }
    group.add(baffleGrp);

    // --- 4. Dynamic Gas-Lock Isolation Bellows & IF Gate-Valve Output Assembly ---
    var exitHead = new THREE.Group();
    exitHead.name = 'IF_Gate_Valve_And_Aperture_Flange';

    // Corrugated vacuum vibration-isolation bellows (x = 1.58 .. 1.67)
    var ifBellows = [];
    for (var ib = 0; ib < 5; ib++) {
      ifBellows.push({
        x: 1.592 + ib * 0.017,
        y: 0,
        z: 0,
        sx: 0.158, sy: 0.158, sz: 0.158
      });
    }
    exitHead.add(buildInstanced(GEO_TORUS_UNIT, MAT.bellows, ifBellows));

    // Compact IF Isolation Gate-Valve Housing + Pneumatic Top Actuator (x = 1.67 .. 1.77)
    exitHead.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.072, 0.188, 1.672, 1.772, 28, 0.003),
      MAT.steelMid
    )));
    // Vertical gate-valve blade bonnet & pneumatic actuator cylinder rising on +Y
    exitHead.add(makeBox(0.088, 0.21, 0.19, MAT.invarFrame, 1.722, 0.245, 0));
    exitHead.add(makeCylY(0.048, 0.048, 0.14, 18, MAT.housingSlate, 1.722, 0.410, 0));
    exitHead.add(makeCylY(0.056, 0.056, 0.018, 18, MAT.steelLight, 1.722, 0.482, 0));
    exitHead.add(makeCylX(0.012, 0.012, 0.040, 10, MAT.brass, 1.780, 0.420, 0));

    // Final Scanner-Interface IF Aperture Flange (x = 1.772 .. 1.835, exact IF at x = 1.76)
    exitHead.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.058, 0.205, 1.772, 1.835, 32, 0.004),
      MAT.steelLight
    )));
    // Precision gold-plated IF aperture reticle collar around the 13.5 nm focal waist
    exitHead.add(enableShadows(new THREE.Mesh(
      createHollowCylXGeo(0.052, 0.074, 1.812, 1.840, 28, 0.002),
      MAT.gold
    )));
    var ifFrontBolts = [];
    pushAxialBolts(ifFrontBolts, 1.841, 0, 0, 0.168, 10, 0.008, 0.012, 0);
    exitHead.add(buildInstanced(GEO_HEX_BOLT_X, MAT.steelDark, ifFrontBolts));

    group.add(exitHead);

    // Subtle translucent converging 13.5 nm EUV beam envelope tapering neatly to F2 (x = 1.76)
    var euvLen = X_F2 - 0.72; // 1.04
    var euvCone = makeCylX(0.022, 0.315, euvLen, 28, MAT.euvBeam, (0.72 + X_F2) * 0.5, 0, 0);
    enableShadows(euvCone, false, false);
    group.add(euvCone);

    // Glowing miniature Intermediate Focus waist indicator right at X_F2 = 1.76
    var ifFocalDot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 10), MAT.plasmaHalo);
    ifFocalDot.position.set(X_F2, 0, 0);
    enableShadows(ifFocalDot, false, false);
    group.add(ifFocalDot);

    // Zero-allocation explode hook: telescopes internal baffles & IF gate valve head forward
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      baffleGrp.position.x = 0.24 * u;
      exitHead.position.x = 0.30 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Explodable EUV Source Sub-Assemblies
  // Allowed IDs ONLY:
  //   'seed', 'drivelaser', 'beamline', 'droplet', 'chamber',
  //   'collector', 'h2', 'catcher', 'metro', 'ifocus'
  // ===========================================================================
  var parts = [];

  // 1. Seed Laser (Master Oscillator)
  parts.push({
    id: 'seed',
    obj: buildSeedLaser(),
    ex: [1.25, -1.35, -0.30]
  });

  // 2. Multi-Stage CO2 Drive Laser Amplifier
  parts.push({
    id: 'drivelaser',
    obj: buildDriveLaser(),
    ex: [-0.45, -1.35, -0.30]
  });

  // 3. CO2 Beam Transport Conduit & Focusing Optics
  parts.push({
    id: 'beamline',
    obj: buildBeamline(),
    ex: [-1.85, 0.05, 0.00]
  });

  // 4. Ellipsoidal Multilayer Collector Mirror (with central laser bore hole)
  parts.push({
    id: 'collector',
    obj: buildCollector(),
    ex: [-0.60, 0.05, 0.00]
  });

  // 5. Hydrogen Buffer-Gas Flow Channels & Debris-Mitigation Foil Trap
  parts.push({
    id: 'h2',
    obj: buildH2System(),
    ex: [0.35, -0.05, -1.95]
  });

  // 6. Source Vacuum Chamber (2 precision mating clamshell halves)
  parts.push({
    id: 'chamber',
    obj: buildChamberUpperBack(),
    ex: [-0.15, 1.15, -1.25]
  });
  parts.push({
    id: 'chamber',
    obj: buildChamberLowerFront(),
    ex: [0.15, -0.75, 1.55]
  });

  // 7. Tin Droplet Generator (reservoir, piezo nozzle, molten Sn droplet train & plasma)
  parts.push({
    id: 'droplet',
    obj: buildDropletGenerator(),
    ex: [0.10, 1.45, 0.00]
  });

  // 8. Molten Tin Catcher (refractory funnel, anti-splash baffles & heated crucible)
  parts.push({
    id: 'catcher',
    obj: buildTinCatcher(),
    ex: [0.20, -0.85, -0.35]
  });

  // 9. Droplet Positioning Metrology Cameras & Pulsed Illumination
  parts.push({
    id: 'metro',
    obj: buildMetrology(),
    ex: [0.45, 0.75, 1.90]
  });

  // 10. Intermediate Focus Exit Cone, Spectral Baffles & IF Gate Flange
  parts.push({
    id: 'ifocus',
    obj: buildIntermediateFocus(),
    ex: [1.85, 0.10, 0.00]
  });

  return parts;
};
