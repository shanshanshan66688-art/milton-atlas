window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.bess_pcs = function (THREE) {
  var parts = [];

  // 1. MATERIALS PALETTE
  var mat = {
    steelDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.72, roughness: 0.42 }),
    matteDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.18, roughness: 0.68 }),
    steelMidDk: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.76, roughness: 0.36 }),
    matteMid: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.22, roughness: 0.62 }),
    steelMid: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.78, roughness: 0.32 }),
    steelLt: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.80, roughness: 0.28 }),
    steelBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.22 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    copperCoil: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.78, roughness: 0.38 }),
    insul: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.12, roughness: 0.58 }),
    insulGlaze: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.14, roughness: 0.34 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.26, roughness: 0.40 })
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
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.003) : 0,
      bevelSize: bevel ? (bevelSize || 0.003) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 8
    });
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

  function makeHollowRectGeom(wOut, hOut, wIn, hIn, depth, ch) {
    var hw = wOut * 0.5;
    var hh = hOut * 0.5;
    var c = Math.min(ch || 0.008, hw * 0.35, hh * 0.35);
    var shape = makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    var ihw = wIn * 0.5;
    var ihh = hIn * 0.5;
    var hole = new THREE.Path();
    hole.moveTo(-ihw, -ihh);
    hole.lineTo(-ihw, ihh);
    hole.lineTo(ihw, ihh);
    hole.lineTo(ihw, -ihh);
    hole.closePath();
    shape.holes.push(hole);
    return makeExtrude(shape, depth, false, 0, 4);
  }

  function makeRingGeom(rOut, rIn, depth, segs) {
    var s = new THREE.Shape();
    s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    var h = new THREE.Path();
    h.absarc(0, 0, rIn, 0, Math.PI * 2, true);
    s.holes.push(h);
    return makeExtrude(s, depth, false, 0, segs || 14);
  }

  function addBolt(parent, r, len, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mB = material || mat.steelBright;
    var hH = r * 1.3;
    var hR = r * 1.9;
    var wR = r * 2.2;
    var wH = r * 0.35;
    addCyl(g, r, r, len, 8, mB, 0, 0, 0);
    addCyl(g, hR, hR, hH, 6, mB, 0, len * 0.5 + hH * 0.5, 0);
    addCyl(g, wR, wR, wH, 8, mat.steelLt, 0, len * 0.5 - wH * 0.5, 0);
    if (withNut) {
      addCyl(g, wR, wR, wH, 8, mat.steelLt, 0, -len * 0.5 + wH * 0.5, 0);
      addCyl(g, hR, hR, hH, 6, mB, 0, -len * 0.5 - hH * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  function addLouverPanel(parent, w, h, slats, zFace, signZ, frameMat, slatMat, cx, cy) {
    var border = 0.022;
    addBox(parent, w, border, 0.014, frameMat, cx, cy + h * 0.5 - border * 0.5, zFace);
    addBox(parent, w, border, 0.014, frameMat, cx, cy - h * 0.5 + border * 0.5, zFace);
    addBox(parent, border, h - border * 2, 0.014, frameMat, cx - w * 0.5 + border * 0.5, cy, zFace);
    addBox(parent, border, h - border * 2, 0.014, frameMat, cx + w * 0.5 - border * 0.5, cy, zFace);
    var innerH = h - border * 2.2;
    var step = innerH / slats;
    for (var i = 0; i < slats; i++) {
      var sy = cy - innerH * 0.5 + (i + 0.5) * step;
      addBox(parent, w - border * 2.2, step * 0.58, 0.012, slatMat, cx, sy, zFace + signZ * 0.004, signZ * 0.42, 0, 0);
    }
    addBox(parent, 0.012, innerH, 0.008, frameMat, cx, cy, zFace - signZ * 0.004);
  }

  function addTubeBus(parent, pts, radius, segs, material) {
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25);
    var g = new THREE.TubeGeometry(curve, segs || 18, radius, 8, false);
    return addMesh(parent, g, material, 0, 0, 0);
  }

  // 3. PART 1: CABINET (id = 'cabinet')
  //    Base plinth, structural frame, roof hood, side panels, rear vent panel, double front doors
  function buildCabinetBaseAndFrame() {
    var g = new THREE.Group();
    var w = 2.20;
    var d = 1.50;

    // Base plinth: y in [-1.70, -1.46]
    addBox(g, w, 0.024, d, mat.steelDark, 0, -1.688, 0);
    addBox(g, w, 0.024, d, mat.steelDark, 0, -1.472, 0);
    // Front & rear plinth skirts with forklift pocket cutouts
    for (var sz = -1; sz <= 1; sz += 2) {
      var zp = sz * (d * 0.5 - 0.016);
      addBox(g, 0.36, 0.192, 0.032, mat.steelMidDk, -0.92, -1.58, zp);
      addBox(g, 0.46, 0.192, 0.032, mat.steelMidDk, 0, -1.58, zp);
      addBox(g, 0.36, 0.192, 0.032, mat.steelMidDk, 0.92, -1.58, zp);
      addBox(g, 0.44, 0.032, 0.032, mat.steelDark, -0.52, -1.50, zp);
      addBox(g, 0.44, 0.032, 0.032, mat.steelDark, 0.52, -1.50, zp);
      addBox(g, 0.44, 0.022, 0.032, mat.steelDark, -0.52, -1.665, zp);
      addBox(g, 0.44, 0.022, 0.032, mat.steelDark, 0.52, -1.665, zp);
    }
    // Side plinth skirts & internal forklift channel walls
    for (var sx = -1; sx <= 1; sx += 2) {
      addBox(g, 0.032, 0.192, d - 0.06, mat.steelMidDk, sx * (w * 0.5 - 0.016), -1.58, 0);
      addBox(g, 0.016, 0.16, d - 0.06, mat.steelDark, sx * 0.72, -1.58, 0);
      addBox(g, 0.016, 0.16, d - 0.06, mat.steelDark, sx * 0.28, -1.58, 0);
      // Corner anchor flanges + bolts
      for (var cz = -1; cz <= 1; cz += 2) {
        addChamferBox(g, 0.12, 0.022, 0.12, 0.014, mat.steelMid, sx * 1.04, -1.688, cz * 0.69);
        addBolt(g, 0.010, 0.034, false, mat.steelBright, sx * 1.04, -1.674, cz * 0.69);
      }
    }
    // Cable gland entry plate on bottom floor
    addChamferBox(g, 0.42, 0.012, 0.36, 0.012, mat.steelLt, 0, -1.454, -0.18);
    for (var gi = -1; gi <= 1; gi++) {
      addCyl(g, 0.038, 0.042, 0.024, 12, mat.matteDark, gi * 0.11, -1.444, -0.18);
      addCyl(g, 0.028, 0.028, 0.030, 10, mat.insul, gi * 0.11, -1.442, -0.18);
    }

    // 4 Vertical corner structural C-channel posts: y in [-1.46, +1.54]
    var postH = 3.00;
    var postY = 0.04;
    for (var px = -1; px <= 1; px += 2) {
      for (var pz = -1; pz <= 1; pz += 2) {
        var cx = px * 1.04;
        var cz = pz * 0.70;
        addBox(g, 0.056, postH, 0.018, mat.steelDark, cx, postY, cz - pz * 0.024);
        addBox(g, 0.018, postH, 0.066, mat.steelDark, cx - px * 0.022, postY, cz);
        addBox(g, 0.022, postH, 0.022, mat.steelMid, cx + px * 0.018, postY, cz + pz * 0.022);
        // Punched mounting rack strips along inner post face
        for (var hy = -1.26; hy <= 1.38; hy += 0.22) {
          addBox(g, 0.010, 0.032, 0.010, mat.steelBright, cx - px * 0.034, hy, cz - pz * 0.012);
        }
      }
      // Side horizontal tie-beams (bottom, mid-low, mid-high, top)
      var railYs = [-1.42, -0.50, 0.66, 1.51];
      for (var ry = 0; ry < railYs.length; ry++) {
        addBox(g, 0.044, 0.044, d - 0.12, mat.steelDark, px * 1.03, railYs[ry], 0);
      }
    }
    // Front & rear top/bottom header beams
    for (var fz = -1; fz <= 1; fz += 2) {
      addBox(g, w - 0.12, 0.046, 0.046, mat.steelDark, 0, 1.515, fz * 0.70);
      addBox(g, w - 0.12, 0.046, 0.046, mat.steelDark, 0, -1.435, fz * 0.70);
    }

    // Internal equipment rails: Lower Filter Support Rails (y = -1.40)
    for (var rz = -0.36; rz <= 0.28; rz += 0.32) {
      addBox(g, 2.02, 0.036, 0.052, mat.steelMidDk, 0, -1.39, rz);
    }
    // Mid Divider Crossbars between Filter Bay and Power Bay (y = -0.50)
    addBox(g, 2.02, 0.036, 0.046, mat.steelMidDk, 0, -0.50, -0.60);
    addBox(g, 2.02, 0.036, 0.046, mat.steelMidDk, 0, -0.50, 0.56);
    // Upper Breaker Equipment Shelf (y = +0.66, thickness 0.032 -> [0.644, 0.676])
    addBox(g, 2.00, 0.026, 1.16, mat.steelMid, 0, 0.66, -0.02);
    addBox(g, 2.00, 0.042, 0.022, mat.steelDark, 0, 0.652, 0.56);
    addBox(g, 2.00, 0.042, 0.022, mat.steelDark, 0, 0.652, -0.60);
    // Shelf reinforcement ribs underneath
    for (var rx = -0.66; rx <= 0.67; rx += 0.66) {
      addBox(g, 0.018, 0.034, 1.12, mat.steelDark, rx, 0.635, -0.02);
    }
    // Vertical heatsink mounting rails on rear inner posts
    for (var hx = -0.92; hx <= 0.93; hx += 1.84) {
      addBox(g, 0.036, 1.10, 0.036, mat.steelMid, hx, 0.08, -0.24);
      addBolt(g, 0.008, 0.026, false, mat.steelBright, hx, 0.56, -0.22, Math.PI * 0.5, 0, 0);
      addBolt(g, 0.008, 0.026, false, mat.steelBright, hx, -0.40, -0.22, Math.PI * 0.5, 0, 0);
    }

    // Copper PE grounding busbar along lower-rear inner frame
    addBox(g, 1.88, 0.036, 0.012, mat.copper, 0, -1.42, -0.64);
    for (var gx = -0.78; gx <= 0.79; gx += 0.39) {
      addCyl(g, 0.014, 0.014, 0.024, 8, mat.insul, gx, -1.42, -0.66, Math.PI * 0.5, 0, 0);
      addBolt(g, 0.006, 0.020, false, mat.steelBright, gx, -1.42, -0.63, Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'cabinet', obj: g, ex: [0, 0, 0] });
  }

  function buildCabinetRoof() {
    var g = new THREE.Group();
    // Main roof plate: y in [1.54, 1.60]
    addChamferBox(g, 2.22, 0.044, 1.54, 0.018, mat.steelMid, 0, 1.564, 0);
    // Raised rain-shield exhaust hood: y in [1.59, 1.70]
    addBox(g, 1.76, 0.016, 1.06, mat.steelLt, 0, 1.692, -0.06);
    addBox(g, 1.80, 0.022, 1.10, mat.steelMid, 0, 1.676, -0.06);
    // Hood support pillars & louvered exhaust perimeter
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        addBox(g, 0.044, 0.092, 0.044, mat.steelDark, sx * 0.84, 1.63, -0.06 + sz * 0.49);
      }
      addBox(g, 0.012, 0.068, 0.94, mat.steelMidDk, sx * 0.84, 1.63, -0.06);
    }
    for (var fz = -1; fz <= 1; fz += 2) {
      for (var sl = 0; sl < 3; sl++) {
        addBox(g, 1.62, 0.014, 0.016, mat.steelMidDk, 0, 1.606 + sl * 0.024, -0.06 + fz * 0.50, fz * 0.45, 0, 0);
      }
    }
    // 4 Heavy forged lifting eyebolts at roof corners
    for (var ex = -1; ex <= 1; ex += 2) {
      for (var ez = -1; ez <= 1; ez += 2) {
        var lx = ex * 0.98;
        var lz = ez * 0.64;
        addCyl(g, 0.036, 0.042, 0.020, 10, mat.steelDark, lx, 1.596, lz);
        addCyl(g, 0.018, 0.018, 0.028, 8, mat.steelBright, lx, 1.616, lz);
        addMesh(g, new THREE.TorusGeometry(0.036, 0.010, 8, 14), mat.steelBright, lx, 1.656, lz, 0, Math.PI * 0.25 * ex * ez, 0);
      }
    }
    // Perimeter roof mounting bolts
    var bXs = [-0.72, 0, 0.72];
    for (var i = 0; i < bXs.length; i++) {
      addBolt(g, 0.007, 0.020, false, mat.steelBright, bXs[i], 1.592, 0.71);
      addBolt(g, 0.007, 0.020, false, mat.steelBright, bXs[i], 1.592, -0.71);
    }
    parts.push({ id: 'cabinet', obj: g, ex: [0, 0.92, 0] });
  }

  function buildCabinetSidePanels() {
    for (var sx = -1; sx <= 1; sx += 2) {
      var g = new THREE.Group();
      var xFace = sx * 1.088;
      // Main folded sheet-metal panel
      addBox(g, 0.018, 2.94, 1.38, mat.steelLt, xFace, 0.04, -0.01);
      // Folded perimeter return flanges
      addBox(g, 0.038, 0.024, 1.38, mat.steelMid, xFace - sx * 0.018, 1.50, -0.01);
      addBox(g, 0.038, 0.024, 1.38, mat.steelMid, xFace - sx * 0.018, -1.42, -0.01);
      addBox(g, 0.038, 2.94, 0.024, mat.steelMid, xFace - sx * 0.018, 0.04, 0.67);
      addBox(g, 0.038, 2.94, 0.024, mat.steelMid, xFace - sx * 0.018, 0.04, -0.69);
      // Inner vertical stiffening channels
      addBox(g, 0.016, 2.74, 0.036, mat.steelMidDk, xFace - sx * 0.016, 0.04, -0.34);
      addBox(g, 0.016, 2.74, 0.036, mat.steelMidDk, xFace - sx * 0.016, 0.04, 0.34);

      // Lower intake louver grille on side panel (rotated around Y)
      var lGrp = new THREE.Group();
      lGrp.position.set(xFace + sx * 0.010, -0.96, -0.04);
      lGrp.rotation.y = sx * Math.PI * 0.5;
      addLouverPanel(lGrp, 0.88, 0.54, 9, 0, 1, mat.steelMidDk, mat.steelMid, 0, 0);
      g.add(lGrp);

      // Upper exhaust louver grille
      var uGrp = new THREE.Group();
      uGrp.position.set(xFace + sx * 0.010, 1.06, -0.04);
      uGrp.rotation.y = sx * Math.PI * 0.5;
      addLouverPanel(uGrp, 0.88, 0.44, 7, 0, 1, mat.steelMidDk, mat.steelMid, 0, 0);
      g.add(uGrp);

      // Recessed side lifting handles & quarter-turn fasteners
      addBox(g, 0.016, 0.14, 0.08, mat.steelDark, xFace + sx * 0.008, 0.08, -0.01);
      addBox(g, 0.010, 0.09, 0.016, mat.steelBright, xFace + sx * 0.016, 0.08, -0.01);
      var fYs = [-1.26, 0.04, 1.34];
      for (var fi = 0; fi < fYs.length; fi++) {
        addCyl(g, 0.012, 0.012, 0.014, 8, mat.steelBright, xFace + sx * 0.012, fYs[fi], 0.62, 0, 0, Math.PI * 0.5);
        addCyl(g, 0.012, 0.012, 0.014, 8, mat.steelBright, xFace + sx * 0.012, fYs[fi], -0.64, 0, 0, Math.PI * 0.5);
      }

      parts.push({ id: 'cabinet', obj: g, ex: [sx * 1.12, 0, 0] });
    }
  }

  function buildCabinetRearPanel() {
    var g = new THREE.Group();
    var zFace = -0.754;
    // Main rear sheet-metal panel
    addBox(g, 2.08, 2.94, 0.018, mat.steelMid, 0, 0.04, zFace);
    // Perimeter return flanges
    addBox(g, 2.08, 0.026, 0.036, mat.steelMidDk, 0, 1.50, zFace + 0.018);
    addBox(g, 2.08, 0.026, 0.036, mat.steelMidDk, 0, -1.42, zFace + 0.018);
    addBox(g, 0.026, 2.94, 0.036, mat.steelMidDk, -1.03, 0.04, zFace + 0.018);
    addBox(g, 0.026, 2.94, 0.036, mat.steelMidDk, 1.03, 0.04, zFace + 0.018);

    // Large central heatsink exhaust louver grille
    addLouverPanel(g, 1.66, 0.96, 12, zFace - 0.010, -1, mat.steelDark, mat.steelLt, 0, 0.14);
    // Lower intake louver grille (for filter bay & fan tray)
    addLouverPanel(g, 1.66, 0.64, 8, zFace - 0.010, -1, mat.steelDark, mat.steelLt, 0, -0.92);
    // Upper breaker bay vent grille
    addLouverPanel(g, 1.44, 0.44, 6, zFace - 0.010, -1, mat.steelDark, mat.steelLt, 0, 1.06);

    // Internal dust-filter retainer frame behind central louver
    addMesh(g, makeHollowRectGeom(1.72, 1.02, 1.60, 0.90, 0.016, 0.012), mat.steelDark, 0, 0.14, zFace + 0.022);

    // Rear panel perimeter bolts
    var bYs = [-1.24, -0.44, 0.36, 1.24];
    for (var i = 0; i < bYs.length; i++) {
      addBolt(g, 0.007, 0.022, false, mat.steelBright, -0.98, bYs[i], zFace - 0.006, -Math.PI * 0.5, 0, 0);
      addBolt(g, 0.007, 0.022, false, mat.steelBright, 0.98, bYs[i], zFace - 0.006, -Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'cabinet', obj: g, ex: [0, 0, -1.45] });
  }

  function buildCabinetFrontDoors() {
    var zDoor = 0.748;
    for (var sx = -1; sx <= 1; sx += 2) {
      var g = new THREE.Group();
      var cx = sx * 0.525;
      var dw = 1.02;
      var dh = 2.94;

      // Main folded door leaf
      addChamferBox(g, dw, dh, 0.022, 0.010, mat.steelLt, cx, 0.04, zDoor);
      // Inner door perimeter flange + gasket frame
      addMesh(g, makeHollowRectGeom(dw - 0.02, dh - 0.02, dw - 0.08, dh - 0.08, 0.026, 0.008), mat.steelMid, cx, 0.04, zDoor - 0.022);
      // Inner horizontal stiffening bars
      addBox(g, dw - 0.10, 0.028, 0.018, mat.steelMidDk, cx, 0.62, zDoor - 0.020);
      addBox(g, dw - 0.10, 0.028, 0.018, mat.steelMidDk, cx, -0.48, zDoor - 0.020);

      // 3 Heavy barrel hinges on outer vertical edge
      var hYs = [-1.14, 0.04, 1.22];
      for (var hi = 0; hi < hYs.length; hi++) {
        var hx = sx * 1.046;
        addCyl(g, 0.015, 0.015, 0.096, 10, mat.steelDark, hx, hYs[hi], zDoor + 0.004);
        addCyl(g, 0.009, 0.009, 0.112, 8, mat.steelBright, hx, hYs[hi], zDoor + 0.004);
        addBox(g, 0.036, 0.072, 0.012, mat.steelMid, hx - sx * 0.022, hYs[hi], zDoor + 0.012);
      }

      // Lower intake louver grille on each door
      addLouverPanel(g, 0.74, 0.62, 8, zDoor + 0.014, 1, mat.steelMidDk, mat.steelMid, cx, -0.94);

      if (sx < 0) {
        // Left door: Recessed HMI operator display bezel & status LED array
        addChamferBox(g, 0.56, 0.42, 0.024, 0.014, mat.steelDark, cx, 0.86, zDoor + 0.016);
        addBox(g, 0.48, 0.32, 0.014, mat.matteDark, cx, 0.87, zDoor + 0.024);
        // Function keys below display
        for (var ki = -2; ki <= 2; ki++) {
          addBox(g, 0.056, 0.028, 0.014, mat.steelMid, cx + ki * 0.082, 0.68, zDoor + 0.026);
        }
        // 3 Pilot status indicator lamps above display
        for (var li = -1; li <= 1; li++) {
          addCyl(g, 0.020, 0.022, 0.018, 10, mat.steelBright, cx + li * 0.12, 1.16, zDoor + 0.018, Math.PI * 0.5, 0, 0);
          addCyl(g, 0.013, 0.013, 0.024, 10, li === 0 ? mat.insulGlaze : mat.steelMid, cx + li * 0.12, 1.16, zDoor + 0.022, Math.PI * 0.5, 0, 0);
        }
        // Center overlapping weather strip on inner edge
        addBox(g, 0.026, dh - 0.04, 0.012, mat.steelMidDk, -0.01, 0.04, zDoor + 0.014);
      } else {
        // Right door: Upper ventilation louver + 3-point swing-handle lock
        addLouverPanel(g, 0.74, 0.50, 7, zDoor + 0.014, 1, mat.steelMidDk, mat.steelMid, cx, 0.96);
        // Swing-handle escutcheon plate near center seam
        var lx = 0.095;
        addChamferBox(g, 0.072, 0.24, 0.020, 0.010, mat.steelDark, lx, 0.08, zDoor + 0.016);
        addChamferBox(g, 0.036, 0.16, 0.026, 0.008, mat.steelBright, lx, 0.06, zDoor + 0.030);
        addCyl(g, 0.014, 0.014, 0.016, 10, mat.steelLt, lx, 0.165, zDoor + 0.024, Math.PI * 0.5, 0, 0);
        // Inner vertical locking rods
        addCyl(g, 0.007, 0.007, 2.50, 8, mat.steelBright, lx, 0.04, zDoor - 0.028);
        addBox(g, 0.044, 0.024, 0.018, mat.steelDark, lx, 1.26, zDoor - 0.028);
        addBox(g, 0.044, 0.024, 0.018, mat.steelDark, lx, -1.18, zDoor - 0.028);
      }

      // Grounding stud on lower inner face
      addBolt(g, 0.007, 0.024, false, mat.copper, cx - sx * 0.36, -1.30, zDoor - 0.022, -Math.PI * 0.5, 0, 0);

      parts.push({ id: 'cabinet', obj: g, ex: [sx * 1.02, 0, 1.05] });
    }
  }

  // 4. PART 2: HEATSINK & AXIAL FANS (id = 'heatsink')
  //    Finned aluminum/steel heatsink block + embedded copper heat-pipes + 3 axial fans
  function buildHeatsinkAssembly() {
    var g = new THREE.Group();
    // Baseplate: x in [-0.88, 0.88], y in [-0.28, 0.60], z in [-0.295, -0.245]
    var bw = 1.76;
    var bh = 0.88;
    var yMid = 0.16;
    addChamferBox(g, bw, bh, 0.048, 0.012, mat.steelLt, 0, yMid, -0.270);

    // Embedded copper thermal heat-spreader bars flush on front face (z = -0.244)
    var pipeYs = [-0.08, 0.04, 0.28, 0.40];
    for (var pi = 0; pi < pipeYs.length; pi++) {
      addBox(g, 1.56, 0.024, 0.010, mat.copper, 0, pipeYs[pi], -0.245);
    }
    // Vertical copper thermal equalizer bars behind each IGBT column
    var colXs = [-0.56, 0.0, 0.56];
    for (var ci = 0; ci < colXs.length; ci++) {
      addBox(g, 0.032, 0.72, 0.008, mat.copper, colXs[ci], yMid, -0.246);
    }

    // Side mounting flanges + bolts
    for (var sx = -1; sx <= 1; sx += 2) {
      addBox(g, 0.064, bh, 0.022, mat.steelMid, sx * 0.90, yMid, -0.270);
      for (var by = -0.20; by <= 0.53; by += 0.24) {
        addBolt(g, 0.008, 0.032, false, mat.steelBright, sx * 0.905, by, -0.264, Math.PI * 0.5, 0, 0);
      }
    }

    // 22 Vertical cooling fins extending backward: z in [-0.615, -0.295]
    var nFins = 22;
    var finSpan = 1.66;
    var finD = 0.315;
    var zFinMid = -0.295 - finD * 0.5;
    for (var fi = 0; fi < nFins; fi++) {
      var fx = -finSpan * 0.5 + (finSpan * fi) / (nFins - 1);
      var fMat = (fi % 2 === 0) ? mat.steelLt : mat.steelMid;
      addBox(g, 0.014, bh - 0.016, finD, fMat, fx, yMid, zFinMid);
      // Chamfered fin trailing-edge rib
      addBox(g, 0.008, bh - 0.04, 0.012, mat.steelBright, fx, yMid, -0.614);
    }

    // Transverse fin stiffening comb bars (top, mid, bottom)
    var combYs = [-0.22, 0.16, 0.54];
    for (var k = 0; k < combYs.length; k++) {
      addBox(g, finSpan + 0.04, 0.022, 0.018, mat.steelDark, 0, combYs[k], -0.616);
    }
    // Side air-duct shroud baffles enclosing the fin channel
    for (var bx = -1; bx <= 1; bx += 2) {
      addBox(g, 0.016, bh, finD + 0.04, mat.steelMidDk, bx * 0.87, yMid, zFinMid);
    }

    parts.push({ id: 'heatsink', obj: g, ex: [0, 0.05, -0.58] });
  }

  function addAxialFan(parent, cx, cy, cz, rOut) {
    var g = new THREE.Group();
    g.position.set(cx, cy, cz);
    var fanH = 0.115;

    // Outer square mounting flange with circular bore
    var fl = new THREE.Shape();
    var hs = rOut + 0.024;
    var c = 0.022;
    fl.moveTo(-hs + c, -hs); fl.lineTo(hs - c, -hs); fl.lineTo(hs, -hs + c); fl.lineTo(hs, hs - c);
    fl.lineTo(hs - c, hs); fl.lineTo(-hs + c, hs); fl.lineTo(-hs, hs - c); fl.lineTo(-hs, -hs + c);
    fl.closePath();
    var bore = new THREE.Path();
    bore.absarc(0, 0, rOut - 0.014, 0, Math.PI * 2, true);
    fl.holes.push(bore);
    var flGeom = makeExtrude(fl, 0.016, false, 0, 14);
    flGeom.rotateX(Math.PI * 0.5);
    addMesh(g, flGeom, mat.steelDark, 0, fanH * 0.5 - 0.008, 0);
    addMesh(g, flGeom, mat.steelDark, 0, -fanH * 0.5 + 0.008, 0);

    // Cylindrical fan barrel shroud
    var barrel = makeRingGeom(rOut, rOut - 0.014, fanH - 0.02, 16);
    barrel.rotateX(Math.PI * 0.5);
    addMesh(g, barrel, mat.steelMidDk, 0, 0, 0);

    // Central motor hub + rotor cap
    var rHub = rOut * 0.34;
    addCyl(g, rHub, rHub * 1.04, fanH * 0.72, 12, mat.matteDark, 0, 0, 0);
    addCyl(g, rHub * 0.65, rHub * 0.65, fanH * 0.78, 12, mat.steelBright, 0, 0.004, 0);

    // 7 Pitched impeller blades
    var nBlades = 7;
    var bladeLen = rOut - rHub - 0.022;
    for (var bi = 0; bi < nBlades; bi++) {
      var ang = (bi / nBlades) * Math.PI * 2;
      var bg = new THREE.Group();
      bg.rotation.y = ang;
      addBox(bg, bladeLen, 0.008, 0.048, mat.matteMid, rHub + bladeLen * 0.5, 0.004, 0, 0.46, 0, 0);
      g.add(bg);
    }

    // 4 Stator support struts on bottom
    for (var si = 0; si < 4; si++) {
      var sang = si * Math.PI * 0.5 + Math.PI * 0.25;
      var sg = new THREE.Group();
      sg.rotation.y = sang;
      addBox(sg, rOut - rHub, 0.012, 0.016, mat.steelDark, rHub + (rOut - rHub) * 0.5, -fanH * 0.38, 0);
      g.add(sg);
    }

    // Wire finger-guard rings on intake side
    addMesh(g, new THREE.TorusGeometry(rOut * 0.82, 0.004, 6, 14), mat.steelBright, 0, -fanH * 0.52, 0, Math.PI * 0.5, 0, 0);
    addMesh(g, new THREE.TorusGeometry(rOut * 0.52, 0.004, 6, 12), mat.steelBright, 0, -fanH * 0.52, 0, Math.PI * 0.5, 0, 0);

    // 4 Corner mounting bolts
    var bo = hs - 0.024;
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var bz = -1; bz <= 1; bz += 2) {
        addBolt(g, 0.006, fanH + 0.012, true, mat.steelBright, bx * bo, 0, bz * bo);
      }
    }

    parent.add(g);
  }

  function buildFanTrayAssembly() {
    var g = new THREE.Group();
    // Tray chassis: x in [-0.88, 0.88], y in [-0.46, -0.30], z in [-0.62, -0.25]
    var yMid = -0.38;
    var zMid = -0.435;
    // Front & rear tray skirts + side slide rails
    addBox(g, 1.76, 0.145, 0.016, mat.steelMid, 0, yMid, -0.258);
    addBox(g, 1.76, 0.145, 0.016, mat.steelMid, 0, yMid, -0.612);
    for (var sx = -1; sx <= 1; sx += 2) {
      addBox(g, 0.020, 0.145, 0.37, mat.steelDark, sx * 0.87, yMid, zMid);
      addBox(g, 0.036, 0.022, 0.37, mat.steelBright, sx * 0.89, yMid + 0.06, zMid);
    }
    // Captive thumb-screws & pull handles on rear of fan tray
    for (var hx = -0.68; hx <= 0.69; hx += 1.36) {
      addBox(g, 0.12, 0.014, 0.032, mat.steelBright, hx, yMid, -0.635);
      addBox(g, 0.014, 0.014, 0.026, mat.steelBright, hx - 0.053, yMid, -0.624);
      addBox(g, 0.014, 0.014, 0.026, mat.steelBright, hx + 0.053, yMid, -0.624);
    }
    // 3 Axial cooling fans mounted in tray
    var fanXs = [-0.56, 0.0, 0.56];
    for (var i = 0; i < fanXs.length; i++) {
      addAxialFan(g, fanXs[i], yMid, zMid, 0.155);
    }
    // Fan power distribution terminal strip along front skirt
    addBox(g, 0.32, 0.036, 0.026, mat.insul, 0, yMid, -0.242);
    for (var ti = -2; ti <= 2; ti++) {
      addCyl(g, 0.006, 0.006, 0.018, 6, mat.copper, ti * 0.052, yMid, -0.232, Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'heatsink', obj: g, ex: [0, -0.16, -1.04] });
  }

  // 5. PART 3: IGBT POWER MODULES (id = 'igbt')
  //    6 Flat high-power IGBT modules (3 phases x 2 rows) with copper baseplates, terminals, screws
  function addIgbtModule(parent, cx, cy, zBack) {
    var g = new THREE.Group();
    g.position.set(cx, cy, zBack);
    var w = 0.44;
    var h = 0.29;

    // Machined copper-nickel thermal baseplate (z: 0 .. 0.016)
    addChamferBox(g, w, h, 0.016, 0.014, mat.steelBright, 0, 0, 0.008);
    // Copper thermal core backing plate
    addBox(g, w - 0.04, h - 0.04, 0.005, mat.copper, 0, 0, 0.002);

    // 4 Corner mounting flanges + M6 hex socket screws + washers
    var bxOff = w * 0.5 - 0.026;
    var byOff = h * 0.5 - 0.026;
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sy = -1; sy <= 1; sy += 2) {
        addBolt(g, 0.007, 0.028, false, mat.steelBright, sx * bxOff, sy * byOff, 0.016, Math.PI * 0.5, 0, 0);
      }
    }

    // Molded main module housing body (z: 0.016 .. 0.108)
    addChamferBox(g, w - 0.072, h - 0.024, 0.092, 0.010, mat.matteMid, 0, 0, 0.062);
    // Upper stepped deck & side cooling grooves
    addChamferBox(g, w - 0.10, h - 0.056, 0.026, 0.008, mat.steelMidDk, 0, 0, 0.118);
    for (var gy = -0.07; gy <= 0.075; gy += 0.048) {
      addBox(g, w - 0.064, 0.012, 0.012, mat.steelDark, 0, gy, 0.062);
    }

    // Insulating creepage barrier walls (beige) separating the 3 main power terminals
    for (var ix = -0.065; ix <= 0.066; ix += 0.13) {
      addBox(g, 0.012, 0.165, 0.052, mat.insul, ix, 0.012, 0.144);
    }
    // Outer insulating frame lips
    addBox(g, w - 0.11, 0.010, 0.044, mat.insul, 0, 0.098, 0.140);
    addBox(g, w - 0.11, 0.010, 0.044, mat.insul, 0, -0.074, 0.140);

    // 3 Heavy copper main power terminals (C1, E2, C2/E1) with bolted pads
    var termXs = [-0.125, 0.0, 0.125];
    for (var ti = 0; ti < termXs.length; ti++) {
      var tx = termXs[ti];
      // Copper busbar terminal pedestal
      addBox(g, 0.064, 0.096, 0.022, mat.copper, tx, 0.012, 0.138);
      // Raised copper terminal pad + captive terminal bolt
      addChamferBox(g, 0.054, 0.064, 0.012, 0.006, mat.copper, tx, 0.012, 0.154);
      addBolt(g, 0.009, 0.024, false, mat.steelBright, tx, 0.012, 0.158, Math.PI * 0.5, 0, 0);
    }

    // Auxiliary gate-emitter control pin header along lower edge
    addBox(g, 0.24, 0.028, 0.028, mat.insul, 0, -0.104, 0.128);
    for (var pi = -4; pi <= 4; pi++) {
      addCyl(g, 0.003, 0.003, 0.032, 6, mat.steelBright, pi * 0.022, -0.104, 0.146, Math.PI * 0.5, 0, 0);
    }

    parent.add(g);
  }

  function buildIgbtGroup() {
    var g = new THREE.Group();
    var colXs = [-0.56, 0.0, 0.56];
    var rowYs = [-0.04, 0.34];
    for (var r = 0; r < rowYs.length; r++) {
      for (var c = 0; c < colXs.length; c++) {
        addIgbtModule(g, colXs[c], rowYs[r], -0.22);
      }
    }
    // 3 Vertical AC phase output copper bridge bars tying upper & lower modules per phase
    for (var p = 0; p < colXs.length; p++) {
      addBox(g, 0.048, 0.42, 0.012, mat.copper, colXs[p] + 0.125, 0.15, -0.056);
      // Phase output standoff insulator
      addCyl(g, 0.016, 0.018, 0.032, 10, mat.insul, colXs[p] + 0.125, 0.15, -0.076, Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'igbt', obj: g, ex: [0, 0.06, 0.44] });
  }

  // 6. PART 4: DC-LINK CAPACITORS & LAMINATED BUSBAR (id = 'cap')
  //    Multi-layer laminated busbar + 12 cylindrical film capacitors in clamping rack
  function buildLaminatedBusbar() {
    var g = new THREE.Group();
    // Sandwich stack centered at z = 0.055, x in [-0.82, 0.82], y in [-0.20, 0.50]
    var w = 1.64;
    var h = 0.70;
    var yMid = 0.15;

    // Layer 1: Rear beige dielectric insulation sheet (overhangs copper for creepage)
    addChamferBox(g, w + 0.032, h + 0.032, 0.008, 0.016, mat.insul, 0, yMid, 0.026);
    // Layer 2: Negative DC- copper conductor plate
    addChamferBox(g, w, h, 0.012, 0.014, mat.copper, 0, yMid, 0.038);
    // Layer 3: Central beige laminated dielectric film (prominent insulating seam)
    addChamferBox(g, w + 0.044, h + 0.044, 0.010, 0.018, mat.insulGlaze, 0, yMid, 0.052);
    // Layer 4: Positive DC+ copper conductor plate
    addChamferBox(g, w, h, 0.012, 0.014, mat.copper, 0, yMid, 0.066);
    // Layer 5: Front protective insulating cover sheet
    addChamferBox(g, w + 0.028, h + 0.028, 0.007, 0.016, mat.insul, 0, yMid, 0.079);

    // Riveted edge clamping blocks along top & bottom edges
    var clampXs = [-0.66, -0.22, 0.22, 0.66];
    for (var ci = 0; ci < clampXs.length; ci++) {
      for (var sy = -1; sy <= 1; sy += 2) {
        addBox(g, 0.08, 0.028, 0.068, mat.steelDark, clampXs[ci], yMid + sy * (h * 0.5 + 0.018), 0.052);
        addBolt(g, 0.006, 0.072, true, mat.steelBright, clampXs[ci], yMid + sy * (h * 0.5 + 0.018), 0.052, Math.PI * 0.5, 0, 0);
      }
    }

    // Rear copper terminal fingers reaching toward IGBT terminals (z = 0.02 -> -0.02)
    var colXs = [-0.56, 0.0, 0.56];
    var rowYs = [-0.028, 0.352];
    for (var r = 0; r < rowYs.length; r++) {
      for (var c = 0; c < colXs.length; c++) {
        // DC- and DC+ fingers
        for (var fi = -1; fi <= 0; fi++) {
          var fx = colXs[c] + fi * 0.125;
          addBox(g, 0.044, 0.052, 0.042, mat.copper, fx, rowYs[r], 0.004);
          addCyl(g, 0.012, 0.012, 0.014, 8, mat.steelBright, fx, rowYs[r], -0.014, Math.PI * 0.5, 0, 0);
        }
      }
    }

    // DC+ and DC- main input copper busbar tabs extending to left & right sides
    for (var side = -1; side <= 1; side += 2) {
      var sx = side * (w * 0.5 + 0.048);
      var syPos = side < 0 ? 0.34 : -0.04;
      addChamferBox(g, 0.11, 0.11, 0.016, 0.010, mat.copper, sx, syPos, side < 0 ? 0.066 : 0.038);
      addBolt(g, 0.009, 0.032, true, mat.steelBright, sx + side * 0.016, syPos + 0.024, side < 0 ? 0.066 : 0.038, Math.PI * 0.5, 0, 0);
      addBolt(g, 0.009, 0.032, true, mat.steelBright, sx + side * 0.016, syPos - 0.024, side < 0 ? 0.066 : 0.038, Math.PI * 0.5, 0, 0);
      // Ribbed ceramic/insulator standoff behind DC tab
      addCyl(g, 0.020, 0.024, 0.044, 10, mat.insul, sx - side * 0.02, syPos, 0.016, Math.PI * 0.5, 0, 0);
    }

    // Front copper nut bosses aligned with the 12 capacitor terminals
    for (var ry2 = 0; ry2 < 2; ry2++) {
      var cy2 = ry2 === 0 ? -0.02 : 0.32;
      for (var cx2 = 0; cx2 < 6; cx2++) {
        var bx = -0.65 + cx2 * 0.26;
        addCyl(g, 0.014, 0.014, 0.014, 8, mat.copper, bx - 0.032, cy2, 0.088, Math.PI * 0.5, 0, 0);
        addCyl(g, 0.014, 0.014, 0.014, 8, mat.copper, bx + 0.032, cy2, 0.088, Math.PI * 0.5, 0, 0);
      }
    }

    parts.push({ id: 'cap', obj: g, ex: [0, 0.08, 0.92] });
  }

  function buildCapacitorBank() {
    var g = new THREE.Group();
    // 2 rows x 6 cols = 12 cylindrical DC-link film capacitors: z in [0.11, 0.36]
    var zBack = 0.115;
    var capLen = 0.235;
    var capR = 0.104;
    var zMid = zBack + capLen * 0.5;
    var rowYs = [-0.02, 0.32];

    // Aluminum/steel clamping carrier plate & front retention frame
    addBox(g, 1.62, 0.66, 0.014, mat.steelMid, 0, 0.15, zBack + 0.045);
    // Horizontal front tie-bars with cushioned insulator strips
    for (var r = 0; r < rowYs.length; r++) {
      addBox(g, 1.66, 0.032, 0.016, mat.steelDark, 0, rowYs[r], zBack + capLen + 0.014);
      addBox(g, 1.62, 0.024, 0.008, mat.insul, 0, rowYs[r], zBack + capLen + 0.004);
    }
    // Side mounting brackets connecting carrier plate to front tie-bars
    for (var sx = -1; sx <= 1; sx += 2) {
      addBox(g, 0.024, 0.66, 0.22, mat.steelMidDk, sx * 0.82, 0.15, zMid + 0.02);
      for (var by = -0.14; by <= 0.45; by += 0.29) {
        addBolt(g, 0.007, 0.030, false, mat.steelBright, sx * 0.835, by, zBack + capLen + 0.012, Math.PI * 0.5, 0, 0);
      }
    }

    // Populate 12 cylindrical film capacitors
    for (var ri = 0; ri < rowYs.length; ri++) {
      var cy = rowYs[ri];
      for (var ci = 0; ci < 6; ci++) {
        var cx = -0.65 + ci * 0.26;
        // Main aluminum/steel cylindrical can
        addCyl(g, capR, capR, capLen, 14, (ci % 2 === 0) ? mat.steelLt : mat.steelMid, cx, cy, zMid, Math.PI * 0.5, 0, 0);
        // Insulating dielectric sleeve band around middle of can
        addCyl(g, capR + 0.003, capR + 0.003, capLen * 0.48, 14, mat.insul, cx, cy, zMid, Math.PI * 0.5, 0, 0);
        // Front crimped end-bezel & overpressure safety vent dome
        addCyl(g, capR + 0.005, capR + 0.005, 0.016, 14, mat.steelBright, cx, cy, zBack + capLen - 0.008, Math.PI * 0.5, 0, 0);
        addCyl(g, capR * 0.55, capR * 0.62, 0.012, 12, mat.steelDark, cx, cy, zBack + capLen + 0.002, Math.PI * 0.5, 0, 0);
        // Rear insulating terminal deck + 2 copper stud terminals + hex nuts
        addCyl(g, capR * 0.92, capR * 0.92, 0.016, 14, mat.matteDark, cx, cy, zBack + 0.006, Math.PI * 0.5, 0, 0);
        for (var ts = -1; ts <= 1; ts += 2) {
          addCyl(g, 0.011, 0.011, 0.028, 8, mat.copper, cx + ts * 0.032, cy, zBack - 0.010, Math.PI * 0.5, 0, 0);
          addCyl(g, 0.018, 0.018, 0.010, 6, mat.steelBright, cx + ts * 0.032, cy, zBack - 0.014, Math.PI * 0.5, 0, 0);
        }
      }
    }

    parts.push({ id: 'cap', obj: g, ex: [0, 0.10, 1.42] });
  }

  // 7. PART 5: CONTROLLER PCB & DRIVER TRAY (id = 'controller')
  //    EMI mounting plate, hex standoffs, main DSP/FPGA PCB, ICs, connectors, fiber ports
  function buildControllerGroup() {
    var g = new THREE.Group();
    var yMid = 0.16;
    var zTray = 0.43;
    var zPcb = 0.485;

    // Hinged EMI steel mounting tray: x in [-0.72, 0.72], y in [-0.12, 0.44]
    addChamferBox(g, 1.44, 0.56, 0.014, 0.014, mat.steelMid, 0, yMid, zTray);
    // Folded stiffening flanges on top & bottom of tray
    addBox(g, 1.42, 0.018, 0.036, mat.steelDark, 0, yMid + 0.275, zTray + 0.018);
    addBox(g, 1.42, 0.018, 0.036, mat.steelDark, 0, yMid - 0.275, zTray + 0.018);
    // Left pivot hinge knuckles & right quick-release thumb latches
    addCyl(g, 0.012, 0.012, 0.14, 8, mat.steelBright, -0.73, yMid + 0.14, zTray);
    addCyl(g, 0.012, 0.012, 0.14, 8, mat.steelBright, -0.73, yMid - 0.14, zTray);
    addCyl(g, 0.016, 0.016, 0.028, 10, mat.steelBright, 0.70, yMid + 0.18, zTray + 0.022, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.016, 0.016, 0.028, 10, mat.steelBright, 0.70, yMid - 0.18, zTray + 0.022, Math.PI * 0.5, 0, 0);

    // 8 Hex brass/steel mounting standoffs + PCB retention screws
    var stXs = [-0.60, -0.20, 0.20, 0.60];
    var stYs = [-0.04, 0.36];
    for (var xi = 0; xi < stXs.length; xi++) {
      for (var yi = 0; yi < stYs.length; yi++) {
        addCyl(g, 0.012, 0.012, 0.044, 6, mat.insul, stXs[xi], stYs[yi], (zTray + zPcb) * 0.5, Math.PI * 0.5, 0, 0);
        addBolt(g, 0.006, 0.018, false, mat.steelBright, stXs[xi], stYs[yi], zPcb + 0.012, Math.PI * 0.5, 0, 0);
      }
    }

    // Main DSP/FPGA Control PCB substrate (dark matte + beige dielectric edge trim)
    addChamferBox(g, 1.32, 0.48, 0.012, 0.010, mat.matteDark, 0, yMid, zPcb);
    addMesh(g, makeHollowRectGeom(1.33, 0.49, 1.29, 0.45, 0.008, 0.010), mat.insul, 0, yMid, zPcb);

    // Copper PCB bus traces / ground plane shielding rails
    addBox(g, 1.18, 0.010, 0.004, mat.copper, 0, yMid + 0.18, zPcb + 0.008);
    addBox(g, 1.18, 0.010, 0.004, mat.copper, 0, yMid - 0.18, zPcb + 0.008);
    addBox(g, 0.010, 0.34, 0.004, mat.copper, -0.02, yMid, zPcb + 0.008);

    // Primary DSP Processor (left-center) with gull-wing lead frame & finned mini-heatsink
    var dspX = -0.34;
    var dspY = 0.20;
    addBox(g, 0.16, 0.16, 0.016, mat.steelDark, dspX, dspY, zPcb + 0.014);
    addBox(g, 0.18, 0.14, 0.006, mat.steelBright, dspX, dspY, zPcb + 0.009);
    addBox(g, 0.14, 0.18, 0.006, mat.steelBright, dspX, dspY, zPcb + 0.009);
    // Mini extruded IC heatsink on DSP
    addBox(g, 0.13, 0.13, 0.008, mat.steelLt, dspX, dspY, zPcb + 0.026);
    for (var hf = -2; hf <= 2; hf++) {
      addBox(g, 0.008, 0.125, 0.028, mat.steelLt, dspX + hf * 0.026, dspY, zPcb + 0.042);
    }

    // Secondary FPGA / Gate-Driver Controller IC (right-center)
    var fpgaX = 0.16;
    var fpgaY = 0.20;
    addBox(g, 0.14, 0.14, 0.016, mat.steelDark, fpgaX, fpgaY, zPcb + 0.014);
    addBox(g, 0.16, 0.12, 0.006, mat.steelBright, fpgaX, fpgaY, zPcb + 0.009);
    addBox(g, 0.12, 0.16, 0.006, mat.steelBright, fpgaX, fpgaY, zPcb + 0.009);
    addBox(g, 0.09, 0.09, 0.008, mat.steelBright, fpgaX, fpgaY, zPcb + 0.024);

    // 6 Isolated Gate-Driver Channel Transformers (right zone)
    for (var ti = 0; ti < 6; ti++) {
      var tx = 0.36 + (ti % 2) * 0.12;
      var ty = 0.04 + Math.floor(ti / 2) * 0.12;
      addBox(g, 0.072, 0.068, 0.042, mat.insul, tx, ty, zPcb + 0.027);
      addBox(g, 0.056, 0.036, 0.048, mat.copperCoil, tx, ty, zPcb + 0.028);
      addBox(g, 0.078, 0.020, 0.046, mat.steelDark, tx, ty, zPcb + 0.028);
    }

    // Array of small logic ICs, crystal oscillator & cylindrical electrolytic caps
    for (var si = 0; si < 4; si++) {
      addBox(g, 0.068, 0.042, 0.014, mat.matteDark, -0.52 + si * 0.11, 0.02, zPcb + 0.013);
      addBox(g, 0.076, 0.032, 0.005, mat.steelBright, -0.52 + si * 0.11, 0.02, zPcb + 0.009);
    }
    for (var ci = 0; ci < 6; ci++) {
      addCyl(g, 0.018, 0.018, 0.046, 10, mat.steelLt, -0.56 + ci * 0.062, 0.30, zPcb + 0.029, Math.PI * 0.5, 0, 0);
      addCyl(g, 0.016, 0.016, 0.006, 10, mat.steelDark, -0.56 + ci * 0.062, 0.30, zPcb + 0.052, Math.PI * 0.5, 0, 0);
    }

    // Top edge: 6 Fiber-optic IGBT trigger transceiver ports
    for (var fi = 0; fi < 6; fi++) {
      var fx = -0.38 + fi * 0.152;
      addBox(g, 0.054, 0.044, 0.046, mat.steelMidDk, fx, 0.36, zPcb + 0.029);
      addCyl(g, 0.014, 0.014, 0.026, 10, mat.steelBright, fx, 0.36, zPcb + 0.058, Math.PI * 0.5, 0, 0);
      addCyl(g, 0.008, 0.008, 0.030, 8, mat.matteDark, fx, 0.36, zPcb + 0.060, Math.PI * 0.5, 0, 0);
    }

    // Bottom edge: Pluggable terminal blocks + shielded RJ45 / RS485 / CAN communication ports
    for (var bi = 0; bi < 4; bi++) {
      var bx = -0.52 + bi * 0.18;
      addBox(g, 0.14, 0.048, 0.048, mat.insul, bx, -0.05, zPcb + 0.030);
      for (var sc = -2; sc <= 2; sc++) {
        addCyl(g, 0.006, 0.006, 0.010, 6, mat.steelBright, bx + sc * 0.024, -0.05, zPcb + 0.056, Math.PI * 0.5, 0, 0);
      }
    }
    // 3 Shielded metal RJ45 / Ethernet / CAN ports
    for (var ri = 0; ri < 3; ri++) {
      var rx = 0.22 + ri * 0.11;
      addBox(g, 0.068, 0.058, 0.054, mat.steelBright, rx, -0.05, zPcb + 0.033);
      addBox(g, 0.048, 0.036, 0.012, mat.matteDark, rx, -0.05, zPcb + 0.058);
    }
    // Shielded DB9 service port on right-bottom
    addBox(g, 0.11, 0.052, 0.046, mat.steelBright, 0.54, -0.05, zPcb + 0.029);
    addBox(g, 0.072, 0.032, 0.014, mat.matteDark, 0.54, -0.05, zPcb + 0.052);

    parts.push({ id: 'controller', obj: g, ex: [0, 0.14, 1.92] });
  }

  // 8. PART 6: THREE-PHASE FILTER INDUCTOR (id = 'filter')
  //    3-Limb laminated silicon-steel iron core + clamping channels + 3 wound copper coils
  function buildFilterCore() {
    var g = new THREE.Group();
    // Core centered at y = -0.96, z = -0.08, x in [-0.78, 0.78]
    var limbXs = [-0.50, 0.0, 0.50];
    var yMid = -0.96;
    var zCore = -0.08;
    var limbH = 0.44;
    var yokeH = 0.13;
    var yokeW = 1.24;

    // Laminated stepped packet thicknesses along Z
    var steps = [
      { z: 0.0, w: 0.16, d: 0.068, m: mat.steelMidDk },
      { z: 0.048, w: 0.135, d: 0.026, m: mat.steelMid },
      { z: -0.048, w: 0.135, d: 0.026, m: mat.steelMid },
      { z: 0.072, w: 0.105, d: 0.020, m: mat.steelDark },
      { z: -0.072, w: 0.105, d: 0.020, m: mat.steelDark }
    ];

    // 3 Vertical core limbs with distributed beige air-gap spacer shims
    for (var li = 0; li < limbXs.length; li++) {
      var lx = limbXs[li];
      for (var si = 0; si < steps.length; si++) {
        var st = steps[si];
        // Split each limb into 3 steel blocks separated by 2 air-gap spacers
        addBox(g, st.w, 0.135, st.d, st.m, lx, yMid + 0.15, zCore + st.z);
        addBox(g, st.w, 0.135, st.d, st.m, lx, yMid, zCore + st.z);
        addBox(g, st.w, 0.135, st.d, st.m, lx, yMid - 0.15, zCore + st.z);
      }
      // Beige epoxy-glass air-gap shims
      addBox(g, 0.164, 0.014, 0.164, mat.insul, lx, yMid + 0.075, zCore);
      addBox(g, 0.164, 0.014, 0.164, mat.insul, lx, yMid - 0.075, zCore);
    }

    // Upper & lower horizontal yokes
    for (var sy = -1; sy <= 1; sy += 2) {
      var yy = yMid + sy * (limbH * 0.5 + yokeH * 0.5);
      for (var yi = 0; yi < steps.length; yi++) {
        var yst = steps[yi];
        addBox(g, yokeW, yokeH * (yst.w / 0.16), yst.d, yst.m, 0, yy, zCore + yst.z);
      }

      // Heavy steel C-channel clamping beams on front & rear of each yoke
      for (var sz = -1; sz <= 1; sz += 2) {
        var cz = zCore + sz * 0.104;
        addBox(g, 1.48, 0.115, 0.016, mat.steelDark, 0, yy, cz);
        addBox(g, 1.48, 0.018, 0.054, mat.steelDark, 0, yy + 0.052, cz + sz * 0.022);
        addBox(g, 1.48, 0.018, 0.054, mat.steelDark, 0, yy - 0.052, cz + sz * 0.022);
        // Gusset ribs on clamp beams
        for (var rx = -0.68; rx <= 0.69; rx += 0.34) {
          addBox(g, 0.014, 0.09, 0.044, mat.steelMid, rx, yy, cz + sz * 0.020);
        }
      }

      // Insulated clamping through-bolts tying front & rear yoke beams
      var boltXs = [-0.68, -0.25, 0.25, 0.68];
      for (var bi = 0; bi < boltXs.length; bi++) {
        addCyl(g, 0.013, 0.013, 0.22, 8, mat.insul, boltXs[bi], yy, zCore, Math.PI * 0.5, 0, 0);
        addBolt(g, 0.009, 0.26, true, mat.steelBright, boltXs[bi], yy, zCore, Math.PI * 0.5, 0, 0);
      }
    }

    // 4 Heavy mounting foot brackets resting on cabinet filter rails (y = -1.37)
    var footXs = [-0.64, -0.22, 0.22, 0.64];
    for (var fi = 0; fi < footXs.length; fi++) {
      var fx = footXs[fi];
      addChamferBox(g, 0.14, 0.022, 0.42, 0.012, mat.steelMid, fx, -1.36, zCore);
      addBox(g, 0.018, 0.055, 0.34, mat.steelDark, fx - 0.048, -1.325, zCore);
      addBox(g, 0.018, 0.055, 0.34, mat.steelDark, fx + 0.048, -1.325, zCore);
      addBolt(g, 0.008, 0.032, false, mat.steelBright, fx, -1.348, zCore + 0.16);
      addBolt(g, 0.008, 0.032, false, mat.steelBright, fx, -1.348, zCore - 0.16);
    }

    // 2 Lifting lugs on top yoke clamp
    for (var lx2 = -0.58; lx2 <= 0.59; lx2 += 1.16) {
      addMesh(g, new THREE.TorusGeometry(0.028, 0.008, 8, 12), mat.steelBright, lx2, -0.57, zCore);
      addBox(g, 0.056, 0.028, 0.024, mat.steelDark, lx2, -0.60, zCore);
    }

    parts.push({ id: 'filter', obj: g, ex: [0, -0.42, 0.32] });
  }

  function buildFilterCoils() {
    var g = new THREE.Group();
    var limbXs = [-0.50, 0.0, 0.50];
    var yMid = -0.96;
    var zCore = -0.08;

    // Reusable hollow-rectangular geometries (inner window 0.185 x 0.185 cleanly clears 0.165 core!)
    var bobFlangeGeom = makeHollowRectGeom(0.36, 0.36, 0.184, 0.184, 0.016, 0.018);
    bobFlangeGeom.rotateX(Math.PI * 0.5);
    var coilTurnGeom = makeHollowRectGeom(0.335, 0.335, 0.200, 0.200, 0.042, 0.024);
    coilTurnGeom.rotateX(Math.PI * 0.5);
    var coilSpacerGeom = makeHollowRectGeom(0.342, 0.342, 0.194, 0.194, 0.010, 0.022);
    coilSpacerGeom.rotateX(Math.PI * 0.5);

    for (var i = 0; i < limbXs.length; i++) {
      var lx = limbXs[i];
      // Top & bottom beige insulating bobbin end-collars
      addMesh(g, bobFlangeGeom, mat.insul, lx, yMid + 0.195, zCore);
      addMesh(g, bobFlangeGeom, mat.insul, lx, yMid - 0.195, zCore);

      // 6 Stacked heavy copper winding pancake turns with insulating spacers
      for (var t = 0; t < 6; t++) {
        var ty = yMid - 0.150 + t * 0.060;
        addMesh(g, coilTurnGeom, (t % 2 === 0) ? mat.copper : mat.copperCoil, lx, ty, zCore);
        if (t < 5) {
          addMesh(g, coilSpacerGeom, mat.insul, lx, ty + 0.030, zCore);
        }
      }

      // Vertical insulating cooling-duct corner combs along coil exterior
      for (var sx = -1; sx <= 1; sx += 2) {
        addBox(g, 0.014, 0.38, 0.018, mat.insulGlaze, lx + sx * 0.172, yMid, zCore + 0.12);
        addBox(g, 0.014, 0.38, 0.018, mat.insulGlaze, lx + sx * 0.172, yMid, zCore - 0.12);
      }

      // Heavy copper input & output terminal busbar flags extending forward (+Z)
      // Upper terminal flag (AC inverter side)
      addBox(g, 0.056, 0.016, 0.20, mat.copper, lx - 0.068, yMid + 0.145, zCore + 0.24);
      addChamferBox(g, 0.064, 0.084, 0.014, 0.008, mat.copper, lx - 0.068, yMid + 0.180, zCore + 0.34);
      addBolt(g, 0.008, 0.028, true, mat.steelBright, lx - 0.068, yMid + 0.188, zCore + 0.34, Math.PI * 0.5, 0, 0);

      // Lower terminal flag (AC grid side)
      addBox(g, 0.056, 0.016, 0.20, mat.copper, lx + 0.068, yMid - 0.145, zCore + 0.24);
      addChamferBox(g, 0.064, 0.084, 0.014, 0.008, mat.copper, lx + 0.068, yMid - 0.110, zCore + 0.34);
      addBolt(g, 0.008, 0.028, true, mat.steelBright, lx + 0.068, yMid - 0.102, zCore + 0.34, Math.PI * 0.5, 0, 0);

      // Ribbed insulating standoff supporting the front copper terminal flags
      addCyl(g, 0.018, 0.022, 0.068, 10, mat.insul, lx + 0.068, yMid - 0.186, zCore + 0.31);
    }

    // Front horizontal insulated terminal support bar connecting the 3 phase standoffs
    addBox(g, 1.32, 0.024, 0.044, mat.steelDark, 0, yMid - 0.23, zCore + 0.31);
    for (var bx = -0.60; bx <= 0.61; bx += 1.20) {
      addBolt(g, 0.007, 0.028, false, mat.steelBright, bx, yMid - 0.215, zCore + 0.31);
    }

    parts.push({ id: 'filter', obj: g, ex: [0, -0.42, 1.08] });
  }

  // 9. PART 7: AC CIRCUIT BREAKER & CONTACTORS (id = 'breaker')
  //    Left: ACB Frame Circuit Breaker (with the ONLY vermilion accent in the file!)
  //    Right: 3-Pole AC Contactor + Pre-charge Contactor & Ceramic Resistor
  function buildFrameBreaker() {
    var g = new THREE.Group();
    // Mounted on cabinet upper shelf (y >= 0.68): x in [-0.82, 0.08], y in [0.68, 1.42], z in [-0.42, 0.46]
    var cx = -0.38;
    var yBase = 0.68;

    // Draw-out cassette steel cradle (base + left/right guide walls)
    addBox(g, 0.86, 0.024, 0.72, mat.steelDark, cx, yBase + 0.012, 0.02);
    for (var sx = -1; sx <= 1; sx += 2) {
      addBox(g, 0.024, 0.60, 0.68, mat.steelMidDk, cx + sx * 0.42, yBase + 0.32, 0.02);
      // Draw-out slide rail ribs
      addBox(g, 0.016, 0.032, 0.66, mat.steelBright, cx + sx * 0.436, yBase + 0.18, 0.02);
      addBox(g, 0.016, 0.032, 0.66, mat.steelBright, cx + sx * 0.436, yBase + 0.46, 0.02);
      // Mounting bolts to cabinet shelf
      addBolt(g, 0.008, 0.028, false, mat.steelBright, cx + sx * 0.36, yBase + 0.026, 0.32);
      addBolt(g, 0.008, 0.028, false, mat.steelBright, cx + sx * 0.36, yBase + 0.026, -0.28);
    }

    // Main molded ACB breaker housing
    addChamferBox(g, 0.78, 0.54, 0.60, 0.016, mat.matteMid, cx, yBase + 0.305, 0.06);

    // 3 Top Arc-Chute Exhaust Chambers (A, B, C phases) with de-ion steel splitter plates
    var phaseXs = [cx - 0.24, cx, cx + 0.24];
    for (var pi = 0; pi < phaseXs.length; pi++) {
      var px = phaseXs[pi];
      addChamferBox(g, 0.19, 0.14, 0.42, 0.010, mat.steelDark, px, yBase + 0.64, -0.02);
      // De-ion arc splitter louver plates on top of each chute
      for (var sl = -2; sl <= 2; sl++) {
        addBox(g, 0.15, 0.016, 0.014, mat.steelBright, px, yBase + 0.715, -0.02 + sl * 0.065);
      }
      // Phase barrier walls (beige insulation)
      if (pi < 2) {
        addBox(g, 0.014, 0.20, 0.46, mat.insul, px + 0.12, yBase + 0.64, -0.02);
      }

      // Heavy rear copper main busbar stabs (Upper Line + Lower Load per phase)
      for (var sy = 0; sy < 2; sy++) {
        var by = yBase + 0.18 + sy * 0.26;
        addBox(g, 0.088, 0.024, 0.18, mat.copper, px, by, -0.34);
        addBox(g, 0.088, 0.024, 0.18, mat.copper, px, by + 0.036, -0.34);
        addBolt(g, 0.008, 0.072, true, mat.steelBright, px, by + 0.018, -0.40);
      }
    }

    // Front operating escutcheon faceplate (z = 0.36 .. 0.42)
    addChamferBox(g, 0.74, 0.48, 0.044, 0.014, mat.steelMid, cx, yBase + 0.31, 0.375);
    addChamferBox(g, 0.66, 0.40, 0.018, 0.010, mat.steelDark, cx, yBase + 0.31, 0.402);

    // Electronic Microprocessor Trip Unit (left section of escutcheon)
    addBox(g, 0.22, 0.28, 0.022, mat.matteDark, cx - 0.19, yBase + 0.33, 0.416);
    addBox(g, 0.16, 0.08, 0.010, mat.steelLt, cx - 0.19, yBase + 0.40, 0.426);
    // 4 Rotary trip-setting dials
    for (var di = 0; di < 4; di++) {
      var dx = cx - 0.25 + (di % 2) * 0.075;
      var dy = yBase + 0.24 + Math.floor(di / 2) * 0.068;
      addCyl(g, 0.018, 0.018, 0.014, 10, mat.steelBright, dx, dy, 0.430, Math.PI * 0.5, 0, 0);
      addBox(g, 0.022, 0.005, 0.008, mat.steelDark, dx, dy, 0.438);
    }

    // Spring-Charge Manual Pumping Lever (right section of escutcheon)
    addBox(g, 0.054, 0.24, 0.028, mat.steelMidDk, cx + 0.22, yBase + 0.28, 0.424);
    addCyl(g, 0.016, 0.016, 0.09, 10, mat.steelBright, cx + 0.22, yBase + 0.18, 0.448, 0, 0, Math.PI * 0.5);
    // Mechanical ON/OFF & Spring-Charged status windows
    addBox(g, 0.10, 0.044, 0.012, mat.insulGlaze, cx + 0.04, yBase + 0.42, 0.416);
    addBox(g, 0.10, 0.044, 0.012, mat.steelLt, cx + 0.04, yBase + 0.35, 0.416);

    // Push-to-Close button (gray) + Push-to-Trip / Emergency Stop button (ONLY VERMILION ACCENT!)
    // Close button (metallic gray)
    addCyl(g, 0.026, 0.028, 0.016, 12, mat.steelBright, cx + 0.01, yBase + 0.24, 0.418, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.020, 0.020, 0.022, 12, mat.steelMid, cx + 0.01, yBase + 0.24, 0.428, Math.PI * 0.5, 0, 0);

    // Emergency Stop / Manual Trip Mushroom Button — THE SINGLE VERMILION ACCENT
    addCyl(g, 0.036, 0.040, 0.016, 14, mat.insul, cx + 0.11, yBase + 0.24, 0.418, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.014, 0.014, 0.022, 10, mat.steelBright, cx + 0.11, yBase + 0.24, 0.432, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.032, 0.026, 0.024, 14, mat.vermilion, cx + 0.11, yBase + 0.24, 0.450, Math.PI * 0.5, 0, 0);

    // Racking screw socket at lower center
    addCyl(g, 0.022, 0.022, 0.016, 10, mat.steelBright, cx, yBase + 0.12, 0.416, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.011, 0.011, 0.020, 6, mat.steelDark, cx, yBase + 0.12, 0.418, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'breaker', obj: g, ex: [-0.52, 0.52, 0.72] });
  }

  function buildContactorAssembly() {
    var g = new THREE.Group();
    // Mounted on right half of upper shelf (y >= 0.68): x in [0.18, 0.88], y in [0.68, 1.34], z in [-0.32, 0.42]
    var cx = 0.52;
    var yBase = 0.68;

    // Steel mounting baseplate & rear DIN rail riser
    addChamferBox(g, 0.68, 0.022, 0.64, 0.014, mat.steelMid, cx, yBase + 0.011, 0.04);
    for (var bx = -0.28; bx <= 0.29; bx += 0.56) {
      addBolt(g, 0.008, 0.026, false, mat.steelBright, cx + bx, yBase + 0.024, 0.30);
      addBolt(g, 0.008, 0.026, false, mat.steelBright, cx + bx, yBase + 0.024, -0.22);
    }

    // 1) Main 3-Pole Heavy AC Contactor (x in [0.22, 0.64], z in [-0.10, 0.38])
    var mcX = 0.42;
    var mcZ = 0.12;
    // Electromagnet coil base housing (copper coil visible through side vents)
    addChamferBox(g, 0.38, 0.22, 0.28, 0.012, mat.steelDark, mcX, yBase + 0.13, mcZ);
    addBox(g, 0.39, 0.08, 0.16, mat.copperCoil, mcX, yBase + 0.13, mcZ);
    // Upper 3-pole switching chamber & arc-quenching cover
    addChamferBox(g, 0.36, 0.28, 0.32, 0.012, mat.matteMid, mcX, yBase + 0.37, mcZ + 0.04);
    addBox(g, 0.32, 0.18, 0.05, mat.steelMid, mcX, yBase + 0.37, mcZ + 0.21);
    // Phase insulating barriers & 3 pairs of heavy copper line/load busbar terminals
    var poleXs = [mcX - 0.12, mcX, mcX + 0.12];
    for (var pi = 0; pi < poleXs.length; pi++) {
      var px = poleXs[pi];
      // Top copper terminal flag
      addBox(g, 0.058, 0.016, 0.15, mat.copper, px, yBase + 0.525, mcZ - 0.04);
      addBolt(g, 0.008, 0.032, true, mat.steelBright, px, yBase + 0.528, mcZ - 0.09);
      // Front-lower copper terminal flag
      addBox(g, 0.058, 0.016, 0.16, mat.copper, px, yBase + 0.245, mcZ + 0.22);
      addBolt(g, 0.008, 0.032, true, mat.steelBright, px, yBase + 0.248, mcZ + 0.27);
      // Arc-chute vent slots on front cover
      addBox(g, 0.068, 0.018, 0.012, mat.steelDark, px, yBase + 0.42, mcZ + 0.24);
      addBox(g, 0.068, 0.018, 0.012, mat.steelDark, px, yBase + 0.37, mcZ + 0.24);
      if (pi < 2) {
        addBox(g, 0.012, 0.30, 0.36, mat.insul, px + 0.06, yBase + 0.38, mcZ + 0.06);
      }
    }
    // Side snap-on auxiliary contact block
    addBox(g, 0.056, 0.18, 0.16, mat.steelLt, mcX - 0.215, yBase + 0.34, mcZ + 0.08);
    for (var ay = -1; ay <= 1; ay += 2) {
      addCyl(g, 0.006, 0.006, 0.014, 6, mat.steelBright, mcX - 0.215, yBase + 0.34 + ay * 0.055, mcZ + 0.165, Math.PI * 0.5, 0, 0);
    }

    // 2) Pre-charge Contactor + Tubular Ceramic Pre-charge Resistors (right side, x ~ 0.74)
    var pcX = 0.74;
    addChamferBox(g, 0.16, 0.24, 0.18, 0.010, mat.steelMidDk, pcX, yBase + 0.14, 0.22);
    for (var pk = -1; pk <= 1; pk++) {
      addBox(g, 0.026, 0.012, 0.056, mat.copper, pcX + pk * 0.045, yBase + 0.27, 0.22);
      addBolt(g, 0.005, 0.018, false, mat.steelBright, pcX + pk * 0.045, yBase + 0.276, 0.23);
    }
    // 2 Wire-wound tubular ceramic pre-charge resistors mounted vertically on rear brackets
    for (var rz = -0.18; rz <= -0.02; rz += 0.14) {
      addCyl(g, 0.036, 0.036, 0.38, 12, mat.insulGlaze, pcX, yBase + 0.26, rz);
      // Copper/steel end clamping bands + terminals
      addCyl(g, 0.040, 0.040, 0.026, 12, mat.copper, pcX, yBase + 0.42, rz);
      addCyl(g, 0.040, 0.040, 0.026, 12, mat.copper, pcX, yBase + 0.10, rz);
      addBox(g, 0.08, 0.018, 0.024, mat.steelDark, pcX, yBase + 0.05, rz);
    }
    // Curved copper jumper cable connecting main contactor to pre-charge resistor
    addTubeBus(g, [
      new THREE.Vector3(mcX + 0.12, yBase + 0.525, mcZ - 0.08),
      new THREE.Vector3(mcX + 0.22, yBase + 0.54, -0.06),
      new THREE.Vector3(pcX, yBase + 0.48, -0.04),
      new THREE.Vector3(pcX, yBase + 0.42, -0.04)
    ], 0.010, 14, mat.copper);

    parts.push({ id: 'breaker', obj: g, ex: [0.52, 0.52, 0.72] });
  }

  // 10. ASSEMBLE ALL PARTS
  buildCabinetBaseAndFrame();
  buildCabinetRoof();
  buildCabinetSidePanels();
  buildCabinetRearPanel();
  buildCabinetFrontDoors();
  buildHeatsinkAssembly();
  buildFanTrayAssembly();
  buildIgbtGroup();
  buildLaminatedBusbar();
  buildCapacitorBank();
  buildControllerGroup();
  buildFilterCore();
  buildFilterCoils();
  buildFrameBreaker();
  buildContactorAssembly();

  return parts;
};
