window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.smr_core = function (THREE) {
  var parts = [];

  // --- 1. MATERIALS PALETTE ---
  var mat = {
    steelDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.76, roughness: 0.40 }),
    steelCast: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.68, roughness: 0.48 }),
    steelPlate: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.78, roughness: 0.34 }),
    steelGrid: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.82, roughness: 0.30 }),
    steelMid: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.80, roughness: 0.30 }),
    steelBaffle: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.78, roughness: 0.34 }),
    steelBarrel: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.26 }),
    steelClad: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.86, roughness: 0.22 }),
    steelMachined: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    steelBolt: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.90, roughness: 0.18 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    copperMatte: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.80, roughness: 0.34 }),
    beigePoison: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.14, roughness: 0.50 }),
    ceramicBeige: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.08, roughness: 0.42 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.26, roughness: 0.40 })
  };

  // --- 2. CUSTOM CURVE CLASS ---
  class SensorLeadCurve extends THREE.Curve {
    constructor(points) {
      super();
      this.spline = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.4);
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      return this.spline.getPoint(t, target);
    }
  }

  // --- 3. GEOMETRY & MECHANICAL HARDWARE HELPERS ---
  function addMesh(parent, geom, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geom, material);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) {
      m.rotation.set(rx || 0, ry || 0, rz || 0);
    }
    parent.add(m);
    return m;
  }

  function addBox(parent, w, h, d, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, rx, ry, rz);
  }

  function addCyl(parent, rTop, rBot, h, segs, material, x, y, z, rx, ry, rz, openEnded) {
    return addMesh(
      parent,
      new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, !!openEnded),
      material,
      x, y, z, rx, ry, rz
    );
  }

  function makePolyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      s.lineTo(pts[i][0], pts[i][1]);
    }
    s.closePath();
    return s;
  }

  function makePolyPath(pts) {
    var p = new THREE.Path();
    p.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      p.lineTo(pts[i][0], pts[i][1]);
    }
    p.closePath();
    return p;
  }

  function makeCirclePoints(cx, cy, radius, segs, clockwise) {
    var pts = [];
    var dir = clockwise ? -1 : 1;
    for (var i = 0; i < segs; i++) {
      var a = dir * (i / segs) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
    }
    return pts;
  }

  function addPolyCircleHole(shape, cx, cy, radius, segs) {
    shape.holes.push(makePolyPath(makeCirclePoints(cx, cy, radius, segs, true)));
  }

  function makeExtrude(shape, depth, bevel, bevelSize, curveSegs) {
    var opts = {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.002) : 0,
      bevelSize: bevel ? (bevelSize || 0.002) : 0,
      bevelSegments: 1,
      curveSegments: curveSegs || 4
    };
    var g = new THREE.ExtrudeGeometry(shape, opts);
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function makeHorizontalPlate(shape, thickness, bevel, bevelSize) {
    var g = makeExtrude(shape, thickness, bevel, bevelSize, 4);
    g.rotateX(Math.PI * 0.5);
    return g;
  }

  function makeHollowSquareGeom(outerW, innerW, height, chamfer) {
    var ho = outerW * 0.5;
    var hi = innerW * 0.5;
    var shape;
    if (chamfer && chamfer > 0) {
      var c = Math.min(chamfer, (ho - hi) * 0.8);
      shape = makePolyShape([
        [-ho + c, -ho], [ho - c, -ho], [ho, -ho + c], [ho, ho - c],
        [ho - c, ho], [-ho + c, ho], [-ho, ho - c], [-ho, -ho + c]
      ]);
    } else {
      shape = makePolyShape([
        [-ho, -ho], [ho, -ho], [ho, ho], [-ho, ho]
      ]);
    }
    var hole = makePolyPath([
      [-hi, -hi], [-hi, hi], [hi, hi], [hi, -hi]
    ]);
    shape.holes.push(hole);
    return makeHorizontalPlate(shape, height, false, 0);
  }

  function makeChamferBoxGeom(w, h, d, ch) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var c = Math.min(ch, hw * 0.4, hd * 0.4);
    var shape = makePolyShape([
      [-hw + c, -hd], [hw - c, -hd], [hw, -hd + c], [hw, hd - c],
      [hw - c, hd], [-hw + c, hd], [-hw, hd - c], [-hw, -hd + c]
    ]);
    return makeHorizontalPlate(shape, h, false, 0);
  }

  function addChamferBlock(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, makeChamferBoxGeom(w, h, d, ch), material, x, y, z, rx, ry, rz);
  }

  function makeHollowCylinderRingGeom(rIn, rOut, height, segs, chamfer) {
    var hh = height * 0.5;
    var c = chamfer ? Math.min(chamfer, (rOut - rIn) * 0.35, hh * 0.4) : 0;
    var pts;
    if (c > 0) {
      pts = [
        new THREE.Vector2(rIn + c, -hh),
        new THREE.Vector2(rOut - c, -hh),
        new THREE.Vector2(rOut, -hh + c),
        new THREE.Vector2(rOut, hh - c),
        new THREE.Vector2(rOut - c, hh),
        new THREE.Vector2(rIn + c, hh),
        new THREE.Vector2(rIn, hh - c),
        new THREE.Vector2(rIn, -hh + c),
        new THREE.Vector2(rIn + c, -hh)
      ];
    } else {
      pts = [
        new THREE.Vector2(rIn, -hh),
        new THREE.Vector2(rOut, -hh),
        new THREE.Vector2(rOut, hh),
        new THREE.Vector2(rIn, hh),
        new THREE.Vector2(rIn, -hh)
      ];
    }
    return new THREE.LatheGeometry(pts, segs);
  }

  function addFlangeBolt(parent, radius, headH, washH, material, x, y, z, flipY) {
    var dir = flipY ? -1 : 1;
    var mBolt = material || mat.steelBolt;
    var washR = radius * 1.48;
    var headR = radius * 1.18;
    addCyl(parent, washR, washR, washH, 8, mat.steelMid, x, y + dir * (washH * 0.5), z);
    addCyl(parent, headR, headR, headH, 6, mBolt, x, y + dir * (washH + headH * 0.5), z);
  }

  function addHexStud(parent, radius, len, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mBolt = material || mat.steelBolt;
    addCyl(g, radius * 0.65, radius * 0.65, len, 6, mat.steelMid, 0, 0, 0);
    addCyl(g, radius * 1.25, radius * 1.25, radius * 0.85, 6, mBolt, 0, len * 0.5 + radius * 0.35, 0);
    parent.add(g);
    return g;
  }

  function addRadialKeyBlock(parent, angle, rInner, rOuter, yMid, height, width, material) {
    var g = new THREE.Group();
    g.rotation.y = angle;
    var radialLen = rOuter - rInner;
    var rMid = (rInner + rOuter) * 0.5;
    addChamferBlock(g, radialLen, height, width, 0.007, material || mat.steelPlate, rMid, yMid, 0);
    addBox(g, radialLen * 0.72, height * 0.62, width + 0.014, mat.steelDark, rMid - radialLen * 0.12, yMid, 0);
    addBox(g, 0.010, height * 0.78, width * 0.56, mat.steelMachined, rOuter + 0.004, yMid, 0);
    var bOff = width * 0.28;
    addCyl(g, 0.0095, 0.0095, 0.012, 6, mat.steelBolt, rMid + 0.006, yMid + height * 0.5 + 0.006, -bOff);
    addCyl(g, 0.0095, 0.0095, 0.012, 6, mat.steelBolt, rMid + 0.006, yMid + height * 0.5 + 0.006, bOff);
    parent.add(g);
    return g;
  }

  function addLiftingLug(parent, angle, radius, yBase, scale) {
    var sc = scale || 1.0;
    var g = new THREE.Group();
    g.rotation.y = angle;
    var lug = new THREE.Group();
    lug.position.set(radius, yBase, 0);

    var lugShape = makePolyShape([
      [-0.044 * sc, 0],
      [0.044 * sc, 0],
      [0.036 * sc, 0.068 * sc],
      [0.020 * sc, 0.092 * sc],
      [-0.020 * sc, 0.092 * sc],
      [-0.036 * sc, 0.068 * sc]
    ]);
    addPolyCircleHole(lugShape, 0, 0.056 * sc, 0.018 * sc, 8);
    var lugGeom = makeExtrude(lugShape, 0.022 * sc, true, 0.002 * sc, 4);
    addMesh(lug, lugGeom, mat.steelPlate, 0, 0, 0, 0, Math.PI * 0.5, 0);

    addChamferBlock(lug, 0.064 * sc, 0.012 * sc, 0.112 * sc, 0.008 * sc, mat.steelDark, 0, 0.006 * sc, 0);
    addBox(lug, 0.048 * sc, 0.038 * sc, 0.010 * sc, mat.steelMid, 0, 0.024 * sc, -0.040 * sc);
    addBox(lug, 0.048 * sc, 0.038 * sc, 0.010 * sc, mat.steelMid, 0, 0.024 * sc, 0.040 * sc);
    addFlangeBolt(lug, 0.007 * sc, 0.009 * sc, 0.003 * sc, mat.steelBolt, 0, 0.012 * sc, -0.042 * sc, false);
    addFlangeBolt(lug, 0.007 * sc, 0.009 * sc, 0.003 * sc, mat.steelBolt, 0, 0.012 * sc, 0.042 * sc, false);

    g.add(lug);
    parent.add(g);
    return g;
  }

  // --- 4. MASTER CORE CONSTANTS & 37-ASSEMBLY LATTICE ---
  var PITCH = 0.200;
  var FA_W = 0.184;
  var FA_H = 0.680;
  var Y_FA_BOT = -0.340;
  var Y_FA_TOP = 0.340;

  // Internal 5x5 fuel pin lattice inside 0.184 outer assembly width
  var PIN_DP = 0.032;
  var STRAP_OFF = 0.048;

  // Radial datum dimensions (verified clearances, assembled OD = 2.42)
  var STEP_S1 = 1 * PITCH + 0.104;
  var STEP_S2 = 2 * PITCH + 0.104;
  var STEP_S3 = 3 * PITCH + 0.104;
  var T_BAF = 0.020;
  var R_FORMER = 0.940;
  var R_PLATE = 0.950;
  var R_BAR_IN = 0.970;
  var R_BAR_OUT = 1.040;
  var R_FLANGE = 1.210;

  // Vertical datum planes in assembled state (total assembled height = 1.22)
  var Y_BAF_HALF = 0.312;
  var Y_BAR_BOT = -0.452;
  var Y_BAR_TOP = 0.460;
  var Y_LP_BOT = -0.436;
  var Y_LP_TOP = -0.348;
  var Y_UP_BOT = 0.400;
  var Y_UP_TOP = 0.472;

  // Pure vertical layered explosion offsets (all |ex| <= 1.45; exploded span = 4.11)
  var EX = {
    rcca: [0, 1.44, 0],
    upperplate: [0, 0.74, 0],
    burnable: [0, 0.70, 0],
    fa: [0, 0.22, 0],
    baffle: [0, -0.46, 0],
    barrel: [0, -1.28, 0],
    lowerplate: [0, -1.43, 0],
    instr: [0, -1.45, 0]
  };

  // 37-assembly circularized 7x7 lattice: |ix|<=3, |iz|<=3, |ix|+|iz|<=4
  var CORE_CELLS = [];
  function classifyCell(ix, iz) {
    var ax = Math.abs(ix);
    var az = Math.abs(iz);
    if (ax === 0 && az === 0) return 'rcca_hero';
    if ((ax === 1 && az === 1) || (ax === 2 && az === 0) || (ax === 0 && az === 2)) return 'rcca';
    if ((ax === 1 && az === 0) || (ax === 0 && az === 1) || (ax === 2 && az === 2)) return 'burnable';
    return 'open';
  }

  function hasInstrThimble(ix, iz) {
    var ax = Math.abs(ix);
    var az = Math.abs(iz);
    return (ax === 0 && az === 0) || (ax === 2 && az === 0) || (ax === 0 && az === 2);
  }

  for (var iz = -3; iz <= 3; iz++) {
    for (var ix = -3; ix <= 3; ix++) {
      if (Math.abs(ix) + Math.abs(iz) > 4) continue;
      CORE_CELLS.push({
        ix: ix,
        iz: iz,
        cx: ix * PITCH,
        cz: iz * PITCH,
        role: classifyCell(ix, iz),
        instr: hasInstrThimble(ix, iz)
      });
    }
  }

  // Exact 20-vertex stepped sawtooth contour (CCW in XZ plane)
  function makeSawtoothPoints(offset) {
    var a = STEP_S1 + offset;
    var b = STEP_S2 + offset;
    var c = STEP_S3 + offset;
    return [
      [c, -a], [c, a],
      [b, a], [b, b], [a, b], [a, c],
      [-a, c], [-a, b], [-b, b], [-b, a], [-c, a],
      [-c, -a], [-b, -a], [-b, -b], [-a, -b], [-a, -c],
      [a, -c], [a, -b], [b, -b], [b, -a]
    ];
  }

  // 16 fuel rods, 8 guide thimble positions, 1 central instrument channel
  var FUEL_PIN_OFFSETS = [];
  var RCCA_GUIDE_OFFSETS = [
    [-PIN_DP, -PIN_DP], [PIN_DP, -PIN_DP], [-PIN_DP, PIN_DP], [PIN_DP, PIN_DP],
    [-2 * PIN_DP, 0], [2 * PIN_DP, 0], [0, -2 * PIN_DP], [0, 2 * PIN_DP]
  ];
  var BURN_GUIDE_OFFSETS = [
    [-PIN_DP, -PIN_DP], [PIN_DP, -PIN_DP], [-PIN_DP, PIN_DP], [PIN_DP, PIN_DP]
  ];

  for (var pz = -2; pz <= 2; pz++) {
    for (var px = -2; px <= 2; px++) {
      var apx = Math.abs(px);
      var apz = Math.abs(pz);
      if (apx === 0 && apz === 0) continue;
      if (apx === 1 && apz === 1) continue;
      if ((apx === 2 && apz === 0) || (apx === 0 && apz === 2)) continue;
      FUEL_PIN_OFFSETS.push([px * PIN_DP, pz * PIN_DP, (px + pz) & 1]);
    }
  }

  // --- 5. PART 1: FUEL ASSEMBLY ARRAY (id = 'fa') ---
  function buildFuelAssemblies() {
    var g = new THREE.Group();

    var rodLen = 0.574;
    var rodGeom = new THREE.CylinderGeometry(0.0086, 0.0086, rodLen, 6, 1, false);
    var gridFrameGeom = makeHollowSquareGeom(FA_W, 0.168, 0.028, 0);

    var topFrameGeom = makeHollowSquareGeom(FA_W, 0.162, 0.058, 0);
    var topBarXGeom = new THREE.BoxGeometry(0.160, 0.012, 0.008);
    var topCapGeom = new THREE.BoxGeometry(0.026, 0.010, 0.026);
    var leafSpringGeom = new THREE.BoxGeometry(0.104, 0.004, 0.011);

    var botFrameGeom = makeHollowSquareGeom(FA_W, 0.160, 0.040, 0);
    var botFootGeom = new THREE.BoxGeometry(0.030, 0.018, 0.030);

    var gridYs = [-0.110, 0.110];
    var cornerSigns = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

    for (var ci = 0; ci < CORE_CELLS.length; ci++) {
      var cell = CORE_CELLS[ci];
      var faGrp = new THREE.Group();
      faGrp.position.set(cell.cx, 0, cell.cz);

      var isCheckerA = ((cell.ix + cell.iz) & 1) === 0;
      var mGrid = isCheckerA ? mat.steelGrid : mat.steelPlate;
      var mNozzle = isCheckerA ? mat.steelMid : mat.steelPlate;

      // 16 slender clad fuel rods around the 8 guide & 1 instrument channels
      for (var ri = 0; ri < FUEL_PIN_OFFSETS.length; ri++) {
        var fp = FUEL_PIN_OFFSETS[ri];
        var mRod = (fp[2] === 0) ? mat.steelClad : mat.steelMachined;
        addMesh(faGrp, rodGeom, mRod, fp[0], 0, fp[1]);
      }

      // 2 axial spacer grid collars along active core height
      for (var gi = 0; gi < gridYs.length; gi++) {
        addMesh(faGrp, gridFrameGeom, mGrid, 0, gridYs[gi], 0);
      }

      // Top nozzle frame, transverse flow bars, corner alignment caps & hold-down springs
      addMesh(faGrp, topFrameGeom, mNozzle, 0, 0.311, 0);
      addMesh(faGrp, topBarXGeom, mat.steelDark, 0, 0.290, -STRAP_OFF);
      addMesh(faGrp, topBarXGeom, mat.steelDark, 0, 0.290, STRAP_OFF);

      for (var k = 0; k < 4; k++) {
        var sx = cornerSigns[k][0];
        var sz = cornerSigns[k][1];
        addMesh(faGrp, topCapGeom, mat.steelMachined, sx * 0.075, 0.335, sz * 0.075);
      }

      addMesh(faGrp, leafSpringGeom, mat.steelMachined, 0, 0.338, -0.084, 0, 0, 0.032);
      addMesh(faGrp, leafSpringGeom, mat.steelMachined, 0, 0.338, 0.084, 0, 0, -0.032);

      // Bottom nozzle frame & 4 corner seating feet
      addMesh(faGrp, botFrameGeom, mat.steelCast, 0, -0.302, 0);
      for (var bf = 0; bf < 4; bf++) {
        var bx = cornerSigns[bf][0];
        var bz = cornerSigns[bf][1];
        addMesh(faGrp, botFootGeom, mat.steelDark, bx * 0.074, -0.331, bz * 0.074);
      }

      g.add(faGrp);
    }

    parts.push({ id: 'fa', obj: g, ex: EX.fa });
  }

  // --- 6. PART 2: CONTROL ROD CLUSTER ASSEMBLIES (id = 'rcca') ---
  function buildControlRods() {
    var g = new THREE.Group();

    // Shared absorber rod LatheGeometry (8 segs, bullet nose tip + top crimp collar)
    var rodPts = [
      new THREE.Vector2(0.000, -0.106),
      new THREE.Vector2(0.0065, -0.088),
      new THREE.Vector2(0.0065, 0.342),
      new THREE.Vector2(0.0092, 0.354),
      new THREE.Vector2(0.000, 0.354)
    ];
    var absorberRodGeom = new THREE.LatheGeometry(rodPts, 8);

    // Central spider hub & upper drive-shaft coupling tulip (12 segs)
    var hubPts = [
      new THREE.Vector2(0.000, 0.348),
      new THREE.Vector2(0.022, 0.348),
      new THREE.Vector2(0.022, 0.408),
      new THREE.Vector2(0.017, 0.415),
      new THREE.Vector2(0.017, 0.468),
      new THREE.Vector2(0.014, 0.478),
      new THREE.Vector2(0.014, 0.538),
      new THREE.Vector2(0.020, 0.548),
      new THREE.Vector2(0.013, 0.576),
      new THREE.Vector2(0.000, 0.576)
    ];
    var spiderHubGeom = new THREE.LatheGeometry(hubPts, 12);

    // Hub locking collar ring (SOLE vermilion accent on central hero hub)
    var hubCollarGeom = new THREE.CylinderGeometry(0.027, 0.027, 0.042, 12);

    var cardVaneGeom = new THREE.BoxGeometry(0.048, 0.032, 0.007);
    var cardFinGeom = new THREE.BoxGeometry(0.042, 0.007, 0.012);
    var diagVaneGeom = new THREE.BoxGeometry(0.028, 0.030, 0.007);
    var socketBossGeom = new THREE.CylinderGeometry(0.0105, 0.0105, 0.034, 6);
    var couplingTabGeom = new THREE.BoxGeometry(0.006, 0.028, 0.007);

    for (var ci = 0; ci < CORE_CELLS.length; ci++) {
      var cell = CORE_CELLS[ci];
      if (cell.role !== 'rcca_hero' && cell.role !== 'rcca') continue;

      var rGrp = new THREE.Group();
      rGrp.position.set(cell.cx, 0, cell.cz);

      addMesh(rGrp, spiderHubGeom, mat.steelMid, 0, 0, 0);

      var mCollar = (cell.role === 'rcca_hero') ? mat.vermilion : mat.steelMachined;
      addMesh(rGrp, hubCollarGeom, mCollar, 0, 0.436, 0);

      // 4 upper drive-shaft coupling latch fingers
      for (var t = 0; t < 4; t++) {
        var ta = t * Math.PI * 0.5;
        addMesh(
          rGrp,
          couplingTabGeom,
          mat.steelBolt,
          Math.cos(ta) * 0.018,
          0.550,
          Math.sin(ta) * 0.018,
          0,
          -ta,
          0
        );
      }

      // 4 cardinal radial spider vanes + top stiffening fins
      for (var ca = 0; ca < 4; ca++) {
        var angC = ca * Math.PI * 0.5;
        var vx = Math.cos(angC) * 0.041;
        var vz = Math.sin(angC) * 0.041;
        addMesh(rGrp, cardVaneGeom, mat.steelPlate, vx, 0.368, vz, 0, -angC, 0);
        addMesh(rGrp, cardFinGeom, mat.steelMachined, vx, 0.386, vz, 0, -angC, 0);
      }

      // 4 diagonal radial spider vanes
      for (var da = 0; da < 4; da++) {
        var angD = (da + 0.5) * Math.PI * 0.5;
        var dx = Math.cos(angD) * 0.031;
        var dz = Math.sin(angD) * 0.031;
        addMesh(rGrp, diagVaneGeom, mat.steelPlate, dx, 0.367, dz, 0, -angD, 0);
      }

      // 8 hex rodlet sockets + 8 suspended slender absorber rods
      for (var ri = 0; ri < RCCA_GUIDE_OFFSETS.length; ri++) {
        var off = RCCA_GUIDE_OFFSETS[ri];
        addMesh(rGrp, socketBossGeom, mat.steelMachined, off[0], 0.367, off[1]);
        addMesh(rGrp, absorberRodGeom, mat.steelDark, off[0], 0, off[1]);
      }

      g.add(rGrp);
    }

    parts.push({ id: 'rcca', obj: g, ex: EX.rcca });
  }

  // --- 7. PART 3: BURNABLE POISON ROD ASSEMBLIES (id = 'burnable') ---
  function buildBurnablePoison() {
    var g = new THREE.Group();

    var poisonRodGeom = new THREE.CylinderGeometry(0.0068, 0.0068, 0.436, 8, 1, false);
    var nosePlugGeom = new THREE.ConeGeometry(0.0068, 0.018, 8);
    nosePlugGeom.rotateX(Math.PI);
    var collarGeom = new THREE.CylinderGeometry(0.0105, 0.0092, 0.026, 6);

    var plateGeom = makeChamferBoxGeom(0.098, 0.014, 0.098, 0.014);
    var shimGeom = new THREE.BoxGeometry(0.088, 0.004, 0.088);
    var diagRibGeom = new THREE.BoxGeometry(0.100, 0.011, 0.008);

    var pintlePts = [
      new THREE.Vector2(0.000, 0.364),
      new THREE.Vector2(0.015, 0.364),
      new THREE.Vector2(0.010, 0.375),
      new THREE.Vector2(0.010, 0.384),
      new THREE.Vector2(0.014, 0.390),
      new THREE.Vector2(0.000, 0.390)
    ];
    var pintleGeom = new THREE.LatheGeometry(pintlePts, 8);

    for (var ci = 0; ci < CORE_CELLS.length; ci++) {
      var cell = CORE_CELLS[ci];
      if (cell.role !== 'burnable') continue;

      var bGrp = new THREE.Group();
      bGrp.position.set(cell.cx, 0, cell.cz);

      // Compact hold-down plate + warm-beige ceramic wear shim
      addMesh(bGrp, plateGeom, mat.steelMid, 0, 0.359, 0);
      addMesh(bGrp, shimGeom, mat.ceramicBeige, 0, 0.349, 0);

      // Crossed diagonal stiffening ribs + central handling pintle
      addMesh(bGrp, diagRibGeom, mat.steelPlate, 0, 0.368, 0, 0, Math.PI * 0.25, 0);
      addMesh(bGrp, diagRibGeom, mat.steelPlate, 0, 0.368, 0, 0, -Math.PI * 0.25, 0);
      addMesh(bGrp, pintleGeom, mat.steelMachined, 0, 0, 0);

      // 4 warm-beige burnable poison absorber rods at inner guide channels
      for (var bi = 0; bi < BURN_GUIDE_OFFSETS.length; bi++) {
        var bo = BURN_GUIDE_OFFSETS[bi];
        addMesh(bGrp, collarGeom, mat.steelBolt, bo[0], 0.358, bo[1]);
        addMesh(bGrp, poisonRodGeom, mat.beigePoison, bo[0], 0.126, bo[1]);
        addMesh(bGrp, nosePlugGeom, mat.steelMachined, bo[0], -0.101, bo[1]);
      }

      g.add(bGrp);
    }

    parts.push({ id: 'burnable', obj: g, ex: EX.burnable });
  }

  // --- 8. PART 4: CORE SUPPORT BARREL (id = 'barrel') ---
  function buildCoreBarrel() {
    var g = new THREE.Group();

    // Thick-walled cylindrical barrel shell + upper forged flange + bottom support lip (16 segs)
    var barPts = [
      new THREE.Vector2(0.905, Y_BAR_BOT),
      new THREE.Vector2(1.052, Y_BAR_BOT),
      new THREE.Vector2(1.060, Y_BAR_BOT + 0.010),
      new THREE.Vector2(1.060, -0.376),
      new THREE.Vector2(R_BAR_OUT, -0.364),
      new THREE.Vector2(R_BAR_OUT, -0.164),
      new THREE.Vector2(1.064, -0.154),
      new THREE.Vector2(1.064, -0.124),
      new THREE.Vector2(R_BAR_OUT, -0.114),
      new THREE.Vector2(R_BAR_OUT, 0.116),
      new THREE.Vector2(1.064, 0.126),
      new THREE.Vector2(1.064, 0.156),
      new THREE.Vector2(R_BAR_OUT, 0.166),
      new THREE.Vector2(R_BAR_OUT, 0.356),
      new THREE.Vector2(1.076, 0.386),
      new THREE.Vector2(R_FLANGE, 0.394),
      new THREE.Vector2(R_FLANGE, Y_BAR_TOP - 0.008),
      new THREE.Vector2(R_FLANGE - 0.010, Y_BAR_TOP),
      new THREE.Vector2(1.068, Y_BAR_TOP),
      new THREE.Vector2(1.062, Y_BAR_TOP - 0.006),
      new THREE.Vector2(1.006, Y_BAR_TOP - 0.006),
      new THREE.Vector2(1.000, Y_BAR_TOP),
      new THREE.Vector2(R_BAR_IN, Y_BAR_TOP - 0.008),
      new THREE.Vector2(R_BAR_IN, Y_BAR_BOT + 0.012),
      new THREE.Vector2(0.905, Y_BAR_BOT + 0.012),
      new THREE.Vector2(0.905, Y_BAR_BOT)
    ];
    addMesh(g, new THREE.LatheGeometry(barPts, 16), mat.steelBarrel, 0, 0, 0);

    var topSealRing = makeHollowCylinderRingGeom(1.012, 1.058, 0.005, 16, 0);
    addMesh(g, topSealRing, mat.steelMachined, 0, Y_BAR_TOP - 0.004, 0);

    // 12 heavy hex flange bolts + 4 diagonal alignment dowel bushings on top flange
    var nFlangeStations = 16;
    var rBoltCircle = 1.135;
    for (var fb = 0; fb < nFlangeStations; fb++) {
      var aBolt = (fb / nFlangeStations) * Math.PI * 2;
      var bx = Math.cos(aBolt) * rBoltCircle;
      var bz = Math.sin(aBolt) * rBoltCircle;
      if ((fb % 4) === 2) {
        addCyl(g, 0.024, 0.028, 0.016, 8, mat.steelDark, bx, Y_BAR_TOP + 0.008, bz);
        addCyl(g, 0.014, 0.014, 0.022, 8, mat.steelMachined, bx, Y_BAR_TOP + 0.011, bz);
        continue;
      }
      addFlangeBolt(g, 0.013, 0.017, 0.005, mat.steelBolt, bx, Y_BAR_TOP, bz, false);
    }

    // 2 primary coolant outlet nozzles (±X at y = +0.255)
    var mainNozPts = [
      new THREE.Vector2(0.078, 0.000),
      new THREE.Vector2(0.144, 0.000),
      new THREE.Vector2(0.126, 0.038),
      new THREE.Vector2(0.112, 0.104),
      new THREE.Vector2(0.144, 0.110),
      new THREE.Vector2(0.144, 0.140),
      new THREE.Vector2(0.086, 0.145),
      new THREE.Vector2(0.078, 0.136),
      new THREE.Vector2(0.078, 0.000)
    ];
    var mainNozGeom = new THREE.LatheGeometry(mainNozPts, 12);
    var mainNozAngles = [0, Math.PI];

    for (var mn = 0; mn < mainNozAngles.length; mn++) {
      var ng = new THREE.Group();
      ng.rotation.y = mainNozAngles[mn];
      addMesh(ng, mainNozGeom, mat.steelMid, R_BAR_OUT - 0.016, 0.255, 0, 0, 0, -Math.PI * 0.5);
      addCyl(ng, 0.076, 0.076, 0.018, 12, mat.steelCast, R_BAR_OUT + 0.006, 0.255, 0, 0, 0, -Math.PI * 0.5);
      for (var ns = 0; ns < 6; ns++) {
        var na = (ns / 6) * Math.PI * 2;
        addHexStud(
          ng,
          0.009,
          0.018,
          mat.steelBolt,
          R_BAR_OUT + 0.128,
          0.255 + Math.sin(na) * 0.122,
          Math.cos(na) * 0.122,
          0,
          0,
          -Math.PI * 0.5
        );
      }
      g.add(ng);
    }

    // 2 secondary vent / instrumentation nozzle bosses (±Z at y = +0.255)
    var auxNozPts = [
      new THREE.Vector2(0.042, 0.000),
      new THREE.Vector2(0.086, 0.000),
      new THREE.Vector2(0.072, 0.032),
      new THREE.Vector2(0.064, 0.072),
      new THREE.Vector2(0.090, 0.076),
      new THREE.Vector2(0.090, 0.102),
      new THREE.Vector2(0.042, 0.102),
      new THREE.Vector2(0.042, 0.000)
    ];
    var auxNozGeom = new THREE.LatheGeometry(auxNozPts, 10);
    var auxAngles = [Math.PI * 0.5, -Math.PI * 0.5];

    for (var an = 0; an < auxAngles.length; an++) {
      var ag = new THREE.Group();
      ag.rotation.y = auxAngles[an];
      addMesh(ag, auxNozGeom, mat.steelPlate, R_BAR_OUT - 0.014, 0.255, 0, 0, 0, -Math.PI * 0.5);
      addCyl(ag, 0.040, 0.040, 0.016, 8, mat.steelDark, R_BAR_OUT + 0.010, 0.255, 0, 0, 0, -Math.PI * 0.5);
      for (var as = 0; as < 4; as++) {
        var sa = (as / 4) * Math.PI * 2 + Math.PI * 0.25;
        addHexStud(
          ag,
          0.0075,
          0.014,
          mat.steelBolt,
          R_BAR_OUT + 0.088,
          0.255 + Math.sin(sa) * 0.076,
          Math.cos(sa) * 0.076,
          0,
          0,
          -Math.PI * 0.5
        );
      }
      g.add(ag);
    }

    // 12 external vertical thermal-shield stiffening ribs
    var ribAngles = [
      Math.PI * (1 / 8), Math.PI * (2 / 8), Math.PI * (3 / 8),
      Math.PI * (5 / 8), Math.PI * (6 / 8), Math.PI * (7 / 8),
      Math.PI * (9 / 8), Math.PI * (10 / 8), Math.PI * (11 / 8),
      Math.PI * (13 / 8), Math.PI * (14 / 8), Math.PI * (15 / 8)
    ];
    var vRibGeom = new THREE.BoxGeometry(0.028, 0.700, 0.022);
    for (var vr = 0; vr < ribAngles.length; vr++) {
      var rGrp = new THREE.Group();
      rGrp.rotation.y = ribAngles[vr];
      addMesh(rGrp, vRibGeom, mat.steelMid, R_BAR_OUT + 0.010, -0.012, 0);
      addBox(rGrp, 0.020, 0.040, 0.032, mat.steelDark, R_BAR_OUT + 0.006, 0.340, 0);
      addBox(rGrp, 0.020, 0.040, 0.032, mat.steelDark, R_BAR_OUT + 0.006, -0.364, 0);
      g.add(rGrp);
    }

    // 4 heavy lower radial support key housings at 0, 90, 180, 270 deg
    for (var lk = 0; lk < 4; lk++) {
      addRadialKeyBlock(g, lk * Math.PI * 0.5, R_BAR_OUT - 0.005, 1.122, -0.402, 0.096, 0.110, mat.steelPlate);
    }

    parts.push({ id: 'barrel', obj: g, ex: EX.barrel });
  }

  // --- 9. PART 5: STEPPED CORE BAFFLE & FORMER PLATES (id = 'baffle') ---
  function buildCoreBaffle() {
    var g = new THREE.Group();
    var bafH = Y_BAF_HALF * 2;

    // Continuous 20-sided stepped sawtooth vertical baffle wall shell
    var outerSaw = makeSawtoothPoints(T_BAF);
    var innerSaw = makeSawtoothPoints(0).slice().reverse();
    var bafShape = makePolyShape(outerSaw);
    bafShape.holes.push(makePolyPath(innerSaw));
    addMesh(g, makeHorizontalPlate(bafShape, bafH, false, 0), mat.steelBaffle, 0, 0, 0);

    // 20 vertical corner seam stiffening strips along outer sawtooth vertices
    var cornerStripGeom = new THREE.BoxGeometry(0.012, bafH - 0.008, 0.012);
    for (var cv = 0; cv < outerSaw.length; cv++) {
      addMesh(g, cornerStripGeom, mat.steelDark, outerSaw[cv][0], 0, outerSaw[cv][1]);
    }

    // 4 horizontal circular former plates bridging sawtooth baffle to core barrel bore (16 segs)
    var formerShape = makePolyShape(makeCirclePoints(0, 0, R_FORMER, 16, false));
    formerShape.holes.push(makePolyPath(makeSawtoothPoints(T_BAF + 0.001).slice().reverse()));

    var bypassCoords = [
      [0.832, 0], [-0.832, 0], [0, 0.832], [0, -0.832],
      [0.594, 0.594], [-0.594, 0.594], [-0.594, -0.594], [0.594, -0.594]
    ];
    for (var bh = 0; bh < bypassCoords.length; bh++) {
      addPolyCircleHole(formerShape, bypassCoords[bh][0], bypassCoords[bh][1], 0.036, 8);
    }

    var formerGeom = makeHorizontalPlate(formerShape, 0.020, false, 0);
    var formerYs = [-0.285, -0.095, 0.095, 0.285];
    for (var fy = 0; fy < formerYs.length; fy++) {
      var mFormer = (fy === 0 || fy === 3) ? mat.steelPlate : mat.steelMid;
      addMesh(g, formerGeom, mFormer, 0, formerYs[fy], 0);
    }

    // 16 vertical inter-former stiffening gusset webs cleanly between bypass holes
    var gussetGeom = new THREE.BoxGeometry(0.090, bafH - 0.054, 0.012);
    for (var ga = 0; ga < 16; ga++) {
      var gGrp = new THREE.Group();
      gGrp.rotation.y = (ga + 0.5) * (Math.PI / 8);
      addMesh(gGrp, gussetGeom, mat.steelPlate, 0.872, 0, 0);
      g.add(gGrp);
    }

    // 48 baffle-former hex bolts arrayed on outer baffle walls at the 2 inner former levels
    var boltHexGeom = new THREE.CylinderGeometry(0.0095, 0.0095, 0.010, 6);
    boltHexGeom.rotateZ(Math.PI * 0.5);
    var boltYs = [-0.095, 0.095];
    var nSegs = outerSaw.length;

    for (var si = 0; si < nSegs; si++) {
      var p0 = outerSaw[si];
      var p1 = outerSaw[(si + 1) % nSegs];
      var dx = p1[0] - p0[0];
      var dz = p1[1] - p0[1];
      var segLen = Math.sqrt(dx * dx + dz * dz);
      var nx = dz / segLen;
      var nz = -dx / segLen;
      var yaw = Math.atan2(-nz, nx);
      var isLongWall = segLen > 0.38;
      var fracList = isLongWall ? [0.28, 0.72] : [0.5];

      for (var fi = 0; fi < fracList.length; fi++) {
        var frac = fracList[fi];
        var px = p0[0] + dx * frac + nx * 0.006;
        var pz = p0[1] + dz * frac + nz * 0.006;
        for (var bi = 0; bi < boltYs.length; bi++) {
          addMesh(g, boltHexGeom, mat.steelBolt, px, boltYs[bi], pz, 0, yaw, 0);
        }
      }
    }

    // 16 perimeter former alignment pads on top & bottom former rims
    var padGeom = makeChamferBoxGeom(0.026, 0.028, 0.056, 0.004);
    for (var pk = 0; pk < 8; pk++) {
      var pg = new THREE.Group();
      pg.rotation.y = pk * (Math.PI / 4);
      addMesh(pg, padGeom, mat.steelMachined, R_FORMER + 0.002, 0.285, 0);
      addMesh(pg, padGeom, mat.steelMachined, R_FORMER + 0.002, -0.285, 0);
      g.add(pg);
    }

    // Top & bottom machined rim trim collars
    var rimTrimGeom = makeHollowCylinderRingGeom(R_FORMER - 0.032, R_FORMER, 0.008, 16, 0);
    addMesh(g, rimTrimGeom, mat.steelMachined, 0, 0.299, 0);
    addMesh(g, rimTrimGeom, mat.steelMachined, 0, -0.299, 0);

    parts.push({ id: 'baffle', obj: g, ex: EX.baffle });
  }

  // --- 10. PART 6: LOWER CORE SUPPORT PLATE (id = 'lowerplate') ---
  function buildLowerCorePlate() {
    var g = new THREE.Group();
    var lpThick = Y_LP_TOP - Y_LP_BOT;
    var lpMidY = (Y_LP_TOP + Y_LP_BOT) * 0.5;

    // Heavy circular perforated core plate with 37 flow holes (16 outer segs, 8 hole segs)
    var lpShape = makePolyShape(makeCirclePoints(0, 0, R_PLATE, 16, false));
    for (var ci = 0; ci < CORE_CELLS.length; ci++) {
      var c = CORE_CELLS[ci];
      addPolyCircleHole(lpShape, c.cx, c.cz, 0.054, 8);
    }
    addMesh(g, makeHorizontalPlate(lpShape, lpThick, false, 0), mat.steelPlate, 0, lpMidY, 0);

    // Underside circular support skirt clearing barrel inner lip (R <= 0.892 < 0.905)
    var skirtPts = [
      new THREE.Vector2(0.808, -0.468),
      new THREE.Vector2(0.884, -0.468),
      new THREE.Vector2(0.892, -0.460),
      new THREE.Vector2(0.892, Y_LP_BOT),
      new THREE.Vector2(0.808, Y_LP_BOT),
      new THREE.Vector2(0.808, -0.468)
    ];
    addMesh(g, new THREE.LatheGeometry(skirtPts, 16), mat.steelCast, 0, 0, 0);

    // Top machined outer bearing rim ring
    var topRimGeom = makeHollowCylinderRingGeom(0.836, R_PLATE, 0.012, 16, 0);
    addMesh(g, topRimGeom, mat.steelMachined, 0, Y_LP_TOP - 0.006, 0);

    // 12 underside cruciform structural stiffening grid ribs along solid ligaments
    var ribOffsets = [-0.500, -0.300, -0.100, 0.100, 0.300, 0.500];
    var rChordMax = 0.810;
    for (var r = 0; r < ribOffsets.length; r++) {
      var off = ribOffsets[r];
      var halfSpan = Math.sqrt(Math.max(0.01, rChordMax * rChordMax - off * off));
      var fullLen = halfSpan * 2;
      addBox(g, fullLen, 0.032, 0.020, mat.steelDark, 0, -0.452, off);
      addBox(g, 0.020, 0.032, fullLen, mat.steelDark, off, -0.452, 0);
    }

    // 16 top machined fuel-assembly alignment dowel pins
    var dowelGeom = new THREE.CylinderGeometry(0.0065, 0.0080, 0.007, 6);
    var pinCoords = [
      [-0.500, -0.300], [-0.500, 0.300], [0.500, -0.300], [0.500, 0.300],
      [-0.300, -0.500], [0.300, -0.500], [-0.300, 0.500], [0.300, 0.500],
      [-0.300, -0.100], [-0.300, 0.100], [0.300, -0.100], [0.300, 0.100],
      [-0.100, -0.300], [0.100, -0.300], [-0.100, 0.300], [0.100, 0.300]
    ];
    for (var dp = 0; dp < pinCoords.length; dp++) {
      addMesh(g, dowelGeom, mat.steelBolt, pinCoords[dp][0], Y_LP_TOP + 0.0035, pinCoords[dp][1]);
    }

    // 12 perimeter tie-down hex bolts + 4 radial barrel key blocks
    for (var lb = 0; lb < 12; lb++) {
      var la = (lb / 12) * Math.PI * 2 + Math.PI / 12;
      addFlangeBolt(
        g,
        0.011,
        0.014,
        0.004,
        mat.steelBolt,
        Math.cos(la) * 0.888,
        Y_LP_TOP,
        Math.sin(la) * 0.888,
        false
      );
    }

    for (var lk = 0; lk < 4; lk++) {
      var kg = new THREE.Group();
      kg.rotation.y = lk * Math.PI * 0.5 + Math.PI * 0.25;
      addChamferBlock(kg, 0.048, 0.068, 0.078, 0.007, mat.steelMid, 0.932, lpMidY, 0);
      addBox(kg, 0.014, 0.044, 0.038, mat.steelMachined, 0.955, lpMidY, 0);
      g.add(kg);
    }

    parts.push({ id: 'lowerplate', obj: g, ex: EX.lowerplate });
  }

  // --- 11. PART 7: UPPER CORE PLATE (id = 'upperplate') ---
  function buildUpperCorePlate() {
    var g = new THREE.Group();
    var upThick = Y_UP_TOP - Y_UP_BOT;
    var upMidY = (Y_UP_TOP + Y_UP_BOT) * 0.5;

    // Circular perforated plate with 37 large alignment openings (16 outer, 10 hole segs)
    var upShape = makePolyShape(makeCirclePoints(0, 0, R_PLATE, 16, false));
    for (var ci = 0; ci < CORE_CELLS.length; ci++) {
      var c = CORE_CELLS[ci];
      addPolyCircleHole(upShape, c.cx, c.cz, 0.074, 10);
    }
    addMesh(g, makeHorizontalPlate(upShape, upThick, false, 0), mat.steelBarrel, 0, upMidY, 0);

    // Top perimeter rim collar & underside inner bevel ring
    var rimCollarGeom = makeHollowCylinderRingGeom(0.835, R_PLATE, 0.022, 16, 0);
    addMesh(g, rimCollarGeom, mat.steelMid, 0, Y_UP_TOP + 0.011, 0);

    var botRimGeom = makeHollowCylinderRingGeom(0.844, R_PLATE - 0.008, 0.012, 16, 0);
    addMesh(g, botRimGeom, mat.steelDark, 0, Y_UP_BOT, 0);

    // 9 machined RCCA alignment guide bezels + flanking alignment studs
    var bezelGeom = makeHollowCylinderRingGeom(0.074, 0.086, 0.020, 12, 0);
    var guideStudGeom = new THREE.CylinderGeometry(0.0055, 0.0070, 0.014, 6);
    for (var ri = 0; ri < CORE_CELLS.length; ri++) {
      var rc = CORE_CELLS[ri];
      if (rc.role !== 'rcca_hero' && rc.role !== 'rcca') continue;
      addMesh(g, bezelGeom, mat.steelMachined, rc.cx, Y_UP_TOP + 0.010, rc.cz);
      addMesh(g, guideStudGeom, mat.steelBolt, rc.cx + 0.089, Y_UP_TOP + 0.007, rc.cz);
      addMesh(g, guideStudGeom, mat.steelBolt, rc.cx - 0.089, Y_UP_TOP + 0.007, rc.cz);
    }

    // 4 radial barrel-resting alignment ears at 45, 135, 225, 315 deg
    for (var ea = 0; ea < 4; ea++) {
      var eg = new THREE.Group();
      eg.rotation.y = ea * Math.PI * 0.5 + Math.PI * 0.25;
      addChamferBlock(eg, 0.130, 0.032, 0.144, 0.012, mat.steelPlate, 1.000, 0.482, 0);
      addBox(eg, 0.038, 0.018, 0.062, mat.steelDark, 1.046, 0.482, 0);
      addFlangeBolt(eg, 0.010, 0.014, 0.004, mat.steelBolt, 1.008, 0.498, -0.042, false);
      addFlangeBolt(eg, 0.010, 0.014, 0.004, mat.steelBolt, 1.008, 0.498, 0.042, false);
      g.add(eg);
    }

    // 4 overhead lifting lugs at 0, 90, 180, 270 deg
    for (var ul = 0; ul < 4; ul++) {
      addLiftingLug(g, ul * Math.PI * 0.5, 0.878, Y_UP_TOP + 0.020, 0.72);
    }

    // 12 perimeter flange bolts + 8 radial rim stiffener gussets
    for (var ub = 0; ub < 12; ub++) {
      var ba = (ub / 12) * Math.PI * 2 + Math.PI / 12;
      addFlangeBolt(
        g,
        0.010,
        0.013,
        0.004,
        mat.steelBolt,
        Math.cos(ba) * 0.896,
        Y_UP_TOP + 0.022,
        Math.sin(ba) * 0.896,
        false
      );
    }

    var rimGussetGeom = new THREE.BoxGeometry(0.072, 0.020, 0.016);
    for (var ug = 0; ug < 8; ug++) {
      var rg = new THREE.Group();
      rg.rotation.y = ug * (Math.PI / 4) + Math.PI / 8;
      addMesh(rg, rimGussetGeom, mat.steelDark, 0.804, Y_UP_TOP + 0.010, 0);
      g.add(rg);
    }

    parts.push({ id: 'upperplate', obj: g, ex: EX.upperplate });
  }

  // --- 12. PART 8: IN-CORE INSTRUMENTATION THIMBLE TUBES (id = 'instr') ---
  function buildInstrumentation() {
    var g = new THREE.Group();

    // Shared geometries for the 5 slender sensor thimbles (8 segs on shafts/tips)
    var thimbleGeom = new THREE.CylinderGeometry(0.0072, 0.0072, 0.700, 8, 1, false);
    var tipConeGeom = new THREE.ConeGeometry(0.0072, 0.022, 8);
    var spndBandGeom = new THREE.CylinderGeometry(0.0088, 0.0088, 0.022, 8);
    var ceramicSleeveGeom = new THREE.CylinderGeometry(0.0135, 0.0135, 0.024, 8);
    var hexNutGeom = new THREE.CylinderGeometry(0.0175, 0.0175, 0.014, 6);
    var copperTermGeom = new THREE.CylinderGeometry(0.0082, 0.0082, 0.022, 6);
    var grommetGeom = new THREE.CylinderGeometry(0.0105, 0.0125, 0.016, 6);

    // Lower pressure-seal gland LatheGeometry (y in [-0.556, -0.488])
    var glandPts = [
      new THREE.Vector2(0.000, -0.556),
      new THREE.Vector2(0.018, -0.556),
      new THREE.Vector2(0.018, -0.526),
      new THREE.Vector2(0.012, -0.514),
      new THREE.Vector2(0.020, -0.496),
      new THREE.Vector2(0.000, -0.488)
    ];
    var glandGeom = new THREE.LatheGeometry(glandPts, 8);

    var spndYs = [-0.150, 0.000, 0.115];

    // Lower circular signal collector manifold & copper bus-ring (16 segs)
    var collectorRingGeom = makeHollowCylinderRingGeom(0.625, 0.705, 0.048, 16, 0.005);
    addMesh(g, collectorRingGeom, mat.steelPlate, 0, -0.610, 0);

    var busRingGeom = makeHollowCylinderRingGeom(0.652, 0.678, 0.007, 16, 0);
    addMesh(g, busRingGeom, mat.copperMatte, 0, -0.584, 0);

    // Central instrumentation junction hub (12 segs)
    var centerHubPts = [
      new THREE.Vector2(0.000, -0.640),
      new THREE.Vector2(0.102, -0.640),
      new THREE.Vector2(0.114, -0.630),
      new THREE.Vector2(0.114, -0.594),
      new THREE.Vector2(0.100, -0.584),
      new THREE.Vector2(0.000, -0.584)
    ];
    addMesh(g, new THREE.LatheGeometry(centerHubPts, 12), mat.steelCast, 0, 0, 0);
    addCyl(g, 0.078, 0.078, 0.008, 12, mat.steelMachined, 0, -0.582, 0);

    // 4 diagonal structural spider struts cleanly bisecting the 4 cardinal signal leads
    for (var st = 0; st < 4; st++) {
      var sg = new THREE.Group();
      sg.rotation.y = st * Math.PI * 0.5 + Math.PI * 0.25;
      addBox(sg, 0.520, 0.022, 0.028, mat.steelDark, 0.368, -0.614, 0);
      addBox(sg, 0.488, 0.008, 0.012, mat.steelMid, 0.368, -0.600, 0);
      g.add(sg);
    }

    // 8 collector ring clamping hex bolts
    for (var cb = 0; cb < 8; cb++) {
      var cba = cb * (Math.PI / 4) + Math.PI / 8;
      addFlangeBolt(
        g,
        0.009,
        0.012,
        0.0035,
        mat.steelBolt,
        Math.cos(cba) * 0.665,
        -0.586,
        Math.sin(cba) * 0.665,
        false
      );
    }

    // 5 vertical instrumentation thimbles & curved copper signal leads
    for (var ci = 0; ci < CORE_CELLS.length; ci++) {
      var cell = CORE_CELLS[ci];
      if (!cell.instr) continue;

      var cx = cell.cx;
      var cz = cell.cz;

      addMesh(g, thimbleGeom, mat.steelClad, cx, -0.190, cz);
      addMesh(g, tipConeGeom, mat.copper, cx, 0.171, cz);

      for (var sb = 0; sb < spndYs.length; sb++) {
        addMesh(g, spndBandGeom, mat.copper, cx, spndYs[sb], cz);
      }

      addMesh(g, glandGeom, mat.steelMid, cx, 0, cz);
      addMesh(g, ceramicSleeveGeom, mat.ceramicBeige, cx, -0.568, cz);
      addMesh(g, hexNutGeom, mat.steelBolt, cx, -0.548, cz);
      addMesh(g, copperTermGeom, mat.copper, cx, -0.586, cz);

      var rad = Math.sqrt(cx * cx + cz * cz);
      if (rad < 0.05) {
        var cPts = [
          new THREE.Vector3(0, -0.588, 0),
          new THREE.Vector3(0.032, -0.602, 0.010),
          new THREE.Vector3(0.076, -0.608, 0.014),
          new THREE.Vector3(0.112, -0.610, 0.000)
        ];
        var cCurve = new SensorLeadCurve(cPts);
        addMesh(g, new THREE.TubeGeometry(cCurve, 8, 0.0054, 6, false), mat.copper, 0, 0, 0);
        addMesh(g, grommetGeom, mat.ceramicBeige, 0.114, -0.610, 0, 0, 0, Math.PI * 0.5);
      } else {
        var ux = cx / rad;
        var uz = cz / rad;
        var rTarget = 0.630;
        var rMid1 = rad + (rTarget - rad) * 0.34;
        var rMid2 = rad + (rTarget - rad) * 0.72;
        var lPts = [
          new THREE.Vector3(cx, -0.588, cz),
          new THREE.Vector3(ux * rMid1, -0.612, uz * rMid1),
          new THREE.Vector3(ux * rMid2, -0.618, uz * rMid2),
          new THREE.Vector3(ux * rTarget, -0.610, uz * rTarget)
        ];
        var lCurve = new SensorLeadCurve(lPts);
        addMesh(g, new THREE.TubeGeometry(lCurve, 8, 0.0054, 6, false), mat.copper, 0, 0, 0);

        var gromYaw = Math.atan2(-uz, ux);
        addMesh(
          g,
          grommetGeom,
          mat.ceramicBeige,
          ux * 0.622,
          -0.610,
          uz * 0.622,
          0,
          gromYaw,
          Math.PI * 0.5
        );
      }
    }

    // 2 external bulkhead signal output conduits on collector ring (±X)
    for (var ox = -1; ox <= 1; ox += 2) {
      var og = new THREE.Group();
      og.rotation.y = ox > 0 ? 0 : Math.PI;
      addCyl(og, 0.032, 0.036, 0.028, 8, mat.steelDark, 0.715, -0.610, 0, 0, 0, -Math.PI * 0.5);
      addCyl(og, 0.022, 0.022, 0.024, 8, mat.ceramicBeige, 0.742, -0.610, 0, 0, 0, -Math.PI * 0.5);
      var outPts = [
        new THREE.Vector3(0.750, -0.610, 0),
        new THREE.Vector3(0.802, -0.612, 0),
        new THREE.Vector3(0.846, -0.624, 0),
        new THREE.Vector3(0.875, -0.636, 0)
      ];
      var outCurve = new SensorLeadCurve(outPts);
      addMesh(og, new THREE.TubeGeometry(outCurve, 8, 0.0095, 6, false), mat.copper, 0, 0, 0);
      addCyl(og, 0.014, 0.012, 0.020, 8, mat.steelMachined, 0.880, -0.638, 0, 0, 0, -Math.PI * 0.42);
      g.add(og);
    }

    parts.push({ id: 'instr', obj: g, ex: EX.instr });
  }

  // --- 13. ASSEMBLE ALL 8 CORE LAYERS ---
  buildFuelAssemblies();
  buildControlRods();
  buildBurnablePoison();
  buildCoreBarrel();
  buildCoreBaffle();
  buildLowerCorePlate();
  buildUpperCorePlate();
  buildInstrumentation();

  return parts;
};
