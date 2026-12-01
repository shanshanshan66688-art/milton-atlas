window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// AC Permanent Magnet Synchronous Servo Motor with Electromagnetic Brake & Optical Encoder
// Procedural 3D Exploded Engineering Model (Three.js r128 UMD)
window.GEMINI_MODELS.servo = function (THREE) {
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

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Designed to remain crisp and legible against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Aluminum Housing, Flange & Endbells
    aluBody: stdMat(0x9ba9b8, 0.42, 0.68),
    aluMachined: stdMat(0xc5cfd9, 0.24, 0.82),
    aluFlange: stdMat(0xb1bdc9, 0.32, 0.76),
    aluCover: stdMat(0x8e9fae, 0.38, 0.64),
    aluGroove: stdMat(0x6d7c8c, 0.48, 0.56),
    dataPlate: stdMat(0xd4dce4, 0.28, 0.72),

    // Electrical Silicon Steel (Stator & Rotor Laminations)
    steelLamA: stdMat(0x7e8d9e, 0.34, 0.74),
    steelLamB: stdMat(0x6e7d8f, 0.38, 0.72),
    steelOxide: stdMat(0x586675, 0.50, 0.58),

    // Turned, Ground & Hardened Steel
    shaftSteel: stdMat(0xc8d1da, 0.20, 0.86),
    shaftKey: stdMat(0xdbe2e9, 0.18, 0.88),
    chromeBall: stdMat(0xe2e8ee, 0.12, 0.92),
    bearingRace: stdMat(0xbac5d0, 0.22, 0.86),
    brakeYoke: stdMat(0x768596, 0.34, 0.76),
    brakePlate: stdMat(0xa8b4c0, 0.26, 0.82),
    springSteel: stdMat(0xb6c0ca, 0.28, 0.84),
    boltSteel: stdMat(0xcfd7df, 0.24, 0.85),

    // Copper, Brass & Gold Conductors
    copperU: stdMat(0xd98349, 0.25, 0.80),
    copperV: stdMat(0xca743f, 0.27, 0.78),
    copperW: stdMat(0xe29259, 0.24, 0.81),
    copperBus: stdMat(0xd68650, 0.24, 0.82),
    brass: stdMat(0xd6b45e, 0.28, 0.80),
    goldPin: stdMat(0xe4ba4e, 0.20, 0.86),

    // Permanent Magnets (Schematic Alternating Polarity)
    magNorth: stdMat(0xd07266, 0.28, 0.56),
    magSouth: stdMat(0x6696c4, 0.28, 0.56),
    magBand: stdMat(0xc4ced8, 0.24, 0.82),

    // Insulation, Friction, Seals & Encoder Electronics
    nomex: stdMat(0xe0dad0, 0.62, 0.04),
    frictionPad: stdMat(0xa07555, 0.70, 0.12),
    epoxyAmber: stdMat(0xc6934a, 0.36, 0.12),
    rubberSeal: stdMat(0x4f6072, 0.68, 0.06),
    wireU: stdMat(0xd66c58, 0.50, 0.06),
    wireV: stdMat(0xd8a84a, 0.50, 0.06),
    wireW: stdMat(0x5e98c4, 0.50, 0.06),
    wirePE: stdMat(0x6eaa70, 0.50, 0.06),
    pcbGreen: stdMat(0x3c8f68, 0.42, 0.10),
    icBody: stdMat(0x546272, 0.40, 0.18),
    codewheelGlass: stdMat(0xc4dce8, 0.16, 0.44),
    codewheelChrome: stdMat(0x4a5e72, 0.26, 0.72),
    connShell: stdMat(0x92a4b6, 0.30, 0.76),
    connRing: stdMat(0x76889a, 0.34, 0.72),
    connInsert: stdMat(0x5e7286, 0.56, 0.08),
    connAccentPwr: stdMat(0xd29456, 0.32, 0.70),
    connAccentSig: stdMat(0x6ea6c4, 0.32, 0.70),
    mlccBody: stdMat(0xb8885c, 0.46, 0.10),
    solder: stdMat(0xc6cfd8, 0.22, 0.80)
  };

  // ---------------------------------------------------------------------------
  // Custom ES6 Curve Classes (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  class HelixCurve extends THREE.Curve {
    constructor(radius, length, turns, xStart) {
      super();
      this.radius = radius;
      this.length = length;
      this.turns = turns;
      this.xStart = xStart;
    }

    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var angle = t * Math.PI * 2 * this.turns;
      var x = this.xStart + t * this.length;
      var y = Math.cos(angle) * this.radius;
      var z = Math.sin(angle) * this.radius;
      return target.set(x, y, z);
    }
  }

  // Smooth C1-continuous closed racetrack loop wrapping a stator tooth along +Y
  class RacetrackCoilCurve extends THREE.Curve {
    constructor(x0, x1, yRadius, zHalf, endExt) {
      super();
      this.x0 = x0;
      this.x1 = x1;
      this.yRadius = yRadius;
      this.zHalf = zHalf;
      this.endExt = endExt;
      this.straightLen = Math.max(0.01, x1 - x0);
      this.arcLen = Math.PI * 0.5 * (zHalf + endExt);
      this.totalLen = 2 * this.straightLen + 2 * this.arcLen;
    }

    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var d = ((t % 1) + 1) % 1 * this.totalLen;
      var L = this.straightLen;
      var S = this.arcLen;
      var x, z, a, u;

      if (d < L) {
        u = d / L;
        x = this.x0 + u * L;
        z = this.zHalf;
      } else if (d < L + S) {
        a = ((d - L) / S) * Math.PI;
        x = this.x1 + Math.sin(a) * this.endExt;
        z = Math.cos(a) * this.zHalf;
      } else if (d < 2 * L + S) {
        u = (d - L - S) / L;
        x = this.x1 - u * L;
        z = -this.zHalf;
      } else {
        a = ((d - 2 * L - S) / S) * Math.PI;
        x = this.x0 - Math.sin(a) * this.endExt;
        z = -Math.cos(a) * this.zHalf;
      }
      return target.set(x, this.yRadius, z);
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 UMD compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Merge an array of BufferGeometries into one non-indexed BufferGeometry
  function mergeGeometries(geos) {
    var items = [];
    var totalVerts = 0;
    var i, k, g, nonIdx, pos, norm;

    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      if (!g) continue;
      if (!g.getAttribute('normal')) {
        g.computeVertexNormals();
      }
      nonIdx = g.index ? g.toNonIndexed() : g;
      pos = nonIdx.getAttribute('position');
      norm = nonIdx.getAttribute('normal');
      if (!pos || !norm || pos.count === 0) continue;
      items.push({ pos: pos, norm: norm, count: pos.count });
      totalVerts += pos.count;
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var out = 0;

    for (i = 0; i < items.length; i++) {
      pos = items[i].pos;
      norm = items[i].norm;
      var cnt = items[i].count;
      for (k = 0; k < cnt; k++) {
        positions[out] = pos.getX(k);
        positions[out + 1] = pos.getY(k);
        positions[out + 2] = pos.getZ(k);
        normals[out] = norm.getX(k);
        normals[out + 1] = norm.getY(k);
        normals[out + 2] = norm.getZ(k);
        out += 3;
      }
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    return merged;
  }

  // Build an InstancedMesh from { x, y, z, sx, sy, sz, rx, ry, rz, color }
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

  // CCW rounded rectangle in Shape XY
  function createRoundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.48, hh * 0.48);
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

  // CW circular hole path in Shape XY
  function createCircleHole(cx, cy, r) {
    var p = new THREE.Path();
    p.absarc(cx, cy, r, 0, Math.PI * 2, true);
    return p;
  }

  // Extrude a 2D Shape (in XY -> world -Z, +Y) along world X spanning [x0, x1]
  function extrudeAlongX(shape, x0, x1, opts) {
    opts = opts || {};
    var len = x1 - x0;
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && len > bevelThickness * 2.1;
    var depth = bevelEnabled ? len - bevelThickness * 2 : len;

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? (opts.bevelSegments || 1) : 0,
      curveSegments: opts.curveSegments || 16
    });
    // rotateY(+PI/2): (sx, sy, sz) -> (sz, sy, -sx)
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0 + (bevelEnabled ? bevelThickness : 0), 0, 0);
    return geo;
  }

  // Revolved profile [ [r, x], ... ] around world X-axis (skips duplicate points)
  function createLatheAlongX(profilePairs, radialSegs) {
    var pts = [];
    for (var i = 0; i < profilePairs.length; i++) {
      var r = profilePairs[i][0];
      var ax = profilePairs[i][1];
      if (pts.length > 0) {
        var prev = pts[pts.length - 1];
        if (Math.abs(r - prev.x) < 1e-5 && Math.abs(ax - prev.y) < 1e-5) {
          continue;
        }
      }
      pts.push(new THREE.Vector2(r, ax));
    }
    var geo = new THREE.LatheGeometry(pts, radialSegs || 32);
    // rotateZ(-PI/2): (x, y, z) -> (y, -x, z), mapping Lathe y directly to world +x
    geo.rotateZ(-Math.PI * 0.5);
    return geo;
  }

  // Hollow chamfered annular ring along world X spanning [x0, x1]
  function createRingAlongX(rIn, rOut, x0, x1, segs, chamfer) {
    var c = Math.min(chamfer || 0, (rOut - rIn) * 0.25, (x1 - x0) * 0.25);
    var prof;
    if (c > 0.0005) {
      prof = [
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
    } else {
      prof = [
        [rIn, x0],
        [rOut, x0],
        [rOut, x1],
        [rIn, x1],
        [rIn, x0]
      ];
    }
    return createLatheAlongX(prof, segs || 32);
  }

  // Cylinder centered at xMid along world X
  function createCylAlongX(rTop, rBot, len, segs, xMid) {
    var g = new THREE.CylinderGeometry(rTop, rBot, len, segs || 24);
    g.rotateZ(-Math.PI * 0.5);
    if (xMid) g.translate(xMid, 0, 0);
    return g;
  }

  // Torus lying in YZ plane centered at xPos along world X
  function createTorusAlongX(R, tube, radSegs, tubSegs, xPos) {
    var g = new THREE.TorusGeometry(R, tube, radSegs || 8, tubSegs || 28);
    g.rotateY(Math.PI * 0.5);
    if (xPos) g.translate(xPos, 0, 0);
    return g;
  }

  // Precision hex-socket cap screw oriented along +X (head at x = 0..headLen, shank at x < 0)
  function createSocketBoltGeo(headR, headLen, shankR, shankLen) {
    var geos = [];
    // Washer collar
    var wGeo = createCylAlongX(headR * 1.12, headR * 1.12, headLen * 0.22, 12, headLen * 0.11);
    geos.push(wGeo);
    // Socket head with hex recess illusion (beveled rim + cap)
    var prof = [
      [0, headLen * 0.45],
      [headR * 0.50, headLen * 0.45],
      [headR * 0.52, headLen],
      [headR * 0.90, headLen],
      [headR, headLen * 0.88],
      [headR, headLen * 0.18],
      [0, headLen * 0.18]
    ];
    // Reverse for outward normals: outer goes low->high x, top goes rOut->rIn, inner goes high->low x
    var headProf = [
      [0.001, headLen * 0.18],
      [headR, headLen * 0.18],
      [headR, headLen * 0.88],
      [headR * 0.90, headLen],
      [headR * 0.52, headLen],
      [headR * 0.50, headLen * 0.48],
      [0.001, headLen * 0.48]
    ];
    geos.push(createLatheAlongX(headProf, 12));
    if (shankLen > 0.001) {
      geos.push(createCylAlongX(shankR, shankR, shankLen, 10, -shankLen * 0.5));
    }
    return mergeGeometries(geos);
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (Assembled bounds: ~2.98 x 2.10 x 1.68 <= 4)
  // Rotational axis lies cleanly on the world X-axis (+X = Front Drive End)
  // ---------------------------------------------------------------------------
  var HOUSING_X0 = -0.50;
  var HOUSING_X1 =  0.50;
  var HOUSING_BORE_R = 0.645;
  var HOUSING_FIN_ROOT = 0.718;
  var HOUSING_FIN_TIP = 0.780;

  var FLANGE_X0 = 0.502;
  var FLANGE_X1 = 0.840;
  var FLANGE_W = 1.68;

  var STATOR_X0 = -0.39;
  var STATOR_X1 =  0.39;
  var STATOR_BORE_R = 0.412;
  var STATOR_YOKE_IN = 0.568;
  var STATOR_OUT_R = 0.640;
  var NUM_TEETH = 12;

  var ROTOR_X0 = -0.39;
  var ROTOR_X1 =  0.39;
  var ROTOR_IN_R = 0.187;
  var ROTOR_OUT_R = 0.320;
  var NUM_POLES = 8;

  var MAG_X0 = -0.37;
  var MAG_X1 =  0.37;
  var MAG_IN_R = 0.323;
  var MAG_OUT_R = 0.382;

  var ENDBELL_X0 = -0.680;
  var ENDBELL_X1 = -0.502;

  var BRAKE_X0 = -0.930;
  var BRAKE_X1 = -0.690;

  var ENC_X0 = -1.220;
  var ENC_X1 = -0.950;

  var COVER_X0 = -1.460;
  var COVER_X1 = -0.682;
  var COVER_IN_R = 0.605;

  // Shared unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL_X = createCylAlongX(1, 1, 1, 12, 0);
  var GEO_UNIT_CYL_Y = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_BOLT_M5 = createSocketBoltGeo(0.048, 0.046, 0.026, 0.06);
  var GEO_BOLT_M3 = createSocketBoltGeo(0.024, 0.024, 0.013, 0.02);

  // ---------------------------------------------------------------------------
  // 1A. HOUSING PART 1: Extruded Finned Aluminum Stator Frame
  // ---------------------------------------------------------------------------
  function buildMainHousing() {
    var group = new THREE.Group();
    group.name = 'Main_Stator_Housing';

    // Build CCW outer contour with 5 sculpted cooling fins on bottom/left/right
    // and flat machined connector mounting plateau on top (+Y)
    var pts = [];
    var R0 = HOUSING_FIN_ROOT; // 0.718
    var R1 = HOUSING_FIN_TIP;  // 0.780

    function pushFinStrip(axisConst, startV, endV, isHorizontal, outSign, count) {
      var span = endV - startV;
      var pitch = span / count;
      for (var i = 0; i < count; i++) {
        var a0 = startV + i * pitch;
        var v0 = a0 + pitch * 0.18;
        var v1 = a0 + pitch * 0.28;
        var v2 = a0 + pitch * 0.72;
        var v3 = a0 + pitch * 0.82;
        if (isHorizontal) {
          pts.push([v0, axisConst]);
          pts.push([v1, axisConst + outSign * (R1 - R0)]);
          pts.push([v2, axisConst + outSign * (R1 - R0)]);
          pts.push([v3, axisConst]);
        } else {
          pts.push([axisConst, v0]);
          pts.push([axisConst + outSign * (R1 - R0), v1]);
          pts.push([axisConst + outSign * (R1 - R0), v2]);
          pts.push([axisConst, v3]);
        }
      }
    }

    // Bottom edge (-Y): sx from -0.54 to +0.54
    pts.push([-0.58, -R0]);
    pushFinStrip(-R0, -0.54, 0.54, true, -1, 5);
    pts.push([0.58, -R0]);
    // Bottom-right corner lug
    pts.push([0.64, -0.762]);
    pts.push([0.762, -0.64]);
    pts.push([R0, -0.58]);

    // Right edge (+sx -> world -Z): sy from -0.54 to +0.54
    pushFinStrip(R0, -0.54, 0.54, false, 1, 5);
    pts.push([R0, 0.58]);
    // Top-right corner lug
    pts.push([0.762, 0.64]);
    pts.push([0.64, 0.762]);
    pts.push([0.58, R0]);

    // Top edge (+Y): 2 outer fins + central flat machined connector pad [-0.28, +0.28] + 2 outer fins
    pushFinStrip(R0, 0.54, 0.31, true, 1, 2);
    pts.push([0.285, R0]);
    pts.push([0.275, R1]);
    pts.push([-0.275, R1]);
    pts.push([-0.285, R0]);
    pushFinStrip(R0, -0.31, -0.54, true, 1, 2);
    pts.push([-0.58, R0]);
    // Top-left corner lug
    pts.push([-0.64, 0.762]);
    pts.push([-0.762, 0.64]);
    pts.push([-R0, 0.58]);

    // Left edge (-sx -> world +Z): sy from +0.54 to -0.54
    pushFinStrip(-R0, 0.54, -0.54, false, -1, 5);
    pts.push([-R0, -0.58]);
    // Bottom-left corner lug
    pts.push([-0.762, -0.64]);
    pts.push([-0.64, -0.762]);

    var outerShape = new THREE.Shape();
    outerShape.moveTo(pts[0][0], pts[0][1]);
    for (var pi = 1; pi < pts.length; pi++) {
      outerShape.lineTo(pts[pi][0], pts[pi][1]);
    }
    outerShape.closePath();
    // Central cylindrical stator bore (CW hole)
    outerShape.holes.push(createCircleHole(0, 0, HOUSING_BORE_R));

    // Extrude main ribbed body slightly inset from mating end faces for crisp machined end collars
    var bodyGeo = extrudeAlongX(outerShape, HOUSING_X0 + 0.032, HOUSING_X1 - 0.032, {
      curveSegments: 24
    });
    group.add(enableShadows(new THREE.Mesh(bodyGeo, MAT.aluBody)));

    // Precision CNC-machined front & rear mating end collars (smooth bright aluminum frames)
    var collarShape = createRoundedRectShape(1.48, 1.48, 0.17);
    collarShape.holes.push(createCircleHole(0, 0, HOUSING_BORE_R));
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(collarShape, HOUSING_X1 - 0.032, HOUSING_X1 - 0.002, { curveSegments: 16 }),
      MAT.aluMachined
    )));
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(collarShape, HOUSING_X0 + 0.002, HOUSING_X0 + 0.032, { curveSegments: 16 }),
      MAT.aluMachined
    )));

    // Front & rear elastomer sealing O-rings recessed at the housing end spigots
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.688, 0.011, 8, 32, HOUSING_X1 - 0.004),
      MAT.rubberSeal
    )));
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.688, 0.011, 8, 32, HOUSING_X0 + 0.004),
      MAT.rubberSeal
    )));

    // 4 Corner Tie-Rod Tube Sleeves running along the housing corners
    var cornerCoords = [
      [-0.635, -0.635],
      [ 0.635, -0.635],
      [-0.635,  0.635],
      [ 0.635,  0.635]
    ];
    var cornerSleeves = [];
    for (var ci = 0; ci < cornerCoords.length; ci++) {
      cornerSleeves.push({
        x: 0,
        y: cornerCoords[ci][0],
        z: cornerCoords[ci][1],
        sx: 0.992,
        sy: 0.044,
        sz: 0.044
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_X, MAT.aluMachined, cornerSleeves));

    // Machined Top Connector Mounting Pad Details (ports & threaded bosses at y = +0.780)
    var topPortBases = [
      // Power+Brake circular cable pass-through collar at x = +0.08
      { x:  0.08, y: 0.779, z: 0, sx: 0.105, sy: 0.010, sz: 0.105 },
      // Encoder feedback circular cable pass-through collar at x = -0.28
      { x: -0.28, y: 0.779, z: 0, sx: 0.082, sy: 0.010, sz: 0.082 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL_Y, MAT.aluGroove, topPortBases));

    // Bright machined gasket landing plates on the top pad
    var padLandings = [
      { x:  0.08, y: 0.7805, z: 0, sx: 0.34, sy: 0.004, sz: 0.34 },
      { x: -0.28, y: 0.7805, z: 0, sx: 0.27, sy: 0.004, sz: 0.27 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluMachined, padLandings));

    // Generic Blank Engineering Spec Plate on +Z side face (pure geometry, zero brand text)
    var plateBase = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.32, 0.014),
      MAT.dataPlate
    ));
    plateBase.position.set(0, 0, 0.784);
    group.add(plateBase);

    // Subtle schematic grid bars & 4 corner rivets on the spec plate
    var plateLines = [
      { x: 0, y:  0.095, z: 0.793, sx: 0.44, sy: 0.018, sz: 0.004 },
      { x: 0, y:  0.032, z: 0.793, sx: 0.44, sy: 0.010, sz: 0.004 },
      { x: 0, y: -0.025, z: 0.793, sx: 0.44, sy: 0.010, sz: 0.004 },
      { x: 0, y: -0.082, z: 0.793, sx: 0.44, sy: 0.010, sz: 0.004 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluGroove, plateLines));

    var rivets = [
      { x: -0.23, y:  0.125, z: 0.793, sx: 0.014, sy: 0.014, sz: 0.008 },
      { x:  0.23, y:  0.125, z: 0.793, sx: 0.014, sy: 0.014, sz: 0.008 },
      { x: -0.23, y: -0.125, z: 0.793, sx: 0.014, sy: 0.014, sz: 0.008 },
      { x:  0.23, y: -0.125, z: 0.793, sx: 0.014, sy: 0.014, sz: 0.008 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.boltSteel, rivets));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 1B. HOUSING PART 2: Front Drive-End Mounting Flange, Pilot Spigot & Lip Seal
  // ---------------------------------------------------------------------------
  function buildFrontFlange() {
    var group = new THREE.Group();
    group.name = 'Front_Mounting_Flange';

    // 1. Main Precision Square Mounting Flange Plate: x = [0.620, 0.760]
    var flangeShape = createRoundedRectShape(FLANGE_W, FLANGE_W, 0.16);
    // Central shaft/seal clearance bore
    flangeShape.holes.push(createCircleHole(0, 0, 0.255));
    // 4 real through mounting bolt holes at (+/-0.68, +/-0.68)
    var mountHolePos = [
      [-0.68, -0.68],
      [ 0.68, -0.68],
      [-0.68,  0.68],
      [ 0.68,  0.68]
    ];
    var mi;
    for (mi = 0; mi < mountHolePos.length; mi++) {
      flangeShape.holes.push(createCircleHole(mountHolePos[mi][0], mountHolePos[mi][1], 0.072));
    }
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(flangeShape, 0.620, 0.760, {
        bevelSize: 0.010, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 14
      }),
      MAT.aluFlange
    )));

    // 4 Bright Machined Spot-Face Seat Rings around the Corner Mounting Holes
    var spotFaces = [];
    for (mi = 0; mi < mountHolePos.length; mi++) {
      // Shape sx maps to world -z, sy maps to world +y
      spotFaces.push({
        x: 0.762,
        y: mountHolePos[mi][1],
        z: -mountHolePos[mi][0],
        sx: 1, sy: 1, sz: 1
      });
    }
    var spotGeo = createRingAlongX(0.074, 0.118, -0.004, 0.004, 20, 0.001);
    group.add(buildInstanced(spotGeo, MAT.aluMachined, spotFaces));

    // 2. Front Precision Centering Pilot Spigot (Locating Boss): x = [0.760, 0.840]
    var spigotProf = [
      [0.255, 0.758],
      [0.545, 0.758],
      [0.545, 0.822],
      [0.525, 0.840],
      [0.268, 0.840],
      [0.255, 0.826],
      [0.255, 0.758]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(spigotProf, 36),
      MAT.aluMachined
    )));

    // 3. Rear Housing Register Skirt & Front Bearing Housing Boss: x = [0.502, 0.622]
    // Outer square-rounded transition skirt matching main housing
    var skirtShape = createRoundedRectShape(1.46, 1.46, 0.16);
    skirtShape.holes.push(createCircleHole(0, 0, 0.565));
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(skirtShape, 0.502, 0.622, { curveSegments: 16 }),
      MAT.aluBody
    )));

    // Machined inner bearing housing bore (R_in = 0.408 holds Front Bearing R_out = 0.405)
    var bossProf = [
      [0.408, 0.506],
      [0.570, 0.506],
      [0.570, 0.692],
      [0.255, 0.692],
      [0.255, 0.684],
      [0.408, 0.684],
      [0.408, 0.506]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(bossProf, 32),
      MAT.aluMachined
    )));

    // 4 Radial Cast Stiffening Webs inside the flange rear cavity
    var gussets = [];
    for (var gi = 0; gi < 4; gi++) {
      var ga = gi * Math.PI * 0.5;
      gussets.push({
        x: 0.562,
        y: Math.cos(ga) * 0.555,
        z: Math.sin(ga) * 0.555,
        sx: 0.105,
        sy: 0.045,
        sz: 0.045,
        rx: ga
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluBody, gussets));

    // 4. Radial Nitrile Oil Lip Seal seated inside Front Pilot Bore: x = [0.720, 0.810]
    // Inner lip R = 0.170 clears shaft oil-seal collar R = 0.168
    var sealProf = [
      [0.170, 0.724],
      [0.253, 0.724],
      [0.253, 0.806],
      [0.205, 0.806],
      [0.188, 0.788],
      [0.170, 0.788],
      [0.170, 0.724]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(sealProf, 28),
      MAT.rubberSeal
    )));
    // Stainless oil-seal casing ring face
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.206, 0.252, 0.804, 0.812, 28, 0.002),
      MAT.aluMachined
    )));

    // 5. Four Corner Stainless Hex-Socket Flange Tie-Bolts (fastening flange to main housing)
    var flangeBolts = [
      { x: 0.760, y: -0.515, z: -0.515 },
      { x: 0.760, y:  0.515, z: -0.515 },
      { x: 0.760, y: -0.515, z:  0.515 },
      { x: 0.760, y:  0.515, z:  0.515 }
    ];
    group.add(buildInstanced(GEO_BOLT_M5, MAT.boltSteel, flangeBolts));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 2. STATOR: 12-Slot Laminated Electrical Silicon-Steel Stator Core
  // ---------------------------------------------------------------------------
  function buildStatorCore() {
    var group = new THREE.Group();
    group.name = 'Laminated_Stator_Core';

    // Build CCW outer stator silhouette with 4 axial TIG weld/indexing notches at 45 deg
    var outerSegs = 48;
    var statorShape = new THREE.Shape();
    var i, a, rOut;
    for (i = 0; i <= outerSegs; i++) {
      a = (i / outerSegs) * Math.PI * 2;
      // Check proximity to 45, 135, 225, 315 deg weld grooves
      var mod90 = ((a + Math.PI * 0.25) % (Math.PI * 0.5) + Math.PI * 0.5) % (Math.PI * 0.5);
      var distNotch = Math.min(mod90, Math.PI * 0.5 - mod90);
      rOut = distNotch < 0.07 ? STATOR_OUT_R - 0.016 : STATOR_OUT_R;
      var sx = Math.cos(a) * rOut;
      var sy = Math.sin(a) * rOut;
      if (i === 0) statorShape.moveTo(sx, sy);
      else statorShape.lineTo(sx, sy);
    }
    statorShape.closePath();

    // Build CW inner 12-tooth & 12-slot contour
    // Tooth k centered at Shape angle PI/2 + k * (2*PI / 12) so tooth 0 aligns with world +Y
    var innerPath = new THREE.Path();
    var toothPitch = (Math.PI * 2) / NUM_TEETH;
    var rBore = STATOR_BORE_R;     // 0.412
    var rShoeOut = 0.435;
    var rYoke = STATOR_YOKE_IN;    // 0.568
    var halfToothW = 0.041;        // Stem width = 0.082
    var halfShoeAng = 0.180;       // Flared tooth tip (~20.6 deg total, leaves ~9.4 deg slot opening)
    var halfStemInAng = Math.asin(halfToothW / rShoeOut);
    var halfStemOutAng = Math.asin(halfToothW / rYoke);

    var firstPt = true;
    function pushPolar(rad, ang) {
      var px = Math.cos(ang) * rad;
      var py = Math.sin(ang) * rad;
      if (firstPt) {
        innerPath.moveTo(px, py);
        firstPt = false;
      } else {
        innerPath.lineTo(px, py);
      }
    }

    // Step k decreasing (CW winding) to form valid inner hole
    for (var k = NUM_TEETH - 1; k >= 0; k--) {
      var tc = Math.PI * 0.5 + k * toothPitch;
      var nextSlotMid = tc - toothPitch * 0.5;

      // Tooth tip arc (high angle -> low angle)
      pushPolar(rBore, tc + halfShoeAng);
      pushPolar(rBore, tc);
      pushPolar(rBore, tc - halfShoeAng);
      // Shoe underside bevel to tooth stem flank
      pushPolar(rShoeOut, tc - halfStemInAng);
      // Parallel tooth flank out to slot bottom
      pushPolar(rYoke, tc - halfStemOutAng);
      // Slot bottom arc midpoint
      pushPolar(rYoke, nextSlotMid);
      // Next tooth's +flank down to shoe bevel
      var nextTc = Math.PI * 0.5 + (k - 1) * toothPitch;
      pushPolar(rYoke, nextTc + halfStemOutAng);
      pushPolar(rShoeOut, nextTc + halfStemInAng);
    }
    innerPath.closePath();
    statorShape.holes.push(innerPath);

    // Build 10 stacked electrical-steel lamination packets (5 even + 5 odd alternating shades)
    var numPackets = 10;
    var totalLen = STATOR_X1 - STATOR_X0; // 0.78
    var pitch = totalLen / numPackets;    // 0.078
    var pktLen = pitch - 0.005;           // 0.073 solid packet, 0.005 visible seam recess

    var packetGeo = extrudeAlongX(statorShape, -pktLen * 0.5, pktLen * 0.5, {
      curveSegments: 1
    });

    var evenItems = [];
    var oddItems = [];
    for (var p = 0; p < numPackets; p++) {
      var cx = STATOR_X0 + (p + 0.5) * pitch;
      if (p % 2 === 0) {
        evenItems.push({ x: cx, y: 0, z: 0 });
      } else {
        oddItems.push({ x: cx, y: 0, z: 0 });
      }
    }
    group.add(buildInstanced(packetGeo, MAT.steelLamA, evenItems));
    group.add(buildInstanced(packetGeo, MAT.steelLamB, oddItems));

    // Recessed continuous dark silicon-steel core backing visible inside the lamination seams
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(STATOR_YOKE_IN + 0.006, STATOR_OUT_R - 0.008, STATOR_X0 + 0.01, STATOR_X1 - 0.01, 32, 0),
      MAT.steelOxide
    )));

    // 4 Axial TIG Welding Seams seated inside the 45-degree outer notches
    var weldItems = [];
    for (var wi = 0; wi < 4; wi++) {
      var wa = Math.PI * 0.25 + wi * Math.PI * 0.5;
      weldItems.push({
        x: 0,
        y: Math.sin(wa) * (STATOR_OUT_R - 0.012),
        z: -Math.cos(wa) * (STATOR_OUT_R - 0.012),
        sx: totalLen - 0.02,
        sy: 0.014,
        sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_X, MAT.aluMachined, weldItems));

    // Front & rear stamped steel end-compression clamp rings on the yoke face
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(STATOR_YOKE_IN + 0.004, STATOR_OUT_R - 0.010, STATOR_X1 - 0.002, STATOR_X1 + 0.008, 32, 0.002),
      MAT.steelOxide
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(STATOR_YOKE_IN + 0.004, STATOR_OUT_R - 0.010, STATOR_X0 - 0.008, STATOR_X0 + 0.002, 32, 0.002),
      MAT.steelOxide
    )));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 3. WINDING: 12 Concentrated 3-Phase Copper Coils + Bobbins + Star Busbar + Leads
  // ---------------------------------------------------------------------------
  function buildStatorWinding() {
    var group = new THREE.Group();
    group.name = 'Three_Phase_Stator_Winding';

    // Build ONE master multi-turn wound copper coil geometry around tooth 0 (+Y axis)
    // 3 radial wire layers x 2 tangential wraps = 6 layered racetrack TubeGeometries
    var wireR = 0.013;
    var layerYs = [0.456, 0.498, 0.540];
    var outerZHalves = [0.084, 0.092, 0.100]; // Follow trapezoidal stator slot cleanly
    var coilTurnGeos = [];
    var li;

    for (li = 0; li < layerYs.length; li++) {
      var yL = layerYs[li];
      // Inner wrap tightly hugging tooth bobbin
      var innerCurve = new RacetrackCoilCurve(-0.392, 0.392, yL, 0.059, 0.036);
      coilTurnGeos.push(new THREE.TubeGeometry(innerCurve, 20, wireR, 5, true));
      // Outer wrap filling slot space cleanly without touching adjacent phase coil
      var outerCurve = new RacetrackCoilCurve(-0.392, 0.392, yL, outerZHalves[li], 0.056);
      coilTurnGeos.push(new THREE.TubeGeometry(outerCurve, 20, wireR, 5, true));
    }
    var singleCoilGeo = mergeGeometries(coilTurnGeos);

    // Build ONE master insulating Nomex/PBT slot-liner & end-bobbin cheek geometry around tooth 0
    var bobbinGeos = [];
    // Front & rear cheek flanges with rectangular slot opening around tooth stem
    var cheekShape = createRoundedRectShape(0.185, 0.128, 0.014);
    var cheekHole = new THREE.Path();
    cheekHole.moveTo(-0.044,  0.062);
    cheekHole.lineTo( 0.044,  0.062);
    cheekHole.lineTo( 0.044, -0.062);
    cheekHole.lineTo(-0.044, -0.062);
    cheekHole.closePath();
    cheekShape.holes.push(cheekHole);

    var frontCheek = extrudeAlongX(cheekShape, 0.391, 0.404, { curveSegments: 6 });
    frontCheek.translate(0, 0.500, 0);
    bobbinGeos.push(frontCheek);

    var rearCheek = extrudeAlongX(cheekShape, -0.404, -0.391, { curveSegments: 6 });
    rearCheek.translate(0, 0.500, 0);
    bobbinGeos.push(rearCheek);

    // Thin axial slot-liner side walls separating copper coil from steel tooth flanks
    var linerL = new THREE.BoxGeometry(0.786, 0.126, 0.005);
    linerL.translate(0, 0.500, 0.045);
    bobbinGeos.push(linerL);
    var linerR = new THREE.BoxGeometry(0.786, 0.126, 0.005);
    linerR.translate(0, 0.500, -0.045);
    bobbinGeos.push(linerR);

    var singleBobbinGeo = mergeGeometries(bobbinGeos);

    // 12-slot / 8-pole fractional-slot phase pattern: U+ U- V+ V- W+ W- (repeated twice)
    var phaseUItems = [];
    var phaseVItems = [];
    var phaseWItems = [];
    var bobbinItems = [];
    var crimpItems = [];

    for (var k = 0; k < NUM_TEETH; k++) {
      var rx = k * ((Math.PI * 2) / NUM_TEETH);
      var item = { x: 0, y: 0, z: 0, rx: rx };
      var phaseIdx = Math.floor(k / 2) % 3;
      if (phaseIdx === 0) phaseUItems.push(item);
      else if (phaseIdx === 1) phaseVItems.push(item);
      else phaseWItems.push(item);

      bobbinItems.push(item);

      // Crimped copper terminal tab connecting each coil's rear end-turn to the phase busbar ring
      var rTab = 0.505 + phaseIdx * 0.028;
      crimpItems.push({
        x: -0.464,
        y: Math.cos(rx) * rTab,
        z: Math.sin(rx) * rTab,
        sx: 0.028,
        sy: 0.020,
        sz: 0.016,
        rx: rx
      });
    }

    group.add(buildInstanced(singleCoilGeo, MAT.copperU, phaseUItems));
    group.add(buildInstanced(singleCoilGeo, MAT.copperV, phaseVItems));
    group.add(buildInstanced(singleCoilGeo, MAT.copperW, phaseWItems));
    group.add(buildInstanced(singleBobbinGeo, MAT.nomex, bobbinItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBus, crimpItems));

    // Rear End-Turn Insulating Phase-Busbar Carrier Ring: x = [-0.494, -0.464]
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.470, 0.584, -0.494, -0.466, 36, 0.004),
      MAT.nomex
    )));

    // 3 Concentric Exposed Copper Phase Collector Bus Rings (U, V, W) embedded on rear carrier face
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.502, 0.0075, 6, 32, -0.493),
      MAT.copperU
    )));
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.530, 0.0075, 6, 32, -0.493),
      MAT.copperV
    )));
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.558, 0.0075, 6, 32, -0.493),
      MAT.copperW
    )));

    // Front End-Turn Nomex Lacing Cord Ring & Radial Ties
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.520, 0.007, 6, 32, 0.458),
      MAT.nomex
    )));

    // 4 Insulated Phase & PE Power Lead Wires routing from Rear Busbar upward to Top Terminal Pad
    var leadSpecs = [
      { z0: -0.09, z1: -0.055, mat: MAT.wireU },
      { z0: -0.03, z1: -0.018, mat: MAT.wireV },
      { z0:  0.03, z1:  0.018, mat: MAT.wireW },
      { z0:  0.09, z1:  0.055, mat: MAT.wirePE }
    ];
    for (var wi = 0; wi < leadSpecs.length; wi++) {
      var ls = leadSpecs[wi];
      var leadCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.478, 0.560, ls.z0),
        new THREE.Vector3(-0.440, 0.618, ls.z0 * 0.85),
        new THREE.Vector3(-0.220, 0.628, ls.z1),
        new THREE.Vector3( 0.040, 0.635, ls.z1),
        new THREE.Vector3( 0.080, 0.725, ls.z1 * 0.75)
      ]);
      group.add(enableShadows(new THREE.Mesh(
        new THREE.TubeGeometry(leadCurve, 16, 0.011, 6, false),
        ls.mat
      )));
    }

    return group;
  }

  // ---------------------------------------------------------------------------
  // 4. ROTOR: Laminated Silicon-Steel Rotor Core + Balancing End Rings + Ribs
  // ---------------------------------------------------------------------------
  function buildRotorCore() {
    var group = new THREE.Group();
    group.name = 'Laminated_Rotor_Core';

    // Build CCW outer rotor core profile with 8 small magnet-locating indexing ribs
    // Ribs sit midway between the 8 magnet poles at PI/2 + (p + 0.5) * PI/4
    var rotorShape = new THREE.Shape();
    var segsPerPole = 8;
    var totalSegs = NUM_POLES * segsPerPole;
    var ribHalfAng = 0.040; // ~2.3 deg half-width inside the 4 deg half-gap between magnets
    var rCore = ROTOR_OUT_R;       // 0.320
    var rRib = ROTOR_OUT_R + 0.016; // 0.336

    for (var i = 0; i <= totalSegs; i++) {
      var a = Math.PI * 0.5 + (i / totalSegs) * Math.PI * 2;
      // Compute angular offset from nearest inter-pole rib centerline
      var polePhase = ((i / segsPerPole) % 1 + 1) % 1; // 0.5 is rib center
      var dRib = Math.abs(polePhase - 0.5) * (Math.PI * 2 / NUM_POLES);
      var rad = dRib < ribHalfAng ? rRib : rCore;
      var sx = Math.cos(a) * rad;
      var sy = Math.sin(a) * rad;
      if (i === 0) rotorShape.moveTo(sx, sy);
      else rotorShape.lineTo(sx, sy);
    }
    rotorShape.closePath();

    // Central shaft bore (CW hole, R = 0.187 clearing shaft rotor seat 0.184)
    rotorShape.holes.push(createCircleHole(0, 0, ROTOR_IN_R));

    // 8 Axial Lightening & Inertia-Reduction Holes punched through rotor web at R = 0.254
    for (var h = 0; h < NUM_POLES; h++) {
      var ha = Math.PI * 0.5 + h * ((Math.PI * 2) / NUM_POLES);
      rotorShape.holes.push(createCircleHole(Math.cos(ha) * 0.254, Math.sin(ha) * 0.254, 0.027));
    }

    // 8 stacked electrical steel rotor lamination packets (4 even + 4 odd alternating tones)
    var numPkts = 8;
    var totalLen = ROTOR_X1 - ROTOR_X0; // 0.78
    var pitch = totalLen / numPkts;
    var pktLen = pitch - 0.005;
    var pktGeo = extrudeAlongX(rotorShape, -pktLen * 0.5, pktLen * 0.5, {
      curveSegments: 8
    });

    var evenItems = [];
    var oddItems = [];
    for (var p = 0; p < numPkts; p++) {
      var cx = ROTOR_X0 + (p + 0.5) * pitch;
      if (p % 2 === 0) evenItems.push({ x: cx, y: 0, z: 0 });
      else oddItems.push({ x: cx, y: 0, z: 0 });
    }
    group.add(buildInstanced(pktGeo, MAT.steelLamA, evenItems));
    group.add(buildInstanced(pktGeo, MAT.steelLamB, oddItems));

    // Recessed inner core sleeve visible between lamination seams
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(ROTOR_IN_R + 0.002, ROTOR_IN_R + 0.032, ROTOR_X0 + 0.01, ROTOR_X1 - 0.01, 24, 0),
      MAT.steelOxide
    )));

    // Front & Rear Non-Magnetic Brass End Clamping & Dynamic Balancing Rings: x = +/- [0.390, 0.412]
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(ROTOR_IN_R + 0.002, ROTOR_OUT_R - 0.006, ROTOR_X1, ROTOR_X1 + 0.022, 32, 0.003),
      MAT.brass
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(ROTOR_IN_R + 0.002, ROTOR_OUT_R - 0.006, ROTOR_X0 - 0.022, ROTOR_X0, 32, 0.003),
      MAT.brass
    )));

    // 8 Through-Rivet Heads + 4 Dynamic Balancing Pins on Front & Rear Brass End Rings
    var rivetItems = [];
    for (var ri = 0; ri < NUM_POLES; ri++) {
      var ra = (ri + 0.5) * ((Math.PI * 2) / NUM_POLES);
      var ry = Math.cos(ra) * 0.254;
      var rz = Math.sin(ra) * 0.254;
      rivetItems.push({ x: ROTOR_X1 + 0.024, y: ry, z: rz, sx: 0.008, sy: 0.016, sz: 0.016 });
      rivetItems.push({ x: ROTOR_X0 - 0.024, y: ry, z: rz, sx: 0.008, sy: 0.016, sz: 0.016 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_X, MAT.boltSteel, rivetItems));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 5. MAGNET: 8-Pole Axially-Segmented NdFeB Surface Permanent Magnets + Bands
  // Includes smooth delayed radial bloom via obj.userData.onExplode(t)
  // ---------------------------------------------------------------------------
  function buildRotorMagnets() {
    var group = new THREE.Group();
    group.name = 'Rotor_Permanent_Magnets';

    // Curved annular arc cross-section centered at +Y (Shape angle PI/2)
    // Spans +/- 0.320 rad (+/- 18.3 deg) leaving 8.3 deg inter-pole gap for rotor ribs
    function createArcGeo(rIn, rOut, halfAng, x0, x1, bevel) {
      var s = new THREE.Shape();
      var aStart = Math.PI * 0.5 - halfAng;
      var aEnd = Math.PI * 0.5 + halfAng;
      s.absarc(0, 0, rOut, aStart, aEnd, false);
      s.absarc(0, 0, rIn, aEnd, aStart, true);
      s.closePath();
      return extrudeAlongX(s, x0, x1, {
        bevelSize: bevel ? 0.004 : 0,
        bevelThickness: bevel ? 0.004 : 0,
        bevelSegments: bevel ? 1 : 0,
        curveSegments: 8
      });
    }

    // 3 Axially Segmented Eddy-Current-Reducing Magnet Blocks per Pole
    var segLen = 0.236;
    var segGap = 0.016;
    var segGeo = createArcGeo(MAG_IN_R, MAG_OUT_R, 0.318, -segLen * 0.5, segLen * 0.5, true);
    // Stainless steel retention end-band arc segments seated on the magnet OD
    var bandGeo = createArcGeo(MAG_OUT_R + 0.002, MAG_OUT_R + 0.008, 0.340, -0.026, 0.026, false);

    var segXs = [-(segLen + segGap), 0, (segLen + segGap)];
    var poleGroups = [];
    var poleDirsY = [];
    var poleDirsZ = [];

    for (var p = 0; p < NUM_POLES; p++) {
      var rotX = p * ((Math.PI * 2) / NUM_POLES);
      var pGrp = new THREE.Group();
      pGrp.rotation.x = rotX;

      var poleMat = (p % 2 === 0) ? MAT.magNorth : MAT.magSouth;
      for (var si = 0; si < segXs.length; si++) {
        var blk = enableShadows(new THREE.Mesh(segGeo, poleMat));
        blk.position.x = segXs[si];
        pGrp.add(blk);
      }

      // Front & rear stainless retention band arcs ride outward cleanly with each pole
      var frontBand = enableShadows(new THREE.Mesh(bandGeo, MAT.magBand));
      frontBand.position.x = MAG_X1 - 0.036;
      pGrp.add(frontBand);

      var rearBand = enableShadows(new THREE.Mesh(bandGeo, MAT.magBand));
      rearBand.position.x = MAG_X0 + 0.036;
      pGrp.add(rearBand);

      group.add(pGrp);
      poleGroups.push(pGrp);
      // Matching world radial outward unit vector for rotation.x = rotX acting on +Y
      poleDirsY.push(Math.cos(rotX));
      poleDirsZ.push(Math.sin(rotX));
    }

    // Zero-allocation explode hook: slide coaxially out of stator bore first,
    // then bloom radially outward around the exposed rotor core after t > 0.32
    var BLOOM_DIST = 0.33;
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      var s = (u - 0.32) / 0.68;
      if (s < 0) s = 0;
      if (s > 1) s = 1;
      var ease = s * s * (3 - 2 * s);
      var d = BLOOM_DIST * ease;

      for (var idx = 0; idx < poleGroups.length; idx++) {
        poleGroups[idx].position.y = poleDirsY[idx] * d;
        poleGroups[idx].position.z = poleDirsZ[idx] * d;
      }
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 6. SHAFT: CNC-Turned Stepped Precision Output Shaft + Keyway + Parallel Key
  // ---------------------------------------------------------------------------
  function buildOutputShaft() {
    var group = new THREE.Group();
    group.name = 'Precision_Output_Shaft';

    // Main turned stepped profile from Rear Encoder Stub (-1.21) to Keyway Start (+0.96)
    // Strictly monotonic step-down from central rotor seat toward both ends
    var shaftProf = [
      // Rear face with center tap recess at x = -1.21
      [0.001, -1.195],
      [0.032, -1.195],
      [0.034, -1.210],
      [0.078, -1.210],
      [0.085, -1.202],
      // Encoder mounting stub: [-1.21, -0.94], R = 0.085
      [0.085, -0.944],
      [0.092, -0.938],
      // Brake spline root shaft: [-0.94, -0.67], R = 0.132
      [0.128, -0.938],
      [0.132, -0.932],
      [0.132, -0.674],
      // Rear bearing journal: [-0.67, -0.51], R = 0.155
      [0.151, -0.670],
      [0.155, -0.665],
      [0.155, -0.514],
      // Smooth transition taper to rotor core seat: [-0.51, -0.42]
      [0.168, -0.506],
      [0.184, -0.422],
      // Central rotor core seat: [-0.42, +0.42], R = 0.184
      [0.184,  0.422],
      // Transition taper to front bearing journal: [+0.42, +0.51]
      [0.176,  0.506],
      // Front bearing journal: [+0.51, +0.69], R = 0.170
      [0.170,  0.512],
      [0.170,  0.690],
      // Front oil seal collar: [+0.69, +0.82], R = 0.168
      [0.168,  0.694],
      [0.168,  0.816],
      [0.162,  0.822],
      // Output shaft root before keyway: [+0.82, +0.96], R = 0.142
      [0.142,  0.826],
      [0.142,  0.960],
      [0.001,  0.960]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(shaftProf, 32),
      MAT.shaftSteel
    )));

    // Real Milled Keyway Section on Output Shaft: x = [+0.96, +1.42], R = 0.142
    var rOut = 0.142;
    var slotHalfW = 0.025; // Slot width 0.050
    var slotFloorY = 0.114;
    var yInt = Math.sqrt(rOut * rOut - slotHalfW * slotHalfW);
    var aRight = Math.atan2(yInt, slotHalfW);
    var aLeft = Math.PI - aRight;

    var keySecShape = new THREE.Shape();
    keySecShape.moveTo(-slotHalfW, yInt);
    keySecShape.absarc(0, 0, rOut, aLeft, Math.PI * 2 + aRight, false);
    keySecShape.lineTo(slotHalfW, slotFloorY);
    keySecShape.lineTo(-slotHalfW, slotFloorY);
    keySecShape.closePath();

    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(keySecShape, 0.960, 1.420, { curveSegments: 24 }),
      MAT.shaftSteel
    )));

    // Front Output Shaft Nose Cap with DIN Center-Tapped Bore: x = [+1.42, +1.52]
    var noseProf = [
      [0.001, 1.420],
      [0.142, 1.420],
      [0.142, 1.502],
      [0.126, 1.520],
      [0.044, 1.520],
      [0.042, 1.465],
      [0.001, 1.465]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(noseProf, 32),
      MAT.shaftSteel
    )));

    // Seated Hardened Parallel Steel Key inside the Milled Keyway: x = [+0.97, +1.41]
    // Top reaches y = 0.166 (< 0.170 oil seal & < 0.172 front bearing bore for collision-free slide!)
    var keyPlan = createRoundedRectShape(0.436, 0.046, 0.022);
    var keyGeo = new THREE.ExtrudeGeometry(keyPlan, {
      depth: 0.046,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 1,
      curveSegments: 8
    });
    keyGeo.rotateX(-Math.PI * 0.5);
    keyGeo.translate(1.190, 0.118, 0);
    group.add(enableShadows(new THREE.Mesh(keyGeo, MAT.shaftKey)));

    // 12 Axial Involute-Style Brake Spline Teeth on Rear Brake Seat: x = [-0.92, -0.71]
    var splineItems = [];
    for (var si = 0; si < 12; si++) {
      var sa = si * ((Math.PI * 2) / 12);
      splineItems.push({
        x: -0.815,
        y: Math.cos(sa) * 0.135,
        z: Math.sin(sa) * 0.135,
        sx: 0.210,
        sy: 0.014,
        sz: 0.014,
        rx: sa
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.shaftSteel, splineItems));

    // Front & Rear Precision Spring-Steel Retaining Circlips (Snap Rings)
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.161, 0.007, 6, 24, -0.662),
      MAT.springSteel
    )));
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.175, 0.007, 6, 24, 0.684),
      MAT.springSteel
    )));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 7. BEARING: Precision Deep-Groove Ball Bearings (Front DE & Rear NDE)
  // ---------------------------------------------------------------------------
  function buildBallBearing(cfg) {
    var group = new THREE.Group();
    group.name = cfg.name;

    var x0 = cfg.x0;
    var x1 = cfg.x1;
    var xMid = (x0 + x1) * 0.5;
    var w = x1 - x0;
    var rIn = cfg.rIn;
    var rOut = cfg.rOut;
    var rPitch = (rIn + rOut) * 0.5;
    var ballR = (rOut - rIn) * 0.228;
    var rInnerOuter = rPitch - ballR * 0.68;
    var rOuterInner = rPitch + ballR * 0.68;

    // Chamfered Inner Bearing Race with Recessed Ball Track Groove
    var innerProf = [
      [rIn + 0.006, x0],
      [rInnerOuter - 0.005, x0],
      [rInnerOuter, x0 + 0.006],
      [rInnerOuter, xMid - ballR * 0.55],
      [rPitch - ballR * 0.92, xMid],
      [rInnerOuter, xMid + ballR * 0.55],
      [rInnerOuter, x1 - 0.006],
      [rInnerOuter - 0.005, x1],
      [rIn + 0.006, x1],
      [rIn, x1 - 0.006],
      [rIn, x0 + 0.006],
      [rIn + 0.006, x0]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(innerProf, 28),
      MAT.bearingRace
    )));

    // Chamfered Outer Bearing Race with Recessed Ball Track Groove
    var outerProf = [
      [rOuterInner + 0.005, x0],
      [rOut - 0.007, x0],
      [rOut, x0 + 0.007],
      [rOut, x1 - 0.007],
      [rOut - 0.007, x1],
      [rOuterInner + 0.005, x1],
      [rOuterInner, x1 - 0.006],
      [rOuterInner, xMid + ballR * 0.55],
      [rPitch + ballR * 0.92, xMid],
      [rOuterInner, xMid - ballR * 0.55],
      [rOuterInner, x0 + 0.006],
      [rOuterInner + 0.005, x0]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(outerProf, 28),
      MAT.bearingRace
    )));

    // Mirror-Lapped Chrome Steel Bearing Balls (InstancedMesh)
    var ballGeo = new THREE.SphereGeometry(ballR, 10, 7);
    var ballItems = [];
    var rivetItems = [];
    for (var bi = 0; bi < cfg.numBalls; bi++) {
      var ba = bi * ((Math.PI * 2) / cfg.numBalls);
      ballItems.push({
        x: xMid,
        y: Math.cos(ba) * rPitch,
        z: Math.sin(ba) * rPitch
      });
      // Stamped brass ribbon cage pocket spacer midway between balls
      var ra = (bi + 0.5) * ((Math.PI * 2) / cfg.numBalls);
      rivetItems.push({
        x: xMid,
        y: Math.cos(ra) * rPitch,
        z: Math.sin(ra) * rPitch,
        sx: w * 0.58,
        sy: ballR * 0.52,
        sz: ballR * 0.52
      });
    }
    group.add(buildInstanced(ballGeo, MAT.chromeBall, ballItems));
    group.add(buildInstanced(GEO_UNIT_CYL_X, MAT.brass, rivetItems));

    // Stamped Brass Wave-Ribbon Retainer Cage Rings flanking the balls
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(rPitch, ballR * 0.22, 6, 28, xMid - ballR * 0.62),
      MAT.brass
    )));
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(rPitch, ballR * 0.22, 6, 28, xMid + ballR * 0.62),
      MAT.brass
    )));

    // One-sided Nitrile Labyrinth Dust Shield on the outer face (inner face stays open to show balls!)
    var shieldX = cfg.shieldFront ? (x1 - 0.016) : (x0 + 0.016);
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(rInnerOuter + 0.004, rOuterInner - 0.003, shieldX - 0.006, shieldX + 0.006, 28, 0.001),
      MAT.rubberSeal
    )));

    // Optional Preload Wave Washer seated on rear bearing front face
    if (cfg.waveWasher) {
      group.add(enableShadows(new THREE.Mesh(
        createRingAlongX(rOuterInner + 0.006, rOut - 0.004, x1 + 0.002, x1 + 0.010, 24, 0.001),
        MAT.springSteel
      )));
    }

    return group;
  }

  // ---------------------------------------------------------------------------
  // 8. BRAKE: Fail-Safe Spring-Applied Electromagnetic Holding Brake
  // 5 internal sub-assemblies fan smoothly apart via obj.userData.onExplode(t)
  // ---------------------------------------------------------------------------
  function buildHoldingBrake() {
    var group = new THREE.Group();
    group.name = 'Electromagnetic_Holding_Brake';

    // (A) Stationary Ground-Steel Friction Counter-Plate: x = [-0.716, -0.690]
    var counterGrp = new THREE.Group();
    counterGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.205, 0.555, -0.716, -0.690, 32, 0.004),
      MAT.brakePlate
    )));
    group.add(counterGrp);

    // (B) Rotating Splined Friction Disc (Brake Rotor): x = [-0.764, -0.722]
    var frictionGrp = new THREE.Group();
    // Central broached steel splined hub (bore 0.146 clears shaft spline 0.142)
    frictionGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.146, 0.225, -0.770, -0.718, 24, 0.004),
      MAT.shaftSteel
    )));
    // 12 internal broached spline teeth inside hub bore
    var hubTeeth = [];
    for (var ti = 0; ti < 12; ti++) {
      var ta = (ti + 0.5) * ((Math.PI * 2) / 12);
      hubTeeth.push({
        x: -0.744,
        y: Math.cos(ta) * 0.150,
        z: Math.sin(ta) * 0.150,
        sx: 0.048,
        sy: 0.012,
        sz: 0.012,
        rx: ta
      });
    }
    frictionGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.shaftSteel, hubTeeth));

    // Steel friction carrier core plate
    frictionGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.222, 0.515, -0.752, -0.734, 32, 0.002),
      MAT.aluMachined
    )));

    // 6 Segmented Sintered Bronze-Composite Friction Lining Sectors on BOTH faces
    var padShape = new THREE.Shape();
    var padHalfAng = 0.44; // ~50 deg per sector, leaving 10 deg thermal dust slots
    padShape.absarc(0, 0, 0.505, -padHalfAng, padHalfAng, false);
    padShape.absarc(0, 0, 0.285, padHalfAng, -padHalfAng, true);
    padShape.closePath();
    var padGeo = extrudeAlongX(padShape, -0.006, 0.006, { curveSegments: 8 });
    var padItems = [];
    for (var pi = 0; pi < 6; pi++) {
      var pa = pi * (Math.PI / 3);
      padItems.push({ x: -0.728, y: 0, z: 0, rx: pa });
      padItems.push({ x: -0.758, y: 0, z: 0, rx: pa });
    }
    frictionGrp.add(buildInstanced(padGeo, MAT.frictionPad, padItems));
    group.add(frictionGrp);

    // (C) Axial-Sliding Ferromagnetic Armature Pressure Plate: x = [-0.806, -0.770]
    var armatureGrp = new THREE.Group();
    armatureGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.215, 0.558, -0.806, -0.770, 32, 0.004),
      MAT.brakePlate
    )));
    // 3 Outer Anti-Rotation Guide Lug Ears (120 deg apart)
    var earItems = [];
    for (var ei = 0; ei < 3; ei++) {
      var ea = ei * ((Math.PI * 2) / 3) + Math.PI / 6;
      earItems.push({
        x: -0.788,
        y: Math.cos(ea) * 0.548,
        z: Math.sin(ea) * 0.548,
        sx: 0.036,
        sy: 0.068,
        sz: 0.068,
        rx: ea
      });
    }
    armatureGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.brakePlate, earItems));
    group.add(armatureGrp);

    // (D) 6 Helical Compression Springs (pressing armature when de-energized): x = [-0.862, -0.806]
    var springsGrp = new THREE.Group();
    var springCurve = new HelixCurve(0.032, 0.056, 4.5, -0.862);
    var springGeo = new THREE.TubeGeometry(springCurve, 30, 0.0065, 5, false);
    var springItems = [];
    for (var si = 0; si < 6; si++) {
      var sa = si * (Math.PI / 3);
      springItems.push({
        x: 0,
        y: Math.cos(sa) * 0.410,
        z: Math.sin(sa) * 0.410
      });
    }
    springsGrp.add(buildInstanced(springGeo, MAT.springSteel, springItems));
    group.add(springsGrp);

    // (E) Stationary Electromagnetic Field Coil Yoke + Potted Copper Excitation Coil: x = [-0.930, -0.812]
    var coilYokeGrp = new THREE.Group();
    // Heavy C-channel ferromagnetic stator yoke (revolved U-pocket open toward +X armature)
    var yokeProf = [
      [0.212, -0.924],
      [0.218, -0.930],
      [0.568, -0.930],
      [0.575, -0.922],
      [0.575, -0.818],
      [0.568, -0.812],
      [0.495, -0.812],
      [0.495, -0.896],
      [0.278, -0.896],
      [0.278, -0.812],
      [0.216, -0.812],
      [0.212, -0.818],
      [0.212, -0.924]
    ];
    coilYokeGrp.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(yokeProf, 32),
      MAT.brakeYoke
    )));

    // Toroidal Copper Excitation Coil seated inside yoke annular pocket
    coilYokeGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.285, 0.486, -0.892, -0.822, 32, 0.006),
      MAT.copperBus
    )));
    // Translucent-look Amber Epoxy Potting Seal Face over coil
    coilYokeGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.282, 0.490, -0.822, -0.814, 32, 0.002),
      MAT.epoxyAmber
    )));

    // 3 Axial Stainless Spacer Sleeves & Socket Cap Mounting Bolts (120 deg apart)
    var spacerItems = [];
    var boltItems = [];
    for (var bi = 0; bi < 3; bi++) {
      var ba = bi * ((Math.PI * 2) / 3) + Math.PI / 6;
      var by = Math.cos(ba) * 0.532;
      var bz = Math.sin(ba) * 0.532;
      spacerItems.push({ x: -0.780, y: by, z: bz, sx: 0.155, sy: 0.022, sz: 0.022 });
      boltItems.push({ x: -0.930, y: by, z: bz, ry: Math.PI });
    }
    coilYokeGrp.add(buildInstanced(GEO_UNIT_CYL_X, MAT.aluMachined, spacerItems));
    coilYokeGrp.add(buildInstanced(GEO_BOLT_M3, MAT.boltSteel, boltItems));

    // Twin Brake Excitation Lead Wires exiting upward cleanly inside cover bore
    var bLead1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.870, 0.545, -0.028),
      new THREE.Vector3(-0.870, 0.585, -0.022),
      new THREE.Vector3(-0.760, 0.590, -0.022)
    ]);
    var bLead2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.870, 0.545,  0.028),
      new THREE.Vector3(-0.870, 0.585,  0.022),
      new THREE.Vector3(-0.760, 0.590,  0.022)
    ]);
    coilYokeGrp.add(enableShadows(new THREE.Mesh(new THREE.TubeGeometry(bLead1, 10, 0.009, 5, false), MAT.wireU)));
    coilYokeGrp.add(enableShadows(new THREE.Mesh(new THREE.TubeGeometry(bLead2, 10, 0.009, 5, false), MAT.wireW)));

    group.add(coilYokeGrp);

    // Smooth 5-layer internal explosion hook
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      counterGrp.position.x = 0.12 * u;
      frictionGrp.position.x = 0.05 * u;
      armatureGrp.position.x = -0.02 * u;
      springsGrp.position.x = -0.08 * u;
      coilYokeGrp.position.x = -0.14 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 9. ENCODER: High-Resolution Optical Rotary Encoder (Codewheel + SMT Readhead)
  // 3 internal layers separate smoothly via obj.userData.onExplode(t)
  // ---------------------------------------------------------------------------
  function buildRotaryEncoder() {
    var group = new THREE.Group();
    group.name = 'Optical_Rotary_Encoder';

    // (A) Anodized Aluminum Flexure Mounting Ring & 3 Brass Hex Standoffs: x = [-0.985, -0.950]
    var adapterGrp = new THREE.Group();
    adapterGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.455, 0.570, -0.982, -0.952, 32, 0.004),
      MAT.aluMachined
    )));

    // 3 Precision Brass Hexagonal Standoff Pillars (120 deg apart) extending back toward PCB
    var hexPillarGeo = createCylAlongX(0.024, 0.024, 0.145, 6, -1.055);
    var flexTabItems = [];
    var pillarItems = [];
    for (var fi = 0; fi < 3; fi++) {
      var fa = fi * ((Math.PI * 2) / 3) + Math.PI / 6;
      var fy = Math.cos(fa) * 0.515;
      var fz = Math.sin(fa) * 0.515;
      pillarItems.push({ x: 0, y: fy, z: fz });
      // Flexible leaf-spring anti-vibration torque bracket tabs
      flexTabItems.push({
        x: -0.952,
        y: Math.cos(fa) * 0.548,
        z: Math.sin(fa) * 0.548,
        sx: 0.008,
        sy: 0.042,
        sz: 0.095,
        rx: fa
      });
    }
    adapterGrp.add(buildInstanced(hexPillarGeo, MAT.brass, pillarItems));
    adapterGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.springSteel, flexTabItems));
    group.add(adapterGrp);

    // (B) Rotating Stainless Clamping Hub & Multi-Track Optical Codewheel Disc: x = [-1.090, -1.015]
    var codewheelGrp = new THREE.Group();

    // Precision split clamping hub seated on rear shaft stub (bore 0.088 clears shaft 0.085)
    var hubProf = [
      [0.088, -1.088],
      [0.148, -1.088],
      [0.152, -1.082],
      [0.152, -1.064],
      [0.195, -1.060],
      [0.195, -1.024],
      [0.142, -1.020],
      [0.142, -1.014],
      [0.088, -1.014],
      [0.088, -1.088]
    ];
    codewheelGrp.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(hubProf, 24),
      MAT.shaftSteel
    )));

    // Tangential clamping pinch screw on hub collar
    var pinchScrew = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.095, 8),
      MAT.boltSteel
    ));
    pinchScrew.position.set(-1.074, 0.118, 0);
    pinchScrew.rotation.x = Math.PI * 0.5;
    codewheelGrp.add(pinchScrew);

    // Precision Glass/Quartz Optical Codewheel Substrate: x = [-1.062, -1.046], R = [0.160, 0.470]
    codewheelGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.160, 0.470, -1.062, -1.046, 36, 0.002),
      MAT.codewheelGlass
    )));

    // Concentric Chrome-Etched Optical Graduation Tracks (InstancedMesh on BOTH faces)
    var trackBars = [];
    // Outer high-resolution incremental track: 60 radial bars at R = 0.425
    for (var t1 = 0; t1 < 60; t1++) {
      var a1 = t1 * ((Math.PI * 2) / 60);
      trackBars.push({
        x: -1.054,
        y: Math.cos(a1) * 0.425,
        z: Math.sin(a1) * 0.425,
        sx: 0.019,
        sy: 0.056,
        sz: 0.011,
        rx: a1
      });
    }
    // Middle absolute Gray-code track: 30 pseudo-binary varying bars at R = 0.342
    for (var t2 = 0; t2 < 30; t2++) {
      if ((t2 * 7 + 3) % 5 === 0) continue; // Realistic Gray-code modulation pattern
      var a2 = t2 * ((Math.PI * 2) / 30);
      trackBars.push({
        x: -1.054,
        y: Math.cos(a2) * 0.342,
        z: Math.sin(a2) * 0.342,
        sx: 0.019,
        sy: 0.052,
        sz: 0.022,
        rx: a2
      });
    }
    // Inner commutation / pole-alignment track: 12 bars at R = 0.258
    for (var t3 = 0; t3 < 12; t3++) {
      var a3 = t3 * ((Math.PI * 2) / 12);
      trackBars.push({
        x: -1.054,
        y: Math.cos(a3) * 0.258,
        z: Math.sin(a3) * 0.258,
        sx: 0.019,
        sy: 0.044,
        sz: 0.036,
        rx: a3
      });
    }
    codewheelGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.codewheelChrome, trackBars));

    // Gold Z-Index Zero-Reference Calibration Mark on Codewheel
    var zIndex = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.020, 0.055, 0.020),
      MAT.goldPin
    ));
    zIndex.position.set(-1.054, 0.258, 0);
    codewheelGrp.add(zIndex);

    group.add(codewheelGrp);

    // (C) Stationary Multi-Layer SMT Readhead PCB & Optoelectronic Sensor Head: x = [-1.220, -1.120]
    var readheadGrp = new THREE.Group();

    // Circular FR-4 Green Solder-Mask PCB with Center Clearance Hole: x = [-1.168, -1.140]
    var pcbShape = new THREE.Shape();
    pcbShape.absarc(0, 0, 0.535, 0, Math.PI * 2, false);
    pcbShape.holes.push(createCircleHole(0, 0, 0.115));
    readheadGrp.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(pcbShape, -1.168, -1.140, { curveSegments: 32 }),
      MAT.pcbGreen
    )));

    // Gold ENIG Perimeter Ground Ring & 3 Mounting Pad Collars on Rear PCB Face
    readheadGrp.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.495, 0.525, -1.171, -1.167, 32, 0),
      MAT.goldPin
    )));
    var pcbBolts = [];
    for (var pb = 0; pb < 3; pb++) {
      var pba = pb * ((Math.PI * 2) / 3) + Math.PI / 6;
      pcbBolts.push({
        x: -1.169,
        y: Math.cos(pba) * 0.515,
        z: Math.sin(pba) * 0.515,
        ry: Math.PI
      });
    }
    readheadGrp.add(buildInstanced(GEO_BOLT_M3, MAT.boltSteel, pcbBolts));

    // Optical Readhead Sensor Module (LED Illuminator + Photodiode Array) on Front PCB Face facing Codewheel
    var optHead = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.220, 0.145),
      MAT.icBody
    ));
    optHead.position.set(-1.112, 0.340, 0);
    readheadGrp.add(optHead);

    // Gold Optical Window Bezel on Sensor Head
    var optWin = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.175, 0.088),
      MAT.goldPin
    ));
    optWin.position.set(-1.082, 0.340, 0);
    readheadGrp.add(optWin);

    // Secondary Redundant Optical Sensor Head at -120 deg (dual-head eccentricity compensation)
    var optHead2 = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.165, 0.120),
      MAT.icBody
    ));
    optHead2.position.set(-1.112, -0.320, 0.110);
    optHead2.rotation.x = 0.34;
    readheadGrp.add(optHead2);

    // Rear-Face SMT Electronics (clearly visible when rear encoder cover is pulled off!):
    // 1. Main Interpolator / Encoder DSP QFN IC Chip
    var dspIc = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.195, 0.195),
      MAT.icBody
    ));
    dspIc.position.set(-1.181, -0.260, -0.020);
    readheadGrp.add(dspIc);

    // Metallic IC Lead Pins around DSP perimeter
    var icLeads = [];
    for (var li = -3; li <= 3; li++) {
      icLeads.push({ x: -1.174, y: -0.260 + li * 0.024, z: -0.124, sx: 0.012, sy: 0.010, sz: 0.016 });
      icLeads.push({ x: -1.174, y: -0.260 + li * 0.024, z:  0.084, sx: 0.012, sy: 0.010, sz: 0.016 });
      icLeads.push({ x: -1.174, y: -0.364, z: -0.020 + li * 0.024, sx: 0.012, sy: 0.016, sz: 0.010 });
      icLeads.push({ x: -1.174, y: -0.156, z: -0.020 + li * 0.024, sx: 0.012, sy: 0.016, sz: 0.010 });
    }
    readheadGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.solder, icLeads));

    // 2. Secondary RS-485 Line-Driver SOIC Chip
    var drvIc = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.145, 0.095),
      MAT.icBody
    ));
    drvIc.position.set(-1.180, 0.060, -0.285);
    readheadGrp.add(drvIc);

    // 3. Multi-Turn Backup Supercapacitor / Coin Cell Holder on Right Quadrant
    var capCell = enableShadows(new THREE.Mesh(
      createCylAlongX(0.088, 0.088, 0.036, 20, -1.186),
      MAT.aluMachined
    ));
    capCell.position.set(0, 0.060, 0.285);
    readheadGrp.add(capCell);

    // 4. White 10-Pin Micro Board-to-Wire Header Connector at Top (+Y)
    var jstHeader = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.085, 0.230),
      MAT.nomex
    ));
    jstHeader.position.set(-1.190, 0.340, 0);
    readheadGrp.add(jstHeader);

    var jstPins = [];
    for (var jp = -4; jp <= 4; jp++) {
      jstPins.push({ x: -1.196, y: 0.340, z: jp * 0.022, sx: 0.034, sy: 0.009, sz: 0.009 });
    }
    readheadGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.goldPin, jstPins));

    // 5. Distributed SMD Decoupling Capacitors & Gold PCB Routing Traces
    var smdBodies = [];
    var smdCaps = [];
    var traceBars = [];
    for (var si = 0; si < 16; si++) {
      var sa = si * ((Math.PI * 2) / 16) + 0.18;
      var sr = 0.425;
      var sy = Math.cos(sa) * sr;
      var sz = Math.sin(sa) * sr;
      if (sy > 0.27 && Math.abs(sz) < 0.16) continue; // Keep JST header area clear
      smdBodies.push({ x: -1.178, y: sy, z: sz, sx: 0.018, sy: 0.022, sz: 0.038, rx: sa });
      smdCaps.push({ x: -1.178, y: sy, z: sz, sx: 0.020, sy: 0.024, sz: 0.012, rx: sa });
      traceBars.push({
        x: -1.170,
        y: Math.cos(sa) * 0.31,
        z: Math.sin(sa) * 0.31,
        sx: 0.004,
        sy: 0.16,
        sz: 0.010,
        rx: sa
      });
    }
    readheadGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.mlccBody, smdBodies));
    readheadGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.solder, smdCaps));
    readheadGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.goldPin, traceBars));

    group.add(readheadGrp);

    // Smooth 3-layer internal explosion hook
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      adapterGrp.position.x = 0.08 * u;
      codewheelGrp.position.x = 0;
      readheadGrp.position.x = -0.10 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 10A. COVER PART 1: Rear Bearing Endbell (Non-Drive-End Shield)
  // ---------------------------------------------------------------------------
  function buildRearEndbell() {
    var group = new THREE.Group();
    group.name = 'Rear_Bearing_Endbell';

    // 1. Main Square-Octagonal Rear Frame matching Housing Profile: x = [-0.625, -0.502]
    var frameShape = createRoundedRectShape(1.48, 1.48, 0.17);
    frameShape.holes.push(createCircleHole(0, 0, 0.368)); // Fits rear bearing OD 0.365
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(frameShape, -0.625, ENDBELL_X1, {
        bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 14
      }),
      MAT.aluBody
    )));

    // 2. Rear Circular Brake/Cover Register Flange & Bearing Pocket Backing: x = [-0.680, -0.625]
    // Inner bore R = 0.190 clears rear shaft spline (0.142) while retaining rear bearing outer race!
    var backProf = [
      [0.190, -0.680],
      [0.688, -0.680],
      [0.695, -0.672],
      [0.695, -0.624],
      [0.368, -0.624],
      [0.368, -0.664],
      [0.190, -0.664],
      [0.190, -0.680]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(backProf, 36),
      MAT.aluMachined
    )));

    // 3. 8 Cast Radial Stiffening Ribs on Rear Face + 3 Threaded Brake-Mounting Bosses
    var ribItems = [];
    for (var ri = 0; ri < 8; ri++) {
      var ra = ri * (Math.PI * 0.25);
      ribItems.push({
        x: -0.624,
        y: Math.cos(ra) * 0.505,
        z: Math.sin(ra) * 0.505,
        sx: 0.036,
        sy: 0.220,
        sz: 0.028,
        rx: ra
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluBody, ribItems));

    // 4. Four Corner Stainless Hex-Socket Tie-Bolts clamping Rear Endbell to Housing
    var endbellBolts = [
      { x: -0.626, y: -0.635, z: -0.635, ry: Math.PI },
      { x: -0.626, y:  0.635, z: -0.635, ry: Math.PI },
      { x: -0.626, y: -0.635, z:  0.635, ry: Math.PI },
      { x: -0.626, y:  0.635, z:  0.635, ry: Math.PI }
    ];
    group.add(buildInstanced(GEO_BOLT_M5, MAT.boltSteel, endbellBolts));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 10B. COVER PART 2: Protective Rear Encoder & Brake Bell Cover Cap
  // Hollow bell encloses both Brake (R=0.575) & Encoder (R=0.570, x=-1.22) cleanly
  // ---------------------------------------------------------------------------
  function buildRearEncoderCover() {
    var group = new THREE.Group();
    group.name = 'Rear_Encoder_Protective_Cover';

    // Hollow sculpted aluminum bell housing: x = [-1.460, -0.682]
    // Inner cavity R_in = 0.605 runs from -0.682 back to -1.390 (0.030 radial + 0.170 rear clr!)
    var coverProf = [
      // Back exterior center cap at x = -1.460
      [0.001, -1.452],
      [0.340, -1.452],
      [0.355, -1.460],
      [0.545, -1.460],
      [0.615, -1.430],
      [0.648, -1.380],
      // Gently tapered cylindrical protective barrel
      [0.678, -0.760],
      // Front mating flange rim
      [0.704, -0.752],
      [0.704, -0.692],
      [0.694, -0.682],
      // Hollow interior bore (decreasing x -> inward-facing wall normals!)
      [COVER_IN_R, -0.682],
      [COVER_IN_R, -1.386],
      [0.570, -1.402],
      [0.001, -1.402]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createLatheAlongX(coverProf, 36),
      MAT.aluCover
    )));

    // Bright Machined Front Mating Rim & Rear Recessed Concentric Accent Ring
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(COVER_IN_R + 0.004, 0.706, -0.712, -0.682, 36, 0.003),
      MAT.aluMachined
    )));
    group.add(enableShadows(new THREE.Mesh(
      createRingAlongX(0.345, 0.485, -1.464, -1.458, 32, 0.002),
      MAT.aluMachined
    )));

    // Elastomer Rear Environmental Sealing Gasket seated at mating rim
    group.add(enableShadows(new THREE.Mesh(
      createTorusAlongX(0.652, 0.011, 8, 32, -0.684),
      MAT.rubberSeal
    )));

    // 8 Longitudinal External Stiffening / Cooling Ribs around Cover Barrel
    var barrelRibs = [];
    for (var bi = 0; bi < 8; bi++) {
      var ba = bi * (Math.PI * 0.25);
      barrelRibs.push({
        x: -1.075,
        y: Math.cos(ba) * 0.672,
        z: Math.sin(ba) * 0.672,
        sx: 0.560,
        sy: 0.036,
        sz: 0.024,
        rx: ba
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluCover, barrelRibs));

    // 4 Corner Mounting Bolt Ears & Recessed Stainless Hex-Socket Screws at 45 deg
    var earItems = [];
    var screwItems = [];
    for (var ci = 0; ci < 4; ci++) {
      var ca = Math.PI * 0.25 + ci * Math.PI * 0.5;
      var cy = Math.cos(ca) * 0.720;
      var cz = Math.sin(ca) * 0.720;
      earItems.push({ x: -0.718, y: cy, z: cz, sx: 0.072, sy: 0.048, sz: 0.048 });
      screwItems.push({ x: -0.754, y: cy, z: cz, ry: Math.PI });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_X, MAT.aluMachined, earItems));
    group.add(buildInstanced(GEO_BOLT_M3, MAT.boltSteel, screwItems));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 11. CONNECTOR: Top-Mounted Industrial Power/Brake & Feedback Receptacles
  // ---------------------------------------------------------------------------
  function buildConnector(cfg) {
    var group = new THREE.Group();
    group.name = cfg.name;
    // Assembled base sits flush atop the main housing top terminal pad (y = +0.782)
    group.position.set(cfg.cx, 0.782, 0);

    var fw = cfg.flangeW;
    var rShell = cfg.rShell;
    var hShell = cfg.hShell;

    // 1. Dark Elastomer Mounting Base Gasket: y = [0.000, 0.014]
    var gasketShape = createRoundedRectShape(fw + 0.016, fw + 0.016, 0.036);
    var gasketGeo = new THREE.ExtrudeGeometry(gasketShape, {
      depth: 0.014, bevelEnabled: false, curveSegments: 8
    });
    gasketGeo.rotateX(-Math.PI * 0.5);
    group.add(enableShadows(new THREE.Mesh(gasketGeo, MAT.rubberSeal)));

    // 2. CNC-Machined Square Mounting Flange Base: y = [0.014, 0.058]
    var baseShape = createRoundedRectShape(fw, fw, 0.032);
    var baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 1,
      curveSegments: 8
    });
    baseGeo.rotateX(-Math.PI * 0.5);
    baseGeo.translate(0, 0.017, 0);
    group.add(enableShadows(new THREE.Mesh(baseGeo, MAT.aluMachined)));

    // 4 Corner Stainless Mounting Screws oriented vertically (+Y)
    var sOff = fw * 0.365;
    var baseScrews = [
      { x: -sOff, y: 0.058, z: -sOff, rz: Math.PI * 0.5 },
      { x:  sOff, y: 0.058, z: -sOff, rz: Math.PI * 0.5 },
      { x: -sOff, y: 0.058, z:  sOff, rz: Math.PI * 0.5 },
      { x:  sOff, y: 0.058, z:  sOff, rz: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_BOLT_M3, MAT.boltSteel, baseScrews));

    // 3. Cylindrical Metallic Receptacle Shell (hollow top shroud revealing gold pins!)
    var y0 = 0.058;
    var yTop = y0 + hShell;
    var shellProf = [
      [rShell * 0.78, y0],
      [rShell * 1.06, y0],
      [rShell * 1.06, y0 + 0.045],
      [rShell, y0 + 0.055],
      [rShell, yTop - 0.010],
      [rShell * 0.94, yTop],
      [rShell * 0.84, yTop],
      [rShell * 0.84, yTop - 0.110],
      [rShell * 0.78, yTop - 0.110],
      [rShell * 0.78, y0]
    ];
    var shellPts = [];
    for (var sp = 0; sp < shellProf.length; sp++) {
      shellPts.push(new THREE.Vector2(shellProf[sp][0], shellProf[sp][1]));
    }
    group.add(enableShadows(new THREE.Mesh(
      new THREE.LatheGeometry(shellPts, 28),
      MAT.connShell
    )));

    // 4. External Metric Coupling Thread Rings on Upper Shell
    var threadRings = [];
    for (var tr = 0; tr < 4; tr++) {
      var th = new THREE.TorusGeometry(rShell + 0.003, 0.004, 6, 24);
      th.rotateX(Math.PI * 0.5);
      th.translate(0, yTop - 0.025 - tr * 0.018, 0);
      threadRings.push(th);
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(threadRings), MAT.aluMachined)));

    // 5. Sculpted Knurled Bayonet Locking Collar + Identification Accent Ring
    var collarMesh = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(rShell * 1.15, rShell * 1.15, 0.072, 24),
      MAT.connRing
    ));
    collarMesh.position.y = y0 + hShell * 0.44;
    group.add(collarMesh);

    var knurlCount = cfg.knurlCount;
    var knurls = [];
    for (var ki = 0; ki < knurlCount; ki++) {
      var ka = ki * ((Math.PI * 2) / knurlCount);
      knurls.push({
        x: Math.cos(ka) * (rShell * 1.16),
        y: y0 + hShell * 0.44,
        z: Math.sin(ka) * (rShell * 1.16),
        sx: 0.010,
        sy: 0.064,
        sz: 0.010,
        ry: -ka
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluMachined, knurls));

    // Color-coded Anodized Metallic Function Identification Band (Power vs Feedback)
    var bandMesh = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(rShell * 1.07, rShell * 1.07, 0.024, 24),
      cfg.accentMat
    ));
    bandMesh.position.y = y0 + 0.070;
    group.add(bandMesh);

    // Polarizing Keyway Alignment Rib along +X side of outer shell
    var keyRib = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.016, hShell * 0.42, 0.018),
      MAT.aluMachined
    ));
    keyRib.position.set(rShell * 0.98, yTop - hShell * 0.22, 0);
    group.add(keyRib);

    // 6. Dielectric Insulator Insert Block seated inside Upper Shroud
    var insertMesh = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(rShell * 0.82, rShell * 0.82, 0.070, 22),
      MAT.connInsert
    ));
    insertMesh.position.y = yTop - 0.115;
    group.add(insertMesh);

    // 7. Gleaming Gold-Plated Contact Pins projecting up inside the Shroud
    var pinItems = [];
    for (var pi = 0; pi < cfg.pins.length; pi++) {
      var pn = cfg.pins[pi];
      pinItems.push({
        x: pn.x,
        y: yTop - 0.042,
        z: pn.z,
        sx: pn.r,
        sy: 0.105,
        sz: pn.r
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_Y, MAT.goldPin, pinItems));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Servo Motor & Encoder Parts
  // Allowed IDs ONLY:
  // 'housing', 'stator', 'winding', 'rotor', 'magnet', 'shaft',
  // 'bearing', 'brake', 'encoder', 'cover', 'connector'
  // ===========================================================================
  var parts = [];

  // 1. Housing: Extruded Finned Stator Frame + Front Drive-End Mounting Flange
  parts.push({
    id: 'housing',
    obj: buildMainHousing(),
    ex: [-0.94, 0, 0]
  });
  parts.push({
    id: 'housing',
    obj: buildFrontFlange(),
    ex: [2.98, 0, 0]
  });

  // 2. Stator: 12-Slot Laminated Electrical Silicon-Steel Core
  parts.push({
    id: 'stator',
    obj: buildStatorCore(),
    ex: [0.14, 0, 0]
  });

  // 3. Winding: 3-Phase Concentrated Copper Coils + Bobbins + Star Busbar + Leads
  parts.push({
    id: 'winding',
    obj: buildStatorWinding(),
    ex: [1.20, 0, 0]
  });

  // 4. Rotor: Laminated Rotor Core + End Clamping & Balancing Rings
  parts.push({
    id: 'rotor',
    obj: buildRotorCore(),
    ex: [2.24, 0, 0]
  });

  // 5. Magnet: 8-Pole Axially-Segmented NdFeB Arc Magnets + Radial Bloom Hook
  parts.push({
    id: 'magnet',
    obj: buildRotorMagnets(),
    ex: [2.24, 0, 0]
  });

  // 6. Shaft: CNC Stepped Precision Output Shaft + Milled Keyway + Parallel Key
  parts.push({
    id: 'shaft',
    obj: buildOutputShaft(),
    ex: [1.64, 0, 0]
  });

  // 7. Bearing: Front Drive-End & Rear Non-Drive-End Deep-Groove Ball Bearings
  parts.push({
    id: 'bearing',
    obj: buildBallBearing({
      name: 'Front_DE_Ball_Bearing',
      x0: 0.520,
      x1: 0.680,
      rIn: 0.172,
      rOut: 0.405,
      numBalls: 10,
      shieldFront: true,
      waveWasher: false
    }),
    ex: [2.72, 0, 0]
  });
  parts.push({
    id: 'bearing',
    obj: buildBallBearing({
      name: 'Rear_NDE_Ball_Bearing',
      x0: -0.660,
      x1: -0.520,
      rIn: 0.157,
      rOut: 0.365,
      numBalls: 9,
      shieldFront: false,
      waveWasher: true
    }),
    ex: [-1.45, 0, 0]
  });

  // 8. Brake: 5-Layer Fail-Safe Spring-Applied Electromagnetic Holding Brake
  parts.push({
    id: 'brake',
    obj: buildHoldingBrake(),
    ex: [-1.76, 0, 0]
  });

  // 9. Encoder: High-Resolution Optical Rotary Encoder (Codewheel + SMT Readhead)
  parts.push({
    id: 'encoder',
    obj: buildRotaryEncoder(),
    ex: [-2.22, 0, 0]
  });

  // 10. Cover: Rear Bearing Endbell + Protective Rear Encoder Cover Cap
  parts.push({
    id: 'cover',
    obj: buildRearEndbell(),
    ex: [-1.10, 0, 0]
  });
  parts.push({
    id: 'cover',
    obj: buildRearEncoderCover(),
    ex: [-2.98, 0, 0]
  });

  // 11. Connector: Power+Brake Receptacle & Precision Encoder Feedback Receptacle
  var pwrPins = [
    // 4 Heavy U, V, W, PE Power Pins
    { x:  0.048, z:  0.042, r: 0.015 },
    { x: -0.048, z:  0.042, r: 0.015 },
    { x:  0.048, z: -0.042, r: 0.015 },
    { x: -0.048, z: -0.042, r: 0.015 },
    // 2 Holding Brake Excitation Pins (B+, B-)
    { x:  0.000, z:  0.068, r: 0.010 },
    { x:  0.000, z: -0.068, r: 0.010 }
  ];
  parts.push({
    id: 'connector',
    obj: buildConnector({
      name: 'Power_And_Brake_Connector',
      cx: 0.08,
      flangeW: 0.32,
      rShell: 0.122,
      hShell: 0.390,
      knurlCount: 16,
      accentMat: MAT.connAccentPwr,
      pins: pwrPins
    }),
    ex: [-0.84, 0.98, 0]
  });

  var sigPins = [];
  // 8 Outer Ring Signal Pins + 2 Inner Shield/Power Pins = 10-Pin Feedback Interface
  for (var spIdx = 0; spIdx < 8; spIdx++) {
    var spa = spIdx * (Math.PI * 0.25);
    sigPins.push({ x: Math.cos(spa) * 0.056, z: Math.sin(spa) * 0.056, r: 0.007 });
  }
  sigPins.push({ x: -0.018, z: 0, r: 0.007 });
  sigPins.push({ x:  0.018, z: 0, r: 0.007 });

  parts.push({
    id: 'connector',
    obj: buildConnector({
      name: 'Encoder_Feedback_Connector',
      cx: -0.28,
      flangeW: 0.25,
      rShell: 0.095,
      hShell: 0.335,
      knurlCount: 14,
      accentMat: MAT.connAccentSig,
      pins: sigPins
    }),
    ex: [-1.04, 0.98, 0]
  });

  return parts;
};
