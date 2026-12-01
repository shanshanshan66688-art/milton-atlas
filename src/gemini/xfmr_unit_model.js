window.GEMINI_MODELS = window.GEMINI_MODELS || {};

window.GEMINI_MODELS.xfmr_unit = function (THREE) {
  'use strict';

  var parts = [];
  var PI = Math.PI;
  var HPI = PI * 0.5;

  // =========================================================================
  // 1. Materials Palette (Metallic greys, copper conductors, crimson accents)
  // =========================================================================
  function mat(color, rough, metal, extra) {
    var cfg = { color: color, roughness: rough, metalness: metal };
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) cfg[k] = extra[k];
      }
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var M = {
    tank: mat(0x6c757e, 0.46, 0.54),
    tankDark: mat(0x454d55, 0.42, 0.64),
    steelMid: mat(0x7c8690, 0.42, 0.58),
    steelLight: mat(0x9ca6b0, 0.32, 0.78),
    steelBright: mat(0xb8c1ca, 0.24, 0.86),
    core: mat(0x555d66, 0.38, 0.72),
    coreDark: mat(0x3a4048, 0.44, 0.66),
    dark: mat(0x2b3036, 0.72, 0.16),
    gasket: mat(0x22262b, 0.85, 0.08),
    copper: mat(0xb56834, 0.30, 0.82),
    copperBright: mat(0xd18244, 0.24, 0.88),
    copperDark: mat(0x8e4e24, 0.38, 0.74),
    porcelain: mat(0xb7aea1, 0.24, 0.08),
    insul: mat(0xc4a77b, 0.68, 0.06),
    insulDark: mat(0x9e8057, 0.72, 0.06),
    red: mat(0xc83e2b, 0.38, 0.18),
    redDark: mat(0x992a1c, 0.42, 0.22),
    dialFace: mat(0xdcdad2, 0.52, 0.05),
    silica: mat(0xc98b32, 0.48, 0.08),
    oil: mat(0xd99b38, 0.14, 0.05, {
      transparent: true,
      opacity: 0.24,
      depthWrite: false
    }),
    oilTop: mat(0xe6b14e, 0.10, 0.08, {
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    }),
    glass: mat(0xb8cdd8, 0.10, 0.12, {
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    })
  };

  // =========================================================================
  // 2. Geometry & Assembly Helpers
  // =========================================================================
  function mkGroup(name) {
    var g = new THREE.Group();
    if (name) g.name = name;
    return g;
  }

  function place(obj, x, y, z, rx, ry, rz) {
    if (x || y || z) obj.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) obj.rotation.set(rx || 0, ry || 0, rz || 0);
    return obj;
  }

  function addMesh(parent, geo, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, material);
    place(m, x, y, z, rx, ry, rz);
    parent.add(m);
    return m;
  }

  function addBox(parent, w, h, d, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, rx, ry, rz);
  }

  function addCyl(parent, rt, rb, h, seg, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.CylinderGeometry(rt, rb, h, seg), material, x, y, z, rx, ry, rz);
  }

  function addSphere(parent, r, ws, hs, material, x, y, z, sx, sy, sz) {
    var m = addMesh(parent, new THREE.SphereGeometry(r, ws, hs), material, x, y, z);
    if (sx !== undefined) m.scale.set(sx, sy, sz);
    return m;
  }

  function addTorus(parent, R, r, rs, ts, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.TorusGeometry(R, r, rs, ts), material, x, y, z, rx, ry, rz);
  }

  function addTube(parent, pts, r, tSeg, rSeg, material) {
    var vecs = [];
    for (var i = 0; i < pts.length; i++) {
      vecs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(vecs);
    var geo = new THREE.TubeGeometry(curve, tSeg, r, rSeg, false);
    var m = new THREE.Mesh(geo, material);
    parent.add(m);
    return m;
  }

  // Custom 3D elbow curve using ES6 class extending THREE.Curve
  class ElbowCurve extends THREE.Curve {
    constructor(p0, p1, p2) {
      super();
      this.p0 = p0;
      this.p1 = p1;
      this.p2 = p2;
    }
    getPoint(t, optionalTarget) {
      var v = optionalTarget || new THREE.Vector3();
      var u = 1 - t;
      v.x = u * u * this.p0.x + 2 * u * t * this.p1.x + t * t * this.p2.x;
      v.y = u * u * this.p0.y + 2 * u * t * this.p1.y + t * t * this.p2.y;
      v.z = u * u * this.p0.z + 2 * u * t * this.p1.z + t * t * this.p2.z;
      return v;
    }
  }

  function addElbowPipe(parent, a, b, c, r, tSeg, rSeg, material) {
    var curve = new ElbowCurve(
      new THREE.Vector3(a[0], a[1], a[2]),
      new THREE.Vector3(b[0], b[1], b[2]),
      new THREE.Vector3(c[0], c[1], c[2])
    );
    var m = new THREE.Mesh(new THREE.TubeGeometry(curve, tSeg, r, rSeg, false), material);
    parent.add(m);
    return m;
  }

  // Rounded rectangle 2D shape centered at (0,0)
  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape();
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r, hw * 0.45, hh * 0.45);
    s.moveTo(-hw + rr, -hh);
    s.lineTo(hw - rr, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    s.lineTo(hw, hh - rr);
    s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    s.lineTo(-hw, -hh + rr);
    s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    return s;
  }

  function roundedRectPath(w, h, r) {
    var p = new THREE.Path();
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r, hw * 0.45, hh * 0.45);
    p.moveTo(-hw + rr, -hh);
    p.lineTo(hw - rr, -hh);
    p.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    p.lineTo(hw, hh - rr);
    p.quadraticCurveTo(hw, hh, hw - rr, hh);
    p.lineTo(-hw + rr, hh);
    p.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    p.lineTo(-hw, -hh + rr);
    p.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    return p;
  }

  function addHollowRoundedPrism(parent, ow, od, iw, id, rOut, rIn, h, matUse, x, y, z, bevel) {
    var shape = roundedRectShape(ow, od, rOut);
    shape.holes.push(roundedRectPath(iw, id, rIn));
    var b = bevel || 0;
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.005, h - b * 2),
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 8
    });
    var m = new THREE.Mesh(geo, matUse);
    m.rotation.x = -HPI;
    m.position.set(x || 0, (y || 0) + b, z || 0);
    parent.add(m);
    return m;
  }

  function addBeveledRoundedPlate(parent, w, d, r, h, matUse, x, y, z, bevel) {
    var shape = roundedRectShape(w, d, r);
    var b = bevel || 0.008;
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.004, h - b * 2),
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 8
    });
    var m = new THREE.Mesh(geo, matUse);
    m.rotation.x = -HPI;
    m.position.set(x || 0, (y || 0) + b, z || 0);
    parent.add(m);
    return m;
  }

  // Shared small fastener geometries to keep allocations lean
  var GEO_BOLT_HEAD = new THREE.CylinderGeometry(0.015, 0.015, 0.016, 6);
  var GEO_BOLT_WASH = new THREE.CylinderGeometry(0.022, 0.022, 0.005, 8);
  var GEO_SMALL_BOLT = new THREE.CylinderGeometry(0.010, 0.010, 0.012, 6);

  function addBolt(parent, x, y, z, rx, ry, rz, small) {
    var g = mkGroup();
    place(g, x, y, z, rx, ry, rz);
    if (small) {
      g.add(new THREE.Mesh(GEO_SMALL_BOLT, M.steelBright));
    } else {
      var w = new THREE.Mesh(GEO_BOLT_WASH, M.steelMid);
      w.position.y = -0.005;
      var h = new THREE.Mesh(GEO_BOLT_HEAD, M.steelBright);
      h.position.y = 0.005;
      g.add(w, h);
    }
    parent.add(g);
    return g;
  }

  function addBoltCircle(parent, r, count, y, small, matOverride) {
    for (var i = 0; i < count; i++) {
      var a = (i / count) * PI * 2;
      var b = addBolt(parent, Math.cos(a) * r, y, Math.sin(a) * r, 0, a, 0, small);
      if (matOverride) {
        for (var j = 0; j < b.children.length; j++) b.children[j].material = matOverride;
      }
    }
  }

  function addFlange(parent, rOut, rIn, thick, bolts, matUse, x, y, z, rx, ry, rz) {
    var g = mkGroup();
    place(g, x, y, z, rx, ry, rz);
    addCyl(g, rOut, rOut, thick, 14, matUse, 0, 0, 0);
    if (rIn > 0) {
      addCyl(g, rIn, rIn, thick + 0.006, 12, M.dark, 0, 0, 0);
    }
    if (bolts > 0) {
      var br = rIn > 0 ? (rOut + rIn) * 0.52 : rOut * 0.78;
      addBoltCircle(g, br, bolts, thick * 0.5 + 0.006, rOut < 0.09);
    }
    parent.add(g);
    return g;
  }

  function addButterflyValve(parent, rPipe, x, y, z, axisRotY) {
    var g = mkGroup();
    place(g, x, y, z, 0, axisRotY || 0, 0);
    // Valve body wafer + two flanges along Z
    addCyl(g, rPipe * 1.48, rPipe * 1.48, 0.036, 12, M.tankDark, 0, 0, 0, HPI, 0, 0);
    addCyl(g, rPipe * 1.65, rPipe * 1.65, 0.014, 12, M.steelMid, 0, 0, 0.025, HPI, 0, 0);
    addCyl(g, rPipe * 1.65, rPipe * 1.65, 0.014, 12, M.steelMid, 0, 0, -0.025, HPI, 0, 0);
    // Stem + crimson lever handle
    addCyl(g, 0.010, 0.010, 0.07, 8, M.steelLight, 0, rPipe * 1.48 + 0.025, 0);
    addBox(g, 0.026, 0.014, 0.026, M.tankDark, 0, rPipe * 1.48 + 0.055, 0);
    addBox(g, 0.095, 0.012, 0.016, M.red, 0.042, rPipe * 1.48 + 0.062, 0);
    parent.add(g);
    return g;
  }

  function addDialGauge(parent, radius, depth, x, y, z, rx, ry, rz) {
    var g = mkGroup();
    place(g, x, y, z, rx, ry, rz);
    // Outer metallic casing
    addCyl(g, radius, radius * 0.96, depth, 14, M.tankDark, 0, 0, 0, HPI, 0, 0);
    // Front bezel ring
    addTorus(g, radius * 0.94, radius * 0.09, 6, 14, M.steelLight, 0, 0, depth * 0.5);
    // Dial face
    addCyl(g, radius * 0.86, radius * 0.86, 0.004, 14, M.dialFace, 0, 0, depth * 0.44, HPI, 0, 0);
    // Tick marks (8 short radial bars)
    for (var i = 0; i < 8; i++) {
      var a = -PI * 0.75 + (i / 7) * PI * 1.5;
      addBox(g, 0.004, radius * 0.16, 0.003, M.dark,
        Math.sin(a) * radius * 0.68, Math.cos(a) * radius * 0.68, depth * 0.48, 0, 0, -a);
    }
    // Black main needle & crimson max-pointer
    addBox(g, 0.005, radius * 0.62, 0.004, M.dark, 0.010, 0.012, depth * 0.51, 0, 0, -0.55);
    addBox(g, 0.005, radius * 0.58, 0.004, M.red, 0.016, 0.004, depth * 0.53, 0, 0, -1.10);
    addCyl(g, radius * 0.10, radius * 0.10, 0.010, 8, M.steelBright, 0, 0, depth * 0.53, HPI, 0, 0);
    // Glass lens
    addCyl(g, radius * 0.88, radius * 0.88, 0.005, 14, M.glass, 0, 0, depth * 0.56, HPI, 0, 0);
    parent.add(g);
    return g;
  }

  function addLiftingLug(parent, x, y, z, ry) {
    var g = mkGroup();
    place(g, x, y, z, 0, ry || 0, 0);
    addBox(g, 0.09, 0.11, 0.022, M.tankDark, 0, 0, 0);
    addBox(g, 0.03, 0.08, 0.065, M.tankDark, -0.025, -0.01, 0);
    addTorus(g, 0.026, 0.009, 6, 12, M.steelLight, 0.022, 0.022, 0);
    parent.add(g);
    return g;
  }

  // =========================================================================
  // 3. TANK BODY & TANK COVER (id: 'tank', two separate instances)
  // =========================================================================
  function buildTankBody() {
    var g = mkGroup('tank_body');

    // --- Underframe / Skid Base (y = -1.55 to -1.35) ---
    // Two main longitudinal I-beams along X
    var zSkids = [-0.52, 0.52];
    for (var s = 0; s < 2; s++) {
      var zs = zSkids[s];
      addBox(g, 2.46, 0.032, 0.14, M.tankDark, 0, -1.534, zs);
      addBox(g, 2.46, 0.032, 0.14, M.tankDark, 0, -1.366, zs);
      addBox(g, 2.42, 0.136, 0.032, M.tankDark, 0, -1.45, zs);
      // Web stiffeners inside skid I-beam
      for (var ix = -1.0; ix <= 1.01; ix += 0.5) {
        addBox(g, 0.022, 0.132, 0.125, M.tankDark, ix, -1.45, zs);
      }
      // Towing eyes at skid ends
      addCyl(g, 0.028, 0.028, 0.034, 10, M.steelMid, -1.24, -1.45, zs, HPI, 0, 0);
      addCyl(g, 0.028, 0.028, 0.034, 10, M.steelMid, 1.24, -1.45, zs, HPI, 0, 0);
    }
    // Cross-beams along Z
    var xCross = [-1.05, -0.52, 0, 0.52, 1.05];
    for (var c = 0; c < xCross.length; c++) {
      addBox(g, 0.09, 0.15, 1.24, M.tankDark, xCross[c], -1.45, 0);
    }
    // 4 Corner jacking pads
    var jx = [-1.14, 1.14];
    var jz = [-0.66, 0.66];
    for (var a = 0; a < 2; a++) {
      for (var b = 0; b < 2; b++) {
        addBox(g, 0.18, 0.045, 0.14, M.steelMid, jx[a], -1.33, jz[b]);
        addBox(g, 0.024, 0.13, 0.12, M.tankDark, jx[a] * 0.96, -1.26, jz[b]);
      }
    }

    // --- Tank Bottom Plate (y = -1.35 to -1.29) ---
    addBeveledRoundedPlate(g, 2.34, 1.34, 0.12, 0.06, M.tankDark, 0, -1.35, 0, 0.008);

    // --- Hollow Main Tank Walls (y = -1.29 to 0.25) ---
    // Outer 2.30 x 1.30, Inner 2.16 x 1.16
    addHollowRoundedPrism(g, 2.30, 1.30, 2.16, 1.16, 0.11, 0.06, 1.54, M.tank, 0, -1.29, 0, 0.006);

    // --- Tank Upper Bolting Flange (y = 0.19 to 0.25) ---
    addHollowRoundedPrism(g, 2.48, 1.48, 2.16, 1.16, 0.12, 0.06, 0.06, M.tankDark, 0, 0.19, 0, 0.006);
    // Gasket strip seated on flange
    addHollowRoundedPrism(g, 2.38, 1.38, 2.20, 1.20, 0.10, 0.07, 0.012, M.gasket, 0, 0.248, 0, 0);

    // --- Perimeter Flange Bolts on Tank Body (underside nuts/studs) ---
    var fx;
    for (fx = -1.04; fx <= 1.05; fx += 0.26) {
      addBolt(g, fx, 0.182, 0.68, PI, 0, 0, false);
      addBolt(g, fx, 0.182, -0.68, PI, 0, 0, false);
    }
    var fz;
    for (fz = -0.44; fz <= 0.45; fz += 0.22) {
      addBolt(g, -1.18, 0.182, fz, PI, 0, 0, false);
      addBolt(g, 1.18, 0.182, fz, PI, 0, 0, false);
    }

    // --- Vertical Box-Channel Wall Stiffeners (Front & Back) ---
    var ribX = [-0.84, -0.42, 0, 0.42, 0.84];
    for (var r = 0; r < ribX.length; r++) {
      // Front (+Z) full height stiffener
      addBox(g, 0.075, 1.42, 0.085, M.tank, ribX[r], -0.54, 0.69);
      addBox(g, 0.095, 1.42, 0.016, M.tankDark, ribX[r], -0.54, 0.735);
      // Gusset triangles / brackets at top & bottom of each stiffener
      addBox(g, 0.06, 0.06, 0.05, M.tankDark, ribX[r], 0.16, 0.70);
      addBox(g, 0.06, 0.06, 0.05, M.tankDark, ribX[r], -1.24, 0.70);
      // Back (-Z) stiffener (spaced between radiator pipes)
      addBox(g, 0.065, 1.40, 0.07, M.tank, ribX[r] * 0.92, -0.54, -0.685);
    }

    // --- Horizontal Belt Stiffeners (围带) ---
    var beltY = [-0.96, -0.14];
    for (var bi = 0; bi < 2; bi++) {
      // Front & Back horizontal belts
      addBox(g, 2.26, 0.055, 0.055, M.tankDark, 0, beltY[bi], 0.675);
      addBox(g, 2.26, 0.055, 0.045, M.tankDark, 0, beltY[bi], -0.67);
      // Right end (+X) belt
      addBox(g, 0.055, 0.055, 1.24, M.tankDark, 1.175, beltY[bi], 0);
    }
    // End wall vertical stiffeners (+X wall)
    addBox(g, 0.075, 1.40, 0.075, M.tank, 1.185, -0.54, -0.34);
    addBox(g, 0.075, 1.40, 0.075, M.tank, 1.185, -0.54, 0.34);
    // -X wall stiffeners (framing OLTC mounting zone)
    addBox(g, 0.075, 1.40, 0.075, M.tank, -1.185, -0.54, -0.44);
    addBox(g, 0.075, 1.40, 0.075, M.tank, -1.185, -0.54, 0.44);

    // --- 4 Heavy Lifting Lugs on Tank Corners ---
    addLiftingLug(g, -1.18, -0.18, 0.66, 0);
    addLiftingLug(g, 1.18, -0.18, 0.66, PI);
    addLiftingLug(g, -1.18, -0.18, -0.66, 0);
    addLiftingLug(g, 1.18, -0.18, -0.66, PI);

    // --- Right End (+X) Service Fittings: Inspection Hatch, Filter Valves, Grounding ---
    addFlange(g, 0.16, 0.10, 0.032, 8, M.steelMid, 1.17, -0.55, 0, 0, 0, -HPI);
    addCyl(g, 0.11, 0.11, 0.02, 12, M.tankDark, 1.19, -0.55, 0, 0, 0, -HPI);
    // Lower oil drain & filter valve on +X wall
    addCyl(g, 0.036, 0.036, 0.11, 10, M.steelMid, 1.20, -1.16, 0.24, 0, 0, HPI);
    addFlange(g, 0.062, 0.022, 0.018, 4, M.tankDark, 1.26, -1.16, 0.24, 0, 0, HPI);
    addBox(g, 0.04, 0.05, 0.04, M.red, 1.22, -1.10, 0.24);
    // Oil sampling valve (brass/copper)
    addCyl(g, 0.018, 0.018, 0.08, 8, M.copperBright, 1.19, -1.16, -0.22, 0, 0, HPI);
    addBox(g, 0.012, 0.045, 0.012, M.red, 1.22, -1.13, -0.22);
    // Copper grounding bus pads on bottom corners
    addBox(g, 0.08, 0.08, 0.022, M.copperBright, 1.02, -1.24, 0.67);
    addBolt(g, 1.02, -1.24, 0.686, HPI, 0, 0, true);
    addBox(g, 0.08, 0.08, 0.022, M.copperBright, -1.02, -1.24, 0.67);
    addBolt(g, -1.02, -1.24, 0.686, HPI, 0, 0, true);
    // Blank metallic nameplate frame on front-right
    addBox(g, 0.22, 0.14, 0.012, M.steelLight, 0.64, -0.45, 0.665);
    addBox(g, 0.19, 0.11, 0.016, M.tankDark, 0.64, -0.45, 0.667);

    // --- Tank Interior Core-Support Pads (y = -1.29 to -1.24) ---
    for (var cp = -1; cp <= 1; cp++) {
      addBox(g, 0.34, 0.048, 0.42, M.insulDark, cp * 0.62, -1.266, 0);
    }

    return g;
  }

  function buildTankCover() {
    var g = mkGroup('tank_cover');

    // --- Main Cover Flange & Crowned Top Plate (y = 0.26 to 0.36) ---
    addBeveledRoundedPlate(g, 2.48, 1.48, 0.12, 0.055, M.tankDark, 0, 0.26, 0, 0.008);
    addBeveledRoundedPlate(g, 2.26, 1.26, 0.10, 0.05, M.tank, 0, 0.31, 0, 0.008);

    // --- Cover Flange Bolts (top side) ---
    var fx;
    for (fx = -1.04; fx <= 1.05; fx += 0.26) {
      addBolt(g, fx, 0.322, 0.68, 0, 0, 0, false);
      addBolt(g, fx, 0.322, -0.68, 0, 0, 0, false);
    }
    var fz;
    for (fz = -0.44; fz <= 0.45; fz += 0.22) {
      addBolt(g, -1.18, 0.322, fz, 0, 0, 0, false);
      addBolt(g, 1.18, 0.322, fz, 0, 0, 0, false);
    }

    // --- Top Reinforcement Ribs across Cover ---
    var ribX = [-0.94, -0.32, 0.32, 0.94];
    for (var i = 0; i < ribX.length; i++) {
      addBox(g, 0.036, 0.045, 1.12, M.tankDark, ribX[i], 0.365, 0);
    }

    // --- 3 HV Bushing Turrets (升高座) at z = +0.20, x = -0.64, 0, +0.64 ---
    var hvX = [-0.64, 0, 0.64];
    for (var h = 0; h < 3; h++) {
      var tx = hvX[h];
      // Base weld collar
      addCyl(g, 0.145, 0.158, 0.035, 14, M.tankDark, tx, 0.365, 0.20);
      // Turret cylindrical body (CT housing)
      addCyl(g, 0.115, 0.122, 0.175, 14, M.tank, tx, 0.465, 0.20);
      // Top mounting flange at y = 0.56
      addFlange(g, 0.148, 0.088, 0.022, 8, M.steelMid, tx, 0.549, 0.20);
      // CT secondary junction box on side of each HV turret
      addBox(g, 0.065, 0.075, 0.055, M.tankDark, tx + 0.12, 0.46, 0.20);
      addCyl(g, 0.012, 0.012, 0.03, 8, M.steelBright, tx + 0.12, 0.415, 0.20);
    }

    // --- 3 LV + 1 Neutral Bushing Turrets at z = -0.26 ---
    var lvX = [-0.60, 0, 0.60, 0.92];
    for (var l = 0; l < lvX.length; l++) {
      var lx = lvX[l];
      addCyl(g, 0.095, 0.105, 0.028, 12, M.tankDark, lx, 0.36, -0.26);
      addCyl(g, 0.074, 0.078, 0.11, 12, M.tank, lx, 0.42, -0.26);
      addFlange(g, 0.102, 0.056, 0.018, 6, M.steelMid, lx, 0.471, -0.26);
    }

    // --- Inspection Manhole Hatch (人孔盖) at x = -0.94, z = -0.24 ---
    addCyl(g, 0.14, 0.15, 0.045, 14, M.tankDark, -0.94, 0.37, -0.24);
    addFlange(g, 0.165, 0, 0.022, 10, M.steelMid, -0.94, 0.40, -0.24);
    addTorus(g, 0.032, 0.008, 6, 10, M.steelLight, -0.94, 0.43, -0.24);

    // --- Cover Corner Lifting Eyes ---
    var cx = [-1.08, 1.08];
    var cz = [-0.56, 0.56];
    for (var a = 0; a < 2; a++) {
      for (var b = 0; b < 2; b++) {
        addBox(g, 0.022, 0.065, 0.065, M.tankDark, cx[a], 0.38, cz[b]);
        addTorus(g, 0.020, 0.007, 6, 10, M.steelBright, cx[a], 0.40, cz[b], 0, HPI, 0);
      }
    }

    return g;
  }

  // =========================================================================
  // 4. LAMINATED SILICON-STEEL CORE & CLAMPS (id: 'core')
  // =========================================================================
  function buildCore() {
    var g = mkGroup('core');
    var limbX = [-0.62, 0, 0.62];

    // Stepped cruciform packet dimensions (width, depth) for 7-step lamination stack
    var steps = [
      [0.248, 0.058],
      [0.228, 0.108],
      [0.198, 0.152],
      [0.160, 0.192],
      [0.116, 0.222],
      [0.066, 0.244]
    ];

    // --- 3 Vertical Core Limbs (y = -1.04 to -0.06, height = 0.98) ---
    for (var li = 0; li < 3; li++) {
      var lx = limbX[li];
      for (var si = 0; si < steps.length; si++) {
        var st = steps[si];
        var mUse = (si % 2 === 0) ? M.core : M.coreDark;
        addBox(g, st[0], 0.98, st[1], mUse, lx, -0.55, 0);
      }
      // Subtle lamination seam grooves / glass-fiber banding rings around limb
      var bandY = [-0.88, -0.66, -0.44, -0.22];
      for (var bi = 0; bi < bandY.length; bi++) {
        addCyl(g, 0.132, 0.132, 0.022, 14, M.insul, lx, bandY[bi], 0);
      }
    }

    // --- Top Yoke (y = -0.08 to +0.10) & Bottom Yoke (y = -1.20 to -1.02) ---
    var yokeY = [-1.11, 0.01];
    for (var yi = 0; yi < 2; yi++) {
      var yy = yokeY[yi];
      for (var ys = 0; ys < steps.length; ys++) {
        var yst = steps[ys];
        var ym = (ys % 2 === 0) ? M.core : M.coreDark;
        // Stepped height and Z-depth across the 3 limbs (total X span 1.56)
        addBox(g, 1.52 + (steps.length - ys) * 0.016, yst[0] * 0.78, yst[1], ym, 0, yy, 0);
      }
      // 45-degree mitered corner step accents at outer limbs
      addBox(g, 0.09, 0.16, 0.252, M.coreDark, -0.75, yy, 0);
      addBox(g, 0.09, 0.16, 0.252, M.coreDark, 0.75, yy, 0);
    }

    // --- Heavy Steel Core Clamping Beams (上下夹件) ---
    var clampZ = [-0.155, 0.155];
    for (var zi = 0; zi < 2; zi++) {
      var cz = clampZ[zi];
      var sgn = cz > 0 ? 1 : -1;

      // Upper clamp C-channel beam (y = -0.06 to +0.12)
      addBox(g, 1.78, 0.16, 0.026, M.tankDark, 0, 0.03, cz);
      addBox(g, 1.78, 0.024, 0.075, M.tankDark, 0, 0.105, cz + sgn * 0.026);
      addBox(g, 1.78, 0.024, 0.075, M.tankDark, 0, -0.045, cz + sgn * 0.026);

      // Lower clamp C-channel beam (y = -1.22 to -1.04)
      addBox(g, 1.78, 0.16, 0.026, M.tankDark, 0, -1.13, cz);
      addBox(g, 1.78, 0.024, 0.075, M.tankDark, 0, -1.055, cz + sgn * 0.026);
      addBox(g, 1.78, 0.024, 0.075, M.tankDark, 0, -1.205, cz + sgn * 0.026);

      // Horizontal clamp through-bolts (穿心螺杆) & insulating washers
      var bxList = [-0.82, -0.31, 0.31, 0.82];
      for (var bi2 = 0; bi2 < bxList.length; bi2++) {
        if (zi === 0) {
          addCyl(g, 0.014, 0.014, 0.42, 8, M.steelLight, bxList[bi2], 0.03, 0, HPI, 0, 0);
          addCyl(g, 0.014, 0.014, 0.42, 8, M.steelLight, bxList[bi2], -1.13, 0, HPI, 0, 0);
        }
        addBolt(g, bxList[bi2], 0.03, cz + sgn * 0.045, sgn * HPI, 0, 0, false);
        addBolt(g, bxList[bi2], -1.13, cz + sgn * 0.045, sgn * HPI, 0, 0, false);
      }

      // Vertical tension tie-plates (拉板) connecting top & bottom clamps
      var tieX = [-0.84, 0.84];
      for (var ti = 0; ti < 2; ti++) {
        addBox(g, 0.055, 1.24, 0.018, M.steelMid, tieX[ti], -0.55, cz + sgn * 0.02);
      }
    }

    // --- Core Foot Support Brackets (铁芯垫脚) ---
    for (var fi = 0; fi < 3; fi++) {
      addBox(g, 0.24, 0.04, 0.46, M.tankDark, limbX[fi], -1.22, 0);
    }

    // --- Winding Clamping Jack-Screws (压钉) on Top Clamp ---
    for (var pi = 0; pi < 3; pi++) {
      var px = limbX[pi];
      for (var sj = -1; sj <= 1; sj += 2) {
        // Bracket extending over winding top
        addBox(g, 0.05, 0.032, 0.14, M.tankDark, px, -0.055, sj * 0.21);
        // Threaded jack screw
        addCyl(g, 0.012, 0.012, 0.09, 8, M.steelBright, px, -0.085, sj * 0.22);
        addBolt(g, px, -0.035, sj * 0.22, 0, 0, 0, false);
      }
    }

    // --- Core Lifting Rods (吊螺杆) ---
    addCyl(g, 0.016, 0.016, 0.18, 8, M.steelLight, -0.82, 0.14, 0);
    addCyl(g, 0.016, 0.016, 0.18, 8, M.steelLight, 0.82, 0.14, 0);
    addTorus(g, 0.026, 0.008, 6, 10, M.steelBright, -0.82, 0.23, 0);
    addTorus(g, 0.026, 0.008, 6, 10, M.steelBright, 0.82, 0.23, 0);

    return g;
  }

  // =========================================================================
  // 5. THREE-PHASE COAXIAL WINDINGS & LEADS (id: 'winding', 3 instances)
  // =========================================================================
  // Shared beveled disc-coil geometry for HV pancake coils
  function createDiscCoilGeo(rIn, rOut, h) {
    var b = 0.006;
    var pts = [
      new THREE.Vector2(rIn + b, -h * 0.5),
      new THREE.Vector2(rOut - b, -h * 0.5),
      new THREE.Vector2(rOut, -h * 0.5 + b),
      new THREE.Vector2(rOut, h * 0.5 - b),
      new THREE.Vector2(rOut - b, h * 0.5),
      new THREE.Vector2(rIn + b, h * 0.5),
      new THREE.Vector2(rIn, h * 0.5 - b),
      new THREE.Vector2(rIn, -h * 0.5 + b),
      new THREE.Vector2(rIn + b, -h * 0.5)
    ];
    return new THREE.LatheGeometry(pts, 16);
  }

  var GEO_HV_DISC = createDiscCoilGeo(0.220, 0.274, 0.056);
  var GEO_LV_DISC = createDiscCoilGeo(0.160, 0.194, 0.088);

  function buildWindingPhase(phaseIdx, xPos) {
    var g = mkGroup('winding_phase_' + phaseIdx);
    g.position.set(xPos, 0, 0);

    // --- Inner Pressboard Insulating Cylinder (clear of core limb r=0.135) ---
    addCyl(g, 0.153, 0.153, 0.84, 16, M.insul, 0, -0.55, 0);

    // --- LV Inner Copper Winding (7 helical bands, r = 0.160 to 0.194) ---
    for (var li = 0; li < 7; li++) {
      var ly = -0.88 + li * 0.11;
      addMesh(g, GEO_LV_DISC, M.copperDark, 0, ly, 0);
    }

    // --- Main Oil-Duct Barrier Cylinder & 8 Vertical Spacer Strips ---
    addCyl(g, 0.208, 0.208, 0.84, 16, M.insulDark, 0, -0.55, 0);
    for (var s = 0; s < 8; s++) {
      var sa = (s / 8) * PI * 2;
      addBox(g, 0.016, 0.82, 0.018, M.insul,
        Math.cos(sa) * 0.214, -0.55, Math.sin(sa) * 0.214, 0, -sa, 0);
    }

    // --- HV Outer Pancake/Disc Winding (10 copper discs with oil ducts) ---
    for (var hi = 0; hi < 10; hi++) {
      var hy = -0.90 + hi * 0.078;
      addMesh(g, GEO_HV_DISC, (hi % 2 === 0) ? M.copper : M.copperBright, 0, hy, 0);
      // Radial pressboard oil-duct spacers between discs (6 around circumference)
      if (hi < 9) {
        var sy = hy + 0.039;
        for (var k = 0; k < 6; k++) {
          var ka = (k / 6) * PI * 2 + (hi % 2) * 0.26;
          addBox(g, 0.052, 0.018, 0.022, M.insul,
            Math.cos(ka) * 0.248, sy, Math.sin(ka) * 0.248, 0, -ka, 0);
        }
      }
    }

    // --- Top & Bottom Electrostatic Shielding & Pressboard End Rings ---
    addTorus(g, 0.248, 0.016, 8, 16, M.copperBright, 0, -0.145, 0, HPI, 0, 0);
    addTorus(g, 0.248, 0.016, 8, 16, M.copperBright, 0, -0.955, 0, HPI, 0, 0);
    addMesh(g, createDiscCoilGeo(0.150, 0.282, 0.026), M.insulDark, 0, -0.125, 0);
    addMesh(g, createDiscCoilGeo(0.150, 0.282, 0.026), M.insulDark, 0, -0.975, 0);

    // --- HV Rising Copper Lead (toward front HV bushing turret at z = +0.20) ---
    addTube(g, [
      [0.02, -0.16, 0.272],
      [0.02, -0.02, 0.285],
      [0.0, 0.14, 0.215],
      [0.0, 0.22, 0.20]
    ], 0.014, 12, 8, M.copperBright);
    // Insulated lead support cleat
    addBox(g, 0.055, 0.032, 0.045, M.insul, 0.015, 0.02, 0.27);

    // --- LV Rising Copper Busbar Lead (toward rear LV turret at z = -0.26) ---
    addTube(g, [
      [0.0, -0.16, -0.185],
      [0.0, -0.02, -0.24],
      [0.0, 0.20, -0.26]
    ], 0.016, 10, 8, M.copper);
    addBox(g, 0.06, 0.028, 0.04, M.insul, 0, 0.02, -0.24);

    // --- Tap Leads on Phase A (-X) heading toward OLTC ---
    if (phaseIdx === 0) {
      for (var ti = 0; ti < 3; ti++) {
        var ty = -0.68 + ti * 0.14;
        addTube(g, [
          [-0.272, ty, 0.04 - ti * 0.04],
          [-0.36, ty + 0.02, 0.04 - ti * 0.04],
          [-0.42, ty + 0.08, 0.04 - ti * 0.04]
        ], 0.009, 8, 6, M.copperBright);
      }
      // Lead comb bracket
      addBox(g, 0.022, 0.36, 0.14, M.insulDark, -0.37, -0.52, 0);
    }

    // --- Inter-phase Delta/Star Tie Busbar on Center Phase ---
    if (phaseIdx === 1) {
      addBox(g, 1.28, 0.018, 0.026, M.copperBright, 0, 0.12, -0.29);
      addBox(g, 0.04, 0.036, 0.045, M.insul, -0.32, 0.12, -0.29);
      addBox(g, 0.04, 0.036, 0.045, M.insul, 0.32, 0.12, -0.29);
    }

    return g;
  }

  // =========================================================================
  // 6. TRANSLUCENT INSULATING OIL VOLUME (id: 'oil')
  // =========================================================================
  function buildOil() {
    var g = mkGroup('insulating_oil');

    // Main translucent liquid volume seated inside tank inner walls (2.12 x 1.12 x 1.41)
    addBeveledRoundedPlate(g, 2.12, 1.12, 0.055, 1.40, M.oil, 0, -1.27, 0, 0.015);

    // Brighter meniscus surface layer at liquid top (y = 0.13)
    addBeveledRoundedPlate(g, 2.10, 1.10, 0.05, 0.024, M.oilTop, 0, 0.125, 0, 0.006);

    // Subtle internal oil-circulation convection rings (gives visual depth to translucent volume)
    var ringY = [-0.95, -0.55, -0.15];
    for (var i = 0; i < ringY.length; i++) {
      addHollowRoundedPrism(g, 2.08, 1.08, 2.02, 1.02, 0.05, 0.04, 0.012, M.oilTop, 0, ringY[i], 0, 0);
    }

    return g;
  }

  // =========================================================================
  // 7. HIGH-VOLTAGE & LOW-VOLTAGE BUSHINGS (id: 'bushing', 2 instances)
  // =========================================================================
  function createBushingLathe(baseR, topR, height, shedCount, shedProj, segs) {
    var pts = [];
    pts.push(new THREE.Vector2(0.01, 0));
    pts.push(new THREE.Vector2(baseR, 0));
    pts.push(new THREE.Vector2(baseR, 0.03));

    var startY = 0.04;
    var endY = height - 0.04;
    var span = endY - startY;
    var step = span / shedCount;

    for (var i = 0; i < shedCount; i++) {
      var t0 = i / shedCount;
      var t1 = (i + 1) / shedCount;
      var rCore0 = baseR * (1 - t0) + topR * t0;
      var rCore1 = baseR * (1 - t1) + topR * t1;
      // Alternating large & medium sheds
      var proj = (i % 2 === 0) ? shedProj : shedProj * 0.72;
      var y0 = startY + i * step;

      pts.push(new THREE.Vector2(rCore0, y0));
      pts.push(new THREE.Vector2(rCore0 + proj, y0 + step * 0.22));
      pts.push(new THREE.Vector2(rCore0 + proj, y0 + step * 0.36));
      pts.push(new THREE.Vector2(rCore1, y0 + step * 0.76));
    }

    pts.push(new THREE.Vector2(topR, height));
    pts.push(new THREE.Vector2(0.01, height));
    return new THREE.LatheGeometry(pts, segs);
  }

  var GEO_HV_SHEDS = createBushingLathe(0.072, 0.046, 0.84, 10, 0.044, 14);
  var GEO_LV_SHEDS = createBushingLathe(0.050, 0.038, 0.38, 5, 0.028, 12);

  function buildHVBushings() {
    var g = mkGroup('hv_bushings');
    var hvX = [-0.64, 0, 0.64];

    for (var i = 0; i < 3; i++) {
      var b = mkGroup();
      b.position.set(hvX[i], 0.56, 0.20);

      // Base mounting flange & bolts (y = 0 to 0.04)
      addFlange(b, 0.142, 0.074, 0.024, 8, M.steelMid, 0, 0.012, 0);
      // Lower metallic collar with oil test tap & sight boss
      addCyl(b, 0.088, 0.094, 0.075, 14, M.tankDark, 0, 0.06, 0);
      addCyl(b, 0.016, 0.016, 0.045, 8, M.copperBright, 0.095, 0.06, 0, 0, 0, HPI);
      addCyl(b, 0.014, 0.014, 0.025, 8, M.glass, 0, 0.06, 0.095, HPI, 0, 0);

      // Porcelain shedded insulator body (y = 0.09 to 0.93)
      addMesh(b, GEO_HV_SHEDS, M.porcelain, 0, 0.09, 0);

      // Top metallic oil-expansion head/dome (y = 0.93 to 1.04)
      addCyl(b, 0.062, 0.056, 0.075, 14, M.steelLight, 0, 0.965, 0);
      addSphere(b, 0.062, 12, 8, M.steelLight, 0, 1.00, 0, 1, 0.55, 1);
      // Oil level sight ring in head
      addCyl(b, 0.065, 0.065, 0.016, 14, M.glass, 0, 0.975, 0);

      // Toroidal corona / grading ring (均压环)
      addTorus(b, 0.115, 0.012, 8, 16, M.steelBright, 0, 0.94, 0, HPI, 0, 0);
      for (var st = 0; st < 3; st++) {
        var sa = (st / 3) * PI * 2;
        addCyl(b, 0.006, 0.006, 0.065, 6, M.steelLight,
          Math.cos(sa) * 0.082, 0.94, Math.sin(sa) * 0.082, 0, -sa, HPI);
      }

      // Top HV copper terminal stud & clamp
      addCyl(b, 0.018, 0.018, 0.11, 10, M.copperBright, 0, 1.07, 0);
      addBox(b, 0.048, 0.032, 0.036, M.copper, 0, 1.11, 0);
      addBolt(b, 0, 1.11, 0.022, HPI, 0, 0, true);

      g.add(b);
    }

    return g;
  }

  function buildLVBushings() {
    var g = mkGroup('lv_bushings');
    var lvX = [-0.60, 0, 0.60, 0.92];

    for (var i = 0; i < lvX.length; i++) {
      var b = mkGroup();
      b.position.set(lvX[i], 0.48, -0.26);

      // Base flange
      addFlange(b, 0.098, 0.052, 0.020, 6, M.steelMid, 0, 0.01, 0);
      addCyl(b, 0.062, 0.066, 0.04, 12, M.tankDark, 0, 0.038, 0);

      // Shedded porcelain body (y = 0.055 to 0.435)
      addMesh(b, GEO_LV_SHEDS, M.porcelain, 0, 0.055, 0);

      // Top metallic cap & heavy copper palm/flag terminal
      addCyl(b, 0.044, 0.044, 0.032, 12, M.steelLight, 0, 0.45, 0);
      addCyl(b, 0.018, 0.018, 0.065, 10, M.copperBright, 0, 0.495, 0);
      addBox(b, 0.062, 0.065, 0.016, M.copperBright, 0, 0.54, 0);
      // 2 terminal bolt holes/bolts on palm
      addBolt(b, -0.016, 0.555, 0.012, HPI, 0, 0, true);
      addBolt(b, 0.016, 0.555, 0.012, HPI, 0, 0, true);

      g.add(b);
    }

    return g;
  }

  // =========================================================================
  // 8. ON-LOAD TAP CHANGER (id: 'oltc') on -X Side
  // =========================================================================
  function buildOLTC() {
    var g = mkGroup('oltc');

    // --- Mounting Neck connecting OLTC to Tank -X Wall (x = -1.16 to -1.30) ---
    addBox(g, 0.16, 0.48, 0.34, M.tankDark, -1.23, -0.04, 0);
    addBox(g, 0.024, 0.54, 0.40, M.steelMid, -1.165, -0.04, 0);

    // --- Main Cylindrical Diverter Switch Oil Chamber (x = -1.44, y = -0.46 to 0.34) ---
    addCyl(g, 0.195, 0.195, 0.78, 16, M.steelMid, -1.44, -0.07, 0);
    // Bottom dished end & drain valve
    addSphere(g, 0.195, 14, 8, M.tankDark, -1.44, -0.46, 0, 1, 0.35, 1);
    addCyl(g, 0.018, 0.018, 0.08, 8, M.steelLight, -1.44, -0.55, 0);
    addBox(g, 0.045, 0.014, 0.014, M.red, -1.42, -0.57, 0);

    // Top bolted cover flange (y = 0.32 to 0.37)
    addFlange(g, 0.228, 0, 0.032, 12, M.tankDark, -1.44, 0.335, 0);
    addCyl(g, 0.16, 0.19, 0.045, 14, M.steelMid, -1.44, 0.37, 0);

    // Crimson pressure-relief / oil-flow protective relay cap on OLTC head
    addCyl(g, 0.042, 0.048, 0.07, 12, M.red, -1.34, 0.42, -0.10);
    addCyl(g, 0.052, 0.052, 0.016, 12, M.steelLight, -1.34, 0.46, -0.10);

    // --- Upper Bevel-Gear Drive Head (y = 0.39 to 0.49) ---
    addBox(g, 0.14, 0.10, 0.14, M.tankDark, -1.44, 0.44, 0);
    // Horizontal shaft stub out to vertical drive shaft
    addCyl(g, 0.022, 0.022, 0.18, 10, M.steelLight, -1.44, 0.44, 0.11, HPI, 0, 0);
    addBox(g, 0.075, 0.075, 0.075, M.tankDark, -1.44, 0.44, 0.20);

    // --- Vertical Mechanical Drive Shaft & Protective Shroud ---
    addCyl(g, 0.016, 0.016, 1.18, 10, M.steelBright, -1.44, -0.16, 0.20);
    // Two universal-joint couplings & protective sleeve sections
    addCyl(g, 0.026, 0.026, 0.06, 10, M.tankDark, -1.44, 0.32, 0.20);
    addCyl(g, 0.026, 0.026, 0.06, 10, M.tankDark, -1.44, -0.64, 0.20);
    addCyl(g, 0.028, 0.028, 0.62, 10, M.steelMid, -1.44, -0.16, 0.20);
    // Mid-shaft guide bracket to OLTC vessel
    addBox(g, 0.04, 0.03, 0.18, M.tankDark, -1.44, -0.16, 0.11);

    // --- Lower Motor Drive Mechanism Cabinet (y = -1.18 to -0.70) ---
    addBox(g, 0.34, 0.48, 0.38, M.steelMid, -1.44, -0.94, 0.06);
    // Sloped rain hood
    addBox(g, 0.37, 0.025, 0.41, M.tankDark, -1.44, -0.69, 0.06, 0, 0, 0.06);
    // Recessed front door (-X face) with handle & hinges
    addBox(g, 0.02, 0.42, 0.32, M.tank, -1.615, -0.94, 0.06);
    addBox(g, 0.016, 0.08, 0.022, M.steelBright, -1.63, -0.94, 0.18);
    addCyl(g, 0.008, 0.008, 0.045, 6, M.steelLight, -1.622, -0.80, -0.10);
    addCyl(g, 0.008, 0.008, 0.045, 6, M.steelLight, -1.622, -1.08, -0.10);
    // Tap-position dial indicator on cabinet door
    addDialGauge(g, 0.055, 0.026, -1.622, -0.82, 0.04, 0, -HPI, 0);
    // Manual crank socket & crimson selector knob
    addCyl(g, 0.020, 0.020, 0.032, 8, M.steelLight, -1.625, -1.04, 0.06, 0, 0, HPI);
    addCyl(g, 0.016, 0.016, 0.024, 8, M.red, -1.625, -0.95, 0.04, 0, 0, HPI);
    // Mounting struts connecting drive box to tank -X wall
    addBox(g, 0.24, 0.04, 0.04, M.tankDark, -1.26, -0.78, -0.06);
    addBox(g, 0.24, 0.04, 0.04, M.tankDark, -1.26, -1.10, -0.06);
    addBox(g, 0.24, 0.04, 0.04, M.tankDark, -1.26, -0.78, 0.18);
    addBox(g, 0.24, 0.04, 0.04, M.tankDark, -1.26, -1.10, 0.18);

    return g;
  }

  // =========================================================================
  // 9. RADIATOR BANKS & COOLING FANS (id: 'cooler') on -Z Side
  // =========================================================================
  function buildCooler() {
    var g = mkGroup('radiator_cooler');
    var bankX = [-0.82, -0.28, 0.28, 0.82];

    for (var bi = 0; bi < bankX.length; bi++) {
      var bx = bankX[bi];
      var bank = mkGroup();
      bank.position.set(bx, 0, 0);

      // --- Upper & Lower Oil Header Pipes (z = -0.66 to -1.46) ---
      var hyList = [0.06, -1.04];
      for (var hi = 0; hi < 2; hi++) {
        var hy = hyList[hi];
        // Main header pipe
        addCyl(bank, 0.036, 0.036, 0.80, 10, M.steelMid, 0, hy, -1.06, HPI, 0, 0);
        // Tank wall mounting flange
        addFlange(bank, 0.064, 0.032, 0.018, 4, M.tankDark, 0, hy, -0.665, HPI, 0, 0);
        // Butterfly isolation valve near tank wall
        addButterflyValve(bank, 0.038, 0, hy, -0.74, 0);
        // End cap on rear of header
        addCyl(bank, 0.042, 0.042, 0.02, 10, M.tankDark, 0, hy, -1.47, HPI, 0, 0);
      }

      // Cross manifold bars distributing oil to the 7 fins (top & bottom)
      addCyl(bank, 0.032, 0.032, 0.40, 10, M.tankDark, 0, 0.06, -1.14, 0, 0, HPI);
      addCyl(bank, 0.032, 0.032, 0.40, 10, M.tankDark, 0, -1.04, -1.14, 0, 0, HPI);

      // --- 7 Corrugated Steel Radiator Fins per Bank ---
      for (var fi = 0; fi < 7; fi++) {
        var fx = -0.18 + fi * 0.06;
        // Main fin panel (y = -1.08 to +0.10, z = -0.84 to -1.44)
        addBox(bank, 0.015, 1.16, 0.58, M.steelMid, fx, -0.49, -1.14);
        // Vertical corrugated oil-channel ribs embossed on each fin
        addBox(bank, 0.022, 1.06, 0.045, M.tank, fx, -0.49, -0.96);
        addBox(bank, 0.022, 1.06, 0.045, M.tank, fx, -0.49, -1.14);
        addBox(bank, 0.022, 1.06, 0.045, M.tank, fx, -0.49, -1.32);
      }

      // Two horizontal stiffening tie-bars across the 7 fins (front & back)
      var tieY = [-0.22, -0.76];
      for (var ti = 0; ti < 2; ti++) {
        addBox(bank, 0.42, 0.026, 0.022, M.tankDark, 0, tieY[ti], -0.84);
        addBox(bank, 0.42, 0.026, 0.022, M.tankDark, 0, tieY[ti], -1.44);
      }

      // Top air-vent plug & bottom drain plug
      addCyl(bank, 0.012, 0.012, 0.032, 8, M.copperBright, 0, 0.11, -1.42);
      addCyl(bank, 0.012, 0.012, 0.032, 8, M.steelLight, 0, -1.10, -1.42);

      // --- Axial Cooling Fan Assembly Mounted on Rear of Bank (z = -1.56) ---
      var fan = mkGroup();
      fan.position.set(0, -0.50, -1.54);

      // Cylindrical fan shroud (open ring made of hollow thin cylinder via torus + outer shell)
      addTorus(fan, 0.195, 0.016, 8, 16, M.tankDark, 0, 0, 0.035);
      addTorus(fan, 0.195, 0.016, 8, 16, M.tankDark, 0, 0, -0.035);
      // Shroud band (16-segment cylinder, open-ended)
      var shroudGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.075, 16, 1, true);
      addMesh(fan, shroudGeo, M.tankDark, 0, 0, 0, HPI, 0, 0);

      // Protective wire grille rings on rear face (z = -0.045)
      addTorus(fan, 0.145, 0.005, 6, 14, M.steelLight, 0, 0, -0.045);
      addTorus(fan, 0.085, 0.005, 6, 12, M.steelLight, 0, 0, -0.045);
      // 4 Radial motor-mount struts
      for (var st = 0; st < 4; st++) {
        var sa = st * HPI + PI * 0.25;
        addBox(fan, 0.39, 0.010, 0.010, M.steelMid, 0, 0, -0.038, 0, 0, sa);
      }

      // Central motor hub
      addCyl(fan, 0.046, 0.046, 0.072, 12, M.tankDark, 0, 0, 0.005, HPI, 0, 0);
      addCyl(fan, 0.032, 0.038, 0.022, 10, M.steelLight, 0, 0, -0.035, HPI, 0, 0);

      // 5 Pitched axial fan blades
      for (var bl = 0; bl < 5; bl++) {
        var ba = (bl / 5) * PI * 2;
        var bladePivot = mkGroup();
        bladePivot.rotation.z = ba;
        addBox(bladePivot, 0.13, 0.042, 0.008, M.dark, 0.11, 0, 0.008, 0.42, 0, 0);
        fan.add(bladePivot);
      }

      // Mounting brackets from fan shroud to radiator tie-bars
      addBox(fan, 0.024, 0.03, 0.12, M.tankDark, -0.18, 0.14, 0.055);
      addBox(fan, 0.024, 0.03, 0.12, M.tankDark, 0.18, 0.14, 0.055);
      addBox(fan, 0.024, 0.03, 0.12, M.tankDark, -0.18, -0.14, 0.055);
      addBox(fan, 0.024, 0.03, 0.12, M.tankDark, 0.18, -0.14, 0.055);

      bank.add(fan);
      g.add(bank);
    }

    // Shared cooling-fan power conduit running horizontally along bottom of banks
    addCyl(g, 0.014, 0.014, 1.72, 8, M.tankDark, 0, -0.82, -1.48, 0, 0, HPI);

    return g;
  }

  // =========================================================================
  // 10. CONSERVATOR TANK & BREATHER (id: 'conservator')
  // =========================================================================
  function buildConservator() {
    var g = mkGroup('conservator');
    var cy = 1.24;
    var cz = -0.62;
    var r = 0.22;

    // --- Main Horizontal Cylindrical Drum (x = -0.86 to +0.86) ---
    addCyl(g, r, r, 1.66, 16, M.steelMid, 0, cy, cz, 0, 0, HPI);
    // Dished ellipsoidal end caps
    addSphere(g, r, 14, 10, M.steelMid, -0.83, cy, cz, 0.36, 1, 1);
    addSphere(g, r, 14, 10, M.steelMid, 0.83, cy, cz, 0.36, 1, 1);

    // Circumferential flange seam (OLTC compartment divider at x = -0.46) & stiffening rings
    var ringX = [-0.46, 0.0, 0.46];
    for (var i = 0; i < ringX.length; i++) {
      addTorus(g, r + 0.008, 0.012, 6, 16, M.tankDark, ringX[i], cy, cz, 0, HPI, 0);
    }
    // End flange bolts on right end cap
    for (var fb = 0; fb < 8; fb++) {
      var fa = (fb / 8) * PI * 2;
      addBolt(g, 0.84, cy + Math.cos(fa) * (r * 0.86), cz + Math.sin(fa) * (r * 0.86), 0, 0, -HPI, true);
    }

    // Top oil-filling port, air vent & lifting lugs
    addCyl(g, 0.036, 0.036, 0.06, 10, M.tankDark, 0.22, cy + r + 0.02, cz);
    addFlange(g, 0.056, 0, 0.016, 4, M.steelLight, 0.22, cy + r + 0.055, cz);
    addTorus(g, 0.026, 0.008, 6, 10, M.tankDark, -0.56, cy + r + 0.02, cz);
    addTorus(g, 0.026, 0.008, 6, 10, M.tankDark, 0.56, cy + r + 0.02, cz);

    // Bottom sediment sump (集污盒)
    addCyl(g, 0.055, 0.048, 0.075, 10, M.tankDark, 0.12, cy - r - 0.025, cz);
    addCyl(g, 0.014, 0.014, 0.04, 8, M.copperBright, 0.12, cy - r - 0.075, cz);

    // --- Magnetic Oil Level Gauge (油位计) on +X End Cap ---
    addCyl(g, 0.025, 0.025, 0.08, 8, M.tankDark, 0.90, cy + 0.02, cz + 0.04, 0, 0, HPI);
    addDialGauge(g, 0.082, 0.032, 0.93, cy + 0.02, cz + 0.08, 0, 0.52, 0);

    // --- Two Gusseted Support Brackets (conservator down to tank cover rear) ---
    var supX = [-0.52, 0.52];
    for (var s = 0; s < 2; s++) {
      var sx = supX[s];
      // Saddle cradle hugging conservator bottom
      addBox(g, 0.07, 0.08, 0.34, M.tankDark, sx, cy - r + 0.01, cz);
      // Two inclined A-frame legs down to cover (y = 0.36)
      addBox(g, 0.045, 0.72, 0.045, M.tankDark, sx, 0.69, cz - 0.08, 0.12, 0, 0);
      addBox(g, 0.045, 0.72, 0.045, M.tankDark, sx, 0.69, cz + 0.08, -0.12, 0, 0);
      // Cross brace & base mounting foot plate
      addBox(g, 0.036, 0.036, 0.24, M.steelMid, sx, 0.66, cz);
      addBox(g, 0.12, 0.024, 0.28, M.tankDark, sx, 0.355, cz);
      addBolt(g, sx - 0.035, 0.372, cz + 0.09, 0, 0, 0, true);
      addBolt(g, sx + 0.035, 0.372, cz - 0.09, 0, 0, 0, true);
    }

    // --- Silica-Gel Breather Assembly (吸湿器) on +X Side ---
    addTube(g, [
      [0.64, cy + r - 0.02, cz],
      [0.64, cy + r + 0.06, cz],
      [0.98, cy + r + 0.06, cz],
      [0.98, 0.84, cz]
    ], 0.012, 16, 8, M.steelLight);
    // Breather top cap, glass body, silica gel core, bottom oil cup
    addCyl(g, 0.046, 0.046, 0.026, 12, M.tankDark, 0.98, 0.83, cz);
    addCyl(g, 0.042, 0.042, 0.19, 12, M.glass, 0.98, 0.72, cz);
    addCyl(g, 0.032, 0.032, 0.16, 10, M.silica, 0.98, 0.72, cz);
    addCyl(g, 0.046, 0.042, 0.055, 12, M.tankDark, 0.98, 0.60, cz);
    addCyl(g, 0.036, 0.034, 0.03, 10, M.oilTop, 0.98, 0.57, cz);

    // --- OLTC Conservator Equalization Pipe (on -X end) ---
    addTube(g, [
      [-0.72, cy - r + 0.02, cz],
      [-0.72, 0.82, cz],
      [-1.12, 0.72, -0.36],
      [-1.36, 0.44, -0.06]
    ], 0.013, 14, 8, M.steelLight);

    return g;
  }

  // =========================================================================
  // 11. PROTECTION DEVICES (id: 'protection', 2 instances)
  // =========================================================================
  function buildProtectionUpper() {
    var g = mkGroup('protection_upper');

    // --- A. Buchholz Gas Relay (气体继电器) in Conservator Connecting Pipe ---
    // Inclined pipe from tank cover (-0.22, 0.36, -0.44) up to conservator (-0.22, 1.02, -0.62)
    addTube(g, [
      [-0.22, 0.35, -0.44],
      [-0.22, 0.56, -0.46],
      [-0.22, 0.76, -0.55],
      [-0.22, 1.02, -0.62]
    ], 0.024, 14, 10, M.steelMid);

    // Base flange on tank cover & top flange at conservator
    addFlange(g, 0.055, 0.024, 0.018, 4, M.tankDark, -0.22, 0.365, -0.44);
    addFlange(g, 0.055, 0.024, 0.018, 4, M.tankDark, -0.22, 1.01, -0.62);

    // Buchholz relay cast-metal body at mid-pipe (-0.22, 0.68, -0.51)
    var br = mkGroup();
    place(br, -0.22, 0.68, -0.51, 0.38, 0, 0);
    addBox(br, 0.11, 0.12, 0.15, M.tankDark, 0, 0, 0);
    // Two pipe connection flanges
    addFlange(br, 0.052, 0, 0.016, 4, M.steelLight, 0, -0.068, 0);
    addFlange(br, 0.052, 0, 0.016, 4, M.steelLight, 0, 0.068, 0);
    // Side inspection window with brass bezel
    addCyl(br, 0.032, 0.032, 0.018, 12, M.copperBright, 0.058, 0, 0, 0, 0, HPI);
    addCyl(br, 0.024, 0.024, 0.022, 12, M.glass, 0.059, 0, 0, 0, 0, HPI);
    // Upper terminal junction box + crimson test/alarm cap
    addBox(br, 0.085, 0.055, 0.095, M.steelMid, 0, 0.072, 0.045);
    addCyl(br, 0.022, 0.022, 0.045, 10, M.red, 0.022, 0.115, 0.045);
    // Gas sampling petcock valve
    addCyl(br, 0.010, 0.010, 0.04, 8, M.copperBright, -0.065, -0.02, 0.03, 0, 0, HPI);
    g.add(br);

    // Isolation gate valve just above Buchholz relay
    addButterflyValve(g, 0.026, -0.22, 0.87, -0.58, HPI);

    // --- B. Pressure Relief Valve (压力释放阀) on Tank Cover (+0.90, 0.36, +0.26) ---
    var prv = mkGroup();
    place(prv, 0.90, 0.36, 0.26);
    // Mounting riser & bolted flange
    addCyl(prv, 0.068, 0.074, 0.055, 12, M.tankDark, 0, 0.028, 0);
    addFlange(prv, 0.098, 0.055, 0.020, 6, M.steelMid, 0, 0.062, 0);
    // Spring-loaded pressure dome
    addCyl(prv, 0.072, 0.080, 0.095, 14, M.steelLight, 0, 0.115, 0);
    addCyl(prv, 0.086, 0.086, 0.022, 14, M.tankDark, 0, 0.165, 0);
    // Directional exhaust shroud hood
    addElbowPipe(prv, [0, 0.14, 0], [0.08, 0.15, 0], [0.12, 0.07, 0], 0.034, 10, 10, M.tankDark);
    // Crimson pop-up mechanical indicator flag & trip switch box
    addCyl(prv, 0.014, 0.014, 0.095, 8, M.red, 0, 0.215, 0);
    addBox(prv, 0.048, 0.028, 0.014, M.red, 0.02, 0.245, 0);
    addBox(prv, 0.052, 0.048, 0.048, M.tankDark, -0.08, 0.11, 0);
    g.add(prv);

    return g;
  }

  function buildProtectionThermo() {
    var g = mkGroup('protection_thermometers');

    // --- Oil & Winding Dial Thermometers (油温表 & 绕组温度计) on Front-Right ---
    // Mounting bracket plate at x = 0.88, y = -0.02, z = 0.78
    addBox(g, 0.30, 0.18, 0.022, M.tankDark, 0.88, -0.02, 0.76);
    // Two standoff arms back to tank wall
    addBox(g, 0.03, 0.04, 0.09, M.tankDark, 0.78, -0.02, 0.72);
    addBox(g, 0.03, 0.04, 0.09, M.tankDark, 0.98, -0.02, 0.72);

    // Two dial thermometer gauges side-by-side
    addDialGauge(g, 0.062, 0.034, 0.81, -0.02, 0.785, 0, 0, 0);
    addDialGauge(g, 0.062, 0.034, 0.95, -0.02, 0.785, 0, 0, 0);

    // Protective armored capillary tubes snaking up to cover thermometer pockets
    addTube(g, [
      [0.81, 0.04, 0.77],
      [0.81, 0.28, 0.77],
      [0.81, 0.38, 0.62],
      [0.81, 0.38, 0.46]
    ], 0.007, 14, 6, M.copperBright);
    addTube(g, [
      [0.95, 0.04, 0.77],
      [0.95, 0.28, 0.77],
      [0.95, 0.38, 0.62],
      [0.95, 0.38, 0.46]
    ], 0.007, 14, 6, M.copperBright);

    // Two brass thermometer pockets (测温座) seated on tank cover
    addCyl(g, 0.020, 0.020, 0.055, 8, M.copperBright, 0.81, 0.37, 0.46);
    addCyl(g, 0.020, 0.020, 0.055, 8, M.copperBright, 0.95, 0.37, 0.46);

    return g;
  }

  // =========================================================================
  // 12. LOCAL CONTROL CABINET (id: 'control') on Front (+Z) Wall
  // =========================================================================
  function buildControl() {
    var g = mkGroup('control_cabinet');
    var cx = 0.0;
    var cy = -0.66;
    var cz = 0.91;

    // --- 4 Steel Standoff Mounting Brackets (z = 0.70 to 0.76) ---
    var bx = [-0.28, 0.28];
    var by = [-0.32, -1.00];
    for (var i = 0; i < 2; i++) {
      for (var j = 0; j < 2; j++) {
        addBox(g, 0.055, 0.055, 0.08, M.tankDark, bx[i], by[j], 0.73);
        addBolt(g, bx[i], by[j], 0.765, HPI, 0, 0, true);
      }
    }

    // --- Main Cabinet Enclosure (0.70 W x 0.84 H x 0.30 D) ---
    addBox(g, 0.70, 0.84, 0.30, M.steelMid, cx, cy, cz);
    // Sloped rain-shedding canopy hood on top
    addBox(g, 0.75, 0.028, 0.36, M.tankDark, cx, cy + 0.435, cz + 0.02, 0.08, 0, 0);

    // --- Front Hinged Door & Gasket Seam (z = +1.06) ---
    addBox(g, 0.65, 0.78, 0.016, M.gasket, cx, cy, cz + 0.152);
    addBox(g, 0.63, 0.76, 0.022, M.tank, cx, cy, cz + 0.164);

    // 3 Hinges on left edge of door
    for (var h = -1; h <= 1; h++) {
      addCyl(g, 0.010, 0.010, 0.055, 8, M.steelLight, -0.32, cy + h * 0.26, cz + 0.172);
    }
    // Swing T-handle lock on right edge
    addBox(g, 0.026, 0.11, 0.016, M.tankDark, 0.27, cy, cz + 0.18);
    addBox(g, 0.016, 0.075, 0.024, M.steelBright, 0.27, cy - 0.01, cz + 0.194);

    // --- Viewing Window & Internal DIN-Rail Breakers / Busbars ---
    // Dark recessed interior cavity behind window
    addBox(g, 0.42, 0.28, 0.02, M.dark, -0.03, cy + 0.16, cz + 0.168);
    // Internal miniature circuit breakers & copper busbar visible inside
    for (var m = 0; m < 6; m++) {
      addBox(g, 0.044, 0.09, 0.018, (m === 0) ? M.red : M.steelLight,
        -0.18 + m * 0.06, cy + 0.18, cz + 0.172);
    }
    addBox(g, 0.36, 0.018, 0.012, M.copperBright, -0.03, cy + 0.08, cz + 0.172);
    // Window frame & glass pane
    addBox(g, 0.44, 0.018, 0.016, M.tankDark, -0.03, cy + 0.305, cz + 0.18);
    addBox(g, 0.44, 0.018, 0.016, M.tankDark, -0.03, cy + 0.015, cz + 0.18);
    addBox(g, 0.018, 0.30, 0.016, M.tankDark, -0.24, cy + 0.16, cz + 0.18);
    addBox(g, 0.018, 0.30, 0.016, M.tankDark, 0.18, cy + 0.16, cz + 0.18);
    addBox(g, 0.41, 0.27, 0.006, M.glass, -0.03, cy + 0.16, cz + 0.184);

    // --- Front Panel Control Elements (below window) ---
    // 3 Indicator pilot lamps (one crimson alarm, two metallic/amber)
    var lampMat = [M.red, M.copperBright, M.steelBright];
    for (var li = 0; li < 3; li++) {
      var lx = -0.18 + li * 0.08;
      addCyl(g, 0.018, 0.018, 0.014, 10, M.tankDark, lx, cy - 0.10, cz + 0.18, HPI, 0, 0);
      addSphere(g, 0.013, 8, 6, lampMat[li], lx, cy - 0.10, cz + 0.188);
    }
    // Rotary local/remote selector switch
    addCyl(g, 0.022, 0.022, 0.014, 10, M.dark, 0.08, cy - 0.10, cz + 0.18, HPI, 0, 0);
    addBox(g, 0.010, 0.034, 0.022, M.steelBright, 0.08, cy - 0.10, cz + 0.194, 0, 0, 0.5);
    // Crimson mushroom emergency-stop button
    addCyl(g, 0.026, 0.026, 0.016, 10, M.copperBright, 0.17, cy - 0.10, cz + 0.18, HPI, 0, 0);
    addCyl(g, 0.022, 0.016, 0.024, 10, M.red, 0.17, cy - 0.10, cz + 0.196, HPI, 0, 0);

    // Lower front ventilation louver bank (5 angled slats)
    for (var v = 0; v < 5; v++) {
      addBox(g, 0.44, 0.014, 0.018, M.tankDark, -0.03, cy - 0.23 - v * 0.028, cz + 0.18, 0.35, 0, 0);
    }

    // Side ventilation louvers on left & right walls
    for (var sv = 0; sv < 5; sv++) {
      var svy = cy - 0.18 - sv * 0.03;
      addBox(g, 0.014, 0.012, 0.16, M.tankDark, -0.355, svy, cz, 0, 0, -0.35);
      addBox(g, 0.014, 0.012, 0.16, M.tankDark, 0.355, svy, cz, 0, 0, 0.35);
    }

    // --- Bottom Cable Gland Plate & 5 Armored Cable Glands ---
    addBox(g, 0.54, 0.018, 0.18, M.tankDark, cx, cy - 0.425, cz);
    for (var cg = 0; cg < 5; cg++) {
      var cgx = -0.20 + cg * 0.10;
      addCyl(g, 0.018, 0.018, 0.045, 8, M.copperBright, cgx, cy - 0.45, cz);
      addCyl(g, 0.012, 0.012, 0.075, 8, M.dark, cgx, cy - 0.50, cz);
    }

    return g;
  }

  // =========================================================================
  // 13. ASSEMBLE ALL PARTS WITH EXPLODED DISPLACEMENTS
  // =========================================================================
  // Tank: body lowers down, cover lifts up to reveal active core & windings
  parts.push({ id: 'tank', obj: buildTankBody(), ex: [0, -1.15, 0] });
  parts.push({ id: 'tank', obj: buildTankCover(), ex: [0, 1.05, 0] });

  // Core stays central as the visual anchor
  parts.push({ id: 'core', obj: buildCore(), ex: [0, 0.35, 0] });

  // Three-phase coaxial windings pull forward (+Z) and fan slightly apart in X
  parts.push({ id: 'winding', obj: buildWindingPhase(0, -0.62), ex: [-0.28, 0.35, 0.95] });
  parts.push({ id: 'winding', obj: buildWindingPhase(1, 0.00), ex: [0.00, 0.35, 1.00] });
  parts.push({ id: 'winding', obj: buildWindingPhase(2, 0.62), ex: [0.28, 0.35, 0.95] });

  // Translucent insulating oil volume slides cleanly out to +X
  parts.push({ id: 'oil', obj: buildOil(), ex: [1.95, -0.45, 0] });

  // HV & LV bushings lift cleanly above the raised tank cover
  parts.push({ id: 'bushing', obj: buildHVBushings(), ex: [0, 1.65, 0.22] });
  parts.push({ id: 'bushing', obj: buildLVBushings(), ex: [0, 1.55, -0.20] });

  // On-load tap changer slides out to -X
  parts.push({ id: 'oltc', obj: buildOLTC(), ex: [-0.90, 0, 0] });

  // Radiator banks & cooling fans slide back along -Z
  parts.push({ id: 'cooler', obj: buildCooler(), ex: [0, -0.15, -0.95] });

  // Conservator & breather lift up and back
  parts.push({ id: 'conservator', obj: buildConservator(), ex: [0, 1.45, -0.80] });

  // Protection devices (Buchholz relay + PRV above cover; dial thermometers front-right)
  parts.push({ id: 'protection', obj: buildProtectionUpper(), ex: [0.42, 1.35, -0.15] });
  parts.push({ id: 'protection', obj: buildProtectionThermo(), ex: [0.75, 0.15, 0.65] });

  // Local control cabinet pulls forward and slightly down
  parts.push({ id: 'control', obj: buildControl(), ex: [0, -0.55, 1.25] });

  return parts;
};
