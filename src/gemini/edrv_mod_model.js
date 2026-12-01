window.GEMINI_MODELS = window.GEMINI_MODELS || {};

window.GEMINI_MODELS.edrv_mod = function (THREE) {
  'use strict';

  var parts = [];

  // Shared dimensional constants (closed module centered near origin, Y up)
  var BP_BOT = -0.24;
  var BP_TOP = -0.10;
  var SOL_BOT = -0.0995;
  var SOL_TOP = -0.068;
  var CU_B_BOT = -0.0675;
  var CU_B_TOP = -0.036;
  var CER_BOT = -0.0355;
  var CER_TOP = 0.012;
  var CU_T_BOT = 0.0125;
  var CU_T_TOP = 0.046;
  var SIN_BOT = 0.0465;
  var SIN_TOP = 0.062;
  var DIE_BOT = 0.0625;
  var DIE_TOP = 0.104;
  var TERM_Y0 = 0.21;
  var TERM_Y1 = 0.27;
  var MOLD_SPLIT = 0.29;
  var MOLD_TOP = 0.52;

  // Shared SiC die centers (4 high-side on -Z tile, 4 low-side on +Z tile)
  var DIE_XS = [-0.66, -0.22, 0.22, 0.66];
  var HS_Z = -0.34;
  var LS_Z = 0.30;

  // 6 perimeter mounting ear coordinates [x, z]
  var MOUNT_PTS = [
    [-1.44, -0.88], [0.0, -0.96], [1.44, -0.88],
    [-1.44, 0.88], [0.0, 0.96], [1.44, 0.88]
  ];

  // 9 keyed signal pin positions [x, z] (5 rear HS/NTC, 4 front LS/AC sense)
  var PIN_REAR = [
    [-1.04, -0.73], [-0.82, -0.73], [-0.56, -0.73], [0.90, -0.73], [1.10, -0.73]
  ];
  var PIN_FRONT = [
    [-1.04, 0.73], [-0.82, 0.73], [-0.56, 0.73], [1.04, 0.73]
  ];
  var ALL_PINS = PIN_REAR.concat(PIN_FRONT);

  // Material library (MeshStandardMaterial only)
  function stdMat(color, metalness, roughness, opts) {
    var cfg = { color: color, metalness: metalness, roughness: roughness };
    if (opts) {
      for (var k in opts) cfg[k] = opts[k];
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var M = {
    cuBase: stdMat(0xc57242, 0.86, 0.28),
    cuFin: stdMat(0xba6536, 0.88, 0.32),
    cuAmbTop: stdMat(0xdb8044, 0.88, 0.22),
    cuAmbBot: stdMat(0xc86e39, 0.86, 0.27),
    cuClip: stdMat(0xd99b6c, 0.88, 0.22),
    cuTerm: stdMat(0xcf7842, 0.88, 0.24),
    niPlate: stdMat(0xd2d8de, 0.90, 0.20),
    steel: stdMat(0x98a2ac, 0.86, 0.32),
    solder: stdMat(0xa5aeb8, 0.78, 0.38),
    sinter: stdMat(0xdbe0e6, 0.86, 0.28),
    ceramic: stdMat(0xddd8cc, 0.04, 0.62),
    sic: stdMat(0x2d3744, 0.48, 0.22),
    polyimide: stdMat(0x6c532b, 0.14, 0.44),
    alPad: stdMat(0xdfe5ec, 0.88, 0.18),
    ntcBody: stdMat(0x63362d, 0.08, 0.46),
    ntcGlaze: stdMat(0x3a211c, 0.18, 0.16),
    pinGold: stdMat(0xdcb660, 0.90, 0.20),
    moldLow: stdMat(0x262b32, 0.06, 0.58),
    moldTop: stdMat(0x333a44, 0.06, 0.52),
    moldDark: stdMat(0x1d2127, 0.04, 0.68),
    gasket: stdMat(0x191d22, 0.02, 0.80),
    brass: stdMat(0xc8a14a, 0.88, 0.26)
  };

  // Custom curve class for ultrasonic wedge-bond wire arches
  class BondWireCurve extends THREE.Curve {
    constructor(p0, p1, apexY, heelFrac) {
      super();
      this.p0 = p0;
      this.p1 = p1;
      this.apexY = apexY;
      this.hf = heelFrac || 0.24;
    }
    getPoint(t, target) {
      var out = target || new THREE.Vector3();
      var p0 = this.p0;
      var p1 = this.p1;
      var hf = this.hf;
      var x = p0.x + (p1.x - p0.x) * t;
      var z = p0.z + (p1.z - p0.z) * t;
      var y;
      if (t < hf) {
        var u = t / hf;
        y = p0.y + (this.apexY - p0.y) * Math.sin(u * Math.PI * 0.5);
      } else {
        var v = (t - hf) / (1.0 - hf);
        var smooth = v * v * (3.0 - 2.0 * v);
        y = this.apexY + (p1.y - this.apexY) * smooth + Math.sin(v * Math.PI) * 0.011;
      }
      return out.set(x, y, z);
    }
  }

  // Custom curve class for rounded-rectangle O-ring loop in XZ plane
  class RoundedLoopCurve extends THREE.Curve {
    constructor(hw, hd, r, y) {
      super();
      this.hw = hw;
      this.hd = hd;
      this.r = Math.min(r, hw * 0.8, hd * 0.8);
      this.y = y;
      var sx = 2.0 * (hw - this.r);
      var sz = 2.0 * (hd - this.r);
      var arc = 0.5 * Math.PI * this.r;
      this.lens = [sx, arc, sz, arc, sx, arc, sz, arc];
      this.total = 2.0 * (sx + sz) + 4.0 * arc;
    }
    getPoint(t, target) {
      var out = target || new THREE.Vector3();
      var d = ((t % 1.0) + 1.0) % 1.0 * this.total;
      var r = this.r;
      var ax = this.hw - r;
      var az = this.hd - r;
      var L = this.lens;
      var acc = 0;
      var idx = 0;
      while (idx < 7 && d > acc + L[idx]) {
        acc += L[idx];
        idx++;
      }
      var f = L[idx] > 1e-6 ? (d - acc) / L[idx] : 0;
      var x = 0;
      var z = 0;
      if (idx === 0) {
        x = -ax + f * 2.0 * ax; z = this.hd;
      } else if (idx === 1) {
        var a1 = Math.PI * 0.5 * (1.0 - f);
        x = ax + r * Math.cos(a1); z = az + r * Math.sin(a1);
      } else if (idx === 2) {
        x = this.hw; z = az - f * 2.0 * az;
      } else if (idx === 3) {
        var a3 = -Math.PI * 0.5 * f;
        x = ax + r * Math.cos(a3); z = -az + r * Math.sin(a3);
      } else if (idx === 4) {
        x = ax - f * 2.0 * ax; z = -this.hd;
      } else if (idx === 5) {
        var a5 = -Math.PI * 0.5 - Math.PI * 0.5 * f;
        x = -ax + r * Math.cos(a5); z = -az + r * Math.sin(a5);
      } else if (idx === 6) {
        x = -this.hw; z = -az + f * 2.0 * az;
      } else {
        var a7 = Math.PI - Math.PI * 0.5 * f;
        x = -ax + r * Math.cos(a7); z = az + r * Math.sin(a7);
      }
      return out.set(x, this.y, z);
    }
  }

  // Mesh placement helper
  function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  // Signed 2D area helper to normalize polygon winding
  function signedArea2D(pts) {
    var a = 0;
    for (var i = 0, n = pts.length; i < n; i++) {
      var p = pts[i];
      var q = pts[(i + 1) % n];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a * 0.5;
  }

  // Rounded arbitrary 2D polygon Shape (auto-CCW) or Path (auto-CW)
  function poly2D(pts, r, isHole) {
    var arr = pts.slice();
    var area = signedArea2D(arr);
    if ((!isHole && area < 0) || (isHole && area > 0)) arr.reverse();
    var sh = isHole ? new THREE.Path() : new THREE.Shape();
    var n = arr.length;
    for (var i = 0; i < n; i++) {
      var prev = arr[(i - 1 + n) % n];
      var curr = arr[i];
      var next = arr[(i + 1) % n];
      var v1x = prev[0] - curr[0];
      var v1y = prev[1] - curr[1];
      var v2x = next[0] - curr[0];
      var v2y = next[1] - curr[1];
      var l1 = Math.sqrt(v1x * v1x + v1y * v1y);
      var l2 = Math.sqrt(v2x * v2x + v2y * v2y);
      var d = Math.min(r || 0, l1 * 0.42, l2 * 0.42);
      if (d <= 0.0003) {
        if (i === 0) sh.moveTo(curr[0], curr[1]);
        else sh.lineTo(curr[0], curr[1]);
      } else {
        var ax = curr[0] + (v1x / l1) * d;
        var ay = curr[1] + (v1y / l1) * d;
        var bx = curr[0] + (v2x / l2) * d;
        var by = curr[1] + (v2y / l2) * d;
        if (i === 0) sh.moveTo(ax, ay);
        else sh.lineTo(ax, ay);
        sh.quadraticCurveTo(curr[0], curr[1], bx, by);
      }
    }
    sh.closePath();
    return sh;
  }

  // Map world [x, z] polygon to 2D shape coordinates [x, -z] for extrudeY
  function polyXZ(ptsXZ, r, isHole) {
    var mapped = [];
    for (var i = 0; i < ptsXZ.length; i++) {
      mapped.push([ptsXZ[i][0], -ptsXZ[i][1]]);
    }
    return poly2D(mapped, r, isHole);
  }

  // Rounded rectangle in XZ plane (center cx, cz) for extrudeY
  function rectXZ(cx, cz, w, d, r, isHole) {
    var hx = w * 0.5;
    var hz = d * 0.5;
    return polyXZ([
      [cx - hx, cz + hz], [cx + hx, cz + hz],
      [cx + hx, cz - hz], [cx - hx, cz - hz]
    ], r, isHole);
  }

  // Circular hole in XZ plane for extrudeY
  function holeCircleXZ(cx, cz, r) {
    var p = new THREE.Path();
    p.absarc(cx, -cz, r, 0, Math.PI * 2, true);
    return p;
  }

  // Extrude a 2D shape (x, -z) vertically along +Y, spanning exact y in [0, totalH]
  function extrudeY(shape, totalH, bevelSize, bevelThick, bevelSegs, curveSegs) {
    var bs = bevelSize || 0;
    var bt = Math.min(bevelThick || 0, totalH * 0.36);
    var hasBevel = bs > 0.0001 && bt > 0.0001;
    var depth = hasBevel ? Math.max(0.0004, totalH - 2.0 * bt) : totalH;
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: hasBevel,
      bevelSize: hasBevel ? bs : 0,
      bevelThickness: hasBevel ? bt : 0,
      bevelSegments: bevelSegs || 1,
      curveSegments: curveSegs || 5
    });
    g.rotateX(-Math.PI * 0.5);
    if (hasBevel) g.translate(0, bt, 0);
    return g;
  }

  // Extrude a 2D side-profile (u = z, v = y) centered along X in [-totalW/2, +totalW/2]
  function extrudeX(shapeZY, totalW, bevelSize, bevelThick, bevelSegs, curveSegs) {
    var bs = bevelSize || 0;
    var bt = Math.min(bevelThick || 0, totalW * 0.34);
    var hasBevel = bs > 0.0001 && bt > 0.0001;
    var depth = hasBevel ? Math.max(0.0004, totalW - 2.0 * bt) : totalW;
    var g = new THREE.ExtrudeGeometry(shapeZY, {
      depth: depth,
      bevelEnabled: hasBevel,
      bevelSize: hasBevel ? bs : 0,
      bevelThickness: hasBevel ? bt : 0,
      bevelSegments: bevelSegs || 1,
      curveSegments: curveSegs || 5
    });
    g.translate(0, 0, -depth * 0.5);
    g.rotateY(-Math.PI * 0.5);
    return g;
  }

  // Extrude a 2D profile (x, y) centered along Z in [-totalD/2, +totalD/2]
  function extrudeZ(shapeXY, totalD, bevelSize, bevelThick, bevelSegs, curveSegs) {
    var bs = bevelSize || 0;
    var bt = Math.min(bevelThick || 0, totalD * 0.34);
    var hasBevel = bs > 0.0001 && bt > 0.0001;
    var depth = hasBevel ? Math.max(0.0004, totalD - 2.0 * bt) : totalD;
    var g = new THREE.ExtrudeGeometry(shapeXY, {
      depth: depth,
      bevelEnabled: hasBevel,
      bevelSize: hasBevel ? bs : 0,
      bevelThickness: hasBevel ? bt : 0,
      bevelSegments: bevelSegs || 1,
      curveSegments: curveSegs || 5
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  // Quick beveled rectangular block spanning y in [0, h], centered in X/Z
  function chamferBlock(w, h, d, b, r) {
    var bs = Math.min(b || 0.004, w * 0.2, d * 0.2);
    var bt = Math.min(b || 0.004, h * 0.34);
    var sh = rectXZ(0, 0, w - 2.0 * bs, d - 2.0 * bs, Math.max(0.001, (r || bs) - bs));
    return extrudeY(sh, h, bs, bt, 1, 4);
  }

  // Hexagonal nut geometry with bore, spanning y in [0, h]
  function hexNutGeo(acrossFlats, h, holeR, bevel) {
    var rOut = (acrossFlats * 0.5) / Math.cos(Math.PI / 6.0);
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3.0;
      pts.push([Math.cos(a) * rOut, Math.sin(a) * rOut]);
    }
    var sh = polyXZ(pts, 0.006);
    if (holeR > 0.001) sh.holes.push(holeCircleXZ(0, 0, holeR));
    return extrudeY(sh, h, bevel || 0.005, bevel || 0.005, 1, 6);
  }

  // Build flanged cylindrical bushing using LatheGeometry (y in [0, h])
  function bushingGeo(rIn, rOut, h, flangeR, flangeH, segs) {
    var pts = [
      new THREE.Vector2(rIn, 0),
      new THREE.Vector2(rOut - 0.005, 0),
      new THREE.Vector2(rOut, 0.006),
      new THREE.Vector2(rOut, h - flangeH),
      new THREE.Vector2(flangeR - 0.004, h - flangeH),
      new THREE.Vector2(flangeR, h - flangeH + 0.005),
      new THREE.Vector2(flangeR, h - 0.005),
      new THREE.Vector2(flangeR - 0.005, h),
      new THREE.Vector2(rIn + 0.004, h),
      new THREE.Vector2(rIn, h - 0.005),
      new THREE.Vector2(rIn, 0.004),
      new THREE.Vector2(rIn, 0)
    ];
    return new THREE.LatheGeometry(pts, segs || 14);
  }

  // Build perimeter outline with 6 integrated mounting ears (in XZ coordinates)
  function baseOutlineShape(pad, earR) {
    var hx = 1.46 + pad;
    var hz = 0.96 + pad;
    var pts = [
      [-1.30 - pad, hz], [-0.14 - pad * 0.4, hz],
      [-0.10 - pad * 0.3, 1.07 + pad], [0.10 + pad * 0.3, 1.07 + pad],
      [0.14 + pad * 0.4, hz], [1.30 + pad, hz],
      [1.56 + pad, 0.98 + pad], [1.56 + pad, 0.76 - pad * 0.2],
      [hx, 0.72 - pad * 0.2], [hx, -0.72 + pad * 0.2],
      [1.56 + pad, -0.76 + pad * 0.2], [1.56 + pad, -0.98 - pad],
      [1.30 + pad, -hz], [0.14 + pad * 0.4, -hz],
      [0.10 + pad * 0.3, -1.07 - pad], [-0.10 - pad * 0.3, -1.07 - pad],
      [-0.14 - pad * 0.4, -hz], [-1.30 - pad, -hz],
      [-1.56 - pad, -0.98 - pad], [-1.56 - pad, -0.76 + pad * 0.2],
      [-hx, -0.72 + pad * 0.2], [-hx, 0.72 - pad * 0.2],
      [-1.56 - pad, 0.76 - pad * 0.2], [-1.56 - pad, 0.98 + pad]
    ];
    return polyXZ(pts, earR || 0.055);
  }

  // =========================================================================
  // 1. BASEPLATE: Direct-Cooled Copper Pin-Fin Baseplate
  // =========================================================================
  (function buildBaseplate() {
    var g = new THREE.Group();

    // Main machined copper slab (y: -0.24 .. -0.10) with 6 mounting holes
    var slabSh = baseOutlineShape(0, 0.06);
    for (var i = 0; i < MOUNT_PTS.length; i++) {
      slabSh.holes.push(holeCircleXZ(MOUNT_PTS[i][0], MOUNT_PTS[i][1], 0.084));
    }
    var slabGeo = extrudeY(slabSh, BP_TOP - BP_BOT, 0.008, 0.008, 1, 5);
    addMesh(g, slabGeo, M.cuBase, 0, BP_BOT, 0);

    // Lower coolant-seal perimeter flange lip (y: -0.264 .. -0.24) framing the pin-fin zone
    var rimSh = rectXZ(0, 0, 2.86, 1.88, 0.10);
    rimSh.holes.push(rectXZ(0, 0, 2.52, 1.54, 0.075, true));
    addMesh(g, extrudeY(rimSh, 0.024, 0.004, 0.004, 1, 5), M.cuBase, 0, BP_BOT - 0.024, 0);

    // Recessed coolant-channel floor plate step inside pin-fin pocket
    var pocketGeo = chamferBlock(2.50, 0.014, 1.52, 0.003, 0.07);
    addMesh(g, pocketGeo, M.cuFin, 0, BP_BOT - 0.014, 0);

    // Elastomeric O-ring coolant seal sitting in machined perimeter seal track
    var oRingCurve = new RoundedLoopCurve(1.345, 0.855, 0.09, BP_BOT - 0.024);
    var oRingGeo = new THREE.TubeGeometry(oRingCurve, 64, 0.021, 10, true);
    addMesh(g, oRingGeo, M.gasket);

    // Top housing-locating perimeter ledge (y: -0.10 .. -0.078), outside AMB zone
    var topRimSh = rectXZ(0, 0, 2.88, 1.90, 0.11);
    topRimSh.holes.push(rectXZ(0, 0, 2.66, 1.72, 0.06, true));
    addMesh(g, extrudeY(topRimSh, 0.022, 0.004, 0.004, 1, 5), M.cuBase, 0, BP_TOP, 0);

    // Subtle machined AMB alignment fiducial ledges along central X axis and ends
    var railGeoX = chamferBlock(2.44, 0.008, 0.024, 0.002, 0.004);
    addMesh(g, railGeoX, M.cuFin, 0, BP_TOP, 0);
    var cornerStopGeo = chamferBlock(0.04, 0.012, 0.04, 0.002, 0.006);
    var stopCoords = [[-1.29, -0.85], [1.29, -0.85], [-1.29, 0.85], [1.29, 0.85]];
    for (var s = 0; s < stopCoords.length; s++) {
      addMesh(g, cornerStopGeo, M.cuFin, stopCoords[s][0], BP_TOP, stopCoords[s][1]);
    }

    // 6 flanged stainless steel press-fit compression bushings in mounting holes
    var bushGeo = bushingGeo(0.055, 0.083, 0.142, 0.098, 0.016, 14);
    for (var m = 0; m < MOUNT_PTS.length; m++) {
      addMesh(g, bushGeo, M.steel, MOUNT_PTS[m][0], BP_BOT - 0.002, MOUNT_PTS[m][1]);
    }

    // Staggered hydrodynamic copper pin-fin array (74 fins, hanging y: -0.56 .. -0.25)
    var finPts = [
      new THREE.Vector2(0.001, -0.31),
      new THREE.Vector2(0.018, -0.306),
      new THREE.Vector2(0.031, -0.294),
      new THREE.Vector2(0.037, -0.275),
      new THREE.Vector2(0.046, -0.048),
      new THREE.Vector2(0.054, -0.018),
      new THREE.Vector2(0.066, 0.0)
    ];
    var finGeo = new THREE.LatheGeometry(finPts, 10);
    var finRows = 7;
    var zPitch = 0.21;
    var xPitch = 0.215;
    for (var r = 0; r < finRows; r++) {
      var zPos = (r - 3) * zPitch;
      var staggered = (r % 2) === 1;
      var cols = staggered ? 10 : 11;
      var xStart = -(cols - 1) * xPitch * 0.5;
      for (var c = 0; c < cols; c++) {
        var xPos = xStart + c * xPitch;
        addMesh(g, finGeo, M.cuFin, xPos, BP_BOT - 0.01, zPos);
      }
    }

    // Subtle flow-guide baffle ribs at left/right edges of pin-fin field
    var baffleGeo = chamferBlock(0.026, 0.22, 1.30, 0.004, 0.008);
    addMesh(g, baffleGeo, M.cuBase, -1.21, BP_BOT - 0.23, 0);
    addMesh(g, baffleGeo, M.cuBase, 1.21, BP_BOT - 0.23, 0);

    parts.push({ id: 'baseplate', obj: g, ex: [0, -1.10, 0] });
  })();

  // =========================================================================
  // 2. SOLDER: Baseplate-to-AMB Solder Layer (2 Twin Preforms)
  // =========================================================================
  (function buildSolder() {
    var g = new THREE.Group();
    var solH = SOL_TOP - SOL_BOT;
    var tileCentersZ = [-0.43, 0.43];

    // Main beveled solder sheet with stepped perimeter meniscus skirt
    var baseSkirt = chamferBlock(2.44, solH * 0.42, 0.75, 0.005, 0.035);
    var upperBody = chamferBlock(2.40, solH * 0.58, 0.71, 0.004, 0.032);
    // Outgassing / void-relief micro-ribs on top of solder preform
    var ribX = new THREE.BoxGeometry(2.26, 0.003, 0.014);
    var ribZ = new THREE.BoxGeometry(0.014, 0.003, 0.58);
    var cornerFillet = chamferBlock(0.06, solH * 0.72, 0.06, 0.004, 0.018);

    for (var t = 0; t < 2; t++) {
      var cz = tileCentersZ[t];
      addMesh(g, baseSkirt, M.solder, 0, SOL_BOT, cz);
      addMesh(g, upperBody, M.solder, 0, SOL_BOT + solH * 0.42, cz);

      // Cross-hatched flux-channel relief pattern
      for (var iz = -1; iz <= 1; iz++) {
        addMesh(g, ribX, M.niPlate, 0, SOL_TOP - 0.0015, cz + iz * 0.19);
      }
      for (var ix = -3; ix <= 3; ix++) {
        addMesh(g, ribZ, M.niPlate, ix * 0.34, SOL_TOP - 0.0015, cz);
      }
      // Corner solder fillets
      var cPts = [[-1.18, -0.34], [1.18, -0.34], [-1.18, 0.34], [1.18, 0.34]];
      for (var c = 0; c < cPts.length; c++) {
        addMesh(g, cornerFillet, M.solder, cPts[c][0], SOL_BOT, cz + cPts[c][1]);
      }
    }

    parts.push({ id: 'solder', obj: g, ex: [0, -0.78, 0] });
  })();

  // =========================================================================
  // 3. AMB: Active Metal Brazed Substrate (Bottom Cu, Ceramic, Top Cu Pattern)
  // =========================================================================
  (function buildAMB() {
    var tileCentersZ = [-0.43, 0.43];

    // --- Layer 3A: Bottom Copper Metallization ---
    var gBot = new THREE.Group();
    var botH = CU_B_TOP - CU_B_BOT;
    var botCuGeo = chamferBlock(2.40, botH, 0.72, 0.004, 0.032);
    var dimpleGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.005, 10);

    for (var t = 0; t < 2; t++) {
      var cz = tileCentersZ[t];
      addMesh(gBot, botCuGeo, M.cuAmbBot, 0, CU_B_BOT, cz);
      // Perimeter CTE stress-relief dimples etched into copper border
      for (var dx = -1.10; dx <= 1.11; dx += 0.22) {
        addMesh(gBot, dimpleGeo, M.cuBase, dx, CU_B_BOT + 0.002, cz - 0.32);
        addMesh(gBot, dimpleGeo, M.cuBase, dx, CU_B_BOT + 0.002, cz + 0.32);
      }
      for (var dz = -0.22; dz <= 0.23; dz += 0.145) {
        addMesh(gBot, dimpleGeo, M.cuBase, -1.14, CU_B_BOT + 0.002, cz + dz);
        addMesh(gBot, dimpleGeo, M.cuBase, 1.14, CU_B_BOT + 0.002, cz + dz);
      }
    }
    parts.push({ id: 'amb', obj: gBot, ex: [0, -0.56, 0] });

    // --- Layer 3B: Middle Ceramic Insulator (AlN / Si3N4) ---
    var gCer = new THREE.Group();
    var cerH = CER_TOP - CER_BOT;
    // Ceramic tile with tiny alignment orientation notch on -X edge
    var cerPts = [
      [-1.24, 0.39], [1.24, 0.39], [1.24, -0.39], [-1.24, -0.39],
      [-1.24, -0.05], [-1.215, -0.025], [-1.215, 0.025], [-1.24, 0.05]
    ];
    var cerGeo = extrudeY(polyXZ(cerPts, 0.025), cerH, 0.004, 0.004, 1, 5);
    for (var tc = 0; tc < 2; tc++) {
      addMesh(gCer, cerGeo, M.ceramic, 0, CER_BOT, tileCentersZ[tc]);
    }
    parts.push({ id: 'amb', obj: gCer, ex: [0, -0.34, 0] });

    // --- Layer 3C: Top Etched Copper Circuit Pattern ---
    var gTop = new THREE.Group();
    var topH = CU_T_TOP - CU_T_BOT;

    function addCuIsland(ptsXZ, r) {
      var geo = extrudeY(polyXZ(ptsXZ, r || 0.012), topH, 0.0035, 0.0035, 1, 4);
      addMesh(gTop, geo, M.cuAmbTop, 0, CU_T_BOT, 0);
    }

    function addCuRect(cx, cz, w, d, r) {
      var geo = extrudeY(rectXZ(cx, cz, w, d, r || 0.01), topH, 0.0035, 0.0035, 1, 4);
      addMesh(gTop, geo, M.cuAmbTop, 0, CU_T_BOT, 0);
    }

    // REAR TILE (-Z): High-Side Switch Circuit + NTC Isolated Pads
    // 1) Main DC+ Drain Island (with D_H drain-sense neck to pin at -1.04, -0.73)
    addCuIsland([
      [-1.18, -0.09], [0.85, -0.09], [0.85, -0.56],
      [-0.98, -0.56], [-0.98, -0.77], [-1.10, -0.77],
      [-1.10, -0.56], [-1.18, -0.56]
    ], 0.015);

    // 2) High-Side Gate Runner (G_H): inner trace z in [-0.64, -0.60], pin pad at -0.82, -0.73
    addCuIsland([
      [-0.88, -0.77], [-0.76, -0.77], [-0.76, -0.64],
      [0.76, -0.64], [0.76, -0.60], [-0.88, -0.60]
    ], 0.006);

    // 3) High-Side Kelvin-Source Trace (KS_H): outer trace z in [-0.755, -0.705], pad at -0.56, -0.73
    addCuIsland([
      [-0.70, -0.755], [-0.62, -0.755], [-0.62, -0.775], [-0.50, -0.775],
      [-0.50, -0.755], [0.76, -0.755], [0.76, -0.705], [-0.50, -0.705],
      [-0.50, -0.695], [-0.62, -0.695], [-0.62, -0.705], [-0.70, -0.705]
    ], 0.005);

    // 4) Isolated NTC Pad 1 + Trace to Pin T1 (0.90, -0.73)
    addCuIsland([
      [0.91, -0.24], [1.00, -0.24], [1.00, -0.48],
      [0.955, -0.48], [0.955, -0.69], [0.97, -0.69],
      [0.97, -0.775], [0.84, -0.775], [0.84, -0.69],
      [0.91, -0.69]
    ], 0.008);

    // 5) Isolated NTC Pad 2 + Trace to Pin T2 (1.10, -0.73)
    addCuIsland([
      [1.055, -0.24], [1.16, -0.24], [1.16, -0.775],
      [1.04, -0.775], [1.04, -0.69], [1.105, -0.69],
      [1.105, -0.48], [1.055, -0.48]
    ], 0.008);

    // FRONT TILE (+Z): Low-Side Switch Circuit + AC Phase Island + DC- Bus
    // 6) Main AC Output / LS Drain Island (with AC sense neck to pin at +1.04, +0.73)
    addCuIsland([
      [-0.84, 0.08], [1.16, 0.08], [1.16, 0.58],
      [1.10, 0.58], [1.10, 0.775], [0.98, 0.775],
      [0.98, 0.58], [0.87, 0.58], [0.87, 0.43],
      [-0.84, 0.43]
    ], 0.015);

    // 7) L-Shaped DC- Source Bus Island (wide weld pad on -X + source strip + S_L pin neck)
    addCuIsland([
      [-1.18, 0.14], [-0.90, 0.14], [-0.90, 0.47],
      [0.80, 0.47], [0.80, 0.58], [-0.98, 0.58],
      [-0.98, 0.775], [-1.10, 0.775], [-1.10, 0.58],
      [-1.18, 0.58]
    ], 0.014);

    // 8) Low-Side Gate Runner (G_L): inner trace z in [0.62, 0.66], pin pad at -0.82, 0.73
    addCuIsland([
      [-0.88, 0.62], [0.76, 0.62], [0.76, 0.66],
      [-0.76, 0.66], [-0.76, 0.775], [-0.88, 0.775]
    ], 0.006);

    // 9) Low-Side Kelvin-Source Trace (KS_L): outer trace z in [0.71, 0.76], pad at -0.56, 0.73
    addCuIsland([
      [-0.70, 0.71], [-0.62, 0.71], [-0.62, 0.695], [-0.50, 0.695],
      [-0.50, 0.71], [0.76, 0.71], [0.76, 0.76], [-0.50, 0.76],
      [-0.50, 0.775], [-0.62, 0.775], [-0.62, 0.76], [-0.70, 0.76]
    ], 0.005);

    // Etched optical alignment fiducials & corner stress-relief micro-pads
    var fidGeo = new THREE.CylinderGeometry(0.016, 0.018, topH * 0.9, 10);
    var fidPts = [
      [-1.14, -0.70], [1.14, -0.14], [-1.14, 0.10], [0.84, 0.72]
    ];
    for (var f = 0; f < fidPts.length; f++) {
      addMesh(gTop, fidGeo, M.cuAmbTop, fidPts[f][0], CU_T_BOT + topH * 0.45, fidPts[f][1]);
    }
    // Small thermal-expansion relief copper dots along quiet margins
    addCuRect(0.84, 0.64, 0.045, 0.045, 0.008);
    addCuRect(0.80, -0.71, 0.035, 0.05, 0.007);

    parts.push({ id: 'amb', obj: gTop, ex: [0, -0.12, 0] });
  })();

  // =========================================================================
  // 4. SINTER: Silver Sinter Die-Attach Preforms Under All 8 SiC Dies
  // =========================================================================
  (function buildSinter() {
    var g = new THREE.Group();
    var sinH = SIN_TOP - SIN_BOT;
    // Two-tier beveled sinter preform (meniscus skirt + crisp die-bed plateau)
    var skirtGeo = chamferBlock(0.285, sinH * 0.52, 0.225, 0.004, 0.014);
    var bedGeo = chamferBlock(0.268, sinH * 0.48, 0.208, 0.003, 0.010);
    var regDotGeo = new THREE.BoxGeometry(0.018, 0.002, 0.018);

    var rowsZ = [HS_Z, LS_Z];
    for (var r = 0; r < 2; r++) {
      for (var i = 0; i < DIE_XS.length; i++) {
        var cx = DIE_XS[i];
        var cz = rowsZ[r];
        addMesh(g, skirtGeo, M.sinter, cx, SIN_BOT, cz);
        addMesh(g, bedGeo, M.alPad, cx, SIN_BOT + sinH * 0.52, cz);
        // Micro corner bleed accents
        addMesh(g, regDotGeo, M.sinter, cx - 0.132, SIN_BOT + 0.001, cz - 0.102);
        addMesh(g, regDotGeo, M.sinter, cx + 0.132, SIN_BOT + 0.001, cz + 0.102);
      }
    }

    parts.push({ id: 'sinter', obj: g, ex: [0, 0.12, 0] });
  })();

  // =========================================================================
  // 5. DIE: 8 Silicon Carbide (SiC) MOSFET Dies (4 High-Side + 4 Low-Side)
  // =========================================================================
  (function buildDies() {
    var g = new THREE.Group();

    // Shared geometries for a single SiC MOSFET die (0.26 x 0.20, height 0.0415)
    var backMetalGeo = chamferBlock(0.258, 0.0055, 0.198, 0.0015, 0.004);
    var sicBodyGeo = chamferBlock(0.260, 0.029, 0.200, 0.003, 0.005);

    // Outer HV edge-termination polyimide guard ring (hollow frame on top of SiC)
    var guardSh = rectXZ(0, 0, 0.250, 0.190, 0.006);
    guardSh.holes.push(rectXZ(0, 0, 0.214, 0.154, 0.004, true));
    var guardGeo = extrudeY(guardSh, 0.0045, 0.001, 0.001, 1, 3);

    // Inner metallic field-plate termination ring
    var ringSh = rectXZ(0, 0, 0.236, 0.176, 0.005);
    ringSh.holes.push(rectXZ(0, 0, 0.228, 0.168, 0.004, true));
    var ringGeo = extrudeY(ringSh, 0.0025, 0, 0, 1, 3);

    // Dual active source metallization pads (split by fine central gate runner)
    var srcLeftGeo = chamferBlock(0.098, 0.006, 0.136, 0.0015, 0.005);
    var srcRightGeo = chamferBlock(0.092, 0.006, 0.098, 0.0015, 0.005);

    // Dedicated Gate bond pad and Kelvin-Source bond pad along gate edge (+z local)
    var gatePadGeo = chamferBlock(0.036, 0.0065, 0.034, 0.0012, 0.004);
    var kelvPadGeo = chamferBlock(0.034, 0.0065, 0.032, 0.0012, 0.004);

    // Micro gate-runner distribution fingers (central spine + outer branches)
    var runSpineGeo = new THREE.BoxGeometry(0.008, 0.0035, 0.146);
    var runBarGeo = new THREE.BoxGeometry(0.194, 0.003, 0.006);
    var runSubGeo = new THREE.BoxGeometry(0.088, 0.003, 0.005);
    var passivGeo = new THREE.BoxGeometry(0.212, 0.002, 0.152);

    function createDieGroup(gateSignZ) {
      // gateSignZ = -1 for HS (gate pad on -Z edge), +1 for LS (gate pad on +Z edge)
      var d = new THREE.Group();
      addMesh(d, backMetalGeo, M.niPlate, 0, DIE_BOT, 0);
      addMesh(d, sicBodyGeo, M.sic, 0, DIE_BOT + 0.0055, 0);
      var topY = DIE_BOT + 0.0345;
      addMesh(d, passivGeo, M.polyimide, 0, topY + 0.001, 0);
      addMesh(d, guardGeo, M.polyimide, 0, topY, 0);
      addMesh(d, ringGeo, M.alPad, 0, topY + 0.0035, 0);

      // Left large source pad (always spans full active depth)
      addMesh(d, srcLeftGeo, M.alPad, -0.053, topY + 0.001, 0);
      // Right source pad (recessed back from gate/Kelvin pads on gateSignZ edge)
      addMesh(d, srcRightGeo, M.alPad, 0.056, topY + 0.001, -gateSignZ * 0.019);

      // Gate pad (at x = +0.080, z = gateSignZ * 0.068)
      addMesh(d, gatePadGeo, M.alPad, 0.080, topY + 0.001, gateSignZ * 0.066);
      // Kelvin-Source pad (at x = +0.036, z = gateSignZ * 0.066)
      addMesh(d, kelvPadGeo, M.alPad, 0.036, topY + 0.001, gateSignZ * 0.066);

      // Gate distribution runner fingers
      addMesh(d, runSpineGeo, M.alPad, 0.003, topY + 0.0025, 0);
      addMesh(d, runBarGeo, M.alPad, 0, topY + 0.002, -gateSignZ * 0.072);
      addMesh(d, runSubGeo, M.alPad, 0.048, topY + 0.002, gateSignZ * 0.040);
      return d;
    }

    for (var i = 0; i < DIE_XS.length; i++) {
      var hs = createDieGroup(-1);
      hs.position.set(DIE_XS[i], 0, HS_Z);
      g.add(hs);

      var ls = createDieGroup(1);
      ls.position.set(DIE_XS[i], 0, LS_Z);
      g.add(ls);
    }

    parts.push({ id: 'die', obj: g, ex: [0, 0.36, 0] });
  })();

  // =========================================================================
  // 6. NTC: Surface-Mount NTC Temperature Sensor Assembly
  // =========================================================================
  (function buildNTC() {
    var g = new THREE.Group();
    var cx = 1.03;
    var cz = -0.36;

    // Ceramic thermistor sintered oxide core
    var bodyGeo = chamferBlock(0.116, 0.056, 0.090, 0.004, 0.008);
    addMesh(g, bodyGeo, M.ntcBody, cx, CU_T_TOP + 0.011, cz);

    // Protective dark glass passivation glaze stripe across top face
    var glazeGeo = chamferBlock(0.098, 0.005, 0.076, 0.0015, 0.004);
    addMesh(g, glazeGeo, M.ntcGlaze, cx, CU_T_TOP + 0.066, cz);

    // Dual wrap-around nickel-tin end-cap electrodes
    var capGeo = chamferBlock(0.032, 0.064, 0.096, 0.004, 0.007);
    addMesh(g, capGeo, M.niPlate, cx - 0.064, CU_T_TOP + 0.007, cz);
    addMesh(g, capGeo, M.niPlate, cx + 0.064, CU_T_TOP + 0.007, cz);

    // Curved solder meniscus fillets at both ends (extruded Z profiles)
    var filPtsL = [
      [-0.096, 0], [-0.046, 0], [-0.046, 0.008],
      [-0.076, 0.014], [-0.080, 0.052], [-0.086, 0.030], [-0.096, 0.008]
    ];
    var filGeoL = extrudeZ(poly2D(filPtsL, 0.003), 0.104, 0.002, 0.002, 1, 4);
    addMesh(g, filGeoL, M.solder, cx, CU_T_TOP + 0.0005, cz);

    var filPtsR = [
      [0.046, 0], [0.096, 0], [0.096, 0.008],
      [0.086, 0.030], [0.080, 0.052], [0.076, 0.014], [0.046, 0.008]
    ];
    var filGeoR = extrudeZ(poly2D(filPtsR, 0.003), 0.104, 0.002, 0.002, 1, 4);
    addMesh(g, filGeoR, M.solder, cx, CU_T_TOP + 0.0005, cz);

    // Thin solder under-pads directly mating onto the twin AMB copper pads
    var padSolGeo = chamferBlock(0.052, 0.0075, 0.108, 0.002, 0.006);
    addMesh(g, padSolGeo, M.solder, cx - 0.066, CU_T_TOP + 0.0005, cz);
    addMesh(g, padSolGeo, M.solder, cx + 0.066, CU_T_TOP + 0.0005, cz);

    parts.push({ id: 'ntc', obj: g, ex: [0.22, 0.36, -0.18] });
  })();

  // =========================================================================
  // 7. CLIP: Heavy Formed Copper Power Clips + Signal Wedge-Bond Wires
  // =========================================================================
  (function buildClipsAndWires() {
    // --- 7A: Stamped & Formed Copper Power Clips (HS & LS Twin-Die Pairs) ---
    var gClip = new THREE.Group();

    // High-Side clip side-profile in (z, y): die pad (-0.38..-0.25) -> arch -> AC landing (+0.095..+0.165)
    var hsProfPts = [
      [-0.380, DIE_TOP + 0.0005],
      [-0.250, DIE_TOP + 0.0005],
      [-0.175, 0.188],
      [0.025, 0.188],
      [0.095, CU_T_TOP + 0.0005],
      [0.168, CU_T_TOP + 0.0005],
      [0.168, CU_T_TOP + 0.024],
      [0.110, CU_T_TOP + 0.024],
      [0.036, 0.214],
      [-0.186, 0.214],
      [-0.262, DIE_TOP + 0.024],
      [-0.380, DIE_TOP + 0.024]
    ];
    var hsArmGeo = extrudeX(poly2D(hsProfPts, 0.012), 0.116, 0.003, 0.003, 1, 4);

    // Low-Side clip side-profile in (z, y): die pad (+0.22..+0.34) -> arch -> DC- landing (+0.485..+0.565)
    var lsProfPts = [
      [0.215, DIE_TOP + 0.0005],
      [0.335, DIE_TOP + 0.0005],
      [0.378, 0.176],
      [0.445, 0.176],
      [0.485, CU_T_TOP + 0.0005],
      [0.565, CU_T_TOP + 0.0005],
      [0.565, CU_T_TOP + 0.023],
      [0.500, CU_T_TOP + 0.023],
      [0.456, 0.200],
      [0.366, 0.200],
      [0.324, DIE_TOP + 0.023],
      [0.215, DIE_TOP + 0.023]
    ];
    var lsArmGeo = extrudeX(poly2D(lsProfPts, 0.010), 0.106, 0.003, 0.003, 1, 4);

    // Embossed stiffening ribs, weld knurls, and twin-pair tie bars
    var hsSpineGeo = chamferBlock(0.54, 0.024, 0.090, 0.003, 0.008);
    var hsSpineRib = chamferBlock(0.46, 0.009, 0.026, 0.002, 0.004);
    var hsFootBar = chamferBlock(0.55, 0.023, 0.070, 0.003, 0.008);
    var lsFootBar = chamferBlock(0.54, 0.022, 0.076, 0.003, 0.008);
    var lsArmRib = chamferBlock(0.026, 0.008, 0.076, 0.002, 0.004);
    var dimpleBoss = chamferBlock(0.076, 0.006, 0.072, 0.002, 0.006);
    var weldRibGeo = chamferBlock(0.092, 0.005, 0.010, 0.001, 0.002);

    // Pair indices: [0,1] -> left twin-die clip, [2,3] -> right twin-die clip
    var pairCenters = [-0.44, 0.44];
    for (var i = 0; i < DIE_XS.length; i++) {
      var cx = DIE_XS[i];
      // Offset clip arms slightly -X (-0.045) to give wide open access to gate/Kelvin pads (+X)
      var ax = cx - 0.045;
      addMesh(gClip, hsArmGeo, M.cuClip, ax, 0, 0);
      addMesh(gClip, dimpleBoss, M.cuClip, ax, DIE_TOP + 0.023, -0.315);
      addMesh(gClip, lsArmGeo, M.cuClip, ax, 0, 0);
      addMesh(gClip, dimpleBoss, M.cuClip, ax, DIE_TOP + 0.022, 0.275);
      addMesh(gClip, lsArmRib, M.cuClip, ax, 0.199, 0.411);

      // Ultrasonic weld serrations on landing feet
      for (var w = -1; w <= 1; w++) {
        addMesh(gClip, weldRibGeo, M.cuAmbTop, ax, CU_T_TOP + 0.023, 0.132 + w * 0.017);
        addMesh(gClip, weldRibGeo, M.cuAmbTop, ax, CU_T_TOP + 0.022, 0.525 + w * 0.017);
      }
    }

    for (var p = 0; p < pairCenters.length; p++) {
      var px = pairCenters[p] - 0.045;
      // High-side twin-clip elevated stiffened bridge spine & unified AC weld foot
      addMesh(gClip, hsSpineGeo, M.cuClip, px, 0.190, -0.075);
      addMesh(gClip, hsSpineRib, M.cuClip, px, 0.213, -0.075);
      addMesh(gClip, hsFootBar, M.cuClip, px, CU_T_TOP + 0.0005, 0.132);
      // Low-side twin-clip unified DC- weld bar (low profile so LS gate wires clear high above)
      addMesh(gClip, lsFootBar, M.cuClip, px, CU_T_TOP + 0.0005, 0.525);
    }

    // Fine top-side sinter contact cushions under each clip die pad
    var topSinGeo = chamferBlock(0.112, 0.005, 0.118, 0.001, 0.004);
    for (var j = 0; j < DIE_XS.length; j++) {
      addMesh(gClip, topSinGeo, M.sinter, DIE_XS[j] - 0.045, DIE_TOP + 0.0002, -0.315);
      addMesh(gClip, topSinGeo, M.sinter, DIE_XS[j] - 0.045, DIE_TOP + 0.0002, 0.275);
    }

    parts.push({ id: 'clip', obj: gClip, ex: [0, 0.86, 0] });

    // --- 7B: Ultrasonic Aluminum Wedge-Bond Signal Wires (16 Arched Loops) ---
    var gWire = new THREE.Group();
    var wedgeFootGeo = chamferBlock(0.014, 0.006, 0.020, 0.0015, 0.003);

    function addBondWire(x0, y0, z0, x1, y1, z1, apexY) {
      var curve = new BondWireCurve(
        new THREE.Vector3(x0, y0, z0),
        new THREE.Vector3(x1, y1, z1),
        apexY,
        0.24
      );
      var tGeo = new THREE.TubeGeometry(curve, 14, 0.0046, 6, false);
      addMesh(gWire, tGeo, M.alPad);
      addMesh(gWire, wedgeFootGeo, M.alPad, x0, y0 - 0.001, z0);
      addMesh(gWire, wedgeFootGeo, M.alPad, x1, y1 - 0.001, z1);
    }

    for (var k = 0; k < DIE_XS.length; k++) {
      var bx = DIE_XS[k];
      // High-Side Gate wire -> G_H inner trace (-0.62)
      addBondWire(bx + 0.080, DIE_TOP + 0.002, HS_Z - 0.066, bx + 0.080, CU_T_TOP + 0.002, -0.620, 0.148);
      // High-Side Kelvin-Source wire -> KS_H outer trace (-0.73)
      addBondWire(bx + 0.036, DIE_TOP + 0.002, HS_Z - 0.066, bx + 0.036, CU_T_TOP + 0.002, -0.730, 0.170);

      // Low-Side Gate wire -> arches over DC- strip -> G_L inner trace (+0.64)
      addBondWire(bx + 0.080, DIE_TOP + 0.002, LS_Z + 0.066, bx + 0.080, CU_T_TOP + 0.002, 0.640, 0.168);
      // Low-Side Kelvin-Source wire -> arches over DC- & G_L -> KS_L outer trace (+0.735)
      addBondWire(bx + 0.036, DIE_TOP + 0.002, LS_Z + 0.066, bx + 0.036, CU_T_TOP + 0.002, 0.735, 0.192);
    }

    parts.push({ id: 'clip', obj: gWire, ex: [0, 0.60, 0] });
  })();

  // =========================================================================
  // 8. TERMINAL: DC+, DC-, and AC Heavy Copper Power Terminals
  // =========================================================================
  (function buildTerminals() {
    var nutGeoDC = hexNutGeo(0.228, 0.066, 0.072, 0.005);
    var nutGeoAC = hexNutGeo(0.246, 0.066, 0.082, 0.005);

    // Helper for DC+ (-Z) and DC- (+Z) mirror power terminals exiting -X
    function buildDCTerminal(centerZ, exVec) {
      var g = new THREE.Group();

      // Side-profile S-bend copper leadframe (in XY plane, extruded along Z = 0.26)
      // Welds on AMB x in [-1.14, -0.92], rises at -1.16..-1.25, exits horizontally to -1.44
      var bendPts = [
        [-0.92, CU_T_TOP + 0.0005],
        [-1.14, CU_T_TOP + 0.0005],
        [-1.23, TERM_Y0],
        [-1.45, TERM_Y0],
        [-1.45, TERM_Y1],
        [-1.19, TERM_Y1],
        [-1.10, CU_T_TOP + 0.038],
        [-0.92, CU_T_TOP + 0.038]
      ];
      var bendGeo = extrudeZ(poly2D(bendPts, 0.015), 0.256, 0.004, 0.004, 1, 5);
      addMesh(g, bendGeo, M.cuTerm, 0, 0, centerZ);

      // External bolted lug plate (x in [-1.86, -1.42], z width 0.28) with through bolt hole
      var lugSh = polyXZ([
        [-1.42, centerZ + 0.14], [-1.82, centerZ + 0.14],
        [-1.86, centerZ + 0.10], [-1.86, centerZ - 0.10],
        [-1.82, centerZ - 0.14], [-1.42, centerZ - 0.14]
      ], 0.016);
      lugSh.holes.push(holeCircleXZ(-1.65, centerZ, 0.082));
      var lugGeo = extrudeY(lugSh, TERM_Y1 - TERM_Y0, 0.004, 0.004, 1, 6);
      addMesh(g, lugGeo, M.cuTerm, 0, TERM_Y0, 0);

      // Bright nickel-plated top bolting wear-pad ring around hole
      var padSh = rectXZ(-1.65, centerZ, 0.30, 0.25, 0.025);
      padSh.holes.push(holeCircleXZ(-1.65, centerZ, 0.084));
      addMesh(g, extrudeY(padSh, 0.005, 0.001, 0.001, 1, 6), M.niPlate, 0, TERM_Y1, 0);

      // Captive hexagonal weld nut nested directly beneath external lug
      addMesh(g, nutGeoDC, M.steel, -1.65, TERM_Y0 - 0.067, centerZ);

      // Ultrasonic weld knurl ribs on internal AMB landing foot
      var wRib = chamferBlock(0.016, 0.007, 0.22, 0.0015, 0.003);
      for (var r = 0; r < 3; r++) {
        addMesh(g, wRib, M.cuAmbTop, -0.96 - r * 0.055, CU_T_TOP + 0.037, centerZ);
      }

      // Molded-in moisture-lock anchor teeth gripping the housing wall (-1.40 .. -1.32)
      var toothGeo = chamferBlock(0.018, 0.014, 0.286, 0.002, 0.003);
      addMesh(g, toothGeo, M.cuTerm, -1.34, TERM_Y0 - 0.004, centerZ);
      addMesh(g, toothGeo, M.cuTerm, -1.39, TERM_Y0 - 0.004, centerZ);

      // Subtle stamped reinforcement side flanges along the gooseneck riser
      var flangeGeo = chamferBlock(0.11, 0.012, 0.014, 0.002, 0.003);
      addMesh(g, flangeGeo, M.cuTerm, -1.24, TERM_Y1 - 0.006, centerZ - 0.132);
      addMesh(g, flangeGeo, M.cuTerm, -1.24, TERM_Y1 - 0.006, centerZ + 0.132);

      parts.push({ id: 'terminal', obj: g, ex: exVec });
    }

    buildDCTerminal(-0.35, [-0.78, 0.58, -0.10]);
    buildDCTerminal(0.35, [-0.78, 0.58, 0.10]);

    // AC Phase Output Terminal: welds onto Front AC island (z: +0.14..+0.46),
    // rises & jogs smoothly inside housing to exit centered at z = 0 on +X
    (function buildACTerminal() {
      var g = new THREE.Group();
      var footZ = 0.30;

      // Internal S-bend riser on Front AC island (x: +0.92..+1.23, z width 0.30 centered at +0.30)
      var acBendPts = [
        [0.92, CU_T_TOP + 0.0005],
        [1.14, CU_T_TOP + 0.0005],
        [1.22, TERM_Y0],
        [1.26, TERM_Y0],
        [1.26, TERM_Y1],
        [1.18, TERM_Y1],
        [1.10, CU_T_TOP + 0.038],
        [0.92, CU_T_TOP + 0.038]
      ];
      var acBendGeo = extrudeZ(poly2D(acBendPts, 0.014), 0.30, 0.004, 0.004, 1, 5);
      addMesh(g, acBendGeo, M.cuTerm, 0, 0, footZ);

      // Horizontal lateral transition yoke + wide external bolted AC lug (y: TERM_Y0..TERM_Y1)
      var acPlateSh = polyXZ([
        [1.18, 0.45], [1.26, 0.45], [1.34, 0.195],
        [1.83, 0.195], [1.88, 0.145], [1.88, -0.145],
        [1.83, -0.195], [1.33, -0.195], [1.20, 0.15], [1.18, 0.15]
      ], 0.018);
      acPlateSh.holes.push(holeCircleXZ(1.66, 0, 0.092));
      var acPlateGeo = extrudeY(acPlateSh, TERM_Y1 - TERM_Y0, 0.004, 0.004, 1, 6);
      addMesh(g, acPlateGeo, M.cuTerm, 0, TERM_Y0, 0);

      // Bright nickel-plated external AC bolting contact wear pad
      var acPadSh = rectXZ(1.66, 0, 0.33, 0.34, 0.028);
      acPadSh.holes.push(holeCircleXZ(1.66, 0, 0.094));
      addMesh(g, extrudeY(acPadSh, 0.005, 0.001, 0.001, 1, 6), M.niPlate, 0, TERM_Y1, 0);

      // Captive hexagonal M8-class weld nut beneath AC lug
      addMesh(g, nutGeoAC, M.steel, 1.66, TERM_Y0 - 0.067, 0);

      // Ultrasonic weld ribs on internal AC landing foot
      var acWRib = chamferBlock(0.018, 0.007, 0.26, 0.0015, 0.003);
      for (var w = 0; w < 3; w++) {
        addMesh(g, acWRib, M.cuAmbTop, 0.96 + w * 0.055, CU_T_TOP + 0.037, footZ);
      }

      // Mold-lock anchor teeth gripping the +X housing wall
      var acTooth = chamferBlock(0.018, 0.014, 0.40, 0.002, 0.003);
      addMesh(g, acTooth, M.cuTerm, 1.35, TERM_Y0 - 0.004, 0);
      addMesh(g, acTooth, M.cuTerm, 1.40, TERM_Y0 - 0.004, 0);

      // Embossed stiffening ribs on AC transition neck
      var stiffRib = chamferBlock(0.16, 0.009, 0.024, 0.002, 0.004);
      addMesh(g, stiffRib, M.cuTerm, 1.43, TERM_Y1 - 0.002, -0.12);
      addMesh(g, stiffRib, M.cuTerm, 1.43, TERM_Y1 - 0.002, 0.12);

      parts.push({ id: 'terminal', obj: g, ex: [0.78, 0.58, 0] });
    })();
  })();

  // =========================================================================
  // 9. PINS: 9 Compliant Press-Fit ("Eye-of-the-Needle") Signal Pins
  // =========================================================================
  (function buildSignalPins() {
    var g = new THREE.Group();

    // Shared geometry components for a single press-fit control pin
    // 1) Ultrasonic weld / solder L-shoe base landing on AMB copper pad (y: CU_T_TOP..+0.034)
    var shoeFootGeo = chamferBlock(0.068, 0.018, 0.044, 0.003, 0.006);
    var shoeCollarGeo = chamferBlock(0.042, 0.030, 0.042, 0.003, 0.005);

    // 2) Vertical square stem rising through cavity & upper mold chimney (y: 0.075..0.72)
    var stemGeo = chamferBlock(0.028, 0.645, 0.028, 0.002, 0.003);

    // 3) Barbed seating / press-in force shoulder right above mold chimney (y: 0.61..0.66)
    var shoulderPts = [
      [-0.015, 0.0], [0.015, 0.0], [0.027, 0.014],
      [0.027, 0.038], [0.019, 0.052], [-0.019, 0.052],
      [-0.027, 0.038], [-0.027, 0.014]
    ];
    var shoulderGeo = extrudeZ(poly2D(shoulderPts, 0.003), 0.030, 0.002, 0.002, 1, 3);

    // 4) Compliant press-fit "eye-of-the-needle" zone with real through-slot (y: 0.715..1.00)
    var eyeOuter = poly2D([
      [-0.014, 0.0], [0.014, 0.0],
      [0.018, 0.042], [0.029, 0.115], [0.029, 0.175],
      [0.018, 0.235], [0.011, 0.268], [0.004, 0.285],
      [-0.004, 0.285], [-0.011, 0.268], [-0.018, 0.235],
      [-0.029, 0.175], [-0.029, 0.115], [-0.018, 0.042]
    ], 0.005);
    var eyeHole = poly2D([
      [-0.009, 0.088], [0.009, 0.088],
      [0.012, 0.145], [0.009, 0.202],
      [-0.009, 0.202], [-0.012, 0.145]
    ], 0.004, true);
    eyeOuter.holes.push(eyeHole);
    var eyeGeo = extrudeZ(eyeOuter, 0.022, 0.0018, 0.0018, 1, 4);

    // Small solder fillet rim at base of each pin shoe
    var pinSolGeo = chamferBlock(0.078, 0.006, 0.052, 0.002, 0.006);

    for (var i = 0; i < ALL_PINS.length; i++) {
      var px = ALL_PINS[i][0];
      var pz = ALL_PINS[i][1];
      addMesh(g, pinSolGeo, M.solder, px, CU_T_TOP + 0.0005, pz);
      addMesh(g, shoeFootGeo, M.niPlate, px, CU_T_TOP + 0.004, pz);
      addMesh(g, shoeCollarGeo, M.pinGold, px, CU_T_TOP + 0.018, pz);
      addMesh(g, stemGeo, M.pinGold, px, 0.075, pz);
      addMesh(g, shoulderGeo, M.pinGold, px, 0.610, pz);
      addMesh(g, eyeGeo, M.pinGold, px, 0.715, pz);
    }

    parts.push({ id: 'pins', obj: g, ex: [0, 1.24, 0] });
  })();

  // =========================================================================
  // 10. MOLD: Split Molded Housing (Lower Structural Frame + Removable Lid)
  // =========================================================================
  (function buildMoldHousing() {
    // --- 10A: Lower Molded Frame (y: -0.0995 .. +0.290) ---
    var gLow = new THREE.Group();

    // Lower solid perimeter band below terminal exit level (y: BP_TOP+0.0005 .. TERM_Y0-0.001)
    var lowBandH = (TERM_Y0 - 0.001) - (BP_TOP + 0.0005);
    var lowOuter = rectXZ(0, 0, 2.84, 1.88, 0.095);
    lowOuter.holes.push(rectXZ(0, 0, 2.62, 1.66, 0.055, true));
    addMesh(gLow, extrudeY(lowOuter, lowBandH, 0.007, 0.007, 1, 5), M.moldLow, 0, BP_TOP + 0.0005, 0);

    // Upper wall piers flanking terminal slots (y: TERM_Y0-0.001 .. MOLD_SPLIT)
    var upBandY = TERM_Y0 - 0.001;
    var upBandH = MOLD_SPLIT - upBandY;

    // Long Rear (-Z) and Front (+Z) full walls
    var longWallGeo = chamferBlock(2.84, upBandH, 0.11, 0.005, 0.02);
    addMesh(gLow, longWallGeo, M.moldLow, 0, upBandY, -0.885);
    addMesh(gLow, longWallGeo, M.moldLow, 0, upBandY, 0.885);

    // Left (-X) wall split into 3 piers around DC+ (-0.50..-0.20) and DC- (+0.20..+0.50) slots
    var leftOuterPier = chamferBlock(0.11, upBandH, 0.33, 0.005, 0.012);
    var leftMidPier = chamferBlock(0.11, upBandH, 0.39, 0.005, 0.012);
    addMesh(gLow, leftOuterPier, M.moldLow, -1.365, upBandY, -0.67);
    addMesh(gLow, leftMidPier, M.moldLow, -1.365, upBandY, 0);
    addMesh(gLow, leftOuterPier, M.moldLow, -1.365, upBandY, 0.67);

    // Right (+X) wall split into 2 piers around AC (-0.21..+0.21) slot
    var rightPier = chamferBlock(0.11, upBandH, 0.62, 0.005, 0.012);
    addMesh(gLow, rightPier, M.moldLow, 1.365, upBandY, -0.525);
    addMesh(gLow, rightPier, M.moldLow, 1.365, upBandY, 0.525);

    // Internal stepped tongue-and-groove mating rim / silicone-gel dam ledge along top edge
    var rimRailLong = chamferBlock(2.68, 0.016, 0.034, 0.002, 0.006);
    addMesh(gLow, rimRailLong, M.moldDark, 0, MOLD_SPLIT - 0.004, -0.848);
    addMesh(gLow, rimRailLong, M.moldDark, 0, MOLD_SPLIT - 0.004, 0.848);

    // Internal molded pin-comb spacer fingers along -Z and +Z inner walls (clear of pins at +-0.73)
    var combGeo = chamferBlock(0.036, 0.16, 0.054, 0.003, 0.006);
    var combXs = [-0.93, -0.69, -0.43, 0.78, 1.00];
    for (var cb = 0; cb < combXs.length; cb++) {
      addMesh(gLow, combGeo, M.moldLow, combXs[cb], 0.08, -0.806);
      if (cb < 4) addMesh(gLow, combGeo, M.moldLow, combXs[cb], 0.08, 0.806);
    }

    // 6 External stepped mounting bolt bosses with stainless steel compression sleeves
    var bossSh = new THREE.Shape();
    bossSh.absarc(0, 0, 0.126, 0, Math.PI * 2, false);
    bossSh.holes.push(holeCircleXZ(0, 0, 0.082));
    var bossGeo = extrudeY(bossSh, 0.23, 0.006, 0.006, 1, 14);
    var sleeveGeo = bushingGeo(0.055, 0.081, 0.235, 0.095, 0.018, 14);
    var bossWebX = chamferBlock(0.11, 0.17, 0.06, 0.004, 0.008);
    var bossWebZ = chamferBlock(0.06, 0.17, 0.11, 0.004, 0.008);

    for (var b = 0; b < MOUNT_PTS.length; b++) {
      var mx = MOUNT_PTS[b][0];
      var mz = MOUNT_PTS[b][1];
      addMesh(gLow, bossGeo, M.moldLow, mx, BP_TOP + 0.001, mz);
      addMesh(gLow, sleeveGeo, M.steel, mx, BP_TOP + 0.001, mz);
      if (Math.abs(mx) > 0.5) {
        addMesh(gLow, bossWebX, M.moldLow, mx - Math.sign(mx) * 0.09, BP_TOP + 0.001, mz);
      } else {
        addMesh(gLow, bossWebZ, M.moldLow, mx, BP_TOP + 0.001, mz - Math.sign(mz) * 0.075);
      }
    }

    // External structural vertical stiffening gusset ribs along front and rear walls
    var wallRibGeo = chamferBlock(0.036, 0.34, 0.042, 0.004, 0.006);
    var ribXs = [-1.14, -0.76, -0.38, 0.38, 0.76, 1.14];
    for (var wr = 0; wr < ribXs.length; wr++) {
      addMesh(gLow, wallRibGeo, M.moldLow, ribXs[wr], BP_TOP + 0.02, -0.95);
      addMesh(gLow, wallRibGeo, M.moldLow, ribXs[wr], BP_TOP + 0.02, 0.95);
    }

    // External under-lug captive-nut pocket pedestals for DC+, DC-, and AC
    function addNutPedestal(xCenter, zCenter, widthX, depthZ, hexFlat, dirSign) {
      // Base shelf below hex nut (y: 0.06 .. 0.141)
      var baseH = 0.081;
      var shelf = chamferBlock(widthX, baseH, depthZ, 0.005, 0.016);
      addMesh(gLow, shelf, M.moldLow, xCenter, 0.060, zCenter);

      // Sloped support gusset bracket connecting pedestal underside back to housing wall
      var gusPts = dirSign < 0
        ? [[-1.42, -0.05], [-1.42, 0.062], [-1.81, 0.062], [-1.74, 0.030]]
        : [[1.42, -0.05], [1.42, 0.062], [1.83, 0.062], [1.76, 0.030]];
      var gusGeo = extrudeZ(poly2D(gusPts, 0.008), depthZ * 0.78, 0.004, 0.004, 1, 4);
      addMesh(gLow, gusGeo, M.moldLow, 0, 0, zCenter);

      // Upper pocket collar framing the hex nut (y: 0.141 .. 0.208) with hexagonal cutout
      var colSh = rectXZ(xCenter, zCenter, widthX, depthZ, 0.016);
      var rHex = (hexFlat * 0.5) / Math.cos(Math.PI / 6.0);
      var hPts = [];
      for (var hi = 0; hi < 6; hi++) {
        var ha = (hi * Math.PI) / 3.0;
        hPts.push([xCenter + dirSign * 0.02 + Math.cos(ha) * rHex, zCenter + Math.sin(ha) * rHex]);
      }
      colSh.holes.push(polyXZ(hPts, 0.005, true));
      addMesh(gLow, extrudeY(colSh, 0.067, 0.004, 0.004, 1, 4), M.moldLow, 0, 0.141, 0);
    }

    addNutPedestal(-1.63, -0.35, 0.43, 0.32, 0.252, -1);
    addNutPedestal(-1.63, 0.35, 0.43, 0.32, 0.252, -1);
    addNutPedestal(1.64, 0.0, 0.45, 0.41, 0.272, 1);

    // High-voltage creepage & clearance barrier fin wall between DC+ and DC- at -X
    var barPts = [
      [-1.425, -0.05], [-1.85, 0.02], [-1.86, 0.41],
      [-1.81, 0.45], [-1.425, 0.45]
    ];
    addMesh(gLow, extrudeZ(poly2D(barPts, 0.015), 0.058, 0.005, 0.005, 1, 4), M.moldLow, 0, 0, 0);

    // Horizontal creepage-extension fins along both faces of the HV barrier wall
    var finCreepGeo = chamferBlock(0.39, 0.020, 0.104, 0.003, 0.006);
    var creepYs = [0.10, 0.21, 0.32, 0.415];
    for (var cf = 0; cf < creepYs.length; cf++) {
      addMesh(gLow, finCreepGeo, M.moldDark, -1.63, creepYs[cf], 0);
    }

    // Small perimeter laser-weld / alignment witness lugs along parting line
    var latchGeo = chamferBlock(0.11, 0.042, 0.024, 0.003, 0.005);
    var latchXs = [-0.95, 0.0, 0.95];
    for (var lt = 0; lt < latchXs.length; lt++) {
      addMesh(gLow, latchGeo, M.moldDark, latchXs[lt], MOLD_SPLIT - 0.044, -0.945);
      addMesh(gLow, latchGeo, M.moldDark, latchXs[lt], MOLD_SPLIT - 0.044, 0.945);
    }

    parts.push({ id: 'mold', obj: gLow, ex: [0, 1.28, 0] });

    // --- 10B: Removable Upper Molded Cover / Encapsulation Cap (y: +0.291 .. +0.62) ---
    var gTop = new THREE.Group();

    // 1) Perimeter mating skirt (y: 0.291 .. 0.348) sitting cleanly on lower frame rim
    var skirtSh = rectXZ(0, 0, 2.84, 1.88, 0.095);
    skirtSh.holes.push(rectXZ(0, 0, 2.62, 1.66, 0.055, true));
    addMesh(gTop, extrudeY(skirtSh, 0.057, 0.005, 0.005, 1, 5), M.moldTop, 0, MOLD_SPLIT + 0.001, 0);

    // Downward terminal clamping saddles sealing top of DC+, DC-, and AC necks (y: 0.271..0.292)
    var clampDC = chamferBlock(0.11, 0.021, 0.30, 0.003, 0.006);
    var clampAC = chamferBlock(0.11, 0.021, 0.42, 0.003, 0.006);
    addMesh(gTop, clampDC, M.moldTop, -1.365, TERM_Y1 + 0.001, -0.35);
    addMesh(gTop, clampDC, M.moldTop, -1.365, TERM_Y1 + 0.001, 0.35);
    addMesh(gTop, clampAC, M.moldTop, 1.365, TERM_Y1 + 0.001, 0.0);

    // 2) Main solid upper deck plate (y: 0.348 .. 0.495) with 9 EXACT square cutouts for signal pins
    var deckSh = rectXZ(0, 0, 2.84, 1.88, 0.095);
    for (var pi = 0; pi < ALL_PINS.length; pi++) {
      deckSh.holes.push(rectXZ(ALL_PINS[pi][0], ALL_PINS[pi][1], 0.056, 0.056, 0.007, true));
    }
    addMesh(gTop, extrudeY(deckSh, 0.147, 0.008, 0.008, 1, 5), M.moldTop, 0, 0.348, 0);

    // 3) Raised beveled outer perimeter bezel around top recessed panel (y: 0.495 .. MOLD_TOP)
    var bezelSh = rectXZ(0, 0, 2.74, 1.78, 0.082);
    bezelSh.holes.push(rectXZ(0, 0, 2.18, 1.06, 0.055, true));
    for (var pj = 0; pj < ALL_PINS.length; pj++) {
      bezelSh.holes.push(rectXZ(ALL_PINS[pj][0], ALL_PINS[pj][1], 0.058, 0.058, 0.007, true));
    }
    addMesh(gTop, extrudeY(bezelSh, MOLD_TOP - 0.495, 0.005, 0.005, 1, 5), M.moldTop, 0, 0.495, 0);

    // 4) Central top structural waffle cooling/stiffening ribs inside top recess (y: 0.495..0.517)
    var wafLong = chamferBlock(2.12, 0.022, 0.026, 0.003, 0.005);
    var wafCross = chamferBlock(0.026, 0.022, 1.02, 0.003, 0.005);
    for (var wz = -1; wz <= 1; wz++) {
      addMesh(gTop, wafLong, M.moldDark, 0, 0.494, wz * 0.28);
    }
    var wafXs = [-0.72, -0.36, 0.0, 0.36, 0.72];
    for (var wx = 0; wx < wafXs.length; wx++) {
      addMesh(gTop, wafCross, M.moldDark, wafXs[wx], 0.494, 0);
    }

    // 5) 9 Hollow pin-shroud chimneys + molded header skirts framing each press-fit signal pin
    var chimSh = rectXZ(0, 0, 0.094, 0.094, 0.012);
    chimSh.holes.push(rectXZ(0, 0, 0.056, 0.056, 0.007, true));
    var chimGeo = extrudeY(chimSh, 0.086, 0.003, 0.003, 1, 4);
    for (var pk = 0; pk < ALL_PINS.length; pk++) {
      addMesh(gTop, chimGeo, M.moldDark, ALL_PINS[pk][0], MOLD_TOP - 0.002, ALL_PINS[pk][1]);
    }

    // Low connector-bank tie rails joining neighboring pin chimneys
    var tieA = chamferBlock(0.56, 0.034, 0.118, 0.004, 0.012);
    var tieB = chamferBlock(0.32, 0.034, 0.118, 0.004, 0.012);
    addMesh(gTop, tieA, M.moldTop, -0.80, MOLD_TOP - 0.004, -0.73);
    addMesh(gTop, tieB, M.moldTop, 1.00, MOLD_TOP - 0.004, -0.73);
    addMesh(gTop, tieA, M.moldTop, -0.80, MOLD_TOP - 0.004, 0.73);

    // 6) 4 Gate-Driver PCB standoff bosses with knurled brass threaded heat-stake inserts
    var standSh = new THREE.Shape();
    standSh.absarc(0, 0, 0.076, 0, Math.PI * 2, false);
    standSh.holes.push(holeCircleXZ(0, 0, 0.044));
    var standGeo = extrudeY(standSh, 0.072, 0.004, 0.004, 1, 14);
    var insertGeo = bushingGeo(0.028, 0.043, 0.070, 0.052, 0.012, 12);
    var standPts = [
      [-1.12, -0.38], [1.12, -0.38], [-1.12, 0.38], [1.12, 0.38]
    ];
    for (var st = 0; st < standPts.length; st++) {
      addMesh(gTop, standGeo, M.moldDark, standPts[st][0], 0.494, standPts[st][1]);
      addMesh(gTop, insertGeo, M.brass, standPts[st][0], 0.500, standPts[st][1]);
    }

    // 7) 2 Asymmetric Poka-Yoke tapered PCB alignment guide posts
    var postPtsA = [
      new THREE.Vector2(0.054, 0), new THREE.Vector2(0.048, 0.025),
      new THREE.Vector2(0.042, 0.120), new THREE.Vector2(0.030, 0.148),
      new THREE.Vector2(0.014, 0.160), new THREE.Vector2(0.001, 0.164)
    ];
    var postPtsB = [
      new THREE.Vector2(0.064, 0), new THREE.Vector2(0.056, 0.025),
      new THREE.Vector2(0.050, 0.120), new THREE.Vector2(0.036, 0.148),
      new THREE.Vector2(0.018, 0.160), new THREE.Vector2(0.001, 0.164)
    ];
    addMesh(gTop, new THREE.LatheGeometry(postPtsA, 14), M.moldDark, -0.30, 0.494, -0.44);
    addMesh(gTop, new THREE.LatheGeometry(postPtsB, 14), M.moldDark, 0.38, 0.494, 0.44);

    // 8) 2 Mold transfer-gate / silicone potting fill-port ring bosses on top deck
    var portSh = new THREE.Shape();
    portSh.absarc(0, 0, 0.064, 0, Math.PI * 2, false);
    portSh.holes.push(holeCircleXZ(0, 0, 0.038));
    var portGeo = extrudeY(portSh, 0.018, 0.003, 0.003, 1, 14);
    var plugGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.010, 12);
    addMesh(gTop, portGeo, M.moldTop, -0.18, 0.494, 0.14);
    addMesh(gTop, plugGeo, M.moldDark, -0.18, 0.500, 0.14);
    addMesh(gTop, portGeo, M.moldTop, 0.18, 0.494, -0.14);
    addMesh(gTop, plugGeo, M.moldDark, 0.18, 0.500, -0.14);

    // 9) Side registration tabs & beveled gripping ribs along outer upper cover rim
    var topLatch = chamferBlock(0.11, 0.036, 0.024, 0.003, 0.005);
    for (var tl = 0; tl < latchXs.length; tl++) {
      addMesh(gTop, topLatch, M.moldDark, latchXs[tl], MOLD_SPLIT + 0.012, -0.945);
      addMesh(gTop, topLatch, M.moldDark, latchXs[tl], MOLD_SPLIT + 0.012, 0.945);
    }
    var sideGrip = chamferBlock(0.026, 0.14, 0.036, 0.003, 0.005);
    for (var sg = 0; sg < ribXs.length; sg++) {
      addMesh(gTop, sideGrip, M.moldTop, ribXs[sg], 0.34, -0.946);
      addMesh(gTop, sideGrip, M.moldTop, ribXs[sg], 0.34, 0.946);
    }

    // 10) Underside internal cross-ribs (visible when lid explodes upward, clear of clips & terminals)
    var underRibX = chamferBlock(2.44, 0.026, 0.028, 0.003, 0.005);
    var underRibZ = chamferBlock(0.028, 0.026, 1.24, 0.003, 0.005);
    addMesh(gTop, underRibX, M.moldDark, 0, 0.322, -0.26);
    addMesh(gTop, underRibX, M.moldDark, 0, 0.322, 0.26);
    for (var uz = -2; uz <= 2; uz++) {
      addMesh(gTop, underRibZ, M.moldDark, uz * 0.44, 0.322, 0);
    }

    parts.push({ id: 'mold', obj: gTop, ex: [0, 2.10, 0] });
  })();

  return parts;
};
