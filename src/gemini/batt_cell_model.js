window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.batt_cell = function (THREE) {
  'use strict';

  var parts = [];
  var PI = Math.PI;
  var HALF_PI = PI * 0.5;

  // Master dimensions (centered near origin, Y up, assembled ~1.96 x 1.46 x 0.62, exploded ~1.96 x 3.99 x 1.86)
  var CAN_W = 1.92;
  var CAN_T = 0.58;
  var CAN_Y0 = -0.66;
  var CAN_Y1 = 0.62;
  var CAN_R = 0.068;
  var CAN_WALL = 0.042;
  var CAN_FLOOR = 0.044;
  var CAN_IN_W = CAN_W - CAN_WALL * 2;
  var CAN_IN_T = CAN_T - CAN_WALL * 2;
  var CAN_IN_R = 0.038;
  var CAN_IN_Y0 = CAN_Y0 + CAN_FLOOR;
  var CAN_POCK_Y = 0.542;
  var CAN_POCK_W = CAN_W - 0.064;
  var CAN_POCK_T = CAN_T - 0.064;
  var CAN_POCK_R = 0.044;

  var TERM_X = 0.58;
  var FILL_X = 0.305;

  // Materials (MeshStandardMaterial only, generic industrial engineering palette)
  var matAlCan = new THREE.MeshStandardMaterial({ color: 0xcbd2da, metalness: 0.85, roughness: 0.27 });
  var matAlMachined = new THREE.MeshStandardMaterial({ color: 0xdce2e8, metalness: 0.90, roughness: 0.20 });
  var matAlRecess = new THREE.MeshStandardMaterial({ color: 0xa4aeb9, metalness: 0.86, roughness: 0.35 });
  var matAlFoil = new THREE.MeshStandardMaterial({ color: 0xe3e8ed, metalness: 0.93, roughness: 0.17 });
  var matCu = new THREE.MeshStandardMaterial({ color: 0xcf7844, metalness: 0.90, roughness: 0.24 });
  var matCuDark = new THREE.MeshStandardMaterial({ color: 0x9e532a, metalness: 0.84, roughness: 0.34 });
  var matNickel = new THREE.MeshStandardMaterial({ color: 0xd3d8de, metalness: 0.92, roughness: 0.18 });
  var matSteel = new THREE.MeshStandardMaterial({ color: 0x5c6570, metalness: 0.82, roughness: 0.36 });
  var matFilm = new THREE.MeshStandardMaterial({ color: 0x2e6d7a, metalness: 0.06, roughness: 0.38 });
  var matFilmEdge = new THREE.MeshStandardMaterial({ color: 0x245864, metalness: 0.05, roughness: 0.45 });
  var matLyte = new THREE.MeshStandardMaterial({
    color: 0x62cbe0, metalness: 0.06, roughness: 0.10,
    transparent: true, opacity: 0.42, depthWrite: false
  });
  var matLyteTop = new THREE.MeshStandardMaterial({
    color: 0xa2ebf7, metalness: 0.10, roughness: 0.06,
    transparent: true, opacity: 0.60, depthWrite: false, side: THREE.DoubleSide
  });
  var matTray = new THREE.MeshStandardMaterial({ color: 0xdedbd2, metalness: 0.02, roughness: 0.62 });
  var matMylar = new THREE.MeshStandardMaterial({
    color: 0xdce6ee, metalness: 0.04, roughness: 0.38,
    transparent: true, opacity: 0.54, depthWrite: false, side: THREE.DoubleSide
  });
  var matMylarSeam = new THREE.MeshStandardMaterial({ color: 0xc4d2dc, metalness: 0.04, roughness: 0.48 });
  var matCathode = new THREE.MeshStandardMaterial({ color: 0x232830, metalness: 0.14, roughness: 0.74 });
  var matAnode = new THREE.MeshStandardMaterial({ color: 0x383d46, metalness: 0.18, roughness: 0.66 });
  var matSep = new THREE.MeshStandardMaterial({ color: 0xebe8df, metalness: 0.02, roughness: 0.78 });
  var matTape = new THREE.MeshStandardMaterial({
    color: 0xc88224, metalness: 0.05, roughness: 0.28,
    transparent: true, opacity: 0.82
  });
  var matGreenTape = new THREE.MeshStandardMaterial({
    color: 0x2f8c66, metalness: 0.04, roughness: 0.34,
    transparent: true, opacity: 0.80
  });
  var matRubber = new THREE.MeshStandardMaterial({ color: 0x1e2227, metalness: 0.04, roughness: 0.84 });
  var matCeramic = new THREE.MeshStandardMaterial({ color: 0xeae5d8, metalness: 0.04, roughness: 0.34 });
  var matInsulPos = new THREE.MeshStandardMaterial({ color: 0xa44b3b, metalness: 0.04, roughness: 0.48 });
  var matInsulNeg = new THREE.MeshStandardMaterial({ color: 0x3b414a, metalness: 0.05, roughness: 0.48 });
  var matDarkPoly = new THREE.MeshStandardMaterial({ color: 0x2d333b, metalness: 0.06, roughness: 0.58 });

  // Custom curve class (ES6 class extends THREE.Curve) for C1-continuous rounded-rectangle / racetrack loops in XZ
  class RacetrackLoopCurve extends THREE.Curve {
    constructor(w, h, r, y) {
      super();
      this.hw = w * 0.5;
      this.hh = h * 0.5;
      this.r = Math.min(r, this.hw - 1e-4, this.hh - 1e-4);
      this.y = y;
      this.sx = Math.max(0, w - 2 * this.r);
      this.sz = Math.max(0, h - 2 * this.r);
      this.arc = HALF_PI * this.r;
      this.perim = 2 * this.sx + 2 * this.sz + 4 * this.arc;
    }

    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var u = ((t % 1) + 1) % 1;
      var d = u * this.perim;
      var sx = this.sx;
      var sz = this.sz;
      var hx = sx * 0.5;
      var hz = sz * 0.5;
      var r = this.r;
      var arc = this.arc;
      var a;

      if (d < sx) {
        return out.set(-hx + d, this.y, this.hh);
      }
      d -= sx;
      if (d < arc) {
        a = HALF_PI * (1 - d / arc);
        return out.set(hx + r * Math.cos(a), this.y, hz + r * Math.sin(a));
      }
      d -= arc;
      if (d < sz) {
        return out.set(this.hw, this.y, hz - d);
      }
      d -= sz;
      if (d < arc) {
        a = -HALF_PI * (d / arc);
        return out.set(hx + r * Math.cos(a), this.y, -hz + r * Math.sin(a));
      }
      d -= arc;
      if (d < sx) {
        return out.set(hx - d, this.y, -this.hh);
      }
      d -= sx;
      if (d < arc) {
        a = -HALF_PI - HALF_PI * (d / arc);
        return out.set(-hx + r * Math.cos(a), this.y, -hz + r * Math.sin(a));
      }
      d -= arc;
      if (d < sz) {
        return out.set(-this.hw, this.y, -hz + d);
      }
      d -= sz;
      a = PI - HALF_PI * Math.min(1, d / arc);
      return out.set(-hx + r * Math.cos(a), this.y, hz + r * Math.sin(a));
    }
  }

  // Geometry helpers (lightweight tessellation tuned for crisp engineering detail within <80k triangles)
  function mkMesh(geo, mat, noShadow) {
    var m = new THREE.Mesh(geo, mat);
    if (!noShadow) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
    return m;
  }

  function roundedRectShape(w, h, r, cx, cy, cw) {
    cx = cx || 0;
    cy = cy || 0;
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rad = Math.min(r, hw - 1e-4, hh - 1e-4);
    var p = cw ? new THREE.Path() : new THREE.Shape();
    if (!cw) {
      p.moveTo(cx - hw + rad, cy - hh);
      p.lineTo(cx + hw - rad, cy - hh);
      p.absarc(cx + hw - rad, cy - hh + rad, rad, -HALF_PI, 0, false);
      p.lineTo(cx + hw, cy + hh - rad);
      p.absarc(cx + hw - rad, cy + hh - rad, rad, 0, HALF_PI, false);
      p.lineTo(cx - hw + rad, cy + hh);
      p.absarc(cx - hw + rad, cy + hh - rad, rad, HALF_PI, PI, false);
      p.lineTo(cx - hw, cy - hh + rad);
      p.absarc(cx - hw + rad, cy - hh + rad, rad, PI, PI * 1.5, false);
    } else {
      p.moveTo(cx - hw + rad, cy - hh);
      p.absarc(cx - hw + rad, cy - hh + rad, rad, PI * 1.5, PI, true);
      p.lineTo(cx - hw, cy + hh - rad);
      p.absarc(cx - hw + rad, cy + hh - rad, rad, PI, HALF_PI, true);
      p.lineTo(cx + hw - rad, cy + hh);
      p.absarc(cx + hw - rad, cy + hh - rad, rad, HALF_PI, 0, true);
      p.lineTo(cx + hw, cy - hh + rad);
      p.absarc(cx + hw - rad, cy - hh + rad, rad, 0, -HALF_PI, true);
    }
    p.closePath();
    return p;
  }

  function racetrackShape(w, h, cx, cy, cw) {
    cx = cx || 0;
    cy = cy || 0;
    var r = h * 0.5;
    var straight = Math.max(1e-4, w * 0.5 - r);
    var p = cw ? new THREE.Path() : new THREE.Shape();
    if (!cw) {
      p.moveTo(cx - straight, cy - r);
      p.lineTo(cx + straight, cy - r);
      p.absarc(cx + straight, cy, r, -HALF_PI, HALF_PI, false);
      p.lineTo(cx - straight, cy + r);
      p.absarc(cx - straight, cy, r, HALF_PI, PI * 1.5, false);
    } else {
      p.moveTo(cx - straight, cy - r);
      p.absarc(cx - straight, cy, r, PI * 1.5, HALF_PI, true);
      p.lineTo(cx + straight, cy + r);
      p.absarc(cx + straight, cy, r, HALF_PI, -HALF_PI, true);
    }
    p.closePath();
    return p;
  }

  function circleHole(cx, cy, r) {
    var p = new THREE.Path();
    p.absarc(cx, cy, r, 0, PI * 2, true);
    return p;
  }

  // Extrude 2D shape in XZ along +Y from y0 to y1 (worldX = sx, worldZ = -sy)
  // Note: Three.js r128 CurvePath.getPoints multiplies EllipseCurve divisions by 2, so curveSegments=6 yields 12 segs/arc
  function extrudeY(shape, y0, y1, bevelT, bevelS, segs) {
    var bt = bevelT || 0;
    var bs = bevelS || 0;
    var depth = Math.max(1e-4, (y1 - y0) - 2 * bt);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bt > 0,
      bevelThickness: bt,
      bevelSize: bs,
      bevelSegments: 1,
      curveSegments: segs || 6,
      steps: 1
    });
    geo.rotateX(-HALF_PI);
    geo.translate(0, y0 + bt, 0);
    return geo;
  }

  // U-shaped half-wall profile for worldZ in [zStart, zMaxOut] (so shape sy in [-zMaxOut, -zStart])
  function uWallShape(hwOut, zMaxOut, rOut, wallT, zStart) {
    var hwIn = hwOut - wallT;
    var zMaxIn = zMaxOut - wallT;
    var rIn = Math.max(0.004, rOut - wallT);
    var yTop = -zStart;
    var yBot = -zMaxOut;
    var yBotIn = -zMaxIn;
    var s = new THREE.Shape();
    s.moveTo(-hwOut, yTop);
    s.lineTo(-hwOut, yBot + rOut);
    s.absarc(-hwOut + rOut, yBot + rOut, rOut, PI, PI * 1.5, false);
    s.lineTo(hwOut - rOut, yBot);
    s.absarc(hwOut - rOut, yBot + rOut, rOut, -HALF_PI, 0, false);
    s.lineTo(hwOut, yTop);
    s.lineTo(hwIn, yTop);
    s.lineTo(hwIn, yBotIn + rIn);
    s.absarc(hwIn - rIn, yBotIn + rIn, rIn, 0, -HALF_PI, true);
    s.lineTo(-hwIn + rIn, yBotIn);
    s.absarc(-hwIn + rIn, yBotIn + rIn, rIn, PI * 1.5, PI, true);
    s.lineTo(-hwIn, yTop);
    s.closePath();
    return s;
  }

  // Extrude a thick 2D ribbon along a polyline in (z, y) centered along X of width widthX
  function ribbonAlongZY(pts, thickness, widthX) {
    var n = pts.length;
    var halfT = thickness * 0.5;
    var normals = [];
    var i, dz, dy, len;
    for (i = 0; i < n; i++) {
      if (i === 0) {
        dz = pts[1][0] - pts[0][0];
        dy = pts[1][1] - pts[0][1];
      } else if (i === n - 1) {
        dz = pts[n - 1][0] - pts[n - 2][0];
        dy = pts[n - 1][1] - pts[n - 2][1];
      } else {
        dz = pts[i + 1][0] - pts[i - 1][0];
        dy = pts[i + 1][1] - pts[i - 1][1];
      }
      len = Math.sqrt(dz * dz + dy * dy) || 1;
      normals.push([-dy / len, dz / len]);
    }
    var s = new THREE.Shape();
    for (i = 0; i < n; i++) {
      var oz = pts[i][0] + normals[i][0] * halfT;
      var oy = pts[i][1] + normals[i][1] * halfT;
      if (i === 0) s.moveTo(oz, oy);
      else s.lineTo(oz, oy);
    }
    for (i = n - 1; i >= 0; i--) {
      var iz = pts[i][0] - normals[i][0] * halfT;
      var iy = pts[i][1] - normals[i][1] * halfT;
      s.lineTo(iz, iy);
    }
    s.closePath();
    var geo = new THREE.ExtrudeGeometry(s, {
      depth: widthX,
      bevelEnabled: false,
      curveSegments: 4,
      steps: 1
    });
    geo.translate(0, 0, -widthX * 0.5);
    geo.rotateY(-HALF_PI);
    return geo;
  }

  function makeLathe(pts2d, segs) {
    var v = [];
    for (var i = 0; i < pts2d.length; i++) {
      v.push(new THREE.Vector2(pts2d[i][0], pts2d[i][1]));
    }
    return new THREE.LatheGeometry(v, segs || 16);
  }

  // =========================================================================
  // 1. CAN (Prismatic Deep-Drawn Aluminum Casing)
  // =========================================================================
  function buildCan() {
    var g = new THREE.Group();

    // Lower main hollow wall from floor up to lid-seat ledge
    var bodyShape = roundedRectShape(CAN_W, CAN_T, CAN_R, 0, 0, false);
    bodyShape.holes.push(roundedRectShape(CAN_IN_W, CAN_IN_T, CAN_IN_R, 0, 0, true));
    g.add(mkMesh(extrudeY(bodyShape, CAN_IN_Y0, CAN_POCK_Y, 0, 0, 6), matAlCan));

    // Upper stepped rim forming the lid-seating pocket
    var rimShape = roundedRectShape(CAN_W, CAN_T, CAN_R, 0, 0, false);
    rimShape.holes.push(roundedRectShape(CAN_POCK_W, CAN_POCK_T, CAN_POCK_R, 0, 0, true));
    g.add(mkMesh(extrudeY(rimShape, CAN_POCK_Y, CAN_Y1, 0.004, 0.003, 6), matAlCan));

    // Inner chamfered seating ledge visual band
    var ledgeShape = roundedRectShape(CAN_POCK_W - 0.002, CAN_POCK_T - 0.002, CAN_POCK_R, 0, 0, false);
    ledgeShape.holes.push(roundedRectShape(CAN_IN_W, CAN_IN_T, CAN_IN_R, 0, 0, true));
    g.add(mkMesh(extrudeY(ledgeShape, CAN_POCK_Y - 0.006, CAN_POCK_Y, 0, 0, 6), matAlRecess));

    // Bottom base plate with outer perimeter rim & recessed stamped structural panel
    var baseOuter = roundedRectShape(CAN_W - 0.010, CAN_T - 0.010, CAN_R - 0.004, 0, 0, false);
    g.add(mkMesh(extrudeY(baseOuter, CAN_Y0 + 0.012, CAN_IN_Y0, 0.005, 0.005, 6), matAlCan));

    // Bottom perimeter frame creating stamped underside recess (y from CAN_Y0 to CAN_Y0 + 0.012)
    var botFrame = roundedRectShape(CAN_W - 0.016, CAN_T - 0.016, CAN_R - 0.006, 0, 0, false);
    botFrame.holes.push(roundedRectShape(CAN_W - 0.22, CAN_T - 0.16, 0.036, 0, 0, true));
    g.add(mkMesh(extrudeY(botFrame, CAN_Y0, CAN_Y0 + 0.013, 0.003, 0.003, 6), matAlRecess));

    // Stamped underside stiffening ribs inside the recessed bottom bay
    var ribGeo = new THREE.BoxGeometry(0.036, 0.008, CAN_T - 0.22);
    for (var ri = -2; ri <= 2; ri++) {
      var rib = mkMesh(ribGeo, matAlCan);
      rib.position.set(ri * 0.30, CAN_Y0 + 0.008, 0);
      g.add(rib);
    }

    // Subtle deep-draw side datum grooves near top & bottom shoulders (flush within CAN_W / CAN_T)
    var bandYs = [CAN_Y0 + 0.12, CAN_Y1 - 0.10];
    for (var bi = 0; bi < bandYs.length; bi++) {
      var grooveLoop = new RacetrackLoopCurve(CAN_W - 0.003, CAN_T - 0.003, CAN_R - 0.001, bandYs[bi]);
      g.add(mkMesh(new THREE.TubeGeometry(grooveLoop, 48, 0.0028, 6, true), matAlRecess));
    }

    // Subtle vertical draw-die corner witness ribs on narrow ends
    var sideXs = [-CAN_W * 0.5 + 0.001, CAN_W * 0.5 - 0.001];
    var ribVGeo = new THREE.BoxGeometry(0.003, CAN_Y1 - CAN_Y0 - 0.24, 0.022);
    for (var si = 0; si < 2; si++) {
      for (var zSign = -1; zSign <= 1; zSign += 2) {
        var ribV = mkMesh(ribVGeo, matAlRecess);
        ribV.position.set(sideXs[si], (CAN_Y0 + CAN_Y1) * 0.5, zSign * 0.12);
        g.add(ribV);
      }
    }

    return g;
  }

  // =========================================================================
  // 2. FILM (External Insulating Wrap — Split Front/Back Half-Sleeves + Base Patch)
  // =========================================================================
  function buildFilmHalf(isBack) {
    var g = new THREE.Group();
    var hwOut = CAN_W * 0.5 + 0.018; // 0.978
    var zMaxOut = CAN_T * 0.5 + 0.018; // 0.308
    var rOut = CAN_R + 0.012; // 0.080
    var wallT = 0.013; // inner at 0.965, 0.295 (0.005 clearance outside can)
    var yBotOuter = CAN_Y0 - 0.018; // -0.678
    var yBotInner = CAN_Y0 - 0.005; // -0.665
    var yTopWall = CAN_Y1 + 0.004; // +0.624
    var yTopLip = CAN_Y1 + 0.014; // +0.634

    // Main vertical shrink-wrap U-wall
    var wallShape = uWallShape(hwOut, zMaxOut, rOut, wallT, 0.002);
    g.add(mkMesh(extrudeY(wallShape, yBotInner, yTopWall, 0, 0, 6), matFilm));

    // Top folded shoulder trim lip (extends inward to 0.932 / 0.262, clear outside lid 0.922 / 0.252)
    var topFlangeW = hwOut - 0.932; // 0.046
    var topLipShape = uWallShape(hwOut, zMaxOut, rOut, topFlangeW, 0.002);
    g.add(mkMesh(extrudeY(topLipShape, yTopWall, yTopLip, 0.002, 0.002, 6), matFilmEdge));

    // Bottom folded mitered wrap flap (tucked under can bottom)
    var botFlangeW = 0.112;
    var botFlapShape = uWallShape(hwOut, zMaxOut, rOut, botFlangeW, 0.002);
    g.add(mkMesh(extrudeY(botFlapShape, yBotOuter, yBotInner, 0.002, 0.002, 6), matFilmEdge));

    // Corner heat-shrink fold creases on bottom flaps
    var creaseGeo = new THREE.BoxGeometry(0.11, 0.004, 0.010);
    for (var s = -1; s <= 1; s += 2) {
      var crease = mkMesh(creaseGeo, matFilm);
      crease.position.set(s * (hwOut - 0.068), yBotOuter - 0.001, zMaxOut - 0.068);
      crease.rotation.y = s * PI * 0.25;
      g.add(crease);
    }

    // Subtle vertical ultrasonic overlap seam strip along the split edge
    var seamGeo = new THREE.BoxGeometry(0.004, yTopWall - yBotInner - 0.02, 0.018);
    for (var sx = -1; sx <= 1; sx += 2) {
      var seam = mkMesh(seamGeo, matFilmEdge);
      seam.position.set(sx * (hwOut + 0.001), (yBotInner + yTopWall) * 0.5, 0.012);
      g.add(seam);
    }

    // Subtle embossed grip/identification recessed border frame on broad face
    var frameBars = [
      [1.46, 0.010, 0.003, 0, 0.44, zMaxOut + 0.001],
      [1.46, 0.010, 0.003, 0, -0.48, zMaxOut + 0.001],
      [0.010, 0.93, 0.003, -0.73, -0.02, zMaxOut + 0.001],
      [0.010, 0.93, 0.003, 0.73, -0.02, zMaxOut + 0.001]
    ];
    for (var fi = 0; fi < frameBars.length; fi++) {
      var b = frameBars[fi];
      var bar = mkMesh(new THREE.BoxGeometry(b[0], b[1], b[2]), matFilmEdge);
      bar.position.set(b[3], b[4], b[5]);
      g.add(bar);
    }

    if (isBack) {
      g.rotation.y = PI;
    }
    return g;
  }

  function buildFilmBasePatch() {
    var g = new THREE.Group();
    // Dielectric adhesive base sheet sealing the bottom mitered flaps
    var padShape = roundedRectShape(CAN_W - 0.08, CAN_T - 0.08, CAN_R - 0.014, 0, 0, false);
    // Small oval center vent/datum cutout in bottom base sheet
    padShape.holes.push(racetrackShape(0.24, 0.09, 0, 0, true));
    g.add(mkMesh(extrudeY(padShape, CAN_Y0 - 0.032, CAN_Y0 - 0.022, 0.0015, 0.0015, 6), matFilmEdge));

    // Embossed stiffening frame around bottom sheet
    var rimLoop = new RacetrackLoopCurve(CAN_W - 0.16, CAN_T - 0.16, 0.036, CAN_Y0 - 0.032);
    g.add(mkMesh(new THREE.TubeGeometry(rimLoop, 44, 0.003, 6, true), matFilm));

    return g;
  }

  // =========================================================================
  // 3. LYTE (Electrolyte — Translucent Pool, Rippled Liquid Surface & Capillary Meniscus)
  // =========================================================================
  function buildElectrolyte() {
    var g = new THREE.Group();
    var outW = CAN_IN_W - 0.016; // 1.820 (0.008 clearance inside can)
    var outT = CAN_IN_T - 0.016; // 0.480
    var outR = 0.034;
    var wallT = 0.030;
    var inW = outW - wallT * 2; // 1.760 (0.008 clearance outside insul 1.744)
    var inT = outT - wallT * 2; // 0.420
    var inR = 0.028;
    var yBot = CAN_IN_Y0 + 0.004; // -0.612
    var yPoolTop = -0.548;
    var yWallTop = -0.356;

    // Bottom electrolyte pool body
    var poolShape = roundedRectShape(outW, outT, outR, 0, 0, false);
    var poolMesh = mkMesh(extrudeY(poolShape, yBot, yPoolTop, 0, 0, 6), matLyte, true);
    poolMesh.renderOrder = 2;
    g.add(poolMesh);

    // Perimeter capillary liquid jacket rising around inner insulation
    var jacketShape = roundedRectShape(outW, outT, outR, 0, 0, false);
    jacketShape.holes.push(roundedRectShape(inW, inT, inR, 0, 0, true));
    var jacketMesh = mkMesh(extrudeY(jacketShape, yPoolTop, yWallTop, 0, 0, 6), matLyte, true);
    jacketMesh.renderOrder = 2;
    g.add(jacketMesh);

    // Custom rippled translucent liquid top surface (BufferGeometry) across the inner sump
    var nx = 20;
    var nz = 8;
    var hw = inW * 0.5 - 0.004;
    var ht = inT * 0.5 - 0.004;
    var cornerR = inR;
    var positions = [];
    var indices = [];
    var ix, iz;
    for (iz = 0; iz <= nz; iz++) {
      var vz = (iz / nz) * 2 - 1;
      for (ix = 0; ix <= nx; ix++) {
        var ux = (ix / nx) * 2 - 1;
        var x = ux * hw;
        var z = vz * ht;
        // Project corners smoothly inside rounded rectangle
        var cx = hw - cornerR;
        var cz = ht - cornerR;
        var dx = Math.max(0, Math.abs(x) - cx);
        var dz = Math.max(0, Math.abs(z) - cz);
        var distC = Math.sqrt(dx * dx + dz * dz);
        if (distC > cornerR) {
          var sc = cornerR / distC;
          x = (x < 0 ? -1 : 1) * (cx + dx * sc);
          z = (z < 0 ? -1 : 1) * (cz + dz * sc);
        }
        // Distance from perimeter for subtle concave edge meniscus
        var edgeDist = Math.min(hw - Math.abs(x), ht - Math.abs(z));
        var menis = edgeDist < 0.045 ? 0.0042 * Math.pow(1 - edgeDist / 0.045, 2) : 0;
        var wave = 0.0020 * Math.sin(x * 8.0) * Math.cos(z * 13.0) +
                   0.0012 * Math.cos(Math.sqrt(x * x * 1.8 + z * z * 10.0) * 9.0);
        var y = yPoolTop + 0.002 + wave + menis;
        positions.push(x, y, z);
      }
    }
    for (iz = 0; iz < nz; iz++) {
      for (ix = 0; ix < nx; ix++) {
        var a = iz * (nx + 1) + ix;
        var b = a + 1;
        var c = a + (nx + 1) + 1;
        var d = a + (nx + 1);
        indices.push(a, d, b);
        indices.push(b, d, c);
      }
    }
    var surfGeo = new THREE.BufferGeometry();
    surfGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    surfGeo.setIndex(indices);
    surfGeo.computeVertexNormals();
    var surfMesh = mkMesh(surfGeo, matLyteTop, true);
    surfMesh.renderOrder = 3;
    g.add(surfMesh);

    // Glistening upper concave meniscus rim tubes along top of capillary liquid wall
    var menisCurveOuter = new RacetrackLoopCurve(outW - 0.008, outT - 0.008, outR - 0.003, yWallTop + 0.008);
    var menisTube1 = mkMesh(new THREE.TubeGeometry(menisCurveOuter, 48, 0.0075, 6, true), matLyteTop, true);
    menisTube1.renderOrder = 3;
    g.add(menisTube1);

    var menisCurveInner = new RacetrackLoopCurve(inW + 0.010, inT + 0.010, inR + 0.003, yWallTop + 0.001);
    var menisTube2 = mkMesh(new THREE.TubeGeometry(menisCurveInner, 44, 0.005, 6, true), matLyteTop, true);
    menisTube2.renderOrder = 3;
    g.add(menisTube2);

    // Subtle suspended micro-bubbles inside the bottom pool and perimeter liquid wall
    var bubGeo = new THREE.SphereGeometry(1, 8, 6);
    var bubbleSpecs = [
      [-0.64, -0.582, 0.08, 0.008], [-0.28, -0.576, -0.11, 0.007],
      [0.14, -0.590, 0.12, 0.009], [0.58, -0.584, -0.09, 0.008],
      [-0.895, -0.45, 0.08, 0.006], [0.895, -0.44, -0.06, 0.006],
      [-0.38, -0.44, 0.225, 0.006], [0.42, -0.43, -0.225, 0.006]
    ];
    for (var bi = 0; bi < bubbleSpecs.length; bi++) {
      var bs = bubbleSpecs[bi];
      var bub = mkMesh(bubGeo, matLyteTop, true);
      bub.scale.setScalar(bs[3]);
      bub.position.set(bs[0], bs[1], bs[2]);
      bub.renderOrder = 3;
      g.add(bub);
    }

    return g;
  }

  // =========================================================================
  // 4. INSUL (Molded Bottom Support Tray + Front/Back Mylar Inner Wrap + Center Divider)
  // =========================================================================
  function buildInsulBottomTray() {
    var g = new THREE.Group();
    var wOut = 1.744; // [-0.872, +0.872]
    var tOut = 0.404; // [-0.202, +0.202]
    var rOut = 0.026;
    var y0 = -0.536;  // 0.006 above lyte pool max
    var yRibTop = -0.518;
    var yDeckTop = -0.498;
    var yLipTop = -0.464;

    // Underside molded perimeter skirt + stiffening ribs forming electrolyte flow channels
    var skirtShape = roundedRectShape(wOut, tOut, rOut, 0, 0, false);
    skirtShape.holes.push(roundedRectShape(wOut - 0.056, tOut - 0.056, 0.016, 0, 0, true));
    g.add(mkMesh(extrudeY(skirtShape, y0, yRibTop, 0.001, 0.001, 6), matTray));

    // Transverse bottom ribs & longitudinal center keel
    var xRibGeo = new THREE.BoxGeometry(0.026, yRibTop - y0, tOut - 0.052);
    for (var rx = -2; rx <= 2; rx++) {
      var xRib = mkMesh(xRibGeo, matTray);
      xRib.position.set(rx * 0.30, (y0 + yRibTop) * 0.5, 0);
      g.add(xRib);
    }
    var zKeel = mkMesh(new THREE.BoxGeometry(wOut - 0.052, yRibTop - y0, 0.024), matTray);
    zKeel.position.set(0, (y0 + yRibTop) * 0.5, 0);
    g.add(zKeel);

    // Solid cradle deck with 4 oblong electrolyte-wicking slots
    var deckShape = roundedRectShape(wOut, tOut, rOut, 0, 0, false);
    var slotXs = [-0.42, 0.42];
    for (var si = 0; si < slotXs.length; si++) {
      deckShape.holes.push(racetrackShape(0.24, 0.040, slotXs[si], 0.088, true));
      deckShape.holes.push(racetrackShape(0.24, 0.040, slotXs[si], -0.088, true));
    }
    g.add(mkMesh(extrudeY(deckShape, yRibTop, yDeckTop, 0.001, 0.001, 5), matTray));

    // Inset raised retaining cradle wall (leaves 0.016 outer shelf for Mylar wrap)
    var lipW = 1.712; // [-0.856, +0.856]
    var lipT = 0.372; // [-0.186, +0.186]
    var lipShape = roundedRectShape(lipW, lipT, 0.022, 0, 0, false);
    lipShape.holes.push(roundedRectShape(lipW - 0.028, lipT - 0.028, 0.014, 0, 0, true));
    g.add(mkMesh(extrudeY(lipShape, yDeckTop, yLipTop, 0.002, 0.0015, 6), matTray));

    // Center bay-dividing ridge between front and back jellyrolls
    var midRidge = mkMesh(new THREE.BoxGeometry(lipW - 0.032, 0.026, 0.014), matTray);
    midRidge.position.set(0, yDeckTop + 0.013, 0);
    g.add(midRidge);

    // 4 small corner locating posts along the cradle lip
    var lugGeo = new THREE.BoxGeometry(0.055, 0.012, 0.018);
    for (var cx = -1; cx <= 1; cx += 2) {
      for (var cz = -1; cz <= 1; cz += 2) {
        var lug = mkMesh(lugGeo, matTray);
        lug.position.set(cx * 0.72, yLipTop + 0.005, cz * (lipT * 0.5 - 0.007));
        g.add(lug);
      }
    }

    return g;
  }

  function buildInsulMylarHalf(isBack) {
    var g = new THREE.Group();
    var hwOut = 0.872;
    var zMaxOut = 0.202;
    var rOut = 0.026;
    var wallT = 0.010; // inner at 0.862, 0.192 (0.006 outside tray lip 0.856, 0.186)
    var y0 = -0.494;
    var y1 = 0.264;
    var yFlapTop = 0.273;

    // Main translucent U-fold Mylar sleeve
    var wallShape = uWallShape(hwOut, zMaxOut, rOut, wallT, 0.002);
    var wallMesh = mkMesh(extrudeY(wallShape, y0, y1, 0, 0, 6), matMylar, true);
    wallMesh.renderOrder = 4;
    g.add(wallMesh);

    // Top folded dust-flaps on left edge, center bridge, and right edge (clear cutouts at x = +/-0.58 for tabs!)
    var centerFlap = mkMesh(new THREE.BoxGeometry(0.76, yFlapTop - y1, 0.048), matMylar, true);
    centerFlap.position.set(0, (y1 + yFlapTop) * 0.5, zMaxOut - 0.024);
    centerFlap.renderOrder = 4;
    g.add(centerFlap);

    var endFlapGeo = new THREE.BoxGeometry(0.095, yFlapTop - y1, 0.188);
    var creaseBarGeo = new THREE.BoxGeometry(0.006, y1 - y0, 0.006);
    var sideTapeGeo = new THREE.BoxGeometry(0.003, 0.082, 0.042);
    for (var sx = -1; sx <= 1; sx += 2) {
      // Narrow end top shoulder fold
      var endFlap = mkMesh(endFlapGeo, matMylar, true);
      endFlap.position.set(sx * (hwOut - 0.048), (y1 + yFlapTop) * 0.5, 0.098);
      endFlap.renderOrder = 4;
      g.add(endFlap);

      // Vertical fold-crease reinforcement strip near corners
      var creaseBar = mkMesh(creaseBarGeo, matMylarSeam);
      creaseBar.position.set(sx * (hwOut - 0.010), (y0 + y1) * 0.5, zMaxOut - 0.010);
      g.add(creaseBar);

      // Amber retaining tape tab along the side seam overlap
      var sideTape = mkMesh(sideTapeGeo, matTape, true);
      sideTape.position.set(sx * (hwOut + 0.0015), -0.11, 0.028);
      g.add(sideTape);
    }

    // Crisp horizontal upper & lower edge trim lines for readability
    var trimGeo = new THREE.BoxGeometry(hwOut * 2 - 0.05, 0.006, 0.004);
    var topTrim = mkMesh(trimGeo, matMylarSeam);
    topTrim.position.set(0, y1 - 0.003, zMaxOut + 0.001);
    g.add(topTrim);
    var botTrim = mkMesh(trimGeo, matMylarSeam);
    botTrim.position.set(0, y0 + 0.004, zMaxOut + 0.001);
    g.add(botTrim);

    if (isBack) {
      g.rotation.y = PI;
    }
    return g;
  }

  function buildInsulCenterDivider() {
    var g = new THREE.Group();
    var y0 = -0.468; // 0.004 above tray center ridge
    var y1 = 0.254;
    var w = 1.664;
    var t = 0.008;

    // Main inter-core insulating partition sheet
    var sheet = mkMesh(new THREE.BoxGeometry(w, y1 - y0, t), matMylar, true);
    sheet.position.set(0, (y0 + y1) * 0.5, 0);
    sheet.renderOrder = 3;
    g.add(sheet);

    // Molded perimeter stiffening edge beads & subtle vertical ribs on divider
    var edgeGeo = new THREE.BoxGeometry(w, 0.012, t + 0.002);
    var topEdge = mkMesh(edgeGeo, matMylarSeam);
    topEdge.position.set(0, y1 - 0.006, 0);
    g.add(topEdge);

    var botEdge = mkMesh(edgeGeo, matMylarSeam);
    botEdge.position.set(0, y0 + 0.006, 0);
    g.add(botEdge);

    var vRibGeo = new THREE.BoxGeometry(0.012, y1 - y0 - 0.024, t + 0.0015);
    for (var vi = -2; vi <= 2; vi++) {
      var vRib = mkMesh(vRibGeo, matMylarSeam);
      vRib.position.set(vi * 0.34, (y0 + y1) * 0.5, 0);
      g.add(vRib);
    }

    return g;
  }

  // =========================================================================
  // 5. JELLYROLL (Two Stacked/Wound Prismatic Cores with Visible Side Lamination Texture)
  // =========================================================================
  function buildJellyroll(zCenter) {
    var g = new THREE.Group();
    var coreW = 1.640; // X: [-0.820, +0.820]
    var coreH = 0.720; // Y: [-0.494, +0.226]
    var yMid = -0.134; // (-0.494 + 0.226) / 2
    var totalZ = 0.150;
    var numLayers = 11; // 6 separator + 3 cathode + 2 anode layers visibly stacked in Z
    var pitch = totalZ / numLayers;

    var sepGeo = new THREE.BoxGeometry(coreW, coreH, 0.0046);
    var catGeo = new THREE.BoxGeometry(coreW - 0.014, coreH - 0.014, 0.0082);
    var anoGeo = new THREE.BoxGeometry(coreW - 0.010, coreH - 0.010, 0.0082);
    var alSpineGeo = new THREE.BoxGeometry(coreW - 0.006, coreH - 0.016, 0.0022);
    var cuSpineGeo = new THREE.BoxGeometry(coreW - 0.004, coreH - 0.012, 0.0022);

    for (var i = 0; i < numLayers; i++) {
      var zOff = -totalZ * 0.5 + (i + 0.5) * pitch;
      if (i % 2 === 0) {
        // Microporous white separator sheet (slightly overhanging on all 4 edges for authentic layered striping!)
        var sep = mkMesh(sepGeo, matSep);
        sep.position.set(0, yMid, zCenter + zOff);
        g.add(sep);
      } else if (i % 4 === 1) {
        // Cathode double-coated active electrode + bright aluminum collector edge spine
        var cat = mkMesh(catGeo, matCathode);
        cat.position.set(0, yMid, zCenter + zOff);
        g.add(cat);

        var alSpine = mkMesh(alSpineGeo, matAlFoil);
        alSpine.position.set(0, yMid, zCenter + zOff);
        g.add(alSpine);
      } else {
        // Anode graphite electrode + warm copper collector edge spine
        var ano = mkMesh(anoGeo, matAnode);
        ano.position.set(0, yMid, zCenter + zOff);
        g.add(ano);

        var cuSpine = mkMesh(cuSpineGeo, matCu);
        cuSpine.position.set(0, yMid, zCenter + zOff);
        g.add(cuSpine);
      }
    }

    // Subtle rounded vertical side-turn fold caps along front/back edges (leaving layered core flanks exposed!)
    var edgeBevelGeo = new THREE.CylinderGeometry(0.008, 0.008, coreH - 0.006, 8);
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        var edgeBevel = mkMesh(edgeBevelGeo, matSep);
        edgeBevel.position.set(sx * (coreW * 0.5 - 0.007), yMid, zCenter + sz * (totalZ * 0.5 - 0.008));
        g.add(edgeBevel);
      }
    }

    // Subtle central flat-mandrel winding seam line on top and bottom edges
    var mandrelGeo = new THREE.BoxGeometry(coreW - 0.08, 0.003, 0.005);
    var mandrelTop = mkMesh(mandrelGeo, matCathode);
    mandrelTop.position.set(0, yMid + coreH * 0.5 + 0.0005, zCenter);
    g.add(mandrelTop);
    var mandrelBot = mkMesh(mandrelGeo, matCathode);
    mandrelBot.position.set(0, yMid - coreH * 0.5 - 0.0005, zCenter);
    g.add(mandrelBot);

    // 3 horizontal amber polyimide (Kapton-style) securing tape bands wrapping the core
    var tapeYs = [-0.36, -0.134, 0.095];
    var tapeW = coreW + 0.005;
    var tapeT = totalZ + 0.005;
    var tapeBandShape = roundedRectShape(tapeW, tapeT, 0.012, 0, 0, false);
    tapeBandShape.holes.push(roundedRectShape(coreW + 0.0006, totalZ + 0.0006, 0.009, 0, 0, true));

    for (var ti = 0; ti < tapeYs.length; ti++) {
      var bandGeo = extrudeY(tapeBandShape, tapeYs[ti] - 0.018, tapeYs[ti] + 0.018, 0, 0, 4);
      bandGeo.translate(0, 0, zCenter);
      g.add(mkMesh(bandGeo, matTape, true));
    }

    // Two vertical termination tape strips on the broad face
    var vTapeGeo = new THREE.BoxGeometry(0.032, coreH - 0.04, 0.002);
    for (var tx = -1; tx <= 1; tx += 2) {
      var vTape = mkMesh(vTapeGeo, matTape, true);
      vTape.position.set(tx * 0.34, yMid, zCenter + (zCenter > 0 ? totalZ * 0.5 + 0.0018 : -totalZ * 0.5 - 0.0018));
      g.add(vTape);
    }

    return g;
  }

  // =========================================================================
  // 6. TAB (Multi-Layer Electrode Foils Emerging from Jellyroll & Concentric 90° Bend)
  // =========================================================================
  function buildTabBundle(isPositive, isBack) {
    var g = new THREE.Group();
    var xCenter = isPositive ? -TERM_X : TERM_X;
    var tabW = 0.275;
    var foilMat = isPositive ? matAlFoil : matCu;
    var weldMat = isPositive ? matAlRecess : matCuDark;

    // 5 distinct laminated foil layers emerging from z in [+0.030, +0.148] at y = +0.228,
    // converging smoothly into a tight concentric 90° bend around (zC = +0.070, yC = +0.335),
    // and forming a flat horizontal ultrasonic-welded stack at z in [+0.020, +0.070]
    var numFoils = 5;
    var foilT = 0.0036;
    var zC = 0.070;
    var yC = 0.335;
    var yStart = 0.228;
    var zEnd = 0.020;

    for (var i = 0; i < numFoils; i++) {
      var frac = i / (numFoils - 1);
      var zStart = 0.030 + frac * (0.148 - 0.030);
      var rArc = 0.0140 + i * 0.0056; // strictly increasing radii -> zero self-intersection
      var zEnter = zC + rArc;

      var pts = [];
      // Smooth S-curve rise from (zStart, yStart) to (zEnter, yC) with vertical tangents
      var sSteps = 6;
      var k, u, u2, u3, h00, h01, pz, py;
      for (k = 0; k <= sSteps; k++) {
        u = k / sSteps;
        u2 = u * u;
        u3 = u2 * u;
        h00 = 2 * u3 - 3 * u2 + 1;
        h01 = -2 * u3 + 3 * u2;
        pz = h00 * zStart + h01 * zEnter;
        py = yStart + u * (yC - yStart);
        pts.push([pz, py]);
      }
      // Concentric 90° bend arc from angle 0 to PI/2
      var aSteps = 5;
      for (k = 1; k <= aSteps; k++) {
        var ang = HALF_PI * (k / aSteps);
        pts.push([zC + rArc * Math.cos(ang), yC + rArc * Math.sin(ang)]);
      }
      // Flat horizontal weld pad run to zEnd
      pts.push([zEnd, yC + rArc]);

      var foilGeo = ribbonAlongZY(pts, foilT, tabW);
      g.add(mkMesh(foilGeo, foilMat));
    }

    // Ultrasonic weld-horn knurl ribs on the top horizontal foil pad
    var yTopPad = yC + (0.0140 + (numFoils - 1) * 0.0056) + foilT * 0.5;
    var knurlGeo = new THREE.BoxGeometry(0.048, 0.0032, 0.012);
    for (var kx = -1; kx <= 1; kx++) {
      for (var kz = 0; kz < 2; kz++) {
        var knurl = mkMesh(knurlGeo, weldMat);
        knurl.position.set(kx * 0.076, yTopPad + 0.0014, 0.032 + kz * 0.022);
        g.add(knurl);
      }
    }

    // Protective anti-burr green/amber insulating tape collar at root of tab exit
    var rootCollar = roundedRectShape(tabW + 0.010, 0.126, 0.008, 0, 0, false);
    rootCollar.holes.push(roundedRectShape(tabW + 0.002, 0.118, 0.005, 0, 0, true));
    var rootGeo = extrudeY(rootCollar, yStart + 0.003, yStart + 0.022, 0, 0, 4);
    rootGeo.translate(0, 0, 0.089);
    g.add(mkMesh(rootGeo, matGreenTape, true));

    if (isBack) {
      g.rotation.y = PI;
    }
    g.position.x = xCenter;
    return g;
  }

  // =========================================================================
  // 7. COLLECTOR (Internal Current Collector Busbar Adapters Below Terminals)
  // =========================================================================
  function buildCollector(isPositive) {
    var g = new THREE.Group();
    var xCenter = isPositive ? -TERM_X : TERM_X;
    var matMain = isPositive ? matAlMachined : matCu;
    var matWeld = isPositive ? matAlRecess : matCuDark;

    // 1) Upper terminal-mounting bridge plate (y in [+0.472, +0.494]) with central rivet hole & fuse-neck cutouts
    var bridgeW = 0.330;
    var bridgeT = 0.214;
    var hw = bridgeW * 0.5;
    var ht = bridgeT * 0.5;
    var bridgeShape = new THREE.Shape();
    // Trace perimeter with semicircular overcurrent fuse-neck notches on +/-X flanks
    bridgeShape.moveTo(-hw + 0.016, -ht);
    bridgeShape.lineTo(hw - 0.016, -ht);
    bridgeShape.absarc(hw - 0.016, -ht + 0.016, 0.016, -HALF_PI, 0, false);
    bridgeShape.lineTo(hw, -0.026);
    bridgeShape.absarc(hw, 0, 0.026, -HALF_PI, HALF_PI, true); // inward fuse-neck relief notch
    bridgeShape.lineTo(hw, ht - 0.016);
    bridgeShape.absarc(hw - 0.016, ht - 0.016, 0.016, 0, HALF_PI, false);
    bridgeShape.lineTo(-hw + 0.016, ht);
    bridgeShape.absarc(-hw + 0.016, ht - 0.016, 0.016, HALF_PI, PI, false);
    bridgeShape.lineTo(-hw, 0.026);
    bridgeShape.absarc(-hw, 0, 0.026, HALF_PI, PI * 1.5, true); // inward fuse-neck relief notch
    bridgeShape.lineTo(-hw, -ht + 0.016);
    bridgeShape.absarc(-hw + 0.016, -ht + 0.016, 0.016, PI, PI * 1.5, false);
    bridgeShape.closePath();

    // Central rivet bore (r = 0.048, clears terminal shank r = 0.044)
    bridgeShape.holes.push(circleHole(0, 0, 0.048));
    // Two assembly locating holes
    bridgeShape.holes.push(circleHole(-0.118, 0.064, 0.013));
    bridgeShape.holes.push(circleHole(0.118, -0.064, 0.013));

    g.add(mkMesh(extrudeY(bridgeShape, 0.472, 0.494, 0.0025, 0.002, 6), matMain));

    // Countersunk rivet reinforcement collar ring on top of bridge
    var bossShape = new THREE.Shape();
    bossShape.absarc(0, 0, 0.068, 0, PI * 2, false);
    bossShape.holes.push(circleHole(0, 0, 0.048));
    g.add(mkMesh(extrudeY(bossShape, 0.494, 0.499, 0.001, 0.001, 8), matWeld));

    // 2) Twin S-bent downward welding arms (front & back) connecting bridge down to horizontal tab weld pads
    //    Keeps central underside cavity (z in [-0.072, +0.072], y in [0.402, 0.472]) clear for terminal clinch block!
    var gussetGeo = new THREE.BoxGeometry(0.012, 0.052, 0.014);
    var weldBeadGeo = new THREE.BoxGeometry(0.088, 0.004, 0.011);
    for (var s = -1; s <= 1; s += 2) {
      var armPts = [
        [s * 0.024, 0.388],
        [s * 0.088, 0.388],
        [s * 0.100, 0.394],
        [s * 0.104, 0.412],
        [s * 0.104, 0.464],
        [s * 0.098, 0.480],
        [s * 0.084, 0.483]
      ];
      // Ensure consistent polyline direction so ribbon offset doesn't invert
      if (s < 0) armPts.reverse();
      var armGeo = ribbonAlongZY(armPts, 0.015, 0.286);
      g.add(mkMesh(armGeo, matMain));

      // Stiffening gusset ribs along outer bend cheeks
      for (var gx = -1; gx <= 1; gx += 2) {
        var gusset = mkMesh(gussetGeo, matWeld);
        gusset.position.set(gx * 0.132, 0.436, s * 0.106);
        g.add(gusset);
      }

      // 2 laser-weld seam beads along each lower welding foot
      for (var wi = -1; wi <= 1; wi += 2) {
        var weldBead = mkMesh(weldBeadGeo, matWeld);
        weldBead.position.set(wi * 0.068, 0.397, s * 0.056);
        g.add(weldBead);
      }
    }

    // 3) Upper molded insulating retainer clip snapped onto bridge perimeter (clears terminal lower seal r = 0.088)
    var retShape = roundedRectShape(bridgeW + 0.024, bridgeT + 0.024, 0.022, 0, 0, false);
    retShape.holes.push(circleHole(0, 0, 0.090));
    // Side tab cutouts in retainer clip
    retShape.holes.push(roundedRectShape(0.052, 0.042, 0.008, -0.128, 0, true));
    retShape.holes.push(roundedRectShape(0.052, 0.042, 0.008, 0.128, 0, true));
    g.add(mkMesh(extrudeY(retShape, 0.496, 0.514, 0.002, 0.002, 5), matDarkPoly));

    // Four snap-hook fingers gripping bridge corners
    var hookGeo = new THREE.BoxGeometry(0.024, 0.024, 0.010);
    for (var hx = -1; hx <= 1; hx += 2) {
      for (var hz = -1; hz <= 1; hz += 2) {
        var hook = mkMesh(hookGeo, matDarkPoly);
        hook.position.set(hx * 0.138, 0.486, hz * (ht + 0.008));
        g.add(hook);
      }
    }

    g.position.x = xCenter;
    return g;
  }

  // =========================================================================
  // 8. LID (Precision Top Cover Plate with Stepped Vent & Fill Pockets and Backing Liner)
  // =========================================================================
  function buildLid() {
    var g = new THREE.Group();
    var lidW = CAN_POCK_W - 0.012; // 1.844 (0.006 clearance inside can pocket)
    var lidT = CAN_POCK_T - 0.012; // 0.504
    var lidR = 0.042;
    var yInsBot = 0.532;
    var yInsTop = 0.543;
    var yLowBot = 0.544;
    var yStep = 0.580;
    var yTop = 0.618;

    // 1) Underside dielectric PPS backing insulator plate (slightly inset to clear can wall below ledge)
    var backShape = roundedRectShape(lidW - 0.028, lidT - 0.028, 0.036, 0, 0, false);
    backShape.holes.push(circleHole(-TERM_X, 0, 0.090));
    backShape.holes.push(circleHole(TERM_X, 0, 0.090));
    backShape.holes.push(racetrackShape(0.310, 0.120, 0, 0, true));
    backShape.holes.push(circleHole(FILL_X, 0, 0.038));
    g.add(mkMesh(extrudeY(backShape, yInsBot, yInsTop, 0.001, 0.001, 7), matDarkPoly));

    // 4 cylindrical alignment guide bosses on underside corners
    var pinGeo = new THREE.CylinderGeometry(0.014, 0.011, 0.018, 8);
    for (var px = -1; px <= 1; px += 2) {
      for (var pz = -1; pz <= 1; pz += 2) {
        var pin = mkMesh(pinGeo, matDarkPoly);
        pin.position.set(px * 0.84, yInsBot - 0.009, pz * 0.175);
        g.add(pin);
      }
    }

    // 2) Lower structural aluminum cover plate (smaller vent & fill bores -> creates internal seating ledges)
    var lowShape = roundedRectShape(lidW, lidT, lidR, 0, 0, false);
    lowShape.holes.push(circleHole(-TERM_X, 0, 0.090));
    lowShape.holes.push(circleHole(TERM_X, 0, 0.090));
    lowShape.holes.push(racetrackShape(0.310, 0.120, 0, 0, true));
    lowShape.holes.push(circleHole(FILL_X, 0, 0.038));
    g.add(mkMesh(extrudeY(lowShape, yLowBot, yStep, 0, 0, 7), matAlRecess));

    // 3) Upper machined aluminum cover flange (wider vent pocket & fill countersink!)
    var upShape = roundedRectShape(lidW, lidT, lidR, 0, 0, false);
    upShape.holes.push(circleHole(-TERM_X, 0, 0.090));
    upShape.holes.push(circleHole(TERM_X, 0, 0.090));
    upShape.holes.push(racetrackShape(0.380, 0.190, 0, 0, true));
    upShape.holes.push(circleHole(FILL_X, 0, 0.062));
    g.add(mkMesh(extrudeY(upShape, yStep, yTop, 0.003, 0.003, 7), matAlMachined));

    // 4) Perimeter laser-weld bead loop along outer top shoulder
    var weldCurve = new RacetrackLoopCurve(lidW - 0.012, lidT - 0.012, lidR - 0.004, yTop);
    g.add(mkMesh(new THREE.TubeGeometry(weldCurve, 56, 0.0045, 6, true), matAlRecess));

    // 5) Raised longitudinal stiffening ribs along front and back margins
    var midRibGeo = new THREE.BoxGeometry(0.68, 0.007, 0.016);
    var endRibGeo = new THREE.BoxGeometry(0.14, 0.007, 0.016);
    for (var rz = -1; rz <= 1; rz += 2) {
      var midRib = mkMesh(midRibGeo, matAlRecess);
      midRib.position.set(0, yTop + 0.003, rz * 0.204);
      g.add(midRib);
      for (var rx = -1; rx <= 1; rx += 2) {
        var endRib = mkMesh(endRibGeo, matAlRecess);
        endRib.position.set(rx * 0.80, yTop + 0.003, rz * 0.204);
        g.add(endRib);
      }
    }

    // 6) Stepped recessed mechanical datum pad at (-FILL_X, 0) balancing fill port visually
    var datumRing = new THREE.Shape();
    datumRing.absarc(-FILL_X, 0, 0.056, 0, PI * 2, false);
    datumRing.holes.push(circleHole(-FILL_X, 0, 0.042));
    g.add(mkMesh(extrudeY(datumRing, yTop, yTop + 0.006, 0.001, 0.001, 7), matAlRecess));

    var datumDot = mkMesh(new THREE.CylinderGeometry(0.016, 0.018, 0.005, 12), matAlMachined);
    datumDot.position.set(-FILL_X, yTop + 0.0025, 0);
    g.add(datumDot);

    // 7) Raised perimeter boss rings around terminal mounting seats (outside r = 0.108, inside insulator footprint)
    var seatTrack = new RacetrackLoopCurve(0.326, 0.266, 0.028, yTop + 0.002);
    var seatGeo = new THREE.TubeGeometry(seatTrack, 32, 0.0035, 6, true);
    for (var ts = -1; ts <= 1; ts += 2) {
      var seatMesh = mkMesh(seatGeo, matAlRecess);
      seatMesh.position.x = ts * TERM_X;
      g.add(seatMesh);
    }

    return g;
  }

  // =========================================================================
  // 9. VENTDISC (Safety Burst Vent Disc with Double-Y Rupture Score Lines)
  // =========================================================================
  function buildVentDisc() {
    var g = new THREE.Group();
    var ySeat = 0.584; // 0.004 above lid step shelf at 0.580
    var yFrameTop = 0.614;

    // 1) Outer stepped laser-weld flange frame (0.368 x 0.178, 0.006 clearance inside 0.380 x 0.190 pocket)
    var frameShape = racetrackShape(0.368, 0.178, 0, 0, false);
    frameShape.holes.push(racetrackShape(0.296, 0.106, 0, 0, true));
    g.add(mkMesh(extrudeY(frameShape, ySeat, yFrameTop, 0.002, 0.002, 7), matAlMachined));

    // Laser-weld perimeter seam ring
    var ventWeld = new RacetrackLoopCurve(0.354, 0.164, 0.082, yFrameTop);
    g.add(mkMesh(new THREE.TubeGeometry(ventWeld, 36, 0.0032, 6, true), matAlRecess));

    // 2) Underside pressure-relief baffle collar extending cleanly into lower lid cutout (0.310 x 0.120)
    var baffleShape = racetrackShape(0.298, 0.108, 0, 0, false);
    baffleShape.holes.push(racetrackShape(0.264, 0.074, 0, 0, true));
    g.add(mkMesh(extrudeY(baffleShape, 0.556, ySeat, 0.001, 0.001, 6), matAlRecess));

    // 3) Thin mirror-finish aluminum burst diaphragm membrane
    var memShape = racetrackShape(0.308, 0.118, 0, 0, false);
    g.add(mkMesh(extrudeY(memShape, 0.591, 0.598, 0, 0, 6), matAlFoil));

    // 4) Precision-etched double-Y rupture score grooves on top of burst membrane
    var yScore = 0.599;
    // Central spine score groove
    var spine = mkMesh(new THREE.BoxGeometry(0.144, 0.0032, 0.0055), matSteel);
    spine.position.set(0, yScore, 0);
    g.add(spine);
    // Flanking metallic bevel highlights along spine
    var bevelLineGeo = new THREE.BoxGeometry(0.142, 0.0022, 0.0025);
    for (var sz = -1; sz <= 1; sz += 2) {
      var bevelLine = mkMesh(bevelLineGeo, matAlRecess);
      bevelLine.position.set(0, yScore - 0.0005, sz * 0.0045);
      g.add(bevelLine);
    }
    // Four 45° diagonal Y-branch rupture score legs
    var legGeo = new THREE.BoxGeometry(0.056, 0.0032, 0.005);
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var bz = -1; bz <= 1; bz += 2) {
        var leg = mkMesh(legGeo, matSteel);
        leg.position.set(bx * (0.072 + 0.020), yScore, bz * 0.020);
        leg.rotation.y = -bx * bz * PI * 0.25;
        g.add(leg);
      }
    }
    // Oval perimeter hinge score loop etched around burst diaphragm
    var hingeScore = new RacetrackLoopCurve(0.278, 0.090, 0.045, yScore);
    g.add(mkMesh(new THREE.TubeGeometry(hingeScore, 32, 0.0022, 6, true), matSteel));

    // 5) Upper open-window protective guard bezel with micro breather notches
    var guardShape = racetrackShape(0.362, 0.172, 0, 0, false);
    guardShape.holes.push(racetrackShape(0.312, 0.122, 0, 0, true));
    g.add(mkMesh(extrudeY(guardShape, yFrameTop, 0.620, 0.0015, 0.0015, 7), matAlFoil));

    // Four micro retaining tabs spaced around guard rim
    var tabGeo = new THREE.BoxGeometry(0.028, 0.004, 0.008);
    for (var gx = -1; gx <= 1; gx += 2) {
      for (var gz = -1; gz <= 1; gz += 2) {
        var tab = mkMesh(tabGeo, matAlRecess);
        tab.position.set(gx * 0.065, 0.619, gz * 0.072);
        g.add(tab);
      }
    }

    return g;
  }

  // =========================================================================
  // 10. SEALPIN (Electrolyte Fill-Port Sealing Pin / Weld Nail with O-Ring)
  // =========================================================================
  function buildSealPin() {
    var g = new THREE.Group();

    // Machined metallic sealing nail profile (LatheGeometry, CCW points from axis bottom to top)
    // Clears lid lower bore r=0.038 (shank r=0.034) and upper countersink r=0.062 (cap r=0.058)
    var pinProfile = [
      [0.000, 0.500],
      [0.018, 0.504],
      [0.035, 0.516], // slight retention barb
      [0.034, 0.524],
      [0.034, 0.548],
      [0.026, 0.550], // lower wall of O-ring groove
      [0.026, 0.566], // upper wall of O-ring groove
      [0.034, 0.568],
      [0.034, 0.584],
      [0.058, 0.584], // cap underside seating on lid shelf (0.580 + 0.004)
      [0.058, 0.616],
      [0.053, 0.625], // chamfered crown shoulder
      [0.044, 0.628],
      [0.024, 0.628],
      [0.020, 0.620], // recessed tool-engagement dimple
      [0.000, 0.620]
    ];
    g.add(mkMesh(makeLathe(pinProfile, 16), matNickel));

    // Concentric laser-weld fusion ring groove on cap crown
    var weldTorus = mkMesh(new THREE.TorusGeometry(0.050, 0.0026, 6, 16), matAlRecess);
    weldTorus.rotation.x = HALF_PI;
    weldTorus.position.y = 0.624;
    g.add(weldTorus);

    // Hex-socket tool drive recess detail inside top dimple
    var hexSocket = mkMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.005, 6), matSteel);
    hexSocket.position.y = 0.621;
    g.add(hexSocket);

    // Elastomeric EPDM sealing O-ring seated cleanly in shank groove (r_out = 0.036 < bore 0.038)
    var oRing = mkMesh(new THREE.TorusGeometry(0.0305, 0.0055, 8, 16), matRubber);
    oRing.rotation.x = HALF_PI;
    oRing.position.y = 0.558;
    g.add(oRing);

    // Thin metallic crush-seal under-head washer ring
    var washerShape = new THREE.Shape();
    washerShape.absarc(0, 0, 0.056, 0, PI * 2, false);
    washerShape.holes.push(circleHole(0, 0, 0.036));
    g.add(mkMesh(extrudeY(washerShape, 0.581, 0.584, 0, 0, 8), matAlRecess));

    g.position.x = FILL_X;
    return g;
  }

  // =========================================================================
  // 11. TERMINAL (Positive & Negative Terminals with Rivet Clinch Block & Sealing Rings)
  // =========================================================================
  function buildTerminal(isPositive) {
    var g = new THREE.Group();
    var xCenter = isPositive ? -TERM_X : TERM_X;
    var matInsul = isPositive ? matInsulPos : matInsulNeg;
    var matShank = isPositive ? matAlMachined : matCu;

    // 1) Bottom riveted clinch block / swaged retainer (y in [+0.442, +0.468], 0.004 below collector bridge 0.472)
    var clinchBlock = mkMesh(new THREE.CylinderGeometry(0.068, 0.062, 0.022, 8), matShank);
    clinchBlock.position.y = 0.454;
    g.add(clinchBlock);

    // Bottom swaged rivet crimp crater & chamfered boss
    var crimpProfile = [
      [0.000, 0.445],
      [0.022, 0.445],
      [0.032, 0.439],
      [0.044, 0.439],
      [0.052, 0.444],
      [0.000, 0.444]
    ];
    g.add(mkMesh(makeLathe(crimpProfile, 12), isPositive ? matAlRecess : matCuDark));

    // 4 radial anti-rotation grip flutes around clinch block perimeter
    var fluteGeo = new THREE.BoxGeometry(0.010, 0.020, 0.016);
    for (var fi = 0; fi < 4; fi++) {
      var ang = (fi / 4) * PI * 2;
      var flute = mkMesh(fluteGeo, matSteel);
      flute.position.set(Math.cos(ang) * 0.064, 0.454, Math.sin(ang) * 0.064);
      flute.rotation.y = -ang;
      g.add(flute);
    }

    // Spring-washer compression ring just above clinch block (y in [+0.465, +0.469])
    var springW = new THREE.Shape();
    springW.absarc(0, 0, 0.072, 0, PI * 2, false);
    springW.holes.push(circleHole(0, 0, 0.046));
    g.add(mkMesh(extrudeY(springW, 0.465, 0.469, 0, 0, 8), matSteel));

    // 2) Central stepped metallic rivet post passing through collector (r=0.048) & ceramic sleeve (r_in=0.046)
    var postProfile = [
      [0.000, 0.466],
      [0.044, 0.466],
      [0.044, 0.688],
      [0.062, 0.688],
      [0.062, 0.694],
      [0.000, 0.694]
    ];
    g.add(mkMesh(makeLathe(postProfile, 16), matShank));

    // 3) Technical ceramic / PFA insulating bushing sleeve isolating post from lid bore
    var sleeveProfile = [
      [0.046, 0.506],
      [0.060, 0.506],
      [0.060, 0.684],
      [0.046, 0.684],
      [0.046, 0.506]
    ];
    g.add(mkMesh(makeLathe(sleeveProfile, 16), matCeramic));

    // 4) Lower & Upper twin-lip elastomeric EPDM sealing rings (strictly inside lid bore r=0.090 + compression flanges)
    // Lower sealing ring: flange below lid (0.520..0.530, r_out=0.104) + bore sleeve (0.534..0.564, r_out=0.086)
    var lowSealProfile = [
      [0.062, 0.520],
      [0.104, 0.520],
      [0.106, 0.525],
      [0.104, 0.530],
      [0.086, 0.532],
      [0.086, 0.542],
      [0.082, 0.546], // twin-lip groove
      [0.086, 0.550],
      [0.086, 0.562],
      [0.082, 0.565],
      [0.062, 0.565],
      [0.062, 0.520]
    ];
    g.add(mkMesh(makeLathe(lowSealProfile, 16), matRubber));

    // Upper sealing ring: bore sleeve (0.588..0.618, r_out=0.086) + flange above lid (0.620..0.630, r_out=0.104)
    var upSealProfile = [
      [0.062, 0.588],
      [0.082, 0.588],
      [0.086, 0.592],
      [0.086, 0.602],
      [0.082, 0.606], // twin-lip groove
      [0.086, 0.610],
      [0.086, 0.618],
      [0.104, 0.620],
      [0.106, 0.625],
      [0.104, 0.630],
      [0.062, 0.630],
      [0.062, 0.588]
    ];
    g.add(mkMesh(makeLathe(upSealProfile, 16), matRubber));

    // 5) Upper molded polymer insulator collar housing (y in [+0.624, +0.684], clears upper seal r=0.106)
    var baseOuter = roundedRectShape(0.310, 0.250, 0.026, 0, 0, false);
    baseOuter.holes.push(circleHole(0, 0, 0.108));
    g.add(mkMesh(extrudeY(baseOuter, 0.624, 0.652, 0.003, 0.003, 7), matInsul));

    // Stepped upper insulator pedestal cradling the busbar pad
    var pedShape = roundedRectShape(0.286, 0.228, 0.022, 0, 0, false);
    pedShape.holes.push(circleHole(0, 0, 0.064));
    g.add(mkMesh(extrudeY(pedShape, 0.652, 0.684, 0.003, 0.0025, 7), matInsul));

    // Anti-rotation corner ribs along insulator collar skirt
    var rLugGeo = new THREE.BoxGeometry(0.018, 0.028, 0.012);
    for (var rx = -1; rx <= 1; rx += 2) {
      for (var rz = -1; rz <= 1; rz += 2) {
        var rLug = mkMesh(rLugGeo, matInsul);
        rLug.position.set(rx * 0.118, 0.642, rz * 0.125);
        g.add(rLug);
      }
    }

    // 6) Top rectangular busbar-welding terminal pad (y in [+0.686, +0.768])
    var padShape = roundedRectShape(0.266, 0.212, 0.020, 0, 0, false);
    if (isPositive) {
      // Pure machined aluminum positive busbar pad
      g.add(mkMesh(extrudeY(padShape, 0.686, 0.768, 0.007, 0.006, 7), matAlMachined));
    } else {
      // Bimetallic friction-welded negative pad: warm copper lower half + nickel-aluminum top weld cap
      g.add(mkMesh(extrudeY(padShape, 0.686, 0.728, 0.004, 0.004, 7), matCu));
      g.add(mkMesh(extrudeY(padShape, 0.728, 0.768, 0.006, 0.005, 7), matNickel));
      // Subtle friction-weld bond line groove around perimeter at y = 0.728
      var bondLine = new RacetrackLoopCurve(0.266, 0.212, 0.020, 0.728);
      g.add(mkMesh(new THREE.TubeGeometry(bondLine, 32, 0.0024, 6, true), matCuDark));
    }

    // Top surface recessed laser-weld target ring & central machined rivet crown
    var weldTarget = new THREE.Shape();
    weldTarget.absarc(0, 0, 0.072, 0, PI * 2, false);
    weldTarget.holes.push(circleHole(0, 0, 0.056));
    g.add(mkMesh(extrudeY(weldTarget, 0.767, 0.772, 0.001, 0.001, 8), matAlRecess));

    var centerStud = mkMesh(new THREE.CylinderGeometry(0.036, 0.040, 0.006, 16), matAlFoil);
    centerStud.position.y = 0.770;
    g.add(centerStud);

    // 4 micro corner-chamfer locating notches on top pad
    var notchGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.004, 8);
    for (var nx = -1; nx <= 1; nx += 2) {
      for (var nz = -1; nz <= 1; nz += 2) {
        var notch = mkMesh(notchGeo, matAlRecess);
        notch.position.set(nx * 0.098, 0.769, nz * 0.074);
        g.add(notch);
      }
    }

    g.position.x = xCenter;
    return g;
  }

  // =========================================================================
  // ASSEMBLE & REGISTER ALL PARTS WITH NON-OVERLAPPING EXPLOSION VECTORS
  // =========================================================================

  // Outer insulating wrap (explodes outward: front +Z, back -Z, base patch -Y)
  parts.push({ id: 'film', obj: buildFilmHalf(false), ex: [0, -1.03, 0.62] });
  parts.push({ id: 'film', obj: buildFilmHalf(true), ex: [0, -1.03, -0.62] });
  parts.push({ id: 'film', obj: buildFilmBasePatch(), ex: [0, -1.20, 0] });

  // Aluminum prismatic can
  parts.push({ id: 'can', obj: buildCan(), ex: [0, -1.03, 0] });

  // Internal translucent electrolyte pool & capillary meniscus
  parts.push({ id: 'lyte', obj: buildElectrolyte(), ex: [0, 0.30, 0] });

  // Internal insulation system (bottom tray, center divider, front/back Mylar wraps)
  parts.push({ id: 'insul', obj: buildInsulBottomTray(), ex: [0, 0.58, 0] });
  parts.push({ id: 'insul', obj: buildInsulCenterDivider(), ex: [0, 0.70, 0] });
  parts.push({ id: 'insul', obj: buildInsulMylarHalf(false), ex: [0, 0.70, 0.66] });
  parts.push({ id: 'insul', obj: buildInsulMylarHalf(true), ex: [0, 0.70, -0.66] });

  // Two layered prismatic electrode cores (front & back)
  parts.push({ id: 'jellyroll', obj: buildJellyroll(0.089), ex: [0, 0.70, 0.24] });
  parts.push({ id: 'jellyroll', obj: buildJellyroll(-0.089), ex: [0, 0.70, -0.24] });

  // Multi-layer bent electrode tabs (front/back x positive Al / negative Cu)
  parts.push({ id: 'tab', obj: buildTabBundle(true, false), ex: [0, 0.83, 0.24] });
  parts.push({ id: 'tab', obj: buildTabBundle(true, true), ex: [0, 0.83, -0.24] });
  parts.push({ id: 'tab', obj: buildTabBundle(false, false), ex: [0, 0.83, 0.24] });
  parts.push({ id: 'tab', obj: buildTabBundle(false, true), ex: [0, 0.83, -0.24] });

  // Current collector busbar adapters below terminals (positive Al & negative Cu)
  parts.push({ id: 'collector', obj: buildCollector(true), ex: [0, 0.94, 0] });
  parts.push({ id: 'collector', obj: buildCollector(false), ex: [0, 0.94, 0] });

  // Top cover plate
  parts.push({ id: 'lid', obj: buildLid(), ex: [0, 1.05, 0] });

  // Safety burst vent disc
  parts.push({ id: 'ventdisc', obj: buildVentDisc(), ex: [0, 1.23, 0] });

  // Electrolyte fill-port sealing pin
  parts.push({ id: 'sealpin', obj: buildSealPin(), ex: [0, 1.28, 0] });

  // Positive & negative terminals (with rivet clinch blocks & sealing rings)
  parts.push({ id: 'terminal', obj: buildTerminal(true), ex: [0, 1.33, 0] });
  parts.push({ id: 'terminal', obj: buildTerminal(false), ex: [0, 1.33, 0] });

  return parts;
};
