window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.bess_rack = function (THREE) {
  var parts = [];
  var PI2 = Math.PI * 0.5;

  // Materials palette: metallic grays, copper, beige insulation, single vermilion accent
  var mat = {
    steelDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.72, roughness: 0.42 }),
    steelFrame: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.76, roughness: 0.36 }),
    steelMid: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.78, roughness: 0.32 }),
    aluBody: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.28 }),
    aluBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.22 }),
    matteDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.18, roughness: 0.62 }),
    cableJacket: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.15, roughness: 0.58 }),
    cableSub: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.15, roughness: 0.55 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    insul: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.08, roughness: 0.56 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.06, roughness: 0.34 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.22, roughness: 0.42 })
  };

  // Geometry and hardware helpers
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
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.002) : 0,
      bevelSize: bevel ? (bevelSize || 0.002) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 8
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function makeChamferGeom(w, h, d, ch) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.4, hh * 0.4);
    var s = makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return makeExtrude(s, d, false, 0, 4);
  }

  function addChamferBox(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, makeChamferGeom(w, h, d, ch), material, x, y, z, rx, ry, rz);
  }

  function addBolt(parent, r, len, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var bm = material || mat.aluBright;
    var hh = r * 1.3;
    var hr = r * 1.9;
    addCyl(g, r, r, len, 6, bm, 0, 0, 0);
    addCyl(g, hr, hr, hh, 6, bm, 0, len * 0.5 + hh * 0.5, 0);
    addCyl(g, r * 2.2, r * 2.2, r * 0.35, 8, mat.aluBody, 0, len * 0.5 - r * 0.18, 0);
    if (withNut) {
      addCyl(g, r * 2.2, r * 2.2, r * 0.35, 8, mat.aluBody, 0, -len * 0.5 + r * 0.18, 0);
      addCyl(g, hr, hr, hh, 6, bm, 0, -len * 0.5 - hh * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  function addTube(parent, coords, radius, tubSegs, radSegs, material) {
    var vecs = [];
    for (var i = 0; i < coords.length; i++) {
      var p = coords[i];
      vecs.push(new THREE.Vector3(p[0], p[1], p[2]));
    }
    var curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.25);
    var geom = new THREE.TubeGeometry(curve, tubSegs || 20, radius, radSegs || 8, false);
    return addMesh(parent, geom, material, 0, 0, 0);
  }

  function addPullHandle(parent, width, depth, r, material, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    var hw = width * 0.5;
    for (var s = -1; s <= 1; s += 2) {
      addCyl(g, r * 1.5, r * 1.5, 0.008, 8, mat.aluBright, s * hw, 0, 0.004, PI2, 0, 0);
      addCyl(g, r, r, depth, 8, material, s * hw, 0, depth * 0.5, PI2, 0, 0);
    }
    addCyl(g, r * 1.1, r * 1.1, width + r * 2, 8, material, 0, 0, depth, 0, 0, PI2);
    parent.add(g);
    return g;
  }

  function addCircularConnector(parent, rOuter, len, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    addChamferBox(g, rOuter * 2.5, rOuter * 2.5, 0.010, rOuter * 0.35, mat.steelMid, 0, 0, 0.005);
    var fo = rOuter * 0.92;
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fy = -1; fy <= 1; fy += 2) {
        addCyl(g, 0.004, 0.004, 0.014, 6, mat.aluBright, fx * fo, fy * fo, 0.008, PI2, 0, 0);
      }
    }
    addCyl(g, rOuter, rOuter, len, 12, material, 0, 0, len * 0.5 + 0.008, PI2, 0, 0);
    addCyl(g, rOuter * 1.16, rOuter * 1.16, len * 0.28, 12, mat.aluBright, 0, 0, len * 0.52 + 0.008, PI2, 0, 0);
    addCyl(g, rOuter * 0.74, rOuter * 0.74, 0.008, 10, mat.insul, 0, 0, len + 0.006, PI2, 0, 0);
    addCyl(g, rOuter * 0.26, rOuter * 0.26, 0.016, 8, mat.copper, 0, 0, len + 0.009, PI2, 0, 0);
    parent.add(g);
    return g;
  }

  function addRectHole(shape, x0, y0, x1, y1) {
    var h = new THREE.Path();
    h.moveTo(x0, y0);
    h.lineTo(x1, y0);
    h.lineTo(x1, y1);
    h.lineTo(x0, y1);
    h.closePath();
    shape.holes.push(h);
  }

  // Shared rack layout constants (4 module bays, bay 2 dissected + top HV box bay)
  var SHELF_Y = [-1.50, -0.92, -0.34, 0.24];
  var HV_SHELF_Y = 0.86;
  var TOP_FRAME_Y = 1.62;
  var HERO_BAY = 2;
  var RACK_COL_X = 0.70;
  var RACK_COL_Z = 0.49;
  var CP_H = 0.036;
  var MOD_W = 1.12;
  var MOD_H = 0.428;
  var MOD_D = 0.84;

  // 1. RACK FRAME (id = 'frame')
  function buildRackFrame() {
    var g = new THREE.Group();
    var colBotY = -1.60;
    var colTopY = TOP_FRAME_Y + 0.04;
    var colH = colTopY - colBotY;
    var colMidY = (colBotY + colTopY) * 0.5;
    var colW = 0.068;

    // 4 Vertical C-channel steel columns with punched holes and leveling feet
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        var cx = sx * RACK_COL_X;
        var cz = sz * RACK_COL_Z;
        addBox(g, 0.014, colH, colW, mat.steelFrame, cx + sx * 0.027, colMidY, cz);
        addBox(g, colW, colH, 0.014, mat.steelFrame, cx, colMidY, cz + sz * 0.027);
        addBox(g, colW * 0.65, colH, 0.012, mat.steelMid, cx + sx * 0.010, colMidY, cz - sz * 0.028);

        for (var hy = -1.42; hy <= 1.54; hy += 0.16) {
          addCyl(g, 0.007, 0.007, 0.017, 6, mat.steelDark, cx - sx * 0.010, hy, cz + sz * 0.028, PI2, 0, 0);
        }

        // Adjustable leveling foot and floor anchor bolt
        var fBaseY = -1.72;
        addChamferBox(g, 0.11, 0.022, 0.11, 0.014, mat.steelDark, cx, -1.615, cz);
        addCyl(g, 0.016, 0.016, 0.092, 10, mat.aluBright, cx, -1.665, cz);
        addCyl(g, 0.026, 0.026, 0.016, 6, mat.aluBody, cx, -1.638, cz);
        addCyl(g, 0.026, 0.026, 0.016, 6, mat.aluBody, cx, -1.695, cz);
        addCyl(g, 0.048, 0.054, 0.024, 12, mat.steelFrame, cx, fBaseY, cz);
        addBolt(g, 0.006, 0.026, false, mat.aluBright, cx + sx * 0.032, fBaseY + 0.012, cz + sz * 0.032);
      }
    }

    // Base plinth perimeter and transverse stiffener beams
    var spanX = RACK_COL_X * 2 - 0.06;
    var spanZ = RACK_COL_Z * 2 - 0.06;
    for (var s0 = -1; s0 <= 1; s0 += 2) {
      addBox(g, spanX, 0.062, 0.038, mat.steelDark, 0, -1.57, s0 * RACK_COL_Z);
      addBox(g, 0.038, 0.062, spanZ, mat.steelDark, s0 * RACK_COL_X, -1.57, 0);
      addBox(g, spanX - 0.08, 0.038, 0.042, mat.steelFrame, 0, -1.57, s0 * 0.18);
    }

    // Shelf crossbeams, L-angle slide rails, corner gussets, and bolts
    var allShelves = SHELF_Y.concat([HV_SHELF_Y]);
    for (var s = 0; s < allShelves.length; s++) {
      var sy = allShelves[s];
      var beamMidY = sy - 0.022;
      addBox(g, spanX, 0.042, 0.034, mat.steelFrame, 0, beamMidY, -RACK_COL_Z);
      addBox(g, spanX, 0.036, 0.028, mat.steelFrame, 0, beamMidY - 0.003, RACK_COL_Z);

      for (var sx2 = -1; sx2 <= 1; sx2 += 2) {
        addBox(g, 0.034, 0.042, spanZ, mat.steelFrame, sx2 * RACK_COL_X, beamMidY, 0);
        addBox(g, 0.135, 0.012, spanZ - 0.02, mat.aluBody, sx2 * 0.605, sy - 0.006, 0);
        addBox(g, 0.012, 0.038, spanZ - 0.02, mat.steelMid, sx2 * 0.668, sy - 0.018, 0);
        for (var sz2 = -1; sz2 <= 1; sz2 += 2) {
          addChamferBox(g, 0.048, 0.072, 0.014, 0.010, mat.steelMid, sx2 * (RACK_COL_X - 0.05), beamMidY - 0.014, sz2 * (RACK_COL_Z - 0.014));
          addBolt(g, 0.006, 0.028, false, mat.aluBright, sx2 * (RACK_COL_X - 0.046), beamMidY, sz2 * RACK_COL_Z, PI2, 0, 0);
          addBolt(g, 0.006, 0.028, false, mat.aluBright, sx2 * RACK_COL_X, beamMidY, sz2 * (RACK_COL_Z - 0.046), 0, 0, PI2);
        }
      }
      addBox(g, spanX - 0.12, 0.024, 0.034, mat.steelMid, 0, sy - 0.014, 0);
    }

    // Top crown frame and 4 lifting eye lugs
    for (var ts = -1; ts <= 1; ts += 2) {
      addBox(g, spanX + 0.06, 0.048, 0.056, mat.steelDark, 0, TOP_FRAME_Y + 0.018, ts * RACK_COL_Z);
      addBox(g, 0.056, 0.048, spanZ + 0.06, mat.steelDark, ts * RACK_COL_X, TOP_FRAME_Y + 0.018, 0);
    }
    var lugShape = makePolyShape([
      [-0.038, 0], [0.038, 0], [0.030, 0.062], [0.016, 0.080], [-0.016, 0.080], [-0.030, 0.062]
    ]);
    var lugHole = new THREE.Path();
    lugHole.absarc(0, 0.048, 0.015, 0, Math.PI * 2, true);
    lugShape.holes.push(lugHole);
    var lugGeom = makeExtrude(lugShape, 0.014, false, 0, 8);
    for (var lx = -1; lx <= 1; lx += 2) {
      for (var lz = -1; lz <= 1; lz += 2) {
        addMesh(g, lugGeom, mat.aluBody, lx * (RACK_COL_X - 0.02), TOP_FRAME_Y + 0.042, lz * (RACK_COL_Z - 0.02));
      }
    }

    // Rear diagonal X-bracing struts
    var braceZones = [[-1.50, -0.34], [-0.34, 0.86]];
    for (var bi = 0; bi < braceZones.length; bi++) {
      var y0 = braceZones[bi][0];
      var y1 = braceZones[bi][1];
      var ym = (y0 + y1) * 0.5;
      var dy = y1 - y0;
      var dx = spanX - 0.08;
      var diagLen = Math.sqrt(dx * dx + dy * dy);
      var ang = Math.atan2(dy, dx);
      addBox(g, diagLen, 0.022, 0.010, mat.steelMid, 0, ym, -RACK_COL_Z - 0.012, 0, 0, ang);
      addBox(g, diagLen, 0.022, 0.010, mat.steelMid, 0, ym, -RACK_COL_Z - 0.024, 0, 0, -ang);
      addBolt(g, 0.007, 0.034, true, mat.aluBright, 0, ym, -RACK_COL_Z - 0.018, PI2, 0, 0);
    }

    // Side vertical cable-management ladder rails
    for (var cs = -1; cs <= 1; cs += 2) {
      addBox(g, 0.012, colH - 0.24, 0.028, mat.steelMid, cs * (RACK_COL_X + 0.036), colMidY, 0.36);
      for (var ry = -1.20; ry <= 1.25; ry += 0.48) {
        addBox(g, 0.034, 0.018, 0.042, mat.aluBody, cs * (RACK_COL_X + 0.022), ry, 0.36);
      }
    }

    parts.push({ id: 'frame', obj: g, ex: [0, -0.06, -0.60] });
  }

  // 2. LIQUID COOLING PLATES (id = 'coldplate')
  function buildColdPlate(bayIdx, exVec) {
    var g = new THREE.Group();
    var yBase = SHELF_Y[bayIdx] + 0.004;
    var w = MOD_W;
    var d = MOD_D;

    // Brazed aluminum slab and raised perimeter stiffening rim
    addChamferBox(g, w, 0.018, d, 0.018, mat.aluBody, 0, yBase + 0.010, 0);
    for (var rs = -1; rs <= 1; rs += 2) {
      addBox(g, w - 0.02, 0.008, 0.024, mat.aluBright, 0, yBase + 0.021, rs * (d * 0.5 - 0.014));
      addBox(g, 0.024, 0.008, d - 0.04, mat.aluBright, rs * (w * 0.5 - 0.014), yBase + 0.021, 0);
    }

    // 6 Side mounting ears with hex bolts
    var earZs = [-0.30, 0.0, 0.30];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var ei = 0; ei < earZs.length; ei++) {
        var ex = sx * (w * 0.5 + 0.032);
        addChamferBox(g, 0.066, 0.012, 0.056, 0.010, mat.steelMid, ex, yBase + 0.006, earZs[ei]);
        addBolt(g, 0.006, 0.022, false, mat.aluBright, ex + sx * 0.010, yBase + 0.012, earZs[ei]);
      }
    }

    // Serpentine embossed flow channels (6 passes + 5 U-bends) and thermal pads
    var passCount = 6;
    var passSpanX = w - 0.14;
    var passLenZ = d - 0.16;
    var chY = yBase + 0.024;
    var pitchX = passSpanX / (passCount - 1);
    var uTurnR = pitchX * 0.5;
    var halfLenZ = passLenZ * 0.5;
    var uArcGeom = new THREE.TorusGeometry(uTurnR, 0.019, 6, 10, Math.PI);

    for (var p = 0; p < passCount; p++) {
      var px = -passSpanX * 0.5 + p * pitchX;
      addBox(g, 0.044, 0.012, passLenZ, mat.aluBright, px, chY, 0);
      addBox(g, 0.016, 0.004, passLenZ - 0.02, mat.steelMid, px, chY + 0.007, 0);
      if (p < passCount - 1) {
        var uSignZ = (p % 2 === 0) ? -1 : 1;
        addMesh(g, uArcGeom, mat.aluBright, px + uTurnR, chY, uSignZ * halfLenZ, PI2, 0, uSignZ > 0 ? 0 : Math.PI);
        addBox(g, pitchX - 0.058, 0.005, passLenZ - 0.04, mat.insul, px + uTurnR, yBase + 0.021, 0);
      }
    }

    // Front distribution manifold bar and 2 quick-disconnect inlet/outlet fittings
    var manZ = d * 0.5 + 0.016;
    addChamferBox(g, 0.78, 0.026, 0.032, 0.006, mat.steelMid, 0, yBase + 0.015, manZ);
    for (var ps = -1; ps <= 1; ps += 2) {
      var ptx = ps * 0.34;
      addCyl(g, 0.024, 0.024, 0.014, 12, mat.aluBody, ptx, yBase + 0.015, manZ + 0.022, PI2, 0, 0);
      addCyl(g, 0.020, 0.020, 0.018, 6, mat.aluBright, ptx, yBase + 0.015, manZ + 0.036, PI2, 0, 0);
      addCyl(g, 0.014, 0.014, 0.034, 12, mat.aluBright, ptx, yBase + 0.015, manZ + 0.058, PI2, 0, 0);
      addCyl(g, 0.018, 0.018, 0.008, 12, mat.steelDark, ptx, yBase + 0.015, manZ + 0.054, PI2, 0, 0);
      addCyl(g, 0.016, 0.016, 0.006, 12, mat.copper, ptx, yBase + 0.015, manZ + 0.072, PI2, 0, 0);
      addCyl(g, 0.009, 0.009, 0.004, 10, mat.steelDark, ptx, yBase + 0.015, manZ + 0.076, PI2, 0, 0);
    }

    parts.push({ id: 'coldplate', obj: g, ex: exVec });
  }

  function buildAllColdPlates() {
    var exs = [
      [-0.52, -0.18, 0.36],
      [-0.52, -0.06, 0.48],
      [-0.92, -0.26, 0.94],
      [-0.52, 0.14, 0.42]
    ];
    for (var i = 0; i < exs.length; i++) buildColdPlate(i, exs[i]);
  }

  // 3. BATTERY MODULES / PACKS (id = 'module')
  function addModuleEndPlate(parent, yBot, zCenter, isFront) {
    var h = MOD_H;
    var yMid = yBot + h * 0.5;
    var signZ = isFront ? 1 : -1;

    addChamferBox(parent, MOD_W, h, 0.030, 0.018, mat.steelMid, 0, yMid, zCenter);
    for (var r = -2; r <= 2; r++) {
      addBox(parent, 0.018, h - 0.044, 0.014, mat.aluBody, r * 0.23, yMid, zCenter + signZ * 0.020);
    }
    for (var bs = -1; bs <= 1; bs += 2) {
      addBox(parent, MOD_W - 0.04, 0.024, 0.014, mat.aluBody, 0, yMid + bs * (h * 0.5 - 0.018), zCenter + signZ * 0.020);
    }
    addBox(parent, MOD_W - 0.08, h - 0.06, 0.008, mat.insul, 0, yMid, zCenter - signZ * 0.019);

    for (var bx = -1; bx <= 1; bx += 2) {
      for (var by = -1; by <= 1; by += 2) {
        addBolt(parent, 0.007, 0.036, false, mat.aluBright, bx * (MOD_W * 0.5 - 0.032), yMid + by * (h * 0.5 - 0.034), zCenter + signZ * 0.014, PI2, 0, 0);
      }
    }

    if (isFront) {
      addPullHandle(parent, 0.14, 0.042, 0.008, mat.aluBright, -0.35, yMid, zCenter + 0.022);
      addPullHandle(parent, 0.14, 0.042, 0.008, mat.aluBright, 0.35, yMid, zCenter + 0.022);
      addCircularConnector(parent, 0.020, 0.028, mat.steelDark, 0.12, yMid + 0.06, zCenter + 0.018);
      addCircularConnector(parent, 0.020, 0.028, mat.steelFrame, 0.12, yMid - 0.06, zCenter + 0.018);
      addChamferBox(parent, 0.088, 0.056, 0.024, 0.006, mat.matteDark, -0.12, yMid + 0.04, zCenter + 0.024);
      addBox(parent, 0.064, 0.032, 0.010, mat.insul, -0.12, yMid + 0.04, zCenter + 0.034);
      addCyl(parent, 0.014, 0.014, 0.018, 10, mat.aluBright, -0.12, yMid - 0.06, zCenter + 0.024, PI2, 0, 0);
    }
  }

  function addModuleSidePlate(parent, yBot, signX) {
    var h = MOD_H - 0.016;
    var yMid = yBot + MOD_H * 0.5;
    var xPlate = signX * (MOD_W * 0.5 - 0.012);

    addBox(parent, 0.022, h, MOD_D - 0.06, mat.aluBody, xPlate, yMid, 0);
    addBox(parent, 0.034, 0.014, MOD_D - 0.08, mat.steelMid, xPlate + signX * 0.012, yBot + 0.012, 0);
    addBox(parent, 0.006, h - 0.03, MOD_D - 0.07, mat.insul, xPlate - signX * 0.014, yMid, 0);
    for (var s = -1; s <= 1; s += 2) {
      addBox(parent, 0.010, 0.032, MOD_D - 0.10, mat.aluBright, xPlate + signX * 0.014, yMid + s * 0.11, 0);
      addBox(parent, 0.008, 0.026, MOD_D - 0.02, mat.steelDark, xPlate + signX * 0.020, yMid + s * 0.055, 0);
      addChamferBox(parent, 0.014, 0.034, 0.044, 0.004, mat.aluBright, xPlate + signX * 0.024, yMid + s * 0.055, 0);
    }
  }

  function buildStandardModule(bayIdx, exVec) {
    var g = new THREE.Group();
    var yBot = SHELF_Y[bayIdx] + CP_H + 0.008;

    addModuleEndPlate(g, yBot, MOD_D * 0.5 - 0.015, true);
    addModuleEndPlate(g, yBot, -MOD_D * 0.5 + 0.015, false);
    addModuleSidePlate(g, yBot, -1);
    addModuleSidePlate(g, yBot, 1);

    // Open-frame top protective rim
    var yTop = yBot + MOD_H - 0.008;
    for (var rs = -1; rs <= 1; rs += 2) {
      addBox(g, MOD_W - 0.04, 0.014, 0.042, mat.steelDark, 0, yTop, rs * (MOD_D * 0.5 - 0.05));
      addBox(g, 0.046, 0.014, MOD_D - 0.10, mat.steelDark, rs * (MOD_W * 0.5 - 0.042), yTop, 0);
    }

    // Internal row of 6 simplified prismatic cells, copper busbars, and central CSC strip
    var cellH = 0.326;
    var cellW = 0.99;
    var cellD = 0.104;
    var cellY = yBot + 0.006 + cellH * 0.5;
    var cellTopY = yBot + 0.006 + cellH;
    var cGeom = makeChamferGeom(cellW, cellH, cellD, 0.012);

    for (var c = 0; c < 6; c++) {
      var cz = -0.30 + c * 0.120;
      addMesh(g, cGeom, (c % 2 === 0) ? mat.aluBody : mat.aluBright, 0, cellY, cz);
      addCyl(g, 0.022, 0.022, 0.024, 8, mat.copper, -0.31, cellTopY + 0.012, cz);
      addCyl(g, 0.022, 0.022, 0.024, 8, mat.aluBright, 0.31, cellTopY + 0.012, cz);
      addBox(g, 0.064, 0.006, 0.028, mat.steelDark, 0, cellTopY + 0.003, cz);
      if (c < 5) {
        addBox(g, cellW - 0.02, cellH - 0.01, 0.008, mat.insul, 0, cellY, cz + 0.060);
        addBox(g, 0.046, 0.008, 0.148, mat.copper, (c % 2 === 0) ? -0.31 : 0.31, cellTopY + 0.026, cz + 0.060);
      }
    }
    addBox(g, 0.16, 0.008, 0.72, mat.insul, 0, cellTopY + 0.042, 0);
    addBox(g, 0.04, 0.010, 0.68, mat.steelDark, 0, cellTopY + 0.048, 0);

    parts.push({ id: 'module', obj: g, ex: exVec });
  }

  function buildHeroModuleHousing() {
    var yBot = SHELF_Y[HERO_BAY] + CP_H + 0.008;
    var walls = [
      { type: 'side', arg: -1, ex: [-0.88, 0.04, 0.72] },
      { type: 'side', arg: 1, ex: [0.88, 0.04, 0.72] },
      { type: 'end', arg: false, z: -MOD_D * 0.5 + 0.015, ex: [0, 0.04, 0.12] },
      { type: 'end', arg: true, z: MOD_D * 0.5 - 0.015, ex: [0, 0.04, 2.02] }
    ];
    for (var i = 0; i < walls.length; i++) {
      var w = walls[i];
      var g = new THREE.Group();
      if (w.type === 'side') addModuleSidePlate(g, yBot, w.arg);
      else addModuleEndPlate(g, yBot, w.z, w.arg);
      parts.push({ id: 'module', obj: g, ex: w.ex });
    }
  }

  function buildAllModules() {
    buildStandardModule(0, [0, -0.32, 0.52]);
    buildStandardModule(1, [0, -0.14, 0.68]);
    buildHeroModuleHousing();
    buildStandardModule(3, [0, 0.24, 0.62]);
  }

  // 4. PRISMATIC LFP CELLS (id = 'cell')
  function makeRacetrackShape(lenX, widZ) {
    var r = widZ * 0.5;
    var hl = Math.max(0.001, lenX * 0.5 - r);
    var s = new THREE.Shape();
    s.absarc(-hl, 0, r, PI2, Math.PI * 1.5, false);
    s.absarc(hl, 0, r, -PI2, PI2, false);
    s.closePath();
    return s;
  }

  function addDetailedTerminal(parent, x, yLid, z, isPos) {
    var pm = isPos ? mat.copper : mat.aluBright;
    addChamferBox(parent, 0.088, 0.010, 0.068, 0.010, mat.insul, x, yLid + 0.005, z);
    addChamferBox(parent, 0.072, 0.014, 0.052, 0.008, pm, x, yLid + 0.016, z);
    addCyl(parent, 0.020, 0.022, 0.018, 12, pm, x, yLid + 0.030, z);
    addCyl(parent, 0.010, 0.010, 0.016, 8, mat.aluBody, x, yLid + 0.044, z);
    addCyl(parent, 0.016, 0.016, 0.008, 6, mat.aluBright, x, yLid + 0.042, z);
    var markX = x + (x < 0 ? -0.064 : 0.064);
    addBox(parent, 0.022, 0.004, 0.006, mat.steelDark, markX, yLid + 0.002, z);
    if (isPos) addBox(parent, 0.006, 0.004, 0.022, mat.steelDark, markX, yLid + 0.002, z);
  }

  function buildPrismaticCells() {
    var yBot = SHELF_Y[HERO_BAY] + CP_H + 0.010;
    var cellW = 1.00;
    var cellH = 0.330;
    var cellD = 0.106;
    var yMid = yBot + cellH * 0.5;
    var yLid = yBot + cellH;

    var canGeom = makeChamferGeom(cellW, cellH - 0.016, cellD, 0.016);
    var lidGeom = makeChamferGeom(cellW - 0.014, 0.014, cellD - 0.010, 0.012);
    var ventFrameGeom = makeExtrude(makeRacetrackShape(0.088, 0.036), 0.008, false, 0, 8);
    ventFrameGeom.rotateX(PI2);
    var ventMemGeom = makeExtrude(makeRacetrackShape(0.068, 0.022), 0.004, false, 0, 8);
    ventMemGeom.rotateX(PI2);

    for (var i = 0; i < 6; i++) {
      var g = new THREE.Group();
      var cz = -0.30 + i * 0.120;

      // Aluminum can, PET sleeve, weld seam, and top lid
      addMesh(g, canGeom, (i % 2 === 0) ? mat.aluBody : mat.aluBright, 0, yMid - 0.008, cz);
      addBox(g, cellW + 0.004, 0.048, cellD + 0.003, mat.insul, 0, yBot + 0.026, cz);
      addBox(g, cellW - 0.02, 0.004, cellD - 0.01, mat.insul, 0, yBot - 0.002, cz);
      addBox(g, cellW - 0.006, 0.005, cellD - 0.004, mat.steelDark, 0, yLid - 0.014, cz);
      addMesh(g, lidGeom, mat.aluBright, 0, yLid - 0.006, cz);

      // Alternating +/- terminals
      var leftIsPos = (i % 2 === 0);
      addDetailedTerminal(g, -0.31, yLid, cz, leftIsPos);
      addDetailedTerminal(g, 0.31, yLid, cz, !leftIsPos);

      // Central explosion-proof safety vent with scored rupture membrane
      addMesh(g, ventFrameGeom, mat.steelMid, 0, yLid + 0.004, cz);
      addMesh(g, ventMemGeom, mat.aluBright, 0, yLid + 0.007, cz);
      addBox(g, 0.056, 0.003, 0.003, mat.steelDark, 0, yLid + 0.009, cz);
      addBox(g, 0.003, 0.003, 0.018, mat.steelDark, -0.018, yLid + 0.009, cz, 0, 0.45, 0);
      addBox(g, 0.003, 0.003, 0.018, mat.steelDark, 0.018, yLid + 0.009, cz, 0, -0.45, 0);
      addBox(g, 0.094, 0.003, 0.042, mat.insul, 0, yLid + 0.001, cz);

      // Electrolyte fill port plug
      addCyl(g, 0.013, 0.013, 0.006, 10, mat.steelMid, 0.145, yLid + 0.003, cz);
      addCyl(g, 0.007, 0.007, 0.009, 8, mat.aluBright, 0.145, yLid + 0.004, cz);

      // Thermal barrier separator sheet between adjacent cells
      if (i > 0) {
        addBox(g, cellW - 0.016, cellH - 0.020, 0.008, mat.insul, 0, yMid - 0.004, cz - 0.060);
        addBox(g, cellW - 0.08, 0.016, 0.011, mat.steelMid, 0, yMid + 0.08, cz - 0.060);
        addBox(g, cellW - 0.08, 0.016, 0.011, mat.steelMid, 0, yMid - 0.08, cz - 0.060);
      }

      parts.push({ id: 'cell', obj: g, ex: [0.22 + i * 0.08, 0.05, 0.72 + i * 0.19] });
    }
  }

  // 5. COPPER BUSBARS (id = 'busbar')
  function makeBentBusbarGeom(spanZ, widthX, thick, archH) {
    var hz = spanZ * 0.5;
    var s = makePolyShape([
      [-hz, 0], [-0.022, 0], [-0.014, archH], [0.014, archH], [0.022, 0], [hz, 0],
      [hz, thick], [0.026, thick], [0.018, archH + thick], [-0.018, archH + thick], [-0.026, thick], [-hz, thick]
    ]);
    var g = makeExtrude(s, widthX, false, 0, 4);
    g.rotateY(PI2);
    return g;
  }

  function buildBusbars() {
    var yLid = SHELF_Y[HERO_BAY] + CP_H + 0.010 + 0.330;
    var yBus = yLid + 0.036;

    // Group A: Hero module inter-cell omega-bent copper busbars and output bars
    var gModBus = new THREE.Group();
    var bentGeom = makeBentBusbarGeom(0.168, 0.052, 0.008, 0.018);

    for (var i = 0; i < 5; i++) {
      var bx = (i % 2 === 0) ? -0.31 : 0.31;
      var bz = -0.24 + i * 0.120;
      addMesh(gModBus, bentGeom, mat.copper, bx, yBus, bz);
      addCyl(gModBus, 0.016, 0.016, 0.005, 8, mat.aluBright, bx, yBus + 0.009, bz - 0.060);
      addCyl(gModBus, 0.016, 0.016, 0.005, 8, mat.aluBright, bx, yBus + 0.009, bz + 0.060);
      addBox(gModBus, 0.038, 0.005, 0.018, mat.copper, bx + (bx < 0 ? 0.042 : -0.042), yBus + 0.004, bz);
      addBox(gModBus, 0.062, 0.008, 0.024, mat.insul, bx, yBus - 0.005, bz);
    }

    var outShape1 = makePolyShape([
      [-0.03, 0], [0.06, 0], [0.09, 0.022], [0.18, 0.022], [0.18, 0.030],
      [0.086, 0.030], [0.056, 0.008], [-0.03, 0.008]
    ]);
    var outGeom1 = makeExtrude(outShape1, 0.046, false, 0, 4);
    outGeom1.rotateY(PI2);
    addMesh(gModBus, outGeom1, mat.copper, 0.31, yBus, 0.30);
    addChamferBox(gModBus, 0.064, 0.022, 0.042, 0.006, mat.insul, 0.31, yBus + 0.012, 0.37);
    addBolt(gModBus, 0.007, 0.026, false, mat.aluBright, 0.31, yBus + 0.028, 0.44);

    addBox(gModBus, 0.046, 0.008, 0.092, mat.copper, 0.31, yBus + 0.004, -0.32);
    addBox(gModBus, 0.046, 0.032, 0.008, mat.copper, 0.31, yBus + 0.018, -0.362);
    addBox(gModBus, 0.140, 0.008, 0.038, mat.copper, 0.24, yBus + 0.034, -0.348);
    addBolt(gModBus, 0.007, 0.024, false, mat.aluBright, 0.19, yBus + 0.038, -0.348);

    parts.push({ id: 'busbar', obj: gModBus, ex: [0.38, 0.42, 1.18] });

    // Group B: Rack-level vertical DC+/DC- copper busbars on right side
    var gRackBus = new THREE.Group();
    var rbx = 0.625;
    var rbz = -0.10;
    var barH = 2.38;
    var barMidY = -0.22;

    for (var p = 0; p < 2; p++) {
      var pz = rbz + (p === 0 ? -0.045 : 0.045);
      addBox(gRackBus, 0.012, barH, 0.036, mat.copper, rbx, barMidY, pz);
      addBox(gRackBus, 0.14, 0.012, 0.036, mat.copper, rbx - 0.064, barMidY + barH * 0.5 - 0.006, pz);
      addBolt(gRackBus, 0.006, 0.024, false, mat.aluBright, rbx - 0.11, barMidY + barH * 0.5, pz);
      for (var bi = 0; bi < SHELF_Y.length; bi++) {
        var ty = SHELF_Y[bi] + 0.28 + (p === 0 ? 0.04 : -0.04);
        addBox(gRackBus, 0.068, 0.010, 0.032, mat.copper, rbx - 0.032, ty, pz);
        addBolt(gRackBus, 0.005, 0.022, false, mat.aluBright, rbx - 0.048, ty + 0.004, pz);
      }
    }

    var clampYs = [-1.22, -0.62, -0.02, 0.58];
    for (var ci = 0; ci < clampYs.length; ci++) {
      addChamferBox(gRackBus, 0.036, 0.042, 0.165, 0.006, mat.insul, rbx + 0.016, clampYs[ci], rbz);
      for (var cs = -1; cs <= 1; cs += 2) {
        addBolt(gRackBus, 0.006, 0.032, false, mat.aluBright, rbx + 0.026, clampYs[ci], rbz + cs * 0.064, 0, 0, PI2);
      }
    }

    parts.push({ id: 'busbar', obj: gRackBus, ex: [0.88, 0.12, 0.36] });
  }

  // 6. CELL SUPERVISION CIRCUIT / SAMPLING BOARD (id = 'csc')
  function buildCSCBoard() {
    var g = new THREE.Group();
    var yLid = SHELF_Y[HERO_BAY] + CP_H + 0.010 + 0.330;
    var yPcb = yLid + 0.078;
    var pcbW = 0.21;
    var pcbD = 0.76;

    // FR4 PCB substrate and copper signal traces
    addChamferBox(g, pcbW, 0.010, pcbD, 0.012, mat.insul, 0, yPcb, 0);
    addBox(g, 0.010, 0.003, pcbD - 0.06, mat.copper, -0.072, yPcb + 0.006, 0);
    addBox(g, 0.010, 0.003, pcbD - 0.06, mat.copper, 0.072, yPcb + 0.006, 0);
    addBox(g, 0.006, 0.003, pcbD - 0.12, mat.copper, 0, yPcb + 0.006, 0);

    // Aluminum side stiffening rails and standoff screws
    var stZs = [-0.30, 0.0, 0.30];
    for (var sx = -1; sx <= 1; sx += 2) {
      addBox(g, 0.016, 0.014, pcbD - 0.02, mat.aluBody, sx * (pcbW * 0.5 + 0.004), yPcb - 0.002, 0);
      for (var si = 0; si < 3; si++) {
        addCyl(g, 0.008, 0.008, 0.018, 8, mat.aluBright, sx * (pcbW * 0.5 - 0.018), yPcb - 0.008, stZs[si]);
        addCyl(g, 0.005, 0.005, 0.006, 6, mat.steelDark, sx * (pcbW * 0.5 - 0.018), yPcb + 0.007, stZs[si]);
      }
    }

    // 2 AFE IC chips and 6 pairs of balancing resistors
    for (var k = -1; k <= 1; k += 2) {
      addBox(g, 0.056, 0.012, 0.056, mat.matteDark, 0, yPcb + 0.011, k * 0.14);
      addBox(g, 0.066, 0.004, 0.044, mat.aluBright, 0, yPcb + 0.007, k * 0.14);
      addBox(g, 0.044, 0.004, 0.066, mat.aluBright, 0, yPcb + 0.007, k * 0.14);
    }
    for (var r = 0; r < 6; r++) {
      var rz = -0.30 + r * 0.120;
      for (var rs = -1; rs <= 1; rs += 2) {
        addBox(g, 0.024, 0.009, 0.016, mat.steelFrame, rs * 0.042, yPcb + 0.009, rz);
        addBox(g, 0.008, 0.007, 0.014, mat.aluBright, rs * 0.056, yPcb + 0.008, rz);
      }
    }

    // Front BMS daisy-chain header connector
    addChamferBox(g, 0.084, 0.028, 0.044, 0.004, mat.matteDark, 0, yPcb + 0.018, pcbD * 0.5 - 0.010);
    for (var pin = -3; pin <= 3; pin++) {
      addBox(g, 0.004, 0.004, 0.018, mat.copper, pin * 0.010, yPcb + 0.018, pcbD * 0.5 + 0.014);
    }

    // 10 Curved voltage/temperature sampling lines fanning to busbar sense pads
    for (var s = 0; s < 5; s++) {
      var sz = -0.24 + s * 0.120;
      var side = (s % 2 === 0) ? -1 : 1;
      addTube(g, [
        [side * 0.095, yPcb + 0.004, sz],
        [side * 0.165, yPcb + 0.002, sz + 0.010],
        [side * 0.225, yPcb - 0.018, sz + 0.006],
        [side * 0.268, yPcb - 0.036, sz]
      ], 0.0045, 10, 6, mat.cableSub);
      addBox(g, 0.020, 0.004, 0.016, mat.copper, side * 0.270, yPcb - 0.036, sz);

      var opp = -side;
      addTube(g, [
        [opp * 0.095, yPcb + 0.004, sz],
        [opp * 0.155, yPcb - 0.006, sz - 0.008],
        [opp * 0.215, yPcb - 0.026, sz]
      ], 0.0038, 8, 6, mat.insul);
      addBox(g, 0.016, 0.005, 0.014, mat.aluBright, opp * 0.220, yPcb - 0.028, sz);
    }

    // 2 Central NTC temperature sensor probes
    for (var ns = -1; ns <= 1; ns += 2) {
      addBox(g, 0.018, 0.032, 0.012, mat.insul, 0, yPcb - 0.018, ns * 0.24);
      addCyl(g, 0.007, 0.007, 0.008, 8, mat.copper, 0, yPcb - 0.036, ns * 0.24);
    }

    parts.push({ id: 'csc', obj: g, ex: [0.38, 0.78, 1.18] });
  }

  // 7. HIGH-VOLTAGE BOX (id = 'hvbox')
  function buildHVBox() {
    var yBot = HV_SHELF_Y + 0.006;
    var boxW = 1.24;
    var boxH = 0.68;
    var boxD = 0.90;
    var yMid = yBot + boxH * 0.5;
    var wallT = 0.020;

    // 7A: Main HV Box Chassis
    var gChassis = new THREE.Group();
    addChamferBox(gChassis, boxW, wallT, boxD, 0.012, mat.steelFrame, 0, yBot + wallT * 0.5, 0);
    addBox(gChassis, boxW, boxH - wallT, wallT, mat.steelFrame, 0, yMid + wallT * 0.5, -boxD * 0.5 + wallT * 0.5);

    // Rear ventilation louvers
    for (var lv = 0; lv < 6; lv++) {
      var ly = yBot + 0.16 + lv * 0.048;
      addBox(gChassis, 0.32, 0.014, 0.016, mat.steelDark, -0.34, ly, -boxD * 0.5 - 0.004, 0.35, 0, 0);
      addBox(gChassis, 0.32, 0.014, 0.016, mat.steelDark, 0.34, ly, -boxD * 0.5 - 0.004, 0.35, 0, 0);
    }

    // Left/right side walls, mounting flanges, cable glands, and top lips
    for (var sx = -1; sx <= 1; sx += 2) {
      var wx = sx * (boxW * 0.5 - wallT * 0.5);
      addBox(gChassis, wallT, boxH - wallT, boxD - wallT, mat.steelMid, wx, yMid + wallT * 0.5, 0);
      addChamferBox(gChassis, 0.048, 0.022, boxD - 0.08, 0.008, mat.aluBody, wx + sx * 0.026, yBot + 0.014, 0);
      addCyl(gChassis, 0.026, 0.026, 0.024, 10, mat.steelDark, wx + sx * 0.018, yBot + 0.14, 0.24, 0, 0, PI2);
      addCyl(gChassis, 0.018, 0.018, 0.036, 10, mat.aluBright, wx + sx * 0.026, yBot + 0.14, 0.24, 0, 0, PI2);
      addBox(gChassis, 0.038, 0.012, boxD - 0.04, mat.aluBody, wx - sx * 0.018, yBot + boxH - 0.016, 0);
    }

    // Internal DIN rails and copper earthing strip
    addBox(gChassis, boxW - 0.12, 0.032, 0.016, mat.aluBright, 0, yMid + 0.08, -boxD * 0.5 + 0.034);
    addBox(gChassis, boxW - 0.12, 0.032, 0.016, mat.aluBright, 0, yMid - 0.12, -boxD * 0.5 + 0.034);
    addBox(gChassis, 0.42, 0.016, 0.022, mat.copper, 0, yBot + 0.032, -boxD * 0.5 + 0.06);
    for (var eb = -2; eb <= 2; eb++) {
      addBolt(gChassis, 0.005, 0.018, false, mat.aluBright, eb * 0.08, yBot + 0.042, -boxD * 0.5 + 0.06);
    }
    parts.push({ id: 'hvbox', obj: gChassis, ex: [0, 0.58, 0.12] });

    // 7B: Removable Top Cover Lid
    var gLid = new THREE.Group();
    var yLid = yBot + boxH + 0.006;
    addChamferBox(gLid, boxW + 0.016, 0.020, boxD + 0.016, 0.016, mat.steelMid, 0, yLid, 0);
    addChamferBox(gLid, boxW - 0.18, 0.010, boxD - 0.18, 0.014, mat.aluBody, 0, yLid + 0.012, 0);
    var lidXs = [-0.54, -0.18, 0.18, 0.54];
    for (var ls = -1; ls <= 1; ls += 2) {
      addBox(gLid, boxW - 0.04, 0.006, 0.016, mat.insul, 0, yLid - 0.012, ls * (boxD * 0.5 - 0.02));
      addPullHandle(gLid, 0.16, 0.032, 0.007, mat.aluBright, ls * 0.34, yLid + 0.018, 0);
      for (var li = 0; li < lidXs.length; li++) {
        addBolt(gLid, 0.006, 0.016, false, mat.aluBright, lidXs[li], yLid + 0.012, ls * (boxD * 0.5 - 0.025));
      }
    }
    parts.push({ id: 'hvbox', obj: gLid, ex: [0, 1.24, 0.12] });

    // 7C: Front Instrument Panel with 3 cutout apertures and industrial connectors
    var gFront = new THREE.Group();
    var fz = boxD * 0.5 - 0.008;
    var fpW = boxW;
    var fpH = boxH - 0.012;
    var fpShape = makePolyShape([
      [-fpW * 0.5 + 0.014, -fpH * 0.5], [fpW * 0.5 - 0.014, -fpH * 0.5],
      [fpW * 0.5, -fpH * 0.5 + 0.014], [fpW * 0.5, fpH * 0.5 - 0.014],
      [fpW * 0.5 - 0.014, fpH * 0.5], [-fpW * 0.5 + 0.014, fpH * 0.5],
      [-fpW * 0.5, fpH * 0.5 - 0.014], [-fpW * 0.5, -fpH * 0.5 + 0.014]
    ]);
    addRectHole(fpShape, -0.46, 0.04, -0.24, 0.22);
    addRectHole(fpShape, -0.14, 0.06, 0.14, 0.22);
    addRectHole(fpShape, 0.26, 0.06, 0.50, 0.22);
    addMesh(gFront, makeExtrude(fpShape, 0.018, false, 0, 4), mat.steelMid, 0, yMid, fz);

    // Rotary DC breaker bezel, status display bezel, indicator lamps, and vent slats
    addChamferBox(gFront, 0.25, 0.21, 0.012, 0.008, mat.steelDark, -0.35, yMid + 0.13, fz + 0.012);
    addCyl(gFront, 0.044, 0.048, 0.022, 12, mat.aluBody, -0.35, yMid + 0.13, fz + 0.024, PI2, 0, 0);
    addChamferBox(gFront, 0.092, 0.026, 0.024, 0.006, mat.steelDark, -0.35, yMid + 0.13, fz + 0.042, 0, 0, 0.35);

    addBox(gFront, 0.30, 0.18, 0.014, mat.steelDark, 0, yMid + 0.14, fz + 0.008);
    addBox(gFront, 0.25, 0.13, 0.008, mat.matteDark, 0, yMid + 0.14, fz + 0.013);
    for (var ind = -1; ind <= 1; ind++) {
      addCyl(gFront, 0.012, 0.012, 0.014, 10, mat.aluBright, ind * 0.06, yMid - 0.01, fz + 0.012, PI2, 0, 0);
      addCyl(gFront, 0.008, 0.008, 0.018, 8, mat.insul, ind * 0.06, yMid - 0.01, fz + 0.014, PI2, 0, 0);
    }
    for (var vl = 0; vl < 5; vl++) {
      addBox(gFront, 0.25, 0.012, 0.016, mat.aluBody, 0.38, yMid + 0.08 + vl * 0.030, fz + 0.006, -0.35, 0, 0);
    }

    // Lower row of LV aviation connectors, MSD plug, and HV+/HV- receptacles
    addCircularConnector(gFront, 0.024, 0.038, mat.aluBody, -0.44, yMid - 0.15, fz + 0.009);
    addCircularConnector(gFront, 0.024, 0.038, mat.aluBody, -0.28, yMid - 0.15, fz + 0.009);
    addChamferBox(gFront, 0.12, 0.11, 0.034, 0.010, mat.steelDark, 0, yMid - 0.15, fz + 0.022);
    addPullHandle(gFront, 0.072, 0.026, 0.006, mat.aluBright, 0, yMid - 0.15, fz + 0.036);
    addCircularConnector(gFront, 0.032, 0.048, mat.steelDark, 0.28, yMid - 0.15, fz + 0.009);
    addCircularConnector(gFront, 0.032, 0.048, mat.steelFrame, 0.44, yMid - 0.15, fz + 0.009);

    for (var fx = -1; fx <= 1; fx += 2) {
      addPullHandle(gFront, 0.04, 0.036, 0.007, mat.aluBright, fx * 0.56, yMid, fz + 0.010);
      for (var fy = -1; fy <= 1; fy += 2) {
        addBolt(gFront, 0.006, 0.020, false, mat.aluBright, fx * 0.58, yMid + fy * 0.29, fz + 0.012, PI2, 0, 0);
      }
    }
    parts.push({ id: 'hvbox', obj: gFront, ex: [0, 0.58, 1.06] });
  }

  // 8. FUSES & RELAYS (id = 'fuse')
  function addHVContactor(parent, x, yBase, z) {
    var g = new THREE.Group();
    g.position.set(x, yBase, z);
    addChamferBox(g, 0.18, 0.016, 0.16, 0.012, mat.steelMid, 0, 0.008, 0);
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var bz = -1; bz <= 1; bz += 2) {
        addBolt(g, 0.005, 0.018, false, mat.aluBright, bx * 0.072, 0.018, bz * 0.060);
      }
    }
    addChamferBox(g, 0.145, 0.125, 0.130, 0.010, mat.steelDark, 0, 0.078, 0);
    for (var f = -2; f <= 2; f++) {
      addBox(g, 0.154, 0.008, 0.110, mat.steelFrame, 0, 0.078 + f * 0.020, 0);
    }
    addChamferBox(g, 0.126, 0.068, 0.112, 0.012, mat.ceramic, 0, 0.172, 0);
    addBox(g, 0.012, 0.044, 0.096, mat.insul, 0, 0.222, 0);
    for (var s = -1; s <= 1; s += 2) {
      addCyl(g, 0.022, 0.024, 0.024, 12, mat.copper, s * 0.036, 0.216, 0);
      addCyl(g, 0.012, 0.012, 0.028, 10, mat.copper, s * 0.036, 0.240, 0);
      addCyl(g, 0.020, 0.020, 0.012, 6, mat.aluBright, s * 0.036, 0.242, 0);
    }
    addBox(g, 0.028, 0.034, 0.042, mat.matteDark, 0, 0.052, 0.078);
    addBox(g, 0.016, 0.018, 0.012, mat.insul, 0, 0.052, 0.102);
    parent.add(g);
    return g;
  }

  function buildFusesAndRelays() {
    var g = new THREE.Group();
    var yFloor = HV_SHELF_Y + 0.028;
    addChamferBox(g, 1.06, 0.016, 0.68, 0.014, mat.insul, 0, yFloor + 0.008, -0.04);
    var yMount = yFloor + 0.016;

    // Main HV DC fuse (carries the single vermilion accent on its trip indicator collar)
    var fx = -0.22;
    var fz = -0.10;
    for (var es = -1; es <= 1; es += 2) {
      addChamferBox(g, 0.068, 0.072, 0.088, 0.008, mat.insul, fx, yMount + 0.036, fz + es * 0.135);
      addBox(g, 0.056, 0.012, 0.072, mat.copper, fx, yMount + 0.078, fz + es * 0.135);
      addBox(g, 0.056, 0.076, 0.012, mat.copper, fx, yMount + 0.116, fz + es * 0.104);
      addBolt(g, 0.008, 0.026, false, mat.aluBright, fx, yMount + 0.090, fz + es * 0.146);
      addChamferBox(g, 0.096, 0.096, 0.014, 0.010, mat.aluBright, fx, yMount + 0.126, fz + es * 0.094);
      addChamferBox(g, 0.098, 0.098, 0.012, 0.014, mat.aluBody, fx, yMount + 0.126, fz + es * 0.048);
    }
    addChamferBox(g, 0.092, 0.092, 0.172, 0.014, mat.ceramic, fx, yMount + 0.126, fz);
    // Single vermilion accent mesh in the entire model: blown-fuse trip indicator collar
    addCyl(g, 0.022, 0.026, 0.022, 12, mat.vermilion, fx, yMount + 0.183, fz);
    addCyl(g, 0.010, 0.010, 0.012, 10, mat.aluBright, fx, yMount + 0.198, fz);

    // Auxiliary cylindrical HV fuse
    var ax = -0.43;
    addChamferBox(g, 0.072, 0.036, 0.24, 0.006, mat.steelDark, ax, yMount + 0.018, fz);
    for (var cs = -1; cs <= 1; cs += 2) {
      addBox(g, 0.044, 0.056, 0.022, mat.aluBright, ax, yMount + 0.062, fz + cs * 0.088);
      addCyl(g, 0.024, 0.024, 0.036, 12, mat.copper, ax, yMount + 0.082, fz + cs * 0.088, PI2, 0, 0);
    }
    addCyl(g, 0.022, 0.022, 0.144, 14, mat.ceramic, ax, yMount + 0.082, fz, PI2, 0, 0);

    // Two main HV DC contactors
    addHVContactor(g, 0.08, yMount, -0.12);
    addHVContactor(g, 0.34, yMount, -0.12);

    // Pre-charge relay, finned power resistor, and Hall current shunt
    var prX = 0.34;
    var prZ = 0.16;
    addChamferBox(g, 0.11, 0.11, 0.10, 0.008, mat.steelFrame, prX, yMount + 0.055, prZ);
    addBox(g, 0.086, 0.026, 0.076, mat.ceramic, prX, yMount + 0.122, prZ);
    addCyl(g, 0.012, 0.012, 0.022, 8, mat.copper, prX - 0.024, yMount + 0.144, prZ);
    addCyl(g, 0.012, 0.012, 0.022, 8, mat.copper, prX + 0.024, yMount + 0.144, prZ);

    var resX = 0.10;
    var resZ = 0.18;
    addChamferBox(g, 0.18, 0.056, 0.064, 0.006, mat.aluBody, resX, yMount + 0.036, resZ);
    for (var rf = -3; rf <= 3; rf++) {
      addBox(g, 0.010, 0.068, 0.074, mat.aluBright, resX + rf * 0.022, yMount + 0.038, resZ);
    }
    addBox(g, 0.032, 0.018, 0.024, mat.copper, resX - 0.104, yMount + 0.036, resZ);
    addBox(g, 0.032, 0.018, 0.024, mat.copper, resX + 0.104, yMount + 0.036, resZ);

    var shX = -0.22;
    var shZ = 0.17;
    addChamferBox(g, 0.10, 0.092, 0.056, 0.008, mat.matteDark, shX, yMount + 0.048, shZ);
    addBox(g, 0.044, 0.014, 0.16, mat.copper, shX, yMount + 0.048, shZ);
    addBolt(g, 0.006, 0.022, false, mat.aluBright, shX, yMount + 0.060, shZ + 0.064);

    // Internal copper interconnect busbars
    addBox(g, 0.31, 0.010, 0.034, mat.copper, -0.07, yMount + 0.238, -0.12);
    addBox(g, 0.034, 0.160, 0.010, mat.copper, -0.22, yMount + 0.162, -0.235);
    addBox(g, 0.26, 0.010, 0.034, mat.copper, 0.21, yMount + 0.238, -0.12);
    addBox(g, 0.034, 0.010, 0.15, mat.copper, 0.34, yMount + 0.158, 0.02);

    parts.push({ id: 'fuse', obj: g, ex: [0, 0.94, 0.62] });
  }

  // 9. WIRING HARNESS (id = 'harness')
  function buildHarness() {
    var trunkYs = [HV_SHELF_Y - 0.12, 0.28, -0.34, -0.96, -1.24];
    function makeTrunkPts(xTop, xBend, yBend, zBend, xRun, zRun) {
      var pts = [[xTop, HV_SHELF_Y + 0.20, 0.49], [xBend, yBend, zBend]];
      for (var i = 0; i < trunkYs.length; i++) pts.push([xRun, trunkYs[i], zRun]);
      return pts;
    }

    // Group A: Right-side HV power cable harness
    var gHV = new THREE.Group();
    var hx = 0.60;
    var hz = 0.455;
    var hvSpecs = [
      { dx: -0.018, dz: 0.000, m: mat.cableJacket },
      { dx: 0.018, dz: 0.010, m: mat.matteDark }
    ];
    for (var c = 0; c < 2; c++) {
      var o = hvSpecs[c];
      var xTop = 0.44 - c * 0.16;
      addTube(gHV, makeTrunkPts(xTop, 0.56 + o.dx, HV_SHELF_Y + 0.14, 0.51 + o.dz, hx + o.dx, hz + o.dz), 0.016, 24, 8, o.m);
      addCyl(gHV, 0.022, 0.022, 0.022, 10, mat.copper, xTop, HV_SHELF_Y + 0.20, 0.488, PI2, 0, 0);
    }
    for (var b = 0; b < SHELF_Y.length; b++) {
      var my = SHELF_Y[b] + CP_H + 0.008 + MOD_H * 0.5 + 0.06;
      addTube(gHV, [[hx, my + 0.02, hz], [0.42, my + 0.01, 0.485], [0.24, my, 0.478], [0.12, my, 0.468]], 0.012, 12, 6, mat.cableJacket);
      addChamferBox(gHV, 0.044, 0.044, 0.036, 0.006, mat.steelDark, 0.12, my, 0.466);
      addCyl(gHV, 0.019, 0.019, 0.012, 10, mat.insul, 0.12, my, 0.446, PI2, 0, 0);
      addChamferBox(gHV, 0.072, 0.028, 0.046, 0.005, mat.aluBody, hx, my - 0.08, hz + 0.004);
      addBolt(gHV, 0.005, 0.022, false, mat.aluBright, hx + 0.026, my - 0.08, hz + 0.018, PI2, 0, 0);
    }
    parts.push({ id: 'harness', obj: gHV, ex: [0.95, 0.22, 0.68] });

    // Group B: Left-side LV BMS/CSC comms harness
    var gLV = new THREE.Group();
    var lx = -0.60;
    var lz = 0.455;
    addTube(gLV, makeTrunkPts(-0.44, -0.56, HV_SHELF_Y + 0.14, 0.505, lx, lz), 0.013, 24, 8, mat.matteDark);
    addTube(gLV, makeTrunkPts(-0.28, -0.46, HV_SHELF_Y + 0.12, 0.505, lx + 0.026, lz + 0.008), 0.009, 22, 6, mat.cableSub);
    for (var b2 = 0; b2 < SHELF_Y.length; b2++) {
      var ly = SHELF_Y[b2] + CP_H + 0.008 + MOD_H * 0.5 + 0.04;
      addTube(gLV, [[lx, ly + 0.015, lz], [-0.42, ly + 0.010, 0.482], [-0.24, ly, 0.476], [-0.12, ly, 0.466]], 0.008, 12, 6, mat.cableSub);
      addChamferBox(gLV, 0.072, 0.044, 0.030, 0.005, mat.matteDark, -0.12, ly, 0.468);
      addBox(gLV, 0.048, 0.012, 0.016, mat.aluBright, -0.12, ly + 0.024, 0.468);
      addChamferBox(gLV, 0.062, 0.024, 0.040, 0.004, mat.aluBody, lx + 0.012, ly - 0.08, lz + 0.004);
      addBolt(gLV, 0.005, 0.020, false, mat.aluBright, lx - 0.012, ly - 0.08, lz + 0.016, PI2, 0, 0);
    }
    parts.push({ id: 'harness', obj: gLV, ex: [-0.95, 0.22, 0.68] });
  }

  buildRackFrame();
  buildAllColdPlates();
  buildAllModules();
  buildPrismaticCells();
  buildBusbars();
  buildCSCBoard();
  buildHVBox();
  buildFusesAndRelays();
  buildHarness();

  return parts;
};
