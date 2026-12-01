window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// Generic Industrial 6-Axis Articulated Robot System - Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.sixaxis = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();
  var _vecA = new THREE.Vector3();
  var _vecB = new THREE.Vector3();
  var _upY = new THREE.Vector3(0, 1, 0);

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, mid-to-high lightness)
  // Brand-neutral industrial engineering aesthetic crisp on light & dark views
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Structural Robot Castings
    castLight: stdMat(0xcbd5df, 0.36, 0.22),
    castMid: stdMat(0x9caab8, 0.42, 0.28),
    castSlate: stdMat(0x7c8b9c, 0.44, 0.34),
    castAccent: stdMat(0x5c8ea8, 0.38, 0.24),
    castDark: stdMat(0x5b6674, 0.50, 0.32),

    // Precision Machined Metals & Fasteners
    steelMachined: stdMat(0xc2ccd6, 0.24, 0.80),
    steelAlloy: stdMat(0x8896a4, 0.30, 0.76),
    steelDark: stdMat(0x6b7786, 0.34, 0.74),
    chrome: stdMat(0xdce5ee, 0.14, 0.90),
    brass: stdMat(0xd2a858, 0.28, 0.82),
    copper: stdMat(0xcf804e, 0.26, 0.82),

    // Servo Motors
    servoStator: stdMat(0x6d7d8e, 0.36, 0.58),
    servoFlange: stdMat(0xb6c2ce, 0.26, 0.76),
    servoCap: stdMat(0x8090a2, 0.40, 0.42),

    // Harness, Conduit & Pneumatics
    conduit: stdMat(0x525d6b, 0.62, 0.12),
    conduitRing: stdMat(0x667486, 0.54, 0.16),
    hoseBlue: stdMat(0x5496ca, 0.40, 0.08),
    hoseAmber: stdMat(0xd8964c, 0.40, 0.08),
    clampAlu: stdMat(0xb0bcc8, 0.30, 0.72),

    // Controller Cabinet & Teach Pendant
    cabBody: stdMat(0xd4dce4, 0.38, 0.18),
    cabTrim: stdMat(0x8e9cab, 0.42, 0.32),
    cabPlinth: stdMat(0x5c6776, 0.52, 0.28),
    cabInner: stdMat(0x778596, 0.48, 0.36),
    pcbGreen: stdMat(0x4a926e, 0.44, 0.12),
    screenBg: stdMat(0x729ec0, 0.22, 0.12),
    screenUi: stdMat(0xe0ebf4, 0.34, 0.06),
    screenFrame: stdMat(0x4b7492, 0.36, 0.08),
    keyLight: stdMat(0xc6d0da, 0.46, 0.08),
    keyBlue: stdMat(0x6296be, 0.42, 0.08),
    safetyRed: stdMat(0xd84c4c, 0.34, 0.10),
    safetyYellow: stdMat(0xe2c048, 0.38, 0.08),
    statusGreen: stdMat(0x54ba7a, 0.34, 0.10),
    rubber: stdMat(0x4e5764, 0.72, 0.06)
  };

  // ---------------------------------------------------------------------------
  // Custom Spiral Cord Curve (ES6 class extends THREE.Curve, r128 compatible)
  // ---------------------------------------------------------------------------
  class SpiralCordCurve extends THREE.Curve {
    constructor(p0, p1, turns, coilRadius, leadIn, sagAmount) {
      super();
      this.p0 = p0.clone();
      this.p1 = p1.clone();
      this.turns = turns;
      this.coilRadius = coilRadius;
      this.leadIn = leadIn;
      this.sagAmount = sagAmount || 0.04;
      this.dir = new THREE.Vector3().subVectors(this.p1, this.p0);
      this.axis = this.dir.clone().normalize();
      var ref = Math.abs(this.axis.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      this.u = new THREE.Vector3().crossVectors(this.axis, ref).normalize();
      this.v = new THREE.Vector3().crossVectors(this.axis, this.u).normalize();
    }

    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var env = 1.0;
      if (t < this.leadIn) {
        env = Math.sin((t / this.leadIn) * Math.PI * 0.5);
      } else if (t > 1.0 - this.leadIn) {
        env = Math.sin(((1.0 - t) / this.leadIn) * Math.PI * 0.5);
      }
      var angle = t * this.turns * Math.PI * 2.0;
      var r = this.coilRadius * env;
      var sag = Math.sin(t * Math.PI) * this.sagAmount;
      out.copy(this.p0).addScaledVector(this.dir, t);
      out.y -= sag;
      out.addScaledVector(this.u, Math.cos(angle) * r);
      out.addScaledVector(this.v, Math.sin(angle) * r);
      return out;
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 core only)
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
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs || 20), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

  // Lightweight BufferGeometry merger for r128 UMD (no BufferGeometryUtils needed)
  function mergeGeometries(geos) {
    var nonIndexed = [];
    var totalVerts = 0;
    var i, g, ng;
    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      ng = g.index ? g.toNonIndexed() : g;
      if (!ng.attributes.normal) ng.computeVertexNormals();
      totalVerts += ng.attributes.position.count;
      nonIndexed.push(ng);
    }
    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;
    for (i = 0; i < nonIndexed.length; i++) {
      var pArr = nonIndexed[i].attributes.position.array;
      var nArr = nonIndexed[i].attributes.normal.array;
      positions.set(pArr, offset);
      normals.set(nArr, offset);
      offset += pArr.length;
      if (nonIndexed[i] !== geos[i]) nonIndexed[i].dispose();
      geos[i].dispose();
    }
    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.computeBoundingSphere();
    return merged;
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, useInstanceColor) {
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
      if (useInstanceColor && it.color !== undefined) {
        _color.setHex(it.color);
        mesh.setColorAt(i, _color);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (useInstanceColor && mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
    return mesh;
  }

  // CCW rounded rectangle shape centered at (0, 0) in XY
  function createRoundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.48, hh * 0.48);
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

  // CW circular hole path for ExtrudeGeometry shapes
  function createCircleHolePath(cx, cy, radius, segs) {
    var n = segs || 20;
    var path = new THREE.Path();
    for (var i = 0; i <= n; i++) {
      var a = -(i / n) * Math.PI * 2;
      var px = cx + Math.cos(a) * radius;
      var py = cy + Math.sin(a) * radius;
      if (i === 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    path.closePath();
    return path;
  }

  // Hollow machined ring extruded symmetrically around Z = 0
  function createRingExtrudeGeo(rOuter, rInner, depth, segs, bevel) {
    var n = segs || 28;
    var shape = new THREE.Shape();
    var i, a;
    for (i = 0; i <= n; i++) {
      a = (i / n) * Math.PI * 2;
      if (i === 0) shape.moveTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
      else shape.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    }
    shape.closePath();
    if (rInner > 0.001) {
      shape.holes.push(createCircleHolePath(0, 0, rInner, n));
    }
    var bev = bevel && depth > bevel * 2.5 ? bevel : 0;
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth - bev * 2,
      bevelEnabled: bev > 0,
      bevelThickness: bev,
      bevelSize: bev,
      bevelSegments: bev > 0 ? 2 : 0,
      curveSegments: 4
    });
    geo.translate(0, 0, -(depth - bev * 2) * 0.5);
    return geo;
  }

  // Chamfered octagonal base plate shape
  function createOctagonShape(radius, chamferRatio) {
    var c = radius * (chamferRatio || 0.414);
    var r = radius;
    var shape = new THREE.Shape();
    shape.moveTo(-c, -r);
    shape.lineTo(c, -r);
    shape.lineTo(r, -c);
    shape.lineTo(r, c);
    shape.lineTo(c, r);
    shape.lineTo(-c, r);
    shape.lineTo(-r, c);
    shape.lineTo(-r, -c);
    shape.closePath();
    return shape;
  }

  // Tapered cast link contour from (0, 0, r0) to (0, len, r1) in XY
  function createTaperedLinkShape(len, r0, r1, segs) {
    var n = segs || 16;
    var shape = new THREE.Shape();
    var i, a;
    // Lower semicircle around (0, 0) from 0 down to -PI
    for (i = 0; i <= n; i++) {
      a = -(i / n) * Math.PI;
      var x0 = Math.cos(a) * r0;
      var y0 = Math.sin(a) * r0;
      if (i === 0) shape.moveTo(x0, y0);
      else shape.lineTo(x0, y0);
    }
    // Upper semicircle around (0, len) from PI down to 0
    for (i = 0; i <= n; i++) {
      a = Math.PI - (i / n) * Math.PI;
      shape.lineTo(Math.cos(a) * r1, len + Math.sin(a) * r1);
    }
    shape.closePath();
    return shape;
  }

  // Cycloidal gear disc (epitrochoidal lobed outer profile + center bore + 3 crank bores)
  function createCycloidalDiscGeo(outerR, thickness, lobes) {
    var nLobes = lobes || 12;
    var steps = nLobes * 4;
    var rMid = outerR * 0.725;
    var amp = outerR * 0.052;
    var shape = new THREE.Shape();
    var i, a, r;
    for (i = 0; i <= steps; i++) {
      a = (i / steps) * Math.PI * 2;
      r = rMid + amp * Math.cos(nLobes * a);
      if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    shape.closePath();

    // Central hollow shaft bore
    shape.holes.push(createCircleHolePath(0, 0, outerR * 0.24, 16));
    // 3 eccentric planetary crankshaft bores at 120-degree intervals
    for (i = 0; i < 3; i++) {
      var ca = (i / 3) * Math.PI * 2;
      shape.holes.push(createCircleHolePath(
        Math.cos(ca) * outerR * 0.48,
        Math.sin(ca) * outerR * 0.48,
        outerR * 0.122,
        12
      ));
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: thickness * 0.08,
      bevelSize: outerR * 0.008,
      bevelSegments: 1,
      curveSegments: 2
    });
    geo.translate(0, 0, -thickness * 0.5);
    return geo;
  }

  // Helper to populate a circle of socket-head cap bolts facing a given axis
  function pushBoltCircle(items, cx, cy, cz, radius, count, axis, scaleR, scaleH, startAngle) {
    var a0 = startAngle || 0;
    for (var i = 0; i < count; i++) {
      var a = a0 + (i / count) * Math.PI * 2;
      var ca = Math.cos(a) * radius;
      var sa = Math.sin(a) * radius;
      if (axis === 'y') {
        items.push({ x: cx + ca, y: cy, z: cz + sa, sx: scaleR, sy: scaleH, sz: scaleR });
      } else if (axis === 'z') {
        items.push({ x: cx + ca, y: cy + sa, z: cz, sx: scaleR, sy: scaleH, sz: scaleR, rx: Math.PI * 0.5 });
      } else {
        items.push({ x: cx, y: cy + ca, z: cz + sa, sx: scaleR, sy: scaleH, sz: scaleR, rz: Math.PI * 0.5 });
      }
    }
  }

  // Clamp explode parameter safely
  function clampExplode(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) return 0;
    if (u > 1.15) return 1.15;
    return u;
  }

  // ---------------------------------------------------------------------------
  // Shared Unit Geometries for InstancedMesh (low poly, reused across parts)
  // ---------------------------------------------------------------------------
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_UNIT_CYL12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_HEX_BOLT = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_CONDUIT_RING = new THREE.TorusGeometry(0.039, 0.0055, 6, 12);
  var GEO_UMB_RING = new THREE.TorusGeometry(0.032, 0.0045, 6, 10);

  // ---------------------------------------------------------------------------
  // Master Parametric Kinematics & Layout Constants
  // Assembled overall bounds: ~3.55 x 2.98 x 1.50 (strictly inside 4x4x4, centered ~0)
  // ---------------------------------------------------------------------------
  var FLOOR_Y = -1.50;

  // Robot Base & Joint 1 vertical centerline
  var RX = 0.26;
  var RZ = 0.10;

  // Joint 2 (Shoulder Pitch, Z-axis)
  var J2_X = 0.44;
  var J2_Y = -0.46;

  // Joint 3 (Elbow Pitch, Z-axis)
  var J3_X = 0.10;
  var J3_Y = 0.86;
  var L2_DX = J3_X - J2_X;
  var L2_DY = J3_Y - J2_Y;
  var L2_LEN = Math.sqrt(L2_DX * L2_DX + L2_DY * L2_DY);
  var L2_ANG = Math.atan2(-L2_DX, L2_DY); // +0.2521 rad (+14.44 deg leaning back)

  // Counterbalance Cylinder (Balancer) anchor coordinates (exact match to turret & lowerarm lugs)
  var BAL_Z = RZ + 0.27;
  var BAL_A_X = -0.14;
  var BAL_A_Y = -0.66;
  var BAL_LUG_LX = -0.07;
  var BAL_LUG_LY = 0.62;
  var BAL_B_X = J2_X + BAL_LUG_LX * Math.cos(L2_ANG) - BAL_LUG_LY * Math.sin(L2_ANG);
  var BAL_B_Y = J2_Y + BAL_LUG_LX * Math.sin(L2_ANG) + BAL_LUG_LY * Math.cos(L2_ANG);

  // Joint 4 (Forearm Roll horizontal centerline)
  var J4_Y = 1.14;

  // Joint 5 (Wrist Pitch, Z-axis) & Joint 6 tilted tool axis (-25 deg)
  var J5_X = 1.40;
  var J5_Y = J4_Y;
  var W_ANG = -0.4363323; // -25 degrees
  var W_COS = Math.cos(W_ANG);
  var W_SIN = Math.sin(W_ANG);

  // Control Cabinet (rcab) & Teach Pendant (pendant)
  var CAB_X = -1.30;
  var CAB_Z = -0.32;
  var CAB_W = 0.80;
  var CAB_H = 1.56;
  var CAB_D = 0.72;

  var PEND_X = -0.76;
  var PEND_Y = -0.40;
  var PEND_Z = 0.16;

  // ===========================================================================
  // 1. BASE: Heavy Cast Pedestal, Anchor Flange, Gussets & Rear Junction Box
  // ===========================================================================
  function buildBase() {
    var group = new THREE.Group();
    group.name = 'Robot_Base_Pedestal';
    group.position.set(RX, FLOOR_Y, RZ);

    // 1. Octagonal floor mounting flange plate: y_local in [0.00, 0.088]
    var basePlateGeo = new THREE.ExtrudeGeometry(createOctagonShape(0.47, 0.42), {
      depth: 0.074,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.008,
      bevelSegments: 2
    });
    basePlateGeo.rotateX(-Math.PI * 0.5);
    basePlateGeo.translate(0, 0.007, 0);
    group.add(enableShadows(new THREE.Mesh(basePlateGeo, MAT.castDark)));

    // Precision machined grout-pad rim under base
    group.add(makeCylMesh(0.46, 0.47, 0.012, 8, MAT.steelDark, 0, 0.006, 0, 0, Math.PI / 8, 0));

    // 2. Tapered main cast cylindrical pedestal skirt: y_local in [0.088, 0.455]
    group.add(makeCylMesh(0.325, 0.395, 0.368, 28, MAT.castMid, 0, 0.272, 0));
    // Lower cast reinforcement collar step
    group.add(makeCylMesh(0.395, 0.415, 0.068, 28, MAT.castSlate, 0, 0.122, 0));
    // Upper recessed neck ring below J1 mounting seat
    group.add(makeCylMesh(0.352, 0.338, 0.048, 28, MAT.castSlate, 0, 0.435, 0));

    // 3. Top machined J1 RV-reducer mounting seat flange: y_local in [0.455, 0.530]
    var topSeatGeo = createRingExtrudeGeo(0.362, 0.165, 0.072, 28, 0.006);
    topSeatGeo.rotateX(-Math.PI * 0.5);
    var topSeat = enableShadows(new THREE.Mesh(topSeatGeo, MAT.steelMachined));
    topSeat.position.set(0, 0.494, 0);
    group.add(topSeat);

    // Internal recessed floor & hollow cable pass-through collar (visible when exploded!)
    group.add(makeCylMesh(0.165, 0.165, 0.06, 20, MAT.castDark, 0, 0.43, 0));
    var cableCollarGeo = createRingExtrudeGeo(0.115, 0.072, 0.075, 20, 0.004);
    cableCollarGeo.rotateX(-Math.PI * 0.5);
    var cableCollar = enableShadows(new THREE.Mesh(cableCollarGeo, MAT.brass));
    cableCollar.position.set(0, 0.465, 0);
    group.add(cableCollar);

    // 4. Eight radial triangular cast gusset ribs around pedestal skirt (merged geometry)
    var gussetShape = new THREE.Shape();
    gussetShape.moveTo(0, 0);
    gussetShape.lineTo(0.115, 0);
    gussetShape.lineTo(0.028, 0.34);
    gussetShape.lineTo(0, 0.34);
    gussetShape.closePath();

    var gussetGeos = [];
    for (var gi = 0; gi < 8; gi++) {
      var ga = (gi / 8) * Math.PI * 2 + Math.PI / 8;
      // Leave clean space at the rear (-X, ga ≈ PI) for the electrical junction box
      if (Math.cos(ga) < -0.75) continue;
      var gg = new THREE.ExtrudeGeometry(gussetShape, {
        depth: 0.036,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 1
      });
      gg.translate(0.315, 0.09, -0.018);
      gg.rotateY(ga);
      gussetGeos.push(gg);
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(gussetGeos), MAT.castMid)));

    // 5. Anchor bolts, leveling screws, J1 seat bolt circle & alignment dowels (InstancedMesh)
    var hexBolts = [];
    var washers = [];
    var dowels = [];
    for (var bi = 0; bi < 8; bi++) {
      var ba = (bi / 8) * Math.PI * 2 + Math.PI / 8;
      var bx = Math.cos(ba) * 0.422;
      var bz = Math.sin(ba) * 0.422;
      washers.push({ x: bx, y: 0.093, z: bz, sx: 0.034, sy: 0.010, sz: 0.034 });
      hexBolts.push({ x: bx, y: 0.116, z: bz, sx: 0.022, sy: 0.036, sz: 0.022 });
    }
    // 16 J1 RV seat tapped bolt bosses on top flange
    pushBoltCircle(hexBolts, 0, 0.534, 0, 0.332, 16, 'y', 0.012, 0.014, 0);
    // 2 precision chrome locating dowel pins on J1 seat
    dowels.push({ x: 0.332, y: 0.540, z: 0, sx: 0.010, sy: 0.024, sz: 0.010 });
    dowels.push({ x: -0.332, y: 0.540, z: 0, sx: 0.010, sy: 0.024, sz: 0.010 });

    group.add(buildInstanced(GEO_UNIT_CYL12, MAT.steelMachined, washers));
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, hexBolts));
    group.add(buildInstanced(GEO_UNIT_CYL12, MAT.chrome, dowels));

    // 6. Side handling / forklift lug bosses & J1 mechanical hard-stop block
    group.add(makeBoxMesh(0.11, 0.065, 0.075, MAT.castAccent, 0, 0.47, 0.372));
    group.add(makeBoxMesh(0.11, 0.065, 0.075, MAT.castAccent, 0, 0.47, -0.372));
    group.add(makeCylMesh(0.024, 0.024, 0.04, 12, MAT.rubber, 0.375, 0.495, 0, 0, 0, Math.PI * 0.5));

    // 7. Rear Base Electrical Junction Box & Pneumatic Manifold (-X face, facing rcab)
    var jbox = new THREE.Group();
    jbox.position.set(-0.50, 0.255, 0.0);
    // Cast aluminum main junction enclosure spanning x_local [-0.64, -0.35] -> world [-0.38, -0.09]
    jbox.add(makeBoxMesh(0.24, 0.28, 0.34, MAT.castSlate, 0.02, 0, 0));
    jbox.add(makeBoxMesh(0.03, 0.25, 0.31, MAT.cabTrim, -0.105, 0, 0));
    // Multi-pin Harting connector bulkhead socket on rear (-X) face
    jbox.add(makeBoxMesh(0.036, 0.095, 0.135, MAT.clampAlu, -0.125, -0.01, -0.02));
    jbox.add(makeBoxMesh(0.014, 0.072, 0.112, MAT.castDark, -0.144, -0.01, -0.02));
    // Top dress-pack cable gland boss (where on-arm harness exits!)
    jbox.add(makeCylMesh(0.042, 0.046, 0.055, 14, MAT.brass, 0.0, 0.165, -0.11));
    jbox.add(makeCylMesh(0.032, 0.032, 0.03, 12, MAT.rubber, 0.0, 0.20, -0.11));
    // Pneumatic air bulkhead quick-fittings & brass grounding stud
    jbox.add(makeCylMesh(0.014, 0.014, 0.045, 10, MAT.brass, -0.132, 0.075, 0.085, 0, 0, Math.PI * 0.5));
    jbox.add(makeCylMesh(0.014, 0.014, 0.045, 10, MAT.brass, -0.132, 0.032, 0.085, 0, 0, Math.PI * 0.5));
    jbox.add(makeCylMesh(0.011, 0.011, 0.032, 10, MAT.copper, -0.13, -0.095, 0.11, 0, 0, Math.PI * 0.5));
    // Status nameplate trim strip (generic metallic placard, no branding)
    jbox.add(makeBoxMesh(0.008, 0.055, 0.11, MAT.steelMachined, 0.02, 0.06, 0.172));
    group.add(jbox);

    return group;
  }

  // ===========================================================================
  // 2. RV REDUCER BUILDER: Precision Cycloidal-Pinwheel RV Gear Unit (6 joints)
  // Built locally along +Z, then oriented to joint axis. Internal layers fan out onExplode(t)!
  // ===========================================================================
  function buildRvReducer(name, posVec, radius, thickness, axis, tiltZ, spreadScale) {
    var group = new THREE.Group();
    group.name = name;
    group.position.copy(posVec);

    var orientGrp = new THREE.Group();
    if (axis === 'y') {
      orientGrp.rotation.set(-Math.PI * 0.5, 0, 0); // local +Z -> world +Y
    } else if (axis === 'x') {
      if (tiltZ) {
        var tiltGrp = new THREE.Group();
        tiltGrp.rotation.z = tiltZ;
        orientGrp.rotation.y = Math.PI * 0.5; // local +Z -> tilted +X
        tiltGrp.add(orientGrp);
        group.add(tiltGrp);
      } else {
        orientGrp.rotation.y = Math.PI * 0.5;
        group.add(orientGrp);
      }
    } else {
      group.add(orientGrp);
    }
    if (axis !== 'x' || !tiltZ) {
      if (!orientGrp.parent) group.add(orientGrp);
    }

    var T = thickness;
    var R = radius;

    // Layer A (Rear / Fixed Outer Flange & Pinwheel Ring Case): moves -Z on explode
    var caseGrp = new THREE.Group();
    // Outer mounting flange ring
    var outerFlangeGeo = createRingExtrudeGeo(R, R * 0.79, T * 0.30, 28, T * 0.03);
    var outerFlange = enableShadows(new THREE.Mesh(outerFlangeGeo, MAT.steelDark));
    outerFlange.position.z = -T * 0.34;
    caseGrp.add(outerFlange);

    // Main pinwheel cylindrical housing drum
    var drumGeo = createRingExtrudeGeo(R * 0.90, R * 0.805, T * 0.56, 28, T * 0.025);
    var drum = enableShadows(new THREE.Mesh(drumGeo, MAT.steelAlloy));
    drum.position.z = 0;
    caseGrp.add(drum);

    // Circumferential pinwheel needle rollers (16 precision chrome pins around inner wall!)
    var pinCount = R > 0.14 ? 18 : 14;
    var pinItems = [];
    var pinR = R * 0.032;
    var pinOrbit = R * 0.785;
    for (var pi = 0; pi < pinCount; pi++) {
      var pa = (pi / pinCount) * Math.PI * 2;
      pinItems.push({
        x: Math.cos(pa) * pinOrbit,
        y: Math.sin(pa) * pinOrbit,
        z: 0,
        sx: pinR,
        sy: T * 0.50,
        sz: pinR,
        rx: Math.PI * 0.5
      });
    }
    caseGrp.add(buildInstanced(GEO_UNIT_CYL8, MAT.chrome, pinItems));

    // Outer flange radial mounting bolts
    var flangeBolts = [];
    var boltCount = R > 0.14 ? 12 : 8;
    pushBoltCircle(flangeBolts, 0, 0, -T * 0.495, R * 0.92, boltCount, 'z', R * 0.042, T * 0.08, 0);
    caseGrp.add(buildInstanced(GEO_HEX_BOLT, MAT.steelMachined, flangeBolts));
    orientGrp.add(caseGrp);

    // Layer B (Cycloidal Gear Disc #1, eccentric +X): moves slightly -Z on explode
    var discThick = T * 0.19;
    var lobes = R > 0.14 ? 12 : 10;
    var discGeo = createCycloidalDiscGeo(R, discThick, lobes);
    var disc1 = enableShadows(new THREE.Mesh(discGeo, MAT.steelMachined));
    disc1.position.set(R * 0.016, 0, -T * 0.12);
    orientGrp.add(disc1);

    // Layer C (Cycloidal Gear Disc #2, counter-phased 180 deg / lobes, eccentric -X): moves slightly +Z
    var disc2 = enableShadows(new THREE.Mesh(discGeo, MAT.copper));
    disc2.rotation.z = Math.PI / lobes;
    disc2.position.set(-R * 0.016, 0, T * 0.12);
    orientGrp.add(disc2);

    // Layer D (3 Eccentric Planetary Crankshafts & Brass Needle Bearings + Input Sun Spur)
    var crankGrp = new THREE.Group();
    var crankShafts = [];
    var crankGears = [];
    for (var ci = 0; ci < 3; ci++) {
      var ca = (ci / 3) * Math.PI * 2;
      var cx = Math.cos(ca) * R * 0.48;
      var cy = Math.sin(ca) * R * 0.48;
      crankShafts.push({
        x: cx, y: cy, z: 0,
        sx: R * 0.088, sy: T * 0.72, sz: R * 0.088,
        rx: Math.PI * 0.5
      });
      crankGears.push({
        x: cx, y: cy, z: -T * 0.24,
        sx: R * 0.145, sy: T * 0.14, sz: R * 0.145,
        rx: Math.PI * 0.5
      });
    }
    crankGrp.add(buildInstanced(GEO_UNIT_CYL12, MAT.brass, crankShafts));
    crankGrp.add(buildInstanced(GEO_UNIT_CYL12, MAT.steelDark, crankGears));
    // Central hollow input sun gear sleeve
    var sunGeo = createRingExtrudeGeo(R * 0.23, R * 0.145, T * 0.65, 16, T * 0.02);
    crankGrp.add(enableShadows(new THREE.Mesh(sunGeo, MAT.brass)));
    orientGrp.add(crankGrp);

    // Layer E (Front Cross-Roller Output Carrier Flange): moves +Z on explode
    var carrierGrp = new THREE.Group();
    var carrierRingGeo = createRingExtrudeGeo(R * 0.80, R * 0.24, T * 0.24, 28, T * 0.025);
    var carrierRing = enableShadows(new THREE.Mesh(carrierRingGeo, MAT.steelMachined));
    carrierRing.position.z = T * 0.36;
    carrierGrp.add(carrierRing);

    // Machined output pilot lip + seal groove
    var pilotGeo = createRingExtrudeGeo(R * 0.56, R * 0.24, T * 0.09, 24, T * 0.015);
    var pilot = enableShadows(new THREE.Mesh(pilotGeo, MAT.chrome));
    pilot.position.z = T * 0.49;
    carrierGrp.add(pilot);

    // Output carrier socket bolts
    var outBolts = [];
    pushBoltCircle(outBolts, 0, 0, T * 0.50, R * 0.66, boltCount, 'z', R * 0.042, T * 0.09, Math.PI / boltCount);
    carrierGrp.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, outBolts));
    orientGrp.add(carrierGrp);

    // Zero-allocation per-frame explode animation: fans internal cycloidal stack cleanly!
    var spread = T * (spreadScale !== undefined ? spreadScale : 1.05);
    var baseD1Z = -T * 0.12;
    var baseD2Z = T * 0.12;
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      caseGrp.position.z = -spread * 0.68 * u;
      disc1.position.z = baseD1Z - spread * 0.26 * u;
      disc2.position.z = baseD2Z + spread * 0.26 * u;
      crankGrp.position.z = 0;
      carrierGrp.position.z = spread * 0.82 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3. SERVO MOTOR BUILDER: Industrial AC Servo + Brake + Rear Encoder Cap (6x)
  // Built with mounting flange at local Z = 0, stator body extending toward +Z
  // ===========================================================================
  function buildServoMotor(name, posVec, radius, length, orientEuler) {
    var group = new THREE.Group();
    group.name = name;
    group.position.copy(posVec);
    if (orientEuler) group.rotation.copy(orientEuler);

    var R = radius;
    var L = length;

    // 1. Input spline/pinion shaft protruding into reducer (-Z side, revealed on explode!)
    group.add(makeCylMesh(R * 0.26, R * 0.26, L * 0.22, 14, MAT.chrome, 0, 0, -L * 0.10, Math.PI * 0.5, 0, 0));
    group.add(makeCylMesh(R * 0.36, R * 0.36, L * 0.08, 12, MAT.brass, 0, 0, -L * 0.17, Math.PI * 0.5, 0, 0));
    // Machined centering spigot ring
    group.add(makeCylMesh(R * 0.72, R * 0.72, L * 0.04, 20, MAT.steelMachined, 0, 0, -L * 0.015, Math.PI * 0.5, 0, 0));

    // 2. Square cast aluminum mounting flange at Z in [0, L*0.09]
    var flW = R * 2.18;
    var flShape = createRoundedRectShape(flW, flW, R * 0.26);
    var flGeo = new THREE.ExtrudeGeometry(flShape, {
      depth: L * 0.085,
      bevelEnabled: true,
      bevelThickness: L * 0.012,
      bevelSize: R * 0.03,
      bevelSegments: 1
    });
    group.add(enableShadows(new THREE.Mesh(flGeo, MAT.servoFlange)));

    // 4 flange corner mounting bolts
    var cornerOffset = flW * 0.39;
    var mBolts = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sy = -1; sy <= 1; sy += 2) {
        mBolts.push({
          x: sx * cornerOffset,
          y: sy * cornerOffset,
          z: L * 0.105,
          sx: R * 0.11,
          sy: L * 0.06,
          sz: R * 0.11,
          rx: Math.PI * 0.5
        });
      }
    }
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, mBolts));

    // 3. Electromagnetic holding brake bell section: Z in [L*0.09, L*0.24]
    group.add(makeCylMesh(R * 0.96, R * 0.98, L * 0.15, 22, MAT.castSlate, 0, 0, L * 0.165, Math.PI * 0.5, 0, 0));

    // 4. Cylindrical finned stator barrel: Z in [L*0.24, L*0.74]
    group.add(makeCylMesh(R * 0.92, R * 0.92, L * 0.50, 22, MAT.servoStator, 0, 0, L * 0.49, Math.PI * 0.5, 0, 0));
    // 16 radial longitudinal cooling fins via InstancedMesh
    var finItems = [];
    var finCount = 16;
    for (var fi = 0; fi < finCount; fi++) {
      var fa = (fi / finCount) * Math.PI * 2;
      finItems.push({
        x: Math.cos(fa) * R * 0.96,
        y: Math.sin(fa) * R * 0.96,
        z: L * 0.49,
        sx: R * 0.16,
        sy: R * 0.055,
        sz: L * 0.47,
        rz: fa
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.servoStator, finItems));

    // Center accent identification band around stator
    group.add(makeCylMesh(R * 1.03, R * 1.03, L * 0.055, 22, MAT.castAccent, 0, 0, L * 0.49, Math.PI * 0.5, 0, 0));

    // 5. Rear bearing end-bell & stepped absolute encoder cover cap: Z in [L*0.74, L*1.00]
    group.add(makeCylMesh(R * 0.95, R * 0.98, L * 0.07, 22, MAT.servoFlange, 0, 0, L * 0.775, Math.PI * 0.5, 0, 0));
    group.add(makeCylMesh(R * 0.84, R * 0.90, L * 0.17, 22, MAT.servoCap, 0, 0, L * 0.895, Math.PI * 0.5, 0, 0));
    // Rounded rear encoder dome cap
    group.add(makeCylMesh(R * 0.72, R * 0.84, L * 0.04, 20, MAT.castDark, 0, 0, L * 0.99, Math.PI * 0.5, 0, 0));
    // 4 encoder cap screws
    var capBolts = [];
    pushBoltCircle(capBolts, 0, 0, L * 1.01, R * 0.58, 4, 'z', R * 0.07, L * 0.025, Math.PI * 0.25);
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.chrome, capBolts));

    // 6. Dual industrial circular aviation connectors (Power + Encoder feedback) on side boss
    var connBoss = makeBoxMesh(R * 0.58, R * 0.52, L * 0.20, MAT.servoFlange, 0, R * 0.86, L * 0.82);
    group.add(connBoss);
    // Power connector (larger, silver knurled coupling nut)
    group.add(makeCylMesh(R * 0.19, R * 0.19, R * 0.34, 12, MAT.steelMachined, -R * 0.14, R * 1.18, L * 0.82));
    group.add(makeCylMesh(R * 0.15, R * 0.15, R * 0.12, 12, MAT.rubber, -R * 0.14, R * 1.38, L * 0.82));
    // Encoder connector (compact, brass collar)
    group.add(makeCylMesh(R * 0.14, R * 0.14, R * 0.30, 12, MAT.brass, R * 0.16, R * 1.16, L * 0.82));
    group.add(makeCylMesh(R * 0.11, R * 0.11, R * 0.10, 12, MAT.rubber, R * 0.16, R * 1.34, L * 0.82));

    return group;
  }

  // ===========================================================================
  // 4. TURRET: J1 Rotating Waist Column, Asymmetric Shoulder Yoke & Trunnion
  // ===========================================================================
  function buildTurret() {
    var group = new THREE.Group();
    group.name = 'Waist_Rotating_Turret';
    group.position.set(RX, -0.82, RZ);

    // Local coordinates relative to (RX = 0.26, y = -0.82, RZ = 0.10):
    // J2 axis is at (dx = +0.18, dy = +0.36, dz = 0.00)
    var j2x = J2_X - RX;  // +0.18
    var j2y = J2_Y + 0.82; // +0.36

    // 1. Lower circular turntable base plate sitting cleanly on J1 RV reducer: y in [0.00, 0.145]
    group.add(makeCylMesh(0.325, 0.338, 0.145, 28, MAT.castLight, 0, 0.0725, 0));
    group.add(makeCylMesh(0.346, 0.346, 0.026, 28, MAT.steelMachined, 0, 0.013, 0));
    // Underside bolt ring (visible when exploded!)
    var baseBolts = [];
    pushBoltCircle(baseBolts, 0, 0.028, 0, 0.312, 12, 'y', 0.012, 0.018, 0);
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, baseBolts));

    // 2. Sculpted rear counterweight & J1 gearbox housing (strictly behind lowerarm J2 hub: x <= -0.04)
    var rearShape = new THREE.Shape();
    rearShape.moveTo(-0.44, 0.08);
    rearShape.lineTo(-0.04, 0.08);
    rearShape.lineTo(-0.04, 0.44);
    rearShape.lineTo(-0.24, 0.46);
    rearShape.lineTo(-0.44, 0.30);
    rearShape.closePath();
    var rearGeo = new THREE.ExtrudeGeometry(rearShape, {
      depth: 0.30,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 2
    });
    rearGeo.translate(0, 0, -0.15);
    group.add(enableShadows(new THREE.Mesh(rearGeo, MAT.castLight)));

    // Rear machined inspection hatch & accent stripes on rear housing
    group.add(makeBoxMesh(0.024, 0.16, 0.21, MAT.castMid, -0.456, 0.21, 0));
    group.add(makeBoxMesh(0.18, 0.045, 0.34, MAT.castAccent, -0.22, 0.125, 0));

    // J1 vertical servo motor mounting boss on rear-left (-Z) deck
    group.add(makeCylMesh(0.118, 0.125, 0.06, 20, MAT.steelMachined, -0.24, 0.16, -0.18));
    // Support bracket connecting boss into rear housing
    group.add(makeBoxMesh(0.18, 0.12, 0.14, MAT.castMid, -0.22, 0.10, -0.14));

    // 3. Left (-Z) Passive Shoulder Cheek supporting lowerarm stub shaft: z in [-0.24, -0.14]
    var cheekShape = new THREE.Shape();
    cheekShape.moveTo(-0.18, 0.08);
    cheekShape.lineTo(0.32, 0.08);
    cheekShape.lineTo(0.38, 0.30);
    cheekShape.absarc(j2x, j2y, 0.20, 0.0, Math.PI, false);
    cheekShape.lineTo(-0.18, 0.28);
    cheekShape.closePath();

    var leftCheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
      depth: 0.084,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
      curveSegments: 16
    });
    leftCheekGeo.translate(0, 0, -0.232);
    group.add(enableShadows(new THREE.Mesh(leftCheekGeo, MAT.castLight)));

    // Left cheek machined bearing end-cap & grease fitting
    group.add(makeCylMesh(0.135, 0.145, 0.032, 22, MAT.steelMachined, j2x, j2y, -0.252, Math.PI * 0.5, 0, 0));
    group.add(makeCylMesh(0.055, 0.055, 0.022, 16, MAT.castAccent, j2x, j2y, -0.272, Math.PI * 0.5, 0, 0));
    var leftCapBolts = [];
    pushBoltCircle(leftCapBolts, j2x, j2y, -0.270, 0.105, 8, 'z', 0.010, 0.016, 0);
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, leftCapBolts));

    // 4. Right (+Z) Drive Shoulder Cheek with Real Through-Bore for J2 RV & Motor: z in [+0.18, +0.27]
    var rightCheekShape = new THREE.Shape();
    rightCheekShape.moveTo(-0.16, 0.08);
    rightCheekShape.lineTo(0.34, 0.08);
    rightCheekShape.lineTo(0.40, 0.32);
    rightCheekShape.absarc(j2x, j2y, 0.22, 0.0, Math.PI, false);
    rightCheekShape.lineTo(-0.16, 0.28);
    rightCheekShape.closePath();
    rightCheekShape.holes.push(createCircleHolePath(j2x, j2y, 0.115, 20));

    var rightCheekGeo = new THREE.ExtrudeGeometry(rightCheekShape, {
      depth: 0.078,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 16
    });
    rightCheekGeo.translate(0, 0, 0.186);
    group.add(enableShadows(new THREE.Mesh(rightCheekGeo, MAT.castLight)));

    // Precision machined J2 motor/RV adapter collar on +Z cheek
    var j2CollarGeo = createRingExtrudeGeo(0.218, 0.118, 0.024, 24, 0.003);
    var j2Collar = enableShadows(new THREE.Mesh(j2CollarGeo, MAT.steelMachined));
    j2Collar.position.set(j2x, j2y, 0.260);
    group.add(j2Collar);

    // Inner counterbore rim facing J2 RV reducer
    var j2InnerRingGeo = createRingExtrudeGeo(0.215, 0.155, 0.018, 24, 0.002);
    var j2InnerRing = enableShadows(new THREE.Mesh(j2InnerRingGeo, MAT.steelAlloy));
    j2InnerRing.position.set(j2x, j2y, 0.182);
    group.add(j2InnerRing);

    // 5. Rear +Z Trunnion Pivot Pin & Boss supporting the Counterbalance Cylinder (balancer)
    var trunX = BAL_A_X - RX;   // -0.40
    var trunY = BAL_A_Y + 0.82; // +0.16
    group.add(makeCylMesh(0.068, 0.078, 0.10, 18, MAT.castMid, trunX, trunY, 0.185, Math.PI * 0.5, 0, 0));
    group.add(makeCylMesh(0.036, 0.036, 0.17, 16, MAT.chrome, trunX, trunY, 0.275, Math.PI * 0.5, 0, 0));
    group.add(makeCylMesh(0.048, 0.048, 0.018, 16, MAT.brass, trunX, trunY, 0.358, Math.PI * 0.5, 0, 0));

    // Mechanical J2 hard-stop bumper pad on front lower deck
    group.add(makeBoxMesh(0.09, 0.055, 0.12, MAT.castDark, 0.28, 0.155, -0.02));
    group.add(makeBoxMesh(0.04, 0.035, 0.08, MAT.rubber, 0.28, 0.195, -0.02));

    return group;
  }

  // ===========================================================================
  // 5. BALANCER: Hydropneumatic Counterbalance Cylinder (Rod extends onExplode!)
  // ===========================================================================
  function buildBalancer() {
    var group = new THREE.Group();
    group.name = 'Hydropneumatic_Balancer_Cylinder';
    group.position.set(BAL_A_X, BAL_A_Y, BAL_Z);

    var dx = BAL_B_X - BAL_A_X;
    var dy = BAL_B_Y - BAL_A_Y;
    var totalLen = Math.sqrt(dx * dx + dy * dy); // ~0.861
    var angleZ = Math.atan2(dy, dx); // +X local axis points from A to B

    var alignGrp = new THREE.Group();
    alignGrp.rotation.z = angleZ;
    group.add(alignGrp);

    // --- Cylinder Barrel Sub-Assembly (rear 58% of span) ---
    var barrelGrp = new THREE.Group();
    var barrelLen = totalLen * 0.54;
    var rearClevisLen = 0.085;
    var barrelStart = rearClevisLen;
    var barrelMid = barrelStart + barrelLen * 0.5;
    var barrelEnd = barrelStart + barrelLen;

    // Rear clevis eye housing pivoting on turret trunnion pin at x = 0
    var eyeGeo = createRingExtrudeGeo(0.068, 0.038, 0.092, 20, 0.004);
    barrelGrp.add(enableShadows(new THREE.Mesh(eyeGeo, MAT.castSlate)));
    barrelGrp.add(makeBoxMesh(0.055, 0.095, 0.082, MAT.castSlate, 0.058, 0, 0));

    // Rear square bolted cylinder end-head
    var headW = 0.168;
    var headGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(headW, headW, 0.024), {
      depth: 0.058,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 1
    });
    headGeo.rotateY(Math.PI * 0.5);
    var rearHead = enableShadows(new THREE.Mesh(headGeo, MAT.steelAlloy));
    rearHead.position.x = barrelStart - 0.01;
    barrelGrp.add(rearHead);

    // Honed cylinder pressure barrel (accent blue-slate technical finish)
    barrelGrp.add(makeCylMesh(0.072, 0.072, barrelLen, 24, MAT.castAccent, barrelMid, 0, 0, 0, 0, Math.PI * 0.5));
    // Machined center stiffening band
    barrelGrp.add(makeCylMesh(0.076, 0.076, 0.05, 24, MAT.steelMachined, barrelMid, 0, 0, 0, 0, Math.PI * 0.5));

    // Front square bolted cylinder rod-head
    var frontHead = enableShadows(new THREE.Mesh(headGeo, MAT.steelAlloy));
    frontHead.position.x = barrelEnd - 0.032;
    barrelGrp.add(frontHead);

    // Front bronze rod-wiper seal gland collar
    barrelGrp.add(makeCylMesh(0.046, 0.052, 0.048, 18, MAT.brass, barrelEnd + 0.044, 0, 0, 0, 0, Math.PI * 0.5));
    barrelGrp.add(makeCylMesh(0.036, 0.036, 0.018, 16, MAT.rubber, barrelEnd + 0.072, 0, 0, 0, 0, Math.PI * 0.5));

    // 4 external high-tensile steel tie-rods with hex nuts (InstancedMesh)
    var tieRods = [];
    var tieNuts = [];
    var tieOff = 0.068;
    for (var sy = -1; sy <= 1; sy += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        tieRods.push({
          x: barrelMid + 0.005, y: sy * tieOff, z: sz * tieOff,
          sx: 0.0085, sy: barrelLen + 0.095, sz: 0.0085,
          rz: Math.PI * 0.5
        });
        tieNuts.push({
          x: barrelStart - 0.025, y: sy * tieOff, z: sz * tieOff,
          sx: 0.015, sy: 0.018, sz: 0.015,
          rz: Math.PI * 0.5
        });
        tieNuts.push({
          x: barrelEnd + 0.040, y: sy * tieOff, z: sz * tieOff,
          sx: 0.015, sy: 0.018, sz: 0.015,
          rz: Math.PI * 0.5
        });
      }
    }
    barrelGrp.add(buildInstanced(GEO_UNIT_CYL8, MAT.steelDark, tieRods));
    barrelGrp.add(buildInstanced(GEO_HEX_BOLT, MAT.chrome, tieNuts));

    // Nitrogen gas charging valve & mini pressure gauge on rear head (+Z visible side)
    barrelGrp.add(makeCylMesh(0.014, 0.014, 0.042, 12, MAT.brass, barrelStart + 0.02, 0.055, 0.088, Math.PI * 0.5, 0, 0));
    barrelGrp.add(makeCylMesh(0.028, 0.028, 0.018, 16, MAT.steelMachined, barrelStart + 0.02, 0.055, 0.112, Math.PI * 0.5, 0, 0));
    barrelGrp.add(makeCylMesh(0.022, 0.022, 0.004, 16, MAT.screenUi, barrelStart + 0.02, 0.055, 0.121, Math.PI * 0.5, 0, 0));
    barrelGrp.add(makeBoxMesh(0.018, 0.003, 0.003, MAT.safetyRed, barrelStart + 0.025, 0.059, 0.124));
    alignGrp.add(barrelGrp);

    // --- Piston Rod & Front Clevis Sub-Assembly (extends cleanly along +X on explode!) ---
    var rodGrp = new THREE.Group();
    // Internal piston head (inside cylinder when assembled, visible partially when rod slides out)
    var rodSpan = totalLen - barrelEnd + 0.14;
    var rodCenter = barrelEnd - 0.14 + rodSpan * 0.5 - 0.03;
    rodGrp.add(makeCylMesh(0.025, 0.025, rodSpan - 0.06, 18, MAT.chrome, rodCenter, 0, 0, 0, 0, Math.PI * 0.5));
    // Threaded locknut collar behind front clevis
    rodGrp.add(makeCylMesh(0.038, 0.038, 0.024, 6, MAT.steelDark, totalLen - 0.085, 0, 0, 0, 0, Math.PI * 0.5));
    // Front forged clevis eye pivoting on lowerarm crank lug at x = totalLen
    var frontEyeGeo = createRingExtrudeGeo(0.056, 0.028, 0.072, 18, 0.004);
    var frontEye = enableShadows(new THREE.Mesh(frontEyeGeo, MAT.castSlate));
    frontEye.position.x = totalLen;
    rodGrp.add(frontEye);
    rodGrp.add(makeBoxMesh(0.048, 0.068, 0.064, MAT.castSlate, totalLen - 0.054, 0, 0));
    alignGrp.add(rodGrp);

    // Smooth hydraulic stroke extension during explode
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      barrelGrp.position.x = -0.05 * u;
      rodGrp.position.x = 0.16 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. LOWERARM: Cast Ribbed Box-Girder Lower Arm (J2 -> J3) with Pocket Webs
  // ===========================================================================
  function buildLowerArm() {
    var group = new THREE.Group();
    group.name = 'Lower_Arm_Girder';
    group.position.set(J2_X, J2_Y, RZ);

    var armGrp = new THREE.Group();
    armGrp.rotation.z = L2_ANG; // Local +Y points directly from J2 (0,0) to J3 (0, L2_LEN)
    group.add(armGrp);

    // 1. Central structural web plate spanning full J2->J3 contour: z in [-0.055, +0.015]
    var webShape = createTaperedLinkShape(L2_LEN, 0.185, 0.165, 16);
    var webGeo = new THREE.ExtrudeGeometry(webShape, {
      depth: 0.064,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 1,
      curveSegments: 8
    });
    webGeo.translate(0, 0, -0.052);
    armGrp.add(enableShadows(new THREE.Mesh(webGeo, MAT.castMid)));

    // 2. Sculpted outer perimeter I-beam flange rails on BOTH +Z and -Z faces (creating deep CNC pockets!)
    var railShape = createTaperedLinkShape(L2_LEN, 0.192, 0.170, 16);
    // Carve 2 real weight-reduction recessed window pockets along the shaft
    var pocket1 = new THREE.Path();
    pocket1.moveTo(-0.105, 0.28);
    pocket1.lineTo(-0.095, 0.68);
    pocket1.lineTo(0.095, 0.68);
    pocket1.lineTo(0.105, 0.28);
    pocket1.closePath();
    railShape.holes.push(pocket1);

    var pocket2 = new THREE.Path();
    pocket2.moveTo(-0.092, 0.78);
    pocket2.lineTo(-0.084, 1.11);
    pocket2.lineTo(0.084, 1.11);
    pocket2.lineTo(0.092, 0.78);
    pocket2.closePath();
    railShape.holes.push(pocket2);

    var frontRailGeo = new THREE.ExtrudeGeometry(railShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 8
    });
    frontRailGeo.translate(0, 0, 0.014);
    armGrp.add(enableShadows(new THREE.Mesh(frontRailGeo, MAT.castLight)));

    var backRailGeo = new THREE.ExtrudeGeometry(railShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 8
    });
    backRailGeo.translate(0, 0, -0.102);
    armGrp.add(enableShadows(new THREE.Mesh(backRailGeo, MAT.castLight)));

    // Diagonal cast X-truss stiffening ribs inside the upper & lower side pockets
    var ribGeos = [];
    var ribSpecs = [
      { y: 0.48, len: 0.41, rot: 0.44 },
      { y: 0.48, len: 0.41, rot: -0.44 },
      { y: 0.945, len: 0.34, rot: 0.47 },
      { y: 0.945, len: 0.34, rot: -0.47 }
    ];
    for (var ri = 0; ri < ribSpecs.length; ri++) {
      var rs = ribSpecs[ri];
      var rgF = new THREE.BoxGeometry(0.022, rs.len, 0.028);
      rgF.rotateZ(rs.rot);
      rgF.translate(0, rs.y, 0.028);
      ribGeos.push(rgF);

      var rgB = new THREE.BoxGeometry(0.022, rs.len, 0.028);
      rgB.rotateZ(rs.rot);
      rgB.translate(0, rs.y, -0.068);
      ribGeos.push(rgB);
    }
    armGrp.add(enableShadows(new THREE.Mesh(mergeGeometries(ribGeos), MAT.castSlate)));

    // 3. J2 Lower Circular Hub Boss: z in [-0.130, +0.070]
    armGrp.add(makeCylMesh(0.195, 0.195, 0.20, 26, MAT.castLight, 0, 0, -0.030, Math.PI * 0.5, 0, 0));
    // Machined mating face on +Z for J2 RV output carrier
    var j2FaceGeo = createRingExtrudeGeo(0.185, 0.065, 0.016, 24, 0.002);
    var j2Face = enableShadows(new THREE.Mesh(j2FaceGeo, MAT.steelMachined));
    j2Face.position.set(0, 0, 0.064);
    armGrp.add(j2Face);
    // Passive steel stub axle extending into turret -Z cheek
    armGrp.add(makeCylMesh(0.088, 0.088, 0.085, 20, MAT.steelAlloy, 0, 0, -0.162, Math.PI * 0.5, 0, 0));

    // 4. J3 Upper Circular Elbow Hub Boss: z in [-0.120, +0.080]
    armGrp.add(makeCylMesh(0.168, 0.168, 0.20, 24, MAT.castLight, 0, L2_LEN, -0.020, Math.PI * 0.5, 0, 0));
    var j3FaceGeo = createRingExtrudeGeo(0.162, 0.055, 0.016, 22, 0.002);
    var j3Face = enableShadows(new THREE.Mesh(j3FaceGeo, MAT.steelMachined));
    j3Face.position.set(0, L2_LEN, 0.074);
    armGrp.add(j3Face);
    // Passive J3 stub axle engaging upperarm -Z cheek
    armGrp.add(makeCylMesh(0.074, 0.074, 0.072, 18, MAT.steelAlloy, 0, L2_LEN, -0.150, Math.PI * 0.5, 0, 0));

    // 5. Forged Side Crank Lug on +Z face anchoring the Balancer Piston Rod Clevis
    armGrp.add(makeBoxMesh(0.115, 0.125, 0.155, MAT.castMid, BAL_LUG_LX, BAL_LUG_LY, 0.135));
    armGrp.add(makeCylMesh(0.052, 0.056, 0.055, 16, MAT.castMid, BAL_LUG_LX, BAL_LUG_LY, 0.215, Math.PI * 0.5, 0, 0));
    // Hardened chrome clevis pin + retaining cap protruding to z_local = +0.27 (BAL_Z)
    armGrp.add(makeCylMesh(0.026, 0.026, 0.145, 16, MAT.chrome, BAL_LUG_LX, BAL_LUG_LY, 0.268, Math.PI * 0.5, 0, 0));
    armGrp.add(makeCylMesh(0.038, 0.038, 0.016, 14, MAT.brass, BAL_LUG_LX, BAL_LUG_LY, 0.335, Math.PI * 0.5, 0, 0));

    // 6. Accent strip & dress-pack clamp bosses on -Z / rear flank + bolts
    armGrp.add(makeBoxMesh(0.032, 0.84, 0.13, MAT.castAccent, 0.168, 0.68, -0.02));
    armGrp.add(makeBoxMesh(0.055, 0.055, 0.08, MAT.castDark, -0.13, 0.36, -0.135));
    armGrp.add(makeBoxMesh(0.055, 0.055, 0.08, MAT.castDark, -0.11, 0.94, -0.135));

    var armBolts = [];
    pushBoltCircle(armBolts, 0, 0, 0.073, 0.142, 10, 'z', 0.010, 0.012, 0);
    pushBoltCircle(armBolts, 0, L2_LEN, 0.082, 0.126, 10, 'z', 0.009, 0.012, 0);
    armGrp.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, armBolts));

    return group;
  }

  // ===========================================================================
  // 7. UPPERARM: Elbow Clevis Yoke, Shoulder Gearbox Housing & Tapered Forearm
  // ===========================================================================
  function buildUpperArm() {
    var group = new THREE.Group();
    group.name = 'Upper_Arm_Forearm';
    group.position.set(J3_X, J3_Y, RZ);

    // Local coordinates relative to J3 (0.10, 0.86, 0.10):
    // J4 horizontal centerline sits at y_local = J4_Y - J3_Y = +0.28, z_local = 0
    var j4y = J4_Y - J3_Y; // +0.28

    // 1. Left (-Z) Elbow Yoke Cheek: z in [-0.205, -0.125]
    var yokeShape = new THREE.Shape();
    yokeShape.moveTo(-0.24, 0.22);
    yokeShape.lineTo(0.24, 0.22);
    yokeShape.lineTo(0.18, 0.0);
    yokeShape.absarc(0, 0, 0.172, 0.0, -Math.PI, true);
    yokeShape.lineTo(-0.24, 0.12);
    yokeShape.closePath();

    var leftYokeGeo = new THREE.ExtrudeGeometry(yokeShape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 14
    });
    leftYokeGeo.translate(0, 0, -0.199);
    group.add(enableShadows(new THREE.Mesh(leftYokeGeo, MAT.castLight)));
    // Left elbow bearing cover cap
    group.add(makeCylMesh(0.112, 0.120, 0.028, 20, MAT.steelMachined, 0, 0, -0.215, Math.PI * 0.5, 0, 0));
    group.add(makeCylMesh(0.048, 0.048, 0.018, 14, MAT.castAccent, 0, 0, -0.232, Math.PI * 0.5, 0, 0));

    // 2. Right (+Z) Elbow Drive Cheek with Real Through-Bore for J3 RV & Motor: z in [+0.175, +0.255]
    var rightYokeShape = new THREE.Shape();
    rightYokeShape.moveTo(-0.24, 0.24);
    rightYokeShape.lineTo(0.24, 0.24);
    rightYokeShape.lineTo(0.195, 0.0);
    rightYokeShape.absarc(0, 0, 0.192, 0.0, -Math.PI, true);
    rightYokeShape.lineTo(-0.24, 0.12);
    rightYokeShape.closePath();
    rightYokeShape.holes.push(createCircleHolePath(0, 0, 0.098, 18));

    var rightYokeGeo = new THREE.ExtrudeGeometry(rightYokeShape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 14
    });
    rightYokeGeo.translate(0, 0, 0.181);
    group.add(enableShadows(new THREE.Mesh(rightYokeGeo, MAT.castLight)));

    // J3 motor/RV machined mounting collar on +Z cheek
    var j3CollarGeo = createRingExtrudeGeo(0.188, 0.100, 0.022, 24, 0.003);
    var j3Collar = enableShadows(new THREE.Mesh(j3CollarGeo, MAT.steelMachined));
    j3Collar.position.set(0, 0, 0.246);
    group.add(j3Collar);

    // 3. Rear Shoulder Gearbox Housing (strictly behind lowerarm hub: x in [-0.42, -0.19])
    var rearBoxGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.22, 0.42, 0.032), {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.010,
      bevelSegments: 2
    });
    rearBoxGeo.translate(-0.305, 0.275, -0.18);
    group.add(enableShadows(new THREE.Mesh(rearBoxGeo, MAT.castLight)));

    // Precision machined rear 3-motor mounting plate at x_local = -0.422 (world x = -0.322)
    var rearPlateGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.36, 0.40, 0.03), {
      depth: 0.020,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 1
    });
    rearPlateGeo.rotateY(Math.PI * 0.5);
    rearPlateGeo.translate(-0.424, 0.275, 0);
    group.add(enableShadows(new THREE.Mesh(rearPlateGeo, MAT.steelMachined)));

    // 4. Upper Crown Bridge strictly above lowerarm J3 hub (y in [+0.185, +0.49], x in [-0.20, +0.26])
    var crownGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.46, 0.29, 0.032), {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.010,
      bevelSegments: 2
    });
    crownGeo.translate(0.03, 0.34, -0.18);
    group.add(enableShadows(new THREE.Mesh(crownGeo, MAT.castLight)));

    // Side service inspection covers & technical accent bands on shoulder box
    group.add(makeBoxMesh(0.36, 0.14, 0.018, MAT.castMid, -0.06, 0.34, 0.194));
    group.add(makeBoxMesh(0.36, 0.14, 0.018, MAT.castMid, -0.06, 0.34, -0.194));
    group.add(makeBoxMesh(0.32, 0.042, 0.024, MAT.castAccent, -0.06, 0.34, 0.198));
    group.add(makeBoxMesh(0.32, 0.042, 0.024, MAT.castAccent, -0.06, 0.34, -0.198));

    // Top dress-pack saddle bracket & lifting eye
    group.add(makeBoxMesh(0.14, 0.055, 0.13, MAT.castSlate, -0.12, 0.505, -0.02));
    var eyeTorus = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.010, 8, 16), MAT.steelDark));
    eyeTorus.position.set(0.14, 0.515, 0);
    group.add(eyeTorus);

    // 5. Tapered Tubular Forearm Barrel extending forward along +X: x_local in [+0.20, +0.94] (world [+0.30, +1.04])
    // Cast transition neck collar: x in [+0.20, +0.30]
    group.add(makeCylMesh(0.165, 0.178, 0.11, 24, MAT.castMid, 0.25, j4y, 0, 0, 0, Math.PI * 0.5));
    // Main tapered cylindrical cast forearm barrel: x in [+0.30, +0.89]
    group.add(makeCylMesh(0.124, 0.164, 0.59, 26, MAT.castLight, 0.595, j4y, 0, 0, 0, Math.PI * 0.5));
    // Accent ring around mid-forearm
    group.add(makeCylMesh(0.145, 0.150, 0.055, 26, MAT.castAccent, 0.56, j4y, 0, 0, 0, Math.PI * 0.5));

    // 4 longitudinal cast stiffening ribs along the tapered forearm (merged)
    var fRibs = [];
    for (var fr = 0; fr < 4; fr++) {
      var fra = (fr / 4) * Math.PI * 2 + Math.PI * 0.25;
      var rg = new THREE.BoxGeometry(0.54, 0.024, 0.030);
      rg.translate(0.59, 0.140, 0);
      rg.rotateX(fra);
      rg.translate(0, j4y, 0);
      fRibs.push(rg);
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(fRibs), MAT.castMid)));

    // Top forearm dress-pack guide saddle clamp
    group.add(makeBoxMesh(0.095, 0.055, 0.11, MAT.castSlate, 0.40, j4y + 0.175, 0));

    // 6. Front Machined J4 RV Mounting Flange at x_local = +0.94 (world x = +1.04)
    var j4FlangeGeo = createRingExtrudeGeo(0.130, 0.058, 0.052, 24, 0.004);
    j4FlangeGeo.rotateY(Math.PI * 0.5);
    var j4Flange = enableShadows(new THREE.Mesh(j4FlangeGeo, MAT.steelMachined));
    j4Flange.position.set(0.914, j4y, 0);
    group.add(j4Flange);

    // Internal bevel/coaxial drive shaft stub visible inside the bore when J4 RV explodes!
    group.add(makeCylMesh(0.036, 0.036, 0.18, 14, MAT.brass, 0.85, j4y, 0, 0, 0, Math.PI * 0.5));

    var upperBolts = [];
    pushBoltCircle(upperBolts, 0, 0, -0.230, 0.088, 6, 'z', 0.008, 0.012, 0);
    pushBoltCircle(upperBolts, 0.942, j4y, 0, 0.104, 10, 'x', 0.008, 0.012, 0);
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, upperBolts));

    return group;
  }

  // ===========================================================================
  // 8. WRIST (3-Axis Articulated Wrist: Axis 4 Fork + Axis 5 Pitch + Axis 6 Spindle)
  // ===========================================================================
  function buildWristJ4() {
    var group = new THREE.Group();
    group.name = 'Wrist_Axis4_Roll_Fork';
    // Positioned at world x = 1.116, y = J4_Y, z = RZ (J5 pivot sits at x_local = +0.284)
    group.position.set(1.116, J4_Y, RZ);
    var j5x = J5_X - 1.116; // +0.284

    // Rear J4 flanged roll collar mating to J4 RV output carrier
    var rearRingGeo = createRingExtrudeGeo(0.122, 0.048, 0.038, 24, 0.004);
    rearRingGeo.rotateY(Math.PI * 0.5);
    var rearRing = enableShadows(new THREE.Mesh(rearRingGeo, MAT.steelMachined));
    rearRing.position.x = 0.019;
    group.add(rearRing);

    // Cylindrical sculpted J4 roll neck: x_local in [0.038, 0.145]
    group.add(makeCylMesh(0.112, 0.118, 0.112, 24, MAT.castLight, 0.092, 0, 0, 0, 0, Math.PI * 0.5));
    group.add(makeCylMesh(0.116, 0.116, 0.022, 24, MAT.castAccent, 0.092, 0, 0, 0, 0, Math.PI * 0.5));

    // Twin asymmetric J5 fork cheeks spanning x_local in [0.125, j5x + 0.088]
    var earShape = new THREE.Shape();
    earShape.moveTo(0.115, -0.096);
    earShape.lineTo(j5x, -0.088);
    earShape.absarc(j5x, 0, 0.088, -Math.PI * 0.5, Math.PI * 0.5, false);
    earShape.lineTo(0.115, 0.096);
    earShape.closePath();

    // Left (-Z) fork cheek: z in [-0.118, -0.052]
    var leftEarGeo = new THREE.ExtrudeGeometry(earShape, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
      curveSegments: 14
    });
    leftEarGeo.translate(0, 0, -0.113);
    group.add(enableShadows(new THREE.Mesh(leftEarGeo, MAT.castLight)));
    // Left J5 bearing end-cap
    group.add(makeCylMesh(0.062, 0.068, 0.020, 18, MAT.steelMachined, j5x, 0, -0.124, Math.PI * 0.5, 0, 0));

    // Right (+Z) fork drive cheek with bore for J5 RV reducer: z in [+0.098, +0.138]
    var rightEarShape = earShape.clone();
    rightEarShape.holes.push(createCircleHolePath(j5x, 0, 0.048, 16));
    var rightEarGeo = new THREE.ExtrudeGeometry(rightEarShape, {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 1,
      curveSegments: 14
    });
    rightEarGeo.translate(0, 0, 0.101);
    group.add(enableShadows(new THREE.Mesh(rightEarGeo, MAT.castLight)));

    // Machined drive cap on +Z fork ear
    var rCapGeo = createRingExtrudeGeo(0.084, 0.046, 0.016, 20, 0.002);
    var rCap = enableShadows(new THREE.Mesh(rCapGeo, MAT.steelMachined));
    rCap.position.set(j5x, 0, 0.142);
    group.add(rCap);

    // Fork bolts
    var fBolts = [];
    pushBoltCircle(fBolts, j5x, 0, -0.135, 0.048, 6, 'z', 0.006, 0.010, 0);
    pushBoltCircle(fBolts, j5x, 0, 0.150, 0.066, 8, 'z', 0.006, 0.010, 0);
    group.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, fBolts));

    return group;
  }

  function buildWristJ5() {
    var group = new THREE.Group();
    group.name = 'Wrist_Axis5_Pitch_Housing';
    group.position.set(J5_X, J5_Y, RZ);

    var pitchGrp = new THREE.Group();
    pitchGrp.rotation.z = W_ANG; // Pitched -25 deg
    group.add(pitchGrp);

    // Central transverse J5 trunnion cylinder cleanly between J4 fork (-0.052) and J5 RV (+0.048)
    pitchGrp.add(makeCylMesh(0.084, 0.084, 0.090, 22, MAT.castMid, 0, 0, -0.002, Math.PI * 0.5, 0, 0));
    // Passive -Z stub shaft engaging J4 left cheek
    pitchGrp.add(makeCylMesh(0.042, 0.042, 0.042, 16, MAT.steelAlloy, 0, 0, -0.066, Math.PI * 0.5, 0, 0));
    // Machined +Z mating ring for J5 RV output carrier
    var j5MateGeo = createRingExtrudeGeo(0.078, 0.032, 0.010, 20, 0.0015);
    var j5Mate = enableShadows(new THREE.Mesh(j5MateGeo, MAT.steelMachined));
    j5Mate.position.z = 0.042;
    pitchGrp.add(j5Mate);

    // Sculpted forward bevel gearbox barrel along tilted +X: s in [0.02, 0.190]
    pitchGrp.add(makeCylMesh(0.076, 0.082, 0.145, 22, MAT.castLight, 0.095, 0, 0, 0, 0, Math.PI * 0.5));
    // Machined front J6 RV mounting face collar at s = 0.168..0.190
    var j6FaceGeo = createRingExtrudeGeo(0.079, 0.036, 0.024, 22, 0.0025);
    j6FaceGeo.rotateY(Math.PI * 0.5);
    var j6Face = enableShadows(new THREE.Mesh(j6FaceGeo, MAT.steelMachined));
    j6Face.position.x = 0.178;
    pitchGrp.add(j6Face);
    // Internal brass bevel drive shaft stub revealed on explode
    pitchGrp.add(makeCylMesh(0.024, 0.024, 0.075, 12, MAT.brass, 0.175, 0, 0, 0, 0, Math.PI * 0.5));

    // Side machined bevel-gear service cap
    pitchGrp.add(makeBoxMesh(0.075, 0.036, 0.098, MAT.castAccent, 0.092, 0.068, 0));

    return group;
  }

  function buildWristJ6() {
    var group = new THREE.Group();
    group.name = 'Wrist_Axis6_Output_Spindle';
    var sStart = 0.242;
    group.position.set(J5_X + sStart * W_COS, J5_Y + sStart * W_SIN, RZ);

    var spinGrp = new THREE.Group();
    spinGrp.rotation.z = W_ANG;
    group.add(spinGrp);

    // Outer stepped J6 roll housing sleeve: local x in [0, 0.078]
    spinGrp.add(makeCylMesh(0.074, 0.078, 0.056, 24, MAT.castSlate, 0.028, 0, 0, 0, 0, Math.PI * 0.5));
    // Rubber rotary lip seal ring
    spinGrp.add(makeCylMesh(0.076, 0.076, 0.012, 24, MAT.rubber, 0.058, 0, 0, 0, 0, Math.PI * 0.5));
    // Precision stainless output spindle nose collar: local x in [0.060, 0.078]
    var noseGeo = createRingExtrudeGeo(0.069, 0.028, 0.022, 24, 0.0025);
    noseGeo.rotateY(Math.PI * 0.5);
    var nose = enableShadows(new THREE.Mesh(noseGeo, MAT.steelMachined));
    nose.position.x = 0.069;
    spinGrp.add(nose);

    // Rear input spline sleeve visible when exploded away from J6 RV
    spinGrp.add(makeCylMesh(0.030, 0.030, 0.035, 14, MAT.chrome, -0.014, 0, 0, 0, 0, Math.PI * 0.5));

    var sBolts = [];
    pushBoltCircle(sBolts, 0.080, 0, 0, 0.052, 6, 'x', 0.0055, 0.008, 0);
    spinGrp.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, sBolts));

    return group;
  }

  // ===========================================================================
  // 9. FLANGE: ISO 9409-1 Standard End-Effector Mounting Flange
  // ===========================================================================
  function buildFlange() {
    var group = new THREE.Group();
    group.name = 'ISO_Tool_Mounting_Flange';
    var sStart = 0.324;
    group.position.set(J5_X + sStart * W_COS, J5_Y + sStart * W_SIN, RZ);

    var flGrp = new THREE.Group();
    flGrp.rotation.z = W_ANG;
    group.add(flGrp);

    // Rear mating spigot & O-ring groove: x in [-0.012, 0.008]
    flGrp.add(makeCylMesh(0.054, 0.054, 0.020, 24, MAT.steelAlloy, -0.002, 0, 0, 0, 0, Math.PI * 0.5));
    flGrp.add(makeCylMesh(0.058, 0.058, 0.007, 24, MAT.rubber, 0.005, 0, 0, 0, 0, Math.PI * 0.5));

    // Main hardened stainless ISO circular flange disc: x in [0.008, 0.044]
    var discGeo = createRingExtrudeGeo(0.088, 0.024, 0.036, 32, 0.004);
    discGeo.rotateY(Math.PI * 0.5);
    var disc = enableShadows(new THREE.Mesh(discGeo, MAT.steelMachined));
    disc.position.x = 0.026;
    flGrp.add(disc);

    // Knurled/accent perimeter identification ring
    flGrp.add(makeCylMesh(0.089, 0.089, 0.010, 32, MAT.castAccent, 0.020, 0, 0, 0, 0, Math.PI * 0.5));

    // Raised precision centering pilot boss on tool face: x in [0.044, 0.056]
    var bossGeo = createRingExtrudeGeo(0.044, 0.024, 0.012, 24, 0.002);
    bossGeo.rotateY(Math.PI * 0.5);
    var boss = enableShadows(new THREE.Mesh(bossGeo, MAT.chrome));
    boss.position.x = 0.050;
    flGrp.add(boss);

    // 6-bolt ISO mounting pattern (6 recessed dark tapped bores + 6 socket bolts)
    var isoHoles = [];
    var isoBolts = [];
    var boltCircleR = 0.065;
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      var py = Math.cos(a) * boltCircleR;
      var pz = Math.sin(a) * boltCircleR;
      isoHoles.push({ x: 0.045, y: py, z: pz, sx: 0.009, sy: 0.005, sz: 0.009, rz: Math.PI * 0.5 });
      isoBolts.push({ x: 0.051, y: py, z: pz, sx: 0.0065, sy: 0.014, sz: 0.0065, rz: Math.PI * 0.5 });
    }
    flGrp.add(buildInstanced(GEO_UNIT_CYL12, MAT.castDark, isoHoles));
    flGrp.add(buildInstanced(GEO_HEX_BOLT, MAT.steelDark, isoBolts));

    // Precision 12-o'clock hardened alignment dowel pin & orientation notch
    flGrp.add(makeCylMesh(0.0065, 0.0065, 0.022, 12, MAT.chrome, 0.053, boltCircleR, 0, 0, 0, Math.PI * 0.5));
    flGrp.add(makeBoxMesh(0.014, 0.012, 0.014, MAT.safetyYellow, 0.036, 0.086, 0));

    return group;
  }

  // ===========================================================================
  // 10A. HARNESS PART 1: On-Arm Corrugated Dress Pack & Dual Pneumatic Hoses
  // ===========================================================================
  function buildArmHarness() {
    var group = new THREE.Group();
    group.name = 'Robot_Arm_Dress_Pack_Harness';

    // Smooth non-intersecting 3D spline along -Z flank of base/turret/lowerarm & over upperarm
    var pts = [
      new THREE.Vector3(-0.24, -1.16, -0.01),
      new THREE.Vector3(-0.25, -0.84, -0.22),
      new THREE.Vector3( 0.06, -0.44, -0.25),
      new THREE.Vector3( 0.16,  0.16, -0.18),
      new THREE.Vector3(-0.07,  0.84, -0.23),
      new THREE.Vector3(-0.04,  1.43, -0.02),
      new THREE.Vector3( 0.45,  1.40,  0.10),
      new THREE.Vector3( 0.90,  1.34,  0.10)
    ];
    var mainCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);

    // 1. Main dark-charcoal flexible corrugated conduit core
    var tubeGeo = new THREE.TubeGeometry(mainCurve, 56, 0.035, 10, false);
    group.add(enableShadows(new THREE.Mesh(tubeGeo, MAT.conduit)));

    // 2. 62 Instanced toroidal corrugation bellows rings aligned along curve tangent!
    var ringCount = 62;
    var ringMesh = new THREE.InstancedMesh(GEO_CONDUIT_RING, MAT.conduitRing, ringCount);
    ringMesh.frustumCulled = false;
    enableShadows(ringMesh);
    var _zAxis = new THREE.Vector3(0, 0, 1);
    for (var i = 0; i < ringCount; i++) {
      var u = 0.02 + (i / (ringCount - 1)) * 0.96;
      mainCurve.getPointAt(u, _pos);
      mainCurve.getTangentAt(u, _vecA).normalize();
      _quat.setFromUnitVectors(_zAxis, _vecA);
      _scale.set(1, 1, 1);
      _mat4.compose(_pos, _quat, _scale);
      ringMesh.setMatrixAt(i, _mat4);
    }
    ringMesh.instanceMatrix.needsUpdate = true;
    group.add(ringMesh);

    // 3. Two Parallel Colored Industrial Pneumatic / Vacuum Air Hoses (Blue & Amber)
    function offsetCurve(offsetVec) {
      var arr = [];
      for (var k = 0; k < pts.length; k++) {
        arr.push(pts[k].clone().add(offsetVec));
      }
      return new THREE.CatmullRomCurve3(arr, false, 'catmullrom', 0.45);
    }
    var blueCurve = offsetCurve(new THREE.Vector3(0.0, 0.022, -0.044));
    var amberCurve = offsetCurve(new THREE.Vector3(0.0, -0.022, -0.044));
    group.add(enableShadows(new THREE.Mesh(new THREE.TubeGeometry(blueCurve, 44, 0.0115, 7, false), MAT.hoseBlue)));
    group.add(enableShadows(new THREE.Mesh(new THREE.TubeGeometry(amberCurve, 44, 0.0115, 7, false), MAT.hoseAmber)));

    // 4. Five Machined Aluminum Dress-Pack Swivel Clamps & Brackets along the conduit
    var clampUs = [0.16, 0.36, 0.56, 0.74, 0.89];
    var clampGeos = [];
    for (var ci = 0; ci < clampUs.length; ci++) {
      var cu = clampUs[ci];
      mainCurve.getPointAt(cu, _pos);
      mainCurve.getTangentAt(cu, _vecA).normalize();
      _quat.setFromUnitVectors(_upY, _vecA);
      _mat4.makeRotationFromQuaternion(_quat);
      _mat4.setPosition(_pos);

      var cg = new THREE.CylinderGeometry(0.052, 0.052, 0.042, 14);
      cg.applyMatrix4(_mat4);
      clampGeos.push(cg);

      var lugG = new THREE.BoxGeometry(0.055, 0.036, 0.095);
      lugG.translate(0, 0, -0.032);
      lugG.applyMatrix4(_mat4);
      clampGeos.push(lugG);
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(clampGeos), MAT.clampAlu)));

    // 5. Front Forearm EOAT Pneumatic/Signal Distribution Manifold Block at (0.94, 1.33, 0.10)
    var manGrp = new THREE.Group();
    manGrp.position.set(0.94, 1.325, RZ);
    manGrp.add(makeBoxMesh(0.14, 0.088, 0.115, MAT.clampAlu, 0, 0, 0));
    manGrp.add(makeBoxMesh(0.09, 0.042, 0.122, MAT.castAccent, 0.01, 0.01, 0));
    // Rear entry strain-relief gland
    manGrp.add(makeCylMesh(0.042, 0.042, 0.045, 14, MAT.brass, -0.085, 0.01, 0, 0, 0, Math.PI * 0.5));
    // Front dual brass quick-disconnect air outlets & circular I/O tool connector
    manGrp.add(makeCylMesh(0.013, 0.013, 0.048, 10, MAT.brass, 0.088, 0.018, 0.028, 0, 0, Math.PI * 0.5));
    manGrp.add(makeCylMesh(0.013, 0.013, 0.048, 10, MAT.brass, 0.088, 0.018, -0.028, 0, 0, Math.PI * 0.5));
    manGrp.add(makeCylMesh(0.018, 0.018, 0.042, 12, MAT.steelMachined, 0.086, -0.020, 0, 0, 0, Math.PI * 0.5));
    group.add(manGrp);

    return group;
  }

  // ===========================================================================
  // 10B. HARNESS PART 2: Floor Shielded Umbilical Cable & Harting Plug Hoods
  // ===========================================================================
  function buildFloorUmbilical() {
    var group = new THREE.Group();
    group.name = 'Cabinet_To_Robot_Umbilical_Harness';

    // Spans cleanly from rcab lower-right bulkhead (-0.86, -1.26, -0.20) to base rear box (-0.42, -1.24, +0.08)
    var umbPts = [
      new THREE.Vector3(-0.85, -1.26, -0.20),
      new THREE.Vector3(-0.76, -1.44, -0.18),
      new THREE.Vector3(-0.62, -1.46, -0.06),
      new THREE.Vector3(-0.49, -1.44,  0.06),
      new THREE.Vector3(-0.42, -1.24,  0.08)
    ];
    var pwrCurve = new THREE.CatmullRomCurve3(umbPts, false, 'catmullrom', 0.4);

    // Secondary encoder/signal umbilical slightly offset in -Z
    var sigPts = [
      new THREE.Vector3(-0.85, -1.32, -0.25),
      new THREE.Vector3(-0.75, -1.465, -0.23),
      new THREE.Vector3(-0.60, -1.47, -0.11),
      new THREE.Vector3(-0.48, -1.45,  0.01),
      new THREE.Vector3(-0.42, -1.30,  0.04)
    ];
    var sigCurve = new THREE.CatmullRomCurve3(sigPts, false, 'catmullrom', 0.4);

    // Main 3-phase servo power cable + armored corrugated floor rings
    group.add(enableShadows(new THREE.Mesh(new THREE.TubeGeometry(pwrCurve, 32, 0.028, 10, false), MAT.conduit)));
    group.add(enableShadows(new THREE.Mesh(new THREE.TubeGeometry(sigCurve, 32, 0.019, 8, false), MAT.castAccent)));

    var uRingCount = 24;
    var uRingMesh = new THREE.InstancedMesh(GEO_UMB_RING, MAT.conduitRing, uRingCount);
    uRingMesh.frustumCulled = false;
    enableShadows(uRingMesh);
    var _zAxis = new THREE.Vector3(0, 0, 1);
    for (var i = 0; i < uRingCount; i++) {
      var u = 0.06 + (i / (uRingCount - 1)) * 0.88;
      pwrCurve.getPointAt(u, _pos);
      pwrCurve.getTangentAt(u, _vecA).normalize();
      _quat.setFromUnitVectors(_zAxis, _vecA);
      _scale.set(1, 1, 1);
      _mat4.compose(_pos, _quat, _scale);
      uRingMesh.setMatrixAt(i, _mat4);
    }
    uRingMesh.instanceMatrix.needsUpdate = true;
    group.add(uRingMesh);

    // Heavy industrial rectangular Harting-style die-cast aluminum plug hoods at both ends!
    function buildHartingPlug(x, y, z, faceDir) {
      var pg = new THREE.Group();
      pg.position.set(x, y, z);
      // Hood body
      pg.add(makeBoxMesh(0.065, 0.095, 0.125, MAT.clampAlu, 0, 0, 0));
      // Rubber gasket mating flange
      pg.add(makeBoxMesh(0.012, 0.088, 0.118, MAT.rubber, faceDir * 0.036, 0, 0));
      // Chrome dual-lever locking bale
      pg.add(makeBoxMesh(0.022, 0.012, 0.138, MAT.chrome, 0, 0.048, 0));
      pg.add(makeBoxMesh(0.022, 0.012, 0.138, MAT.chrome, 0, -0.048, 0));
      // Brass strain-relief gland nut
      pg.add(makeCylMesh(0.026, 0.030, 0.035, 12, MAT.brass, -faceDir * 0.045, 0, 0, 0, 0, Math.PI * 0.5));
      return pg;
    }

    // Left Harting plug into rcab bulkhead (-0.865, -1.27, -0.21)
    group.add(buildHartingPlug(-0.865, -1.27, -0.21, -1));
    // Right Harting plug into robot base rear junction box (-0.415, -1.25, +0.07)
    group.add(buildHartingPlug(-0.415, -1.25, 0.07, 1));

    // Floor strain-relief cable hold-down bridge clamp
    group.add(makeBoxMesh(0.065, 0.048, 0.18, MAT.steelDark, -0.61, -1.474, -0.08));

    return group;
  }

  // ===========================================================================
  // 11. RCAB: Industrial Robot Controller Cabinet (Front Door Swings Open onExplode!)
  // ===========================================================================
  function buildControllerCabinet() {
    var group = new THREE.Group();
    group.name = 'Robot_Controller_Cabinet';
    group.position.set(CAB_X, FLOOR_Y, CAB_Z);

    var W = CAB_W;  // 0.80
    var H = CAB_H;  // 1.56 (plinth 0.12 + body 1.44)
    var D = CAB_D;  // 0.72
    var wallT = 0.032;
    var plinthH = 0.12;
    var bodyH = H - plinthH; // 1.44
    var bodyMidY = plinthH + bodyH * 0.5;

    // 1. Heavy Recessed Steel Base Plinth & 4 Leveling Feet: y in [0.00, 0.12]
    group.add(makeBoxMesh(W - 0.04, plinthH - 0.022, D - 0.05, MAT.cabPlinth, 0, plinthH * 0.5 + 0.011, 0));
    // Forklift cutout recesses on front plinth face
    group.add(makeBoxMesh(0.18, 0.052, 0.02, MAT.rubber, -0.20, 0.065, (D - 0.05) * 0.5 + 0.002));
    group.add(makeBoxMesh(0.18, 0.052, 0.02, MAT.rubber,  0.20, 0.065, (D - 0.05) * 0.5 + 0.002));
    // 4 Machined leveling foot pads
    var feet = [];
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        feet.push({ x: fx * (W * 0.42), y: 0.011, z: fz * (D * 0.41), sx: 0.045, sy: 0.022, sz: 0.045 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL12, MAT.steelDark, feet));

    // 2. Five-Sided Hollow Sheet-Metal Cabinet Shell (open front to expose internal electronics!)
    // Bottom deck
    group.add(makeBoxMesh(W, wallT, D, MAT.cabBody, 0, plinthH + wallT * 0.5, 0));
    // Top roof deck
    group.add(makeBoxMesh(W, wallT, D, MAT.cabBody, 0, H - wallT * 0.5, 0));
    // Back wall
    group.add(makeBoxMesh(W, bodyH, wallT, MAT.cabBody, 0, bodyMidY, -D * 0.5 + wallT * 0.5));
    // Left wall (-X)
    group.add(makeBoxMesh(wallT, bodyH, D, MAT.cabBody, -W * 0.5 + wallT * 0.5, bodyMidY, 0));
    // Right wall (+X)
    group.add(makeBoxMesh(wallT, bodyH, D, MAT.cabBody,  W * 0.5 - wallT * 0.5, bodyMidY, 0));

    // Perimeter dark interior cabinet liner & front frame bezel
    group.add(makeBoxMesh(W - 0.06, bodyH - 0.06, 0.018, MAT.cabInner, 0, bodyMidY, -D * 0.5 + wallT + 0.01));
    // Subtle bevel trim bars along roof front and sides
    group.add(makeBoxMesh(W + 0.012, 0.036, 0.04, MAT.cabTrim, 0, H - 0.018, D * 0.5 - 0.02));
    group.add(makeBoxMesh(W + 0.012, 0.036, 0.04, MAT.cabTrim, 0, plinthH + 0.018, D * 0.5 - 0.02));

    // 3. Exterior Roof Details: 4 Lifting Eyebolts & 3-Tier Industrial Signal Stack Light Tower
    var eyebolts = [];
    for (var exi = -1; exi <= 1; exi += 2) {
      for (var ezi = -1; ezi <= 1; ezi += 2) {
        eyebolts.push({ x: exi * (W * 0.41), y: H + 0.024, z: ezi * (D * 0.40), sx: 0.018, sy: 0.048, sz: 0.018 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL12, MAT.steelAlloy, eyebolts));

    // Signal stack light tower on top-left corner (y_local in [H, H + 0.24] -> world y = +0.30 max)
    var towerX = -W * 0.32;
    var towerZ = D * 0.24;
    group.add(makeCylMesh(0.032, 0.038, 0.024, 16, MAT.cabPlinth, towerX, H + 0.012, towerZ));
    group.add(makeCylMesh(0.012, 0.012, 0.075, 12, MAT.chrome, towerX, H + 0.055, towerZ));
    group.add(makeCylMesh(0.028, 0.028, 0.042, 18, MAT.statusGreen, towerX, H + 0.112, towerZ));
    group.add(makeCylMesh(0.028, 0.028, 0.042, 18, MAT.safetyYellow, towerX, H + 0.156, towerZ));
    group.add(makeCylMesh(0.028, 0.028, 0.042, 18, MAT.safetyRed, towerX, H + 0.200, towerZ));
    group.add(makeCylMesh(0.029, 0.029, 0.014, 18, MAT.cabPlinth, towerX, H + 0.228, towerZ));

    // 4. Side & Rear Cooling Heatsink Fins, Exhaust Fan Grilles, Umbilical Bulkhead & Pendant Holster
    // Left wall cooling heatsink fin array (InstancedMesh)
    var hsFins = [];
    for (var hf = 0; hf < 12; hf++) {
      hsFins.push({
        x: -W * 0.5 - 0.014,
        y: 0.88,
        z: -0.22 + (hf / 11) * 0.44,
        sx: 0.028,
        sy: 0.62,
        sz: 0.010
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelAlloy, hsFins));

    // Rear dual circular exhaust fan grilles
    group.add(makeCylMesh(0.115, 0.115, 0.026, 20, MAT.cabPlinth, -0.18, 1.18, -D * 0.5 - 0.012, Math.PI * 0.5, 0, 0));
    group.add(makeCylMesh(0.115, 0.115, 0.026, 20, MAT.cabPlinth,  0.18, 1.18, -D * 0.5 - 0.012, Math.PI * 0.5, 0, 0));

    // Lower-right (+X) umbilical connector bulkhead panel (mates with floor harness at world y = -1.26, z = -0.20)
    group.add(makeBoxMesh(0.022, 0.26, 0.24, MAT.steelAlloy, W * 0.5 + 0.008, 0.24, 0.11));
    group.add(makeBoxMesh(0.024, 0.095, 0.125, MAT.cabPlinth, W * 0.5 + 0.016, 0.23, 0.11));

    // Front-right (+X, +Z) Teach Pendant Steel Holster Bracket cradling pendant
    var holGrp = new THREE.Group();
    holGrp.position.set(W * 0.5, 1.06, D * 0.5 - 0.04);
    holGrp.add(makeBoxMesh(0.018, 0.22, 0.10, MAT.cabTrim, 0.01, 0, 0));
    holGrp.add(makeBoxMesh(0.14, 0.022, 0.11, MAT.cabTrim, 0.075, -0.095, 0.05));
    holGrp.add(makeBoxMesh(0.022, 0.14, 0.08, MAT.rubber, 0.135, -0.025, 0.07));
    group.add(holGrp);

    // 5. Detailed Interior Electronics Bay (fully revealed when front door swings open onExplode!)
    var intGrp = new THREE.Group();
    // Shelf dividers
    intGrp.add(makeBoxMesh(W - 0.08, 0.018, D - 0.14, MAT.steelAlloy, 0, 1.10, -0.02));
    intGrp.add(makeBoxMesh(W - 0.08, 0.018, D - 0.14, MAT.steelAlloy, 0, 0.58, -0.02));

    // Top Shelf (y in [1.11, 1.48]): 3U Main Motion Controller & Safety PLC Card Rack
    intGrp.add(makeBoxMesh(0.66, 0.30, 0.42, MAT.steelMachined, 0, 1.28, -0.04));
    // 6 plug-in controller PCB cards + aluminum front faceplates + status LEDs
    var pcbCards = [];
    var cardLeds = [];
    for (var pc = 0; pc < 6; pc++) {
      var cx = -0.25 + pc * 0.10;
      pcbCards.push({ x: cx, y: 1.28, z: 0.14, sx: 0.016, sy: 0.26, sz: 0.10 });
      intGrp.add(makeBoxMesh(0.086, 0.27, 0.018, MAT.cabTrim, cx, 1.28, 0.175));
      cardLeds.push({ x: cx - 0.02, y: 1.37, z: 0.188, sx: 0.008, sy: 0.016, sz: 0.008 });
    }
    intGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.pcbGreen, pcbCards));
    intGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.statusGreen, cardLeds));

    // Middle Shelf (y in [0.59, 1.09]): 6 Vertical Servo Drive Amplifier Modules (Axes J1–J6!)
    var driveBodies = [];
    var driveFronts = [];
    var drivePlugs = [];
    for (var dm = 0; dm < 6; dm++) {
      var dx = -0.275 + dm * 0.11;
      driveBodies.push({ x: dx, y: 0.84, z: -0.04, sx: 0.092, sy: 0.44, sz: 0.38 });
      driveFronts.push({ x: dx, y: 0.84, z: 0.158, sx: 0.086, sy: 0.42, sz: 0.016 });
      drivePlugs.push({ x: dx, y: 0.69, z: 0.176, sx: 0.048, sy: 0.075, sz: 0.028 });
    }
    intGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.steelAlloy, driveBodies));
    intGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.castSlate, driveFronts));
    intGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.hoseAmber, drivePlugs));
    // Horizontal copper DC-link busbars bridging all 6 servo drives
    intGrp.add(makeBoxMesh(0.64, 0.022, 0.014, MAT.copper, 0, 1.01, 0.175));
    intGrp.add(makeBoxMesh(0.64, 0.022, 0.014, MAT.copper, 0, 0.97, 0.175));

    // Bottom Bay (y in [0.15, 0.57]): Toroidal Isolation Transformer + Brake Resistor + DIN Rail
    var toroid = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.052, 12, 24), MAT.copper));
    toroid.rotation.x = Math.PI * 0.5;
    toroid.position.set(-0.18, 0.28, -0.02);
    intGrp.add(toroid);
    intGrp.add(makeCylMesh(0.052, 0.052, 0.14, 16, MAT.steelDark, -0.18, 0.28, -0.02));
    // Ceramic regenerative braking resistor cage & contactor block
    intGrp.add(makeBoxMesh(0.24, 0.16, 0.30, MAT.steelAlloy, 0.18, 0.25, -0.04));
    intGrp.add(makeBoxMesh(0.26, 0.14, 0.12, MAT.castDark, 0.16, 0.44, 0.06));
    intGrp.add(makeBoxMesh(0.04, 0.34, 0.04, MAT.hoseBlue, 0.32, 0.36, 0.12));
    group.add(intGrp);

    // 6. Hinged Front Cabinet Door (pivots around left hinge x = -W*0.5, z = +D*0.5)
    var doorPivot = new THREE.Group();
    doorPivot.position.set(-W * 0.5, 0, D * 0.5);
    group.add(doorPivot);

    // Door panel spans x_door in [0, W], centered at x_door = W*0.5
    var doorPanelGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(W - 0.016, bodyH - 0.016, 0.018), {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2
    });
    var doorMesh = enableShadows(new THREE.Mesh(doorPanelGeo, MAT.cabBody));
    doorMesh.position.set(W * 0.5, bodyMidY, -0.014);
    doorPivot.add(doorMesh);

    // Door accent vertical stripe
    doorPivot.add(makeBoxMesh(0.055, bodyH - 0.14, 0.008, MAT.castAccent, 0.10, bodyMidY, 0.018));

    // Upper Operator Control Panel Bezel: y in [1.14, 1.44]
    doorPivot.add(makeBoxMesh(0.56, 0.28, 0.016, MAT.cabPlinth, 0.43, 1.29, 0.018));
    // Mini status LCD screen + geometric bar readouts
    doorPivot.add(makeBoxMesh(0.22, 0.14, 0.010, MAT.screenBg, 0.30, 1.31, 0.028));
    doorPivot.add(makeBoxMesh(0.18, 0.018, 0.006, MAT.screenUi, 0.30, 1.35, 0.035));
    doorPivot.add(makeBoxMesh(0.14, 0.014, 0.006, MAT.screenUi, 0.28, 1.31, 0.035));
    doorPivot.add(makeBoxMesh(0.11, 0.014, 0.006, MAT.statusGreen, 0.265, 1.275, 0.035));
    // Illuminated pushbuttons (Start green, Stop red, Reset blue, Servo On amber)
    doorPivot.add(makeCylMesh(0.016, 0.016, 0.016, 14, MAT.statusGreen, 0.46, 1.34, 0.030, Math.PI * 0.5, 0, 0));
    doorPivot.add(makeCylMesh(0.016, 0.016, 0.016, 14, MAT.keyBlue,     0.51, 1.34, 0.030, Math.PI * 0.5, 0, 0));
    doorPivot.add(makeCylMesh(0.016, 0.016, 0.016, 14, MAT.safetyYellow,0.46, 1.27, 0.030, Math.PI * 0.5, 0, 0));
    doorPivot.add(makeCylMesh(0.016, 0.016, 0.016, 14, MAT.castLight,   0.51, 1.27, 0.030, Math.PI * 0.5, 0, 0));
    // Cabinet front Emergency Stop mushroom button on yellow bezel collar
    doorPivot.add(makeCylMesh(0.044, 0.048, 0.014, 20, MAT.safetyYellow, 0.62, 1.31, 0.028, Math.PI * 0.5, 0, 0));
    doorPivot.add(makeCylMesh(0.014, 0.014, 0.022, 14, MAT.steelDark,    0.62, 1.31, 0.042, Math.PI * 0.5, 0, 0));
    doorPivot.add(makeCylMesh(0.034, 0.026, 0.022, 20, MAT.safetyRed,    0.62, 1.31, 0.058, Math.PI * 0.5, 0, 0));

    // Heavy Main Rotary Power Disconnect Switch (yellow base + red T-handle)
    doorPivot.add(makeBoxMesh(0.11, 0.11, 0.018, MAT.safetyYellow, 0.62, 0.94, 0.020));
    doorPivot.add(makeCylMesh(0.030, 0.034, 0.024, 16, MAT.safetyRed, 0.62, 0.94, 0.036, Math.PI * 0.5, 0, 0));
    var handleBar = makeBoxMesh(0.075, 0.020, 0.024, MAT.safetyRed, 0.64, 0.955, 0.052);
    handleBar.rotation.z = 0.42;
    doorPivot.add(handleBar);

    // Lower Louvered Air-Intake Ventilation Grille (12 angled sheet-metal louvers via InstancedMesh!)
    doorPivot.add(makeBoxMesh(0.54, 0.42, 0.012, MAT.cabPlinth, 0.43, 0.44, 0.016));
    var louvers = [];
    for (var lv = 0; lv < 12; lv++) {
      louvers.push({
        x: 0.43,
        y: 0.26 + (lv / 11) * 0.36,
        z: 0.024,
        sx: 0.50,
        sy: 0.018,
        sz: 0.018,
        rx: 0.45
      });
    }
    doorPivot.add(buildInstanced(GEO_UNIT_BOX, MAT.cabTrim, louvers));

    // 2 Chrome quarter-turn door cam latches (right edge) + 2 barrel hinges (left edge)
    doorPivot.add(makeCylMesh(0.016, 0.016, 0.024, 14, MAT.chrome, W - 0.055, 1.12, 0.024, Math.PI * 0.5, 0, 0));
    doorPivot.add(makeCylMesh(0.016, 0.016, 0.024, 14, MAT.chrome, W - 0.055, 0.56, 0.024, Math.PI * 0.5, 0, 0));
    doorPivot.add(makeCylMesh(0.013, 0.013, 0.085, 12, MAT.steelDark, 0.0, 1.24, 0.016));
    doorPivot.add(makeCylMesh(0.013, 0.013, 0.085, 12, MAT.steelDark, 0.0, 0.42, 0.016));

    // Zero-allocation per-frame explode hook: swings front cabinet door open -60 deg to reveal drives!
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      doorPivot.rotation.y = -1.04 * u;
    };

    return group;
  }

  // ===========================================================================
  // 12. PENDANT: Ergonomic Handheld Teach Pendant (Screen, E-Stop, Keypad & Cord)
  // ===========================================================================
  function buildTeachPendant() {
    var group = new THREE.Group();
    group.name = 'Handheld_Teach_Pendant';
    group.position.set(PEND_X, PEND_Y, PEND_Z);

    var tiltGrp = new THREE.Group();
    tiltGrp.rotation.set(-0.18, 0.28, 0);
    group.add(tiltGrp);

    var PW = 0.34;
    var PH = 0.45;
    var PT = 0.054;

    // 1. Main sculpted industrial polymer body shell
    var bodyGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(PW, PH, 0.042), {
      depth: PT,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.010,
      bevelSegments: 2
    });
    bodyGeo.translate(0, 0, -PT * 0.5);
    tiltGrp.add(enableShadows(new THREE.Mesh(bodyGeo, MAT.castLight)));

    // 2. Four Protective Dark Rubber Corner Shock Bumpers (merged)
    var bumperGeos = [];
    var corners = [
      [-PW * 0.45,  PH * 0.44],
      [ PW * 0.45,  PH * 0.44],
      [-PW * 0.45, -PH * 0.44],
      [ PW * 0.45, -PH * 0.44]
    ];
    for (var bi = 0; bi < corners.length; bi++) {
      var bg = new THREE.BoxGeometry(0.072, 0.078, PT + 0.028);
      bg.translate(corners[bi][0], corners[bi][1], 0);
      bumperGeos.push(bg);
    }
    tiltGrp.add(enableShadows(new THREE.Mesh(mergeGeometries(bumperGeos), MAT.rubber)));

    // 3. Upper Recessed Widescreen Touchscreen LCD & Crisp 3D Geometric UI Micro-Relief
    var scrY = 0.068;
    var scrZ = PT * 0.5 + 0.011;
    // Dark recessed bezel surround
    tiltGrp.add(makeBoxMesh(0.285, 0.195, 0.010, MAT.castDark, 0, scrY, scrZ - 0.002));
    // Backlit sky-slate LCD active glass
    tiltGrp.add(makeBoxMesh(0.264, 0.174, 0.008, MAT.screenBg, 0, scrY, scrZ + 0.002));
    // Top UI status header bar
    tiltGrp.add(makeBoxMesh(0.254, 0.022, 0.005, MAT.screenFrame, 0, scrY + 0.071, scrZ + 0.006));
    tiltGrp.add(makeBoxMesh(0.042, 0.012, 0.005, MAT.statusGreen, -0.095, scrY + 0.071, scrZ + 0.008));
    tiltGrp.add(makeBoxMesh(0.078, 0.010, 0.005, MAT.screenUi, 0.02, scrY + 0.071, scrZ + 0.008));

    // 6 Joint-Angle Horizontal Bar Gauges (J1–J6) & Coordinate Cards via InstancedMesh
    var uiBars = [];
    var barLens = [0.11, 0.085, 0.125, 0.07, 0.10, 0.092];
    for (var ji = 0; ji < 6; ji++) {
      var jy = scrY + 0.044 - ji * 0.019;
      uiBars.push({ x: -0.105, y: jy, z: scrZ + 0.007, sx: 0.022, sy: 0.011, sz: 0.004 });
      uiBars.push({ x: -0.082 + barLens[ji] * 0.5, y: jy, z: scrZ + 0.007, sx: barLens[ji], sy: 0.010, sz: 0.004 });
    }
    // Right sidebar coordinate boxes + bottom softkey strip
    uiBars.push({ x: 0.088, y: scrY + 0.018, z: scrZ + 0.007, sx: 0.068, sy: 0.056, sz: 0.004 });
    uiBars.push({ x: 0.088, y: scrY - 0.036, z: scrZ + 0.007, sx: 0.068, sy: 0.036, sz: 0.004 });
    for (var sk = 0; sk < 5; sk++) {
      uiBars.push({ x: -0.096 + sk * 0.048, y: scrY - 0.073, z: scrZ + 0.007, sx: 0.040, sy: 0.014, sz: 0.004 });
    }
    tiltGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.screenUi, uiBars));

    // 4. Top Safety Header: Raised Red Mushroom Emergency Stop + Mode Key Switch + LEDs
    var topY = 0.194;
    // Emergency Stop Mushroom Button (top-right)
    tiltGrp.add(makeCylMesh(0.035, 0.038, 0.014, 20, MAT.safetyYellow, 0.098, topY, scrZ + 0.004, Math.PI * 0.5, 0, 0));
    tiltGrp.add(makeCylMesh(0.012, 0.012, 0.020, 12, MAT.steelDark,    0.098, topY, scrZ + 0.016, Math.PI * 0.5, 0, 0));
    tiltGrp.add(makeCylMesh(0.028, 0.022, 0.020, 20, MAT.safetyRed,    0.098, topY, scrZ + 0.030, Math.PI * 0.5, 0, 0));

    // 3-Position Mode Selector Key Switch (top-center)
    tiltGrp.add(makeCylMesh(0.022, 0.024, 0.016, 16, MAT.steelDark, -0.012, topY, scrZ + 0.004, Math.PI * 0.5, 0, 0));
    var keyBlade = makeBoxMesh(0.006, 0.024, 0.022, MAT.chrome, -0.012, topY, scrZ + 0.020);
    keyBlade.rotation.z = -0.35;
    tiltGrp.add(keyBlade);

    // Status LED indicators (top-left)
    tiltGrp.add(makeCylMesh(0.007, 0.007, 0.008, 10, MAT.statusGreen,  -0.105, topY, scrZ + 0.002, Math.PI * 0.5, 0, 0));
    tiltGrp.add(makeCylMesh(0.007, 0.007, 0.008, 10, MAT.safetyYellow, -0.082, topY, scrZ + 0.002, Math.PI * 0.5, 0, 0));
    tiltGrp.add(makeCylMesh(0.007, 0.007, 0.008, 10, MAT.keyBlue,      -0.059, topY, scrZ + 0.002, Math.PI * 0.5, 0, 0));

    // 5. Lower Tactile Membrane Keypad Matrix (J1-J6 Jog Keys, Cycle Controls & Numpad)
    var padY0 = -0.062;
    tiltGrp.add(makeBoxMesh(0.285, 0.145, 0.006, MAT.castMid, 0, -0.118, scrZ - 0.001));

    var keysLight = [];
    var keysBlue = [];
    // Left cluster: 6 rows x 2 columns of Axis +/- Jog keys (J1..J6)
    for (var jr = 0; jr < 6; jr++) {
      var ky = padY0 - jr * 0.022;
      keysBlue.push({ x: -0.112, y: ky, z: scrZ + 0.006, sx: 0.028, sy: 0.016, sz: 0.008 });
      keysBlue.push({ x: -0.076, y: ky, z: scrZ + 0.006, sx: 0.028, sy: 0.016, sz: 0.008 });
    }
    // Right cluster: 4 rows x 3 columns numeric & function keypad
    for (var nr = 0; nr < 4; nr++) {
      for (var nc = 0; nc < 3; nc++) {
        keysLight.push({
          x: 0.054 + nc * 0.032,
          y: padY0 - 0.010 - nr * 0.028,
          z: scrZ + 0.006,
          sx: 0.024,
          sy: 0.020,
          sz: 0.008
        });
      }
    }
    // Center cluster: Speed +/- & Step controls
    keysLight.push({ x: -0.014, y: -0.115, z: scrZ + 0.006, sx: 0.034, sy: 0.020, sz: 0.008 });
    keysLight.push({ x: -0.014, y: -0.145, z: scrZ + 0.006, sx: 0.034, sy: 0.020, sz: 0.008 });
    keysLight.push({ x: -0.014, y: -0.172, z: scrZ + 0.006, sx: 0.034, sy: 0.018, sz: 0.008 });
    tiltGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.keyBlue, keysBlue));
    tiltGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.keyLight, keysLight));

    // Prominent Green Cycle-Start & Red Hold/Stop keys in center-top of keypad
    tiltGrp.add(makeBoxMesh(0.036, 0.024, 0.010, MAT.statusGreen, -0.014, -0.064, scrZ + 0.006));
    tiltGrp.add(makeBoxMesh(0.036, 0.024, 0.010, MAT.safetyRed,   -0.014, -0.090, scrZ + 0.006));

    // 6. Rear Ergonomic Grip, 3-Position Yellow Dead-Man Enabling Trigger & Mounting Boss
    var rearZ = -PT * 0.5 - 0.010;
    // Left ergonomic hand grip bulge
    tiltGrp.add(makeCylMesh(0.034, 0.036, 0.24, 16, MAT.castSlate, -0.105, -0.02, rearZ - 0.024));
    // Yellow 3-position dead-man enabling switch paddle along grip
    tiltGrp.add(makeBoxMesh(0.028, 0.14, 0.026, MAT.safetyYellow, -0.125, -0.02, rearZ - 0.038));
    // Rear hanging bracket boss & rubber hand-strap bar
    tiltGrp.add(makeBoxMesh(0.095, 0.065, 0.028, MAT.castDark, 0.06, 0.08, rearZ - 0.012));
    tiltGrp.add(makeBoxMesh(0.024, 0.16, 0.014, MAT.rubber, 0.09, -0.06, rearZ - 0.026));

    // 7. Bottom Strain-Relief Boot & Helical Coiled Cord Tail (using ES6 class SpiralCordCurve!)
    tiltGrp.add(makeCylMesh(0.016, 0.012, 0.055, 12, MAT.rubber, 0.0, -PH * 0.5 - 0.030, 0));
    var spiralCurve = new SpiralCordCurve(
      new THREE.Vector3(0.0, -PH * 0.5 - 0.052, 0.0),
      new THREE.Vector3(-0.18, -PH * 0.5 - 0.26, -0.14),
      9,
      0.026,
      0.10,
      0.035
    );
    tiltGrp.add(enableShadows(new THREE.Mesh(
      new THREE.TubeGeometry(spiralCurve, 84, 0.0085, 6, false),
      MAT.conduit
    )));
    // Quick-disconnect aviation plug at end of coiled pendant cord
    tiltGrp.add(makeCylMesh(0.016, 0.016, 0.044, 12, MAT.steelMachined, -0.19, -PH * 0.5 - 0.265, -0.15, 0, 0, Math.PI * 0.45));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Explodable Industrial 6-Axis Robot Components
  // Strictly allowed IDs ONLY (all 12 present):
  // base, turret, lowerarm, upperarm, wrist, flange, rvred, servo, balancer, harness, rcab, pendant
  // ===========================================================================
  var parts = [];

  // 1. Robot Base Pedestal
  parts.push({
    id: 'base',
    obj: buildBase(),
    ex: [0.0, -0.80, 0.0]
  });

  // 2. Joint 1 (Waist) RV Reducer
  parts.push({
    id: 'rvred',
    obj: buildRvReducer('RV_Reducer_J1_Waist', new THREE.Vector3(RX, -0.895, RZ), 0.31, 0.144, 'y', 0, 1.05),
    ex: [0.0, -0.35, 0.0]
  });

  // 3. Waist Rotating Turret
  parts.push({
    id: 'turret',
    obj: buildTurret(),
    ex: [0.0, 0.05, 0.0]
  });

  // 4. Joint 1 Waist Servo Motor (vertical on rear-left turret gearbox boss, extending upward)
  parts.push({
    id: 'servo',
    obj: buildServoMotor(
      'Servo_Motor_J1_Waist',
      new THREE.Vector3(RX - 0.24, -0.635, RZ - 0.18),
      0.092,
      0.36,
      new THREE.Euler(-Math.PI * 0.5, 0, 0)
    ),
    ex: [-0.62, 0.15, -0.78]
  });

  // 5. Joint 2 (Shoulder) RV Reducer
  parts.push({
    id: 'rvred',
    obj: buildRvReducer('RV_Reducer_J2_Shoulder', new THREE.Vector3(J2_X, J2_Y, RZ + 0.125), 0.208, 0.098, 'z', 0, 1.15),
    ex: [0.10, 0.25, 0.92]
  });

  // 6. Joint 2 Shoulder Servo Motor (+Z side of turret drive cheek)
  parts.push({
    id: 'servo',
    obj: buildServoMotor(
      'Servo_Motor_J2_Shoulder',
      new THREE.Vector3(J2_X, J2_Y, RZ + 0.274),
      0.112,
      0.38,
      new THREE.Euler(0, 0, -Math.PI * 0.5)
    ),
    ex: [0.18, 0.25, 1.68]
  });

  // 7. Hydropneumatic Counterbalance Cylinder
  parts.push({
    id: 'balancer',
    obj: buildBalancer(),
    ex: [-0.82, -0.10, 1.15]
  });

  // 8. Main Lower Arm Cast Box Girder (J2 -> J3)
  parts.push({
    id: 'lowerarm',
    obj: buildLowerArm(),
    ex: [-0.32, 0.62, 0.0]
  });

  // 9. Joint 3 (Elbow) RV Reducer
  parts.push({
    id: 'rvred',
    obj: buildRvReducer('RV_Reducer_J3_Elbow', new THREE.Vector3(J3_X, J3_Y, RZ + 0.128), 0.180, 0.084, 'z', 0, 1.15),
    ex: [-0.08, 0.88, 0.92]
  });

  // 10. Joint 3 Elbow Servo Motor (+Z side of upperarm elbow drive cheek)
  parts.push({
    id: 'servo',
    obj: buildServoMotor(
      'Servo_Motor_J3_Elbow',
      new THREE.Vector3(J3_X, J3_Y, RZ + 0.260),
      0.096,
      0.33,
      new THREE.Euler(0, 0, -Math.PI * 0.5)
    ),
    ex: [-0.08, 0.92, 1.65]
  });

  // 11. Upper Arm Forearm & Shoulder Housing
  parts.push({
    id: 'upperarm',
    obj: buildUpperArm(),
    ex: [0.35, 1.08, 0.0]
  });

  // 12–14. Rear Forearm 3-Axis Wrist Servo Pack (J4 Top, J5 +Z, J6 -Z, extending toward -X)
  parts.push({
    id: 'servo',
    obj: buildServoMotor(
      'Servo_Motor_J4_WristRoll',
      new THREE.Vector3(-0.324, 1.245, RZ),
      0.064,
      0.29,
      new THREE.Euler(0, -Math.PI * 0.5, 0)
    ),
    ex: [-0.85, 1.62, 0.0]
  });

  parts.push({
    id: 'servo',
    obj: buildServoMotor(
      'Servo_Motor_J5_WristPitch',
      new THREE.Vector3(-0.324, 1.035, RZ + 0.102),
      0.064,
      0.29,
      new THREE.Euler(0, -Math.PI * 0.5, 0)
    ),
    ex: [-0.85, 1.18, 0.58]
  });

  parts.push({
    id: 'servo',
    obj: buildServoMotor(
      'Servo_Motor_J6_WristSpin',
      new THREE.Vector3(-0.324, 1.035, RZ - 0.102),
      0.064,
      0.29,
      new THREE.Euler(0, -Math.PI * 0.5, 0)
    ),
    ex: [-0.85, 1.18, -0.58]
  });

  // 15. Joint 4 (Wrist Roll) Compact RV Reducer
  parts.push({
    id: 'rvred',
    obj: buildRvReducer('RV_Reducer_J4_WristRoll', new THREE.Vector3(1.078, J4_Y, RZ), 0.122, 0.070, 'x', 0, 1.05),
    ex: [0.92, 1.08, 0.0]
  });

  // 16. Wrist Axis 4 (Roll Tube & J5 Fork Clevis)
  parts.push({
    id: 'wrist',
    obj: buildWristJ4(),
    ex: [1.36, 1.08, 0.0]
  });

  // 17. Joint 5 (Wrist Pitch) Compact RV Reducer
  parts.push({
    id: 'rvred',
    obj: buildRvReducer('RV_Reducer_J5_WristPitch', new THREE.Vector3(J5_X, J5_Y, RZ + 0.070), 0.084, 0.044, 'z', 0, 1.15),
    ex: [1.62, 1.08, 0.72]
  });

  // 18. Wrist Axis 5 (Pitch Bevel Gearbox Housing, tilted -25 deg)
  parts.push({
    id: 'wrist',
    obj: buildWristJ5(),
    ex: [1.74, 0.92, 0.0]
  });

  // 19. Joint 6 (Wrist Final Roll) Compact RV Reducer along tilted tool axis
  var sJ6Rv = 0.216;
  parts.push({
    id: 'rvred',
    obj: buildRvReducer(
      'RV_Reducer_J6_WristSpin',
      new THREE.Vector3(J5_X + sJ6Rv * W_COS, J5_Y + sJ6Rv * W_SIN, RZ),
      0.076,
      0.042,
      'x',
      W_ANG,
      1.05
    ),
    ex: [2.02, 0.79, 0.0]
  });

  // 20. Wrist Axis 6 (Hollow Output Spindle & Seal Collar)
  parts.push({
    id: 'wrist',
    obj: buildWristJ6(),
    ex: [2.26, 0.68, 0.0]
  });

  // 21. ISO End-Effector Tool Mounting Flange
  parts.push({
    id: 'flange',
    obj: buildFlange(),
    ex: [2.58, 0.53, 0.0]
  });

  // 22. On-Arm Corrugated Dress Pack & Pneumatic Tubing Harness
  parts.push({
    id: 'harness',
    obj: buildArmHarness(),
    ex: [-0.20, 0.92, -1.35]
  });

  // 23. Floor Shielded Power/Signal Umbilical Cable & Harting Connectors
  parts.push({
    id: 'harness',
    obj: buildFloorUmbilical(),
    ex: [-0.45, -0.82, -0.58]
  });

  // 24. Industrial Robot Controller Cabinet (front door opens on explode to expose servo rack)
  parts.push({
    id: 'rcab',
    obj: buildControllerCabinet(),
    ex: [-1.18, 0.0, -0.55]
  });

  // 25. Handheld Industrial Teach Pendant & Coiled Cord
  parts.push({
    id: 'pendant',
    obj: buildTeachPendant(),
    ex: [-1.12, 0.35, 1.25]
  });

  return parts;
};
