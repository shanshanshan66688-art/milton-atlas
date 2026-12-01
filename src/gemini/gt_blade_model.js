window.GEMINI_MODELS = window.GEMINI_MODELS || {};

window.GEMINI_MODELS.gt_blade = function (THREE) {
  var parts = [];

  var BX = -0.55;
  var BZ = 0.0;
  var CX = 0.98;
  var CZ = 0.0;
  var Y_ROOT_BOT = -1.75;
  var Y_ROOT_TOP = -0.95;
  var Y_PLAT_TOP = -0.52;
  var Y_TIP_BASE = 1.52;
  var SPAN = Y_TIP_BASE - Y_PLAT_TOP;

  // Shared materials calibrated for off-white paper backdrop
  var M = {
    alloy: new THREE.MeshStandardMaterial({
      color: 0x7b838c, metalness: 0.78, roughness: 0.34
    }),
    alloyDark: new THREE.MeshStandardMaterial({
      color: 0x484f57, metalness: 0.74, roughness: 0.44
    }),
    alloyMid: new THREE.MeshStandardMaterial({
      color: 0x626a73, metalness: 0.76, roughness: 0.38
    }),
    alloyBright: new THREE.MeshStandardMaterial({
      color: 0xa9b1ba, metalness: 0.84, roughness: 0.22
    }),
    alloyCut: new THREE.MeshStandardMaterial({
      color: 0x9ea7b0, metalness: 0.86, roughness: 0.20, side: THREE.DoubleSide
    }),
    alloyInner: new THREE.MeshStandardMaterial({
      color: 0x585f67, metalness: 0.70, roughness: 0.48, side: THREE.DoubleSide
    }),
    bond: new THREE.MeshStandardMaterial({
      color: 0x9c8f78, metalness: 0.68, roughness: 0.36, side: THREE.DoubleSide
    }),
    bondEdge: new THREE.MeshStandardMaterial({
      color: 0xb5a68c, metalness: 0.74, roughness: 0.28, side: THREE.DoubleSide
    }),
    tbc: new THREE.MeshStandardMaterial({
      color: 0xc5bdb0, metalness: 0.08, roughness: 0.72, side: THREE.DoubleSide
    }),
    tbcUnder: new THREE.MeshStandardMaterial({
      color: 0x8b8274, metalness: 0.10, roughness: 0.80, side: THREE.DoubleSide
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xb86a38, metalness: 0.80, roughness: 0.30
    }),
    copperDark: new THREE.MeshStandardMaterial({
      color: 0x8a4b26, metalness: 0.76, roughness: 0.40
    }),
    copperBright: new THREE.MeshStandardMaterial({
      color: 0xd1824e, metalness: 0.84, roughness: 0.24
    }),
    vermilion: new THREE.MeshStandardMaterial({
      color: 0xc43b2b, metalness: 0.28, roughness: 0.42
    }),
    core: new THREE.MeshStandardMaterial({
      color: 0xb5aa97, metalness: 0.06, roughness: 0.82
    }),
    coreDark: new THREE.MeshStandardMaterial({
      color: 0x8c8170, metalness: 0.08, roughness: 0.86
    }),
    chaplet: new THREE.MeshStandardMaterial({
      color: 0x676f78, metalness: 0.72, roughness: 0.30
    })
  };

  // Parametric 3D twisted & cambered HPT airfoil geometry
  function chordAt(t) {
    return 1.24 * (1.0 - 0.10 * t);
  }

  function twistAt(t) {
    return -0.22 + 0.44 * t;
  }

  function camberAt(s, t) {
    var sc = Math.max(0.0, Math.min(1.0, s));
    return (0.23 - 0.045 * t) * Math.sin(Math.PI * Math.pow(sc, 0.86));
  }

  function halfThickAt(s, t) {
    var sc = Math.max(0.0, Math.min(1.0, s));
    var h = (0.168 - 0.028 * t) * (
      1.38 * Math.sqrt(sc + 0.0022) - 0.58 * sc - 0.67 * sc * sc + 0.05 * sc * sc * sc
    );
    return Math.max(0.022, h);
  }

  function airfoilLocal(s, t, side) {
    var c = chordAt(t);
    var lx = (s - 0.44) * c;
    var cam = camberAt(s, t) * c;
    var ht = halfThickAt(s, t) * c;
    var lz = cam + side * ht;
    return { x: lx, z: lz, cam: cam, ht: ht, c: c };
  }

  function rotateY2D(lx, lz, ang) {
    var ca = Math.cos(ang);
    var sa = Math.sin(ang);
    return { x: lx * ca + lz * sa, z: -lx * sa + lz * ca };
  }

  function airfoilMid(s, t, cx, cz) {
    var ox = cx === undefined ? BX : cx;
    var oz = cz === undefined ? BZ : cz;
    var c = chordAt(t);
    var lx = (s - 0.44) * c;
    var lz = camberAt(s, t) * c;
    var r = rotateY2D(lx, lz, twistAt(t));
    return new THREE.Vector3(ox + r.x, Y_PLAT_TOP + SPAN * t, oz + r.z);
  }

  function airfoilSurf(s, t, side, offset, cx, cz) {
    var ox = cx === undefined ? BX : cx;
    var oz = cz === undefined ? BZ : cz;
    var off = offset || 0;
    var p = airfoilLocal(s, t, side);
    var nx = 0;
    var nz = side;
    if (off !== 0) {
      var ds = 0.004;
      var s0 = Math.max(0.0, s - ds);
      var s1 = Math.min(1.0, s + ds);
      var p0 = airfoilLocal(s0, t, side);
      var p1 = airfoilLocal(s1, t, side);
      var tx = p1.x - p0.x;
      var tz = p1.z - p0.z;
      var len = Math.hypot(tx, tz) || 1;
      if (side > 0) {
        nx = -tz / len;
        nz = tx / len;
      } else {
        nx = tz / len;
        nz = -tx / len;
      }
      if (s < 0.015) {
        var blend = 1.0 - s / 0.015;
        nx = nx * (1 - blend) - 1.0 * blend;
        nz = nz * (1 - blend);
        var nl = Math.hypot(nx, nz) || 1;
        nx /= nl;
        nz /= nl;
      }
    }
    var r = rotateY2D(p.x + nx * off, p.z + nz * off, twistAt(t));
    return new THREE.Vector3(ox + r.x, Y_PLAT_TOP + SPAN * t, oz + r.z);
  }

  function airfoilNormal(s, t, side) {
    var p0 = airfoilSurf(s, t, side, 0);
    var p1 = airfoilSurf(s, t, side, 0.02);
    return p1.sub(p0).normalize();
  }

  // Custom 3D curve following the twisted camber surface
  class CamberPath extends THREE.Curve {
    constructor(pts, cx, cz) {
      super();
      this.pts = pts;
      this.cx = cx === undefined ? BX : cx;
      this.cz = cz === undefined ? BZ : cz;
      this.curve2d = new THREE.CatmullRomCurve3(
        pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2] || 0); }),
        false,
        'catmullrom',
        0.35
      );
    }
    getPoint(u, target) {
      var v = this.curve2d.getPoint(u);
      var p = airfoilMid(v.x, v.y, this.cx, this.cz);
      if (v.z !== 0) {
        var n = airfoilNormal(v.x, v.y, 1);
        p.addScaledVector(n, v.z);
      }
      if (target) {
        target.copy(p);
        return target;
      }
      return p;
    }
  }

  // Lofted indexed BufferGeometry surface builder
  function makeLoft(evalFn, uSegs, vSegs, flip) {
    var positions = [];
    var indices = [];
    for (var j = 0; j <= vSegs; j++) {
      var v = j / vSegs;
      for (var i = 0; i <= uSegs; i++) {
        var u = i / uSegs;
        var p = evalFn(u, v);
        positions.push(p.x, p.y, p.z);
      }
    }
    var stride = uSegs + 1;
    for (var j2 = 0; j2 < vSegs; j2++) {
      for (var i2 = 0; i2 < uSegs; i2++) {
        var a = j2 * stride + i2;
        var b = a + 1;
        var c = a + stride;
        var d = c + 1;
        if (!flip) {
          indices.push(a, b, d, a, d, c);
        } else {
          indices.push(a, d, b, a, c, d);
        }
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Lofted bridge strip between two 1D point curves
  function makeRibbon(fnA, fnB, segs, flip) {
    var positions = [];
    var indices = [];
    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var a = fnA(u);
      var b = fnB(u);
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
    for (var i2 = 0; i2 < segs; i2++) {
      var k = i2 * 2;
      if (!flip) {
        indices.push(k, k + 2, k + 3, k, k + 3, k + 1);
      } else {
        indices.push(k, k + 3, k + 2, k, k + 1, k + 3);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Solid thin shell patch on airfoil (outer + inner + 4 closed rim edges)
  function addAirfoilShellPatch(parent, side, s0, s1, t0, t1, offOuter, offInner, uSegs, vSegs, matOut, matIn, matEdge) {
    var flipOut = side < 0;
    var gOut = makeLoft(function (u, v) {
      return airfoilSurf(s0 + (s1 - s0) * u, t0 + (t1 - t0) * v, side, offOuter);
    }, uSegs, vSegs, flipOut);
    parent.add(new THREE.Mesh(gOut, matOut));

    var gIn = makeLoft(function (u, v) {
      return airfoilSurf(s0 + (s1 - s0) * u, t0 + (t1 - t0) * v, side, offInner);
    }, uSegs, vSegs, !flipOut);
    parent.add(new THREE.Mesh(gIn, matIn || matOut));

    var em = matEdge || matOut;
    // Bottom edge (t = t0)
    parent.add(new THREE.Mesh(makeRibbon(
      function (u) { return airfoilSurf(s0 + (s1 - s0) * u, t0, side, offOuter); },
      function (u) { return airfoilSurf(s0 + (s1 - s0) * u, t0, side, offInner); },
      uSegs, flipOut
    ), em));
    // Top edge (t = t1)
    parent.add(new THREE.Mesh(makeRibbon(
      function (u) { return airfoilSurf(s0 + (s1 - s0) * u, t1, side, offOuter); },
      function (u) { return airfoilSurf(s0 + (s1 - s0) * u, t1, side, offInner); },
      uSegs, !flipOut
    ), em));
    // Left edge (s = s0)
    parent.add(new THREE.Mesh(makeRibbon(
      function (v) { return airfoilSurf(s0, t0 + (t1 - t0) * v, side, offOuter); },
      function (v) { return airfoilSurf(s0, t0 + (t1 - t0) * v, side, offInner); },
      vSegs, !flipOut
    ), em));
    // Right edge (s = s1)
    parent.add(new THREE.Mesh(makeRibbon(
      function (v) { return airfoilSurf(s1, t0 + (t1 - t0) * v, side, offOuter); },
      function (v) { return airfoilSurf(s1, t0 + (t1 - t0) * v, side, offInner); },
      vSegs, flipOut
    ), em));
  }

  // General mesh helpers
  function addBox(parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function addCyl(parent, rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function addOrientedCyl(parent, pA, pB, rTop, rBot, segs, mat) {
    var dir = new THREE.Vector3().subVectors(pB, pA);
    var len = dir.length();
    if (len < 1e-4) return null;
    var mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
    var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, segs), mat);
    mesh.position.copy(mid);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(mesh);
    return mesh;
  }

  function makeAirfoilSectionShape(t, offset) {
    var shape = new THREE.Shape();
    var steps = 24;
    for (var i = 0; i <= steps; i++) {
      var s = i / steps;
      var p = airfoilSurf(s, t, 1, offset, 0, 0);
      if (i === 0) shape.moveTo(p.x, -p.z);
      else shape.lineTo(p.x, -p.z);
    }
    for (var j = steps; j >= 0; j--) {
      var s2 = j / steps;
      var p2 = airfoilSurf(s2, t, -1, offset, 0, 0);
      shape.lineTo(p2.x, -p2.z);
    }
    shape.closePath();
    return shape;
  }

  // =========================================================================
  // 1. AIRFOIL (叶身) — Half-sectioned single-crystal superalloy blade
  // =========================================================================
  function buildAirfoil() {
    var g = new THREE.Group();
    var wall = -0.040;

    // Intact full pressure side (back, concave, side = -1)
    addAirfoilShellPatch(g, -1, 0.0, 1.0, 0.0, 1.0, 0.0, wall, 28, 22, M.alloy, M.alloyInner, M.alloyCut);

    // Suction side (front, convex, side = +1) with engineered cutaway window:
    // Cutaway window: s in [0.11, 0.87], t in [0.09, 0.90]
    // Bottom band (root fillet zone)
    addAirfoilShellPatch(g, 1, 0.0, 1.0, 0.0, 0.09, 0.0, wall, 24, 4, M.alloy, M.alloyInner, M.alloyCut);
    // Top band (tip collar zone)
    addAirfoilShellPatch(g, 1, 0.0, 1.0, 0.90, 1.0, 0.0, wall, 24, 4, M.alloy, M.alloyInner, M.alloyCut);
    // Leading-edge strip (intact nose)
    addAirfoilShellPatch(g, 1, 0.0, 0.11, 0.09, 0.90, 0.0, wall, 8, 18, M.alloy, M.alloyInner, M.alloyCut);
    // Trailing-edge strip (intact trailing lip)
    addAirfoilShellPatch(g, 1, 0.87, 1.0, 0.09, 0.90, 0.0, wall, 6, 18, M.alloy, M.alloyInner, M.alloyCut);

    // Leading-edge rounded nose closure between suction & pressure sides
    g.add(new THREE.Mesh(makeRibbon(
      function (v) { return airfoilSurf(0.0, v, 1, 0.0); },
      function (v) { return airfoilSurf(0.0, v, -1, 0.0); },
      22, true
    ), M.alloy));

    // Trailing-edge outer closure & cutback lands
    g.add(new THREE.Mesh(makeRibbon(
      function (v) { return airfoilSurf(1.0, v, 1, 0.0); },
      function (v) { return airfoilSurf(1.0, v, -1, 0.0); },
      22, false
    ), M.alloyDark));

    // Internal structural partition ribs (dividing LE chamber, serpentine passes & TE pin-fin zone)
    var webSpecs = [
      { s: 0.21, t0: 0.04, t1: 0.94 },
      { s: 0.40, t0: 0.04, t1: 0.82 },
      { s: 0.59, t0: 0.17, t1: 0.94 },
      { s: 0.76, t0: 0.04, t1: 0.94 }
    ];
    for (var wi = 0; wi < webSpecs.length; wi++) {
      var ws = webSpecs[wi];
      var webGeo = makeLoft(function (u, v) {
        var tv = ws.t0 + (ws.t1 - ws.t0) * v;
        var pBack = airfoilSurf(ws.s, tv, -1, wall + 0.004);
        var pFront = airfoilSurf(ws.s, tv, 1, wall + 0.008);
        return new THREE.Vector3().lerpVectors(pBack, pFront, u);
      }, 2, 16, false);
      g.add(new THREE.Mesh(webGeo, M.alloyMid));

      // Machined front cut-face rib edge facing the cutaway
      var ribEdge = makeRibbon(
        function (v) {
          var tv = ws.t0 + (ws.t1 - ws.t0) * v;
          return airfoilSurf(ws.s - 0.012, tv, 1, wall + 0.008);
        },
        function (v) {
          var tv = ws.t0 + (ws.t1 - ws.t0) * v;
          return airfoilSurf(ws.s + 0.012, tv, 1, wall + 0.008);
        },
        14, false
      );
      g.add(new THREE.Mesh(ribEdge, M.alloyCut));
    }

    // Trailing-edge cutback divider lands (machined slots along TE)
    for (var ti = 0; ti < 10; ti++) {
      var tt = 0.11 + ti * 0.082;
      var pTE1 = airfoilSurf(0.92, tt, -1, -0.012);
      var pTE2 = airfoilSurf(0.99, tt, -1, -0.004);
      addOrientedCyl(g, pTE1, pTE2, 0.012, 0.014, 8, M.alloyDark);
    }

    // Base root-to-airfoil stepped fillet collar (sits flush at Y_PLAT_TOP)
    var rootCollarShape = makeAirfoilSectionShape(0.0, 0.024);
    var rootCollarGeo = new THREE.ExtrudeGeometry(rootCollarShape, {
      depth: 0.036, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.016, bevelSegments: 2, curveSegments: 10
    });
    rootCollarGeo.rotateX(-Math.PI / 2);
    var rootCollar = new THREE.Mesh(rootCollarGeo, M.alloyMid);
    rootCollar.position.set(BX, Y_PLAT_TOP, BZ);
    g.add(rootCollar);

    // Cutaway window highlight frame pins / machined corner fillets
    var cornerCoords = [
      [0.11, 0.09], [0.87, 0.09], [0.11, 0.90], [0.87, 0.90]
    ];
    for (var ci = 0; ci < cornerCoords.length; ci++) {
      var cp0 = airfoilSurf(cornerCoords[ci][0], cornerCoords[ci][1], 1, 0.0);
      var cp1 = airfoilSurf(cornerCoords[ci][0], cornerCoords[ci][1], 1, wall);
      addOrientedCyl(g, cp0, cp1, 0.010, 0.010, 8, M.alloyBright);
    }

    return g;
  }

  // =========================================================================
  // 2. SERPENTINE (内部冷却通道) — Multi-pass cooling passages, ribs & pin-fins
  // =========================================================================
  function buildSerpentine() {
    var g = new THREE.Group();

    // Leading-edge impingement channel + perforated baffle insert
    var lePath = new CamberPath([
      [0.125, 0.02, 0.0],
      [0.125, 0.35, 0.0],
      [0.125, 0.70, 0.0],
      [0.125, 0.94, 0.0]
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lePath, 28, 0.044, 12, false), M.copper));

    // Inner impingement jet sleeve & side jet nozzles facing LE
    var impPath = new CamberPath([
      [0.145, 0.05, 0.0],
      [0.145, 0.50, 0.0],
      [0.145, 0.92, 0.0]
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(impPath, 22, 0.022, 10, false), M.copperBright));

    for (var ji = 0; ji < 12; ji++) {
      var jt = 0.10 + ji * 0.068;
      var pJetA = airfoilMid(0.13, jt);
      var pJetB = airfoilMid(0.06, jt);
      addOrientedCyl(g, pJetA, pJetB, 0.010, 0.014, 8, M.copperBright);
    }

    // Main 3-pass serpentine cooling channel (Pass 1 up -> U-turn -> Pass 2 down -> U-turn -> Pass 3 up)
    var serpPts = [
      [0.30, 0.02, 0.0],
      [0.30, 0.25, 0.0],
      [0.30, 0.55, 0.0],
      [0.30, 0.81, 0.0],
      [0.33, 0.89, 0.0],
      [0.40, 0.92, 0.0],
      [0.47, 0.89, 0.0],
      [0.50, 0.81, 0.0],
      [0.50, 0.55, 0.0],
      [0.50, 0.25, 0.0],
      [0.50, 0.15, 0.0],
      [0.53, 0.09, 0.0],
      [0.59, 0.075, 0.0],
      [0.65, 0.09, 0.0],
      [0.68, 0.15, 0.0],
      [0.68, 0.45, 0.0],
      [0.68, 0.75, 0.0],
      [0.68, 0.93, 0.0]
    ];
    var serpPath = new CamberPath(serpPts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(serpPath, 88, 0.044, 12, false), M.copper));

    // Upper & lower 180-degree U-turn flow guide vanes
    var vaneTopPath = new CamberPath([
      [0.34, 0.83, 0.028],
      [0.40, 0.885, 0.028],
      [0.46, 0.83, 0.028]
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(vaneTopPath, 14, 0.012, 8, false), M.vermilion));

    var vaneBotPath = new CamberPath([
      [0.54, 0.15, 0.028],
      [0.59, 0.105, 0.028],
      [0.64, 0.15, 0.028]
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(vaneBotPath, 14, 0.012, 8, false), M.vermilion));

    // 45-degree angled turbulator ribs (trip strips) along all 3 serpentine passes
    var passConfigs = [
      { s: 0.30, t0: 0.12, t1: 0.78, count: 11, slope: 0.024 },
      { s: 0.50, t0: 0.18, t1: 0.78, count: 10, slope: -0.024 },
      { s: 0.68, t0: 0.18, t1: 0.84, count: 11, slope: 0.024 }
    ];
    for (var pi = 0; pi < passConfigs.length; pi++) {
      var pc = passConfigs[pi];
      for (var ri = 0; ri < pc.count; ri++) {
        var rt = pc.t0 + (pc.t1 - pc.t0) * (ri / (pc.count - 1));
        var nFront = airfoilNormal(pc.s, rt, 1);
        var pL = airfoilMid(pc.s - 0.032, rt - pc.slope).addScaledVector(nFront, 0.040);
        var pR = airfoilMid(pc.s + 0.032, rt + pc.slope).addScaledVector(nFront, 0.040);
        addOrientedCyl(g, pL, pR, 0.0085, 0.0085, 6, (ri % 3 === 0) ? M.copperBright : M.copperDark);
      }
    }

    // Trailing-edge collector & staggered pin-fin array (3 rows x 11 columns)
    var teManifoldPath = new CamberPath([
      [0.74, 0.08, 0.0],
      [0.74, 0.50, 0.0],
      [0.74, 0.90, 0.0]
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(teManifoldPath, 24, 0.028, 10, false), M.copperDark));

    // Cross-feed bridges from Pass 3 into TE pin-fin bank
    for (var bi = 0; bi < 6; bi++) {
      var bt = 0.14 + bi * 0.14;
      addOrientedCyl(g, airfoilMid(0.68, bt), airfoilMid(0.75, bt), 0.016, 0.016, 8, M.copper);
    }

    // Staggered cylindrical pin-fins bridging the narrow trailing edge
    var pinCols = [0.79, 0.845, 0.90];
    for (var col = 0; col < pinCols.length; col++) {
      var ps = pinCols[col];
      var rows = (col === 1) ? 10 : 11;
      for (var row = 0; row < rows; row++) {
        var pt = 0.10 + (row + (col === 1 ? 0.5 : 0.0)) * 0.078;
        if (pt > 0.90) continue;
        var pBack = airfoilSurf(ps, pt, -1, -0.020);
        var pFront = airfoilSurf(ps, pt, 1, -0.020);
        addOrientedCyl(g, pBack, pFront, 0.013, 0.013, 8, M.copperDark);
      }
    }

    // Trailing-edge exit manifold fingers
    for (var ei = 0; ei < 9; ei++) {
      var et = 0.13 + ei * 0.088;
      addOrientedCyl(g, airfoilMid(0.89, et), airfoilMid(0.97, et), 0.009, 0.012, 8, M.copperBright);
    }

    // Root cooling-feed inlet manifold flanges at bottom of airfoil (t = 0.0)
    var feedS = [0.125, 0.30];
    for (var fi = 0; fi < feedS.length; fi++) {
      var pBase = airfoilMid(feedS[fi], 0.02);
      var pFoot = airfoilMid(feedS[fi], 0.0);
      addOrientedCyl(g, pFoot, pBase, 0.056, 0.062, 12, M.copperDark);
      addCyl(g, 0.068, 0.068, 0.018, 12, M.alloyBright, pFoot.x, pFoot.y + 0.01, pFoot.z);
    }

    return g;
  }

  // =========================================================================
  // 3. FILMHOLES (气膜孔) — Showerhead, gill & pressure-side diffuser arrays
  // =========================================================================
  function buildFilmHoles() {
    var g = new THREE.Group();

    function addFilmHole(s, t, side, angChord, rMouth, isAccent) {
      var pSurf = airfoilSurf(s, t, side, 0.046);
      var nOut = airfoilNormal(s, t, side);
      var pNext = airfoilSurf(Math.min(1.0, s + 0.02), t, side, 0.046);
      var tang = pNext.sub(pSurf).normalize();
      var dir = nOut.clone().multiplyScalar(Math.sin(angChord))
        .addScaledVector(tang, Math.cos(angChord)).normalize();

      var pIn = pSurf.clone().addScaledVector(dir, -0.018);
      var pOut = pSurf.clone().addScaledVector(dir, 0.014);
      // Outer diffuser nozzle
      addOrientedCyl(g, pSurf, pOut, rMouth * 1.42, rMouth, 8, isAccent ? M.vermilion : M.alloyBright);
      // Inner metering bore
      addOrientedCyl(g, pIn, pSurf, rMouth * 0.82, rMouth * 0.82, 8, M.alloyDark);
    }

    // 3 staggered leading-edge showerhead rows (high-density thermal protection)
    var shS = [0.008, 0.032, 0.058];
    for (var si = 0; si < shS.length; si++) {
      var count = (si === 1) ? 14 : 13;
      for (var k = 0; k < count; k++) {
        var tk = 0.08 + (k + (si === 1 ? 0.5 : 0.0)) * 0.062;
        if (tk > 0.92) continue;
        addFilmHole(shS[si], tk, 1, 0.95, 0.0115, si === 0);
      }
    }

    // Suction-side gill cooling row (framing leading-edge side of cutaway)
    for (var gk = 0; gk < 12; gk++) {
      var gt = 0.10 + gk * 0.072;
      addFilmHole(0.095, gt, 1, 0.62, 0.012, false);
    }

    // Top & bottom suction-side film rows (above & below cutaway window)
    for (var rk = 0; rk < 7; rk++) {
      var rs = 0.16 + rk * 0.105;
      addFilmHole(rs, 0.05, 1, 0.55, 0.011, false);
      addFilmHole(rs, 0.94, 1, 0.55, 0.011, false);
    }

    // Pressure-side shaped diffuser cooling rows (3 spanwise columns)
    var psRows = [0.18, 0.42, 0.66];
    for (var pi = 0; pi < psRows.length; pi++) {
      for (var pk = 0; pk < 11; pk++) {
        var pt = 0.10 + pk * 0.078;
        addFilmHole(psRows[pi], pt, -1, 0.58, 0.012, pi === 0 && pk % 3 === 0);
      }
    }

    // Trailing-edge cutback exit slot nozzles
    for (var ek = 0; ek < 10; ek++) {
      var et = 0.11 + ek * 0.082;
      var pTE = airfoilSurf(0.995, et, -1, 0.008);
      var pTE2 = airfoilSurf(0.95, et, -1, 0.008);
      var dirTE = new THREE.Vector3().subVectors(pTE, pTE2).normalize();
      var pTip = pTE.clone().addScaledVector(dirTE, 0.022);
      addOrientedCyl(g, pTE, pTip, 0.011, 0.014, 8, M.copperBright);
    }

    return g;
  }

  // =========================================================================
  // 4. BONDCOAT (粘结层) — Conformal MCrAlY intermediate metallic layer
  // =========================================================================
  function buildBondCoat() {
    var g = new THREE.Group();
    var offIn = 0.011;
    var offOut = 0.023;

    // Pressure side full coverage
    addAirfoilShellPatch(g, -1, 0.0, 0.98, 0.02, 0.98, offOut, offIn, 24, 18, M.bond, M.bond, M.bondEdge);

    // Leading-edge wrap & stepped suction-side reveal band
    // Extends further than TBC on suction side so the 3-layer stack is unmistakable
    addAirfoilShellPatch(g, 1, 0.0, 0.11, 0.09, 0.90, offOut, offIn, 8, 16, M.bond, M.bond, M.bondEdge);
    addAirfoilShellPatch(g, 1, 0.0, 0.96, 0.02, 0.09, offOut, offIn, 20, 4, M.bond, M.bond, M.bondEdge);
    addAirfoilShellPatch(g, 1, 0.0, 0.96, 0.90, 0.98, offOut, offIn, 20, 4, M.bond, M.bond, M.bondEdge);

    // Leading-edge nose bridge
    g.add(new THREE.Mesh(makeRibbon(
      function (v) { return airfoilSurf(0.0, 0.02 + 0.96 * v, 1, offOut); },
      function (v) { return airfoilSurf(0.0, 0.02 + 0.96 * v, -1, offOut); },
      18, true
    ), M.bondEdge));

    return g;
  }

  // =========================================================================
  // 5. TBC (热障涂层) — Outermost ceramic thermal barrier, partially peeled open
  // =========================================================================
  function buildTBC() {
    var g = new THREE.Group();
    var offIn = 0.028;
    var offOut = 0.043;

    // Intact ceramic coating on pressure side (back)
    addAirfoilShellPatch(g, -1, 0.0, 0.96, 0.03, 0.97, offOut, offIn, 24, 18, M.tbc, M.tbcUnder, M.tbcUnder);

    // Leading-edge ceramic wrap (lower & upper intact zones, middle peeled back)
    addAirfoilShellPatch(g, 1, 0.0, 0.085, 0.03, 0.34, offOut, offIn, 6, 8, M.tbc, M.tbcUnder, M.tbcUnder);
    addAirfoilShellPatch(g, 1, 0.0, 0.085, 0.72, 0.97, offOut, offIn, 6, 6, M.tbc, M.tbcUnder, M.tbcUnder);

    // Bottom & top suction-side TBC bands (recessed slightly from bondcoat to show stepped layer)
    addAirfoilShellPatch(g, 1, 0.085, 0.88, 0.03, 0.08, offOut, offIn, 16, 3, M.tbc, M.tbcUnder, M.tbcUnder);
    addAirfoilShellPatch(g, 1, 0.085, 0.88, 0.915, 0.97, offOut, offIn, 16, 3, M.tbc, M.tbcUnder, M.tbcUnder);

    // Leading-edge nose bridge (lower + upper)
    g.add(new THREE.Mesh(makeRibbon(
      function (v) { return airfoilSurf(0.0, 0.03 + 0.31 * v, 1, offOut); },
      function (v) { return airfoilSurf(0.0, 0.03 + 0.31 * v, -1, offOut); },
      8, true
    ), M.tbc));
    g.add(new THREE.Mesh(makeRibbon(
      function (v) { return airfoilSurf(0.0, 0.72 + 0.25 * v, 1, offOut); },
      function (v) { return airfoilSurf(0.0, 0.72 + 0.25 * v, -1, offOut); },
      6, true
    ), M.tbc));

    // Partially peeled-away ceramic flap on the middle leading-edge / front zone (t in [0.34, 0.72])
    // Smoothly curls outward & slightly left to expose the metallic bondcoat beneath!
    function peeledPt(u, v, thickOff) {
      var s = 0.0 + 0.14 * u;
      var t = 0.34 + 0.38 * v;
      var base = airfoilSurf(s, t, 1, offIn + thickOff);
      var n = airfoilNormal(s, t, 1);
      // Peel lift grows smoothly with u^1.7 and peaks in the middle of the flap
      var vEnv = Math.sin(Math.PI * (0.15 + 0.70 * v));
      var lift = 0.22 * Math.pow(u, 1.65) * vEnv;
      var curlX = -0.09 * Math.pow(u, 2.0) * vEnv;
      base.addScaledVector(n, lift);
      base.x += curlX;
      return base;
    }

    var pSegU = 12;
    var pSegV = 12;
    g.add(new THREE.Mesh(makeLoft(function (u, v) { return peeledPt(u, v, 0.015); }, pSegU, pSegV, false), M.tbc));
    g.add(new THREE.Mesh(makeLoft(function (u, v) { return peeledPt(u, v, 0.0); }, pSegU, pSegV, true), M.tbcUnder));

    // Vermilion inspection trim along the peeled-open outer edge (u = 1)
    g.add(new THREE.Mesh(makeRibbon(
      function (v) { return peeledPt(1.0, v, 0.015); },
      function (v) { return peeledPt(1.0, v, 0.0); },
      pSegV, false
    ), M.vermilion));

    // Top & bottom edges of the peeled flap
    g.add(new THREE.Mesh(makeRibbon(
      function (u) { return peeledPt(u, 0.0, 0.015); },
      function (u) { return peeledPt(u, 0.0, 0.0); },
      pSegU, false
    ), M.tbcUnder));
    g.add(new THREE.Mesh(makeRibbon(
      function (u) { return peeledPt(u, 1.0, 0.015); },
      function (u) { return peeledPt(u, 1.0, 0.0); },
      pSegU, true
    ), M.tbcUnder));

    return g;
  }

  // =========================================================================
  // 6. TIP (叶尖) — Recessed squealer rim, crown cap, rub-strip & dust holes
  // =========================================================================
  function buildTip() {
    var g = new THREE.Group();
    var hCap = 0.068;
    var hRim = 0.145;

    // Solid airfoil tip crown cap (sits flush at Y_TIP_BASE)
    var capShape = makeAirfoilSectionShape(1.0, 0.004);
    var capGeo = new THREE.ExtrudeGeometry(capShape, {
      depth: hCap, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10
    });
    capGeo.rotateX(-Math.PI / 2);
    var capMesh = new THREE.Mesh(capGeo, M.alloy);
    capMesh.position.set(BX, Y_TIP_BASE + 0.008, BZ);
    g.add(capMesh);

    // Raised peripheral squealer rim (hollow airfoil ring with cavity cutout)
    var rimShape = makeAirfoilSectionShape(1.0, 0.004);
    var holePath = new THREE.Path();
    var steps = 20;
    for (var i = 0; i <= steps; i++) {
      var s = 0.06 + 0.84 * (i / steps);
      var p = airfoilSurf(s, 1.0, 1, -0.048, 0, 0);
      if (i === 0) holePath.moveTo(p.x, -p.z);
      else holePath.lineTo(p.x, -p.z);
    }
    for (var j = steps; j >= 0; j--) {
      var s2 = 0.06 + 0.84 * (j / steps);
      var p2 = airfoilSurf(s2, 1.0, -1, -0.048, 0, 0);
      holePath.lineTo(p2.x, -p2.z);
    }
    holePath.closePath();
    rimShape.holes.push(holePath);

    var rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: hRim, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10
    });
    rimGeo.rotateX(-Math.PI / 2);
    var rimMesh = new THREE.Mesh(rimGeo, M.alloyBright);
    rimMesh.position.set(BX, Y_TIP_BASE + hCap + 0.008, BZ);
    g.add(rimMesh);

    // Wear-resistant rub-strip accent ring along the very top of the squealer rim
    var rubGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.016, bevelEnabled: false, curveSegments: 10
    });
    rubGeo.rotateX(-Math.PI / 2);
    var rubMesh = new THREE.Mesh(rubGeo, M.vermilion);
    rubMesh.position.set(BX, Y_TIP_BASE + hCap + hRim + 0.014, BZ);
    g.add(rubMesh);

    // Internal squealer cavity divider rib (mid-chord stiffness & tip-leakage baffle)
    var pDivA = airfoilSurf(0.48, 1.0, -1, -0.042);
    var pDivB = airfoilSurf(0.48, 1.0, 1, -0.042);
    pDivA.y = Y_TIP_BASE + hCap + 0.058;
    pDivB.y = pDivA.y;
    var divDir = new THREE.Vector3().subVectors(pDivB, pDivA);
    var divMid = new THREE.Vector3().addVectors(pDivA, pDivB).multiplyScalar(0.5);
    var divMesh = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.095, divDir.length()), M.alloyMid);
    divMesh.position.copy(divMid);
    divMesh.rotation.y = Math.atan2(divDir.x, divDir.z);
    g.add(divMesh);

    // Row of 8 tip cooling / dust-ejection holes recessed into the squealer floor
    for (var hi = 0; hi < 8; hi++) {
      var hs = 0.14 + hi * 0.095;
      var hp = airfoilMid(hs, 1.0);
      addCyl(g, 0.020, 0.020, 0.024, 10, M.copper, hp.x, Y_TIP_BASE + hCap + 0.016, hp.z);
      addCyl(g, 0.012, 0.012, 0.032, 10, M.alloyDark, hp.x, Y_TIP_BASE + hCap + 0.018, hp.z);
    }

    // 4 pressure-side tip-corner film cooling ports
    for (var ci = 0; ci < 4; ci++) {
      var cs = 0.22 + ci * 0.18;
      var cp = airfoilSurf(cs, 1.0, -1, 0.008);
      var cn = airfoilNormal(cs, 1.0, -1);
      var p1 = new THREE.Vector3(cp.x, Y_TIP_BASE + hCap + 0.06, cp.z);
      var p2 = p1.clone().addScaledVector(cn, 0.022);
      addOrientedCyl(g, p1, p2, 0.011, 0.013, 8, M.alloyDark);
    }

    return g;
  }

  // =========================================================================
  // 7. PLATFORM (缘板) — Skewed deck, shank, angel-wing seals & damper pockets
  // =========================================================================
  function buildPlatform() {
    var g = new THREE.Group();
    var deckH = 0.13;
    var deckBot = Y_PLAT_TOP - deckH; // -0.65
    var shankH = deckBot - Y_ROOT_TOP; // 0.30

    // Skewed rhomboid platform deck matching the blade root stagger angle
    var platShape = new THREE.Shape();
    platShape.moveTo(-0.74, -0.34);
    platShape.lineTo(0.62, -0.44);
    platShape.lineTo(0.76, 0.32);
    platShape.lineTo(-0.58, 0.44);
    platShape.closePath();

    var platGeo = new THREE.ExtrudeGeometry(platShape, {
      depth: deckH - 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.014, bevelSegments: 2
    });
    platGeo.rotateX(-Math.PI / 2);
    var platMesh = new THREE.Mesh(platGeo, M.alloy);
    platMesh.position.set(BX, deckBot + 0.012, BZ);
    g.add(platMesh);

    // Machined edge-seal rails along the left & right slash faces
    addBox(g, 1.32, 0.028, 0.036, M.alloyBright, BX - 0.04, Y_PLAT_TOP - 0.028, BZ + 0.39, 0, 0.09, 0);
    addBox(g, 1.32, 0.028, 0.036, M.alloyBright, BX - 0.04, Y_PLAT_TOP - 0.028, BZ - 0.39, 0, 0.08, 0);

    // Row of 8 platform leading-edge purge/film cooling holes
    for (var pi = 0; pi < 8; pi++) {
      var frac = -0.34 + pi * 0.098;
      var hx = BX - 0.64 + frac * 0.14;
      var hz = BZ + frac;
      addCyl(g, 0.015, 0.015, 0.024, 8, M.copper, hx, Y_PLAT_TOP - 0.002, hz);
      addCyl(g, 0.009, 0.009, 0.028, 8, M.alloyDark, hx, Y_PLAT_TOP, hz);
    }

    // Shank body connecting platform deck down to fir-tree root top (Y_ROOT_TOP)
    var shankShape = new THREE.Shape();
    shankShape.moveTo(-0.52, -0.24);
    shankShape.lineTo(0.46, -0.28);
    shankShape.lineTo(0.54, 0.22);
    shankShape.lineTo(-0.44, 0.26);
    shankShape.closePath();

    var shankGeo = new THREE.ExtrudeGeometry(shankShape, {
      depth: shankH - 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.010, bevelSegments: 2
    });
    shankGeo.rotateX(-Math.PI / 2);
    var shankMesh = new THREE.Mesh(shankGeo, M.alloyMid);
    shankMesh.position.set(BX, Y_ROOT_TOP + 0.006, BZ);
    g.add(shankMesh);

    // Front & rear cantilevered angel-wing axial rim seals (前后封严齿)
    var wingY = [Y_ROOT_TOP + 0.08, Y_ROOT_TOP + 0.21];
    for (var wi = 0; wi < 2; wi++) {
      // Leading-edge side angel wings (-X)
      addBox(g, 0.22, 0.036, 0.46, M.alloyBright, BX - 0.56, wingY[wi], BZ, 0, 0.08, wi === 0 ? 0.10 : -0.06);
      addBox(g, 0.032, 0.068, 0.46, M.alloyDark, BX - 0.66, wingY[wi] + 0.015, BZ, 0, 0.08, 0);
      // Trailing-edge side angel wings (+X)
      addBox(g, 0.22, 0.036, 0.46, M.alloyBright, BX + 0.54, wingY[wi], BZ, 0, 0.08, wi === 0 ? -0.10 : 0.06);
      addBox(g, 0.032, 0.068, 0.46, M.alloyDark, BX + 0.64, wingY[wi] + 0.015, BZ, 0, 0.08, 0);
    }

    // Under-platform friction damper pockets & side retention bosses (+Z and -Z)
    for (var sgn = -1; sgn <= 1; sgn += 2) {
      addBox(g, 0.66, 0.16, 0.06, M.alloyDark, BX, Y_ROOT_TOP + 0.16, BZ + sgn * 0.26, 0, 0.07, 0);
      addBox(g, 0.72, 0.026, 0.09, M.alloyBright, BX, Y_ROOT_TOP + 0.07, BZ + sgn * 0.28, 0, 0.07, 0);
      // Damper stop pins
      addCyl(g, 0.024, 0.024, 0.06, 10, M.copper, BX - 0.24, Y_ROOT_TOP + 0.16, BZ + sgn * 0.29, Math.PI / 2, 0, 0);
      addCyl(g, 0.024, 0.024, 0.06, 10, M.copper, BX + 0.24, Y_ROOT_TOP + 0.16, BZ + sgn * 0.29, Math.PI / 2, 0, 0);
    }

    // Dual internal cooling feed-passage collars at bottom of shank
    var collarX = [BX - 0.26, BX + 0.08];
    for (var ci = 0; ci < 2; ci++) {
      addCyl(g, 0.072, 0.072, 0.04, 12, M.copperDark, collarX[ci], Y_ROOT_TOP + 0.02, BZ);
      addCyl(g, 0.046, 0.046, 0.05, 10, M.alloyDark, collarX[ci], Y_ROOT_TOP + 0.02, BZ);
    }

    return g;
  }

  // =========================================================================
  // 8. ROOT (枞树形榫头) — 4-lobe serrated fir-tree dovetail root
  // =========================================================================
  function buildRoot() {
    var g = new THREE.Group();
    var rootH = Y_ROOT_TOP - Y_ROOT_BOT; // 0.80
    var rootDepth = 0.82;

    // Symmetric 4-lobe fir-tree cross-section in XY plane (extruded along Z, then skewed slightly)
    // Top at y = 0, bottom at y = -rootH
    var ft = new THREE.Shape();
    var lobes = [
      { yNeck: -0.05, wNeck: 0.24, yTip: -0.13, wTip: 0.34, yUnder: -0.20, wUnder: 0.21 },
      { yNeck: -0.22, wNeck: 0.21, yTip: -0.30, wTip: 0.30, yUnder: -0.37, wUnder: 0.18 },
      { yNeck: -0.39, wNeck: 0.18, yTip: -0.47, wTip: 0.26, yUnder: -0.54, wUnder: 0.15 },
      { yNeck: -0.56, wNeck: 0.15, yTip: -0.64, wTip: 0.22, yUnder: -0.72, wUnder: 0.12 }
    ];

    ft.moveTo(-0.26, 0.0);
    ft.lineTo(0.26, 0.0);
    // Right serrated flank (top to bottom)
    for (var i = 0; i < lobes.length; i++) {
      var L = lobes[i];
      ft.lineTo(L.wNeck, L.yNeck);
      ft.quadraticCurveTo(L.wTip + 0.02, L.yTip, L.wTip, L.yTip - 0.025);
      ft.lineTo(L.wUnder, L.yUnder);
    }
    // Bottom broached land
    ft.lineTo(0.11, -rootH);
    ft.lineTo(-0.11, -rootH);
    // Left serrated flank (bottom to top)
    for (var j = lobes.length - 1; j >= 0; j--) {
      var L2 = lobes[j];
      ft.lineTo(-L2.wUnder, L2.yUnder);
      ft.lineTo(-L2.wTip, L2.yTip - 0.025);
      ft.quadraticCurveTo(-L2.wTip - 0.02, L2.yTip, -L2.wNeck, L2.yNeck);
    }
    ft.closePath();

    var ftGeo = new THREE.ExtrudeGeometry(ft, {
      depth: rootDepth,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 6
    });
    // Center extrusion along Z, then rotate +90° around Y so serrations face +/-Z (tangential) and broached length runs along X (axial)!
    ftGeo.translate(0, 0, -rootDepth / 2);
    ftGeo.rotateY(Math.PI / 2);
    var ftMesh = new THREE.Mesh(ftGeo, M.alloyDark);
    ftMesh.position.set(BX, Y_ROOT_TOP, BZ);
    ftMesh.rotation.y = 0.08;
    g.add(ftMesh);

    // Bright machined lobe-bearing pressure faces (subtle metallic highlight bands on front & back flanks)
    for (var bi = 0; bi < lobes.length; bi++) {
      var Lb = lobes[bi];
      var wy = Y_ROOT_TOP + Lb.yTip - 0.008;
      addBox(g, rootDepth + 0.01, 0.022, 0.024, M.alloyBright, BX, wy, BZ + Lb.wTip - 0.008, 0.35, 0.08, 0);
      addBox(g, rootDepth + 0.01, 0.022, 0.024, M.alloyBright, BX, wy, BZ - Lb.wTip + 0.008, -0.35, 0.08, 0);
    }

    // Dual root cooling-air inlet bellmouths on the bottom face
    var inX = [BX - 0.20, BX + 0.16];
    for (var ii = 0; ii < 2; ii++) {
      addCyl(g, 0.068, 0.082, 0.048, 12, M.copper, inX[ii], Y_ROOT_BOT + 0.012, BZ);
      addCyl(g, 0.046, 0.056, 0.056, 10, M.alloyDark, inX[ii], Y_ROOT_BOT + 0.010, BZ);
    }

    // Axial retention locking groove & vermilion locking pin + retainer tab on front axial face (-X)
    var lockY = Y_ROOT_BOT + 0.10;
    addBox(g, 0.04, 0.10, 0.24, M.alloyBright, BX - rootDepth / 2 - 0.015, lockY, BZ, 0, 0.08, 0);
    addCyl(g, 0.032, 0.032, 0.28, 12, M.vermilion, BX - rootDepth / 2 - 0.028, lockY, BZ, Math.PI / 2, 0, 0);
    addCyl(g, 0.044, 0.044, 0.036, 12, M.alloyBright, BX - rootDepth / 2 - 0.028, lockY, BZ + 0.145, Math.PI / 2, 0, 0);
    addCyl(g, 0.044, 0.044, 0.036, 12, M.alloyBright, BX - rootDepth / 2 - 0.028, lockY, BZ - 0.145, Math.PI / 2, 0, 0);

    // Rear axial face weight-relief pocket & indexing boss (+X)
    addBox(g, 0.03, 0.24, 0.22, M.alloyMid, BX + rootDepth / 2 + 0.012, Y_ROOT_TOP - 0.26, BZ, 0, 0.08, 0);
    addCyl(g, 0.036, 0.042, 0.036, 10, M.alloyBright, BX + rootDepth / 2 + 0.024, Y_ROOT_TOP - 0.26, BZ, 0, 0, Math.PI / 2);

    return g;
  }

  // =========================================================================
  // 9. CORE (陶瓷型芯) — Investment-casting ceramic core placed alongside blade
  // =========================================================================
  function buildCore() {
    var g = new THREE.Group();

    // Leading-edge ceramic core finger (mirrors serpentine LE chamber)
    var cLePath = new CamberPath([
      [0.125, -0.06, 0.0],
      [0.125, 0.35, 0.0],
      [0.125, 0.70, 0.0],
      [0.125, 1.03, 0.0]
    ], CX, CZ);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(cLePath, 28, 0.044, 12, false), M.core));

    // 3-pass serpentine ceramic core body (1:1 match with internal cooling passages)
    var cSerpPts = [
      [0.30, -0.06, 0.0],
      [0.30, 0.25, 0.0],
      [0.30, 0.55, 0.0],
      [0.30, 0.81, 0.0],
      [0.33, 0.89, 0.0],
      [0.40, 0.92, 0.0],
      [0.47, 0.89, 0.0],
      [0.50, 0.81, 0.0],
      [0.50, 0.55, 0.0],
      [0.50, 0.25, 0.0],
      [0.50, 0.15, 0.0],
      [0.53, 0.09, 0.0],
      [0.59, 0.075, 0.0],
      [0.65, 0.09, 0.0],
      [0.68, 0.15, 0.0],
      [0.68, 0.45, 0.0],
      [0.68, 0.75, 0.0],
      [0.68, 1.03, 0.0]
    ];
    var cSerpPath = new CamberPath(cSerpPts, CX, CZ);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(cSerpPath, 84, 0.044, 12, false), M.core));

    // Negative turbulator-rib grooves embossed along the ceramic core passes
    var cPasses = [
      { s: 0.30, t0: 0.14, t1: 0.78, count: 10, slope: 0.022 },
      { s: 0.50, t0: 0.18, t1: 0.78, count: 9, slope: -0.022 },
      { s: 0.68, t0: 0.18, t1: 0.84, count: 10, slope: 0.022 }
    ];
    for (var pi = 0; pi < cPasses.length; pi++) {
      var cp = cPasses[pi];
      for (var ri = 0; ri < cp.count; ri++) {
        var rt = cp.t0 + (cp.t1 - cp.t0) * (ri / (cp.count - 1));
        var nF = airfoilNormal(cp.s, rt, 1);
        var pL = airfoilMid(cp.s - 0.032, rt - cp.slope, CX, CZ).addScaledVector(nF, 0.042);
        var pR = airfoilMid(cp.s + 0.032, rt + cp.slope, CX, CZ).addScaledVector(nF, 0.042);
        addOrientedCyl(g, pL, pR, 0.0075, 0.0075, 6, M.coreDark);
      }
    }

    // Trailing-edge ceramic web (perforated with pin-fin holes where molten metal forms pins!)
    var teWebGeo = makeLoft(function (u, v) {
      var s = 0.72 + 0.21 * u;
      var t = 0.08 + 0.84 * v;
      return airfoilMid(s, t, CX, CZ);
    }, 8, 16, false);
    // Give thickness via front & back offset sheets
    var teFront = makeLoft(function (u, v) {
      var s = 0.72 + 0.21 * u;
      var t = 0.08 + 0.84 * v;
      var n = airfoilNormal(s, t, 1);
      return airfoilMid(s, t, CX, CZ).addScaledVector(n, 0.015);
    }, 8, 16, false);
    var teBack = makeLoft(function (u, v) {
      var s = 0.72 + 0.21 * u;
      var t = 0.08 + 0.84 * v;
      var n = airfoilNormal(s, t, 1);
      return airfoilMid(s, t, CX, CZ).addScaledVector(n, -0.015);
    }, 8, 16, true);
    g.add(new THREE.Mesh(teFront, M.core));
    g.add(new THREE.Mesh(teBack, M.core));
    // Close TE web top & bottom edges
    g.add(new THREE.Mesh(makeRibbon(
      function (u) {
        var s = 0.72 + 0.21 * u;
        return airfoilMid(s, 0.92, CX, CZ).addScaledVector(airfoilNormal(s, 0.92, 1), 0.015);
      },
      function (u) {
        var s = 0.72 + 0.21 * u;
        return airfoilMid(s, 0.92, CX, CZ).addScaledVector(airfoilNormal(s, 0.92, 1), -0.015);
      },
      8, false
    ), M.coreDark));
    g.add(new THREE.Mesh(makeRibbon(
      function (u) {
        var s = 0.72 + 0.21 * u;
        return airfoilMid(s, 0.08, CX, CZ).addScaledVector(airfoilNormal(s, 0.08, 1), 0.015);
      },
      function (u) {
        var s = 0.72 + 0.21 * u;
        return airfoilMid(s, 0.08, CX, CZ).addScaledVector(airfoilNormal(s, 0.08, 1), -0.015);
      },
      8, true
    ), M.coreDark));

    // Pin-fin perforation rings on the ceramic TE web (showing negative holes for metal pin-fins)
    var pCols = [0.79, 0.85, 0.90];
    for (var pc = 0; pc < pCols.length; pc++) {
      for (var pr = 0; pr < 9; pr++) {
        var pt = 0.12 + (pr + (pc === 1 ? 0.5 : 0.0)) * 0.085;
        if (pt > 0.89) continue;
        var n = airfoilNormal(pCols[pc], pt, 1);
        var p1 = airfoilMid(pCols[pc], pt, CX, CZ).addScaledVector(n, -0.018);
        var p2 = airfoilMid(pCols[pc], pt, CX, CZ).addScaledVector(n, 0.018);
        addOrientedCyl(g, p1, p2, 0.012, 0.012, 8, M.coreDark);
      }
    }

    // Trailing-edge ceramic exit comb fingers
    for (var fi = 0; fi < 9; fi++) {
      var ft = 0.13 + fi * 0.088;
      addOrientedCyl(g, airfoilMid(0.92, ft, CX, CZ), airfoilMid(1.01, ft, CX, CZ), 0.010, 0.013, 8, M.core);
    }

    // Ceramic structural tie-bars between LE finger and Pass 1 (keep core rigid during wax injection)
    var tieT = [0.24, 0.52, 0.80];
    for (var ti = 0; ti < tieT.length; ti++) {
      addOrientedCyl(g, airfoilMid(0.125, tieT[ti], CX, CZ), airfoilMid(0.30, tieT[ti], CX, CZ), 0.014, 0.014, 8, M.coreDark);
    }

    // Quartz-rod / platinum chaplet locating pins protruding laterally with vermilion locator tips
    var chapletSpecs = [
      [0.125, 0.30], [0.125, 0.72],
      [0.30, 0.44], [0.50, 0.32], [0.50, 0.68], [0.68, 0.54]
    ];
    for (var chi = 0; chi < chapletSpecs.length; chi++) {
      var cs = chapletSpecs[chi][0];
      var ct = chapletSpecs[chi][1];
      var cn = airfoilNormal(cs, ct, 1);
      var baseP = airfoilMid(cs, ct, CX, CZ);
      var tipF = baseP.clone().addScaledVector(cn, 0.13);
      var tipB = baseP.clone().addScaledVector(cn, -0.13);
      addOrientedCyl(g, tipB, tipF, 0.0085, 0.0085, 8, M.chaplet);
      // Small vermilion locating-gauge cap on front side
      var capEnd = tipF.clone().addScaledVector(cn, 0.022);
      addOrientedCyl(g, tipF, capEnd, 0.013, 0.013, 8, M.vermilion);
    }

    // Heavy trapezoidal bottom core print block (底座定位芯头) with alignment keyways
    var pBotLE = airfoilMid(0.125, -0.06, CX, CZ);
    var pBotS1 = airfoilMid(0.30, -0.06, CX, CZ);
    var pBotMidX = (pBotLE.x + pBotS1.x) * 0.5 + 0.08;
    var pBotMidZ = (pBotLE.z + pBotS1.z) * 0.5;
    var cpShape = new THREE.Shape();
    cpShape.moveTo(-0.36, -0.16);
    cpShape.lineTo(0.36, -0.18);
    cpShape.lineTo(0.32, 0.16);
    cpShape.lineTo(-0.32, 0.18);
    cpShape.closePath();

    var cpGeo = new THREE.ExtrudeGeometry(cpShape, {
      depth: 0.36, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 2
    });
    cpGeo.rotateX(-Math.PI / 2);
    var cpMesh = new THREE.Mesh(cpGeo, M.coreDark);
    cpMesh.position.set(pBotMidX, Y_PLAT_TOP - 0.50, pBotMidZ);
    g.add(cpMesh);

    // Core print keyway alignment ribs & locating boss
    addBox(g, 0.10, 0.28, 0.04, M.core, pBotMidX - 0.14, Y_PLAT_TOP - 0.32, pBotMidZ + 0.18);
    addBox(g, 0.10, 0.28, 0.04, M.core, pBotMidX + 0.14, Y_PLAT_TOP - 0.32, pBotMidZ + 0.18);
    addCyl(g, 0.045, 0.052, 0.06, 10, M.vermilion, pBotMidX, Y_PLAT_TOP - 0.53, pBotMidZ);

    // Transition legs from bottom core print up to LE & Pass 1
    var leg1Bot = new THREE.Vector3(pBotLE.x, Y_PLAT_TOP - 0.16, pBotLE.z);
    var leg2Bot = new THREE.Vector3(pBotS1.x, Y_PLAT_TOP - 0.16, pBotS1.z);
    addOrientedCyl(g, leg1Bot, pBotLE, 0.048, 0.064, 12, M.core);
    addOrientedCyl(g, leg2Bot, pBotS1, 0.048, 0.064, 12, M.core);

    // Top core print alignment bridge (顶部定位芯头) connecting LE & Pass 3 tips
    var pTopLE = airfoilMid(0.125, 1.03, CX, CZ);
    var pTopP3 = airfoilMid(0.68, 1.03, CX, CZ);
    addOrientedCyl(g, pTopLE, pTopP3, 0.038, 0.038, 10, M.coreDark);
    addCyl(g, 0.044, 0.044, 0.10, 10, M.core, pTopLE.x, pTopLE.y + 0.03, pTopLE.z);
    addCyl(g, 0.044, 0.044, 0.10, 10, M.core, pTopP3.x, pTopP3.y + 0.03, pTopP3.z);
    var topMid = new THREE.Vector3().addVectors(pTopLE, pTopP3).multiplyScalar(0.5);
    addBox(g, 0.12, 0.09, 0.09, M.core, topMid.x, topMid.y + 0.02, topMid.z, 0, twistAt(1.0), 0);

    return g;
  }

  // Assemble all 9 required parts with clean non-overlapping explosion vectors
  parts.push({ id: 'airfoil',    obj: buildAirfoil(),    ex: [-0.25,  0.04, -0.38] });
  parts.push({ id: 'serpentine', obj: buildSerpentine(), ex: [ 0.30,  0.10,  0.92] });
  parts.push({ id: 'filmholes',  obj: buildFilmHoles(),  ex: [-1.15,  0.14,  1.22] });
  parts.push({ id: 'bondcoat',   obj: buildBondCoat(),   ex: [-0.90,  0.08,  0.42] });
  parts.push({ id: 'tbc',        obj: buildTBC(),        ex: [-1.52,  0.16,  0.84] });
  parts.push({ id: 'tip',        obj: buildTip(),        ex: [ 0.00,  0.94,  0.00] });
  parts.push({ id: 'platform',   obj: buildPlatform(),   ex: [ 0.00, -0.40, -0.28] });
  parts.push({ id: 'root',       obj: buildRoot(),       ex: [ 0.00, -0.96,  0.00] });
  parts.push({ id: 'core',       obj: buildCore(),       ex: [ 1.05,  0.08,  0.16] });

  return parts;
};
