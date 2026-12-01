window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Liquid-to-Liquid In-Row CDU (Coolant Distribution Unit) - Procedural 3D Model (Three.js r128 UMD)
GEMINI_MODELS.cdu = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _up = new THREE.Vector3(0, 1, 0);
  var _vA = new THREE.Vector3();
  var _vB = new THREE.Vector3();
  var _vDir = new THREE.Vector3();
  var _vMid = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Designed to remain crisp against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, opts) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (opts) {
      if (opts.transparent) cfg.transparent = true;
      if (opts.opacity !== undefined) cfg.opacity = opts.opacity;
      if (opts.side !== undefined) cfg.side = opts.side;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Cabinet & Structural Shell
    cabFrame: stdMat(0x8e9ba9, 0.40, 0.60),
    cabPanel: stdMat(0xc5ced8, 0.42, 0.36),
    cabPanelTrim: stdMat(0x7d8a99, 0.44, 0.52),
    cabAccent: stdMat(0x4c89c8, 0.36, 0.34),
    cabGlass: stdMat(0xa6cde8, 0.14, 0.12, { transparent: true, opacity: 0.28 }),
    cabPerf: stdMat(0x5b6775, 0.56, 0.34),
    rubber: stdMat(0x5a636e, 0.78, 0.06),

    // Metals & Fasteners
    stainless: stdMat(0xcbd4dd, 0.24, 0.85),
    steel: stdMat(0x9ca8b6, 0.32, 0.78),
    steelDark: stdMat(0x748292, 0.38, 0.72),
    brass: stdMat(0xd4a950, 0.28, 0.80),
    copper: stdMat(0xcf8150, 0.26, 0.82),
    chrome: stdMat(0xdde4ec, 0.16, 0.90),

    // Redundant Pumps
    motorBody: stdMat(0x5d8eb8, 0.36, 0.54),
    motorFin: stdMat(0x75a4cd, 0.34, 0.58),
    pumpVolute: stdMat(0x94a6b8, 0.28, 0.78),
    impeller: stdMat(0xd69c4e, 0.25, 0.84),

    // Plate Heat Exchanger
    hxEndPlate: stdMat(0x58799c, 0.38, 0.56),
    hxPlateEven: stdMat(0xcad4de, 0.22, 0.86),
    hxPlateOdd: stdMat(0xb2bfcc, 0.24, 0.84),
    hxGasket: stdMat(0x5e6976, 0.70, 0.08),

    // Expansion Tank & Makeup
    tankShell: stdMat(0xb9c9d9, 0.34, 0.50),
    tankBladder: stdMat(0x6998ba, 0.60, 0.10),
    coolantFluid: stdMat(0x5fc0eb, 0.20, 0.08, { transparent: true, opacity: 0.74 }),

    // Filter Assembly
    filterBody: stdMat(0xc2cdd8, 0.26, 0.82),
    filterBasket: stdMat(0xd5a558, 0.34, 0.76),

    // Proportional Valve & Sensors
    actuatorBody: stdMat(0xe08446, 0.36, 0.32),
    valveBody: stdMat(0xb6c1cd, 0.28, 0.80),
    sensorScreen: stdMat(0x68c6a6, 0.28, 0.18),

    // Secondary Side Piping (IT Rack Loop: Cold Blue / Hot Coral-Red)
    pipe2Cold: stdMat(0x4792da, 0.30, 0.48),
    pipe2ColdFlange: stdMat(0x6ab0ed, 0.28, 0.62),
    pipe2Hot: stdMat(0xd96852, 0.30, 0.48),
    pipe2HotFlange: stdMat(0xeb8a75, 0.28, 0.62),

    // Primary Side Piping (Facility Loop: Emerald-Teal Supply / Indigo-Violet Return)
    pipe1Supply: stdMat(0x3ea885, 0.30, 0.48),
    pipe1SupplyFlange: stdMat(0x5fc4a1, 0.28, 0.62),
    pipe1Return: stdMat(0x7e76c4, 0.30, 0.48),
    pipe1ReturnFlange: stdMat(0x9e97dc, 0.28, 0.62),
    insulation: stdMat(0x7b8896, 0.72, 0.06),

    // Controller & HMI Touchscreen
    hmiBezel: stdMat(0x6d7a88, 0.38, 0.46),
    hmiScreen: stdMat(0x415b75, 0.20, 0.16),
    uiCyan: stdMat(0x68d6f2, 0.24, 0.10),
    uiGreen: stdMat(0x64db94, 0.24, 0.10),
    uiAmber: stdMat(0xf2bc56, 0.24, 0.10),
    uiCoral: stdMat(0xf07a66, 0.24, 0.10),
    eStopRed: stdMat(0xe24a4a, 0.32, 0.15),
    eStopYellow: stdMat(0xedd04e, 0.38, 0.12),
    plcBody: stdMat(0xb7c2ce, 0.40, 0.30)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Instancing Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCylMesh(rTop, rBot, h, segs, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs || 16), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

  // CCW rounded rectangle shape in XY
  function createRoundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);
    var s = new THREE.Shape();
    s.moveTo(-hw + rr, -hh);
    s.lineTo(hw - rr, -hh);
    if (rr > 0) s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    s.lineTo(hw, hh - rr);
    if (rr > 0) s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh);
    if (rr > 0) s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    s.lineTo(-hw, -hh + rr);
    if (rr > 0) s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    s.closePath();
    return s;
  }

  // CW rounded rectangular hole path in XY
  function createRoundedHolePath(cx, cy, w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);
    var p = new THREE.Path();
    p.moveTo(cx - hw + rr, cy + hh);
    p.lineTo(cx + hw - rr, cy + hh);
    if (rr > 0) p.quadraticCurveTo(cx + hw, cy + hh, cx + hw, cy + hh - rr);
    p.lineTo(cx + hw, cy - hh + rr);
    if (rr > 0) p.quadraticCurveTo(cx + hw, cy - hh, cx + hw - rr, cy - hh);
    p.lineTo(cx - hw + rr, cy - hh);
    if (rr > 0) p.quadraticCurveTo(cx - hw, cy - hh, cx - hw, cy - hh + rr);
    p.lineTo(cx - hw, cy + hh - rr);
    if (rr > 0) p.quadraticCurveTo(cx - hw, cy + hh, cx - hw + rr, cy + hh);
    p.closePath();
    return p;
  }

  // Vertical extruded plate centered in XY, spanning Z in [-depth/2, +depth/2]
  function createVerticalPlateGeometry(w, h, depth, r, holes, bevel) {
    var b = bevel || 0;
    var shape = createRoundedRectShape(w - b * 2, h - b * 2, Math.max(0, (r || 0) - b));
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        shape.holes.push(createRoundedHolePath(hl.cx, hl.cy, hl.w + b * 2, hl.h + b * 2, hl.r || 0));
      }
    }
    var bevelOn = b > 0 && depth > b * 2.2;
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: bevelOn ? depth - b * 2 : depth,
      bevelEnabled: bevelOn,
      bevelThickness: bevelOn ? b : 0,
      bevelSize: bevelOn ? b : 0,
      bevelSegments: bevelOn ? 2 : 0,
      curveSegments: 6
    });
    geo.translate(0, 0, bevelOn ? -(depth * 0.5 - b) : -depth * 0.5);
    return geo;
  }

  // Build an InstancedMesh from [{ x, y, z, sx, sy, sz, rx, ry, rz }]
  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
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

  // Shared unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_HEX_NUT = new THREE.CylinderGeometry(1, 1, 1, 6);

  // Add a bolt ring onto a target bolt array for a flange facing along 'axis' ('x', 'y', 'z')
  function pushFlangeBolts(arr, cx, cy, cz, boltRadius, boltCount, axis, boltSize) {
    var bs = boltSize || 0.012;
    for (var i = 0; i < boltCount; i++) {
      var a = (i / boltCount) * Math.PI * 2;
      var u = Math.cos(a) * boltRadius;
      var v = Math.sin(a) * boltRadius;
      if (axis === 'z') {
        arr.push({ x: cx + u, y: cy + v, z: cz, sx: bs, sy: 0.022, sz: bs, rx: Math.PI * 0.5 });
      } else if (axis === 'x') {
        arr.push({ x: cx, y: cy + u, z: cz + v, sx: bs, sy: 0.022, sz: bs, rz: Math.PI * 0.5 });
      } else {
        arr.push({ x: cx + u, y: cy, z: cz + v, sx: bs, sy: 0.022, sz: bs });
      }
    }
  }

  // Build an exact industrial pipe run through 3D waypoints with smooth welded elbows & end flanges
  function addPipeRun(group, pts, radius, pipeMat, flangeMat, boltList, opts) {
    opts = opts || {};
    var segGeo = new THREE.CylinderGeometry(radius, radius, 1, 16);
    var elbowGeo = new THREE.SphereGeometry(radius * 1.04, 14, 10);
    var i;

    for (i = 0; i < pts.length - 1; i++) {
      _vA.set(pts[i][0], pts[i][1], pts[i][2]);
      _vB.set(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
      _vDir.subVectors(_vB, _vA);
      var len = _vDir.length();
      if (len < 1e-4) continue;
      _vMid.addVectors(_vA, _vB).multiplyScalar(0.5);
      _vDir.normalize();

      var seg = new THREE.Mesh(segGeo, pipeMat);
      seg.position.copy(_vMid);
      seg.quaternion.setFromUnitVectors(_up, _vDir);
      seg.scale.set(1, len, 1);
      group.add(enableShadows(seg));

      // Welded elbow joint sphere + subtle weld collar at interior corners
      if (i > 0) {
        var elbow = new THREE.Mesh(elbowGeo, pipeMat);
        elbow.position.copy(_vA);
        group.add(enableShadows(elbow));
      }
    }

    // Optional flanged collars at start / end / mid checkpoints
    var flangeSpecs = opts.flanges || [];
    for (i = 0; i < flangeSpecs.length; i++) {
      var fl = flangeSpecs[i];
      var fr = radius * (fl.scale || 1.65);
      var fThick = fl.thick || 0.026;
      var rx = fl.axis === 'z' ? Math.PI * 0.5 : 0;
      var rz = fl.axis === 'x' ? Math.PI * 0.5 : 0;
      group.add(makeCylMesh(fr, fr, fThick, 18, flangeMat || pipeMat, fl.x, fl.y, fl.z, rx, 0, rz));
      if (boltList) {
        pushFlangeBolts(boltList, fl.x, fl.y, fl.z, fr * 0.78, 6, fl.axis || 'y', radius * 0.16);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (Overall Cabinet ~ 2.00 W x 4.60 H x 2.56 D)
  // Assembled state centered cleanly at origin (0, 0, 0)
  // ---------------------------------------------------------------------------
  var CAB_W = 2.00;
  var CAB_H = 4.56; // Main enclosure [-2.28, +2.28]; leveling feet + roof collars -> ~4.84 total
  var CAB_D = 2.56;

  // Key Hydraulic Port Coordinates (shared across HX, Pumps, Filter, Tank, Valves, Piping)
  var HX_POS = { x: 0.0, y: 0.10, z: -0.34 };
  var HX_PORTS = {
    secOut: [-0.16, -0.34,  0.05], // Cold secondary supply out (front-left-bottom)
    secIn:  [-0.16,  0.54,  0.05], // Hot secondary return in  (front-left-top)
    priIn:  [ 0.16, -0.34, -0.73], // Primary supply in        (rear-right-bottom)
    priOut: [ 0.16,  0.54, -0.73]  // Primary return out       (rear-right-top)
  };

  var PUMP_XS = [-0.44, 0.44];
  var PUMP_Y = -1.52;
  var PUMP_Z = 0.24;

  var FILTER_POS = { x: 0.54, y: -0.18, z: 0.50 };
  var TANK_POS = { x: -0.52, y: 1.18, z: 0.24 };
  var VALVE1_POS = { x: 0.54, y: 1.08, z: 0.18 }; // Primary proportional control valve
  var VALVE2_POS = { x: 0.54, y: 0.52, z: 0.58 }; // Secondary flow / P / T sensor manifold
  var CTRL_POS = { x: 0.0, y: 1.64, z: 0.96 };

  // ===========================================================================
  // 1. CABINET: Chassis Skeleton + Roof + Side Panels + Rear Panel + Front Door
  // ===========================================================================
  function buildCabinetChassis() {
    var group = new THREE.Group();
    group.name = 'CDU_Chassis_Frame';

    var fw = 0.075;
    var hw = CAB_W * 0.5 - fw * 0.5;
    var hh = CAB_H * 0.5 - 0.04;
    var hd = CAB_D * 0.5 - 0.08;

    // 4 Vertical structural corner posts
    var posts = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        posts.push({ x: sx * hw, y: 0, z: sz * hd, sx: fw, sy: CAB_H - 0.12, sz: fw });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cabFrame, posts));

    // Top & bottom perimeter frame rails + mid equipment shelf rails
    var rails = [
      // Bottom perimeter
      { x: 0, y: -hh, z: -hd, sx: CAB_W - fw, sy: fw, sz: fw },
      { x: 0, y: -hh, z:  hd, sx: CAB_W - fw, sy: fw, sz: fw },
      { x: -hw, y: -hh, z: 0, sx: fw, sy: fw, sz: CAB_D - 0.16 },
      { x:  hw, y: -hh, z: 0, sx: fw, sy: fw, sz: CAB_D - 0.16 },
      // Top perimeter
      { x: 0, y: hh, z: -hd, sx: CAB_W - fw, sy: fw, sz: fw },
      { x: 0, y: hh, z:  hd, sx: CAB_W - fw, sy: fw, sz: fw },
      { x: -hw, y: hh, z: 0, sx: fw, sy: fw, sz: CAB_D - 0.16 },
      { x:  hw, y: hh, z: 0, sx: fw, sy: fw, sz: CAB_D - 0.16 },
      // Mid-level mounting crossbars (HX / Tank / Filter / Controller sub-frames)
      { x: -hw, y: -0.92, z: 0, sx: 0.045, sy: 0.055, sz: CAB_D - 0.24 },
      { x:  hw, y: -0.92, z: 0, sx: 0.045, sy: 0.055, sz: CAB_D - 0.24 },
      { x: 0, y: -0.92, z: -0.34, sx: CAB_W - fw * 2, sy: 0.05, sz: 0.055 },
      { x: -hw, y: 0.68, z: 0, sx: 0.045, sy: 0.05, sz: CAB_D - 0.24 },
      { x:  hw, y: 0.68, z: 0, sx: 0.045, sy: 0.05, sz: CAB_D - 0.24 },
      { x: 0, y: 1.24, z: 0.72, sx: CAB_W - fw * 2, sy: 0.045, sz: 0.045 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cabFrame, rails));

    // Bottom stainless drip pan / leak containment tray + optical leak detection cable
    group.add(makeBoxMesh(CAB_W - 0.14, 0.032, CAB_D - 0.22, MAT.stainless, 0, -2.14, 0));
    group.add(makeBoxMesh(CAB_W - 0.16, 0.065, 0.024, MAT.stainless, 0, -2.10,  CAB_D * 0.5 - 0.14));
    group.add(makeBoxMesh(CAB_W - 0.16, 0.065, 0.024, MAT.stainless, 0, -2.10, -CAB_D * 0.5 + 0.14));
    group.add(makeBoxMesh(CAB_W - 0.30, 0.016, 0.016, MAT.uiAmber, 0, -2.115, 0.78)); // Leak sensor tape

    // Heavy-duty leveling feet & caster blocks under 4 corners
    var feet = [];
    var pads = [];
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        feet.push({ x: fx * (hw - 0.04), y: -2.32, z: fz * (hd - 0.06), sx: 0.042, sy: 0.10, sz: 0.042 });
        pads.push({ x: fx * (hw - 0.04), y: -2.38, z: fz * (hd - 0.06), sx: 0.072, sy: 0.028, sz: 0.072 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steel, feet));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.rubber, pads));

    // Frame corner gussets & rack-mount fastener studs
    var gussets = [];
    for (var gx = -1; gx <= 1; gx += 2) {
      for (var gy = -1; gy <= 1; gy += 2) {
        for (var gz = -1; gz <= 1; gz += 2) {
          gussets.push({
            x: gx * (hw - 0.03),
            y: gy * (hh - 0.05),
            z: gz * (hd - 0.03),
            sx: 0.10,
            sy: 0.10,
            sz: 0.10
          });
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cabPanelTrim, gussets));

    return group;
  }

  function buildCabinetSidePanel(side) {
    // side = -1 (Left) or +1 (Right)
    var group = new THREE.Group();
    group.name = side < 0 ? 'CDU_Left_Side_Panel' : 'CDU_Right_Side_Panel';

    var px = side * (CAB_W * 0.5 - 0.024);
    var pw = 0.038;
    var ph = CAB_H - 0.14;
    var pd = CAB_D - 0.18;

    // Outer metallic cladding with recessed window look (upper & lower solid, mid semi-translucent inspection strip)
    group.add(makeBoxMesh(pw, 1.15, pd, MAT.cabPanel, px,  1.62, 0));
    group.add(makeBoxMesh(pw, 1.15, pd, MAT.cabPanel, px, -1.62, 0));
    group.add(makeBoxMesh(pw, 2.10, 0.16, MAT.cabPanel, px, 0, -pd * 0.5 + 0.08));
    group.add(makeBoxMesh(pw, 2.10, 0.16, MAT.cabPanel, px, 0,  pd * 0.5 - 0.08));

    // Translucent polycarbonate side inspection window so internal piping & HX show even when closed
    group.add(makeBoxMesh(0.016, 2.04, pd - 0.34, MAT.cabGlass, px, 0, 0));

    // Recessed quarter-turn service latches + side ventilation louver fins
    var louvers = [];
    for (var i = 0; i < 8; i++) {
      louvers.push({
        x: px + side * 0.020,
        y: -1.96 + i * 0.075,
        z: 0,
        sx: 0.014,
        sy: 0.022,
        sz: pd - 0.42
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cabPerf, louvers));

    // Vertical trim accent bar
    group.add(makeBoxMesh(0.014, ph - 0.08, 0.045, MAT.cabPanelTrim, px + side * 0.018, 0, pd * 0.5 - 0.04));

    return group;
  }

  function buildCabinetTopRoof() {
    var group = new THREE.Group();
    group.name = 'CDU_Top_Roof_Plate';

    var ry = CAB_H * 0.5 + 0.02;
    group.add(makeBoxMesh(CAB_W, 0.065, CAB_D, MAT.cabPanel, 0, ry, 0));
    group.add(makeBoxMesh(CAB_W - 0.12, 0.024, CAB_D - 0.12, MAT.cabPanelTrim, 0, ry + 0.042, 0));

    // 4 Rubber-sealed top pipe entry grommet collars aligned with Pipe1 & Pipe2 roof penetrations
    var portCoords = [
      [-0.34, -0.38, MAT.pipe2ColdFlange],  // Secondary supply
      [-0.66, -0.38, MAT.pipe2HotFlange],   // Secondary return
      [ 0.54, -0.58, MAT.pipe1SupplyFlange],// Primary supply
      [ 0.22, -0.68, MAT.pipe1ReturnFlange] // Primary return
    ];
    for (var i = 0; i < portCoords.length; i++) {
      var pc = portCoords[i];
      group.add(makeCylMesh(0.11, 0.12, 0.055, 18, MAT.rubber, pc[0], ry + 0.055, pc[1]));
      group.add(makeCylMesh(0.095, 0.095, 0.022, 18, pc[2], pc[0], ry + 0.082, pc[1]));
    }

    // 4 Corner lifting eye-bolts on top roof
    var eyes = [];
    for (var lx = -1; lx <= 1; lx += 2) {
      for (var lz = -1; lz <= 1; lz += 2) {
        eyes.push({ x: lx * (CAB_W * 0.5 - 0.14), y: ry + 0.08, z: lz * (CAB_D * 0.5 - 0.14), sx: 0.036, sy: 0.06, sz: 0.036 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steel, eyes));

    return group;
  }

  function buildCabinetRearPanel() {
    var group = new THREE.Group();
    group.name = 'CDU_Rear_Service_Panel';

    var rz = -CAB_D * 0.5 + 0.024;
    group.add(makeBoxMesh(CAB_W - 0.06, CAB_H - 0.14, 0.038, MAT.cabPanel, 0, 0, rz));
    group.add(makeBoxMesh(CAB_W - 0.28, CAB_H - 0.42, 0.018, MAT.cabPanelTrim, 0, 0, rz - 0.022));

    // Louvered exhaust grille slats across upper & lower rear panel
    var slats = [];
    for (var row = -11; row <= 11; row++) {
      if (Math.abs(row) < 2) continue;
      slats.push({
        x: 0,
        y: row * 0.155,
        z: rz - 0.034,
        sx: CAB_W - 0.48,
        sy: 0.032,
        sz: 0.016,
        rx: 0.28
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cabPerf, slats));

    // Rear power/BMS cable gland bulkhead plate
    group.add(makeBoxMesh(0.44, 0.24, 0.032, MAT.steelDark, 0, 0, rz - 0.028));
    var glands = [
      { x: -0.12, y: 0, z: rz - 0.052, sx: 0.028, sy: 0.038, sz: 0.028, rx: Math.PI * 0.5 },
      { x:  0.00, y: 0, z: rz - 0.052, sx: 0.028, sy: 0.038, sz: 0.028, rx: Math.PI * 0.5 },
      { x:  0.12, y: 0, z: rz - 0.052, sx: 0.022, sy: 0.038, sz: 0.022, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.brass, glands));

    return group;
  }

  function buildCabinetFrontDoor() {
    var group = new THREE.Group();
    group.name = 'CDU_Front_Service_Door';

    var fz = CAB_D * 0.5 - 0.024;
    var doorW = CAB_W - 0.06;
    var doorH = CAB_H - 0.14;

    // Real carved openings: upper HMI window + large lower inspection/airflow window
    var holes = [
      { cx: 0, cy: 1.64, w: 0.94, h: 0.58, r: 0.04 },
      { cx: 0, cy: -0.38, w: 1.44, h: 2.96, r: 0.06 }
    ];
    var doorMesh = new THREE.Mesh(
      createVerticalPlateGeometry(doorW, doorH, 0.042, 0.04, holes, 0.008),
      MAT.cabPanel
    );
    doorMesh.position.set(0, 0, fz);
    group.add(enableShadows(doorMesh));

    // Translucent smoked-blue inspection window pane inside lower opening
    group.add(makeBoxMesh(1.42, 2.94, 0.014, MAT.cabGlass, 0, -0.38, fz));

    // Vertical anodized brand accent strips flanking the cutouts
    group.add(makeBoxMesh(0.055, doorH - 0.16, 0.018, MAT.cabAccent, -doorW * 0.5 + 0.11, 0, fz + 0.022));
    group.add(makeBoxMesh(0.055, doorH - 0.16, 0.018, MAT.cabAccent,  doorW * 0.5 - 0.11, 0, fz + 0.022));

    // Bottom perforated airflow vent grille bar strips (InstancedMesh)
    var perfDots = [];
    for (var px = -6; px <= 6; px++) {
      for (var py = 0; py < 3; py++) {
        perfDots.push({
          x: px * 0.095,
          y: -2.02 + py * 0.055,
          z: fz + 0.022,
          sx: 0.065,
          sy: 0.024,
          sz: 0.010
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cabPerf, perfDots));

    // Heavy-duty swing-handle latch on right stile + 3 barrel hinges on left stile
    group.add(makeBoxMesh(0.06, 0.24, 0.036, MAT.steelDark, doorW * 0.5 - 0.18, 0.18, fz + 0.032));
    group.add(makeBoxMesh(0.03, 0.14, 0.024, MAT.chrome,    doorW * 0.5 - 0.18, 0.15, fz + 0.050));

    var hinges = [
      { x: -doorW * 0.5 + 0.015, y: -1.55, z: fz + 0.015, sx: 0.022, sy: 0.14, sz: 0.022 },
      { x: -doorW * 0.5 + 0.015, y:  0.00, z: fz + 0.015, sx: 0.022, sy: 0.14, sz: 0.022 },
      { x: -doorW * 0.5 + 0.015, y:  1.55, z: fz + 0.015, sx: 0.022, sy: 0.14, sz: 0.022 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.chrome, hinges));

    return group;
  }

  // ===========================================================================
  // 2. PUMP: Dual Redundant Centrifugal Coolant Pumps (Motor + Volute + Impeller)
  // Supports internal rotor/impeller & shroud separation via onExplode(t)
  // ===========================================================================
  function buildPumpUnit(index) {
    // index = 0 (Left Duty Pump), 1 (Right Standby Pump)
    var group = new THREE.Group();
    group.name = index === 0 ? 'CDU_Pump_A_Duty' : 'CDU_Pump_B_Standby';
    group.position.set(PUMP_XS[index], PUMP_Y, PUMP_Z);

    // Sub-groups for secondary internal explode animation
    var rearShroudGrp = new THREE.Group();
    var voluteFrontGrp = new THREE.Group();
    var impellerGrp = new THREE.Group();
    var jboxLidGrp = new THREE.Group();

    // --- Vibration-Isolated Mounting Skid Baseplate ---
    group.add(makeBoxMesh(0.50, 0.036, 0.86, MAT.steelDark, 0, -0.44, -0.02));
    var vibPads = [];
    for (var vx = -1; vx <= 1; vx += 2) {
      for (var vz = -1; vz <= 1; vz += 2) {
        vibPads.push({ x: vx * 0.21, y: -0.48, z: vz * 0.36 - 0.02, sx: 0.048, sy: 0.044, sz: 0.048 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.rubber, vibPads));

    // Support pedestals for motor & pump casing
    group.add(makeBoxMesh(0.28, 0.22, 0.34, MAT.steel, 0, -0.31, -0.18));
    group.add(makeBoxMesh(0.22, 0.20, 0.16, MAT.steel, 0, -0.32,  0.22));

    // --- Electric Motor Body (rear: z in [-0.38, +0.02]) ---
    group.add(makeCylMesh(0.20, 0.20, 0.38, 22, MAT.motorBody, 0, -0.02, -0.18, Math.PI * 0.5));
    // Radial motor cooling fins (InstancedMesh)
    var fins = [];
    for (var fi = 0; fi < 16; fi++) {
      var ang = (fi / 16) * Math.PI * 2;
      fins.push({
        x: Math.cos(ang) * 0.212,
        y: -0.02 + Math.sin(ang) * 0.212,
        z: -0.18,
        sx: 0.012,
        sy: 0.032,
        sz: 0.34,
        rz: ang + Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.motorFin, fins));

    // Motor terminal junction box + removable lid
    group.add(makeBoxMesh(0.16, 0.09, 0.18, MAT.motorBody, 0, 0.22, -0.16));
    jboxLidGrp.add(makeBoxMesh(0.175, 0.024, 0.195, MAT.motorFin, 0, 0.275, -0.16));
    jboxLidGrp.add(makeCylMesh(0.018, 0.018, 0.04, 10, MAT.brass, 0.09, 0.22, -0.16, 0, 0, Math.PI * 0.5));
    group.add(jboxLidGrp);

    // Rear cooling fan shroud (slides backward on explode)
    rearShroudGrp.add(makeCylMesh(0.185, 0.205, 0.14, 22, MAT.motorFin, 0, -0.02, -0.44, Math.PI * 0.5));
    rearShroudGrp.add(makeCylMesh(0.14, 0.14, 0.02, 18, MAT.cabPerf, 0, -0.02, -0.515, Math.PI * 0.5));
    group.add(rearShroudGrp);

    // Shaft coupling lantern & mechanical seal collar
    group.add(makeCylMesh(0.13, 0.15, 0.16, 18, MAT.steel, 0, -0.02, 0.08, Math.PI * 0.5));
    group.add(makeCylMesh(0.038, 0.038, 0.26, 14, MAT.chrome, 0, -0.02, 0.16, Math.PI * 0.5));

    // --- Centrifugal Volute Pump Head (z in [+0.16, +0.34]) ---
    // Back casing plate + volute ring
    group.add(makeCylMesh(0.22, 0.22, 0.08, 24, MAT.pumpVolute, 0, -0.02, 0.21, Math.PI * 0.5));
    // Radial discharge neck going straight UP to (PUMP_XS[index], PUMP_Y + 0.32, PUMP_Z + 0.18)
    group.add(makeCylMesh(0.068, 0.082, 0.26, 16, MAT.pumpVolute, 0, 0.19, 0.18));
    group.add(makeCylMesh(0.115, 0.115, 0.028, 18, MAT.stainless, 0, 0.31, 0.18));

    // Bronze closed-vane impeller (slides forward out of volute when exploded!)
    impellerGrp.add(makeCylMesh(0.145, 0.145, 0.042, 20, MAT.impeller, 0, -0.02, 0.24, Math.PI * 0.5));
    impellerGrp.add(makeCylMesh(0.055, 0.055, 0.065, 14, MAT.brass, 0, -0.02, 0.25, Math.PI * 0.5));
    var vanes = [];
    for (var vi = 0; vi < 6; vi++) {
      var va = (vi / 6) * Math.PI * 2;
      vanes.push({
        x: Math.cos(va) * 0.088,
        y: -0.02 + Math.sin(va) * 0.088,
        z: 0.255,
        sx: 0.016,
        sy: 0.095,
        sz: 0.028,
        rz: va + 0.45
      });
    }
    impellerGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.brass, vanes));
    group.add(impellerGrp);

    // Front volute cover + axial suction nozzle (slides further forward on explode!)
    voluteFrontGrp.add(makeCylMesh(0.22, 0.22, 0.045, 24, MAT.pumpVolute, 0, -0.02, 0.275, Math.PI * 0.5));
    voluteFrontGrp.add(makeCylMesh(0.075, 0.085, 0.10, 18, MAT.pumpVolute, 0, -0.02, 0.32, Math.PI * 0.5));
    voluteFrontGrp.add(makeCylMesh(0.125, 0.125, 0.028, 18, MAT.stainless, 0, -0.02, 0.365, Math.PI * 0.5));

    // Casing & flange bolts (InstancedMesh)
    var bolts = [];
    pushFlangeBolts(bolts, 0, -0.02, 0.285, 0.195, 10, 'z', 0.011);
    pushFlangeBolts(bolts, 0, -0.02, 0.365, 0.098, 6, 'z', 0.010);
    voluteFrontGrp.add(buildInstanced(GEO_HEX_NUT, MAT.chrome, bolts));
    group.add(voluteFrontGrp);

    // Secondary explode inside each pump: reveal bronze impeller & motor shroud
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      rearShroudGrp.position.z = -0.26 * u;
      impellerGrp.position.z = 0.28 * u;
      voluteFrontGrp.position.z = 0.62 * u;
      jboxLidGrp.position.y = 0.16 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3. HX: Gasketed Plate Heat Exchanger (24 Visible Stacked Chevron Plates)
  // Supports fanning out the stacked plates smoothly along Z via onExplode(t)
  // ===========================================================================
  function buildPlateHeatExchanger() {
    var group = new THREE.Group();
    group.name = 'CDU_Plate_Heat_Exchanger';
    group.position.set(HX_POS.x, HX_POS.y, HX_POS.z);

    var plateW = 0.56;
    var plateH = 1.28;
    var frontZ = 0.29;
    var rearZ = -0.29;

    // --- Rear Fixed Pressure Frame Plate + Support Pedestal ---
    var endPlateGeo = createVerticalPlateGeometry(plateW + 0.08, plateH + 0.10, 0.055, 0.03, null, 0.008);
    var rearPlate = enableShadows(new THREE.Mesh(endPlateGeo, MAT.hxEndPlate));
    rearPlate.position.set(0, 0, rearZ);
    group.add(rearPlate);

    // Rear support column & bottom mounting feet
    group.add(makeBoxMesh(0.14, 1.56, 0.08, MAT.hxEndPlate, 0, -0.04, rearZ - 0.14));
    group.add(makeBoxMesh(0.58, 0.06, 0.24, MAT.steelDark, 0, -0.78, rearZ));
    group.add(makeBoxMesh(0.58, 0.06, 0.24, MAT.steelDark, 0, -0.78, frontZ));

    // Upper & lower stainless carrying/guide bars spanning rear to front
    group.add(makeCylMesh(0.022, 0.022, 0.92, 12, MAT.stainless, 0,  plateH * 0.5 + 0.09, -0.02, Math.PI * 0.5));
    group.add(makeCylMesh(0.020, 0.020, 0.92, 12, MAT.stainless, 0, -plateH * 0.5 - 0.09, -0.02, Math.PI * 0.5));

    // --- 2 Rear Primary-Side Port Nozzles & Flanges ---
    var rearPorts = [
      { x: HX_PORTS.priIn[0],  y: HX_PORTS.priIn[1]  - HX_POS.y, mat: MAT.pipe1SupplyFlange },
      { x: HX_PORTS.priOut[0], y: HX_PORTS.priOut[1] - HX_POS.y, mat: MAT.pipe1ReturnFlange }
    ];
    var portBolts = [];
    for (var rp = 0; rp < rearPorts.length; rp++) {
      var rPort = rearPorts[rp];
      group.add(makeCylMesh(0.068, 0.068, 0.12, 18, MAT.stainless, rPort.x, rPort.y, rearZ - 0.07, Math.PI * 0.5));
      group.add(makeCylMesh(0.112, 0.112, 0.026, 18, rPort.mat, rPort.x, rPort.y, rearZ - 0.115, Math.PI * 0.5));
      pushFlangeBolts(portBolts, rPort.x, rPort.y, rearZ - 0.115, 0.09, 6, 'z', 0.010);
    }

    // --- Movable Front Pressure Plate + 2 Front Secondary-Side Port Nozzles ---
    var frontPlateGrp = new THREE.Group();
    var frontPlate = enableShadows(new THREE.Mesh(endPlateGeo, MAT.hxEndPlate));
    frontPlate.position.set(0, 0, frontZ);
    frontPlateGrp.add(frontPlate);

    var frontPorts = [
      { x: HX_PORTS.secOut[0], y: HX_PORTS.secOut[1] - HX_POS.y, mat: MAT.pipe2ColdFlange },
      { x: HX_PORTS.secIn[0],  y: HX_PORTS.secIn[1]  - HX_POS.y, mat: MAT.pipe2HotFlange }
    ];
    var frontPortBolts = [];
    for (var fp = 0; fp < frontPorts.length; fp++) {
      var fPort = frontPorts[fp];
      frontPlateGrp.add(makeCylMesh(0.068, 0.068, 0.12, 18, MAT.stainless, fPort.x, fPort.y, frontZ + 0.07, Math.PI * 0.5));
      frontPlateGrp.add(makeCylMesh(0.112, 0.112, 0.026, 18, fPort.mat, fPort.x, fPort.y, frontZ + 0.115, Math.PI * 0.5));
      pushFlangeBolts(frontPortBolts, fPort.x, fPort.y, frontZ + 0.115, 0.09, 6, 'z', 0.010);
    }
    frontPlateGrp.add(buildInstanced(GEO_HEX_NUT, MAT.chrome, frontPortBolts));
    group.add(frontPlateGrp);

    // --- 8 Perimeter Tie-Rod Compression Bolts (with hex nuts) ---
    var tieRodYs = [-0.52, -0.18, 0.18, 0.52];
    var tieRods = [];
    var tieNuts = [];
    for (var tx = -1; tx <= 1; tx += 2) {
      for (var ty = 0; ty < tieRodYs.length; ty++) {
        var rx = tx * (plateW * 0.5 + 0.045);
        var ry = tieRodYs[ty];
        tieRods.push({ x: rx, y: ry, z: 0, sx: 0.014, sy: 0.82, sz: 0.014, rx: Math.PI * 0.5 });
        tieNuts.push({ x: rx, y: ry, z: rearZ - 0.045, sx: 0.026, sy: 0.028, sz: 0.026, rx: Math.PI * 0.5 });
        tieNuts.push({ x: rx, y: ry, z: frontZ + 0.045, sx: 0.026, sy: 0.028, sz: 0.026, rx: Math.PI * 0.5 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steel, tieRods));
    group.add(buildInstanced(GEO_HEX_NUT, MAT.brass, tieNuts));
    group.add(buildInstanced(GEO_HEX_NUT, MAT.chrome, portBolts));

    // --- 24 Visible Stacked Stainless Heat-Transfer Plates + 23 EPDM Gaskets ---
    var NUM_PLATES = 24;
    var packSpan = 0.48;
    var pitch = packSpan / (NUM_PLATES - 1);
    var startZ = -packSpan * 0.5;

    var evenItems = [];
    var evenBaseZs = [];
    var evenIndices = [];
    var oddItems = [];
    var oddBaseZs = [];
    var oddIndices = [];
    var gasketItems = [];
    var gasketBaseZs = [];
    var gasketIndices = [];

    for (var p = 0; p < NUM_PLATES; p++) {
      var pz = startZ + p * pitch;
      var targetItems = p % 2 === 0 ? evenItems : oddItems;
      var targetZs = p % 2 === 0 ? evenBaseZs : oddBaseZs;
      var targetIdx = p % 2 === 0 ? evenIndices : oddIndices;
      targetItems.push({ x: 0, y: 0, z: pz, sx: plateW, sy: plateH, sz: 0.0085 });
      targetZs.push(pz);
      targetIdx.push(p);

      if (p < NUM_PLATES - 1) {
        var gz = pz + pitch * 0.5;
        gasketItems.push({ x: 0, y: 0, z: gz, sx: plateW - 0.022, sy: plateH - 0.022, sz: 0.0065 });
        gasketBaseZs.push(gz);
        gasketIndices.push(p + 0.5);
      }
    }

    var evenPlatesInst = buildInstanced(GEO_UNIT_BOX, MAT.hxPlateEven, evenItems);
    var oddPlatesInst = buildInstanced(GEO_UNIT_BOX, MAT.hxPlateOdd, oddItems);
    var gasketsInst = buildInstanced(GEO_UNIT_BOX, MAT.hxGasket, gasketItems);
    group.add(evenPlatesInst);
    group.add(oddPlatesInst);
    group.add(gasketsInst);

    // Zero-allocation per-frame explode hook: fans out the 24 stacked plates & front pressure plate
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      var fanStep = 0.016;
      var idx;
      var evenArr = evenPlatesInst.instanceMatrix.array;
      for (idx = 0; idx < evenBaseZs.length; idx++) {
        evenArr[idx * 16 + 14] = evenBaseZs[idx] + evenIndices[idx] * fanStep * u;
      }
      evenPlatesInst.instanceMatrix.needsUpdate = true;

      var oddArr = oddPlatesInst.instanceMatrix.array;
      for (idx = 0; idx < oddBaseZs.length; idx++) {
        oddArr[idx * 16 + 14] = oddBaseZs[idx] + oddIndices[idx] * fanStep * u;
      }
      oddPlatesInst.instanceMatrix.needsUpdate = true;

      var gasArr = gasketsInst.instanceMatrix.array;
      for (idx = 0; idx < gasketBaseZs.length; idx++) {
        gasArr[idx * 16 + 14] = gasketBaseZs[idx] + gasketIndices[idx] * fanStep * u;
      }
      gasketsInst.instanceMatrix.needsUpdate = true;

      frontPlateGrp.position.z = (NUM_PLATES - 1) * fanStep * u + 0.10 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. TANK: Bladder Expansion Vessel + Makeup Coolant Reservoir & Dosing Pump
  // ===========================================================================
  function buildTankAssembly() {
    var group = new THREE.Group();
    group.name = 'CDU_Expansion_Tank_And_Makeup';
    group.position.set(TANK_POS.x, TANK_POS.y, TANK_POS.z);

    // --- Main Pressurized Bladder Expansion Vessel (at local x = -0.04, y = +0.10, z = -0.04) ---
    var tx = -0.04;
    var ty = 0.10;
    var tz = -0.04;
    var tr = 0.25;

    // Lower vessel half + mounting bracket rings
    group.add(makeCylMesh(tr, tr, 0.56, 24, MAT.tankShell, tx, ty - 0.14, tz));
    var botDome = new THREE.Mesh(new THREE.SphereGeometry(tr, 24, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), MAT.tankShell);
    botDome.position.set(tx, ty - 0.42, tz);
    group.add(enableShadows(botDome));

    // Stainless clamping strap brackets securing tank to cabinet frame
    group.add(makeCylMesh(tr + 0.015, tr + 0.015, 0.036, 24, MAT.stainless, tx, ty - 0.24, tz));
    group.add(makeCylMesh(tr + 0.015, tr + 0.015, 0.036, 24, MAT.stainless, tx, ty + 0.10, tz));
    group.add(makeBoxMesh(0.14, 0.44, 0.04, MAT.steelDark, tx - 0.24, ty - 0.07, tz - 0.10));

    // Internal EPDM diaphragm bladder (revealed when top dome lifts on explode!)
    var bladder = new THREE.Mesh(new THREE.SphereGeometry(tr * 0.80, 18, 14), MAT.tankBladder);
    bladder.scale.set(1, 1.38, 1);
    bladder.position.set(tx, ty + 0.04, tz);
    group.add(enableShadows(bladder));

    // Upper vessel dome + air pre-charge valve + pressure gauge (lifts on explode!)
    var topCapGrp = new THREE.Group();
    var topDome = new THREE.Mesh(new THREE.SphereGeometry(tr, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), MAT.tankShell);
    topDome.position.set(tx, ty + 0.14, tz);
    topCapGrp.add(enableShadows(topDome));
    topCapGrp.add(makeCylMesh(0.038, 0.048, 0.06, 14, MAT.stainless, tx, ty + 0.41, tz));
    topCapGrp.add(makeCylMesh(0.016, 0.016, 0.06, 12, MAT.brass, tx, ty + 0.46, tz)); // Schrader N2 valve
    // Top analog pressure gauge
    topCapGrp.add(makeCylMesh(0.052, 0.052, 0.026, 16, MAT.chrome, tx + 0.10, ty + 0.43, tz + 0.06, Math.PI * 0.5));
    topCapGrp.add(makeCylMesh(0.042, 0.042, 0.028, 16, MAT.cabPanel, tx + 0.10, ty + 0.43, tz + 0.062, Math.PI * 0.5));
    group.add(topCapGrp);

    // Bottom fluid port fitting connecting to pipe2 branch at (-0.56, +0.74, +0.20)
    group.add(makeCylMesh(0.032, 0.032, 0.18, 14, MAT.brass, tx, ty - 0.58, tz));
    group.add(makeCylMesh(0.056, 0.056, 0.024, 14, MAT.pipe2ColdFlange, tx, ty - 0.65, tz));

    // --- Coolant Makeup Fill Reservoir + Mini Dosing Pump (front-right of tank) ---
    var mx = 0.06;
    var my = -0.58;
    var mz = 0.34;
    // Translucent reservoir vessel + visible PG25 blue coolant column inside
    group.add(makeCylMesh(0.115, 0.115, 0.34, 18, MAT.cabGlass, mx, my, mz));
    group.add(makeCylMesh(0.098, 0.098, 0.24, 16, MAT.coolantFluid, mx, my - 0.04, mz));
    group.add(makeCylMesh(0.122, 0.122, 0.028, 18, MAT.stainless, mx, my - 0.175, mz));
    group.add(makeCylMesh(0.122, 0.122, 0.030, 18, MAT.cabPanelTrim, mx, my + 0.175, mz));
    group.add(makeCylMesh(0.048, 0.048, 0.042, 14, MAT.pipe2Cold, mx, my + 0.205, mz)); // Fill cap

    // Level gauge scale tick marks (InstancedMesh)
    var ticks = [];
    for (var ti = 0; ti < 6; ti++) {
      ticks.push({ x: mx, y: my - 0.12 + ti * 0.048, z: mz + 0.116, sx: 0.045, sy: 0.008, sz: 0.008 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.cabFrame, ticks));

    // Micro diaphragm makeup dosing pump + solenoid check valve below reservoir
    group.add(makeBoxMesh(0.12, 0.11, 0.12, MAT.motorBody, mx + 0.16, my - 0.06, mz));
    group.add(makeCylMesh(0.038, 0.038, 0.08, 14, MAT.brass, mx + 0.16, my - 0.14, mz));
    group.add(makeCylMesh(0.015, 0.015, 0.16, 10, MAT.stainless, mx + 0.08, my - 0.15, mz, 0, 0, Math.PI * 0.5));

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      topCapGrp.position.y = 0.42 * u;
    };

    return group;
  }

  // ===========================================================================
  // 5. FILTER: Duplex Stainless Cartridge / Basket Filter Skid
  // Lifts bolted lids and raises internal pleated filter baskets on explode
  // ===========================================================================
  function buildFilterSkid() {
    var group = new THREE.Group();
    group.name = 'CDU_Duplex_Filter_Skid';
    group.position.set(FILTER_POS.x, FILTER_POS.y, FILTER_POS.z);

    var vesselOffsets = [-0.15, 0.15];
    var lidGrp = new THREE.Group();
    var basketGrp = new THREE.Group();
    var bolts = [];
    var basketRings = [];

    // Shared mounting rail & inlet/outlet cross-headers
    group.add(makeBoxMesh(0.56, 0.04, 0.24, MAT.steelDark, 0, -0.34, 0));
    // Inlet cross-header (connects left inlet at world (+0.26, -0.38, +0.50))
    group.add(makeCylMesh(0.036, 0.036, 0.46, 14, MAT.stainless, -0.06, -0.20, 0, 0, 0, Math.PI * 0.5));
    group.add(makeCylMesh(0.068, 0.068, 0.024, 16, MAT.pipe2ColdFlange, -0.28, -0.20, 0, 0, 0, Math.PI * 0.5));
    // Outlet cross-header (exits bottom at world (+0.54, -0.54, +0.58))
    group.add(makeCylMesh(0.036, 0.036, 0.36, 14, MAT.stainless, 0, -0.36, 0.08, 0, 0, Math.PI * 0.5));

    for (var vi = 0; vi < vesselOffsets.length; vi++) {
      var vx = vesselOffsets[vi];
      // Cylindrical stainless filter housing
      group.add(makeCylMesh(0.115, 0.115, 0.56, 20, MAT.filterBody, vx, -0.02, 0));
      group.add(makeCylMesh(0.135, 0.135, 0.032, 20, MAT.stainless, vx, 0.25, 0)); // Top flange collar
      // Bottom drain petcock valve
      group.add(makeCylMesh(0.018, 0.018, 0.08, 10, MAT.brass, vx, -0.34, 0.04));

      // Internal pleated filter basket element (slides up halfway when exploded!)
      basketGrp.add(makeCylMesh(0.082, 0.082, 0.44, 18, MAT.filterBasket, vx, 0.0, 0));
      basketGrp.add(makeCylMesh(0.045, 0.045, 0.04, 14, MAT.stainless, vx, 0.23, 0));
      for (var ri = -2; ri <= 2; ri++) {
        basketRings.push({ x: vx, y: ri * 0.085, z: 0, sx: 0.088, sy: 0.012, sz: 0.088 });
      }

      // Bolted top cover lid + air vent plug
      lidGrp.add(makeCylMesh(0.138, 0.138, 0.034, 20, MAT.stainless, vx, 0.285, 0));
      lidGrp.add(makeCylMesh(0.024, 0.024, 0.04, 10, MAT.brass, vx, 0.32, 0));
      pushFlangeBolts(bolts, vx, 0.305, 0, 0.112, 6, 'y', 0.011);
    }

    basketGrp.add(buildInstanced(GEO_UNIT_CYL, MAT.steel, basketRings));
    lidGrp.add(buildInstanced(GEO_HEX_NUT, MAT.brass, bolts));
    group.add(basketGrp);
    group.add(lidGrp);

    // Differential Pressure (DP) Indicator Gauge bridging both vessels
    group.add(makeCylMesh(0.056, 0.056, 0.032, 18, MAT.chrome, 0, 0.16, 0.14, Math.PI * 0.5));
    group.add(makeCylMesh(0.046, 0.046, 0.034, 18, MAT.cabPanel, 0, 0.16, 0.142, Math.PI * 0.5));
    group.add(makeBoxMesh(0.04, 0.012, 0.01, MAT.uiAmber, 0.01, 0.16, 0.16)); // Needle indicator
    group.add(makeCylMesh(0.010, 0.010, 0.18, 8, MAT.copper, 0, 0.16, 0.06, Math.PI * 0.5));

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      basketGrp.position.y = 0.32 * u;
      lidGrp.position.y = 0.62 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. VALVE: Proportional Control Valve (#1) + Manifold P/T/Flow Sensors (#2)
  // ===========================================================================
  function buildProportionalValve() {
    var group = new THREE.Group();
    group.name = 'CDU_Proportional_Control_Valve';
    group.position.set(VALVE1_POS.x, VALVE1_POS.y, VALVE1_POS.z);

    // 3-Way Flanged Brass/Stainless Valve Body (A-port top, AB-port bottom, B-port rear bypass)
    group.add(makeCylMesh(0.062, 0.062, 0.24, 16, MAT.valveBody, 0, 0, 0));
    group.add(makeCylMesh(0.056, 0.056, 0.16, 16, MAT.valveBody, 0, 0, -0.08, Math.PI * 0.5));
    group.add(makeCylMesh(0.075, 0.075, 0.09, 18, MAT.brass, 0, 0, 0)); // Central valve chamber

    // Flanges on A, AB, B ports
    var bolts = [];
    group.add(makeCylMesh(0.105, 0.105, 0.024, 18, MAT.pipe1SupplyFlange, 0,  0.12, 0));
    group.add(makeCylMesh(0.105, 0.105, 0.024, 18, MAT.pipe1SupplyFlange, 0, -0.12, 0));
    group.add(makeCylMesh(0.095, 0.095, 0.024, 18, MAT.pipe1ReturnFlange, 0, 0, -0.16, Math.PI * 0.5));
    pushFlangeBolts(bolts, 0,  0.12, 0, 0.082, 6, 'y', 0.010);
    pushFlangeBolts(bolts, 0, -0.12, 0, 0.082, 6, 'y', 0.010);
    pushFlangeBolts(bolts, 0, 0, -0.16, 0.075, 6, 'z', 0.010);
    group.add(buildInstanced(GEO_HEX_NUT, MAT.chrome, bolts));

    // Valve stem yoke + Electric Motorized Proportional Actuator (front +Z)
    var actuatorGrp = new THREE.Group();
    actuatorGrp.add(makeCylMesh(0.024, 0.024, 0.14, 12, MAT.chrome, 0, 0, 0.08, Math.PI * 0.5));
    actuatorGrp.add(makeBoxMesh(0.18, 0.20, 0.16, MAT.actuatorBody, 0, 0.02, 0.18));
    actuatorGrp.add(makeBoxMesh(0.15, 0.16, 0.02, MAT.cabPanelTrim, 0, 0.02, 0.265));
    // Valve position indicator dial + manual declutch handwheel
    actuatorGrp.add(makeCylMesh(0.048, 0.048, 0.022, 16, MAT.cabPanel, 0, 0.05, 0.275, Math.PI * 0.5));
    actuatorGrp.add(makeBoxMesh(0.045, 0.012, 0.012, MAT.uiGreen, 0.01, 0.05, 0.288));
    actuatorGrp.add(makeCylMesh(0.042, 0.042, 0.02, 14, MAT.steelDark, 0.11, 0.02, 0.18, 0, 0, Math.PI * 0.5));
    group.add(actuatorGrp);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      actuatorGrp.position.z = 0.22 * u;
    };

    return group;
  }

  function buildSensorAndValveManifold() {
    var group = new THREE.Group();
    group.name = 'CDU_Flow_Pressure_Temp_Sensors';
    group.position.set(VALVE2_POS.x, VALVE2_POS.y, VALVE2_POS.z);

    // Inline Electromagnetic Flowmeter Spool + Digital Transmitter Head (vertical inline on supply riser)
    group.add(makeCylMesh(0.068, 0.068, 0.34, 18, MAT.valveBody, 0, 0, 0));
    group.add(makeCylMesh(0.088, 0.088, 0.14, 18, MAT.pipe2Cold, 0, 0, 0));
    group.add(makeCylMesh(0.110, 0.110, 0.024, 18, MAT.pipe2ColdFlange, 0,  0.17, 0));
    group.add(makeCylMesh(0.110, 0.110, 0.024, 18, MAT.pipe2ColdFlange, 0, -0.17, 0));
    // Digital flow transmitter housing with illuminated screen
    group.add(makeCylMesh(0.018, 0.018, 0.09, 10, MAT.stainless, 0, 0.04, 0.09, Math.PI * 0.5));
    group.add(makeBoxMesh(0.14, 0.12, 0.09, MAT.actuatorBody, 0, 0.04, 0.16));
    group.add(makeBoxMesh(0.10, 0.065, 0.012, MAT.sensorScreen, 0, 0.05, 0.208));

    // Pressure Transmitter #1 (Supply) & #2 (Return/Differential) with M12 connectors
    var ptPositions = [
      [-0.14, 0.08, 0.05],
      [ 0.14, 0.08, 0.05]
    ];
    for (var pi = 0; pi < ptPositions.length; pi++) {
      var p = ptPositions[pi];
      group.add(makeCylMesh(0.024, 0.024, 0.12, 14, MAT.stainless, p[0], p[1], p[2]));
      group.add(makeCylMesh(0.014, 0.014, 0.04, 10, MAT.brass, p[0], p[1] - 0.07, p[2]));
      group.add(makeCylMesh(0.016, 0.016, 0.04, 10, MAT.cabPerf, p[0], p[1] + 0.075, p[2]));
    }

    // RTD Temperature Sensor Thermowells + Compact Stainless Heads
    group.add(makeCylMesh(0.016, 0.016, 0.10, 12, MAT.chrome, -0.11, -0.09, 0.06, Math.PI * 0.5));
    group.add(makeCylMesh(0.032, 0.032, 0.04, 14, MAT.brass, -0.11, -0.09, 0.12, Math.PI * 0.5));

    // Manual Quarter-Turn Isolation Ball Valve with blue lever handle
    group.add(makeCylMesh(0.052, 0.052, 0.12, 16, MAT.brass, 0, -0.25, 0));
    group.add(makeCylMesh(0.016, 0.016, 0.06, 10, MAT.chrome, 0, -0.25, 0.06, Math.PI * 0.5));
    group.add(makeBoxMesh(0.16, 0.018, 0.032, MAT.pipe2Cold, 0.06, -0.25, 0.095));

    var bolts = [];
    pushFlangeBolts(bolts, 0,  0.17, 0, 0.088, 6, 'y', 0.010);
    pushFlangeBolts(bolts, 0, -0.17, 0, 0.088, 6, 'y', 0.010);
    group.add(buildInstanced(GEO_HEX_NUT, MAT.chrome, bolts));

    return group;
  }

  // ===========================================================================
  // 7. PIPE1: Primary Side Facility Supply & Return Piping (Emerald / Violet)
  // ===========================================================================
  function buildPrimaryPiping() {
    var group = new THREE.Group();
    group.name = 'CDU_Primary_Facility_Piping';

    var bolts = [];
    var r = 0.048;

    // Primary Supply (Facility Chilled Water IN): Top Port (+0.54, +2.38, -0.58)
    // -> Drops to Proportional Valve top (+0.54, +1.20, +0.18)
    addPipeRun(
      group,
      [
        [0.54,  2.38, -0.58],
        [0.54,  1.62, -0.58],
        [0.54,  1.62,  0.18],
        [0.54,  1.20,  0.18]
      ],
      r,
      MAT.pipe1Supply,
      MAT.pipe1SupplyFlange,
      bolts,
      {
        flanges: [
          { x: 0.54, y: 2.38, z: -0.58, axis: 'y', scale: 1.75 }
        ]
      }
    );

    // Primary Supply continued: Proportional Valve bottom (+0.54, +0.96, +0.18)
    // -> Curves down & back into HX Primary Inlet (+0.16, -0.34, -0.73)
    addPipeRun(
      group,
      [
        [0.54,  0.96,  0.18],
        [0.54,  0.16,  0.18],
        [0.54,  0.16, -0.88],
        [0.16, -0.34, -0.88],
        [0.16, -0.34, -0.73]
      ],
      r,
      MAT.pipe1Supply,
      MAT.pipe1SupplyFlange,
      bolts,
      {
        flanges: [
          { x: 0.16, y: -0.34, z: -0.74, axis: 'z', scale: 1.65 }
        ]
      }
    );

    // Primary Return (Facility Warm Water OUT): HX Primary Outlet (+0.16, +0.54, -0.73)
    // -> Rises cleanly to Top Port (+0.22, +2.38, -0.68)
    addPipeRun(
      group,
      [
        [0.16,  0.54, -0.73],
        [0.16,  0.54, -0.92],
        [0.22,  1.38, -0.92],
        [0.22,  1.38, -0.68],
        [0.22,  2.38, -0.68]
      ],
      r,
      MAT.pipe1Return,
      MAT.pipe1ReturnFlange,
      bolts,
      {
        flanges: [
          { x: 0.16, y: 0.54, z: -0.74, axis: 'z', scale: 1.65 },
          { x: 0.22, y: 2.38, z: -0.68, axis: 'y', scale: 1.75 }
        ]
      }
    );

    // 3-Way Valve Bypass Link (Valve rear B-port -> Primary Return vertical riser)
    addPipeRun(
      group,
      [
        [0.54, 1.08,  0.02],
        [0.54, 1.08, -0.68],
        [0.22, 1.08, -0.68]
      ],
      r * 0.85,
      MAT.pipe1Return,
      MAT.pipe1ReturnFlange,
      bolts
    );

    // Automatic air-bleed vent + pressure test tap on Primary Return top leg
    group.add(makeCylMesh(0.028, 0.028, 0.09, 14, MAT.brass, 0.22, 1.46, -0.80));
    // Pipe support clamp collars
    group.add(makeCylMesh(0.062, 0.062, 0.05, 14, MAT.insulation, 0.54, 1.92, -0.58));
    group.add(makeCylMesh(0.062, 0.062, 0.05, 14, MAT.insulation, 0.22, 1.92, -0.68));

    group.add(buildInstanced(GEO_HEX_NUT, MAT.chrome, bolts));
    return group;
  }

  // ===========================================================================
  // 8. PIPE2: Secondary Side IT Rack Coolant Piping (Cold Blue / Hot Coral-Red)
  // ===========================================================================
  function buildSecondaryPiping() {
    var group = new THREE.Group();
    group.name = 'CDU_Secondary_Rack_Piping';

    var bolts = [];
    var r = 0.048;

    // 1. Cold Supply: HX Secondary Outlet (-0.16, -0.34, +0.05) -> Filter Inlet (+0.26, -0.38, +0.50)
    addPipeRun(
      group,
      [
        [-0.16, -0.34, 0.05],
        [-0.16, -0.38, 0.50],
        [ 0.26, -0.38, 0.50]
      ],
      r,
      MAT.pipe2Cold,
      MAT.pipe2ColdFlange,
      bolts,
      {
        flanges: [
          { x: -0.16, y: -0.34, z: 0.06, axis: 'z', scale: 1.65 }
        ]
      }
    );

    // 2. Cold Supply: Filter Outlet (+0.54, -0.54, +0.58) -> Dual Pump Suction Header (y = -1.54, z = +0.64)
    addPipeRun(
      group,
      [
        [ 0.54, -0.54, 0.58],
        [ 0.54, -0.88, 0.58],
        [ 0.00, -0.88, 0.64],
        [ 0.00, -1.54, 0.64]
      ],
      r,
      MAT.pipe2Cold,
      MAT.pipe2ColdFlange,
      bolts
    );
    // Horizontal Suction Manifold Header splitting left & right to Pump 1 & Pump 2 suctions
    addPipeRun(
      group,
      [
        [-0.44, -1.54, 0.61],
        [-0.44, -1.54, 0.64],
        [ 0.44, -1.54, 0.64],
        [ 0.44, -1.54, 0.61]
      ],
      r,
      MAT.pipe2Cold,
      MAT.pipe2ColdFlange,
      bolts
    );

    // 3. Cold Supply: Dual Pump Discharge Header (y = -1.08, z = +0.42) -> Central Riser -> Sensor Block (#2) -> Top Supply Port
    addPipeRun(
      group,
      [
        [-0.44, -1.21, 0.42],
        [-0.44, -1.06, 0.42],
        [ 0.44, -1.06, 0.42],
        [ 0.44, -1.21, 0.42]
      ],
      r,
      MAT.pipe2Cold,
      MAT.pipe2ColdFlange,
      bolts
    );
    // Central Cold Supply Riser up to Sensor Block bottom (+0.54, +0.35, +0.58)
    addPipeRun(
      group,
      [
        [ 0.00, -1.06, 0.42],
        [ 0.00, -0.02, 0.34],
        [ 0.00,  0.18, 0.58],
        [ 0.54,  0.18, 0.58],
        [ 0.54,  0.35, 0.58]
      ],
      r,
      MAT.pipe2Cold,
      MAT.pipe2ColdFlange,
      bolts
    );
    // From Sensor Block top (+0.54, +0.69, +0.58) -> Top Roof Supply Port (-0.34, +2.38, -0.38)
    addPipeRun(
      group,
      [
        [ 0.54, 0.69,  0.58],
        [ 0.54, 1.06,  0.58],
        [-0.34, 1.06,  0.58],
        [-0.34, 1.06, -0.38],
        [-0.34, 2.38, -0.38]
      ],
      r,
      MAT.pipe2Cold,
      MAT.pipe2ColdFlange,
      bolts,
      {
        flanges: [
          { x: -0.34, y: 2.38, z: -0.38, axis: 'y', scale: 1.75 }
        ]
      }
    );

    // 4. Expansion Tank & Makeup Branch Tee connecting into Cold Supply line
    addPipeRun(
      group,
      [
        [-0.34, 0.68, 0.58],
        [-0.56, 0.68, 0.58],
        [-0.56, 0.68, 0.20]
      ],
      r * 0.68,
      MAT.pipe2Cold,
      MAT.pipe2ColdFlange,
      bolts
    );

    // 5. Hot Return: Top Roof Return Port (-0.66, +2.38, -0.38) -> HX Secondary Inlet (-0.16, +0.54, +0.05)
    addPipeRun(
      group,
      [
        [-0.66, 2.38, -0.38],
        [-0.66, 0.54, -0.38],
        [-0.66, 0.54,  0.05],
        [-0.16, 0.54,  0.05]
      ],
      r,
      MAT.pipe2Hot,
      MAT.pipe2HotFlange,
      bolts,
      {
        flanges: [
          { x: -0.66, y: 2.38, z: -0.38, axis: 'y', scale: 1.75 },
          { x: -0.16, y: 0.54, z:  0.06, axis: 'z', scale: 1.65 }
        ]
      }
    );

    // Hot return thermowell sensor & insulation sleeves
    group.add(makeCylMesh(0.062, 0.062, 0.05, 14, MAT.insulation, -0.34, 1.90, -0.38));
    group.add(makeCylMesh(0.062, 0.062, 0.05, 14, MAT.insulation, -0.66, 1.90, -0.38));
    group.add(makeCylMesh(0.022, 0.022, 0.07, 10, MAT.brass, -0.42, 0.54, 0.10, Math.PI * 0.5));

    group.add(buildInstanced(GEO_HEX_NUT, MAT.chrome, bolts));
    return group;
  }

  // ===========================================================================
  // 9. CTRL: Industrial PLC Enclosure + Color HMI Touchscreen Panel
  // Separates front HMI touchscreen bezel from internal PLC backplane on explode
  // ===========================================================================
  function buildControllerAndHmi() {
    var group = new THREE.Group();
    group.name = 'CDU_Controller_And_HMI';
    group.position.set(CTRL_POS.x, CTRL_POS.y, CTRL_POS.z);

    // --- Rear PLC Electronics Enclosure (DIN Rail, CPU, I/O, 24V PSU, Breakers) ---
    var plcGrp = new THREE.Group();
    plcGrp.add(makeBoxMesh(1.06, 0.64, 0.22, MAT.plcBody, 0, 0, -0.06));
    plcGrp.add(makeBoxMesh(0.98, 0.56, 0.03, MAT.steelDark, 0, 0, 0.04)); // Internal backplane
    // DIN rail bar
    plcGrp.add(makeBoxMesh(0.90, 0.035, 0.02, MAT.chrome, 0, 0.04, 0.065));

    // PLC CPU + I/O cards + 24VDC power supply + circuit breakers (InstancedMesh)
    var plcModules = [];
    for (var mi = -4; mi <= 4; mi++) {
      plcModules.push({
        x: mi * 0.095,
        y: 0.04,
        z: 0.115,
        sx: 0.078,
        sy: 0.24,
        sz: 0.095
      });
    }
    plcGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.cabPanel, plcModules));

    // Terminal blocks along lower rail
    var terms = [];
    for (var ti = -9; ti <= 9; ti++) {
      terms.push({ x: ti * 0.044, y: -0.18, z: 0.085, sx: 0.034, sy: 0.075, sz: 0.055 });
    }
    plcGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.cabPerf, terms));
    group.add(plcGrp);

    // --- Front Color HMI Touchscreen Bezel + Status UI + E-Stop (moves forward on explode) ---
    var hmiGrp = new THREE.Group();
    hmiGrp.add(makeBoxMesh(0.90, 0.54, 0.06, MAT.hmiBezel, 0, 0, 0.20));
    hmiGrp.add(makeBoxMesh(0.62, 0.40, 0.018, MAT.hmiScreen, -0.08, 0, 0.232));

    // Simulated high-contrast CDU SCADA dashboard bars & telemetry readouts (no textures!)
    var uiBars = [
      // Top status header bar
      { x: -0.08, y: 0.16, z: 0.244, sx: 0.56, sy: 0.038, sz: 0.008 },
      // Secondary flow / supply temp gauges
      { x: -0.26, y: 0.05, z: 0.244, sx: 0.16, sy: 0.12, sz: 0.008 },
      { x: -0.08, y: 0.05, z: 0.244, sx: 0.16, sy: 0.12, sz: 0.008 }
    ];
    hmiGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.uiCyan, uiBars));

    var uiGreenBars = [
      { x:  0.10, y:  0.07, z: 0.244, sx: 0.15, sy: 0.045, sz: 0.008 }, // Pump A RUN
      { x: -0.20, y: -0.09, z: 0.244, sx: 0.24, sy: 0.055, sz: 0.008 }, // ΔP OK bar
      { x:  0.09, y: -0.09, z: 0.244, sx: 0.18, sy: 0.055, sz: 0.008 }
    ];
    hmiGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.uiGreen, uiGreenBars));
    hmiGrp.add(makeBoxMesh(0.15, 0.045, 0.008, MAT.uiAmber, 0.10, 0.01, 0.244)); // Pump B STBY

    // Physical Emergency Stop Mushroom Pushbutton + Yellow Collar on right side of HMI bezel
    hmiGrp.add(makeCylMesh(0.056, 0.056, 0.018, 18, MAT.eStopYellow, 0.34, 0.08, 0.24, Math.PI * 0.5));
    hmiGrp.add(makeCylMesh(0.022, 0.022, 0.026, 14, MAT.chrome,      0.34, 0.08, 0.255, Math.PI * 0.5));
    hmiGrp.add(makeCylMesh(0.040, 0.036, 0.028, 18, MAT.eStopRed,    0.34, 0.08, 0.275, Math.PI * 0.5));

    // Pilot LEDs (Power / Run / Alarm) + USB service port cover
    hmiGrp.add(makeCylMesh(0.016, 0.016, 0.018, 12, MAT.uiGreen, 0.30, -0.08, 0.236, Math.PI * 0.5));
    hmiGrp.add(makeCylMesh(0.016, 0.016, 0.018, 12, MAT.uiAmber, 0.35, -0.08, 0.236, Math.PI * 0.5));
    hmiGrp.add(makeCylMesh(0.016, 0.016, 0.018, 12, MAT.uiCoral, 0.40, -0.08, 0.236, Math.PI * 0.5));
    hmiGrp.add(makeBoxMesh(0.055, 0.035, 0.016, MAT.steelDark, 0.35, -0.16, 0.235));

    group.add(hmiGrp);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      hmiGrp.position.z = 0.42 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Explodable CDU Modules
  // Allowed IDs ONLY: 'pump', 'hx', 'tank', 'filter', 'valve', 'pipe2', 'pipe1', 'ctrl', 'cabinet'
  // ===========================================================================
  var parts = [];

  // 1. Cabinet Shell & Structural Skeleton (outer parts explode cleanly outward/back)
  parts.push({ id: 'cabinet', obj: buildCabinetChassis(),      ex: [ 0.00,  0.00, -2.55] });
  parts.push({ id: 'cabinet', obj: buildCabinetRearPanel(),    ex: [ 0.00,  0.00, -3.55] });
  parts.push({ id: 'cabinet', obj: buildCabinetTopRoof(),      ex: [ 0.00,  2.15,  0.00] });
  parts.push({ id: 'cabinet', obj: buildCabinetSidePanel(-1),  ex: [-2.45,  0.00,  0.00] });
  parts.push({ id: 'cabinet', obj: buildCabinetSidePanel(1),   ex: [ 2.45,  0.00,  0.00] });
  parts.push({ id: 'cabinet', obj: buildCabinetFrontDoor(),    ex: [ 0.00,  0.00,  3.10] });

  // 2. Plate Heat Exchanger (central thermal core)
  parts.push({ id: 'hx',      obj: buildPlateHeatExchanger(),  ex: [ 0.00,  0.10, -0.65] });

  // 3. Redundant Pumps (2 units fanning out lower-left & lower-right)
  parts.push({ id: 'pump',    obj: buildPumpUnit(0),           ex: [-1.25, -0.55,  0.95] });
  parts.push({ id: 'pump',    obj: buildPumpUnit(1),           ex: [ 1.25, -0.55,  0.95] });

  // 4. Expansion Tank & Makeup Reservoir (upper-left wing)
  parts.push({ id: 'tank',    obj: buildTankAssembly(),        ex: [-1.40,  1.05,  0.65] });

  // 5. Duplex Cartridge/Basket Filter Skid (mid-right wing)
  parts.push({ id: 'filter',  obj: buildFilterSkid(),          ex: [ 1.45, -0.05,  0.85] });

  // 6. Proportional Control Valve & Manifold P/T/Flow Sensors (upper-right wing)
  parts.push({ id: 'valve',   obj: buildProportionalValve(),       ex: [ 1.40,  1.15,  0.40] });
  parts.push({ id: 'valve',   obj: buildSensorAndValveManifold(),  ex: [ 1.45,  0.55,  1.15] });

  // 7. Primary & Secondary Coolant Piping Loops (layered clearly in Y & Z)
  parts.push({ id: 'pipe1',   obj: buildPrimaryPiping(),       ex: [ 0.00,  1.75, -0.15] });
  parts.push({ id: 'pipe2',   obj: buildSecondaryPiping(),     ex: [ 0.00,  0.35,  1.35] });

  // 8. Controller & HMI Touchscreen (upper-front)
  parts.push({ id: 'ctrl',    obj: buildControllerAndHmi(),    ex: [ 0.00,  1.10,  1.85] });

  return parts;
};
