window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Hollow-Shaft Robotic Rotary Joint Actuator - Procedural 3D Exploded Model (Three.js r128 UMD)
// Axial assembly along X (closed span ~8.20, outer fin diameter ~8.48, centered at origin).
window.GEMINI_MODELS.rotact = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during build to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _vecA = new THREE.Vector3();
  var _upY = new THREE.Vector3(0, 1, 0);

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Tuned for clean readability on both dark and light backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Machined & anodized aluminum housing
    aluBody: stdMat(0x9eaab6, 0.34, 0.72),
    aluBright: stdMat(0xc0cad4, 0.24, 0.80),
    aluSlate: stdMat(0x6e7e8e, 0.40, 0.60),
    darkSeal: stdMat(0x4c5662, 0.62, 0.14),

    // Precision steels, gears & bearing raceways
    steelMachined: stdMat(0xb0bac4, 0.26, 0.84),
    steelChrome: stdMat(0xcfd8e0, 0.15, 0.90),
    steelDark: stdMat(0x738190, 0.36, 0.78),
    steelBolt: stdMat(0x8c98a6, 0.28, 0.82),
    steelFlex: stdMat(0xb8c3cd, 0.22, 0.85),
    springSteel: stdMat(0x98a8b8, 0.26, 0.84),

    // Copper, brass, gold & electrical insulation
    copperWire: stdMat(0xd47e48, 0.28, 0.82),
    copperBright: stdMat(0xe0935d, 0.24, 0.85),
    brass: stdMat(0xd2a856, 0.26, 0.82),
    gold: stdMat(0xe2b752, 0.22, 0.86),
    nomex: stdMat(0xe4dfd4, 0.68, 0.04),

    // Alternating surface-mounted permanent magnet poles (subtle nickel/titanium tint)
    magNorth: stdMat(0x8ea6bf, 0.22, 0.80),
    magSouth: stdMat(0xb5a494, 0.24, 0.78),

    // Brake friction lining & engineering polymers
    frictionPad: stdMat(0xa3805b, 0.66, 0.18),
    polymerCage: stdMat(0x5c6b7c, 0.54, 0.08),

    // Strain gauges & flexible circuits
    kapton: stdMat(0xdc983c, 0.34, 0.12),
    gaugeFoil: stdMat(0xe2c87e, 0.24, 0.82),

    // Optical/magnetic encoders
    encDisc: stdMat(0x58687a, 0.22, 0.54),
    encTrack: stdMat(0xdce4ec, 0.18, 0.86),
    encHead: stdMat(0x6c8096, 0.38, 0.44),
    ledGreen: stdMat(0x58ca8d, 0.30, 0.10),

    // Annular driver PCB & power electronics
    pcbMask: stdMat(0x3c8a70, 0.42, 0.08),
    pcbCore: stdMat(0x70927e, 0.54, 0.06),
    icPkg: stdMat(0x4f5a67, 0.46, 0.14),
    capCan: stdMat(0xc6cfd8, 0.22, 0.84),
    capSleeve: stdMat(0x4e7294, 0.42, 0.12),
    ferrite: stdMat(0x5f6a75, 0.52, 0.20),
    mlccBody: stdMat(0xb8865a, 0.46, 0.10),
    solderPin: stdMat(0xb8c3ce, 0.22, 0.82),
    connBody: stdMat(0xdbe1e7, 0.52, 0.06)
  };

  // ---------------------------------------------------------------------------
  // Custom ES6 Curve Subclasses (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  class HelixSpringCurve extends THREE.Curve {
    constructor(x0, length, radius, turns) {
      super();
      this.x0 = x0;
      this.length = length;
      this.radius = radius;
      this.turns = turns;
    }

    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var angle = t * this.turns * Math.PI * 2;
      return target.set(
        this.x0 + t * this.length,
        Math.cos(angle) * this.radius,
        Math.sin(angle) * this.radius
      );
    }
  }

  class StatorTurnCurve extends THREE.Curve {
    constructor(xMin, xMax, zHalf, yPos, cornerR, endBulge) {
      super();
      this.xMin = xMin;
      this.xMax = xMax;
      this.zHalf = zHalf;
      this.yPos = yPos;
      this.cornerR = cornerR;
      this.endBulge = endBulge;
    }

    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var u = ((t % 1) + 1) % 1;
      var sx = (this.xMax - this.xMin) * 0.5;
      var cx = (this.xMax + this.xMin) * 0.5;
      var sz = this.zHalf;
      var cr = Math.min(this.cornerR, sx * 0.85, sz * 0.85);
      var straightX = Math.max(0.001, (sx - cr) * 2);
      var straightZ = Math.max(0.001, (sz - cr) * 2);
      var arcLen = Math.PI * 0.5 * cr;
      var perim = 2 * straightX + 2 * straightZ + 4 * arcLen;
      var d = u * perim;
      var x, z, a;

      if (d < straightX) {
        x = cx - (sx - cr) + d;
        z = sz;
      } else if ((d -= straightX) < arcLen) {
        a = (d / arcLen) * Math.PI * 0.5;
        x = cx + (sx - cr) + Math.sin(a) * cr;
        z = (sz - cr) + Math.cos(a) * cr;
      } else if ((d -= arcLen) < straightZ) {
        x = cx + sx;
        z = (sz - cr) - d;
      } else if ((d -= straightZ) < arcLen) {
        a = (d / arcLen) * Math.PI * 0.5;
        x = cx + (sx - cr) + Math.cos(a) * cr;
        z = -(sz - cr) - Math.sin(a) * cr;
      } else if ((d -= arcLen) < straightX) {
        x = cx + (sx - cr) - d;
        z = -sz;
      } else if ((d -= straightX) < arcLen) {
        a = (d / arcLen) * Math.PI * 0.5;
        x = cx - (sx - cr) - Math.sin(a) * cr;
        z = -(sz - cr) - Math.cos(a) * cr;
      } else if ((d -= arcLen) < straightZ) {
        x = cx - sx;
        z = -(sz - cr) + d;
      } else {
        d -= straightZ;
        a = Math.min(1, d / arcLen) * Math.PI * 0.5;
        x = cx - (sx - cr) - Math.cos(a) * cr;
        z = (sz - cr) + Math.sin(a) * cr;
      }

      var normX = Math.abs(x - cx) / Math.max(0.001, sx);
      var flare = normX > 0.72 ? this.endBulge * Math.pow((normX - 0.72) / 0.28, 2) : 0;
      return target.set(x, this.yPos + flare, z);
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Instancing Helpers (Three.js r128 core only)
  // Coordinate convention around X axis:
  //   At azimuth phi: world y = R * cos(phi), world z = R * sin(phi).
  //   2D Shape coords (sx, sy) mapped via rotateY(+PI/2) -> (x=depth, y=sy, z=-sx),
  //   so sx = -R * sin(phi), sy = R * cos(phi) aligns identically with rx = phi!
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function clampT(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) return 0;
    if (u > 1.2) return 1.2;
    return u;
  }

  // Merge an array of BufferGeometries (positions + normals) without BufferGeometryUtils
  function mergeGeometries(geos) {
    var list = [];
    var totalVerts = 0;
    var i, g, posAttr;

    for (i = 0; i < geos.length; i++) {
      if (!geos[i]) continue;
      g = geos[i].index ? geos[i].toNonIndexed() : geos[i].clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      posAttr = g.attributes.position;
      if (!posAttr || posAttr.count === 0) continue;
      list.push(g);
      totalVerts += posAttr.count;
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < list.length; i++) {
      g = list[i];
      var pArr = g.attributes.position.array;
      var nArr = g.attributes.normal.array;
      positions.set(pArr, offset);
      normals.set(nArr, offset);
      offset += pArr.length;
      g.dispose();
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    return merged;
  }

  // Lathe around world X axis from CCW [r, x] profile loop (smaller x = bottom, larger x = top)
  function buildLatheX(profileRX, segments) {
    var pts = [];
    for (var i = 0; i < profileRX.length; i++) {
      pts.push(new THREE.Vector2(profileRX[i][0], profileRX[i][1]));
    }
    var geo = new THREE.LatheGeometry(pts, segments || 48);
    geo.rotateZ(-Math.PI * 0.5);
    return geo;
  }

  // Chamfered coaxial ring along X in [x0, x1] with radii [rIn, rOut]
  function createRingLatheX(rIn, rOut, x0, x1, chamfer, segments) {
    var c = Math.min(chamfer || 0.018, (rOut - rIn) * 0.22, (x1 - x0) * 0.22);
    var prof = [
      [rIn + c, x0],
      [rOut - c, x0],
      [rOut, x0 + c],
      [rOut, x1 - c],
      [rOut - c, x1],
      [rIn + c, x1],
      [rIn, x1 - c],
      [rIn, x0 + c],
      [rIn + c, x0]
    ];
    return buildLatheX(prof, segments || 48);
  }

  // 2D circular Shape (CCW) or hole Path (CW) centered at world (yC, zC) -> shape (-zC, yC)
  function makeCircleContour(yC, zC, r, segs, isHole) {
    var path = isHole ? new THREE.Path() : new THREE.Shape();
    var sxC = -zC;
    var syC = yC;
    for (var i = 0; i <= segs; i++) {
      var phi = (isHole ? -1 : 1) * (i / segs) * Math.PI * 2;
      var sx = sxC - Math.sin(phi) * r;
      var sy = syC + Math.cos(phi) * r;
      if (i === 0) path.moveTo(sx, sy);
      else path.lineTo(sx, sy);
    }
    path.closePath();
    return path;
  }

  // 2D elliptical Shape (CCW) or hole Path (CW), major axis a along Y, minor axis b along Z
  function makeEllipseContour(a, b, segs, isHole) {
    var path = isHole ? new THREE.Path() : new THREE.Shape();
    for (var i = 0; i <= segs; i++) {
      var phi = (isHole ? -1 : 1) * (i / segs) * Math.PI * 2;
      var sx = -Math.sin(phi) * b;
      var sy = Math.cos(phi) * a;
      if (i === 0) path.moveTo(sx, sy);
      else path.lineTo(sx, sy);
    }
    path.closePath();
    return path;
  }

  // Extrude a 2D shape along world +X spanning strictly [x0, x1]
  function extrudeShapeX(shape, x0, x1, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var span = x1 - x0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && span > bevelThickness * 2.2;
    var depth = bevelEnabled ? span - bevelThickness * 2 : span;

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSegments: bevelEnabled ? (opts.bevelSegments || 2) : 0,
      curveSegments: opts.curveSegments || 1
    });
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0 + (bevelEnabled ? bevelThickness : 0), 0, 0);
    return geo;
  }

  // Annular disc with optional bolt/lightening hole circles extruded along X in [x0, x1]
  function createPerforatedRingX(rIn, rOut, x0, x1, holeList, opts) {
    opts = opts || {};
    var bSize = opts.bevelSize || 0;
    var bThick = opts.bevelThickness || 0;
    var useBevel = bSize > 0 && bThick > 0 && (x1 - x0) > bThick * 2.2;
    var adjOut = useBevel ? rOut - bSize : rOut;
    var adjIn = useBevel ? rIn + bSize : rIn;

    var shape = makeCircleContour(0, 0, adjOut, opts.outerSegs || 48, false);
    if (adjIn > 0.02) {
      shape.holes.push(makeCircleContour(0, 0, adjIn, opts.innerSegs || 36, true));
    }
    if (holeList) {
      for (var i = 0; i < holeList.length; i++) {
        var h = holeList[i];
        var hr = h.r + (useBevel ? bSize : 0);
        shape.holes.push(makeCircleContour(h.y, h.z, hr, h.segs || 10, true));
      }
    }
    return extrudeShapeX(shape, x0, x1, opts);
  }

  // True 3D toothed gear ring along X (external or internal teeth)
  function createGearRingX(rInner, rOuter, teethCount, rRoot, rTip, isInternal, x0, x1, boltHoles, opts) {
    opts = opts || {};
    var bSize = opts.bevelSize || 0;
    var bThick = opts.bevelThickness || 0;
    var useBevel = bSize > 0 && bThick > 0 && (x1 - x0) > bThick * 2.2;
    var step = (Math.PI * 2) / teethCount;
    var shape, i, basePhi, p0, p1, p2, p3;

    if (!isInternal) {
      // External teeth around outer perimeter (CCW)
      shape = new THREE.Shape();
      var rt = useBevel ? rTip - bSize : rTip;
      var rr = useBevel ? rRoot - bSize : rRoot;
      for (i = 0; i < teethCount; i++) {
        basePhi = i * step;
        p0 = basePhi;
        p1 = basePhi + step * 0.22;
        p2 = basePhi + step * 0.50;
        p3 = basePhi + step * 0.72;
        if (i === 0) shape.moveTo(-Math.sin(p0) * rr, Math.cos(p0) * rr);
        else shape.lineTo(-Math.sin(p0) * rr, Math.cos(p0) * rr);
        shape.lineTo(-Math.sin(p1) * rt, Math.cos(p1) * rt);
        shape.lineTo(-Math.sin(p2) * rt, Math.cos(p2) * rt);
        shape.lineTo(-Math.sin(p3) * rr, Math.cos(p3) * rr);
      }
      shape.closePath();
      shape.holes.push(makeCircleContour(0, 0, rInner + (useBevel ? bSize : 0), 48, true));
    } else {
      // Circular outer perimeter (CCW) with internal toothed bore (CW)
      shape = makeCircleContour(0, 0, rOuter - (useBevel ? bSize : 0), 48, false);
      var innerPath = new THREE.Path();
      var irt = useBevel ? rTip + bSize : rTip;
      var irr = useBevel ? rRoot + bSize : rRoot;
      for (i = 0; i < teethCount; i++) {
        basePhi = -i * step;
        p0 = basePhi;
        p1 = basePhi - step * 0.22;
        p2 = basePhi - step * 0.50;
        p3 = basePhi - step * 0.72;
        if (i === 0) innerPath.moveTo(-Math.sin(p0) * irr, Math.cos(p0) * irr);
        else innerPath.lineTo(-Math.sin(p0) * irr, Math.cos(p0) * irr);
        innerPath.lineTo(-Math.sin(p1) * irt, Math.cos(p1) * irt);
        innerPath.lineTo(-Math.sin(p2) * irt, Math.cos(p2) * irt);
        innerPath.lineTo(-Math.sin(p3) * irr, Math.cos(p3) * irr);
      }
      innerPath.closePath();
      shape.holes.push(innerPath);
    }

    if (boltHoles) {
      for (i = 0; i < boltHoles.length; i++) {
        var bh = boltHoles[i];
        shape.holes.push(makeCircleContour(bh.y, bh.z, bh.r + (useBevel ? bSize : 0), bh.segs || 10, true));
      }
    }
    return extrudeShapeX(shape, x0, x1, opts);
  }

  // Arc sector extruded along X (phi0 to phi1, radii rIn to rOut)
  function createArcRingX(rIn, rOut, phi0, phi1, x0, x1, segs, opts) {
    opts = opts || {};
    var shape = new THREE.Shape();
    var i, phi;
    for (i = 0; i <= segs; i++) {
      phi = phi0 + (i / segs) * (phi1 - phi0);
      var ox = -Math.sin(phi) * rOut;
      var oy = Math.cos(phi) * rOut;
      if (i === 0) shape.moveTo(ox, oy);
      else shape.lineTo(ox, oy);
    }
    for (i = segs; i >= 0; i--) {
      phi = phi0 + (i / segs) * (phi1 - phi0);
      shape.lineTo(-Math.sin(phi) * rIn, Math.cos(phi) * rIn);
    }
    shape.closePath();
    return extrudeShapeX(shape, x0, x1, opts);
  }

  // Build an InstancedMesh from items: { x, y, z, sx, sy, sz, rx, ry, rz, quat }
  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      _pos.set(it.x || 0, it.y || 0, it.z || 0);
      if (it.quat) {
        _quat.copy(it.quat);
      } else if (it.rx || it.ry || it.rz) {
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

  // Reusable primitive geometries (aligned along X where convenient)
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_X = new THREE.CylinderGeometry(1, 1, 1, 12);
  GEO_CYL_X.rotateZ(-Math.PI * 0.5);
  var GEO_HEX_X = new THREE.CylinderGeometry(1, 1, 1, 6);
  GEO_HEX_X.rotateZ(-Math.PI * 0.5);
  var GEO_BOLT_HEAD_X = (function () {
    var outer = createRingLatheX(0.052, 0.105, -0.055, 0.055, 0.012, 12);
    var cap = createRingLatheX(0.002, 0.055, -0.055, -0.008, 0.005, 8);
    return mergeGeometries([outer, cap]);
  })();

  // Helper to populate a bolt circle along X
  function pushBoltCircle(items, x, radius, count, startAngle, scaleR, scaleL) {
    var sr = scaleR || 1;
    var sl = scaleL || 1;
    var a0 = startAngle || 0;
    for (var i = 0; i < count; i++) {
      var phi = a0 + (i / count) * Math.PI * 2;
      items.push({
        x: x,
        y: Math.cos(phi) * radius,
        z: Math.sin(phi) * radius,
        sx: sl,
        sy: sr,
        sz: sr
      });
    }
  }

  // Shared master radii (overall closed length 8.20 [-4.10..+4.10], outer fin dia 8.48)
  var R_BORE = 0.90;
  var R_HOUSING_IN = 3.46;
  var R_HOUSING_OUT = 3.78;
  var R_FIN_TIP = 4.24;

  // ===========================================================================
  // 1. HOUSING #1: Rear Finned Driver Cover & Bulkhead Connector Boss
  //    Closed X: [-4.10, -2.86] | Explode ex: [-9.50, 0, 0]
  // ===========================================================================
  function buildRearHousing() {
    var group = new THREE.Group();
    group.name = 'Housing_Rear_Cover';

    // Machined aluminum rear end-cap + skirt barrel (CCW [r, x] profile)
    var shellProfile = [
      [0.92, -4.08],
      [1.30, -4.08],
      [1.34, -4.04],
      [1.34, -4.02],
      [3.60, -4.02],
      [3.78, -3.86],
      [3.78, -3.05],
      [3.98, -3.03],
      [4.02, -2.99],
      [4.02, -2.88],
      [3.99, -2.86],
      [3.48, -2.86],
      [3.46, -2.89],
      [3.46, -3.83],
      [3.42, -3.85],
      [0.95, -3.85],
      [0.92, -3.88],
      [0.92, -4.08]
    ];
    group.add(enableShadows(new THREE.Mesh(buildLatheX(shellProfile, 48), MAT.aluBody)));

    // Bright CNC-machined flange step ring & hollow bore collar accent
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.78, 4.025, -3.02, -2.865, 0.014, 48),
      MAT.aluBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.00, 1.33, -4.095, -4.02, 0.014, 36),
      MAT.aluBright
    )));

    // Elastomer hollow-bore cable grommet & front mating O-ring
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(0.90, 1.00, -4.10, -3.86, 0.012, 32),
      MAT.darkSeal
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.54, 3.60, -2.875, -2.858, 0.005, 48),
      MAT.darkSeal
    )));

    // 36 External longitudinal cooling fins (matching main barrel fin pitch)
    var finItems = [];
    var finCount = 36;
    for (var fi = 0; fi < finCount; fi++) {
      var phi = (fi / finCount) * Math.PI * 2;
      // Leave clearance at top (+Y, phi ~ 0) for bulkhead connector boss
      if (fi === 0 || fi === 1 || fi === finCount - 1) continue;
      finItems.push({
        x: -3.45,
        y: Math.cos(phi) * 3.99,
        z: Math.sin(phi) * 3.99,
        rx: phi,
        sx: 0.78,
        sy: 0.48,
        sz: 0.088
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluSlate, finItems));

    // 12 Radial rear-face cooling / stiffening ribs
    var ribItems = [];
    for (var ri = 0; ri < 12; ri++) {
      var rPhi = (ri / 12) * Math.PI * 2;
      ribItems.push({
        x: -4.055,
        y: Math.cos(rPhi) * 2.42,
        z: Math.sin(rPhi) * 2.42,
        rx: rPhi,
        sx: 0.075,
        sy: 1.96,
        sz: 0.12
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluSlate, ribItems));

    // Recessed concentric ring trim on rear cover face
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.30, 3.52, -4.075, -4.01, 0.012, 48),
      MAT.aluBright
    )));

    // Top radial Power & Fieldbus Bulkhead Connector Boss (within R <= 4.28)
    var bossGroup = new THREE.Group();
    bossGroup.add(enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.56, 1.06),
      MAT.aluSlate
    )));
    bossGroup.position.set(-3.46, 3.96, 0);

    // Dual circular push-pull industrial bulkhead connectors (Power + CAN/Bus)
    var connGeo = new THREE.CylinderGeometry(0.18, 0.19, 0.18, 16);
    var connInnerGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.19, 14);
    var zOffsets = [-0.26, 0.26];
    var pinItems = [];
    for (var ci = 0; ci < 2; ci++) {
      var cShell = enableShadows(new THREE.Mesh(connGeo, MAT.aluBright));
      cShell.position.set(0, 0.26, zOffsets[ci]);
      bossGroup.add(cShell);

      var cCore = enableShadows(new THREE.Mesh(connInnerGeo, MAT.darkSeal));
      cCore.position.set(0, 0.27, zOffsets[ci]);
      bossGroup.add(cCore);

      var nPins = ci === 0 ? 3 : 4;
      for (var pi = 0; pi < nPins; pi++) {
        var pa = (pi / nPins) * Math.PI * 2 + 0.4;
        pinItems.push({
          x: -3.46 + Math.cos(pa) * 0.062,
          y: 4.28,
          z: zOffsets[ci] + Math.sin(pa) * 0.062,
          rz: Math.PI * 0.5,
          sx: 0.08,
          sy: 0.018,
          sz: 0.018
        });
      }
    }
    group.add(bossGroup);
    group.add(buildInstanced(GEO_CYL_X, MAT.gold, pinItems));

    // 12 Flange M5 socket-head bolts
    var rearBolts = [];
    pushBoltCircle(rearBolts, -3.05, 3.88, 12, Math.PI / 12, 0.85, 0.9);
    group.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, rearBolts));

    return group;
  }

  // ===========================================================================
  // 2. DRV: Annular Motor Driver & FOC Controller PCB
  //    Closed X: [-3.78, -2.92] | Explode ex: [-7.94, 0, 0]
  // ===========================================================================
  function buildDriverPcb() {
    var group = new THREE.Group();
    group.name = 'Annular_Driver_PCB';

    // Mounting screw holes at outer & inner perimeter
    var holes = [];
    var i, phi;
    for (i = 0; i < 6; i++) {
      phi = (i / 6) * Math.PI * 2 + Math.PI / 6;
      holes.push({ y: Math.cos(phi) * 3.16, z: Math.sin(phi) * 3.16, r: 0.095, segs: 10 });
    }
    for (i = 0; i < 4; i++) {
      phi = (i / 4) * Math.PI * 2 + Math.PI / 4;
      holes.push({ y: Math.cos(phi) * 1.24, z: Math.sin(phi) * 1.24, r: 0.075, segs: 10 });
    }

    // 3-layer FR4 + green-teal solder mask annular board: x in [-3.36, -3.18]
    group.add(enableShadows(new THREE.Mesh(
      createPerforatedRingX(1.08, 3.36, -3.36, -3.32, holes, { outerSegs: 48, innerSegs: 36 }),
      MAT.pcbMask
    )));
    group.add(enableShadows(new THREE.Mesh(
      createPerforatedRingX(1.085, 3.355, -3.32, -3.22, holes, { outerSegs: 48, innerSegs: 36 }),
      MAT.pcbCore
    )));
    group.add(enableShadows(new THREE.Mesh(
      createPerforatedRingX(1.08, 3.36, -3.22, -3.18, holes, { outerSegs: 48, innerSegs: 36 }),
      MAT.pcbMask
    )));

    // Heavy exposed concentric copper DC-link power rails on both sides
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(2.94, 3.04, -3.372, -3.358, 0.003, 48),
      MAT.copperBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(2.22, 2.30, -3.372, -3.358, 0.003, 48),
      MAT.copperBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.42, 1.49, -3.372, -3.358, 0.003, 40),
      MAT.gold
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(2.86, 2.98, -3.182, -3.168, 0.003, 48),
      MAT.copperBright
    )));

    // Gold mounting rings + 6 brass hex standoffs on front (+X) face: [-3.18, -2.93]
    var padRings = [];
    var standoffs = [];
    for (i = 0; i < 6; i++) {
      phi = (i / 6) * Math.PI * 2 + Math.PI / 6;
      var py = Math.cos(phi) * 3.16;
      var pz = Math.sin(phi) * 3.16;
      padRings.push({ x: -3.364, y: py, z: pz, sx: 0.012, sy: 0.145, sz: 0.145 });
      standoffs.push({ x: -3.055, y: py, z: pz, sx: 0.25, sy: 0.14, sz: 0.14 });
    }
    group.add(buildInstanced(GEO_CYL_X, MAT.gold, padRings));
    group.add(buildInstanced(GEO_HEX_X, MAT.brass, standoffs));

    // --- 3-Phase Inverter Power Stage (12 Power MOSFETs + 3 Shunts + 3 Gate Drivers) ---
    var mosBodies = [];
    var mosPads = [];
    var mosLeads = [];
    var shuntBodies = [];
    var gateBodies = [];
    var lugCopper = [];
    var lugScrews = [];

    for (var phase = 0; phase < 3; phase++) {
      var basePhi = (phase * 2 * Math.PI) / 3 - Math.PI / 6;

      // 4 D2PAK power MOSFETs per phase (2 high-side + 2 low-side)
      for (var m = 0; m < 4; m++) {
        var mPhi = basePhi + (m - 1.5) * 0.175;
        var rMos = 1.94;
        var my = Math.cos(mPhi) * rMos;
        var mz = Math.sin(mPhi) * rMos;

        mosPads.push({
          x: -3.372,
          y: Math.cos(mPhi) * (rMos + 0.02),
          z: Math.sin(mPhi) * (rMos + 0.02),
          rx: mPhi,
          sx: 0.018,
          sy: 0.36,
          sz: 0.28
        });
        mosBodies.push({
          x: -3.435,
          y: my,
          z: mz,
          rx: mPhi,
          sx: 0.12,
          sy: 0.27,
          sz: 0.24
        });
        // Exposed metallic drain tab + 3 source/gate leads
        mosLeads.push({
          x: -3.41,
          y: Math.cos(mPhi) * (rMos + 0.165),
          z: Math.sin(mPhi) * (rMos + 0.165),
          rx: mPhi,
          sx: 0.055,
          sy: 0.06,
          sz: 0.22
        });
        for (var l = -1; l <= 1; l++) {
          var lOff = l * 0.072;
          var rLead = rMos - 0.17;
          mosLeads.push({
            x: -3.392,
            y: Math.cos(mPhi) * rLead - Math.sin(mPhi) * lOff,
            z: Math.sin(mPhi) * rLead + Math.cos(mPhi) * lOff,
            rx: mPhi,
            sx: 0.048,
            sy: 0.085,
            sz: 0.028
          });
        }
      }

      // Low-ohm metallic current-sense shunt resistor per phase
      var sPhi = basePhi + 0.42;
      shuntBodies.push({
        x: -3.40,
        y: Math.cos(sPhi) * 1.96,
        z: Math.sin(sPhi) * 1.96,
        rx: sPhi,
        sx: 0.07,
        sy: 0.24,
        sz: 0.13
      });
      mosLeads.push({
        x: -3.395,
        y: Math.cos(sPhi) * 2.09,
        z: Math.sin(sPhi) * 2.09,
        rx: sPhi,
        sx: 0.072,
        sy: 0.05,
        sz: 0.135
      });
      mosLeads.push({
        x: -3.395,
        y: Math.cos(sPhi) * 1.83,
        z: Math.sin(sPhi) * 1.83,
        rx: sPhi,
        sx: 0.072,
        sy: 0.05,
        sz: 0.135
      });

      // Gate-driver IC per phase near inner circle
      var gPhi = basePhi;
      gateBodies.push({
        x: -3.405,
        y: Math.cos(gPhi) * 1.48,
        z: Math.sin(gPhi) * 1.48,
        rx: gPhi,
        sx: 0.075,
        sy: 0.22,
        sz: 0.22
      });

      // Heavy copper motor-phase busbar lugs on +X (motor-facing) side: [-3.18, -2.94]
      var lugPhi = basePhi;
      lugCopper.push({
        x: -3.065,
        y: Math.cos(lugPhi) * 2.58,
        z: Math.sin(lugPhi) * 2.58,
        rx: lugPhi,
        sx: 0.23,
        sy: 0.26,
        sz: 0.34
      });
      lugScrews.push({
        x: -2.95,
        y: Math.cos(lugPhi) * 2.58,
        z: Math.sin(lugPhi) * 2.58,
        sx: 0.65,
        sy: 0.68,
        sz: 0.68
      });
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, mosPads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPkg, mosBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.solderPin, mosLeads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelBright || MAT.steelChrome, shuntBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.icPkg, gateBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperWire, lugCopper));
    group.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, lugScrews));

    // --- 10 Radial Aluminum Electrolytic Bulk DC-Link Capacitors: x in [-3.78, -3.36] ---
    var capSleeves = [];
    var capTops = [];
    var capVents = [];
    var capAngles = [
      -2.78, -2.42, -2.06, -1.70,
      -0.86, -0.50,
       0.46,  0.82,
       1.78,  2.14
    ];
    for (i = 0; i < capAngles.length; i++) {
      phi = capAngles[i];
      var rCap = 2.66;
      var cy = Math.cos(phi) * rCap;
      var cz = Math.sin(phi) * rCap;
      capSleeves.push({ x: -3.56, y: cy, z: cz, sx: 0.38, sy: 0.235, sz: 0.235 });
      capTops.push({ x: -3.76, y: cy, z: cz, sx: 0.036, sy: 0.215, sz: 0.215 });
      // Stamped K-vent cross marks on aluminum can top
      capVents.push({ x: -3.779, y: cy, z: cz, rx: phi, sx: 0.006, sy: 0.28, sz: 0.022 });
      capVents.push({ x: -3.779, y: cy, z: cz, rx: phi + Math.PI * 0.5, sx: 0.006, sy: 0.28, sz: 0.022 });
    }
    group.add(buildInstanced(GEO_CYL_X, MAT.capSleeve, capSleeves));
    group.add(buildInstanced(GEO_CYL_X, MAT.capCan, capTops));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluSlate, capVents));

    // --- FOC Control MCU (QFP-64) + 3 Shielded Ferrite Inductors + Shrouded Connectors ---
    var mcuPhi = 1.32;
    var mcuY = Math.cos(mcuPhi) * 2.58;
    var mcuZ = Math.sin(mcuPhi) * 2.58;
    var mcuMesh = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.44), MAT.icPkg));
    mcuMesh.position.set(-3.405, mcuY, mcuZ);
    mcuMesh.rotation.x = mcuPhi;
    group.add(mcuMesh);

    // QFP gull-wing pin rows around MCU
    var qfpPins = [];
    for (var side = 0; side < 4; side++) {
      var sAng = mcuPhi + side * Math.PI * 0.5;
      for (var pk = -4; pk <= 4; pk++) {
        var tanOff = pk * 0.044;
        qfpPins.push({
          x: -3.388,
          y: mcuY + Math.cos(sAng) * 0.245 - Math.sin(sAng) * tanOff,
          z: mcuZ + Math.sin(sAng) * 0.245 + Math.cos(sAng) * tanOff,
          rx: sAng,
          sx: 0.036,
          sy: 0.055,
          sz: 0.018
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.solderPin, qfpPins));

    // 3 Shielded ferrite power inductors (onboard DC-DC buck converters)
    var indBodies = [];
    var indCaps = [];
    var indPhis = [2.56, 2.84, -1.26];
    for (i = 0; i < indPhis.length; i++) {
      phi = indPhis[i];
      var iy = Math.cos(phi) * 2.62;
      var iz = Math.sin(phi) * 2.62;
      indBodies.push({ x: -3.48, y: iy, z: iz, rx: phi, sx: 0.22, sy: 0.28, sz: 0.28 });
      indCaps.push({ x: -3.592, y: iy, z: iz, rx: phi, sx: 0.012, sy: 0.18, sz: 0.18 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.ferrite, indBodies));
    group.add(buildInstanced(GEO_CYL_X, MAT.aluSlate, indCaps));

    // 2 Shrouded wire-to-board header connectors (top +Y facing rear bulkhead)
    var connPhis = [-0.08, 0.14];
    var connHousings = [];
    var connPins = [];
    for (i = 0; i < connPhis.length; i++) {
      phi = connPhis[i];
      var rConn = 2.66;
      var cy2 = Math.cos(phi) * rConn;
      var cz2 = Math.sin(phi) * rConn;
      connHousings.push({ x: -3.49, y: cy2, z: cz2, rx: phi, sx: 0.25, sy: 0.24, sz: 0.44 });
      for (var cp = -2; cp <= 2; cp++) {
        connPins.push({
          x: -3.52,
          y: cy2 - Math.sin(phi) * (cp * 0.068),
          z: cz2 + Math.cos(phi) * (cp * 0.068),
          sx: 0.16,
          sy: 0.016,
          sz: 0.016
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.connBody, connHousings));
    group.add(buildInstanced(GEO_CYL_X, MAT.gold, connPins));

    // Dense ring of SMD MLCC decoupling capacitors + tiny status LED
    var smdBodies = [];
    var smdEnds = [];
    for (i = 0; i < 42; i++) {
      phi = (i / 42) * Math.PI * 2;
      if (i % 7 === 0) continue;
      var rSmd = (i % 2 === 0) ? 1.66 : 2.34;
      var sy = Math.cos(phi) * rSmd;
      var sz = Math.sin(phi) * rSmd;
      smdBodies.push({ x: -3.392, y: sy, z: sz, rx: phi, sx: 0.056, sy: 0.075, sz: 0.11 });
      smdEnds.push({
        x: -3.392,
        y: sy - Math.sin(phi) * 0.062,
        z: sz + Math.cos(phi) * 0.062,
        rx: phi,
        sx: 0.058,
        sy: 0.078,
        sz: 0.026
      });
      smdEnds.push({
        x: -3.392,
        y: sy + Math.sin(phi) * 0.062,
        z: sz - Math.cos(phi) * 0.062,
        rx: phi,
        sx: 0.058,
        sy: 0.078,
        sz: 0.026
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBody, smdBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.solderPin, smdEnds));

    // Tiny green status LED near MCU
    var led = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.06), MAT.ledGreen));
    led.position.set(-3.39, Math.cos(1.62) * 2.38, Math.sin(1.62) * 2.38);
    led.rotation.x = 1.62;
    group.add(led);

    return group;
  }

  // ===========================================================================
  // 3 & 11. ENC: Dual Optical/Magnetic Encoders (Motor-Side & Output-Side)
  //         Each has a rotating dual-track code wheel + stationary readhead(s)
  //         onExplode(t) gently parts readhead & code wheel for full visibility
  // ===========================================================================
  function buildEncoder(isOutput) {
    var group = new THREE.Group();
    group.name = isOutput ? 'Output_Side_Encoder' : 'Motor_Side_Encoder';

    // Axial ranges (closed):
    //   Motor-side:  readhead [-2.78, -2.58], code wheel [-2.52, -2.32]
    //   Output-side: readhead [+3.42, +3.60], code wheel [+3.66, +3.86]
    var rhX0 = isOutput ? 3.42 : -2.78;
    var rhX1 = isOutput ? 3.60 : -2.58;
    var whX0 = isOutput ? 3.66 : -2.52;
    var whX1 = isOutput ? 3.86 : -2.32;
    var discMid = (whX0 + whX1) * 0.5;

    var rHubIn = isOutput ? 1.15 : 1.05;
    var rHubOut = isOutput ? 1.62 : 1.54;
    var rDiscOut = isOutput ? 2.76 : 2.52;
    var rBracketIn = isOutput ? 2.86 : 2.66;
    var rBracketOut = 3.36;

    // --- Sub-group A: Stationary Readhead Carrier & Sensor Module(s) ---
    var readheadGrp = new THREE.Group();
    readheadGrp.name = isOutput ? 'Output_Enc_Readhead' : 'Motor_Enc_Readhead';

    var arcSpan = isOutput ? Math.PI * 0.85 : Math.PI * 0.68;
    var rhHeadPhis = isOutput ? [0, Math.PI] : [0];

    for (var hIdx = 0; hIdx < rhHeadPhis.length; hIdx++) {
      var hPhi = rhHeadPhis[hIdx];
      var subSpan = isOutput ? Math.PI * 0.34 : arcSpan;
      // Arched aluminum mounting carrier bracket fixed to housing inner wall
      readheadGrp.add(enableShadows(new THREE.Mesh(
        createArcRingX(rBracketIn, rBracketOut, hPhi - subSpan * 0.5, hPhi + subSpan * 0.5, rhX0, rhX1 - 0.04, 18, {
          bevelSize: 0.01, bevelThickness: 0.01
        }),
        MAT.aluBright
      )));

      // Cantilevered readhead sensor arm reaching radially inward over the code disc tracks
      var rArmMid = (rHubOut + 0.16 + rBracketIn + 0.10) * 0.5;
      var armLen = (rBracketIn + 0.12) - (rHubOut + 0.14);
      var rhBox = enableShadows(new THREE.Mesh(
        new THREE.BoxGeometry(rhX1 - rhX0 - 0.03, armLen, 0.54),
        MAT.encHead
      ));
      rhBox.position.set((rhX0 + rhX1) * 0.5 - 0.01, Math.cos(hPhi) * rArmMid, Math.sin(hPhi) * rArmMid);
      rhBox.rotation.x = hPhi;
      readheadGrp.add(rhBox);

      // Mini green sensor PCB backing on -X side of readhead
      var rhPcb = enableShadows(new THREE.Mesh(
        new THREE.BoxGeometry(0.035, armLen - 0.08, 0.46),
        MAT.pcbMask
      ));
      rhPcb.position.set(rhX0 + 0.012, Math.cos(hPhi) * rArmMid, Math.sin(hPhi) * rArmMid);
      rhPcb.rotation.x = hPhi;
      readheadGrp.add(rhPcb);

      // Dual optical/magnetic read window facing +X toward the code wheel
      var rInnerTrack = rHubOut + (rDiscOut - rHubOut) * 0.34;
      var rOuterTrack = rHubOut + (rDiscOut - rHubOut) * 0.78;
      var winGeo = new THREE.BoxGeometry(0.032, 0.24, 0.30);
      var win1 = enableShadows(new THREE.Mesh(winGeo, MAT.gold));
      win1.position.set(rhX1 - 0.014, Math.cos(hPhi) * rOuterTrack, Math.sin(hPhi) * rOuterTrack);
      win1.rotation.x = hPhi;
      readheadGrp.add(win1);

      var win2 = enableShadows(new THREE.Mesh(winGeo, MAT.gold));
      win2.position.set(rhX1 - 0.014, Math.cos(hPhi) * rInnerTrack, Math.sin(hPhi) * rInnerTrack);
      win2.rotation.x = hPhi;
      readheadGrp.add(win2);

      // Flexible amber FPC signal ribbon curving from readhead to outer edge
      var fpc = enableShadows(new THREE.Mesh(
        createArcRingX(rBracketOut - 0.14, rBracketOut - 0.04, hPhi + 0.06, hPhi + 0.42, rhX0 + 0.03, rhX0 + 0.11, 10),
        MAT.kapton
      ));
      readheadGrp.add(fpc);

      // Tiny green alignment LED on readhead
      var rhLed = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.07), MAT.ledGreen));
      rhLed.position.set(rhX0 + 0.01, Math.cos(hPhi + 0.06) * (rBracketIn - 0.08), Math.sin(hPhi + 0.06) * (rBracketIn - 0.08));
      rhLed.rotation.x = hPhi;
      readheadGrp.add(rhLed);

      // Bracket mounting screws
      var brkScrews = [
        { x: rhX0 + 0.02, y: Math.cos(hPhi - subSpan * 0.36) * (rBracketIn + 0.24), z: Math.sin(hPhi - subSpan * 0.36) * (rBracketIn + 0.24), sx: 0.7, sy: 0.72, sz: 0.72 },
        { x: rhX0 + 0.02, y: Math.cos(hPhi + subSpan * 0.36) * (rBracketIn + 0.24), z: Math.sin(hPhi + subSpan * 0.36) * (rBracketIn + 0.24), sx: 0.7, sy: 0.72, sz: 0.72 }
      ];
      readheadGrp.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, brkScrews));
    }

    // --- Sub-group B: Rotating High-Resolution Code Wheel ---
    var wheelGrp = new THREE.Group();
    wheelGrp.name = isOutput ? 'Output_Enc_CodeWheel' : 'Motor_Enc_CodeWheel';

    // Machined aluminum clamping hub ring
    wheelGrp.add(enableShadows(new THREE.Mesh(
      createRingLatheX(rHubIn, rHubOut, whX0, whX1, 0.016, 40),
      MAT.aluBright
    )));
    // Hub mounting bolts
    var hubBolts = [];
    pushBoltCircle(hubBolts, whX0 + 0.02, (rHubIn + rHubOut) * 0.5, isOutput ? 8 : 6, 0, 0.62, 0.65);
    wheelGrp.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, hubBolts));

    // Specular dark-slate optical/magnetic code disc substrate
    wheelGrp.add(enableShadows(new THREE.Mesh(
      createRingLatheX(rHubOut - 0.02, rDiscOut, discMid - 0.042, discMid + 0.042, 0.008, 48),
      MAT.encDisc
    )));

    // Gold hairline separation ring between outer incremental & inner absolute code tracks
    var rMidTrack = rHubOut + (rDiscOut - rHubOut) * 0.54;
    wheelGrp.add(enableShadows(new THREE.Mesh(
      createRingLatheX(rMidTrack - 0.025, rMidTrack + 0.025, discMid - 0.048, discMid + 0.048, 0.002, 48),
      MAT.gold
    )));

    // Etched radial optical grating ticks (visible on both faces of the code wheel!)
    var outerTicks = [];
    var innerTicks = [];
    var outerCount = isOutput ? 96 : 84;
    var innerCount = isOutput ? 48 : 42;
    var rOutCenter = rHubOut + (rDiscOut - rHubOut) * 0.78;
    var outTickLen = (rDiscOut - rHubOut) * 0.30;
    var rInCenter = rHubOut + (rDiscOut - rHubOut) * 0.30;
    var inTickLen = (rDiscOut - rHubOut) * 0.28;
    var i, phi;

    for (i = 0; i < outerCount; i++) {
      phi = (i / outerCount) * Math.PI * 2;
      outerTicks.push({
        x: discMid,
        y: Math.cos(phi) * rOutCenter,
        z: Math.sin(phi) * rOutCenter,
        rx: phi,
        sx: 0.098,
        sy: outTickLen,
        sz: 0.028
      });
    }
    for (i = 0; i < innerCount; i++) {
      // Pseudo-random binary Vernier / absolute code track pattern
      if (((i * 7 + 3) % 5) === 0) continue;
      phi = (i / innerCount) * Math.PI * 2;
      var lenMod = (i % 3 === 0) ? 1.0 : 0.72;
      innerTicks.push({
        x: discMid,
        y: Math.cos(phi) * rInCenter,
        z: Math.sin(phi) * rInCenter,
        rx: phi,
        sx: 0.098,
        sy: inTickLen * lenMod,
        sz: 0.052
      });
    }
    wheelGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.encTrack, outerTicks));
    wheelGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, innerTicks));

    group.add(readheadGrp);
    group.add(wheelGrp);

    // Gently separate readhead and code wheel during explode
    group.userData.onExplode = function (t) {
      var u = clampT(t);
      readheadGrp.position.x = -0.22 * u;
      wheelGrp.position.x = 0.22 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. BRAKE: Spring-Applied Power-Off Electromagnetic Holding Brake
  //    Closed X: [-2.22, -1.36] | Explode ex: [-6.16, 0, 0]
  //    onExplode(t) separates field-coil yoke (-0.36), armature (0), friction disc (+0.36)
  // ===========================================================================
  function buildElectromagneticBrake() {
    var group = new THREE.Group();
    group.name = 'Electromagnetic_Holding_Brake';

    // --- Sub-group A: Annular Field Coil Stator Yoke + Copper Coil + 8 Compression Springs ---
    var coilGrp = new THREE.Group();
    coilGrp.name = 'Brake_Field_Coil_Stator';

    // U-channel ferromagnetic steel yoke with open +X annular coil pocket: x in [-2.22, -1.78]
    var yokeProfile = [
      [1.50, -2.22],
      [3.30, -2.22],
      [3.32, -2.19],
      [3.32, -1.80],
      [3.29, -1.78],
      [2.96, -1.78],
      [2.94, -1.80],
      [2.94, -2.10],
      [2.91, -2.12],
      [1.77, -2.12],
      [1.74, -2.10],
      [1.74, -1.80],
      [1.72, -1.78],
      [1.50, -1.78],
      [1.48, -1.80],
      [1.48, -2.20],
      [1.50, -2.22]
    ];
    coilGrp.add(enableShadows(new THREE.Mesh(buildLatheX(yokeProfile, 48), MAT.steelDark)));

    // Insulating coil bobbin flange inside the U-channel
    coilGrp.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.75, 2.93, -2.115, -2.085, 0.005, 44),
      MAT.nomex
    )));

    // Multi-layer recessed copper electromagnetic field winding
    var coilRings = [];
    for (var cr = 0; cr < 5; cr++) {
      var r0 = 1.80 + cr * 0.215;
      var r1 = r0 + 0.195;
      coilRings.push(createRingLatheX(r0, r1, -2.085, -1.815, 0.022, 44));
    }
    coilGrp.add(enableShadows(new THREE.Mesh(mergeGeometries(coilRings), MAT.copperWire)));

    // Bright copper top wire-winding highlight bead
    coilGrp.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.84, 2.86, -1.825, -1.805, 0.008, 44),
      MAT.copperBright
    )));

    // 8 Helical compression springs seated around the yoke outer pole face (using HelixSpringCurve)
    var springCurve = new HelixSpringCurve(-1.90, 0.155, 0.072, 4.5);
    var springGeo = new THREE.TubeGeometry(springCurve, 34, 0.017, 6, false);
    var springItems = [];
    var pocketItems = [];
    var i, phi;
    for (i = 0; i < 8; i++) {
      phi = (i / 8) * Math.PI * 2 + Math.PI / 8;
      var sy = Math.cos(phi) * 3.12;
      var sz = Math.sin(phi) * 3.12;
      springItems.push({ x: 0, y: sy, z: sz });
      pocketItems.push({ x: -1.782, y: sy, z: sz, sx: 0.015, sy: 0.115, sz: 0.115 });
    }
    coilGrp.add(buildInstanced(springGeo, MAT.springSteel, springItems));
    coilGrp.add(buildInstanced(GEO_CYL_X, MAT.darkSeal, pocketItems));

    // 6 Outer mounting bolts around brake stator rear face
    var brakeBolts = [];
    pushBoltCircle(brakeBolts, -2.21, 3.12, 6, 0, 0.78, 0.75);
    coilGrp.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, brakeBolts));

    // --- Sub-group B: Floating Ground Steel Armature Plate: x in [-1.74, -1.62] ---
    var armatureGrp = new THREE.Group();
    armatureGrp.name = 'Brake_Armature_Plate';

    var armHoles = [];
    for (i = 0; i < 6; i++) {
      phi = (i / 6) * Math.PI * 2;
      armHoles.push({ y: Math.cos(phi) * 2.38, z: Math.sin(phi) * 2.38, r: 0.16, segs: 12 });
    }
    armatureGrp.add(enableShadows(new THREE.Mesh(
      createPerforatedRingX(1.54, 3.24, -1.74, -1.62, armHoles, {
        outerSegs: 48, innerSegs: 36, bevelSize: 0.014, bevelThickness: 0.014
      }),
      MAT.steelMachined
    )));

    // 3 Outer anti-rotation guide pin lugs on armature plate
    var guidePins = [];
    for (i = 0; i < 3; i++) {
      phi = (i / 3) * Math.PI * 2 + Math.PI / 6;
      guidePins.push({
        x: -1.68,
        y: Math.cos(phi) * 3.14,
        z: Math.sin(phi) * 3.14,
        sx: 0.14,
        sy: 0.075,
        sz: 0.075
      });
    }
    armatureGrp.add(buildInstanced(GEO_CYL_X, MAT.brass, guidePins));

    // --- Sub-group C: Splined Friction Rotor Disc + 12 Segmented Sintered Pads: x in [-1.58, -1.36] ---
    var frictionGrp = new THREE.Group();
    frictionGrp.name = 'Brake_Friction_Rotor';

    // Internally-splined steel hub collar coupled to motor hollow shaft
    frictionGrp.add(enableShadows(new THREE.Mesh(
      createGearRingX(1.05, 1.56, 18, 1.13, 1.05, true, -1.58, -1.36, null, {
        bevelSize: 0.01, bevelThickness: 0.01
      }),
      MAT.steelDark
    )));

    // Thin steel friction carrier web: x in [-1.51, -1.43]
    frictionGrp.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.54, 3.16, -1.51, -1.43, 0.01, 48),
      MAT.steelMachined
    )));

    // 12 Segmented sintered copper-composite friction pads on BOTH faces (radially grooved)
    var padGeo = createArcRingX(1.84, 3.10, -0.215, 0.215, -0.036, 0.036, 6, {
      bevelSize: 0.008, bevelThickness: 0.008
    });
    var padItems = [];
    var rivetItems = [];
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2;
      // Rear (-X) friction face pads
      padItems.push({ x: -1.544, y: 0, z: 0, rx: phi });
      // Front (+X) friction face pads
      padItems.push({ x: -1.396, y: 0, z: 0, rx: phi });
      // Twin brass mounting rivets per pad
      rivetItems.push({ x: -1.47, y: Math.cos(phi - 0.10) * 2.48, z: Math.sin(phi - 0.10) * 2.48, sx: 0.215, sy: 0.042, sz: 0.042 });
      rivetItems.push({ x: -1.47, y: Math.cos(phi + 0.10) * 2.48, z: Math.sin(phi + 0.10) * 2.48, sx: 0.215, sy: 0.042, sz: 0.042 });
    }
    frictionGrp.add(buildInstanced(padGeo, MAT.frictionPad, padItems));
    frictionGrp.add(buildInstanced(GEO_CYL_X, MAT.brass, rivetItems));

    group.add(coilGrp);
    group.add(armatureGrp);
    group.add(frictionGrp);

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      coilGrp.position.x = -0.36 * u;
      frictionGrp.position.x = 0.36 * u;
    };

    return group;
  }

  // ===========================================================================
  // 5. HOUSING #2: Main Finned Motor & Brake Barrel
  //    Closed X: [-2.82, +0.62] | Explode ex: [-3.72, 0, 0]
  // ===========================================================================
  function buildMainMotorHousing() {
    var group = new THREE.Group();
    group.name = 'Housing_Main_Finned_Barrel';

    // CNC-machined cylindrical motor barrel with front & rear bolted mating flanges
    var barrelProfile = [
      [3.48, -2.82],
      [3.99, -2.82],
      [4.02, -2.79],
      [4.02, -2.61],
      [3.99, -2.58],
      [3.78, -2.56],
      [3.78,  0.36],
      [3.99,  0.38],
      [4.02,  0.41],
      [4.02,  0.59],
      [3.99,  0.62],
      [3.48,  0.62],
      [3.46,  0.59],
      [3.46, -2.79],
      [3.48, -2.82]
    ];
    group.add(enableShadows(new THREE.Mesh(buildLatheX(barrelProfile, 48), MAT.aluBody)));

    // Bright machined flange rings at both ends + dark O-ring sealing grooves
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.78, 4.025, -2.815, -2.585, 0.015, 48),
      MAT.aluBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.78, 4.025, 0.385, 0.615, 0.015, 48),
      MAT.aluBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.54, 3.60, 0.605, 0.622, 0.005, 48),
      MAT.darkSeal
    )));

    // Internal machined stator locating step (strictly outside stator OD 3.40 -> R = 3.43..3.46)
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.43, 3.465, -1.32, -1.26, 0.008, 48),
      MAT.aluSlate
    )));

    // 36 Deep longitudinal cooling fins segmented by 3 circumferential CNC relief channels
    var finItems = [];
    var finCount = 36;
    var segRanges = [
      [-2.52, -1.88],
      [-1.78, -1.14],
      [-1.04, -0.40],
      [-0.30,  0.32]
    ];
    var fi, si, phi;
    for (fi = 0; fi < finCount; fi++) {
      phi = (fi / finCount) * Math.PI * 2;
      // Reserve top (+Y, fi=0) for axial wire-routing conduit spine
      if (fi === 0) continue;
      for (si = 0; si < segRanges.length; si++) {
        var xMid = (segRanges[si][0] + segRanges[si][1]) * 0.5;
        var xLen = segRanges[si][1] - segRanges[si][0];
        finItems.push({
          x: xMid,
          y: Math.cos(phi) * 4.00,
          z: Math.sin(phi) * 4.00,
          rx: phi,
          sx: xLen,
          sy: 0.48,
          sz: 0.088
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluSlate, finItems));

    // 3 Bright machined circumferential structural ribs sitting inside the fin relief channels
    var ribXs = [-1.83, -1.09, -0.35];
    var ribGeos = [];
    for (si = 0; si < ribXs.length; si++) {
      ribGeos.push(createRingLatheX(3.76, 3.92, ribXs[si] - 0.032, ribXs[si] + 0.032, 0.012, 48));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(ribGeos), MAT.aluBright)));

    // Top axial internal sensor/phase cable conduit spine along +Y
    var conduit = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.44, 0.42), MAT.aluBright));
    conduit.position.set(-1.10, 3.98, 0);
    group.add(conduit);

    // 24 Flange M5 socket-head bolts (12 rear + 12 front)
    var bolts = [];
    pushBoltCircle(bolts, -2.57, 3.88, 12, Math.PI / 12, 0.85, 0.9);
    pushBoltCircle(bolts,  0.37, 3.88, 12, Math.PI / 12, 0.85, 0.9);
    group.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, bolts));

    return group;
  }

  // ===========================================================================
  // 6. STATOR: 18-Slot Frameless Torque Motor Stator with Visible Slots & Windings
  //    Closed X: [-1.24, +0.56] | Explode ex: [-1.22, 0, 0]
  // ===========================================================================
  function buildFramelessStator() {
    var group = new THREE.Group();
    group.name = 'Frameless_Torque_Motor_Stator';

    var NUM_SLOTS = 18;
    var STACK_X0 = -0.94;
    var STACK_X1 = 0.26;
    var R_YOKE_OUT = 3.40;
    var R_SLOT_ROOT = 3.04;
    var R_SHOE_BACK = 2.44;
    var R_BORE = 2.32;

    // --- 1. 18-Slot Laminated Silicon-Steel Stator Core ---
    // Outer contour: circle with 6 shallow anti-rotation keyway notches on OD
    var outerShape = new THREE.Shape();
    var outerSegs = 72;
    var i, phi, rOut;
    for (i = 0; i <= outerSegs; i++) {
      phi = (i / outerSegs) * Math.PI * 2;
      rOut = R_YOKE_OUT;
      if (i % 12 === 0 && i < outerSegs) rOut = R_YOKE_OUT - 0.055;
      var sx = -Math.sin(phi) * rOut;
      var sy = Math.cos(phi) * rOut;
      if (i === 0) outerShape.moveTo(sx, sy);
      else outerShape.lineTo(sx, sy);
    }
    outerShape.closePath();

    // Inner toothed stator bore contour (CW path defining 18 T-shaped teeth & deep slots)
    var innerPath = new THREE.Path();
    var step = (Math.PI * 2) / NUM_SLOTS;
    // Angular half-widths (total pitch ~0.3491 rad = 20 deg):
    //   tooth stem half-angle ~ 0.052 rad (~3 deg), pole shoe half-angle ~ 0.105 rad (~6 deg)
    var aStem = 0.052;
    var aShoe = 0.108;
    var aSlot = step * 0.5;
    var firstPt = true;

    function pushPolarCW(ang, rad) {
      var px = -Math.sin(ang) * rad;
      var py = Math.cos(ang) * rad;
      if (firstPt) {
        innerPath.moveTo(px, py);
        firstPt = false;
      } else {
        innerPath.lineTo(px, py);
      }
    }

    for (i = 0; i < NUM_SLOTS; i++) {
      // Traverse CW around stator bore: each tooth centered at phiC = -i * step
      var phiC = -i * step;
      // Start at previous slot bottom midpoint -> climb tooth left flank -> pole shoe -> right flank -> slot bottom
      pushPolarCW(phiC + aSlot, R_SLOT_ROOT);
      pushPolarCW(phiC + aStem, R_SLOT_ROOT);
      pushPolarCW(phiC + aStem, R_SHOE_BACK);
      pushPolarCW(phiC + aShoe, R_SHOE_BACK - 0.03);
      pushPolarCW(phiC + aShoe, R_BORE);
      pushPolarCW(phiC, R_BORE);
      pushPolarCW(phiC - aShoe, R_BORE);
      pushPolarCW(phiC - aShoe, R_SHOE_BACK - 0.03);
      pushPolarCW(phiC - aStem, R_SHOE_BACK);
      pushPolarCW(phiC - aStem, R_SLOT_ROOT);
    }
    innerPath.closePath();
    outerShape.holes.push(innerPath);

    group.add(enableShadows(new THREE.Mesh(
      extrudeShapeX(outerShape, STACK_X0, STACK_X1, { bevelSize: 0.012, bevelThickness: 0.012 }),
      MAT.steelDark
    )));

    // Subtle lamination stack edge bands around outer core diameter (shows electrical steel stack)
    var lamRings = [];
    for (i = 0; i < 9; i++) {
      var lx = STACK_X0 + 0.09 + i * 0.128;
      lamRings.push(createRingLatheX(R_YOKE_OUT - 0.008, R_YOKE_OUT + 0.006, lx - 0.014, lx + 0.014, 0.003, 48));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(lamRings), MAT.aluSlate)));

    // --- 2. 18 Cream-White Nomex Slot-Liner Insulating End-Bobbins ---
    var bobbinParts = [];
    // Rear & front insulating end-caps around tooth stem (centered at tooth phi=0, +Y axis)
    var capRear = new THREE.BoxGeometry(0.055, 0.56, 0.34);
    capRear.translate(STACK_X0 - 0.028, 2.74, 0);
    bobbinParts.push(capRear);

    var capFront = new THREE.BoxGeometry(0.055, 0.56, 0.34);
    capFront.translate(STACK_X1 + 0.028, 2.74, 0);
    bobbinParts.push(capFront);

    // Slot-throat insulating wall liners flanking the tooth stem
    var linerL = new THREE.BoxGeometry(STACK_X1 - STACK_X0 + 0.08, 0.54, 0.026);
    linerL.translate((STACK_X0 + STACK_X1) * 0.5, 2.74, -0.165);
    bobbinParts.push(linerL);

    var linerR = new THREE.BoxGeometry(STACK_X1 - STACK_X0 + 0.08, 0.54, 0.026);
    linerR.translate((STACK_X0 + STACK_X1) * 0.5, 2.74, 0.165);
    bobbinParts.push(linerR);

    // Inner shoe retaining flange lip on Nomex bobbin
    var lipRear = new THREE.BoxGeometry(0.08, 0.055, 0.52);
    lipRear.translate(STACK_X0 - 0.03, 2.455, 0);
    bobbinParts.push(lipRear);

    var lipFront = new THREE.BoxGeometry(0.08, 0.055, 0.52);
    lipFront.translate(STACK_X1 + 0.03, 2.455, 0);
    bobbinParts.push(lipFront);

    var bobbinGeo = mergeGeometries(bobbinParts);

    // --- 3. 18 Concentrated Multi-Turn Stranded Copper Coils (InstancedMesh) ---
    // Build ONE rich coil centered on tooth phi=0 (+Y): solid copper inner core + 4 thick 3D wire loops
    var coilParts = [];
    // Solid inner copper winding bed (eliminates hollow look while keeping low triangle count)
    var innerBlock = new THREE.BoxGeometry(1.50, 0.44, 0.52);
    innerBlock.translate(-0.34, 2.73, 0);
    coilParts.push(innerBlock);

    // 4 Stacked 3D copper magnet-wire loops wrapping tightly around the tooth with bulging end-turns
    var wireSpecs = [
      { y: 2.535, zHalf: 0.275, x0: -1.16, x1: 0.48, r: 0.052, bulge: 0.008 },
      { y: 2.665, zHalf: 0.295, x0: -1.18, x1: 0.50, r: 0.053, bulge: 0.012 },
      { y: 2.795, zHalf: 0.300, x0: -1.18, x1: 0.50, r: 0.053, bulge: 0.015 },
      { y: 2.925, zHalf: 0.285, x0: -1.15, x1: 0.47, r: 0.050, bulge: 0.012 }
    ];
    for (i = 0; i < wireSpecs.length; i++) {
      var ws = wireSpecs[i];
      var turnCurve = new StatorTurnCurve(ws.x0, ws.x1, ws.zHalf, ws.y, 0.16, ws.bulge);
      coilParts.push(new THREE.TubeGeometry(turnCurve, 18, ws.r, 6, true));
    }
    var singleCoilGeo = mergeGeometries(coilParts);

    // Instance all 18 Nomex bobbins & 18 copper coils around the X axis
    var toothItems = [];
    for (i = 0; i < NUM_SLOTS; i++) {
      toothItems.push({ x: 0, y: 0, z: 0, rx: (i / NUM_SLOTS) * Math.PI * 2 });
    }
    group.add(buildInstanced(bobbinGeo, MAT.nomex, toothItems));
    group.add(buildInstanced(singleCoilGeo, MAT.copperWire, toothItems));

    // --- 4. Rear 3-Phase Copper Bus-Ring Carrier & Interconnect Clips: x in [-1.24, -1.10] ---
    // Insulated dark-polymer bus-ring holder
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(2.96, 3.24, -1.23, -1.11, 0.014, 48),
      MAT.polymerCage
    )));

    // 3 Concentric exposed copper phase rings (U, V, W) recessed in rear face of bus holder
    var busRings = [
      createRingLatheX(2.99, 3.04, -1.24, -1.205, 0.006, 48),
      createRingLatheX(3.07, 3.12, -1.24, -1.205, 0.006, 48),
      createRingLatheX(3.15, 3.20, -1.24, -1.205, 0.006, 48)
    ];
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(busRings), MAT.copperBright)));

    // 18 Tiny copper coil-to-bus-ring jumper clips + 3 phase output terminal stubs
    var jumperItems = [];
    for (i = 0; i < NUM_SLOTS; i++) {
      phi = (i / NUM_SLOTS) * Math.PI * 2 + 0.08;
      var rBus = 3.015 + (i % 3) * 0.08;
      jumperItems.push({
        x: -1.17,
        y: Math.cos(phi) * rBus,
        z: Math.sin(phi) * rBus,
        rx: phi,
        sx: 0.12,
        sy: 0.16,
        sz: 0.042
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, jumperItems));

    // 3 Insulated phase lead terminal blocks (120 deg apart, aligned with driver PCB phase lugs)
    var phaseLeadItems = [];
    for (var p = 0; p < 3; p++) {
      phi = (p * 2 * Math.PI) / 3 - Math.PI / 6;
      phaseLeadItems.push({
        x: -1.18,
        y: Math.cos(phi) * 2.74,
        z: Math.sin(phi) * 2.74,
        rx: phi,
        sx: 0.12,
        sy: 0.16,
        sz: 0.18
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, phaseLeadItems));

    return group;
  }

  // ===========================================================================
  // 7. ROTOR: Hollow-Shaft Permanent Magnet Rotor (20 Surface-Mounted Magnets)
  //    Closed X: [-1.20, +0.52] | Explode ex: [+1.18, 0, 0]
  // ===========================================================================
  function buildPmRotor() {
    var group = new THREE.Group();
    group.name = 'PM_Rotor_20Pole';

    var NUM_POLES = 20;
    var MAG_X0 = -0.94;
    var MAG_X1 = 0.26;

    // 1. Hollow central steel shaft sleeve: x in [-1.20, +0.52], R in [0.90, 1.18]
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(R_BORE, 1.18, -1.20, 0.52, 0.02, 44),
      MAT.steelMachined
    )));

    // Rear & front external coupling spline teeth on shaft ends (for brake & wave generator)
    var splineGeo = createGearRingX(0.92, 1.24, 18, 1.17, 1.23, false, -1.19, -1.04, null, {
      bevelSize: 0.008, bevelThickness: 0.008
    });
    group.add(enableShadows(new THREE.Mesh(splineGeo, MAT.steelDark)));

    var frontSplineGeo = createGearRingX(0.92, 1.24, 18, 1.17, 1.23, false, 0.36, 0.51, null, {
      bevelSize: 0.008, bevelThickness: 0.008
    });
    group.add(enableShadows(new THREE.Mesh(frontSplineGeo, MAT.steelDark)));

    // 2. Perforated structural hub web connecting inner shaft to outer rotor back-iron yoke
    var webHoles = [];
    var i, phi;
    for (i = 0; i < 8; i++) {
      phi = (i / 8) * Math.PI * 2;
      webHoles.push({ y: Math.cos(phi) * 1.40, z: Math.sin(phi) * 1.40, r: 0.145, segs: 12 });
    }
    group.add(enableShadows(new THREE.Mesh(
      createPerforatedRingX(1.15, 1.66, -0.46, -0.22, webHoles, {
        outerSegs: 44, innerSegs: 36, bevelSize: 0.014, bevelThickness: 0.014
      }),
      MAT.aluBright
    )));

    // 3. Ferromagnetic steel rotor back-iron yoke ring: R in [1.62, 1.88], x in [-1.06, +0.38]
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.62, 1.88, -1.06, 0.38, 0.018, 48),
      MAT.steelDark
    )));

    // 4. 20 Surface-Mounted Curved Arc-Segment NdFeB Permanent Magnets (R in [1.88, 2.20])
    var polePitch = (Math.PI * 2) / NUM_POLES;
    var magHalfArc = polePitch * 0.445; // Crisp physical air gap between adjacent magnet poles
    var singleMagGeo = createArcRingX(1.88, 2.20, -magHalfArc, magHalfArc, MAG_X0, MAG_X1, 5, {
      bevelSize: 0.014, bevelThickness: 0.014
    });

    var northItems = [];
    var southItems = [];
    var spacerItems = [];
    for (i = 0; i < NUM_POLES; i++) {
      phi = i * polePitch;
      if (i % 2 === 0) northItems.push({ x: 0, y: 0, z: 0, rx: phi });
      else southItems.push({ x: 0, y: 0, z: 0, rx: phi });

      // Thin non-magnetic alignment rib sitting in the gap between magnets
      var gapPhi = phi + polePitch * 0.5;
      spacerItems.push({
        x: (MAG_X0 + MAG_X1) * 0.5,
        y: Math.cos(gapPhi) * 1.98,
        z: Math.sin(gapPhi) * 1.98,
        rx: gapPhi,
        sx: MAG_X1 - MAG_X0 - 0.04,
        sy: 0.18,
        sz: 0.036
      });
    }
    group.add(buildInstanced(singleMagGeo, MAT.magNorth, northItems));
    group.add(buildInstanced(singleMagGeo, MAT.magSouth, southItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluSlate, spacerItems));

    // 5. Front & Rear Non-Magnetic Stainless End-Retaining & Balancing Rings
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.87, 2.18, -1.06, -0.945, 0.016, 48),
      MAT.aluBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.87, 2.18, 0.265, 0.38, 0.016, 48),
      MAT.aluBright
    )));

    // Balancing screw dimples on front retaining ring
    var balPins = [];
    pushBoltCircle(balPins, 0.375, 2.02, 10, 0, 0.52, 0.45);
    group.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, balPins));

    return group;
  }

  // ===========================================================================
  // 8. REDUCER: Flat-Disc Harmonic (Strain-Wave) Reducer
  //    Closed X: [+0.72, +1.64] (flat disc 0.92 thick x 6.76 OD) | Explode ex: [+2.18, 0, 0]
  //    onExplode(t) fans Wave Generator (-0.58), Flexspline (0), Circular Spline (+0.92)
  // ===========================================================================
  function buildHarmonicReducer() {
    var group = new THREE.Group();
    group.name = 'Flat_Harmonic_Reducer';

    var i, phi;

    // --- Sub-group A: Elliptical Wave Generator + Thin-Wall Ball Bearing: x in [+0.74, +1.24] ---
    var waveGenGrp = new THREE.Group();
    waveGenGrp.name = 'Harmonic_Wave_Generator';

    // Hollow input hub coupled to motor rotor shaft
    waveGenGrp.add(enableShadows(new THREE.Mesh(
      createRingLatheX(R_BORE, 1.24, 0.74, 1.24, 0.016, 40),
      MAT.steelMachined
    )));

    // True elliptical steel cam plug (major a=1.96 along Y, minor b=1.72 along Z) with 6 lightening holes
    var camShape = makeEllipseContour(1.96, 1.72, 48, false);
    camShape.holes.push(makeCircleContour(0, 0, 1.22, 32, true));
    for (i = 0; i < 6; i++) {
      phi = (i / 6) * Math.PI * 2;
      var hr = 1.48 + 0.08 * Math.abs(Math.cos(phi));
      camShape.holes.push(makeCircleContour(Math.cos(phi) * hr, Math.sin(phi) * hr, 0.13, 10, true));
    }
    waveGenGrp.add(enableShadows(new THREE.Mesh(
      extrudeShapeX(camShape, 0.78, 1.20, { bevelSize: 0.012, bevelThickness: 0.012 }),
      MAT.steelDark
    )));

    // Elliptical inner bearing race (a: 1.96..2.04, b: 1.72..1.80)
    var innerRaceShape = makeEllipseContour(2.04, 1.80, 48, false);
    innerRaceShape.holes.push(makeEllipseContour(1.955, 1.715, 48, true));
    waveGenGrp.add(enableShadows(new THREE.Mesh(
      extrudeShapeX(innerRaceShape, 0.80, 1.18, { bevelSize: 0.008, bevelThickness: 0.008 }),
      MAT.steelChrome
    )));

    // Elliptical outer flexible bearing race (a: 2.21..2.29, b: 1.97..2.05) -> stays inside Flexspline bore 2.31
    var outerRaceShape = makeEllipseContour(2.29, 2.05, 48, false);
    outerRaceShape.holes.push(makeEllipseContour(2.21, 1.97, 48, true));
    waveGenGrp.add(enableShadows(new THREE.Mesh(
      extrudeShapeX(outerRaceShape, 0.80, 1.18, { bevelSize: 0.008, bevelThickness: 0.008 }),
      MAT.steelChrome
    )));

    // Elliptical brass ball-retainer cage ring (recessed behind balls so balls clearly gleam!)
    var cageShape = makeEllipseContour(2.16, 1.92, 48, false);
    cageShape.holes.push(makeEllipseContour(2.09, 1.85, 48, true));
    waveGenGrp.add(enableShadows(new THREE.Mesh(
      extrudeShapeX(cageShape, 0.94, 1.04),
      MAT.brass
    )));

    // 26 Polished chrome bearing balls distributed smoothly around the elliptical pitch path
    var ballGeo = new THREE.SphereGeometry(0.088, 10, 8);
    var ballItems = [];
    var nBalls = 26;
    for (i = 0; i < nBalls; i++) {
      phi = (i / nBalls) * Math.PI * 2;
      ballItems.push({
        x: 0.99,
        y: Math.cos(phi) * 2.125,
        z: Math.sin(phi) * 1.885
      });
    }
    waveGenGrp.add(buildInstanced(ballGeo, MAT.steelChrome, ballItems));

    // --- Sub-group B: Flat Silk-Hat Flexspline (60 External Teeth + Diaphragm + Output Flange): x in [+0.76, +1.62] ---
    var flexGrp = new THREE.Group();
    flexGrp.name = 'Harmonic_Flexspline';

    // Thin flexible externally-toothed gear ring (60 crisp external teeth, R_in=2.31, root=2.41, tip=2.51)
    flexGrp.add(enableShadows(new THREE.Mesh(
      createGearRingX(2.31, 2.51, 60, 2.41, 2.51, false, 0.76, 1.28, null, {
        bevelSize: 0.008, bevelThickness: 0.008
      }),
      MAT.steelFlex
    )));

    // Thin flexible annular diaphragm web transitioning from toothed rim to rigid output flange
    var diaphragmProfile = [
      [1.06, 1.38],
      [2.32, 1.38],
      [2.36, 1.34],
      [2.41, 1.27],
      [2.31, 1.27],
      [2.26, 1.31],
      [1.06, 1.31],
      [1.06, 1.38]
    ];
    flexGrp.add(enableShadows(new THREE.Mesh(buildLatheX(diaphragmProfile, 48), MAT.steelMachined)));

    // Rigid flat output mounting flange with 12 precision bolt holes & socket screws: x in [+1.38, +1.62]
    var flexHoles = [];
    var flexBolts = [];
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2;
      flexHoles.push({ y: Math.cos(phi) * 1.84, z: Math.sin(phi) * 1.84, r: 0.095, segs: 10 });
      flexBolts.push({ x: 1.59, y: Math.cos(phi) * 1.84, z: Math.sin(phi) * 1.84, sx: 0.72, sy: 0.80, sz: 0.80 });
    }
    flexGrp.add(enableShadows(new THREE.Mesh(
      createPerforatedRingX(1.05, 2.36, 1.38, 1.62, flexHoles, {
        outerSegs: 48, innerSegs: 36, bevelSize: 0.015, bevelThickness: 0.015
      }),
      MAT.aluBright
    )));
    flexGrp.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, flexBolts));

    // --- Sub-group C: Rigid Circular Spline (62 Internal Teeth + Mounting Ring): x in [+0.74, +1.30] ---
    var circGrp = new THREE.Group();
    circGrp.name = 'Harmonic_Circular_Spline';

    var csHoles = [];
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2 + Math.PI / 12;
      csHoles.push({ y: Math.cos(phi) * 3.06, z: Math.sin(phi) * 3.06, r: 0.11, segs: 10 });
    }
    // Internal tooth tips at R=2.54 (0.03 radial clearance over Flexspline tips R=2.51), root R=2.64, OD R=3.38
    circGrp.add(enableShadows(new THREE.Mesh(
      createGearRingX(2.54, 3.38, 62, 2.64, 2.54, true, 0.74, 1.30, csHoles, {
        bevelSize: 0.012, bevelThickness: 0.012
      }),
      MAT.steelMachined
    )));

    // Machined bronze-gold lubrication & identification accent band on circular spline OD
    circGrp.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.36, 3.388, 0.96, 1.08, 0.008, 48),
      MAT.brass
    )));

    group.add(waveGenGrp);
    group.add(flexGrp);
    group.add(circGrp);

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      waveGenGrp.position.x = -0.58 * u;
      circGrp.position.x = 0.92 * u;
    };

    return group;
  }

  // ===========================================================================
  // 9. BEARING: Crossed Roller Bearing with Visible Alternating +/-45 deg Rollers
  //    Closed X: [+1.74, +2.60] | Explode ex: [+3.70, 0, 0]
  //    onExplode(t) parts split outer ring halves (-0.42 / +0.42) to reveal all 28 rollers
  // ===========================================================================
  function buildCrossedRollerBearing() {
    var group = new THREE.Group();
    group.name = 'Crossed_Roller_Bearing';

    var XC = 2.17;        // Axial center of V-groove raceway
    var RP = 2.71;        // Roller pitch radius
    var R_IN = 2.00;      // Bearing inner bore
    var R_OUT = 3.42;     // Bearing outer diameter
    var NUM_ROLLERS = 28; // Alternating +45 deg / -45 deg cylindrical rollers

    // --- 1. Inner Ring with Precision 90-deg V-Groove Raceway: x in [+1.76, +2.58] ---
    // V-groove mathematically tangent to tilted rollers (r=0.185, h=0.17) with 0.014 clearance:
    //   apex at (r = 2.434, x = 2.17), lands at r = 2.66 for |x - 2.17| >= 0.226
    var innerProfile = [
      [R_IN + 0.02, 1.76],
      [2.64, 1.76],
      [2.66, 1.78],
      [2.66, XC - 0.226],
      [2.434, XC],
      [2.66, XC + 0.226],
      [2.66, 2.56],
      [2.64, 2.58],
      [R_IN + 0.02, 2.58],
      [R_IN, 2.56],
      [R_IN, 1.78],
      [R_IN + 0.02, 1.76]
    ];
    group.add(enableShadows(new THREE.Mesh(buildLatheX(innerProfile, 48), MAT.steelMachined)));

    // 12 Mounting bolt bore accents on inner ring faces
    var inBores = [];
    var i, phi;
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2;
      inBores.push({ x: 2.17, y: Math.cos(phi) * 2.24, z: Math.sin(phi) * 2.24, sx: 0.828, sy: 0.085, sz: 0.085 });
    }
    group.add(buildInstanced(GEO_CYL_X, MAT.darkSeal, inBores));

    // --- 2. 28 Alternating +/-45 deg Precision Crossed Cylindrical Rollers ---
    // Build a chamfered cylindrical roller along local Y (radius 0.185, total height 0.34)
    var rRoll = 0.185;
    var hRoll = 0.170;
    var cRoll = 0.022;
    var rollerPts = [
      new THREE.Vector2(0.004, -hRoll),
      new THREE.Vector2(rRoll - cRoll, -hRoll),
      new THREE.Vector2(rRoll, -hRoll + cRoll),
      new THREE.Vector2(rRoll,  hRoll - cRoll),
      new THREE.Vector2(rRoll - cRoll,  hRoll),
      new THREE.Vector2(0.004,  hRoll)
    ];
    var rollerGeo = new THREE.LatheGeometry(rollerPts, 14);

    var rollerItems = [];
    var spacerItems = [];
    var step = (Math.PI * 2) / NUM_ROLLERS;

    for (i = 0; i < NUM_ROLLERS; i++) {
      phi = i * step;
      // Alternating +45 deg and -45 deg in the meridional (axial-radial) plane
      var alpha = (i % 2 === 0) ? (Math.PI * 0.25) : (-Math.PI * 0.25);
      _vecA.set(
        Math.cos(alpha),
        Math.sin(alpha) * Math.cos(phi),
        Math.sin(alpha) * Math.sin(phi)
      ).normalize();
      var qRoll = new THREE.Quaternion().setFromUnitVectors(_upY, _vecA);

      rollerItems.push({
        x: XC,
        y: Math.cos(phi) * RP,
        z: Math.sin(phi) * RP,
        quat: qRoll
      });

      // Contoured engineering polymer spacer retainer sitting cleanly between adjacent rollers
      var spPhi = phi + step * 0.5;
      spacerItems.push({
        x: XC,
        y: Math.cos(spPhi) * RP,
        z: Math.sin(spPhi) * RP,
        rx: spPhi,
        sx: 0.26,
        sy: 0.26,
        sz: 0.105
      });
    }
    group.add(buildInstanced(rollerGeo, MAT.steelChrome, rollerItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.polymerCage, spacerItems));

    // --- 3. Split Outer Ring Halves (Rear & Front) with Matching 90-deg V-Groove ---
    // Symmetric outer V-groove: apex at (r = 2.986, x = 2.17), inner land r = 2.76 for |x - 2.17| >= 0.226
    var outerRearGrp = new THREE.Group();
    outerRearGrp.name = 'Bearing_Outer_Ring_Rear';
    var rearOutProfile = [
      [2.78, 1.76],
      [R_OUT - 0.025, 1.76],
      [R_OUT, 1.785],
      [R_OUT, XC - 0.014],
      [R_OUT - 0.015, XC - 0.010],
      [2.986, XC - 0.010],
      [2.76, XC - 0.226],
      [2.76, 1.78],
      [2.78, 1.76]
    ];
    outerRearGrp.add(enableShadows(new THREE.Mesh(buildLatheX(rearOutProfile, 48), MAT.steelDark)));

    var outerFrontGrp = new THREE.Group();
    outerFrontGrp.name = 'Bearing_Outer_Ring_Front';
    var frontOutProfile = [
      [2.986, XC + 0.010],
      [R_OUT - 0.015, XC + 0.010],
      [R_OUT, XC + 0.014],
      [R_OUT, 2.555],
      [R_OUT - 0.025, 2.58],
      [2.78, 2.58],
      [2.76, 2.56],
      [2.76, XC + 0.226],
      [2.986, XC + 0.010]
    ];
    outerFrontGrp.add(enableShadows(new THREE.Mesh(buildLatheX(frontOutProfile, 48), MAT.steelDark)));

    // 12 Split-ring clamping tie-bolts + bright grease groove collar on outer ring
    var outerBolts = [];
    pushBoltCircle(outerBolts, 2.56, 3.19, 12, Math.PI / 12, 0.78, 0.78);
    outerFrontGrp.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, outerBolts));

    var rearBoltBores = [];
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2 + Math.PI / 12;
      rearBoltBores.push({ x: 1.762, y: Math.cos(phi) * 3.19, z: Math.sin(phi) * 3.19, sx: 0.014, sy: 0.085, sz: 0.085 });
    }
    outerRearGrp.add(buildInstanced(GEO_CYL_X, MAT.darkSeal, rearBoltBores));

    group.add(outerRearGrp);
    group.add(outerFrontGrp);

    // Open split outer ring axially on explode to showcase the crossed rollers clearly
    group.userData.onExplode = function (t) {
      var u = clampT(t);
      outerRearGrp.position.x = -0.42 * u;
      outerFrontGrp.position.x = 0.42 * u;
    };

    return group;
  }

  // ===========================================================================
  // 10. TORQUE: 8-Spoke Shear-Beam Torque Sensor with Bonded Foil Strain Gauges
  //     Closed X: [+2.70, +3.32] | Explode ex: [+4.64, 0, 0]
  // ===========================================================================
  function buildSpokeTorqueSensor() {
    var group = new THREE.Group();
    group.name = 'Spoke_Torque_Sensor';

    var X0 = 2.72;
    var X1 = 3.30;
    var XM = (X0 + X1) * 0.5;
    var NUM_SPOKES = 8;
    var i, phi;

    // 1. Inner mounting flange ring (R in [1.15, 1.72]) with 12 precision bolt holes
    var inHoles = [];
    var inBolts = [];
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2;
      inHoles.push({ y: Math.cos(phi) * 1.44, z: Math.sin(phi) * 1.44, r: 0.088, segs: 10 });
      inBolts.push({ x: X1 - 0.02, y: Math.cos(phi) * 1.44, z: Math.sin(phi) * 1.44, sx: 0.72, sy: 0.75, sz: 0.75 });
    }
    group.add(enableShadows(new THREE.Mesh(
      createPerforatedRingX(1.15, 1.72, X0, X1, inHoles, {
        outerSegs: 44, innerSegs: 36, bevelSize: 0.016, bevelThickness: 0.016
      }),
      MAT.steelFlex
    )));
    group.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, inBolts));

    // 2. Outer mounting flange ring (R in [2.78, 3.40]) with 12 bolt holes
    var outHoles = [];
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2 + Math.PI / 12;
      outHoles.push({ y: Math.cos(phi) * 3.10, z: Math.sin(phi) * 3.10, r: 0.102, segs: 10 });
    }
    group.add(enableShadows(new THREE.Mesh(
      createPerforatedRingX(2.78, 3.40, X0, X1, outHoles, {
        outerSegs: 48, innerSegs: 44, bevelSize: 0.016, bevelThickness: 0.016
      }),
      MAT.steelFlex
    )));

    // 3. 8 Machined Radial Flexure Shear-Beam Spokes (spanning R = 1.70..2.80)
    // Build one I-beam / thinned-web spoke with stress-relief root fillets along +Y
    var spokeParts = [];
    var web = new THREE.BoxGeometry(0.36, 1.12, 0.24);
    web.translate(XM, 2.25, 0);
    spokeParts.push(web);

    // Flared inner & outer stress-relief root shoulders
    var rootIn = new THREE.BoxGeometry(0.50, 0.16, 0.34);
    rootIn.translate(XM, 1.76, 0);
    spokeParts.push(rootIn);

    var rootOut = new THREE.BoxGeometry(0.50, 0.16, 0.34);
    rootOut.translate(XM, 2.74, 0);
    spokeParts.push(rootOut);

    var spokeGeo = mergeGeometries(spokeParts);

    // 4. Bonded Foil Strain Gauges on ALL 8 Spokes (front +X, rear -X, AND both shear side faces!)
    // Build ONE complete strain-gauge patch pair (Kapton backing + +/-45 deg foil grids + gold tabs)
    // for a spoke along +Y, then instance 8 times!
    var kaptonParts = [];
    var foilParts = [];
    var tabParts = [];

    function addRosetteOnFace(faceKind) {
      // faceKind: 'front' (+X at XM+0.186), 'rear' (-X at XM-0.186), 'sidePos' (+Z at +0.126), 'sideNeg' (-Z at -0.126)
      var isAxial = (faceKind === 'front' || faceKind === 'rear');
      var sign = (faceKind === 'front' || faceKind === 'sidePos') ? 1 : -1;
      var kBox;
      if (isAxial) {
        kBox = new THREE.BoxGeometry(0.014, 0.62, 0.185);
        kBox.translate(XM + sign * 0.186, 2.25, 0);
      } else {
        kBox = new THREE.BoxGeometry(0.24, 0.62, 0.014);
        kBox.translate(XM, 2.25, sign * 0.126);
      }
      kaptonParts.push(kBox);

      // Dual +/-45 deg chevron shear-torque foil grid bars (4 bars per half-rosette)
      var gSide, gIdx, bar, rCenter, tilt;
      for (gSide = -1; gSide <= 1; gSide += 2) {
        rCenter = 2.25 + gSide * 0.135;
        tilt = gSide * Math.PI * 0.25;
        for (gIdx = -1.5; gIdx <= 1.5; gIdx += 1.0) {
          if (isAxial) {
            bar = new THREE.BoxGeometry(0.008, 0.125, 0.012);
            bar.rotateX(tilt);
            bar.translate(XM + sign * 0.195, rCenter + gIdx * 0.032, gIdx * 0.004);
          } else {
            bar = new THREE.BoxGeometry(0.012, 0.125, 0.008);
            bar.rotateZ(tilt);
            bar.translate(XM + gIdx * 0.034, rCenter, sign * 0.135);
          }
          foilParts.push(bar);
        }
      }

      // 3 Gold solder termination tabs near inner end of Kapton gauge
      for (var tIdx = -1; tIdx <= 1; tIdx++) {
        var tab;
        if (isAxial) {
          tab = new THREE.BoxGeometry(0.010, 0.052, 0.036);
          tab.translate(XM + sign * 0.195, 1.975, tIdx * 0.052);
        } else {
          tab = new THREE.BoxGeometry(0.042, 0.052, 0.010);
          tab.translate(XM + tIdx * 0.068, 1.975, sign * 0.135);
        }
        tabParts.push(tab);
      }
    }

    addRosetteOnFace('front');
    addRosetteOnFace('rear');
    addRosetteOnFace('sidePos');
    addRosetteOnFace('sideNeg');

    var kaptonGeo = mergeGeometries(kaptonParts);
    var foilGeo = mergeGeometries(foilParts);
    var tabGeo = mergeGeometries(tabParts);

    var spokeItems = [];
    for (i = 0; i < NUM_SPOKES; i++) {
      spokeItems.push({ x: 0, y: 0, z: 0, rx: (i / NUM_SPOKES) * Math.PI * 2 });
    }
    group.add(buildInstanced(spokeGeo, MAT.steelFlex, spokeItems));
    group.add(buildInstanced(kaptonGeo, MAT.kapton, spokeItems));
    group.add(buildInstanced(foilGeo, MAT.gaugeFoil, spokeItems));
    group.add(buildInstanced(tabGeo, MAT.gold, spokeItems));

    // 5. Annular Kapton Flex-PCB Wheatstone Bridge Collector Ring (front face) + Bridge Traces
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.74, 1.90, XM + 0.175, XM + 0.195, 0.004, 48),
      MAT.kapton
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.78, 1.81, XM + 0.193, XM + 0.202, 0.002, 48),
      MAT.copperBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.83, 1.86, XM + 0.193, XM + 0.202, 0.002, 48),
      MAT.copperBright
    )));

    // 6. Miniature Instrumentation Amplifier & ADC Signal-Conditioning PCB tucked between two spokes
    var ampPhi = Math.PI / 8;
    var ampY = Math.cos(ampPhi) * 2.26;
    var ampZ = Math.sin(ampPhi) * 2.26;
    var ampBoard = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.42), MAT.pcbMask));
    ampBoard.position.set(XM + 0.06, ampY, ampZ);
    ampBoard.rotation.x = ampPhi;
    group.add(ampBoard);

    var ampIc = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.22), MAT.icPkg));
    ampIc.position.set(XM + 0.125, ampY, ampZ);
    ampIc.rotation.x = ampPhi;
    group.add(ampIc);

    var ampConn = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.14, 0.26), MAT.connBody));
    ampConn.position.set(XM + 0.13, Math.cos(ampPhi) * 2.48, Math.sin(ampPhi) * 2.48);
    ampConn.rotation.x = ampPhi;
    group.add(ampConn);

    return group;
  }

  // ===========================================================================
  // 12. HOUSING #3: Front Finned Output Housing & Robot-Link Mounting Flange
  //     Closed X: [+0.66, +4.10] | Explode ex: [+9.46, 0, 0]
  // ===========================================================================
  function buildFrontOutputHousing() {
    var group = new THREE.Group();
    group.name = 'Housing_Front_Output_Flange';

    // Stepped CNC barrel (R_in=3.48 clear of bearing 3.42) + front output flange wall (x in [3.92, 4.10])
    var frontProfile = [
      [3.50, 0.66],
      [3.99, 0.66],
      [4.02, 0.69],
      [4.02, 0.87],
      [3.99, 0.90],
      [3.78, 0.92],
      [3.78, 3.74],
      [3.94, 3.76],
      [3.96, 3.79],
      [3.96, 4.04],
      [3.92, 4.08],
      [2.16, 4.08],
      [2.14, 4.10],
      [1.62, 4.10],
      [1.60, 4.08],
      [0.95, 4.08],
      [0.92, 4.05],
      [0.92, 3.94],
      [0.95, 3.92],
      [3.44, 3.92],
      [3.48, 3.88],
      [3.48, 0.69],
      [3.50, 0.66]
    ];
    group.add(enableShadows(new THREE.Mesh(buildLatheX(frontProfile, 48), MAT.aluBody)));

    // Bright CNC-machined rear mating flange, front output spigot boss & hollow bore lip
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(3.78, 4.025, 0.665, 0.895, 0.015, 48),
      MAT.aluBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(1.60, 2.16, 4.04, 4.10, 0.015, 48),
      MAT.aluBright
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(2.74, 3.92, 4.04, 4.085, 0.012, 48),
      MAT.aluBright
    )));

    // Dark elastomer dust-seal lip & hollow cable passage grommet on front output face
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(2.48, 2.62, 4.055, 4.09, 0.008, 48),
      MAT.darkSeal
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingLatheX(0.90, 0.99, 3.92, 4.095, 0.012, 32),
      MAT.darkSeal
    )));

    // 7 Circumferential CNC cooling ribs spanning the front barrel (R = 3.76..4.18)
    var circRibs = [];
    var i, phi;
    for (i = 0; i < 7; i++) {
      var rx = 1.12 + i * 0.40;
      circRibs.push(createRingLatheX(3.76, 4.18, rx - 0.072, rx + 0.072, 0.022, 48));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(circRibs), MAT.aluSlate)));

    // 12 Axial structural tie-ribs bridging the circumferential cooling fins
    var tieItems = [];
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2;
      tieItems.push({
        x: 2.32,
        y: Math.cos(phi) * 3.98,
        z: Math.sin(phi) * 3.98,
        rx: phi,
        sx: 2.74,
        sy: 0.42,
        sz: 0.13
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluBright, tieItems));

    // 12 Front M6 robot-link mounting threaded bores + chamfered stainless inserts (R = 3.24)
    var outInsertItems = [];
    var outBoreItems = [];
    for (i = 0; i < 12; i++) {
      phi = (i / 12) * Math.PI * 2;
      var oy = Math.cos(phi) * 3.24;
      var oz = Math.sin(phi) * 3.24;
      outInsertItems.push({ x: 4.085, y: oy, z: oz, sx: 0.024, sy: 0.155, sz: 0.155 });
      outBoreItems.push({ x: 4.092, y: oy, z: oz, sx: 0.024, sy: 0.095, sz: 0.095 });
    }
    group.add(buildInstanced(GEO_CYL_X, MAT.steelChrome, outInsertItems));
    group.add(buildInstanced(GEO_CYL_X, MAT.darkSeal, outBoreItems));

    // 2 Precision alignment dowel pin bushings at 0 deg and 180 deg on front output flange
    var dowelItems = [
      { x: 4.088, y:  2.88, z: 0, sx: 0.036, sy: 0.095, sz: 0.095 },
      { x: 4.088, y: -2.88, z: 0, sx: 0.036, sy: 0.095, sz: 0.095 }
    ];
    group.add(buildInstanced(GEO_CYL_X, MAT.brass, dowelItems));

    // 12 Rear flange mating M5 cap screws
    var rearFlangeBolts = [];
    pushBoltCircle(rearFlangeBolts, 0.90, 3.88, 12, Math.PI / 12, 0.85, 0.9);
    group.add(buildInstanced(GEO_BOLT_HEAD_X, MAT.steelBolt, rearFlangeBolts));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Explodable Actuator Subsystems Along X Axis
  // Allowed IDs ONLY: housing, stator, rotor, reducer, bearing, enc, torque, brake, drv
  // ===========================================================================
  var parts = [];

  // 1. Rear Finned Driver Cover (housing)
  parts.push({
    id: 'housing',
    obj: buildRearHousing(),
    ex: [-9.50, 0, 0]
  });

  // 2. Annular Motor Driver & FOC Controller PCB (drv)
  parts.push({
    id: 'drv',
    obj: buildDriverPcb(),
    ex: [-7.94, 0, 0]
  });

  // 3. Motor-Side High-Resolution Optical Encoder (enc)
  parts.push({
    id: 'enc',
    obj: buildEncoder(false),
    ex: [-7.24, 0, 0]
  });

  // 4. Spring-Applied Electromagnetic Holding Brake (brake)
  parts.push({
    id: 'brake',
    obj: buildElectromagneticBrake(),
    ex: [-6.16, 0, 0]
  });

  // 5. Center Finned Motor & Brake Barrel (housing)
  parts.push({
    id: 'housing',
    obj: buildMainMotorHousing(),
    ex: [-3.72, 0, 0]
  });

  // 6. 18-Slot Frameless Torque Motor Stator (stator)
  parts.push({
    id: 'stator',
    obj: buildFramelessStator(),
    ex: [-1.22, 0, 0]
  });

  // 7. 20-Pole Surface-Mounted Permanent Magnet Rotor (rotor)
  parts.push({
    id: 'rotor',
    obj: buildPmRotor(),
    ex: [1.18, 0, 0]
  });

  // 8. Flat-Disc Harmonic (Strain-Wave) Reducer (reducer)
  parts.push({
    id: 'reducer',
    obj: buildHarmonicReducer(),
    ex: [2.18, 0, 0]
  });

  // 9. Crossed Roller Output Bearing (bearing)
  parts.push({
    id: 'bearing',
    obj: buildCrossedRollerBearing(),
    ex: [3.70, 0, 0]
  });

  // 10. 8-Spoke Shear-Beam Torque Sensor with Strain Gauges (torque)
  parts.push({
    id: 'torque',
    obj: buildSpokeTorqueSensor(),
    ex: [4.64, 0, 0]
  });

  // 11. Output-Side Dual-Readhead Optical Encoder (enc)
  parts.push({
    id: 'enc',
    obj: buildEncoder(true),
    ex: [5.40, 0, 0]
  });

  // 12. Front Finned Output Housing & Robot-Link Mounting Flange (housing)
  parts.push({
    id: 'housing',
    obj: buildFrontOutputHousing(),
    ex: [9.46, 0, 0]
  });

  return parts;
};
