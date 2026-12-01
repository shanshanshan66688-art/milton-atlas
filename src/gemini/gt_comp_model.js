window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.gt_comp = function (THREE) {
  var parts = [];
  var PI = Math.PI;
  var TWO_PI = PI * 2;

  // =========================================================================
  // 1. Material Palette (Paper/off-white background optimized)
  // =========================================================================
  var M = {
    caseCast: new THREE.MeshStandardMaterial({
      color: 0x525a64, metalness: 0.62, roughness: 0.46
    }),
    caseInner: new THREE.MeshStandardMaterial({
      color: 0x3c424b, metalness: 0.58, roughness: 0.52, side: THREE.DoubleSide
    }),
    caseCut: new THREE.MeshStandardMaterial({
      color: 0x8d97a4, metalness: 0.78, roughness: 0.28, side: THREE.DoubleSide
    }),
    steelDark: new THREE.MeshStandardMaterial({
      color: 0x414852, metalness: 0.72, roughness: 0.38
    }),
    steelMid: new THREE.MeshStandardMaterial({
      color: 0x737d89, metalness: 0.76, roughness: 0.32
    }),
    steelLight: new THREE.MeshStandardMaterial({
      color: 0xaab3be, metalness: 0.82, roughness: 0.26
    }),
    titanium: new THREE.MeshStandardMaterial({
      color: 0x9aa4b0, metalness: 0.80, roughness: 0.28
    }),
    bladeFront: new THREE.MeshStandardMaterial({
      color: 0xb6c0cb, metalness: 0.84, roughness: 0.24
    }),
    bladeRear: new THREE.MeshStandardMaterial({
      color: 0xb49678, metalness: 0.80, roughness: 0.28
    }),
    statorFront: new THREE.MeshStandardMaterial({
      color: 0x85909d, metalness: 0.76, roughness: 0.32
    }),
    statorRear: new THREE.MeshStandardMaterial({
      color: 0xa98562, metalness: 0.78, roughness: 0.30
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xbc7444, metalness: 0.82, roughness: 0.28
    }),
    copperDark: new THREE.MeshStandardMaterial({
      color: 0x8b522e, metalness: 0.76, roughness: 0.36
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: 0xaa7c4e, metalness: 0.74, roughness: 0.34
    }),
    accentRed: new THREE.MeshStandardMaterial({
      color: 0xc43c2b, metalness: 0.38, roughness: 0.40
    }),
    boltChrome: new THREE.MeshStandardMaterial({
      color: 0xc2cad3, metalness: 0.86, roughness: 0.22
    }),
    recessDark: new THREE.MeshStandardMaterial({
      color: 0x262b32, metalness: 0.50, roughness: 0.65
    })
  };

  // =========================================================================
  // 2. Parametric Flowpath & Stage Layout (X-axis: -1.55 inlet -> +1.55 exit)
  // =========================================================================
  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function rHubAt(x) {
    var t = clamp01((x + 1.55) / 3.10);
    return 0.42 + 0.31 * Math.pow(t, 0.85);
  }

  function rTipAt(x) {
    var t = clamp01((x + 1.55) / 3.10);
    return 1.06 - 0.062 * t;
  }

  function rCaseInAt(x) {
    return rTipAt(x) + 0.056;
  }

  function rCaseOutAt(x) {
    return rCaseInAt(x) + 0.068;
  }

  var R_BORE = 0.155;
  var R_BOLT_CIRCLE = 0.335;
  var TIEBOLT_COUNT = 8;

  var ROTOR_STAGES = [
    { idx: 1, x: -1.04, rimW: 0.155, nBlades: 20, chordR: 0.135, chordT: 0.150, twistR: 0.36, twistT: 0.78, rear: false, exDisk: [-1.00, 0, 0], exBlade: [-1.26, 0, 0] },
    { idx: 2, x: -0.52, rimW: 0.145, nBlades: 22, chordR: 0.122, chordT: 0.134, twistR: 0.40, twistT: 0.74, rear: false, exDisk: [-0.38, 0, 0], exBlade: [-0.60, 0, 0] },
    { idx: 3, x: -0.02, rimW: 0.138, nBlades: 24, chordR: 0.112, chordT: 0.120, twistR: 0.42, twistT: 0.70, rear: false, exDisk: [0.14, 0, 0],  exBlade: [-0.08, 0, 0] },
    { idx: 4, x: 0.46,  rimW: 0.130, nBlades: 24, chordR: 0.102, chordT: 0.108, twistR: 0.44, twistT: 0.66, rear: true,  exDisk: [0.66, 0, 0],  exBlade: [0.46, 0, 0] },
    { idx: 5, x: 0.91,  rimW: 0.124, nBlades: 24, chordR: 0.094, chordT: 0.098, twistR: 0.46, twistT: 0.64, rear: true,  exDisk: [1.14, 0, 0],  exBlade: [0.96, 0, 0] },
    { idx: 6, x: 1.33,  rimW: 0.120, nBlades: 24, chordR: 0.088, chordT: 0.092, twistR: 0.48, twistT: 0.62, rear: true,  exDisk: [1.58, 0, 0],  exBlade: [1.40, 0, 0] }
  ];

  var VSV_STAGES = [
    { idx: 1, x: -0.78, nVanes: 20, chord: 0.112, stagger: -0.44, ex: [-0.74, 0.20, 0] },
    { idx: 2, x: -0.27, nVanes: 22, chord: 0.104, stagger: -0.42, ex: [-0.18, 0.20, 0] }
  ];

  var STATOR_STAGES = [
    { idx: 3, x: 0.22, nVanes: 24, chord: 0.096, stagger: -0.40, hot: false, ex: [0.32, 0.16, 0] },
    { idx: 4, x: 0.69, nVanes: 24, chord: 0.090, stagger: -0.38, hot: true,  ex: [0.82, 0.16, 0] },
    { idx: 5, x: 1.12, nVanes: 24, chord: 0.086, stagger: -0.36, hot: true,  ex: [1.28, 0.16, 0] },
    { idx: 6, x: 1.53, nVanes: 24, chord: 0.092, stagger: -0.18, hot: true,  ex: [1.72, 0.16, 0], isEGV: true }
  ];

  // =========================================================================
  // 3. Geometry & Assembly Helpers
  // =========================================================================
  function addMesh(parent, geo, mat, px, py, pz, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    if (px || py || pz) m.position.set(px || 0, py || 0, pz || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function posOnPhi(x, r, phi) {
    return [x, -r * Math.sin(phi), r * Math.cos(phi)];
  }

  function makeLatheX(pairs, segs, phiStart, phiLen) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) {
      pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
    }
    var geo = new THREE.LatheGeometry(
      pts,
      segs || 28,
      phiStart !== undefined ? phiStart : 0,
      phiLen !== undefined ? phiLen : TWO_PI
    );
    geo.rotateZ(-PI / 2);
    return geo;
  }

  function makeCylX(rTop, rBot, len, segs, openEnded) {
    var geo = new THREE.CylinderGeometry(rTop, rBot, len, segs || 16, 1, !!openEnded);
    geo.rotateZ(-PI / 2);
    return geo;
  }

  function makeTorusX(R, r, radSegs, tubSegs, arc) {
    var geo = new THREE.TorusGeometry(R, r, radSegs || 8, tubSegs || 28, arc || TWO_PI);
    geo.rotateY(PI / 2);
    return geo;
  }

  // Build a solid flat section cap for a cutaway wall profile at angle phi
  function makeCutCap(pairs, phi, mat) {
    var shape = new THREE.Shape();
    shape.moveTo(pairs[0][1], pairs[0][0]);
    for (var i = 1; i < pairs.length; i++) {
      shape.lineTo(pairs[i][1], pairs[i][0]);
    }
    shape.closePath();
    var geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(phi + PI / 2);
    return new THREE.Mesh(geo, mat);
  }

  // Reusable hex bolt with chamfered washer (axis along +Y by default)
  function createHexBolt(rHead, hHead, rWash, hWash, rShank, lShank, matHead, matWash) {
    var g = new THREE.Group();
    addMesh(g, new THREE.CylinderGeometry(rHead, rHead, hHead, 6), matHead || M.boltChrome, 0, hWash + hHead * 0.5, 0);
    if (rWash > 0 && hWash > 0) {
      addMesh(g, new THREE.CylinderGeometry(rWash * 0.92, rWash, hWash, 10), matWash || M.steelMid, 0, hWash * 0.5, 0);
    }
    if (rShank > 0 && lShank > 0) {
      addMesh(g, new THREE.CylinderGeometry(rShank, rShank, lShank, 8), matHead || M.steelDark, 0, -lShank * 0.5, 0);
    }
    return g;
  }

  // Procedural 3D twisted & cambered airfoil BufferGeometry
  // Span extends along +Y from 0 to height; chord along X; thickness along Z
  function createAirfoilGeo(height, cRoot, cTip, tRoot, tTip, aRoot, aTip, camber, spanSegs) {
    var segs = spanSegs || 3;
    // 8-point closed airfoil contour (s in [-0.5, 0.5], thickness factor)
    var profS = [-0.50, -0.22, 0.10, 0.50, 0.14, -0.22];
    var profU = [0.00,  0.52,  0.42, 0.00, -0.34, -0.44];
    var nP = profS.length; // 6 points per section -> ultra clean & low-poly!
    var pos = [];
    var idx = [];

    for (var j = 0; j <= segs; j++) {
      var f = j / segs;
      var y = f * height;
      var c = cRoot + (cTip - cRoot) * f;
      var t = tRoot + (tTip - tRoot) * f;
      var ang = aRoot + (aTip - aRoot) * f;
      var cosA = Math.cos(ang);
      var sinA = Math.sin(ang);
      // Slight lean/sweep toward tip for authentic turbo-machinery look
      var sweepX = -0.012 * height * f * f;

      for (var i = 0; i < nP; i++) {
        var s = profS[i];
        var cam = camber * c * (1 - 4 * s * s);
        var lx = s * c;
        var lz = profU[i] * t + cam;
        var wx = lx * cosA - lz * sinA + sweepX;
        var wz = lx * sinA + lz * cosA;
        pos.push(wx, y, wz);
      }
    }

    for (var j2 = 0; j2 < segs; j2++) {
      var row0 = j2 * nP;
      var row1 = (j2 + 1) * nP;
      for (var i2 = 0; i2 < nP; i2++) {
        var iNext = (i2 + 1) % nP;
        idx.push(row0 + i2, row0 + iNext, row1 + iNext);
        idx.push(row0 + i2, row1 + iNext, row1 + i2);
      }
    }

    // Root cap (j = 0)
    for (var k = 1; k < nP - 1; k++) {
      idx.push(0, k + 1, k);
    }
    // Tip cap (j = segs)
    var topOff = segs * nP;
    for (var k2 = 1; k2 < nP - 1; k2++) {
      idx.push(topOff, topOff + k2, topOff + k2 + 1);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  // Custom 3D smooth pipe curve class (ES6 class extends THREE.Curve)
  class BleedPipeCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.catmull = new THREE.CatmullRomCurve3(pts);
    }
    getPoint(t, optionalTarget) {
      return this.catmull.getPoint(t, optionalTarget);
    }
  }

  // =========================================================================
  // 4. IGV — Inlet Guide Vanes with Unison Ring & Actuator (id: 'igv')
  // =========================================================================
  function buildIGV() {
    var g = new THREE.Group();
    var x0 = -1.32;
    var rH = rHubAt(x0);
    var rT = rTipAt(x0);
    var nVanes = 18;
    var span = rT - rH - 0.014;

    // Inner shroud ring with chamfered nose lip
    var innerProf = [
      [rH - 0.028, x0 - 0.072],
      [rH - 0.028, x0 + 0.072],
      [rH + 0.008, x0 + 0.068],
      [rH + 0.008, x0 - 0.068],
      [rH - 0.028, x0 - 0.072]
    ];
    addMesh(g, makeLatheX(innerProf, 28), M.steelMid);

    // Inner labyrinth seal ribs
    addMesh(g, makeLatheX([
      [rH - 0.040, x0 - 0.036], [rH - 0.026, x0 - 0.030], [rH - 0.026, x0 - 0.018], [rH - 0.040, x0 - 0.024]
    ], 24), M.bronze);
    addMesh(g, makeLatheX([
      [rH - 0.040, x0 + 0.024], [rH - 0.026, x0 + 0.030], [rH - 0.026, x0 + 0.042], [rH - 0.040, x0 + 0.036]
    ], 24), M.bronze);

    // Outer IGV carrier ring
    var outerProf = [
      [rT - 0.006, x0 - 0.074],
      [rT + 0.046, x0 - 0.074],
      [rT + 0.052, x0 - 0.064],
      [rT + 0.052, x0 + 0.064],
      [rT + 0.046, x0 + 0.074],
      [rT - 0.006, x0 + 0.074],
      [rT - 0.006, x0 - 0.074]
    ];
    addMesh(g, makeLatheX(outerProf, 30), M.steelDark);

    // IGV airfoil vanes + outer trunnion spindles + actuation lever arms
    var vaneGeo = createAirfoilGeo(span, 0.118, 0.128, 0.022, 0.018, -0.26, -0.34, 0.09, 3);
    var trunGeo = new THREE.CylinderGeometry(0.020, 0.022, 0.115, 8);
    var bushGeo = new THREE.CylinderGeometry(0.030, 0.032, 0.036, 10);
    var leverGeo = new THREE.BoxGeometry(0.088, 0.016, 0.022);
    var pinGeo = new THREE.CylinderGeometry(0.010, 0.010, 0.036, 8);

    for (var i = 0; i < nVanes; i++) {
      var a = (i / nVanes) * TWO_PI + 0.08;
      var holder = new THREE.Group();
      holder.position.set(x0, 0, 0);
      holder.rotation.x = a;

      addMesh(holder, vaneGeo, M.statorFront, 0, rH + 0.006, 0);
      // Inner pivot button
      addMesh(holder, new THREE.CylinderGeometry(0.024, 0.024, 0.014, 8), M.bronze, 0, rH + 0.006, 0);
      // Outer trunnion bushing & spindle protruding through outer ring
      addMesh(holder, bushGeo, M.copper, 0, rT + 0.056, 0);
      addMesh(holder, trunGeo, M.steelLight, 0, rT + 0.088, 0);
      // Crank lever arm & vermilion unison pin
      addMesh(holder, leverGeo, M.steelMid, -0.034, rT + 0.138, 0.014, 0, 0.32, 0);
      addMesh(holder, pinGeo, M.accentRed, -0.068, rT + 0.146, 0.026);

      g.add(holder);
    }

    // IGV Unison Actuation Ring
    var rUni = rT + 0.152;
    var xUni = x0 - 0.068;
    var uniProf = [
      [rUni - 0.018, xUni - 0.020],
      [rUni + 0.022, xUni - 0.020],
      [rUni + 0.026, xUni - 0.012],
      [rUni + 0.026, xUni + 0.012],
      [rUni + 0.022, xUni + 0.020],
      [rUni - 0.018, xUni + 0.020],
      [rUni - 0.018, xUni - 0.020]
    ];
    addMesh(g, makeLatheX(uniProf, 32), M.steelLight);

    // 4 guide roller pads around the unison ring
    var padGeo = new THREE.BoxGeometry(0.052, 0.044, 0.048);
    var rollGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.032, 8);
    for (var r = 0; r < 4; r++) {
      var ra = r * PI * 0.5 + PI * 0.25;
      var rg = new THREE.Group();
      rg.position.set(xUni, 0, 0);
      rg.rotation.x = ra;
      addMesh(rg, padGeo, M.steelDark, 0.022, rUni - 0.028, 0);
      addMesh(rg, rollGeo, M.bronze, 0, rUni - 0.024, 0, 0, 0, PI / 2);
      g.add(rg);
    }

    // IGV Hydraulic Actuator Cylinder & Clevis on the upper-back side
    var actG = new THREE.Group();
    var pAct = posOnPhi(xUni - 0.02, rUni + 0.055, PI * 1.38);
    actG.position.set(pAct[0], pAct[1], pAct[2]);
    actG.rotation.x = -PI * 0.12;
    addMesh(actG, new THREE.CylinderGeometry(0.042, 0.042, 0.28, 12), M.steelDark, 0, 0, -0.14, PI / 2, 0, 0);
    addMesh(actG, new THREE.CylinderGeometry(0.050, 0.050, 0.030, 12), M.copper, 0, 0, -0.27, PI / 2, 0, 0);
    addMesh(actG, new THREE.CylinderGeometry(0.050, 0.050, 0.030, 12), M.copper, 0, 0, -0.01, PI / 2, 0, 0);
    addMesh(actG, new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10), M.boltChrome, 0, 0, 0.07, PI / 2, 0, 0);
    addMesh(actG, new THREE.BoxGeometry(0.044, 0.042, 0.056), M.accentRed, 0, 0, 0.14);
    g.add(actG);

    parts.push({ id: 'igv', obj: g, ex: [-1.55, 0, 0] });
  }

  // =========================================================================
  // 5. VSV — Variable Stator Vanes with Unison Rings & Linkage (id: 'vsv')
  // =========================================================================
  function buildVSVStage(cfg, withTorqueShaft) {
    var g = new THREE.Group();
    var x0 = cfg.x;
    var rH = rHubAt(x0);
    var rT = rTipAt(x0);
    var span = rT - rH - 0.022;

    // Inner shroud ring (two-piece split look with labyrinth seal fins)
    var inProf = [
      [rH + 0.014, x0 - 0.058],
      [rH + 0.032, x0 - 0.058],
      [rH + 0.032, x0 + 0.058],
      [rH + 0.014, x0 + 0.058],
      [rH + 0.014, x0 - 0.058]
    ];
    addMesh(g, makeLatheX(inProf, 28), M.steelDark);
    // Abradable bronze inner liner
    addMesh(g, makeCylX(rH + 0.014, rH + 0.014, 0.095, 28, true), M.bronze, x0, 0, 0);

    // Outer carrier land (narrow ring inside casing groove)
    var outProf = [
      [rT - 0.004, x0 - 0.056],
      [rT + 0.044, x0 - 0.056],
      [rT + 0.044, x0 + 0.056],
      [rT - 0.004, x0 + 0.056],
      [rT - 0.004, x0 - 0.056]
    ];
    addMesh(g, makeLatheX(outProf, 28), M.steelMid);

    // Variable stator vanes + trunnion stems + forged lever arms
    var vaneGeo = createAirfoilGeo(span, cfg.chord * 0.96, cfg.chord * 1.04, 0.018, 0.015, cfg.stagger, cfg.stagger - 0.08, 0.11, 3);
    var stemGeo = new THREE.CylinderGeometry(0.016, 0.018, 0.115, 8);
    var bushGeo = new THREE.CylinderGeometry(0.026, 0.028, 0.032, 8);
    var armGeo = new THREE.BoxGeometry(0.082, 0.014, 0.020);
    var pinGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.032, 8);

    for (var i = 0; i < cfg.nVanes; i++) {
      var a = (i / cfg.nVanes) * TWO_PI + (cfg.idx * 0.11);
      var vg = new THREE.Group();
      vg.position.set(x0, 0, 0);
      vg.rotation.x = a;

      addMesh(vg, vaneGeo, M.statorFront, 0, rH + 0.024, 0);
      addMesh(vg, bushGeo, M.copper, 0, rT + 0.054, 0);
      addMesh(vg, stemGeo, M.steelLight, 0, rT + 0.086, 0);
      addMesh(vg, armGeo, M.steelMid, 0.034, rT + 0.136, 0.012, 0, -0.28, 0);
      addMesh(vg, pinGeo, M.accentRed, 0.068, rT + 0.144, 0.022);
      g.add(vg);
    }

    // External VSV Unison Ring (encircling outside the casing)
    var rUni = rT + 0.150;
    var xUni = x0 + 0.068;
    var uniProf = [
      [rUni - 0.016, xUni - 0.018],
      [rUni + 0.020, xUni - 0.018],
      [rUni + 0.024, xUni - 0.010],
      [rUni + 0.024, xUni + 0.010],
      [rUni + 0.020, xUni + 0.018],
      [rUni - 0.016, xUni + 0.018],
      [rUni - 0.016, xUni - 0.018]
    ];
    addMesh(g, makeLatheX(uniProf, 32), M.steelLight);

    // Unison ring guide rollers & clevis brackets (3 evenly spaced)
    var brkGeo = new THREE.BoxGeometry(0.044, 0.038, 0.044);
    for (var b = 0; b < 3; b++) {
      var ba = b * (TWO_PI / 3) + 0.35;
      var bg = new THREE.Group();
      bg.position.set(xUni, 0, 0);
      bg.rotation.x = ba;
      addMesh(bg, brkGeo, M.steelDark, -0.018, rUni - 0.024, 0);
      addMesh(bg, new THREE.CylinderGeometry(0.013, 0.013, 0.036, 8), M.bronze, 0, rUni + 0.022, 0, 0, 0, PI / 2);
      g.add(bg);
    }

    // Bellcrank clevis lug at top-back of unison ring
    var lugG = new THREE.Group();
    var pLug = posOnPhi(xUni, rUni + 0.038, PI * 1.44);
    lugG.position.set(pLug[0], pLug[1], pLug[2]);
    addMesh(lugG, new THREE.BoxGeometry(0.056, 0.046, 0.048), M.copper, 0, 0, 0);
    addMesh(lugG, new THREE.CylinderGeometry(0.014, 0.014, 0.064, 8), M.accentRed, 0, 0.012, 0, 0, 0, PI / 2);
    g.add(lugG);

    // On Stage 2 VSV, add the master axial VSV torque shaft, bellcranks & turnbuckle links
    if (withTorqueShaft) {
      var pShaft = posOnPhi(-0.46, rUni + 0.105, PI * 1.38);
      var tG = new THREE.Group();
      tG.position.set(pShaft[0], pShaft[1], pShaft[2]);

      // Axial torque shaft spanning VSV1 & VSV2
      addMesh(tG, makeCylX(0.022, 0.022, 0.72, 12), M.boltChrome, 0, 0, 0);
      // Two pillow-block bearing mounts
      addMesh(tG, new THREE.BoxGeometry(0.055, 0.068, 0.068), M.steelDark, -0.28, -0.018, 0.012);
      addMesh(tG, new THREE.BoxGeometry(0.055, 0.068, 0.068), M.steelDark, 0.28, -0.018, 0.012);
      // Two bellcrank arms + turnbuckle rods
      var xs = [-0.24, 0.26];
      for (var k = 0; k < 2; k++) {
        addMesh(tG, new THREE.BoxGeometry(0.030, 0.095, 0.026), M.steelMid, xs[k], -0.036, 0.036, 0.42, 0, 0);
        addMesh(tG, new THREE.CylinderGeometry(0.018, 0.018, 0.042, 10), M.accentRed, xs[k], 0, 0, 0, 0, PI / 2);
        // Turnbuckle link rod
        addMesh(tG, new THREE.CylinderGeometry(0.010, 0.010, 0.13, 8), M.copper, xs[k], -0.052, 0.11, PI * 0.44, 0, 0);
        addMesh(tG, new THREE.CylinderGeometry(0.016, 0.016, 0.038, 6), M.boltChrome, xs[k], -0.052, 0.11, PI * 0.44, 0, 0);
      }
      // Master actuator crank at rear end of torque shaft
      addMesh(tG, new THREE.BoxGeometry(0.034, 0.12, 0.034), M.accentRed, 0.34, 0.045, -0.02, -0.25, 0, 0);
      g.add(tG);
    }

    parts.push({ id: 'vsv', obj: g, ex: cfg.ex });
  }

  // =========================================================================
  // 6. Rotor Blades — Front Long ('frontblade') & Rear Short ('rearblade')
  // =========================================================================
  function buildRotorBlades(cfg) {
    var g = new THREE.Group();
    var x0 = cfg.x;
    var rH = rHubAt(x0);
    var rT = rTipAt(x0) - 0.015; // tip clearance
    var span = rT - rH;
    var isRear = cfg.rear;

    var thickR = isRear ? 0.017 : 0.022;
    var thickT = isRear ? 0.010 : 0.013;
    var camber = isRear ? 0.095 : 0.080;
    var spanSegs = isRear ? 2 : 3;

    var bladeGeo = createAirfoilGeo(
      span, cfg.chordR, cfg.chordT, thickR, thickT, cfg.twistR, cfg.twistT, camber, spanSegs
    );
    var platGeo = new THREE.BoxGeometry(cfg.rimW * 0.88, 0.018, (TWO_PI * rH / cfg.nBlades) * 0.84);
    var rootGeo = new THREE.CylinderGeometry(0.022, 0.030, 0.044, 4);
    rootGeo.rotateY(PI / 4);
    rootGeo.scale(cfg.rimW * 0.78 / 0.044, 1, 0.82);

    var bladeMat = isRear ? M.bladeRear : M.bladeFront;
    var rootMat = isRear ? M.bronze : M.steelMid;

    for (var i = 0; i < cfg.nBlades; i++) {
      var a = (i / cfg.nBlades) * TWO_PI + cfg.idx * 0.14;
      var bg = new THREE.Group();
      bg.position.set(x0, 0, 0);
      bg.rotation.x = a;

      // Airfoil blade
      addMesh(bg, bladeGeo, bladeMat, 0, rH + 0.004, 0);
      // Blade platform
      addMesh(bg, platGeo, M.titanium, 0, rH - 0.004, 0);
      // Dovetail / fir-tree root tang
      addMesh(bg, rootGeo, rootMat, 0, rH - 0.032, 0);

      // Front stage 1 blades get a mid-span snubber / clapper shroud bump
      if (cfg.idx === 1) {
        addMesh(bg, new THREE.BoxGeometry(0.036, 0.012, 0.056), M.steelLight, 0, rH + span * 0.56, 0, 0, 0.52, 0);
      }
      g.add(bg);
    }

    parts.push({
      id: isRear ? 'rearblade' : 'frontblade',
      obj: g,
      ex: cfg.exBlade
    });
  }

  // =========================================================================
  // 7. Compressor Rotor Disks (id: 'disk', 6 stages + front/rear shafts)
  // =========================================================================
  function buildRotorDisk(cfg) {
    var g = new THREE.Group();
    var x0 = cfg.x;
    var rH = rHubAt(x0);
    var hw = cfg.rimW * 0.5;
    var webW = 0.026;
    var hubW = 0.068;
    var rWebIn = R_BORE + 0.105;
    var rWebOut = rH - 0.095;
    if (rWebOut < R_BOLT_CIRCLE + 0.055) rWebOut = R_BOLT_CIRCLE + 0.055;

    // Cross-section profile of webbed compressor disk (bore -> hub -> web -> bolt boss -> rim)
    var prof = [
      [R_BORE, x0 - hubW],
      [rWebIn, x0 - hubW],
      [rWebIn + 0.025, x0 - webW],
      [R_BOLT_CIRCLE - 0.036, x0 - webW],
      [R_BOLT_CIRCLE - 0.028, x0 - webW - 0.016],
      [R_BOLT_CIRCLE + 0.028, x0 - webW - 0.016],
      [R_BOLT_CIRCLE + 0.036, x0 - webW],
      [rWebOut, x0 - webW],
      [rH - 0.058, x0 - hw],
      [rH - 0.008, x0 - hw],
      [rH - 0.008, x0 + hw],
      [rH - 0.058, x0 + hw],
      [rWebOut, x0 + webW],
      [R_BOLT_CIRCLE + 0.036, x0 + webW],
      [R_BOLT_CIRCLE + 0.028, x0 + webW + 0.016],
      [R_BOLT_CIRCLE - 0.028, x0 + webW + 0.016],
      [R_BOLT_CIRCLE - 0.036, x0 + webW],
      [rWebIn + 0.025, x0 + webW],
      [rWebIn, x0 + hubW],
      [R_BORE, x0 + hubW],
      [R_BORE, x0 - hubW]
    ];

    var diskMat = cfg.rear ? M.steelMid : M.titanium;
    addMesh(g, makeLatheX(prof, 30), diskMat);

    // Interstage spacer drum extending rearward (except Stage 6) with labyrinth seal teeth
    if (cfg.idx < 6) {
      var nextX = ROTOR_STAGES[cfg.idx].x;
      var nextHw = ROTOR_STAGES[cfg.idx].rimW * 0.5;
      var xStart = x0 + hw - 0.006;
      var xEnd = nextX - nextHw + 0.006;
      var xMid = (xStart + xEnd) * 0.5;
      var rSp1 = rHubAt(xStart) - 0.018;
      var rSp2 = rHubAt(xEnd) - 0.018;
      var rSpM = (rSp1 + rSp2) * 0.5;

      var drumProf = [
        [rSp1 - 0.038, xStart],
        [rSp1, xStart],
        [rSp2, xEnd],
        [rSp2 - 0.038, xEnd],
        [rSp1 - 0.038, xStart]
      ];
      addMesh(g, makeLatheX(drumProf, 28), M.steelDark);

      // Two sharp labyrinth seal fins under the stator inner shroud
      var finOffsets = [-0.026, 0.026];
      for (var f = 0; f < 2; f++) {
        var fx = xMid + finOffsets[f];
        addMesh(g, makeLatheX([
          [rSpM - 0.004, fx - 0.008],
          [rSpM + 0.014, fx - 0.002],
          [rSpM + 0.014, fx + 0.002],
          [rSpM - 0.004, fx + 0.008]
        ], 26), M.copper);
      }
    }

    // 8 tie-bolt through-hole bushings on the bolt circle
    var holeGeo = makeCylX(0.030, 0.030, webW * 2 + 0.036, 10);
    var boreGeo = makeCylX(0.023, 0.023, webW * 2 + 0.038, 8);
    for (var b = 0; b < TIEBOLT_COUNT; b++) {
      var ba = (b / TIEBOLT_COUNT) * TWO_PI;
      var by = -R_BOLT_CIRCLE * Math.sin(ba);
      var bz = R_BOLT_CIRCLE * Math.cos(ba);
      addMesh(g, holeGeo, M.bronze, x0, by, bz);
      addMesh(g, boreGeo, M.recessDark, x0, by, bz);
    }

    // Dovetail rim retention slots (dark recessed pockets around circumference)
    var slotGeo = new THREE.BoxGeometry(cfg.rimW + 0.004, 0.036, 0.024);
    for (var s = 0; s < cfg.nBlades; s++) {
      var sa = (s / cfg.nBlades) * TWO_PI + cfg.idx * 0.14;
      var sg = new THREE.Group();
      sg.position.set(x0, 0, 0);
      sg.rotation.x = sa;
      addMesh(sg, slotGeo, M.recessDark, 0, rH - 0.022, 0);
      g.add(sg);
    }

    // Stage 1: Front stub shaft, bearing journal, oil seal collar & aerodynamic nose cone
    if (cfg.idx === 1) {
      var noseProf = [
        [0.002, -1.72],
        [0.085, -1.66],
        [0.195, -1.55],
        [0.310, -1.42],
        [0.395, -1.28],
        [0.425, -1.18],
        [0.425, -1.115],
        [R_BORE, -1.115],
        [R_BORE, -1.25],
        [0.120, -1.25],
        [0.120, -1.48],
        [0.002, -1.58]
      ];
      addMesh(g, makeLatheX(noseProf, 28), M.steelLight);
      // Copper nose cap tip & balance groove ring
      addMesh(g, makeLatheX([[0.002, -1.735], [0.068, -1.68], [0.085, -1.655], [0.002, -1.655]], 20), M.copper);
      addMesh(g, makeTorusX(0.398, 0.012, 8, 28), M.steelDark, -1.24, 0, 0);
    }

    // Stage 6: Rear torque cone & bolted curvic coupling flange
    if (cfg.idx === 6) {
      var rearProf = [
        [R_BORE, 1.39],
        [0.48, 1.39],
        [0.44, 1.54],
        [0.44, 1.64],
        [0.54, 1.64],
        [0.54, 1.71],
        [0.34, 1.71],
        [0.34, 1.58],
        [R_BORE, 1.50],
        [R_BORE, 1.39]
      ];
      addMesh(g, makeLatheX(rearProf, 28), M.steelDark);
      // 12 coupling bolts on rear flange
      for (var c = 0; c < 12; c++) {
        var ca = (c / 12) * TWO_PI;
        var bolt = createHexBolt(0.018, 0.022, 0.024, 0.008, 0.010, 0.03, M.boltChrome, M.copper);
        bolt.position.set(1.71, -0.47 * Math.sin(ca), 0.47 * Math.cos(ca));
        bolt.rotation.z = -PI / 2;
        g.add(bolt);
      }
    }

    parts.push({ id: 'disk', obj: g, ex: cfg.exDisk });
  }

  // =========================================================================
  // 8. Fixed Stator Vanes & Carrier Rings (id: 'stator', Stages 3–6)
  // =========================================================================
  function buildStatorStage(cfg) {
    var g = new THREE.Group();
    var x0 = cfg.x;
    var rH = rHubAt(x0);
    var rT = rTipAt(x0);
    var span = rT - rH - 0.022;
    var vaneMat = cfg.hot ? M.statorRear : M.statorFront;
    var ringMat = cfg.hot ? M.bronze : M.steelDark;

    // Outer carrier ring (T-section hook rail that engages casing grooves)
    var outProf = [
      [rT - 0.004, x0 - 0.054],
      [rT + 0.022, x0 - 0.054],
      [rT + 0.022, x0 - 0.064],
      [rT + 0.048, x0 - 0.064],
      [rT + 0.048, x0 + 0.064],
      [rT + 0.022, x0 + 0.064],
      [rT + 0.022, x0 + 0.054],
      [rT - 0.004, x0 + 0.054],
      [rT - 0.004, x0 - 0.054]
    ];
    addMesh(g, makeLatheX(outProf, 30), ringMat);

    // Split-line locating lugs on outer carrier ring (at horizontal split y = 0)
    var lugGeo = new THREE.BoxGeometry(0.062, 0.042, 0.054);
    addMesh(g, lugGeo, M.steelLight, x0, 0, rT + 0.042);
    addMesh(g, lugGeo, M.steelLight, x0, 0, -(rT + 0.042));
    // Anti-rotation dowel pins
    var dowGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.048, 8);
    addMesh(g, dowGeo, M.accentRed, x0, 0.012, rT + 0.054);
    addMesh(g, dowGeo, M.accentRed, x0, 0.012, -(rT + 0.054));

    // Inner shroud ring with honeycomb/seal land
    var inProf = [
      [rH + 0.014, x0 - 0.052],
      [rH + 0.032, x0 - 0.052],
      [rH + 0.032, x0 + 0.052],
      [rH + 0.014, x0 + 0.052],
      [rH + 0.014, x0 - 0.052]
    ];
    addMesh(g, makeLatheX(inProf, 28), M.steelMid);
    addMesh(g, makeCylX(rH + 0.013, rH + 0.013, 0.088, 28, true), M.copperDark, x0, 0, 0);

    // Stator airfoil vanes (EGV has straighter exit angle & thicker trailing edge)
    var vaneGeo = createAirfoilGeo(
      span,
      cfg.chord,
      cfg.chord * 1.04,
      cfg.isEGV ? 0.020 : 0.016,
      cfg.isEGV ? 0.018 : 0.014,
      cfg.stagger,
      cfg.isEGV ? -0.06 : cfg.stagger - 0.06,
      cfg.isEGV ? 0.13 : 0.10,
      2
    );

    for (var i = 0; i < cfg.nVanes; i++) {
      var a = (i / cfg.nVanes) * TWO_PI + cfg.idx * 0.09;
      var vg = new THREE.Group();
      vg.position.set(x0, 0, 0);
      vg.rotation.x = a;
      addMesh(vg, vaneGeo, vaneMat, 0, rH + 0.024, 0);
      g.add(vg);
    }

    parts.push({ id: 'stator', obj: g, ex: cfg.ex });
  }

  // =========================================================================
  // 9. Tie-Bolts — 8 Circumferential Through-Bolts + Central Tie-Rod ('tiebolt')
  // =========================================================================
  function buildTieBolts() {
    var g = new THREE.Group();
    var xFront = -1.17;
    var xRear = 1.48;
    var len = xRear - xFront;
    var xMid = (xFront + xRear) * 0.5;

    var rodGeo = makeCylX(0.019, 0.019, len, 10);
    var sleeveGeo = makeCylX(0.025, 0.025, 0.095, 8);
    var nutGeo = makeCylX(0.036, 0.036, 0.044, 6);
    var washGeo = makeCylX(0.042, 0.042, 0.014, 10);
    var lockGeo = makeCylX(0.030, 0.030, 0.022, 10);
    var threadGeo = makeCylX(0.021, 0.021, 0.010, 10);

    for (var i = 0; i < TIEBOLT_COUNT; i++) {
      var a = (i / TIEBOLT_COUNT) * TWO_PI;
      var py = -R_BOLT_CIRCLE * Math.sin(a);
      var pz = R_BOLT_CIRCLE * Math.cos(a);

      // Main tension rod
      addMesh(g, rodGeo, M.boltChrome, xMid, py, pz);

      // Precision locating sleeves at each of the 6 disk stations
      for (var s = 0; s < ROTOR_STAGES.length; s++) {
        addMesh(g, sleeveGeo, M.steelMid, ROTOR_STAGES[s].x, py, pz);
      }

      // Front & rear washers, hex tension nuts, vermilion locking collars, threaded ends
      var ends = [
        { xWash: xFront + 0.052, xNut: xFront + 0.022, xLock: xFront - 0.012, dir: -1 },
        { xWash: xRear - 0.052,  xNut: xRear - 0.022,  xLock: xRear + 0.012,  dir: 1 }
      ];
      for (var e = 0; e < 2; e++) {
        var en = ends[e];
        addMesh(g, washGeo, M.steelDark, en.xWash, py, pz);
        addMesh(g, nutGeo, M.copper, en.xNut, py, pz);
        addMesh(g, lockGeo, M.accentRed, en.xLock, py, pz);
        for (var t = 0; t < 2; t++) {
          addMesh(g, threadGeo, M.steelLight, en.xLock + en.dir * (0.022 + t * 0.016), py, pz);
        }
      }
    }

    // Central main tie-rod / spindle passing through disk bores (r = 0)
    addMesh(g, makeCylX(0.068, 0.068, 2.74, 14), M.steelDark, 0.16, 0, 0);
    // Raised centering lands along the central spindle
    for (var d = 0; d < ROTOR_STAGES.length; d++) {
      addMesh(g, makeCylX(0.088, 0.088, 0.082, 14), M.steelMid, ROTOR_STAGES[d].x, 0, 0);
    }
    // Front & rear central hydraulic tensioner nuts
    addMesh(g, makeCylX(0.118, 0.118, 0.072, 8), M.copper, -1.16, 0, 0);
    addMesh(g, makeCylX(0.095, 0.095, 0.036, 12), M.accentRed, -1.21, 0, 0);
    addMesh(g, makeCylX(0.118, 0.118, 0.072, 8), M.copper, 1.48, 0, 0);
    addMesh(g, makeCylX(0.095, 0.095, 0.036, 12), M.accentRed, 1.53, 0, 0);

    // Explode forward in +Z so the entire tie-bolt cage is cleanly visible
    parts.push({ id: 'tiebolt', obj: g, ex: [0.0, -0.15, 1.50] });
  }

  // =========================================================================
  // 10. Interstage Bleed Extraction Manifold & Valve (id: 'bleed')
  // =========================================================================
  function buildBleedSystem() {
    var g = new THREE.Group();
    var xB = 0.34; // Between Stage 3 Stator (+0.22) and Stage 4 Rotor (+0.46)
    var rIn = rCaseOutAt(xB) + 0.004; // Sits flush outside casing wall (~1.16)
    var rOut = rIn + 0.125;

    // Upper-back annular bleed scroll collector plenum (matching upper cutaway arc)
    var phiS = PI * 1.02;
    var phiL = PI * 0.58;
    var plenProf = [
      [rIn, xB - 0.105],
      [rOut - 0.018, xB - 0.105],
      [rOut, xB - 0.085],
      [rOut, xB + 0.085],
      [rOut - 0.018, xB + 0.105],
      [rIn, xB + 0.105],
      [rIn, xB - 0.105]
    ];
    addMesh(g, makeLatheX(plenProf, 18, phiS, phiL), M.copperDark);
    g.add(makeCutCap(plenProf, phiS, M.copper));
    g.add(makeCutCap(plenProf, phiS + phiL, M.copper));

    // Row of bleed extraction slot louvers along the inner edge of the plenum
    var slotGeo = new THREE.BoxGeometry(0.075, 0.016, 0.036);
    for (var s = 0; s < 7; s++) {
      var sp = phiS + 0.06 + (s / 6) * (phiL - 0.12);
      var spPos = posOnPhi(xB, rIn + 0.006, sp);
      var sm = addMesh(g, slotGeo, M.recessDark, spPos[0], spPos[1], spPos[2]);
      sm.rotation.x = sp;
    }

    // Two external stiffening bands on the bleed plenum
    addMesh(g, makeLatheX([
      [rOut - 0.004, xB - 0.055], [rOut + 0.020, xB - 0.055],
      [rOut + 0.020, xB - 0.036], [rOut - 0.004, xB - 0.036]
    ], 18, phiS, phiL), M.steelDark);
    addMesh(g, makeLatheX([
      [rOut - 0.004, xB + 0.036], [rOut + 0.020, xB + 0.036],
      [rOut + 0.020, xB + 0.055], [rOut - 0.004, xB + 0.055]
    ], 18, phiS, phiL), M.steelDark);

    // Main extraction nozzle rising from the top of the bleed scroll (phi = 1.48 * PI -> top)
    var phiNoz = PI * 1.48;
    var pNozBase = posOnPhi(xB, rOut - 0.01, phiNoz);
    var nozG = new THREE.Group();
    nozG.position.set(pNozBase[0], pNozBase[1], pNozBase[2]);
    // Nozzle neck + bolted flange
    addMesh(nozG, new THREE.CylinderGeometry(0.088, 0.105, 0.14, 14), M.copper, 0, 0.07, 0);
    addMesh(nozG, new THREE.CylinderGeometry(0.142, 0.142, 0.028, 16), M.steelMid, 0, 0.14, 0);
    addMesh(nozG, new THREE.CylinderGeometry(0.142, 0.142, 0.028, 16), M.steelDark, 0, 0.172, 0);
    // 8 flange bolts
    for (var fb = 0; fb < 8; fb++) {
      var fba = (fb / 8) * TWO_PI;
      var fbolt = createHexBolt(0.012, 0.016, 0.016, 0.006, 0.007, 0.04, M.boltChrome, M.steelLight);
      fbolt.position.set(0.116 * Math.cos(fba), 0.186, 0.116 * Math.sin(fba));
      nozG.add(fbolt);
    }
    g.add(nozG);

    // Curved copper extraction pipe (using custom BleedPipeCurve class)
    var pipeCurve = new BleedPipeCurve([
      new THREE.Vector3(pNozBase[0], pNozBase[1] + 0.18, pNozBase[2]),
      new THREE.Vector3(pNozBase[0] + 0.08, pNozBase[1] + 0.34, pNozBase[2] + 0.04),
      new THREE.Vector3(pNozBase[0] + 0.30, pNozBase[1] + 0.38, pNozBase[2] + 0.10),
      new THREE.Vector3(pNozBase[0] + 0.56, pNozBase[1] + 0.36, pNozBase[2] + 0.10)
    ]);
    addMesh(g, new THREE.TubeGeometry(pipeCurve, 18, 0.072, 12, false), M.copper);

    // Pneumatic Bleed Control Valve at end of extraction pipe
    var vG = new THREE.Group();
    vG.position.set(pNozBase[0] + 0.62, pNozBase[1] + 0.36, pNozBase[2] + 0.10);

    // Valve body & inlet/outlet flanges
    addMesh(vG, makeCylX(0.102, 0.102, 0.22, 14), M.steelDark, 0, 0, 0);
    addMesh(vG, makeCylX(0.132, 0.132, 0.028, 14), M.steelMid, -0.10, 0, 0);
    addMesh(vG, makeCylX(0.132, 0.132, 0.028, 14), M.steelMid, 0.11, 0, 0);
    addMesh(vG, makeCylX(0.068, 0.068, 0.08, 12), M.recessDark, 0.15, 0, 0);
    // Cooling fins on valve bonnet neck
    addMesh(vG, new THREE.CylinderGeometry(0.052, 0.064, 0.13, 12), M.copperDark, 0, 0.11, 0);
    for (var cf = 0; cf < 3; cf++) {
      addMesh(vG, new THREE.CylinderGeometry(0.080, 0.080, 0.010, 12), M.copper, 0, 0.09 + cf * 0.026, 0);
    }
    // Diaphragm actuator housing & vermilion position indicator cap
    addMesh(vG, new THREE.CylinderGeometry(0.118, 0.112, 0.048, 14), M.steelMid, 0, 0.195, 0);
    addMesh(vG, new THREE.CylinderGeometry(0.095, 0.118, 0.044, 14), M.steelLight, 0, 0.240, 0);
    addMesh(vG, new THREE.CylinderGeometry(0.044, 0.048, 0.052, 12), M.accentRed, 0, 0.282, 0);
    // 6 actuator diaphragm rim bolts
    for (var vb = 0; vb < 6; vb++) {
      var vba = (vb / 6) * TWO_PI;
      addMesh(vG, new THREE.CylinderGeometry(0.009, 0.009, 0.056, 6), M.boltChrome, 0.106 * Math.cos(vba), 0.195, 0.106 * Math.sin(vba));
    }
    g.add(vG);

    // Secondary smaller bleed tap port on the -Z side of the plenum
    var phiSec = PI * 1.16;
    var pSec = posOnPhi(xB, rOut, phiSec);
    var secG = new THREE.Group();
    secG.position.set(pSec[0], pSec[1], pSec[2]);
    secG.rotation.x = phiSec - PI / 2;
    addMesh(secG, new THREE.CylinderGeometry(0.050, 0.058, 0.10, 10), M.copper, 0, 0.05, 0);
    addMesh(secG, new THREE.CylinderGeometry(0.086, 0.086, 0.024, 12), M.steelMid, 0, 0.10, 0);
    addMesh(secG, new THREE.CylinderGeometry(0.036, 0.036, 0.028, 10), M.recessDark, 0, 0.102, 0);
    g.add(secG);

    parts.push({ id: 'bleed', obj: g, ex: [0.35, 1.15, 0.45] });
  }

  // =========================================================================
  // 11. Compressor Casing — Half-Cutaway (id: 'ccase', Lower + Upper-Back)
  // =========================================================================
  function buildCasingProfile() {
    // Detailed outer & inner stepped flowpath wall profile from x = -1.66 to +1.64
    var xPts = [-1.66, -1.52, -1.20, -0.78, -0.27, 0.22, 0.69, 1.12, 1.54, 1.64];
    var prof = [];
    // Outer wall from front to rear (with front inlet flange & rear discharge flange)
    prof.push([rCaseOutAt(-1.66) + 0.135, -1.66]);
    prof.push([rCaseOutAt(-1.66) + 0.135, -1.56]);
    prof.push([rCaseOutAt(-1.54), -1.55]);
    for (var i = 1; i < xPts.length - 1; i++) {
      var xi = xPts[i];
      prof.push([rCaseOutAt(xi), xi]);
    }
    prof.push([rCaseOutAt(1.54), 1.54]);
    prof.push([rCaseOutAt(1.64) + 0.145, 1.55]);
    prof.push([rCaseOutAt(1.64) + 0.145, 1.64]);

    // Inner wall from rear to front (with slight recessed steps for stator carrier rings)
    prof.push([rCaseInAt(1.64) - 0.010, 1.64]);
    for (var j = xPts.length - 2; j >= 1; j--) {
      var xj = xPts[j];
      prof.push([rCaseInAt(xj), xj]);
    }
    // Bellmouth inlet flare at front
    prof.push([rCaseInAt(-1.55) + 0.045, -1.58]);
    prof.push([rCaseInAt(-1.66) + 0.085, -1.66]);
    prof.push([rCaseOutAt(-1.66) + 0.135, -1.66]);
    return prof;
  }

  function addCasingRibsAndFlangeBolts(parent, phiStart, phiLen, segs) {
    // Circumferential stiffening ribs at 5 axial stations
    var ribXs = [-1.18, -0.62, -0.06, 0.56, 1.16];
    for (var r = 0; r < ribXs.length; r++) {
      var rx = ribXs[r];
      var rBase = rCaseOutAt(rx) - 0.005;
      var rTop = rBase + 0.062;
      var ribProf = [
        [rBase, rx - 0.028],
        [rTop, rx - 0.018],
        [rTop, rx + 0.018],
        [rBase, rx + 0.028]
      ];
      addMesh(parent, makeLatheX(ribProf, segs, phiStart, phiLen), M.caseCast);
    }

    // Front inlet flange bolt circle
    var rFrontF = rCaseOutAt(-1.66) + 0.075;
    var nFBolts = Math.max(4, Math.round(16 * (phiLen / TWO_PI)));
    for (var i = 0; i <= nFBolts; i++) {
      var phi = phiStart + 0.08 + (i / nFBolts) * (phiLen - 0.16);
      var pf = posOnPhi(-1.66, rFrontF, phi);
      var fb = createHexBolt(0.019, 0.022, 0.026, 0.008, 0, 0, M.boltChrome, M.steelLight);
      fb.position.set(pf[0], pf[1], pf[2]);
      fb.rotation.z = PI / 2;
      parent.add(fb);
    }

    // Rear discharge flange bolt circle
    var rRearF = rCaseOutAt(1.64) + 0.080;
    for (var j = 0; j <= nFBolts; j++) {
      var phi2 = phiStart + 0.08 + (j / nFBolts) * (phiLen - 0.16);
      var pr = posOnPhi(1.64, rRearF, phi2);
      var rb = createHexBolt(0.019, 0.022, 0.026, 0.008, 0, 0, M.boltChrome, M.copper);
      rb.position.set(pr[0], pr[1], pr[2]);
      rb.rotation.z = -PI / 2;
      parent.add(rb);
    }
  }

  function buildLowerCasing() {
    var g = new THREE.Group();
    var prof = buildCasingProfile();
    var phiS = 0;
    var phiL = PI; // Complete lower 180° half-shell (y <= 0)

    addMesh(g, makeLatheX(prof, 24, phiS, phiL), M.caseCast);
    // Solid machined cut-section faces on both horizontal split planes (phi = 0 and phi = PI)
    g.add(makeCutCap(prof, 0, M.caseCut));
    g.add(makeCutCap(prof, PI, M.caseCut));

    addCasingRibsAndFlangeBolts(g, phiS, phiL, 24);

    // Heavy horizontal split-line flanges along +Z and -Z at y = 0
    var sides = [1, -1];
    for (var s = 0; s < 2; s++) {
      var sz = sides[s];
      var rAvg = rCaseOutAt(0) + 0.052;
      // Main horizontal split flange bar (tapered slightly along X)
      var flg = addMesh(g, new THREE.BoxGeometry(3.16, 0.068, 0.145), M.caseCast, -0.01, -0.034, sz * rAvg);
      flg.rotation.y = sz * -0.018;
      // Machined top mating face strip
      var face = addMesh(g, new THREE.BoxGeometry(3.14, 0.008, 0.140), M.caseCut, -0.01, -0.002, sz * rAvg);
      face.rotation.y = sz * -0.018;

      // 11 split-flange bolts + bosses along each side
      for (var b = 0; b < 11; b++) {
        var bx = -1.42 + b * 0.284;
        var bz = sz * (rCaseOutAt(bx) + 0.064);
        addMesh(g, new THREE.CylinderGeometry(0.032, 0.036, 0.072, 8), M.steelDark, bx, -0.038, bz);
        var sbolt = createHexBolt(0.018, 0.022, 0.024, 0.007, 0, 0, M.boltChrome, M.steelLight);
        sbolt.position.set(bx, 0.002, bz);
        g.add(sbolt);
      }
    }

    // Two bottom mounting feet / trunnion pedestals for industrial turbine frame support
    var footXs = [-1.05, 1.05];
    for (var f = 0; f < 2; f++) {
      var fx = footXs[f];
      var rBot = rCaseOutAt(fx);
      addMesh(g, new THREE.BoxGeometry(0.32, 0.18, 0.72), M.steelDark, fx, -(rBot + 0.05), 0);
      addMesh(g, new THREE.BoxGeometry(0.38, 0.052, 0.88), M.steelMid, fx, -(rBot + 0.145), 0);
      // 4 anchor bolt holes on each foot pad
      var fzs = [-0.34, 0.34];
      var fxs = [-0.11, 0.11];
      for (var a = 0; a < 2; a++) {
        for (var c = 0; c < 2; c++) {
          addMesh(g, new THREE.CylinderGeometry(0.022, 0.022, 0.056, 8), M.recessDark, fx + fxs[a], -(rBot + 0.145), fzs[c]);
        }
      }
    }

    // Bottom sump drain boss with copper plug
    addMesh(g, new THREE.CylinderGeometry(0.056, 0.068, 0.08, 10), M.steelDark, 0.0, -(rCaseOutAt(0) + 0.03), 0);
    addMesh(g, new THREE.CylinderGeometry(0.032, 0.032, 0.04, 6), M.copper, 0.0, -(rCaseOutAt(0) + 0.08), 0);

    // 3 Axial stiffening ribs along the bottom exterior
    var axPhis = [PI * 0.25, PI * 0.50, PI * 0.75];
    for (var k = 0; k < axPhis.length; k++) {
      var ap = axPhis[k];
      var rMid = rCaseOutAt(0) + 0.022;
      var rib = addMesh(g, new THREE.BoxGeometry(3.04, 0.036, 0.036), M.steelDark, -0.01, -rMid * Math.sin(ap), rMid * Math.cos(ap));
      rib.rotation.x = ap;
    }

    parts.push({ id: 'ccase', obj: g, ex: [0, -1.10, 0] });
  }

  function buildUpperCutawayCasing() {
    var g = new THREE.Group();
    var prof = buildCasingProfile();
    // Upper-back 108° cutaway shell: from back split (phi = PI) over top (1.5*PI) to 1.60*PI
    // Leaves the entire front-top quadrant (phi = 1.60*PI -> 2*PI) cleanly open!
    var phiS = PI;
    var phiL = PI * 0.60;

    addMesh(g, makeLatheX(prof, 18, phiS, phiL), M.caseCast);
    // Machined cutaway cross-section faces on both cut edges
    g.add(makeCutCap(prof, phiS, M.caseCut));
    g.add(makeCutCap(prof, phiS + phiL, M.caseCut));

    addCasingRibsAndFlangeBolts(g, phiS, phiL, 18);

    // Back horizontal split-line flange matching the lower casing along -Z at y = 0
    var rAvg = rCaseOutAt(0) + 0.052;
    var flg = addMesh(g, new THREE.BoxGeometry(3.16, 0.068, 0.145), M.caseCast, -0.01, 0.034, -rAvg);
    flg.rotation.y = 0.018;
    var face = addMesh(g, new THREE.BoxGeometry(3.14, 0.008, 0.140), M.caseCut, -0.01, 0.002, -rAvg);
    face.rotation.y = 0.018;

    // 4 Borescope inspection bosses with vermilion protective caps along the upper-back ridge
    var bXs = [-0.90, -0.14, 0.56, 1.22];
    for (var b = 0; b < bXs.length; b++) {
      var bx = bXs[b];
      var bPhi = PI * 1.24;
      var pB = posOnPhi(bx, rCaseOutAt(bx) + 0.025, bPhi);
      var bg = new THREE.Group();
      bg.position.set(pB[0], pB[1], pB[2]);
      bg.rotation.x = bPhi - PI / 2;
      addMesh(bg, new THREE.CylinderGeometry(0.038, 0.046, 0.068, 10), M.steelMid, 0, 0.02, 0);
      addMesh(bg, new THREE.CylinderGeometry(0.026, 0.026, 0.030, 6), M.accentRed, 0, 0.064, 0);
      g.add(bg);
    }

    // Two heavy top lifting lugs / hoisting eyes
    var lugXs = [-1.10, 1.08];
    for (var l = 0; l < 2; l++) {
      var lx = lugXs[l];
      var rTop = rCaseOutAt(lx);
      var lg = new THREE.Group();
      lg.position.set(lx, rTop + 0.05, -0.04);
      addMesh(lg, new THREE.BoxGeometry(0.16, 0.14, 0.052), M.steelDark, 0, 0.03, 0);
      addMesh(lg, new THREE.CylinderGeometry(0.036, 0.036, 0.056, 10), M.recessDark, 0, 0.055, 0, PI / 2, 0, 0);
      g.add(lg);
    }

    // Axial stiffening rib along the upper-back exterior
    var ribPhi = PI * 1.32;
    var rMid = rCaseOutAt(0) + 0.022;
    var uRib = addMesh(g, new THREE.BoxGeometry(3.04, 0.038, 0.038), M.steelDark, -0.01, -rMid * Math.sin(ribPhi), rMid * Math.cos(ribPhi));
    uRib.rotation.x = ribPhi;

    parts.push({ id: 'ccase', obj: g, ex: [0, 0.98, -0.68] });
  }

  // =========================================================================
  // 12. Build All Compressor Subassemblies
  // =========================================================================
  buildIGV();

  for (var v = 0; v < VSV_STAGES.length; v++) {
    buildVSVStage(VSV_STAGES[v], v === 1);
  }

  for (var r = 0; r < ROTOR_STAGES.length; r++) {
    buildRotorBlades(ROTOR_STAGES[r]);
    buildRotorDisk(ROTOR_STAGES[r]);
  }

  for (var s = 0; s < STATOR_STAGES.length; s++) {
    buildStatorStage(STATOR_STAGES[s]);
  }

  buildTieBolts();
  buildBleedSystem();
  buildLowerCasing();
  buildUpperCutawayCasing();

  return parts;
};
