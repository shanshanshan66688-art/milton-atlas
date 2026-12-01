window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.batt_pack = function (THREE) {
  var parts = [];

  function makeMat(hex, metal, rough, extra) {
    var cfg = { color: hex, metalness: metal, roughness: rough };
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) cfg[k] = extra[k];
      }
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var M = {
    aluFrame: makeMat(0xaeb6c0, 0.78, 0.32),
    aluBright: makeMat(0xcfd6de, 0.85, 0.24),
    aluDark: makeMat(0x6e7782, 0.68, 0.42),
    steelArmor: makeMat(0x2d333b, 0.52, 0.55),
    bolt: makeMat(0xdce2e8, 0.88, 0.22),
    copper: makeMat(0xc87638, 0.88, 0.24),
    brass: makeMat(0xc99c36, 0.82, 0.28),
    cellWrap: makeMat(0x2b5482, 0.22, 0.42),
    cellCap: makeMat(0xd4dbe2, 0.82, 0.26),
    insRed: makeMat(0xb83b2a, 0.12, 0.55),
    insBlue: makeMat(0x1f3a5c, 0.12, 0.55),
    aerogel: makeMat(0xece8de, 0.02, 0.88),
    aerogelEdge: makeMat(0xbdb9ae, 0.05, 0.82),
    glueThermal: makeMat(0x38b2ac, 0.05, 0.24, {
      transparent: true,
      opacity: 0.54,
      depthWrite: false
    }),
    glueStruct: makeMat(0x4fd1c5, 0.06, 0.28, {
      transparent: true,
      opacity: 0.64,
      depthWrite: false
    }),
    plasticDark: makeMat(0x242931, 0.08, 0.72),
    plasticMid: makeMat(0x3a414c, 0.1, 0.65),
    fpcAmber: makeMat(0xd97706, 0.32, 0.38),
    hvOrange: makeMat(0xe85d1a, 0.08, 0.42),
    ceramic: makeMat(0xe8ecf0, 0.06, 0.32),
    pcbGreen: makeMat(0x1b5e3a, 0.15, 0.44),
    icBlack: makeMat(0x181b20, 0.12, 0.56),
    gold: makeMat(0xd8ac42, 0.88, 0.22),
    rubber: makeMat(0x1a1e24, 0.04, 0.88),
    coverShell: makeMat(0x3b434f, 0.46, 0.40),
    coverRib: makeMat(0x46505e, 0.50, 0.36),
    coolantBlue: makeMat(0x2b6cb0, 0.35, 0.40),
    coolantRed: makeMat(0xc53030, 0.35, 0.40)
  };

  function addBox(parent, w, h, d, x, y, z, mat) {
    var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function addCyl(parent, rt, rb, h, seg, x, y, z, mat, rx, ry, rz) {
    var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    mesh.position.set(x, y, z);
    if (rx) mesh.rotation.x = rx;
    if (ry) mesh.rotation.y = ry;
    if (rz) mesh.rotation.z = rz;
    parent.add(mesh);
    return mesh;
  }

  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape();
    var x = -w * 0.5;
    var y = -h * 0.5;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.absarc(x + w - r, y + r, r, -Math.PI * 0.5, 0, false);
    s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI * 0.5, false);
    s.lineTo(x + r, y + h);
    s.absarc(x + r, y + h - r, r, Math.PI * 0.5, Math.PI, false);
    s.lineTo(x, y + r);
    s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  }

  function addHexBolt(parent, x, y, z, radius, height, axis) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    var head = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 6),
      M.bolt
    );
    var washer = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.35, radius * 1.35, height * 0.32, 12),
      M.aluBright
    );
    washer.position.y = -height * 0.45;
    g.add(head, washer);
    if (axis === 'x') g.rotation.z = -Math.PI * 0.5;
    else if (axis === '-x') g.rotation.z = Math.PI * 0.5;
    else if (axis === 'z') g.rotation.x = Math.PI * 0.5;
    else if (axis === '-z') g.rotation.x = -Math.PI * 0.5;
    parent.add(g);
    return g;
  }

  class WireCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.curve = new THREE.CatmullRomCurve3(pts);
    }
    getPoint(t, optionalTarget) {
      return this.curve.getPoint(t, optionalTarget);
    }
  }

  function addTube(parent, pts, radius, mat, tubularSegs, radialSegs) {
    var vecs = [];
    for (var i = 0; i < pts.length; i++) {
      vecs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    }
    var geo = new THREE.TubeGeometry(
      new WireCurve(vecs),
      tubularSegs || 24,
      radius,
      radialSegs || 8,
      false
    );
    var mesh = new THREE.Mesh(geo, mat);
    parent.add(mesh);
    return mesh;
  }

  // Shared cell-bay layout constants (zero-intersection stackup)
  var BAY_RANGES = [
    [-1.60, -0.78],
    [-0.72, 0.10],
    [0.16, 0.98]
  ];
  var CELLS_PER_BAY = 8;
  var CELL_T = 0.086;
  var CELL_W = 0.88;
  var CELL_H = 0.240;
  var CELL_Y0 = -0.134;
  var BANK_Z = [-0.49, 0.49];
  var CELL_GAP = (0.82 - CELLS_PER_BAY * CELL_T) / (CELLS_PER_BAY - 1);
  var CELL_PITCH = CELL_T + CELL_GAP;

  // =========================================================================
  // 1. TRAY (下箱体：铝型材边框、横梁、底护板)
  // =========================================================================
  var tray = new THREE.Group();

  // Bottom armor plate (底护板: y = -0.240 .. -0.205)
  addBox(tray, 3.48, 0.020, 2.12, 0, -0.215, 0, M.steelArmor);
  // Stamped longitudinal skid ribs under armor plate (y = -0.240 .. -0.225)
  for (var ri = -4; ri <= 4; ri++) {
    addBox(tray, 3.36, 0.015, 0.055, 0, -0.2325, ri * 0.22, M.aluDark);
  }
  // Armor plate perimeter rivets
  for (var rx = -1.62; rx <= 1.63; rx += 0.36) {
    addCyl(tray, 0.012, 0.012, 0.008, 8, rx, -0.229, -1.01, M.bolt);
    addCyl(tray, 0.012, 0.012, 0.008, 8, rx, -0.229, 1.01, M.bolt);
  }

  // Lower tray structural floor (y = -0.205 .. -0.180)
  addBox(tray, 3.56, 0.025, 2.20, 0, -0.1925, 0, M.aluFrame);

  // Outer extruded aluminum side rails (z = ±0.98 .. ±1.10, y = -0.205 .. +0.175)
  var sideWallH = 0.380;
  var sideWallY = -0.015;
  for (var side = -1; side <= 1; side += 2) {
    var sz = side * 1.04;
    addBox(tray, 3.56, sideWallH, 0.12, 0, sideWallY, sz, M.aluFrame);
    // Exterior extruded cooling/crash ribs along side rail
    addBox(tray, 3.46, 0.028, 0.018, 0, -0.11, side * 1.108, M.aluBright);
    addBox(tray, 3.46, 0.028, 0.018, 0, 0.06, side * 1.108, M.aluBright);
    // Top sealing flange step (y = +0.155 .. +0.175)
    addBox(tray, 3.56, 0.020, 0.13, 0, 0.165, side * 1.045, M.aluBright);

    // Chassis mounting brackets / crash ears along side rails
    var earX = [-1.42, -0.75, 0.0, 0.75, 1.42];
    for (var ei = 0; ei < earX.length; ei++) {
      var exPos = earX[ei];
      addBox(tray, 0.15, 0.065, 0.11, exPos, -0.145, side * 1.155, M.aluFrame);
      addBox(tray, 0.022, 0.10, 0.085, exPos - 0.055, -0.075, side * 1.142, M.aluDark);
      addBox(tray, 0.022, 0.10, 0.085, exPos + 0.055, -0.075, side * 1.142, M.aluDark);
      // Through-bolt bushing sleeve
      addCyl(tray, 0.032, 0.032, 0.072, 14, exPos, -0.145, side * 1.162, M.aluBright);
      addCyl(tray, 0.018, 0.018, 0.076, 12, exPos, -0.145, side * 1.162, M.steelArmor);
    }
  }

  // Front extruded aluminum rail (x = +1.64 .. +1.78, z = -0.98 .. +0.98)
  addBox(tray, 0.14, sideWallH, 1.96, 1.71, sideWallY, 0, M.aluFrame);
  addBox(tray, 0.15, 0.020, 1.96, 1.715, 0.165, 0, M.aluBright);
  // Front protective bumper bar ribs
  addBox(tray, 0.018, 0.024, 1.88, 1.788, -0.135, 0, M.aluDark);

  // Rear extruded aluminum rail (x = -1.78 .. -1.64) with clean cutout window
  // for coolant ports at z = [-0.88, -0.58], y = [-0.180, -0.138]
  addBox(tray, 0.14, 0.313, 1.96, -1.71, 0.0185, 0, M.aluFrame); // upper continuous beam y = -0.138 .. +0.175
  addBox(tray, 0.14, 0.067, 0.10, -1.71, -0.1715, -0.93, M.aluFrame); // z = -0.98 .. -0.88
  addBox(tray, 0.14, 0.067, 1.56, -1.71, -0.1715, 0.20, M.aluFrame);  // z = -0.58 .. +0.98
  addBox(tray, 0.15, 0.020, 1.96, -1.715, 0.165, 0, M.aluBright);

  // Corner cast-aluminum gusset blocks
  for (var cx = -1; cx <= 1; cx += 2) {
    for (var cz = -1; cz <= 1; cz += 2) {
      addBox(tray, 0.16, sideWallH, 0.14, cx * 1.70, sideWallY, cz * 1.03, M.aluDark);
    }
  }

  // Internal CTP structural crossbeams (above coldplate & glue: y = -0.134 .. +0.115)
  var beamXs = [-0.75, 0.13];
  for (var bi = 0; bi < beamXs.length; bi++) {
    var bx = beamXs[bi];
    // I-beam profile: web + top & bottom flanges
    addBox(tray, 0.018, 0.245, 1.96, bx, -0.0095, 0, M.aluFrame);
    addBox(tray, 0.038, 0.018, 1.96, bx, 0.106, 0, M.aluBright);
    addBox(tray, 0.038, 0.016, 1.96, bx, -0.126, 0, M.aluBright);
    // Vertical stiffening gussets along crossbeam
    for (var gz = -0.82; gz <= 0.83; gz += 0.41) {
      addBox(tray, 0.036, 0.22, 0.014, bx, -0.01, gz, M.aluDark);
    }
  }

  // Central longitudinal spine between Z-banks (x = -1.64 .. +1.01, y = -0.134 .. +0.115)
  addBox(tray, 2.65, 0.245, 0.022, -0.315, -0.0095, 0, M.aluFrame);
  addBox(tray, 2.65, 0.016, 0.046, -0.315, 0.107, 0, M.aluBright);
  addBox(tray, 2.65, 0.014, 0.046, -0.315, -0.127, 0, M.aluBright);

  // Main bulkhead wall separating cell bay and front BDU/BMS bay (x = 1.01 .. 1.06)
  addBox(tray, 0.048, 0.315, 1.96, 1.034, -0.0225, 0, M.aluFrame);
  addBox(tray, 0.056, 0.018, 1.96, 1.034, 0.130, 0, M.aluBright);
  // Insulating pass-through grommets on bulkhead top
  addBox(tray, 0.062, 0.022, 0.18, 1.034, 0.132, -0.49, M.hvOrange);
  addBox(tray, 0.062, 0.022, 0.18, 1.034, 0.132, 0.49, M.hvOrange);

  // Perimeter threaded rivet-nut bosses along top flange (matching cover bolts)
  for (var fx = -1.65; fx <= 1.66; fx += 0.33) {
    addCyl(tray, 0.014, 0.014, 0.006, 10, fx, 0.175, -1.045, M.steelArmor);
    addCyl(tray, 0.014, 0.014, 0.006, 10, fx, 0.175, 1.045, M.steelArmor);
  }
  for (var fz = -0.80; fz <= 0.81; fz += 0.32) {
    addCyl(tray, 0.014, 0.014, 0.006, 10, -1.715, 0.175, fz, M.steelArmor);
    addCyl(tray, 0.014, 0.014, 0.006, 10, 1.715, 0.175, fz, M.steelArmor);
  }

  parts.push({ id: 'tray', obj: tray, ex: [0, -1.22, 0] });

  // =========================================================================
  // 2. COLDPLATE (液冷板，带流道纹路和进出水口)
  // =========================================================================
  var coldplate = new THREE.Group();

  // Main brazed aluminum base plate (y = -0.176 .. -0.152, x = -1.62 .. +1.00, z = -0.96 .. +0.96)
  addBox(coldplate, 2.62, 0.024, 1.92, -0.31, -0.164, 0, M.aluBright);

  // Stamped micro-channel serpentine flow ribs (y = -0.152 .. -0.146)
  var chZList = [];
  for (var bankIdx = 0; bankIdx < 2; bankIdx++) {
    var bz = BANK_Z[bankIdx];
    for (var ci = -3; ci <= 3; ci++) {
      var czPos = bz + ci * 0.115;
      chZList.push(czPos);
      // Longitudinal flow channel rib
      addBox(coldplate, 2.46, 0.006, 0.058, -0.31, -0.149, czPos, M.aluFrame);
      // Subtle center dimple groove line
      addBox(coldplate, 2.42, 0.007, 0.014, -0.31, -0.149, czPos, M.aluBright);
    }
    // U-turn end bends connecting adjacent channels
    for (var ui = -3; ui < 3; ui += 2) {
      var uz1 = bz + (ui + 0.5) * 0.115;
      addBox(coldplate, 0.08, 0.006, 0.16, 0.91, -0.149, uz1, M.aluFrame);
    }
    for (var ui2 = -2; ui2 < 3; ui2 += 2) {
      var uz2 = bz + (ui2 + 0.5) * 0.115;
      addBox(coldplate, 0.08, 0.006, 0.16, -1.53, -0.149, uz2, M.aluFrame);
    }
  }

  // Front & rear header collector manifolds
  addBox(coldplate, 0.065, 0.028, 1.88, -1.585, -0.162, 0, M.aluBright);
  addBox(coldplate, 0.055, 0.028, 1.88, 0.97, -0.162, 0, M.aluBright);

  // Inlet & outlet coolant ports exiting rear cutout (z = -0.80 inlet, -0.66 outlet, y = -0.162)
  var portDefs = [
    { z: -0.80, ringMat: M.coolantBlue },
    { z: -0.66, ringMat: M.coolantRed }
  ];
  var portProfile = [
    new THREE.Vector2(0.014, 0.0),
    new THREE.Vector2(0.022, 0.0),
    new THREE.Vector2(0.022, 0.14),
    new THREE.Vector2(0.028, 0.145),
    new THREE.Vector2(0.028, 0.165),
    new THREE.Vector2(0.022, 0.170),
    new THREE.Vector2(0.022, 0.215),
    new THREE.Vector2(0.026, 0.222),
    new THREE.Vector2(0.020, 0.245),
    new THREE.Vector2(0.014, 0.245)
  ];
  var portGeo = new THREE.LatheGeometry(portProfile, 18);
  for (var pi = 0; pi < portDefs.length; pi++) {
    var pd = portDefs[pi];
    var port = new THREE.Mesh(portGeo, M.aluBright);
    port.rotation.z = Math.PI * 0.5;
    port.position.set(-1.61, -0.162, pd.z);
    coldplate.add(port);
    // Quick-connect color identification collar & O-ring
    addCyl(coldplate, 0.030, 0.030, 0.024, 18, -1.78, -0.162, pd.z, pd.ringMat, 0, 0, Math.PI * 0.5);
    addCyl(coldplate, 0.025, 0.025, 0.010, 16, -1.825, -0.162, pd.z, M.rubber, 0, 0, Math.PI * 0.5);
    // Mounting flange plate
    addBox(coldplate, 0.014, 0.052, 0.062, -1.635, -0.162, pd.z, M.aluDark);
  }

  parts.push({ id: 'coldplate', obj: coldplate, ex: [0, -0.72, 0] });

  // =========================================================================
  // 3. GLUE (结构胶和导热胶层，薄层半透明)
  // =========================================================================
  var glue = new THREE.Group();

  // Thermal interface adhesive layer (y = -0.145 .. -0.135) under all 6 sub-banks
  for (var gb = 0; gb < BAY_RANGES.length; gb++) {
    var bx0 = BAY_RANGES[gb][0];
    var bx1 = BAY_RANGES[gb][1];
    var bLen = bx1 - bx0;
    var bMid = (bx0 + bx1) * 0.5;
    for (var gk = 0; gk < 2; gk++) {
      var gzMid = BANK_Z[gk];
      // Continuous thin translucent thermal film
      addBox(glue, bLen - 0.01, 0.005, CELL_W - 0.02, bMid, -0.1425, gzMid, M.glueThermal);
      // Dispensed parallel adhesive beads on top of film
      for (var bi2 = -3; bi2 <= 3; bi2++) {
        addBox(glue, bLen - 0.02, 0.005, 0.062, bMid, -0.1375, gzMid + bi2 * 0.115, M.glueStruct);
      }
    }
  }

  // Structural bonding adhesive fillets along outer side rails & internal crossbeams
  addBox(glue, 2.58, 0.042, 0.018, -0.31, -0.112, -0.962, M.glueStruct);
  addBox(glue, 2.58, 0.042, 0.018, -0.31, -0.112, 0.962, M.glueStruct);
  addBox(glue, 2.58, 0.036, 0.012, -0.31, -0.114, -0.035, M.glueStruct);
  addBox(glue, 2.58, 0.036, 0.012, -0.31, -0.114, 0.035, M.glueStruct);
  var glueBeamSides = [-0.774, -0.726, 0.106, 0.154];
  for (var gbs = 0; gbs < glueBeamSides.length; gbs++) {
    addBox(glue, 0.008, 0.036, 0.86, glueBeamSides[gbs], -0.114, -0.49, M.glueStruct);
    addBox(glue, 0.008, 0.036, 0.86, glueBeamSides[gbs], -0.114, 0.49, M.glueStruct);
  }

  parts.push({ id: 'glue', obj: glue, ex: [0, -0.30, 0] });

  // =========================================================================
  // 4. CELLS (方形电芯阵列：48颗，排成2排×3区，顶盖极柱与防爆片)
  // =========================================================================
  var cellBodyGeo = new THREE.BoxGeometry(CELL_T, CELL_H, CELL_W);
  var cellCapGeo = new THREE.BoxGeometry(CELL_T - 0.004, 0.007, CELL_W - 0.006);
  var cellSeamGeo = new THREE.BoxGeometry(CELL_T + 0.001, 0.004, CELL_W + 0.001);
  var termBaseGeo = new THREE.BoxGeometry(0.034, 0.006, 0.056);
  var termPostGeo = new THREE.BoxGeometry(0.024, 0.011, 0.040);
  var ventGeo = new THREE.BoxGeometry(0.020, 0.003, 0.068);
  var fillPlugGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.003, 10);

  for (var bank = 0; bank < 2; bank++) {
    var bankGroup = new THREE.Group();
    var bankZ = BANK_Z[bank];

    for (var bay = 0; bay < BAY_RANGES.length; bay++) {
      var x0 = BAY_RANGES[bay][0];
      for (var ci2 = 0; ci2 < CELLS_PER_BAY; ci2++) {
        var cxPos = x0 + CELL_T * 0.5 + ci2 * CELL_PITCH;
        var cell = new THREE.Group();
        cell.position.set(cxPos, CELL_Y0, bankZ);

        // Main PET-wrapped aluminum can (y = 0 .. 0.240 local -> -0.134 .. +0.106 world)
        var body = new THREE.Mesh(cellBodyGeo, M.cellWrap);
        body.position.y = CELL_H * 0.5;
        cell.add(body);

        // Laser-welded top collar rim & aluminum lid plate
        var seam = new THREE.Mesh(cellSeamGeo, M.aluBright);
        seam.position.y = CELL_H - 0.002;
        cell.add(seam);

        var cap = new THREE.Mesh(cellCapGeo, M.cellCap);
        cap.position.y = CELL_H + 0.0035;
        cell.add(cap);

        // Alternating positive / negative terminals along Z (±0.30 from bank center)
        var flip = ((bay * CELLS_PER_BAY + ci2) % 2 === 0) ? 1 : -1;
        var posZ = flip * 0.30;
        var negZ = -flip * 0.30;

        // Positive terminal (copper post + terracotta insulator ring)
        var posIns = new THREE.Mesh(termBaseGeo, M.insRed);
        posIns.position.set(0, CELL_H + 0.009, posZ);
        cell.add(posIns);
        var posPost = new THREE.Mesh(termPostGeo, M.copper);
        posPost.position.set(0, CELL_H + 0.0155, posZ);
        cell.add(posPost);

        // Negative terminal (aluminum post + dark-blue insulator ring)
        var negIns = new THREE.Mesh(termBaseGeo, M.insBlue);
        negIns.position.set(0, CELL_H + 0.009, negZ);
        cell.add(negIns);
        var negPost = new THREE.Mesh(termPostGeo, M.aluBright);
        negPost.position.set(0, CELL_H + 0.0155, negZ);
        cell.add(negPost);

        // Central scored burst vent & electrolyte fill plug
        var vent = new THREE.Mesh(ventGeo, M.aluDark);
        vent.position.set(0, CELL_H + 0.008, 0);
        cell.add(vent);

        var plug = new THREE.Mesh(fillPlugGeo, M.bolt);
        plug.position.set(0, CELL_H + 0.008, 0.12);
        cell.add(plug);

        bankGroup.add(cell);
      }
    }

    parts.push({
      id: 'cells',
      obj: bankGroup,
      ex: [0, 0.14, bank === 0 ? -0.10 : 0.10]
    });
  }

  // =========================================================================
  // 5. AEROGEL (电芯之间的隔热垫薄片)
  // =========================================================================
  var padCoreGeo = new THREE.BoxGeometry(0.007, 0.228, 0.84);
  var padTopGeo = new THREE.BoxGeometry(0.009, 0.010, 0.85);
  var padSideGeo = new THREE.BoxGeometry(0.009, 0.232, 0.012);

  for (var abank = 0; abank < 2; abank++) {
    var aeroGroup = new THREE.Group();
    var az = BANK_Z[abank];
    for (var abay = 0; abay < BAY_RANGES.length; abay++) {
      var ax0 = BAY_RANGES[abay][0];
      for (var ai = 0; ai < CELLS_PER_BAY - 1; ai++) {
        var gx = ax0 + CELL_T + CELL_GAP * 0.5 + ai * CELL_PITCH;
        var pad = new THREE.Group();
        pad.position.set(gx, -0.014, az);

        pad.add(new THREE.Mesh(padCoreGeo, M.aerogel));
        var pTop = new THREE.Mesh(padTopGeo, M.aerogelEdge);
        pTop.position.y = 0.111;
        pad.add(pTop);
        var pBot = new THREE.Mesh(padTopGeo, M.aerogelEdge);
        pBot.position.y = -0.111;
        pad.add(pBot);
        var pL = new THREE.Mesh(padSideGeo, M.aerogelEdge);
        pL.position.z = -0.422;
        pad.add(pL);
        var pR = new THREE.Mesh(padSideGeo, M.aerogelEdge);
        pR.position.z = 0.422;
        pad.add(pR);

        aeroGroup.add(pad);
      }
    }

    parts.push({
      id: 'aerogel',
      obj: aeroGroup,
      ex: [0, 0.56, abank === 0 ? -0.58 : 0.58]
    });
  }

  // =========================================================================
  // 6. CCS (电芯顶部集成母排：铝巴片、采样线路板、塑料支架)
  // =========================================================================
  var busbarGeo = new THREE.BoxGeometry(CELL_PITCH + 0.036, 0.005, 0.044);
  var busArchGeo = new THREE.BoxGeometry(0.022, 0.009, 0.044);
  var weldDotGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.002, 8);
  var ntcGeo = new THREE.BoxGeometry(0.018, 0.005, 0.012);

  for (var cbank = 0; cbank < 2; cbank++) {
    var ccsGroup = new THREE.Group();
    var czCenter = BANK_Z[cbank];
    var ccsY = 0.128; // sits cleanly above cell terminals (+0.126)

    // Plastic isolation carrier frame (longitudinal rails + transverse vent-window ribs)
    addBox(ccsGroup, 2.60, 0.014, 0.045, -0.31, ccsY + 0.008, czCenter - 0.40, M.plasticDark);
    addBox(ccsGroup, 2.60, 0.014, 0.045, -0.31, ccsY + 0.008, czCenter + 0.40, M.plasticDark);
    addBox(ccsGroup, 2.60, 0.012, 0.085, -0.31, ccsY + 0.009, czCenter, M.plasticDark);
    // Raised snap-fit guard walls along terminal channels
    addBox(ccsGroup, 2.58, 0.018, 0.016, -0.31, ccsY + 0.011, czCenter - 0.21, M.plasticMid);
    addBox(ccsGroup, 2.58, 0.018, 0.016, -0.31, ccsY + 0.011, czCenter + 0.21, M.plasticMid);

    // Transverse plastic ribs between cells (leaving burst vents clear)
    for (var cb = 0; cb < BAY_RANGES.length; cb++) {
      var bxStart = BAY_RANGES[cb][0];
      for (var cr = 0; cr <= CELLS_PER_BAY; cr++) {
        var rxPos = bxStart + cr * CELL_PITCH - CELL_GAP * 0.5;
        if (cr === 0) rxPos = bxStart - 0.004;
        if (cr === CELLS_PER_BAY) rxPos = BAY_RANGES[cb][1] + 0.004;
        addBox(ccsGroup, 0.012, 0.010, 0.80, rxPos, ccsY + 0.007, czCenter, M.plasticDark);
      }

      // Stamped aluminum series busbars bridging adjacent cell terminals
      for (var bi3 = 0; bi3 < CELLS_PER_BAY - 1; bi3++) {
        var xA = bxStart + CELL_T * 0.5 + bi3 * CELL_PITCH;
        var xB = xA + CELL_PITCH;
        var xMid = (xA + xB) * 0.5;
        // Alternate inner & outer side series connections
        var sideSign = (bi3 % 2 === 0) ? 1 : -1;
        var tz = czCenter + sideSign * 0.30;

        var bar = new THREE.Mesh(busbarGeo, M.aluBright);
        bar.position.set(xMid, ccsY + 0.004, tz);
        ccsGroup.add(bar);

        // Expansion-relief hump in center of busbar
        var arch = new THREE.Mesh(busArchGeo, M.aluBright);
        arch.position.set(xMid, ccsY + 0.0085, tz);
        ccsGroup.add(arch);

        // Laser-weld pad marks on left & right ends
        var w1 = new THREE.Mesh(weldDotGeo, M.aluDark);
        w1.position.set(xA, ccsY + 0.0075, tz);
        ccsGroup.add(w1);
        var w2 = new THREE.Mesh(weldDotGeo, M.aluDark);
        w2.position.set(xB, ccsY + 0.0075, tz);
        ccsGroup.add(w2);

        // FPC sampling branch finger + NTC sensor chip
        var fingerZ = czCenter + sideSign * 0.16;
        addBox(ccsGroup, 0.014, 0.0025, 0.24, xMid, ccsY + 0.017, fingerZ, M.fpcAmber);
        var ntc = new THREE.Mesh(ntcGeo, M.icBlack);
        ntc.position.set(xMid, ccsY + 0.0195, tz - sideSign * 0.03);
        ccsGroup.add(ntc);
      }
    }

    // Inter-bay jumper busbars crossing Crossbeam 1 & Crossbeam 2
    var jumperXs = [-0.75, 0.13];
    for (var ji = 0; ji < jumperXs.length; ji++) {
      var jz = czCenter + (ji === 0 ? -0.30 : 0.30);
      addBox(ccsGroup, 0.17, 0.007, 0.052, jumperXs[ji], ccsY + 0.008, jz, M.copper);
      addBox(ccsGroup, 0.06, 0.011, 0.056, jumperXs[ji], ccsY + 0.010, jz, M.hvOrange);
    }

    // Main kapton FPC spine running down the center of the CCS carrier
    addBox(ccsGroup, 2.54, 0.003, 0.048, -0.31, ccsY + 0.0165, czCenter, M.fpcAmber);
    // Copper trace accent lines on FPC
    addBox(ccsGroup, 2.52, 0.0035, 0.008, -0.31, ccsY + 0.0168, czCenter - 0.012, M.gold);
    addBox(ccsGroup, 2.52, 0.0035, 0.008, -0.31, ccsY + 0.0168, czCenter + 0.012, M.gold);

    // Front multi-pin sampling connector & HV output lug at x = +0.97
    addBox(ccsGroup, 0.055, 0.022, 0.072, 0.96, ccsY + 0.022, czCenter, M.ceramic);
    addBox(ccsGroup, 0.020, 0.014, 0.058, 0.99, ccsY + 0.022, czCenter, M.icBlack);
    // HV output copper busbar tab pointing toward BDU bulkhead
    addBox(ccsGroup, 0.12, 0.008, 0.048, 0.99, ccsY + 0.010, czCenter + (cbank === 0 ? 0.30 : -0.30), M.copper);

    parts.push({
      id: 'ccs',
      obj: ccsGroup,
      ex: [0, 0.96, cbank === 0 ? -0.14 : 0.14]
    });
  }

  // =========================================================================
  // 7. BDU (高压配电盒：继电器、熔断器、预充电阻、电流传感器)
  // =========================================================================
  var bdu = new THREE.Group();
  // Occupies front-left electronics bay: x = 1.09..1.60, z = -0.90..+0.14, y = -0.175..+0.125
  var bduX = 1.345;
  var bduZ = -0.38;
  var bduY = -0.172;

  // Molded insulated base tray & open-top side frame walls
  addBox(bdu, 0.50, 0.018, 1.02, bduX, bduY + 0.009, bduZ, M.plasticDark);
  addBox(bdu, 0.50, 0.075, 0.018, bduX, bduY + 0.052, bduZ - 0.50, M.plasticMid);
  addBox(bdu, 0.50, 0.075, 0.018, bduX, bduY + 0.052, bduZ + 0.50, M.plasticMid);
  addBox(bdu, 0.018, 0.075, 1.02, bduX - 0.241, bduY + 0.052, bduZ, M.plasticMid);
  addBox(bdu, 0.018, 0.075, 1.02, bduX + 0.241, bduY + 0.052, bduZ, M.plasticMid);
  // Corner mounting lugs with hex bolts
  var bduCorners = [[-0.22, -0.47], [-0.22, 0.47], [0.22, -0.47], [0.22, 0.47]];
  for (var bc = 0; bc < bduCorners.length; bc++) {
    addHexBolt(bdu, bduX + bduCorners[bc][0], bduY + 0.026, bduZ + bduCorners[bc][1], 0.014, 0.012);
  }

  // 2x Main HV Contactors / Relays (主正、主负继电器)
  var relayZs = [-0.68, -0.40];
  for (var ri2 = 0; ri2 < relayZs.length; ri2++) {
    var rz = relayZs[ri2];
    var rx2 = 1.26;
    // Lower coil housing (black)
    addBox(bdu, 0.16, 0.10, 0.16, rx2, bduY + 0.068, rz, M.icBlack);
    // Upper ceramic arc-extinguishing chamber
    addCyl(bdu, 0.064, 0.068, 0.095, 18, rx2, bduY + 0.165, rz, M.ceramic);
    // Flange collar
    addBox(bdu, 0.175, 0.016, 0.175, rx2, bduY + 0.120, rz, M.aluDark);
    // Dual top HV copper terminal studs & hex nuts
    for (var ts = -1; ts <= 1; ts += 2) {
      addCyl(bdu, 0.016, 0.016, 0.036, 12, rx2 + ts * 0.034, bduY + 0.228, rz, M.copper);
      addHexBolt(bdu, rx2 + ts * 0.034, bduY + 0.245, rz, 0.014, 0.010);
    }
    // Control coil low-voltage connector on side
    addBox(bdu, 0.038, 0.028, 0.044, rx2 + 0.09, bduY + 0.055, rz, M.hvOrange);
  }

  // 1x Pre-charge Relay (预充继电器)
  addBox(bdu, 0.11, 0.11, 0.11, 1.24, bduY + 0.073, -0.14, M.plasticMid);
  addBox(bdu, 0.116, 0.020, 0.116, 1.24, bduY + 0.128, -0.14, M.ceramic);
  addCyl(bdu, 0.012, 0.012, 0.028, 10, 1.21, bduY + 0.150, -0.14, M.copper);
  addCyl(bdu, 0.012, 0.012, 0.028, 10, 1.27, bduY + 0.150, -0.14, M.copper);

  // 1x Main HV Ceramic Fuse (主熔断器)
  var fuseX = 1.47;
  var fuseZ = -0.54;
  addCyl(bdu, 0.042, 0.042, 0.24, 18, fuseX, bduY + 0.115, fuseZ, M.ceramic, Math.PI * 0.5, 0, 0);
  // End brass/copper ferrules & bolted L-brackets
  for (var fs = -1; fs <= 1; fs += 2) {
    addCyl(bdu, 0.046, 0.046, 0.036, 18, fuseX, bduY + 0.115, fuseZ + fs * 0.125, M.copper, Math.PI * 0.5, 0, 0);
    addBox(bdu, 0.052, 0.085, 0.014, fuseX, bduY + 0.068, fuseZ + fs * 0.150, M.copper);
    addBox(bdu, 0.062, 0.026, 0.058, fuseX, bduY + 0.031, fuseZ + fs * 0.165, M.ceramic);
    addHexBolt(bdu, fuseX, bduY + 0.050, fuseZ + fs * 0.172, 0.012, 0.010);
  }

  // 1x Pre-charge Power Resistor (金黄色带散热片铝壳预充电阻)
  var resX = 1.46;
  var resZ = -0.12;
  addBox(bdu, 0.088, 0.062, 0.20, resX, bduY + 0.052, resZ, M.brass);
  // Heat-sink fins along resistor housing
  for (var fi = -3; fi <= 3; fi++) {
    addBox(bdu, 0.098, 0.008, 0.19, resX, bduY + 0.030 + (fi + 3) * 0.0085, resZ, M.gold);
  }
  // Ceramic end-caps & mounting tabs
  addBox(bdu, 0.052, 0.040, 0.23, resX, bduY + 0.052, resZ, M.ceramic);
  addBox(bdu, 0.115, 0.010, 0.032, resX, bduY + 0.023, resZ - 0.11, M.brass);
  addBox(bdu, 0.115, 0.010, 0.032, resX, bduY + 0.023, resZ + 0.11, M.brass);

  // 1x Hall-effect Current Sensor (电流传感器)
  var senX = 1.38;
  var senZ = 0.04;
  // Rectangular toroidal core housing with aperture
  addBox(bdu, 0.13, 0.030, 0.068, senX, bduY + 0.034, senZ, M.icBlack);
  addBox(bdu, 0.13, 0.030, 0.068, senX, bduY + 0.128, senZ, M.icBlack);
  addBox(bdu, 0.032, 0.066, 0.068, senX - 0.049, bduY + 0.081, senZ, M.icBlack);
  addBox(bdu, 0.032, 0.066, 0.068, senX + 0.049, bduY + 0.081, senZ, M.icBlack);
  // Signal connector on top of current sensor
  addBox(bdu, 0.048, 0.024, 0.038, senX, bduY + 0.155, senZ, M.plasticMid);
  // Thick copper busbar passing through sensor aperture
  addBox(bdu, 0.042, 0.014, 0.22, senX, bduY + 0.081, senZ, M.copper);

  // Internal bent copper busbars & orange HV insulated links inside BDU
  addBox(bdu, 0.22, 0.010, 0.034, 1.36, bduY + 0.225, -0.68, M.copper);
  addBox(bdu, 0.12, 0.014, 0.038, 1.37, bduY + 0.225, -0.68, M.hvOrange);
  addBox(bdu, 0.22, 0.010, 0.034, 1.36, bduY + 0.225, -0.40, M.copper);
  addBox(bdu, 0.12, 0.014, 0.038, 1.37, bduY + 0.225, -0.40, M.hvOrange);
  // Vertical drop bar from relay to fuse
  addBox(bdu, 0.034, 0.11, 0.010, 1.47, bduY + 0.172, -0.68, M.copper);
  // Pre-charge orange jumper wire
  addTube(bdu, [
    [1.27, bduY + 0.152, -0.14],
    [1.36, bduY + 0.175, -0.18],
    [1.46, bduY + 0.085, -0.23]
  ], 0.008, M.hvOrange, 16, 8);
  addTube(bdu, [
    [1.21, bduY + 0.152, -0.14],
    [1.22, bduY + 0.215, -0.28],
    [1.26, bduY + 0.225, -0.40]
  ], 0.008, M.hvOrange, 16, 8);

  parts.push({ id: 'bdu', obj: bdu, ex: [0.76, 0.36, -0.34] });

  // =========================================================================
  // 8. BMS (电池管理主控板)
  // =========================================================================
  var bms = new THREE.Group();
  // Occupies front-right electronics bay: x = 1.12..1.58, z = 0.24..0.90
  var bmsX = 1.35;
  var bmsZ = 0.57;
  var pcbY = -0.105;

  // Brushed aluminum mounting carrier plate + 4 hex standoffs resting on tray floor (-0.178)
  addBox(bms, 0.46, 0.010, 0.66, bmsX, -0.130, bmsZ, M.aluFrame);
  var standoffs = [[-0.20, -0.29], [-0.20, 0.29], [0.20, -0.29], [0.20, 0.29]];
  for (var si = 0; si < standoffs.length; si++) {
    var sx = bmsX + standoffs[si][0];
    var sz2 = bmsZ + standoffs[si][1];
    addCyl(bms, 0.014, 0.014, 0.048, 6, sx, -0.154, sz2, M.brass);
    addCyl(bms, 0.011, 0.011, 0.020, 6, sx, -0.118, sz2, M.brass);
    addHexBolt(bms, sx, pcbY + 0.012, sz2, 0.011, 0.009);
  }

  // Multi-layer PCB with rounded corners (ExtrudeGeometry)
  var pcbShape = roundedRectShape(0.42, 0.62, 0.025);
  var pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2
  });
  var pcbMesh = new THREE.Mesh(pcbGeo, M.pcbGreen);
  pcbMesh.rotation.x = -Math.PI * 0.5;
  pcbMesh.position.set(bmsX, pcbY - 0.006, bmsZ);
  bms.add(pcbMesh);

  // Gold copper trace bus lines on PCB top
  for (var ti = -2; ti <= 2; ti++) {
    addBox(bms, 0.28, 0.002, 0.006, bmsX - 0.02, pcbY + 0.009, bmsZ + ti * 0.055, M.gold);
  }

  // Central automotive MCU chip (QFP square package + metallic lead frames)
  addBox(bms, 0.095, 0.016, 0.095, bmsX - 0.02, pcbY + 0.016, bmsZ - 0.02, M.icBlack);
  addBox(bms, 0.112, 0.006, 0.082, bmsX - 0.02, pcbY + 0.011, bmsZ - 0.02, M.aluBright);
  addBox(bms, 0.082, 0.006, 0.112, bmsX - 0.02, pcbY + 0.011, bmsZ - 0.02, M.aluBright);

  // Stamped silver EMI shield can over power/isolation stage
  addBox(bms, 0.14, 0.028, 0.16, bmsX - 0.09, pcbY + 0.022, bmsZ + 0.16, M.aluBright);
  addBox(bms, 0.12, 0.030, 0.14, bmsX - 0.09, pcbY + 0.022, bmsZ + 0.16, M.aluFrame);

  // 4x AFE / CAN / HVIL isolation ICs
  var icPos = [
    [-0.11, -0.18],
    [-0.11, -0.06],
    [0.09, -0.16],
    [0.09, 0.06]
  ];
  for (var ii = 0; ii < icPos.length; ii++) {
    addBox(bms, 0.052, 0.012, 0.068, bmsX + icPos[ii][0], pcbY + 0.014, bmsZ + icPos[ii][1], M.icBlack);
    addBox(bms, 0.062, 0.005, 0.056, bmsX + icPos[ii][0], pcbY + 0.010, bmsZ + icPos[ii][1], M.aluBright);
  }

  // Row of cylindrical SMD electrolytic capacitors & power inductors
  for (var capI = 0; capI < 5; capI++) {
    var czCap = bmsZ - 0.24 + capI * 0.048;
    addCyl(bms, 0.016, 0.016, 0.036, 14, bmsX + 0.13, pcbY + 0.026, czCap, M.aluBright);
    addCyl(bms, 0.0165, 0.0165, 0.006, 14, bmsX + 0.13, pcbY + 0.042, czCap, M.icBlack);
  }
  addBox(bms, 0.042, 0.028, 0.042, bmsX + 0.09, pcbY + 0.022, bmsZ + 0.18, M.plasticDark);
  addBox(bms, 0.042, 0.028, 0.042, bmsX + 0.09, pcbY + 0.022, bmsZ + 0.24, M.plasticDark);

  // 3x Automotive multi-pin header connectors along inner & front edges
  var hdrDefs = [
    { x: bmsX + 0.165, z: bmsZ - 0.18, mat: M.plasticDark },
    { x: bmsX + 0.165, z: bmsZ + 0.02, mat: M.coolantBlue },
    { x: bmsX + 0.165, z: bmsZ + 0.20, mat: M.plasticMid }
  ];
  for (var hi = 0; hi < hdrDefs.length; hi++) {
    var hd = hdrDefs[hi];
    addBox(bms, 0.055, 0.042, 0.12, hd.x, pcbY + 0.029, hd.z, hd.mat);
    for (var pin = -2; pin <= 2; pin++) {
      addBox(bms, 0.018, 0.005, 0.005, hd.x + 0.028, pcbY + 0.028, hd.z + pin * 0.018, M.gold);
    }
  }

  // Low-voltage daisy-chain harness pigtail curving from BMS toward cell bay
  addTube(bms, [
    [bmsX - 0.18, pcbY + 0.024, bmsZ - 0.22],
    [bmsX - 0.22, pcbY + 0.055, bmsZ - 0.26],
    [bmsX - 0.24, pcbY + 0.085, bmsZ - 0.14]
  ], 0.011, M.plasticDark, 18, 8);

  parts.push({ id: 'bms', obj: bms, ex: [0.76, 0.56, 0.44] });

  // =========================================================================
  // 9. HVCONN (高压连接器、低压接口和手动维修开关)
  // =========================================================================
  var hvconn = new THREE.Group();
  var frontFaceX = 1.782; // sits cleanly on outer front tray wall (x = 1.780)

  // 9a. Dual HV+ / HV- Shielded Orange Connectors (z = -0.60, -0.36)
  var hvZs = [-0.60, -0.36];
  for (var hvi = 0; hvi < hvZs.length; hvi++) {
    var hz = hvZs[hvi];
    var cg = new THREE.Group();
    cg.position.set(frontFaceX, -0.01, hz);

    // 4-bolt bulkhead flange
    addBox(cg, 0.018, 0.135, 0.135, 0.009, 0, 0, M.hvOrange);
    for (var fb1 = -1; fb1 <= 1; fb1 += 2) {
      for (var fb2 = -1; fb2 <= 1; fb2 += 2) {
        addHexBolt(cg, 0.022, fb1 * 0.048, fb2 * 0.048, 0.010, 0.008, 'x');
      }
    }
    // Shielded aluminum collar + cylindrical locking plug body
    addCyl(cg, 0.044, 0.048, 0.036, 18, 0.034, 0, 0, M.aluBright, 0, 0, Math.PI * 0.5);
    addCyl(cg, 0.040, 0.042, 0.082, 18, 0.088, 0, 0, M.hvOrange, 0, 0, Math.PI * 0.5);
    // CPA secondary lock tab & ribbed strain-relief boot
    addBox(cg, 0.045, 0.022, 0.036, 0.082, 0.046, 0, M.icBlack);
    addCyl(cg, 0.028, 0.034, 0.042, 16, 0.145, 0, 0, M.rubber, 0, 0, Math.PI * 0.5);

    // Orange high-voltage shielded cable stub curving downward
    addTube(cg, [
      [0.160, 0, 0],
      [0.215, -0.015, 0],
      [0.245, -0.085, 0]
    ], 0.018, M.hvOrange, 16, 10);

    hvconn.add(cg);
  }

  // 9b. MSD (Manual Service Disconnect / 手动维修开关) at z = +0.02
  var msd = new THREE.Group();
  msd.position.set(frontFaceX, 0.01, 0.02);
  // Bulkhead socket housing + seal
  addBox(msd, 0.024, 0.175, 0.195, 0.012, 0, 0, M.rubber);
  addBox(msd, 0.056, 0.155, 0.175, 0.044, 0, 0, M.hvOrange);
  for (var mb1 = -1; mb1 <= 1; mb1 += 2) {
    for (var mb2 = -1; mb2 <= 1; mb2 += 2) {
      addHexBolt(msd, 0.026, mb1 * 0.072, mb2 * 0.080, 0.009, 0.008, 'x');
    }
  }
  // Removable plug block + U-shaped pull lever handle
  addBox(msd, 0.068, 0.115, 0.135, 0.102, 0, 0, M.hvOrange);
  addBox(msd, 0.018, 0.026, 0.155, 0.120, 0.055, 0, M.icBlack); // lever lock bar
  addBox(msd, 0.055, 0.020, 0.022, 0.145, 0.045, -0.058, M.hvOrange);
  addBox(msd, 0.055, 0.020, 0.022, 0.145, 0.045, 0.058, M.hvOrange);
  addCyl(msd, 0.012, 0.012, 0.138, 12, 0.168, 0.045, 0, M.hvOrange, Math.PI * 0.5, 0, 0);
  // Metallic pivot pins on MSD sides
  addCyl(msd, 0.010, 0.010, 0.152, 10, 0.095, -0.02, 0, M.aluBright, Math.PI * 0.5, 0, 0);
  hvconn.add(msd);

  // 9c. Low-Voltage / CAN Automotive Signal Connector at z = +0.52
  var lvc = new THREE.Group();
  lvc.position.set(frontFaceX, -0.01, 0.52);
  addBox(lvc, 0.020, 0.125, 0.165, 0.010, 0, 0, M.plasticDark);
  for (var lb1 = -1; lb1 <= 1; lb1 += 2) {
    for (var lb2 = -1; lb2 <= 1; lb2 += 2) {
      addHexBolt(lvc, 0.024, lb1 * 0.045, lb2 * 0.064, 0.009, 0.008, 'x');
    }
  }
  addBox(lvc, 0.072, 0.088, 0.124, 0.054, 0, 0, M.icBlack);
  // Blue waterproof perimeter seal & gray cam-lock bail
  addBox(lvc, 0.012, 0.094, 0.130, 0.040, 0, 0, M.coolantBlue);
  addBox(lvc, 0.056, 0.014, 0.142, 0.070, 0.052, 0, M.aluDark);
  // Corrugated black LV cable loom exiting
  addTube(lvc, [
    [0.090, 0, 0],
    [0.145, -0.01, 0.01],
    [0.185, -0.065, 0.02]
  ], 0.015, M.rubber, 14, 8);
  hvconn.add(lvc);

  parts.push({ id: 'hvconn', obj: hvconn, ex: [1.22, 0.06, 0] });

  // =========================================================================
  // 10. VALVE (防爆平衡阀，4个：后壁2个 + 左右侧壁各1个)
  // =========================================================================
  function createExplosionValve() {
    var vg = new THREE.Group();
    // Base EPDM O-ring gasket (local y = 0 .. 0.008)
    addCyl(vg, 0.048, 0.048, 0.008, 20, 0, 0.004, 0, M.rubber);
    // Machined hex mounting body
    addCyl(vg, 0.046, 0.046, 0.022, 6, 0, 0.019, 0, M.aluBright);
    // Cylindrical valve throat
    addCyl(vg, 0.036, 0.038, 0.024, 20, 0, 0.040, 0, M.aluFrame);
    // Breathable ePTFE membrane disc recessed inside cap
    addCyl(vg, 0.030, 0.030, 0.006, 18, 0, 0.053, 0, M.icBlack);
    // Protective slotted stainless cap + radial vent ribs
    addCyl(vg, 0.042, 0.040, 0.014, 20, 0, 0.062, 0, M.bolt);
    for (var vr = 0; vr < 4; vr++) {
      var rib = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.008, 0.008), M.aluDark);
      rib.position.y = 0.055;
      rib.rotation.y = vr * Math.PI * 0.25;
      vg.add(rib);
    }
    return vg;
  }

  // Rear face valves (x = -1.782, facing -X)
  var rearValves = new THREE.Group();
  var rearValveZs = [-0.30, 0.54];
  for (var rv = 0; rv < rearValveZs.length; rv++) {
    var v1 = createExplosionValve();
    v1.rotation.z = Math.PI * 0.5;
    v1.position.set(-1.782, 0.02, rearValveZs[rv]);
    rearValves.add(v1);
  }
  parts.push({ id: 'valve', obj: rearValves, ex: [-0.82, -0.30, 0] });

  // Left & right side rail valves (z = ±1.102, facing ±Z)
  for (var vs = -1; vs <= 1; vs += 2) {
    var sideValveGrp = new THREE.Group();
    var v2 = createExplosionValve();
    v2.rotation.x = vs * Math.PI * 0.5;
    v2.position.set(-1.12, 0.02, vs * 1.102);
    sideValveGrp.add(v2);
    parts.push({ id: 'valve', obj: sideValveGrp, ex: [0, -0.30, vs * 0.72] });
  }

  // =========================================================================
  // 11. COVER (上盖，带加强筋，向上拆开)
  // =========================================================================
  var cover = new THREE.Group();

  // Underside EPDM perimeter sealing gasket (y = +0.176 .. +0.182)
  addBox(cover, 3.54, 0.006, 0.048, 0, 0.179, -1.045, M.rubber);
  addBox(cover, 3.54, 0.006, 0.048, 0, 0.179, 1.045, M.rubber);
  addBox(cover, 0.048, 0.006, 2.04, -1.715, 0.179, 0, M.rubber);
  addBox(cover, 0.048, 0.006, 2.04, 1.715, 0.179, 0, M.rubber);

  // Outer perimeter mounting flange (y = +0.182 .. +0.198)
  var flangeShape = roundedRectShape(3.56, 2.20, 0.07);
  var flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.003,
    bevelSegments: 2
  });
  var flangeMesh = new THREE.Mesh(flangeGeo, M.coverShell);
  flangeMesh.rotation.x = -Math.PI * 0.5;
  flangeMesh.position.y = 0.182;
  cover.add(flangeMesh);

  // Main raised beveled top shell (y = +0.198 .. +0.236)
  var domeShape = roundedRectShape(3.30, 1.94, 0.08);
  var domeGeo = new THREE.ExtrudeGeometry(domeShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.028,
    bevelSegments: 3
  });
  var domeMesh = new THREE.Mesh(domeGeo, M.coverShell);
  domeMesh.rotation.x = -Math.PI * 0.5;
  domeMesh.position.y = 0.200;
  cover.add(domeMesh);

  // Stamped stiffening ribs over the 3 cell bays (y = +0.236 .. +0.252)
  for (var cb2 = 0; cb2 < BAY_RANGES.length; cb2++) {
    var cmid = (BAY_RANGES[cb2][0] + BAY_RANGES[cb2][1]) * 0.5;
    for (var rz2 = -1; rz2 <= 1; rz2 += 2) {
      var bankMidZ = rz2 * 0.49;
      // Recessed/raised panel bead perimeter
      addBox(cover, 0.72, 0.012, 0.76, cmid, 0.240, bankMidZ, M.coverRib);
      // 3 parallel longitudinal stiffening ribs inside each bay panel
      for (var sr = -1; sr <= 1; sr++) {
        addBox(cover, 0.64, 0.014, 0.065, cmid, 0.246, bankMidZ + sr * 0.22, M.coverShell);
      }
      // Transverse tie-rib
      addBox(cover, 0.065, 0.014, 0.66, cmid, 0.246, bankMidZ, M.coverShell);
    }
  }

  // Longitudinal central spine rib & transverse crossbeam alignment ribs on cover
  addBox(cover, 2.58, 0.010, 0.055, -0.31, 0.241, 0, M.coverRib);
  addBox(cover, 0.048, 0.012, 1.84, -0.75, 0.242, 0, M.coverRib);
  addBox(cover, 0.048, 0.012, 1.84, 0.13, 0.242, 0, M.coverRib);

  // Raised front BDU/BMS service dome with X-ribs (x = +1.06 .. +1.58)
  addBox(cover, 0.50, 0.018, 1.78, 1.33, 0.244, 0, M.coverRib);
  for (var fr = -2; fr <= 2; fr++) {
    addBox(cover, 0.42, 0.010, 0.062, 1.33, 0.254, fr * 0.34, M.coverShell);
  }

  // Perimeter stainless hex flange bolts matching tray bosses
  for (var bx2 = -1.65; bx2 <= 1.66; bx2 += 0.33) {
    addHexBolt(cover, bx2, 0.206, -1.045, 0.013, 0.012);
    addHexBolt(cover, bx2, 0.206, 1.045, 0.013, 0.012);
  }
  for (var bz2 = -0.80; bz2 <= 0.81; bz2 += 0.32) {
    addHexBolt(cover, -1.715, 0.206, bz2, 0.013, 0.012);
    addHexBolt(cover, 1.715, 0.206, bz2, 0.013, 0.012);
  }

  parts.push({ id: 'cover', obj: cover, ex: [0, 1.56, 0] });

  return parts;
};
