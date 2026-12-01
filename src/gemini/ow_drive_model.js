window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.ow_drive = function (THREE) {
  var parts = [];
  var PI = Math.PI;
  var DEG = PI / 180;

  // Materials: metallic grays, copper, beige coating/insulation, single vermilion accent
  var mat = {
    castDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.62, roughness: 0.48 }),
    elastomer: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.18, roughness: 0.68 }),
    castBody: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.72, roughness: 0.42 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.80, roughness: 0.32 }),
    steelMid: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.80, roughness: 0.30 }),
    steelGear: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.84, roughness: 0.25 }),
    steelBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.86, roughness: 0.24 }),
    beige: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.16, roughness: 0.56 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.25, roughness: 0.42 })
  };

  // Shared kinematic & structural constants (X = drivetrain axis, Y = up, +Z = front)
  var CUT_PHI_START = 10 * DEG;
  var CUT_PHI_LEN = 230 * DEG;
  var R_SUN_ROOT = 0.180;
  var R_SUN_TIP = 0.248;
  var R_PLANET_ROOT = 0.180;
  var R_PLANET_TIP = 0.248;
  var R_ORBIT = 0.432;
  var R_RING_TIP = 0.618;
  var R_RING_ROOT = 0.684;
  var R_RING_OUT = 0.772;
  var PLANET_ANGLES = [45 * DEG, 135 * DEG, 225 * DEG, 315 * DEG];
  var BRIDGE_ANGLES = [0, 90 * DEG, 180 * DEG, 270 * DEG];

  // Geometry & hardware helpers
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

  function addCylX(parent, rTop, rBot, h, segs, material, x, y, z) {
    return addCyl(parent, rTop, rBot, h, segs, material, x, y, z, 0, 0, -PI * 0.5);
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
      bevelThickness: bevel ? (bevelSize || 0.004) : 0,
      bevelSize: bevel ? (bevelSize || 0.004) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 8
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function addChamferBox(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.42, hh * 0.42);
    var s = makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return addMesh(parent, makeExtrude(s, d, false, 0, 4), material, x, y, z, rx, ry, rz);
  }

  // Revolve closed [r, x] profile around X axis; adds section caps when phiLen < 2*PI
  function addLatheX(parent, pairs, segs, material, phiStart, phiLen, capMat) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) {
      pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
    }
    var full = (phiLen === undefined || phiLen >= PI * 1.999);
    var pStart = full ? 0 : phiStart;
    var pLen = full ? PI * 2 : phiLen;
    var g = new THREE.LatheGeometry(pts, segs, pStart, pLen);
    g.rotateZ(-PI * 0.5);
    var mesh = addMesh(parent, g, material, 0, 0, 0);

    if (!full && capMat) {
      var sh = new THREE.Shape();
      sh.moveTo(pairs[0][1], pairs[0][0]);
      for (var k = 1; k < pairs.length; k++) sh.lineTo(pairs[k][1], pairs[k][0]);
      sh.closePath();
      var capGeom = makeExtrude(sh, 0.004, false, 0, 4);
      addMesh(parent, capGeom, capMat, 0, 0, 0, pStart + PI * 0.5, 0, 0);
      addMesh(parent, capGeom, capMat, 0, 0, 0, pStart + pLen + PI * 0.5, 0, 0);
    }
    return mesh;
  }

  // Hex bolt + washer + optional nut oriented along +Y
  function addBolt(parent, r, len, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mb = material || mat.steelBright;
    var hh = r * 1.35;
    var hr = r * 1.90;
    var wr = r * 2.25;
    var wh = r * 0.36;
    addCyl(g, r, r, len, 8, mb, 0, 0, 0);
    addCyl(g, hr, hr, hh, 6, mb, 0, len * 0.5 + hh * 0.5, 0);
    addCyl(g, wr, wr, wh, 8, mat.steelGear, 0, len * 0.5 - wh * 0.5, 0);
    if (withNut) {
      addCyl(g, wr, wr, wh, 8, mat.steelGear, 0, -len * 0.5 + wh * 0.5, 0);
      addCyl(g, hr, hr, hh * 1.05, 6, mb, 0, -len * 0.5 - hh * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  // Ring of axial hex bolts around X axis (supports partial arc via phiStart/phiLen)
  function addBoltRingX(parent, count, radius, xPos, rBolt, len, withNut, material, phiStart, phiLen) {
    var full = (phiLen === undefined || phiLen >= PI * 1.999);
    var p0 = full ? 0 : phiStart;
    var span = full ? PI * 2 : phiLen;
    for (var i = 0; i < count; i++) {
      var frac = full ? (i / count) : ((i + 0.5) / count);
      var phi = p0 + frac * span;
      var y = -radius * Math.sin(phi);
      var z = radius * Math.cos(phi);
      addBolt(parent, rBolt, len, withNut, material, xPos, y, z, 0, 0, -PI * 0.5);
    }
  }

  // 6-point involute-tapered gear tooth extruded along X; radial direction is +Y
  function makeToothGeom(rBase, rTip, wBase, wMid, wTip, widthX) {
    var rMid = rBase + (rTip - rBase) * 0.58;
    var s = makePolyShape([
      [-wBase * 0.5, rBase],
      [-wMid * 0.5, rMid],
      [-wTip * 0.5, rTip],
      [wTip * 0.5, rTip],
      [wMid * 0.5, rMid],
      [wBase * 0.5, rBase]
    ]);
    var g = makeExtrude(s, widthX, false, 0, 2);
    g.rotateY(PI * 0.5);
    return g;
  }

  // Place N identical teeth around X axis at angles offset + k * 2*PI / count
  function addGearTeethRing(parent, geom, material, count, xCenter, angleOffset) {
    var step = (PI * 2) / count;
    var off = angleOffset || 0;
    for (var i = 0; i < count; i++) {
      addMesh(parent, geom, material, xCenter, 0, 0, off + i * step, 0, 0);
    }
  }

  // Annular cheek plate with central bore & 4 planet pin holes perpendicular to X axis
  function makeCarrierPlateGeom(rOut, rIn, pinR, depth, scallopDepth) {
    var s = new THREE.Shape();
    var segs = 48;
    for (var i = 0; i <= segs; i++) {
      var a = (i / segs) * PI * 2;
      var sc = scallopDepth ? (scallopDepth * 0.5 * (1 - Math.cos(4 * a))) : 0;
      var rr = rOut - sc;
      var px = -rr * Math.sin(a);
      var py = rr * Math.cos(a);
      if (i === 0) s.moveTo(px, py);
      else s.lineTo(px, py);
    }
    s.closePath();

    var hCenter = new THREE.Path();
    hCenter.absarc(0, 0, rIn, 0, PI * 2, true);
    s.holes.push(hCenter);

    for (var p = 0; p < PLANET_ANGLES.length; p++) {
      var ang = PLANET_ANGLES[p];
      var hx = -R_ORBIT * Math.sin(ang);
      var hy = R_ORBIT * Math.cos(ang);
      var hp = new THREE.Path();
      hp.absarc(hx, hy, pinR, 0, PI * 2, true);
      s.holes.push(hp);
    }

    var g = makeExtrude(s, depth, true, 0.004, 12);
    g.rotateY(PI * 0.5);
    return g;
  }

  // Hydraulic pipe along CatmullRomCurve3 with end union fittings & mid clamps
  function addPipeRun(parent, pts, radius, tubSegs, pipeMat, unionMat, clampIndices) {
    var vecs = [];
    for (var i = 0; i < pts.length; i++) {
      vecs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.25);
    addMesh(parent, new THREE.TubeGeometry(curve, tubSegs || 20, radius, 8, false), pipeMat, 0, 0, 0);

    var up = new THREE.Vector3(0, 1, 0);
    var tang = new THREE.Vector3();
    var q = new THREE.Quaternion();
    var endTs = [0.02, 0.98];
    for (var e = 0; e < endTs.length; e++) {
      var pt = curve.getPoint(endTs[e]);
      curve.getTangent(endTs[e], tang);
      q.setFromUnitVectors(up, tang);
      var nut = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.85, radius * 1.85, radius * 1.9, 6), unionMat || mat.copper);
      nut.position.copy(pt);
      nut.quaternion.copy(q);
      parent.add(nut);
      var collar = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.55, radius * 1.55, radius * 2.8, 8), mat.steelBright);
      collar.position.copy(pt);
      collar.quaternion.copy(q);
      parent.add(collar);
    }

    if (clampIndices) {
      for (var c = 0; c < clampIndices.length; c++) {
        var cp = curve.getPoint(clampIndices[c]);
        curve.getTangent(clampIndices[c], tang);
        q.setFromUnitVectors(up, tang);
        var cl = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.6, radius * 1.6, radius * 1.5, 8), mat.castDark);
        cl.position.copy(cp);
        cl.quaternion.copy(q);
        parent.add(cl);
      }
    }
  }

  // =========================================================================
  // 1. MAIN BEARING (id = 'mainbearing'): Double-row tapered roller, O-type
  // =========================================================================
  function buildMainBearing() {
    var xMid = -1.16;
    var rowOffset = 0.155;
    var rMean = 0.516;
    var tilt = 13.5 * DEG;
    var nRollers = 16;

    // 1a) Inner ring + rotor mounting hub flange + hollow shaft bore
    var gInner = new THREE.Group();
    var innerProfile = [
      [0.300, -1.620], [0.340, -1.620], [0.340, -1.640], [0.440, -1.640],
      [0.440, -1.620], [0.710, -1.620], [0.720, -1.610], [0.720, -1.510],
      [0.710, -1.500], [0.510, -1.500], [0.495, -1.485], [0.495, -1.455],
      [0.456, -1.455], [0.456, -1.425], [0.436, -1.410], [0.466, -1.220],
      [0.494, -1.200], [0.494, -1.120], [0.466, -1.100], [0.436, -0.910],
      [0.456, -0.895], [0.456, -0.865], [0.488, -0.865], [0.488, -0.822],
      [0.478, -0.816], [0.310, -0.816], [0.300, -0.826], [0.300, -1.620]
    ];
    addLatheX(gInner, innerProfile, 24, mat.steelGear);

    // Rotor hub mounting studs & shoulder washers on front flange
    addBoltRingX(gInner, 16, 0.635, -1.56, 0.015, 0.145, true, mat.steelBright);
    // Inner bore stiffening shoulder collar & rear drive coupling dowels
    addLatheX(gInner, [
      [0.275, -1.59], [0.302, -1.59], [0.302, -1.51], [0.275, -1.51], [0.275, -1.59]
    ], 18, mat.steelMid);
    for (var sp = 0; sp < 12; sp++) {
      var aSp = (sp / 12) * PI * 2;
      var sy = 0.40 * Math.cos(aSp);
      var sz = 0.40 * Math.sin(aSp);
      addCylX(gInner, 0.014, 0.014, 0.022, 8, mat.steelBright, -0.810, sy, sz);
      // Central guide-rib radial lubrication feed ports
      if (sp % 2 === 0) {
        var arm = new THREE.Group();
        arm.position.set(xMid, 0, 0);
        arm.rotation.x = aSp;
        addCyl(arm, 0.010, 0.010, 0.016, 8, mat.copper, 0, 0.492, 0);
        gInner.add(arm);
      }
    }
    // Thin beige anti-fretting coating shim on rotor flange face
    addLatheX(gInner, [
      [0.460, -1.624], [0.580, -1.624], [0.580, -1.619], [0.460, -1.619], [0.460, -1.624]
    ], 24, mat.beige);
    parts.push({ id: 'mainbearing', obj: gInner, ex: [-1.22, 0, 0] });

    // 1b & 1c) Two rows of 16 tapered rollers with machined window cages
    var rowConfigs = [
      { dir: -1, xC: xMid - rowOffset, ex: [-0.96, 0, 0] },
      { dir: 1, xC: xMid + rowOffset, ex: [-0.68, 0, 0] }
    ];
    for (var rc = 0; rc < rowConfigs.length; rc++) {
      var cfg = rowConfigs[rc];
      var gRow = new THREE.Group();
      var rSmall = 0.0548;
      var rLarge = 0.0692;
      var lenR = 0.184;
      var rollerGeom = (cfg.dir < 0)
        ? new THREE.CylinderGeometry(rLarge, rSmall, lenR, 10)
        : new THREE.CylinderGeometry(rSmall, rLarge, lenR, 10);
      var rollerRz = (cfg.dir < 0) ? (-PI * 0.5 + tilt) : (-PI * 0.5 - tilt);
      var barRz = (cfg.dir < 0) ? tilt : -tilt;

      // Cage annular end rings (outer small-end ring & inner large-end ring)
      var xOuterEnd = cfg.xC + cfg.dir * 0.098;
      var xInnerEnd = cfg.xC - cfg.dir * 0.098;
      var xO0 = Math.min(xOuterEnd, xOuterEnd + cfg.dir * 0.018);
      var xO1 = Math.max(xOuterEnd, xOuterEnd + cfg.dir * 0.018);
      var xI0 = Math.min(xInnerEnd, xInnerEnd - cfg.dir * 0.018);
      var xI1 = Math.max(xInnerEnd, xInnerEnd - cfg.dir * 0.018);
      addLatheX(gRow, [
        [0.474, xO0], [0.514, xO0], [0.514, xO1], [0.474, xO1], [0.474, xO0]
      ], 24, mat.steelMid);
      addLatheX(gRow, [
        [0.516, xI0], [0.558, xI0], [0.558, xI1], [0.516, xI1], [0.516, xI0]
      ], 24, mat.steelMid);
      // Thin beige low-friction coating band on outer cage guide ring
      addLatheX(gRow, [
        [0.514, xO0 + 0.003], [0.519, xO0 + 0.003], [0.519, xO1 - 0.003], [0.514, xO1 - 0.003], [0.514, xO0 + 0.003]
      ], 24, mat.beige);

      var barGeom = new THREE.BoxGeometry(0.194, 0.020, 0.022);
      var pinGeom = new THREE.CylinderGeometry(0.007, 0.007, 0.026, 6);
      pinGeom.rotateZ(-PI * 0.5);

      for (var i = 0; i < nRollers; i++) {
        var ang = (i / nRollers) * PI * 2;
        var armR = new THREE.Group();
        armR.position.set(cfg.xC, 0, 0);
        armR.rotation.x = ang;
        addMesh(armR, rollerGeom, mat.steelBright, 0, rMean, 0, 0, 0, rollerRz);
        gRow.add(armR);

        // Cage pocket bridge bar & tie rivet midway between adjacent rollers
        var armB = new THREE.Group();
        armB.position.set(cfg.xC, 0, 0);
        armB.rotation.x = ang + PI / nRollers;
        addMesh(armB, barGeom, mat.steelDark, 0, rMean, 0, 0, 0, barRz);
        addMesh(armB, pinGeom, mat.steelBright, cfg.dir * 0.106, 0.494, 0);
        gRow.add(armB);
      }
      parts.push({ id: 'mainbearing', obj: gRow, ex: cfg.ex });
    }

    // 1d) Cutaway outer ring housing + flange + labyrinth seals + grease ports
    var gOuter = new THREE.Group();
    var outerProfile = [
      [0.553, -1.480], [0.735, -1.480], [0.750, -1.465], [0.750, -1.230],
      [0.772, -1.215], [0.772, -1.105], [0.750, -1.090], [0.750, -0.905],
      [0.855, -0.905], [0.865, -0.895], [0.865, -0.822], [0.855, -0.816],
      [0.553, -0.816], [0.553, -0.910], [0.610, -1.100], [0.634, -1.115],
      [0.634, -1.205], [0.610, -1.220], [0.553, -1.410], [0.553, -1.480]
    ];
    addLatheX(gOuter, outerProfile, 20, mat.steelDark, CUT_PHI_START, CUT_PHI_LEN, mat.steelBright);

    // Front & rear labyrinth seal carriers + beige PTFE lip rings
    var sealXs = [-1.478, -0.822];
    for (var si = 0; si < sealXs.length; si++) {
      var sx = sealXs[si];
      var sDir = si === 0 ? -1 : 1;
      var s0 = Math.min(sx, sx + sDir * 0.024);
      var s1 = Math.max(sx, sx + sDir * 0.024);
      addLatheX(gOuter, [
        [0.498, s0], [0.578, s0], [0.578, s1], [0.498, s1], [0.498, s0]
      ], 18, mat.steelMid, CUT_PHI_START, CUT_PHI_LEN, mat.steelBright);
      addLatheX(gOuter, [
        [0.494, s0 + 0.005], [0.506, s0 + 0.005], [0.506, s1 - 0.005], [0.494, s1 - 0.005], [0.494, s0 + 0.005]
      ], 18, mat.beige, CUT_PHI_START, CUT_PHI_LEN);
    }

    // Rear flange mounting bolts along intact arc
    addBoltRingX(gOuter, 12, 0.810, -0.862, 0.014, 0.105, true, mat.steelBright, CUT_PHI_START + 8 * DEG, CUT_PHI_LEN - 16 * DEG);
    // Front seal retainer cap bolts
    addBoltRingX(gOuter, 10, 0.650, -1.486, 0.009, 0.036, false, mat.steelBright, CUT_PHI_START + 10 * DEG, CUT_PHI_LEN - 20 * DEG);

    // 4 external brass/copper grease feed nipples & longitudinal ribs on outer ring
    var greasePhis = [40 * DEG, 100 * DEG, 160 * DEG, 215 * DEG];
    for (var gi = 0; gi < greasePhis.length; gi++) {
      var gp = greasePhis[gi];
      var armG = new THREE.Group();
      armG.position.set(xMid, 0, 0);
      armG.rotation.x = gp + PI * 0.5;
      addCyl(armG, 0.022, 0.026, 0.032, 8, mat.steelMid, 0, 0.785, 0);
      addCyl(armG, 0.014, 0.014, 0.024, 6, mat.copper, 0, 0.810, 0);
      addCyl(armG, 0.008, 0.011, 0.016, 8, mat.copper, 0, 0.828, 0);
      gOuter.add(armG);
    }
    var ribPhisMB = [26 * DEG, 70 * DEG, 130 * DEG, 188 * DEG, 226 * DEG];
    for (var rm = 0; rm < ribPhisMB.length; rm++) {
      var armRM = new THREE.Group();
      armRM.position.set(-1.18, 0, 0);
      armRM.rotation.x = ribPhisMB[rm] + PI * 0.5;
      addBox(armRM, 0.54, 0.032, 0.024, mat.castBody, 0, 0.764, 0);
      gOuter.add(armRM);
    }
    parts.push({ id: 'mainbearing', obj: gOuter, ex: [-0.44, 0, 0] });
  }

  // =========================================================================
  // 2. GEARBOX HOUSING (id = 'housing'): Cast half-sectioned shell + ears
  // =========================================================================
  function buildHousing() {
    // 2a) Main cutaway cast housing barrel + front/rear flanges + torque arms + sump
    var gMain = new THREE.Group();
    var bodyProfile = [
      [0.680, -0.800], [0.880, -0.800], [0.892, -0.788], [0.892, -0.708],
      [0.880, -0.698], [0.855, -0.698], [0.855, -0.350], [0.876, -0.320],
      [0.876, 0.455], [0.902, 0.468], [0.902, 0.572], [0.890, 0.580],
      [0.730, 0.580], [0.730, 0.470], [0.788, 0.445], [0.788, -0.330],
      [0.715, -0.360], [0.715, -0.695], [0.680, -0.710], [0.680, -0.800]
    ];
    addLatheX(gMain, bodyProfile, 22, mat.castBody, CUT_PHI_START, CUT_PHI_LEN, mat.steelBright);

    // 3 circumferential cast stiffening ribs around barrel exterior
    var cRibXs = [-0.50, -0.02, 0.32];
    for (var ci = 0; ci < cRibXs.length; ci++) {
      var rx = cRibXs[ci];
      var rBase = rx < -0.34 ? 0.852 : 0.872;
      addLatheX(gMain, [
        [rBase, rx - 0.022], [rBase + 0.032, rx - 0.015], [rBase + 0.032, rx + 0.015],
        [rBase, rx + 0.022], [rBase, rx - 0.022]
      ], 18, mat.castDark, CUT_PHI_START + 4 * DEG, CUT_PHI_LEN - 8 * DEG);
    }

    // 7 axial cast stiffening ribs bridging front and rear flanges
    var axRibPhis = [32 * DEG, 62 * DEG, 92 * DEG, 122 * DEG, 152 * DEG, 182 * DEG, 212 * DEG];
    for (var ai = 0; ai < axRibPhis.length; ai++) {
      var armR = new THREE.Group();
      armR.position.set(-0.11, 0, 0);
      armR.rotation.x = axRibPhis[ai] + PI * 0.5;
      addBox(armR, 1.15, 0.034, 0.026, mat.castDark, 0, 0.888, 0);
      gMain.add(armR);
    }

    // Front & rear flange bolt circles along intact arc
    addBoltRingX(gMain, 12, 0.838, -0.750, 0.014, 0.118, true, mat.steelBright, CUT_PHI_START + 8 * DEG, CUT_PHI_LEN - 16 * DEG);
    addBoltRingX(gMain, 12, 0.852, 0.525, 0.014, 0.125, true, mat.steelBright, CUT_PHI_START + 8 * DEG, CUT_PHI_LEN - 16 * DEG);

    // Thin beige flange gasket film on rear mating face
    addLatheX(gMain, [
      [0.742, 0.580], [0.892, 0.580], [0.892, 0.585], [0.742, 0.585], [0.742, 0.580]
    ], 20, mat.beige, CUT_PHI_START, CUT_PHI_LEN);

    // Symmetric lateral cast torque arms / mounting ears at z = ±1.08, y = -0.35
    for (var sz = -1; sz <= 1; sz += 2) {
      var earX = -0.15;
      var earY = -0.35;
      var zRoot = sz * 0.78;
      var zTip = sz * 1.12;
      var zMid = (zRoot + zTip) * 0.5;
      // Main cast ear arm block
      addChamferBox(gMain, 0.44, 0.24, 0.34, 0.03, mat.castBody, earX, earY, zMid);
      // Upper & lower triangular gusset webs bracing arm to barrel
      addBox(gMain, 0.034, 0.14, 0.28, mat.castDark, earX - 0.16, earY - 0.15, zMid - sz * 0.04, sz * 0.35, 0, 0);
      addBox(gMain, 0.034, 0.14, 0.28, mat.castDark, earX + 0.16, earY - 0.15, zMid - sz * 0.04, sz * 0.35, 0, 0);
      addBox(gMain, 0.36, 0.032, 0.26, mat.steelMid, earX, earY + 0.115, zMid - sz * 0.02);
      // Cylindrical trunnion boss housing elastic damper bushing
      addCyl(gMain, 0.148, 0.148, 0.28, 14, mat.castBody, earX, earY, zTip);
      addCyl(gMain, 0.112, 0.112, 0.296, 14, mat.beige, earX, earY, zTip);
      addCyl(gMain, 0.078, 0.078, 0.320, 12, mat.steelBright, earX, earY, zTip);
      addCyl(gMain, 0.044, 0.044, 0.334, 10, mat.castDark, earX, earY, zTip);
      // Top & bottom clamping retention flanges with 4 bolts
      addCyl(gMain, 0.158, 0.158, 0.022, 14, mat.steelMid, earX, earY + 0.148, zTip);
      addCyl(gMain, 0.158, 0.158, 0.022, 14, mat.steelMid, earX, earY - 0.148, zTip);
      for (var bi = 0; bi < 4; bi++) {
        var ba = bi * PI * 0.5 + PI * 0.25;
        addBolt(gMain, 0.011, 0.055, false, mat.steelBright,
          earX + 0.125 * Math.cos(ba), earY + 0.158, zTip + 0.125 * Math.sin(ba));
      }
    }

    // Bottom cast oil sump pan + cooling fins + 4 anchor pads + drain plug + sight glass
    addChamferBox(gMain, 0.96, 0.14, 0.78, 0.03, mat.castBody, -0.06, -0.89, 0.0);
    addChamferBox(gMain, 1.04, 0.034, 0.86, 0.025, mat.steelMid, -0.06, -0.962, 0.0);
    for (var fi = -2; fi <= 2; fi++) {
      addBox(gMain, 0.86, 0.022, 0.022, mat.castDark, -0.06, -0.978, fi * 0.14);
    }
    var footPos = [[-0.48, -0.34], [0.36, -0.34], [-0.48, 0.34], [0.36, 0.34]];
    for (var fp = 0; fp < footPos.length; fp++) {
      addBolt(gMain, 0.014, 0.075, true, mat.steelBright, footPos[fp][0], -0.948, footPos[fp][1]);
    }
    // Magnetic sump drain plug (copper crush washer + hex plug)
    addCyl(gMain, 0.026, 0.026, 0.014, 10, mat.copper, 0.22, -0.89, 0.395, PI * 0.5, 0, 0);
    addCyl(gMain, 0.018, 0.018, 0.024, 6, mat.steelBright, 0.22, -0.89, 0.410, PI * 0.5, 0, 0);
    // Oil-level sight glass boss on front sump face
    addCyl(gMain, 0.044, 0.048, 0.026, 12, mat.steelMid, -0.26, -0.88, 0.398, PI * 0.5, 0, 0);
    addCyl(gMain, 0.032, 0.032, 0.030, 12, mat.beige, -0.26, -0.88, 0.402, PI * 0.5, 0, 0);
    addCyl(gMain, 0.018, 0.018, 0.034, 10, mat.steelBright, -0.26, -0.88, 0.404, PI * 0.5, 0, 0);

    // Top-rear lifting lug on intact upper shoulder (phi = 216 deg)
    var lugShape = makePolyShape([
      [-0.085, 0], [0.085, 0], [0.068, 0.14], [0.038, 0.175],
      [-0.038, 0.175], [-0.068, 0.14]
    ]);
    var lugHole = new THREE.Path();
    lugHole.absarc(0, 0.105, 0.034, 0, PI * 2, true);
    lugShape.holes.push(lugHole);
    var lugArm = new THREE.Group();
    lugArm.position.set(-0.08, 0, 0);
    lugArm.rotation.x = 216 * DEG + PI * 0.5;
    addMesh(lugArm, makeExtrude(lugShape, 0.036, true, 0.004, 10), mat.steelMid, 0, 0.87, 0);
    gMain.add(lugArm);

    parts.push({ id: 'housing', obj: gMain, ex: [0, -0.70, -0.56] });

    // 2b) Rear conical bolted end-cover & output shaft bearing boss
    var gRear = new THREE.Group();
    var rearProfile = [
      [0.730, 0.586], [0.892, 0.586], [0.902, 0.596], [0.902, 0.652],
      [0.888, 0.664], [0.810, 0.664], [0.435, 0.780], [0.370, 0.790],
      [0.370, 0.892], [0.355, 0.904], [0.178, 0.904], [0.178, 0.725],
      [0.245, 0.725], [0.245, 0.680], [0.415, 0.680], [0.730, 0.618],
      [0.730, 0.586]
    ];
    addLatheX(gRear, rearProfile, 20, mat.castBody, CUT_PHI_START, CUT_PHI_LEN, mat.steelBright);

    // 6 radial conical stiffening webs along intact arc
    var webPhis = [36 * DEG, 72 * DEG, 108 * DEG, 144 * DEG, 180 * DEG, 216 * DEG];
    for (var wi = 0; wi < webPhis.length; wi++) {
      var armW = new THREE.Group();
      armW.rotation.x = webPhis[wi] + PI * 0.5;
      addBox(armW, 0.024, 0.44, 0.024, mat.castDark, 0.725, 0.58, 0, 0, 0, 0.34);
      gRear.add(armW);
    }

    // Output bearing end-cap plate + bolts + beige oil seal ring
    addLatheX(gRear, [
      [0.168, 0.904], [0.348, 0.904], [0.348, 0.928], [0.168, 0.928], [0.168, 0.904]
    ], 18, mat.steelMid, CUT_PHI_START, CUT_PHI_LEN, mat.steelBright);
    addLatheX(gRear, [
      [0.158, 0.906], [0.174, 0.906], [0.174, 0.926], [0.158, 0.926], [0.158, 0.906]
    ], 18, mat.beige, CUT_PHI_START, CUT_PHI_LEN);
    addBoltRingX(gRear, 6, 0.280, 0.916, 0.011, 0.048, false, mat.steelBright, CUT_PHI_START + 15 * DEG, CUT_PHI_LEN - 30 * DEG);

    // Side lubrication feed manifold boss on lower-front rear cover
    addCyl(gRear, 0.042, 0.046, 0.055, 10, mat.steelMid, 0.62, -0.26, 0.74, PI * 0.5, 0, 0);
    addCyl(gRear, 0.022, 0.022, 0.022, 8, mat.copper, 0.62, -0.26, 0.774, PI * 0.5, 0, 0);

    parts.push({ id: 'housing', obj: gRear, ex: [0.48, -0.68, -0.56] });
  }

  // =========================================================================
  // 3. INTERNAL RING GEAR (id = 'ring'): Large 36-tooth ring gear + splines
  // =========================================================================
  function buildRingGear() {
    var g = new THREE.Group();
    var xC = -0.02;

    // Main profiled 360-deg ring body
    var ringProfile = [
      [R_RING_ROOT, -0.260], [0.746, -0.260], [0.758, -0.246], [0.758, -0.210],
      [R_RING_OUT, -0.195], [R_RING_OUT, 0.155], [0.758, 0.170], [0.758, 0.206],
      [0.746, 0.220], [R_RING_ROOT, 0.220], [R_RING_ROOT, -0.260]
    ];
    addLatheX(g, ringProfile, 36, mat.steelDark);

    // 36 internal involute-tapered gear teeth pointing radially inward
    var toothG = makeToothGeom(R_RING_ROOT + 0.002, R_RING_TIP, 0.046, 0.038, 0.028, 0.42);
    addGearTeethRing(g, toothG, mat.steelGear, 36, xC, 0);

    // 18 external anti-rotation spline keys & axial alignment dowel pins
    var keyGeom = new THREE.BoxGeometry(0.32, 0.024, 0.036);
    var dowelGeom = new THREE.CylinderGeometry(0.011, 0.011, 0.026, 8);
    dowelGeom.rotateZ(-PI * 0.5);
    for (var i = 0; i < 18; i++) {
      var a = (i / 18) * PI * 2;
      var arm = new THREE.Group();
      arm.position.set(xC, 0, 0);
      arm.rotation.x = a;
      addMesh(arm, keyGeom, mat.steelMid, 0, R_RING_OUT + 0.004, 0);
      // Front and rear rim clamping dowel bosses
      addMesh(arm, dowelGeom, mat.steelBright, -0.242, 0.722, 0);
      addMesh(arm, dowelGeom, mat.steelBright, 0.242, 0.722, 0);
      // Recessed oil-relief notch collar on every third sector
      if (i % 3 === 0) {
        addBox(arm, 0.055, 0.014, 0.052, mat.castDark, 0, R_RING_OUT + 0.002, 0);
      }
      g.add(arm);
    }

    // Precision chamfered edge rings on front & rear faces
    addLatheX(g, [
      [0.684, -0.264], [0.706, -0.264], [0.706, -0.258], [0.684, -0.258], [0.684, -0.264]
    ], 32, mat.steelBright);
    addLatheX(g, [
      [0.684, 0.218], [0.706, 0.218], [0.706, 0.224], [0.684, 0.224], [0.684, 0.218]
    ], 32, mat.steelBright);

    parts.push({ id: 'ring', obj: g, ex: [0.02, 1.30, -0.26] });
  }

  // =========================================================================
  // 4. PLANET CARRIER (id = 'carrier'): Dual cheek plates + 4 columns + pins
  // =========================================================================
  function buildCarrier() {
    // 4a) Rotor-side carrier plate + input torque hub + 4 bridges + 4 hollow planet pins
    var gFront = new THREE.Group();

    // Input flanged torque tube connecting to main bearing inner ring
    var hubProfile = [
      [0.300, -0.790], [0.555, -0.790], [0.565, -0.778], [0.565, -0.718],
      [0.555, -0.708], [0.435, -0.708], [0.455, -0.540], [0.520, -0.382],
      [0.320, -0.382], [0.300, -0.450], [0.300, -0.790]
    ];
    addLatheX(gFront, hubProfile, 22, mat.steelMid);
    addBoltRingX(gFront, 12, 0.495, -0.750, 0.013, 0.105, true, mat.steelBright);

    // 6 external gusset ribs along conical torque neck
    for (var ri = 0; ri < 6; ri++) {
      var armR = new THREE.Group();
      armR.rotation.x = (ri / 6) * PI * 2;
      addBox(armR, 0.29, 0.044, 0.024, mat.steelDark, -0.545, 0.478, 0, 0, 0, 0.24);
      gFront.add(armR);
    }

    // Front scalloped carrier cheek plate (x in [-0.38, -0.27])
    var frontPlateG = makeCarrierPlateGeom(0.594, 0.275, 0.088, 0.106, 0.024);
    addMesh(gFront, frontPlateG, mat.steelMid, -0.326, 0, 0);

    // 4 contoured bridge connecting columns at 0, 90, 180, 270 deg (x in [-0.275, +0.230])
    var bridgeShape = makePolyShape([
      [-0.052, 0.458], [0.052, 0.458], [0.062, 0.518],
      [0.046, 0.570], [-0.046, 0.570], [-0.062, 0.518]
    ]);
    var bridgeGeom = makeExtrude(bridgeShape, 0.502, true, 0.004, 4);
    bridgeGeom.rotateY(PI * 0.5);
    for (var bi = 0; bi < BRIDGE_ANGLES.length; bi++) {
      var bArm = new THREE.Group();
      bArm.rotation.x = BRIDGE_ANGLES[bi];
      addMesh(bArm, bridgeGeom, mat.steelDark, -0.022, 0, 0);
      // Machined mating pad & oil rib on bridge outer face
      addBox(bArm, 0.44, 0.016, 0.046, mat.steelBright, -0.022, 0.576, 0);
      addBox(bArm, 0.024, 0.125, 0.130, mat.steelMid, 0.218, 0.514, 0);
      gFront.add(bArm);
    }

    // 4 hollow planet pins + front retaining lock plates & radial oil cross-holes
    var pinProfile = [
      [0.036, -0.376], [0.096, -0.376], [0.096, -0.348], [0.088, -0.344],
      [0.088, 0.222], [0.082, 0.230], [0.036, 0.230], [0.036, -0.376]
    ];
    for (var pi = 0; pi < PLANET_ANGLES.length; pi++) {
      var angP = PLANET_ANGLES[pi];
      var py = R_ORBIT * Math.cos(angP);
      var pz = R_ORBIT * Math.sin(angP);
      var pGrp = new THREE.Group();
      pGrp.position.set(0, py, pz);
      addLatheX(pGrp, pinProfile, 14, mat.steelBright);
      // Cross-drilled lubrication exit hole collars at pin mid-span
      addCyl(pGrp, 0.014, 0.014, 0.180, 8, mat.castDark, -0.02, 0, 0);
      // Front anti-rotation keeper plate + 2 lock bolts
      addChamferBox(pGrp, 0.016, 0.056, 0.125, 0.012, mat.steelDark, -0.386, 0, 0);
      addBolt(pGrp, 0.008, 0.034, false, mat.steelBright, -0.386, 0, -0.044, 0, 0, PI * 0.5);
      addBolt(pGrp, 0.008, 0.034, false, mat.steelBright, -0.386, 0, 0.044, 0, 0, PI * 0.5);
      // Raised machined pin boss collar on front cheek plate
      addCylX(pGrp, 0.124, 0.132, 0.024, 14, mat.steelGear, -0.384, 0, 0);
      gFront.add(pGrp);
    }

    parts.push({ id: 'carrier', obj: gFront, ex: [-0.38, 0, 0] });

    // 4b) Generator-side (rear) bolted carrier plate + support collar + 8 tie-bolts
    var gRear = new THREE.Group();
    var rearPlateG = makeCarrierPlateGeom(0.594, 0.275, 0.090, 0.104, 0.024);
    addMesh(gRear, rearPlateG, mat.steelMid, 0.284, 0, 0);

    // Rear carrier support bearing journal neck
    addLatheX(gRear, [
      [0.275, 0.336], [0.382, 0.336], [0.382, 0.365], [0.358, 0.372],
      [0.358, 0.436], [0.348, 0.444], [0.275, 0.444], [0.275, 0.336]
    ], 20, mat.steelGear);

    // 4 pin-socket bosses & retention rings on rear cheek plate
    for (var rpi = 0; rpi < PLANET_ANGLES.length; rpi++) {
      var aRP = PLANET_ANGLES[rpi];
      var ry = R_ORBIT * Math.cos(aRP);
      var rz = R_ORBIT * Math.sin(aRP);
      addLatheX(gRear, [
        [0.090, 0.336], [0.128, 0.336], [0.124, 0.362], [0.090, 0.362], [0.090, 0.336]
      ], 14, mat.steelGear).position.set(0, ry, rz);
      // Oil collector cover cap on rear face of pin bore
      addCylX(gRear, 0.068, 0.068, 0.014, 12, mat.copper, 0.364, ry, rz);
    }

    // 8 heavy structural tie-bolts clamping rear plate to the 4 bridge columns
    for (var rbi = 0; rbi < BRIDGE_ANGLES.length; rbi++) {
      var rbArm = new THREE.Group();
      rbArm.rotation.x = BRIDGE_ANGLES[rbi];
      addChamferBox(rbArm, 0.022, 0.118, 0.122, 0.014, mat.steelDark, 0.344, 0.514, 0);
      addBolt(rbArm, 0.013, 0.145, true, mat.steelBright, 0.295, 0.514, -0.036, 0, 0, -PI * 0.5);
      addBolt(rbArm, 0.013, 0.145, true, mat.steelBright, 0.295, 0.514, 0.036, 0, 0, -PI * 0.5);
      gRear.add(rbArm);
    }

    parts.push({ id: 'carrier', obj: gRear, ex: [0.56, 0, 0] });
  }

  // =========================================================================
  // 5. PLANET JOURNAL BEARINGS (id = 'journal'): 4 copper/bronze plain sleeves
  // =========================================================================
  function buildJournals() {
    var sleeveProfile = [
      [0.095, -0.224], [0.144, -0.224], [0.148, -0.218], [0.148, -0.206],
      [0.116, -0.204], [0.116, -0.042], [0.109, -0.034], [0.109, -0.006],
      [0.116, 0.002], [0.116, 0.164], [0.148, 0.166], [0.148, 0.178],
      [0.144, 0.184], [0.095, 0.184], [0.095, -0.224]
    ];
    // Thin inner low-friction bearing coating film (beige)
    var linerProfile = [
      [0.091, -0.218], [0.096, -0.218], [0.096, 0.178], [0.091, 0.178], [0.091, -0.218]
    ];

    for (var i = 0; i < PLANET_ANGLES.length; i++) {
      var ang = PLANET_ANGLES[i];
      var py = R_ORBIT * Math.cos(ang);
      var pz = R_ORBIT * Math.sin(ang);
      var g = new THREE.Group();
      g.position.set(0, py, pz);

      addLatheX(g, sleeveProfile, 16, mat.copper);
      addLatheX(g, linerProfile, 16, mat.beige);

      // 4 external axial oil-distribution grooves & radial feed pockets
      for (var k = 0; k < 4; k++) {
        var arm = new THREE.Group();
        arm.rotation.x = k * PI * 0.5 + PI * 0.25;
        addBox(arm, 0.30, 0.006, 0.012, mat.castDark, -0.02, 0.115, 0);
        addCyl(arm, 0.010, 0.010, 0.008, 8, mat.castDark, -0.02, 0.111, 0);
        g.add(arm);
      }
      // Anti-rotation locating lug on front thrust flange
      addChamferBox(g, 0.018, 0.026, 0.028, 0.005, mat.copper, -0.214, 0.154, 0);
      addCylX(g, 0.007, 0.007, 0.024, 6, mat.steelBright, -0.214, 0.154, 0);

      parts.push({ id: 'journal', obj: g, ex: [0.10, 0, 0] });
    }
  }

  // =========================================================================
  // 6. PLANET GEARS (id = 'planet'): 4 toothed planet gears (12 teeth each)
  // =========================================================================
  function buildPlanets() {
    var xC = -0.02;
    var planetProfile = [
      [0.119, -0.198], [0.148, -0.198], [0.148, -0.172], [0.160, -0.172],
      [0.160, -0.190], [0.174, -0.190], [R_PLANET_ROOT, -0.182], [R_PLANET_ROOT, 0.142],
      [0.174, 0.150], [0.160, 0.150], [0.160, 0.132], [0.148, 0.132],
      [0.148, 0.158], [0.119, 0.158], [0.119, -0.198]
    ];
    var toothG = makeToothGeom(R_PLANET_ROOT - 0.002, R_PLANET_TIP, 0.048, 0.039, 0.027, 0.34);

    for (var i = 0; i < PLANET_ANGLES.length; i++) {
      var ang = PLANET_ANGLES[i];
      var cy = Math.cos(ang);
      var sy = Math.sin(ang);
      var g = new THREE.Group();
      g.position.set(0, R_ORBIT * cy, R_ORBIT * sy);

      // Stepped-web hardened planet gear body
      addLatheX(g, planetProfile, 18, mat.steelGear);
      // 12 involute teeth phased to mesh simultaneously with sun & ring valleys
      addGearTeethRing(g, toothG, mat.steelBright, 12, xC, ang);

      // Dual-face recessed web lightening bosses & chamfered oil-ring shoulders
      for (var b = 0; b < 4; b++) {
        var ba = ang + b * PI * 0.5 + PI * 0.25;
        var by = 0.154 * Math.cos(ba);
        var bz = 0.154 * Math.sin(ba);
        addCylX(g, 0.011, 0.011, 0.018, 8, mat.castDark, -0.176, by, bz);
        addCylX(g, 0.011, 0.011, 0.018, 8, mat.castDark, 0.136, by, bz);
      }
      // Subtle machined end-face retaining shoulder rings
      addLatheX(g, [
        [0.122, -0.201], [0.144, -0.201], [0.144, -0.196], [0.122, -0.196], [0.122, -0.201]
      ], 16, mat.steelMid);
      addLatheX(g, [
        [0.122, 0.156], [0.144, 0.156], [0.144, 0.161], [0.122, 0.161], [0.122, 0.156]
      ], 16, mat.steelMid);

      parts.push({ id: 'planet', obj: g, ex: [0.52, 0.14 * cy, 0.14 * sy] });
    }
  }

  // =========================================================================
  // 7. SUN GEAR & CENTRAL SHAFT (id = 'sun'): 12-tooth sun gear + stepped shaft
  // =========================================================================
  function buildSunGear() {
    var g = new THREE.Group();
    var xC = -0.02;

    // Monoblock hollow sun gear + stepped high-speed output shaft
    var sunProfile = [
      [0.058, -0.236], [0.118, -0.236], [0.126, -0.228], [0.126, -0.200],
      [0.172, -0.200], [R_SUN_ROOT, -0.192], [R_SUN_ROOT, 0.152], [0.172, 0.160],
      [0.154, 0.168], [0.154, 0.345], [0.140, 0.360], [0.140, 0.448],
      [0.176, 0.456], [0.176, 0.478], [0.140, 0.486], [0.140, 0.675],
      [0.152, 0.684], [0.152, 0.865], [0.136, 0.875], [0.122, 0.880],
      [0.122, 0.968], [0.112, 0.978], [0.058, 0.978], [0.058, -0.236]
    ];
    addLatheX(g, sunProfile, 18, mat.steelGear);

    // 12 involute-tapered sun gear teeth (valleys at 45, 135, 225, 315 deg)
    var toothG = makeToothGeom(R_SUN_ROOT - 0.002, R_SUN_TIP, 0.048, 0.039, 0.027, 0.356);
    addGearTeethRing(g, toothG, mat.steelBright, 12, xC, 0);

    // Front pilot end-cap & oil-jet balancing holes
    addLatheX(g, [
      [0.042, -0.244], [0.106, -0.244], [0.106, -0.234], [0.042, -0.234], [0.042, -0.244]
    ], 14, mat.steelMid);
    addBoltRingX(g, 6, 0.082, -0.240, 0.007, 0.024, false, mat.steelBright);

    // Compact cylindrical roller support bearing on sun output shaft (x in [0.73, 0.84])
    addLatheX(g, [
      [0.153, 0.728], [0.164, 0.728], [0.164, 0.842], [0.153, 0.842], [0.153, 0.728]
    ], 16, mat.steelDark);
    var brRollG = new THREE.CylinderGeometry(0.011, 0.011, 0.086, 8);
    brRollG.rotateZ(-PI * 0.5);
    for (var r = 0; r < 12; r++) {
      var ar = (r / 12) * PI * 2;
      addMesh(g, brRollG, mat.steelBright, 0.785, 0.165 * Math.cos(ar), 0.165 * Math.sin(ar));
    }
    // Shaft bearing locknut + copper lock washer at x = 0.705
    addLatheX(g, [
      [0.146, 0.692], [0.172, 0.692], [0.172, 0.716], [0.146, 0.716], [0.146, 0.692]
    ], 12, mat.steelMid);
    addLatheX(g, [
      [0.146, 0.716], [0.168, 0.716], [0.168, 0.724], [0.146, 0.724], [0.146, 0.716]
    ], 14, mat.copper);

    // 12 external involute drive splines on output coupling stub (x in [0.885, 0.968])
    var splineG = new THREE.BoxGeometry(0.082, 0.014, 0.014);
    for (var s = 0; s < 12; s++) {
      var armS = new THREE.Group();
      armS.rotation.x = (s / 12) * PI * 2;
      addMesh(armS, splineG, mat.steelBright, 0.926, 0.125, 0);
      g.add(armS);
    }

    // Radial lubrication spray holes on shaft oil slinger collar
    for (var h = 0; h < 6; h++) {
      var armH = new THREE.Group();
      armH.rotation.x = (h / 6) * PI * 2;
      addCyl(armH, 0.008, 0.008, 0.016, 6, mat.castDark, 0.467, 0.175, 0);
      g.add(armH);
    }

    parts.push({ id: 'sun', obj: g, ex: [1.30, 0, 0] });
  }

  // =========================================================================
  // 8. FLEXIBLE COUPLING & OUTPUT SHAFT (id = 'coupling'): Single vermilion tag
  // =========================================================================
  function buildCoupling() {
    // 8a) Drive hub + flex link/elastomer pack + driven flange + brake disc + output shaft
    var gCpl = new THREE.Group();

    // Input clamping hub + shrink disc + drive flange (x in [0.98, 1.18])
    var driveProfile = [
      [0.124, 0.980], [0.184, 0.980], [0.194, 0.992], [0.194, 1.075],
      [0.215, 1.085], [0.215, 1.115], [0.372, 1.115], [0.382, 1.125],
      [0.382, 1.170], [0.372, 1.180], [0.155, 1.180], [0.155, 1.095],
      [0.124, 1.095], [0.124, 0.980]
    ];
    addLatheX(gCpl, driveProfile, 22, mat.steelDark);
    // Shrink-disc clamping ring & 6 radial clamp bolts on input hub
    addLatheX(gCpl, [
      [0.192, 1.005], [0.222, 1.005], [0.222, 1.062], [0.192, 1.062], [0.192, 1.005]
    ], 18, mat.steelMid);
    addBoltRingX(gCpl, 6, 0.207, 1.034, 0.008, 0.068, false, mat.steelBright);

    // Central floating flexible coupling spacer ring (x in [1.225, 1.295])
    addLatheX(gCpl, [
      [0.180, 1.225], [0.326, 1.225], [0.334, 1.235], [0.334, 1.285],
      [0.326, 1.295], [0.180, 1.295], [0.180, 1.225]
    ], 22, mat.steelMid);

    // 8 flexible laminated stainless link plates + insulated elastomer torque bushings
    var nPins = 8;
    var rPin = 0.296;
    for (var i = 0; i < nPins; i++) {
      var a = (i / nPins) * PI * 2;
      var py = rPin * Math.cos(a);
      var pz = rPin * Math.sin(a);
      var alt = (i % 2 === 0);

      // Elastomer damping sleeve + electrical insulation washer (beige) + coupling bolt
      addCylX(gCpl, 0.032, 0.032, 0.145, 10, mat.elastomer, 1.260, py, pz);
      addCylX(gCpl, 0.038, 0.038, 0.012, 10, mat.beige, 1.186, py, pz);
      addCylX(gCpl, 0.038, 0.038, 0.012, 10, mat.beige, 1.334, py, pz);
      addBolt(gCpl, 0.014, 0.255, true, mat.steelBright, 1.260, py, pz, 0, 0, -PI * 0.5);

      // Flexible steel diaphragm link bar bridging adjacent pins
      var aNext = ((i + 1) / nPins) * PI * 2;
      var my = rPin * 0.924 * Math.cos((a + aNext) * 0.5);
      var mz = rPin * 0.924 * Math.sin((a + aNext) * 0.5);
      var linkX = alt ? 1.202 : 1.318;
      var armL = new THREE.Group();
      armL.position.set(linkX, my, mz);
      armL.rotation.x = (a + aNext) * 0.5;
      addChamferBox(armL, 0.014, 0.044, 0.215, 0.008, mat.steelBright, 0, 0, 0);
      addBox(armL, 0.018, 0.022, 0.160, mat.steelGear, 0, 0, 0);
      gCpl.add(armL);
    }

    // Driven output flange + rotor brake disc + stepped high-speed generator shaft (x in [1.34, 1.68])
    var drivenProfile = [
      [0.055, 1.340], [0.372, 1.340], [0.382, 1.350], [0.382, 1.395],
      [0.372, 1.405], [0.205, 1.405], [0.190, 1.425], [0.190, 1.455],
      [0.278, 1.462], [0.284, 1.470], [0.284, 1.494], [0.278, 1.502],
      [0.168, 1.510], [0.150, 1.525], [0.150, 1.565], [0.128, 1.572],
      [0.128, 1.668], [0.118, 1.678], [0.055, 1.678], [0.055, 1.340]
    ];
    addLatheX(gCpl, drivenProfile, 22, mat.steelGear);

    // Ventilated cooling notches & bolts around high-speed brake disc collar (x = 1.482)
    for (var bd = 0; bd < 12; bd++) {
      var armBD = new THREE.Group();
      armBD.rotation.x = (bd / 12) * PI * 2;
      addBox(armBD, 0.016, 0.036, 0.012, mat.castDark, 1.482, 0.258, 0);
      gCpl.add(armBD);
    }
    // Dual parallel drive keys seated in output shaft keyways
    addChamferBox(gCpl, 0.088, 0.022, 0.026, 0.004, mat.steelBright, 1.620, 0.130, 0);
    addChamferBox(gCpl, 0.088, 0.022, 0.026, 0.004, mat.steelBright, 1.620, -0.130, 0);

    parts.push({ id: 'coupling', obj: gCpl, ex: [1.48, 0, 0] });

    // 8b) Arched Coupling Safety Guard + THE SINGLE VERMILION MARKER
    var gGuard = new THREE.Group();
    var gPhiStart = 160 * DEG;
    var gPhiLen = 165 * DEG;
    var guardProfile = [
      [0.415, 1.035], [0.464, 1.035], [0.464, 1.062], [0.452, 1.062],
      [0.452, 1.454], [0.464, 1.454], [0.464, 1.480], [0.415, 1.480],
      [0.415, 1.454], [0.432, 1.454], [0.432, 1.062], [0.415, 1.062],
      [0.415, 1.035]
    ];
    addLatheX(gGuard, guardProfile, 16, mat.castBody, gPhiStart, gPhiLen, mat.steelMid);

    // Top ventilation louver ribs along guard crown (phi = 240..290 deg)
    var louverXs = [1.12, 1.18, 1.24, 1.30, 1.36, 1.42];
    for (var li = 0; li < louverXs.length; li++) {
      var armLv = new THREE.Group();
      armLv.rotation.x = 265 * DEG + PI * 0.5;
      addBox(armLv, 0.022, 0.016, 0.16, mat.castDark, louverXs[li], 0.458, 0);
      gGuard.add(armLv);
    }

    // Twin edge mounting bracket ears + bolts at the two guard rim ends
    var endPhis = [gPhiStart + 4 * DEG, gPhiStart + gPhiLen - 4 * DEG];
    for (var ei = 0; ei < endPhis.length; ei++) {
      var ep = endPhis[ei];
      var armE = new THREE.Group();
      armE.rotation.x = ep + PI * 0.5;
      addChamferBox(armE, 0.41, 0.024, 0.068, 0.006, mat.steelMid, 1.258, 0.462, ei === 0 ? -0.022 : 0.022);
      addBolt(armE, 0.008, 0.040, true, mat.steelBright, 1.12, 0.466, ei === 0 ? -0.036 : 0.036);
      addBolt(armE, 0.008, 0.040, true, mat.steelBright, 1.40, 0.466, ei === 0 ? -0.036 : 0.036);
      gGuard.add(armE);
    }

    // Safety guard alignment badge frame + ONLY vermilion mesh in the entire model
    var tagArm = new THREE.Group();
    tagArm.rotation.x = 308 * DEG + PI * 0.5;
    addChamferBox(tagArm, 0.132, 0.010, 0.056, 0.005, mat.steelBright, 1.258, 0.458, 0);
    addBox(tagArm, 0.108, 0.012, 0.036, mat.vermilion, 1.258, 0.464, 0);
    addCyl(tagArm, 0.005, 0.005, 0.016, 6, mat.steelBright, 1.200, 0.462, 0);
    addCyl(tagArm, 0.005, 0.005, 0.016, 6, mat.steelBright, 1.316, 0.462, 0);
    gGuard.add(tagArm);

    parts.push({ id: 'coupling', obj: gGuard, ex: [1.48, 0.52, 0.26] });
  }

  // =========================================================================
  // 9. LUBRICATION PUMP & FILTERS (id = 'lube'): Motor, pump, duplex filters
  // =========================================================================
  function buildLubeUnit() {
    var g = new THREE.Group();

    // Base drip pan / mounting console + 2 gusseted support struts + 4 anchor bolts
    addChamferBox(g, 0.78, 0.034, 0.42, 0.018, mat.castBody, 0.62, -0.82, 1.05);
    addBox(g, 0.78, 0.028, 0.018, mat.steelMid, 0.62, -0.796, 1.25);
    addBox(g, 0.78, 0.028, 0.018, mat.steelMid, 0.62, -0.796, 0.85);
    addBox(g, 0.018, 0.028, 0.40, mat.steelMid, 0.24, -0.796, 1.05);
    addBox(g, 0.018, 0.028, 0.40, mat.steelMid, 1.00, -0.796, 1.05);

    // Two support console arms tying skid cleanly toward lower housing base
    var armXs = [0.34, 0.88];
    for (var ai = 0; ai < armXs.length; ai++) {
      var ax = armXs[ai];
      addBox(g, 0.048, 0.046, 0.34, mat.castDark, ax, -0.84, 0.72);
      addBox(g, 0.024, 0.072, 0.24, mat.steelMid, ax, -0.86, 0.76, -0.22, 0, 0);
      addBolt(g, 0.010, 0.056, true, mat.steelBright, ax, -0.815, 0.90);
      addBolt(g, 0.010, 0.056, true, mat.steelBright, ax, -0.815, 1.20);
    }

    // 9a) Horizontal finned electric oil-pump motor (x in [0.28, 0.59], y = -0.63, z = 1.06)
    var mY = -0.63;
    var mZ = 1.06;
    addCylX(g, 0.122, 0.122, 0.26, 14, mat.steelMid, 0.44, mY, mZ);
    // 12 longitudinal cooling fins around motor stator
    for (var mf = 0; mf < 12; mf++) {
      var mArm = new THREE.Group();
      mArm.position.set(0.44, mY, mZ);
      mArm.rotation.x = (mf / 12) * PI * 2;
      addBox(mArm, 0.23, 0.018, 0.008, mat.castDark, 0, 0.128, 0);
      g.add(mArm);
    }
    // Motor rear fan cowl + front drive end bell + mounting feet
    addCylX(g, 0.128, 0.118, 0.075, 14, mat.castBody, 0.285, mY, mZ);
    addCylX(g, 0.112, 0.092, 0.024, 14, mat.castDark, 0.240, mY, mZ);
    addCylX(g, 0.122, 0.104, 0.042, 14, mat.castBody, 0.585, mY, mZ);
    addBox(g, 0.24, 0.056, 0.044, mat.castDark, 0.44, -0.77, mZ - 0.088);
    addBox(g, 0.24, 0.056, 0.044, mat.castDark, 0.44, -0.77, mZ + 0.088);
    addBolt(g, 0.008, 0.044, false, mat.steelBright, 0.35, -0.785, mZ + 0.095);
    addBolt(g, 0.008, 0.044, false, mat.steelBright, 0.53, -0.785, mZ + 0.095);

    // Top motor electrical junction box + thin beige insulating gasket + copper cable gland
    addChamferBox(g, 0.11, 0.068, 0.096, 0.010, mat.steelMid, 0.43, mY + 0.158, mZ);
    addBox(g, 0.116, 0.008, 0.102, mat.beige, 0.43, mY + 0.194, mZ);
    addChamferBox(g, 0.114, 0.014, 0.100, 0.008, mat.castBody, 0.43, mY + 0.205, mZ);
    addCyl(g, 0.014, 0.016, 0.032, 8, mat.copper, 0.37, mY + 0.158, mZ + 0.058, PI * 0.5, 0, 0);

    // 9b) Lantern coupling housing + figure-8 gear oil pump head (x in [0.60, 0.80])
    addCylX(g, 0.086, 0.096, 0.068, 12, mat.castDark, 0.635, mY, mZ);
    addCylX(g, 0.052, 0.052, 0.056, 10, mat.steelBright, 0.635, mY, mZ);
    // Twin-lobe gear pump body (upper & lower gear chambers + front/rear cover plates)
    addCylX(g, 0.068, 0.068, 0.104, 14, mat.steelDark, 0.725, mY + 0.034, mZ);
    addCylX(g, 0.068, 0.068, 0.104, 14, mat.steelDark, 0.725, mY - 0.034, mZ);
    addChamferBox(g, 0.022, 0.205, 0.145, 0.016, mat.steelMid, 0.672, mY, mZ);
    addChamferBox(g, 0.024, 0.205, 0.145, 0.016, mat.steelMid, 0.782, mY, mZ);
    // 6 pump end-cover tie bolts
    var pBolts = [[0.075, -0.048], [0.075, 0.048], [0, -0.056], [0, 0.056], [-0.075, -0.048], [-0.075, 0.048]];
    for (var pb = 0; pb < pBolts.length; pb++) {
      addBolt(g, 0.007, 0.135, true, mat.steelBright, 0.727, mY + pBolts[pb][0], mZ + pBolts[pb][1], 0, 0, -PI * 0.5);
    }
    // Pump pressure-relief valve cartridge + copper sealing ring
    addCyl(g, 0.024, 0.024, 0.048, 8, mat.steelGear, 0.728, mY + 0.02, mZ + 0.088, PI * 0.5, 0, 0);
    addCyl(g, 0.028, 0.028, 0.010, 10, mat.copper, 0.728, mY + 0.02, mZ + 0.066, PI * 0.5, 0, 0);
    addCyl(g, 0.016, 0.016, 0.022, 6, mat.steelBright, 0.728, mY + 0.02, mZ + 0.120, PI * 0.5, 0, 0);

    // 9c) Vertical duplex oil filter manifold & twin cartridge bowls (x = 0.77 & 0.94, z = 1.00)
    var fZ = 1.00;
    var fXs = [0.76, 0.94];
    // Cast duplex changeover manifold head block (y = -0.02)
    addChamferBox(g, 0.34, 0.095, 0.145, 0.016, mat.steelMid, 0.85, -0.02, fZ);
    // Changeover valve turret & manual selector handle on top of manifold
    addCyl(g, 0.032, 0.038, 0.052, 10, mat.steelDark, 0.85, 0.050, fZ);
    addCyl(g, 0.012, 0.012, 0.036, 8, mat.steelBright, 0.85, 0.088, fZ);
    addBox(g, 0.11, 0.014, 0.018, mat.steelBright, 0.895, 0.096, fZ);
    // Differential-pressure gauge dial on front face of manifold
    addCyl(g, 0.036, 0.036, 0.026, 12, mat.steelDark, 0.85, -0.015, fZ + 0.082, PI * 0.5, 0, 0);
    addCyl(g, 0.029, 0.029, 0.029, 12, mat.beige, 0.85, -0.015, fZ + 0.084, PI * 0.5, 0, 0);
    addBox(g, 0.005, 0.024, 0.004, mat.castDark, 0.854, -0.010, fZ + 0.099, 0, 0, -0.5);
    addCyl(g, 0.010, 0.010, 0.016, 6, mat.copper, 0.85, -0.055, fZ + 0.072);

    // Vertical support stanchion holding filter head above base tray
    addBox(g, 0.052, 0.72, 0.044, mat.castDark, 0.85, -0.44, fZ - 0.095);
    addChamferBox(g, 0.12, 0.024, 0.095, 0.010, mat.steelMid, 0.85, -0.79, fZ - 0.095);

    // Twin fluted vertical filter canisters + beige element bands + clamping straps + drain hexes
    var bowlPts = [
      new THREE.Vector2(0.000, -0.350), new THREE.Vector2(0.056, -0.350),
      new THREE.Vector2(0.068, -0.334), new THREE.Vector2(0.068, -0.025),
      new THREE.Vector2(0.075, -0.018), new THREE.Vector2(0.075, 0.000),
      new THREE.Vector2(0.000, 0.000)
    ];
    var bowlGeom = new THREE.LatheGeometry(bowlPts, 14);
    for (var fi = 0; fi < fXs.length; fi++) {
      var fx = fXs[fi];
      addMesh(g, bowlGeom, mat.steelGear, fx, -0.068, fZ);
      // Thin beige O-ring seal band between bowl and manifold head
      addCyl(g, 0.076, 0.076, 0.010, 14, mat.beige, fx, -0.072, fZ);
      // Clamping retention collar band around mid-bowl
      addCyl(g, 0.074, 0.074, 0.024, 14, mat.castBody, fx, -0.24, fZ);
      // 6 vertical external flutes along bowl lower half
      for (var fl = 0; fl < 6; fl++) {
        var fa = (fl / 6) * PI * 2;
        addBox(g, 0.009, 0.14, 0.009, mat.steelMid, fx + 0.069 * Math.cos(fa), -0.31, fZ + 0.069 * Math.sin(fa));
      }
      // Bottom hex drain plug + copper washer
      addCyl(g, 0.022, 0.022, 0.010, 8, mat.copper, fx, -0.422, fZ);
      addCyl(g, 0.015, 0.015, 0.022, 6, mat.steelBright, fx, -0.436, fZ);
      // Top air-bleed screw on manifold above each canister
      addCyl(g, 0.011, 0.011, 0.018, 6, mat.copper, fx, 0.036, fZ);
    }

    // 9d) Three curved hydraulic steel oil lines with copper unions & clamps
    // Line 1: Sump suction pipe from housing sump side port into gear pump inlet
    addPipeRun(g, [
      [0.24, -0.86, 0.56],
      [0.40, -0.84, 0.72],
      [0.58, -0.78, 0.86],
      [0.72, -0.70, 0.96]
    ], 0.019, 20, mat.steelBright, mat.copper, [0.45]);

    // Line 2: High-pressure delivery pipe from gear pump outlet up to duplex filter inlet
    addPipeRun(g, [
      [0.72, -0.54, 1.04],
      [0.70, -0.34, 1.12],
      [0.68, -0.14, 1.09],
      [0.70, -0.02, 1.02]
    ], 0.016, 20, mat.steelBright, mat.copper, [0.50]);

    // Line 3: Filtered pressurized lube supply line to rear housing spray-manifold boss
    addPipeRun(g, [
      [0.72, -0.02, 0.94],
      [0.66, -0.04, 0.86],
      [0.62, -0.14, 0.82],
      [0.62, -0.26, 0.77]
    ], 0.016, 20, mat.steelBright, mat.copper, [0.48]);

    // Bolted suction flange stub at sump connection end
    addCyl(g, 0.038, 0.038, 0.016, 10, mat.steelMid, 0.24, -0.86, 0.555, PI * 0.5, 0, 0);
    addCyl(g, 0.028, 0.028, 0.008, 10, mat.beige, 0.24, -0.86, 0.545, PI * 0.5, 0, 0);

    parts.push({ id: 'lube', obj: g, ex: [0.20, -0.46, 0.82] });
  }

  // Build all 9 subsystems
  buildMainBearing();
  buildHousing();
  buildRingGear();
  buildCarrier();
  buildJournals();
  buildPlanets();
  buildSunGear();
  buildCoupling();
  buildLubeUnit();

  return parts;
};
