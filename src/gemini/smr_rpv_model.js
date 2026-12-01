window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.smr_rpv = function (THREE) {
  var parts = [];
  var PI = Math.PI;
  var HALF_PI = PI * 0.5;
  var TWO_PI = PI * 2;
  var CUT_START = HALF_PI;
  var CUT_SPAN = PI;

  // --- Materials (strict metallic grays, copper, beige insulation, single vermilion) ---
  var mat = {
    steelDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.78, roughness: 0.42 }),
    steelForged: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.80, roughness: 0.36 }),
    steelMid: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.78, roughness: 0.32 }),
    steelLight: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.28 }),
    steelBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.22 }),
    steelCut: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.70, roughness: 0.30 }),
    steelBolt: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    steelClad: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.86, roughness: 0.24 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    copperMatte: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.80, roughness: 0.34 }),
    insulBeige: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.14, roughness: 0.58 }),
    gasketBeige: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.22, roughness: 0.48 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.26, roughness: 0.40 })
  };

  // --- Custom ES6 Helical Curve (C1 vertical lead-in/lead-out into tubesheets) ---
  class HelicalCoilCurve extends THREE.Curve {
    constructor(radius, y0, y1, turns, startAngle) {
      super();
      this.radius = radius;
      this.y0 = y0;
      this.y1 = y1;
      this.turns = turns;
      this.startAngle = startAngle;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var e = 0.08;
      var a = 1 / (1 - e);
      var s;
      if (t < e) {
        s = 0.5 * a * t * t / e;
      } else if (t > 1 - e) {
        var u = 1 - t;
        s = 1 - 0.5 * a * u * u / e;
      } else {
        s = 0.5 * a * e + a * (t - e);
      }
      var ang = this.startAngle + this.turns * TWO_PI * s;
      var y = this.y0 + (this.y1 - this.y0) * t;
      return out.set(Math.sin(ang) * this.radius, y, Math.cos(ang) * this.radius);
    }
  }

  // --- Geometry & Hardware Helpers ---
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

  function addTorus(parent, r, tube, rSeg, tSeg, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.TorusGeometry(r, tube, rSeg, tSeg), material, x, y, z, rx, ry, rz);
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
      curveSegments: curveSegs || 10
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
    return addMesh(parent, makeExtrude(s, d, false, 0, 2), material, x, y, z, rx, ry, rz);
  }

  // Watertight half-cutaway revolved solid with machined cross-section end caps
  function addCutLatheSolid(parent, profile, segs, phiStart, phiLen, shellMat, cutMat) {
    var v2 = [];
    for (var i = 0; i < profile.length; i++) {
      v2.push(new THREE.Vector2(profile[i][0], profile[i][1]));
    }
    v2.push(new THREE.Vector2(profile[0][0], profile[0][1]));
    var gShell = new THREE.LatheGeometry(v2, segs, phiStart, phiLen);
    addMesh(parent, gShell, shellMat, 0, 0, 0);

    var s1 = makePolyShape(profile);
    addMesh(parent, new THREE.ShapeGeometry(s1), cutMat, 0, 0, 0, 0, phiStart - HALF_PI, 0);

    var rev = [];
    for (var j = profile.length - 1; j >= 0; j--) {
      rev.push([-profile[j][0], profile[j][1]]);
    }
    var s2 = makePolyShape(rev);
    addMesh(parent, new THREE.ShapeGeometry(s2), cutMat, 0, 0, 0, 0, (phiStart + phiLen) - PI * 1.5, 0);
  }

  // Full 360-degree revolved solid (closeLoop=true for annular rings)
  function addFullLathe(parent, profile, segs, closeLoop, material, x, y, z, rx, ry, rz) {
    var v2 = [];
    for (var i = 0; i < profile.length; i++) {
      v2.push(new THREE.Vector2(profile[i][0], profile[i][1]));
    }
    if (closeLoop) v2.push(new THREE.Vector2(profile[0][0], profile[0][1]));
    return addMesh(parent, new THREE.LatheGeometry(v2, segs), material, x, y, z, rx, ry, rz);
  }

  // Perforated horizontal circular plate (annular or solid disc with holes)
  function addPerforatedDisc(parent, rOut, rIn, thick, holes, curveSegs, material, y) {
    var s = new THREE.Shape();
    s.absarc(0, 0, rOut, 0, TWO_PI, false);
    if (rIn > 0.002) {
      var ih = new THREE.Path();
      ih.absarc(0, 0, rIn, 0, TWO_PI, true);
      s.holes.push(ih);
    }
    if (holes) {
      for (var i = 0; i < holes.length; i++) {
        var h = holes[i];
        var hp = new THREE.Path();
        hp.absarc(h[0], h[1], h[2], 0, TWO_PI, true);
        s.holes.push(hp);
      }
    }
    var g = makeExtrude(s, thick, true, Math.min(0.004, thick * 0.2), curveSegs || 14);
    return addMesh(parent, g, material, 0, y, 0, HALF_PI, 0, 0);
  }

  // Heavy hex stud nut + washer + tensioner tip sitting flush at local y=0 along dirY (+1 or -1)
  function addStudCap(parent, rStud, hNut, dirY, matBolt, matWash, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    var d = dirY || 1;
    var wH = rStud * 0.45;
    var tipH = rStud * 1.1;
    addCyl(g, rStud * 2.25, rStud * 2.35, wH, 8, matWash || mat.steelLight, 0, d * wH * 0.5, 0);
    addCyl(g, rStud * 1.85, rStud * 1.85, hNut, 6, matBolt || mat.steelBolt, 0, d * (wH + hNut * 0.5), 0);
    addCyl(g, rStud * 1.05, rStud * 1.05, tipH, 8, mat.steelMid, 0, d * (wH + hNut + tipH * 0.5), 0);
    addCyl(g, rStud * 0.85, rStud * 1.05, rStud * 0.4, 8, matBolt || mat.steelBolt, 0, d * (wH + hNut + tipH + rStud * 0.2), 0);
    parent.add(g);
    return g;
  }

  // Compact hex bolt head + washer pointing along +Y (or rotated)
  function addHexCap(parent, rStud, matBolt, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var wH = rStud * 0.4;
    var hH = rStud * 1.25;
    addCyl(g, rStud * 2.1, rStud * 2.1, wH, 8, mat.steelLight, 0, wH * 0.5, 0);
    addCyl(g, rStud * 1.75, rStud * 1.75, hH, 6, matBolt || mat.steelBolt, 0, wH + hH * 0.5, 0);
    parent.add(g);
    return g;
  }

  // Arc of vertical stud caps around vessel centerline
  function addStudArc(parent, count, rCircle, y, phi0, phi1, rStud, hNut, dirY, matBolt) {
    for (var i = 0; i < count; i++) {
      var t = count === 1 ? 0.5 : i / (count - 1);
      var a = phi0 + (phi1 - phi0) * t;
      addStudCap(parent, rStud, hNut, dirY, matBolt, mat.steelLight, Math.sin(a) * rCircle, y, Math.cos(a) * rCircle);
    }
  }

  // Welded cropped-triangular gusset rib extending radially from rInner to rOuter at azimuth phi
  function addRadialGusset(parent, rIn, rOut, yBot, yTop, thick, matGus, phi) {
    var w = rOut - rIn;
    var h = yTop - yBot;
    var s = makePolyShape([
      [0, 0], [w, 0], [w, h * 0.18], [w * 0.18, h], [0, h]
    ]);
    var g = makeExtrude(s, thick, false, 0, 2);
    var grp = new THREE.Group();
    grp.rotation.y = phi;
    // In local group, +Z is radial outward; rotate shape +X to +Z via ry = -HALF_PI
    addMesh(grp, g, matGus, 0, yBot, rIn, 0, -HALF_PI, 0);
    parent.add(grp);
    return grp;
  }

  // Forged lifting lug with drilled eye hole and cheek plates at azimuth phi
  function addLiftingLug(parent, rBase, yBase, scale, phi) {
    var grp = new THREE.Group();
    grp.rotation.y = phi;
    var s = makePolyShape([
      [-0.065 * scale, 0], [0.065 * scale, 0], [0.052 * scale, 0.11 * scale],
      [0.026 * scale, 0.145 * scale], [-0.026 * scale, 0.145 * scale], [-0.052 * scale, 0.11 * scale]
    ]);
    var hole = new THREE.Path();
    hole.absarc(0, 0.088 * scale, 0.024 * scale, 0, TWO_PI, true);
    s.holes.push(hole);
    var gLug = makeExtrude(s, 0.032 * scale, true, 0.003 * scale, 10);
    addMesh(grp, gLug, mat.steelMid, 0, yBase, rBase, 0, -HALF_PI, 0);
    // Welded base saddle pad
    addChamferBox(grp, 0.072 * scale, 0.024 * scale, 0.145 * scale, 0.008 * scale, mat.steelForged, 0, yBase + 0.012 * scale, rBase);
    // Machined eye bushing collar
    addCyl(grp, 0.034 * scale, 0.034 * scale, 0.042 * scale, 10, mat.steelBright, 0, yBase + 0.088 * scale, rBase, 0, 0, HALF_PI);
    addCyl(grp, 0.022 * scale, 0.022 * scale, 0.046 * scale, 10, mat.steelDark, 0, yBase + 0.088 * scale, rBase, 0, 0, HALF_PI);
    parent.add(grp);
  }

  // Radial forged flanged nozzle extending along +Z (rotated by phi) from rStart to rEnd
  function addRadialNozzle(parent, phi, y, rStart, rEnd, rBore, rPipe, rFlange, tFlange, nBolts, hasGasket, isBlind) {
    var grp = new THREE.Group();
    grp.rotation.y = phi;
    var len = rEnd - rStart;
    var neckEnd = rEnd - tFlange;
    var padLen = Math.min(0.055, len * 0.35);

    // Forged weld-neck barrel + reinforcement pad + flange via LatheGeometry along +Z
    var prof = [
      [rBore, rStart],
      [rPipe + 0.026, rStart],
      [rPipe + 0.022, rStart + padLen],
      [rPipe, rStart + padLen + 0.018],
      [rPipe, neckEnd - 0.014],
      [rFlange - 0.005, neckEnd],
      [rFlange, neckEnd + 0.005],
      [rFlange, rEnd - 0.005],
      [rFlange - 0.005, rEnd],
      [rBore + 0.004, rEnd],
      [rBore, rEnd - 0.004]
    ];
    addFullLathe(grp, prof, 14, true, mat.steelMid, 0, y, 0, HALF_PI, 0, 0);

    // Dark inner bore recess or bolted blind cover plate
    if (isBlind) {
      addCyl(grp, rFlange * 0.96, rFlange * 0.96, 0.016, 12, mat.steelForged, 0, y, rEnd + 0.008, HALF_PI, 0, 0);
      addCyl(grp, rPipe * 0.55, rPipe * 0.65, 0.012, 10, mat.steelBright, 0, y, rEnd + 0.020, HALF_PI, 0, 0);
    } else {
      addCyl(grp, rBore * 0.98, rBore * 0.98, len * 0.85, 10, mat.steelDark, 0, y, rStart + len * 0.45, HALF_PI, 0, 0);
      // Machined raised sealing face
      addFullLathe(grp, [
        [rBore + 0.003, rEnd], [rPipe + 0.012, rEnd],
        [rPipe + 0.012, rEnd + 0.004], [rBore + 0.003, rEnd + 0.004]
      ], 12, true, mat.steelBright, 0, y, 0, HALF_PI, 0, 0);
    }

    if (hasGasket) {
      addFullLathe(grp, [
        [rPipe + 0.004, rEnd + 0.001], [rFlange - 0.022, rEnd + 0.001],
        [rFlange - 0.022, rEnd + 0.005], [rPipe + 0.004, rEnd + 0.005]
      ], 12, true, mat.gasketBeige, 0, y, 0, HALF_PI, 0, 0);
    }

    // Flange bolt ring
    var rBolt = (rPipe + rFlange) * 0.53;
    var bRad = Math.max(0.005, (rFlange - rPipe) * 0.14);
    var bZ = isBlind ? rEnd + 0.016 : rEnd;
    for (var i = 0; i < nBolts; i++) {
      var a = (i / nBolts) * TWO_PI;
      addHexCap(grp, bRad, mat.steelBolt, Math.cos(a) * rBolt, y + Math.sin(a) * rBolt, bZ, HALF_PI, 0, 0);
      addHexCap(grp, bRad, mat.steelBolt, Math.cos(a) * rBolt, y + Math.sin(a) * rBolt, neckEnd, -HALF_PI, 0, 0);
    }
    parent.add(grp);
    return grp;
  }

  // --- Shared Dimensional Constants ---
  var R_IN = 0.59;
  var R_OUT = 0.68;
  var R_FLANGE = 0.80;
  var R_LFLANGE = 0.76;
  var Y_LOWER_SEAM = -0.62;
  var Y_UPPER_SEAM = 0.86;
  var Y_HEAD_EQ = 0.98;
  var HEAD_A_OUT = 0.68;
  var HEAD_B_OUT = 0.49;
  var HEAD_A_IN = 0.59;
  var HEAD_B_IN = 0.40;
  var PUMP_Y = 0.46;
  var PUMP_PHIS = [0.60 * PI, 0.86 * PI, 1.14 * PI, 1.40 * PI];
  var CRDM_POS = [
    [-0.28, -0.10], [-0.14, -0.10], [0.0, -0.10], [0.14, -0.10], [0.28, -0.10],
    [-0.20, -0.24], [0.0, -0.24], [0.20, -0.24]
  ];

  function headOuterY(r) {
    var k = Math.min(0.999, r / HEAD_A_OUT);
    return Y_HEAD_EQ + HEAD_B_OUT * Math.sqrt(1 - k * k);
  }

  // =========================================================================
  // 1. VESSEL (id = 'vessel') — Half-Cutaway RPV Barrel, Nozzles & Support Skirt
  // =========================================================================
  function buildVessel() {
    var g = new THREE.Group();

    // Main thick-walled half-cutaway forged cylinder with lower & upper flanges
    var shellProf = [
      [R_IN + 0.005, Y_LOWER_SEAM + 0.002],
      [R_LFLANGE - 0.006, Y_LOWER_SEAM + 0.002],
      [R_LFLANGE, Y_LOWER_SEAM + 0.008],
      [R_LFLANGE, -0.566],
      [R_LFLANGE - 0.006, -0.560],
      [R_OUT + 0.020, -0.560],
      [R_OUT, -0.495],
      [R_OUT, 0.665],
      [R_OUT + 0.025, 0.720],
      [R_FLANGE - 0.006, 0.740],
      [R_FLANGE, 0.746],
      [R_FLANGE, Y_UPPER_SEAM - 0.006],
      [R_FLANGE - 0.006, Y_UPPER_SEAM],
      [R_IN + 0.006, Y_UPPER_SEAM],
      [R_IN, Y_UPPER_SEAM - 0.006],
      [R_IN, Y_LOWER_SEAM + 0.008]
    ];
    addCutLatheSolid(g, shellProf, 16, CUT_START, CUT_SPAN, mat.steelForged, mat.steelCut);

    // Internal stainless steel cladding liner & core-barrel hold-down ledge
    var cladProf = [
      [R_IN - 0.022, Y_LOWER_SEAM + 0.004],
      [R_IN - 0.001, Y_LOWER_SEAM + 0.004],
      [R_IN - 0.001, Y_UPPER_SEAM - 0.014],
      [R_IN - 0.012, Y_UPPER_SEAM - 0.014],
      [R_IN - 0.012, -0.565],
      [R_IN - 0.022, -0.575]
    ];
    addCutLatheSolid(g, cladProf, 16, CUT_START, CUT_SPAN, mat.steelClad, mat.steelLight);

    // Recessed double O-ring gasket strip on upper flange seating face (y = +0.86)
    var gaskProf = [
      [0.625, Y_UPPER_SEAM - 0.001], [0.665, Y_UPPER_SEAM - 0.001],
      [0.665, Y_UPPER_SEAM + 0.003], [0.625, Y_UPPER_SEAM + 0.003]
    ];
    addCutLatheSolid(g, gaskProf, 16, CUT_START, CUT_SPAN, mat.gasketBeige, mat.gasketBeige);

    // Exterior recessed beige thermal-insulation blanket + 3 stainless tension bands
    var insProf = [
      [R_OUT + 0.002, -0.42], [R_OUT + 0.014, -0.41],
      [R_OUT + 0.014, 0.28], [R_OUT + 0.002, 0.29]
    ];
    addCutLatheSolid(g, insProf, 16, CUT_START + 0.04, CUT_SPAN - 0.08, mat.insulBeige, mat.insulBeige);

    var bandYs = [-0.36, -0.06, 0.22];
    for (var bi = 0; bi < bandYs.length; bi++) {
      var by = bandYs[bi];
      var bProf = [
        [R_OUT + 0.013, by - 0.016], [R_OUT + 0.025, by - 0.014],
        [R_OUT + 0.025, by + 0.014], [R_OUT + 0.013, by + 0.016]
      ];
      addCutLatheSolid(g, bProf, 16, CUT_START + 0.02, CUT_SPAN - 0.04, mat.steelBright, mat.steelMid);
      // Tension buckle clips near cut edges
      for (var sx = -1; sx <= 1; sx += 2) {
        addChamferBox(g, 0.028, 0.040, 0.030, 0.005, mat.steelDark, sx * (R_OUT + 0.024), by, -0.04);
      }
    }

    // Internal SG & core-barrel radial alignment keys welded to inner vessel wall
    var keyPhis = [0.66 * PI, 1.0 * PI, 1.34 * PI];
    var keyYs = [-0.52, -0.10, 0.36];
    for (var ki = 0; ki < keyPhis.length; ki++) {
      var kp = keyPhis[ki];
      for (var ky = 0; ky < keyYs.length; ky++) {
        var kg = new THREE.Group();
        kg.rotation.y = kp;
        addChamferBox(kg, 0.042, 0.056, 0.022, 0.005, mat.steelMid, 0, keyYs[ky], R_IN - 0.020);
        addBox(kg, 0.016, 0.044, 0.010, mat.steelDark, 0, keyYs[ky], R_IN - 0.032);
        g.add(kg);
      }
    }

    // Lower mating flange upper hex bolts (sitting cleanly above y = -0.56)
    addStudArc(g, 11, 0.725, -0.560, 0.56 * PI, 1.44 * PI, 0.012, 0.022, 1, mat.steelBolt);

    // Forged Support Skirt (attached outside lower vessel shoulder, descending to y = -1.86)
    var skirtProf = [
      [R_OUT + 0.018, -0.490],
      [0.770, -0.515],
      [0.835, -0.585],
      [0.835, -0.640],
      [0.855, -1.795],
      [0.945, -1.795],
      [0.952, -1.802],
      [0.952, -1.854],
      [0.945, -1.860],
      [0.765, -1.860],
      [0.758, -1.854],
      [0.758, -1.802],
      [0.765, -1.795],
      [0.805, -1.795],
      [0.785, -0.640],
      [0.785, -0.585],
      [0.755, -0.555],
      [R_OUT + 0.008, -0.540]
    ];
    addCutLatheSolid(g, skirtProf, 16, CUT_START, CUT_SPAN, mat.steelDark, mat.steelCut);

    // Mid-height stiffening ring around outer skirt wall
    var skRing = [
      [0.840, -1.24], [0.878, -1.23], [0.878, -1.17], [0.840, -1.16]
    ];
    addCutLatheSolid(g, skRing, 16, CUT_START, CUT_SPAN, mat.steelMid, mat.steelBright);

    // 7 welded radial gusset ribs on support skirt base + 10 anchor bolts on base flange
    for (var gi = 0; gi < 7; gi++) {
      var gPhi = 0.56 * PI + (0.88 * PI * gi) / 6;
      addRadialGusset(g, 0.850, 0.942, -1.795, -1.56, 0.020, mat.steelMid, gPhi);
    }
    addStudArc(g, 10, 0.902, -1.795, 0.55 * PI, 1.45 * PI, 0.014, 0.026, 1, mat.steelBolt);

    // 3 framed ventilation/inspection port bosses around rear skirt wall
    var portPhis = [0.72 * PI, 1.0 * PI, 1.28 * PI];
    for (var pi = 0; pi < portPhis.length; pi++) {
      var pg = new THREE.Group();
      pg.rotation.y = portPhis[pi];
      addCyl(pg, 0.088, 0.094, 0.042, 12, mat.steelMid, 0, -1.48, 0.848, HALF_PI, 0, 0);
      addCyl(pg, 0.062, 0.062, 0.048, 12, mat.steelDark, 0, -1.48, 0.850, HALF_PI, 0, 0);
      addTorus(pg, 0.078, 0.009, 6, 12, mat.steelBright, 0, -1.48, 0.870);
      g.add(pg);
    }

    // 4 Forged Pump Mounting Nozzles at y = +0.46 (mating flush at r = 0.758)
    for (var mi = 0; mi < PUMP_PHIS.length; mi++) {
      addRadialNozzle(g, PUMP_PHIS[mi], PUMP_Y, R_IN + 0.008, 0.758, 0.072, 0.104, 0.136, 0.024, 6, true, false);
    }

    // 2 Main Steam Outlet Nozzles (upper SG zone, y = +0.10)
    addRadialNozzle(g, 0.73 * PI, 0.10, R_IN + 0.008, 0.88, 0.044, 0.068, 0.102, 0.022, 6, true, false);
    addRadialNozzle(g, 1.27 * PI, 0.10, R_IN + 0.008, 0.88, 0.044, 0.068, 0.102, 0.022, 6, true, false);

    // 2 Feedwater Inlet Nozzles (lower SG zone, y = -0.34)
    addRadialNozzle(g, 0.73 * PI, -0.34, R_IN + 0.008, 0.86, 0.034, 0.054, 0.086, 0.020, 6, true, false);
    addRadialNozzle(g, 1.27 * PI, -0.34, R_IN + 0.008, 0.86, 0.034, 0.054, 0.086, 0.020, 6, true, false);

    // 2 Rear Safety Injection & Instrumentation Nozzles (phi = PI, -Z)
    addRadialNozzle(g, PI, -0.06, R_IN + 0.008, 0.85, 0.026, 0.044, 0.074, 0.018, 6, false, true);
    addRadialNozzle(g, PI, 0.24, R_IN + 0.008, 0.83, 0.022, 0.038, 0.066, 0.016, 6, false, true);

    parts.push({ id: 'vessel', obj: g, ex: [0, 0, -0.88] });
  }

  // =========================================================================
  // 2. HEAD (id = 'head') — Upper Closure Dome, Main Flange & Circle of Studs
  // =========================================================================
  function buildHead() {
    var g = new THREE.Group();
    var nArc = 10;

    // Build CCW profile for upper flange + ellipsoidal closure dome
    var headProf = [
      [R_IN + 0.006, Y_UPPER_SEAM + 0.002],
      [R_FLANGE - 0.006, Y_UPPER_SEAM + 0.002],
      [R_FLANGE, Y_UPPER_SEAM + 0.008],
      [R_FLANGE, Y_HEAD_EQ - 0.006],
      [R_FLANGE - 0.006, Y_HEAD_EQ],
      [HEAD_A_OUT + 0.022, Y_HEAD_EQ],
      [HEAD_A_OUT, Y_HEAD_EQ + 0.020]
    ];
    for (var i = 1; i <= nArc; i++) {
      var ang = (i / nArc) * HALF_PI;
      var ro = Math.max(0.005, HEAD_A_OUT * Math.cos(ang));
      var yo = Y_HEAD_EQ + HEAD_B_OUT * Math.sin(ang);
      if (i === 1 && yo <= Y_HEAD_EQ + 0.022) continue;
      headProf.push([ro, yo]);
    }
    headProf.push([0.005, Y_HEAD_EQ + HEAD_B_IN]);
    for (var j = nArc - 1; j >= 0; j--) {
      var ang2 = (j / nArc) * HALF_PI;
      var ri = Math.max(0.005, HEAD_A_IN * Math.cos(ang2));
      var yi = Y_HEAD_EQ + HEAD_B_IN * Math.sin(ang2);
      headProf.push([ri, yi]);
    }
    headProf.push([R_IN, Y_UPPER_SEAM + 0.008]);
    addCutLatheSolid(g, headProf, 16, CUT_START, CUT_SPAN, mat.steelMid, mat.steelCut);

    // Inner stainless dome cladding band along lower head knuckle
    var innerProf = [
      [R_IN - 0.010, Y_UPPER_SEAM + 0.012],
      [R_IN - 0.001, Y_UPPER_SEAM + 0.012],
      [R_IN - 0.001, Y_HEAD_EQ + 0.02],
      [R_IN - 0.010, Y_HEAD_EQ + 0.02]
    ];
    addCutLatheSolid(g, innerProf, 16, CUT_START, CUT_SPAN, mat.steelClad, mat.steelLight);

    // Outer beige thermal insulation cap hugging rear dome curve (below CRDM nozzle zone)
    var capProf = [];
    for (var c = 2; c <= 6; c++) {
      var ca = (c / 10) * HALF_PI;
      capProf.push([(HEAD_A_OUT + 0.015) * Math.cos(ca), Y_HEAD_EQ + (HEAD_B_OUT + 0.015) * Math.sin(ca)]);
    }
    for (var c2 = 6; c2 >= 2; c2--) {
      var ca2 = (c2 / 10) * HALF_PI;
      capProf.push([(HEAD_A_OUT + 0.003) * Math.cos(ca2), Y_HEAD_EQ + (HEAD_B_OUT + 0.003) * Math.sin(ca2)]);
    }
    addCutLatheSolid(g, capProf, 14, CUT_START + 0.08, CUT_SPAN - 0.16, mat.insulBeige, mat.insulBeige);

    // Machined flange outer bevel collar & alignment index lugs
    for (var al = 0; al < 3; al++) {
      var ap = 0.65 * PI + al * 0.35 * PI;
      var ag = new THREE.Group();
      ag.rotation.y = ap;
      addChamferBox(ag, 0.068, 0.044, 0.036, 0.007, mat.steelDark, 0, Y_UPPER_SEAM + 0.060, R_FLANGE + 0.010);
      addCyl(ag, 0.012, 0.012, 0.064, 8, mat.steelBright, 0, Y_UPPER_SEAM + 0.060, R_FLANGE + 0.014);
      g.add(ag);
    }

    // Circle of 13 heavy main reactor closure flange studs/nuts (loop-generated)
    var nStuds = 13;
    var rStudCircle = 0.742;
    for (var si = 0; si < nStuds; si++) {
      var sp = 0.54 * PI + (0.92 * PI * si) / (nStuds - 1);
      var sx = Math.sin(sp) * rStudCircle;
      var sz = Math.cos(sp) * rStudCircle;
      // Forged seating boss pad on top of flange
      addCyl(g, 0.036, 0.040, 0.010, 10, mat.steelDark, sx, Y_HEAD_EQ + 0.005, sz);
      // Heavy stud nut, spherical washer & tensioner extension
      addStudCap(g, 0.015, 0.044, 1, mat.steelBolt, mat.steelBright, sx, Y_HEAD_EQ + 0.010, sz);
    }

    // 3 Forged Head Lifting Lugs (equally spaced around upper dome shoulder)
    var lugPhis = [0.68 * PI, 1.0 * PI, 1.32 * PI];
    for (var li = 0; li < lugPhis.length; li++) {
      addLiftingLug(g, 0.65, Y_HEAD_EQ + 0.06, 1.05, lugPhis[li]);
    }

    // 8 Forged CRDM Penetration Nozzle Stubs welded into head crown (up to y = 1.478)
    for (var ci = 0; ci < CRDM_POS.length; ci++) {
      var cx = CRDM_POS[ci][0];
      var cz = CRDM_POS[ci][1];
      var cr = Math.sqrt(cx * cx + cz * cz);
      var ySurf = headOuterY(cr);
      var yTop = 1.478;
      var stubH = Math.max(0.032, yTop - (ySurf - 0.035));
      var yMid = yTop - stubH * 0.5;
      // Weld build-up collar at dome intersection
      addCyl(g, 0.034, 0.044, 0.026, 10, mat.steelForged, cx, ySurf - 0.004, cz);
      // Nozzle standpipe barrel
      addCyl(g, 0.028, 0.028, stubH, 10, mat.steelLight, cx, yMid, cz);
      // Top mating flange & gasket seat (flush with crdm at y = 1.482)
      addCyl(g, 0.044, 0.042, 0.016, 10, mat.steelMid, cx, yTop - 0.008, cz);
      addCyl(g, 0.032, 0.032, 0.004, 10, mat.gasketBeige, cx, yTop, cz);
      addCyl(g, 0.016, 0.016, 0.018, 8, mat.steelDark, cx, yTop - 0.007, cz);
    }

    // Rear dome head-vent nozzle stub (between CRDM rear row and outer shoulder)
    addCyl(g, 0.020, 0.026, 0.056, 10, mat.steelLight, 0, 1.375, -0.39, -0.52, 0, 0);
    addCyl(g, 0.032, 0.032, 0.014, 10, mat.steelBright, 0, 1.402, -0.405, -0.52, 0, 0);

    parts.push({ id: 'head', obj: g, ex: [0, 0.84, -0.58] });
  }

  // =========================================================================
  // 3. CORE (id = 'core') — Lower Vessel Barrel, Core Shroud & Fuel Grid
  // =========================================================================
  function buildCore() {
    var g = new THREE.Group();
    var yEq = -1.30;
    var nArc = 9;

    // Lower thick-walled half-cutaway barrel + ellipsoidal bottom head + mating flange
    var botProf = [
      [0.005, yEq - 0.42],
      [0.005, yEq - 0.50]
    ];
    for (var i = 1; i <= nArc; i++) {
      var a = (i / nArc) * HALF_PI;
      botProf.push([Math.max(0.005, R_OUT * Math.sin(a)), yEq - 0.50 * Math.cos(a)]);
    }
    botProf.push(
      [R_OUT, -0.745],
      [R_OUT + 0.022, -0.690],
      [R_LFLANGE - 0.006, -0.682],
      [R_LFLANGE, -0.676],
      [R_LFLANGE, Y_LOWER_SEAM - 0.008],
      [R_LFLANGE - 0.006, Y_LOWER_SEAM - 0.002],
      [R_IN + 0.006, Y_LOWER_SEAM - 0.002],
      [R_IN, Y_LOWER_SEAM - 0.008],
      [R_IN, yEq]
    );
    for (var j = nArc - 1; j >= 1; j--) {
      var a2 = (j / nArc) * HALF_PI;
      botProf.push([Math.max(0.005, R_IN * Math.sin(a2)), yEq - 0.42 * Math.cos(a2)]);
    }
    addCutLatheSolid(g, botProf, 16, CUT_START, CUT_SPAN, mat.steelForged, mat.steelCut);

    // Mating flange beige metallic spiral gasket ring at y = -0.622
    addCutLatheSolid(g, [
      [0.622, Y_LOWER_SEAM - 0.002], [0.662, Y_LOWER_SEAM - 0.002],
      [0.662, Y_LOWER_SEAM + 0.001], [0.622, Y_LOWER_SEAM + 0.001]
    ], 16, CUT_START, CUT_SPAN, mat.gasketBeige, mat.gasketBeige);

    // Lower mating flange underside nuts (aligned with vessel's 11 lower bolts)
    addStudArc(g, 11, 0.725, -0.682, 0.56 * PI, 1.44 * PI, 0.012, 0.022, -1, mat.steelBolt);

    // 5 Bottom-Head In-Core Instrumentation (ICI) stub nozzles on uncut bottom dome
    var iciPos = [[0, -0.06], [-0.20, -0.14], [0.20, -0.14], [-0.14, -0.32], [0.14, -0.32]];
    for (var ii = 0; ii < iciPos.length; ii++) {
      var ix = iciPos[ii][0];
      var iz = iciPos[ii][1];
      var ir = Math.sqrt(ix * ix + iz * iz);
      var iy = yEq - 0.50 * Math.sqrt(1 - (ir / R_OUT) * (ir / R_OUT));
      addCyl(g, 0.022, 0.018, 0.065, 8, mat.steelLight, ix, iy - 0.026, iz);
      addCyl(g, 0.030, 0.030, 0.014, 8, mat.steelMid, ix, iy - 0.058, iz);
      addCyl(g, 0.012, 0.012, 0.016, 6, mat.steelBolt, ix, iy - 0.070, iz);
    }

    // Half-Cutaway Stainless Core Support Barrel (R = 0.49..0.535, leaving downcomer annulus)
    var barrelProf = [
      [0.490, -1.460],
      [0.535, -1.460],
      [0.535, -0.710],
      [0.578, -0.690],
      [0.578, -0.666],
      [0.490, -0.666]
    ];
    addCutLatheSolid(g, barrelProf, 16, CUT_START, CUT_SPAN, mat.steelLight, mat.steelBright);

    // Flow-equalizer perforated collar bands around lower core barrel skirt
    for (var fp = 0; fp < 7; fp++) {
      var fa = 0.58 * PI + (0.84 * PI * fp) / 6;
      var fg = new THREE.Group();
      fg.rotation.y = fa;
      addCyl(fg, 0.026, 0.026, 0.052, 8, mat.steelDark, 0, -1.41, 0.512, HALF_PI, 0, 0);
      g.add(fg);
    }

    // Lower Plenum Energy-Absorbing Support Columns & Flow-Distributor Plate
    addPerforatedDisc(g, 0.36, 0, 0.024, [
      [0.16, 0.16, 0.042], [-0.16, 0.16, 0.042], [0.16, -0.16, 0.042], [-0.16, -0.16, 0.042], [0, 0, 0.052]
    ], 14, mat.steelMid, -1.58);
    var colOff = [[-0.26, -0.18], [0.26, -0.18], [-0.18, 0.22], [0.18, 0.22]];
    for (var ci = 0; ci < colOff.length; ci++) {
      addCyl(g, 0.028, 0.034, 0.18, 8, mat.steelMid, colOff[ci][0], -1.51, colOff[ci][1]);
      addCyl(g, 0.044, 0.044, 0.018, 8, mat.steelBright, colOff[ci][0], -1.43, colOff[ci][1]);
    }

    // Thick Perforated Lower Core Support Plate (y = -1.42..-1.38)
    var plateHoles = [];
    for (var ph = 0; ph < 8; ph++) {
      var pa = (ph / 8) * TWO_PI;
      plateHoles.push([Math.cos(pa) * 0.38, Math.sin(pa) * 0.38, 0.028]);
    }
    addPerforatedDisc(g, 0.490, 0, 0.040, plateHoles, 16, mat.steelBright, -1.40);

    // Upper Core Alignment Rim (annular ring at y = -0.70..-0.666 leaving fuel tops visible)
    addFullLathe(g, [
      [0.435, -0.700], [0.490, -0.700], [0.490, -0.666], [0.435, -0.666]
    ], 16, true, mat.steelBright, 0, 0, 0);

    // Stepped Core Baffle Former Rings hugging the back half of the cruciform fuel array
    var formYs = [-1.28, -1.04, -0.80];
    for (var fi = 0; fi < formYs.length; fi++) {
      var fy = formYs[fi];
      addCutLatheSolid(g, [
        [0.422, fy - 0.012], [0.488, fy - 0.012], [0.488, fy + 0.012], [0.422, fy + 0.012]
      ], 14, CUT_START, CUT_SPAN, mat.steelMid, mat.steelBright);
    }
    // Vertical core-shroud corner baffle plates on back inner periphery
    var bafPos = [[-0.37, -0.22], [0.37, -0.22], [-0.22, -0.37], [0.22, -0.37]];
    for (var bpi = 0; bpi < bafPos.length; bpi++) {
      addBox(g, 0.022, 0.64, 0.14, mat.steelDark, bafPos[bpi][0], -1.04, bafPos[bpi][1], 0, bpi < 2 ? 0.35 : 1.22, 0);
    }

    // 21 Square-Lattice Fuel Assemblies (5x5 cruciform minus 4 corners, crisp grid gaps)
    var pitch = 0.145;
    var yFuelBot = -1.38;
    var yFuelTop = -0.70;
    var fuelH = yFuelTop - yFuelBot;
    var yFuelMid = (yFuelBot + yFuelTop) * 0.5;
    var gridYs = [-1.22, -1.04, -0.86];

    for (var gx = -2; gx <= 2; gx++) {
      for (var gz = -2; gz <= 2; gz++) {
        if (Math.abs(gx) === 2 && Math.abs(gz) === 2) continue;
        var fx = gx * pitch;
        var fz = gz * pitch;
        var isAlt = ((gx + gz + 8) % 2 === 0);

        // Main fuel-rod bundle core prism (alternating subtle steel tones for crisp checkerboard grid)
        addBox(g, 0.112, fuelH - 0.08, 0.112, isAlt ? mat.steelDark : mat.steelForged, fx, yFuelMid, fz);

        // 4 vertical corner rod/channel flutes creating crisp architectural shadow lines
        for (var cx = -1; cx <= 1; cx += 2) {
          for (var cz = -1; cz <= 1; cz += 2) {
            addBox(g, 0.018, fuelH - 0.06, 0.018, mat.steelLight, fx + cx * 0.054, yFuelMid, fz + cz * 0.054);
          }
        }

        // 3 horizontal machined spacer-grid straps per assembly (mid grid gets thin beige oxide/spring band)
        for (var gi = 0; gi < gridYs.length; gi++) {
          var gMat = (gi === 1) ? mat.insulBeige : mat.steelBright;
          var gH = (gi === 1) ? 0.014 : 0.020;
          addBox(g, 0.130, gH, 0.130, gMat, fx, gridYs[gi], fz);
        }

        // Bottom fuel nozzle foot seated on lower core support plate
        addBox(g, 0.126, 0.036, 0.126, mat.steelMid, fx, yFuelBot + 0.018, fz);

        // Top fuel nozzle adapter box + raised handling square rim
        addBox(g, 0.126, 0.038, 0.126, mat.steelBright, fx, yFuelTop - 0.024, fz);
        addBox(g, 0.088, 0.016, 0.088, mat.steelDark, fx, yFuelTop - 0.004, fz);

        // Control-rod guide thimble sockets on front & center assemblies
        if (gz >= 0 && Math.abs(gx) <= 1) {
          addCyl(g, 0.011, 0.011, 0.020, 6, mat.steelBolt, fx - 0.026, yFuelTop + 0.006, fz - 0.026);
          addCyl(g, 0.011, 0.011, 0.020, 6, mat.steelBolt, fx + 0.026, yFuelTop + 0.006, fz + 0.026);
        }
      }
    }

    parts.push({ id: 'core', obj: g, ex: [0, -0.88, 0.12] });
  }

  // =========================================================================
  // 4. RISER (id = 'riser') — Central Hot-Leg Riser Column & Core Internals
  // =========================================================================
  function buildRiser() {
    var g = new THREE.Group();

    // Central half-cutaway riser barrel with lower transition cone & upper bell-mouth
    var riserProf = [
      [0.440, -0.660],
      [0.480, -0.660],
      [0.480, -0.625],
      [0.440, -0.605],
      [0.265, -0.530],
      [0.265, 0.430],
      [0.355, 0.475],
      [0.360, 0.495],
      [0.320, 0.495],
      [0.225, 0.440],
      [0.225, -0.530],
      [0.405, -0.620],
      [0.440, -0.630]
    ];
    addCutLatheSolid(g, riserProf, 16, CUT_START, CUT_SPAN, mat.steelMid, mat.steelCut);

    // Lower upper-core support ring (full perforated structural flange at y = -0.648)
    var supHoles = [];
    for (var sh = 0; sh < 6; sh++) {
      var sa = (sh / 6) * TWO_PI + 0.26;
      supHoles.push([Math.cos(sa) * 0.34, Math.sin(sa) * 0.34, 0.036]);
    }
    addPerforatedDisc(g, 0.475, 0.215, 0.026, supHoles, 16, mat.steelLight, -0.645);

    // 6 radial lower transition gusset ribs + 6 structural core-hold-down tie columns
    for (var ri = 0; ri < 6; ri++) {
      var rp = 0.56 * PI + (0.88 * PI * ri) / 5;
      addRadialGusset(g, 0.265, 0.460, -0.632, -0.525, 0.018, mat.steelBright, rp);
      var tx = Math.sin(rp) * 0.395;
      var tz = Math.cos(rp) * 0.395;
      addCyl(g, 0.016, 0.018, 0.115, 8, mat.steelBright, tx, -0.585, tz);
      addCyl(g, 0.024, 0.024, 0.016, 8, mat.steelDark, tx, -0.628, tz);
    }

    // 7 Internal Slotted Control-Rod Guide Columns running vertically inside the riser
    var guidePos = [[0, 0]];
    for (var gp = 0; gp < 6; gp++) {
      var ga = (gp / 6) * TWO_PI;
      guidePos.push([Math.sin(ga) * 0.125, Math.cos(ga) * 0.125]);
    }
    var cardYs = [-0.46, -0.18, 0.10, 0.36];
    for (var gi = 0; gi < guidePos.length; gi++) {
      var gx = guidePos[gi][0];
      var gz = guidePos[gi][1];
      // Slotted guide column barrel
      addCyl(g, 0.021, 0.021, 1.14, 8, mat.steelLight, gx, -0.05, gz);
      // Top & bottom machined guide-tube sockets
      addCyl(g, 0.030, 0.026, 0.034, 8, mat.steelBright, gx, -0.615, gz);
      addCyl(g, 0.028, 0.028, 0.030, 8, mat.steelBright, gx, 0.520, gz);
      // 4 cruciform guide-card stabilizer collars along each column
      for (var cy = 0; cy < cardYs.length; cy++) {
        addBox(g, 0.056, 0.012, 0.016, mat.steelDark, gx, cardYs[cy], gz);
        addBox(g, 0.016, 0.012, 0.056, mat.steelDark, gx, cardYs[cy], gz);
      }
    }

    // Internal horizontal guide-column spacer spiders (at y = -0.32 and y = +0.24)
    var spYs = [-0.32, 0.24];
    for (var si = 0; si < spYs.length; si++) {
      addFullLathe(g, [
        [0.185, spYs[si] - 0.010], [0.224, spYs[si] - 0.010],
        [0.224, spYs[si] + 0.010], [0.185, spYs[si] + 0.010]
      ], 14, true, mat.steelBright, 0, 0, 0);
    }

    // Upper Flow-Turnaround Discharge Hood (y = +0.47..+0.585, directs coolant radially to pumps/SG)
    var topHoles = [];
    for (var th = 0; th < 6; th++) {
      var ta = (th / 6) * TWO_PI;
      topHoles.push([Math.sin(ta) * 0.125, Math.cos(ta) * 0.125, 0.026]);
    }
    addPerforatedDisc(g, 0.370, 0.034, 0.028, topHoles, 16, mat.steelBright, 0.568);
    // Bolted upper collar ring & alignment dowel pins
    addFullLathe(g, [
      [0.325, 0.554], [0.378, 0.554], [0.378, 0.584], [0.325, 0.584]
    ], 16, true, mat.steelMid, 0, 0, 0);
    for (var di = 0; di < 8; di++) {
      var da = (di / 8) * TWO_PI;
      // 8 radial flow-turning discharge vanes between lower bell (y=0.485) and upper hood plate (y=0.555)
      var vg = new THREE.Group();
      vg.rotation.y = da;
      addChamferBox(vg, 0.014, 0.072, 0.135, 0.004, mat.steelForged, 0, 0.520, 0.285);
      addHexCap(vg, 0.008, mat.steelBolt, 0, 0.584, 0.352);
      g.add(vg);
    }

    // Exterior radial seismic spacer fins (R = 0.265..0.298, safely inside sg R_in = 0.312)
    var finYs = [-0.34, 0.0, 0.32];
    var finPhis = [0.58 * PI, 0.86 * PI, 1.14 * PI, 1.42 * PI];
    for (var fy = 0; fy < finYs.length; fy++) {
      for (var fp = 0; fp < finPhis.length; fp++) {
        var fg = new THREE.Group();
        fg.rotation.y = finPhis[fp];
        addChamferBox(fg, 0.018, 0.095, 0.036, 0.005, mat.steelLight, 0, finYs[fy], 0.280);
        addBox(fg, 0.020, 0.072, 0.006, mat.insulBeige, 0, finYs[fy], 0.298);
        g.add(fg);
      }
    }

    parts.push({ id: 'riser', obj: g, ex: [0, -0.06, 0.06] });
  }

  // =========================================================================
  // 5. STEAM GENERATOR (id = 'sg') — Integral Helical-Coil Bundle & Tubesheets
  // =========================================================================
  function buildSteamGen() {
    var g = new THREE.Group();
    var yBotSheet = -0.46;
    var yCoilBot = -0.40;
    var yCoilTop = 0.34;
    var yTopSheet = 0.40;

    // Lower Forged Annular Tube Sheet (Feedwater distribution plate, y = -0.46..-0.40)
    var botSheetProf = [
      [0.316, yBotSheet + 0.005], [0.322, yBotSheet], [0.548, yBotSheet], [0.556, yBotSheet + 0.006],
      [0.556, yCoilBot - 0.006], [0.548, yCoilBot], [0.322, yCoilBot], [0.316, yCoilBot - 0.005]
    ];
    addFullLathe(g, botSheetProf, 18, true, mat.steelLight, 0, 0, 0);

    // Upper Forged Annular Tube Sheet (Steam collector plate, y = +0.34..+0.40)
    var topSheetProf = [
      [0.316, yCoilTop + 0.005], [0.322, yCoilTop], [0.548, yCoilTop], [0.556, yCoilTop + 0.006],
      [0.556, yTopSheet - 0.006], [0.548, yTopSheet], [0.322, yTopSheet], [0.316, yTopSheet - 0.005]
    ];
    addFullLathe(g, topSheetProf, 18, true, mat.steelLight, 0, 0, 0);

    // Machined chamfered header sealing rings & perimeter clamping bolts on both tube sheets
    addTorus(g, 0.435, 0.012, 6, 18, mat.gasketBeige, 0, yTopSheet + 0.002, 0, HALF_PI, 0, 0);
    addTorus(g, 0.435, 0.012, 6, 18, mat.gasketBeige, 0, yBotSheet - 0.002, 0, HALF_PI, 0, 0);
    for (var bi = 0; bi < 12; bi++) {
      var ba = (bi / 12) * TWO_PI;
      var bx = Math.sin(ba) * 0.530;
      var bz = Math.cos(ba) * 0.530;
      addHexCap(g, 0.008, mat.steelBolt, bx, yTopSheet, bz);
      addHexCap(g, 0.008, mat.steelBolt, bx, yBotSheet, bz, PI, 0, 0);
    }

    // 2 Upper Steam Header Collector Boxes & 2 Lower Feedwater Header Plenums (matching vessel nozzles)
    var hdrPhis = [0.73 * PI, 1.27 * PI];
    for (var hi = 0; hi < hdrPhis.length; hi++) {
      var hg = new THREE.Group();
      hg.rotation.y = hdrPhis[hi];
      // Upper steam collector chamber sitting cleanly flush with outer tubesheet rim
      addChamferBox(hg, 0.145, 0.072, 0.072, 0.010, mat.steelMid, 0, yTopSheet - 0.025, 0.525);
      addCyl(hg, 0.036, 0.036, 0.038, 10, mat.steelBright, 0, yTopSheet - 0.025, 0.554, HALF_PI, 0, 0);
      // Lower feedwater manifold box
      addChamferBox(hg, 0.130, 0.064, 0.068, 0.009, mat.steelMid, 0, yBotSheet + 0.028, 0.525);
      addCyl(hg, 0.028, 0.028, 0.036, 10, mat.steelBright, 0, yBotSheet + 0.028, 0.554, HALF_PI, 0, 0);
      g.add(hg);
    }

    // Half-Cutaway Outer SG Flow Shroud & Inner Thermal Liner (back half only to expose coils!)
    addCutLatheSolid(g, [
      [0.542, yCoilBot], [0.558, yCoilBot], [0.558, yCoilTop], [0.542, yCoilTop]
    ], 16, CUT_START, CUT_SPAN, mat.steelMid, mat.steelBright);
    addCutLatheSolid(g, [
      [0.312, yCoilBot], [0.326, yCoilBot], [0.326, yCoilTop], [0.312, yCoilTop]
    ], 16, CUT_START, CUT_SPAN, mat.steelForged, mat.steelBright);

    // Circumferential flow-baffle seal bands on outer shroud
    var shYs = [-0.22, -0.03, 0.16];
    for (var sy = 0; sy < shYs.length; sy++) {
      addCutLatheSolid(g, [
        [0.558, shYs[sy] - 0.012], [0.566, shYs[sy] - 0.010],
        [0.566, shYs[sy] + 0.010], [0.558, shYs[sy] + 0.012]
      ], 16, CUT_START, CUT_SPAN, mat.steelBright, mat.steelBright);
    }

    // 3 Concentric Layers of Counter-Wound Copper Helical Steam-Generator Tubes (13 tubes total)
    var layers = [
      { r: 0.365, count: 4, turns: 2.25, phase: 0.15, mat: mat.copper },
      { r: 0.430, count: 4, turns: -2.25, phase: 0.55, mat: mat.copperMatte },
      { r: 0.495, count: 5, turns: 2.25, phase: 0.25, mat: mat.copper }
    ];
    for (var li = 0; li < layers.length; li++) {
      var lay = layers[li];
      for (var ti = 0; ti < lay.count; ti++) {
        var ang0 = lay.phase + (ti / lay.count) * TWO_PI;
        var curve = new HelicalCoilCurve(lay.r, yCoilBot, yCoilTop, lay.turns, ang0);
        var tubeGeom = new THREE.TubeGeometry(curve, 48, 0.0125, 6, false);
        addMesh(g, tubeGeom, lay.mat, 0, 0, 0);

        // Machined tube-to-tubesheet weld ferrules at bottom & top terminations
        var p0 = curve.getPoint(0);
        var p1 = curve.getPoint(1);
        addCyl(g, 0.018, 0.019, 0.022, 8, mat.steelBright, p0.x, yCoilBot + 0.010, p0.z);
        addCyl(g, 0.019, 0.018, 0.022, 8, mat.steelBright, p1.x, yCoilTop - 0.010, p1.z);
      }
    }

    // 6 Radial Inter-Layer Anti-Vibration Tube-Support Comb Columns (placed cleanly in radial gaps)
    var laneRs = [0.339, 0.397, 0.462, 0.525];
    var combH = yCoilTop - yCoilBot;
    var combMidY = (yCoilBot + yCoilTop) * 0.5;
    for (var ci = 0; ci < 6; ci++) {
      var ca = (ci / 6) * TWO_PI + 0.26;
      var cg = new THREE.Group();
      cg.rotation.y = ca;
      for (var lr = 0; lr < laneRs.length; lr++) {
        addBox(cg, 0.010, combH, 0.018, mat.steelDark, 0, combMidY, laneRs[lr]);
        // Thin beige anti-wear damping strips on inner/outer faces of mid spacer bars
        if (lr === 1 || lr === 2) {
          addBox(cg, 0.014, combH - 0.08, 0.005, mat.insulBeige, 0, combMidY, laneRs[lr]);
        }
      }
      // Top & bottom radial tie cleats bolting comb lanes to tube sheets
      addChamferBox(cg, 0.022, 0.018, 0.215, 0.004, mat.steelBright, 0, yCoilBot + 0.012, 0.432);
      addChamferBox(cg, 0.022, 0.018, 0.215, 0.004, mat.steelBright, 0, yCoilTop - 0.012, 0.432);
      g.add(cg);
    }

    parts.push({ id: 'sg', obj: g, ex: [0, 0.06, 1.20] });
  }

  // =========================================================================
  // 6. PRESSURIZER (id = 'pzr') — Upper Chamber, Copper Heaters & Safety Valve
  // =========================================================================
  function addPressurizerValve(parent, isSafety, x, yBase, z) {
    var vg = new THREE.Group();
    vg.position.set(x, yBase, z);

    // Bolted base mounting flange + 4 corner bolts + beige gasket
    addCyl(vg, 0.046, 0.048, 0.014, 12, mat.steelMid, 0, 0.007, 0);
    addCyl(vg, 0.036, 0.036, 0.004, 10, mat.gasketBeige, 0, 0.015, 0);
    for (var bi = 0; bi < 4; bi++) {
      var ba = (bi / 4) * TWO_PI + 0.4;
      addHexCap(vg, 0.005, mat.steelBolt, Math.cos(ba) * 0.036, 0.014, Math.sin(ba) * 0.036);
    }

    // Forged ribbed valve body (LatheGeometry)
    var bodyProf = [
      [0.002, 0.016], [0.030, 0.016], [0.028, 0.034], [0.038, 0.044],
      [0.038, 0.064], [0.028, 0.072], [0.026, 0.088], [0.034, 0.094],
      [0.034, 0.106], [0.024, 0.112], [0.002, 0.112]
    ];
    addFullLathe(vg, bodyProf, 12, false, mat.steelForged, 0, 0, 0);

    // Side relief discharge nozzle stub & mini flange
    var sideDir = isSafety ? 1 : -1;
    addCyl(vg, 0.016, 0.018, 0.056, 10, mat.steelMid, sideDir * 0.042, 0.054, 0, 0, 0, HALF_PI);
    addCyl(vg, 0.026, 0.026, 0.012, 10, mat.steelBright, sideDir * 0.072, 0.054, 0, 0, 0, HALF_PI);
    addCyl(vg, 0.012, 0.012, 0.014, 8, mat.steelDark, sideDir * 0.074, 0.054, 0, 0, 0, HALF_PI);

    // Spring-bonnet spacer collar
    addCyl(vg, 0.028, 0.030, 0.014, 10, mat.steelLight, 0, 0.115, 0);

    // Top valve cap: SOLE vermilion accent in the entire model placed ONLY on safety valve cap
    var capProf = [
      [0.002, 0.120], [0.032, 0.120], [0.034, 0.128], [0.034, 0.152],
      [0.028, 0.162], [0.016, 0.168], [0.002, 0.168]
    ];
    addFullLathe(vg, capProf, 14, false, isSafety ? mat.vermilion : mat.steelBright, 0, 0, 0);

    parent.add(vg);
    return vg;
  }

  function buildPressurizer() {
    var g = new THREE.Group();
    var yBot = 0.605;
    var yWallTop = 1.00;
    var yCrown = 1.19;

    // Lower Thermal-Barrier Insulator Disc (beige, cleanly clears riser top at y = 0.585)
    addPerforatedDisc(g, 0.548, 0.080, 0.010, [
      [0.24, 0.14, 0.034], [-0.24, 0.14, 0.034], [0.24, -0.14, 0.034], [-0.24, -0.14, 0.034],
      [0, -0.28, 0.034], [0, 0.28, 0.034]
    ], 16, mat.insulBeige, yBot + 0.005);

    // Heavy Perforated Surge Baffle & Heater Support Plate (y = +0.615..+0.648)
    var surgeHoles = [];
    for (var sh = 0; sh < 8; sh++) {
      var sa = (sh / 8) * TWO_PI;
      surgeHoles.push([Math.cos(sa) * 0.42, Math.sin(sa) * 0.42, 0.026]);
    }
    addPerforatedDisc(g, 0.555, 0.055, 0.032, surgeHoles, 16, mat.steelLight, 0.632);

    // Half-Cutaway Integral Pressurizer Chamber Liner & Tapered Upper Steam Dome
    var pzrProf = [
      [0.502, 0.648],
      [0.548, 0.648],
      [0.548, yWallTop],
      [0.440, 1.105],
      [0.330, yCrown - 0.006],
      [0.322, yCrown],
      [0.288, yCrown],
      [0.288, yCrown - 0.028],
      [0.405, 1.080],
      [0.502, 0.990]
    ];
    addCutLatheSolid(g, pzrProf, 16, CUT_START, CUT_SPAN, mat.steelMid, mat.steelCut);

    // Internal horizontal steam-water baffle / demister ring at y = +1.00
    addCutLatheSolid(g, [
      [0.360, 0.988], [0.500, 0.988], [0.500, 1.008], [0.360, 1.008]
    ], 14, CUT_START, CUT_SPAN, mat.steelBright, mat.steelBright);

    // Pressurizer Top Crown Header Plate (full disc at y = +1.18..+1.20 supporting top valves)
    addFullLathe(g, [
      [0.004, yCrown - 0.022], [0.322, yCrown - 0.022],
      [0.322, yCrown], [0.314, yCrown + 0.006], [0.004, yCrown + 0.006]
    ], 16, false, mat.steelLight, 0, 0, 0);

    // Perimeter bolts around top pressurizer crown rim
    for (var cb = 0; cb < 8; cb++) {
      var cba = (cb / 8) * TWO_PI;
      addHexCap(g, 0.007, mat.steelBolt, Math.sin(cba) * 0.285, yCrown + 0.006, Math.cos(cba) * 0.285);
    }

    // Electric Immersion Heater Bank (2 neat rows of 12 slender copper heating rods!)
    // Front row: 7 rods prominently displayed at z = +0.11; rear row: 5 rods at z = -0.07
    var heaterRows = [
      { z: 0.11, xs: [-0.30, -0.20, -0.10, 0.0, 0.10, 0.20, 0.30], len: 0.36 },
      { z: -0.07, xs: [-0.24, -0.12, 0.0, 0.12, 0.24], len: 0.38 }
    ];
    for (var hr = 0; hr < heaterRows.length; hr++) {
      var row = heaterRows[hr];
      var spanW = row.xs[row.xs.length - 1] - row.xs[0] + 0.08;
      // Stainless heater manifold bar & lower copper power busbar
      addChamferBox(g, spanW, 0.028, 0.044, 0.006, mat.steelDark, 0, 0.666, row.z);
      addBox(g, spanW - 0.04, 0.012, 0.022, mat.copperMatte, 0, 0.648, row.z);
      // 2 horizontal spacer-comb clamping rails holding heater row straight
      addBox(g, spanW - 0.02, 0.014, 0.032, mat.steelBright, 0, 0.80, row.z);
      addBox(g, spanW - 0.02, 0.014, 0.032, mat.steelBright, 0, 0.94, row.z);

      for (var hi = 0; hi < row.xs.length; hi++) {
        var hx = row.xs[hi];
        // Beige ceramic insulating gland bushing at base of each heater element
        addCyl(g, 0.016, 0.018, 0.028, 8, mat.insulBeige, hx, 0.692, row.z);
        // Slender gleaming copper electric heating rod
        addCyl(g, 0.011, 0.011, row.len, 8, mat.copper, hx, 0.70 + row.len * 0.5, row.z);
        // Rounded/beveled top heater end-plug
        addCyl(g, 0.006, 0.011, 0.018, 8, mat.steelBright, hx, 0.70 + row.len + 0.009, row.z);
        // Terminal nut at bottom busbar
        addCyl(g, 0.009, 0.009, 0.016, 6, mat.copper, hx, 0.646, row.z);
      }
    }

    // Internal curved stainless steel Spray Header Ring + 6 spray nozzles under steam dome (y = +1.10)
    addTorus(g, 0.255, 0.012, 6, 16, mat.steelBright, 0, 1.11, 0, HALF_PI, 0, 0);
    for (var sp = 0; sp < 6; sp++) {
      var spa = (sp / 6) * TWO_PI + 0.3;
      var sx = Math.sin(spa) * 0.255;
      var sz = Math.cos(spa) * 0.255;
      addCyl(g, 0.010, 0.016, 0.028, 8, mat.steelMid, sx, 1.092, sz);
      addCyl(g, 0.006, 0.010, 0.014, 8, mat.steelDark, sx, 1.074, sz);
    }

    // Vertical spray-line feed pipe & pressurizer level-tap tube along rear inner wall
    var sprayCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.38, 0.65, -0.26),
      new THREE.Vector3(-0.38, 0.96, -0.26),
      new THREE.Vector3(-0.32, 1.07, -0.22),
      new THREE.Vector3(-0.18, 1.11, -0.18)
    ]);
    addMesh(g, new THREE.TubeGeometry(sprayCurve, 18, 0.011, 6, false), mat.steelLight, 0, 0, 0);
    // Pipe clamp brackets on back wall
    addBox(g, 0.042, 0.018, 0.032, mat.steelDark, -0.38, 0.78, -0.27);
    addBox(g, 0.042, 0.018, 0.032, mat.steelDark, -0.38, 0.92, -0.27);

    // Top Safety Relief Valve (carries the ONLY vermilion cap in the model!) at front-right crown
    addPressurizerValve(g, true, 0.13, yCrown + 0.006, 0.14);

    // Secondary Pressurizer Vent / Pilot Valve (metallic gray cap) at front-left crown
    addPressurizerValve(g, false, -0.13, yCrown + 0.006, 0.14);

    // Central instrumentation pressure-tap boss on crown
    addCyl(g, 0.022, 0.026, 0.038, 10, mat.steelMid, 0, yCrown + 0.025, 0.02);
    addCyl(g, 0.012, 0.012, 0.026, 8, mat.steelBright, 0, yCrown + 0.052, 0.02);

    parts.push({ id: 'pzr', obj: g, ex: [0, 0.42, 0.56] });
  }

  // =========================================================================
  // 7. CRDM (id = 'crdm') — Control Rod Drive Mechanisms & Coil Shrouds
  // =========================================================================
  function buildCrdm() {
    var g = new THREE.Group();
    var yBase = 1.482;

    for (var i = 0; i < CRDM_POS.length; i++) {
      var x = CRDM_POS[i][0];
      var z = CRDM_POS[i][1];
      var ug = new THREE.Group();
      ug.position.set(x, yBase, z);

      // Mating bolted flange seated cleanly atop head's nozzle flange
      addCyl(ug, 0.044, 0.044, 0.018, 10, mat.steelMid, 0, 0.009, 0);
      for (var b = 0; b < 4; b++) {
        var ba = (b / 4) * TWO_PI + 0.4;
        addHexCap(ug, 0.0045, mat.steelBolt, Math.cos(ba) * 0.033, 0.018, Math.sin(ba) * 0.033);
      }

      // Slender cylindrical CRDM pressure housing (耐压壳)
      addCyl(ug, 0.020, 0.022, 0.355, 10, mat.steelLight, 0, 0.195, 0);
      // 2 machined lower thermal-sleeve cooling fins
      addCyl(ug, 0.030, 0.030, 0.010, 10, mat.steelBright, 0, 0.068, 0);
      addCyl(ug, 0.030, 0.030, 0.010, 10, mat.steelBright, 0, 0.102, 0);

      // Electromagnetic Drive Coil Stack + Outer Coil Shroud (线圈罩) at upper half (y = +0.14..+0.34)
      // Lower & upper coil shroud end-caps
      addCyl(ug, 0.042, 0.038, 0.016, 12, mat.steelDark, 0, 0.146, 0);
      addCyl(ug, 0.038, 0.042, 0.016, 12, mat.steelDark, 0, 0.344, 0);

      // 3 stacked copper electromagnetic coil drums separated by dark pole shoes & beige insulators
      var coilYs = [0.180, 0.245, 0.310];
      for (var c = 0; c < coilYs.length; c++) {
        addCyl(ug, 0.036, 0.036, 0.042, 10, mat.copper, 0, coilYs[c], 0);
        addCyl(ug, 0.041, 0.041, 0.009, 10, mat.steelDark, 0, coilYs[c] - 0.024, 0);
        addCyl(ug, 0.039, 0.039, 0.005, 10, mat.insulBeige, 0, coilYs[c] + 0.024, 0);
      }

      // 4 vertical louvered outer shroud guard ribs framing the coil stack
      for (var s = 0; s < 4; s++) {
        var sa = (s / 4) * TWO_PI + 0.785;
        addBox(ug, 0.010, 0.196, 0.012, mat.steelForged, Math.cos(sa) * 0.040, 0.245, Math.sin(sa) * 0.040, 0, -sa, 0);
      }

      // Upper Rod-Position Indicator (RPI) travel cap & electrical connector head
      addCyl(ug, 0.016, 0.018, 0.088, 10, mat.steelBright, 0, 0.396, 0);
      addCyl(ug, 0.022, 0.022, 0.016, 10, mat.steelDark, 0, 0.444, 0);
      // Small side electrical plug with copper pin collar
      addCyl(ug, 0.008, 0.008, 0.024, 8, mat.copperMatte, 0, 0.365, -0.034, HALF_PI, 0, 0);

      g.add(ug);
    }

    // Unifying Seismic Support Tie-Grid Frame tying all 8 CRDM coil shrouds together (y = +1.83)
    var yTie = yBase + 0.352;
    addChamferBox(g, 0.66, 0.020, 0.032, 0.005, mat.steelMid, 0, yTie, -0.10);
    addChamferBox(g, 0.48, 0.020, 0.032, 0.005, mat.steelMid, 0, yTie, -0.24);
    var crossXs = [-0.20, 0.0, 0.20];
    for (var cx = 0; cx < crossXs.length; cx++) {
      addBox(g, 0.024, 0.020, 0.17, mat.steelMid, crossXs[cx], yTie, -0.17);
      addHexCap(g, 0.006, mat.steelBolt, crossXs[cx], yTie + 0.010, -0.17);
    }

    // Overhead copper/steel instrumentation cable conduit busbar along rear row
    addCyl(g, 0.009, 0.009, 0.56, 8, mat.copperMatte, 0, yBase + 0.365, -0.285, 0, 0, HALF_PI);
    addBox(g, 0.032, 0.024, 0.028, mat.steelDark, -0.28, yBase + 0.365, -0.285);
    addBox(g, 0.032, 0.024, 0.028, mat.steelDark, 0.28, yBase + 0.365, -0.285);

    parts.push({ id: 'crdm', obj: g, ex: [0, 1.32, -0.58] });
  }

  // =========================================================================
  // 8. PUMP (id = 'pump') — 4 Side-Mounted Canned-Motor Reactor Coolant Pumps
  // =========================================================================
  function buildSinglePump(phi) {
    var g = new THREE.Group();
    g.rotation.y = phi;

    // Local +Z extends radially outward from vessel center; mates flush with vessel nozzle at z = 0.762
    var z0 = 0.762;

    // 1) Bolted Pump Mounting Flange + beige seal gasket (z = 0.762..0.790)
    addCyl(g, 0.136, 0.136, 0.024, 14, mat.steelMid, 0, PUMP_Y, z0 + 0.012, HALF_PI, 0, 0);
    addCyl(g, 0.104, 0.104, 0.005, 12, mat.gasketBeige, 0, PUMP_Y, z0 + 0.001, HALF_PI, 0, 0);
    for (var fb = 0; fb < 6; fb++) {
      var fba = (fb / 6) * TWO_PI + 0.25;
      addHexCap(g, 0.007, mat.steelBolt, Math.cos(fba) * 0.120, PUMP_Y + Math.sin(fba) * 0.120, z0 + 0.024, HALF_PI, 0, 0);
    }

    // 2) Forged Pump Volute / Diffuser Casing (泵壳, z = 0.786..0.935)
    var volProf = [
      [0.068, z0 + 0.024], [0.118, z0 + 0.024], [0.146, z0 + 0.056],
      [0.146, z0 + 0.130], [0.132, z0 + 0.152], [0.150, z0 + 0.158],
      [0.150, z0 + 0.178], [0.068, z0 + 0.178]
    ];
    addFullLathe(g, volProf, 14, true, mat.steelLight, 0, PUMP_Y, 0, HALF_PI, 0, 0);

    // 6 radial reinforcement ribs around pump volute barrel
    for (var vr = 0; vr < 6; vr++) {
      var vra = (vr / 6) * TWO_PI;
      addBox(g, 0.014, 0.024, 0.112, mat.steelMid, Math.cos(vra) * 0.145, PUMP_Y + Math.sin(vra) * 0.145, z0 + 0.096, 0, 0, vra + HALF_PI);
    }

    // Bottom drain/vent boss on pump volute
    addCyl(g, 0.018, 0.020, 0.036, 8, mat.steelDark, 0, PUMP_Y - 0.156, z0 + 0.095);
    addHexCap(g, 0.009, mat.steelBolt, 0, PUMP_Y - 0.174, z0 + 0.095, PI, 0, 0);

    // 3) Intermediate Thermal-Barrier Flange + beige insulator ring (z = 0.935..0.968)
    addCyl(g, 0.144, 0.144, 0.010, 14, mat.insulBeige, 0, PUMP_Y, z0 + 0.183, HALF_PI, 0, 0);
    addCyl(g, 0.150, 0.150, 0.020, 14, mat.steelMid, 0, PUMP_Y, z0 + 0.198, HALF_PI, 0, 0);
    for (var ib = 0; ib < 6; ib++) {
      var iba = (ib / 6) * TWO_PI + 0.5;
      addHexCap(g, 0.007, mat.steelBolt, Math.cos(iba) * 0.132, PUMP_Y + Math.sin(iba) * 0.132, z0 + 0.208, HALF_PI, 0, 0);
      addHexCap(g, 0.007, mat.steelBolt, Math.cos(iba) * 0.132, PUMP_Y + Math.sin(iba) * 0.132, z0 + 0.158, -HALF_PI, 0, 0);
    }

    // 4) Canned-Motor Stator Housing (电机壳, z = 0.968..1.185)
    var motProf = [
      [0.002, z0 + 0.208], [0.126, z0 + 0.208], [0.130, z0 + 0.220],
      [0.130, z0 + 0.398], [0.138, z0 + 0.404], [0.138, z0 + 0.422],
      [0.118, z0 + 0.434], [0.088, z0 + 0.456], [0.044, z0 + 0.468],
      [0.002, z0 + 0.470]
    ];
    addFullLathe(g, motProf, 14, false, mat.steelDark, 0, PUMP_Y, 0, HALF_PI, 0, 0);

    // 10 longitudinal external motor stator cooling fins (skip top slot for junction box)
    for (var cf = 0; cf < 10; cf++) {
      var cfa = (cf / 10) * TWO_PI;
      if (Math.sin(cfa) > 0.85) continue;
      addBox(g, 0.010, 0.022, 0.172, mat.steelMid, Math.cos(cfa) * 0.135, PUMP_Y + Math.sin(cfa) * 0.135, z0 + 0.310, 0, 0, cfa + HALF_PI);
    }

    // Copper heat-exchanger / stator cooling jacket collar band around front motor throat
    addCyl(g, 0.134, 0.134, 0.026, 14, mat.copperMatte, 0, PUMP_Y, z0 + 0.232, HALF_PI, 0, 0);

    // Top electrical power terminal junction box + copper cable gland + twin cooling stubs
    addChamferBox(g, 0.082, 0.056, 0.096, 0.008, mat.steelForged, 0, PUMP_Y + 0.146, z0 + 0.310);
    addBox(g, 0.072, 0.010, 0.086, mat.steelBright, 0, PUMP_Y + 0.176, z0 + 0.310);
    addCyl(g, 0.016, 0.018, 0.028, 8, mat.copper, 0, PUMP_Y + 0.146, z0 + 0.368, HALF_PI, 0, 0);
    // Twin stainless seal-cooling jumper tubes on left & right of motor barrel
    for (var side = -1; side <= 1; side += 2) {
      var jc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.132, PUMP_Y + 0.04, z0 + 0.195),
        new THREE.Vector3(side * 0.164, PUMP_Y + 0.06, z0 + 0.235),
        new THREE.Vector3(side * 0.164, PUMP_Y + 0.06, z0 + 0.365),
        new THREE.Vector3(side * 0.128, PUMP_Y + 0.04, z0 + 0.398)
      ]);
      addMesh(g, new THREE.TubeGeometry(jc, 14, 0.007, 6, false), mat.steelBright, 0, 0, 0);
    }

    // Rear flywheel end-bell bolt ring + central shaft-speed sensor cap
    for (var eb = 0; eb < 6; eb++) {
      var eba = (eb / 6) * TWO_PI;
      addHexCap(g, 0.006, mat.steelBolt, Math.cos(eba) * 0.122, PUMP_Y + Math.sin(eba) * 0.122, z0 + 0.422, HALF_PI, 0, 0);
    }
    addCyl(g, 0.024, 0.028, 0.026, 10, mat.steelBright, 0, PUMP_Y, z0 + 0.478, HALF_PI, 0, 0);

    // Explode radially outward along mounting nozzle axis, tracking vessel's -Z shift
    var ex = [
      Math.round(Math.sin(phi) * 68) / 100,
      0.08,
      Math.round(-88 + Math.cos(phi) * 68) / 100
    ];
    parts.push({ id: 'pump', obj: g, ex: ex });
  }

  function buildPumps() {
    for (var i = 0; i < PUMP_PHIS.length; i++) {
      buildSinglePump(PUMP_PHIS[i]);
    }
  }

  // --- Assemble All 8 Required SMR RPV Subassemblies ---
  buildVessel();
  buildHead();
  buildCore();
  buildRiser();
  buildSteamGen();
  buildPressurizer();
  buildCrdm();
  buildPumps();

  return parts;
};
