window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.pv_wafer = function (THREE) {
  var parts = [];

  // =========================================================================
  // 1. MATERIALS PALETTE
  //    Metallic grays, copper for heater/bus, beige for insulation/liner,
  //    single vermilion accent (used once on wafer cassette marker block)
  // =========================================================================
  var mat = {
    graphiteDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.42, roughness: 0.62, side: THREE.DoubleSide }),
    frameDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.72, roughness: 0.42 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.78, roughness: 0.36 }),
    rollerCoat: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.48, roughness: 0.48 }),
    steelMid: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.80, roughness: 0.30 }),
    polyMatA: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.86, roughness: 0.22, flatShading: true }),
    polyMatB: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.88, roughness: 0.18, flatShading: true }),
    polyMatC: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.90, roughness: 0.16, flatShading: true }),
    siliconBody: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.88, roughness: 0.18 }),
    siliconPolished: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.92, roughness: 0.14 }),
    steelMachined: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.26 }),
    steelBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    quartz: new THREE.MeshStandardMaterial({
      color: 0x9aa3ad, metalness: 0.24, roughness: 0.14,
      transparent: true, opacity: 0.80, side: THREE.DoubleSide
    }),
    meltSilicon: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.94, roughness: 0.10, side: THREE.DoubleSide }),
    copperHeater: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.86, roughness: 0.26, side: THREE.DoubleSide }),
    copperBus: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.22 }),
    insulBeige: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.10, roughness: 0.62, side: THREE.DoubleSide }),
    epoxyBeam: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.14, roughness: 0.48 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.26, roughness: 0.40 })
  };

  // =========================================================================
  // 2. CUSTOM CLOSED WIRE LOOP CURVE (ES6 class extends THREE.Curve)
  // =========================================================================
  class DiamondWireLoopCurve extends THREE.Curve {
    constructor(points) {
      super();
      this.spline = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.25);
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      return this.spline.getPoint(t, target);
    }
  }

  // =========================================================================
  // 3. GEOMETRY & HARDWARE HELPERS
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

  function addCyl(parent, rTop, rBot, h, segs, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.CylinderGeometry(rTop, rBot, h, segs), material, x, y, z, rx, ry, rz);
  }

  function makePolyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      s.lineTo(pts[i][0], pts[i][1]);
    }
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

  function makeChamferRectShape(w, h, ch) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.42, hh * 0.42);
    return makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
  }

  function addChamferBox(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    var g = makeExtrude(makeChamferRectShape(w, h, ch), d, false, 0, 4);
    return addMesh(parent, g, material, x, y, z, rx, ry, rz);
  }

  // Solid annular arc shell oriented vertically around Y (back-half cutaway: aStart..aEnd in [PI..2*PI] => z <= 0)
  function makeArcShellGeom(rIn, rOut, height, aStart, aEnd, segs) {
    var shape = new THREE.Shape();
    var i;
    for (i = 0; i <= segs; i++) {
      var a = aStart + (aEnd - aStart) * (i / segs);
      var px = Math.cos(a) * rOut;
      var py = Math.sin(a) * rOut;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    for (i = segs; i >= 0; i--) {
      var a2 = aStart + (aEnd - aStart) * (i / segs);
      shape.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
    }
    shape.closePath();
    var g = makeExtrude(shape, height, false, 0, 4);
    g.rotateX(Math.PI * 0.5);
    return g;
  }

  function addArcShell(parent, rIn, rOut, h, aStart, aEnd, segs, material, x, y, z) {
    return addMesh(parent, makeArcShellGeom(rIn, rOut, h, aStart, aEnd, segs), material, x, y, z);
  }

  // Full ring (hollow cylinder) oriented around Y
  function addRing(parent, rIn, rOut, h, segs, material, x, y, z) {
    var shape = new THREE.Shape();
    shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    var hole = new THREE.Path();
    hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    var g = makeExtrude(shape, h, false, 0, segs || 16);
    g.rotateX(Math.PI * 0.5);
    return addMesh(parent, g, material, x, y, z);
  }

  // Reusable hex bolt + washer + optional nut oriented along Y
  function addBolt(parent, radius, length, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mB = material || mat.steelBright;
    var headH = radius * 1.3;
    var headR = radius * 1.9;
    var washR = radius * 2.2;
    var washH = radius * 0.35;
    addCyl(g, radius, radius, length, 8, mB, 0, 0, 0);
    addCyl(g, headR, headR, headH, 6, mB, 0, length * 0.5 + headH * 0.5, 0);
    addCyl(g, washR, washR, washH, 8, mat.steelMachined, 0, length * 0.5 - washH * 0.5, 0);
    if (withNut) {
      addCyl(g, washR, washR, washH, 8, mat.steelMachined, 0, -length * 0.5 + washH * 0.5, 0);
      addCyl(g, headR, headR, headH, 6, mB, 0, -length * 0.5 - headH * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  // Add a circular array of bolts around Y axis
  function addBoltCircle(parent, cx, y, cz, ringR, count, aStart, aEnd, boltR, boltL, material) {
    for (var i = 0; i < count; i++) {
      var frac = count === 1 ? 0.5 : i / (count - 1);
      var a = aStart + (aEnd - aStart) * frac;
      var bx = cx + Math.cos(a) * ringR;
      var bz = cz + Math.sin(a) * ringR;
      addBolt(parent, boltR, boltL, false, material || mat.steelBright, bx, y, bz);
    }
  }

  // =========================================================================
  // 4. PROCESS LAYOUT COORDINATES (Left-to-Right Manufacturing Flow)
  //    Assembled footprint: X in [-1.88, +1.86], Y in [-0.96, +1.16], Z in [-0.58, +0.66]
  // =========================================================================
  var POLY_X = -1.68;
  var POLY_Z = 0.46;
  var CZ_X = -1.02;
  var CZ_Z = 0.0;
  var BRICK_X = -0.14;
  var SLICER_X = 0.68;
  var SLICER_Z = 0.0;
  var WAFER_X = 1.60;
  var WAFER_Z = 0.08;

  // Back-half cutaway angle range for annular ExtrudeGeometry (z <= 0)
  var CUT_A0 = Math.PI * 0.96;
  var CUT_A1 = Math.PI * 2.04;

  // =========================================================================
  // 5. PART 1: POLYSILICON FEEDSTOCK (id = 'polysilicon')
  //    Irregular faceted polysilicon chunks piled in a charging feed tray
  // =========================================================================
  function makePolyChunkGeom(baseR, seed) {
    var g = new THREE.IcosahedronGeometry(baseR, 1);
    var pos = g.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var vx = pos.getX(i);
      var vy = pos.getY(i);
      var vz = pos.getZ(i);
      var len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      var nx = vx / len;
      var ny = vy / len;
      var nz = vz / len;
      // Deterministic faceted distortion based on direction so shared vertices stay welded
      var f1 = Math.sin(nx * 4.2 + seed * 1.7) * Math.cos(ny * 3.8 - seed * 0.9);
      var f2 = Math.cos(nz * 5.1 + seed * 2.3) * Math.sin((nx + nz) * 2.9 + seed);
      var scale = 0.84 + 0.24 * f1 + 0.14 * f2;
      // Slight flattening along Y for natural fracture-chunk proportions
      var sx = scale * (0.95 + 0.16 * Math.sin(seed * 3.1));
      var sy = scale * (0.72 + 0.14 * Math.cos(seed * 2.4));
      var sz = scale * (0.94 + 0.16 * Math.cos(seed * 1.9));
      pos.setXYZ(i, vx * sx, vy * sy, vz * sz);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }

  function buildPolysiliconGroup() {
    var g = new THREE.Group();
    var baseY = -0.92;

    // Stainless steel charging pan / feed cradle with ribbed rim & side lift handles
    addCyl(g, 0.20, 0.17, 0.022, 16, mat.steelDark, POLY_X, baseY + 0.011, POLY_Z);
    addRing(g, 0.175, 0.205, 0.056, 16, mat.steelMid, POLY_X, baseY + 0.046, POLY_Z);
    // Beveled outer flange lip
    addRing(g, 0.195, 0.222, 0.012, 16, mat.steelBright, POLY_X, baseY + 0.074, POLY_Z);
    // Beige PTFE clean-room liner disc inside pan bottom
    addCyl(g, 0.172, 0.172, 0.006, 16, mat.insulBeige, POLY_X, baseY + 0.024, POLY_Z);
    // 4 short leveling feet & mounting bolts under pan
    for (var fi = 0; fi < 4; fi++) {
      var fa = (fi + 0.5) * Math.PI * 0.5;
      var fx = POLY_X + Math.cos(fa) * 0.14;
      var fz = POLY_Z + Math.sin(fa) * 0.14;
      addCyl(g, 0.018, 0.022, 0.020, 8, mat.frameDark, fx, baseY - 0.010, fz);
      addBolt(g, 0.005, 0.016, false, mat.steelBright, POLY_X + Math.cos(fa) * 0.208, baseY + 0.080, POLY_Z + Math.sin(fa) * 0.208);
    }
    // Twin side grab handles on the charging tray
    for (var s = -1; s <= 1; s += 2) {
      var hx = POLY_X + s * 0.226;
      addBox(g, 0.018, 0.010, 0.095, mat.steelMachined, hx, baseY + 0.068, POLY_Z);
      addBox(g, 0.024, 0.010, 0.014, mat.steelDark, hx - s * 0.012, baseY + 0.068, POLY_Z - 0.042);
      addBox(g, 0.024, 0.010, 0.014, mat.steelDark, hx - s * 0.012, baseY + 0.068, POLY_Z + 0.042);
    }

    // 15 irregular angular polysilicon chunks stacked in a natural conical mound
    var chunks = [
      // Lower ring (8 larger chunks)
      { dx: -0.085, dy: 0.062, dz: -0.055, r: 0.056, seed: 1.1, m: mat.polyMatA, rx: 0.3, ry: 0.8, rz: 0.2 },
      { dx: 0.015, dy: 0.060, dz: -0.095, r: 0.052, seed: 2.3, m: mat.polyMatB, rx: 0.9, ry: 0.2, rz: 0.5 },
      { dx: 0.095, dy: 0.064, dz: -0.032, r: 0.055, seed: 3.7, m: mat.polyMatC, rx: 0.4, ry: 1.4, rz: 0.1 },
      { dx: 0.075, dy: 0.060, dz: 0.072, r: 0.054, seed: 4.5, m: mat.polyMatA, rx: 1.1, ry: 0.6, rz: 0.7 },
      { dx: -0.020, dy: 0.058, dz: 0.098, r: 0.050, seed: 5.2, m: mat.polyMatB, rx: 0.2, ry: 2.1, rz: 0.4 },
      { dx: -0.102, dy: 0.062, dz: 0.045, r: 0.053, seed: 6.8, m: mat.polyMatC, rx: 0.7, ry: 1.1, rz: 0.9 },
      { dx: 0.002, dy: 0.064, dz: 0.005, r: 0.062, seed: 7.4, m: mat.polyMatB, rx: 0.5, ry: 0.4, rz: 0.3 },
      { dx: -0.045, dy: 0.068, dz: 0.028, r: 0.048, seed: 8.1, m: mat.polyMatA, rx: 1.3, ry: 0.9, rz: 0.2 },
      // Middle tier (5 chunks)
      { dx: -0.052, dy: 0.122, dz: -0.025, r: 0.050, seed: 9.3, m: mat.polyMatC, rx: 0.6, ry: 1.7, rz: 0.4 },
      { dx: 0.048, dy: 0.120, dz: -0.035, r: 0.048, seed: 10.6, m: mat.polyMatA, rx: 0.8, ry: 0.5, rz: 1.1 },
      { dx: 0.042, dy: 0.118, dz: 0.045, r: 0.049, seed: 11.2, m: mat.polyMatB, rx: 0.3, ry: 2.3, rz: 0.6 },
      { dx: -0.038, dy: 0.116, dz: 0.048, r: 0.046, seed: 12.7, m: mat.polyMatA, rx: 1.0, ry: 1.2, rz: 0.3 },
      { dx: 0.005, dy: 0.135, dz: 0.002, r: 0.052, seed: 13.4, m: mat.polyMatC, rx: 0.2, ry: 0.7, rz: 0.8 },
      // Crown pieces (2 sharp chunks at apex)
      { dx: -0.022, dy: 0.184, dz: -0.008, r: 0.042, seed: 14.9, m: mat.polyMatB, rx: 0.9, ry: 1.5, rz: 0.4 },
      { dx: 0.026, dy: 0.188, dz: 0.016, r: 0.040, seed: 15.8, m: mat.polyMatC, rx: 0.4, ry: 0.3, rz: 1.2 }
    ];

    for (var i = 0; i < chunks.length; i++) {
      var c = chunks[i];
      var cg = makePolyChunkGeom(c.r, c.seed);
      addMesh(g, cg, c.m, POLY_X + c.dx, baseY + c.dy, POLY_Z + c.dz, c.rx, c.ry, c.rz);
    }

    parts.push({ id: 'polysilicon', obj: g, ex: [-1.05, -0.08, 0.42] });
  }

  // =========================================================================
  // 6. PART 2: CZ FURNACE HOTZONE (id = 'hotzone')
  //    Half-sectioned insulation barrel, copper-colored picket heater cylinder,
  //    and conical argon flow guide / heat shield
  // =========================================================================
  function buildHotzoneGroups() {
    // --- 6A: Outer Water-Cooled Base, Half-Sectioned Insulation Barrel & Top Flange ---
    var gBarrel = new THREE.Group();

    // Heavy lower base flange (full ring with central crucible-shaft bore)
    addRing(gBarrel, 0.14, 0.565, 0.056, 16, mat.frameDark, CZ_X, -0.922, CZ_Z);
    addRing(gBarrel, 0.22, 0.520, 0.024, 16, mat.steelDark, CZ_X, -0.882, CZ_Z);
    // 12 perimeter anchor bolts on base flange
    addBoltCircle(gBarrel, CZ_X, -0.884, CZ_Z, 0.535, 12, 0, Math.PI * 1.833, 0.009, 0.036, mat.steelBright);
    // 3 gusseted support feet around base
    for (var fi = 0; fi < 3; fi++) {
      var fa = Math.PI * (0.65 + fi * 0.68);
      var fx = CZ_X + Math.cos(fa) * 0.48;
      var fz = CZ_Z + Math.sin(fa) * 0.48;
      addChamferBox(gBarrel, 0.11, 0.044, 0.11, 0.012, mat.frameDark, fx, -0.968, fz, 0, -fa, 0);
      addBox(gBarrel, 0.016, 0.075, 0.09, mat.steelDark, fx, -0.925, fz, 0, -fa, 0);
    }
    // Vacuum exhaust stub port on lower-rear base
    addCyl(gBarrel, 0.046, 0.046, 0.12, 12, mat.steelMid, CZ_X - 0.34, -0.922, CZ_Z - 0.36, 0, 0, Math.PI * 0.5);
    addCyl(gBarrel, 0.068, 0.068, 0.018, 12, mat.steelBright, CZ_X - 0.40, -0.922, CZ_Z - 0.36, 0, 0, Math.PI * 0.5);

    // Outer carbon-composite structural shell (half-sectioned, back half z <= 0)
    addArcShell(gBarrel, 0.492, 0.534, 1.38, CUT_A0, CUT_A1, 16, mat.frameDark, CZ_X, -0.16, CZ_Z);
    // Inner beige graphite-felt thermal insulation barrel (clearly exposed on cutaway face!)
    addArcShell(gBarrel, 0.456, 0.490, 1.34, CUT_A0, CUT_A1, 16, mat.insulBeige, CZ_X, -0.16, CZ_Z);
    // Lower annular floor insulation ring
    addArcShell(gBarrel, 0.24, 0.490, 0.044, CUT_A0, CUT_A1, 16, mat.insulBeige, CZ_X, -0.848, CZ_Z);

    // External circumferential reinforcing ribs on outer barrel
    var ribYs = [-0.66, -0.32, 0.02, 0.36];
    for (var ri = 0; ri < ribYs.length; ri++) {
      addArcShell(gBarrel, 0.534, 0.556, 0.028, CUT_A0, CUT_A1, 16, mat.steelMid, CZ_X, ribYs[ri], CZ_Z);
    }
    // Vertical cutaway edge trim strips & clamping lugs along both cut faces
    var cutAngles = [CUT_A0, CUT_A1];
    for (var ci = 0; ci < cutAngles.length; ci++) {
      var ca = cutAngles[ci];
      var lx = CZ_X + Math.cos(ca) * 0.552;
      var lz = CZ_Z + Math.sin(ca) * 0.552;
      addBox(gBarrel, 0.022, 1.36, 0.026, mat.steelMachined, lx, -0.16, lz, 0, -ca, 0);
      for (var bi = 0; bi < ribYs.length; bi++) {
        addBolt(gBarrel, 0.007, 0.032, false, mat.steelBright, lx, ribYs[bi], lz, Math.PI * 0.5, 0, -ca);
      }
    }

    // Pyrometer / optical sight-port boss on rear-left wall
    var vpA = Math.PI * 1.28;
    var vpx = CZ_X + Math.cos(vpA) * 0.555;
    var vpz = CZ_Z + Math.sin(vpA) * 0.555;
    addCyl(gBarrel, 0.048, 0.048, 0.095, 12, mat.steelMid, vpx, 0.14, vpz, 0, -vpA, Math.PI * 0.5);
    addCyl(gBarrel, 0.068, 0.068, 0.016, 12, mat.steelBright, CZ_X + Math.cos(vpA) * 0.60, 0.14, CZ_Z + Math.sin(vpA) * 0.60, 0, -vpA, Math.PI * 0.5);

    // Top insulation retainer flange (half-sectioned) with clamping bolts
    addArcShell(gBarrel, 0.425, 0.570, 0.046, CUT_A0, CUT_A1, 16, mat.steelDark, CZ_X, 0.553, CZ_Z);
    addArcShell(gBarrel, 0.440, 0.548, 0.018, CUT_A0, CUT_A1, 16, mat.insulBeige, CZ_X, 0.520, CZ_Z);
    addBoltCircle(gBarrel, CZ_X, 0.586, CZ_Z, 0.535, 7, CUT_A0 + 0.12, CUT_A1 - 0.12, 0.008, 0.032, mat.steelBright);

    parts.push({ id: 'hotzone', obj: gBarrel, ex: [-0.88, -0.04, -0.60] });

    // --- 6B: Slotted Picket-Fence Resistive Heater Cylinder (Copper) ---
    var gHeater = new THREE.Group();
    var hRIn = 0.378;
    var hROut = 0.414;
    var hRMid = (hRIn + hROut) * 0.5;
    var hYBot = -0.68;
    var hYTop = 0.30;
    var hH = hYTop - hYBot;

    // Bottom and top serpentine collector arc bands (copper-colored)
    addArcShell(gHeater, hRIn, hROut, 0.072, CUT_A0 + 0.03, CUT_A1 - 0.03, 16, mat.copperHeater, CZ_X, hYBot + 0.036, CZ_Z);
    addArcShell(gHeater, hRIn, hROut, 0.056, CUT_A0 + 0.03, CUT_A1 - 0.03, 16, mat.copperHeater, CZ_X, hYTop - 0.028, CZ_Z);

    // 10 vertical slotted heater pickets with alternating expansion bridges
    var nPickets = 10;
    var pSpan = (CUT_A1 - 0.06) - (CUT_A0 + 0.06);
    var pStep = pSpan / (nPickets - 1);
    for (var pi = 0; pi < nPickets; pi++) {
      var pa = (CUT_A0 + 0.06) + pi * pStep;
      var pHalf = pStep * 0.34;
      addArcShell(gHeater, hRIn, hROut, hH - 0.11, pa - pHalf, pa + pHalf, 3, mat.copperHeater, CZ_X, (hYBot + hYTop) * 0.5, CZ_Z);
      // Mid-height serpentine cross-bridge on alternating pairs
      if (pi < nPickets - 1 && pi % 2 === 0) {
        var midA = pa + pStep * 0.5;
        addArcShell(gHeater, hRIn + 0.004, hROut - 0.004, 0.044, midA - pStep * 0.24, midA + pStep * 0.24, 2, mat.copperBus, CZ_X, hYBot + 0.24, CZ_Z);
      }
      if (pi < nPickets - 1 && pi % 2 === 1) {
        var midA2 = pa + pStep * 0.5;
        addArcShell(gHeater, hRIn + 0.004, hROut - 0.004, 0.044, midA2 - pStep * 0.24, midA2 + pStep * 0.24, 2, mat.copperBus, CZ_X, hYTop - 0.22, CZ_Z);
      }
    }

    // Twin heavy copper heater electrode legs + ceramic base insulators + power bus lugs
    var elecAngles = [Math.PI * 1.22, Math.PI * 1.78];
    for (var ei = 0; ei < elecAngles.length; ei++) {
      var ea = elecAngles[ei];
      var ex = CZ_X + Math.cos(ea) * hRMid;
      var ez = CZ_Z + Math.sin(ea) * hRMid;
      // Heavy copper electrode leg
      addCyl(gHeater, 0.026, 0.026, 0.26, 10, mat.copperBus, ex, hYBot - 0.12, ez);
      // Bolted copper foot collar at heater base
      addChamferBox(gHeater, 0.072, 0.032, 0.062, 0.008, mat.copperBus, ex, hYBot - 0.008, ez, 0, -ea, 0);
      addBolt(gHeater, 0.006, 0.028, false, mat.steelBright, ex, hYBot + 0.012, ez);
      // Beige ceramic feedthrough insulating sleeve
      addCyl(gHeater, 0.042, 0.044, 0.056, 12, mat.insulBeige, ex, -0.84, ez);
      // Lower copper power busbar terminal tab
      addChamferBox(gHeater, 0.088, 0.016, 0.052, 0.006, mat.copperBus, ex, -0.90, ez, 0, -ea, 0);
    }

    parts.push({ id: 'hotzone', obj: gHeater, ex: [-0.62, -0.34, -0.24] });

    // --- 6C: Half-Sectioned Conical Flow Guide / Heat Shield (导流筒) ---
    var gGuide = new THREE.Group();
    // Closed inner+outer conical profile (LatheGeometry with phiStart=0.46*PI, phiLength=1.08*PI => back z <= 0)
    var guidePts = [
      new THREE.Vector2(0.178, 0.18),
      new THREE.Vector2(0.200, 0.18),
      new THREE.Vector2(0.415, 0.58),
      new THREE.Vector2(0.475, 0.58),
      new THREE.Vector2(0.475, 0.618),
      new THREE.Vector2(0.392, 0.618),
      new THREE.Vector2(0.178, 0.215),
      new THREE.Vector2(0.178, 0.18)
    ];
    var guideLathe = new THREE.LatheGeometry(guidePts, 16, Math.PI * 0.46, Math.PI * 1.08);
    addMesh(gGuide, guideLathe, mat.graphiteDark, CZ_X, 0, CZ_Z);

    // Inner reflective molybdenum/steel cone liner (slightly inside flow guide)
    var linerPts = [
      new THREE.Vector2(0.174, 0.19),
      new THREE.Vector2(0.388, 0.608),
      new THREE.Vector2(0.382, 0.608),
      new THREE.Vector2(0.170, 0.19)
    ];
    addMesh(gGuide, new THREE.LatheGeometry(linerPts, 16, Math.PI * 0.46, Math.PI * 1.08), mat.steelBright, CZ_X, 0, CZ_Z);

    // Exposed beige insulation core strips along both cutaway edges of the cone
    for (var gi = -1; gi <= 1; gi += 2) {
      var gAng = gi < 0 ? Math.PI * 0.96 : Math.PI * 2.04;
      var gxMid = CZ_X + Math.cos(gAng) * 0.295;
      var gzMid = CZ_Z + Math.sin(gAng) * 0.295;
      addBox(gGuide, 0.016, 0.44, 0.018, mat.insulBeige, gxMid, 0.39, gzMid, 0, -gAng, gi * 0.50);
    }

    // Upper argon purge gas manifold ring & inlet pipe on top of flow guide
    addArcShell(gGuide, 0.355, 0.445, 0.056, CUT_A0, CUT_A1, 16, mat.steelMid, CZ_X, 0.655, CZ_Z);
    addArcShell(gGuide, 0.380, 0.422, 0.028, CUT_A0, CUT_A1, 16, mat.steelBright, CZ_X, 0.696, CZ_Z);
    addBoltCircle(gGuide, CZ_X, 0.692, CZ_Z, 0.425, 6, CUT_A0 + 0.15, CUT_A1 - 0.15, 0.007, 0.028, mat.steelBright);
    // Argon gas inlet elbow stub on rear of manifold
    addCyl(gGuide, 0.022, 0.022, 0.14, 10, mat.steelMachined, CZ_X, 0.665, CZ_Z - 0.49, Math.PI * 0.5, 0, 0);
    addCyl(gGuide, 0.038, 0.038, 0.014, 10, mat.steelBright, CZ_X, 0.665, CZ_Z - 0.56, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'hotzone', obj: gGuide, ex: [-0.52, 0.72, -0.18] });
  }

  // =========================================================================
  // 7. PART 3: QUARTZ CRUCIBLE & GRAPHITE SUSCEPTOR (id = 'crucible')
  //    Half-sectioned outer graphite susceptor + pedestal shaft, and inner
  //    translucent half-sectioned fused-silica quartz crucible with melt pool
  // =========================================================================
  function buildCrucibleGroups() {
    // --- 7A: Half-Sectioned Graphite Susceptor (石墨托) & Lift Shaft ---
    var gGraph = new THREE.Group();
    var gPts = [
      new THREE.Vector2(0.001, -0.520),
      new THREE.Vector2(0.140, -0.520),
      new THREE.Vector2(0.245, -0.495),
      new THREE.Vector2(0.312, -0.435),
      new THREE.Vector2(0.336, -0.340),
      new THREE.Vector2(0.336, 0.115),
      new THREE.Vector2(0.303, 0.115),
      new THREE.Vector2(0.303, -0.335),
      new THREE.Vector2(0.280, -0.415),
      new THREE.Vector2(0.220, -0.468),
      new THREE.Vector2(0.125, -0.488),
      new THREE.Vector2(0.001, -0.488)
    ];
    addMesh(gGraph, new THREE.LatheGeometry(gPts, 16, Math.PI * 0.5, Math.PI), mat.graphiteDark, CZ_X, 0, CZ_Z);

    // Flat solid cutaway wall caps at x = CZ_X ± 0.32 (z = 0)
    for (var s = -1; s <= 1; s += 2) {
      addBox(gGraph, 0.033, 0.455, 0.008, mat.steelDark, CZ_X + s * 0.3195, -0.112, CZ_Z);
    }
    // External 3-segment susceptor expansion seam ribs & lower locking band
    var seamAs = [Math.PI * 1.18, Math.PI * 1.50, Math.PI * 1.82];
    for (var si = 0; si < seamAs.length; si++) {
      var sa = seamAs[si];
      addBox(gGraph, 0.014, 0.44, 0.016, mat.steelDark, CZ_X + Math.cos(sa) * 0.340, -0.11, CZ_Z + Math.sin(sa) * 0.340, 0, -sa, 0);
    }
    addArcShell(gGraph, 0.336, 0.348, 0.032, Math.PI, Math.PI * 2, 16, mat.steelMid, CZ_X, -0.28, CZ_Z);

    // Bottom graphite support pedestal, keyed drive flange & crucible rotation shaft
    addCyl(gGraph, 0.115, 0.095, 0.052, 14, mat.graphiteDark, CZ_X, -0.546, CZ_Z);
    addCyl(gGraph, 0.056, 0.056, 0.30, 12, mat.steelDark, CZ_X, -0.720, CZ_Z);
    addCyl(gGraph, 0.088, 0.088, 0.024, 12, mat.steelMachined, CZ_X, -0.60, CZ_Z);
    addBoltCircle(gGraph, CZ_X, -0.584, CZ_Z, 0.072, 6, 0, Math.PI * 1.667, 0.006, 0.024, mat.steelBright);
    // Lower shaft drive collar & keyway spline
    addCyl(gGraph, 0.076, 0.076, 0.036, 12, mat.steelMid, CZ_X, -0.84, CZ_Z);

    parts.push({ id: 'crucible', obj: gGraph, ex: [-0.56, -0.34, 0.34] });

    // --- 7B: Half-Sectioned Fused-Silica Quartz Crucible (石英坩埚) & Melt Pool ---
    var gQuartz = new THREE.Group();
    var qPts = [
      new THREE.Vector2(0.001, -0.478),
      new THREE.Vector2(0.118, -0.478),
      new THREE.Vector2(0.212, -0.456),
      new THREE.Vector2(0.272, -0.402),
      new THREE.Vector2(0.295, -0.325),
      new THREE.Vector2(0.295, 0.142),
      new THREE.Vector2(0.304, 0.150),
      new THREE.Vector2(0.268, 0.150),
      new THREE.Vector2(0.268, -0.320),
      new THREE.Vector2(0.248, -0.388),
      new THREE.Vector2(0.195, -0.436),
      new THREE.Vector2(0.108, -0.454),
      new THREE.Vector2(0.001, -0.454)
    ];
    addMesh(gQuartz, new THREE.LatheGeometry(qPts, 16, Math.PI * 0.5, Math.PI), mat.quartz, CZ_X, 0, CZ_Z);

    // Crisp cutaway wall highlight edges on quartz crucible at z = 0
    for (var qs = -1; qs <= 1; qs += 2) {
      addBox(gQuartz, 0.027, 0.468, 0.006, mat.steelBright, CZ_X + qs * 0.2815, -0.090, CZ_Z);
    }

    // Half-sectioned molten silicon pool inside bottom of quartz crucible (y = -0.45 to -0.22)
    var meltShape = new THREE.Shape();
    meltShape.moveTo(-0.264, 0);
    meltShape.absarc(0, 0, 0.264, Math.PI, Math.PI * 2, false);
    meltShape.closePath();
    var meltGeom = makeExtrude(meltShape, 0.16, false, 0, 14);
    meltGeom.rotateX(Math.PI * 0.5);
    addMesh(gQuartz, meltGeom, mat.meltSilicon, CZ_X, -0.305, CZ_Z);
    // Subtle concentric meniscus ripples on top of melt pool (y = -0.222)
    addArcShell(gQuartz, 0.08, 0.095, 0.005, Math.PI, Math.PI * 2, 12, mat.steelBright, CZ_X, -0.222, CZ_Z);
    addArcShell(gQuartz, 0.16, 0.172, 0.005, Math.PI, Math.PI * 2, 12, mat.steelMachined, CZ_X, -0.222, CZ_Z);

    parts.push({ id: 'crucible', obj: gQuartz, ex: [-0.44, 0.18, 0.56] });
  }

  // =========================================================================
  // 8. PART 4: MONOCRYSTALLINE SILICON INGOT & CROPPED BRICK (id = 'ingot')
  //    Pulled cylindrical ingot (seed, neck, shoulder, body, tail cone) +
  //    cropped pseudo-square silicon brick ready for multi-wire slicing
  // =========================================================================
  function buildIngotGroups() {
    // --- 8A: Pulled Cylindrical Silicon Ingot (单晶硅棒) along CZ axis ---
    var gIngot = new THREE.Group();
    var iPts = [
      new THREE.Vector2(0.001, -0.185),
      new THREE.Vector2(0.016, -0.170),
      new THREE.Vector2(0.048, -0.125),
      new THREE.Vector2(0.092, -0.065),
      new THREE.Vector2(0.124, -0.010),
      new THREE.Vector2(0.132, 0.040),
      new THREE.Vector2(0.132, 0.660),
      new THREE.Vector2(0.126, 0.695),
      new THREE.Vector2(0.098, 0.748),
      new THREE.Vector2(0.056, 0.805),
      new THREE.Vector2(0.022, 0.855),
      new THREE.Vector2(0.014, 0.875),
      new THREE.Vector2(0.014, 0.960),
      new THREE.Vector2(0.001, 0.960)
    ];
    addMesh(gIngot, new THREE.LatheGeometry(iPts, 16), mat.siliconBody, CZ_X, 0, CZ_Z);

    // 4 faint <100> crystal habit ridges along the cylindrical ingot body
    for (var hi = 0; hi < 4; hi++) {
      var ha = hi * Math.PI * 0.5 + Math.PI * 0.25;
      addBox(gIngot, 0.006, 0.60, 0.008, mat.siliconPolished, CZ_X + Math.cos(ha) * 0.132, 0.35, CZ_Z + Math.sin(ha) * 0.132, 0, -ha, 0);
    }
    // Subtle circumferential growth-ring bands on ingot body
    var ringYs = [0.14, 0.28, 0.42, 0.56];
    for (var ri = 0; ri < ringYs.length; ri++) {
      addMesh(gIngot, new THREE.TorusGeometry(0.1325, 0.0025, 6, 16), mat.steelBright, CZ_X, ringYs[ri], CZ_Z, Math.PI * 0.5, 0, 0);
    }

    // Precision graphite/steel seed chuck, locking pin & pull cable coupling (y = 0.95..1.16)
    addCyl(gIngot, 0.032, 0.026, 0.095, 12, mat.steelDark, CZ_X, 1.005, CZ_Z);
    addCyl(gIngot, 0.042, 0.042, 0.024, 12, mat.steelMachined, CZ_X, 1.055, CZ_Z);
    // Cross locking pin through seed chuck
    addCyl(gIngot, 0.007, 0.007, 0.082, 8, mat.steelBright, CZ_X, 1.005, CZ_Z, 0, 0, Math.PI * 0.5);
    // Upper pull-head swivel & tungsten/steel pull wire stub
    addCyl(gIngot, 0.020, 0.028, 0.046, 10, mat.steelMid, CZ_X, 1.088, CZ_Z);
    addCyl(gIngot, 0.006, 0.006, 0.068, 8, mat.steelBright, CZ_X, 1.135, CZ_Z);

    parts.push({ id: 'ingot', obj: gIngot, ex: [-0.28, 0.90, 0.22] });

    // --- 8B: Cropped Pseudo-Square Silicon Brick (截出方棒) on Transfer Cradle ---
    var gBrick = new THREE.Group();
    var brickH = 0.56;
    var brickW = 0.205;
    var brickCh = 0.032;

    // Pseudo-square silicon brick oriented vertically (extruded chamfered square)
    var bGeom = makeExtrude(makeChamferRectShape(brickW, brickW, brickCh), brickH, true, 0.003, 4);
    bGeom.rotateX(Math.PI * 0.5);
    addMesh(gBrick, bGeom, mat.siliconPolished, BRICK_X, -0.18, 0);

    // Subtle horizontal crop/inspection scribe lines on brick faces
    for (var bi = -1; bi <= 1; bi++) {
      addBox(gBrick, brickW + 0.002, 0.003, brickW - 0.056, mat.steelDark, BRICK_X, -0.18 + bi * 0.16, 0);
    }

    // Detached cropped crown-cut slab floating neatly just above the square brick (shows cropping!)
    var capGeom = makeExtrude(makeChamferRectShape(brickW - 0.004, brickW - 0.004, brickCh), 0.026, true, 0.002, 4);
    capGeom.rotateX(Math.PI * 0.5);
    addMesh(gBrick, capGeom, mat.siliconBody, BRICK_X, 0.135, 0);

    // Compact transfer V-cradle / inspection pedestal under the square brick (y = -0.52..-0.46)
    addChamferBox(gBrick, 0.24, 0.032, 0.24, 0.014, mat.frameDark, BRICK_X, -0.486, 0);
    // Beige anti-scratch silicone support pads on cradle
    addBox(gBrick, 0.19, 0.010, 0.042, mat.insulBeige, BRICK_X, -0.465, -0.068);
    addBox(gBrick, 0.19, 0.010, 0.042, mat.insulBeige, BRICK_X, -0.465, 0.068);
    // 4 corner alignment guide pins on cradle
    for (var cx = -1; cx <= 1; cx += 2) {
      for (var cz = -1; cz <= 1; cz += 2) {
        addCyl(gBrick, 0.008, 0.008, 0.044, 8, mat.steelBright, BRICK_X + cx * 0.108, -0.452, cz * 0.108);
      }
    }

    parts.push({ id: 'ingot', obj: gBrick, ex: [0.02, 0.52, 0.48] });
  }

  // =========================================================================
  // 9. PART 5: MULTI-WIRE SLICER (id = 'slicer')
  //    Gantry frame, coolant bed, twin grooved guide rollers, tension rollers,
  //    and vertical feed worktable clamping the pseudo-square silicon brick
  // =========================================================================
  function makeGroovedRollerGeom(radius, length, grooveCount) {
    var pts = [];
    var halfL = length * 0.5;
    pts.push(new THREE.Vector2(0.001, -halfL));
    pts.push(new THREE.Vector2(radius, -halfL));
    var span = length - 0.08;
    var step = span / (grooveCount - 1);
    var gHalf = 0.0055;
    for (var i = 0; i < grooveCount; i++) {
      var gy = -span * 0.5 + i * step;
      pts.push(new THREE.Vector2(radius, gy - gHalf));
      pts.push(new THREE.Vector2(radius - 0.010, gy));
      pts.push(new THREE.Vector2(radius, gy + gHalf));
    }
    pts.push(new THREE.Vector2(radius, halfL));
    pts.push(new THREE.Vector2(0.001, halfL));
    return new THREE.LatheGeometry(pts, 16);
  }

  function buildSlicerGroups() {
    // --- 9A: Heavy Gantry Frame, Base Bed, Linear Guide Rails & Feed Actuator ---
    var gFrame = new THREE.Group();

    // Machine base bed plate with coolant sump recess
    addChamferBox(gFrame, 0.96, 0.11, 1.02, 0.022, mat.frameDark, SLICER_X, -0.865, SLICER_Z);
    // Machined upper table deck & side splash rails
    addBox(gFrame, 0.92, 0.022, 0.98, mat.steelDark, SLICER_X, -0.799, SLICER_Z);
    addBox(gFrame, 0.92, 0.036, 0.024, mat.steelMid, SLICER_X, -0.775, SLICER_Z - 0.478);
    addBox(gFrame, 0.92, 0.036, 0.024, mat.steelMid, SLICER_X, -0.775, SLICER_Z + 0.478);
    // 4 heavy leveling feet with anchor bolts
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        var px = SLICER_X + fx * 0.40;
        var pz = SLICER_Z + fz * 0.42;
        addCyl(gFrame, 0.036, 0.044, 0.032, 10, mat.steelDark, px, -0.936, pz);
        addBolt(gFrame, 0.008, 0.032, false, mat.steelBright, px, -0.800, pz);
      }
    }
    // Coolant drain manifold pipe on lower-front bed
    addCyl(gFrame, 0.022, 0.022, 0.12, 10, mat.steelMachined, SLICER_X + 0.49, -0.865, SLICER_Z - 0.24, 0, 0, Math.PI * 0.5);
    addCyl(gFrame, 0.036, 0.036, 0.014, 10, mat.steelBright, SLICER_X + 0.55, -0.865, SLICER_Z - 0.24, 0, 0, Math.PI * 0.5);

    // Twin vertical gantry side columns at z = ±0.43
    for (var sz = -1; sz <= 1; sz += 2) {
      var cz = SLICER_Z + sz * 0.43;
      // Main box column
      addChamferBox(gFrame, 0.14, 1.32, 0.11, 0.014, mat.frameDark, SLICER_X, -0.13, cz);
      // Welded triangular side gussets at column base
      addBox(gFrame, 0.22, 0.18, 0.024, mat.steelDark, SLICER_X, -0.70, cz - sz * 0.055);
      // Machined linear guideway rail (LM guide) on inner face of column
      addBox(gFrame, 0.042, 1.06, 0.024, mat.steelBright, SLICER_X, -0.02, cz - sz * 0.062);
      // Side stiffener ribs along column
      var colYs = [-0.52, -0.20, 0.12, 0.42];
      for (var ci = 0; ci < colYs.length; ci++) {
        addBox(gFrame, 0.155, 0.018, 0.122, mat.steelMid, SLICER_X, colYs[ci], cz);
      }
    }

    // Upper gantry bridge crossbeam (y = 0.52) with stiffening web & bolts
    addChamferBox(gFrame, 0.20, 0.11, 0.98, 0.016, mat.steelDark, SLICER_X, 0.52, SLICER_Z);
    addBox(gFrame, 0.22, 0.022, 0.94, mat.steelMachined, SLICER_X, 0.578, SLICER_Z);
    for (var bz = -1; bz <= 1; bz += 2) {
      addBolt(gFrame, 0.009, 0.036, false, mat.steelBright, SLICER_X - 0.06, 0.592, SLICER_Z + bz * 0.43);
      addBolt(gFrame, 0.009, 0.036, false, mat.steelBright, SLICER_X + 0.06, 0.592, SLICER_Z + bz * 0.43);
    }

    // Top vertical feed ball-screw housing & servo motor with copper stator ring
    addCyl(gFrame, 0.062, 0.068, 0.044, 12, mat.steelMid, SLICER_X, 0.608, SLICER_Z);
    addCyl(gFrame, 0.052, 0.052, 0.15, 12, mat.frameDark, SLICER_X, 0.705, SLICER_Z);
    addCyl(gFrame, 0.056, 0.056, 0.026, 12, mat.copperBus, SLICER_X, 0.705, SLICER_Z);
    addCyl(gFrame, 0.042, 0.042, 0.032, 12, mat.steelBright, SLICER_X, 0.796, SLICER_Z);
    // Vertical precision ball-screw rod descending to worktable
    addCyl(gFrame, 0.016, 0.016, 0.34, 10, mat.steelBright, SLICER_X, 0.38, SLICER_Z);

    // Lower pillow-block bearing pedestals (at x = SLICER_X ± 0.34) for guide rollers
    for (var sx = -1; sx <= 1; sx += 2) {
      var bx = SLICER_X + sx * 0.34;
      addBox(gFrame, 0.072, 0.44, 0.78, mat.steelDark, bx, -0.57, SLICER_Z);
      addBox(gFrame, 0.088, 0.024, 0.80, mat.steelMid, bx, -0.78, SLICER_Z);
      // 4 bolted bearing cap bosses per pedestal (2 upper main rollers + 2 lower tension rollers)
      for (var rz = -1; rz <= 1; rz += 2) {
        addCyl(gFrame, 0.062, 0.062, 0.082, 12, mat.steelMid, bx, -0.32, SLICER_Z + rz * 0.26, 0, 0, Math.PI * 0.5);
        addBolt(gFrame, 0.007, 0.026, false, mat.steelBright, bx, -0.252, SLICER_Z + rz * 0.26 - 0.036);
        addBolt(gFrame, 0.007, 0.026, false, mat.steelBright, bx, -0.252, SLICER_Z + rz * 0.26 + 0.036);
        addCyl(gFrame, 0.042, 0.042, 0.080, 10, mat.steelMid, bx, -0.62, SLICER_Z + rz * 0.18, 0, 0, Math.PI * 0.5);
      }
    }

    // Twin stainless coolant/slurry spray bars with jet nozzles aimed at cutting zone
    for (var nz = -1; nz <= 1; nz += 2) {
      addCyl(gFrame, 0.011, 0.011, 0.56, 8, mat.steelBright, SLICER_X, -0.175, SLICER_Z + nz * 0.145, 0, 0, Math.PI * 0.5);
      for (var ni = 0; ni < 6; ni++) {
        var nx = SLICER_X - 0.20 + ni * 0.08;
        addCyl(gFrame, 0.004, 0.006, 0.026, 6, mat.steelMachined, nx, -0.184, SLICER_Z + nz * 0.132, nz * 0.65, 0, 0);
      }
    }

    parts.push({ id: 'slicer', obj: gFrame, ex: [0.38, -0.36, -0.32] });

    // --- 9B: Twin Main Grooved Guide Rollers (导轮) & Lower Tension Rollers ---
    var gRollers = new THREE.Group();
    var mainRollerGeom = makeGroovedRollerGeom(0.118, 0.56, 10);
    mainRollerGeom.rotateZ(Math.PI * 0.5);

    for (var rz2 = -1; rz2 <= 1; rz2 += 2) {
      var mz = SLICER_Z + rz2 * 0.26;
      // Main grooved wire-guide roller
      addMesh(gRollers, mainRollerGeom, mat.rollerCoat, SLICER_X, -0.32, mz);
      // End steel retaining flanges & drive shaft journals
      for (var ex2 = -1; ex2 <= 1; ex2 += 2) {
        addCyl(gRollers, 0.124, 0.124, 0.016, 16, mat.steelMachined, SLICER_X + ex2 * 0.286, -0.32, mz, 0, 0, Math.PI * 0.5);
        addCyl(gRollers, 0.032, 0.032, 0.12, 10, mat.steelBright, SLICER_X + ex2 * 0.34, -0.32, mz, 0, 0, Math.PI * 0.5);
      }
      // Rear timing drive pulley on -X shaft end
      addCyl(gRollers, 0.068, 0.068, 0.032, 14, mat.steelDark, SLICER_X - 0.415, -0.32, mz, 0, 0, Math.PI * 0.5);
      addCyl(gRollers, 0.074, 0.074, 0.006, 14, mat.steelBright, SLICER_X - 0.432, -0.32, mz, 0, 0, Math.PI * 0.5);

      // Lower tension / return guide roller
      var tz = SLICER_Z + rz2 * 0.18;
      addCyl(gRollers, 0.058, 0.058, 0.56, 14, mat.steelMachined, SLICER_X, -0.62, tz, 0, 0, Math.PI * 0.5);
      addCyl(gRollers, 0.022, 0.022, 0.74, 10, mat.steelBright, SLICER_X, -0.62, tz, 0, 0, Math.PI * 0.5);
      // End retaining collars on tension roller
      addCyl(gRollers, 0.068, 0.068, 0.012, 14, mat.steelDark, SLICER_X - 0.284, -0.62, tz, 0, 0, Math.PI * 0.5);
      addCyl(gRollers, 0.068, 0.068, 0.012, 14, mat.steelDark, SLICER_X + 0.284, -0.62, tz, 0, 0, Math.PI * 0.5);
    }

    parts.push({ id: 'slicer', obj: gRollers, ex: [0.38, -0.06, 0.26] });

    // --- 9C: Vertical Feed Worktable & Clamped Silicon Brick (工作台夹着方棒) ---
    var gTable = new THREE.Group();

    // Linear guide carriage beam spanning between twin columns (y = 0.21)
    addChamferBox(gTable, 0.16, 0.072, 0.76, 0.012, mat.steelMid, SLICER_X, 0.21, SLICER_Z);
    // Sliding LM guide blocks hugging the inner rail faces
    for (var gz = -1; gz <= 1; gz += 2) {
      addBox(gTable, 0.12, 0.11, 0.048, mat.frameDark, SLICER_X, 0.21, SLICER_Z + gz * 0.355);
      addBolt(gTable, 0.006, 0.024, false, mat.steelBright, SLICER_X - 0.036, 0.25, SLICER_Z + gz * 0.355);
      addBolt(gTable, 0.006, 0.024, false, mat.steelBright, SLICER_X + 0.036, 0.25, SLICER_Z + gz * 0.355);
    }
    // Ball-screw nut collar on top of carriage
    addCyl(gTable, 0.036, 0.036, 0.042, 10, mat.steelBright, SLICER_X, 0.265, SLICER_Z);

    // Crystal-holder clamping plate & quick-release dovetail jaws (y = 0.135)
    addChamferBox(gTable, 0.54, 0.046, 0.24, 0.010, mat.steelDark, SLICER_X, 0.145, SLICER_Z);
    // Side clamping jaw rails + 6 hex clamp bolts gripping the mounting beam
    for (var jz = -1; jz <= 1; jz += 2) {
      addBox(gTable, 0.52, 0.048, 0.028, mat.steelMachined, SLICER_X, 0.108, SLICER_Z + jz * 0.098);
      for (var ji = -1; ji <= 1; ji++) {
        addBolt(gTable, 0.007, 0.034, false, mat.steelBright, SLICER_X + ji * 0.18, 0.108, SLICER_Z + jz * 0.118, Math.PI * 0.5, 0, 0);
      }
    }

    // Beige sacrificial resin / glass-epoxy crystal mounting beam (粘结晶托)
    addBox(gTable, 0.49, 0.044, 0.165, mat.epoxyBeam, SLICER_X, 0.072, SLICER_Z);

    // Clamped pseudo-square monocrystalline silicon brick positioned right above wire web!
    // Brick spans y in [-0.155, +0.050], cleanly clearing top wire plane at y = -0.194
    var clampedBrickGeom = makeExtrude(makeChamferRectShape(0.205, 0.205, 0.032), 0.47, true, 0.002, 4);
    clampedBrickGeom.rotateY(Math.PI * 0.5);
    addMesh(gTable, clampedBrickGeom, mat.siliconBody, SLICER_X, -0.052, SLICER_Z);

    // Subtle partial slicing kerf lines along bottom of brick aligned with the 10 diamond wires
    for (var ki = 0; ki < 10; ki++) {
      var kx = SLICER_X - 0.216 + ki * 0.048;
      addBox(gTable, 0.0035, 0.038, 0.152, mat.frameDark, kx, -0.138, SLICER_Z);
    }

    parts.push({ id: 'slicer', obj: gTable, ex: [0.38, 0.74, 0.12] });
  }

  // =========================================================================
  // 10. PART 6: DIAMOND WIRE WEB & SUPPLY SPOOL (id = 'wire')
  //     10 parallel diamond wire loops wrapped around the guide rollers +
  //     side wire supply spool with copper electromagnetic tension brake
  // =========================================================================
  function buildWireGroup() {
    var g = new THREE.Group();

    // Build ONE shared closed TubeGeometry loop in YZ plane around the 4 rollers:
    // Main rollers at z = ±0.26, y = -0.32, rWire = 0.123
    // Lower tension rollers at z = ±0.18, y = -0.62, rWire = 0.063
    var loopPts = [
      new THREE.Vector3(0, -0.197, -0.255),
      new THREE.Vector3(0, -0.197, 0.000),
      new THREE.Vector3(0, -0.197, 0.255),
      new THREE.Vector3(0, -0.236, 0.352),
      new THREE.Vector3(0, -0.322, 0.383),
      new THREE.Vector3(0, -0.412, 0.342),
      new THREE.Vector3(0, -0.580, 0.244),
      new THREE.Vector3(0, -0.662, 0.228),
      new THREE.Vector3(0, -0.683, 0.175),
      new THREE.Vector3(0, -0.683, 0.000),
      new THREE.Vector3(0, -0.683, -0.175),
      new THREE.Vector3(0, -0.662, -0.228),
      new THREE.Vector3(0, -0.580, -0.244),
      new THREE.Vector3(0, -0.412, -0.342),
      new THREE.Vector3(0, -0.322, -0.383),
      new THREE.Vector3(0, -0.236, -0.352)
    ];
    var wireCurve = new DiamondWireLoopCurve(loopPts);
    var wireLoopGeom = new THREE.TubeGeometry(wireCurve, 32, 0.0042, 6, true);

    // 10 parallel diamond wire strands matching the 10 roller grooves
    var nWires = 10;
    for (var i = 0; i < nWires; i++) {
      var wx = SLICER_X - 0.216 + i * 0.048;
      var wMat = (i % 2 === 0) ? mat.steelBright : mat.steelMachined;
      addMesh(g, wireLoopGeom, wMat, wx, 0, SLICER_Z);
    }

    // Side diamond-wire supply spool (放线轮) & tension guide pulley on +X/+Z flank
    var spX = SLICER_X + 0.44;
    var spY = -0.56;
    var spZ = SLICER_Z + 0.36;
    // Spool flanges & wound wire drum
    addCyl(g, 0.098, 0.098, 0.010, 14, mat.steelMid, spX - 0.046, spY, spZ, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.098, 0.098, 0.010, 14, mat.steelMid, spX + 0.046, spY, spZ, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.078, 0.078, 0.082, 14, mat.steelBright, spX, spY, spZ, 0, 0, Math.PI * 0.5);
    // Subtle groove rings on wound wire drum
    for (var wr = -2; wr <= 2; wr++) {
      addMesh(g, new THREE.TorusGeometry(0.079, 0.0022, 6, 14), mat.steelDark, spX + wr * 0.014, spY, spZ, 0, Math.PI * 0.5, 0);
    }
    // Spool axle & copper electromagnetic tension brake coil
    addCyl(g, 0.022, 0.022, 0.145, 10, mat.steelDark, spX, spY, spZ, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.048, 0.048, 0.036, 12, mat.copperBus, spX + 0.072, spY, spZ, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.054, 0.054, 0.008, 12, mat.frameDark, spX + 0.092, spY, spZ, 0, 0, Math.PI * 0.5);

    // Small ceramic/steel guide sheave & lead-in wire connecting spool to outer wire loop
    var shX = SLICER_X + 0.34;
    var shY = -0.45;
    var shZ = SLICER_Z + 0.34;
    addCyl(g, 0.026, 0.026, 0.016, 12, mat.insulBeige, shX, shY, shZ, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.010, 0.010, 0.026, 8, mat.steelBright, shX, shY, shZ, Math.PI * 0.5, 0, 0);

    var feedCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(spX - 0.02, spY + 0.072, spZ),
      new THREE.Vector3(shX, shY + 0.024, shZ),
      new THREE.Vector3(SLICER_X + 0.216, -0.322, SLICER_Z + 0.383)
    ]);
    addMesh(g, new THREE.TubeGeometry(feedCurve, 14, 0.0040, 6, false), mat.steelBright, 0, 0, 0);

    parts.push({ id: 'wire', obj: g, ex: [0.42, 0.22, 0.78] });
  }

  // =========================================================================
  // 11. PART 7: SLICED SILICON WAFERS & CASSETTE (id = 'wafer')
  //     Chamfered square thin silicon wafers stacked in a slotted cassette
  //     with the single vermilion marker block, plus 3 fanned showcase wafers
  // =========================================================================
  function buildWaferGroups() {
    // Shared chamfered-square thin PV silicon wafer geometry (0.25 x 0.25, ch = 0.036, thick = 0.006)
    var waferGeom = makeExtrude(makeChamferRectShape(0.25, 0.25, 0.036), 0.006, true, 0.0008, 4);
    waferGeom.rotateY(Math.PI * 0.5);

    // --- 11A: Open Wafer Cassette (硅片花篮) & 12 Stacked Wafers ---
    var gCassette = new THREE.Group();
    var cY = -0.50;
    var cW = 0.44;
    var cH = 0.31;
    var cD = 0.30;

    // Low machined output stage pedestal under cassette (y = -0.88..-0.67)
    addChamferBox(gCassette, 0.48, 0.044, 0.36, 0.014, mat.frameDark, WAFER_X, -0.858, WAFER_Z);
    for (var px = -1; px <= 1; px += 2) {
      addBox(gCassette, 0.044, 0.14, 0.28, mat.steelDark, WAFER_X + px * 0.19, -0.766, WAFER_Z);
      addBolt(gCassette, 0.007, 0.024, false, mat.steelBright, WAFER_X + px * 0.19, -0.832, WAFER_Z + 0.145);
      addBolt(gCassette, 0.007, 0.024, false, mat.steelBright, WAFER_X + px * 0.19, -0.832, WAFER_Z - 0.145);
    }
    addChamferBox(gCassette, 0.46, 0.022, 0.32, 0.010, mat.steelMid, WAFER_X, -0.686, WAFER_Z);

    // Cassette end-plates (left & right walls at x = WAFER_X ± 0.215) with cut-out lightening windows
    for (var sx = -1; sx <= 1; sx += 2) {
      var ex = WAFER_X + sx * (cW * 0.5);
      // Perimeter frame of end wall
      addBox(gCassette, 0.016, cH, 0.032, mat.steelDark, ex, cY, WAFER_Z - cD * 0.5 + 0.016);
      addBox(gCassette, 0.016, cH, 0.032, mat.steelDark, ex, cY, WAFER_Z + cD * 0.5 - 0.016);
      addBox(gCassette, 0.016, 0.032, cD, mat.steelDark, ex, cY + cH * 0.5 - 0.016, WAFER_Z);
      addBox(gCassette, 0.016, 0.032, cD, mat.steelDark, ex, cY - cH * 0.5 + 0.016, WAFER_Z);
      // Ergonomic carry handle bar on outer end wall
      addCyl(gCassette, 0.009, 0.009, 0.16, 8, mat.steelBright, ex + sx * 0.030, cY + 0.06, WAFER_Z, Math.PI * 0.5, 0, 0);
      addBox(gCassette, 0.028, 0.016, 0.016, mat.steelMid, ex + sx * 0.016, cY + 0.06, WAFER_Z - 0.072);
      addBox(gCassette, 0.028, 0.016, 0.016, mat.steelMid, ex + sx * 0.016, cY + 0.06, WAFER_Z + 0.072);
    }

    // 4 longitudinal tie-bars & front/back slotted wafer-guide comb rails
    for (var rz = -1; rz <= 1; rz += 2) {
      var barZ = WAFER_Z + rz * (cD * 0.5 - 0.016);
      // Lower & upper structural rails
      addBox(gCassette, cW, 0.022, 0.024, mat.steelMid, WAFER_X, cY - cH * 0.5 + 0.016, barZ);
      addBox(gCassette, cW, 0.018, 0.022, mat.steelMid, WAFER_X, cY + cH * 0.5 - 0.018, barZ);
      // Beige PTFE anti-scratch bottom support runner inside cassette
      addBox(gCassette, cW - 0.02, 0.014, 0.020, mat.insulBeige, WAFER_X, cY - 0.128, WAFER_Z + rz * 0.078);
      // Slotted comb rail with 13 teeth separating the 12 wafers
      addBox(gCassette, cW - 0.02, 0.028, 0.014, mat.steelDark, WAFER_X, cY - 0.02, WAFER_Z + rz * 0.132);
      for (var ti = 0; ti < 13; ti++) {
        var tx = WAFER_X - 0.186 + ti * 0.031;
        addBox(gCassette, 0.008, 0.036, 0.022, mat.steelMachined, tx, cY - 0.02, WAFER_Z + rz * 0.124);
      }
    }

    // SINGLE VERMILION ACCENT IN THE ENTIRE MODEL: Batch ID marker block on front-top cassette rail
    addChamferBox(gCassette, 0.064, 0.034, 0.018, 0.005, mat.vermilion, WAFER_X + 0.135, cY + cH * 0.5 - 0.018, WAFER_Z + cD * 0.5 + 0.004);
    addBolt(gCassette, 0.004, 0.014, false, mat.steelBright, WAFER_X + 0.114, cY + cH * 0.5 - 0.018, WAFER_Z + cD * 0.5 + 0.010, Math.PI * 0.5, 0, 0);
    addBolt(gCassette, 0.004, 0.014, false, mat.steelBright, WAFER_X + 0.156, cY + cH * 0.5 - 0.018, WAFER_Z + cD * 0.5 + 0.010, Math.PI * 0.5, 0, 0);

    // 12 thin chamfered square silicon wafers neatly seated in the cassette slots
    for (var wi = 0; wi < 12; wi++) {
      var wx = WAFER_X - 0.1705 + wi * 0.031;
      var wMat = (wi % 2 === 0) ? mat.siliconPolished : mat.siliconBody;
      addMesh(gCassette, waferGeom, wMat, wx, cY + 0.004, WAFER_Z);
    }

    parts.push({ id: 'wafer', obj: gCassette, ex: [0.96, -0.10, 0.16] });

    // --- 11B: 3 Extracted / Showcased Chamfered Square Silicon Wafers ---
    var gFan = new THREE.Group();
    var fanSpecs = [
      { dx: -0.085, dy: 0.02, dz: -0.025, ry: -0.18, m: mat.siliconBody },
      { dx: 0.000, dy: 0.05, dz: 0.000, ry: -0.12, m: mat.siliconPolished },
      { dx: 0.085, dy: 0.08, dz: 0.025, ry: -0.06, m: mat.siliconBody }
    ];
    for (var fi = 0; fi < fanSpecs.length; fi++) {
      var fs = fanSpecs[fi];
      addMesh(gFan, waferGeom, fs.m, WAFER_X + fs.dx, -0.08 + fs.dy, WAFER_Z + fs.dz, 0, fs.ry, 0);
    }

    parts.push({ id: 'wafer', obj: gFan, ex: [1.14, 0.54, 0.44] });
  }

  // =========================================================================
  // 12. ASSEMBLE ALL 7 PROCESS STAGES
  // =========================================================================
  buildPolysiliconGroup();
  buildHotzoneGroups();
  buildCrucibleGroups();
  buildIngotGroups();
  buildSlicerGroups();
  buildWireGroup();
  buildWaferGroups();

  return parts;
};
