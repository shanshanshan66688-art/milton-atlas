window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

window.GEMINI_MODELS.lc_plate = function (THREE) {
  'use strict';

  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // Shared materials (palette locked: grays 0x4c545d..0x9aa3ad, copper 0xb87333, beige 0xc9a66b, single crimson 0xc8102e)
  function stdMat(hex, roughness, metalness, side) {
    var cfg = { color: hex, roughness: roughness, metalness: metalness };
    if (side !== undefined) cfg.side = side;
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    copperBase: stdMat(0xb87333, 0.30, 0.80),
    copperLapped: stdMat(0xb87333, 0.17, 0.88),
    copperSatin: stdMat(0xb87333, 0.38, 0.74),
    copperFin: stdMat(0xb87333, 0.24, 0.85),
    brass: stdMat(0xc9a66b, 0.26, 0.82),
    braze: stdMat(0xc9a66b, 0.34, 0.76),
    metalDark: stdMat(0x4c545d, 0.48, 0.42),
    metalDarkBack: stdMat(0x4c545d, 0.65, 0.30, THREE.BackSide),
    metalGunmetal: stdMat(0x586069, 0.36, 0.72),
    metalDarkMid: stdMat(0x636c75, 0.34, 0.76),
    metalMid: stdMat(0x6f7881, 0.30, 0.80),
    metalLight: stdMat(0x7b838d, 0.27, 0.82),
    metalBright: stdMat(0x89929b, 0.24, 0.84),
    metalSteel: stdMat(0x929ba5, 0.22, 0.86),
    metalHighlight: stdMat(0x9aa3ad, 0.20, 0.88),
    portSealDark: stdMat(0x4c545d, 0.62, 0.05),
    // Single crimson accent across the entire model (used exclusively on the main perimeter O-ring)
    sealCrimson: stdMat(0xc8102e, 0.56, 0.04)
  };

  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Closed rounded-rectangle loop curve in XZ plane (arc-length parameterized)
  class RoundedRectLoopCurve extends THREE.Curve {
    constructor(w, d, r, yLevel) {
      super();
      this.hw = w * 0.5;
      this.hd = d * 0.5;
      this.rr = Math.min(r, this.hw * 0.9, this.hd * 0.9);
      this.yLevel = yLevel;
      this.lx = Math.max(0.0001, w - 2 * this.rr);
      this.lz = Math.max(0.0001, d - 2 * this.rr);
      this.la = 0.5 * Math.PI * this.rr;
      this.totalLen = 2 * this.lx + 2 * this.lz + 4 * this.la;
    }

    getPoint(t, optionalTarget) {
      var point = optionalTarget || new THREE.Vector3();
      var u = ((t % 1) + 1) % 1;
      var s = u * this.totalLen;
      var hw = this.hw;
      var hd = this.hd;
      var rr = this.rr;
      var lx = this.lx;
      var lz = this.lz;
      var la = this.la;
      var px, pz, a;

      if (s < lx) {
        px = -hw + rr + s;
        pz = hd;
      } else if (s < lx + la) {
        a = Math.PI * 0.5 - ((s - lx) / la) * (Math.PI * 0.5);
        px = hw - rr + Math.cos(a) * rr;
        pz = hd - rr + Math.sin(a) * rr;
      } else if (s < lx + la + lz) {
        px = hw;
        pz = hd - rr - (s - lx - la);
      } else if (s < lx + 2 * la + lz) {
        a = -((s - lx - la - lz) / la) * (Math.PI * 0.5);
        px = hw - rr + Math.cos(a) * rr;
        pz = -hd + rr + Math.sin(a) * rr;
      } else if (s < 2 * lx + 2 * la + lz) {
        px = hw - rr - (s - lx - 2 * la - lz);
        pz = -hd;
      } else if (s < 2 * lx + 3 * la + lz) {
        a = -Math.PI * 0.5 - ((s - 2 * lx - 2 * la - lz) / la) * (Math.PI * 0.5);
        px = -hw + rr + Math.cos(a) * rr;
        pz = -hd + rr + Math.sin(a) * rr;
      } else if (s < 2 * lx + 3 * la + 2 * lz) {
        px = -hw;
        pz = -hd + rr + (s - 2 * lx - 3 * la - lz);
      } else {
        a = -Math.PI - ((s - 2 * lx - 3 * la - 2 * lz) / la) * (Math.PI * 0.5);
        px = -hw + rr + Math.cos(a) * rr;
        pz = hd - rr + Math.sin(a) * rr;
      }
      return point.set(px, this.yLevel, pz);
    }
  }

  // CCW rounded rectangle in XY (after rotateX(-PI/2): shape +Y -> world -Z)
  function createRoundedRectShape(w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.48, hd * 0.48);
    var shape = new THREE.Shape();
    shape.moveTo(-hw + rr, -hd);
    shape.lineTo(hw - rr, -hd);
    if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    shape.lineTo(hw, hd - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd + rr);
    if (rr > 0) shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    shape.closePath();
    return shape;
  }

  // CW rounded rectangular hole path
  function createRoundedHolePath(cx, cy, w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.48, hd * 0.48);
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

  // CW circular hole path
  function createCircleHolePath(cx, cy, r, segs) {
    var n = segs || 18;
    var path = new THREE.Path();
    for (var i = 0; i < n; i++) {
      var a = -(i / n) * Math.PI * 2;
      var px = cx + Math.cos(a) * r;
      var py = cy + Math.sin(a) * r;
      if (i === 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    path.closePath();
    return path;
  }

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var holes = opts.holes || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        if (hl.type === 'circle') {
          var cr = hl.r + (bevelEnabled ? bevelSize : 0);
          shape.holes.push(createCircleHolePath(hl.cx, -hl.cz, cr, hl.segs || 18));
        } else {
          var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
          var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
          var hr = (hl.r || 0) + (bevelEnabled ? bevelSize : 0);
          shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hr));
        }
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: opts.curveSegments || 8
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Hollow extruded hexagonal wrench nut
  function createHexNutGeometry(outerR, innerR, h, yBottom, bevel) {
    var b = bevel || 0;
    var bevelEnabled = b > 0 && h > b * 2.2;
    var rOut = bevelEnabled ? outerR - b : outerR;
    var rIn = bevelEnabled ? innerR + b : innerR;
    var depth = bevelEnabled ? h - b * 2 : h;

    var shape = new THREE.Shape();
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2;
      var x = Math.cos(a) * rOut;
      var y = Math.sin(a) * rOut;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    shape.holes.push(createCircleHolePath(0, 0, rIn, 20));

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? b : 0,
      bevelSize: bevelEnabled ? b : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: 8
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? b : 0), 0);
    return geo;
  }

  // LatheGeometry from [[radius, y], ...] pairs (outward normal: trace UP outer wall, DOWN inner bore)
  function createLatheFromPairs(pairs, segs) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) {
      pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
    }
    return new THREE.LatheGeometry(pts, segs || 24);
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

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

  // Master parametric dimensions (assembled bounding box: 3.52 x 1.61 x 3.12, centered at origin)
  var Y0 = -0.185;
  var PLATE_W = 3.52;
  var PLATE_D = 3.12;
  var PLATE_R = 0.34;

  var CAV_W = 2.24;
  var CAV_D = 1.76;
  var CAV_R = 0.24;

  var SEAL_W = 2.52;
  var SEAL_D = 2.12;
  var SEAL_R = 0.42;
  var SEAL_TUBE_R = 0.032;

  var WELD_W = 2.80;
  var WELD_D = 2.40;
  var WELD_R = 0.56;

  var MOUNT_X = 1.44;
  var MOUNT_Z = 1.24;
  var MOUNT_HOLE_R = 0.130;

  var PORT_X = 0.84;
  var PORT_BORE_R = 0.148;

  var MOUNT_CORNERS = [
    [-MOUNT_X, -MOUNT_Z],
    [ MOUNT_X, -MOUNT_Z],
    [-MOUNT_X,  MOUNT_Z],
    [ MOUNT_X,  MOUNT_Z]
  ];

  var SCREW_POS = [
    [-0.82, -1.36], [0.0, -1.36], [0.82, -1.36],
    [-0.82,  1.36], [0.0,  1.36], [0.82,  1.36],
    [-1.56, -0.46], [-1.56, 0.46],
    [ 1.56, -0.46], [ 1.56, 0.46]
  ];

  var DOWEL_POS = [[-1.56, 0], [1.56, 0]];

  function mountHolesList(r) {
    var list = [];
    for (var i = 0; i < MOUNT_CORNERS.length; i++) {
      list.push({ type: 'circle', cx: MOUNT_CORNERS[i][0], cz: MOUNT_CORNERS[i][1], r: r || MOUNT_HOLE_R, segs: 16 });
    }
    return list;
  }

  function screwHolesList(r) {
    var list = [];
    for (var i = 0; i < SCREW_POS.length; i++) {
      list.push({ type: 'circle', cx: SCREW_POS[i][0], cz: SCREW_POS[i][1], r: r || 0.042, segs: 10 });
    }
    return list;
  }

  // Shared unit geometries
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_UNIT = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_HEX_UNIT = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_PIN_FIN = new THREE.CylinderGeometry(0.017, 0.020, 0.206, 8);
  var GEO_WELD_BEAD = new THREE.SphereGeometry(0.020, 8, 5);

  // Chamfered-end microchannel fin blade (centered at origin, unit extents in X/Y/Z)
  var finBladeShape = new THREE.Shape();
  finBladeShape.moveTo(-0.5, -0.5);
  finBladeShape.lineTo( 0.5, -0.5);
  finBladeShape.lineTo( 0.5,  0.40);
  finBladeShape.lineTo( 0.44, 0.5);
  finBladeShape.lineTo(-0.44, 0.5);
  finBladeShape.lineTo(-0.5,  0.40);
  finBladeShape.closePath();
  var GEO_FIN_BLADE = new THREE.ExtrudeGeometry(finBladeShape, { depth: 1.0, bevelEnabled: false });
  GEO_FIN_BLADE.translate(0, 0, -0.5);

  // Shared corner steel bushing geometry helper
  function buildBushingGeometry(yBot, yTop, collarY0, collarY1, collarR) {
    var rIn = 0.102;
    var rOut = 0.128;
    var pts = [
      [rIn, yBot],
      [rOut, yBot],
      [rOut, collarY0],
      [collarR, collarY0 + 0.002],
      [collarR, collarY1 - 0.003],
      [collarR - 0.004, collarY1],
      [rIn + 0.006, collarY1],
      [rIn, collarY1 - 0.006],
      [rIn, yBot]
    ];
    return createLatheFromPairs(pts, 20);
  }

  // ===========================================================================
  // 1. BASE: Thick Machined Copper Baseplate (flat underside, 4 corner holes, carved O-ring gland)
  // ===========================================================================
  function buildCopperBase() {
    var group = new THREE.Group();
    group.name = 'Copper_Baseplate';

    var mHoles = mountHolesList(MOUNT_HOLE_R);

    // Flat lapped bottom contact chamfered step: [-0.620, -0.604]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W - 0.024, 0.016, PLATE_D - 0.024, PLATE_R - 0.012, -0.620 + Y0, {
        holes: mHoles, curveSegments: 8
      }),
      MAT.copperLapped
    )));

    // Lower solid copper block with machined perimeter relief belt: [-0.604, -0.370]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W, 0.096, PLATE_D, PLATE_R, -0.604 + Y0, {
        holes: mHoles, curveSegments: 8
      }),
      MAT.copperBase
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W - 0.020, 0.018, PLATE_D - 0.020, PLATE_R - 0.010, -0.508 + Y0, {
        holes: mHoles, curveSegments: 8
      }),
      MAT.copperSatin
    )));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W, 0.120, PLATE_D, PLATE_R, -0.490 + Y0, {
        holes: mHoles, curveSegments: 8
      }),
      MAT.copperBase
    )));

    // Mid perimeter wall surrounding the recessed microchannel cavity: [-0.370, -0.184]
    var midHoles = [{ cx: 0, cz: 0, w: CAV_W, d: CAV_D, r: CAV_R }].concat(mHoles);
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W, 0.186, PLATE_D, PLATE_R, -0.370 + Y0, {
        holes: midHoles, curveSegments: 8
      }),
      MAT.copperBase
    )));

    // Upper tier carved into TWO concentric walls forming a real 3D O-ring gland groove: [-0.184, -0.140]
    var grooveHalfW = 0.044;
    // Inner lip wall between fluid cavity and O-ring gland
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(
        SEAL_W - grooveHalfW * 2, 0.044, SEAL_D - grooveHalfW * 2, SEAL_R - grooveHalfW, -0.184 + Y0,
        { holes: [{ cx: 0, cz: 0, w: CAV_W, d: CAV_D, r: CAV_R }], curveSegments: 10 }
      ),
      MAT.copperSatin
    )));
    // Outer flange wall outside O-ring gland (with 4 corner mount holes + 10 M3 tapped screw holes)
    var outerTopHoles = [
      { cx: 0, cz: 0, w: SEAL_W + grooveHalfW * 2, d: SEAL_D + grooveHalfW * 2, r: SEAL_R + grooveHalfW }
    ].concat(mHoles).concat(screwHolesList(0.042));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W, 0.044, PLATE_D, PLATE_R, -0.184 + Y0, {
        holes: outerTopHoles, curveSegments: 10
      }),
      MAT.copperBase
    )));

    // 4 steel corner mounting sleeves (flush bottom at -0.620 + Y0, slight proud seating collar at top)
    var baseBushingGeo = buildBushingGeometry(-0.620 + Y0, -0.140 + Y0, -0.140 + Y0, -0.132 + Y0, 0.158);
    for (var ci = 0; ci < MOUNT_CORNERS.length; ci++) {
      var bm = enableShadows(new THREE.Mesh(baseBushingGeo, MAT.metalBright));
      bm.position.set(MOUNT_CORNERS[ci][0], 0, MOUNT_CORNERS[ci][1]);
      group.add(bm);
    }

    // 10 dark threaded blind-hole liners + bright chamfer collars matching cover M3 bolts
    var tappedLiners = [];
    var tappedRims = [];
    for (var si = 0; si < SCREW_POS.length; si++) {
      var sx = SCREW_POS[si][0];
      var sz = SCREW_POS[si][1];
      tappedLiners.push({ x: sx, y: -0.163 + Y0, z: sz, sx: 0.039, sy: 0.042, sz: 0.039 });
      tappedRims.push({ x: sx, y: -0.139 + Y0, z: sz, sx: 0.054, sy: 0.003, sz: 0.054 });
    }
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.metalDark, tappedLiners));
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.metalSteel, tappedRims));

    // 2 precision steel locating dowel pins (mate into cover underside alignment holes)
    var dowelGeo = createLatheFromPairs([
      [0.0, -0.140 + Y0],
      [0.040, -0.140 + Y0],
      [0.040, -0.090 + Y0],
      [0.030, -0.082 + Y0],
      [0.0, -0.082 + Y0]
    ], 14);
    for (var di = 0; di < DOWEL_POS.length; di++) {
      var dm = enableShadows(new THREE.Mesh(dowelGeo, MAT.metalSteel));
      dm.position.set(DOWEL_POS[di][0], 0, DOWEL_POS[di][1]);
      group.add(dm);
    }

    // Side CNC fixture indexing bosses & subtle recessed cavity perimeter step
    var sideDetails = [
      { x: -PLATE_W * 0.5 - 0.006, y: -0.43 + Y0, z: 0, sx: 0.012, sy: 0.085, sz: 0.56 },
      { x:  PLATE_W * 0.5 + 0.006, y: -0.43 + Y0, z: 0, sx: 0.012, sy: 0.085, sz: 0.56 },
      { x: 0, y: -0.43 + Y0, z: -PLATE_D * 0.5 - 0.005, sx: 0.68, sy: 0.065, sz: 0.010 },
      { x: 0, y: -0.43 + Y0, z:  PLATE_D * 0.5 + 0.005, sx: 0.68, sy: 0.065, sz: 0.010 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperSatin, sideDetails));

    return group;
  }

  // ===========================================================================
  // 2. FIN: Dense Offset-Strip Skived Copper Microchannel Fin Array + Diffuser Pin-Fins
  // ===========================================================================
  function buildMicrochannelFins() {
    var group = new THREE.Group();
    group.name = 'Microchannel_Copper_Fins';

    // Full-cavity thin copper thermal bonding foil sitting cleanly 0.002 above base floor: [-0.368, -0.354]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(2.16, 0.014, 1.68, 0.20, -0.368 + Y0, { curveSegments: 8 }),
      MAT.copperSatin
    )));

    // Raised skived copper fin-root pedestal under the 3 microchannel banks: [-0.354, -0.344]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.44, 0.010, 1.62, 0.04, -0.354 + Y0, { curveSegments: 4 }),
      MAT.copperBase
    )));

    // Thin metallic braze solder fillets framing the fin-root pedestal
    var brazeFillets = [
      { x: 0, y: -0.350 + Y0, z: -0.818, sx: 1.44, sy: 0.008, sz: 0.016 },
      { x: 0, y: -0.350 + Y0, z:  0.818, sx: 1.44, sy: 0.008, sz: 0.016 },
      { x: -0.728, y: -0.350 + Y0, z: 0, sx: 0.016, sy: 0.008, sz: 1.60 },
      { x:  0.728, y: -0.350 + Y0, z: 0, sx: 0.016, sy: 0.008, sz: 1.60 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.braze, brazeFillets));

    // 194 ultra-dense offset-strip microchannel copper fins (3 banks separated by cross-mixing trenches)
    var finItems = [];
    var finH = 0.264; // y = [-0.344, -0.080]
    var finCenterY = -0.344 + finH * 0.5 + Y0;
    var finThick = 0.010;
    var finPitch = 0.024;
    var banks = [
      { cx: -0.478, len: 0.444, count: 65, zOffset: 0 },
      { cx:  0.000, len: 0.448, count: 64, zOffset: finPitch * 0.5 },
      { cx:  0.478, len: 0.444, count: 65, zOffset: 0 }
    ];
    for (var bi = 0; bi < banks.length; bi++) {
      var bk = banks[bi];
      var zStart = -((bk.count - 1) * finPitch) * 0.5;
      for (var fi = 0; fi < bk.count; fi++) {
        finItems.push({
          x: bk.cx,
          y: finCenterY,
          z: zStart + fi * finPitch,
          sx: bk.len,
          sy: finH,
          sz: finThick
        });
      }
    }
    group.add(buildInstanced(GEO_FIN_BLADE, MAT.copperFin, finItems));

    // Twin side bypass-seal containment walls preventing coolant from bypassing fin edges
    var sideWalls = [
      { x: 0, y: -0.214 + Y0, z: -0.794, sx: 1.40, sy: 0.260, sz: 0.018 },
      { x: 0, y: -0.214 + Y0, z:  0.794, sx: 1.40, sy: 0.260, sz: 0.018 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBase, sideWalls));

    // Staggered cylindrical entry/exit diffuser pin-fin arrays in left & right plenums
    var pinItems = [];
    var pinY = -0.354 + 0.103 + Y0; // [-0.354, -0.148]
    var colSpecs = [
      { x: 0.79, count: 11, span: 1.36 },
      { x: 0.87, count: 10, span: 1.224 },
      { x: 0.95, count: 9,  span: 1.088 }
    ];
    for (var s = -1; s <= 1; s += 2) {
      for (var ci = 0; ci < colSpecs.length; ci++) {
        var cs = colSpecs[ci];
        for (var pi = 0; pi < cs.count; pi++) {
          var pz = -cs.span * 0.5 + (pi / (cs.count - 1)) * cs.span;
          pinItems.push({ x: s * cs.x, y: pinY, z: pz });
        }
      }
    }
    group.add(buildInstanced(GEO_PIN_FIN, MAT.copperFin, pinItems));

    // Transverse root tie-bars inside the two cross-mixing trenches
    var tieBars = [
      { x: -0.240, y: -0.336 + Y0, z: 0, sx: 0.018, sy: 0.016, sz: 1.56 },
      { x:  0.240, y: -0.336 + Y0, z: 0, sx: 0.018, sy: 0.016, sz: 1.56 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.braze, tieBars));

    return group;
  }

  // ===========================================================================
  // 3A. SEAL PART 1: Perimeter Brazing Alloy Ribbon & Laser-Weld Ripple Seam
  // ===========================================================================
  function buildBrazeWeldSeam() {
    var group = new THREE.Group();
    group.name = 'Perimeter_Braze_Weld_Seam';

    var weldY = -0.129 + Y0; // sits cleanly between base top (-0.140) and cover bottom (-0.118)
    var weldCurve = new RoundedRectLoopCurve(WELD_W, WELD_D, WELD_R, weldY);

    // Continuous metallic braze alloy fillet loop
    var brazeTube = new THREE.TubeGeometry(weldCurve, 96, 0.012, 8, true);
    brazeTube.scale(1, 0.78, 1);
    // Keep vertical center exact after Y scale
    brazeTube.translate(0, weldY * (1 - 0.78), 0);
    group.add(enableShadows(new THREE.Mesh(brazeTube, MAT.braze)));

    // 116 overlapping laser-weld "dime-stack" metallic ripple beads along perimeter
    var beadCount = 116;
    var beads = [];
    var pt = new THREE.Vector3();
    var tan = new THREE.Vector3();
    for (var i = 0; i < beadCount; i++) {
      var u = i / beadCount;
      weldCurve.getPoint(u, pt);
      weldCurve.getTangent(u, tan);
      beads.push({
        x: pt.x,
        y: weldY + 0.002,
        z: pt.z,
        ry: Math.atan2(tan.x, tan.z),
        sx: 1.18,
        sy: 0.56,
        sz: 1.48
      });
    }
    group.add(buildInstanced(GEO_WELD_BEAD, MAT.metalSteel, beads));

    return group;
  }

  // ===========================================================================
  // 3B. SEAL PART 2: Perimeter Elastomer O-Ring Gasket (SOLE Crimson Accent)
  // ===========================================================================
  function buildElastomerORing() {
    var group = new THREE.Group();
    group.name = 'Perimeter_Elastomer_ORing';

    // Center at -0.150 + Y0, tubeR = 0.032 -> spans [-0.182, -0.118] inside base gland [-0.184, -0.140] up to cover [-0.118]
    var ringY = -0.150 + Y0;
    var sealCurve = new RoundedRectLoopCurve(SEAL_W, SEAL_D, SEAL_R, ringY);
    var ringGeo = new THREE.TubeGeometry(sealCurve, 112, SEAL_TUBE_R, 14, true);
    group.add(enableShadows(new THREE.Mesh(ringGeo, MAT.sealCrimson)));

    return group;
  }

  // ===========================================================================
  // 4A. COVER PART 1: Internal Jet-Impingement & Flow-Distribution Manifold Plate
  // ===========================================================================
  function buildFlowDistributor() {
    var group = new THREE.Group();
    group.name = 'Internal_Flow_Distributor_Plate';

    var distW = 2.22;
    var distD = 1.72;
    var distR = 0.22;
    var slotZs = [-0.60, -0.40, -0.20, 0.0, 0.20, 0.40, 0.60];

    // Twin open inlet/outlet diffuser chambers (导流腔)
    var chamberHoles = [
      { cx: -0.85, cz: 0, w: 0.36, d: 1.46, r: 0.12 },
      { cx:  0.85, cz: 0, w: 0.36, d: 1.46, r: 0.12 }
    ];

    // Lower jet-impingement baffle plate: [-0.076, -0.026] with 7 narrow jet slits
    var lowerHoles = chamberHoles.slice();
    var upperHoles = chamberHoles.slice();
    for (var i = 0; i < slotZs.length; i++) {
      lowerHoles.push({ cx: 0, cz: slotZs[i], w: 1.02, d: 0.056, r: 0.020 });
      upperHoles.push({ cx: 0, cz: slotZs[i], w: 1.10, d: 0.118, r: 0.032 });
    }

    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(distW, 0.050, distD, distR, -0.076 + Y0, {
        holes: lowerHoles, curveSegments: 6
      }),
      MAT.metalDarkMid
    )));

    // Upper stepped distribution channel frame (分流槽): [-0.026, +0.054]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(distW, 0.080, distD, distR, -0.026 + Y0, {
        holes: upperHoles, curveSegments: 6
      }),
      MAT.metalLight
    )));

    // 12 angled radial diffuser & collector guide vanes inside left & right guide chambers
    var vaneSpecs = [
      { z:  0.28, ang:  0.34 },
      { z:  0.44, ang:  0.46 },
      { z:  0.58, ang:  0.56 },
      { z: -0.28, ang: -0.34 },
      { z: -0.44, ang: -0.46 },
      { z: -0.58, ang: -0.56 }
    ];
    var vanes = [];
    for (var s = -1; s <= 1; s += 2) {
      for (var vi = 0; vi < vaneSpecs.length; vi++) {
        var vs = vaneSpecs[vi];
        vanes.push({
          x: s * 0.84,
          y: -0.011 + Y0,
          z: vs.z,
          ry: s < 0 ? vs.ang : -vs.ang,
          sx: 0.25,
          sy: 0.118,
          sz: 0.020
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.metalBright, vanes));

    // Twin brass circular port-entry diffuser collars aligned under the G1/4" ports
    var collarGeo = createLatheFromPairs([
      [0.132, -0.058 + Y0],
      [0.160, -0.058 + Y0],
      [0.160,  0.044 + Y0],
      [0.152,  0.052 + Y0],
      [0.138,  0.052 + Y0],
      [0.132,  0.044 + Y0],
      [0.132, -0.058 + Y0]
    ], 22);
    for (var ps = -1; ps <= 1; ps += 2) {
      var cm = enableShadows(new THREE.Mesh(collarGeo, MAT.brass));
      cm.position.set(ps * PORT_X, 0, 0);
      group.add(cm);
    }

    // Central brass flow-equalizer spine & header rim strips on top of distributor frame: [+0.054, +0.064]
    var brassBars = [
      { x:  0.00, y: 0.059 + Y0, z: 0, sx: 0.090, sy: 0.010, sz: 1.48 },
      { x: -0.61, y: 0.059 + Y0, z: 0, sx: 0.036, sy: 0.010, sz: 1.46 },
      { x:  0.61, y: 0.059 + Y0, z: 0, sx: 0.036, sy: 0.010, sz: 1.46 }
    ];
    for (var ji = 0; ji < slotZs.length; ji++) {
      brassBars.push({ x: 0, y: 0.034 + Y0, z: slotZs[ji], sx: 0.084, sy: 0.024, sz: 0.112 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.brass, brassBars));

    return group;
  }

  // ===========================================================================
  // 4B. COVER PART 2: Outer CNC Machined Metal Top Cover + Port Bosses + M3 Bolts
  // ===========================================================================
  function buildTopCover() {
    var group = new THREE.Group();
    group.name = 'CNC_Metal_Top_Cover';

    var mHoles = mountHolesList(MOUNT_HOLE_R);
    var sHoles = screwHolesList(0.042);
    var dHoles = [
      { type: 'circle', cx: DOWEL_POS[0][0], cz: DOWEL_POS[0][1], r: 0.046, segs: 12 },
      { type: 'circle', cx: DOWEL_POS[1][0], cz: DOWEL_POS[1][1], r: 0.046, segs: 12 }
    ];
    var portHoles = [
      { type: 'circle', cx: -PORT_X, cz: 0, r: PORT_BORE_R, segs: 22 },
      { type: 'circle', cx:  PORT_X, cz: 0, r: PORT_BORE_R, segs: 22 }
    ];

    // 1. Lower cover skirt housing the internal distributor cavity: [-0.118, +0.068]
    var skirtHoles = [{ cx: 0, cz: 0, w: 2.26, d: 1.78, r: 0.24 }].concat(mHoles).concat(sHoles).concat(dHoles);
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W, 0.186, PLATE_D, PLATE_R, -0.118 + Y0, {
        holes: skirtHoles, curveSegments: 8
      }),
      MAT.metalMid
    )));

    // 2. Mid roof deck with carved underside left & right collector plenums: [+0.068, +0.132]
    var plenumHoles = [
      { cx: -0.85, cz: 0, w: 0.40, d: 1.48, r: 0.16 },
      { cx:  0.85, cz: 0, w: 0.40, d: 1.48, r: 0.16 }
    ].concat(mHoles).concat(sHoles);
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W, 0.064, PLATE_D, PLATE_R, 0.068 + Y0, {
        holes: plenumHoles, curveSegments: 8
      }),
      MAT.metalDarkMid
    )));

    // 3. Upper solid roof flange slab: [+0.132, +0.188]
    var upperHoles = portHoles.concat(mHoles).concat(sHoles);
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PLATE_W, 0.056, PLATE_D, PLATE_R, 0.132 + Y0, {
        holes: upperHoles, bevelSize: 0.008, bevelThickness: 0.006, curveSegments: 8
      }),
      MAT.metalMid
    )));

    // 4. Raised beveled CNC crown block: [+0.188, +0.244]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(2.84, 0.056, 2.38, 0.46, 0.188 + Y0, {
        holes: portHoles, bevelSize: 0.020, bevelThickness: 0.016, curveSegments: 10
      }),
      MAT.metalLight
    )));

    // 5. Central machined reinforcement rib bay on cover top: [+0.244, +0.284]
    group.add(makeBoxMesh(0.94, 0.008, 1.76, MAT.metalDarkMid, 0, 0.248 + Y0, 0));
    var ribs = [];
    for (var ri = -4; ri <= 4; ri++) {
      ribs.push({ x: 0, y: 0.268 + Y0, z: ri * 0.185, sx: 0.84, sy: 0.032, sz: 0.056 });
    }
    ribs.push({ x: -0.455, y: 0.260 + Y0, z: 0, sx: 0.034, sy: 0.016, sz: 1.72 });
    ribs.push({ x:  0.455, y: 0.260 + Y0, z: 0, sx: 0.034, sy: 0.016, sz: 1.72 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.metalBright, ribs));

    // 6. Two raised cylindrical G1/4" threaded port bosses with hollow bore & internal threads
    var bossGeo = createLatheFromPairs([
      [PORT_BORE_R, 0.244 + Y0],
      [0.318, 0.244 + Y0],
      [0.318, 0.260 + Y0],
      [0.292, 0.272 + Y0],
      [0.282, 0.274 + Y0],
      [0.282, 0.326 + Y0],
      [0.266, 0.340 + Y0],
      [0.174, 0.340 + Y0],
      [0.154, 0.324 + Y0],
      [PORT_BORE_R, 0.320 + Y0],
      [PORT_BORE_R, 0.244 + Y0]
    ], 24);
    var threadRingGeo = new THREE.TorusGeometry(0.146, 0.004, 6, 20);
    threadRingGeo.rotateX(Math.PI * 0.5);
    var threadYs = [0.200, 0.232, 0.264, 0.296];

    for (var ps = -1; ps <= 1; ps += 2) {
      var bx = ps * PORT_X;
      var bossMesh = enableShadows(new THREE.Mesh(bossGeo, MAT.metalHighlight));
      bossMesh.position.set(bx, 0, 0);
      group.add(bossMesh);

      for (var ti = 0; ti < threadYs.length; ti++) {
        var tr = new THREE.Mesh(threadRingGeo, MAT.metalDark);
        tr.position.set(bx, threadYs[ti] + Y0, 0);
        group.add(tr);
      }
    }

    // 7. Four machined geometric flow-direction chevrons on cover crown (pointing +X)
    var chevShape = new THREE.Shape();
    chevShape.moveTo(-0.075, -0.055);
    chevShape.lineTo(-0.015, -0.055);
    chevShape.lineTo( 0.075,  0.000);
    chevShape.lineTo(-0.015,  0.055);
    chevShape.lineTo(-0.075,  0.055);
    chevShape.lineTo( 0.015,  0.000);
    chevShape.closePath();
    var chevGeo = new THREE.ExtrudeGeometry(chevShape, { depth: 0.009, bevelEnabled: false });
    chevGeo.rotateX(-Math.PI * 0.5);
    var chevCoords = [
      [-PORT_X, -0.52], [-PORT_X, 0.52],
      [ PORT_X, -0.52], [ PORT_X, 0.52]
    ];
    for (var chi = 0; chi < chevCoords.length; chi++) {
      var ch = enableShadows(new THREE.Mesh(chevGeo, MAT.brass));
      ch.position.set(chevCoords[chi][0], 0.244 + Y0, chevCoords[chi][1]);
      group.add(ch);
    }

    // 8. 4 corner steel mounting sleeves + flanged top washers
    var coverBushingGeo = buildBushingGeometry(-0.118 + Y0, 0.188 + Y0, 0.188 + Y0, 0.204 + Y0, 0.168);
    for (var mi = 0; mi < MOUNT_CORNERS.length; mi++) {
      var cb = enableShadows(new THREE.Mesh(coverBushingGeo, MAT.metalBright));
      cb.position.set(MOUNT_CORNERS[mi][0], 0, MOUNT_CORNERS[mi][1]);
      group.add(cb);
    }

    // 9. 10 perimeter M3 socket-head clamping screws (lift smoothly on explode)
    var washers = [];
    var caps = [];
    var hexInsets = [];
    var shanks = [];
    var capBaseY = 0.226 + Y0;
    var hexBaseY = 0.251 + Y0;
    var shankBaseY = 0.130 + Y0;
    for (var si = 0; si < SCREW_POS.length; si++) {
      var sx = SCREW_POS[si][0];
      var sz = SCREW_POS[si][1];
      washers.push({ x: sx, y: 0.194 + Y0, z: sz, sx: 0.072, sy: 0.012, sz: 0.072 });
      caps.push({ x: sx, y: capBaseY, z: sz, sx: 0.058, sy: 0.052, sz: 0.058 });
      hexInsets.push({ x: sx, y: hexBaseY, z: sz, sx: 0.030, sy: 0.006, sz: 0.030 });
      shanks.push({ x: sx, y: shankBaseY, z: sz, sx: 0.035, sy: 0.140, sz: 0.035 });
    }
    group.add(buildInstanced(GEO_CYL_UNIT, MAT.metalBright, washers));
    var capsInst = buildInstanced(GEO_CYL_UNIT, MAT.metalGunmetal, caps);
    var hexInst = buildInstanced(GEO_HEX_UNIT, MAT.metalDark, hexInsets);
    var shanksInst = buildInstanced(GEO_CYL_UNIT, MAT.metalHighlight, shanks);
    group.add(capsInst);
    group.add(hexInst);
    group.add(shanksInst);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var lift = 0.22 * u;
      var capArr = capsInst.instanceMatrix.array;
      var hexArr = hexInst.instanceMatrix.array;
      var shArr = shanksInst.instanceMatrix.array;
      for (var k = 0; k < SCREW_POS.length; k++) {
        capArr[k * 16 + 13] = capBaseY + lift;
        hexArr[k * 16 + 13] = hexBaseY + lift;
        shArr[k * 16 + 13] = shankBaseY + lift;
      }
      capsInst.instanceMatrix.needsUpdate = true;
      hexInst.instanceMatrix.needsUpdate = true;
      shanksInst.instanceMatrix.needsUpdate = true;
    };

    return group;
  }

  // ===========================================================================
  // 5. PORT: Machined G1/4" Threaded + 3-Tier Barbed Inlet & Outlet Hose Fittings
  // ===========================================================================
  // Shared lathe & hex geometries for both ports
  var lowerStemPts = [
    [0.098, 0.165 + Y0],
    [0.118, 0.165 + Y0],
    [0.123, 0.174 + Y0]
  ];
  for (var th = 0; th < 5; th++) {
    var ty0 = 0.176 + th * 0.026 + Y0;
    lowerStemPts.push([0.122, ty0]);
    lowerStemPts.push([0.138, ty0 + 0.011]);
    lowerStemPts.push([0.138, ty0 + 0.015]);
    lowerStemPts.push([0.122, ty0 + 0.026]);
  }
  lowerStemPts.push([0.138, 0.312 + Y0]);
  lowerStemPts.push([0.140, 0.376 + Y0]);
  lowerStemPts.push([0.144, 0.380 + Y0]);
  lowerStemPts.push([0.144, 0.519 + Y0]);
  lowerStemPts.push([0.092, 0.519 + Y0]);
  lowerStemPts.push([0.092, 0.175 + Y0]);
  lowerStemPts.push([0.098, 0.165 + Y0]);
  var GEO_PORT_STEM = createLatheFromPairs(lowerStemPts, 24);

  var upperBarbPts = [
    [0.092, 0.521 + Y0],
    [0.194, 0.521 + Y0],
    [0.206, 0.530 + Y0],
    [0.206, 0.586 + Y0],
    [0.194, 0.595 + Y0],
    [0.142, 0.597 + Y0],
    [0.142, 0.640 + Y0],
    // Barb 1
    [0.194, 0.644 + Y0],
    [0.194, 0.654 + Y0],
    [0.144, 0.746 + Y0],
    // Barb 2
    [0.190, 0.750 + Y0],
    [0.190, 0.760 + Y0],
    [0.142, 0.854 + Y0],
    // Barb 3
    [0.184, 0.858 + Y0],
    [0.184, 0.868 + Y0],
    [0.136, 0.968 + Y0],
    // Chamfered tip & hollow bore return
    [0.122, 0.990 + Y0],
    [0.098, 0.990 + Y0],
    [0.092, 0.978 + Y0],
    [0.092, 0.521 + Y0]
  ];
  var GEO_PORT_BARB = createLatheFromPairs(upperBarbPts, 24);
  var GEO_PORT_HEX = createHexNutGeometry(0.285, 0.145, 0.140, 0.380 + Y0, 0.012);
  var GEO_PORT_ORING = new THREE.TorusGeometry(0.184, 0.018, 10, 24);
  GEO_PORT_ORING.rotateX(Math.PI * 0.5);
  var GEO_PORT_BORE = new THREE.CylinderGeometry(0.090, 0.090, 0.800, 16, 1, true);

  function buildPortFitting(side) {
    var group = new THREE.Group();
    group.name = side < 0 ? 'Inlet_Barb_Fitting' : 'Outlet_Barb_Fitting';
    group.position.set(side * PORT_X, 0, 0);

    // 1. Hollow brass G1/4" threaded stem
    group.add(enableShadows(new THREE.Mesh(GEO_PORT_STEM, MAT.brass)));

    // 2. Dark gray face-seal O-ring under hex collar (NOT crimson)
    var oring = enableShadows(new THREE.Mesh(GEO_PORT_ORING, MAT.portSealDark));
    oring.position.set(0, 0.360 + Y0, 0);
    group.add(oring);

    // 3. Machined brass hex wrench nut
    group.add(enableShadows(new THREE.Mesh(GEO_PORT_HEX, MAT.brass)));

    // 4. Polished stainless steel knurled collar + 3-tier hose barb
    group.add(enableShadows(new THREE.Mesh(GEO_PORT_BARB, MAT.metalSteel)));

    // 5. 20 axial knurl grip ribs around compression shoulder
    var knurls = [];
    for (var ki = 0; ki < 20; ki++) {
      var a = (ki / 20) * Math.PI * 2;
      knurls.push({
        x: Math.cos(a) * 0.207,
        y: 0.558 + Y0,
        z: Math.sin(a) * 0.207,
        ry: -a,
        sx: 0.010,
        sy: 0.056,
        sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.metalBright, knurls));

    // 6. Dark inner bore lining for realistic hollow-tube depth
    var bore = new THREE.Mesh(GEO_PORT_BORE, MAT.metalDarkBack);
    bore.position.set(0, 0.578 + Y0, 0);
    group.add(bore);

    // Unscrew smoothly around vertical thread axis during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      group.rotation.y = side * u * Math.PI * 1.5;
    };

    return group;
  }

  // ===========================================================================
  // Assemble Exploded Cold Plate Parts (Allowed IDs ONLY: base, fin, cover, seal, port)
  // ===========================================================================
  var parts = [];

  parts.push({
    id: 'base',
    obj: buildCopperBase(),
    ex: [0, -1.62, 0]
  });

  parts.push({
    id: 'fin',
    obj: buildMicrochannelFins(),
    ex: [0, -0.78, 0]
  });

  parts.push({
    id: 'seal',
    obj: buildBrazeWeldSeam(),
    ex: [0, -0.02, 0]
  });

  parts.push({
    id: 'seal',
    obj: buildElastomerORing(),
    ex: [0, 0.44, 0]
  });

  parts.push({
    id: 'cover',
    obj: buildFlowDistributor(),
    ex: [0, 0.96, 0]
  });

  parts.push({
    id: 'cover',
    obj: buildTopCover(),
    ex: [0, 1.76, 0]
  });

  parts.push({
    id: 'port',
    obj: buildPortFitting(-1),
    ex: [0, 2.68, 0]
  });

  parts.push({
    id: 'port',
    obj: buildPortFitting(1),
    ex: [0, 2.68, 0]
  });

  return parts;
};
