window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.xfmr_core = function (THREE) {
  var parts = [];

  // =========================================================================
  // 1. MATERIALS PALETTE (Metallic grays, copper accents, vermilion highlights)
  // =========================================================================
  var mat = {
    steelCoreA: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.78, roughness: 0.34 }),
    steelCoreB: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.80, roughness: 0.38 }),
    steelCoreC: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.76, roughness: 0.30 }),
    steelStepA: new THREE.MeshStandardMaterial({ color: 0x626c77, metalness: 0.82, roughness: 0.28 }),
    steelStepB: new THREE.MeshStandardMaterial({ color: 0x464e57, metalness: 0.82, roughness: 0.34 }),
    steelSheet: new THREE.MeshStandardMaterial({ color: 0x79838e, metalness: 0.84, roughness: 0.24 }),
    steelClamp: new THREE.MeshStandardMaterial({ color: 0x3b4148, metalness: 0.68, roughness: 0.44 }),
    steelClampLt: new THREE.MeshStandardMaterial({ color: 0x525a63, metalness: 0.72, roughness: 0.38 }),
    steelMachined: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.22 }),
    steelTie: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.80, roughness: 0.28 }),
    steelBolt: new THREE.MeshStandardMaterial({ color: 0xb2bac2, metalness: 0.88, roughness: 0.20 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x2c3136, metalness: 0.60, roughness: 0.52 }),
    shieldFrame: new THREE.MeshStandardMaterial({ color: 0x87909a, metalness: 0.76, roughness: 0.32 }),
    shieldPlate: new THREE.MeshStandardMaterial({ color: 0x6a737d, metalness: 0.80, roughness: 0.30 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xc26e3a, metalness: 0.88, roughness: 0.24 }),
    copperDark: new THREE.MeshStandardMaterial({ color: 0x9c5328, metalness: 0.84, roughness: 0.32 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xc49c48, metalness: 0.86, roughness: 0.26 }),
    epoxyDuct: new THREE.MeshStandardMaterial({ color: 0x9e7442, metalness: 0.10, roughness: 0.62 }),
    epoxyDark: new THREE.MeshStandardMaterial({ color: 0x6e4e2a, metalness: 0.12, roughness: 0.68 }),
    bandGlass: new THREE.MeshStandardMaterial({ color: 0x8c7b5c, metalness: 0.14, roughness: 0.58 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xd2cbc0, metalness: 0.08, roughness: 0.30 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc83e2b, metalness: 0.28, roughness: 0.42 })
  };

  // =========================================================================
  // 2. CUSTOM CURVE CLASS (ES6 class extends THREE.Curve)
  // =========================================================================
  class GroundLeadCurve extends THREE.Curve {
    constructor(points) {
      super();
      this.spline = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.35);
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      return this.spline.getPoint(t, target);
    }
  }

  // =========================================================================
  // 3. GEOMETRY & HARDWARE HELPER FUNCTIONS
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

  function makePolyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      s.lineTo(pts[i][0], pts[i][1]);
    }
    s.closePath();
    return s;
  }

  function addChamferBox(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.4, hh * 0.4);
    var s = makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    var g = makeExtrude(s, d, false, 0, 4);
    return addMesh(parent, g, material, x, y, z, rx, ry, rz);
  }

  // Reusable hex bolt + washer + optional nut assembly oriented along Y
  function addBoltAssembly(parent, radius, length, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);

    var mBolt = material || mat.steelBolt;
    var headH = radius * 1.35;
    var headR = radius * 1.95;
    var washR = radius * 2.25;
    var washH = radius * 0.35;

    // Shank
    addCyl(g, radius, radius, length, 8, mBolt, 0, 0, 0);
    // Hex head at +Y
    addCyl(g, headR, headR, headH, 6, mBolt, 0, length * 0.5 + headH * 0.5, 0);
    // Upper washer
    addCyl(g, washR, washR, washH, 10, mat.steelMachined, 0, length * 0.5 - washH * 0.5, 0);

    if (withNut) {
      // Lower washer + hex nut at -Y
      addCyl(g, washR, washR, washH, 10, mat.steelMachined, 0, -length * 0.5 + washH * 0.5, 0);
      addCyl(g, headR, headR, headH * 1.05, 6, mBolt, 0, -length * 0.5 - headH * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  // Insulated through-bolt bushing (for core yokes & clamps)
  function addInsulatedBushing(parent, rOuter, rInner, len, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    // Phenolic insulating sleeve along Z
    addCyl(g, rOuter, rOuter, len, 10, mat.epoxyDark, 0, 0, 0, Math.PI * 0.5, 0, 0);
    // End washers
    addCyl(g, rOuter * 1.35, rOuter * 1.35, 0.006, 10, mat.epoxyDuct, 0, 0, len * 0.5 + 0.003, Math.PI * 0.5, 0, 0);
    addCyl(g, rOuter * 1.35, rOuter * 1.35, 0.006, 10, mat.epoxyDuct, 0, 0, -len * 0.5 - 0.003, Math.PI * 0.5, 0, 0);
    // Steel stud & hex nuts
    addCyl(g, rInner, rInner, len + 0.044, 8, mat.steelBolt, 0, 0, 0, Math.PI * 0.5, 0, 0);
    addCyl(g, rInner * 1.85, rInner * 1.85, 0.014, 6, mat.steelBolt, 0, 0, len * 0.5 + 0.014, Math.PI * 0.5, 0, 0);
    addCyl(g, rInner * 1.85, rInner * 1.85, 0.014, 6, mat.steelBolt, 0, 0, -len * 0.5 - 0.014, Math.PI * 0.5, 0, 0);
    parent.add(g);
    return g;
  }

  // =========================================================================
  // 4. CORE GEOMETRIC PARAMETERS (5-Limb Stepped Circular Cross-Section)
  // =========================================================================
  // X centers of the 5 limbs: 2 side limbs + 3 main limbs
  var MAIN_X = [-0.84, 0.0, 0.84];
  var SIDE_X = [-1.56, 1.56];
  var ALL_X = [-1.56, -0.84, 0.0, 0.84, 1.56];

  // Clear window height: y in [-0.82, +0.82], yoke spans [±0.82, ±1.16]
  var WIN_HALF_Y = 0.82;
  var YOKE_Y_IN = 0.82;
  var YOKE_Y_OUT = 1.16;
  var YOKE_Y_MID = 0.99;

  // 7 symmetrical Z-step packets on +Z side (mirrored to -Z)
  // Cooling duct gaps: central z in [-0.018, +0.018], secondary z in [±0.087, ±0.107]
  // Inner group: packets 0..1; Outer group: packets 2..6
  var Z_STEPS = [
    { z0: 0.019, z1: 0.052, wMain: 0.448, wSide: 0.260, hYoke: 0.340, sub: 3, grp: 'in' },
    { z0: 0.053, z1: 0.086, wMain: 0.426, wSide: 0.246, hYoke: 0.324, sub: 3, grp: 'in' },
    { z0: 0.108, z1: 0.138, wMain: 0.368, wSide: 0.214, hYoke: 0.284, sub: 3, grp: 'out' },
    { z0: 0.139, z1: 0.166, wMain: 0.318, wSide: 0.182, hYoke: 0.244, sub: 2, grp: 'out' },
    { z0: 0.167, z1: 0.192, wMain: 0.252, wSide: 0.146, hYoke: 0.198, sub: 2, grp: 'out' },
    { z0: 0.193, z1: 0.214, wMain: 0.168, wSide: 0.106, hYoke: 0.146, sub: 2, grp: 'out' },
    { z0: 0.215, z1: 0.228, wMain: 0.088, wSide: 0.066, hYoke: 0.092, sub: 2, grp: 'out' }
  ];

  // Yoke horizontal bridge X intervals (cleanly between the 5 limb joint zones)
  var YOKE_BRIDGES = [
    { x0: -1.428, x1: -1.072 },
    { x0: -0.608, x1: -0.232 },
    { x0: 0.232, x1: 0.608 },
    { x0: 1.072, x1: 1.428 }
  ];

  // =========================================================================
  // 5. PART 1: LIMBS (id = 'limb') — 3 Main Limbs + 2 Side Limbs
  //    Split along Z stacking direction to expose stepped circular packets
  // =========================================================================
  function buildSteppedBandHalf(radius, height, thickness, signZ) {
    var segs = 12;
    var rIn = radius;
    var rOut = radius + thickness;
    var shape = new THREE.Shape();
    var aStart = signZ > 0 ? 0.16 * Math.PI : 1.16 * Math.PI;
    var aEnd = signZ > 0 ? 0.84 * Math.PI : 1.84 * Math.PI;
    for (var i = 0; i <= segs; i++) {
      var a = aStart + (aEnd - aStart) * (i / segs);
      var px = Math.cos(a) * rOut;
      var py = Math.sin(a) * rOut;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    for (var j = segs; j >= 0; j--) {
      var a2 = aStart + (aEnd - aStart) * (j / segs);
      shape.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
    }
    shape.closePath();
    var g = makeExtrude(shape, height, false, 0, 6);
    g.rotateX(Math.PI * 0.5);
    return g;
  }

  function populateMainLimbPack(parent, signZ, grpName) {
    var limbH = WIN_HALF_Y * 2 - 0.004;
    for (var m = 0; m < MAIN_X.length; m++) {
      var cx = MAIN_X[m];
      for (var s = 0; s < Z_STEPS.length; s++) {
        var st = Z_STEPS[s];
        if (st.grp !== grpName) continue;
        var dz = (st.z1 - st.z0) / st.sub;
        for (var k = 0; k < st.sub; k++) {
          var zMid = signZ * (st.z0 + (k + 0.5) * dz);
          var sheetMat = ((s + k) % 3 === 0) ? mat.steelCoreA : (((s + k) % 3 === 1) ? mat.steelCoreB : mat.steelCoreC);
          addBox(parent, st.wMain, limbH, dz - 0.0014, sheetMat, cx, 0, zMid);
        }
        // Subtle chamfered end-step shoulder trim at top & bottom of each step
        var zEdge = signZ * (st.z0 + st.z1) * 0.5;
        addBox(parent, st.wMain - 0.008, 0.005, (st.z1 - st.z0) * 0.85, mat.steelDark, cx, WIN_HALF_Y - 0.003, zEdge);
        addBox(parent, st.wMain - 0.008, 0.005, (st.z1 - st.z0) * 0.85, mat.steelDark, cx, -WIN_HALF_Y + 0.003, zEdge);
      }

      // Resin-impregnated glass-fiber binding bands + stainless tension buckles on outer packs
      if (grpName === 'out') {
        var bandYs = [-0.62, -0.31, 0.0, 0.31, 0.62];
        var bandGeom = buildSteppedBandHalf(0.232, 0.032, 0.007, signZ);
        for (var b = 0; b < bandYs.length; b++) {
          var by = bandYs[b];
          addMesh(parent, bandGeom, mat.bandGlass, cx, by, 0);
          // Tension clip / buckle on left and right edges of the half-band
          var bxOff = 0.214;
          var bzOff = signZ * 0.118;
          addBox(parent, 0.014, 0.036, 0.016, mat.steelMachined, cx - bxOff, by, bzOff);
          addBox(parent, 0.014, 0.036, 0.016, mat.steelMachined, cx + bxOff, by, bzOff);
        }
      }
    }
  }

  function buildMainLimbGroups() {
    var configs = [
      { signZ: -1, grp: 'out', ex: [0, 0, -0.78] },
      { signZ: -1, grp: 'in', ex: [0, 0, -0.24] },
      { signZ: 1, grp: 'in', ex: [0, 0, 0.24] },
      { signZ: 1, grp: 'out', ex: [0, 0, 0.78] }
    ];
    for (var i = 0; i < configs.length; i++) {
      var cfg = configs[i];
      var g = new THREE.Group();
      populateMainLimbPack(g, cfg.signZ, cfg.grp);
      parts.push({ id: 'limb', obj: g, ex: cfg.ex });
    }
  }

  function buildSideLimbGroups() {
    var limbH = WIN_HALF_Y * 2 - 0.004;
    for (var si = 0; si < SIDE_X.length; si++) {
      var cx = SIDE_X[si];
      var signX = cx < 0 ? -1 : 1;
      for (var sz = -1; sz <= 1; sz += 2) {
        var g = new THREE.Group();
        for (var s = 0; s < Z_STEPS.length; s++) {
          var st = Z_STEPS[s];
          var dz = (st.z1 - st.z0) / st.sub;
          for (var k = 0; k < st.sub; k++) {
            var zMid = sz * (st.z0 + (k + 0.5) * dz);
            var sheetMat = ((s + k) % 2 === 0) ? mat.steelCoreA : mat.steelCoreB;
            addBox(g, st.wSide, limbH, dz - 0.0014, sheetMat, cx, 0, zMid);
          }
        }
        // Side limb binding straps (C-channel straps hugging outer face)
        var sBandYs = [-0.54, 0.0, 0.54];
        for (var b = 0; b < sBandYs.length; b++) {
          var by = sBandYs[b];
          addBox(g, 0.14, 0.028, 0.006, mat.bandGlass, cx, by, sz * 0.231);
          addBox(g, 0.008, 0.028, 0.12, mat.bandGlass, cx + signX * 0.133, by, sz * 0.172);
          addBox(g, 0.012, 0.032, 0.016, mat.steelMachined, cx + signX * 0.135, by, sz * 0.228);
        }
        // Alignment dowel bosses on inner/outer side face
        addCyl(g, 0.014, 0.014, 0.012, 8, mat.epoxyDark, cx, 0.42, sz * 0.232, Math.PI * 0.5, 0, 0);
        addCyl(g, 0.014, 0.014, 0.012, 8, mat.epoxyDark, cx, -0.42, sz * 0.232, Math.PI * 0.5, 0, 0);

        parts.push({ id: 'limb', obj: g, ex: [signX * 0.34, 0, sz * 0.44] });
      }
    }
  }

  // =========================================================================
  // 6. PART 2: UPPER & LOWER YOKES (id = 'yoke')
  //    Horizontal stepped bridge stacks between the 5 joint nodes
  // =========================================================================
  function buildYokeGroups() {
    for (var sy = -1; sy <= 1; sy += 2) {
      var yMid = sy * YOKE_Y_MID;
      for (var sz = -1; sz <= 1; sz += 2) {
        var g = new THREE.Group();
        for (var bi = 0; bi < YOKE_BRIDGES.length; bi++) {
          var br = YOKE_BRIDGES[bi];
          var bw = br.x1 - br.x0;
          var bx = (br.x0 + br.x1) * 0.5;

          for (var s = 0; s < Z_STEPS.length; s++) {
            var st = Z_STEPS[s];
            var dz = (st.z1 - st.z0) / st.sub;
            // Subdivide each step into 2 visible lamination layers for crisp sheet lines
            var subN = 2;
            var dSub = (st.z1 - st.z0) / subN;
            for (var k = 0; k < subN; k++) {
              var zMid = sz * (st.z0 + (k + 0.5) * dSub);
              var mSteel = ((s + k) % 2 === 0) ? mat.steelCoreC : mat.steelCoreB;
              addBox(g, bw, st.hYoke, dSub - 0.0014, mSteel, bx, yMid, zMid);
            }
            // Dark miter-interface end trims on left & right of bridge
            var zStepMid = sz * (st.z0 + st.z1) * 0.5;
            addBox(g, 0.004, st.hYoke - 0.006, (st.z1 - st.z0) * 0.88, mat.steelDark, br.x0 + 0.002, yMid, zStepMid);
            addBox(g, 0.004, st.hYoke - 0.006, (st.z1 - st.z0) * 0.88, mat.steelDark, br.x1 - 0.002, yMid, zStepMid);
          }

          // Insulated pressboard bearing pads on top/bottom yoke faces
          addBox(g, bw - 0.02, 0.007, 0.072, mat.epoxyDuct, bx, sy * (YOKE_Y_OUT + 0.004), sz * 0.055);
          addBox(g, bw - 0.02, 0.007, 0.072, mat.epoxyDuct, bx, sy * (YOKE_Y_IN - 0.004), sz * 0.055);

          // Insulated clamping stud boss at bridge midpoint on outer Z face
          addCyl(g, 0.017, 0.017, 0.014, 10, mat.epoxyDark, bx, yMid, sz * 0.228, Math.PI * 0.5, 0, 0);
          addCyl(g, 0.010, 0.010, 0.024, 8, mat.steelBolt, bx, yMid, sz * 0.232, Math.PI * 0.5, 0, 0);
          addCyl(g, 0.016, 0.016, 0.010, 6, mat.steelBolt, bx, yMid, sz * 0.240, Math.PI * 0.5, 0, 0);
        }

        parts.push({ id: 'yoke', obj: g, ex: [0, sy * 0.74, sz * 0.28] });
      }
    }
  }

  // =========================================================================
  // 7. PART 3: STEP-LAP MITERED JOINTS (id = 'steplap')
  //    Staggered 45-degree overlapping seams at all 6 T-joints & 4 L-joints
  // =========================================================================
  // Build a single 5-step staggered T-joint (main limb meeting top or bottom yoke)
  function addTJointStepLap(parent, cx, sy, sz) {
    var yBase = sy * YOKE_Y_IN;
    var yMid = sy * YOKE_Y_MID;
    var yTop = sy * YOKE_Y_OUT;
    var layerCount = 5;

    // Map 5 step-lap stagger layers across the 7 Z-steps (steps 0..4 cover z0=0.019..0.192)
    var stepIndices = [0, 1, 2, 3, 4];
    for (var li = 0; li < stepIndices.length; li++) {
      var st = Z_STEPS[stepIndices[li]];
      var zMid = sz * (st.z0 + st.z1) * 0.5;
      var zThick = (st.z1 - st.z0) - 0.002;
      var hw = st.wMain * 0.5;
      var hh = st.hYoke * 0.5;
      var yIn = yMid - sy * hh;
      var yOut = yMid + sy * hh;

      // Step-lap stagger shift along X and Y (5-step sawtooth progression)
      var stagger = (li - 2) * 0.013;
      var seamGap = 0.004;
      var peakY = yMid + sy * (hh * 0.55 + stagger * 0.7);
      var miterX = Math.min(hw - 0.015, hh * 0.92 + stagger * 0.6);

      var mLimb = (li % 2 === 0) ? mat.steelStepA : mat.steelStepB;
      var mYoke = (li % 2 === 0) ? mat.steelCoreC : mat.steelCoreA;

      // 1) Center V-pointed limb tongue (90-degree chevron peak)
      var vPts = [
        [cx - hw, yIn],
        [cx + hw, yIn],
        [cx + hw, yIn + sy * 0.032],
        [cx + stagger * 0.4, peakY],
        [cx - hw, yIn + sy * 0.032]
      ];
      if (sy < 0) vPts.reverse();
      var gLimb = makeExtrude(makePolyShape(vPts), zThick, false, 0, 2);
      addMesh(parent, gLimb, mLimb, 0, 0, zMid);

      // 2) Left 45-degree mitered yoke lap piece
      var lPts = [
        [cx - hw, yIn + sy * (0.032 + seamGap)],
        [cx + stagger * 0.4 - seamGap, peakY + sy * seamGap],
        [cx + stagger * 0.4 - seamGap, yOut],
        [cx - hw, yOut]
      ];
      if (sy < 0) lPts.reverse();
      var gLeft = makeExtrude(makePolyShape(lPts), zThick, false, 0, 2);
      addMesh(parent, gLeft, mYoke, 0, 0, zMid);

      // 3) Right 45-degree mitered yoke lap piece
      var rPts = [
        [cx + stagger * 0.4 + seamGap, peakY + sy * seamGap],
        [cx + hw, yIn + sy * (0.032 + seamGap)],
        [cx + hw, yOut],
        [cx + stagger * 0.4 + seamGap, yOut]
      ];
      if (sy < 0) rPts.reverse();
      var gRight = makeExtrude(makePolyShape(rPts), zThick, false, 0, 2);
      addMesh(parent, gRight, mYoke, 0, 0, zMid);

      // Subtle dark seam highlight bar on the outermost front T-joint for visual clarity
      if (li === 4 && sz > 0) {
        addBox(parent, 0.012, 0.012, 0.005, mat.steelDark, cx + stagger * 0.4, peakY, zMid + zThick * 0.5 + 0.002);
      }
    }

    // Cap steps 5 & 6 as compact stepped end-caps matching limb/yoke silhouette
    for (var ci = 5; ci <= 6; ci++) {
      var cst = Z_STEPS[ci];
      var czMid = sz * (cst.z0 + cst.z1) * 0.5;
      addBox(parent, cst.wMain, cst.hYoke, (cst.z1 - cst.z0) - 0.002, mat.steelStepA, cx, yMid, czMid);
    }

    // Vermilion inspection marker pin on the center top-front T-joint step-lap seam
    if (cx === 0 && sy > 0 && sz > 0) {
      addCyl(parent, 0.012, 0.012, 0.016, 10, mat.vermilion, cx, yMid + 0.01, 0.233, Math.PI * 0.5, 0, 0);
      addCyl(parent, 0.006, 0.006, 0.020, 8, mat.steelBolt, cx, yMid + 0.01, 0.235, Math.PI * 0.5, 0, 0);
    }
  }

  // Build a single 5-step staggered L-joint (side limb meeting top or bottom yoke)
  function addLJointStepLap(parent, cx, sy, sz) {
    var signX = cx < 0 ? -1 : 1;
    var yMid = sy * YOKE_Y_MID;
    var stepIndices = [0, 1, 2, 3, 4];

    for (var li = 0; li < stepIndices.length; li++) {
      var st = Z_STEPS[stepIndices[li]];
      var zMid = sz * (st.z0 + st.z1) * 0.5;
      var zThick = (st.z1 - st.z0) - 0.002;
      var hw = st.wSide * 0.5;
      var hh = st.hYoke * 0.5;

      var xIn = cx - signX * hw;
      var xOut = cx + signX * hw;
      var yIn = yMid - sy * hh;
      var yOut = yMid + sy * hh;

      // Diagonal 45-degree miter line shifted step-by-step
      var shift = (li - 2) * 0.012;
      var gap = 0.004;
      var mA = (li % 2 === 0) ? mat.steelStepA : mat.steelStepB;
      var mB = (li % 2 === 0) ? mat.steelCoreC : mat.steelCoreA;

      // Outer-limb triangle/trapezoid (45-deg bevel)
      var p1 = [
        [xIn, yIn],
        [xOut, yIn],
        [xOut, yOut - sy * (0.045 - shift)],
        [xIn + signX * (0.035 + shift), yIn]
      ];
      // Ensure consistent winding
      var shape1 = makePolyShape([
        [xIn, yIn],
        [xOut, yIn],
        [xOut, yOut - sy * (0.040 - shift)],
        [xIn + signX * (0.025 + shift), yIn + sy * 0.022]
      ]);
      addMesh(parent, makeExtrude(shape1, zThick, false, 0, 2), mA, 0, 0, zMid);

      // Upper/lower yoke corner miter piece
      var shape2 = makePolyShape([
        [xIn, yIn + sy * (0.022 + gap)],
        [xOut - signX * gap, yOut - sy * (0.040 - shift - gap)],
        [xOut - signX * 0.022, yOut],
        [xIn, yOut]
      ]);
      addMesh(parent, makeExtrude(shape2, zThick, false, 0, 2), mB, 0, 0, zMid);
    }

    // Outer step caps 5 & 6
    for (var ci = 5; ci <= 6; ci++) {
      var cst = Z_STEPS[ci];
      var czMid = sz * (cst.z0 + cst.z1) * 0.5;
      addBox(parent, cst.wSide, cst.hYoke, (cst.z1 - cst.z0) - 0.002, mat.steelStepB, cx, yMid, czMid);
    }

    // Corner alignment dowel
    addCyl(parent, 0.010, 0.010, 0.014, 8, mat.steelMachined, cx, yMid, sz * 0.231, Math.PI * 0.5, 0, 0);
  }

  function buildStepLapGroups() {
    for (var sy = -1; sy <= 1; sy += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        var g = new THREE.Group();
        for (var m = 0; m < MAIN_X.length; m++) {
          addTJointStepLap(g, MAIN_X[m], sy, sz);
        }
        for (var s = 0; s < SIDE_X.length; s++) {
          addLJointStepLap(g, SIDE_X[s], sy, sz);
        }
        parts.push({ id: 'steplap', obj: g, ex: [0, sy * 0.42, sz * 0.56] });
      }
    }
  }

  // =========================================================================
  // 8. PART 4: EXTRACTED SILICON STEEL LAMINATIONS (id = 'lamination')
  //    5 individual thin cut sheets stacked beside the right limb, fanning out
  // =========================================================================
  function makeSheetWithHoles(pts, holes, thick) {
    var shape = makePolyShape(pts);
    for (var i = 0; i < holes.length; i++) {
      var h = holes[i];
      var hp = new THREE.Path();
      hp.absarc(h[0], h[1], h[2], 0, Math.PI * 2, true);
      shape.holes.push(hp);
    }
    return makeExtrude(shape, thick, true, 0.0012, 8);
  }

  function buildExtractedLaminations() {
    // Stacked neatly at x_center = 1.85 (clears Side Limb R at 1.69 by 0.04+)
    // Assembled X max = 1.97 (total core X width = 3.72 <= 4.0)
    var baseX = 1.85;
    var specs = [
      // Sheet 0: Wide main-limb V-pointed silicon steel sheet
      {
        w: 0.23, h: 1.56, z: -0.056, type: 'vpoint',
        ex: [0.46, 0.06, -0.34], mat: mat.steelSheet, tag: false
      },
      // Sheet 1: Medium-step limb V-pointed sheet (showing width progression)
      {
        w: 0.19, h: 1.50, z: -0.028, type: 'vpoint',
        ex: [0.64, 0.03, -0.14], mat: mat.steelCoreC, tag: false
      },
      // Sheet 2: Narrow outer-step limb V-pointed sheet
      {
        w: 0.14, h: 1.44, z: 0.000, type: 'vpoint',
        ex: [0.82, 0.00, 0.06], mat: mat.steelSheet, tag: true
      },
      // Sheet 3: 45-degree mitered side-limb lamination sheet
      {
        w: 0.21, h: 1.52, z: 0.028, type: 'miter45',
        ex: [1.00, -0.03, 0.26], mat: mat.steelCoreA, tag: false
      },
      // Sheet 4: 45-degree mitered yoke bridge lamination sheet (vertical showcase)
      {
        w: 0.17, h: 1.24, z: 0.056, type: 'yokecut',
        ex: [1.18, -0.06, 0.46], mat: mat.steelSheet, tag: false
      }
    ];

    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var g = new THREE.Group();
      var hw = sp.w * 0.5;
      var hh = sp.h * 0.5;
      var pts;
      var holes = [];

      if (sp.type === 'vpoint') {
        var tip = hw * 0.92;
        pts = [
          [-hw, -hh + tip],
          [0, -hh],
          [hw, -hh + tip],
          [hw, hh - tip],
          [0, hh],
          [-hw, hh - tip]
        ];
        holes.push([0, hh * 0.55, 0.014]);
        holes.push([0, 0, 0.014]);
        holes.push([0, -hh * 0.55, 0.014]);
      } else if (sp.type === 'miter45') {
        var bev = sp.w * 0.85;
        pts = [
          [-hw, -hh + bev],
          [hw, -hh],
          [hw, hh],
          [-hw, hh - bev]
        ];
        holes.push([0, hh * 0.42, 0.013]);
        holes.push([0, -hh * 0.42, 0.013]);
      } else {
        var cut = sp.w * 0.72;
        pts = [
          [-hw, -hh],
          [hw, -hh + cut],
          [hw, hh - cut],
          [-hw, hh]
        ];
        holes.push([0, hh * 0.32, 0.013]);
        holes.push([0, -hh * 0.32, 0.013]);
      }

      var geom = makeSheetWithHoles(pts, holes, 0.006);
      addMesh(g, geom, sp.mat, baseX, 0, sp.z);

      // Subtle laser-scribed grain lines / magnetic domain grooves on front face
      addBox(g, 0.003, sp.h * 0.62, 0.008, mat.steelDark, baseX - hw * 0.42, 0, sp.z);
      addBox(g, 0.003, sp.h * 0.62, 0.008, mat.steelDark, baseX + hw * 0.42, 0, sp.z);

      // Small vermilion QC inspection clip on sheet #2
      if (sp.tag) {
        addBox(g, 0.032, 0.044, 0.014, mat.vermilion, baseX + hw - 0.008, hh * 0.25, sp.z);
        addCyl(g, 0.005, 0.005, 0.018, 8, mat.steelBolt, baseX + hw - 0.008, hh * 0.25, sp.z, Math.PI * 0.5, 0, 0);
      }

      parts.push({ id: 'lamination', obj: g, ex: sp.ex });
    }
  }

  // =========================================================================
  // 9. PART 5: INTERNAL COOLING OIL DUCTS (id = 'cooling_duct')
  //    Spacer strips inside z = 0 central duct & z = ±0.097 secondary ducts
  // =========================================================================
  function addLimbOilDuct(parent, cx, width, height, zCenter, ductThick, ribCount) {
    // Thin epoxy-glass backing sheet
    addBox(parent, width - 0.016, height - 0.02, 0.003, mat.epoxyDark, cx, 0, zCenter);

    // Parallel vertical oil-duct spacer ribs (leaving vertical oil convection channels)
    var span = width - 0.048;
    for (var i = 0; i < ribCount; i++) {
      var rx = ribCount === 1 ? cx : cx - span * 0.5 + span * (i / (ribCount - 1));
      addBox(parent, 0.016, height - 0.024, ductThick, mat.epoxyDuct, rx, 0, zCenter);
      // Chamfered oil-entry/exit nose cones at top and bottom of each rib
      addCyl(parent, 0.004, 0.009, 0.016, 6, mat.steelMachined, rx, height * 0.5 - 0.006, zCenter);
      addCyl(parent, 0.009, 0.004, 0.016, 6, mat.steelMachined, rx, -height * 0.5 + 0.006, zCenter);
    }

    // Transverse stiffening ties (perforated cross-bars)
    var tieYs = [-0.52, 0.0, 0.52];
    for (var t = 0; t < tieYs.length; t++) {
      addBox(parent, width - 0.024, 0.014, ductThick * 0.45, mat.epoxyDark, cx, tieYs[t], zCenter);
    }
  }

  function addYokeOilDuct(parent, x0, x1, yMid, zCenter, ductThick, skipGroundNotch) {
    var w = x1 - x0 - 0.012;
    var cx = (x0 + x1) * 0.5;
    // Top and bottom horizontal rail strips leaving horizontal + vertical oil passages
    addBox(parent, w, 0.022, ductThick, mat.epoxyDuct, cx, yMid + 0.135, zCenter);
    addBox(parent, w, 0.022, ductThick, mat.epoxyDuct, cx, yMid - 0.135, zCenter);
    // Vertical spacer posts inside the yoke duct (oil vents between posts)
    var nPosts = 4;
    for (var i = 0; i < nPosts; i++) {
      var px = (x0 + 0.045) + ((x1 - x0 - 0.09) * i) / (nPosts - 1);
      // Leave clean clearance around x = -1.25 on top-left yoke for grounding strip
      if (skipGroundNotch && Math.abs(px + 1.25) < 0.055) continue;
      addBox(parent, 0.016, 0.255, ductThick, mat.epoxyDuct, px, yMid, zCenter);
    }
  }

  function buildCoolingDuctGroups() {
    var limbH = WIN_HALF_Y * 2 - 0.01;

    // 1) Central main oil duct assembly (z = 0, thick 0.030 inside [-0.018, +0.018])
    var gCenter = new THREE.Group();
    for (var m = 0; m < MAIN_X.length; m++) {
      addLimbOilDuct(gCenter, MAIN_X[m], 0.43, limbH, 0, 0.028, 5);
    }
    for (var s = 0; s < SIDE_X.length; s++) {
      addLimbOilDuct(gCenter, SIDE_X[s], 0.24, limbH, 0, 0.028, 3);
    }
    // Yoke central ducts (top & bottom)
    for (var bi = 0; bi < YOKE_BRIDGES.length; bi++) {
      var br = YOKE_BRIDGES[bi];
      addYokeOilDuct(gCenter, br.x0, br.x1, YOKE_Y_MID, 0, 0.026, bi === 0);
      addYokeOilDuct(gCenter, br.x0, br.x1, -YOKE_Y_MID, 0, 0.026, false);
    }
    parts.push({ id: 'cooling_duct', obj: gCenter, ex: [0, 0, 0] });

    // 2) Front & Rear secondary limb oil ducts (z = ±0.097, thick 0.016 inside [±0.087, ±0.107])
    for (var sz = -1; sz <= 1; sz += 2) {
      var gSec = new THREE.Group();
      for (var m2 = 0; m2 < MAIN_X.length; m2++) {
        addLimbOilDuct(gSec, MAIN_X[m2], 0.37, limbH, sz * 0.097, 0.015, 4);
      }
      parts.push({ id: 'cooling_duct', obj: gSec, ex: [0, 0, sz * 0.52] });
    }
  }

  // =========================================================================
  // 10. PART 6: CLAMPS & TIE-PLATES (id = 'clamp')
  //     Heavy C-channel yoke clamp beams, gussets, jacking pads, foot pads,
  //     through-bolts, lifting lugs, and vertical core tie-plates
  // =========================================================================
  function buildYokeClampBeam(sy, sz) {
    var g = new THREE.Group();
    var beamLen = 3.48;
    var yMid = sy * 1.02;
    var zIn = sz * 0.246;
    var zOut = sz * 0.362;
    var zMid = (zIn + zOut) * 0.5;
    var flangeD = 0.116;

    // Main C-channel vertical web
    addBox(g, beamLen, 0.36, 0.022, mat.steelClamp, 0, yMid, zIn + sz * 0.011);
    // Top and bottom horizontal flanges of C-channel
    addBox(g, beamLen, 0.024, flangeD, mat.steelClamp, 0, yMid + 0.168, zMid);
    addBox(g, beamLen, 0.024, flangeD, mat.steelClamp, 0, yMid - 0.168, zMid);
    // Outer lip stiffeners along flanges
    addBox(g, beamLen, 0.044, 0.016, mat.steelClampLt, 0, yMid + 0.158, zOut - sz * 0.008);
    addBox(g, beamLen, 0.044, 0.016, mat.steelClampLt, 0, yMid - 0.158, zOut - sz * 0.008);

    // Vertical welded gusset ribs along C-channel cavity
    var ribXs = [-1.68, -1.42, -1.08, -0.84, -0.60, -0.24, 0.0, 0.24, 0.60, 0.84, 1.08, 1.42, 1.68];
    for (var r = 0; r < ribXs.length; r++) {
      addBox(g, 0.016, 0.312, flangeD - 0.024, mat.steelClampLt, ribXs[r], yMid, zMid + sz * 0.006);
    }

    // End tie-ears & heavy horizontal clamping bolts at x = ±1.73
    for (var sx = -1; sx <= 1; sx += 2) {
      addChamferBox(g, 0.026, 0.36, flangeD + 0.02, 0.012, mat.steelClamp, sx * 1.735, yMid, zMid);
      // Horizontal clamp through-bolt stub pointing inward toward centerline
      addBoltAssembly(g, 0.015, 0.16, true, mat.steelBolt, sx * 1.735, yMid + 0.095, zMid, Math.PI * 0.5, 0, 0);
      addBoltAssembly(g, 0.015, 0.16, true, mat.steelBolt, sx * 1.735, yMid - 0.095, zMid, Math.PI * 0.5, 0, 0);
    }

    // Upper/lower yoke tie-bolt ears & bolts (positioned outside yoke height so zero overlap)
    var boltXs = [-1.25, -0.42, 0.42, 1.25];
    for (var b = 0; b < boltXs.length; b++) {
      var bx = boltXs[b];
      var earY = yMid + sy * 0.205;
      addChamferBox(g, 0.072, 0.068, 0.032, 0.010, mat.steelClampLt, bx, earY, zIn + sz * 0.016);
      // Clamping tie-rod stud
      addBoltAssembly(g, 0.014, 0.14, true, mat.steelBolt, bx, earY, zIn + sz * 0.02, Math.PI * 0.5, 0, 0);
    }

    // Coil-support jacking pads & threaded pressing screws around each main limb
    for (var m = 0; m < MAIN_X.length; m++) {
      var mx = MAIN_X[m];
      var padY = sy > 0 ? 0.836 : -0.836;
      // Support bracket shelf
      addChamferBox(g, 0.22, 0.024, 0.10, 0.010, mat.steelClampLt, mx, padY, zMid + sz * 0.01);
      // 2 jacking screws per pad
      for (var jx = -0.068; jx <= 0.069; jx += 0.136) {
        addCyl(g, 0.014, 0.014, 0.056, 8, mat.brass, mx + jx, padY - sy * 0.012, zMid + sz * 0.02);
        addCyl(g, 0.022, 0.022, 0.014, 6, mat.steelBolt, mx + jx, padY + sy * 0.022, zMid + sz * 0.02);
      }
    }

    // Top clamp: heavy lifting lugs (吊耳) with vermilion safety pin collar
    if (sy > 0) {
      var lugXs = [-1.18, 1.18];
      for (var l = 0; l < lugXs.length; l++) {
        var lx = lugXs[l];
        var lugShape = makePolyShape([
          [-0.065, 0], [0.065, 0], [0.052, 0.125], [0.028, 0.155],
          [-0.028, 0.155], [-0.052, 0.125]
        ]);
        var lugHole = new THREE.Path();
        lugHole.absarc(0, 0.095, 0.028, 0, Math.PI * 2, true);
        lugShape.holes.push(lugHole);
        var lugGeom = makeExtrude(lugShape, 0.026, true, 0.002, 10);
        addMesh(g, lugGeom, mat.steelClampLt, lx, yMid + 0.18, zIn + sz * 0.042);
        // Vermilion safety ring around lifting eye
        addMesh(g, new THREE.TorusGeometry(0.032, 0.006, 8, 14), mat.vermilion, lx, yMid + 0.275, zIn + sz * 0.042);
      }
    }

    // Bottom clamp: heavy base foot pads (支脚 / 垫脚) with slotted anchor flanges
    if (sy < 0) {
      var footXs = [-1.42, -0.42, 0.42, 1.42];
      for (var f = 0; f < footXs.length; f++) {
        var fx = footXs[f];
        // Vertical foot pedestal
        addBox(g, 0.18, 0.11, 0.11, mat.steelClamp, fx, -1.255, zMid);
        // Gusset webs on pedestal
        addBox(g, 0.014, 0.10, 0.13, mat.steelClampLt, fx - 0.075, -1.255, zMid);
        addBox(g, 0.014, 0.10, 0.13, mat.steelClampLt, fx + 0.075, -1.255, zMid);
        // Wide base anchor plate
        addChamferBox(g, 0.24, 0.024, 0.15, 0.012, mat.steelClampLt, fx, -1.322, zMid);
        // 2 anchor bolts per foot pad
        addBoltAssembly(g, 0.011, 0.044, false, mat.steelBolt, fx - 0.088, -1.312, zMid + sz * 0.035);
        addBoltAssembly(g, 0.011, 0.044, false, mat.steelBolt, fx + 0.088, -1.312, zMid + sz * 0.035);
      }
    }

    parts.push({ id: 'clamp', obj: g, ex: [0, sy * 0.88, sz * 1.05] });
  }

  function buildVerticalTiePlates() {
    for (var sz = -1; sz <= 1; sz += 2) {
      var g = new THREE.Group();
      var zPlate = sz * 0.238;

      for (var m = 0; m < MAIN_X.length; m++) {
        var cx = MAIN_X[m];
        // Main non-magnetic steel vertical tie-plate bar
        addBox(g, 0.068, 1.72, 0.012, mat.steelTie, cx, 0, zPlate);
        // Longitudinal raised stiffening ribs on outer face
        addBox(g, 0.010, 1.56, 0.008, mat.steelMachined, cx - 0.024, 0, zPlate + sz * 0.008);
        addBox(g, 0.010, 1.56, 0.008, mat.steelMachined, cx + 0.024, 0, zPlate + sz * 0.008);
        // Insulating epoxy backing strip against core face
        addBox(g, 0.074, 1.60, 0.004, mat.epoxyDuct, cx, 0, zPlate - sz * 0.007);

        // Top and bottom clevis-fork ends + heavy shear pins
        for (var sy = -1; sy <= 1; sy += 2) {
          var py = sy * 0.875;
          addChamferBox(g, 0.092, 0.11, 0.018, 0.014, mat.steelClampLt, cx, py, zPlate + sz * 0.003);
          // Heavy shear pin + circlip
          addCyl(g, 0.020, 0.020, 0.034, 12, mat.steelBolt, cx, py, zPlate + sz * 0.006, Math.PI * 0.5, 0, 0);
          addCyl(g, 0.025, 0.025, 0.006, 12, mat.steelDark, cx, py, zPlate + sz * 0.020, Math.PI * 0.5, 0, 0);
        }

        // Mid-height clamping keeper brackets
        var keepYs = [-0.46, 0.0, 0.46];
        for (var k = 0; k < keepYs.length; k++) {
          addBox(g, 0.088, 0.034, 0.016, mat.steelClamp, cx, keepYs[k], zPlate + sz * 0.006);
          addBoltAssembly(g, 0.007, 0.022, false, mat.steelBolt, cx - 0.032, keepYs[k], zPlate + sz * 0.010, Math.PI * 0.5, 0, 0);
          addBoltAssembly(g, 0.007, 0.022, false, mat.steelBolt, cx + 0.032, keepYs[k], zPlate + sz * 0.010, Math.PI * 0.5, 0, 0);
        }
      }

      parts.push({ id: 'clamp', obj: g, ex: [0, 0, sz * 1.12] });
    }
  }

  function buildClampGroups() {
    for (var sy = -1; sy <= 1; sy += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        buildYokeClampBeam(sy, sz);
      }
    }
    buildVerticalTiePlates();
  }

  // =========================================================================
  // 11. PART 7: MAGNETIC FLUX SHIELDS (id = 'shield')
  //     Laminated silicon-steel flux shunts mounted on outer clamp faces
  // =========================================================================
  function buildShieldGroups() {
    for (var sy = -1; sy <= 1; sy += 2) {
      var yMid = sy * 1.02;
      for (var sz = -1; sz <= 1; sz += 2) {
        var g = new THREE.Group();
        var zBase = sz * 0.382;
        var zFront = sz * 0.436;
        var zMid = (zBase + zFront) * 0.5;
        var frameW = 2.66;
        var frameH = 0.28;

        // Aluminum / non-magnetic mounting backplate with beveled edges
        addChamferBox(g, frameW, frameH, 0.012, 0.016, mat.shieldFrame, 0, yMid, zBase + sz * 0.006);

        // Top and bottom structural perimeter rails
        addBox(g, frameW, 0.024, 0.048, mat.shieldFrame, 0, yMid + frameH * 0.5 - 0.012, zMid);
        addBox(g, frameW, 0.024, 0.048, mat.shieldFrame, 0, yMid - frameH * 0.5 + 0.012, zMid);

        // 4 standoff mounting brackets connecting shield to yoke clamp face
        var stXs = [-1.22, -0.42, 0.42, 1.22];
        for (var i = 0; i < stXs.length; i++) {
          var sx = stXs[i];
          addBox(g, 0.048, 0.24, 0.022, mat.steelClampLt, sx, yMid, zBase - sz * 0.008);
          addBoltAssembly(g, 0.009, 0.042, false, mat.steelBolt, sx, yMid + 0.095, zMid, Math.PI * 0.5, 0, 0);
          addBoltAssembly(g, 0.009, 0.042, false, mat.steelBolt, sx, yMid - 0.095, zMid, Math.PI * 0.5, 0, 0);
        }

        // 3 Segmented edge-stacked silicon-steel magnetic shunt packets (aligned with A, B, C phases)
        for (var m = 0; m < MAIN_X.length; m++) {
          var mx = MAIN_X[m];
          var packW = 0.66;
          var nStrips = 9;
          var stripW = (packW - 0.04) / nStrips;

          for (var k = 0; k < nStrips; k++) {
            var kx = mx - (packW - 0.04) * 0.5 + (k + 0.5) * stripW;
            var sMat = (k % 2 === 0) ? mat.steelStepA : mat.steelStepB;
            addBox(g, stripW - 0.004, 0.218, 0.036, sMat, kx, yMid, zMid + sz * 0.006);
          }

          // Copper anti-eddy-current clamping straps across each shunt packet
          addBox(g, packW + 0.01, 0.022, 0.010, mat.copper, mx, yMid + 0.072, zFront);
          addBox(g, packW + 0.01, 0.022, 0.010, mat.copper, mx, yMid - 0.072, zFront);

          // Insulated end-retainer clamps + hex bolts on left/right of each packet
          for (var side = -1; side <= 1; side += 2) {
            var rx = mx + side * (packW * 0.5 + 0.014);
            addBox(g, 0.022, 0.236, 0.042, mat.epoxyDark, rx, yMid, zMid + sz * 0.004);
            addBoltAssembly(g, 0.008, 0.052, false, mat.brass, rx, yMid + 0.072, zMid + sz * 0.010, Math.PI * 0.5, 0, 0);
            addBoltAssembly(g, 0.008, 0.052, false, mat.brass, rx, yMid - 0.072, zMid + sz * 0.010, Math.PI * 0.5, 0, 0);
          }
        }

        // End copper flux-equalizing shunts at outer edges of shield frame
        for (var exSide = -1; exSide <= 1; exSide += 2) {
          addChamferBox(g, 0.056, 0.22, 0.016, 0.008, mat.shieldPlate, exSide * 1.29, yMid, zMid + sz * 0.014);
        }

        parts.push({ id: 'shield', obj: g, ex: [0, sy * 0.96, sz * 1.48] });
      }
    }
  }

  // =========================================================================
  // 12. PART 8: CORE GROUNDING STRIP & INSULATED LEAD (id = 'ground')
  //     Single-point copper grounding tongue, ribbed ceramic standoff,
  //     vermilion ground-point collar, curved copper lead & earthing lug
  // =========================================================================
  function buildGroundGroup() {
    var g = new THREE.Group();
    var gx = -1.25;

    // 1) Thin copper grounding strip inserted into top-left yoke central oil duct (z = 0)
    //    Cleanly clears yoke steel (inside [-0.018, +0.018] duct gap)
    addBox(g, 0.042, 0.36, 0.004, mat.copper, gx, 1.09, 0.004);
    // Insulating Nomex/epoxy protective sleeve where strip emerges from top yoke
    addBox(g, 0.050, 0.075, 0.012, mat.epoxyDuct, gx, 1.195, 0.004);
    // Crimped brass top tab + bolt connecting strip to flexible lead
    addChamferBox(g, 0.048, 0.044, 0.012, 0.006, mat.brass, gx, 1.285, 0.006);
    addBoltAssembly(g, 0.007, 0.022, true, mat.steelBolt, gx, 1.285, 0.008, Math.PI * 0.5, 0, 0);

    // 2) Insulated standoff bushing mounted above top-front clamp beam (y >= 1.215)
    var insX = -1.25;
    var insY = 1.215;
    var insZ = 0.305;

    // Mounting base flange + 4 corner bolts
    addChamferBox(g, 0.105, 0.016, 0.095, 0.012, mat.steelClampLt, insX, insY + 0.008, insZ);
    var fOff = [[-0.036, -0.032], [0.036, -0.032], [-0.036, 0.032], [0.036, 0.032]];
    for (var fi = 0; fi < fOff.length; fi++) {
      addBoltAssembly(g, 0.006, 0.024, false, mat.steelBolt, insX + fOff[fi][0], insY + 0.016, insZ + fOff[fi][1]);
    }

    // Vermilion single-point ground identification collar at insulator base
    addCyl(g, 0.034, 0.038, 0.020, 14, mat.vermilion, insX, insY + 0.026, insZ);

    // Ribbed ceramic standoff insulator (LatheGeometry, 14 segments)
    var lathePts = [
      new THREE.Vector2(0.026, 0.000),
      new THREE.Vector2(0.028, 0.018),
      new THREE.Vector2(0.042, 0.030),
      new THREE.Vector2(0.025, 0.042),
      new THREE.Vector2(0.025, 0.056),
      new THREE.Vector2(0.042, 0.068),
      new THREE.Vector2(0.025, 0.080),
      new THREE.Vector2(0.025, 0.094),
      new THREE.Vector2(0.040, 0.106),
      new THREE.Vector2(0.024, 0.118),
      new THREE.Vector2(0.022, 0.140),
      new THREE.Vector2(0.000, 0.140)
    ];
    var insGeom = new THREE.LatheGeometry(lathePts, 14);
    addMesh(g, insGeom, mat.ceramic, insX, insY + 0.036, insZ);

    // Top copper terminal cap + clamping saddle on standoff insulator
    var capY = insY + 0.186;
    addCyl(g, 0.024, 0.026, 0.022, 12, mat.copper, insX, capY, insZ);
    addBox(g, 0.046, 0.022, 0.034, mat.brass, insX, capY + 0.018, insZ);
    addBoltAssembly(g, 0.007, 0.034, false, mat.steelBolt, insX, capY + 0.024, insZ);

    // 3) Curved flexible copper grounding lead (TubeGeometry along GroundLeadCurve)
    var leadPts = [
      new THREE.Vector3(gx, 1.292, 0.012),
      new THREE.Vector3(gx, 1.375, 0.085),
      new THREE.Vector3(gx, 1.425, 0.205),
      new THREE.Vector3(insX, capY + 0.018, insZ),
      new THREE.Vector3(-1.42, 1.445, 0.325),
      new THREE.Vector3(-1.58, 1.440, 0.335)
    ];
    var leadCurve = new GroundLeadCurve(leadPts);
    var leadGeom = new THREE.TubeGeometry(leadCurve, 28, 0.011, 10, false);
    addMesh(g, leadGeom, mat.copper, 0, 0, 0);

    // Braided copper strain-relief rings along the curved lead
    var ringTs = [0.12, 0.28, 0.44, 0.72, 0.88];
    var tang = new THREE.Vector3();
    var upVec = new THREE.Vector3(0, 1, 0);
    var qRing = new THREE.Quaternion();
    for (var ri = 0; ri < ringTs.length; ri++) {
      var pt = leadCurve.getPoint(ringTs[ri]);
      leadCurve.spline.getTangent(ringTs[ri], tang);
      qRing.setFromUnitVectors(upVec, tang);
      var rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.016, 10), mat.copperDark);
      rMesh.position.copy(pt);
      rMesh.quaternion.copy(qRing);
      g.add(rMesh);
    }

    // 4) External bolted copper earthing terminal lug & grounding busbar tab
    var lugX = -1.62;
    var lugY = 1.440;
    var lugZ = 0.335;
    addCyl(g, 0.017, 0.017, 0.044, 10, mat.copperDark, lugX + 0.032, lugY, lugZ, 0, 0, Math.PI * 0.5);
    addChamferBox(g, 0.072, 0.056, 0.014, 0.010, mat.copper, lugX - 0.018, lugY, lugZ);
    // Earthing bolt + brass washer + vermilion lock-tag
    addBoltAssembly(g, 0.009, 0.034, true, mat.brass, lugX - 0.026, lugY, lugZ, Math.PI * 0.5, 0, 0);
    addBox(g, 0.022, 0.044, 0.005, mat.vermilion, lugX - 0.058, lugY, lugZ + 0.008);

    parts.push({ id: 'ground', obj: g, ex: [-0.30, 1.24, 0.72] });
  }

  // =========================================================================
  // 13. ASSEMBLE ALL PARTS
  // =========================================================================
  buildMainLimbGroups();
  buildSideLimbGroups();
  buildYokeGroups();
  buildStepLapGroups();
  buildExtractedLaminations();
  buildCoolingDuctGroups();
  buildClampGroups();
  buildShieldGroups();
  buildGroundGroup();

  return parts;
};
