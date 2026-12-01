window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.hv_igbt = function (THREE) {
  var parts = [];

  // 1. Strict material palette (metallic grays, copper, beige insulator, single vermilion)
  var mat = {
    grayDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.72, roughness: 0.42 }),
    siliconDiode: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.68, roughness: 0.32 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.80, roughness: 0.36 }),
    moly: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.84, roughness: 0.28 }),
    molyBoss: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.86, roughness: 0.24 }),
    springDark: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.82, roughness: 0.30 }),
    springLight: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.85, roughness: 0.24 }),
    metalFlange: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.28 }),
    metalBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    copperMatte: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.82, roughness: 0.38 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.06, roughness: 0.32 }),
    ceramicCut: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.04, roughness: 0.56 }),
    framePoly: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.10, roughness: 0.46 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.24, roughness: 0.38 })
  };

  // 2. Custom smooth spline curve for internal gate flex lead
  class GateLeadCurve extends THREE.Curve {
    constructor(points) {
      super();
      this.spline = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.4);
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      return this.spline.getPoint(t, target);
    }
  }

  // 3. Geometry & mechanical hardware helpers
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

  function addCyl(parent, rTop, rBot, h, segs, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.CylinderGeometry(rTop, rBot, h, segs), material, x, y, z, rx, ry, rz);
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

  function makeExtrude(shape, depth, bevel, bevelSize, curveSegs) {
    var b = bevel ? (bevelSize || 0.002) : 0;
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 12
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function makeChamferRectShape(w, d, ch) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var c = Math.min(ch, hw * 0.42, hd * 0.42);
    return makePolyShape([
      [-hw + c, -hd], [hw - c, -hd], [hw, -hd + c], [hw, hd - c],
      [hw - c, hd], [-hw + c, hd], [-hw, hd - c], [-hw, -hd + c]
    ]);
  }

  // Octagonal-chamfered square with deep corner gate-pin relief cutout at (+X, +Y)
  function makeGateNotchedRectShape(w, d, ch, notch) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var c = Math.min(ch, hw * 0.4, hd * 0.4);
    var n = Math.min(notch, hw * 0.85, hd * 0.85);
    return makePolyShape([
      [-hw + c, -hd], [hw - c, -hd], [hw, -hd + c], [hw, hd - n],
      [hw - n, hd], [-hw + c, hd], [-hw, hd - c], [-hw, -hd + c]
    ]);
  }

  function makeHorizPlateGeom(shape, thick, bevel, bevelSize) {
    var g = makeExtrude(shape, thick, bevel, bevelSize, 6);
    g.rotateX(Math.PI * 0.5);
    return g;
  }

  function makeRingGeom(rOut, rIn, thick, curveSegs, bevel, bevelSize) {
    var shape = new THREE.Shape();
    shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    if (rIn > 0.001) {
      var hole = new THREE.Path();
      hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    var g = makeExtrude(shape, thick, bevel, bevelSize, curveSegs || 24);
    g.rotateX(Math.PI * 0.5);
    return g;
  }

  function makeLatheVectors(pts, closeLoop) {
    var arr = [];
    for (var i = 0; i < pts.length; i++) {
      arr.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    }
    if (closeLoop && pts.length > 2) {
      arr.push(new THREE.Vector2(pts[0][0], pts[0][1]));
    }
    return arr;
  }

  // Planar end cap closing a partial LatheGeometry cut at angle phi
  function addLatheCap(parent, pts, phi, isEnd, material) {
    var list = isEnd ? pts.slice().reverse() : pts;
    var geom = new THREE.ShapeGeometry(makePolyShape(list));
    var m = new THREE.Mesh(geom, material);
    m.rotation.y = phi - Math.PI * 0.5;
    parent.add(m);
    return m;
  }

  // Add closed partial lathe wall + both radial cut end caps
  function addCutawayLathe(parent, pts, segs, phiStart, phiLen, wallMat, capMat) {
    var lGeom = new THREE.LatheGeometry(makeLatheVectors(pts, true), segs, phiStart, phiLen);
    addMesh(parent, lGeom, wallMat, 0, 0, 0);
    var cm = capMat || wallMat;
    addLatheCap(parent, pts, phiStart, false, cm);
    addLatheCap(parent, pts, phiStart + phiLen, true, cm);
  }

  // Reusable small hex fastener + washer oriented along Y
  function addHexScrew(parent, r, len, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var m = material || mat.metalBright;
    addCyl(g, r, r, len, 8, m, 0, 0, 0);
    addCyl(g, r * 2.15, r * 2.15, r * 0.42, 10, mat.molyBoss, 0, len * 0.5 + r * 0.21, 0);
    addCyl(g, r * 1.85, r * 1.85, r * 1.15, 6, m, 0, len * 0.5 + r * 0.96, 0);
    parent.add(g);
    return g;
  }

  // Recessed steel alignment socket / bushing seated along Y
  function addLocatingSocket(parent, rOut, rIn, depth, x, y, z, flipY) {
    var dir = flipY ? -1 : 1;
    var g = new THREE.Group();
    g.position.set(x, y, z);
    var ring = makeRingGeom(rOut, rIn, depth, 14, true, 0.002);
    addMesh(g, ring, mat.metalFlange, 0, -dir * depth * 0.5, 0);
    addCyl(g, rIn * 0.96, rIn * 0.96, depth * 0.35, 12, mat.grayDark, 0, -dir * (depth * 0.82), 0);
    parent.add(g);
    return g;
  }

  // 4. Shared dimensional layout & 21-cell mixed chip array (14 IGBT + 7 Diode)
  var CELL_PITCH = 0.36;
  var GATE_PHI = Math.PI * 0.58;
  var GATE_RY = GATE_PHI - Math.PI * 0.5;
  var GATE_WIN_PHI0 = Math.PI * 0.54;
  var GATE_WIN_PHI1 = Math.PI * 0.62;
  var CELLS = [];

  for (var iz = -2; iz <= 2; iz++) {
    for (var ix = -2; ix <= 2; ix++) {
      if (Math.abs(ix) === 2 && Math.abs(iz) === 2) continue;
      var isDiode = (ix === 0 && iz === 0) ||
        (Math.abs(ix) === 1 && Math.abs(iz) === 1) ||
        (ix === 0 && Math.abs(iz) === 2);
      CELLS.push({
        ix: ix,
        iz: iz,
        x: ix * CELL_PITCH,
        z: iz * CELL_PITCH,
        diode: isDiode
      });
    }
  }

  // =========================================================================
  // 5. PART 1: UPPER & LOWER COPPER ELECTRODES (id = 'electrode')
  //    Thick machined collector & emitter pole discs with mesas & locating bores
  // =========================================================================
  function buildElectrodeGroups() {
    // --- A. Lower Copper Electrode (Collector, y in [-0.620, -0.330]) ---
    var gLow = new THREE.Group();
    var lowProfile = [
      [0.000, -0.550],
      [0.145, -0.550],
      [0.145, -0.606],
      [0.162, -0.620],
      [0.505, -0.620],
      [0.512, -0.610],
      [0.532, -0.610],
      [0.539, -0.620],
      [0.865, -0.620],
      [0.872, -0.610],
      [0.892, -0.610],
      [0.899, -0.620],
      [1.115, -0.620],
      [1.155, -0.592],
      [1.155, -0.512],
      [1.412, -0.512],
      [1.440, -0.492],
      [1.440, -0.456],
      [1.416, -0.448],
      [1.416, -0.432],
      [1.440, -0.424],
      [1.440, -0.394],
      [1.424, -0.380],
      [1.205, -0.380],
      [1.182, -0.368],
      [1.162, -0.338],
      [1.148, -0.330],
      [1.045, -0.330],
      [1.038, -0.336],
      [1.022, -0.336],
      [1.015, -0.330],
      [0.000, -0.330]
    ];
    addMesh(gLow, new THREE.LatheGeometry(makeLatheVectors(lowProfile, false), 28), mat.copper, 0, 0, 0);

    // Hardened steel center alignment bore sleeve & chamfer collar on bottom mesa
    addMesh(gLow, makeRingGeom(0.144, 0.118, 0.064, 16, true, 0.002), mat.metalFlange, 0, -0.584, 0);
    addMesh(gLow, makeRingGeom(0.168, 0.144, 0.008, 16, false, 0), mat.metalBright, 0, -0.617, 0);
    addCyl(gLow, 0.116, 0.116, 0.010, 14, mat.grayDark, 0, -0.556, 0);

    // Two secondary polarity/index locating sockets on bottom mesa
    addLocatingSocket(gLow, 0.056, 0.032, 0.026, 0.70, -0.620, 0, true);
    addLocatingSocket(gLow, 0.056, 0.032, 0.026, -0.70, -0.620, 0, true);

    // 8 peripheral clamp-indexing pockets & radial gusset lugs around flange shoulder
    for (var i = 0; i < 8; i++) {
      var a = i * (Math.PI * 0.25) + Math.PI * 0.125;
      var ca = Math.cos(a);
      var sa = Math.sin(a);
      addLocatingSocket(gLow, 0.044, 0.024, 0.022, ca * 1.31, -0.512, sa * 1.31, true);
      // Outer radial grip rib on flange rim
      var rib = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.072, 0.034), mat.copperMatte);
      rib.position.set(ca * 1.422, -0.442, sa * 1.422);
      rib.rotation.y = -a;
      gLow.add(rib);
    }

    // 4 radial thermocouple / clamp-gauge hex plugs around outer lower rim
    for (var p = 0; p < 4; p++) {
      var pa = p * Math.PI * 0.5;
      addHexScrew(gLow, 0.015, 0.030, mat.metalBright,
        Math.cos(pa) * 1.438, -0.440, Math.sin(pa) * 1.438, 0, 0, -Math.PI * 0.5);
      // Rotate radially around Y by wrapping in pivot
    }
    // Replace above with clean radial alignment plugs using pivot groups
    gLow.children.splice(gLow.children.length - 4, 4);
    for (var p2 = 0; p2 < 4; p2++) {
      var pg = new THREE.Group();
      pg.rotation.y = p2 * Math.PI * 0.5;
      addCyl(pg, 0.024, 0.024, 0.018, 10, mat.steelDark, 1.436, -0.440, 0, 0, 0, -Math.PI * 0.5);
      addCyl(pg, 0.018, 0.018, 0.022, 6, mat.metalBright, 1.450, -0.440, 0, 0, 0, -Math.PI * 0.5);
      gLow.add(pg);
    }

    // 4 precision outer-step indexing keys on lower collector rim (R = 1.21, outside subunit)
    for (var k = 0; k < 4; k++) {
      var ka = k * Math.PI * 0.5 + Math.PI * 0.25;
      var kg = new THREE.Group();
      kg.rotation.y = ka;
      addBox(kg, 0.044, 0.036, 0.056, mat.copperMatte, 1.198, -0.362, 0);
      addCyl(kg, 0.012, 0.012, 0.018, 8, mat.metalBright, 1.202, -0.340, 0);
      gLow.add(kg);
    }

    // Precision machined surface grid relief pads on upper Collector face (y = -0.330)
    var padLowGeom = makeHorizPlateGeom(makeChamferRectShape(0.292, 0.292, 0.026), 0.003, false, 0);
    for (var ci = 0; ci < CELLS.length; ci++) {
      addMesh(gLow, padLowGeom, mat.copperMatte, CELLS[ci].x, -0.330, CELLS[ci].z);
    }

    parts.push({ id: 'electrode', obj: gLow, ex: [0, -2.02, 0] });

    // --- B. Upper Copper Electrode (Emitter, y in [+0.300, +0.620]) ---
    var gTop = new THREE.Group();
    var topProfile = [
      [0.000, 0.300],
      [1.015, 0.300],
      [1.022, 0.306],
      [1.038, 0.306],
      [1.045, 0.300],
      [1.142, 0.300],
      [1.158, 0.310],
      [1.178, 0.342],
      [1.205, 0.350],
      [1.424, 0.350],
      [1.440, 0.364],
      [1.440, 0.398],
      [1.416, 0.406],
      [1.416, 0.422],
      [1.440, 0.430],
      [1.440, 0.472],
      [1.412, 0.492],
      [1.155, 0.492],
      [1.155, 0.592],
      [1.115, 0.620],
      [0.899, 0.620],
      [0.892, 0.610],
      [0.872, 0.610],
      [0.865, 0.620],
      [0.539, 0.620],
      [0.532, 0.610],
      [0.512, 0.610],
      [0.505, 0.620],
      [0.162, 0.620],
      [0.145, 0.606],
      [0.145, 0.550],
      [0.000, 0.550]
    ];
    addMesh(gTop, new THREE.LatheGeometry(makeLatheVectors(topProfile, false), 28), mat.copper, 0, 0, 0);

    // Center alignment hole steel bushing & recessed bottom plate on top Emitter mesa
    addMesh(gTop, makeRingGeom(0.144, 0.118, 0.064, 16, true, 0.002), mat.metalFlange, 0, 0.584, 0);
    addMesh(gTop, makeRingGeom(0.168, 0.144, 0.008, 16, false, 0), mat.metalBright, 0, 0.617, 0);
    addCyl(gTop, 0.116, 0.116, 0.010, 14, mat.grayDark, 0, 0.556, 0);

    // Three asymmetric Emitter keying/alignment sockets on top mesa (visually distinct from collector)
    var topKeys = [[0.70, 0], [-0.35, 0.606], [-0.35, -0.606]];
    for (var tk = 0; tk < topKeys.length; tk++) {
      addLocatingSocket(gTop, 0.054, 0.030, 0.026, topKeys[tk][0], 0.620, topKeys[tk][1], false);
    }

    // Outer flange clamp lugs, sockets & machined radial ribs
    for (var j = 0; j < 8; j++) {
      var ja = j * (Math.PI * 0.25) + Math.PI * 0.125;
      var jc = Math.cos(ja);
      var js = Math.sin(ja);
      addLocatingSocket(gTop, 0.044, 0.024, 0.022, jc * 1.31, 0.492, js * 1.31, false);
      var tRib = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.072, 0.034), mat.copperMatte);
      tRib.position.set(jc * 1.422, 0.418, js * 1.422);
      tRib.rotation.y = -ja;
      gTop.add(tRib);
    }

    // 4 radial clamp-alignment stud bosses on outer upper flange rim
    for (var q = 0; q < 4; q++) {
      var qg = new THREE.Group();
      qg.rotation.y = q * Math.PI * 0.5;
      addCyl(qg, 0.026, 0.026, 0.018, 10, mat.steelDark, 1.436, 0.414, 0, 0, 0, -Math.PI * 0.5);
      addCyl(qg, 0.018, 0.018, 0.022, 6, mat.metalBright, 1.450, 0.414, 0, 0, 0, -Math.PI * 0.5);
      gTop.add(qg);
    }

    // Underside of Upper Electrode: 21 machined circular spring-contact lands + radial ribs
    var topPadGeom = new THREE.CylinderGeometry(0.094, 0.102, 0.005, 12);
    var topRingGeom = makeRingGeom(0.078, 0.052, 0.003, 12, false, 0);
    for (var u = 0; u < CELLS.length; u++) {
      addMesh(gTop, topPadGeom, mat.copperMatte, CELLS[u].x, 0.300, CELLS[u].z);
      addMesh(gTop, topRingGeom, mat.molyBoss, CELLS[u].x, 0.299, CELLS[u].z);
    }

    // Subtle radial current-distribution spokes on upper flange shoulder
    for (var sp = 0; sp < 4; sp++) {
      var sg = new THREE.Group();
      sg.rotation.y = sp * Math.PI * 0.5;
      addBox(sg, 0.22, 0.016, 0.064, mat.copperMatte, 1.28, 0.494, 0);
      addHexScrew(sg, 0.012, 0.020, mat.metalBright, 1.32, 0.500, 0);
      gTop.add(sg);
    }

    parts.push({ id: 'electrode', obj: gTop, ex: [0, 1.97, 0] });
  }

  // =========================================================================
  // 6. PART 2: MOLYBDENUM PLATES (id = 'moly')
  //    Matched lower & upper CTE buffer plates for all 21 chips
  // =========================================================================
  function buildMolyGroups() {
    // --- A. Lower Molybdenum Plates (y in [-0.328, -0.294]) ---
    var gLow = new THREE.Group();
    var igbtLowGeom = makeHorizPlateGeom(makeChamferRectShape(0.282, 0.282, 0.026), 0.024, true, 0.002);
    var diodeLowGeom = makeHorizPlateGeom(makeChamferRectShape(0.248, 0.226, 0.022), 0.024, true, 0.002);
    var igbtMesaGeom = makeHorizPlateGeom(makeChamferRectShape(0.260, 0.260, 0.018), 0.006, false, 0);
    var diodeMesaGeom = makeHorizPlateGeom(makeChamferRectShape(0.226, 0.204, 0.016), 0.006, false, 0);

    for (var i = 0; i < CELLS.length; i++) {
      var c = CELLS[i];
      if (c.diode) {
        addMesh(gLow, diodeLowGeom, mat.moly, c.x, -0.314, c.z);
        addMesh(gLow, diodeMesaGeom, mat.molyBoss, c.x, -0.297, c.z);
        addBox(gLow, 0.036, 0.004, 0.010, mat.steelDark, c.x, -0.300, c.z - 0.104);
      } else {
        addMesh(gLow, igbtLowGeom, mat.moly, c.x, -0.314, c.z);
        addMesh(gLow, igbtMesaGeom, mat.molyBoss, c.x, -0.297, c.z);
        addBox(gLow, 0.042, 0.004, 0.010, mat.steelDark, c.x, -0.300, c.z - 0.132);
      }
    }
    parts.push({ id: 'moly', obj: gLow, ex: [0, -1.44, 0] });

    // --- B. Upper Molybdenum Plates (y in [-0.260, -0.222]) ---
    var gTop = new THREE.Group();
    // IGBT upper moly has deep corner cutout at (+X, +Z) clearing gate pin at (+0.104, +0.104)
    var igbtTopGeom = makeHorizPlateGeom(makeGateNotchedRectShape(0.268, 0.268, 0.024, 0.118), 0.026, true, 0.002);
    var diodeTopGeom = makeHorizPlateGeom(makeChamferRectShape(0.234, 0.212, 0.022), 0.026, true, 0.002);
    var seatOuterGeom = new THREE.CylinderGeometry(0.094, 0.102, 0.007, 12);
    var seatInnerGeom = makeRingGeom(0.056, 0.036, 0.004, 12, false, 0);

    for (var j = 0; j < CELLS.length; j++) {
      var cj = CELLS[j];
      addMesh(gTop, cj.diode ? diodeTopGeom : igbtTopGeom, mat.moly, cj.x, -0.245, cj.z);
      addMesh(gTop, seatOuterGeom, mat.molyBoss, cj.x, -0.226, cj.z);
      addMesh(gTop, seatInnerGeom, mat.metalBright, cj.x, -0.222, cj.z);
      // Subtle bevel edge markers on sides of upper moly
      var hw = cj.diode ? 0.108 : 0.125;
      addBox(gTop, 0.008, 0.012, 0.052, mat.steelDark, cj.x - hw, -0.245, cj.z);
    }
    parts.push({ id: 'moly', obj: gTop, ex: [0, 0.28, 0] });
  }

  // =========================================================================
  // 7. PART 3: CHIP SUBUNIT POSITIONING FRAME (id = 'subunit')
  //    Beige insulating carrier grid with 21 square windows & PCB standoffs
  // =========================================================================
  function buildSubunitGroup() {
    var g = new THREE.Group();
    var yBot = -0.328;
    var yTop = -0.140;
    var barH = yTop - yBot;
    var yMid = (yBot + yTop) * 0.5;
    var barW = 0.044;

    // 1) Internal intersecting grid partition bars (strictly along cell borders)
    var innerLines = [-0.54, -0.18, 0.18, 0.54];
    for (var i = 0; i < innerLines.length; i++) {
      var pos = innerLines[i];
      var span = Math.abs(pos) < 0.30 ? 2.13 : 1.844;
      // Z-running bar (at x = pos)
      addBox(g, barW, barH - 0.016, span, mat.framePoly, pos, yMid - 0.008, 0);
      addBox(g, barW * 0.68, 0.016, span - 0.016, mat.ceramicCut, pos, yTop - 0.008, 0);
      // X-running bar (at z = pos)
      addBox(g, span, barH - 0.016, barW, mat.framePoly, 0, yMid - 0.008, pos);
      addBox(g, span - 0.016, 0.016, barW * 0.68, mat.ceramicCut, 0, yTop - 0.008, pos);
    }

    // Outer perimeter grid bars bounding the 3 outer cells on all 4 cardinal sides
    var outerPos = [-0.90, 0.90];
    for (var oi = 0; oi < outerPos.length; oi++) {
      var op = outerPos[oi];
      addBox(g, barW, barH - 0.016, 1.124, mat.framePoly, op, yMid - 0.008, 0);
      addBox(g, barW * 0.68, 0.016, 1.108, mat.ceramicCut, op, yTop - 0.008, 0);
      addBox(g, 1.124, barH - 0.016, barW, mat.framePoly, 0, yMid - 0.008, op);
      addBox(g, 1.108, 0.016, barW * 0.68, mat.ceramicCut, 0, yTop - 0.008, op);
    }

    // 2) Pocket internal locating details: corner guide fillets & diode sizing ledges
    var filletGeom = new THREE.BoxGeometry(0.016, barH - 0.024, 0.016);
    var diodeRibXGeom = new THREE.BoxGeometry(0.014, 0.088, 0.142);
    var diodeRibZGeom = new THREE.BoxGeometry(0.156, 0.088, 0.018);

    for (var ci = 0; ci < CELLS.length; ci++) {
      var c = CELLS[ci];
      // 3 or 4 corner guide beads inside each pocket (leave (+X, +Z) open on IGBTs for gate pin)
      var corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (var k = 0; k < corners.length; k++) {
        var sx = corners[k][0];
        var sz = corners[k][1];
        if (!c.diode && sx > 0 && sz > 0) {
          // Curved/stepped insulated gate-pin guide collar at IGBT corner wall
          addBox(g, 0.012, 0.072, 0.012, mat.ceramicCut, c.x + 0.150, yTop - 0.044, c.z + 0.150);
          continue;
        }
        addMesh(g, filletGeom, mat.ceramicCut, c.x + sx * 0.149, yMid - 0.004, c.z + sz * 0.149, 0, Math.PI * 0.25, 0);
      }

      // Inner pocket keying ledges for the slightly smaller Diode chips & molys
      if (c.diode) {
        addMesh(g, diodeRibXGeom, mat.framePoly, c.x - 0.148, yBot + 0.046, c.z);
        addMesh(g, diodeRibXGeom, mat.framePoly, c.x + 0.148, yBot + 0.046, c.z);
        addMesh(g, diodeRibZGeom, mat.framePoly, c.x, yBot + 0.046, c.z - 0.146);
        addMesh(g, diodeRibZGeom, mat.framePoly, c.x, yBot + 0.046, c.z + 0.146);
      }
    }

    // 3) Outer circular carrier ring (R = 1.055 .. 1.190, cleanly inside housing R = 1.240)
    addMesh(g, makeRingGeom(1.190, 1.055, barH - 0.012, 28, true, 0.003), mat.framePoly, 0, yMid - 0.004, 0);
    // Raised outer containment lip along top of ring
    addMesh(g, makeRingGeom(1.190, 1.132, 0.022, 28, true, 0.002), mat.ceramicCut, 0, yTop - 0.005, 0);
    // Bottom seating collar rim
    addMesh(g, makeRingGeom(1.186, 1.062, 0.014, 28, false, 0), mat.ceramicCut, 0, yBot + 0.007, 0);

    // 4) Four solid corner bridge decks connecting missing corners to outer ring
    for (var sy = -1; sy <= 1; sy += 2) {
      for (var sx2 = -1; sx2 <= 1; sx2 += 2) {
        var deckPts = [
          [sx2 * 0.54, sy * 0.54],
          [sx2 * 0.90, sy * 0.54],
          [sx2 * 0.92, sy * 0.58],
          [sx2 * 0.80, sy * 0.78],
          [sx2 * 0.58, sy * 0.92],
          [sx2 * 0.54, sy * 0.90]
        ];
        if (sx2 * sy < 0) deckPts.reverse();
        var dGeom = makeHorizPlateGeom(makePolyShape(deckPts), barH - 0.024, false, 0);
        addMesh(g, dGeom, mat.framePoly, 0, yMid - 0.006, 0);

        // Recessed ventilation slot pocket on each corner deck
        var vx = sx2 * 0.66;
        var vz = sy * 0.66;
        addBox(g, 0.072, 0.012, 0.072, mat.ceramicCut, vx, yTop - 0.016, vz, 0, Math.PI * 0.25, 0);

        // Primary cylindrical Gate PCB standoff post at (±0.74, ±0.74), y in [-0.140, +0.028]
        var px = sx2 * 0.74;
        var pz = sy * 0.74;
        addCyl(g, 0.048, 0.056, 0.168, 12, mat.framePoly, px, -0.056, pz);
        addCyl(g, 0.062, 0.066, 0.022, 12, mat.ceramicCut, px, -0.130, pz);
        // Threaded metallic insert bushing on top of standoff
        addMesh(g, makeRingGeom(0.032, 0.016, 0.018, 12, false, 0), mat.metalBright, px, 0.019, pz);
      }
    }

    // 5) Four intermediate perimeter PCB support posts at cardinal axes (R = 1.095)
    var cardinals = [[1.095, 0], [-1.095, 0], [0, 1.095], [0, -1.095]];
    for (var m = 0; m < cardinals.length; m++) {
      var cx = cardinals[m][0];
      var cz = cardinals[m][1];
      addCyl(g, 0.036, 0.044, 0.166, 10, mat.framePoly, cx, -0.055, cz);
      addCyl(g, 0.024, 0.024, 0.010, 10, mat.molyBoss, cx, 0.023, cz);
    }

    // 6) 12 radial outer stiffening ribs & alignment tabs (R <= 1.216 < 1.240 housing bore)
    for (var r = 0; r < 12; r++) {
      var ra = r * (Math.PI / 6);
      var rg = new THREE.Group();
      rg.rotation.y = ra;
      addBox(rg, 0.028, barH - 0.026, 0.034, mat.ceramicCut, 1.198, yMid - 0.004, 0);
      if (r % 3 === 0) {
        addBox(rg, 0.038, 0.044, 0.056, mat.framePoly, 1.198, yBot + 0.028, 0);
      }
      g.add(rg);
    }

    parts.push({ id: 'subunit', obj: g, ex: [0, -1.00, 0] });
  }

  // =========================================================================
  // 8. PART 4: IGBT CHIP ARRAY (id = 'chip')
  //    14 square silicon IGBT dies with 4-quadrant emitter pads & gate bus
  // =========================================================================
  function buildChipGroup() {
    var g = new THREE.Group();
    // Shared silicon die sub-geometries (0.256 x 0.256, y in [-0.292, -0.264])
    var baseGeom = makeHorizPlateGeom(makeChamferRectShape(0.256, 0.256, 0.010), 0.016, false, 0);
    var botMetGeom = new THREE.BoxGeometry(0.240, 0.004, 0.240);
    var edgeStripH = new THREE.BoxGeometry(0.246, 0.006, 0.012);
    var edgeStripV = new THREE.BoxGeometry(0.012, 0.006, 0.224);
    var padFullGeom = makeHorizPlateGeom(makeChamferRectShape(0.092, 0.092, 0.008), 0.008, false, 0);
    var padTrimGeom = makeHorizPlateGeom(makeChamferRectShape(0.072, 0.072, 0.008), 0.008, false, 0);
    var runnerXGeom = new THREE.BoxGeometry(0.214, 0.005, 0.008);
    var runnerZGeom = new THREE.BoxGeometry(0.008, 0.005, 0.214);
    var gateCollarGeom = new THREE.BoxGeometry(0.044, 0.006, 0.044);
    var gatePadGeom = new THREE.BoxGeometry(0.032, 0.009, 0.032);

    for (var i = 0; i < CELLS.length; i++) {
      var c = CELLS[i];
      if (c.diode) continue;
      var cg = new THREE.Group();
      cg.position.set(c.x, -0.280, c.z);

      // Collector backside silver-gray metallization + dark silicon die substrate
      addMesh(cg, botMetGeom, mat.metalBright, 0, -0.010, 0);
      addMesh(cg, baseGeom, mat.grayDark, 0, 0, 0);

      // High-voltage beige polyimide perimeter termination passivation ring
      addMesh(cg, edgeStripH, mat.framePoly, 0, 0.009, -0.118);
      addMesh(cg, edgeStripH, mat.framePoly, 0, 0.009, 0.118);
      addMesh(cg, edgeStripV, mat.framePoly, -0.118, 0.009, 0);
      addMesh(cg, edgeStripV, mat.framePoly, 0.118, 0.009, 0);

      // 4-quadrant active emitter metallization islands (3 full + 1 trimmed at gate corner)
      addMesh(cg, padFullGeom, mat.metalBright, -0.056, 0.012, -0.056);
      addMesh(cg, padFullGeom, mat.metalBright, 0.056, 0.012, -0.056);
      addMesh(cg, padFullGeom, mat.metalBright, -0.056, 0.012, 0.056);
      addMesh(cg, padTrimGeom, mat.metalBright, 0.046, 0.012, 0.046);

      // Central gate distribution runner cross tracks
      addMesh(cg, runnerXGeom, mat.molyBoss, 0, 0.010, 0);
      addMesh(cg, runnerZGeom, mat.molyBoss, 0, 0.010, 0);

      // Corner gate contact bond pad at (+0.104, +0.104) aligning with gate pogo pin
      addMesh(cg, gateCollarGeom, mat.framePoly, 0.101, 0.010, 0.101);
      addMesh(cg, gatePadGeom, mat.copper, 0.104, 0.011, 0.104);

      g.add(cg);
    }

    parts.push({ id: 'chip', obj: g, ex: [0, -0.32, 0] });
  }

  // =========================================================================
  // 9. PART 5: FREEWHEELING DIODE CHIPS (id = 'diode')
  //    7 distinctly proportioned rectangular-square FRD dies with unified anode
  // =========================================================================
  function buildDiodeGroup() {
    var g = new THREE.Group();
    // Shared diode die sub-geometries (0.222 x 0.200, y in [-0.292, -0.262])
    var baseGeom = makeHorizPlateGeom(makeChamferRectShape(0.222, 0.200, 0.012), 0.018, false, 0);
    var botCathGeom = new THREE.BoxGeometry(0.208, 0.004, 0.186);
    var outerRimH = new THREE.BoxGeometry(0.212, 0.005, 0.012);
    var outerRimV = new THREE.BoxGeometry(0.012, 0.005, 0.172);
    var polyRimH = new THREE.BoxGeometry(0.186, 0.006, 0.010);
    var polyRimV = new THREE.BoxGeometry(0.010, 0.006, 0.148);
    var anodeGeom = makeHorizPlateGeom(makeChamferRectShape(0.156, 0.136, 0.022), 0.009, true, 0.0015);
    var innerLandGeom = makeHorizPlateGeom(makeChamferRectShape(0.112, 0.094, 0.014), 0.003, false, 0);

    for (var i = 0; i < CELLS.length; i++) {
      var c = CELLS[i];
      if (!c.diode) continue;
      var dg = new THREE.Group();
      dg.position.set(c.x, -0.279, c.z);

      // Cathode bottom metallization + silicon substrate
      addMesh(dg, botCathGeom, mat.metalBright, 0, -0.011, 0);
      addMesh(dg, baseGeom, mat.siliconDiode, 0, 0, 0);

      // Outer dark beveled guard ring + inner beige polyimide junction termination
      addMesh(dg, outerRimH, mat.grayDark, 0, 0.010, -0.092);
      addMesh(dg, outerRimH, mat.grayDark, 0, 0.010, 0.092);
      addMesh(dg, outerRimV, mat.grayDark, -0.102, 0.010, 0);
      addMesh(dg, outerRimV, mat.grayDark, 0.102, 0.010, 0);

      addMesh(dg, polyRimH, mat.framePoly, 0, 0.011, -0.078);
      addMesh(dg, polyRimH, mat.framePoly, 0, 0.011, 0.078);
      addMesh(dg, polyRimV, mat.framePoly, -0.088, 0.011, 0);
      addMesh(dg, polyRimV, mat.framePoly, 0.088, 0.011, 0);

      // Unified octagonal anode contact pad & thermal contact crown
      addMesh(dg, anodeGeom, mat.metalBright, 0, 0.012, 0);
      addMesh(dg, innerLandGeom, mat.molyBoss, 0, 0.016, 0);

      g.add(dg);
    }

    parts.push({ id: 'diode', obj: g, ex: [0, -0.03, 0] });
  }

  // =========================================================================
  // 10. PART 6: BELLEVILLE DISC SPRING ASSEMBLIES (id = 'spring')
  //     21 precision press-pack spring stacks with LatheGeometry disc springs
  // =========================================================================
  function buildSpringGroup() {
    var g = new THREE.Group();

    // Pre-build conical Belleville disc spring cross-section (CCW loop, 12 radial segs)
    var discProfile = [
      [0.116, 0.000],
      [0.116, 0.018],
      [0.056, 0.072],
      [0.048, 0.072],
      [0.048, 0.054],
      [0.108, 0.000]
    ];
    var discGeom = new THREE.LatheGeometry(makeLatheVectors(discProfile, true), 12);

    // Pre-build shared hardware sub-geometries for each spring subunit
    var anvilBotGeom = new THREE.CylinderGeometry(0.106, 0.112, 0.030, 8);
    var anvilCollarGeom = new THREE.CylinderGeometry(0.092, 0.104, 0.022, 10);
    var washerGeom = new THREE.CylinderGeometry(0.100, 0.100, 0.009, 10);
    var midWasherGeom = new THREE.CylinderGeometry(0.096, 0.096, 0.009, 10);
    var pinShaftGeom = new THREE.CylinderGeometry(0.035, 0.035, 0.384, 8);
    var circlipGeom = new THREE.CylinderGeometry(0.044, 0.044, 0.008, 10);
    var retainerGeom = new THREE.CylinderGeometry(0.112, 0.112, 0.032, 12);
    var plungerGeom = new THREE.CylinderGeometry(0.096, 0.098, 0.076, 12);
    var reliefRingGeom = new THREE.CylinderGeometry(0.101, 0.101, 0.010, 12);
    var topCrownGeom = new THREE.CylinderGeometry(0.068, 0.084, 0.024, 12);
    var topTipGeom = new THREE.CylinderGeometry(0.044, 0.052, 0.006, 10);

    for (var i = 0; i < CELLS.length; i++) {
      var c = CELLS[i];
      var sg = new THREE.Group();
      sg.position.set(c.x, 0, c.z);

      // 1) Lower stepped copper contact anvil / pressure block (y in [-0.220, -0.168])
      addMesh(sg, anvilBotGeom, mat.copper, 0, -0.205, 0);
      addMesh(sg, anvilCollarGeom, mat.copperMatte, 0, -0.179, 0);

      // 2) Bottom hardened thrust washer (y = -0.163)
      addMesh(sg, washerGeom, mat.metalBright, 0, -0.163, 0);

      // 3) 4 stacked Belleville disc springs in opposing <> <> series pairs (y in [-0.158, +0.146])
      addMesh(sg, discGeom, mat.springLight, 0, -0.158, 0);
      addMesh(sg, discGeom, mat.springDark, 0, -0.014, 0, Math.PI, 0, 0);
      addMesh(sg, midWasherGeom, mat.metalBright, 0, -0.006, 0);
      addMesh(sg, discGeom, mat.springLight, 0, 0.002, 0);
      addMesh(sg, discGeom, mat.springDark, 0, 0.146, 0, Math.PI, 0, 0);

      // 4) Top thrust washer (y = +0.151)
      addMesh(sg, washerGeom, mat.metalBright, 0, 0.151, 0);

      // 5) Central hardened guide pin running through spring bore + circlip rings
      addMesh(sg, pinShaftGeom, mat.metalBright, 0, 0.022, 0);
      addMesh(sg, circlipGeom, mat.steelDark, 0, -0.156, 0);
      addMesh(sg, circlipGeom, mat.steelDark, 0, 0.148, 0);

      // 6) Upper steel spring retainer collar & grooved copper pressure plunger (y in [+0.158, +0.296])
      addMesh(sg, retainerGeom, mat.moly, 0, 0.174, 0);
      addMesh(sg, plungerGeom, mat.copper, 0, 0.230, 0);
      addMesh(sg, reliefRingGeom, mat.copperMatte, 0, 0.212, 0);
      addMesh(sg, reliefRingGeom, mat.copperMatte, 0, 0.246, 0);

      // 7) Crowned silver-gray top contact button pressing upper emitter electrode
      addMesh(sg, topCrownGeom, mat.metalBright, 0, 0.280, 0);
      addMesh(sg, topTipGeom, mat.molyBoss, 0, 0.293, 0);

      g.add(sg);
    }

    parts.push({ id: 'spring', obj: g, ex: [0, 1.35, 0] });
  }

  // =========================================================================
  // 11. PART 7: HALF-CUTAWAY CERAMIC HOUSING (id = 'housing')
  //     Beige alumina ceramic cylinder with 4 creepage sheds, open gate port,
  //     solid section end caps, and upper/lower brazed metal sealing flanges
  // =========================================================================
  function buildHousingGroup() {
    var g = new THREE.Group();
    var phiStart = Math.PI * 0.5;
    var phiLen = Math.PI;
    var rIn = 1.240;
    var rWall = 1.385;
    var rShed = 1.565;

    // 1) Lower shedded ceramic section (y in [-0.315, +0.015], 3 sloped HV creepage sheds)
    var lowerCerPts = [
      [rIn, -0.315],
      [rWall, -0.315],
      [rWall, -0.292],
      // Shed 1
      [rShed, -0.284],
      [rShed, -0.264],
      [rWall, -0.228],
      [rWall, -0.184],
      // Shed 2
      [rShed, -0.176],
      [rShed, -0.156],
      [rWall, -0.120],
      [rWall, -0.076],
      // Shed 3
      [rShed, -0.068],
      [rShed, -0.048],
      [rWall, -0.012],
      [rWall, 0.015],
      [rIn, 0.015],
      [rIn + 0.014, -0.010],
      [rIn + 0.014, -0.285],
      [rIn, -0.302]
    ];
    addCutawayLathe(g, lowerCerPts, 24, phiStart, phiLen, mat.ceramic, mat.ceramicCut);

    // 2) Middle barrel band (y in [+0.015, +0.165]), split around gate feedthrough window
    var midCerPts = [
      [rIn, 0.015],
      [rWall, 0.015],
      [rWall, 0.165],
      [rIn, 0.165],
      [rIn + 0.014, 0.148],
      [rIn + 0.014, 0.032]
    ];
    // Short front-right ceramic pillar between z=0 cut face and gate port window
    addCutawayLathe(g, midCerPts, 3, phiStart, GATE_WIN_PHI0 - phiStart, mat.ceramic, mat.ceramicCut);
    // Main back ceramic wall from gate port window around -Z to -X cut face
    addCutawayLathe(g, midCerPts, 20, GATE_WIN_PHI1, (phiStart + phiLen) - GATE_WIN_PHI1, mat.ceramic, mat.ceramicCut);

    // 3) Upper shedded ceramic section (y in [+0.165, +0.285], 1 top HV creepage shed)
    var upperCerPts = [
      [rIn, 0.165],
      [rWall, 0.165],
      [rWall, 0.182],
      // Shed 4
      [rShed, 0.190],
      [rShed, 0.210],
      [rWall, 0.246],
      [rWall, 0.285],
      [rIn, 0.285],
      [rIn + 0.014, 0.270],
      [rIn + 0.014, 0.182]
    ];
    addCutawayLathe(g, upperCerPts, 24, phiStart, phiLen, mat.ceramic, mat.ceramicCut);

    // 4) External metallic-ceramic feedthrough port bezel around open gate window (no overlap with lead)
    var portGrp = new THREE.Group();
    portGrp.rotation.y = GATE_RY;
    // Hollow 4-bar rectangular bezel frame leaving clean aperture y in [0.024, 0.156], z in [-0.072, +0.072]
    var px = 1.402;
    var pThick = 0.056;
    addBox(portGrp, pThick, 0.024, 0.208, mat.metalFlange, px, 0.168, 0);
    addBox(portGrp, pThick, 0.024, 0.208, mat.metalFlange, px, 0.012, 0);
    addBox(portGrp, pThick, 0.132, 0.032, mat.metalFlange, px, 0.090, -0.088);
    addBox(portGrp, pThick, 0.132, 0.032, mat.metalFlange, px, 0.090, 0.088);
    // Inner brazed lining strips framing aperture inside wall
    addBox(portGrp, 0.138, 0.012, 0.162, mat.steelDark, 1.318, 0.160, 0);
    addBox(portGrp, 0.138, 0.012, 0.162, mat.steelDark, 1.318, 0.020, 0);
    // 4 small mounting screws at corners of external port bezel
    var bOff = [[-0.088, 0.168], [0.088, 0.168], [-0.088, 0.012], [0.088, 0.012]];
    for (var bi = 0; bi < bOff.length; bi++) {
      addHexScrew(portGrp, 0.008, 0.020, mat.metalBright, px + 0.026, bOff[bi][1], bOff[bi][0], 0, 0, -Math.PI * 0.5);
    }
    g.add(portGrp);

    // 5) Lower brazed S-profile Kovar/steel sealing flange (y in [-0.378, -0.315])
    var lowFlangePts = [
      [rIn, -0.378],
      [1.438, -0.378],
      [1.448, -0.368],
      [1.448, -0.352],
      [1.418, -0.346],
      [1.418, -0.332],
      [1.396, -0.326],
      [1.396, -0.315],
      [rIn, -0.315],
      [rIn, -0.328],
      [1.268, -0.334],
      [1.268, -0.362],
      [rIn, -0.368]
    ];
    addCutawayLathe(g, lowFlangePts, 24, phiStart, phiLen, mat.metalFlange, mat.steelDark);

    // 6) Upper brazed S-profile sealing flange (y in [+0.285, +0.348])
    var topFlangePts = [
      [rIn, 0.285],
      [1.396, 0.285],
      [1.396, 0.296],
      [1.418, 0.302],
      [1.418, 0.316],
      [1.448, 0.322],
      [1.448, 0.338],
      [1.438, 0.348],
      [rIn, 0.348],
      [rIn, 0.338],
      [1.268, 0.332],
      [1.268, 0.304],
      [rIn, 0.298]
    ];
    addCutawayLathe(g, topFlangePts, 24, phiStart, phiLen, mat.metalFlange, mat.steelDark);

    // 7) Copper ceramic-to-metal braze joint seams (half-torus rings along back half z <= 0)
    var brazeGeom = new THREE.TorusGeometry(1.392, 0.009, 8, 24, Math.PI);
    addMesh(g, brazeGeom, mat.copperMatte, 0, -0.315, 0, -Math.PI * 0.5, 0, 0);
    addMesh(g, brazeGeom, mat.copperMatte, 0, 0.285, 0, -Math.PI * 0.5, 0, 0);

    // Inner bore anti-corona chamfer trim bands
    var innerRimGeom = new THREE.TorusGeometry(1.248, 0.008, 6, 22, Math.PI);
    addMesh(g, innerRimGeom, mat.metalBright, 0, -0.318, 0, -Math.PI * 0.5, 0, 0);
    addMesh(g, innerRimGeom, mat.metalBright, 0, 0.288, 0, -Math.PI * 0.5, 0, 0);

    // 8) Peripheral weld-indexing bosses / rivets along top & bottom metal flange lips
    var rivetGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.014, 8);
    for (var ri = 0; ri < 7; ri++) {
      var phiR = Math.PI * 0.58 + ri * (Math.PI * 0.84 / 6);
      var rx = Math.sin(phiR) * 1.432;
      var rz = Math.cos(phiR) * 1.432;
      addMesh(g, rivetGeom, mat.metalBright, rx, -0.345, rz);
      addMesh(g, rivetGeom, mat.metalBright, rx, 0.315, rz);
    }

    parts.push({ id: 'housing', obj: g, ex: [0, 0, -0.95] });
  }

  // =========================================================================
  // 12. PART 8: GATE PCB, CONTACT SPIDER & EXTERNAL TERMINAL (id = 'gate')
  //     Annular gate PCB, 14 pogo pins, protruding feedthrough & ONE vermilion tag
  // =========================================================================
  function buildGateGroup() {
    var g = new THREE.Group();
    var pcbY = 0.043;
    var pcbThick = 0.024;

    // 1) Thin annular Gate PCB substrate (R_in = 0.965, R_out = 1.195, y in [+0.030, +0.056])
    addMesh(g, makeRingGeom(1.195, 0.965, pcbThick, 28, true, 0.002), mat.framePoly, 0, pcbY, 0);

    // Dual concentric raised copper circuit rings on top & bottom of Gate PCB
    addMesh(g, makeRingGeom(1.068, 1.036, 0.004, 28, false, 0), mat.copper, 0, pcbY + 0.015, 0);
    addMesh(g, makeRingGeom(1.148, 1.122, 0.004, 28, false, 0), mat.copperMatte, 0, pcbY + 0.015, 0);
    addMesh(g, makeRingGeom(1.064, 1.040, 0.003, 28, false, 0), mat.copperMatte, 0, pcbY - 0.014, 0);

    // 4 M3 mounting screws & plated pad collars at (±0.74, ±0.74) over subunit standoffs
    var mountPts = [[-0.74, -0.74], [0.74, -0.74], [-0.74, 0.74], [0.74, 0.74]];
    for (var mi = 0; mi < mountPts.length; mi++) {
      var mx = mountPts[mi][0];
      var mz = mountPts[mi][1];
      addMesh(g, makeRingGeom(0.044, 0.018, 0.005, 12, false, 0), mat.copper, mx, pcbY + 0.015, mz);
      addHexScrew(g, 0.013, 0.030, mat.metalBright, mx, pcbY + 0.008, mz);
    }

    // 12 SMD gate-damping resistor packages & radial copper vias around annular PCB
    var smdBodyGeom = new THREE.BoxGeometry(0.036, 0.012, 0.022);
    var smdCapGeom = new THREE.BoxGeometry(0.010, 0.014, 0.024);
    var viaGeom = new THREE.CylinderGeometry(0.012, 0.012, 0.028, 8);
    for (var si = 0; si < 12; si++) {
      var sa = si * (Math.PI / 6) + Math.PI / 12;
      // Skip right on top of the gate feedthrough solder pad angle
      if (Math.abs(sa - (Math.PI * 0.5 - GATE_RY)) < 0.14) continue;
      var sg = new THREE.Group();
      sg.rotation.y = sa;
      // Radial copper jumper pad bridging inner & outer bus rings
      addBox(sg, 0.088, 0.004, 0.026, mat.copperMatte, 1.092, pcbY + 0.014, 0);
      // SMD damping resistor straddling the pad
      addMesh(sg, smdBodyGeom, mat.grayDark, 1.092, pcbY + 0.022, 0);
      addMesh(sg, smdCapGeom, mat.metalBright, 1.072, pcbY + 0.022, 0);
      addMesh(sg, smdCapGeom, mat.metalBright, 1.112, pcbY + 0.022, 0);
      // Plated copper via on inner ring rim
      addMesh(sg, viaGeom, mat.copper, 1.005, pcbY + 0.002, 0);
      g.add(sg);
    }

    // 2) Internal gate distribution spider bars running along clear corridors between springs
    var barXs = [-0.54, -0.18, 0.18, 0.54];
    for (var bi = 0; bi < barXs.length; bi++) {
      var bx = barXs[bi];
      var zSpan = Math.sqrt(0.985 * 0.985 - bx * bx) * 2;
      addBox(g, 0.026, 0.014, zSpan, mat.framePoly, bx, pcbY, 0);
      addBox(g, 0.014, 0.004, zSpan + 0.02, mat.copper, bx, pcbY + 0.009, 0);
      // Solder-joint transition tabs at both ends onto annular PCB
      addBox(g, 0.044, 0.005, 0.048, mat.copper, bx, pcbY + 0.015, zSpan * 0.5 + 0.014);
      addBox(g, 0.044, 0.005, 0.048, mat.copper, bx, pcbY + 0.015, -zSpan * 0.5 - 0.014);
    }

    // 3) 14 Lateral stub arms & descending insulated spring-loaded gate contact pins (pogo pins)
    var ferruleGeom = new THREE.CylinderGeometry(0.012, 0.012, 0.026, 8);
    var sleeveGeom = new THREE.CylinderGeometry(0.009, 0.009, 0.222, 8);
    var plungerTipGeom = new THREE.CylinderGeometry(0.0055, 0.0055, 0.056, 8);
    var tipHeadGeom = new THREE.CylinderGeometry(0.009, 0.006, 0.010, 8);

    for (var ci = 0; ci < CELLS.length; ci++) {
      var c = CELLS[ci];
      if (c.diode) continue;
      var pinX = c.x + 0.104;
      var pinZ = c.z + 0.104;
      var targetX = (c.ix < 2) ? (c.x + 0.180) : Math.sqrt(Math.max(0.01, 0.985 * 0.985 - pinZ * pinZ));
      var stubLen = targetX - pinX;
      var stubMidX = (pinX + targetX) * 0.5;

      // Lateral insulated stub arm + copper trace from corridor bar (or PCB ring) to pin
      addBox(g, stubLen, 0.012, 0.018, mat.framePoly, stubMidX, pcbY, pinZ);
      addBox(g, stubLen + 0.006, 0.004, 0.010, mat.copper, stubMidX, pcbY + 0.008, pinZ);

      // Descending vertical pogo pin (y from +0.038 down to -0.264 onto IGBT gate pad)
      addMesh(g, ferruleGeom, mat.copper, pinX, pcbY - 0.002, pinZ);
      addMesh(g, sleeveGeom, mat.ceramicCut, pinX, -0.100, pinZ);
      addMesh(g, plungerTipGeom, mat.metalBright, pinX, -0.232, pinZ);
      addMesh(g, tipHeadGeom, mat.copper, pinX, -0.260, pinZ);
    }

    // 4) Protruding radial gate feedthrough & external terminal block (aligned along GATE_RY)
    var termGrp = new THREE.Group();
    termGrp.rotation.y = GATE_RY;

    // Dual soldered copper anchor pad on outer PCB rim
    addBox(termGrp, 0.110, 0.008, 0.128, mat.copper, 1.115, pcbY + 0.015, 0);
    addHexScrew(termGrp, 0.010, 0.022, mat.metalBright, 1.090, pcbY + 0.018, -0.036);
    addHexScrew(termGrp, 0.010, 0.022, mat.metalBright, 1.090, pcbY + 0.018, 0.036);

    // Smooth curved internal copper flex bridge from PCB pad up to feedthrough centerline
    var flexPts = [
      new THREE.Vector3(1.118, pcbY + 0.016, -0.014),
      new THREE.Vector3(1.160, pcbY + 0.034, -0.014),
      new THREE.Vector3(1.202, 0.088, -0.014),
      new THREE.Vector3(1.248, 0.096, -0.014)
    ];
    var flexCurve = new GateLeadCurve(flexPts);
    addMesh(termGrp, new THREE.TubeGeometry(flexCurve, 14, 0.015, 8, false), mat.copper, 0, 0, 0);

    // Main insulated ceramic feedthrough barrel passing cleanly through housing port window
    addCyl(termGrp, 0.036, 0.036, 0.340, 14, mat.ceramicCut, 1.402, 0.096, -0.014, 0, 0, Math.PI * 0.5);
    // Two external creepage shed ribs on the protruding feedthrough insulator
    addCyl(termGrp, 0.048, 0.048, 0.014, 14, mat.ceramic, 1.486, 0.096, -0.014, 0, 0, Math.PI * 0.5);
    addCyl(termGrp, 0.048, 0.048, 0.014, 14, mat.ceramic, 1.534, 0.096, -0.014, 0, 0, Math.PI * 0.5);

    // External metallic compression gland collar, hex lock-nut & threaded shoulder
    addCyl(termGrp, 0.052, 0.052, 0.022, 12, mat.moly, 1.584, 0.096, -0.014, 0, 0, Math.PI * 0.5);
    addCyl(termGrp, 0.062, 0.062, 0.034, 6, mat.metalBright, 1.622, 0.096, -0.014, 0, 0, Math.PI * 0.5);
    addCyl(termGrp, 0.036, 0.036, 0.046, 12, mat.copperMatte, 1.662, 0.096, -0.014, 0, 0, Math.PI * 0.5);

    // SOLE vermilion accent in the entire model: gate terminal identification band
    addCyl(termGrp, 0.047, 0.047, 0.044, 14, mat.vermilion, 1.706, 0.096, -0.014, 0, 0, Math.PI * 0.5);

    // Copper terminal crimp sleeve & flat perforated spade lug blade
    addCyl(termGrp, 0.030, 0.034, 0.064, 12, mat.copper, 1.758, 0.096, -0.014, 0, 0, Math.PI * 0.5);
    var lugShape = makePolyShape([
      [0.000, -0.040],
      [0.148, -0.040],
      [0.176, -0.020],
      [0.176, 0.020],
      [0.148, 0.040],
      [0.000, 0.040]
    ]);
    var lugHole = new THREE.Path();
    lugHole.absarc(0.114, 0, 0.021, 0, Math.PI * 2, true);
    lugShape.holes.push(lugHole);
    var lugGeom = makeHorizPlateGeom(lugShape, 0.018, true, 0.0015);
    addMesh(termGrp, lugGeom, mat.copper, 1.790, 0.096, -0.014);

    // Terminal wire-clamp fastener & washer on blade neck
    addHexScrew(termGrp, 0.011, 0.028, mat.metalBright, 1.832, 0.098, -0.014);

    // Parallel secondary Auxiliary-Emitter sense lead & insulated pin (clears main sleeve & window)
    var auxPts = [
      new THREE.Vector3(1.132, pcbY + 0.014, 0.038),
      new THREE.Vector3(1.188, 0.054, 0.038),
      new THREE.Vector3(1.246, 0.054, 0.038)
    ];
    addMesh(termGrp, new THREE.TubeGeometry(new GateLeadCurve(auxPts), 10, 0.007, 6, false), mat.copperMatte, 0, 0, 0);
    addCyl(termGrp, 0.013, 0.013, 0.340, 10, mat.ceramicCut, 1.402, 0.054, 0.038, 0, 0, Math.PI * 0.5);
    addCyl(termGrp, 0.020, 0.020, 0.018, 6, mat.metalBright, 1.584, 0.054, 0.038, 0, 0, Math.PI * 0.5);
    addCyl(termGrp, 0.009, 0.009, 0.165, 8, mat.copper, 1.674, 0.054, 0.038, 0, 0, Math.PI * 0.5);
    addCyl(termGrp, 0.005, 0.009, 0.020, 8, mat.metalBright, 1.766, 0.054, 0.038, 0, 0, -Math.PI * 0.5);

    g.add(termGrp);

    parts.push({ id: 'gate', obj: g, ex: [0, 0.68, 0] });
  }

  // 13. Assemble all 8 parts
  buildElectrodeGroups();
  buildMolyGroups();
  buildSubunitGroup();
  buildChipGroup();
  buildDiodeGroup();
  buildSpringGroup();
  buildHousingGroup();
  buildGateGroup();

  return parts;
};
