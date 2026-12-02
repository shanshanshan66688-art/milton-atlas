window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

window.GEMINI_MODELS.cam_cis = function (THREE) {
  'use strict';

  // Shared math temporaries for InstancedMesh composition
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // Custom cubic Bezier curve for arched wire-bond loops (ES6 class extends THREE.Curve)
  class BondWireCurve extends THREE.Curve {
    constructor(p0, p1, p2, p3) {
      super();
      this.p0 = p0;
      this.p1 = p1;
      this.p2 = p2;
      this.p3 = p3;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var u = 1 - t;
      var uu = u * u;
      var tt = t * t;
      var uuu = uu * u;
      var ttt = tt * t;
      out.set(
        uuu * this.p0.x + 3 * uu * t * this.p1.x + 3 * u * tt * this.p2.x + ttt * this.p3.x,
        uuu * this.p0.y + 3 * uu * t * this.p1.y + 3 * u * tt * this.p2.y + ttt * this.p3.y,
        uuu * this.p0.z + 3 * uu * t * this.p1.z + 3 * u * tt * this.p2.z + ttt * this.p3.z
      );
      return out;
    }
  }

  // Strict palette materials (MeshStandardMaterial ONLY)
  // Grayscale in [0x4c545d..0x9aa3ad], copper 0xb87333, beige 0xc9a66b, crimson 0xc8102e (BSI only)
  function stdMat(hex, roughness, metalness, opts) {
    var cfg = { color: hex, roughness: roughness, metalness: metalness };
    if (opts) {
      if (opts.transparent) cfg.transparent = true;
      if (opts.opacity !== undefined) cfg.opacity = opts.opacity;
      if (opts.depthWrite !== undefined) cfg.depthWrite = opts.depthWrite;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Package ceramic, lid bezel, solder, seal, optical cover glass
    ceramicDark: stdMat(0x4c545d, 0.56, 0.10),
    ceramicBody: stdMat(0x555d67, 0.48, 0.14),
    ceramicStep: stdMat(0x6a727b, 0.44, 0.18),
    sealGasket: stdMat(0x4c545d, 0.68, 0.06),
    lidBezel: stdMat(0x5f6871, 0.34, 0.72),
    lidCrown: stdMat(0x8a939d, 0.26, 0.82),
    solderBall: stdMat(0x8a939d, 0.22, 0.80),
    solderCap: stdMat(0x9aa3ad, 0.22, 0.82),
    coverGlass: stdMat(0x9aa3ad, 0.06, 0.14, { transparent: true, opacity: 0.30, depthWrite: false }),
    glassEdge: stdMat(0x929ba5, 0.16, 0.26, { transparent: true, opacity: 0.62 }),
    goldWire: stdMat(0xc9a66b, 0.22, 0.84),
    mlccBody: stdMat(0xc9a66b, 0.46, 0.10),

    // Logic wafer, hybrid bonding copper, dielectric, pixel wafer
    logicBase: stdMat(0x4c545d, 0.24, 0.66),
    logicBlockDark: stdMat(0x5f6871, 0.28, 0.60),
    logicBlockMid: stdMat(0x737c85, 0.24, 0.66),
    copper: stdMat(0xb87333, 0.25, 0.82),
    copperMatte: stdMat(0xb87333, 0.38, 0.70),
    oxideDielectric: stdMat(0x737c85, 0.22, 0.10, { transparent: true, opacity: 0.42, depthWrite: false }),
    pixelSilicon: stdMat(0x5f6871, 0.22, 0.68),
    pixelCircuit: stdMat(0x6a727b, 0.26, 0.64),
    pixelGrid: stdMat(0x7f8791, 0.26, 0.72),
    metalFrame: stdMat(0x7f8791, 0.28, 0.78),

    // BSI photodiodes (crimson accent 0xc8102e used ONLY here)
    bsiSilicon: stdMat(0x555d67, 0.26, 0.62),
    bsiContact: stdMat(0x7f8791, 0.26, 0.76),
    bsiCrimson: stdMat(0xc8102e, 0.24, 0.32),

    // DTI isolation walls, 2x2 CFA optical tiles, microlens array
    dtiWall: stdMat(0x5f6871, 0.34, 0.44),
    dtiCap: stdMat(0x8a939d, 0.24, 0.82),
    cfaGrid: stdMat(0x6a727b, 0.30, 0.74),
    cfaBeige: stdMat(0xc9a66b, 0.20, 0.08, { transparent: true, opacity: 0.86 }),
    cfaLight: stdMat(0x929ba5, 0.18, 0.08, { transparent: true, opacity: 0.84 }),
    cfaDark: stdMat(0x555d67, 0.22, 0.08, { transparent: true, opacity: 0.88 }),
    mlSheet: stdMat(0x929ba5, 0.12, 0.10, { transparent: true, opacity: 0.36, depthWrite: false }),
    mlLens: stdMat(0x9aa3ad, 0.08, 0.16, { transparent: true, opacity: 0.62 })
  };

  // Geometry helpers (Three.js r128 compatible)
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function createRoundedRectShape(w, d, r, pin1Chamfer) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var c0 = pin1Chamfer > 0 ? Math.min(pin1Chamfer, hw * 0.45, hd * 0.45) : rr;

    var shape = new THREE.Shape();
    shape.moveTo(-hw + c0, -hd);
    shape.lineTo(hw - rr, -hd);
    if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    shape.lineTo(hw, hd - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd + c0);
    if (pin1Chamfer > 0) {
      shape.lineTo(-hw + c0, -hd);
    } else if (rr > 0) {
      shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    }
    shape.closePath();
    return shape;
  }

  function createRoundedHolePath(cx, cy, w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);

    var path = new THREE.Path();
    path.moveTo(cx - hw + rr, cy + hd);
    path.lineTo(cx + hw - rr, cy + hd);
    if (rr > 0) path.quadraticCurveTo(cx + hw, cy + hd, cx + hw, cy + hd - rr);
    path.lineTo(cx + hw, cy - hd + rr);
    if (rr > 0) path.quadraticCurveTo(cx + hw, cy - hd, cx + hw - rr, cy - hd);
    path.lineTo(cx - hw + rr, cy - hd);
    if (rr > 0) path.quadraticCurveTo(cx - hw, cy - hd, cx - hw, cy - hd + rr);
    path.lineTo(cx - hw, cy + hd - rr);
    if (rr > 0) path.quadraticCurveTo(cx - hw, cy + hd, cx - hw + rr, cy + hd);
    path.closePath();
    return path;
  }

  // Horizontal extruded slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var pin1Chamfer = opts.pin1Chamfer || 0;
    var holes = opts.holes || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.05;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0 ? Math.max(0.01, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
        var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
        shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hl.r || 0));
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? (opts.bevelSegments || 2) : 0,
      curveSegments: opts.curveSegments !== undefined ? opts.curveSegments : 5
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function buildInstanced(geo, mat, items, renderOrder) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    enableShadows(mesh);
    if (renderOrder !== undefined) mesh.renderOrder = renderOrder;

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

  // Parametric dimensions (assembled bounding box: 3.56 x 1.38 x 3.56, centered at origin)
  var PKG_W = 3.56;
  var PKG_D = 3.56;
  var PKG_R = 0.14;
  var PIN1_CH = 0.24;

  var LOGIC_W = 2.46;
  var PIXEL_W = 2.24;
  var GRID_N = 8;
  var ARRAY_SPAN = 1.92;
  var PITCH = ARRAY_SPAN / GRID_N; // 0.240
  var HALF_SPAN = ARRAY_SPAN * 0.5; // 0.960

  var HB_N = 10;
  var HB_SPAN = 1.80;
  var HB_PITCH = HB_SPAN / (HB_N - 1); // 0.200
  var WIRE_COUNT_SIDE = 9;
  var WIRE_PITCH = 0.210;

  // Shared instanced unit geometries
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_BGA_BALL = new THREE.SphereGeometry(0.072, 8, 6);
  var GEO_WIRE_BALL = new THREE.SphereGeometry(0.013, 6, 4);

  // =========================================================================
  // 1A. PKG (Bottom): Stepped Ceramic Cavity Package + BGA Balls + Gold Bond Wires
  // Assembled Y: [-0.690, +0.490]
  // =========================================================================
  function buildPackageBase() {
    var group = new THREE.Group();
    group.name = 'CIS_Ceramic_Package_Base';

    // Multi-layer co-fired ceramic base stack: [-0.578, -0.360]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W, 0.022, PKG_D, PKG_R, -0.578, {
        bevelSize: 0.006, bevelThickness: 0.005, pin1Chamfer: PIN1_CH
      }),
      MAT.ceramicDark
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W - 0.014, 0.060, PKG_D - 0.014, PKG_R - 0.007, -0.556, {
        pin1Chamfer: PIN1_CH - 0.007
      }),
      MAT.ceramicBody
    )));
    // Exposed internal copper power/ground plane bands around substrate edge
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W - 0.004, 0.007, PKG_D - 0.004, PKG_R - 0.002, -0.532, {
        pin1Chamfer: PIN1_CH - 0.002
      }),
      MAT.copperMatte
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W - 0.004, 0.007, PKG_D - 0.004, PKG_R - 0.002, -0.506, {
        pin1Chamfer: PIN1_CH - 0.002
      }),
      MAT.copperMatte
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W, 0.074, PKG_D, PKG_R, -0.496, {
        pin1Chamfer: PIN1_CH
      }),
      MAT.ceramicStep
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W - 0.012, 0.062, PKG_D - 0.012, PKG_R - 0.006, -0.422, {
        pin1Chamfer: PIN1_CH - 0.006
      }),
      MAT.ceramicBody
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W - 0.004, 0.007, PKG_D - 0.004, PKG_R - 0.002, -0.388, {
        pin1Chamfer: PIN1_CH - 0.002
      }),
      MAT.copperMatte
    )));

    // Die-attach copper thermal pad on cavity floor: [-0.360, -0.352]
    group.add(makeBoxMesh(2.34, 0.008, 2.34, MAT.copperMatte, 0, -0.356, 0));
    var floorVias = [];
    for (var vx = -2; vx <= 2; vx++) {
      for (var vz = -2; vz <= 2; vz++) {
        floorVias.push({ x: vx * 0.44, y: -0.351, z: vz * 0.44, sx: 0.065, sy: 0.004, sz: 0.065 });
      }
    }
    group.add(buildInstanced(GEO_CYL8, MAT.copper, floorVias));

    // Inner wire-bond terrace step wall: [-0.360, -0.175], cavity opening 2.54 x 2.54
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W, 0.185, PKG_D, PKG_R, -0.360, {
        pin1Chamfer: PIN1_CH,
        holes: [{ cx: 0, cz: 0, w: 2.54, d: 2.54, r: 0.05 }]
      }),
      MAT.ceramicStep
    )));

    // Upper ceramic cavity dam wall: [-0.175, +0.478], inner opening 2.86 x 2.86
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W, 0.653, PKG_D, PKG_R, -0.175, {
        pin1Chamfer: PIN1_CH,
        holes: [{ cx: 0, cz: 0, w: 2.86, d: 2.86, r: 0.07 }]
      }),
      MAT.ceramicBody
    )));

    // Dark seal-landing rim on top of ceramic cavity wall: [+0.478, +0.490]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W - 0.04, 0.012, PKG_D - 0.04, PKG_R - 0.02, 0.478, {
        pin1Chamfer: PIN1_CH - 0.02,
        holes: [{ cx: 0, cz: 0, w: 2.90, d: 2.90, r: 0.07 }]
      }),
      MAT.ceramicDark
    )));

    // Sidewall castellation metallization pads along all 4 outer package edges
    var castPads = [];
    for (var cp = -4; cp <= 4; cp++) {
      var co = cp * 0.28;
      castPads.push({ x:  PKG_W * 0.5 + 0.003, y: -0.30, z: co, sx: 0.008, sy: 0.44, sz: 0.08 });
      castPads.push({ x: -PKG_W * 0.5 - 0.003, y: -0.30, z: co, sx: 0.008, sy: 0.44, sz: 0.08 });
      castPads.push({ x: co, y: -0.30, z:  PKG_D * 0.5 + 0.003, sx: 0.08, sy: 0.44, sz: 0.008 });
      castPads.push({ x: co, y: -0.30, z: -PKG_D * 0.5 - 0.003, sx: 0.08, sy: 0.44, sz: 0.008 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.goldWire, castPads));

    // Bottom BGA solder ball array (10x10 depopulated at corners & central MLCC cavity)
    var bgaBalls = [];
    var bgaPads = [];
    var bgaN = 10;
    var bgaSpan = 3.04;
    var bgaPitch = bgaSpan / (bgaN - 1);
    var bgaHalf = bgaSpan * 0.5;
    for (var ix = 0; ix < bgaN; ix++) {
      for (var iz = 0; iz < bgaN; iz++) {
        var cDist = Math.abs(ix - 4.5) + Math.abs(iz - 4.5);
        if (cDist > 8.2) continue;
        if (ix >= 4 && ix <= 5 && iz >= 4 && iz <= 5) continue;
        var bx = -bgaHalf + ix * bgaPitch;
        var bz = -bgaHalf + iz * bgaPitch;
        bgaBalls.push({ x: bx, y: -0.634, z: bz, sx: 1, sy: 0.78, sz: 1 });
        bgaPads.push({ x: bx, y: -0.581, z: bz, sx: 0.078, sy: 0.008, sz: 0.078 });
      }
    }
    group.add(buildInstanced(GEO_BGA_BALL, MAT.solderBall, bgaBalls));
    group.add(buildInstanced(GEO_CYL8, MAT.goldWire, bgaPads));

    // Underside decoupling MLCCs nested in the central BGA cavity
    var lscBodies = [];
    var lscCaps = [];
    for (var lx = -1; lx <= 1; lx += 2) {
      for (var lz = -1; lz <= 1; lz += 2) {
        var cx = lx * 0.16;
        var cz = lz * 0.14;
        lscBodies.push({ x: cx, y: -0.606, z: cz, sx: 0.13, sy: 0.052, sz: 0.082 });
        lscCaps.push({ x: cx - 0.075, y: -0.606, z: cz, sx: 0.028, sy: 0.054, sz: 0.086 });
        lscCaps.push({ x: cx + 0.075, y: -0.606, z: cz, sx: 0.028, sy: 0.054, sz: 0.086 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.mlccBody, lscBodies));
    group.add(buildInstanced(GEO_BOX, MAT.solderCap, lscCaps));

    // Wire-bond terrace shelf: 36 gold bond fingers + copper fan-out traces + 36 arched gold bond wires
    var fingerItems = [];
    var traceItems = [];
    var wireItems = [];
    var ballBondItems = [];
    var wedgeItems = [];
    var halfW = (WIRE_COUNT_SIDE - 1) * 0.5;

    for (var wi = 0; wi < WIRE_COUNT_SIDE; wi++) {
      var off = (wi - halfW) * WIRE_PITCH;
      // East (+X)
      fingerItems.push({ x: 1.345, y: -0.173, z: off, sx: 0.115, sy: 0.004, sz: 0.054 });
      traceItems.push({ x: 1.412, y: -0.1735, z: off, sx: 0.036, sy: 0.003, sz: 0.026 });
      wireItems.push({ x: 0, y: 0, z: off, ry: 0 });
      ballBondItems.push({ x: 1.190, y: -0.156, z: off, sx: 1, sy: 0.78, sz: 1 });
      wedgeItems.push({ x: 1.335, y: -0.171, z: off, sx: 0.036, sy: 0.006, sz: 0.020 });
      // West (-X)
      fingerItems.push({ x: -1.345, y: -0.173, z: off, sx: 0.115, sy: 0.004, sz: 0.054 });
      traceItems.push({ x: -1.412, y: -0.1735, z: off, sx: 0.036, sy: 0.003, sz: 0.026 });
      wireItems.push({ x: 0, y: 0, z: off, ry: Math.PI });
      ballBondItems.push({ x: -1.190, y: -0.156, z: off, sx: 1, sy: 0.78, sz: 1 });
      wedgeItems.push({ x: -1.335, y: -0.171, z: off, sx: 0.036, sy: 0.006, sz: 0.020 });
      // North (-Z)
      fingerItems.push({ x: off, y: -0.173, z: -1.345, sx: 0.054, sy: 0.004, sz: 0.115 });
      traceItems.push({ x: off, y: -0.1735, z: -1.412, sx: 0.026, sy: 0.003, sz: 0.036 });
      wireItems.push({ x: off, y: 0, z: 0, ry: Math.PI * 0.5 });
      ballBondItems.push({ x: off, y: -0.156, z: -1.190, sx: 1, sy: 0.78, sz: 1 });
      wedgeItems.push({ x: off, y: -0.171, z: -1.335, sx: 0.020, sy: 0.006, sz: 0.036 });
      // South (+Z)
      fingerItems.push({ x: off, y: -0.173, z: 1.345, sx: 0.054, sy: 0.004, sz: 0.115 });
      traceItems.push({ x: off, y: -0.1735, z: 1.412, sx: 0.026, sy: 0.003, sz: 0.036 });
      wireItems.push({ x: off, y: 0, z: 0, ry: -Math.PI * 0.5 });
      ballBondItems.push({ x: off, y: -0.156, z: 1.190, sx: 1, sy: 0.78, sz: 1 });
      wedgeItems.push({ x: off, y: -0.171, z: 1.335, sx: 0.020, sy: 0.006, sz: 0.036 });
    }

    var wireCurve = new BondWireCurve(
      new THREE.Vector3(1.190, -0.158, 0),
      new THREE.Vector3(1.198, -0.015, 0),
      new THREE.Vector3(1.300, -0.045, 0),
      new THREE.Vector3(1.335, -0.172, 0)
    );
    var wireGeo = new THREE.TubeGeometry(wireCurve, 8, 0.008, 5, false);

    group.add(buildInstanced(GEO_BOX, MAT.goldWire, fingerItems));
    group.add(buildInstanced(GEO_BOX, MAT.copper, traceItems));
    group.add(buildInstanced(wireGeo, MAT.goldWire, wireItems));
    group.add(buildInstanced(GEO_WIRE_BALL, MAT.goldWire, ballBondItems));
    group.add(buildInstanced(GEO_BOX, MAT.goldWire, wedgeItems));

    // Corner ceramic shelf decoupling capacitors (4 corners outside bond-finger spans)
    var shelfCaps = [];
    var shelfEnds = [];
    var corners = [[-1.345, -1.16], [1.345, -1.16], [-1.345, 1.16], [1.345, 1.16]];
    for (var ci = 0; ci < corners.length; ci++) {
      var scx = corners[ci][0];
      var scz = corners[ci][1];
      shelfCaps.push({ x: scx, y: -0.153, z: scz, sx: 0.072, sy: 0.044, sz: 0.112 });
      shelfEnds.push({ x: scx, y: -0.153, z: scz - 0.064, sx: 0.076, sy: 0.046, sz: 0.026 });
      shelfEnds.push({ x: scx, y: -0.153, z: scz + 0.064, sx: 0.076, sy: 0.046, sz: 0.026 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.mlccBody, shelfCaps));
    group.add(buildInstanced(GEO_BOX, MAT.solderCap, shelfEnds));

    return group;
  }

  // =========================================================================
  // 1B. PKG (Top): Optical Cover Glass Lid & Machined Bezel Assembly
  // Assembled Y: [+0.498, +0.690]
  // =========================================================================
  function buildCoverGlassLid() {
    var group = new THREE.Group();
    group.name = 'CIS_Optical_Cover_Glass_Lid';

    // Optical seal adhesive gasket ring: [+0.498, +0.514]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W - 0.10, 0.016, PKG_D - 0.10, PKG_R - 0.02, 0.498, {
        pin1Chamfer: PIN1_CH - 0.02,
        holes: [{ cx: 0, cz: 0, w: 2.92, d: 2.92, r: 0.07 }]
      }),
      MAT.sealGasket
    )));

    // Main optical bezel housing frame: [+0.514, +0.654], clear aperture 2.74 x 2.74
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W, 0.140, PKG_D, PKG_R, 0.514, {
        pin1Chamfer: PIN1_CH,
        holes: [{ cx: 0, cz: 0, w: 2.74, d: 2.74, r: 0.06 }]
      }),
      MAT.lidBezel
    )));

    // Machined metallic upper crown tier: [+0.654, +0.690]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W - 0.10, 0.036, PKG_D - 0.10, PKG_R - 0.02, 0.654, {
        pin1Chamfer: PIN1_CH - 0.02,
        holes: [{ cx: 0, cz: 0, w: 2.82, d: 2.82, r: 0.06 }]
      }),
      MAT.lidCrown
    )));

    // Inner optical baffle shoulder trim: [+0.654, +0.662]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(2.816, 0.008, 2.816, 0.06, 0.654, {
        holes: [{ cx: 0, cz: 0, w: 2.744, d: 2.744, r: 0.06 }]
      }),
      MAT.ceramicDark
    )));

    // 4 Corner alignment datum bushings & side handling tabs
    var lidCollars = [
      { x: -1.55, y: 0.692, z: -1.55, sx: 0.075, sy: 0.005, sz: 0.075 },
      { x:  1.55, y: 0.692, z: -1.55, sx: 0.075, sy: 0.005, sz: 0.075 },
      { x:  1.55, y: 0.692, z:  1.55, sx: 0.075, sy: 0.005, sz: 0.075 }
    ];
    var lidBores = [
      { x: -1.55, y: 0.694, z: -1.55, sx: 0.036, sy: 0.004, sz: 0.036 },
      { x:  1.55, y: 0.694, z: -1.55, sx: 0.036, sy: 0.004, sz: 0.036 },
      { x:  1.55, y: 0.694, z:  1.55, sx: 0.036, sy: 0.004, sz: 0.036 }
    ];
    group.add(buildInstanced(GEO_CYL8, MAT.lidBezel, lidCollars));
    group.add(buildInstanced(GEO_CYL8, MAT.ceramicDark, lidBores));

    var sideTabs = [
      { x: -PKG_W * 0.5 - 0.004, y: 0.584, z: 0, sx: 0.010, sy: 0.072, sz: 0.42 },
      { x:  PKG_W * 0.5 + 0.004, y: 0.584, z: 0, sx: 0.010, sy: 0.072, sz: 0.42 },
      { x: 0, y: 0.692, z: -1.58, sx: 1.80, sy: 0.004, sz: 0.055 },
      { x: 0, y: 0.692, z:  1.58, sx: 1.80, sy: 0.004, sz: 0.055 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.lidBezel, sideTabs));

    // Pin-1 gold orientation triangle on front-left chamfered crown flange
    var pinTri = new THREE.Shape();
    pinTri.moveTo(-1.62, -1.46);
    pinTri.lineTo(-1.46, -1.62);
    pinTri.lineTo(-1.46, -1.46);
    pinTri.closePath();
    var pinGeo = new THREE.ExtrudeGeometry(pinTri, { depth: 0.005, bevelEnabled: false });
    pinGeo.rotateX(-Math.PI * 0.5);
    pinGeo.translate(0, 0.690, 0);
    group.add(enableShadows(new THREE.Mesh(pinGeo, MAT.goldWire)));

    // Translucent light-gray optical cover glass pane: [+0.548, +0.646]
    var glassPane = new THREE.Mesh(
      createExtrudedSlabGeometry(2.86, 0.098, 2.86, 0.04, 0.548, { curveSegments: 4 }),
      MAT.coverGlass
    );
    glassPane.renderOrder = 4;
    group.add(glassPane);

    // Subtle specular optical glass edge rim frame for high legibility on light & dark backgrounds
    var glassRim = new THREE.Mesh(
      createExtrudedSlabGeometry(2.80, 0.088, 2.80, 0.04, 0.553, {
        curveSegments: 4,
        holes: [{ cx: 0, cz: 0, w: 2.71, d: 2.71, r: 0.04 }]
      }),
      MAT.glassEdge
    );
    glassRim.renderOrder = 4;
    group.add(glassRim);

    return group;
  }

  // =========================================================================
  // 2A. STACK (Part A): Lower Logic / ISP / ADC Silicon Wafer
  // Assembled Y: [-0.348, -0.160]
  // =========================================================================
  function buildLogicWafer() {
    var group = new THREE.Group();
    group.name = 'CIS_Logic_ISP_Wafer';

    // Underside conductive die-attach metallization film: [-0.348, -0.340]
    group.add(makeBoxMesh(LOGIC_W - 0.06, 0.008, LOGIC_W - 0.06, MAT.copperMatte, 0, -0.344, 0));

    // Main beveled crystalline silicon logic die body: [-0.340, -0.172]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(LOGIC_W, 0.168, LOGIC_W, 0.026, -0.340, {
        bevelSize: 0.009, bevelThickness: 0.008, curveSegments: 4
      }),
      MAT.logicBase
    )));

    // Perimeter guard ring framing the active logic core (inside wire-bond pad shelf)
    var yRel = -0.168;
    var sealBars = [
      { x: 0, y: yRel, z: -1.115, sx: 2.24, sy: 0.006, sz: 0.022 },
      { x: 0, y: yRel, z:  1.115, sx: 2.24, sy: 0.006, sz: 0.022 },
      { x: -1.115, y: yRel, z: 0, sx: 0.022, sy: 0.006, sz: 2.24 },
      { x:  1.115, y: yRel, z: 0, sx: 0.022, sy: 0.006, sz: 2.24 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.metalFrame, sealBars));

    // 36 Perimeter gold-beige wire-bond landing pads matching pkg bond wires 1:1
    var bondPads = [];
    var halfW = (WIRE_COUNT_SIDE - 1) * 0.5;
    for (var bi = 0; bi < WIRE_COUNT_SIDE; bi++) {
      var off = (bi - halfW) * WIRE_PITCH;
      bondPads.push({ x:  1.190, y: -0.167, z: off, sx: 0.056, sy: 0.010, sz: 0.066 });
      bondPads.push({ x: -1.190, y: -0.167, z: off, sx: 0.056, sy: 0.010, sz: 0.066 });
      bondPads.push({ x: off, y: -0.167, z: -1.190, sx: 0.066, sy: 0.010, sz: 0.056 });
      bondPads.push({ x: off, y: -0.167, z:  1.190, sx: 0.066, sy: 0.010, sz: 0.056 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.goldWire, bondPads));

    // Architectural logic circuit macro-blocks on wafer top surface
    var darkMacros = [];
    var midMacros = [];
    var cuRails = [];

    // North & South column-parallel ADC & CDS readout banks (10 channels per edge)
    for (var side = -1; side <= 1; side += 2) {
      for (var c = 0; c < 10; c++) {
        var ax = -0.855 + c * 0.190;
        midMacros.push({ x: ax, y: yRel, z: side * 0.96, sx: 0.145, sy: 0.006, sz: 0.16 });
      }
      cuRails.push({ x: 0, y: yRel + 0.001, z: side * 0.84, sx: 1.96, sy: 0.005, sz: 0.024 });
    }

    // Central 2x2 ISP / signal processing cores & East/West embedded frame buffer banks
    for (var gx = -1; gx <= 1; gx += 2) {
      for (var gz = -1; gz <= 1; gz += 2) {
        darkMacros.push({ x: gx * 0.34, y: yRel, z: gz * 0.34, sx: 0.56, sy: 0.006, sz: 0.56 });
        midMacros.push({ x: gx * 0.34, y: yRel + 0.003, z: gz * 0.34, sx: 0.40, sy: 0.003, sz: 0.40 });
      }
      // East & West embedded DRAM/SRAM buffer & MIPI serial interface strips
      midMacros.push({ x: gx * 0.88, y: yRel, z: -0.36, sx: 0.24, sy: 0.006, sz: 0.64 });
      midMacros.push({ x: gx * 0.88, y: yRel, z:  0.36, sx: 0.24, sy: 0.006, sz: 0.64 });
      cuRails.push({ x: gx * 0.72, y: yRel + 0.001, z: 0, sx: 0.024, sy: 0.005, sz: 1.66 });
    }
    // Cross central copper clock/power bus spine
    cuRails.push({ x: 0, y: yRel + 0.001, z: 0, sx: 1.94, sy: 0.005, sz: 0.028 });
    cuRails.push({ x: 0, y: yRel + 0.001, z: 0, sx: 0.028, sy: 0.005, sz: 1.68 });

    group.add(buildInstanced(GEO_BOX, MAT.logicBlockDark, darkMacros));
    group.add(buildInstanced(GEO_BOX, MAT.logicBlockMid, midMacros));
    group.add(buildInstanced(GEO_BOX, MAT.copper, cuRails));

    // 10x10 Lower Cu-Cu hybrid bonding landing pads aligned 1:1 with hybrid bond pillars
    var hbPads = [];
    for (var hx = 0; hx < HB_N; hx++) {
      var px = -HB_SPAN * 0.5 + hx * HB_PITCH;
      for (var hz = 0; hz < HB_N; hz++) {
        var pz = -HB_SPAN * 0.5 + hz * HB_PITCH;
        hbPads.push({ x: px, y: -0.162, z: pz, sx: 0.050, sy: 0.004, sz: 0.050 });
      }
    }
    group.add(buildInstanced(GEO_CYL6, MAT.copper, hbPads));

    return group;
  }

  // =========================================================================
  // 2B. STACK (Part B): Wafer-to-Wafer Cu-Cu Hybrid Bonding Array
  // Assembled Y: [-0.158, -0.068]
  // =========================================================================
  function buildHybridBondLayer() {
    var group = new THREE.Group();
    group.name = 'CIS_Cu_Hybrid_Bonding_Array';

    // Semi-translucent SiO2 direct-bonding dielectric interface sheet: [-0.120, -0.106]
    var oxideSheet = new THREE.Mesh(
      createExtrudedSlabGeometry(2.14, 0.014, 2.14, 0.02, -0.120, { curveSegments: 3 }),
      MAT.oxideDielectric
    );
    oxideSheet.renderOrder = 1;
    group.add(oxideSheet);

    // Perimeter Cu seal-ring dam framing the bonding zone: [-0.130, -0.096]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(2.14, 0.034, 2.14, 0.02, -0.130, {
        curveSegments: 3,
        holes: [{ cx: 0, cz: 0, w: 2.07, d: 2.07, r: 0.02 }]
      }),
      MAT.copperMatte
    )));

    // 10x10 (=100) Flared hourglass Cu-Cu hybrid bonding pillars via LatheGeometry + InstancedMesh
    var pillarProfile = [
      new THREE.Vector2(0.001, -0.045),
      new THREE.Vector2(0.046, -0.045),
      new THREE.Vector2(0.046, -0.036),
      new THREE.Vector2(0.028, -0.031),
      new THREE.Vector2(0.028,  0.031),
      new THREE.Vector2(0.046,  0.036),
      new THREE.Vector2(0.046,  0.045),
      new THREE.Vector2(0.001,  0.045)
    ];
    var pillarGeo = new THREE.LatheGeometry(pillarProfile, 8);

    var pillarItems = [];
    for (var ix = 0; ix < HB_N; ix++) {
      var bx = -HB_SPAN * 0.5 + ix * HB_PITCH;
      for (var iz = 0; iz < HB_N; iz++) {
        var bz = -HB_SPAN * 0.5 + iz * HB_PITCH;
        pillarItems.push({ x: bx, y: -0.113, z: bz });
      }
    }
    group.add(buildInstanced(pillarGeo, MAT.copper, pillarItems));

    // 40 Perimeter copper TSV / power-ground interconnect columns along +/- 1.005 ring
    var tsvItems = [];
    for (var t = -4.5; t <= 4.5; t += 1.0) {
      var to = t * 0.205;
      tsvItems.push({ x:  1.005, y: -0.113, z: to, sx: 0.018, sy: 0.088, sz: 0.018 });
      tsvItems.push({ x: -1.005, y: -0.113, z: to, sx: 0.018, sy: 0.088, sz: 0.018 });
      tsvItems.push({ x: to, y: -0.113, z:  1.005, sx: 0.018, sy: 0.088, sz: 0.018 });
      tsvItems.push({ x: to, y: -0.113, z: -1.005, sx: 0.018, sy: 0.088, sz: 0.018 });
    }
    group.add(buildInstanced(GEO_CYL6, MAT.copperMatte, tsvItems));

    // Mid-plane copper horizontal redistribution routing lines connecting Cu bond rows
    var rdlBars = [];
    for (var r = 0; r < HB_N; r++) {
      var coord = -HB_SPAN * 0.5 + r * HB_PITCH;
      rdlBars.push({ x: 0, y: -0.113, z: coord, sx: HB_SPAN, sy: 0.006, sz: 0.012 });
      rdlBars.push({ x: coord, y: -0.113, z: 0, sx: 0.012, sy: 0.006, sz: HB_SPAN });
    }
    group.add(buildInstanced(GEO_BOX, MAT.copperMatte, rdlBars));

    return group;
  }

  // =========================================================================
  // 3. PIXEL: Pixel Silicon Wafer (Pixel Grid Substrate + Readout Circuits)
  // Assembled Y: [-0.066, +0.094]
  // =========================================================================
  function buildPixelWafer() {
    var group = new THREE.Group();
    group.name = 'CIS_Pixel_Silicon_Wafer';

    // Underside 10x10 Cu-Cu bonding contact pads aligned with hybrid bond pillars: [-0.066, -0.058]
    var bottomPads = [];
    for (var ix = 0; ix < HB_N; ix++) {
      var px = -HB_SPAN * 0.5 + ix * HB_PITCH;
      for (var iz = 0; iz < HB_N; iz++) {
        var pz = -HB_SPAN * 0.5 + iz * HB_PITCH;
        bottomPads.push({ x: px, y: -0.062, z: pz, sx: 0.048, sy: 0.008, sz: 0.048 });
      }
    }
    group.add(buildInstanced(GEO_CYL6, MAT.copper, bottomPads));

    // Underside copper perimeter seal ring: [-0.064, -0.058]
    var botRing = [
      { x: 0, y: -0.061, z: -1.03, sx: 2.08, sy: 0.006, sz: 0.024 },
      { x: 0, y: -0.061, z:  1.03, sx: 2.08, sy: 0.006, sz: 0.024 },
      { x: -1.03, y: -0.061, z: 0, sx: 0.024, sy: 0.006, sz: 2.08 },
      { x:  1.03, y: -0.061, z: 0, sx: 0.024, sy: 0.006, sz: 2.08 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.copperMatte, botRing));

    // Main beveled pixel silicon wafer slab: [-0.058, +0.082]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PIXEL_W, 0.140, PIXEL_W, 0.022, -0.058, {
        bevelSize: 0.008, bevelThickness: 0.007, curveSegments: 4
      }),
      MAT.pixelSilicon
    )));

    // Peripheral row-decoder / column-bus silicon readout strips framing the 8x8 pixel zone
    var periphBars = [
      { x: 0, y: 0.086, z: -1.045, sx: 1.98, sy: 0.008, sz: 0.085 },
      { x: 0, y: 0.086, z:  1.045, sx: 1.98, sy: 0.008, sz: 0.085 },
      { x: -1.045, y: 0.086, z: 0, sx: 0.085, sy: 0.008, sz: 1.98 },
      { x:  1.045, y: 0.086, z: 0, sx: 0.085, sy: 0.008, sz: 1.98 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.pixelCircuit, periphBars));

    // Fine copper readout bus lines running around the pixel array periphery
    var busLines = [
      { x: 0, y: 0.089, z: -0.985, sx: 1.98, sy: 0.004, sz: 0.016 },
      { x: 0, y: 0.089, z:  0.985, sx: 1.98, sy: 0.004, sz: 0.016 },
      { x: -0.985, y: 0.089, z: 0, sx: 0.016, sy: 0.004, sz: 1.98 },
      { x:  0.985, y: 0.089, z: 0, sx: 0.016, sy: 0.004, sz: 1.98 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.copper, busLines));

    // Top 8x8 pixel carrier silicon grid (segmented bars + nodes, zero z-fighting): [+0.082, +0.088]
    var gridNodes = [];
    var gridSegs = [];
    for (var kx = 0; kx <= GRID_N; kx++) {
      var wx = -HALF_SPAN + kx * PITCH;
      for (var kz = 0; kz <= GRID_N; kz++) {
        var wz = -HALF_SPAN + kz * PITCH;
        gridNodes.push({ x: wx, y: 0.085, z: wz, sx: 0.022, sy: 0.006, sz: 0.022 });
      }
    }
    for (var k = 0; k <= GRID_N; k++) {
      var wl = -HALF_SPAN + k * PITCH;
      for (var s = 0; s < GRID_N; s++) {
        var sc = -HALF_SPAN + (s + 0.5) * PITCH;
        gridSegs.push({ x: sc, y: 0.085, z: wl, sx: PITCH - 0.022, sy: 0.005, sz: 0.018 });
        gridSegs.push({ x: wl, y: 0.085, z: sc, sx: 0.018, sy: 0.005, sz: PITCH - 0.022 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.pixelGrid, gridNodes));
    group.add(buildInstanced(GEO_BOX, MAT.pixelGrid, gridSegs));

    // Inside each of the 64 pixel cells: readout transistor bar + copper vertical node contact
    var cellTrans = [];
    var cellVias = [];
    for (var cxI = 0; cxI < GRID_N; cxI++) {
      var cx = -HALF_SPAN + (cxI + 0.5) * PITCH;
      for (var czI = 0; czI < GRID_N; czI++) {
        var cz = -HALF_SPAN + (czI + 0.5) * PITCH;
        cellTrans.push({ x: cx, y: 0.086, z: cz, sx: 0.162, sy: 0.008, sz: 0.162 });
        cellVias.push({ x: cx + 0.056, y: 0.091, z: cz + 0.056, sx: 0.028, sy: 0.006, sz: 0.028 });
        cellVias.push({ x: cx - 0.052, y: 0.091, z: cz - 0.052, sx: 0.044, sy: 0.005, sz: 0.018 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.pixelCircuit, cellTrans));
    group.add(buildInstanced(GEO_BOX, MAT.copper, cellVias));

    return group;
  }

  // =========================================================================
  // 4. BSI: Back-Illuminated Photodiode Array (8x8 InstancedMesh, Crimson Accent)
  // Assembled Y: [+0.096, +0.244] — fits inside DTI pockets with 0.013 clearance
  // =========================================================================
  function buildBsiPhotodiodes() {
    var group = new THREE.Group();
    group.name = 'CIS_BSI_Photodiode_Array';

    // Shared beveled photodiode silicon body (0.194 x 0.112 x 0.194) & crimson active core (0.146 x 0.024 x 0.146)
    var bodyGeo = createExtrudedSlabGeometry(0.194, 0.112, 0.194, 0.018, 0, {
      bevelSize: 0.008, bevelThickness: 0.007, bevelSegments: 1, curveSegments: 1
    });
    var coreGeo = createExtrudedSlabGeometry(0.146, 0.024, 0.146, 0.014, 0, {
      bevelSize: 0.007, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 1
    });

    var feet = [];
    var bodies = [];
    var cores = [];
    var tabs = [];

    for (var ix = 0; ix < GRID_N; ix++) {
      var cx = -HALF_SPAN + (ix + 0.5) * PITCH;
      for (var iz = 0; iz < GRID_N; iz++) {
        var cz = -HALF_SPAN + (iz + 0.5) * PITCH;
        feet.push({ x: cx, y: 0.102, z: cz, sx: 0.168, sy: 0.012, sz: 0.168 });
        bodies.push({ x: cx, y: 0.108, z: cz });
        cores.push({ x: cx, y: 0.220, z: cz });
        tabs.push({ x: cx + 0.068, y: 0.226, z: cz + 0.068, sx: 0.026, sy: 0.012, sz: 0.026 });
      }
    }

    group.add(buildInstanced(GEO_BOX, MAT.bsiContact, feet));
    group.add(buildInstanced(bodyGeo, MAT.bsiSilicon, bodies));
    // Single crimson accent (0xc8102e) across the entire model: photosensitive p-n junction cores
    group.add(buildInstanced(coreGeo, MAT.bsiCrimson, cores));
    group.add(buildInstanced(GEO_BOX, MAT.bsiContact, tabs));

    return group;
  }

  // =========================================================================
  // 5. DTI: Deep Trench Isolation (9x9 Vertical Optical-Isolation Wall Grid)
  // Assembled Y: [+0.096, +0.248] — clean waffle grid surrounding BSI cells
  // =========================================================================
  function buildDtiGrid() {
    var group = new THREE.Group();
    group.name = 'CIS_Deep_Trench_Isolation';

    var posts = [];
    var postCaps = [];
    var walls = [];
    var wallCaps = [];

    // 81 vertical intersection pillars + metallic top caps (zero z-fighting)
    for (var kx = 0; kx <= GRID_N; kx++) {
      var wx = -HALF_SPAN + kx * PITCH;
      for (var kz = 0; kz <= GRID_N; kz++) {
        var wz = -HALF_SPAN + kz * PITCH;
        posts.push({ x: wx, y: 0.169, z: wz, sx: 0.024, sy: 0.146, sz: 0.024 });
        postCaps.push({ x: wx, y: 0.245, z: wz, sx: 0.020, sy: 0.006, sz: 0.020 });
      }
    }

    // 144 vertical trench wall segments (72 along X, 72 along Z) + top light-shield cap strips
    var segLen = PITCH - 0.024; // 0.216 exact butt-joint between posts
    for (var k = 0; k <= GRID_N; k++) {
      var wl = -HALF_SPAN + k * PITCH;
      for (var s = 0; s < GRID_N; s++) {
        var sc = -HALF_SPAN + (s + 0.5) * PITCH;
        walls.push({ x: sc, y: 0.169, z: wl, sx: segLen, sy: 0.144, sz: 0.020 });
        walls.push({ x: wl, y: 0.169, z: sc, sx: 0.020, sy: 0.144, sz: segLen });
        wallCaps.push({ x: sc, y: 0.244, z: wl, sx: segLen, sy: 0.006, sz: 0.014 });
        wallCaps.push({ x: wl, y: 0.244, z: sc, sx: 0.014, sy: 0.006, sz: segLen });
      }
    }

    group.add(buildInstanced(GEO_BOX, MAT.dtiWall, posts));
    group.add(buildInstanced(GEO_BOX, MAT.dtiWall, walls));
    group.add(buildInstanced(GEO_BOX, MAT.dtiCap, postCaps));
    group.add(buildInstanced(GEO_BOX, MAT.dtiCap, wallCaps));

    // Rigid outer silicon guard rim framing the entire DTI lattice
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.996, 0.132, 1.996, 0.02, 0.104, {
        curveSegments: 3,
        holes: [{ cx: 0, cz: 0, w: 1.946, d: 1.946, r: 0.01 }]
      }),
      MAT.metalFrame
    )));

    return group;
  }

  // =========================================================================
  // 6. CFA: Color Filter Array (4x4 Groups of 2x2 Quads, Grayscale + Beige ONLY)
  // Assembled Y: [+0.252, +0.346]
  // =========================================================================
  function buildColorFilterArray() {
    var group = new THREE.Group();
    group.name = 'CIS_Color_Filter_Array_2x2';

    // Outer optical aperture frame: [+0.252, +0.342]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.996, 0.090, 1.996, 0.02, 0.252, {
        curveSegments: 3,
        holes: [{ cx: 0, cz: 0, w: 1.944, d: 1.944, r: 0.01 }]
      }),
      MAT.cfaGrid
    )));

    // Tungsten light-shield grid: bold super-pixel walls every 2 cells highlight 2x2 grouping
    var superPosts = [];
    var subPosts = [];
    var superWalls = [];
    var subWalls = [];

    for (var kx = 0; kx <= GRID_N; kx++) {
      var wx = -HALF_SPAN + kx * PITCH;
      var ex = (kx % 2 === 0);
      for (var kz = 0; kz <= GRID_N; kz++) {
        var wz = -HALF_SPAN + kz * PITCH;
        var ez = (kz % 2 === 0);
        if (ex && ez) {
          superPosts.push({ x: wx, y: 0.296, z: wz, sx: 0.022, sy: 0.088, sz: 0.022 });
        } else if (ex || ez) {
          superPosts.push({
            x: wx, y: 0.296, z: wz,
            sx: ex ? 0.020 : 0.014,
            sy: 0.086,
            sz: ez ? 0.020 : 0.014
          });
        } else {
          subPosts.push({ x: wx, y: 0.294, z: wz, sx: 0.012, sy: 0.076, sz: 0.012 });
        }
      }
    }

    var spanLen = PITCH - 0.022; // 0.218
    for (var k = 0; k <= GRID_N; k++) {
      var wl = -HALF_SPAN + k * PITCH;
      var isBold = (k % 2 === 0);
      for (var s = 0; s < GRID_N; s++) {
        var sc = -HALF_SPAN + (s + 0.5) * PITCH;
        if (isBold) {
          superWalls.push({ x: sc, y: 0.296, z: wl, sx: spanLen, sy: 0.084, sz: 0.018 });
          superWalls.push({ x: wl, y: 0.296, z: sc, sx: 0.018, sy: 0.084, sz: spanLen });
        } else {
          subWalls.push({ x: sc, y: 0.294, z: wl, sx: spanLen, sy: 0.074, sz: 0.010 });
          subWalls.push({ x: wl, y: 0.294, z: sc, sx: 0.010, sy: 0.074, sz: spanLen });
        }
      }
    }

    group.add(buildInstanced(GEO_BOX, MAT.metalFrame, superPosts));
    group.add(buildInstanced(GEO_BOX, MAT.metalFrame, superWalls));
    group.add(buildInstanced(GEO_BOX, MAT.cfaGrid, subPosts));
    group.add(buildInstanced(GEO_BOX, MAT.cfaGrid, subWalls));

    // 8x8 (=64) Translucent optical filter tiles grouped in 2x2 Bayer pattern (Beige / Light Gray / Dark Gray)
    var tileGeo = createExtrudedSlabGeometry(0.200, 0.070, 0.200, 0.014, 0, {
      bevelSize: 0.007, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 1
    });

    var beigeTiles = [];
    var lightTiles = [];
    var darkTiles = [];
    var beigeFacets = [];
    var lightFacets = [];
    var darkFacets = [];

    for (var ix = 0; ix < GRID_N; ix++) {
      var cx = -HALF_SPAN + (ix + 0.5) * PITCH;
      for (var iz = 0; iz < GRID_N; iz++) {
        var cz = -HALF_SPAN + (iz + 0.5) * PITCH;
        var qx = ix % 2;
        var qz = iz % 2;
        var tileItem = { x: cx, y: 0.262, z: cz };
        var facetItem = { x: cx, y: 0.336, z: cz, sx: 0.146, sy: 0.008, sz: 0.146 };

        if (qx === 0 && qz === 0) {
          beigeTiles.push(tileItem);
          beigeFacets.push(facetItem);
        } else if (qx === 1 && qz === 1) {
          darkTiles.push(tileItem);
          darkFacets.push(facetItem);
        } else {
          lightTiles.push(tileItem);
          lightFacets.push(facetItem);
        }
      }
    }

    group.add(buildInstanced(tileGeo, MAT.cfaBeige, beigeTiles, 1));
    group.add(buildInstanced(tileGeo, MAT.cfaLight, lightTiles, 1));
    group.add(buildInstanced(tileGeo, MAT.cfaDark, darkTiles, 1));
    group.add(buildInstanced(GEO_BOX, MAT.cfaBeige, beigeFacets, 1));
    group.add(buildInstanced(GEO_BOX, MAT.cfaLight, lightFacets, 1));
    group.add(buildInstanced(GEO_BOX, MAT.cfaDark, darkFacets, 1));

    return group;
  }

  // =========================================================================
  // 7. ML: Microlens Array (8x8 Semitransparent Light-Gray Hemispheres)
  // Assembled Y: [+0.350, +0.462]
  // =========================================================================
  function buildMicrolensArray() {
    var group = new THREE.Group();
    group.name = 'CIS_Microlens_Array';

    // Perimeter micro-optical alignment bezel: [+0.350, +0.380]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.996, 0.030, 1.996, 0.02, 0.350, {
        curveSegments: 3,
        holes: [{ cx: 0, cz: 0, w: 1.924, d: 1.924, r: 0.01 }]
      }),
      MAT.metalFrame
    )));

    // 4 Corner optical alignment fiducial targets on bezel top
    var fids = [
      { x: -0.978, y: 0.382, z: -0.978, sx: 0.018, sy: 0.004, sz: 0.018 },
      { x:  0.978, y: 0.382, z: -0.978, sx: 0.018, sy: 0.004, sz: 0.018 },
      { x: -0.978, y: 0.382, z:  0.978, sx: 0.018, sy: 0.004, sz: 0.018 },
      { x:  0.978, y: 0.382, z:  0.978, sx: 0.018, sy: 0.004, sz: 0.018 }
    ];
    group.add(buildInstanced(GEO_CYL8, MAT.solderCap, fids));

    // Translucent planarization optical resin carrier layer: [+0.352, +0.376]
    var carrier = new THREE.Mesh(
      createExtrudedSlabGeometry(1.922, 0.024, 1.922, 0.01, 0.352, { curveSegments: 2 }),
      MAT.mlSheet
    );
    carrier.renderOrder = 2;
    group.add(carrier);

    // 64 Anti-reflective base collars + 64 semitransparent light-gray hemispherical microlenses
    var collarGeo = new THREE.CylinderGeometry(0.108, 0.112, 0.006, 10);
    var domeGeo = new THREE.SphereGeometry(0.110, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5);

    var collars = [];
    var domes = [];
    for (var ix = 0; ix < GRID_N; ix++) {
      var cx = -HALF_SPAN + (ix + 0.5) * PITCH;
      for (var iz = 0; iz < GRID_N; iz++) {
        var cz = -HALF_SPAN + (iz + 0.5) * PITCH;
        collars.push({ x: cx, y: 0.379, z: cz });
        domes.push({ x: cx, y: 0.380, z: cz, sx: 1, sy: 0.74, sz: 1 });
      }
    }

    group.add(buildInstanced(collarGeo, MAT.glassEdge, collars, 2));
    group.add(buildInstanced(domeGeo, MAT.mlLens, domes, 3));

    return group;
  }

  // =========================================================================
  // Assemble Exploded Stack (Allowed IDs ONLY: pixel, stack, bsi, ml, cfa, dti, pkg)
  // =========================================================================
  return [
    { id: 'pkg',   obj: buildPackageBase(),      ex: [0, -2.10, 0] },
    { id: 'stack', obj: buildLogicWafer(),       ex: [0, -0.80, 0] },
    { id: 'stack', obj: buildHybridBondLayer(),  ex: [0, -0.40, 0] },
    { id: 'pixel', obj: buildPixelWafer(),       ex: [0,  0.00, 0] },
    { id: 'bsi',   obj: buildBsiPhotodiodes(),   ex: [0,  0.38, 0] },
    { id: 'dti',   obj: buildDtiGrid(),          ex: [0,  0.90, 0] },
    { id: 'cfa',   obj: buildColorFilterArray(), ex: [0,  1.27, 0] },
    { id: 'ml',    obj: buildMicrolensArray(),   ex: [0,  1.67, 0] },
    { id: 'pkg',   obj: buildCoverGlassLid(),    ex: [0,  2.12, 0] }
  ];
};
