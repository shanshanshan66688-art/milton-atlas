window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.smr_fa = function (THREE) {
  var parts = [];

  // 1. MATERIALS PALETTE
  var mat = {
    pelletCeramic: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.12, roughness: 0.64 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.78, roughness: 0.38 }),
    guideGray: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.78, roughness: 0.34 }),
    nozzleDark: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.74, roughness: 0.40 }),
    gridStrap: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.80, roughness: 0.30 }),
    nozzleBody: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.76, roughness: 0.34 }),
    zircon: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.28 }),
    frameLight: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.78, roughness: 0.32 }),
    machined: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.22 }),
    springLeaf: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    boltBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.24 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.86, roughness: 0.26 }),
    insulator: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.10, roughness: 0.56 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.30, roughness: 0.40 })
  };

  // 2. HELICAL SPRING CURVE (ES6 class extends THREE.Curve)
  class HelicalSpringCurve extends THREE.Curve {
    constructor(radius, yStart, yEnd, turns) {
      super();
      this.radius = radius;
      this.yStart = yStart;
      this.yEnd = yEnd;
      this.turns = turns;
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var span = this.yEnd - this.yStart;
      // Smooth pitch transition at top and bottom for ground flat end coils
      var u;
      if (t < 0.08) {
        var s0 = t / 0.08;
        u = 0.04 * s0 * s0;
      } else if (t > 0.92) {
        var s1 = (1.0 - t) / 0.08;
        u = 1.0 - 0.04 * s1 * s1;
      } else {
        u = 0.04 + ((t - 0.08) / 0.84) * 0.92;
      }
      var angle = t * this.turns * Math.PI * 2;
      var x = Math.cos(angle) * this.radius;
      var z = Math.sin(angle) * this.radius;
      var y = this.yStart + u * span;
      return target.set(x, y, z);
    }
  }

  // 3. GEOMETRY & HARDWARE HELPER FUNCTIONS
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
    var g = new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, !!openEnded);
    return addMesh(parent, g, material, x, y, z, rx, ry, rz);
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

  function makeChamferRectShape(w, h, ch) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.42, hh * 0.42);
    return makePolyShape([
      [-hw + c, -hh],
      [hw - c, -hh],
      [hw, -hh + c],
      [hw, hh - c],
      [hw - c, hh],
      [-hw + c, hh],
      [-hw, hh - c],
      [-hw, -hh + c]
    ]);
  }

  function makeExtrude(shape, depth, bevel, bevelSize, curveSegs) {
    var opts = {
      depth: depth,
      steps: 1,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.002) : 0,
      bevelSize: bevel ? (bevelSize || 0.002) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 6
    };
    var g = new THREE.ExtrudeGeometry(shape, opts);
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function addChamferBox(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    var s = makeChamferRectShape(w, h, ch);
    var g = makeExtrude(s, d, false, 0, 4);
    return addMesh(parent, g, material, x, y, z, rx, ry, rz);
  }

  function addChamferPlateY(parent, w, thick, d, ch, material, x, y, z, rx, ry, rz) {
    var s = makeChamferRectShape(w, d, ch);
    var g = makeExtrude(s, thick, false, 0, 4);
    g.rotateX(-Math.PI * 0.5);
    return addMesh(parent, g, material, x, y, z, rx, ry, rz);
  }

  // Thick-walled cutaway annular arc extruded vertically along Y
  function makeAnnularArcGeom(rIn, rOut, aStart, aEnd, height, arcSegs) {
    var s = new THREE.Shape();
    for (var i = 0; i <= arcSegs; i++) {
      var a = aStart + (aEnd - aStart) * (i / arcSegs);
      var px = Math.cos(a) * rOut;
      var py = Math.sin(a) * rOut;
      if (i === 0) s.moveTo(px, py);
      else s.lineTo(px, py);
    }
    for (var j = arcSegs; j >= 0; j--) {
      var a2 = aStart + (aEnd - aStart) * (j / arcSegs);
      s.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
    }
    s.closePath();
    var g = makeExtrude(s, height, false, 0, 4);
    g.rotateX(-Math.PI * 0.5);
    return g;
  }

  // Closed hollow cylindrical collar along Y with outward-facing normals
  function makeHollowCollarGeom(rIn, rOut, height, segs, bevel) {
    var hh = height * 0.5;
    var b = bevel || 0;
    var pts = [];
    if (b > 0) {
      pts.push(new THREE.Vector2(rIn + b, -hh));
      pts.push(new THREE.Vector2(rOut - b, -hh));
      pts.push(new THREE.Vector2(rOut, -hh + b));
      pts.push(new THREE.Vector2(rOut, hh - b));
      pts.push(new THREE.Vector2(rOut - b, hh));
      pts.push(new THREE.Vector2(rIn + b, hh));
      pts.push(new THREE.Vector2(rIn, hh - b));
      pts.push(new THREE.Vector2(rIn, -hh + b));
      pts.push(new THREE.Vector2(rIn + b, -hh));
    } else {
      pts.push(new THREE.Vector2(rIn, -hh));
      pts.push(new THREE.Vector2(rOut, -hh));
      pts.push(new THREE.Vector2(rOut, hh));
      pts.push(new THREE.Vector2(rIn, hh));
      pts.push(new THREE.Vector2(rIn, -hh));
    }
    return new THREE.LatheGeometry(pts, segs);
  }

  // Horizontal chamfered square plate in XZ plane with circular holes [hx, hz, hr]
  function makePerforatedPlateGeom(w, d, thick, ch, holes, curveSegs) {
    var shape = makeChamferRectShape(w, d, ch);
    for (var i = 0; i < holes.length; i++) {
      var h = holes[i];
      var hp = new THREE.Path();
      // rotateX(-PI/2) maps 2D (x, y) to World (x, z = -y)
      hp.absarc(h[0], -h[1], h[2], 0, Math.PI * 2, true);
      shape.holes.push(hp);
    }
    var g = makeExtrude(shape, thick, false, 0, curveSegs || 5);
    g.rotateX(-Math.PI * 0.5);
    return g;
  }

  // Hex bolt + washer + optional nut oriented along Y
  function addHexBolt(parent, radius, length, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);

    var mBolt = material || mat.boltBright;
    var headH = radius * 1.35;
    var headR = radius * 1.95;
    var washR = radius * 2.25;
    var washH = radius * 0.36;

    addCyl(g, radius, radius, length, 8, mBolt, 0, 0, 0);
    addCyl(g, headR, headR, headH, 6, mBolt, 0, length * 0.5 + headH * 0.5, 0);
    addCyl(g, washR, washR, washH, 8, mat.machined, 0, length * 0.5 - washH * 0.5, 0);

    if (withNut) {
      addCyl(g, washR, washR, washH, 8, mat.machined, 0, -length * 0.5 + washH * 0.5, 0);
      addCyl(g, headR, headR, headH, 6, mBolt, 0, -length * 0.5 - headH * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  // Socket-head cap screw oriented along Y (head sits above y = 0)
  function addSocketScrew(parent, radius, headH, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);

    var mHead = material || mat.boltBright;
    addCyl(g, radius * 1.25, radius * 1.25, headH * 0.25, 8, mat.machined, 0, headH * 0.125, 0);
    addCyl(g, radius, radius, headH, 8, mHead, 0, headH * 0.5, 0);
    addCyl(g, radius * 0.54, radius * 0.54, headH * 0.22, 6, mat.steelDark, 0, headH + headH * 0.04, 0);
    parent.add(g);
    return g;
  }

  function addWeldBead(parent, radius, tubeR, segs, material, x, y, z) {
    var g = new THREE.TorusGeometry(radius, tubeR, 6, segs || 12);
    return addMesh(parent, g, material || mat.machined, x, y, z, Math.PI * 0.5, 0, 0);
  }

  // 4. LATTICE & AXIAL COORDINATE PARAMETERS
  // 9x9 square fuel rod lattice (81 slots): 71 standard rods + 9 guide tubes + 1 cutaway rod
  var PITCH = 0.148;
  var HALF_N = 4;
  var ROD_R = 0.044;
  var CLAD_ROUT = 0.046;
  var CLAD_RIN = 0.038;
  var LINER_RIN = 0.0368;
  var PELLET_R = 0.0345;
  var GUIDE_ROUT = 0.056;
  var GUIDE_RIN = 0.048;
  var GUIDE_DASH_ROUT = 0.050;
  var GUIDE_DASH_RIN = 0.042;

  // Cutaway fuel rod slot at front-right corner (+4, +4)
  var CUT_I = 4;
  var CUT_J = 4;
  var CUT_X = CUT_I * PITCH;
  var CUT_Z = CUT_J * PITCH;

  // 9 symmetric interior guide-tube slots (8 control-rod guide thimbles + central instrument tube)
  var GUIDE_SLOTS = [
    [0, 0],
    [-2, -2], [2, -2], [-2, 2], [2, 2],
    [-3, 0], [3, 0], [0, -3], [0, 3]
  ];

  function isGuideSlot(i, j) {
    for (var k = 0; k < GUIDE_SLOTS.length; k++) {
      if (GUIDE_SLOTS[k][0] === i && GUIDE_SLOTS[k][1] === j) return true;
    }
    return false;
  }

  // Vertical axial elevations (assembled Y in [-1.82, +1.82], centered at origin)
  var GRID_YS = [-1.04, -0.52, 0.0, 0.52, 1.04];
  var GRID_EX_Y = [-0.28, -0.14, 0.0, 0.14, 0.28];
  var Y_BOT_NOZ_BOT = -1.82;
  var Y_BOT_FRAME_TOP = -1.394;
  var Y_FILTER_BOT = -1.390;
  var Y_FILTER_TOP = -1.345;
  var Y_GUIDE_BOT = -1.340;
  var Y_GUIDE_TOP = 1.364;
  var Y_TOP_PLATE_BOT = 1.365;
  var Y_TOP_PLATE_TOP = 1.425;
  var Y_TOP_FRAME_TOP = 1.700;

  // Shared explosion anchors (all |ex| components <= 1.30 <= 1.50)
  var EX_CORE = [-0.22, 0.0, -0.22];
  var EX_CLAD = [0.62, 0.0, 0.76];
  var EX_PELLET_XZ = [1.04, 0.92];
  var EX_GRID_XZ = [-1.30, 1.30];
  var EX_GUIDE_XZ = [1.22, -1.22];

  // 5. PART 1: FUEL ROD BUNDLE (id = 'rod') — 71 Standard Rods in 9x9 Lattice
  function buildFuelRods() {
    var g = new THREE.Group();

    // Shared cladding cylinder geometry (open-ended, capped cleanly by welded end plugs)
    var tubeGeom = new THREE.CylinderGeometry(ROD_R, ROD_R, 2.42, 12, 1, true);

    // Shared lower bullet-nose welded end plug (y in [-1.318, -1.210])
    var lowPlugPts = [
      new THREE.Vector2(0.000, -1.318),
      new THREE.Vector2(0.017, -1.312),
      new THREE.Vector2(0.036, -1.278),
      new THREE.Vector2(0.044, -1.256),
      new THREE.Vector2(0.0455, -1.218),
      new THREE.Vector2(0.044, -1.210)
    ];
    var lowPlugGeom = new THREE.LatheGeometry(lowPlugPts, 8);

    // Shared upper stepped handling end plug (y in [+1.210, +1.302])
    var topPlugPts = [
      new THREE.Vector2(0.044, 1.210),
      new THREE.Vector2(0.0455, 1.218),
      new THREE.Vector2(0.044, 1.246),
      new THREE.Vector2(0.028, 1.262),
      new THREE.Vector2(0.035, 1.284),
      new THREE.Vector2(0.000, 1.302)
    ];
    var topPlugGeom = new THREE.LatheGeometry(topPlugPts, 8);

    for (var i = -HALF_N; i <= HALF_N; i++) {
      for (var j = -HALF_N; j <= HALF_N; j++) {
        if (i === CUT_I && j === CUT_J) continue;
        if (isGuideSlot(i, j)) continue;

        var rx = i * PITCH;
        var rz = j * PITCH;
        addMesh(g, tubeGeom, mat.zircon, rx, 0, rz);
        addMesh(g, lowPlugGeom, mat.machined, rx, 0, rz);
        addMesh(g, topPlugGeom, mat.machined, rx, 0, rz);
      }
    }

    parts.push({ id: 'rod', obj: g, ex: [EX_CORE[0], 0.0, EX_CORE[2]] });
  }

  // 6. PART 2: CUTAWAY ZIRCONIUM CLADDING TUBE & END PLUGS (id = 'clad')
  function buildCutawayCladding() {
    // 220-deg solid wall spans shape angles [+35 deg, +255 deg], leaving 140-deg open window toward World (+X, +Z)
    var aStart = 35 * (Math.PI / 180);
    var aEnd = 255 * (Math.PI / 180);

    // 6a. Main cutaway cladding body with thin inner barrier liner & intact end collars
    var gBody = new THREE.Group();

    var bodyGeom = makeAnnularArcGeom(CLAD_RIN, CLAD_ROUT, aStart, aEnd, 2.32, 16);
    addMesh(gBody, bodyGeom, mat.zircon, CUT_X, 0, CUT_Z);

    // Thin beige PCI barrier liner coating on inner wall of cutaway tube
    var linerGeom = makeAnnularArcGeom(LINER_RIN, CLAD_RIN - 0.0002, aStart, aEnd, 2.312, 16);
    addMesh(gBody, linerGeom, mat.insulator, CUT_X, 0, CUT_Z);

    // Intact 360-deg end sleeves at top & bottom where TIG end-plug welds occur
    var sleeveGeom = makeHollowCollarGeom(CLAD_RIN, CLAD_ROUT, 0.054, 14, 0.0012);
    addMesh(gBody, sleeveGeom, mat.zircon, CUT_X, -1.188, CUT_Z);
    addMesh(gBody, sleeveGeom, mat.zircon, CUT_X, 1.188, CUT_Z);

    // Machined chamfered transition collars at top & bottom of milled cutaway window
    var trimGeom = makeAnnularArcGeom(CLAD_ROUT - 0.0005, CLAD_ROUT + 0.0014, aStart, aEnd, 0.010, 14);
    addMesh(gBody, trimGeom, mat.machined, CUT_X, -1.158, CUT_Z);
    addMesh(gBody, trimGeom, mat.machined, CUT_X, 1.158, CUT_Z);

    // Subtle spacer-grid contact witness bands along outer surface of cutaway cladding
    var bandGeom = makeAnnularArcGeom(CLAD_ROUT + 0.0002, CLAD_ROUT + 0.0010, aStart, aEnd, 0.014, 12);
    for (var b = 0; b < GRID_YS.length; b++) {
      addMesh(gBody, bandGeom, mat.frameLight, CUT_X, GRID_YS[b], CUT_Z);
    }

    // Circumferential TIG weld seam rings at both sleeve ends
    addWeldBead(gBody, CLAD_ROUT + 0.0004, 0.0020, 14, mat.machined, CUT_X, -1.213, CUT_Z);
    addWeldBead(gBody, CLAD_ROUT + 0.0004, 0.0020, 14, mat.machined, CUT_X, 1.213, CUT_Z);

    parts.push({ id: 'clad', obj: gBody, ex: [EX_CLAD[0], 0.0, EX_CLAD[2]] });

    // 6b. Detachable lower bullet-nose end plug with internal weld spigot
    var gLowPlug = new THREE.Group();
    var cutLowPts = [
      new THREE.Vector2(0.000, -1.320),
      new THREE.Vector2(0.016, -1.314),
      new THREE.Vector2(0.036, -1.280),
      new THREE.Vector2(0.046, -1.258),
      new THREE.Vector2(0.046, -1.224),
      new THREE.Vector2(0.048, -1.218),
      new THREE.Vector2(0.046, -1.216),
      new THREE.Vector2(0.0366, -1.215),
      new THREE.Vector2(0.0366, -1.190),
      new THREE.Vector2(0.032, -1.186),
      new THREE.Vector2(0.000, -1.186)
    ];
    addMesh(gLowPlug, new THREE.LatheGeometry(cutLowPts, 14), mat.machined, CUT_X, 0, CUT_Z);
    addCyl(gLowPlug, 0.0372, 0.0372, 0.005, 12, mat.steelDark, CUT_X, -1.212, CUT_Z);
    parts.push({ id: 'clad', obj: gLowPlug, ex: [EX_CLAD[0], -0.22, EX_CLAD[2]] });

    // 6c. Detachable upper end plug with spring-centering spigot & seal-weld cap
    var gTopPlug = new THREE.Group();
    var cutTopPts = [
      new THREE.Vector2(0.000, 1.168),
      new THREE.Vector2(0.013, 1.168),
      new THREE.Vector2(0.013, 1.186),
      new THREE.Vector2(0.032, 1.186),
      new THREE.Vector2(0.0366, 1.191),
      new THREE.Vector2(0.0366, 1.215),
      new THREE.Vector2(0.046, 1.216),
      new THREE.Vector2(0.048, 1.220),
      new THREE.Vector2(0.046, 1.244),
      new THREE.Vector2(0.030, 1.258),
      new THREE.Vector2(0.028, 1.272),
      new THREE.Vector2(0.036, 1.284),
      new THREE.Vector2(0.026, 1.300),
      new THREE.Vector2(0.012, 1.305),
      new THREE.Vector2(0.000, 1.305)
    ];
    addMesh(gTopPlug, new THREE.LatheGeometry(cutTopPts, 14), mat.machined, CUT_X, 0, CUT_Z);
    addCyl(gTopPlug, 0.0372, 0.0372, 0.005, 12, mat.steelDark, CUT_X, 1.212, CUT_Z);
    parts.push({ id: 'clad', obj: gTopPlug, ex: [EX_CLAD[0], 0.22, EX_CLAD[2]] });
  }

  // 7. PART 3: UO2 CERAMIC FUEL PELLETS (id = 'pellet')
  function buildFuelPellets() {
    // Shared chamfered & dished UO2 pellet geometry (height 0.0775, pitch 0.080)
    var hh = 0.03875;
    var pelletPts = [
      new THREE.Vector2(0.000, -hh + 0.0032),
      new THREE.Vector2(0.021, -hh),
      new THREE.Vector2(0.029, -hh),
      new THREE.Vector2(PELLET_R, -hh + 0.0062),
      new THREE.Vector2(PELLET_R, hh - 0.0062),
      new THREE.Vector2(0.029, hh),
      new THREE.Vector2(0.021, hh),
      new THREE.Vector2(0.000, hh - 0.0032)
    ];
    var pelletGeom = new THREE.LatheGeometry(pelletPts, 12);

    // Shared chamfered alumina thermal insulator disk (beige coating/ceramic ends)
    var ih = 0.019;
    var insPts = [
      new THREE.Vector2(0.000, -ih),
      new THREE.Vector2(0.029, -ih),
      new THREE.Vector2(0.0342, -ih + 0.004),
      new THREE.Vector2(0.0342, ih - 0.004),
      new THREE.Vector2(0.029, ih),
      new THREE.Vector2(0.000, ih)
    ];
    var insGeom = new THREE.LatheGeometry(insPts, 12);

    // Lower stacked column: lower alumina insulator disk + pellets 0..19
    var gStack = new THREE.Group();
    addMesh(gStack, insGeom, mat.insulator, CUT_X, -1.163, CUT_Z);

    var nTotal = 24;
    var yBase = -1.102;
    var pPitch = 0.080;
    for (var k = 0; k < 20; k++) {
      var py = yBase + k * pPitch;
      addMesh(gStack, pelletGeom, mat.pelletCeramic, CUT_X, py, CUT_Z);
    }
    parts.push({ id: 'pellet', obj: gStack, ex: [EX_PELLET_XZ[0], -0.10, EX_PELLET_XZ[1]] });

    // Top 4 individual UO2 pellets fan apart vertically on explosion to show discrete chamfered stack
    var fanYs = [-0.05, 0.00, 0.05, 0.10];
    for (var f = 0; f < 4; f++) {
      var gSingle = new THREE.Group();
      var fy = yBase + (20 + f) * pPitch;
      addMesh(gSingle, pelletGeom, mat.pelletCeramic, CUT_X, fy, CUT_Z);
      parts.push({ id: 'pellet', obj: gSingle, ex: [EX_PELLET_XZ[0], fanYs[f], EX_PELLET_XZ[1]] });
    }

    // Upper alumina thermal insulator disk separating top UO2 pellet from plenum spring
    var gTopIns = new THREE.Group();
    addMesh(gTopIns, insGeom, mat.insulator, CUT_X, 0.799, CUT_Z);
    parts.push({ id: 'pellet', obj: gTopIns, ex: [EX_PELLET_XZ[0], 0.16, EX_PELLET_XZ[1]] });
  }

  // 8. PART 4: INTERNAL PLENUM HELICAL COMPRESSION SPRING (id = 'spring')
  function buildPlenumSpring() {
    var g = new THREE.Group();

    // Helical compression coil along HelicalSpringCurve (y in [+0.844, +1.166])
    var coilR = 0.0255;
    var wireR = 0.0046;
    var springCurve = new HelicalSpringCurve(coilR, 0.844, 1.166, 9.5);
    var tubeGeom = new THREE.TubeGeometry(springCurve, 112, wireR, 8, false);
    addMesh(g, tubeGeom, mat.copper, CUT_X, 0, CUT_Z);

    // Wire end-cap plugs sealing both ends of the helical tube cleanly
    var pStart = springCurve.getPoint(0);
    var pEnd = springCurve.getPoint(1);
    addCyl(g, wireR, wireR, 0.004, 8, mat.copper, CUT_X + pStart.x, pStart.y, CUT_Z + pStart.z, Math.PI * 0.5, 0, 0);
    addCyl(g, wireR, wireR, 0.004, 8, mat.copper, CUT_X + pEnd.x, pEnd.y, CUT_Z + pEnd.z, Math.PI * 0.5, 0, 0);

    // Lower pellet-contact pressure plate + spring-centering pilot spigot (y in [+0.830, +0.864])
    var lowSeatPts = [
      new THREE.Vector2(0.000, 0.830),
      new THREE.Vector2(0.031, 0.830),
      new THREE.Vector2(0.0335, 0.833),
      new THREE.Vector2(0.0335, 0.840),
      new THREE.Vector2(0.0195, 0.842),
      new THREE.Vector2(0.0195, 0.860),
      new THREE.Vector2(0.0155, 0.864),
      new THREE.Vector2(0.000, 0.864)
    ];
    addMesh(g, new THREE.LatheGeometry(lowSeatPts, 12), mat.machined, CUT_X, 0, CUT_Z);

    // Thin beige thermal barrier washer on bottom of lower pressure plate
    addCyl(g, 0.032, 0.032, 0.004, 12, mat.insulator, CUT_X, 0.828, CUT_Z);

    // Upper plenum spring-retainer collar (hollow bore receives upper end-plug pilot pin)
    var topSeatPts = [
      new THREE.Vector2(0.015, 1.150),
      new THREE.Vector2(0.019, 1.150),
      new THREE.Vector2(0.0195, 1.168),
      new THREE.Vector2(0.0325, 1.170),
      new THREE.Vector2(0.0325, 1.178),
      new THREE.Vector2(0.030, 1.180),
      new THREE.Vector2(0.015, 1.180),
      new THREE.Vector2(0.015, 1.150)
    ];
    addMesh(g, new THREE.LatheGeometry(topSeatPts, 12), mat.machined, CUT_X, 0, CUT_Z);

    parts.push({ id: 'spring', obj: g, ex: [EX_PELLET_XZ[0], 0.34, EX_PELLET_XZ[1]] });
  }

  // 9. PART 5: SPACER GRIDS (id = 'grid') — 5 Layered Egg-Crate Grids
  function buildSpacerGrids() {
    var innerLen = 9 * PITCH; // 1.332
    var outerHalf = 4.5 * PITCH; // 0.666
    var skirtH = 0.164;
    var strapH = 0.156;
    var strapT = 0.007;
    var skirtT = 0.012;

    // Shared geometries across all 5 grids
    var xStrapGeom = new THREE.BoxGeometry(innerLen, strapH, strapT);
    var zStrapGeom = new THREE.BoxGeometry(strapT, strapH - 0.003, innerLen);
    var springClipGeom = new THREE.BoxGeometry(0.034, 0.044, 0.019);
    var dimpleBarGeom = new THREE.BoxGeometry(0.019, 0.030, 0.026);
    var weldRibGeom = new THREE.BoxGeometry(0.010, skirtH - 0.014, 0.008);
    var vaneGeom = new THREE.BoxGeometry(0.034, 0.036, 0.004);
    var sleeveGeom = makeHollowCollarGeom(0.0575, 0.0635, 0.172, 10, 0.002);
    var sleeveTabGeom = new THREE.BoxGeometry(0.016, 0.110, 0.006);

    for (var gi = 0; gi < GRID_YS.length; gi++) {
      var yc = GRID_YS[gi];
      var isEndGrid = (gi === 0 || gi === GRID_YS.length - 1);
      var g = new THREE.Group();

      // 1) 8 interior X-straps and 8 interior Z-straps (slotted egg-crate matrix)
      for (var s = -3.5; s <= 3.5; s += 1.0) {
        var pos = s * PITCH;
        addMesh(g, xStrapGeom, mat.gridStrap, 0, yc, pos);
        addMesh(g, zStrapGeom, mat.gridStrap, pos, yc, 0);
      }

      // 2) 4 outer perimeter heavy skirt straps with anti-snag beveled flanges & weld ribs
      for (var side = 0; side < 4; side++) {
        var gs = new THREE.Group();
        gs.rotation.y = side * Math.PI * 0.5;

        // Main outer perimeter wall
        addBox(gs, innerLen + skirtT, skirtH, skirtT, isEndGrid ? mat.nozzleDark : mat.gridStrap, 0, yc, outerHalf);

        // Top and bottom angled anti-snag lead-in deflector lips
        addBox(gs, innerLen - 0.04, 0.022, 0.006, mat.frameLight, 0, yc + skirtH * 0.5 + 0.007, outerHalf - 0.005, -0.45, 0, 0);
        addBox(gs, innerLen - 0.04, 0.022, 0.006, mat.frameLight, 0, yc - skirtH * 0.5 - 0.007, outerHalf - 0.005, 0.45, 0, 0);

        // Outer reinforcing horizontal bumper strip on end grids
        if (isEndGrid) {
          addBox(gs, innerLen - 0.06, 0.026, 0.007, mat.machined, 0, yc, outerHalf + skirtT * 0.5 + 0.002);
        }

        // 8 vertical laser-weld seam ribs at strap-to-skirt junctions
        for (var wr = -3.5; wr <= 3.5; wr += 1.0) {
          addMesh(gs, weldRibGeom, mat.machined, wr * PITCH, yc, outerHalf + skirtT * 0.5 + 0.002);
        }

        // Chamfered corner gusset post & corner anti-snag guide tab
        addChamferBox(gs, 0.026, skirtH + 0.008, 0.026, 0.008, mat.machined, outerHalf, yc, outerHalf);
        addBox(gs, 0.022, 0.018, 0.010, mat.steelDark, outerHalf - 0.008, yc + skirtH * 0.5 + 0.010, outerHalf - 0.008, -0.35, 0.785, 0);

        g.add(gs);
      }

      // 3) In-cell rod-retention spring clips & support dimples across all 72 fuel-rod cells
      for (var ci = -HALF_N; ci <= HALF_N; ci++) {
        for (var cj = -HALF_N; cj <= HALF_N; cj++) {
          if (isGuideSlot(ci, cj)) continue;
          var cx = ci * PITCH;
          var cz = cj * PITCH;

          // Stamped metallic spring clip on -Z wall of cell (clears rod surface by >= 0.004)
          addMesh(g, springClipGeom, mat.machined, cx, yc, cz - 0.060);
          // Stamped support dimple pad on -X wall of cell (clears rod surface by >= 0.004)
          addMesh(g, dimpleBarGeom, mat.frameLight, cx - 0.060, yc, cz);
        }
      }

      // 4) 9 hollow guide-tube capture sleeves welded to surrounding egg-crate straps
      for (var k = 0; k < GUIDE_SLOTS.length; k++) {
        var gx = GUIDE_SLOTS[k][0] * PITCH;
        var gz = GUIDE_SLOTS[k][1] * PITCH;
        addMesh(g, sleeveGeom, mat.nozzleDark, gx, yc, gz);
        // Opposing weld-tab webs connecting sleeve outer wall to adjacent X-straps
        addMesh(g, sleeveTabGeom, mat.machined, gx - 0.066, yc, gz);
        addMesh(g, sleeveTabGeom, mat.machined, gx + 0.066, yc, gz);
      }

      // 5) Angled coolant mixing vanes on top of interior strap intersections (3 middle grids)
      if (!isEndGrid) {
        for (var vi = -3.5; vi <= 3.5; vi += 1.0) {
          for (var vj = -3.5; vj <= 3.5; vj += 1.0) {
            var idxSum = Math.round(vi + 3.5) + Math.round(vj + 3.5);
            if (idxSum % 2 !== 0) continue;
            var tiltSign = ((Math.round(vi + 3.5) % 2) === 0) ? 1 : -1;
            addMesh(g, vaneGeom, mat.frameLight, vi * PITCH, yc + strapH * 0.5 + 0.016, vj * PITCH, tiltSign * 0.48, 0.785 * tiltSign, 0);
          }
        }
      }

      parts.push({ id: 'grid', obj: g, ex: [EX_GRID_XZ[0], GRID_EX_Y[gi], EX_GRID_XZ[1]] });
    }
  }

  // 10. PART 6: GUIDE TUBES (id = 'guide') — 8 Control-Rod Thimbles + 1 Central Instrument Tube
  function buildGuideTubes() {
    // Shared stepped hollow guide thimble (LatheGeometry with lower dashpot section)
    var tubePts = [
      new THREE.Vector2(GUIDE_DASH_RIN, -1.300),
      new THREE.Vector2(GUIDE_DASH_ROUT, -1.300),
      new THREE.Vector2(GUIDE_DASH_ROUT, -0.800),
      new THREE.Vector2(GUIDE_ROUT, -0.740),
      new THREE.Vector2(GUIDE_ROUT, 1.300),
      new THREE.Vector2(0.059, 1.306),
      new THREE.Vector2(0.059, 1.362),
      new THREE.Vector2(GUIDE_RIN + 0.001, 1.364),
      new THREE.Vector2(GUIDE_RIN, 1.300),
      new THREE.Vector2(GUIDE_DASH_RIN, -0.740),
      new THREE.Vector2(GUIDE_DASH_RIN, -1.300)
    ];
    var guideTubeGeom = new THREE.LatheGeometry(tubePts, 12);

    // Shared lower threaded mounting end-plug adapter (y in [-1.340, -1.300])
    var botAdapterPts = [
      new THREE.Vector2(0.022, -1.340),
      new THREE.Vector2(0.044, -1.340),
      new THREE.Vector2(0.054, -1.330),
      new THREE.Vector2(0.054, -1.308),
      new THREE.Vector2(GUIDE_DASH_ROUT, -1.300),
      new THREE.Vector2(0.022, -1.300),
      new THREE.Vector2(0.022, -1.340)
    ];
    var botAdapterGeom = new THREE.LatheGeometry(botAdapterPts, 10);

    // Shared axial grid-bulge retention collar & dashpot drain ring
    var bulgeRingGeom = new THREE.CylinderGeometry(0.0595, 0.0595, 0.011, 12, 1, false);
    var hexCollarGeom = new THREE.CylinderGeometry(0.056, 0.056, 0.014, 6);
    var grooveRingGeom = new THREE.TorusGeometry(0.0585, 0.0022, 6, 12);
    var drainPortGeom = new THREE.CylinderGeometry(0.008, 0.008, 0.008, 8);

    var gThimbles = new THREE.Group();
    var gCenter = new THREE.Group();

    for (var k = 0; k < GUIDE_SLOTS.length; k++) {
      var gi = GUIDE_SLOTS[k][0];
      var gj = GUIDE_SLOTS[k][1];
      var isCenter = (gi === 0 && gj === 0);
      var gx = gi * PITCH;
      var gz = gj * PITCH;
      var targetGrp = isCenter ? gCenter : gThimbles;

      // Stepped hollow guide tube body
      addMesh(targetGrp, guideTubeGeom, isCenter ? mat.nozzleBody : mat.guideGray, gx, 0, gz);

      // Lower threaded adapter & hex wrenching collar
      addMesh(targetGrp, botAdapterGeom, mat.machined, gx, 0, gz);
      addMesh(targetGrp, hexCollarGeom, mat.boltBright, gx, -1.320, gz);

      // Axial bulge-joint stop collars just below each spacer grid elevation
      for (var b = 0; b < GRID_YS.length; b++) {
        var by = GRID_YS[b] - 0.098;
        var scaleR = (by < -0.78) ? 0.91 : 1.0;
        var ring = addMesh(targetGrp, bulgeRingGeom, mat.machined, gx, by, gz);
        if (scaleR !== 1.0) ring.scale.set(scaleR, 1, scaleR);
      }

      // Upper swage locking grooves near top nozzle interface
      addMesh(targetGrp, grooveRingGeom, mat.steelDark, gx, 1.326, gz, Math.PI * 0.5, 0, 0);
      addMesh(targetGrp, grooveRingGeom, mat.steelDark, gx, 1.346, gz, Math.PI * 0.5, 0, 0);

      // 4 hydraulic dashpot bypass drain port bosses at conical dashpot transition
      for (var dp = 0; dp < 4; dp++) {
        var da = dp * Math.PI * 0.5 + Math.PI * 0.25;
        addMesh(
          targetGrp,
          drainPortGeom,
          mat.steelDark,
          gx + Math.cos(da) * 0.053,
          -0.768,
          gz + Math.sin(da) * 0.053,
          0,
          -da,
          Math.PI * 0.5
        );
      }

      // Extra instrumentation port fittings on central flux-detector guide tube (0, 0)
      if (isCenter) {
        // Upper instrumentation funnel cap & copper signal contact band
        var funPts = [
          new THREE.Vector2(0.036, 1.300),
          new THREE.Vector2(0.047, 1.300),
          new THREE.Vector2(0.047, 1.356),
          new THREE.Vector2(0.040, 1.364),
          new THREE.Vector2(0.028, 1.364),
          new THREE.Vector2(0.036, 1.346),
          new THREE.Vector2(0.036, 1.300)
        ];
        addMesh(targetGrp, new THREE.LatheGeometry(funPts, 12), mat.machined, gx, 0, gz);
        addCyl(targetGrp, 0.0605, 0.0605, 0.016, 12, mat.copper, gx, 1.248, gz);
        addCyl(targetGrp, 0.0595, 0.0595, 0.010, 12, mat.insulator, gx, 1.226, gz);
        addCyl(targetGrp, 0.0535, 0.0535, 0.014, 12, mat.copper, gx, -1.248, gz);
        addCyl(targetGrp, 0.0525, 0.0525, 0.009, 12, mat.insulator, gx, -1.228, gz);
      }
    }

    parts.push({ id: 'guide', obj: gThimbles, ex: [EX_GUIDE_XZ[0], 0.0, EX_GUIDE_XZ[1]] });
    parts.push({ id: 'guide', obj: gCenter, ex: [EX_GUIDE_XZ[0], 0.20, EX_GUIDE_XZ[1]] });
  }

  // 11. PART 7: TOP NOZZLE, HOLD-DOWN LEAF SPRINGS & VERMILION PIN (id = 'topnozzle')
  function makeLeafSpringGeom(length, thick, width, archLift) {
    var segs = 10;
    var s = new THREE.Shape();
    // Bottom edge curve of arched cantilever leaf spring
    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var px = u * length;
      var py = archLift * Math.pow(u, 1.35);
      if (i === 0) s.moveTo(px, py);
      else s.lineTo(px, py);
    }
    // Top edge curve returning to clamped root
    for (var j = segs; j >= 0; j--) {
      var u2 = j / segs;
      var px2 = u2 * length;
      var py2 = archLift * Math.pow(u2, 1.35) + thick;
      s.lineTo(px2, py2);
    }
    s.closePath();
    return makeExtrude(s, width, false, 0, 4);
  }

  function makeAlignmentPinGeom() {
    var pts = [
      new THREE.Vector2(0.000, 0.000),
      new THREE.Vector2(0.044, 0.000),
      new THREE.Vector2(0.044, 0.014),
      new THREE.Vector2(0.036, 0.020),
      new THREE.Vector2(0.036, 0.036),
      new THREE.Vector2(0.027, 0.042),
      new THREE.Vector2(0.027, 0.088),
      new THREE.Vector2(0.016, 0.114),
      new THREE.Vector2(0.008, 0.120),
      new THREE.Vector2(0.000, 0.120)
    ];
    return new THREE.LatheGeometry(pts, 14);
  }

  function buildTopNozzle() {
    var g = new THREE.Group();
    var plateW = 1.38;
    var plateH = Y_TOP_PLATE_TOP - Y_TOP_PLATE_BOT; // 0.060
    var plateYMid = (Y_TOP_PLATE_BOT + Y_TOP_PLATE_TOP) * 0.5;

    // 1) Lower perforated adapter flow plate (24 coolant flow holes + 9 guide-tube bores)
    var holes = [];
    for (var i = -3; i <= 3; i++) {
      for (var j = -3; j <= 3; j++) {
        if (isGuideSlot(i, j)) {
          holes.push([i * PITCH, j * PITCH, 0.046]);
        } else {
          var isOdd = ((Math.abs(i) + Math.abs(j)) % 2 === 1);
          var isCorner = (Math.abs(i) === 3 && Math.abs(j) === 3);
          if (isOdd || isCorner) {
            holes.push([i * PITCH, j * PITCH, 0.046]);
          }
        }
      }
    }
    var adapterGeom = makePerforatedPlateGeom(plateW, plateW, plateH, 0.055, holes, 5);
    addMesh(g, adapterGeom, mat.nozzleBody, 0, plateYMid, 0);

    // 2) 9 machined guide-tube locking sleeves & hex lock-nuts on top of adapter plate
    var lockSleeveGeom = makeHollowCollarGeom(0.048, 0.064, 0.052, 12, 0.002);
    var lockNutGeom = makeHollowCollarGeom(0.050, 0.070, 0.022, 6, 0.001);
    for (var k = 0; k < GUIDE_SLOTS.length; k++) {
      var lx = GUIDE_SLOTS[k][0] * PITCH;
      var lz = GUIDE_SLOTS[k][1] * PITCH;
      addMesh(g, lockSleeveGeom, mat.machined, lx, Y_TOP_PLATE_TOP + 0.026, lz);
      addMesh(g, lockNutGeom, mat.boltBright, lx, Y_TOP_PLATE_TOP + 0.015, lz);
    }

    // 3) Structural perimeter handling enclosure (y in [+1.425, +1.700])
    var wallH = Y_TOP_FRAME_TOP - Y_TOP_PLATE_TOP; // 0.275
    var wallYMid = (Y_TOP_PLATE_TOP + Y_TOP_FRAME_TOP) * 0.5;
    var rimH = 0.064;
    var rimYMid = Y_TOP_FRAME_TOP - rimH * 0.5;
    var colOff = 0.595;

    for (var side = 0; side < 4; side++) {
      var gs = new THREE.Group();
      gs.rotation.y = side * Math.PI * 0.5;

      // Corner structural vertical column
      addChamferBox(gs, 0.19, wallH - rimH, 0.19, 0.022, mat.nozzleDark, colOff, Y_TOP_PLATE_TOP + (wallH - rimH) * 0.5, colOff);

      // Upper perimeter heavy rim beam
      addBox(gs, 1.24, rimH, 0.16, mat.nozzleBody, 0, rimYMid, 0.61);

      // Chamfered corner cap pad on upper rim
      addChamferPlateY(gs, 0.19, rimH, 0.19, 0.032, mat.nozzleBody, 0.595, rimYMid, 0.595);

      // Side enclosure mullions leaving twin coolant bypass windows per side
      addBox(gs, 0.09, wallH - rimH, 0.09, mat.nozzleBody, 0, Y_TOP_PLATE_TOP + (wallH - rimH) * 0.5, 0.645);
      addBox(gs, 1.04, 0.032, 0.095, mat.frameLight, 0, Y_TOP_PLATE_TOP + 0.016, 0.642);
      addBox(gs, 1.04, 0.028, 0.095, mat.frameLight, 0, Y_TOP_FRAME_TOP - rimH - 0.014, 0.642);

      // Internal beveled crane-grapple engagement ledge inside top window
      addBox(gs, 0.68, 0.026, 0.056, mat.machined, 0, Y_TOP_FRAME_TOP - 0.024, 0.525);

      // Outer structural horizontal stiffening rib along side skirt
      addBox(gs, 0.96, 0.018, 0.022, mat.machined, 0, wallYMid + 0.062, 0.696);

      // 2 perimeter socket-head cap screws anchoring upper frame on each side
      addSocketScrew(gs, 0.018, 0.018, mat.boltBright, -0.26, Y_TOP_FRAME_TOP, 0.655);
      addSocketScrew(gs, 0.018, 0.018, mat.boltBright, 0.16, Y_TOP_FRAME_TOP, 0.655);

      g.add(gs);
    }

    // 4) 4 Multi-leaf hold-down spring packs in 4-fold pinwheel symmetry (y in [+1.700, +1.820])
    var leafGeom0 = makeLeafSpringGeom(0.56, 0.013, 0.088, 0.044);
    var leafGeom1 = makeLeafSpringGeom(0.72, 0.013, 0.088, 0.058);
    var leafGeom2 = makeLeafSpringGeom(0.88, 0.013, 0.088, 0.072);

    for (var sp = 0; sp < 4; sp++) {
      var gPack = new THREE.Group();
      gPack.rotation.y = sp * Math.PI * 0.5;

      var zSpring = 0.612;
      var xHeel = -0.43;

      // Thin beige anti-fretting wear shim pad beneath clamped spring heel
      addBox(gPack, 0.16, 0.007, 0.104, mat.insulator, xHeel, Y_TOP_FRAME_TOP + 0.0035, zSpring);

      // 3 graduated arched cantilever spring leaves stacked cleanly at clamped root
      addMesh(gPack, leafGeom0, mat.springLeaf, xHeel - 0.01, Y_TOP_FRAME_TOP + 0.008, zSpring);
      addMesh(gPack, leafGeom1, mat.frameLight, xHeel - 0.01, Y_TOP_FRAME_TOP + 0.023, zSpring);
      addMesh(gPack, leafGeom2, mat.springLeaf, xHeel - 0.01, Y_TOP_FRAME_TOP + 0.038, zSpring);

      // Heavy machined clamp block straddling the stacked leaf roots
      addChamferBox(gPack, 0.16, 0.026, 0.114, 0.010, mat.nozzleDark, xHeel, Y_TOP_FRAME_TOP + 0.064, zSpring);

      // 2 heavy hex hold-down clamp bolts securing leaf-spring heel to top frame
      addHexBolt(gPack, 0.011, 0.054, false, mat.boltBright, xHeel - 0.042, Y_TOP_FRAME_TOP + 0.058, zSpring);
      addHexBolt(gPack, 0.011, 0.054, false, mat.boltBright, xHeel + 0.042, Y_TOP_FRAME_TOP + 0.058, zSpring);

      // Machined upper-core-plate bearing shoe at free tip of top leaf
      addChamferBox(gPack, 0.072, 0.014, 0.094, 0.006, mat.machined, xHeel + 0.835, Y_TOP_FRAME_TOP + 0.114, zSpring, 0, 0, 0.11);

      // Lateral guide retention fork straddling the free end of the spring pack
      var xFork = xHeel + 0.72;
      addBox(gPack, 0.044, 0.096, 0.012, mat.nozzleDark, xFork, Y_TOP_FRAME_TOP + 0.048, zSpring - 0.058);
      addBox(gPack, 0.044, 0.096, 0.012, mat.nozzleDark, xFork, Y_TOP_FRAME_TOP + 0.048, zSpring + 0.058);
      addBox(gPack, 0.044, 0.012, 0.128, mat.machined, xFork, Y_TOP_FRAME_TOP + 0.006, zSpring);

      g.add(gPack);
    }

    // 5) 2 Diagonal corner alignment pins (one machined gray, ONE vermilion accent on front-right)
    var pinGeom = makeAlignmentPinGeom();
    var pinSeatGeom = makeHollowCollarGeom(0.044, 0.056, 0.014, 12, 0.002);

    // Back-left corner (-0.615, +1.700, -0.615): standard machined gray alignment pin
    addMesh(g, pinSeatGeom, mat.nozzleDark, -0.615, Y_TOP_FRAME_TOP + 0.007, -0.615);
    addMesh(g, pinGeom, mat.machined, -0.615, Y_TOP_FRAME_TOP, -0.615);

    // Front-right corner (+0.615, +1.700, +0.615): THE SINGLE VERMILION ALIGNMENT PIN
    addMesh(g, pinSeatGeom, mat.nozzleDark, 0.615, Y_TOP_FRAME_TOP + 0.007, 0.615);
    addMesh(g, pinGeom, mat.vermilion, 0.615, Y_TOP_FRAME_TOP, 0.615);

    parts.push({ id: 'topnozzle', obj: g, ex: [EX_CORE[0], 1.04, EX_CORE[2]] });
  }

  // 12. PART 8: BOTTOM NOZZLE, ANTI-DEBRIS FILTER PLATE & 4 LEGS (id = 'bottomnozzle')
  function buildBottomNozzle() {
    // 12a. Perforated Anti-Debris Filter Plate (y in [-1.390, -1.345])
    var gFilter = new THREE.Group();
    var filterW = 1.36;
    var filterH = Y_FILTER_TOP - Y_FILTER_BOT; // 0.045
    var filterYMid = (Y_FILTER_BOT + Y_FILTER_TOP) * 0.5;

    // 49 holes in 7x7 lattice: 40 debris-filter coolant holes + 9 guide-tube lock-bolt bores
    var fHoles = [];
    for (var i = -3; i <= 3; i++) {
      for (var j = -3; j <= 3; j++) {
        var rHole = isGuideSlot(i, j) ? 0.025 : 0.038;
        fHoles.push([i * PITCH, j * PITCH, rHole]);
      }
    }
    var filterPlateGeom = makePerforatedPlateGeom(filterW, filterW, filterH, 0.052, fHoles, 5);
    addMesh(gFilter, filterPlateGeom, mat.frameLight, 0, filterYMid, 0);

    // 9 upper guide-tube reception washer collars & 9 underside thimble lock bolts
    var seatWashGeom = makeHollowCollarGeom(0.026, 0.056, 0.004, 10, 0.0005);
    var botBoltHexGeom = new THREE.CylinderGeometry(0.032, 0.032, 0.018, 6);
    var botBoltWashGeom = new THREE.CylinderGeometry(0.040, 0.040, 0.005, 10);
    for (var k = 0; k < GUIDE_SLOTS.length; k++) {
      var bx = GUIDE_SLOTS[k][0] * PITCH;
      var bz = GUIDE_SLOTS[k][1] * PITCH;
      addMesh(gFilter, seatWashGeom, mat.machined, bx, Y_FILTER_TOP + 0.002, bz);
      addMesh(gFilter, botBoltWashGeom, mat.machined, bx, Y_FILTER_BOT - 0.0025, bz);
      addMesh(gFilter, botBoltHexGeom, mat.boltBright, bx, Y_FILTER_BOT - 0.014, bz);
    }

    // Perimeter beveled stiffening frame strips, thin beige gasket, & 8 retention screws
    for (var side = 0; side < 4; side++) {
      var gf = new THREE.Group();
      gf.rotation.y = side * Math.PI * 0.5;

      // Perimeter stiffening edge lip
      addBox(gf, 1.24, 0.012, 0.048, mat.machined, 0, Y_FILTER_TOP - 0.004, 0.654);
      // Thin beige sealing/wear gasket strip on underside of filter plate rim
      addBox(gf, 1.22, 0.003, 0.042, mat.insulator, 0, Y_FILTER_BOT - 0.0015, 0.654);
      // 2 perimeter socket cap screws per edge fastening debris plate to lower housing
      addSocketScrew(gf, 0.016, 0.012, mat.boltBright, -0.34, Y_FILTER_TOP, 0.652);
      addSocketScrew(gf, 0.016, 0.012, mat.boltBright, 0.34, Y_FILTER_TOP, 0.652);

      gFilter.add(gf);
    }

    parts.push({ id: 'bottomnozzle', obj: gFilter, ex: [EX_CORE[0], -0.74, EX_CORE[2]] });

    // 12b. Lower Nozzle Box Frame, Internal Flow Ribs & 4 Support Legs (y in [-1.820, -1.394])
    var gBody = new THREE.Group();
    var boxTop = Y_BOT_FRAME_TOP; // -1.394
    var boxBot = -1.524;
    var boxH = boxTop - boxBot; // 0.130
    var boxYMid = (boxTop + boxBot) * 0.5;

    // Internal structural flow-straightener cross-ribs inside coolant plenum (y in [-1.514, -1.428])
    var ribOffsets = [-0.31, 0.0, 0.31];
    for (var r = 0; r < ribOffsets.length; r++) {
      var ro = ribOffsets[r];
      addBox(gBody, 1.15, 0.084, 0.024, mat.nozzleDark, 0, -1.472, ro);
      addBox(gBody, 0.024, 0.080, 1.15, mat.nozzleDark, ro, -1.472, 0);
      // Streamlined chamfered bottom leading edge on each plenum rib
      addBox(gBody, 1.12, 0.012, 0.014, mat.machined, 0, -1.516, ro);
      addBox(gBody, 0.014, 0.012, 1.12, mat.machined, ro, -1.516, 0);
    }

    // 4-fold perimeter walls, arched side intake skirts & 4 heavy gusseted support legs
    var footBushingGeom = makeHollowCollarGeom(0.028, 0.056, 0.028, 12, 0.002);
    var footWearRingGeom = makeHollowCollarGeom(0.032, 0.052, 0.005, 12, 0);

    for (var s = 0; s < 4; s++) {
      var gb = new THREE.Group();
      gb.rotation.y = s * Math.PI * 0.5;

      // Heavy perimeter housing side wall
      addBox(gb, 1.26, boxH, 0.125, mat.nozzleBody, 0, boxYMid, 0.632);
      // Inner seating ledge supporting the debris filter plate
      addBox(gb, 1.16, 0.026, 0.048, mat.machined, 0, boxTop - 0.013, 0.556);
      // Outer machined horizontal reinforcement band & side stiffener ribs
      addBox(gb, 1.06, 0.024, 0.018, mat.frameLight, 0, boxYMid + 0.018, 0.698);
      addBox(gb, 0.036, boxH - 0.020, 0.020, mat.nozzleDark, -0.26, boxYMid, 0.696);
      addBox(gb, 0.036, boxH - 0.020, 0.020, mat.nozzleDark, 0.26, boxYMid, 0.696);

      // Arched coolant intake skirt lintel bridging between adjacent corner legs
      addBox(gb, 0.86, 0.056, 0.095, mat.nozzleDark, 0, boxBot - 0.028, 0.635);
      // Angled corner haunches forming clean octagonal side coolant inlet arch
      addBox(gb, 0.11, 0.088, 0.088, mat.nozzleBody, -0.41, boxBot - 0.058, 0.635, 0, 0, -0.58);
      addBox(gb, 0.11, 0.088, 0.088, mat.nozzleBody, 0.41, boxBot - 0.058, 0.635, 0, 0, 0.58);

      // Corner Support Leg at (+0.555, +0.555)
      var legX = 0.555;
      var legZ = 0.555;
      // Upper leg shoulder joining housing corner
      addChamferPlateY(gb, 0.25, boxH, 0.25, 0.038, mat.nozzleDark, legX + 0.015, boxYMid, legZ + 0.015);
      // Main chamfered vertical leg column (y in [-1.776, -1.524])
      addChamferPlateY(gb, 0.215, 0.252, 0.215, 0.036, mat.nozzleBody, legX, -1.650, legZ);
      // Outer & inner structural gusset ribs stiffening the leg column
      addBox(gb, 0.026, 0.220, 0.056, mat.frameLight, legX, -1.648, legZ + 0.115);
      addBox(gb, 0.056, 0.220, 0.026, mat.frameLight, legX + 0.115, -1.648, legZ);
      // Wide chamfered bearing foot pad resting on lower core support plate (y in [-1.820, -1.776])
      addChamferPlateY(gb, 0.268, 0.044, 0.268, 0.044, mat.nozzleDark, legX, -1.798, legZ);
      // Machined bottom bearing shoe ring & 2 foot flange bolts
      addChamferPlateY(gb, 0.236, 0.010, 0.236, 0.038, mat.machined, legX, Y_BOT_NOZ_BOT + 0.005, legZ);
      addSocketScrew(gb, 0.014, 0.012, mat.boltBright, legX + 0.082, -1.776, legZ - 0.068);
      addSocketScrew(gb, 0.014, 0.012, mat.boltBright, legX - 0.068, -1.776, legZ + 0.082);

      // Core-support alignment pin socket bushing on two diagonally opposite legs (s = 0 and s = 2)
      if (s === 0 || s === 2) {
        addMesh(gb, footBushingGeom, mat.machined, legX, -1.804, legZ);
        addMesh(gb, footWearRingGeom, mat.insulator, legX, Y_BOT_NOZ_BOT + 0.0025, legZ);
      }

      gBody.add(gb);
    }

    parts.push({ id: 'bottomnozzle', obj: gBody, ex: [EX_CORE[0], -1.06, EX_CORE[2]] });
  }

  // 13. ASSEMBLE ALL PARTS
  buildFuelRods();
  buildCutawayCladding();
  buildFuelPellets();
  buildPlenumSpring();
  buildSpacerGrids();
  buildGuideTubes();
  buildTopNozzle();
  buildBottomNozzle();

  return parts;
};
