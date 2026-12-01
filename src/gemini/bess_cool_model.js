window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.bess_cool = function (THREE) {
  var parts = [];

  // Materials palette: metallic grays (0x4c545d..0x9aa3ad), copper, beige insulation, single vermilion
  var mat = {
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.78, roughness: 0.42 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.76, roughness: 0.36 }),
    midSteel: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.80, roughness: 0.30 }),
    lightSteel: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.26 }),
    machined: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    insul: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.10, roughness: 0.58 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.28, roughness: 0.38 })
  };

  var PI = Math.PI;
  var HPI = PI * 0.5;
  var BASE_Y = -0.78;

  // =========================================================================
  // 1. GEOMETRY & HARDWARE HELPERS
  // =========================================================================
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

  function addCyl(parent, rT, rB, h, segs, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.CylinderGeometry(rT, rB, h, segs), material, x, y, z, rx, ry, rz);
  }

  function addTorus(parent, r, tube, rSegs, tSegs, arc, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.TorusGeometry(r, tube, rSegs, tSegs, arc), material, x, y, z, rx, ry, rz);
  }

  function makeExtrude(shape, depth, bevel, bevelSize, curveSegs) {
    var opts = {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.004) : 0,
      bevelSize: bevel ? (bevelSize || 0.004) : 0,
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
    var s = new THREE.Shape();
    s.moveTo(-hw + c, -hh);
    s.lineTo(hw - c, -hh);
    s.lineTo(hw, -hh + c);
    s.lineTo(hw, hh - c);
    s.lineTo(hw - c, hh);
    s.lineTo(-hw + c, hh);
    s.lineTo(-hw, hh - c);
    s.lineTo(-hw, -hh + c);
    s.closePath();
    return addMesh(parent, makeExtrude(s, d, false, 0, 4), material, x, y, z, rx, ry, rz);
  }

  function addBolt(parent, r, len, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var bm = material || mat.machined;
    var hh = r * 1.3;
    var hr = r * 1.9;
    var wr = r * 2.25;
    var wh = r * 0.36;
    addCyl(g, r, r, len, 8, bm, 0, 0, 0);
    addCyl(g, hr, hr, hh, 6, bm, 0, len * 0.5 + hh * 0.5, 0);
    addCyl(g, wr, wr, wh, 8, mat.lightSteel, 0, len * 0.5 - wh * 0.5, 0);
    if (withNut) {
      addCyl(g, wr, wr, wh, 8, mat.lightSteel, 0, -len * 0.5 + wh * 0.5, 0);
      addCyl(g, hr, hr, hh, 6, bm, 0, -len * 0.5 - hh * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  // Circular bolted flange oriented along local Y axis
  function addFlange(parent, rOut, rPipe, thick, nBolts, boltR, material, x, y, z, rx, ry, rz, withGasket) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var fm = material || mat.lightSteel;
    addCyl(g, rOut, rOut, thick, 14, fm, 0, 0, 0);
    addCyl(g, rPipe * 1.24, rPipe * 1.32, thick * 0.9, 12, mat.midSteel, 0, -thick * 0.72, 0);
    addCyl(g, rPipe * 1.15, rPipe * 1.15, thick * 0.28, 12, mat.machined, 0, thick * 0.56, 0);
    if (withGasket) {
      addCyl(g, rOut * 0.88, rOut * 0.88, 0.005, 14, mat.insul, 0, thick * 0.5 + 0.0025, 0);
    }
    var bRad = (rOut + rPipe * 1.22) * 0.5;
    for (var i = 0; i < nBolts; i++) {
      var a = (i / nBolts) * PI * 2 + PI / nBolts;
      addBolt(g, boltR, thick * 1.6, true, mat.machined, Math.cos(a) * bRad, 0, Math.sin(a) * bRad);
    }
    parent.add(g);
    return g;
  }

  function addPipeRun(parent, pts, radius, segs, radSegs, material) {
    var vecs = [];
    for (var i = 0; i < pts.length; i++) {
      vecs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.22);
    var geom = new THREE.TubeGeometry(curve, segs || 22, radius, radSegs || 10, false);
    addMesh(parent, geom, material, 0, 0, 0);
    return curve;
  }

  function addPipeClamp(parent, radius, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    addCyl(g, radius + 0.007, radius + 0.007, 0.022, 12, mat.darkSteel, 0, 0, 0);
    addBox(g, (radius + 0.026) * 2, 0.022, 0.012, mat.midSteel, 0, 0, 0);
    addBolt(g, 0.0045, 0.026, true, mat.machined, -(radius + 0.017), 0, 0, HPI, 0, 0);
    addBolt(g, 0.0045, 0.026, true, mat.machined, radius + 0.017, 0, 0, HPI, 0, 0);
    parent.add(g);
    return g;
  }

  function addHexNut(parent, r, h, material, x, y, z, rx, ry, rz) {
    return addCyl(parent, r, r, h, 6, material, x, y, z, rx, ry, rz);
  }

  // =========================================================================
  // 2. CHILLER: SCROLL COMPRESSOR (id = 'chiller')
  //    Vertical hermetic scroll shell, vibration skid, terminal box, suction/discharge
  // =========================================================================
  function buildChiller() {
    var cx = -1.10;
    var cz = 0.22;

    // 2A. Base mounting skid & anti-vibration isolators
    var gBase = new THREE.Group();
    // Dual C-channel base rails on BASE_Y
    for (var ri = -1; ri <= 1; ri += 2) {
      var rzPos = cz + ri * 0.20;
      addChamferBox(gBase, 0.56, 0.044, 0.064, 0.008, mat.darkSteel, cx, BASE_Y + 0.022, rzPos);
      addBox(gBase, 0.54, 0.010, 0.056, mat.midSteel, cx, BASE_Y + 0.048, rzPos);
    }
    // Cross tie-beams connecting the rails
    addBox(gBase, 0.060, 0.036, 0.34, mat.darkSteel, cx - 0.19, BASE_Y + 0.024, cz);
    addBox(gBase, 0.060, 0.036, 0.34, mat.darkSteel, cx + 0.19, BASE_Y + 0.024, cz);
    // Heavy octagonal mounting plate
    addChamferBox(gBase, 0.46, 0.022, 0.46, 0.075, mat.castIron, cx, BASE_Y + 0.064, cz);
    // 4 rubber/beige anti-vibration isolator pads + anchor bolts
    var footOff = [
      [-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]
    ];
    for (var fi = 0; fi < footOff.length; fi++) {
      var fx = cx + footOff[fi][0];
      var fz = cz + footOff[fi][1];
      addCyl(gBase, 0.038, 0.042, 0.028, 12, mat.insul, fx, BASE_Y + 0.088, fz);
      addCyl(gBase, 0.034, 0.034, 0.010, 12, mat.machined, fx, BASE_Y + 0.106, fz);
      addBolt(gBase, 0.008, 0.054, true, mat.machined, fx, BASE_Y + 0.088, fz);
      // Outer anchor bolt into skid rail
      addBolt(gBase, 0.007, 0.032, false, mat.machined, cx + footOff[fi][0] * 1.28, BASE_Y + 0.048, cz + (footOff[fi][1] > 0 ? 0.20 : -0.20));
    }
    parts.push({ id: 'chiller', obj: gBase, ex: [-0.95, -0.52, 0.45] });

    // 2B. Vertical scroll compressor shell, terminal box, oil sight glass, ports
    var gBody = new THREE.Group();
    var shellBaseY = BASE_Y + 0.112;
    // Welded mounting feet gussets on lower shell
    for (var gi = 0; gi < 4; gi++) {
      var ga = gi * HPI + PI * 0.25;
      var gx = cx + Math.cos(ga) * 0.215;
      var gz = cz + Math.sin(ga) * 0.215;
      addChamferBox(gBody, 0.10, 0.018, 0.08, 0.012, mat.castIron, gx, shellBaseY + 0.009, gz, 0, -ga, 0);
      addBox(gBody, 0.068, 0.072, 0.014, mat.darkSteel, cx + Math.cos(ga) * 0.195, shellBaseY + 0.052, cz + Math.sin(ga) * 0.195, 0, -ga, 0);
    }

    // Main hermetic vertical pressure vessel (LatheGeometry, 16 segments)
    var lathePts = [
      new THREE.Vector2(0.000, 0.016),
      new THREE.Vector2(0.145, 0.016),
      new THREE.Vector2(0.198, 0.042),
      new THREE.Vector2(0.216, 0.088),
      new THREE.Vector2(0.216, 0.215),
      new THREE.Vector2(0.222, 0.225),
      new THREE.Vector2(0.222, 0.242),
      new THREE.Vector2(0.214, 0.252),
      new THREE.Vector2(0.214, 0.720),
      new THREE.Vector2(0.221, 0.730),
      new THREE.Vector2(0.221, 0.748),
      new THREE.Vector2(0.212, 0.760),
      new THREE.Vector2(0.196, 0.818),
      new THREE.Vector2(0.148, 0.865),
      new THREE.Vector2(0.082, 0.892),
      new THREE.Vector2(0.000, 0.898)
    ];
    addMesh(gBody, new THREE.LatheGeometry(lathePts, 16), mat.castIron, cx, shellBaseY, cz);

    // Equatorial weld beads & structural stiffening collars
    addTorus(gBody, 0.219, 0.007, 8, 16, PI * 2, mat.midSteel, cx, shellBaseY + 0.234, cz, HPI, 0, 0);
    addTorus(gBody, 0.218, 0.007, 8, 16, PI * 2, mat.midSteel, cx, shellBaseY + 0.739, cz, HPI, 0, 0);
    // Copper crankcase heater band clamped around lower sump
    addCyl(gBody, 0.221, 0.221, 0.044, 16, mat.copper, cx, shellBaseY + 0.148, cz);
    addBox(gBody, 0.036, 0.050, 0.038, mat.machined, cx + 0.224, shellBaseY + 0.148, cz + 0.04);
    addBolt(gBody, 0.005, 0.042, true, mat.machined, cx + 0.234, shellBaseY + 0.148, cz + 0.04, HPI, 0, 0);

    // Oil sight-glass boss on front (+Z) lower shell
    var sgY = shellBaseY + 0.195;
    addCyl(gBody, 0.036, 0.040, 0.038, 12, mat.midSteel, cx - 0.04, sgY, cz + 0.216, HPI, 0, 0);
    addHexNut(gBody, 0.034, 0.016, mat.machined, cx - 0.04, sgY, cz + 0.238, HPI, 0, 0);
    addCyl(gBody, 0.022, 0.022, 0.008, 12, mat.insul, cx - 0.04, sgY, cz + 0.244, HPI, 0, 0);
    // Oil drain / Schrader service port at lower-right front
    addCyl(gBody, 0.014, 0.014, 0.044, 10, mat.copper, cx + 0.09, shellBaseY + 0.105, cz + 0.212, HPI, 0, 0);
    addHexNut(gBody, 0.018, 0.018, mat.copper, cx + 0.09, shellBaseY + 0.105, cz + 0.236, HPI, 0, 0);

    // Electrical terminal / junction box on front-left of shell
    var tbX = cx - 0.195;
    var tbY = shellBaseY + 0.485;
    var tbZ = cz + 0.135;
    var tbGroup = new THREE.Group();
    tbGroup.position.set(tbX, tbY, tbZ);
    tbGroup.rotation.y = -0.58;
    addChamferBox(tbGroup, 0.148, 0.186, 0.088, 0.012, mat.darkSteel, 0, 0, 0);
    addBox(tbGroup, 0.144, 0.182, 0.006, mat.insul, 0, 0, 0.045);
    addChamferBox(tbGroup, 0.154, 0.192, 0.018, 0.012, mat.lightSteel, 0, 0, 0.054);
    // 4 cover bolts
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var by = -1; by <= 1; by += 2) {
        addBolt(tbGroup, 0.005, 0.020, false, mat.machined, bx * 0.058, by * 0.076, 0.058, HPI, 0, 0);
      }
    }
    // Dual bottom cable glands
    addCyl(tbGroup, 0.014, 0.016, 0.032, 10, mat.machined, -0.032, -0.106, 0.008);
    addCyl(tbGroup, 0.014, 0.016, 0.032, 10, mat.machined, 0.032, -0.106, 0.008);
    addHexNut(tbGroup, 0.018, 0.012, mat.copper, -0.032, -0.118, 0.008);
    addHexNut(tbGroup, 0.018, 0.012, mat.copper, 0.032, -0.118, 0.008);
    gBody.add(tbGroup);

    // Top lifting eye lugs (2 lugs on upper dome shoulder)
    for (var li = -1; li <= 1; li += 2) {
      var lx = cx + li * 0.125;
      var ly = shellBaseY + 0.855;
      addBox(gBody, 0.016, 0.056, 0.048, mat.midSteel, lx, ly, cz);
      addTorus(gBody, 0.018, 0.007, 8, 12, PI * 2, mat.machined, lx, ly + 0.034, cz, 0, HPI, 0);
    }

    // Suction inlet stub (upper +X side, copper rotalock fitting + flange)
    var sucY = shellBaseY + 0.615;
    addCyl(gBody, 0.044, 0.048, 0.046, 12, mat.castIron, cx + 0.215, sucY, cz, 0, 0, HPI);
    addCyl(gBody, 0.032, 0.032, 0.088, 12, mat.copper, cx + 0.268, sucY, cz, 0, 0, HPI);
    addHexNut(gBody, 0.046, 0.026, mat.copper, cx + 0.254, sucY, cz, 0, 0, HPI);
    addFlange(gBody, 0.056, 0.030, 0.014, 4, 0.0055, mat.lightSteel, cx + 0.312, sucY, cz, 0, 0, -HPI, true);

    // Top discharge port + integrated discharge pulsation muffler + copper stub
    var disBaseY = shellBaseY + 0.892;
    addCyl(gBody, 0.038, 0.046, 0.042, 12, mat.castIron, cx, disBaseY + 0.018, cz);
    addCyl(gBody, 0.026, 0.026, 0.072, 12, mat.copper, cx, disBaseY + 0.072, cz);
    addCyl(gBody, 0.052, 0.052, 0.118, 14, mat.midSteel, cx, disBaseY + 0.155, cz);
    addTorus(gBody, 0.052, 0.005, 8, 14, PI * 2, mat.machined, cx, disBaseY + 0.100, cz, HPI, 0, 0);
    addTorus(gBody, 0.052, 0.005, 8, 14, PI * 2, mat.machined, cx, disBaseY + 0.210, cz, HPI, 0, 0);
    addHexNut(gBody, 0.034, 0.022, mat.copper, cx, disBaseY + 0.228, cz);
    addCyl(gBody, 0.022, 0.022, 0.048, 12, mat.copper, cx, disBaseY + 0.258, cz);

    parts.push({ id: 'chiller', obj: gBody, ex: [-0.95, 0.16, 0.45] });
  }

  // =========================================================================
  // 3. CONDENSER & AXIAL FAN (id = 'condenser')
  //    Finned copper-tube heat exchanger coil + top-mounted axial fan & venturi shroud
  // =========================================================================
  function buildCondenser() {
    var coilCx = -0.74;
    var coilCz = -0.74;
    var coilW = 1.32;
    var coilH = 1.24;
    var coilD = 0.22;
    var coilBotY = BASE_Y + 0.08;
    var coilMidY = coilBotY + coilH * 0.5;
    var coilTopY = coilBotY + coilH;

    // 3A. Finned Condenser Coil Bank
    var gCoil = new THREE.Group();

    // Heavy bottom support legs & mounting channels resting on BASE_Y
    for (var li = -1; li <= 1; li += 2) {
      var lx = coilCx + li * (coilW * 0.45);
      addChamferBox(gCoil, 0.088, 0.080, 0.30, 0.010, mat.darkSteel, lx, BASE_Y + 0.040, coilCz);
      addBolt(gCoil, 0.008, 0.034, false, mat.machined, lx, BASE_Y + 0.018, coilCz - 0.125);
      addBolt(gCoil, 0.008, 0.034, false, mat.machined, lx, BASE_Y + 0.018, coilCz + 0.125);
    }
    // Top & bottom galvanized casing channels
    addChamferBox(gCoil, coilW + 0.06, 0.044, coilD + 0.04, 0.006, mat.midSteel, coilCx, coilBotY + 0.022, coilCz);
    addChamferBox(gCoil, coilW + 0.06, 0.044, coilD + 0.04, 0.006, mat.midSteel, coilCx, coilTopY - 0.022, coilCz);

    // Left & right tube-sheet end plates with mounting flanges & bolts
    for (var si = -1; si <= 1; si += 2) {
      var exPos = coilCx + si * (coilW * 0.5 + 0.016);
      addBox(gCoil, 0.024, coilH, coilD + 0.036, mat.midSteel, exPos, coilMidY, coilCz);
      // Front/rear return flange lips on end plates
      addBox(gCoil, 0.056, coilH - 0.06, 0.014, mat.darkSteel, exPos + si * 0.016, coilMidY, coilCz + coilD * 0.5 + 0.012);
      addBox(gCoil, 0.056, coilH - 0.06, 0.014, mat.darkSteel, exPos + si * 0.016, coilMidY, coilCz - coilD * 0.5 - 0.012);
      for (var bi = 0; bi < 4; bi++) {
        var by = coilBotY + 0.16 + bi * 0.30;
        addBolt(gCoil, 0.0055, 0.024, true, mat.machined, exPos + si * 0.024, by, coilCz + coilD * 0.5 + 0.014, HPI, 0, 0);
      }
    }

    // 26 aluminum heat-exchange fins spaced cleanly across coil width
    var nFins = 26;
    var finSpan = coilW - 0.08;
    var finGeom = new THREE.BoxGeometry(0.007, coilH - 0.095, coilD - 0.016);
    for (var fi = 0; fi < nFins; fi++) {
      var fx = coilCx - finSpan * 0.5 + (fi / (nFins - 1)) * finSpan;
      var fMat = (fi % 2 === 0) ? mat.machined : mat.lightSteel;
      addMesh(gCoil, finGeom, fMat, fx, coilMidY, coilCz);
    }

    // Horizontal protective tie-bars across front & rear faces of fin pack
    var barYs = [coilBotY + 0.34, coilMidY, coilTopY - 0.34];
    for (var bIdx = 0; bIdx < barYs.length; bIdx++) {
      addBox(gCoil, coilW + 0.02, 0.016, 0.012, mat.darkSteel, coilCx, barYs[bIdx], coilCz + coilD * 0.5 + 0.008);
      addBox(gCoil, coilW + 0.02, 0.016, 0.012, mat.darkSteel, coilCx, barYs[bIdx], coilCz - coilD * 0.5 - 0.008);
    }

    // 2 rows x 6 passes of copper heat-exchange tubes + U-bends
    var tubeRowsZ = [coilCz - 0.052, coilCz + 0.052];
    var nPasses = 6;
    var passBotY = coilBotY + 0.14;
    var passStepY = (coilH - 0.28) / (nPasses - 1);
    var tubeGeom = new THREE.CylinderGeometry(0.013, 0.013, coilW + 0.072, 10);
    tubeGeom.rotateZ(HPI);
    var ubendGeom = new THREE.TorusGeometry(passStepY * 0.5, 0.0125, 8, 10, PI);

    for (var rIdx = 0; rIdx < 2; rIdx++) {
      var tz = tubeRowsZ[rIdx];
      for (var pIdx = 0; pIdx < nPasses; pIdx++) {
        var ty = passBotY + pIdx * passStepY;
        addMesh(gCoil, tubeGeom, mat.copper, coilCx, ty, tz);
        // Left end U-bends connecting pairs (0-1, 2-3, 4-5)
        if (pIdx % 2 === 0) {
          addMesh(gCoil, ubendGeom, mat.copper, coilCx - coilW * 0.5 - 0.032, ty + passStepY * 0.5, tz, 0, 0, HPI);
        }
        // Right end U-bends connecting staggered pairs (1-2, 3-4)
        if (pIdx % 2 === 1 && pIdx < nPasses - 1) {
          addMesh(gCoil, ubendGeom, mat.copper, coilCx + coilW * 0.5 + 0.032, ty + passStepY * 0.5, tz, 0, 0, -HPI);
        }
      }
    }

    // Right-side vertical copper inlet & outlet collector headers
    var hdrX = coilCx + coilW * 0.5 + 0.088;
    // Upper inlet header (collects top 2 passes)
    addCyl(gCoil, 0.024, 0.024, 0.34, 12, mat.copper, hdrX, coilTopY - 0.22, coilCz);
    addCyl(gCoil, 0.025, 0.025, 0.016, 12, mat.copper, hdrX, coilTopY - 0.39, coilCz);
    addFlange(gCoil, 0.048, 0.022, 0.014, 4, 0.005, mat.lightSteel, hdrX, coilTopY - 0.04, coilCz, 0, 0, 0, true);
    // Lower liquid subcooling outlet header
    addCyl(gCoil, 0.022, 0.022, 0.32, 12, mat.copper, hdrX, coilBotY + 0.22, coilCz);
    addCyl(gCoil, 0.024, 0.024, 0.016, 12, mat.copper, hdrX, coilBotY + 0.38, coilCz);
    addFlange(gCoil, 0.046, 0.020, 0.014, 4, 0.005, mat.lightSteel, hdrX, coilBotY + 0.05, coilCz, PI, 0, 0, true);
    // Header feeder stubs into right end-plate
    var feedYs = [passBotY, passBotY + (nPasses - 1) * passStepY];
    for (var fi2 = 0; fi2 < feedYs.length; fi2++) {
      for (var rz2 = 0; rz2 < 2; rz2++) {
        addPipeRun(gCoil, [
          [coilCx + coilW * 0.5 + 0.02, feedYs[fi2], tubeRowsZ[rz2]],
          [hdrX - 0.015, feedYs[fi2], tubeRowsZ[rz2] * 0.5 + coilCz * 0.5],
          [hdrX, feedYs[fi2], coilCz]
        ], 0.012, 8, 8, mat.copper);
      }
    }

    parts.push({ id: 'condenser', obj: gCoil, ex: [-0.25, 0.04, -0.95] });

    // 3B. Top-Mounted Axial Fan, Venturi Shroud & Wire Guard
    var gFan = new THREE.Group();
    var fanCx = coilCx;
    var fanCz = -0.56;
    var deckY = coilTopY + 0.036;

    // Fan deck mounting plate & side transition gussets
    addChamferBox(gFan, 0.96, 0.028, 0.62, 0.035, mat.midSteel, fanCx, deckY, fanCz);
    // Side transition plates down to coil top
    for (var sSide = -1; sSide <= 1; sSide += 2) {
      addBox(gFan, 0.020, 0.064, 0.56, mat.darkSteel, fanCx + sSide * 0.45, deckY - 0.038, fanCz);
      addBolt(gFan, 0.006, 0.026, true, mat.machined, fanCx + sSide * 0.45, deckY - 0.012, fanCz - 0.22);
      addBolt(gFan, 0.006, 0.026, true, mat.machined, fanCx + sSide * 0.45, deckY - 0.012, fanCz + 0.22);
    }
    // Rear duct baffle connecting coil top rear edge to fan deck rear edge
    addBox(gFan, 0.92, 0.068, 0.018, mat.darkSteel, fanCx, deckY - 0.036, coilCz - coilD * 0.5);

    // Spun venturi bell-mouth shroud (LatheGeometry, 20 segments)
    var shroudPts = [
      new THREE.Vector2(0.325, 0.000),
      new THREE.Vector2(0.292, 0.016),
      new THREE.Vector2(0.268, 0.048),
      new THREE.Vector2(0.264, 0.135),
      new THREE.Vector2(0.280, 0.188),
      new THREE.Vector2(0.304, 0.214),
      new THREE.Vector2(0.294, 0.220),
      new THREE.Vector2(0.270, 0.190),
      new THREE.Vector2(0.252, 0.135),
      new THREE.Vector2(0.256, 0.048),
      new THREE.Vector2(0.282, 0.012),
      new THREE.Vector2(0.325, 0.000)
    ];
    addMesh(gFan, new THREE.LatheGeometry(shroudPts, 20), mat.lightSteel, fanCx, deckY + 0.014, fanCz);

    // Shroud mounting bolts around base flange
    for (var sb = 0; sb < 8; sb++) {
      var sba = (sb / 8) * PI * 2 + PI / 8;
      addBolt(gFan, 0.0055, 0.024, false, mat.machined, fanCx + Math.cos(sba) * 0.312, deckY + 0.018, fanCz + Math.sin(sba) * 0.312);
    }

    // Brushless external-rotor fan motor + 4 radial stator struts
    var hubY = deckY + 0.125;
    addCyl(gFan, 0.072, 0.076, 0.115, 16, mat.darkSteel, fanCx, hubY - 0.018, fanCz);
    addCyl(gFan, 0.062, 0.068, 0.022, 16, mat.machined, fanCx, hubY + 0.048, fanCz);
    // Motor cooling ribs
    for (var mr = 0; mr < 3; mr++) {
      addTorus(gFan, 0.075, 0.004, 6, 16, PI * 2, mat.midSteel, fanCx, hubY - 0.046 + mr * 0.022, fanCz, HPI, 0, 0);
    }
    // 4 radial mounting struts from motor base to shroud inner wall
    for (var st = 0; st < 4; st++) {
      var sta = st * HPI + PI * 0.25;
      addBox(gFan, 0.185, 0.016, 0.018, mat.darkSteel, fanCx + Math.cos(sta) * 0.165, deckY + 0.058, fanCz + Math.sin(sta) * 0.165, 0, -sta, 0);
    }

    // 5 swept axial impeller blades (ExtrudeGeometry airfoil shape)
    var bladeShape = new THREE.Shape();
    bladeShape.moveTo(0.066, -0.024);
    bladeShape.quadraticCurveTo(0.145, -0.048, 0.236, -0.032);
    bladeShape.quadraticCurveTo(0.248, 0.002, 0.232, 0.038);
    bladeShape.quadraticCurveTo(0.148, 0.048, 0.066, 0.022);
    bladeShape.closePath();
    var bladeGeom = makeExtrude(bladeShape, 0.008, true, 0.002, 8);
    for (var bl = 0; bl < 5; bl++) {
      var bla = (bl / 5) * PI * 2;
      var bWrap = new THREE.Group();
      bWrap.position.set(fanCx, hubY + 0.010, fanCz);
      bWrap.rotation.y = bla;
      var bMesh = new THREE.Mesh(bladeGeom, mat.machined);
      bMesh.rotation.x = HPI - 0.44;
      bWrap.add(bMesh);
      gFan.add(bWrap);
    }

    // Concentric protective wire finger guard on top of venturi shroud
    var guardY = deckY + 0.232;
    var guardRads = [0.095, 0.175, 0.255];
    for (var gr = 0; gr < guardRads.length; gr++) {
      addTorus(gFan, guardRads[gr], 0.0045, 6, 18, PI * 2, mat.darkSteel, fanCx, guardY, fanCz, HPI, 0, 0);
    }
    for (var gs = 0; gs < 4; gs++) {
      var gsa = gs * HPI;
      addCyl(gFan, 0.0045, 0.0045, 0.58, 6, mat.darkSteel, fanCx, guardY, fanCz, HPI, 0, gsa);
      // Downward mounting clips to shroud rim
      addBox(gFan, 0.014, 0.034, 0.014, mat.midSteel, fanCx + Math.cos(gsa) * 0.292, guardY - 0.014, fanCz + Math.sin(gsa) * 0.292);
    }

    parts.push({ id: 'condenser', obj: gFan, ex: [-0.25, 0.98, -0.65] });
  }

  // =========================================================================
  // 4. PUMP: HORIZONTAL CENTRIFUGAL PUMP (id = 'pump')
  //    Finned electric drive motor, jaw coupling, volute casing, ANSI flanges
  // =========================================================================
  function buildPump() {
    var axisY = -0.46;
    var axisZ = 0.34;

    // 4A. Horizontal Drive Motor, Skid Baseplate & Flexible Coupling
    var gMotor = new THREE.Group();
    var mCx = 0.12;

    // Heavy machined steel baseplate resting on BASE_Y
    addChamferBox(gMotor, 0.84, 0.038, 0.42, 0.014, mat.darkSteel, -0.04, BASE_Y + 0.019, axisZ);
    // 4 baseplate anchor bolts
    for (var abx = -1; abx <= 1; abx += 2) {
      for (var abz = -1; abz <= 1; abz += 2) {
        addBolt(gMotor, 0.008, 0.034, false, mat.machined, -0.04 + abx * 0.36, BASE_Y + 0.036, axisZ + abz * 0.165);
      }
    }
    // Motor mounting pedestals (front & rear feet)
    for (var mf = -1; mf <= 1; mf += 2) {
      addChamferBox(gMotor, 0.28, 0.145, 0.068, 0.008, mat.castIron, mCx, BASE_Y + 0.108, axisZ + mf * 0.118);
      addBolt(gMotor, 0.007, 0.038, true, mat.machined, mCx - 0.10, BASE_Y + 0.046, axisZ + mf * 0.118);
      addBolt(gMotor, 0.007, 0.038, true, mat.machined, mCx + 0.10, BASE_Y + 0.046, axisZ + mf * 0.118);
    }
    // Pump volute support pedestal (attached to skid)
    addChamferBox(gMotor, 0.12, 0.135, 0.18, 0.010, mat.castIron, -0.32, BASE_Y + 0.104, axisZ);

    // Cylindrical motor stator barrel (axis along X)
    addCyl(gMotor, 0.148, 0.148, 0.34, 16, mat.castIron, mCx, axisY, axisZ, 0, 0, HPI);
    // 12 longitudinal cooling fins around motor housing
    for (var cf = 0; cf < 12; cf++) {
      var cfa = (cf / 12) * PI * 2;
      // Skip top narrow zone where terminal box mounts
      if (Math.sin(cfa) > 0.88) continue;
      var fy = axisY + Math.sin(cfa) * 0.158;
      var fz = axisZ + Math.cos(cfa) * 0.158;
      addBox(gMotor, 0.31, 0.009, 0.024, mat.darkSteel, mCx, fy, fz, cfa, 0, 0);
    }

    // Drive-end & non-drive-end cast bells + tie bolts
    addCyl(gMotor, 0.142, 0.152, 0.046, 16, mat.midSteel, mCx - 0.192, axisY, axisZ, 0, 0, HPI);
    addCyl(gMotor, 0.152, 0.136, 0.056, 16, mat.midSteel, mCx + 0.196, axisY, axisZ, 0, 0, HPI);
    // Rear cooling fan cowl with concentric vent rings
    addCyl(gMotor, 0.124, 0.144, 0.095, 16, mat.darkSteel, mCx + 0.258, axisY, axisZ, 0, 0, HPI);
    addTorus(gMotor, 0.088, 0.005, 6, 14, PI * 2, mat.machined, mCx + 0.306, axisY, axisZ, 0, HPI, 0);
    addTorus(gMotor, 0.048, 0.005, 6, 12, PI * 2, mat.machined, mCx + 0.306, axisY, axisZ, 0, HPI, 0);
    for (var tb = 0; tb < 4; tb++) {
      var tba = tb * HPI + PI * 0.25;
      addBolt(gMotor, 0.0055, 0.048, false, mat.machined, mCx - 0.196, axisY + Math.sin(tba) * 0.134, axisZ + Math.cos(tba) * 0.134, 0, 0, HPI);
    }

    // Motor top terminal box + gasket + cable gland
    var mtY = axisY + 0.175;
    addChamferBox(gMotor, 0.125, 0.068, 0.115, 0.010, mat.midSteel, mCx + 0.02, mtY, axisZ);
    addBox(gMotor, 0.122, 0.005, 0.112, mat.insul, mCx + 0.02, mtY + 0.036, axisZ);
    addChamferBox(gMotor, 0.130, 0.016, 0.120, 0.010, mat.lightSteel, mCx + 0.02, mtY + 0.045, axisZ);
    addCyl(gMotor, 0.013, 0.015, 0.032, 10, mat.copper, mCx + 0.02, mtY, axisZ + 0.072, HPI, 0, 0);
    for (var tbx = -1; tbx <= 1; tbx += 2) {
      for (var tbz = -1; tbz <= 1; tbz += 2) {
        addBolt(gMotor, 0.0045, 0.018, false, mat.machined, mCx + 0.02 + tbx * 0.048, mtY + 0.050, axisZ + tbz * 0.044);
      }
    }

    // Drive shaft, lantern bracket & flexible jaw coupling (with beige elastomer spider)
    addCyl(gMotor, 0.024, 0.024, 0.175, 12, mat.machined, mCx - 0.275, axisY, axisZ, 0, 0, HPI);
    addCyl(gMotor, 0.052, 0.052, 0.030, 14, mat.midSteel, mCx - 0.245, axisY, axisZ, 0, 0, HPI);
    addCyl(gMotor, 0.050, 0.050, 0.018, 14, mat.insul, mCx - 0.270, axisY, axisZ, 0, 0, HPI);
    addCyl(gMotor, 0.052, 0.052, 0.030, 14, mat.midSteel, mCx - 0.295, axisY, axisZ, 0, 0, HPI);
    // Open coupling guard arch
    addTorus(gMotor, 0.072, 0.008, 6, 12, PI, mat.darkSteel, mCx - 0.270, axisY, axisZ, 0, HPI, 0);

    parts.push({ id: 'pump', obj: gMotor, ex: [0.35, -0.45, 0.78] });

    // 4B. Centrifugal Volute Casing, Mechanical Seal Housing & Flanges
    var gVol = new THREE.Group();
    var vCx = -0.32;

    // Bearing / mechanical seal housing neck
    addCyl(gVol, 0.072, 0.088, 0.092, 14, mat.midSteel, vCx + 0.095, axisY, axisZ, 0, 0, HPI);
    addCyl(gVol, 0.062, 0.062, 0.026, 14, mat.copper, vCx + 0.132, axisY, axisZ, 0, 0, HPI);

    // Snail-scroll volute casing (ExtrudeGeometry in Y-Z plane, rotated onto X)
    var volShape = new THREE.Shape();
    var vSegs = 24;
    for (var vi = 0; vi <= vSegs; vi++) {
      var vt = vi / vSegs;
      var va = -HPI + vt * PI * 2;
      var vr = 0.118 + 0.048 * vt;
      var vx = Math.cos(va) * vr;
      var vy = Math.sin(va) * vr;
      if (vi === 0) volShape.moveTo(vx, vy);
      else volShape.lineTo(vx, vy);
    }
    volShape.closePath();
    var volGeom = makeExtrude(volShape, 0.098, true, 0.008, 12);
    volGeom.rotateY(HPI);
    addMesh(gVol, volGeom, mat.castIron, vCx, axisY, axisZ);

    // Rear seal plate & front bolted suction cover with beige gasket + 8 bolts
    addCyl(gVol, 0.144, 0.144, 0.018, 16, mat.lightSteel, vCx - 0.056, axisY, axisZ, 0, 0, HPI);
    addCyl(gVol, 0.138, 0.138, 0.006, 16, mat.insul, vCx - 0.046, axisY, axisZ, 0, 0, HPI);
    for (var vb = 0; vb < 8; vb++) {
      var vba = (vb / 8) * PI * 2;
      addBolt(gVol, 0.0055, 0.036, false, mat.machined, vCx - 0.062, axisY + Math.sin(vba) * 0.124, axisZ + Math.cos(vba) * 0.124, 0, 0, HPI);
    }

    // Axial horizontal suction nozzle & 4-bolt ANSI flange facing -X
    addCyl(gVol, 0.042, 0.048, 0.088, 14, mat.castIron, vCx - 0.105, axisY, axisZ, 0, 0, HPI);
    addFlange(gVol, 0.082, 0.040, 0.018, 4, 0.007, mat.lightSteel, vCx - 0.155, axisY, axisZ, 0, 0, HPI, true);

    // Tangential vertical discharge nozzle & 4-bolt ANSI flange pointing +Y
    addCyl(gVol, 0.036, 0.042, 0.165, 14, mat.castIron, vCx, axisY + 0.215, axisZ + 0.052);
    addFlange(gVol, 0.074, 0.035, 0.018, 4, 0.0065, mat.lightSteel, vCx, axisY + 0.305, axisZ + 0.052, 0, 0, 0, true);
    // Drain plug at bottom of volute
    addHexNut(gVol, 0.014, 0.018, mat.copper, vCx, axisY - 0.155, axisZ);

    parts.push({ id: 'pump', obj: gVol, ex: [-0.22, -0.35, 0.92] });
  }

  // =========================================================================
  // 5. COOLANT: EXPANSION / MAKEUP COOLANT TANK (id = 'coolant')
  //    Vertical pressurized vessel, level sight-glass window, filler cap, ports
  // =========================================================================
  function buildCoolant() {
    var tx = 0.58;
    var tz = -0.40;
    var tankBotY = BASE_Y + 0.16;

    // 5A. Main Expansion Tank Shell, Support Stand & Sight-Glass Level Window
    var gTank = new THREE.Group();

    // 3-legged tubular floor stand + base ring resting on BASE_Y
    addTorus(gTank, 0.215, 0.014, 8, 16, PI * 2, mat.darkSteel, tx, BASE_Y + 0.014, tz, HPI, 0, 0);
    for (var leg = 0; leg < 3; leg++) {
      var la = (leg / 3) * PI * 2 + PI * 0.16;
      var lx = tx + Math.cos(la) * 0.210;
      var lz = tz + Math.sin(la) * 0.210;
      addCyl(gTank, 0.016, 0.018, 0.24, 10, mat.darkSteel, lx, BASE_Y + 0.125, lz);
      addChamferBox(gTank, 0.068, 0.014, 0.068, 0.010, mat.midSteel, lx, BASE_Y + 0.007, lz);
      addBolt(gTank, 0.006, 0.024, false, mat.machined, lx + Math.cos(la) * 0.022, BASE_Y + 0.014, lz + Math.sin(la) * 0.022);
    }

    // Vertical dished-head tank vessel (LatheGeometry, 18 segments)
    var tankPts = [
      new THREE.Vector2(0.000, 0.000),
      new THREE.Vector2(0.110, 0.012),
      new THREE.Vector2(0.195, 0.048),
      new THREE.Vector2(0.242, 0.105),
      new THREE.Vector2(0.248, 0.145),
      new THREE.Vector2(0.248, 0.920),
      new THREE.Vector2(0.240, 0.968),
      new THREE.Vector2(0.192, 1.022),
      new THREE.Vector2(0.115, 1.055),
      new THREE.Vector2(0.000, 1.066)
    ];
    addMesh(gTank, new THREE.LatheGeometry(tankPts, 18), mat.midSteel, tx, tankBotY, tz);

    // Stiffening weld girth bands & mounting strap rings
    addTorus(gTank, 0.251, 0.008, 8, 18, PI * 2, mat.lightSteel, tx, tankBotY + 0.150, tz, HPI, 0, 0);
    addTorus(gTank, 0.251, 0.008, 8, 18, PI * 2, mat.lightSteel, tx, tankBotY + 0.915, tz, HPI, 0, 0);
    addCyl(gTank, 0.252, 0.252, 0.032, 18, mat.darkSteel, tx, tankBotY + 0.535, tz);

    // Front-mounted Liquid Level Sight-Glass Window Assembly (facing +Z)
    var sgZ = tz + 0.268;
    var sgMidY = tankBotY + 0.535;
    // Recessed window bezel housing
    addChamferBox(gTank, 0.118, 0.54, 0.046, 0.012, mat.lightSteel, tx, sgMidY, sgZ);
    // Dark recessed sight channel
    addBox(gTank, 0.042, 0.44, 0.012, mat.darkSteel, tx, sgMidY, sgZ + 0.022);
    // Beige coolant level indicator strip (lower 65% filled)
    addBox(gTank, 0.030, 0.28, 0.014, mat.insul, tx, sgMidY - 0.072, sgZ + 0.024);
    // Graduated level tick marks along sight glass
    for (var tk = 0; tk < 7; tk++) {
      var tky = sgMidY - 0.18 + tk * 0.06;
      addBox(gTank, 0.018, 0.005, 0.006, mat.machined, tx + 0.036, tky, sgZ + 0.024);
      addBox(gTank, 0.018, 0.005, 0.006, mat.machined, tx - 0.036, tky, sgZ + 0.024);
    }
    // 8 perimeter bezel bolts
    for (var sbi = 0; sbi < 4; sbi++) {
      var sby = sgMidY - 0.21 + sbi * 0.14;
      addBolt(gTank, 0.0045, 0.022, false, mat.machined, tx - 0.044, sby, sgZ + 0.022, HPI, 0, 0);
      addBolt(gTank, 0.0045, 0.022, false, mat.machined, tx + 0.044, sby, sgZ + 0.022, HPI, 0, 0);
    }
    // Upper & lower sight-glass isolation petcock bosses
    addCyl(gTank, 0.018, 0.018, 0.065, 10, mat.copper, tx, sgMidY + 0.295, tz + 0.245, HPI, 0, 0);
    addCyl(gTank, 0.018, 0.018, 0.065, 10, mat.copper, tx, sgMidY - 0.295, tz + 0.245, HPI, 0, 0);
    addHexNut(gTank, 0.022, 0.018, mat.machined, tx, sgMidY + 0.295, sgZ + 0.006, HPI, 0, 0);
    addHexNut(gTank, 0.022, 0.018, mat.machined, tx, sgMidY - 0.295, sgZ + 0.006, HPI, 0, 0);

    // Bottom suction outlet nozzle + flange (feeds pump suction pipe)
    addCyl(gTank, 0.034, 0.038, 0.072, 12, mat.midSteel, tx, tankBotY - 0.025, tz);
    addFlange(gTank, 0.068, 0.034, 0.016, 4, 0.006, mat.lightSteel, tx, tankBotY - 0.062, tz, PI, 0, 0, true);
    // Side return inlet nozzle (+Z/-X shoulder)
    addCyl(gTank, 0.028, 0.032, 0.064, 12, mat.midSteel, tx - 0.235, tankBotY + 0.24, tz, 0, 0, HPI);
    addFlange(gTank, 0.058, 0.028, 0.014, 4, 0.0055, mat.lightSteel, tx - 0.272, tankBotY + 0.24, tz, 0, 0, HPI, true);

    parts.push({ id: 'coolant', obj: gTank, ex: [0.92, 0.28, -0.62] });

    // 5B. Pressurized Filler Cap, Neck & Automatic Air-Bleed Valve
    var gCap = new THREE.Group();
    var capY = tankBotY + 1.066;

    // Threaded filler neck welded to top dome
    addCyl(gCap, 0.068, 0.076, 0.048, 14, mat.lightSteel, tx, capY + 0.018, tz);
    addCyl(gCap, 0.072, 0.072, 0.007, 14, mat.insul, tx, capY + 0.044, tz);
    // Heavy winged bayonet pressure cap
    addCyl(gCap, 0.078, 0.074, 0.036, 14, mat.darkSteel, tx, capY + 0.066, tz);
    addChamferBox(gCap, 0.195, 0.024, 0.046, 0.008, mat.machined, tx, capY + 0.078, tz);
    addCyl(gCap, 0.036, 0.036, 0.018, 12, mat.machined, tx, capY + 0.092, tz);
    // Side overflow / pressure-relief stub
    addCyl(gCap, 0.011, 0.011, 0.068, 10, mat.copper, tx + 0.088, capY + 0.026, tz, 0, 0, HPI);
    // Automatic air-vent float valve on tank top shoulder
    var avX = tx - 0.135;
    var avY = tankBotY + 1.032;
    addHexNut(gCap, 0.022, 0.018, mat.copper, avX, avY + 0.012, tz);
    addCyl(gCap, 0.026, 0.024, 0.068, 12, mat.copper, avX, avY + 0.054, tz);
    addCyl(gCap, 0.016, 0.022, 0.022, 12, mat.machined, avX, avY + 0.098, tz);

    parts.push({ id: 'coolant', obj: gCap, ex: [0.92, 0.92, -0.62] });
  }

  // =========================================================================
  // 6. VALVE: ELECTRONIC EXPANSION VALVE & BALL VALVES (id = 'valve')
  //    EEV stepper-motor valve, 3-way mixing valve, and twin flanged ball valves
  // =========================================================================
  function addBallValve(parent, x, y, z, rotY) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;

    // 3-piece bolted stainless ball-valve body (flow axis along local X)
    addCyl(g, 0.046, 0.046, 0.076, 14, mat.castIron, 0, 0, 0, 0, 0, HPI);
    addBox(g, 0.066, 0.078, 0.078, mat.midSteel, 0, 0, 0);
    // 4 body tie-bolts clamping the 3-piece body
    for (var ty = -1; ty <= 1; ty += 2) {
      for (var tz = -1; tz <= 1; tz += 2) {
        addBolt(g, 0.005, 0.110, true, mat.machined, 0, ty * 0.036, tz * 0.036, 0, 0, HPI);
      }
    }
    // Twin 4-bolt inlet & outlet flanges
    addFlange(g, 0.072, 0.034, 0.016, 4, 0.006, mat.lightSteel, -0.078, 0, 0, 0, 0, HPI, true);
    addFlange(g, 0.072, 0.034, 0.016, 4, 0.006, mat.lightSteel, 0.078, 0, 0, 0, 0, -HPI, true);

    // Valve stem, packing gland nut & stop plate
    addCyl(g, 0.022, 0.026, 0.042, 12, mat.midSteel, 0, 0.056, 0);
    addHexNut(g, 0.022, 0.016, mat.machined, 0, 0.082, 0);
    addCyl(g, 0.012, 0.012, 0.034, 10, mat.machined, 0, 0.102, 0);
    addBox(g, 0.046, 0.008, 0.046, mat.darkSteel, 0, 0.092, 0);

    // Quarter-turn lever handle + beige grip sleeve
    addChamferBox(g, 0.034, 0.016, 0.034, 0.005, mat.darkSteel, 0, 0.118, 0);
    addBox(g, 0.145, 0.012, 0.022, mat.machined, 0.072, 0.122, 0);
    addChamferBox(g, 0.118, 0.020, 0.028, 0.006, mat.insul, 0.155, 0.122, 0);
    addHexNut(g, 0.014, 0.012, mat.machined, 0, 0.130, 0);

    parent.add(g);
    return g;
  }

  function buildValves() {
    // 6A. Electronic Expansion Valve (EEV) + 3-Way Proportional Mixing Valve
    var gCtrl = new THREE.Group();

    // Electronic Expansion Valve (EEV) on refrigerant liquid line
    var ex = 0.08;
    var ey = 0.06;
    var ez = -0.44;
    // Right-angle machined copper/brass valve body
    addChamferBox(gCtrl, 0.068, 0.072, 0.068, 0.010, mat.copper, ex, ey, ez);
    // Horizontal inlet stub (from condenser) + hex union nut
    addCyl(gCtrl, 0.016, 0.016, 0.068, 10, mat.copper, ex, ey, ez - 0.056, HPI, 0, 0);
    addHexNut(gCtrl, 0.026, 0.020, mat.copper, ex, ey, ez - 0.044, HPI, 0, 0);
    // Bottom outlet stub (toward evaporator/suction loop) + hex union nut
    addCyl(gCtrl, 0.016, 0.016, 0.068, 10, mat.copper, ex, ey - 0.056, ez);
    addHexNut(gCtrl, 0.026, 0.020, mat.copper, ex, ey - 0.044, ez);
    // Stainless needle-valve bonnet & locking ring
    addHexNut(gCtrl, 0.032, 0.020, mat.machined, ex, ey + 0.046, ez);
    addCyl(gCtrl, 0.024, 0.026, 0.048, 12, mat.machined, ex, ey + 0.078, ez);
    // Cylindrical stepper-motor electromagnetic coil head
    addCyl(gCtrl, 0.048, 0.048, 0.112, 16, mat.darkSteel, ex, ey + 0.148, ez);
    addTorus(gCtrl, 0.049, 0.005, 6, 16, PI * 2, mat.machined, ex, ey + 0.104, ez, HPI, 0, 0);
    addTorus(gCtrl, 0.049, 0.005, 6, 16, PI * 2, mat.machined, ex, ey + 0.192, ez, HPI, 0, 0);
    addCyl(gCtrl, 0.034, 0.038, 0.018, 14, mat.lightSteel, ex, ey + 0.212, ez);
    // Waterproof electrical plug & beige strain-relief boot on coil side
    addChamferBox(gCtrl, 0.042, 0.036, 0.044, 0.006, mat.midSteel, ex + 0.054, ey + 0.152, ez);
    addCyl(gCtrl, 0.011, 0.013, 0.032, 10, mat.insul, ex + 0.084, ey + 0.152, ez, 0, 0, HPI);

    // 3-Way Proportional Bypass Valve on coolant return/bypass junction
    var wx = 0.08;
    var wy = -0.34;
    var wz = -0.14;
    // T-shaped cast valve body
    addCyl(gCtrl, 0.038, 0.038, 0.155, 12, mat.castIron, wx, wy, wz, 0, 0, HPI);
    addCyl(gCtrl, 0.036, 0.036, 0.105, 12, mat.castIron, wx, wy, wz + 0.048, HPI, 0, 0);
    addFlange(gCtrl, 0.064, 0.030, 0.014, 4, 0.0055, mat.lightSteel, wx - 0.082, wy, wz, 0, 0, HPI, true);
    addFlange(gCtrl, 0.064, 0.030, 0.014, 4, 0.0055, mat.lightSteel, wx + 0.082, wy, wz, 0, 0, -HPI, true);
    addFlange(gCtrl, 0.064, 0.030, 0.014, 4, 0.0055, mat.lightSteel, wx, wy, wz + 0.102, HPI, 0, 0, true);
    // Rotary actuator yoke & motorized control box on top
    addCyl(gCtrl, 0.022, 0.028, 0.056, 10, mat.machined, wx, wy + 0.058, wz);
    addChamferBox(gCtrl, 0.112, 0.098, 0.096, 0.012, mat.darkSteel, wx, wy + 0.134, wz);
    addBox(gCtrl, 0.108, 0.005, 0.092, mat.insul, wx, wy + 0.184, wz);
    addChamferBox(gCtrl, 0.116, 0.016, 0.100, 0.010, mat.lightSteel, wx, wy + 0.194, wz);
    addCyl(gCtrl, 0.018, 0.018, 0.014, 12, mat.machined, wx, wy + 0.208, wz);

    parts.push({ id: 'valve', obj: gCtrl, ex: [0.35, 0.82, -0.18] });

    // 6B. Supply & Return Main Isolation Ball Valves
    var gBall = new THREE.Group();
    // Supply main isolation ball valve (X=0.52, Y=0.14, Z=0.39)
    addBallValve(gBall, 0.52, 0.14, 0.39, 0);
    // Return main isolation ball valve (X=0.52, Y=-0.34, Z=0.68)
    addBallValve(gBall, 0.52, -0.34, 0.68, 0);

    parts.push({ id: 'valve', obj: gBall, ex: [0.92, 0.16, 0.80] });
  }

  // =========================================================================
  // 7. PIPE: MAIN HEADERS, BRANCH PIPING & QUICK-CONNECT COUPLINGS (id = 'pipe')
  //    Refrigerant loop, coolant loop, battery-rack dual manifold & 8 QD couplings
  // =========================================================================
  function addQuickConnect(parent, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    // Welded manifold boss
    addCyl(g, 0.028, 0.032, 0.028, 12, mat.midSteel, 0.014, 0, 0, 0, 0, HPI);
    // Short stainless branch stub
    addCyl(g, 0.020, 0.020, 0.095, 12, mat.lightSteel, 0.072, 0, 0, 0, 0, HPI);
    // Hex wrench mounting nut
    addHexNut(g, 0.032, 0.024, mat.machined, 0.128, 0, 0, 0, 0, HPI);
    // Female quick-disconnect main body
    addCyl(g, 0.029, 0.029, 0.068, 14, mat.lightSteel, 0.172, 0, 0, 0, 0, HPI);
    // Spring-loaded knurled locking collar sleeve (stepped with grip grooves)
    addCyl(g, 0.036, 0.036, 0.048, 14, mat.darkSteel, 0.184, 0, 0, 0, 0, HPI);
    addTorus(g, 0.036, 0.0035, 6, 14, PI * 2, mat.machined, 0.170, 0, 0, 0, HPI, 0);
    addTorus(g, 0.036, 0.0035, 6, 14, PI * 2, mat.machined, 0.184, 0, 0, 0, HPI, 0);
    addTorus(g, 0.036, 0.0035, 6, 14, PI * 2, mat.machined, 0.198, 0, 0, 0, HPI, 0);
    // Beige O-ring seal / visual lock indicator band
    addCyl(g, 0.031, 0.031, 0.010, 14, mat.insul, 0.214, 0, 0, 0, 0, HPI);
    // Male quick-connect plug nose + hex collar + flat-face poppet valve
    addCyl(g, 0.024, 0.026, 0.056, 14, mat.machined, 0.246, 0, 0, 0, 0, HPI);
    addHexNut(g, 0.029, 0.018, mat.lightSteel, 0.282, 0, 0, 0, 0, HPI);
    addCyl(g, 0.018, 0.022, 0.042, 12, mat.machined, 0.310, 0, 0, 0, 0, HPI);
    // Central flat-face check-valve poppet tip
    addCyl(g, 0.010, 0.010, 0.012, 10, mat.copper, 0.334, 0, 0, 0, 0, HPI);
    parent.add(g);
    return g;
  }

  function buildPipes() {
    // 7A. Internal Refrigerant & Coolant Interconnect Piping
    var gLoop = new THREE.Group();

    // 1) Copper refrigerant discharge line: Compressor top (-1.10, 0.48, 0.22) -> Condenser inlet (0.01, 0.50, -0.74)
    addPipeRun(gLoop, [
      [-1.10, 0.48, 0.22],
      [-1.10, 0.58, 0.18],
      [-0.78, 0.58, -0.06],
      [-0.36, 0.58, -0.34],
      [0.01, 0.58, -0.58],
      [0.01, 0.50, -0.74]
    ], 0.020, 26, 10, mat.copper);
    addPipeClamp(gLoop, 0.022, -0.58, 0.58, -0.20, 0, 0.62, HPI);

    // 2) Copper refrigerant liquid line: Condenser bottom outlet (0.01, -0.65, -0.74) -> EEV inlet (0.08, 0.06, -0.52)
    addPipeRun(gLoop, [
      [0.01, -0.65, -0.74],
      [0.01, -0.66, -0.58],
      [0.08, -0.34, -0.56],
      [0.08, 0.06, -0.56],
      [0.08, 0.06, -0.51]
    ], 0.016, 22, 10, mat.copper);
    // Inline filter-drier cylinder on liquid line
    addCyl(gLoop, 0.032, 0.032, 0.145, 14, mat.midSteel, 0.08, -0.24, -0.56);
    addTorus(gLoop, 0.032, 0.004, 6, 14, PI * 2, mat.copper, 0.08, -0.172, -0.56, HPI, 0, 0);
    addTorus(gLoop, 0.032, 0.004, 6, 14, PI * 2, mat.copper, 0.08, -0.308, -0.56, HPI, 0, 0);

    // 3) Copper suction return line: EEV outlet (0.08, -0.02, -0.44) -> Compressor suction (-0.78, -0.05, 0.22)
    addPipeRun(gLoop, [
      [0.08, -0.02, -0.44],
      [0.08, -0.14, -0.44],
      [-0.22, -0.14, -0.24],
      [-0.56, -0.08, 0.08],
      [-0.78, -0.05, 0.22]
    ], 0.022, 24, 10, mat.copper);
    // Beige thermal insulation wrap along cold suction line segment
    addPipeRun(gLoop, [
      [-0.18, -0.14, -0.26],
      [-0.48, -0.10, 0.00],
      [-0.68, -0.06, 0.16]
    ], 0.030, 14, 10, mat.insul);

    // 4) Coolant tank bottom outlet (0.58, -0.69, -0.40) -> Pump suction flange (-0.48, -0.46, 0.34)
    addPipeRun(gLoop, [
      [0.58, -0.69, -0.40],
      [0.58, -0.70, -0.12],
      [0.14, -0.56, -0.08],
      [-0.48, -0.54, 0.04],
      [-0.56, -0.46, 0.24],
      [-0.48, -0.46, 0.34]
    ], 0.032, 28, 12, mat.lightSteel);
    addPipeClamp(gLoop, 0.034, 0.14, -0.56, -0.08, 0, 0, HPI);

    // 5) Pump vertical discharge (-0.32, -0.15, 0.39) -> Supply Ball Valve #1 inlet (0.44, 0.14, 0.39)
    addPipeRun(gLoop, [
      [-0.32, -0.15, 0.39],
      [-0.32, 0.14, 0.39],
      [0.06, 0.14, 0.39],
      [0.44, 0.14, 0.39]
    ], 0.030, 20, 12, mat.lightSteel);
    // Sensor tee boss welded at (0.04, 0.14, 0.39) for primary pressure gauge
    addCyl(gLoop, 0.038, 0.038, 0.072, 12, mat.midSteel, 0.04, 0.14, 0.39, 0, 0, HPI);
    addCyl(gLoop, 0.024, 0.028, 0.046, 12, mat.midSteel, 0.04, 0.175, 0.39);
    // Insulation jacket on straight supply pipe
    addCyl(gLoop, 0.038, 0.038, 0.22, 12, mat.insul, 0.24, 0.14, 0.39, 0, 0, HPI);
    addPipeClamp(gLoop, 0.039, 0.24, 0.14, 0.39, 0, 0, HPI);

    // 6) Supply Ball Valve #1 outlet (0.60, 0.14, 0.39) -> Supply Manifold (1.06, 0.14, 0.39)
    addCyl(gLoop, 0.030, 0.030, 0.46, 12, mat.lightSteel, 0.83, 0.14, 0.39, 0, 0, HPI);
    addFlange(gLoop, 0.064, 0.030, 0.014, 4, 0.0055, mat.midSteel, 0.99, 0.14, 0.39, 0, 0, HPI, true);

    // 7) Return Manifold (1.06, -0.34, 0.68) -> Return Ball Valve #2 (0.60, -0.34, 0.68)
    addCyl(gLoop, 0.030, 0.030, 0.46, 12, mat.lightSteel, 0.83, -0.34, 0.68, 0, 0, HPI);
    addFlange(gLoop, 0.064, 0.030, 0.014, 4, 0.0055, mat.midSteel, 0.99, -0.34, 0.68, 0, 0, HPI, true);

    // 8) Return Ball Valve #2 outlet (0.44, -0.34, 0.68) -> 3-Way Valve (0.08, -0.34, -0.04) -> Tank Return (0.31, -0.38, -0.40)
    addPipeRun(gLoop, [
      [0.44, -0.34, 0.68],
      [0.14, -0.34, 0.68],
      [0.08, -0.34, 0.26],
      [0.08, -0.34, -0.04]
    ], 0.028, 22, 12, mat.lightSteel);
    addPipeRun(gLoop, [
      [0.16, -0.34, -0.14],
      [0.24, -0.36, -0.26],
      [0.26, -0.38, -0.40],
      [0.31, -0.38, -0.40]
    ], 0.026, 16, 12, mat.lightSteel);
    // Bypass branch from 3-way valve left port (-0.01, -0.34, -0.14) down to suction line
    addPipeRun(gLoop, [
      [-0.01, -0.34, -0.14],
      [-0.14, -0.34, -0.12],
      [-0.14, -0.54, -0.06]
    ], 0.024, 14, 10, mat.lightSteel);

    parts.push({ id: 'pipe', obj: gLoop, ex: [0.0, 0.68, 0.38] });

    // 7B. Battery-Cluster Dual Vertical Distribution Manifolds & 8 Quick-Connect Couplings
    var gMan = new THREE.Group();
    var manX = 1.06;
    var supZ = 0.39;
    var retZ = 0.68;
    var manH = 1.12;
    var manMidY = 0.04;

    // Support frame & baseplate for the dual manifold rack resting on BASE_Y
    addChamferBox(gMan, 0.24, 0.032, 0.56, 0.012, mat.darkSteel, manX, BASE_Y + 0.016, (supZ + retZ) * 0.5);
    addBox(gMan, 0.036, 0.34, 0.036, mat.darkSteel, manX, BASE_Y + 0.18, supZ);
    addBox(gMan, 0.036, 0.34, 0.036, mat.darkSteel, manX, BASE_Y + 0.18, retZ);
    // Horizontal cross-ties clamping both manifolds together
    var tieYs = [-0.46, 0.04, 0.54];
    for (var ti = 0; ti < tieYs.length; ti++) {
      addBox(gMan, 0.032, 0.028, 0.36, mat.darkSteel, manX - 0.056, tieYs[ti], (supZ + retZ) * 0.5);
      addPipeClamp(gMan, 0.046, manX, tieYs[ti], supZ, 0, HPI, 0);
      addPipeClamp(gMan, 0.046, manX, tieYs[ti], retZ, 0, HPI, 0);
    }

    // Supply & Return vertical header pipes with domed end caps & sensor bosses
    var hdrZs = [supZ, retZ];
    for (var hi = 0; hi < 2; hi++) {
      var hz = hdrZs[hi];
      addCyl(gMan, 0.044, 0.044, manH, 16, mat.lightSteel, manX, manMidY, hz);
      // Lower bolted blind flange / drain cap
      addFlange(gMan, 0.072, 0.042, 0.016, 4, 0.006, mat.midSteel, manX, manMidY - manH * 0.5 - 0.008, hz, PI, 0, 0, true);
      // Upper cap with thermowell boss for temperature sensor
      addCyl(gMan, 0.046, 0.046, 0.024, 16, mat.midSteel, manX, manMidY + manH * 0.5 + 0.012, hz);
      addHexNut(gMan, 0.026, 0.018, mat.machined, manX, manMidY + manH * 0.5 + 0.032, hz);
      // 4 battery-pack branch quick-connect couplings per manifold (8 total)
      var branchYs = [-0.34, -0.08, 0.18, 0.44];
      for (var bi2 = 0; bi2 < branchYs.length; bi2++) {
        addQuickConnect(gMan, manX + 0.042, branchYs[bi2], hz);
      }
    }

    // Base anchor bolts on manifold stanchion
    for (var mbz = -1; mbz <= 1; mbz += 2) {
      addBolt(gMan, 0.007, 0.030, false, mat.machined, manX - 0.08, BASE_Y + 0.032, (supZ + retZ) * 0.5 + mbz * 0.22);
      addBolt(gMan, 0.007, 0.030, false, mat.machined, manX + 0.08, BASE_Y + 0.032, (supZ + retZ) * 0.5 + mbz * 0.22);
    }

    parts.push({ id: 'pipe', obj: gMan, ex: [1.22, 0.0, 0.35] });
  }

  // =========================================================================
  // 8. SENSOR: TEMPERATURE & PRESSURE SENSORS (id = 'sensor')
  //    Primary pressure gauge (SOLE vermilion accent!), discharge transducer,
  //    supply/return PT100 temperature sensors, suction pressure/temp probe
  // =========================================================================
  function addTempSensor(parent, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    // Submerged stainless thermowell probe (visible when exploded!)
    addCyl(g, 0.009, 0.007, 0.088, 10, mat.machined, 0, -0.044, 0);
    // Hex process thread nut
    addHexNut(g, 0.022, 0.018, mat.machined, 0, 0.010, 0);
    // Cooling extension neck + beige thermal isolator ring
    addCyl(g, 0.012, 0.012, 0.044, 10, mat.lightSteel, 0, 0.040, 0);
    addCyl(g, 0.016, 0.016, 0.012, 10, mat.insul, 0, 0.066, 0);
    // Cylindrical transmitter head housing
    addCyl(g, 0.026, 0.026, 0.064, 14, mat.darkSteel, 0, 0.104, 0);
    addCyl(g, 0.028, 0.028, 0.012, 14, mat.machined, 0, 0.140, 0);
    // Top M12 circular aviation connector plug
    addCyl(g, 0.012, 0.014, 0.030, 10, mat.machined, 0, 0.160, 0);
    addHexNut(g, 0.015, 0.010, mat.copper, 0, 0.154, 0);
    // Side cable gland
    addCyl(g, 0.009, 0.011, 0.026, 8, mat.machined, 0.032, 0.104, 0, 0, 0, HPI);
    parent.add(g);
    return g;
  }

  function addPressureTransducer(parent, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    // Threaded process stem
    addCyl(g, 0.010, 0.010, 0.036, 10, mat.copper, 0, -0.018, 0);
    // Heavy hex wrench body
    addHexNut(g, 0.024, 0.024, mat.machined, 0, 0.014, 0);
    // Stainless sensor barrel + beige seal collar
    addCyl(g, 0.019, 0.019, 0.072, 12, mat.lightSteel, 0, 0.062, 0);
    addCyl(g, 0.021, 0.021, 0.010, 12, mat.insul, 0, 0.102, 0);
    // DIN / M12 electrical connector head
    addChamferBox(g, 0.038, 0.036, 0.038, 0.005, mat.darkSteel, 0, 0.124, 0);
    addCyl(g, 0.009, 0.011, 0.026, 8, mat.machined, 0.026, 0.124, 0, 0, 0, HPI);
    parent.add(g);
    return g;
  }

  function buildSensors() {
    var gSens = new THREE.Group();

    // 1) PRIMARY SUPPLY PRESSURE GAUGE — carries the SOLE vermilion accent
    var pgX = 0.04;
    var pgY = 0.20;
    var pgZ = 0.39;
    var gGauge = new THREE.Group();
    gGauge.position.set(pgX, pgY, pgZ);
    // Threaded stem + hex mounting nut
    addCyl(gGauge, 0.011, 0.011, 0.042, 10, mat.copper, 0, -0.012, 0);
    addHexNut(gGauge, 0.024, 0.022, mat.machined, 0, 0.020, 0);
    // Finned cooling siphon neck
    addCyl(gGauge, 0.014, 0.014, 0.068, 12, mat.lightSteel, 0, 0.062, 0);
    for (var gf = 0; gf < 3; gf++) {
      addCyl(gGauge, 0.026, 0.026, 0.005, 12, mat.machined, 0, 0.046 + gf * 0.016, 0);
    }
    // Cylindrical pressure gauge dial housing (facing +Z)
    var dialY = 0.165;
    addCyl(gGauge, 0.078, 0.078, 0.048, 18, mat.darkSteel, 0, dialY, 0, HPI, 0, 0);
    addCyl(gGauge, 0.072, 0.072, 0.010, 18, mat.machined, 0, dialY, 0.022, HPI, 0, 0);
    // SOLE VERMILION ACCENT IN ENTIRE MODEL: pressure gauge head bezel ring
    addTorus(gGauge, 0.076, 0.009, 8, 18, PI * 2, mat.vermilion, 0, dialY, 0.024);
    // Gauge dial graduation ticks (7 radial marks)
    for (var gt = 0; gt < 7; gt++) {
      var gta = -PI * 0.72 + (gt / 6) * PI * 1.44;
      addBox(gGauge, 0.005, 0.016, 0.004, mat.darkSteel, Math.sin(gta) * 0.052, dialY + Math.cos(gta) * 0.052, 0.028, 0, 0, -gta);
    }
    // Central pivot pin & angled pointer needle
    addCyl(gGauge, 0.009, 0.009, 0.010, 10, mat.darkSteel, 0, dialY, 0.030, HPI, 0, 0);
    addBox(gGauge, 0.005, 0.052, 0.004, mat.darkSteel, 0.014, dialY + 0.016, 0.032, 0, 0, -0.68);
    // Rear blow-out safety disc boss
    addCyl(gGauge, 0.022, 0.022, 0.012, 12, mat.insul, 0, dialY, -0.026, HPI, 0, 0);
    gSens.add(gGauge);

    // 2) Refrigerant Discharge High-Pressure Transducer (on compressor discharge line)
    addPressureTransducer(gSens, -0.58, 0.60, -0.20, 0, 0, 0);

    // 3) Supply Manifold PT100 Temperature Sensor (top of supply header)
    addTempSensor(gSens, 1.06, 0.64, 0.39, 0, 0, 0);

    // 4) Return Manifold PT100 Temperature Sensor (top of return header)
    addTempSensor(gSens, 1.06, 0.64, 0.68, 0, 0, 0);

    // 5) Pump Suction Line Pressure/Temperature Probe
    addPressureTransducer(gSens, 0.14, -0.52, -0.08, 0, HPI, 0);

    parts.push({ id: 'sensor', obj: gSens, ex: [0.28, 1.08, 0.62] });
  }

  // =========================================================================
  // 9. ASSEMBLE ALL 7 SUBSYSTEMS
  // =========================================================================
  buildChiller();
  buildCondenser();
  buildPump();
  buildCoolant();
  buildValves();
  buildPipes();
  buildSensors();

  return parts;
};
