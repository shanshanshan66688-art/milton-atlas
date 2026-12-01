window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.xfmr_gos = function (THREE) {
  var parts = [];

  // 1. MATERIALS PALETTE
  var mat = {
    dark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.72, roughness: 0.44 }),
    groove: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.58, roughness: 0.56 }),
    midDark: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.78, roughness: 0.36 }),
    mid: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.80, roughness: 0.30 }),
    midLight: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.84, roughness: 0.24 }),
    bright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.18 }),
    amorphous: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.96, roughness: 0.08 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    coating: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.12, roughness: 0.56 }),
    coatingSub: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.20, roughness: 0.44 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.26, roughness: 0.38 })
  };

  // 2. GEOMETRY & HARDWARE HELPERS
  function addMesh(parent, geom, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geom, material);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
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
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function makeExtrude(shape, depth, bevel, bevelSize, curveSegs) {
    var opts = {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.002) : 0,
      bevelSize: bevel ? (bevelSize || 0.002) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 8
    };
    var g = new THREE.ExtrudeGeometry(shape, opts);
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function addChamferBox(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.4, hh * 0.4);
    var s = makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return addMesh(parent, makeExtrude(s, d, false, 0, 4), material, x, y, z, rx, ry, rz);
  }

  function makeRingGeom(rOut, rIn, depth, segs, bevel) {
    var s = new THREE.Shape();
    s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    var h = new THREE.Path();
    h.absarc(0, 0, rIn, 0, Math.PI * 2, true);
    s.holes.push(h);
    return makeExtrude(s, depth, !!bevel, bevel || 0.002, segs || 16);
  }

  function addBolt(parent, r, len, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var m = material || mat.bright;
    var hh = r * 1.3;
    var hr = r * 1.9;
    var wr = r * 2.2;
    var wh = r * 0.35;
    addCyl(g, r, r, len, 8, m, 0, 0, 0);
    addCyl(g, hr, hr, hh, 6, m, 0, len * 0.5 + hh * 0.5, 0);
    addCyl(g, wr, wr, wh, 8, mat.midLight, 0, len * 0.5 - wh * 0.5, 0);
    if (withNut) {
      addCyl(g, wr, wr, wh, 8, mat.midLight, 0, -len * 0.5 + wh * 0.5, 0);
      addCyl(g, hr, hr, hh, 6, m, 0, -len * 0.5 - hh * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  function addCornerBolts(parent, cx, y, cz, dx, dz, r, len, material) {
    var offs = [[-dx, -dz], [dx, -dz], [-dx, dz], [dx, dz]];
    for (var i = 0; i < offs.length; i++) {
      addBolt(parent, r, len, false, material || mat.bright, cx + offs[i][0], y, cz + offs[i][1]);
    }
  }

  function addFootPlate(parent, cx, yBase, cz, w, h, d, material) {
    addChamferBox(parent, w, h, d, 0.018, material || mat.dark, cx, yBase + h * 0.5, cz, Math.PI * 0.5, 0, 0);
    addBox(parent, w - 0.04, h * 0.55, d - 0.04, mat.midDark, cx, yBase + h + h * 0.25, cz);
    addCornerBolts(parent, cx, yBase + h + 0.008, cz, w * 0.42, d * 0.40, 0.009, 0.024, mat.bright);
  }

  function addRollWithJournals(parent, r, bodyLen, journalR, journalLen, material, x, y, z) {
    addCyl(parent, r, r, bodyLen, 16, material, x, y, z, Math.PI * 0.5, 0, 0);
    addCyl(parent, r * 0.94, r, 0.010, 16, mat.midLight, x, y, z + bodyLen * 0.5 + 0.005, Math.PI * 0.5, 0, 0);
    addCyl(parent, r, r * 0.94, 0.010, 16, mat.midLight, x, y, z - bodyLen * 0.5 - 0.005, Math.PI * 0.5, 0, 0);
    addCyl(parent, journalR, journalR, bodyLen + journalLen * 2, 12, mat.bright, x, y, z, Math.PI * 0.5, 0, 0);
  }

  function addHandwheel(parent, R, rTube, spokes, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    addMesh(g, new THREE.TorusGeometry(R, rTube, 8, 16), material || mat.bright, 0, 0, 0, Math.PI * 0.5, 0, 0);
    addCyl(g, rTube * 2.2, rTube * 2.4, rTube * 2.8, 10, mat.dark, 0, 0, 0);
    for (var i = 0; i < spokes; i++) {
      var a = (i / spokes) * Math.PI * 2;
      addCyl(g, rTube * 0.72, rTube * 0.72, R * 0.92, 8, material || mat.bright,
        Math.cos(a) * R * 0.46, 0, Math.sin(a) * R * 0.46, 0, -a, Math.PI * 0.5);
    }
    parent.add(g);
    return g;
  }

  function addTube(parent, pts, radius, segs, radSegs, material) {
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
    var geom = new THREE.TubeGeometry(curve, segs || 18, radius, radSegs || 8, false);
    return addMesh(parent, geom, material, 0, 0, 0);
  }

  // Layout anchors (4x2 process grid centered at origin, within 4x4x4)
  var BASE_Y = -0.60;
  var ROW_BACK = -0.64;
  var ROW_FRONT = 0.64;
  var COL_X = [-1.42, -0.46, 0.48, 1.42];

  // =========================================================================
  // 3. PART 1: COLD ROLLING MILL (id = 'cold')
  //    Multi-roll cluster (2 work + 2 intermediate + 2 backup + 2 side backup)
  // =========================================================================
  function buildColdRollingMill() {
    var cx = COL_X[0];
    var cz = ROW_BACK;
    var exBase = [-0.78, -0.06, -0.62];

    // Sub-group A: Bedplate, twin closed-window mill housings, screw-downs & guides
    var gFrame = new THREE.Group();
    addFootPlate(gFrame, cx, BASE_Y, cz, 0.86, 0.052, 0.78, mat.dark);

    // Side structural rails along X on bedplate
    for (var sz = -1; sz <= 1; sz += 2) {
      addBox(gFrame, 0.80, 0.032, 0.070, mat.midDark, cx, BASE_Y + 0.088, cz + sz * 0.25);
    }

    // Twin vertical mill stand housings with central chock window
    var hOuter = makePolyShape([
      [-0.25, 0.0], [0.25, 0.0], [0.25, 0.90], [0.18, 0.96],
      [-0.18, 0.96], [-0.25, 0.90]
    ]);
    var hWin = new THREE.Path();
    hWin.moveTo(-0.145, 0.14);
    hWin.lineTo(0.145, 0.14);
    hWin.lineTo(0.145, 0.78);
    hWin.lineTo(-0.145, 0.78);
    hWin.closePath();
    hOuter.holes.push(hWin);
    var housingGeom = makeExtrude(hOuter, 0.068, true, 0.004, 6);

    for (var hz = -1; hz <= 1; hz += 2) {
      var zH = cz + hz * 0.25;
      addMesh(gFrame, housingGeom, mat.midDark, cx, BASE_Y + 0.09, zH);
      // Vertical stiffening ribs on outer housing columns
      for (var sx = -1; sx <= 1; sx += 2) {
        addBox(gFrame, 0.022, 0.76, 0.018, mat.dark, cx + sx * 0.20, BASE_Y + 0.50, zH + hz * 0.042);
        // Housing base gusset brackets
        addBox(gFrame, 0.065, 0.11, 0.018, mat.dark, cx + sx * 0.28, BASE_Y + 0.15, zH);
        addBolt(gFrame, 0.008, 0.032, false, mat.bright, cx + sx * 0.29, BASE_Y + 0.11, zH + hz * 0.025);
      }
      // Top hydraulic screw-down cylinder + locking collar
      addCyl(gFrame, 0.056, 0.064, 0.13, 12, mat.dark, cx, BASE_Y + 1.11, zH);
      addCyl(gFrame, 0.032, 0.032, 0.09, 10, mat.bright, cx, BASE_Y + 1.21, zH);
      addCyl(gFrame, 0.046, 0.046, 0.018, 6, mat.midLight, cx, BASE_Y + 1.18, zH);
    }

    // Upper tie-beam bridge connecting front & rear housings
    addChamferBox(gFrame, 0.30, 0.056, 0.44, 0.012, mat.dark, cx, BASE_Y + 1.01, cz);
    addBox(gFrame, 0.14, 0.036, 0.38, mat.midLight, cx, BASE_Y + 1.055, cz);
    addCornerBolts(gFrame, cx, BASE_Y + 1.06, cz, 0.10, 0.16, 0.007, 0.022, mat.bright);

    // Hydraulic balance line connecting the two screw-down cylinders
    addTube(gFrame, [
      new THREE.Vector3(cx + 0.05, BASE_Y + 1.14, cz - 0.25),
      new THREE.Vector3(cx + 0.08, BASE_Y + 1.19, cz),
      new THREE.Vector3(cx + 0.05, BASE_Y + 1.14, cz + 0.25)
    ], 0.009, 14, 6, mat.copper);

    // Entry (-X) and exit (+X) strip guide tables with side guide rollers
    for (var side = -1; side <= 1; side += 2) {
      var gx = cx + side * 0.34;
      addBox(gFrame, 0.16, 0.026, 0.40, mat.midDark, gx, BASE_Y + 0.505, cz);
      // Support posts from bedplate to guide table
      addBox(gFrame, 0.026, 0.41, 0.036, mat.dark, gx + side * 0.04, BASE_Y + 0.30, cz - 0.16);
      addBox(gFrame, 0.026, 0.41, 0.036, mat.dark, gx + side * 0.04, BASE_Y + 0.30, cz + 0.16);
      // Horizontal guide roller
      addCyl(gFrame, 0.020, 0.020, 0.36, 12, mat.bright, gx - side * 0.02, BASE_Y + 0.532, cz, Math.PI * 0.5, 0, 0);
      // Vertical edge guide pins
      addCyl(gFrame, 0.012, 0.012, 0.056, 8, mat.midLight, gx + side * 0.03, BASE_Y + 0.545, cz - 0.175);
      addCyl(gFrame, 0.012, 0.012, 0.056, 8, mat.midLight, gx + side * 0.03, BASE_Y + 0.545, cz + 0.175);
    }

    parts.push({ id: 'cold', obj: gFrame, ex: exBase });

    // Sub-group B: Multi-roll cluster & bearing chocks
    var gRolls = new THREE.Group();
    var yPass = BASE_Y + 0.552;
    var rollLen = 0.40;

    // 2 small bright work rolls directly pinching the pass line
    for (var sy = -1; sy <= 1; sy += 2) {
      addRollWithJournals(gRolls, 0.038, rollLen, 0.020, 0.085, mat.bright, cx, yPass + sy * 0.046, cz);
      // 2 intermediate rolls above/below work rolls
      addRollWithJournals(gRolls, 0.058, rollLen, 0.028, 0.085, mat.midLight, cx, yPass + sy * 0.142, cz);
      // 2 heavy backup rolls at top & bottom of cluster
      addRollWithJournals(gRolls, 0.084, rollLen, 0.038, 0.085, mat.mid, cx, yPass + sy * 0.284, cz);
      // 2 lateral side-support backup rolls flanking each work roll (Sendzimir cluster)
      for (var sx2 = -1; sx2 <= 1; sx2 += 2) {
        addRollWithJournals(gRolls, 0.034, rollLen, 0.016, 0.075, mat.midLight,
          cx + sx2 * 0.074, yPass + sy * 0.068, cz);
      }
    }

    // Bearing chock blocks seated in front & rear housing windows
    var chockSpecs = [
      { y: yPass + 0.284, w: 0.24, h: 0.145, m: mat.dark },
      { y: yPass - 0.284, w: 0.24, h: 0.145, m: mat.dark },
      { y: yPass + 0.142, w: 0.22, h: 0.105, m: mat.midDark },
      { y: yPass - 0.142, w: 0.22, h: 0.105, m: mat.midDark },
      { y: yPass + 0.046, w: 0.20, h: 0.068, m: mat.midLight },
      { y: yPass - 0.046, w: 0.20, h: 0.068, m: mat.midLight }
    ];
    for (var ci = 0; ci < chockSpecs.length; ci++) {
      var cs = chockSpecs[ci];
      for (var czs = -1; czs <= 1; czs += 2) {
        var zC = cz + czs * 0.25;
        addChamferBox(gRolls, cs.w, cs.h, 0.076, 0.008, cs.m, cx, cs.y, zC);
        // End bearing cap plate + 2 bolts on outer face
        addCyl(gRolls, cs.h * 0.36, cs.h * 0.36, 0.016, 12, mat.midLight, cx, cs.y, zC + czs * 0.044, Math.PI * 0.5, 0, 0);
        addBolt(gRolls, 0.005, 0.018, false, mat.bright, cx - cs.w * 0.36, cs.y, zC + czs * 0.042, Math.PI * 0.5, 0, 0);
        addBolt(gRolls, 0.005, 0.018, false, mat.bright, cx + cs.w * 0.36, cs.y, zC + czs * 0.042, Math.PI * 0.5, 0, 0);
      }
    }

    // Drive coupling sleeves on -Z rear side of work rolls
    for (var dy = -1; dy <= 1; dy += 2) {
      addCyl(gRolls, 0.028, 0.028, 0.075, 10, mat.dark, cx, yPass + dy * 0.046, cz - 0.34, Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'cold', obj: gRolls, ex: [-0.78, 0.26, -0.62] });

    // Sub-group C: Silicon steel strip showing thickness reduction through roll bite
    var gStrip = new THREE.Group();
    var stripShape = makePolyShape([
      [-0.45, -0.010], [-0.04, -0.010], [0.04, -0.0045], [0.45, -0.0045],
      [0.45, 0.0045], [0.04, 0.0045], [-0.04, 0.010], [-0.45, 0.010]
    ]);
    var stripGeom = makeExtrude(stripShape, 0.32, false, 0, 2);
    addMesh(gStrip, stripGeom, mat.mid, cx, yPass, cz);
    // Subtle rolling-sheen highlight band on exit (rolled) half
    addBox(gStrip, 0.38, 0.0105, 0.30, mat.bright, cx + 0.24, yPass, cz);
    parts.push({ id: 'cold', obj: gStrip, ex: [-0.78, 0.04, -0.36] });
  }

  // =========================================================================
  // 4. PART 2: BELL-TYPE ANNEALING FURNACE (id = 'anneal')
  //    Hearth base, copper radiant heating elements, upright coil, cutaway bell
  // =========================================================================
  function buildAnnealingFurnace() {
    var cx = COL_X[1];
    var cz = ROW_BACK;

    // Sub-group A: Hearth base pedestal, convector plate, gas manifold & copper heating elements
    var gBase = new THREE.Group();
    // Square heavy foundation pad + circular hearth deck
    addFootPlate(gBase, cx, BASE_Y, cz, 0.78, 0.046, 0.78, mat.dark);
    addCyl(gBase, 0.36, 0.38, 0.11, 16, mat.midDark, cx, BASE_Y + 0.115, cz);
    // Annular water-cooled seal flange ring
    addMesh(gBase, makeRingGeom(0.39, 0.33, 0.026, 16, 0.003), mat.midLight, cx, BASE_Y + 0.178, cz, Math.PI * 0.5, 0, 0);

    // 8 radial stiffening gussets around hearth cylinder
    for (var gi = 0; gi < 8; gi++) {
      var ga = (gi / 8) * Math.PI * 2;
      addBox(gBase, 0.055, 0.095, 0.018, mat.dark,
        cx + Math.cos(ga) * 0.36, BASE_Y + 0.11, cz + Math.sin(ga) * 0.36, 0, -ga, 0);
    }

    // Ribbed convector base plate for upright coil
    addCyl(gBase, 0.25, 0.25, 0.024, 16, mat.midLight, cx, BASE_Y + 0.184, cz);
    for (var ri = 0; ri < 6; ri++) {
      var ra = (ri / 6) * Math.PI;
      addBox(gBase, 0.46, 0.014, 0.018, mat.dark, cx, BASE_Y + 0.200, cz, 0, ra, 0);
    }

    // Protective atmosphere (H2/N2) gas inlet manifold pipe on -X/+Z side
    addTube(gBase, [
      new THREE.Vector3(cx - 0.36, BASE_Y + 0.11, cz + 0.14),
      new THREE.Vector3(cx - 0.41, BASE_Y + 0.11, cz + 0.22),
      new THREE.Vector3(cx - 0.38, BASE_Y + 0.22, cz + 0.28)
    ], 0.014, 14, 8, mat.midLight);
    addCyl(gBase, 0.026, 0.026, 0.014, 10, mat.dark, cx - 0.38, BASE_Y + 0.23, cz + 0.28);

    // Copper radiant heating elements (6 vertical U-loops around coil perimeter + lower copper bus ring)
    addMesh(gBase, new THREE.TorusGeometry(0.295, 0.011, 8, 16), mat.copper, cx, BASE_Y + 0.215, cz, Math.PI * 0.5, 0, 0);
    var heaterR = 0.295;
    for (var hi = 0; hi < 6; hi++) {
      var ha = -0.35 + (hi / 6) * Math.PI * 2;
      var a1 = ha - 0.12;
      var a2 = ha + 0.12;
      var hBot = BASE_Y + 0.215;
      var hTop = BASE_Y + 0.695;
      addTube(gBase, [
        new THREE.Vector3(cx + Math.cos(a1) * heaterR, hBot, cz + Math.sin(a1) * heaterR),
        new THREE.Vector3(cx + Math.cos(a1) * heaterR, hTop - 0.04, cz + Math.sin(a1) * heaterR),
        new THREE.Vector3(cx + Math.cos(ha) * heaterR, hTop, cz + Math.sin(ha) * heaterR),
        new THREE.Vector3(cx + Math.cos(a2) * heaterR, hTop - 0.04, cz + Math.sin(a2) * heaterR),
        new THREE.Vector3(cx + Math.cos(a2) * heaterR, hBot, cz + Math.sin(a2) * heaterR)
      ], 0.011, 16, 6, mat.copper);
      // Standoff ceramic-gray insulator clip at mid-height
      addCyl(gBase, 0.015, 0.015, 0.028, 8, mat.midLight,
        cx + Math.cos(ha) * (heaterR + 0.016), BASE_Y + 0.45, cz + Math.sin(ha) * (heaterR + 0.016),
        0, -ha, Math.PI * 0.5);
    }

    // External copper power terminal box on front-left hearth edge
    addChamferBox(gBase, 0.09, 0.075, 0.065, 0.008, mat.dark, cx - 0.34, BASE_Y + 0.12, cz - 0.22);
    addCyl(gBase, 0.012, 0.012, 0.045, 8, mat.copper, cx - 0.36, BASE_Y + 0.13, cz - 0.25, Math.PI * 0.5, 0, 0);
    addCyl(gBase, 0.012, 0.012, 0.045, 8, mat.copper, cx - 0.32, BASE_Y + 0.13, cz - 0.25, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'anneal', obj: gBase, ex: [-0.26, -0.10, -0.62] });

    // Sub-group B: Upright silicon steel coil seated on convector plate
    var gCoil = new THREE.Group();
    var coilY = BASE_Y + 0.43;
    var coilH = 0.42;
    // Inner slotted core support sleeve
    addMesh(gCoil, makeRingGeom(0.088, 0.074, coilH + 0.02, 16, 0.002), mat.dark, cx, coilY, cz, Math.PI * 0.5, 0, 0);
    // 5 concentric vertical wound wraps (visible laminated top/bottom edges)
    var rSteps = [0.095, 0.125, 0.155, 0.185, 0.215];
    for (var wi = 0; wi < rSteps.length; wi++) {
      var wMat = (wi % 3 === 0) ? mat.mid : ((wi % 3 === 1) ? mat.midLight : mat.midDark);
      addMesh(gCoil, makeRingGeom(rSteps[wi] + 0.026, rSteps[wi], coilH - wi * 0.004, 16, 0.0018),
        wMat, cx, coilY, cz, Math.PI * 0.5, 0, 0);
    }
    // Top convector crown ring + lifting eye pins
    addMesh(gCoil, makeRingGeom(0.238, 0.092, 0.020, 16, 0.002), mat.midLight, cx, coilY + coilH * 0.5 + 0.014, cz, Math.PI * 0.5, 0, 0);
    parts.push({ id: 'anneal', obj: gCoil, ex: [-0.26, 0.16, -0.62] });

    // Sub-group C: Half-cutaway outer bell hood (raised slightly & 215-deg sector so interior is visible)
    var gBell = new THREE.Group();
    var bellY0 = BASE_Y + 0.21;
    var bellH = 0.68;
    var phiStart = Math.PI * 0.62;
    var phiLen = Math.PI * 1.28;

    // Outer steel bell shell (cutaway cylinder + domed cap)
    var outerShell = new THREE.CylinderGeometry(0.365, 0.372, bellH, 16, 1, true, phiStart, phiLen);
    addMesh(gBell, outerShell, mat.midDark, cx, bellY0 + bellH * 0.5, cz);
    // Inner refractory thermal wall (slightly smaller radius)
    var innerShell = new THREE.CylinderGeometry(0.332, 0.338, bellH, 16, 1, true, phiStart, phiLen);
    addMesh(gBell, innerShell, mat.dark, cx, bellY0 + bellH * 0.5, cz);

    // Cutaway cross-section vertical end-wall caps sealing outer & inner shells
    var cutAngles = [phiStart, phiStart + phiLen];
    for (var ca = 0; ca < cutAngles.length; ca++) {
      var ang = cutAngles[ca];
      var rMid = 0.352;
      addBox(gBell, 0.036, bellH, 0.014, mat.midLight,
        cx + Math.sin(ang) * rMid, bellY0 + bellH * 0.5, cz + Math.cos(ang) * rMid, 0, ang, 0);
    }

    // Domed bell top (LatheGeometry partial revolution matching cutaway sector)
    var domePts = [
      new THREE.Vector2(0.365, 0.0),
      new THREE.Vector2(0.355, 0.055),
      new THREE.Vector2(0.305, 0.115),
      new THREE.Vector2(0.210, 0.160),
      new THREE.Vector2(0.095, 0.180),
      new THREE.Vector2(0.000, 0.185)
    ];
    var domeGeom = new THREE.LatheGeometry(domePts, 16, phiStart, phiLen);
    addMesh(gBell, domeGeom, mat.midDark, cx, bellY0 + bellH, cz);

    // Horizontal circumferential stiffening ribs around bell exterior
    var ribYs = [bellY0 + 0.02, bellY0 + 0.24, bellY0 + 0.48, bellY0 + 0.67];
    for (var ry = 0; ry < ribYs.length; ry++) {
      var ribGeom = new THREE.CylinderGeometry(0.386, 0.386, 0.024, 16, 1, false, phiStart, phiLen);
      addMesh(gBell, ribGeom, mat.midLight, cx, ribYs[ry], cz);
    }

    // Bottom clamping latches along the bell skirt
    for (var li = 0; li < 5; li++) {
      var la = phiStart + 0.12 + (li / 4) * (phiLen - 0.24);
      var lx = cx + Math.sin(la) * 0.392;
      var lz = cz + Math.cos(la) * 0.392;
      addBox(gBell, 0.030, 0.068, 0.028, mat.dark, lx, bellY0 + 0.02, lz, 0, la, 0);
      addBolt(gBell, 0.007, 0.042, false, mat.bright, lx, bellY0 + 0.055, lz);
    }

    // Top exhaust vent stack & twin heavy lifting lugs
    addCyl(gBell, 0.052, 0.058, 0.11, 12, mat.dark, cx, bellY0 + bellH + 0.21, cz);
    addCyl(gBell, 0.072, 0.072, 0.018, 12, mat.midLight, cx, bellY0 + bellH + 0.268, cz);
    var lugShape = makePolyShape([[-0.038, 0], [0.038, 0], [0.026, 0.078], [-0.026, 0.078]]);
    var lugHole = new THREE.Path();
    lugHole.absarc(0, 0.048, 0.014, 0, Math.PI * 2, true);
    lugShape.holes.push(lugHole);
    var lugGeom = makeExtrude(lugShape, 0.018, true, 0.002, 8);
    addMesh(gBell, lugGeom, mat.midLight, cx - 0.21, bellY0 + bellH + 0.11, cz - 0.06);
    addMesh(gBell, lugGeom, mat.midLight, cx + 0.04, bellY0 + bellH + 0.11, cz - 0.22, 0, Math.PI * 0.5, 0);

    parts.push({ id: 'anneal', obj: gBell, ex: [-0.26, 0.62, -0.62] });
  }

  // =========================================================================
  // 5. PART 3: ROTARY DISC SLITTER (id = 'slit')
  //    Upper & lower cutter arbors with interleaved knives, 1 wide -> 4 narrow strips
  // =========================================================================
  function buildRotarySlitter() {
    var cx = COL_X[2];
    var cz = ROW_BACK;
    var yPass = BASE_Y + 0.44;

    // Sub-group A: Bedplate, twin housings, screw-down handwheels, entry & exit comb guides
    var gFrame = new THREE.Group();
    addFootPlate(gFrame, cx, BASE_Y, cz, 0.84, 0.050, 0.78, mat.dark);

    // Twin side arbor housings (front & rear along Z)
    for (var sz = -1; sz <= 1; sz += 2) {
      var zH = cz + sz * 0.255;
      addChamferBox(gFrame, 0.28, 0.68, 0.074, 0.014, mat.midDark, cx, BASE_Y + 0.41, zH);
      // Recessed bearing pocket trim
      addBox(gFrame, 0.18, 0.36, 0.016, mat.dark, cx, yPass, zH + sz * 0.038);
      // Top screw-down cap & handwheel
      addBox(gFrame, 0.22, 0.036, 0.088, mat.dark, cx, BASE_Y + 0.768, zH);
      addCyl(gFrame, 0.018, 0.018, 0.095, 10, mat.bright, cx, BASE_Y + 0.83, zH);
      addHandwheel(gFrame, 0.072, 0.010, 4, mat.midLight, cx, BASE_Y + 0.885, zH);
      // Housing base gussets & anchor bolts
      for (var sx = -1; sx <= 1; sx += 2) {
        addBox(gFrame, 0.055, 0.10, 0.020, mat.dark, cx + sx * 0.165, BASE_Y + 0.12, zH);
        addBolt(gFrame, 0.008, 0.028, false, mat.bright, cx + sx * 0.165, BASE_Y + 0.09, zH + sz * 0.022);
      }
    }

    // Upper tie-rod & lower tie-beam spanning between housings
    addCyl(gFrame, 0.016, 0.016, 0.56, 10, mat.bright, cx - 0.09, BASE_Y + 0.72, cz, Math.PI * 0.5, 0, 0);
    addCyl(gFrame, 0.016, 0.016, 0.56, 10, mat.bright, cx + 0.09, BASE_Y + 0.72, cz, Math.PI * 0.5, 0, 0);
    addBox(gFrame, 0.22, 0.052, 0.46, mat.dark, cx, BASE_Y + 0.12, cz);

    // Entry (-X) pinch guide frame
    var xIn = cx - 0.31;
    addBox(gFrame, 0.12, 0.026, 0.46, mat.midDark, xIn, yPass - 0.032, cz);
    addCyl(gFrame, 0.020, 0.020, 0.42, 12, mat.bright, xIn, yPass - 0.016, cz, Math.PI * 0.5, 0, 0);
    for (var ez = -1; ez <= 1; ez += 2) {
      addBox(gFrame, 0.032, 0.34, 0.036, mat.dark, xIn, BASE_Y + 0.24, cz + ez * 0.22);
      addBox(gFrame, 0.065, 0.044, 0.018, mat.midLight, xIn, yPass + 0.01, cz + ez * 0.205);
    }

    // Exit (+X) strip separator comb frame (separates the 4 narrow slit strips)
    var xOut = cx + 0.31;
    addCyl(gFrame, 0.018, 0.018, 0.48, 10, mat.bright, xOut, yPass + 0.046, cz, Math.PI * 0.5, 0, 0);
    addCyl(gFrame, 0.018, 0.018, 0.48, 10, mat.midLight, xOut, yPass - 0.024, cz, Math.PI * 0.5, 0, 0);
    for (var oz = -1; oz <= 1; oz += 2) {
      addBox(gFrame, 0.032, 0.38, 0.036, mat.dark, xOut, BASE_Y + 0.26, cz + oz * 0.23);
    }
    // 5 separator guide discs on exit comb shaft
    var sepZs = [-0.195, -0.098, 0.0, 0.098, 0.195];
    for (var si = 0; si < sepZs.length; si++) {
      addCyl(gFrame, 0.042, 0.042, 0.010, 12, mat.dark, xOut, yPass + 0.046, cz + sepZs[si], Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'slit', obj: gFrame, ex: [0.26, -0.06, -0.62] });

    // Sub-group B: Upper & lower cutter arbors with interleaved rotary disc knives
    var gArbors = new THREE.Group();
    var arborY = 0.072;
    var arborLen = 0.62;
    // Upper and lower steel shafts
    addCyl(gArbors, 0.032, 0.032, arborLen, 14, mat.bright, cx, yPass + arborY, cz, Math.PI * 0.5, 0, 0);
    addCyl(gArbors, 0.032, 0.032, arborLen, 14, mat.bright, cx, yPass - arborY, cz, Math.PI * 0.5, 0, 0);
    // Bearing locknuts & rear drive gears
    for (var ay = -1; ay <= 1; ay += 2) {
      var yy = yPass + ay * arborY;
      addCyl(gArbors, 0.044, 0.044, 0.024, 6, mat.midLight, cx, yy, cz + 0.295, Math.PI * 0.5, 0, 0);
      addCyl(gArbors, 0.056, 0.056, 0.030, 14, mat.dark, cx, yy, cz - 0.315, Math.PI * 0.5, 0, 0);
    }

    // 5 interleaved pairs of circular slitter knives (shear lines at z = -0.18, -0.09, 0, 0.09, 0.18)
    var cutZs = [-0.184, -0.092, 0.0, 0.092, 0.184];
    for (var ki = 0; ki < cutZs.length; ki++) {
      var kz = cz + cutZs[ki];
      // Upper knife slightly offset to -Z side of shear plane, lower knife to +Z side
      addCyl(gArbors, 0.080, 0.080, 0.012, 16, mat.bright, cx, yPass + arborY, kz - 0.006, Math.PI * 0.5, 0, 0);
      addCyl(gArbors, 0.056, 0.056, 0.018, 12, mat.midDark, cx, yPass + arborY, kz - 0.016, Math.PI * 0.5, 0, 0);

      addCyl(gArbors, 0.080, 0.080, 0.012, 16, mat.bright, cx, yPass - arborY, kz + 0.006, Math.PI * 0.5, 0, 0);
      addCyl(gArbors, 0.056, 0.056, 0.018, 12, mat.midDark, cx, yPass - arborY, kz + 0.016, Math.PI * 0.5, 0, 0);
    }
    // Stripper spacer sleeves between knives
    var spZs = [-0.138, -0.046, 0.046, 0.138];
    for (var spi = 0; spi < spZs.length; spi++) {
      addCyl(gArbors, 0.062, 0.062, 0.058, 12, mat.dark, cx, yPass + arborY, cz + spZs[spi], Math.PI * 0.5, 0, 0);
      addCyl(gArbors, 0.062, 0.062, 0.058, 12, mat.dark, cx, yPass - arborY, cz + spZs[spi], Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'slit', obj: gArbors, ex: [0.26, 0.24, -0.62] });

    // Sub-group C: Wide incoming strip split into 4 cleanly separated narrow outgoing strips
    var gStrips = new THREE.Group();
    // Wide incoming steel strip (entry -X up to knife shear line)
    addBox(gStrips, 0.43, 0.009, 0.368, mat.mid, cx - 0.215, yPass, cz);
    // 4 narrow outgoing strips fanned cleanly apart along Z & subtle Y stagger
    var narrowZs = [-0.146, -0.049, 0.049, 0.146];
    var narrowFan = [-0.012, -0.004, 0.004, 0.012];
    for (var ni = 0; ni < narrowZs.length; ni++) {
      var nz = cz + narrowZs[ni];
      var sMat = (ni % 2 === 0) ? mat.midLight : mat.mid;
      // Straight shear-exit segment
      addBox(gStrips, 0.22, 0.009, 0.076, sMat, cx + 0.11, yPass, nz);
      // Slightly fanned outgoing tail past separator comb
      addBox(gStrips, 0.24, 0.009, 0.076, sMat, cx + 0.33, yPass + (ni % 2 === 0 ? 0.006 : -0.004), nz + narrowFan[ni], 0, -narrowFan[ni] * 1.4, 0);
    }
    parts.push({ id: 'slit', obj: gStrips, ex: [0.26, 0.04, -0.36] });
  }

  // =========================================================================
  // 6. PART 4: FINISHED GOES COIL + UNWOUND FLAT STRIP (id = 'coil')
  //    Hollow bore, layered wound edges, packaging straps, unwound flat strip
  // =========================================================================
  function buildFinishedCoil() {
    var cx = COL_X[3];
    var cz = ROW_BACK;
    var coilX = cx - 0.14;
    var coilY = BASE_Y + 0.42;

    // Sub-group A: Heavy steel coil cradle V-saddle & front guide-roller pedestal
    var gCradle = new THREE.Group();
    addFootPlate(gCradle, cx, BASE_Y, cz, 0.86, 0.048, 0.72, mat.dark);

    // Twin angled V-saddle chock walls cradling the coil
    var saddleShape = makePolyShape([
      [-0.27, 0.0], [0.27, 0.0], [0.27, 0.22], [0.18, 0.22],
      [0.06, 0.085], [-0.06, 0.085], [-0.18, 0.22], [-0.27, 0.22]
    ]);
    var saddleGeom = makeExtrude(saddleShape, 0.036, true, 0.003, 4);
    for (var sz = -1; sz <= 1; sz += 2) {
      addMesh(gCradle, saddleGeom, mat.midDark, coilX, BASE_Y + 0.068, cz + sz * 0.16);
      // Saddle tie-beams
      addBox(gCradle, 0.048, 0.08, 0.30, mat.dark, coilX + sz * 0.21, BASE_Y + 0.14, cz);
    }
    // Protective rubber/dark wear pads on saddle V-faces
    addBox(gCradle, 0.14, 0.016, 0.36, mat.groove, coilX - 0.13, BASE_Y + 0.21, cz, 0, 0, -0.78);
    addBox(gCradle, 0.14, 0.016, 0.36, mat.groove, coilX + 0.13, BASE_Y + 0.21, cz, 0, 0, 0.78);

    // Outfeed guide roller pedestal supporting unwound flat strip at +X
    var rx = cx + 0.28;
    for (var rz = -1; rz <= 1; rz += 2) {
      addBox(gCradle, 0.052, 0.145, 0.042, mat.midDark, rx, BASE_Y + 0.135, cz + rz * 0.22);
      addBolt(gCradle, 0.007, 0.024, false, mat.bright, rx, BASE_Y + 0.215, cz + rz * 0.22);
    }
    addRollWithJournals(gCradle, 0.028, 0.38, 0.014, 0.055, mat.bright, rx, BASE_Y + 0.172, cz);

    parts.push({ id: 'coil', obj: gCradle, ex: [0.78, -0.10, -0.62] });

    // Sub-group B: Wound GOES steel coil with hollow inner bore & concentric layered edges
    var gCoil = new THREE.Group();
    var coilW = 0.36;
    // Inner hollow steel core sleeve + 4 internal keyway ribs
    addMesh(gCoil, makeRingGeom(0.106, 0.092, coilW + 0.022, 16, 0.002), mat.dark, coilX, coilY, cz);
    for (var ki = 0; ki < 4; ki++) {
      var ka = (ki / 4) * Math.PI * 2;
      addBox(gCoil, 0.014, 0.014, coilW + 0.012, mat.midLight,
        coilX + Math.cos(ka) * 0.088, coilY + Math.sin(ka) * 0.088, cz, 0, 0, ka);
    }

    // 6 concentric wound silicon-steel layers (clearly showing layered roll edges)
    var rInBase = 0.108;
    var layerThick = 0.0255;
    for (var li = 0; li < 6; li++) {
      var r0 = rInBase + li * (layerThick + 0.0022);
      var r1 = r0 + layerThick;
      var lMat = (li % 3 === 0) ? mat.mid : ((li % 3 === 1) ? mat.midLight : mat.midDark);
      var lWidth = coilW - (li % 2 === 0 ? 0.0 : 0.005);
      addMesh(gCoil, makeRingGeom(r1, r0, lWidth, 16, 0.0018), lMat, coilX, coilY, cz);
    }

    // 2 circumferential steel packaging straps + crimped buckle seals
    var strapZs = [-0.115, 0.115];
    for (var sti = 0; sti < strapZs.length; sti++) {
      addMesh(gCoil, makeRingGeom(0.278, 0.272, 0.018, 16, 0.001), mat.dark, coilX, coilY, cz + strapZs[sti]);
      addBox(gCoil, 0.042, 0.018, 0.026, mat.bright, coilX, coilY + 0.279, cz + strapZs[sti]);
    }
    parts.push({ id: 'coil', obj: gCoil, ex: [0.78, 0.14, -0.62] });

    // Sub-group C: Unwound flat steel strip peeling tangentially from bottom of coil
    var gStrip = new THREE.Group();
    var yFlat = BASE_Y + 0.205;
    // Curved tangent peel-off arc + flat extended sheet
    var peelShape = makePolyShape([
      [-0.10, 0.020], [-0.02, 0.004], [0.06, 0.0], [0.56, 0.0],
      [0.56, 0.009], [0.06, 0.009], [-0.02, 0.013], [-0.095, 0.028]
    ]);
    var peelGeom = makeExtrude(peelShape, 0.34, false, 0, 4);
    addMesh(gStrip, peelGeom, mat.midLight, coilX + 0.04, yFlat, cz);
    // Subtle beveled end-trim & rolling-direction sheen bars on unwound strip
    addBox(gStrip, 0.44, 0.002, 0.014, mat.bright, coilX + 0.34, yFlat + 0.010, cz - 0.09);
    addBox(gStrip, 0.44, 0.002, 0.014, mat.bright, coilX + 0.34, yFlat + 0.010, cz + 0.09);
    parts.push({ id: 'coil', obj: gStrip, ex: [0.78, 0.14, -0.34] });
  }

  // =========================================================================
  // 7. PART 5: GOSS-TEXTURE MACRO-GRAIN SPECIMEN PLATE (id = 'grain')
  //    Angled inspection platen + 15 large irregular polygonal grains with
  //    fine inter-granular gaps, slight shade variation & aligned crystal ridges
  // =========================================================================
  function buildGossGrainPlate() {
    var cx = COL_X[0];
    var cz = ROW_FRONT;
    var tiltX = 0.38; // Tilted ~22 deg toward +Z viewer

    // Sub-group A: Machined specimen stand, angled cradle & substrate backing plate
    var gStand = new THREE.Group();
    addFootPlate(gStand, cx, BASE_Y, cz, 0.80, 0.044, 0.68, mat.dark);

    // Twin angled pedestal uprights supporting tilted platen
    for (var sx = -1; sx <= 1; sx += 2) {
      var ux = cx + sx * 0.28;
      var brkShape = makePolyShape([
        [-0.22, 0.0], [0.22, 0.0], [0.22, 0.12], [-0.22, 0.30]
      ]);
      var brkGeom = makeExtrude(brkShape, 0.036, true, 0.003, 4);
      addMesh(gStand, brkGeom, mat.midDark, ux, BASE_Y + 0.068, cz, 0, Math.PI * 0.5, 0);
      addBolt(gStand, 0.008, 0.026, false, mat.bright, ux, BASE_Y + 0.08, cz + 0.18);
      addBolt(gStand, 0.008, 0.026, false, mat.bright, ux, BASE_Y + 0.08, cz - 0.18);
    }

    // Tilted specimen tray group
    var tray = new THREE.Group();
    tray.position.set(cx, BASE_Y + 0.30, cz);
    tray.rotation.set(tiltX, 0, 0);
    gStand.add(tray);

    // Outer beveled frame + dark recessed grain-boundary substrate bed
    addChamferBox(tray, 0.76, 0.58, 0.034, 0.016, mat.midDark, 0, 0, 0, Math.PI * 0.5, 0, 0);
    addBox(tray, 0.68, 0.012, 0.50, mat.groove, 0, 0.017, 0);

    // 4 machined corner hold-down specimen clips + knurled thumb screws
    var clipPos = [[-0.34, -0.24], [0.34, -0.24], [-0.34, 0.24], [0.34, 0.24]];
    for (var ci = 0; ci < clipPos.length; ci++) {
      var clx = clipPos[ci][0];
      var clz = clipPos[ci][1];
      addBox(tray, 0.048, 0.016, 0.036, mat.midLight, clx, 0.032, clz);
      addCyl(tray, 0.013, 0.013, 0.028, 10, mat.bright, clx, 0.044, clz);
    }

    // Rolling-direction chevron index indicator on front rim of tray
    addBox(tray, 0.20, 0.008, 0.014, mat.bright, -0.02, 0.022, 0.272);
    var arrowShape = makePolyShape([[0, -0.016], [0.038, 0], [0, 0.016]]);
    addMesh(tray, makeExtrude(arrowShape, 0.008, false, 0, 2), mat.bright, 0.08, 0.022, 0.272, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'grain', obj: gStand, ex: [-0.78, -0.10, 0.62] });

    // Sub-group B: 15 large irregular polygonal Goss-texture grains with inter-granular crevices
    var gGrains = new THREE.Group();
    gGrains.position.set(cx, BASE_Y + 0.30, cz);
    gGrains.rotation.set(tiltX, 0, 0);

    // Grid of perturbed vertices spanning x in [-0.33, 0.33], z in [-0.24, 0.24] (5 cols x 3 rows = 15 grains)
    var V = [
      // Row 0 (top edge z = -0.24)
      [[-0.33, -0.24], [-0.20, -0.24], [-0.06, -0.24], [0.09, -0.24], [0.22, -0.24], [0.33, -0.24]],
      // Row 1 (perturbed interior)
      [[-0.33, -0.07], [-0.17, -0.10], [-0.03, -0.05], [0.11, -0.11], [0.24, -0.06], [0.33, -0.09]],
      // Row 2 (perturbed interior)
      [[-0.33, 0.09], [-0.21, 0.06], [-0.08, 0.11], [0.06, 0.05], [0.19, 0.10], [0.33, 0.07]],
      // Row 3 (bottom edge z = +0.24)
      [[-0.33, 0.24], [-0.18, 0.24], [-0.05, 0.24], [0.08, 0.24], [0.21, 0.24], [0.33, 0.24]]
    ];

    var grainMats = [mat.mid, mat.midLight, mat.midDark, mat.bright];
    var gapShrink = 0.0055;

    for (var row = 0; row < 3; row++) {
      for (var col = 0; col < 5; col++) {
        var idx = row * 5 + col;
        var p0 = V[row][col];
        var p1 = V[row][col + 1];
        var p2 = V[row + 1][col + 1];
        var p3 = V[row + 1][col];

        // Add subtle 5th corner on alternating grains for natural irregular polygon silhouette
        var rawPts = [p0, p1, p2, p3];
        if ((row + col) % 2 === 1) {
          var mx = (p1[0] + p2[0]) * 0.5 + ((row === 1) ? -0.010 : 0.008);
          var mz = (p1[1] + p2[1]) * 0.5;
          rawPts = [p0, p1, [mx, mz], p2, p3];
        }

        // Compute centroid and shrink polygon inward by gapShrink to create crisp grain boundaries
        var pcx = 0;
        var pcz = 0;
        for (var k = 0; k < rawPts.length; k++) {
          pcx += rawPts[k][0];
          pcz += rawPts[k][1];
        }
        pcx /= rawPts.length;
        pcz /= rawPts.length;

        var poly2D = [];
        for (var k2 = 0; k2 < rawPts.length; k2++) {
          var dx = rawPts[k2][0] - pcx;
          var dz = rawPts[k2][1] - pcz;
          var dLen = Math.sqrt(dx * dx + dz * dz) || 1;
          var scale = Math.max(0.5, (dLen - gapShrink) / dLen);
          // Shape XY maps to local X and -Z when rotated +PI/2 around X
          poly2D.push([pcx + dx * scale, -(pcz + dz * scale)]);
        }

        var gThick = 0.022 + ((idx * 7) % 4) * 0.0014;
        var gMat = grainMats[(idx * 3 + row) % grainMats.length];
        var gGeom = makeExtrude(makePolyShape(poly2D), gThick, true, 0.0022, 2);
        // Rotate -PI/2 around X so shape (x, y) maps to (x, 0, -y) -> original (x, z)
        addMesh(gGrains, gGeom, gMat, 0, 0.024 + gThick * 0.5, 0, -Math.PI * 0.5, 0, 0);

        // Uniformly aligned Goss {110}<001> crystal orientation micro-ridges along rolling direction (X)
        var ridgeMat = (gMat === mat.bright) ? mat.midLight : mat.bright;
        for (var rj = -1; rj <= 1; rj++) {
          addBox(gGrains, 0.068, 0.0026, 0.0038, ridgeMat, pcx, 0.025 + gThick + 0.001, pcz + rj * 0.024);
        }
      }
    }

    parts.push({ id: 'grain', obj: gGrains, ex: [-0.78, 0.24, 0.68] });
  }

  // =========================================================================
  // 8. PART 6: INSULATION COATING CROSS-SECTION BLOCK (id = 'coating')
  //    Central silicon-steel substrate, bottom coating, top coating with
  //    one corner cleanly peeled/curled upward exposing bright steel below
  // =========================================================================
  function buildInsulationCoating() {
    var cx = COL_X[1];
    var cz = ROW_FRONT;
    var yMid = BASE_Y + 0.34;
    var blkW = 0.62;
    var blkD = 0.48;
    var subH = 0.13;

    // Sub-group A: Specimen vise pedestal & central silicon-steel substrate core
    var gCore = new THREE.Group();
    addFootPlate(gCore, cx, BASE_Y, cz, 0.72, 0.044, 0.60, mat.dark);

    // Twin precision pedestal jaws supporting the enlarged cross-section block from left/right ends
    for (var sx = -1; sx <= 1; sx += 2) {
      var jx = cx + sx * 0.335;
      addBox(gCore, 0.042, 0.26, 0.26, mat.midDark, jx, BASE_Y + 0.18, cz);
      // C-clamp jaw gripping side of steel substrate
      addBox(gCore, 0.056, 0.095, 0.16, mat.dark, jx - sx * 0.012, yMid, cz);
      addBolt(gCore, 0.009, 0.048, false, mat.bright, jx + sx * 0.026, yMid, cz, 0, 0, -sx * Math.PI * 0.5);
    }

    // Central silicon steel substrate core block (bright top so peeled corner contrasts clearly)
    addBox(gCore, blkW, subH, blkD, mat.mid, cx, yMid, cz);
    // Polished upper & lower steel interface skins
    addBox(gCore, blkW - 0.006, 0.006, blkD - 0.006, mat.bright, cx, yMid + subH * 0.5 - 0.002, cz);
    addBox(gCore, blkW - 0.006, 0.006, blkD - 0.006, mat.bright, cx, yMid - subH * 0.5 + 0.002, cz);

    // Etched cross-section grain-boundary vertical lines on front (+Z) & rear (-Z) faces
    var grainXs = [-0.24, -0.15, -0.05, 0.06, 0.16, 0.25];
    for (var gi = 0; gi < grainXs.length; gi++) {
      var gx = cx + grainXs[gi];
      addBox(gCore, 0.005, subH - 0.016, 0.006, mat.groove, gx, yMid, cz + blkD * 0.5 + 0.001, 0, 0, (gi % 2 === 0 ? 0.08 : -0.06));
      addBox(gCore, 0.005, subH - 0.016, 0.006, mat.groove, gx, yMid, cz - blkD * 0.5 - 0.001, 0, 0, (gi % 2 === 0 ? -0.07 : 0.07));
    }

    parts.push({ id: 'coating', obj: gCore, ex: [-0.26, -0.02, 0.62] });

    // Sub-group B: Bottom insulation coating layer (forsterite sub-film + phosphate topcoat)
    var gBot = new THREE.Group();
    var yBotTop = yMid - subH * 0.5;
    // Inner glass-film (forsterite) sub-layer
    addBox(gBot, blkW + 0.004, 0.012, blkD + 0.004, mat.coatingSub, cx, yBotTop - 0.007, cz);
    // Outer phosphate insulation coating layer
    addBox(gBot, blkW + 0.008, 0.024, blkD + 0.008, mat.coating, cx, yBotTop - 0.025, cz);
    // Corner alignment dowels
    addCyl(gBot, 0.008, 0.008, 0.016, 8, mat.midLight, cx - 0.24, yBotTop, cz - 0.18);
    addCyl(gBot, 0.008, 0.008, 0.016, 8, mat.midLight, cx + 0.24, yBotTop, cz - 0.18);
    parts.push({ id: 'coating', obj: gBot, ex: [-0.26, -0.28, 0.62] });

    // Sub-group C: Top insulation coating layer with front-right (+X, +Z) corner peeled up!
    var gTop = new THREE.Group();
    var yTopBot = yMid + subH * 0.5;
    var hw = blkW * 0.5 + 0.004;
    var hd = blkD * 0.5 + 0.004;
    // Cut corner from (hw - 0.22, hd) to (hw, hd - 0.22) in XZ plane
    // Remember: rotating ExtrudeGeometry by -PI/2 around X maps shape (x, y) -> (x, 0, -y)
    var cutX = hw - 0.22;
    var cutZ = hd - 0.22;
    var flatPent = makePolyShape([
      [-hw, -hd], [hw, -hd], [hw, -cutZ], [cutX, -hd + 0.484], [-hw, hd]
    ]);
    // Re-specify cleanly: in XZ, +Z is front, so shape y = -z:
    // corners in (x, -z): back-left (-hw, hd), back-right (hw, hd),
    // cut-right (hw, -cutZ), cut-front (cutX, -hd), front-left (-hw, -hd)
    var topPoly = makePolyShape([
      [-hw, hd], [hw, hd], [hw, -cutZ], [cutX, -hd], [-hw, -hd]
    ]);
    // Thin inner forsterite sub-layer (covers whole top except the peeled triangle)
    addMesh(gTop, makeExtrude(topPoly, 0.010, false, 0, 2), mat.coatingSub, cx, yTopBot + 0.006, cz, -Math.PI * 0.5, 0, 0);
    // Main upper beige insulation coating layer
    addMesh(gTop, makeExtrude(topPoly, 0.022, true, 0.0018, 2), mat.coating, cx, yTopBot + 0.022, cz, -Math.PI * 0.5, 0, 0);

    // Peeled-up corner flap hinged along the 45-degree diagonal from (cutX, hd) to (hw, cutZ)
    // Hinge midpoint in local XZ: ((cutX+hw)/2, (cutZ+hd)/2)
    var hingeX = (cutX + hw) * 0.5;
    var hingeZ = (cutZ + hd) * 0.5;
    var hingeGroup = new THREE.Group();
    hingeGroup.position.set(cx + hingeX, yTopBot + 0.022, cz + hingeZ);
    // Rotate -PI/4 around Y so local +Z points directly toward the (+X, +Z) peeled corner
    hingeGroup.rotation.set(0, Math.PI * 0.25, 0);
    gTop.add(hingeGroup);

    // Build 6-segment smoothly curling triangular flap along local +Z, curling upward (-X rotation)
    var diagLen = 0.22 * Math.SQRT2; // ~0.311
    var triAlt = 0.22 * Math.SQRT1_2; // ~0.155
    var segCount = 6;
    var segDepth = triAlt / segCount;
    var parentSeg = hingeGroup;
    for (var s = 0; s < segCount; s++) {
      var frac0 = s / segCount;
      var frac1 = (s + 1) / segCount;
      var w0 = diagLen * (1 - frac0);
      var w1 = diagLen * (1 - frac1);
      var segNode = new THREE.Group();
      segNode.position.set(0, 0, s === 0 ? 0 : segDepth);
      // Progressive upward curl
      segNode.rotation.set(-(0.20 + s * 0.075), 0, 0);
      parentSeg.add(segNode);

      // Trapezoid strip in XZ (using shape in XY rotated -PI/2 around X -> y becomes -z)
      var segShape = makePolyShape([
        [-w0 * 0.5, 0], [w0 * 0.5, 0], [w1 * 0.5, -segDepth], [-w1 * 0.5, -segDepth]
      ]);
      addMesh(segNode, makeExtrude(segShape, 0.020, false, 0, 2), mat.coating, 0, 0, 0, -Math.PI * 0.5, 0, 0);
      // Underside sub-film visible on the curled flap back
      addMesh(segNode, makeExtrude(segShape, 0.006, false, 0, 2), mat.coatingSub, 0, -0.011, 0, -Math.PI * 0.5, 0, 0);
      parentSeg = segNode;
    }

    parts.push({ id: 'coating', obj: gTop, ex: [-0.26, 0.28, 0.62] });
  }

  // =========================================================================
  // 9. PART 7: LASER DOMAIN REFINEMENT STATION (id = 'domain')
  //    Scribed steel sheet with parallel micro-grooves + gantry laser head
  //    with the ONLY vermilion accent on the laser emission aperture tip
  // =========================================================================
  function buildLaserDomainStation() {
    var cx = COL_X[2];
    var cz = ROW_FRONT;
    var yTable = BASE_Y + 0.22;

    // Sub-group A: Feed bed, platen, guide rollers & laser-scribed steel sheet
    var gBed = new THREE.Group();
    addFootPlate(gBed, cx, BASE_Y, cz, 0.80, 0.044, 0.72, mat.dark);

    // Vacuum/magnetic worktable platen
    addChamferBox(gBed, 0.68, 0.46, 0.14, 0.014, mat.midDark, cx, BASE_Y + 0.135, cz, Math.PI * 0.5, 0, 0);
    // Side linear guide edges on platen
    addBox(gBed, 0.70, 0.020, 0.024, mat.midLight, cx, yTable, cz - 0.22);
    addBox(gBed, 0.70, 0.020, 0.024, mat.midLight, cx, yTable, cz + 0.22);

    // Entry (-X) and exit (+X) pinch feed rollers
    for (var rx = -1; rx <= 1; rx += 2) {
      addRollWithJournals(gBed, 0.022, 0.42, 0.011, 0.045, mat.bright, cx + rx * 0.35, yTable - 0.012, cz);
    }

    // Silicon steel sheet resting on platen
    var sheetW = 0.64;
    var sheetD = 0.40;
    addBox(gBed, sheetW, 0.016, sheetD, mat.mid, cx, yTable + 0.008, cz);

    // 11 parallel transverse laser-scribed micro-grooves across the sheet
    var nLines = 11;
    for (var li = 0; li < nLines; li++) {
      var lx = cx - 0.275 + li * 0.055;
      // Dark recessed scribe line
      addBox(gBed, 0.006, 0.004, sheetD - 0.016, mat.groove, lx, yTable + 0.017, cz);
      // Flanking bright domain-refinement micro-ridges
      addBox(gBed, 0.003, 0.0028, sheetD - 0.020, mat.bright, lx - 0.0055, yTable + 0.0168, cz);
      addBox(gBed, 0.003, 0.0028, sheetD - 0.020, mat.bright, lx + 0.0055, yTable + 0.0168, cz);
    }

    parts.push({ id: 'domain', obj: gBed, ex: [0.26, -0.08, 0.62] });

    // Sub-group B: Portal gantry bridge, linear stage, laser head & fiber cable
    var gLaser = new THREE.Group();
    var yBridge = BASE_Y + 0.84;

    // Twin vertical gantry columns bolted to front & rear of baseplate
    for (var gz = -1; gz <= 1; gz += 2) {
      var zCol = cz + gz * 0.295;
      addChamferBox(gLaser, 0.11, 0.80, 0.068, 0.010, mat.midDark, cx, BASE_Y + 0.46, zCol);
      // Side gusset ribs at column base
      addBox(gLaser, 0.17, 0.12, 0.020, mat.dark, cx, BASE_Y + 0.12, zCol);
      addBolt(gLaser, 0.008, 0.026, false, mat.bright, cx - 0.068, BASE_Y + 0.08, zCol);
      addBolt(gLaser, 0.008, 0.026, false, mat.bright, cx + 0.068, BASE_Y + 0.08, zCol);
    }

    // Gantry overhead crossbeam along Z + twin linear guide shafts + leadscrew
    addBox(gLaser, 0.11, 0.072, 0.66, mat.dark, cx, yBridge, cz);
    addCyl(gLaser, 0.011, 0.011, 0.56, 10, mat.bright, cx + 0.062, yBridge + 0.022, cz, Math.PI * 0.5, 0, 0);
    addCyl(gLaser, 0.011, 0.011, 0.56, 10, mat.bright, cx + 0.062, yBridge - 0.022, cz, Math.PI * 0.5, 0, 0);
    addCyl(gLaser, 0.009, 0.009, 0.58, 8, mat.midLight, cx + 0.062, yBridge, cz, Math.PI * 0.5, 0, 0);
    // Stepper motor housing on rear (-Z) end of gantry
    addChamferBox(gLaser, 0.076, 0.076, 0.088, 0.008, mat.midDark, cx + 0.062, yBridge, cz - 0.35);

    // Linear carriage & Z-axis micrometer stage
    var headX = cx + 0.02;
    var headZ = cz + 0.02;
    addChamferBox(gLaser, 0.088, 0.11, 0.11, 0.008, mat.midLight, cx + 0.045, yBridge, headZ);
    // Z-axis fine adjustment micrometer barrel on top
    addCyl(gLaser, 0.016, 0.016, 0.075, 10, mat.bright, headX, yBridge + 0.085, headZ);
    addCyl(gLaser, 0.022, 0.022, 0.024, 12, mat.dark, headX, yBridge + 0.125, headZ);

    // Compact industrial laser optical head hanging beneath carriage
    var headTopY = yBridge - 0.055;
    addBox(gLaser, 0.095, 0.14, 0.095, mat.midDark, headX, headTopY - 0.07, headZ);
    // Copper cooling jacket collar
    addCyl(gLaser, 0.048, 0.048, 0.032, 12, mat.copper, headX, headTopY - 0.155, headZ);
    // 5 circular heatsink cooling fins
    for (var fi = 0; fi < 5; fi++) {
      addCyl(gLaser, 0.052, 0.052, 0.008, 12, mat.midLight, headX, headTopY - 0.185 - fi * 0.018, headZ);
    }
    // Lower focusing lens barrel
    addCyl(gLaser, 0.034, 0.026, 0.095, 12, mat.dark, headX, headTopY - 0.315, headZ);
    // Optical collar locknut
    addCyl(gLaser, 0.038, 0.038, 0.014, 6, mat.bright, headX, headTopY - 0.285, headZ);

    // SINGLE VERMILION ACCENT IN ENTIRE FILE: laser emission aperture nozzle ring
    addCyl(gLaser, 0.023, 0.016, 0.030, 14, mat.vermilion, headX, headTopY - 0.376, headZ);
    // Inner polished aperture sleeve inside nozzle
    addCyl(gLaser, 0.009, 0.009, 0.034, 8, mat.bright, headX, headTopY - 0.377, headZ);

    // Armored fiber-optic laser delivery cable looping from rear column into laser head
    addTube(gLaser, [
      new THREE.Vector3(cx - 0.04, BASE_Y + 0.18, cz - 0.32),
      new THREE.Vector3(cx - 0.06, BASE_Y + 0.62, cz - 0.34),
      new THREE.Vector3(cx - 0.04, yBridge + 0.14, cz - 0.20),
      new THREE.Vector3(headX - 0.01, yBridge + 0.11, headZ - 0.04),
      new THREE.Vector3(headX, headTopY + 0.01, headZ)
    ], 0.010, 20, 8, mat.dark);

    parts.push({ id: 'domain', obj: gLaser, ex: [0.26, 0.32, 0.62] });
  }

  // =========================================================================
  // 10. PART 8: AMORPHOUS ALLOY MELT-SPINNING ROLL & BRIGHT NARROW COIL
  //     (id = 'amorphous')
  //     Large rapid-quench chill roll, overhead induction crucible & nozzle,
  //     gleaming bright narrow ribbon leading to compact take-up coil
  // =========================================================================
  function buildAmorphousAlloy() {
    var cx = COL_X[3];
    var cz = ROW_FRONT;
    var rollX = cx - 0.14;
    var rollY = BASE_Y + 0.38;
    var rollR = 0.22;

    // Sub-group A: Cast baseplate, twin pillow-block bearings & large rapid-quench chill roll
    var gRoll = new THREE.Group();
    addFootPlate(gRoll, cx, BASE_Y, cz, 0.86, 0.046, 0.72, mat.dark);

    // Twin pillow-block bearing pedestals supporting chill roll along Z
    for (var sz = -1; sz <= 1; sz += 2) {
      var bz = cz + sz * 0.175;
      addChamferBox(gRoll, 0.16, 0.34, 0.056, 0.014, mat.midDark, rollX, BASE_Y + 0.23, bz);
      // Bearing cap arch + bolts
      addCyl(gRoll, 0.056, 0.056, 0.062, 12, mat.dark, rollX, rollY, bz, Math.PI * 0.5, 0, 0);
      addBolt(gRoll, 0.007, 0.036, false, mat.bright, rollX - 0.056, rollY + 0.03, bz);
      addBolt(gRoll, 0.007, 0.036, false, mat.bright, rollX + 0.056, rollY + 0.03, bz);
    }

    // Large rapid-quench chill roll drum (bright polished heat-sink drum + bolted end flanges)
    addCyl(gRoll, rollR, rollR, 0.24, 16, mat.midLight, rollX, rollY, cz, Math.PI * 0.5, 0, 0);
    // Copper-alloy cooling rim sleeve along center ribbon track
    addCyl(gRoll, rollR + 0.002, rollR + 0.002, 0.13, 16, mat.copper, rollX, rollY, cz, Math.PI * 0.5, 0, 0);
    // Recessed bolted side web plates & 6 radial bolts on front (+Z) face of chill roll
    for (var fz = -1; fz <= 1; fz += 2) {
      addCyl(gRoll, rollR * 0.74, rollR * 0.74, 0.014, 16, mat.midDark, rollX, rollY, cz + fz * 0.118, Math.PI * 0.5, 0, 0);
      for (var bi = 0; bi < 6; bi++) {
        var ba = (bi / 6) * Math.PI * 2;
        addCyl(gRoll, 0.008, 0.008, 0.016, 6, mat.bright,
          rollX + Math.cos(ba) * 0.125, rollY + Math.sin(ba) * 0.125, cz + fz * 0.126, Math.PI * 0.5, 0, 0);
      }
    }
    // Main chill-roll shaft + rear drive pulley & cooling water rotary union
    addCyl(gRoll, 0.032, 0.032, 0.52, 12, mat.bright, rollX, rollY, cz, Math.PI * 0.5, 0, 0);
    addCyl(gRoll, 0.072, 0.072, 0.036, 14, mat.dark, rollX, rollY, cz - 0.245, Math.PI * 0.5, 0, 0);
    addCyl(gRoll, 0.024, 0.024, 0.044, 10, mat.copper, rollX, rollY, cz + 0.255, Math.PI * 0.5, 0, 0);

    // Compact cantilever take-up winder pedestal on +X side
    var wX = cx + 0.28;
    var wY = BASE_Y + 0.25;
    addBox(gRoll, 0.11, 0.25, 0.072, mat.midDark, wX, BASE_Y + 0.185, cz - 0.14);
    addCyl(gRoll, 0.046, 0.046, 0.088, 12, mat.dark, wX, wY, cz - 0.14, Math.PI * 0.5, 0, 0);
    addCyl(gRoll, 0.022, 0.022, 0.26, 10, mat.bright, wX, wY, cz - 0.04, Math.PI * 0.5, 0, 0);
    // Small tension idler roller between chill roll and take-up coil
    addCyl(gRoll, 0.018, 0.018, 0.14, 10, mat.bright, cx + 0.11, BASE_Y + 0.31, cz, Math.PI * 0.5, 0, 0);
    addBox(gRoll, 0.028, 0.24, 0.026, mat.dark, cx + 0.11, BASE_Y + 0.19, cz - 0.085);

    parts.push({ id: 'amorphous', obj: gRoll, ex: [0.78, -0.06, 0.62] });

    // Sub-group B: Overhead induction crucible, copper heating coils & melt-spinning nozzle
    var gNozzle = new THREE.Group();
    var crucY = rollY + rollR + 0.21;

    // Rear C-frame support column rising from baseplate behind chill roll
    addBox(gNozzle, 0.072, 0.86, 0.062, mat.midDark, rollX - 0.22, BASE_Y + 0.49, cz - 0.17);
    addBox(gNozzle, 0.26, 0.052, 0.062, mat.dark, rollX - 0.10, crucY + 0.04, cz - 0.17);
    addBox(gNozzle, 0.056, 0.052, 0.20, mat.midDark, rollX, crucY + 0.04, cz - 0.09);
    // Vertical micro-positioning screw for nozzle-to-roll gap control
    addCyl(gNozzle, 0.014, 0.014, 0.10, 8, mat.bright, rollX, crucY + 0.12, cz - 0.14);
    addHandwheel(gNozzle, 0.045, 0.007, 4, mat.midLight, rollX, crucY + 0.17, cz - 0.14);

    // Cylindrical quartz/ceramic crucible tundish holding molten alloy
    addCyl(gNozzle, 0.078, 0.072, 0.21, 14, mat.midLight, rollX, crucY, cz);
    // Top pressurized gas cap flange + 4 bolts
    addCyl(gNozzle, 0.096, 0.096, 0.020, 14, mat.dark, rollX, crucY + 0.112, cz);
    for (var cb = 0; cb < 4; cb++) {
      var cba = (cb / 4) * Math.PI * 2 + 0.4;
      addBolt(gNozzle, 0.006, 0.024, false, mat.bright,
        rollX + Math.cos(cba) * 0.078, crucY + 0.122, cz + Math.sin(cba) * 0.078);
    }
    // Argon ejection-pressure feed pipe at top center
    addCyl(gNozzle, 0.016, 0.016, 0.065, 8, mat.midLight, rollX, crucY + 0.15, cz);

    // 4 copper induction melting coil turns wrapped around crucible
    for (var ic = 0; ic < 4; ic++) {
      addMesh(gNozzle, new THREE.TorusGeometry(0.096, 0.010, 8, 16), mat.copper,
        rollX, crucY - 0.058 + ic * 0.038, cz, Math.PI * 0.5, 0, 0);
    }

    // Tapered rectangular slotted melt-spinning nozzle hovering just above chill roll crown
    var nozShape = makePolyShape([
      [-0.048, 0.0], [0.048, 0.0], [0.022, -0.095], [-0.022, -0.095]
    ]);
    addMesh(gNozzle, makeExtrude(nozShape, 0.105, true, 0.002, 2), mat.dark, rollX, crucY - 0.102, cz);
    // Fine bright nozzle lip
    addBox(gNozzle, 0.014, 0.010, 0.098, mat.bright, rollX, rollY + rollR + 0.012, cz);

    parts.push({ id: 'amorphous', obj: gNozzle, ex: [0.78, 0.36, 0.62] });

    // Sub-group C: Gleaming bright narrow amorphous ribbon & compact take-up coil
    var gRibbon = new THREE.Group();
    var ribW = 0.088;

    // Curved bright ribbon hugging upper-right arc of chill roll (from top crown to ~+35 deg)
    var arcSegs = 8;
    var rRib = rollR + 0.006;
    for (var ai = 0; ai < arcSegs; ai++) {
      var a0 = Math.PI * 0.5 - (ai / arcSegs) * 1.15;
      var a1 = Math.PI * 0.5 - ((ai + 1) / arcSegs) * 1.15;
      var aMid = (a0 + a1) * 0.5;
      var segLen = rRib * (a0 - a1) + 0.004;
      addBox(gRibbon, segLen, 0.005, ribW, mat.amorphous,
        rollX + Math.cos(aMid) * rRib, rollY + Math.sin(aMid) * rRib, cz,
        0, 0, aMid - Math.PI * 0.5);
    }

    // Free-flight tangent ribbon peeling off chill roll over idler roller onto take-up coil
    var pathPts = [
      [rollX + Math.cos(Math.PI * 0.5 - 1.15) * rRib, rollY + Math.sin(Math.PI * 0.5 - 1.15) * rRib],
      [cx + 0.11, BASE_Y + 0.330],
      [wX - 0.04, wY + 0.116]
    ];
    for (var pi = 0; pi < pathPts.length - 1; pi++) {
      var x0 = pathPts[pi][0];
      var y0 = pathPts[pi][1];
      var x1 = pathPts[pi + 1][0];
      var y1 = pathPts[pi + 1][1];
      var dx = x1 - x0;
      var dy = y1 - y0;
      var len = Math.sqrt(dx * dx + dy * dy);
      var ang = Math.atan2(dy, dx);
      addBox(gRibbon, len + 0.006, 0.005, ribW, mat.amorphous,
        (x0 + x1) * 0.5, (y0 + y1) * 0.5, cz, 0, 0, ang);
    }

    // Compact, bright narrow amorphous alloy take-up coil (contrasting with large GOES coil)
    addMesh(gRibbon, makeRingGeom(0.052, 0.024, ribW + 0.014, 14, 0.002), mat.dark, wX, wY, cz);
    var amRadii = [0.054, 0.072, 0.090, 0.108];
    for (var mi = 0; mi < amRadii.length; mi++) {
      var rm = amRadii[mi];
      var mMat = (mi % 2 === 0) ? mat.amorphous : mat.bright;
      addMesh(gRibbon, makeRingGeom(rm + 0.016, rm, ribW - (mi % 2) * 0.003, 16, 0.0012), mMat, wX, wY, cz);
    }
    // Locking flange washer & nut on front of take-up spindle
    addCyl(gRibbon, 0.036, 0.036, 0.012, 12, mat.midLight, wX, wY, cz + 0.062, Math.PI * 0.5, 0, 0);
    addCyl(gRibbon, 0.020, 0.020, 0.016, 6, mat.bright, wX, wY, cz + 0.074, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'amorphous', obj: gRibbon, ex: [0.88, 0.10, 0.86] });
  }

  // =========================================================================
  // 11. ASSEMBLE ALL 8 PARTS
  // =========================================================================
  buildColdRollingMill();
  buildAnnealingFurnace();
  buildRotarySlitter();
  buildFinishedCoil();
  buildGossGrainPlate();
  buildInsulationCoating();
  buildLaserDomainStation();
  buildAmorphousAlloy();

  return parts;
};
