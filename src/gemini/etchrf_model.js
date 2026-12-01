window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Plasma Etcher RF Power Delivery Chain - Procedural 3D Exploded Model (Three.js r128 UMD)
// Subsystems: RF Generator, Pulsed Bias Supply, Impedance Match Network, V-I Probe, Coaxial Cables, Remote Plasma Source
window.GEMINI_MODELS.etchrf = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Crisp legibility on both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    chassisLight: stdMat(0xb2beca, 0.34, 0.62),
    chassisMid: stdMat(0x8c9baa, 0.40, 0.56),
    chassisDark: stdMat(0x5b6b7c, 0.48, 0.40),
    biasBody: stdMat(0x7c92a8, 0.38, 0.54),
    biasFace: stdMat(0x667d94, 0.42, 0.44),
    heatsink: stdMat(0xbecad6, 0.26, 0.82),
    aluminum: stdMat(0xc8d2dc, 0.24, 0.84),
    steel: stdMat(0x9ca8b6, 0.30, 0.80),
    copper: stdMat(0xd68452, 0.24, 0.86),
    copperDark: stdMat(0xb66c40, 0.32, 0.78),
    silverCopper: stdMat(0xdce2e8, 0.18, 0.90),
    brass: stdMat(0xd6b25a, 0.25, 0.84),
    ceramic: stdMat(0xe4e9ee, 0.28, 0.06),
    ferrite: stdMat(0x505c6a, 0.54, 0.26),
    jacketMain: stdMat(0x4c5866, 0.56, 0.12),
    jacketBias: stdMat(0x547490, 0.52, 0.14),
    jacketFeed: stdMat(0xc09268, 0.34, 0.62),
    jacketTelem: stdMat(0xc6985a, 0.48, 0.16),
    screenBg: stdMat(0x3c5870, 0.22, 0.20),
    ledGreen: stdMat(0x58cc8c, 0.30, 0.10),
    ledAmber: stdMat(0xe4a64a, 0.30, 0.10),
    ledCyan: stdMat(0x5cc0e6, 0.24, 0.16),
    pcb: stdMat(0x3e8c6c, 0.44, 0.10),
    motorBody: stdMat(0x586676, 0.46, 0.52),
    rubber: stdMat(0x4a525c, 0.72, 0.06)
  };

  // ---------------------------------------------------------------------------
  // Custom Curve Class (ES6 class extends THREE.Curve, r128 compatible)
  // ---------------------------------------------------------------------------
  class HelixCurve extends THREE.Curve {
    constructor(radius, height, turns, startAngle) {
      super();
      this.radius = radius;
      this.height = height;
      this.turns = turns;
      this.startAngle = startAngle || 0;
    }

    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var angle = this.startAngle + t * Math.PI * 2 * this.turns;
      var x = Math.cos(angle) * this.radius;
      var y = (t - 0.5) * this.height;
      var z = Math.sin(angle) * this.radius;
      return target.set(x, y, z);
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Instancing Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function makeBox(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCyl(rTop, rBot, h, segs, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz }
  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      _pos.set(it.x || 0, it.y || 0, it.z || 0);
      if (it.rx || it.ry || it.rz) {
        _euler.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _quat.setFromEuler(_euler);
      } else {
        _quat.set(0, 0, 0, 1);
      }
      _scale.set(
        it.sx !== undefined ? it.sx : 1,
        it.sy !== undefined ? it.sy : 1,
        it.sz !== undefined ? it.sz : 1
      );
      _mat4.compose(_pos, _quat, _scale);
      mesh.setMatrixAt(i, _mat4);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  // Rounded rectangle shape in XY plane
  function createRoundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);
    var shape = new THREE.Shape();
    shape.moveTo(-hw + rr, -hh);
    shape.lineTo(hw - rr, -hh);
    if (rr > 0) shape.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    shape.lineTo(hw, hh - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hh, hw - rr, hh);
    shape.lineTo(-hw + rr, hh);
    if (rr > 0) shape.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    shape.lineTo(-hw, -hh + rr);
    if (rr > 0) shape.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    shape.closePath();
    return shape;
  }

  // Extruded horizontal plate spanning Y in [yBottom, yBottom + thick]
  function createHorizontalPlateGeo(w, thick, d, r, yBottom, bevel) {
    var b = bevel || 0;
    var useB = b > 0 && thick > b * 2.2;
    var shape = createRoundedRectShape(
      useB ? w - b * 2 : w,
      useB ? d - b * 2 : d,
      Math.max(0, (r || 0) - (useB ? b : 0))
    );
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: useB ? thick - b * 2 : thick,
      bevelEnabled: useB,
      bevelThickness: useB ? b : 0,
      bevelSize: useB ? b : 0,
      bevelSegments: useB ? 2 : 0,
      curveSegments: 5
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (useB ? b : 0), 0);
    return geo;
  }

  // Shared unit geometries for InstancedMesh
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_HEX = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);

  // Build a machined flanged RF bulkhead connector (7/16 DIN or HN/N-type)
  // Oriented along local +Y from y = 0 (mounting face) to y = totalLen
  function buildRfBulkhead(scaleFactor, matBody) {
    var g = new THREE.Group();
    var s = scaleFactor || 1.0;

    // Square mounting flange with 4 corner bolts
    g.add(makeBox(0.115 * s, 0.014 * s, 0.115 * s, matBody || MAT.aluminum, 0, 0.007 * s, 0));
    var bolts = [];
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var bz = -1; bz <= 1; bz += 2) {
        bolts.push({
          x: bx * 0.042 * s,
          y: 0.017 * s,
          z: bz * 0.042 * s,
          sx: 0.010 * s,
          sy: 0.010 * s,
          sz: 0.010 * s
        });
      }
    }
    g.add(buildInstanced(GEO_HEX, MAT.steel, bolts));

    // Threaded barrel, hex coupling collar, PTFE dielectric & gold center pin
    g.add(makeCyl(0.036 * s, 0.036 * s, 0.038 * s, 16, MAT.steel, 0, 0.033 * s, 0));
    g.add(makeCyl(0.042 * s, 0.042 * s, 0.022 * s, 6, MAT.brass, 0, 0.062 * s, 0));
    g.add(makeCyl(0.030 * s, 0.030 * s, 0.026 * s, 16, MAT.aluminum, 0, 0.084 * s, 0));
    g.add(makeCyl(0.021 * s, 0.021 * s, 0.014 * s, 14, MAT.ceramic, 0, 0.092 * s, 0));
    g.add(makeCyl(0.009 * s, 0.009 * s, 0.022 * s, 10, MAT.brass, 0, 0.096 * s, 0));

    return g;
  }

  // Helper to orient a +Y-aligned sub-group along a cardinal axis ('+X','-X','+Y','-Y','+Z','-Z')
  function orientPlusYTo(obj, dir) {
    if (dir === '+X') obj.rotation.set(0, 0, -Math.PI * 0.5);
    else if (dir === '-X') obj.rotation.set(0, 0, Math.PI * 0.5);
    else if (dir === '-Y') obj.rotation.set(Math.PI, 0, 0);
    else if (dir === '+Z') obj.rotation.set(Math.PI * 0.5, 0, 0);
    else if (dir === '-Z') obj.rotation.set(-Math.PI * 0.5, 0, 0);
    return obj;
  }

  // ===========================================================================
  // Master Parametric Anchor Coordinates (assembled fits within ~3.2 x 1.2 x 2.1)
  // ===========================================================================
  var GEN_POS = { x: -0.82, y: -0.40, z: 0.16 };
  var GEN_W = 1.44;
  var GEN_H = 0.44;
  var GEN_D = 1.06;

  var BIAS_POS = { x: -0.90, y: 0.15, z: 0.14 };
  var BIAS_W = 1.06;
  var BIAS_H = 0.50;
  var BIAS_D = 0.90;

  var MATCH_POS = { x: 0.88, y: 0.02, z: -0.52 };
  var MATCH_W = 1.24;
  var MATCH_H = 0.68;
  var MATCH_D = 0.94;

  var PROBE_POS = { x: 0.88, y: -0.06, z: 0.20 };
  var RPS_POS = { x: 0.88, y: -0.26, z: 0.82 };

  // ===========================================================================
  // 1. GENERATOR: 19-Inch 3U Rackmount RF Power Generator
  // ===========================================================================
  function buildGenerator() {
    var group = new THREE.Group();
    group.name = 'RF_Generator_19in';
    group.position.set(GEN_POS.x, GEN_POS.y, GEN_POS.z);

    var hw = GEN_W * 0.5;
    var hh = GEN_H * 0.5;
    var hd = GEN_D * 0.5;

    // Main chassis body
    group.add(makeBox(GEN_W, GEN_H, GEN_D, MAT.chassisMid, 0, 0, 0));

    // Top sheet-metal lid with subtle bevel & embossed stiffening ribs
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalPlateGeo(GEN_W - 0.02, 0.022, GEN_D - 0.02, 0.018, hh - 0.008, 0.004),
      MAT.chassisLight
    )));

    // 4 rubber isolation feet under chassis (y = -0.26 to -0.22)
    var feet = [];
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        feet.push({
          x: fx * (hw - 0.14),
          y: -hh - 0.020,
          z: fz * (hd - 0.14),
          sx: 0.055,
          sy: 0.040,
          sz: 0.055
        });
      }
    }
    group.add(buildInstanced(GEO_CYL, MAT.rubber, feet));

    // 19-inch front rack bezel plate & mounting ears
    var earW = GEN_W + 0.16;
    group.add(makeBox(earW, GEN_H + 0.012, 0.032, MAT.chassisLight, 0, 0, hd + 0.016));
    // Recessed dark front instrument face
    group.add(makeBox(GEN_W - 0.08, GEN_H - 0.06, 0.018, MAT.chassisDark, 0, 0, hd + 0.028));

    // Rack-ear mounting slots & screws (left & right)
    var earDetails = [];
    var earScrews = [];
    for (var es = -1; es <= 1; es += 2) {
      var ex = es * (hw + 0.042);
      for (var er = -1; er <= 1; er += 2) {
        earDetails.push({ x: ex, y: er * 0.145, z: hd + 0.033, sx: 0.034, sy: 0.020, sz: 0.008 });
        earScrews.push({ x: ex, y: er * 0.145, z: hd + 0.038, sx: 0.011, sy: 0.010, sz: 0.011, rx: Math.PI * 0.5 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisDark, earDetails));
    group.add(buildInstanced(GEO_HEX, MAT.steel, earScrews));

    // Twin front rack pull handles (left & right)
    for (var hs = -1; hs <= 1; hs += 2) {
      var hx = hs * (hw - 0.02);
      group.add(makeCyl(0.012, 0.012, 0.062, 10, MAT.aluminum, hx, 0.135, hd + 0.058, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.012, 0.012, 0.062, 10, MAT.aluminum, hx, -0.135, hd + 0.058, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.014, 0.014, 0.295, 12, MAT.aluminum, hx, 0, hd + 0.086, 0, 0, 0));
    }

    // Front Panel: Recessed OLED/LCD Readout Screen (left-center)
    group.add(makeBox(0.46, 0.24, 0.014, MAT.steel, -0.32, 0.01, hd + 0.037));
    group.add(makeBox(0.42, 0.20, 0.010, MAT.screenBg, -0.32, 0.01, hd + 0.041));
    // Telemetry bars inside readout screen
    var barItems = [];
    for (var bi = 0; bi < 8; bi++) {
      barItems.push({
        x: -0.46 + bi * 0.034,
        y: -0.02 + (bi % 3) * 0.016,
        z: hd + 0.047,
        sx: 0.020,
        sy: 0.042 + (bi % 4) * 0.018,
        sz: 0.004
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.ledCyan, barItems));

    // Front Panel: Keypad buttons, rotary setpoint encoder dial, status LEDs, power breaker
    var keyBtns = [];
    for (var kr = 0; kr < 2; kr++) {
      for (var kc = 0; kc < 4; kc++) {
        keyBtns.push({
          x: 0.00 + kc * 0.068,
          y: 0.075 - kr * 0.062,
          z: hd + 0.043,
          sx: 0.046,
          sy: 0.036,
          sz: 0.016
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisLight, keyBtns));

    // Rotary encoder knob with knurled ring
    group.add(makeCyl(0.048, 0.052, 0.034, 20, MAT.aluminum, 0.06, -0.09, hd + 0.052, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.036, 0.036, 0.014, 16, MAT.chassisDark, 0.06, -0.09, hd + 0.066, Math.PI * 0.5, 0, 0));

    // Status LED indicators (RF ON amber, READY green, INTERLOCK green)
    group.add(makeCyl(0.013, 0.013, 0.012, 10, MAT.ledAmber, 0.20, -0.065, hd + 0.043, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.013, 0.013, 0.012, 10, MAT.ledGreen, 0.20, -0.105, hd + 0.043, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.013, 0.013, 0.012, 10, MAT.ledCyan, 0.25, -0.085, hd + 0.043, Math.PI * 0.5, 0, 0));

    // Front-right intake ventilation louver grille + main breaker switch
    var frontVents = [];
    for (var vr = 0; vr < 7; vr++) {
      for (var vc = 0; vc < 3; vc++) {
        frontVents.push({
          x: 0.37 + vc * 0.095,
          y: -0.115 + vr * 0.038,
          z: hd + 0.039,
          sx: 0.072,
          sy: 0.016,
          sz: 0.008
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.rubber, frontVents));
    // Key interlock barrel
    group.add(makeCyl(0.022, 0.022, 0.020, 14, MAT.steel, -0.60, -0.09, hd + 0.044, Math.PI * 0.5, 0, 0));
    group.add(makeBox(0.006, 0.022, 0.008, MAT.chassisDark, -0.60, -0.09, hd + 0.055));

    // Side cooling vent slots + rack slide rails + top ventilation perforations
    var ventSlots = [];
    var sideRails = [];
    for (var s = -1; s <= 1; s += 2) {
      sideRails.push({ x: s * (hw + 0.012), y: 0, z: -0.02, sx: 0.024, sy: 0.068, sz: GEN_D - 0.14 });
      for (var vi = -5; vi <= 5; vi++) {
        ventSlots.push({ x: s * (hw + 0.004), y: 0.11, z: vi * 0.078, sx: 0.008, sy: 0.075, sz: 0.036 });
        ventSlots.push({ x: s * (hw + 0.004), y: -0.11, z: vi * 0.078, sx: 0.008, sy: 0.075, sz: 0.036 });
      }
    }
    // Top ventilation matrix
    for (var tx = -5; tx <= 5; tx++) {
      for (var tz = -4; tz <= 4; tz++) {
        if (Math.abs(tx) <= 1 && Math.abs(tz) <= 1) continue;
        ventSlots.push({ x: tx * 0.105, y: hh + 0.015, z: tz * 0.095, sx: 0.064, sy: 0.006, sz: 0.024 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisDark, ventSlots));
    group.add(buildInstanced(GEO_BOX, MAT.steel, sideRails));

    // Top cover perimeter screws
    var topScrews = [];
    for (var sx = -2; sx <= 2; sx++) {
      topScrews.push({ x: sx * 0.30, y: hh + 0.016, z: hd - 0.05, sx: 0.010, sy: 0.006, sz: 0.010 });
      topScrews.push({ x: sx * 0.30, y: hh + 0.016, z: -hd + 0.05, sx: 0.010, sy: 0.006, sz: 0.010 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.steel, topScrews));

    // Rear Panel (-Z): Dual axial cooling fans, RF Output 7/16 DIN Bulkhead, AC & Control I/O
    // Dual rear fan assemblies on left-rear
    for (var fi = 0; fi < 2; fi++) {
      var fanX = -0.44 + fi * 0.34;
      group.add(makeBox(0.28, 0.28, 0.016, MAT.chassisDark, fanX, 0, -hd - 0.008));
      group.add(makeCyl(0.125, 0.125, 0.018, 20, MAT.rubber, fanX, 0, -hd - 0.010, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.036, 0.036, 0.022, 12, MAT.steel, fanX, 0, -hd - 0.014, Math.PI * 0.5, 0, 0));
      // Concentric wire guard rings
      var guard1 = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.005, 6, 20), MAT.aluminum));
      guard1.position.set(fanX, 0, -hd - 0.022);
      group.add(guard1);
      var guard2 = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.005, 6, 16), MAT.aluminum));
      guard2.position.set(fanX, 0, -hd - 0.022);
      group.add(guard2);
    }

    // Rear Main RF Output Bulkhead (7/16 DIN) at local (+0.40, 0, -hd) -> world (-0.42, -0.40, -0.37)
    var rfOut = buildRfBulkhead(1.12, MAT.aluminum);
    orientPlusYTo(rfOut, '-Z');
    rfOut.position.set(0.40, 0.0, -hd);
    group.add(rfOut);

    // Rear AC mains inlet, DB-25 remote control port, water cooling quick-connects & ground stud
    group.add(makeBox(0.13, 0.09, 0.024, MAT.rubber, 0.14, -0.10, -hd - 0.012));
    group.add(makeBox(0.16, 0.055, 0.020, MAT.steel, 0.14, 0.09, -hd - 0.010));
    group.add(makeCyl(0.022, 0.022, 0.052, 12, MAT.brass, 0.58, 0.09, -hd - 0.026, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.022, 0.022, 0.052, 12, MAT.brass, 0.58, -0.09, -hd - 0.026, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.012, 0.012, 0.032, 8, MAT.copper, 0.65, -0.16, -hd - 0.016, Math.PI * 0.5, 0, 0));

    return group;
  }

  // ===========================================================================
  // 2. BIAS: Pulsed / Bias RF Power Supply (Distinct Narrower Finned Chassis)
  // ===========================================================================
  function buildBiasSupply() {
    var group = new THREE.Group();
    group.name = 'Pulsed_Bias_Power_Supply';
    group.position.set(BIAS_POS.x, BIAS_POS.y, BIAS_POS.z);

    var hw = BIAS_W * 0.5;
    var hh = BIAS_H * 0.5;
    var hd = BIAS_D * 0.5;

    // Main stepped bench/modular enclosure (distinct steel-blue-pewter finish)
    group.add(makeBox(BIAS_W, BIAS_H, BIAS_D, MAT.biasBody, 0, 0, 0));
    // Chamfered upper crown deck
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalPlateGeo(BIAS_W - 0.08, 0.042, BIAS_D - 0.06, 0.026, hh - 0.004, 0.008),
      MAT.chassisLight
    )));

    // 4 rubber feet resting cleanly just above generator top (y = -0.32 to -0.25)
    var feet = [];
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        feet.push({
          x: fx * (hw - 0.12),
          y: -hh - 0.032,
          z: fz * (hd - 0.12),
          sx: 0.048,
          sy: 0.064,
          sz: 0.048
        });
      }
    }
    group.add(buildInstanced(GEO_CYL, MAT.rubber, feet));

    // Heavy extruded aluminum heatsink fins along BOTH side walls (signature visual difference)
    var finItems = [];
    var finCount = 13;
    for (var side = -1; side <= 1; side += 2) {
      // Base backing plate
      group.add(makeBox(0.018, BIAS_H - 0.06, BIAS_D - 0.12, MAT.chassisDark, side * (hw + 0.009), 0, 0));
      for (var fi = 0; fi < finCount; fi++) {
        var fz = -hd + 0.10 + (fi / (finCount - 1)) * (BIAS_D - 0.20);
        finItems.push({
          x: side * (hw + 0.038),
          y: 0,
          z: fz,
          sx: 0.048,
          sy: BIAS_H - 0.07,
          sz: 0.016
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.heatsink, finItems));

    // Twin top carrying / lifting rails
    for (var rx = -1; rx <= 1; rx += 2) {
      var tx = rx * (hw - 0.16);
      group.add(makeCyl(0.013, 0.013, 0.056, 10, MAT.steel, tx, hh + 0.058, -0.22, 0, 0, 0));
      group.add(makeCyl(0.013, 0.013, 0.056, 10, MAT.steel, tx, hh + 0.058, 0.22, 0, 0, 0));
      group.add(makeCyl(0.014, 0.014, 0.48, 12, MAT.aluminum, tx, hh + 0.084, 0, Math.PI * 0.5, 0, 0));
    }

    // Distinct Front Control Console (+Z): dual-tier frame, waveform monitor, pulse dials & BNC sync
    group.add(makeBox(BIAS_W + 0.02, BIAS_H + 0.01, 0.028, MAT.biasFace, 0, 0, hd + 0.014));
    group.add(makeBox(BIAS_W - 0.08, BIAS_H - 0.08, 0.016, MAT.chassisDark, 0, 0, hd + 0.026));

    // Upper wide pulse-duty-cycle display window
    group.add(makeBox(0.62, 0.145, 0.012, MAT.steel, -0.11, 0.11, hd + 0.035));
    group.add(makeBox(0.58, 0.112, 0.008, MAT.screenBg, -0.11, 0.11, hd + 0.039));
    // Square-wave pulse graphic relief bars on display
    var pulseBars = [
      { x: -0.32, y: 0.11, z: hd + 0.044, sx: 0.075, sy: 0.052, sz: 0.004 },
      { x: -0.17, y: 0.11, z: hd + 0.044, sx: 0.075, sy: 0.052, sz: 0.004 },
      { x: -0.02, y: 0.11, z: hd + 0.044, sx: 0.075, sy: 0.052, sz: 0.004 },
      { x: 0.11, y: 0.095, z: hd + 0.044, sx: 0.060, sy: 0.022, sz: 0.004 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.ledAmber, pulseBars));

    // High-voltage enable amber bezel & switch on upper-right
    group.add(makeBox(0.18, 0.145, 0.016, MAT.copperDark, 0.34, 0.11, hd + 0.036));
    group.add(makeCyl(0.030, 0.032, 0.026, 16, MAT.ledAmber, 0.34, 0.11, hd + 0.048, Math.PI * 0.5, 0, 0));

    // Lower front row: 3 precision rotary dials (Voltage, Freq, Duty) + 2 BNC Sync jacks
    var dialXs = [-0.34, -0.14, 0.06];
    for (var di = 0; di < dialXs.length; di++) {
      group.add(makeCyl(0.040, 0.044, 0.028, 18, MAT.aluminum, dialXs[di], -0.09, hd + 0.046, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.026, 0.026, 0.012, 14, MAT.biasFace, dialXs[di], -0.09, hd + 0.058, Math.PI * 0.5, 0, 0));
    }
    // Front BNC Sync In / Trigger Out ports
    for (var bj = 0; bj < 2; bj++) {
      var bx = 0.24 + bj * 0.11;
      group.add(makeCyl(0.018, 0.018, 0.032, 12, MAT.steel, bx, -0.075, hd + 0.046, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.011, 0.011, 0.012, 10, MAT.ceramic, bx, -0.075, hd + 0.060, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.010, 0.010, 0.010, 10, MAT.ledGreen, bx, -0.14, hd + 0.040, Math.PI * 0.5, 0, 0));
    }

    // Rear Panel (-Z): HV Pulsed RF Output Bulkhead at local (+0.28, 0.0, -hd) -> world (-0.62, +0.15, -0.31)
    var hvOut = buildRfBulkhead(0.92, MAT.brass);
    orientPlusYTo(hvOut, '-Z');
    hvOut.position.set(0.28, 0.0, -hd);
    group.add(hvOut);

    // Rear exhaust fan & interlock/power module
    group.add(makeBox(0.26, 0.26, 0.016, MAT.chassisDark, -0.24, 0.0, -hd - 0.008));
    group.add(makeCyl(0.11, 0.11, 0.018, 18, MAT.rubber, -0.24, 0.0, -hd - 0.010, Math.PI * 0.5, 0, 0));
    var bGuard = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.005, 6, 18), MAT.aluminum));
    bGuard.position.set(-0.24, 0.0, -hd - 0.020);
    group.add(bGuard);
    group.add(makeBox(0.12, 0.08, 0.022, MAT.rubber, 0.04, -0.12, -hd - 0.011));
    group.add(makeBox(0.14, 0.05, 0.018, MAT.steel, 0.04, 0.11, -hd - 0.009));

    return group;
  }

  // ===========================================================================
  // 3A. MATCH PART 1: Impedance Matching Network Chassis + Exposed RF Internals
  // Vacuum variable capacitors, silver-plated helical inductor coil, stepper motors & busbars
  // ===========================================================================
  function buildMatchBody() {
    var group = new THREE.Group();
    group.name = 'RF_Match_Network_Body';
    group.position.set(MATCH_POS.x, MATCH_POS.y, MATCH_POS.z);

    var hw = MATCH_W * 0.5;
    var hh = MATCH_H * 0.5;
    var hd = MATCH_D * 0.5;
    var wallT = 0.036;

    // Open-top RF-shielded machined aluminum enclosure (floor + 4 walls)
    group.add(makeBox(MATCH_W, wallT, MATCH_D, MAT.chassisMid, 0, -hh + wallT * 0.5, 0));
    // Left wall (-X)
    group.add(makeBox(wallT, MATCH_H - wallT, MATCH_D, MAT.chassisMid, -hw + wallT * 0.5, wallT * 0.5, 0));
    // Right wall (+X)
    group.add(makeBox(wallT, MATCH_H - wallT, MATCH_D, MAT.chassisMid, hw - wallT * 0.5, wallT * 0.5, 0));
    // Rear wall (-Z)
    group.add(makeBox(MATCH_W - wallT * 2, MATCH_H - wallT, wallT, MAT.chassisMid, 0, wallT * 0.5, -hd + wallT * 0.5));
    // Front wall (+Z) - slightly lower or removable inspection plate via onExplode
    var frontWall = new THREE.Group();
    frontWall.add(makeBox(MATCH_W - wallT * 2, MATCH_H - wallT, wallT, MAT.chassisLight, 0, wallT * 0.5, hd - wallT * 0.5));
    // Front RF Output Flange (7/16 DIN) at local (0, -0.08, +hd) -> world (+0.88, -0.06, -0.05)
    var matchOut = buildRfBulkhead(1.06, MAT.aluminum);
    orientPlusYTo(matchOut, '+Z');
    matchOut.position.set(0.0, -0.08, hd);
    frontWall.add(matchOut);
    // Front-right V-I Telemetry SMA/BNC jack at local (+0.36, +0.08, +hd) -> world (+1.24, +0.10, -0.05)
    var telemJack = buildRfBulkhead(0.46, MAT.brass);
    orientPlusYTo(telemJack, '+Z');
    telemJack.position.set(0.36, 0.08, hd);
    frontWall.add(telemJack);
    // Front status LED bar
    frontWall.add(makeBox(0.22, 0.042, 0.012, MAT.chassisDark, -0.36, 0.16, hd + 0.006));
    frontWall.add(makeCyl(0.011, 0.011, 0.012, 10, MAT.ledGreen, -0.42, 0.16, hd + 0.010, Math.PI * 0.5, 0, 0));
    frontWall.add(makeCyl(0.011, 0.011, 0.012, 10, MAT.ledAmber, -0.36, 0.16, hd + 0.010, Math.PI * 0.5, 0, 0));
    frontWall.add(makeCyl(0.011, 0.011, 0.012, 10, MAT.ledCyan, -0.30, 0.16, hd + 0.010, Math.PI * 0.5, 0, 0));
    group.add(frontWall);

    // Upper RF gasket lip along all 4 walls (where removable cover mates)
    var lipItems = [
      { x: 0, y: hh + 0.004, z: -hd + 0.018, sx: MATCH_W - 0.02, sy: 0.008, sz: 0.022 },
      { x: 0, y: hh + 0.004, z: hd - 0.018, sx: MATCH_W - 0.02, sy: 0.008, sz: 0.022 },
      { x: -hw + 0.018, y: hh + 0.004, z: 0, sx: 0.022, sy: 0.008, sz: MATCH_D - 0.06 },
      { x: hw - 0.018, y: hh + 0.004, z: 0, sx: 0.022, sy: 0.008, sz: MATCH_D - 0.06 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.copper, lipItems));

    // Bottom mounting flange ears on left/right sides
    group.add(makeBox(0.09, 0.028, MATCH_D - 0.14, MAT.steel, -hw - 0.045, -hh + 0.014, 0));
    group.add(makeBox(0.09, 0.028, MATCH_D - 0.14, MAT.steel, hw + 0.045, -hh + 0.014, 0));

    // Side cooling louvers on right wall (+X) & rear control D-sub port
    var matchVents = [];
    for (var mv = -4; mv <= 4; mv++) {
      matchVents.push({ x: hw + 0.004, y: 0.06, z: mv * 0.075, sx: 0.008, sy: 0.22, sz: 0.032 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisDark, matchVents));
    group.add(makeBox(0.18, 0.065, 0.024, MAT.steel, 0.28, -0.12, -hd - 0.012));

    // Left Wall (-X) Dual RF Input Bulkheads:
    // 1. Primary Source RF Input at local (-hw, -0.12, -0.16) -> world (+0.26, -0.10, -0.68)
    var rfIn1 = buildRfBulkhead(1.08, MAT.aluminum);
    orientPlusYTo(rfIn1, '-X');
    rfIn1.position.set(-hw, -0.12, -0.16);
    group.add(rfIn1);

    // 2. Secondary Bias RF Input at local (-hw, +0.12, +0.18) -> world (+0.26, +0.14, -0.34)
    var rfIn2 = buildRfBulkhead(0.90, MAT.brass);
    orientPlusYTo(rfIn2, '-X');
    rfIn2.position.set(-hw, 0.12, 0.18);
    group.add(rfIn2);

    // --- INTERNAL RF COMPONENTS (Revealed when cover lifts!) ---
    // Internal RF shield partition separating Stepper Drive Bay (-Z) from High-Voltage RF Bay (+Z)
    group.add(makeBox(MATCH_W - wallT * 2, MATCH_H - 0.12, 0.020, MAT.chassisLight, 0, -0.02, -0.18));

    // 1. TWO VACUUM VARIABLE CAPACITORS (C_load at x=-0.30, C_tune at x=+0.06, z=+0.12)
    var capPositions = [
      { x: -0.31, z: 0.12, r: 0.115 },
      { x: 0.03, z: 0.14, r: 0.105 }
    ];
    var animatedShafts = [];
    var animatedGears = [];

    for (var ci = 0; ci < capPositions.length; ci++) {
      var cp = capPositions[ci];
      var capGrp = new THREE.Group();
      capGrp.position.set(cp.x, -0.04, cp.z);

      // Ceramic alumina vacuum envelope cylinder
      capGrp.add(makeCyl(cp.r, cp.r, 0.28, 22, MAT.ceramic, 0, 0, 0));
      // Heavy copper top & bottom end-flanges
      capGrp.add(makeCyl(cp.r + 0.016, cp.r + 0.016, 0.032, 22, MAT.copper, 0, 0.152, 0));
      capGrp.add(makeCyl(cp.r + 0.016, cp.r + 0.016, 0.032, 22, MAT.copper, 0, -0.152, 0));
      // Bottom ceramic mounting standoff & bolt flange
      capGrp.add(makeCyl(cp.r * 0.65, cp.r * 0.72, 0.08, 16, MAT.ceramic, 0, -0.205, 0));
      // Top copper contact lug ring & corrugated tuning bellows
      capGrp.add(makeCyl(0.056, 0.056, 0.038, 16, MAT.brass, 0, 0.186, 0));
      // Animated tuning leadscrew shaft + spur gear on top
      var shaft = makeCyl(0.018, 0.018, 0.12, 12, MAT.steel, 0, 0.245, 0);
      capGrp.add(shaft);
      animatedShafts.push({ obj: shaft, baseY: 0.245, dir: ci === 0 ? 1 : -1 });

      // Corrugated flange rings around capacitor neck
      for (var ri = 0; ri < 3; ri++) {
        var rRing = enableShadows(new THREE.Mesh(
          new THREE.TorusGeometry(cp.r + 0.004, 0.006, 6, 20),
          MAT.steel
        ));
        rRing.rotation.x = Math.PI * 0.5;
        rRing.position.y = -0.09 + ri * 0.09;
        capGrp.add(rRing);
      }

      group.add(capGrp);

      // Matching Stepper Motor in rear drive bay (z = -0.33) coupled via bevel/spur gear shaft
      var motX = cp.x;
      var motY = 0.06;
      var motZ = -0.33;
      // Square NEMA stepper motor body
      group.add(makeBox(0.17, 0.17, 0.18, MAT.motorBody, motX, motY, motZ));
      // Silver end-bells & rear optical encoder cap
      group.add(makeBox(0.176, 0.176, 0.022, MAT.aluminum, motX, motY, motZ + 0.095));
      group.add(makeBox(0.176, 0.176, 0.022, MAT.aluminum, motX, motY, motZ - 0.095));
      group.add(makeCyl(0.052, 0.052, 0.038, 14, MAT.chassisDark, motX, motY, motZ - 0.124, Math.PI * 0.5, 0, 0));

      // Horizontal drive shaft piercing the partition wall to engage capacitor gear
      group.add(makeCyl(0.014, 0.014, 0.34, 10, MAT.steel, motX, motY + 0.11, -0.08, Math.PI * 0.5, 0, 0));
      // Brass drive gears (animated rotation on explode)
      var gear = new THREE.Group();
      gear.position.set(motX, motY + 0.11, cp.z - 0.05);
      gear.add(makeCyl(0.054, 0.054, 0.022, 14, MAT.brass, 0, 0, 0, Math.PI * 0.5, 0, 0));
      gear.add(makeCyl(0.024, 0.024, 0.034, 10, MAT.steel, 0, 0, 0, Math.PI * 0.5, 0, 0));
      group.add(gear);
      animatedGears.push(gear);
    }

    // 2. HIGH-CURRENT SILVER-PLATED COPPER HELICAL INDUCTOR COIL (Right side of RF bay)
    var coilX = 0.36;
    var coilY = -0.02;
    var coilZ = 0.11;
    var helixCurve = new HelixCurve(0.135, 0.38, 5.5, 0);
    var coilGeo = new THREE.TubeGeometry(helixCurve, 84, 0.021, 10, false);
    var coilMesh = enableShadows(new THREE.Mesh(coilGeo, MAT.silverCopper));
    coilMesh.position.set(coilX, coilY, coilZ);
    group.add(coilMesh);

    // 3 White PTFE/Ceramic Coil Support Comb Rods around the helix
    var combPosts = [];
    for (var pi = 0; pi < 3; pi++) {
      var ang = (pi / 3) * Math.PI * 2 + 0.5;
      combPosts.push({
        x: coilX + Math.cos(ang) * 0.145,
        y: coilY - 0.04,
        z: coilZ + Math.sin(ang) * 0.145,
        sx: 0.022,
        sy: 0.44,
        sz: 0.022
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.ceramic, combPosts));

    // 3. HEAVY COPPER RF BUSBAR STRAPS (Input -> C_load -> C_tune -> Inductor -> Output)
    var busbars = [
      // Left input lug to C_load bottom strap
      { x: -0.45, y: -0.14, z: -0.02, sx: 0.24, sy: 0.016, sz: 0.052, ry: -0.55 },
      // C_load top to C_tune top bridge strap
      { x: -0.14, y: 0.11, z: 0.13, sx: 0.36, sy: 0.016, sz: 0.056 },
      // C_tune top to Inductor upper tap
      { x: 0.20, y: 0.14, z: 0.12, sx: 0.30, sy: 0.016, sz: 0.052 },
      // Inductor lower tap to Front RF Output flange
      { x: 0.18, y: -0.10, z: 0.32, sx: 0.42, sy: 0.018, sz: 0.054, ry: 0.36 },
      // Secondary bias input strap to shunt filter
      { x: -0.45, y: 0.12, z: 0.16, sx: 0.24, sy: 0.014, sz: 0.040 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.copper, busbars));

    // 4. INTERNAL STEPPER CONTROLLER PCB (in rear-right drive bay)
    group.add(makeBox(0.32, 0.016, 0.24, MAT.pcb, 0.36, -0.22, -0.32));
    var pcbChips = [
      { x: 0.32, y: -0.202, z: -0.32, sx: 0.075, sy: 0.018, sz: 0.075 },
      { x: 0.44, y: -0.202, z: -0.36, sx: 0.055, sy: 0.022, sz: 0.042 },
      { x: 0.44, y: -0.202, z: -0.27, sx: 0.055, sy: 0.022, sz: 0.042 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.chassisDark, pcbChips));

    // Subtle per-frame explode animation: rotate stepper gears & shift capacitor tuning shafts
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var k;
      for (k = 0; k < animatedShafts.length; k++) {
        animatedShafts[k].obj.position.y = animatedShafts[k].baseY + animatedShafts[k].dir * 0.028 * u;
      }
      for (k = 0; k < animatedGears.length; k++) {
        animatedGears[k].rotation.z = u * Math.PI * 1.6;
      }
    };

    return group;
  }

  // ===========================================================================
  // 3B. MATCH PART 2: Removable RF-Shielded Top Cover Lid
  // Lifts cleanly off Match Body on explode to expose vacuum caps, coil & motors
  // ===========================================================================
  function buildMatchCover() {
    var group = new THREE.Group();
    group.name = 'RF_Match_Network_Cover';
    group.position.set(MATCH_POS.x, MATCH_POS.y, MATCH_POS.z);

    var hh = MATCH_H * 0.5;

    // Beveled aluminum top cover plate sitting on top lip [hh + 0.008 .. hh + 0.048]
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalPlateGeo(MATCH_W + 0.02, 0.040, MATCH_D + 0.02, 0.022, hh + 0.008, 0.007),
      MAT.chassisLight
    )));

    // Recessed cooling louver panel & stiffening ribs on top
    var topLouvers = [];
    for (var lx = -4; lx <= 4; lx++) {
      for (var lz = -1; lz <= 1; lz += 2) {
        topLouvers.push({
          x: lx * 0.11,
          y: hh + 0.050,
          z: lz * 0.22,
          sx: 0.068,
          sy: 0.006,
          sz: 0.16
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.chassisDark, topLouvers));

    // Perimeter captive thumb-screws along lid edges
    var lidScrews = [];
    for (var sx = -2; sx <= 2; sx++) {
      lidScrews.push({ x: sx * 0.27, y: hh + 0.054, z: -MATCH_D * 0.5 + 0.04, sx: 0.015, sy: 0.014, sz: 0.015 });
      lidScrews.push({ x: sx * 0.27, y: hh + 0.054, z: MATCH_D * 0.5 - 0.04, sx: 0.015, sy: 0.014, sz: 0.015 });
    }
    group.add(buildInstanced(GEO_HEX, MAT.steel, lidScrews));

    // Twin top lifting handles
    for (var hs = -1; hs <= 1; hs += 2) {
      var hx = hs * 0.44;
      group.add(makeCyl(0.010, 0.010, 0.036, 8, MAT.steel, hx, hh + 0.064, -0.09, 0, 0, 0));
      group.add(makeCyl(0.010, 0.010, 0.036, 8, MAT.steel, hx, hh + 0.064, 0.09, 0, 0, 0));
      group.add(makeCyl(0.011, 0.011, 0.20, 10, MAT.aluminum, hx, hh + 0.082, 0, Math.PI * 0.5, 0, 0));
    }

    return group;
  }

  // ===========================================================================
  // 4. PROBE: Inline Cylindrical Voltage-Current (V-I) RF Sensor Probe
  // Sits directly in series on the RF path between Match Output and RPS Feed
  // ===========================================================================
  function buildViProbe() {
    var group = new THREE.Group();
    group.name = 'RF_VI_Sensor_Probe';
    group.position.set(PROBE_POS.x, PROBE_POS.y, PROBE_POS.z);

    // Main precision-machined cylindrical sensor barrel oriented along Z
    group.add(makeCyl(0.102, 0.102, 0.24, 24, MAT.aluminum, 0, 0, 0, Math.PI * 0.5, 0, 0));
    // Central recessed pickup ring band (copper/brass RF sensing zone)
    group.add(makeCyl(0.107, 0.107, 0.068, 24, MAT.brass, 0, 0, 0, Math.PI * 0.5, 0, 0));

    // Knurled/finned thermal collar rings at front & rear of barrel
    for (var rs = -1; rs <= 1; rs += 2) {
      group.add(makeCyl(0.114, 0.114, 0.022, 24, MAT.steel, 0, 0, rs * 0.088, Math.PI * 0.5, 0, 0));
    }

    // End mounting flanges + bolted circles + coaxial coupling collars (-Z input, +Z output)
    var flangeBolts = [];
    for (var endS = -1; endS <= 1; endS += 2) {
      var fz = endS * 0.132;
      group.add(makeCyl(0.128, 0.128, 0.022, 20, MAT.chassisLight, 0, 0, fz, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.048, 0.048, 0.036, 16, MAT.steel, 0, 0, endS * 0.156, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.030, 0.030, 0.014, 14, MAT.ceramic, 0, 0, endS * 0.172, Math.PI * 0.5, 0, 0));
      group.add(makeCyl(0.012, 0.012, 0.020, 10, MAT.brass, 0, 0, endS * 0.176, Math.PI * 0.5, 0, 0));

      for (var bi = 0; bi < 6; bi++) {
        var ba = (bi / 6) * Math.PI * 2;
        flangeBolts.push({
          x: Math.cos(ba) * 0.106,
          y: Math.sin(ba) * 0.106,
          z: endS * 0.145,
          sx: 0.011,
          sy: 0.010,
          sz: 0.011,
          rx: Math.PI * 0.5
        });
      }
    }
    group.add(buildInstanced(GEO_HEX, MAT.steel, flangeBolts));

    // Directional RF power flow arrow relief on top of barrel
    group.add(makeBox(0.018, 0.008, 0.095, MAT.copper, 0, 0.108, -0.01));
    group.add(makeCyl(0.002, 0.024, 0.034, 3, MAT.copper, 0, 0.108, 0.048, Math.PI * 0.5, 0, 0));

    // Side V-I Signal Conditioning Turret Box (+X side)
    group.add(makeBox(0.15, 0.13, 0.14, MAT.chassisDark, 0.155, 0.0, 0.0));
    group.add(makeBox(0.16, 0.020, 0.15, MAT.chassisLight, 0.155, 0.072, 0.0));
    // Status LED on top of turret
    group.add(makeCyl(0.012, 0.012, 0.012, 10, MAT.ledCyan, 0.17, 0.085, 0.02));
    // SMA/BNC Telemetry Output Port on -Z face of turret -> local (+0.20, 0, -0.07) -> world (+1.08, -0.06, +0.13)
    var smaPort = buildRfBulkhead(0.42, MAT.brass);
    orientPlusYTo(smaPort, '-Z');
    smaPort.position.set(0.20, 0.0, -0.07);
    group.add(smaPort);

    return group;
  }

  // ===========================================================================
  // 5. RPS: Remote Plasma Source (Toroidal Plasma Chamber, Ferrite Cores, Gas Ports)
  // ===========================================================================
  function buildRps() {
    var group = new THREE.Group();
    group.name = 'Remote_Plasma_Source';
    group.position.set(RPS_POS.x, RPS_POS.y, RPS_POS.z);

    // 1. Toroidal Plasma Chamber (standing upright in XY plane)
    var torusR = 0.22;
    var tubeR = 0.074;
    var chamberTorus = enableShadows(new THREE.Mesh(
      new THREE.TorusGeometry(torusR, tubeR, 18, 36),
      MAT.aluminum
    ));
    chamberTorus.position.set(0, 0.02, 0);
    group.add(chamberTorus);

    // Ceramic dielectric voltage-break isolator rings inset at top & bottom of plasma torus
    for (var is = -1; is <= 1; is += 2) {
      var iso = makeCyl(tubeR + 0.008, tubeR + 0.008, 0.036, 20, MAT.ceramic, 0, 0.02 + is * torusR, 0, 0, 0, Math.PI * 0.5);
      group.add(iso);
    }

    // 2. Twin Toroidal Ferrite Transformer Cores + Copper Primary Excitation Windings
    // Clamped symmetrically around the left (-X) and right (+X) limbs of the plasma torus
    var windingItems = [];
    for (var side = -1; side <= 1; side += 2) {
      var cx = side * torusR;
      var cy = 0.02;

      // Ferrite core ring surrounding the plasma tube (oriented horizontally in XZ plane)
      var ferriteCore = enableShadows(new THREE.Mesh(
        new THREE.TorusGeometry(0.112, 0.034, 12, 24),
        MAT.ferrite
      ));
      ferriteCore.rotation.x = Math.PI * 0.5;
      ferriteCore.position.set(cx, cy, 0);
      group.add(ferriteCore);

      // Clamping aluminum yoke bracket around each ferrite core
      group.add(makeBox(0.048, 0.14, 0.28, MAT.chassisMid, cx + side * 0.135, cy, 0));

      // 10 copper primary turns wrapped radially around each ferrite core
      var turns = 10;
      for (var ti = 0; ti < turns; ti++) {
        var ang = (ti / turns) * Math.PI * 2;
        windingItems.push({
          x: cx + Math.cos(ang) * 0.112,
          y: cy,
          z: Math.sin(ang) * 0.112,
          sx: 0.016,
          sy: 0.088,
          sz: 0.082,
          ry: -ang
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.copper, windingItems));

    // 3. Bottom ISO/ConFlat Vacuum Plasma Outlet Flange (connects to etch chamber below)
    // Positioned at y = -0.36 -> world y = -0.62
    group.add(makeCyl(0.125, 0.125, 0.13, 20, MAT.steel, 0, -0.27, 0));
    group.add(makeCyl(0.195, 0.195, 0.036, 24, MAT.aluminum, 0, -0.355, 0));
    // Inner dark plasma exit bore + O-ring groove
    group.add(makeCyl(0.095, 0.095, 0.040, 18, MAT.chassisDark, 0, -0.358, 0));
    var flangeBolts = [];
    for (var fb = 0; fb < 8; fb++) {
      var fa = (fb / 8) * Math.PI * 2;
      flangeBolts.push({
        x: Math.cos(fa) * 0.162,
        y: -0.332,
        z: Math.sin(fa) * 0.162,
        sx: 0.014,
        sy: 0.014,
        sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_HEX, MAT.steel, flangeBolts));

    // 4. Upper Process Gas Inlet Manifold (lifts slightly on explode via onExplode)
    var gasManifold = new THREE.Group();
    gasManifold.position.set(0, 0.28, 0);
    // Manifold block & vertical neck into top of torus
    gasManifold.add(makeCyl(0.068, 0.078, 0.08, 16, MAT.steel, 0, 0.01, 0));
    gasManifold.add(makeBox(0.24, 0.075, 0.12, MAT.chassisLight, 0, 0.085, 0));
    // Dual VCR/Swagelok hex gas inlet fittings (NF3 / Ar / O2) on top
    for (var gi = -1; gi <= 1; gi += 2) {
      gasManifold.add(makeCyl(0.022, 0.022, 0.08, 12, MAT.steel, gi * 0.068, 0.155, 0));
      gasManifold.add(makeCyl(0.032, 0.032, 0.028, 6, MAT.aluminum, gi * 0.068, 0.145, 0));
      gasManifold.add(makeCyl(0.028, 0.028, 0.024, 6, MAT.brass, gi * 0.068, 0.188, 0));
    }
    // Side pressure gauge / transducer stub
    gasManifold.add(makeCyl(0.032, 0.032, 0.075, 14, MAT.steel, 0.15, 0.085, 0, 0, 0, Math.PI * 0.5));
    group.add(gasManifold);

    // 5. Rear RF Excitation Terminal Block (-Z side, receives Cable #3 from V-I Probe)
    // Local (0, +0.06, -0.22) -> world (+0.88, -0.20, +0.60)
    group.add(makeBox(0.32, 0.19, 0.11, MAT.chassisMid, 0, 0.06, -0.15));
    var rpsRfIn = buildRfBulkhead(0.95, MAT.copper);
    orientPlusYTo(rpsRfIn, '-Z');
    rpsRfIn.position.set(0, 0.06, -0.205);
    group.add(rpsRfIn);
    // Copper excitation leads from rear terminal to both ferrite winding yokes
    group.add(makeBox(0.46, 0.024, 0.024, MAT.copper, 0, 0.06, -0.10));

    // 6. Front Optical Plasma Monitor Viewport (+Z side, slides out slightly on explode)
    var viewPort = new THREE.Group();
    viewPort.position.set(0, 0.02, 0.11);
    viewPort.add(makeCyl(0.056, 0.056, 0.044, 18, MAT.steel, 0, 0, 0, Math.PI * 0.5, 0, 0));
    viewPort.add(makeCyl(0.036, 0.036, 0.018, 16, MAT.ledCyan, 0, 0, 0.018, Math.PI * 0.5, 0, 0));
    group.add(viewPort);

    // Cooling water quick-disconnect fittings on front-lower manifold
    group.add(makeCyl(0.018, 0.018, 0.065, 10, MAT.brass, -0.13, -0.24, 0.10, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.018, 0.018, 0.065, 10, MAT.brass, 0.13, -0.24, 0.10, Math.PI * 0.5, 0, 0));

    // Structural tie-frame linking bottom flange to side yokes
    group.add(makeBox(0.68, 0.034, 0.14, MAT.chassisDark, 0, -0.24, 0));

    // Subtle per-frame explode reveal on RPS gas manifold & optical viewport
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      gasManifold.position.y = 0.28 + 0.16 * u;
      viewPort.position.z = 0.11 + 0.14 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. CABLE: Coaxial RF Cable Assemblies (CatmullRomCurve3 + TubeGeometry + Connectors)
  // ===========================================================================
  function buildCoaxCable(name, controlPts, radius, jacketMat, ringCount, connScale) {
    var group = new THREE.Group();
    group.name = name;

    var pts = [];
    for (var i = 0; i < controlPts.length; i++) {
      pts.push(new THREE.Vector3(controlPts[i][0], controlPts[i][1], controlPts[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);

    // Main curved coaxial cable jacket
    var tubeGeo = new THREE.TubeGeometry(curve, 44, radius, 12, false);
    group.add(enableShadows(new THREE.Mesh(tubeGeo, jacketMat)));

    // Metallic armor / cable-tie collar rings distributed along the curve
    if (ringCount > 0) {
      var ringGeo = new THREE.TorusGeometry(radius * 1.07, radius * 0.14, 6, 14);
      var ringItems = [];
      var upVec = new THREE.Vector3(0, 0, 1);
      var tanVec = new THREE.Vector3();
      var qTmp = new THREE.Quaternion();
      var eTmp = new THREE.Euler();

      for (var r = 1; r <= ringCount; r++) {
        var frac = 0.12 + (r / (ringCount + 1)) * 0.76;
        var pt = curve.getPointAt(frac);
        curve.getTangentAt(frac, tanVec).normalize();
        qTmp.setFromUnitVectors(upVec, tanVec);
        eTmp.setFromQuaternion(qTmp);
        ringItems.push({
          x: pt.x,
          y: pt.y,
          z: pt.z,
          rx: eTmp.x,
          ry: eTmp.y,
          rz: eTmp.z
        });
      }
      group.add(buildInstanced(ringGeo, MAT.steel, ringItems));
    }

    // Machined coaxial cable plugs & strain-relief boots at BOTH ends (t = 0 and t = 1)
    var endSpecs = [
      { t: 0.0, sign: 1 },
      { t: 1.0, sign: -1 }
    ];
    var yAxis = new THREE.Vector3(0, 1, 0);
    for (var ei = 0; ei < endSpecs.length; ei++) {
      var ep = curve.getPointAt(endSpecs[ei].t);
      var et = curve.getTangentAt(endSpecs[ei].t).normalize().multiplyScalar(endSpecs[ei].sign);
      var plug = new THREE.Group();
      plug.position.copy(ep);
      plug.quaternion.setFromUnitVectors(yAxis, et);

      var s = connScale || 1.0;
      // Hex coupling nut facing mating port
      plug.add(makeCyl(radius * 1.48, radius * 1.48, 0.036 * s, 6, MAT.brass, 0, 0.012 * s, 0));
      // Machined crimp ferrule
      plug.add(makeCyl(radius * 1.28, radius * 1.18, 0.044 * s, 14, MAT.aluminum, 0, 0.052 * s, 0));
      // Tapered strain-relief boot
      plug.add(makeCyl(radius * 1.08, radius * 1.24, 0.052 * s, 12, MAT.rubber, 0, 0.098 * s, 0));
      group.add(plug);
    }

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable RF Power Chain Instances
  // Allowed IDs ONLY: 'generator', 'match', 'bias', 'probe', 'cable', 'rps'
  // ===========================================================================
  var parts = [];

  // 1. 19-Inch 3U RF Power Generator
  parts.push({
    id: 'generator',
    obj: buildGenerator(),
    ex: [-1.15, -0.52, 0.36]
  });

  // 2. Pulsed / Bias Power Supply (distinct finned chassis stacked above generator)
  parts.push({
    id: 'bias',
    obj: buildBiasSupply(),
    ex: [-1.15, 0.62, 0.36]
  });

  // 3. RF Impedance Matching Network (Body with Internals + Lift-Off RF Shield Cover)
  parts.push({
    id: 'match',
    obj: buildMatchBody(),
    ex: [0.62, 0.12, -0.62]
  });
  parts.push({
    id: 'match',
    obj: buildMatchCover(),
    ex: [0.62, 1.32, -0.62]
  });

  // 4. Inline Cylindrical Voltage-Current (V-I) Sensor Probe
  parts.push({
    id: 'probe',
    obj: buildViProbe(),
    ex: [0.62, 0.04, 0.36]
  });

  // 5. Remote Plasma Source (Toroidal Chamber + Ferrite Cores + Gas Inlet/Outlet)
  parts.push({
    id: 'rps',
    obj: buildRps(),
    ex: [0.82, -0.44, 1.42]
  });

  // 6. Four Coaxial Cable Assemblies linking the full closed-loop RF power chain
  // Cable 1: Main Source RF Coax (Generator rear -> Match primary RF input)
  parts.push({
    id: 'cable',
    obj: buildCoaxCable(
      'Coax_Main_RF_Feed',
      [
        [-0.42, -0.40, -0.46],
        [-0.42, -0.40, -0.74],
        [-0.22, -0.32, -0.84],
        [-0.02, -0.15, -0.74],
        [0.16, -0.10, -0.68]
      ],
      0.044,
      MAT.jacketMain,
      7,
      1.05
    ),
    ex: [-0.32, -0.48, -0.96]
  });

  // Cable 2: Pulsed Bias RF Coax (Bias rear -> Match secondary bias input)
  parts.push({
    id: 'cable',
    obj: buildCoaxCable(
      'Coax_Bias_Pulse_Feed',
      [
        [-0.62, 0.15, -0.39],
        [-0.62, 0.15, -0.58],
        [-0.36, 0.19, -0.58],
        [-0.08, 0.16, -0.42],
        [0.17, 0.14, -0.34]
      ],
      0.035,
      MAT.jacketBias,
      6,
      0.92
    ),
    ex: [-0.32, 0.56, -0.86]
  });

  // Cable 3: High-Current RF Jumper (V-I Probe output -> RPS RF excitation input)
  parts.push({
    id: 'cable',
    obj: buildCoaxCable(
      'Coax_Probe_to_RPS',
      [
        [0.88, -0.06, 0.37],
        [0.88, -0.07, 0.45],
        [0.88, -0.14, 0.51],
        [0.88, -0.20, 0.58]
      ],
      0.040,
      MAT.jacketFeed,
      3,
      0.96
    ),
    ex: [0.62, -0.16, 0.86]
  });

  // Cable 4: V-I Telemetry Feedback Coax (Probe sensor turret -> Match feedback jack)
  parts.push({
    id: 'cable',
    obj: buildCoaxCable(
      'Coax_VI_Telemetry_Feedback',
      [
        [1.08, -0.06, 0.12],
        [1.19, -0.03, 0.08],
        [1.26, 0.04, 0.05],
        [1.24, 0.10, 0.00]
      ],
      0.017,
      MAT.jacketTelem,
      3,
      0.56
    ),
    ex: [1.34, 0.24, 0.16]
  });

  return parts;
};
