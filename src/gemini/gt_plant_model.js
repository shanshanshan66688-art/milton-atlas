window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.gt_plant = function (THREE) {
  var parts = [];
  var Y0 = -1.05;

  var mDark = new THREE.MeshStandardMaterial({ color: 0x2f353b, metalness: 0.65, roughness: 0.42 });
  var mSlate = new THREE.MeshStandardMaterial({ color: 0x48515a, metalness: 0.58, roughness: 0.45 });
  var mSteel = new THREE.MeshStandardMaterial({ color: 0x6e7882, metalness: 0.62, roughness: 0.38 });
  var mLight = new THREE.MeshStandardMaterial({ color: 0x96a0aa, metalness: 0.55, roughness: 0.35 });
  var mPale = new THREE.MeshStandardMaterial({ color: 0xbbc3cb, metalness: 0.42, roughness: 0.40 });
  var mConc = new THREE.MeshStandardMaterial({ color: 0x8d8b84, metalness: 0.06, roughness: 0.86 });
  var mCopper = new THREE.MeshStandardMaterial({ color: 0xb86d3b, metalness: 0.82, roughness: 0.28 });
  var mBronze = new THREE.MeshStandardMaterial({ color: 0x94542d, metalness: 0.78, roughness: 0.34 });
  var mRed = new THREE.MeshStandardMaterial({ color: 0xc43b28, metalness: 0.28, roughness: 0.42 });
  var mInner = new THREE.MeshStandardMaterial({ color: 0x202428, metalness: 0.25, roughness: 0.72 });
  var mCeramic = new THREE.MeshStandardMaterial({ color: 0x767f87, metalness: 0.18, roughness: 0.24 });

  class PolyPipeCurve extends THREE.Curve {
    constructor(pts, radius) {
      super();
      this.segs = [];
      this.lens = [];
      this.total = 0;
      var n = pts.length;
      var corners = [];
      for (var i = 0; i < n; i++) {
        corners.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
      }
      var cur = corners[0].clone();
      for (var j = 1; j < n - 1; j++) {
        var p0 = cur;
        var p1 = corners[j];
        var p2 = corners[j + 1];
        var v1 = p0.clone().sub(p1);
        var v2 = p2.clone().sub(p1);
        var d1 = v1.length();
        var d2 = v2.length();
        var r = Math.min(radius || 0.04, d1 * 0.42, d2 * 0.42);
        var a = p1.clone().add(v1.normalize().multiplyScalar(r));
        var b = p1.clone().add(v2.normalize().multiplyScalar(r));
        if (p0.distanceTo(a) > 1e-4) {
          this._addSeg({ type: 0, a: p0.clone(), b: a.clone(), len: p0.distanceTo(a) });
        }
        var arcLen = a.distanceTo(p1) + p1.distanceTo(b);
        this._addSeg({ type: 1, a: a, c: p1.clone(), b: b, len: arcLen * 0.85 });
        cur = b;
      }
      var last = corners[n - 1];
      if (cur.distanceTo(last) > 1e-4) {
        this._addSeg({ type: 0, a: cur.clone(), b: last.clone(), len: cur.distanceTo(last) });
      }
    }
    _addSeg(s) {
      this.segs.push(s);
      this.total += s.len;
      this.lens.push(this.total);
    }
    getPoint(t) {
      if (this.segs.length === 0) return new THREE.Vector3();
      var target = Math.max(0, Math.min(1, t)) * this.total;
      var idx = 0;
      while (idx < this.lens.length - 1 && this.lens[idx] < target) idx++;
      var prev = idx === 0 ? 0 : this.lens[idx - 1];
      var s = this.segs[idx];
      var u = s.len > 1e-6 ? (target - prev) / s.len : 0;
      if (s.type === 0) {
        return s.a.clone().lerp(s.b, u);
      }
      var omt = 1 - u;
      return new THREE.Vector3(
        omt * omt * s.a.x + 2 * omt * u * s.c.x + u * u * s.b.x,
        omt * omt * s.a.y + 2 * omt * u * s.c.y + u * u * s.b.y,
        omt * omt * s.a.z + 2 * omt * u * s.c.z + u * u * s.b.z
      );
    }
  }

  function add(parent, geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function box(parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    return add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
  }

  function cyl(parent, r1, r2, h, seg, mat, x, y, z, rx, ry, rz) {
    return add(parent, new THREE.CylinderGeometry(r1, r2, h, seg || 12), mat, x, y, z, rx, ry, rz);
  }

  function sph(parent, r, mat, x, y, z, ws, hs) {
    return add(parent, new THREE.SphereGeometry(r, ws || 12, hs || 8), mat, x, y, z);
  }

  function tor(parent, R, r, mat, x, y, z, rx, ry, rz, ts, rs) {
    return add(parent, new THREE.TorusGeometry(R, r, rs || 8, ts || 16), mat, x, y, z, rx, ry, rz);
  }

  function pipe(parent, pts, r, mat, bend, segs, rsegs) {
    var curve = new PolyPipeCurve(pts, bend || r * 2.5);
    var g = new THREE.TubeGeometry(curve, segs || 18, r, rsegs || 8, false);
    var m = new THREE.Mesh(g, mat);
    parent.add(m);
    return m;
  }

  function lathe(parent, pairs, seg, mat, x, y, z, rx, ry, rz) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) {
      pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
    }
    var g = new THREE.LatheGeometry(pts, seg || 14);
    return add(parent, g, mat, x, y, z, rx, ry, rz);
  }

  function extrudeRect(parent, w, h, d, bev, mat, x, y, z, rx, ry, rz) {
    var hw = w * 0.5, hh = h * 0.5, c = Math.min(bev || 0.012, hw * 0.3, hh * 0.3);
    var s = new THREE.Shape();
    s.moveTo(-hw + c, -hh);
    s.lineTo(hw - c, -hh);
    s.lineTo(hw, -hh + c);
    s.lineTo(hw, hh - c);
    s.lineTo(hw - c, hh);
    s.lineTo(-hw + c, hh);
    s.lineTo(-hw, hh - c);
    s.lineTo(-hw, -hh + c);
    s.closePath();
    var g = new THREE.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: c * 0.7,
      bevelSize: c * 0.7,
      bevelSegments: 1
    });
    g.translate(0, 0, -d * 0.5);
    return add(parent, g, mat, x, y, z, rx, ry, rz);
  }

  function flangeX(parent, r, thick, bolts, mat, x, y, z) {
    cyl(parent, r, r, thick, 14, mat || mLight, x, y, z, 0, 0, Math.PI * 0.5);
    var nb = bolts || 8;
    var rb = r * 0.84;
    var bg = new THREE.CylinderGeometry(0.007, 0.007, thick + 0.014, 6);
    for (var i = 0; i < nb; i++) {
      var a = (i / nb) * Math.PI * 2;
      add(parent, bg, mDark, x, y + Math.cos(a) * rb, z + Math.sin(a) * rb, 0, 0, Math.PI * 0.5);
    }
  }

  function flangeY(parent, r, thick, bolts, mat, x, y, z) {
    cyl(parent, r, r, thick, 14, mat || mLight, x, y, z);
    var nb = bolts || 8;
    var rb = r * 0.84;
    var bg = new THREE.CylinderGeometry(0.007, 0.007, thick + 0.014, 6);
    for (var i = 0; i < nb; i++) {
      var a = (i / nb) * Math.PI * 2;
      add(parent, bg, mDark, x + Math.cos(a) * rb, y, z + Math.sin(a) * rb);
    }
  }

  function flangeZ(parent, r, thick, bolts, mat, x, y, z) {
    cyl(parent, r, r, thick, 14, mat || mLight, x, y, z, Math.PI * 0.5, 0, 0);
    var nb = bolts || 8;
    var rb = r * 0.84;
    var bg = new THREE.CylinderGeometry(0.007, 0.007, thick + 0.014, 6);
    for (var i = 0; i < nb; i++) {
      var a = (i / nb) * Math.PI * 2;
      add(parent, bg, mDark, x + Math.cos(a) * rb, y + Math.sin(a) * rb, z, Math.PI * 0.5, 0, 0);
    }
  }

  function valve(parent, x, y, z, axis, scale, actMat) {
    var sc = scale || 1;
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (axis === 'z') g.rotation.y = Math.PI * 0.5;
    else if (axis === 'y') g.rotation.z = Math.PI * 0.5;
    cyl(g, 0.022 * sc, 0.022 * sc, 0.055 * sc, 10, mSlate, 0, 0, 0, 0, 0, Math.PI * 0.5);
    cyl(g, 0.032 * sc, 0.032 * sc, 0.01 * sc, 10, mLight, -0.024 * sc, 0, 0, 0, 0, Math.PI * 0.5);
    cyl(g, 0.032 * sc, 0.032 * sc, 0.01 * sc, 10, mLight, 0.024 * sc, 0, 0, 0, 0, Math.PI * 0.5);
    cyl(g, 0.012 * sc, 0.016 * sc, 0.042 * sc, 8, mDark, 0, 0.03 * sc, 0);
    cyl(g, 0.022 * sc, 0.022 * sc, 0.026 * sc, 10, actMat || mRed, 0, 0.058 * sc, 0);
    tor(g, 0.024 * sc, 0.004 * sc, actMat || mRed, 0, 0.075 * sc, 0, Math.PI * 0.5, 0, 0, 12, 6);
    parent.add(g);
    return g;
  }

  function skidBase(parent, x, y, z, w, h, d, nCross) {
    box(parent, w, h * 0.28, d, mSlate, x, y + h * 0.86, z);
    box(parent, w, h * 0.22, 0.03, mDark, x, y + h * 0.11, z - d * 0.44);
    box(parent, w, h * 0.22, 0.03, mDark, x, y + h * 0.11, z + d * 0.44);
    box(parent, w, h * 0.52, 0.014, mSlate, x, y + h * 0.48, z - d * 0.44);
    box(parent, w, h * 0.52, 0.014, mSlate, x, y + h * 0.48, z + d * 0.44);
    var nc = nCross || 5;
    for (var i = 0; i < nc; i++) {
      var cx = x - w * 0.46 + (i / (nc - 1)) * w * 0.92;
      box(parent, 0.018, h * 0.65, d * 0.86, mDark, cx, y + h * 0.45, z);
      cyl(parent, 0.007, 0.007, 0.016, 6, mLight, cx, y + h * 1.02, z - d * 0.45);
      cyl(parent, 0.007, 0.007, 0.016, 6, mLight, cx, y + h * 1.02, z + d * 0.45);
    }
  }

  function railing(parent, x1, z1, x2, z2, y, h, mat) {
    var dx = x2 - x1, dz = z2 - z1;
    var len = Math.sqrt(dx * dx + dz * dz);
    var ang = Math.atan2(-dz, dx);
    var posts = Math.max(2, Math.round(len / 0.16) + 1);
    var mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
    var rm = mat || mPale;
    box(parent, len, 0.008, 0.008, rm, mx, y + h, mz, 0, ang, 0);
    box(parent, len, 0.006, 0.006, rm, mx, y + h * 0.52, mz, 0, ang, 0);
    box(parent, len, 0.012, 0.005, mDark, mx, y + 0.008, mz, 0, ang, 0);
    for (var i = 0; i < posts; i++) {
      var t = i / (posts - 1);
      box(parent, 0.008, h, 0.008, rm, x1 + dx * t, y + h * 0.5, z1 + dz * t);
    }
  }

  function ladder(parent, x, y1, y2, z, rotY, caged) {
    var g = new THREE.Group();
    g.position.set(x, y1, z);
    g.rotation.y = rotY || 0;
    var h = y2 - y1;
    var w = 0.048;
    cyl(g, 0.0045, 0.0045, h, 6, mPale, 0, h * 0.5, -w * 0.5);
    cyl(g, 0.0045, 0.0045, h, 6, mPale, 0, h * 0.5, w * 0.5);
    var rungs = Math.max(3, Math.floor(h / 0.055));
    for (var i = 1; i <= rungs; i++) {
      cyl(g, 0.0032, 0.0032, w, 6, mLight, 0, (i / (rungs + 1)) * h, 0, Math.PI * 0.5, 0, 0);
    }
    if (caged && h > 0.4) {
      var hoops = Math.floor((h - 0.22) / 0.18);
      for (var k = 0; k <= hoops; k++) {
        var hy = 0.24 + k * 0.18;
        if (hy > h - 0.04) break;
        tor(g, 0.042, 0.0035, mSteel, 0.036, hy, 0, Math.PI * 0.5, 0, 0, 10, 6);
      }
      cyl(g, 0.003, 0.003, h - 0.24, 6, mSteel, 0.078, 0.24 + (h - 0.24) * 0.5, 0);
      cyl(g, 0.003, 0.003, h - 0.24, 6, mSteel, 0.052, 0.24 + (h - 0.24) * 0.5, 0.038);
      cyl(g, 0.003, 0.003, h - 0.24, 6, mSteel, 0.052, 0.24 + (h - 0.24) * 0.5, -0.038);
    }
    parent.add(g);
  }

  function domeCap(parent, r, h, axis, sign, mat, x, y, z) {
    var g = new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
    var m = new THREE.Mesh(g, mat);
    m.scale.set(1, h / r, 1);
    m.position.set(x, y, z);
    if (axis === 'x') m.rotation.z = sign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    else if (axis === 'z') m.rotation.x = sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    else if (sign < 0) m.rotation.x = Math.PI;
    parent.add(m);
    return m;
  }

  // =========================================================================
  // 1. ggen — Gas Turbine Generator (X: -1.85..-1.18, Z: -0.62..-0.08)
  // =========================================================================
  var ggen = new THREE.Group();
  var gZ = -0.35;
  var gShaftY = Y0 + 0.42;
  skidBase(ggen, -1.52, Y0, gZ, 0.64, 0.12, 0.48, 5);
  box(ggen, 0.56, 0.08, 0.40, mConc, -1.52, Y0 + 0.16, gZ);
  // Main stator housing
  extrudeRect(ggen, 0.44, 0.34, 0.38, 0.028, mSteel, -1.50, gShaftY, gZ);
  cyl(ggen, 0.185, 0.185, 0.46, 16, mSteel, -1.50, gShaftY, gZ, 0, 0, Math.PI * 0.5);
  // Stator stiffening ribs
  for (var gi = 0; gi < 7; gi++) {
    var gx = -1.70 + gi * 0.066;
    tor(ggen, 0.192, 0.012, mSlate, gx, gShaftY, gZ, 0, Math.PI * 0.5, 0, 16, 8);
  }
  // End shields & bearing pedestals
  cyl(ggen, 0.165, 0.182, 0.05, 16, mLight, -1.74, gShaftY, gZ, 0, 0, Math.PI * 0.5);
  cyl(ggen, 0.182, 0.165, 0.05, 16, mLight, -1.26, gShaftY, gZ, 0, 0, Math.PI * 0.5);
  flangeX(ggen, 0.195, 0.018, 12, mLight, -1.715, gShaftY, gZ);
  flangeX(ggen, 0.195, 0.018, 12, mLight, -1.285, gShaftY, gZ);
  // Bearing housings
  cyl(ggen, 0.065, 0.065, 0.06, 12, mDark, -1.22, gShaftY, gZ, 0, 0, Math.PI * 0.5);
  box(ggen, 0.06, 0.18, 0.14, mSlate, -1.22, gShaftY - 0.12, gZ);
  // Drive shaft & bolted coupling to GT at x = -1.18
  cyl(ggen, 0.036, 0.036, 0.07, 12, mPale, -1.195, gShaftY, gZ, 0, 0, Math.PI * 0.5);
  flangeX(ggen, 0.062, 0.018, 8, mCopper, -1.182, gShaftY, gZ);
  // Brushless exciter on -X end
  cyl(ggen, 0.105, 0.115, 0.09, 14, mSlate, -1.795, gShaftY, gZ, 0, 0, Math.PI * 0.5);
  domeCap(ggen, 0.105, 0.04, 'x', -1, mLight, -1.84, gShaftY, gZ);
  box(ggen, 0.08, 0.16, 0.16, mDark, -1.79, gShaftY - 0.12, gZ);
  // Top air-to-water cooler box with louver panels
  extrudeRect(ggen, 0.36, 0.13, 0.30, 0.014, mLight, -1.50, gShaftY + 0.24, gZ);
  for (var gl = 0; gl < 6; gl++) {
    box(ggen, 0.042, 0.085, 0.012, mInner, -1.63 + gl * 0.052, gShaftY + 0.24, gZ + 0.155);
    box(ggen, 0.042, 0.085, 0.012, mInner, -1.63 + gl * 0.052, gShaftY + 0.24, gZ - 0.155);
  }
  // Copper cooling water headers on cooler
  pipe(ggen, [[-1.66, gShaftY + 0.24, gZ + 0.17], [-1.66, gShaftY - 0.18, gZ + 0.17]], 0.011, mCopper, 0.02, 10, 8);
  pipe(ggen, [[-1.34, gShaftY + 0.24, gZ + 0.17], [-1.34, gShaftY - 0.18, gZ + 0.17]], 0.011, mCopper, 0.02, 10, 8);
  // Lifting lugs (vermilion)
  box(ggen, 0.022, 0.045, 0.022, mRed, -1.65, gShaftY + 0.32, gZ + 0.11);
  box(ggen, 0.022, 0.045, 0.022, mRed, -1.35, gShaftY + 0.32, gZ + 0.11);
  box(ggen, 0.022, 0.045, 0.022, mRed, -1.65, gShaftY + 0.32, gZ - 0.11);
  box(ggen, 0.022, 0.045, 0.022, mRed, -1.35, gShaftY + 0.32, gZ - 0.11);
  // Neutral / phase terminal box & 3 copper bus stubs facing +Z toward GSU
  box(ggen, 0.24, 0.12, 0.09, mSlate, -1.50, gShaftY - 0.05, gZ + 0.21);
  for (var gp = -1; gp <= 1; gp++) {
    cyl(ggen, 0.018, 0.018, 0.08, 10, mLight, -1.50 + gp * 0.072, gShaftY - 0.05, gZ + 0.26, Math.PI * 0.5, 0, 0);
    cyl(ggen, 0.009, 0.009, 0.04, 8, mCopper, -1.50 + gp * 0.072, gShaftY - 0.05, gZ + 0.30, Math.PI * 0.5, 0, 0);
  }
  parts.push({ id: 'ggen', obj: ggen, ex: [-1.10, 0.05, 0.18] });

  // =========================================================================
  // 2. inlethouse — Air Inlet Filter House (X: -1.82..-0.96, Z: -1.42..-0.68 + overhead duct)
  // =========================================================================
  var inlethouse = new THREE.Group();
  var ihX = -1.42, ihZ = -1.06;
  var ihFloor = Y0 + 0.66;
  // Support structure: 6 steel columns + cross-bracing + base plates
  var ihColsX = [-1.76, -1.42, -1.08];
  var ihColsZ = [-1.36, -0.76];
  for (var icx = 0; icx < 3; icx++) {
    for (var icz = 0; icz < 2; icz++) {
      var cx = ihColsX[icx], cz = ihColsZ[icz];
      box(inlethouse, 0.075, 0.028, 0.075, mConc, cx, Y0 + 0.014, cz);
      box(inlethouse, 0.036, 0.64, 0.036, mSlate, cx, Y0 + 0.34, cz);
    }
  }
  // Longitudinal & transverse beams + X-bracing
  box(inlethouse, 0.72, 0.045, 0.036, mSlate, ihX, ihFloor - 0.02, -1.36);
  box(inlethouse, 0.72, 0.045, 0.036, mSlate, ihX, ihFloor - 0.02, -0.76);
  for (var ib = 0; ib < 3; ib++) {
    box(inlethouse, 0.036, 0.045, 0.62, mSlate, ihColsX[ib], ihFloor - 0.02, ihZ);
  }
  // Diagonal braces on -Z and +Z faces
  for (var idb = 0; idb < 2; idb++) {
    var bxMid = -1.59 + idb * 0.34;
    box(inlethouse, 0.64, 0.014, 0.014, mDark, bxMid, Y0 + 0.34, -1.36, 0, 0, 0.96);
    box(inlethouse, 0.64, 0.014, 0.014, mDark, bxMid, Y0 + 0.34, -1.36, 0, 0, -0.96);
  }
  // Main elevated filter house enclosure
  extrudeRect(inlethouse, 0.74, 0.72, 0.64, 0.018, mLight, ihX, ihFloor + 0.36, ihZ);
  // Roof parapet & maintenance hatches
  box(inlethouse, 0.78, 0.035, 0.68, mSlate, ihX, ihFloor + 0.73, ihZ);
  box(inlethouse, 0.16, 0.035, 0.16, mDark, -1.56, ihFloor + 0.76, ihZ);
  box(inlethouse, 0.16, 0.035, 0.16, mDark, -1.26, ihFloor + 0.76, ihZ);
  // Weather louver hoods on -X face (3 tiers)
  for (var ilt = 0; ilt < 3; ilt++) {
    var ly = ihFloor + 0.16 + ilt * 0.21;
    box(inlethouse, 0.06, 0.17, 0.56, mInner, -1.80, ly, ihZ);
    // Angled weather hood roof per tier
    box(inlethouse, 0.10, 0.014, 0.58, mSlate, -1.82, ly + 0.085, ihZ, 0, 0, 0.32);
    // Louver slats
    for (var ils = 0; ils < 3; ils++) {
      box(inlethouse, 0.045, 0.008, 0.53, mPale, -1.81, ly - 0.045 + ils * 0.045, ihZ, 0, 0, 0.52);
    }
  }
  // Multi-stage filter cartridge array visible in framed cutaway bay on -Z face
  box(inlethouse, 0.58, 0.56, 0.03, mInner, ihX, ihFloor + 0.36, -1.375);
  for (var fr = 0; fr < 3; fr++) {
    for (var fc = 0; fc < 5; fc++) {
      var fx = -1.64 + fc * 0.11;
      var fy = ihFloor + 0.17 + fr * 0.19;
      cyl(inlethouse, 0.038, 0.038, 0.045, 10, mPale, fx, fy, -1.37, Math.PI * 0.5, 0, 0);
      cyl(inlethouse, 0.016, 0.016, 0.052, 8, mDark, fx, fy, -1.37, Math.PI * 0.5, 0, 0);
    }
  }
  // Pulse-jet cleaning air manifold (copper header + vermilion solenoid valves)
  cyl(inlethouse, 0.016, 0.016, 0.62, 10, mCopper, ihX, ihFloor + 0.69, -1.40, 0, 0, Math.PI * 0.5);
  for (var pv = 0; pv < 5; pv++) {
    cyl(inlethouse, 0.011, 0.011, 0.032, 8, mRed, -1.64 + pv * 0.11, ihFloor + 0.69, -1.41, Math.PI * 0.5, 0, 0);
  }
  // Silencer & plenum transition on +X/+Z corner descending cleanly into GT intake (X: -1.14..-0.96, Z: -0.68..-0.24)
  box(inlethouse, 0.24, 0.34, 0.26, mSteel, -1.06, ihFloor + 0.22, -0.78);
  // Horizontal silencer bridge over Z = -0.68..-0.35 (well above ggen which ends at x = -1.18)
  extrudeRect(inlethouse, 0.22, 0.28, 0.36, 0.014, mSteel, -1.06, ihFloor + 0.22, -0.52);
  // Silencer external stiffening ribs
  for (var sr = 0; sr < 3; sr++) {
    box(inlethouse, 0.245, 0.305, 0.016, mSlate, -1.06, ihFloor + 0.22, -0.64 + sr * 0.12);
  }
  // Vertical elbow dropping down toward GT compressor inlet (top of GT intake at Y0 + 0.63)
  extrudeRect(inlethouse, 0.22, 0.26, 0.22, 0.014, mLight, -1.06, ihFloor + 0.12, -0.35);
  box(inlethouse, 0.25, 0.022, 0.25, mDark, -1.06, Y0 + 0.65, -0.35);
  // Maintenance catwalk + railing + ladder on -Z side
  box(inlethouse, 0.74, 0.018, 0.12, mDark, ihX, ihFloor, -1.45);
  railing(inlethouse, -1.78, -1.50, -1.06, -1.50, ihFloor + 0.01, 0.13);
  railing(inlethouse, -1.78, -1.39, -1.78, -1.50, ihFloor + 0.01, 0.13);
  ladder(inlethouse, -1.05, Y0, ihFloor + 0.02, -1.45, 0, false);
  parts.push({ id: 'inlethouse', obj: inlethouse, ex: [-0.58, 0.88, -0.82] });

  // =========================================================================
  // 3. gt — Gas Turbine (X: -1.15..-0.18, Z: -0.70..0.00)
  // =========================================================================
  var gt = new THREE.Group();
  var gtZ = -0.35;
  var gtY = Y0 + 0.42;
  skidBase(gt, -0.66, Y0, gtZ, 0.94, 0.12, 0.62, 7);
  // Lube oil sump tank integrated in skid
  box(gt, 0.34, 0.08, 0.24, mSlate, -0.92, Y0 + 0.16, gtZ + 0.16);
  // Open structural acoustic-enclosure gantry ribs (lets turbine details show clearly)
  for (var gr = 0; gr < 4; gr++) {
    var grx = -1.10 + gr * 0.28;
    box(gt, 0.026, 0.68, 0.026, mDark, grx, Y0 + 0.46, gtZ - 0.28);
    box(gt, 0.026, 0.68, 0.026, mDark, grx, Y0 + 0.46, gtZ + 0.28);
    box(gt, 0.026, 0.026, 0.58, mDark, grx, Y0 + 0.80, gtZ);
  }
  box(gt, 0.88, 0.024, 0.024, mDark, -0.68, Y0 + 0.80, gtZ - 0.28);
  box(gt, 0.88, 0.024, 0.024, mDark, -0.68, Y0 + 0.80, gtZ + 0.28);

  // Compressor intake plenum & top flange mating to inlethouse at Y0 + 0.64
  extrudeRect(gt, 0.20, 0.24, 0.26, 0.016, mSteel, -1.06, gtY + 0.08, gtZ);
  box(gt, 0.23, 0.022, 0.23, mLight, -1.06, Y0 + 0.625, gtZ);
  // Input shaft stub mating to ggen at x = -1.17
  cyl(gt, 0.036, 0.036, 0.06, 12, mPale, -1.145, gtY, gtZ, 0, 0, Math.PI * 0.5);
  flangeX(gt, 0.062, 0.016, 8, mCopper, -1.168, gtY, gtZ);

  // Multi-stage axial compressor casing (LatheGeometry along X)
  lathe(gt, [
    [0.145, 0.00], [0.155, 0.04], [0.142, 0.14], [0.132, 0.22],
    [0.125, 0.30], [0.140, 0.34], [0.140, 0.37]
  ], 16, mSteel, -1.04, gtY, gtZ, 0, 0, -Math.PI * 0.5);
  // Horizontal split-line bolted flange on compressor
  box(gt, 0.36, 0.026, 0.33, mLight, -0.86, gtY, gtZ);
  for (var cb = 0; cb < 8; cb++) {
    var cbx = -1.01 + cb * 0.044;
    cyl(gt, 0.006, 0.006, 0.042, 6, mDark, cbx, gtY, gtZ + 0.152);
    cyl(gt, 0.006, 0.006, 0.042, 6, mDark, cbx, gtY, gtZ - 0.152);
  }
  // Compressor bleed air extraction rings & copper blow-off pipes
  tor(gt, 0.152, 0.014, mBronze, -0.88, gtY, gtZ, 0, Math.PI * 0.5, 0, 16, 8);
  tor(gt, 0.144, 0.014, mBronze, -0.77, gtY, gtZ, 0, Math.PI * 0.5, 0, 16, 8);
  pipe(gt, [[-0.88, gtY + 0.15, gtZ], [-0.88, gtY + 0.24, gtZ + 0.14], [-0.77, gtY + 0.24, gtZ + 0.14], [-0.77, gtY + 0.14, gtZ]], 0.012, mCopper, 0.025, 16, 8);

  // Can-annular combustor section (10 copper-bronze combustor cans around barrel)
  cyl(gt, 0.138, 0.148, 0.24, 16, mSlate, -0.57, gtY, gtZ, 0, 0, Math.PI * 0.5);
  flangeX(gt, 0.172, 0.02, 12, mLight, -0.68, gtY, gtZ);
  flangeX(gt, 0.182, 0.02, 12, mLight, -0.46, gtY, gtZ);
  var nCans = 10;
  for (var ci = 0; ci < nCans; ci++) {
    var ca = (ci / nCans) * Math.PI * 2 + 0.15;
    var cy = gtY + Math.cos(ca) * 0.155;
    var cz = gtZ + Math.sin(ca) * 0.155;
    var canGrp = new THREE.Group();
    canGrp.position.set(-0.57, cy, cz);
    canGrp.rotation.x = -ca;
    cyl(canGrp, 0.032, 0.036, 0.18, 10, mBronze, 0, 0, 0, 0, 0, Math.PI * 0.5);
    cyl(canGrp, 0.039, 0.039, 0.014, 10, mCopper, -0.075, 0, 0, 0, 0, Math.PI * 0.5);
    cyl(canGrp, 0.018, 0.024, 0.035, 8, mCopper, -0.098, 0, 0, 0, 0, Math.PI * 0.5);
    gt.add(canGrp);
  }
  // Fuel gas distribution manifold ring (copper + vermilion shutoff valve)
  tor(gt, 0.205, 0.013, mCopper, -0.66, gtY, gtZ, 0, Math.PI * 0.5, 0, 18, 8);
  valve(gt, -0.66, gtY - 0.12, gtZ - 0.22, 'z', 0.9, mRed);
  pipe(gt, [[-0.66, gtY - 0.12, gtZ - 0.34], [-0.66, gtY - 0.12, gtZ - 0.22], [-0.66, gtY, gtZ - 0.205]], 0.013, mCopper, 0.02, 12, 8);

  // Hot gas turbine section (expanding conical casing + thermal bands)
  lathe(gt, [
    [0.148, 0.00], [0.165, 0.07], [0.185, 0.15], [0.205, 0.22]
  ], 16, mSlate, -0.45, gtY, gtZ, 0, 0, -Math.PI * 0.5);
  box(gt, 0.22, 0.028, 0.42, mLight, -0.34, gtY, gtZ);
  for (var tb = 0; tb < 5; tb++) {
    cyl(gt, 0.007, 0.007, 0.044, 6, mDark, -0.42 + tb * 0.04, gtY, gtZ + 0.195);
    cyl(gt, 0.007, 0.007, 0.044, 6, mDark, -0.42 + tb * 0.04, gtY, gtZ - 0.195);
  }
  // Turbine exhaust diffuser & rectangular flange mating to HRSG at x = -0.18
  cyl(gt, 0.208, 0.232, 0.07, 16, mSteel, -0.215, gtY, gtZ, 0, 0, Math.PI * 0.5);
  box(gt, 0.024, 0.48, 0.48, mLight, -0.182, gtY, gtZ);
  // Support trunnions under compressor & turbine
  box(gt, 0.09, 0.28, 0.34, mDark, -0.96, Y0 + 0.26, gtZ);
  box(gt, 0.09, 0.26, 0.40, mDark, -0.30, Y0 + 0.25, gtZ);
  parts.push({ id: 'gt', obj: gt, ex: [-0.20, 0.48, -0.20] });

  // =========================================================================
  // 4. hrsg — Heat Recovery Steam Generator (X: -0.16..+0.96, Z: -0.80..+0.10)
  // =========================================================================
  var hrsg = new THREE.Group();
  var hZ = -0.35;
  var hBot = Y0 + 0.20;
  var hTop = Y0 + 1.38;
  var hH = hTop - hBot;
  var hMidY = (hBot + hTop) * 0.5;
  var hW = 0.84;

  // Support steel frame & plinths
  var hColsX = [-0.08, 0.14, 0.38, 0.64, 0.90];
  for (var hci = 0; hci < hColsX.length; hci++) {
    var hcx = hColsX[hci];
    box(hrsg, 0.07, 0.03, 0.07, mConc, hcx, Y0 + 0.015, hZ - 0.41);
    box(hrsg, 0.07, 0.03, 0.07, mConc, hcx, Y0 + 0.015, hZ + 0.41);
    box(hrsg, 0.038, 0.20, 0.038, mSlate, hcx, Y0 + 0.11, hZ - 0.41);
    box(hrsg, 0.038, 0.20, 0.038, mSlate, hcx, Y0 + 0.11, hZ + 0.41);
  }
  box(hrsg, 1.06, 0.045, 0.86, mDark, 0.40, hBot, hZ);

  // Flared inlet transition duct (X: -0.16..+0.10) expanding from GT exhaust to HRSG box
  var inletShape = new THREE.Shape();
  inletShape.moveTo(-0.16, Y0 + 0.18);
  inletShape.lineTo(0.10, hBot);
  inletShape.lineTo(0.10, hTop);
  inletShape.lineTo(-0.16, Y0 + 0.66);
  inletShape.closePath();
  var inletGeo = new THREE.ExtrudeGeometry(inletShape, { depth: 0.72, bevelEnabled: false });
  inletGeo.translate(0, 0, -0.36);
  add(hrsg, inletGeo, mSlate, 0, 0, hZ);
  // Inlet mating flange & vertical stiffeners
  box(hrsg, 0.024, 0.50, 0.50, mLight, -0.156, Y0 + 0.42, hZ);
  box(hrsg, 0.025, 0.94, 0.78, mDark, -0.02, Y0 + 0.68, hZ);

  // Main HRSG Casing (X: +0.10..+0.96) — recessed front cutaway window to show tube harps!
  box(hrsg, 0.86, 0.05, hW, mLight, 0.53, hTop - 0.025, hZ);
  box(hrsg, 0.86, 0.05, hW, mLight, 0.53, hBot + 0.025, hZ);
  // Rear (-Z) solid insulated wall
  box(hrsg, 0.86, hH, 0.045, mSteel, 0.53, hMidY, hZ - hW * 0.5 + 0.022);
  // Front (+Z) framed wall with wide cutaway bay showing the 4 tube harp modules
  box(hrsg, 0.06, hH, 0.045, mSteel, 0.13, hMidY, hZ + hW * 0.5 - 0.022);
  box(hrsg, 0.06, hH, 0.045, mSteel, 0.93, hMidY, hZ + hW * 0.5 - 0.022);
  box(hrsg, 0.86, 0.12, 0.045, mSteel, 0.53, hTop - 0.06, hZ + hW * 0.5 - 0.022);
  box(hrsg, 0.86, 0.12, 0.045, mSteel, 0.53, hBot + 0.06, hZ + hW * 0.5 - 0.022);
  // Dark interior cavity backdrop
  box(hrsg, 0.82, hH - 0.12, 0.04, mInner, 0.53, hMidY, hZ - hW * 0.5 + 0.065);

  // 4 Vertical Finned-Tube Harp Modules (HP Superheater, Reheater, Evaporator, Economizer)
  var harpX = [0.22, 0.42, 0.63, 0.83];
  var harpMat = [mCopper, mBronze, mSteel, mLight];
  for (var hi = 0; hi < 4; hi++) {
    var hx = harpX[hi];
    var hm = harpMat[hi];
    // Top & bottom harp headers
    cyl(hrsg, 0.032, 0.032, 0.72, 10, hm, hx, hTop - 0.09, hZ, Math.PI * 0.5, 0, 0);
    cyl(hrsg, 0.032, 0.032, 0.72, 10, hm, hx, hBot + 0.09, hZ, Math.PI * 0.5, 0, 0);
    // 2 rows x 6 vertical finned tubes per harp (visible through cutaway)
    for (var row = -1; row <= 1; row += 2) {
      for (var ti = 0; ti < 6; ti++) {
        var tz = hZ - 0.28 + ti * 0.112;
        cyl(hrsg, 0.011, 0.011, hH - 0.22, 8, hm, hx + row * 0.026, hMidY, tz);
      }
    }
    // Horizontal tube spacer grids
    box(hrsg, 0.09, 0.014, 0.70, mDark, hx, hMidY + 0.22, hZ);
    box(hrsg, 0.09, 0.014, 0.70, mDark, hx, hMidY - 0.22, hZ);
  }

  // External buckstays (heavy vertical I-beams) on both +Z and -Z sides
  var buckX = [0.11, 0.32, 0.53, 0.74, 0.94];
  for (var bi = 0; bi < buckX.length; bi++) {
    var bx = buckX[bi];
    box(hrsg, 0.028, hH + 0.04, 0.042, mDark, bx, hMidY, hZ + hW * 0.5 + 0.012);
    box(hrsg, 0.028, hH + 0.04, 0.042, mDark, bx, hMidY, hZ - hW * 0.5 - 0.012);
  }
  // Horizontal wind girts on -Z face
  box(hrsg, 0.88, 0.026, 0.032, mDark, 0.53, hMidY + 0.28, hZ - hW * 0.5 - 0.015);
  box(hrsg, 0.88, 0.026, 0.032, mDark, 0.53, hMidY - 0.28, hZ - hW * 0.5 - 0.015);

  // Two Steam Drums on top of HRSG (HP drum + LP/IP drum)
  var drums = [
    { x: 0.32, r: 0.115, len: 0.64, mat: mLight, acc: mCopper },
    { x: 0.70, r: 0.092, len: 0.58, mat: mSteel, acc: mLight }
  ];
  for (var di = 0; di < 2; di++) {
    var dm = drums[di];
    var dy = hTop + 0.19;
    // Saddle supports
    box(hrsg, 0.14, 0.14, 0.032, mDark, dm.x, hTop + 0.07, hZ - 0.20);
    box(hrsg, 0.14, 0.14, 0.032, mDark, dm.x, hTop + 0.07, hZ + 0.20);
    // Cylindrical drum shell + domed ends
    cyl(hrsg, dm.r, dm.r, dm.len, 14, dm.mat, dm.x, dy, hZ, Math.PI * 0.5, 0, 0);
    domeCap(hrsg, dm.r, dm.r * 0.65, 'z', 1, dm.mat, dm.x, dy, hZ + dm.len * 0.5);
    domeCap(hrsg, dm.r, dm.r * 0.65, 'z', -1, dm.mat, dm.x, dy, hZ - dm.len * 0.5);
    // Clamping straps
    tor(hrsg, dm.r + 0.006, 0.008, mDark, dm.x, dy, hZ - 0.20, 0, 0, 0, 14, 6);
    tor(hrsg, dm.r + 0.006, 0.008, mDark, dm.x, dy, hZ + 0.20, 0, 0, 0, 14, 6);
    // Safety relief valves on drum crown (vermilion)
    cyl(hrsg, 0.014, 0.014, 0.08, 8, mRed, dm.x, dy + dm.r + 0.04, hZ - 0.10);
    cyl(hrsg, 0.014, 0.014, 0.08, 8, mRed, dm.x, dy + dm.r + 0.04, hZ + 0.10);
    // Riser & downcomer pipes connecting drum to casing
    for (var rp = -1; rp <= 1; rp++) {
      cyl(hrsg, 0.016, 0.016, 0.16, 8, dm.acc, dm.x - 0.04, hTop + 0.07, hZ + rp * 0.12);
      cyl(hrsg, 0.016, 0.016, 0.16, 8, dm.acc, dm.x + 0.04, hTop + 0.07, hZ + rp * 0.12);
    }
  }
  // External HP downcomer & main steam header running to +Z edge (toward ST)
  pipe(hrsg, [[0.32, hTop + 0.19, hZ + 0.34], [0.32, hTop + 0.19, hZ + 0.48], [0.22, hTop - 0.05, hZ + 0.48], [0.22, Y0 + 0.90, hZ + 0.48]], 0.022, mCopper, 0.04, 18, 8);
  valve(hrsg, 0.22, Y0 + 1.05, hZ + 0.48, 'y', 1.0, mRed);
  // Roof catwalk & railings around drums
  box(hrsg, 0.88, 0.018, 0.12, mDark, 0.53, hTop + 0.01, hZ + hW * 0.5 + 0.06);
  railing(hrsg, 0.10, hZ + hW * 0.5 + 0.11, 0.96, hZ + hW * 0.5 + 0.11, hTop + 0.02, 0.12);
  // Outlet flange mating cleanly to stack SCR at x = +0.96
  box(hrsg, 0.026, 0.84, 0.72, mLight, 0.96, Y0 + 0.68, hZ);
  parts.push({ id: 'hrsg', obj: hrsg, ex: [0.30, 0.62, -0.40] });

  // =========================================================================
  // 5. stack — Exhaust Stack & SCR/DeNOx (X: +0.98..+1.74, Z: -0.74..+0.04)
  // =========================================================================
  var stack = new THREE.Group();
  var stZ = -0.35;
  // SCR / DeNOx Reactor Module (X: +0.98..+1.34)
  box(stack, 0.36, 0.03, 0.70, mConc, 1.16, Y0 + 0.015, stZ);
  for (var sci = 0; sci < 2; sci++) {
    for (var scj = 0; scj < 2; scj++) {
      box(stack, 0.036, 0.22, 0.036, mSlate, 1.02 + sci * 0.28, Y0 + 0.13, stZ - 0.30 + scj * 0.60);
    }
  }
  // Reactor casing with visible catalyst tray bay on +Z side
  box(stack, 0.36, 0.84, 0.66, mSteel, 1.16, Y0 + 0.68, stZ);
  box(stack, 0.28, 0.66, 0.04, mInner, 1.16, Y0 + 0.68, stZ + 0.325);
  // 3 stacked SCR honeycomb catalyst module trays
  for (var cti = 0; cti < 3; cti++) {
    var cty = Y0 + 0.46 + cti * 0.22;
    box(stack, 0.25, 0.14, 0.05, mBronze, 1.16, cty, stZ + 0.33);
    for (var cl = 0; cl < 5; cl++) {
      box(stack, 0.008, 0.13, 0.055, mDark, 1.06 + cl * 0.05, cty, stZ + 0.335);
    }
  }
  // Inlet flange from HRSG
  box(stack, 0.024, 0.84, 0.72, mLight, 0.985, Y0 + 0.68, stZ);
  // Ammonia Injection Grid (AIG) manifold + copper dosing lances + vermilion control valves
  cyl(stack, 0.022, 0.022, 0.62, 10, mCopper, 1.04, Y0 + 1.16, stZ, Math.PI * 0.5, 0, 0);
  for (var ai = 0; ai < 4; ai++) {
    var az = stZ - 0.21 + ai * 0.14;
    cyl(stack, 0.009, 0.009, 0.09, 8, mCopper, 1.04, Y0 + 1.12, az);
    cyl(stack, 0.013, 0.013, 0.028, 8, mRed, 1.04, Y0 + 1.16, az);
  }
  pipe(stack, [[1.04, Y0 + 1.16, stZ - 0.31], [1.04, Y0 + 1.16, stZ - 0.40], [1.04, Y0 + 0.18, stZ - 0.40]], 0.012, mCopper, 0.03, 14, 8);
  valve(stack, 1.04, Y0 + 0.38, stZ - 0.40, 'y', 0.85, mRed);

  // Breeching duct entering chimney base (X: 1.34..1.54)
  box(stack, 0.24, 0.54, 0.40, mSlate, 1.42, Y0 + 0.52, stZ);
  box(stack, 0.028, 0.58, 0.44, mDark, 1.36, Y0 + 0.52, stZ);

  // Tall Exhaust Chimney Stack centered at (1.55, y, stZ), height 2.68 (Y0 to Y0 + 2.68 = +1.63)
  var sx = 1.55;
  cyl(stack, 0.26, 0.28, 0.16, 12, mConc, sx, Y0 + 0.08, stZ);
  flangeY(stack, 0.235, 0.028, 12, mDark, sx, Y0 + 0.17, stZ);
  // Main tapered chimney shell (3 bolted sections)
  cyl(stack, 0.195, 0.215, 0.88, 16, mSteel, sx, Y0 + 0.62, stZ);
  flangeY(stack, 0.210, 0.022, 12, mLight, sx, Y0 + 1.06, stZ);
  cyl(stack, 0.168, 0.195, 0.86, 16, mLight, sx, Y0 + 1.49, stZ);
  flangeY(stack, 0.182, 0.022, 12, mLight, sx, Y0 + 1.92, stZ);
  cyl(stack, 0.145, 0.168, 0.76, 16, mPale, sx, Y0 + 2.30, stZ);
  // Aviation warning band (vermilion) & dark inner flue liner lip at top
  cyl(stack, 0.152, 0.157, 0.16, 16, mRed, sx, Y0 + 2.48, stZ);
  tor(stack, 0.146, 0.012, mDark, sx, Y0 + 2.68, stZ, Math.PI * 0.5, 0, 0, 16, 8);
  cyl(stack, 0.125, 0.125, 0.05, 14, mInner, sx, Y0 + 2.66, stZ);
  // External circumferential wind-stiffening rings
  var ringYs = [Y0 + 0.42, Y0 + 0.84, Y0 + 1.32, Y0 + 1.72, Y0 + 2.15];
  var ringRs = [0.212, 0.203, 0.188, 0.177, 0.163];
  for (var ri = 0; ri < ringYs.length; ri++) {
    tor(stack, ringRs[ri], 0.009, mSlate, sx, ringYs[ri], stZ, Math.PI * 0.5, 0, 0, 16, 6);
  }
  // Two circular CEMS sampling platforms with guardrails
  var platYs = [Y0 + 1.24, Y0 + 2.04];
  var platRs = [0.29, 0.26];
  for (var pi = 0; pi < 2; pi++) {
    var py = platYs[pi], pr = platRs[pi];
    cyl(stack, pr, pr, 0.018, 16, mDark, sx, py, stZ);
    tor(stack, pr, 0.006, mPale, sx, py + 0.12, stZ, Math.PI * 0.5, 0, 0, 16, 6);
    tor(stack, pr, 0.005, mPale, sx, py + 0.06, stZ, Math.PI * 0.5, 0, 0, 16, 6);
    for (var pp = 0; pp < 8; pp++) {
      var pa = (pp / 8) * Math.PI * 2;
      box(stack, 0.008, 0.12, 0.008, mPale, sx + Math.cos(pa) * pr, py + 0.06, stZ + Math.sin(pa) * pr);
    }
    // CEMS sampling probe ports
    cyl(stack, 0.012, 0.012, 0.08, 8, mCopper, sx, py + 0.07, stZ + pr * 0.72, Math.PI * 0.5, 0, 0);
  }
  // Caged ladder running up +X side of stack
  ladder(stack, sx + 0.225, Y0 + 0.16, Y0 + 2.16, stZ, 0, true);
  parts.push({ id: 'stack', obj: stack, ex: [1.10, 0.25, -0.32] });

  // =========================================================================
  // 6. st — Steam Turbine & ST Generator on Elevated Pedestal (X: -0.68..+0.72, Z: +0.38..+1.06)
  // =========================================================================
  var st = new THREE.Group();
  var stZ2 = 0.72;
  var deckY = Y0 + 0.52;
  var stShaftY = deckY + 0.22;

  // Elevated concrete/steel turbine table pedestal with open bay under LP exhaust (X: +0.18..+0.64)
  var pColsX = [-0.64, -0.14, 0.16, 0.68];
  var pColsZ = [0.42, 1.02];
  for (var pcx = 0; pcx < pColsX.length; pcx++) {
    for (var pcz = 0; pcz < 2; pcz++) {
      box(st, 0.062, 0.50, 0.062, mConc, pColsX[pcx], Y0 + 0.25, pColsZ[pcz]);
      box(st, 0.085, 0.028, 0.085, mSlate, pColsX[pcx], Y0 + 0.014, pColsZ[pcz]);
    }
  }
  // Longitudinal side girders
  box(st, 1.40, 0.075, 0.085, mConc, 0.02, deckY - 0.03, 0.42);
  box(st, 1.40, 0.075, 0.085, mConc, 0.02, deckY - 0.03, 1.02);
  // Cross girders
  for (var pg = 0; pg < pColsX.length; pg++) {
    box(st, 0.075, 0.075, 0.68, mConc, pColsX[pg], deckY - 0.03, stZ2);
  }
  // Solid deck slab under ST-gen and HP/IP (X: -0.68..+0.18) leaving LP bay open for condenser!
  box(st, 0.86, 0.055, 0.66, mConc, -0.25, deckY - 0.02, stZ2);
  // Perimeter safety railings on turbine deck
  railing(st, -0.67, 1.05, 0.71, 1.05, deckY + 0.01, 0.12);
  railing(st, -0.67, 0.39, 0.71, 0.39, deckY + 0.01, 0.12);
  railing(st, -0.67, 0.39, -0.67, 1.05, deckY + 0.01, 0.12);

  // ST Generator on -X end (X: -0.62..-0.18)
  cyl(st, 0.145, 0.145, 0.36, 16, mSteel, -0.40, stShaftY, stZ2, 0, 0, Math.PI * 0.5);
  for (var sgr = 0; sgr < 5; sgr++) {
    tor(st, 0.150, 0.010, mSlate, -0.54 + sgr * 0.07, stShaftY, stZ2, 0, Math.PI * 0.5, 0, 14, 6);
  }
  box(st, 0.30, 0.09, 0.24, mLight, -0.40, stShaftY + 0.17, stZ2);
  cyl(st, 0.082, 0.095, 0.07, 12, mSlate, -0.61, stShaftY, stZ2, 0, 0, Math.PI * 0.5);
  box(st, 0.38, 0.07, 0.30, mDark, -0.40, deckY + 0.04, stZ2);
  // Coupling between ST-gen & HP/IP
  cyl(st, 0.032, 0.032, 0.12, 10, mPale, -0.15, stShaftY, stZ2, 0, 0, Math.PI * 0.5);
  flangeX(st, 0.055, 0.016, 8, mCopper, -0.15, stShaftY, stZ2);
  box(st, 0.07, 0.18, 0.14, mSlate, -0.15, deckY + 0.10, stZ2);

  // HP/IP Steam Turbine Casing (X: -0.09..+0.19)
  lathe(st, [
    [0.105, 0.00], [0.122, 0.05], [0.135, 0.14], [0.142, 0.24], [0.120, 0.28]
  ], 16, mSlate, -0.09, stShaftY, stZ2, 0, 0, -Math.PI * 0.5);
  // Heavy bolted horizontal split-line flange
  box(st, 0.28, 0.028, 0.32, mLight, 0.05, stShaftY, stZ2);
  for (var hb = 0; hb < 6; hb++) {
    cyl(st, 0.006, 0.006, 0.044, 6, mDark, -0.06 + hb * 0.044, stShaftY, stZ2 + 0.145);
    cyl(st, 0.006, 0.006, 0.044, 6, mDark, -0.06 + hb * 0.044, stShaftY, stZ2 - 0.145);
  }
  box(st, 0.28, 0.08, 0.28, mDark, 0.05, deckY + 0.05, stZ2);
  // HP Main Steam Admission Chest + Emergency Stop / Control Valves (copper + vermilion) on -Z side
  cyl(st, 0.042, 0.042, 0.16, 12, mBronze, 0.04, stShaftY - 0.02, stZ2 - 0.21, 0, 0, Math.PI * 0.5);
  valve(st, -0.01, stShaftY + 0.02, stZ2 - 0.21, 'z', 0.95, mRed);
  valve(st, 0.09, stShaftY + 0.02, stZ2 - 0.21, 'z', 0.95, mRed);
  pipe(st, [[0.04, stShaftY - 0.02, stZ2 - 0.21], [0.04, stShaftY + 0.11, stZ2 - 0.14], [0.04, stShaftY + 0.12, stZ2]], 0.018, mCopper, 0.03, 12, 8);
  // Inlet stub pointing toward HRSG
  pipe(st, [[0.04, stShaftY - 0.02, stZ2 - 0.21], [0.04, stShaftY - 0.02, stZ2 - 0.34]], 0.022, mCopper, 0.02, 8, 8);
  flangeZ(st, 0.038, 0.014, 6, mLight, 0.04, stShaftY - 0.02, stZ2 - 0.34);

  // Large Overhead Crossover Pipe from HP/IP exhaust to LP double-flow inlet
  pipe(st, [
    [0.14, stShaftY + 0.12, stZ2],
    [0.14, stShaftY + 0.30, stZ2],
    [0.42, stShaftY + 0.30, stZ2],
    [0.42, stShaftY + 0.18, stZ2]
  ], 0.044, mCopper, 0.06, 20, 10);
  flangeY(st, 0.062, 0.016, 8, mLight, 0.14, stShaftY + 0.20, stZ2);
  flangeY(st, 0.062, 0.016, 8, mLight, 0.42, stShaftY + 0.22, stZ2);

  // LP Double-Flow Steam Turbine Exhaust Hood (X: +0.22..+0.64, open bottom mating to condenser at deckY)
  extrudeRect(st, 0.40, 0.26, 0.44, 0.024, mSteel, 0.42, deckY + 0.14, stZ2);
  cyl(st, 0.175, 0.175, 0.42, 16, mSteel, 0.42, stShaftY + 0.02, stZ2, 0, 0, Math.PI * 0.5);
  // External structural gusset ribs on LP hood
  for (var lg = 0; lg < 5; lg++) {
    var lgx = 0.26 + lg * 0.08;
    box(st, 0.016, 0.26, 0.48, mSlate, lgx, deckY + 0.14, stZ2);
  }
  // Relief diaphragms on top of LP hood (vermilion rings)
  cyl(st, 0.044, 0.044, 0.032, 12, mRed, 0.31, stShaftY + 0.19, stZ2);
  cyl(st, 0.044, 0.044, 0.032, 12, mRed, 0.53, stShaftY + 0.19, stZ2);
  // Bottom exhaust flange mating cleanly to condenser expansion joint at y = deckY - 0.01
  box(st, 0.42, 0.024, 0.46, mLight, 0.42, deckY - 0.005, stZ2);
  // Bearing pedestal on +X end of LP
  box(st, 0.07, 0.20, 0.16, mSlate, 0.66, deckY + 0.11, stZ2);
  cyl(st, 0.045, 0.045, 0.07, 10, mDark, 0.66, stShaftY, stZ2, 0, 0, Math.PI * 0.5);
  parts.push({ id: 'st', obj: st, ex: [0.05, 0.82, 0.58] });

  // =========================================================================
  // 7. condenser — Surface Condenser & Cooling Tower (X: +0.20..+1.68, Z: +0.36..+1.18)
  // =========================================================================
  var condenser = new THREE.Group();
  var cdX = 0.42, cdZ = 0.72;
  // Surface Condenser directly beneath ST LP exhaust (fits cleanly inside pedestal columns X: 0.21..0.63, Z: 0.50..0.94)
  // Spring-mounted base pads & hotwell tank
  box(condenser, 0.34, 0.08, 0.30, mDark, cdX, Y0 + 0.04, cdZ);
  // Horizontal cylindrical/box condenser shell
  box(condenser, 0.34, 0.28, 0.34, mSteel, cdX, Y0 + 0.22, cdZ);
  // Stiffening ribs around condenser shell
  for (var csr = 0; csr < 4; csr++) {
    box(condenser, 0.016, 0.30, 0.37, mSlate, 0.29 + csr * 0.086, Y0 + 0.22, cdZ);
  }
  // Cutaway inspection window on +Z side revealing internal copper condenser tube bundle!
  box(condenser, 0.26, 0.20, 0.025, mInner, cdX, Y0 + 0.22, cdZ + 0.168);
  for (var ctr = 0; ctr < 4; ctr++) {
    for (var ctc = 0; ctc < 5; ctc++) {
      cyl(condenser, 0.007, 0.007, 0.24, 6, mCopper, cdX, Y0 + 0.15 + ctr * 0.046, cdZ + 0.162, 0, 0, Math.PI * 0.5);
    }
  }
  // Corrugated expansion neck rising cleanly to Y0 + 0.495 (mating with ST bottom flange at Y0 + 0.515)
  box(condenser, 0.34, 0.13, 0.34, mSlate, cdX, Y0 + 0.42, cdZ);
  box(condenser, 0.38, 0.022, 0.38, mLight, cdX, Y0 + 0.495, cdZ);
  box(condenser, 0.37, 0.016, 0.37, mDark, cdX, Y0 + 0.455, cdZ);
  // Domed waterboxes on -X and +X ends with bolted manways
  domeCap(condenser, 0.145, 0.055, 'x', -1, mSlate, cdX - 0.17, Y0 + 0.22, cdZ);
  domeCap(condenser, 0.145, 0.055, 'x', 1, mSlate, cdX + 0.17, Y0 + 0.22, cdZ);
  flangeX(condenser, 0.155, 0.016, 10, mLight, cdX - 0.17, Y0 + 0.22, cdZ);
  flangeX(condenser, 0.155, 0.016, 10, mLight, cdX + 0.17, Y0 + 0.22, cdZ);
  cyl(condenser, 0.042, 0.042, 0.024, 10, mDark, cdX - 0.22, Y0 + 0.22, cdZ, 0, 0, Math.PI * 0.5);
  cyl(condenser, 0.042, 0.042, 0.024, 10, mDark, cdX + 0.22, Y0 + 0.22, cdZ, 0, 0, Math.PI * 0.5);
  // Condensate extraction pumps on +Z edge of hotwell
  for (var cep = 0; cep < 2; cep++) {
    cyl(condenser, 0.026, 0.026, 0.11, 10, mSlate, 0.32 + cep * 0.10, Y0 + 0.07, cdZ + 0.22);
    cyl(condenser, 0.020, 0.020, 0.05, 8, mRed, 0.32 + cep * 0.10, Y0 + 0.15, cdZ + 0.22);
  }

  // Twin Circulating Water (CW) supply & return pipes connecting Condenser to Cooling Tower
  pipe(condenser, [[0.60, Y0 + 0.16, cdZ + 0.08], [0.76, Y0 + 0.16, cdZ + 0.08], [0.88, Y0 + 0.16, cdZ + 0.08]], 0.026, mSteel, 0.03, 12, 8);
  pipe(condenser, [[0.60, Y0 + 0.28, cdZ - 0.08], [0.78, Y0 + 0.28, cdZ - 0.08], [0.84, Y0 + 0.68, cdZ - 0.08], [0.94, Y0 + 0.68, cdZ - 0.08]], 0.026, mCopper, 0.04, 16, 8);
  valve(condenser, 0.72, Y0 + 0.16, cdZ + 0.08, 'x', 1.0, mRed);
  valve(condenser, 0.72, Y0 + 0.28, cdZ - 0.08, 'x', 1.0, mRed);

  // 2-Cell Mechanical-Draft Cooling Tower (X: +0.88..+1.68, Z: +0.38..+1.16, Y: Y0..Y0+1.06)
  var ctX = 1.28, ctZ = 0.77;
  // Concrete cold-water basin
  box(condenser, 0.80, 0.18, 0.78, mConc, ctX, Y0 + 0.09, ctZ);
  box(condenser, 0.72, 0.04, 0.70, mInner, ctX, Y0 + 0.185, ctZ);
  // Two vertical CW pumps in suction bay on -X edge of basin
  for (var cwp = 0; cwp < 2; cwp++) {
    var czp = ctZ - 0.16 + cwp * 0.32;
    cyl(condenser, 0.036, 0.036, 0.16, 10, mSlate, 0.86, Y0 + 0.26, czp);
    cyl(condenser, 0.042, 0.042, 0.08, 10, mDark, 0.86, Y0 + 0.38, czp);
  }
  // Louvered air-intake lower section (Y0+0.18..Y0+0.48) with visible fill-pack slats
  box(condenser, 0.74, 0.30, 0.68, mInner, ctX, Y0 + 0.33, ctZ);
  for (var ctl = 0; ctl < 4; ctl++) {
    var ly2 = Y0 + 0.23 + ctl * 0.068;
    box(condenser, 0.76, 0.012, 0.035, mPale, ctX, ly2, ctZ + 0.35, 0.48, 0, 0);
    box(condenser, 0.76, 0.012, 0.035, mPale, ctX, ly2, ctZ - 0.35, -0.48, 0, 0);
  }
  // Upper structural casing (Y0+0.48..Y0+0.82)
  box(condenser, 0.76, 0.34, 0.72, mLight, ctX, Y0 + 0.65, ctZ);
  // Vertical structural pilasters on cooling tower
  for (var ctp = 0; ctp < 5; ctp++) {
    var cpx = 0.91 + ctp * 0.185;
    box(condenser, 0.024, 0.66, 0.028, mSlate, cpx, Y0 + 0.51, ctZ + 0.365);
    box(condenser, 0.024, 0.66, 0.028, mSlate, cpx, Y0 + 0.51, ctZ - 0.365);
  }
  // Fan deck & perimeter handrail
  box(condenser, 0.80, 0.025, 0.76, mDark, ctX, Y0 + 0.83, ctZ);
  railing(condenser, 0.89, ctZ + 0.37, 1.67, ctZ + 0.37, Y0 + 0.84, 0.11);
  railing(condenser, 0.89, ctZ - 0.37, 1.67, ctZ - 0.37, Y0 + 0.84, 0.11);
  railing(condenser, 1.67, ctZ - 0.37, 1.67, ctZ + 0.37, Y0 + 0.84, 0.11);
  // 2 Flared Fan Stacks (LatheGeometry) with 5-blade axial fans inside
  var fanXs = [1.09, 1.47];
  for (var fi = 0; fi < 2; fi++) {
    var fx2 = fanXs[fi];
    lathe(condenser, [
      [0.165, 0.00], [0.152, 0.08], [0.156, 0.16], [0.175, 0.23]
    ], 16, mSteel, fx2, Y0 + 0.84, ctZ);
    cyl(condenser, 0.148, 0.148, 0.04, 14, mInner, fx2, Y0 + 0.86, ctZ);
    // Fan hub + 5 pitched blades
    cyl(condenser, 0.032, 0.032, 0.06, 10, mDark, fx2, Y0 + 0.90, ctZ);
    for (var fb = 0; fb < 5; fb++) {
      var fa = (fb / 5) * Math.PI * 2;
      var bl = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.008, 0.026), mPale);
      bl.position.set(fx2 + Math.cos(fa) * 0.075, Y0 + 0.91, ctZ + Math.sin(fa) * 0.075);
      bl.rotation.set(0.28, -fa, 0);
      condenser.add(bl);
    }
  }
  // External hot-water riser pipes & access ladder on +X face
  cyl(condenser, 0.022, 0.022, 0.56, 10, mCopper, 0.88, Y0 + 0.46, ctZ - 0.16);
  cyl(condenser, 0.022, 0.022, 0.56, 10, mCopper, 0.88, Y0 + 0.46, ctZ + 0.16);
  ladder(condenser, 1.69, Y0 + 0.18, Y0 + 0.84, ctZ, 0, true);
  parts.push({ id: 'condenser', obj: condenser, ex: [0.72, -0.48, 0.88] });

  // =========================================================================
  // 8. gsu — Generator Step-Up Main Transformer (X: -1.78..-0.86, Z: +0.44..+1.26)
  // =========================================================================
  var gsu = new THREE.Group();
  var txX = -1.32, txZ = 0.86;
  // Oil-containment concrete bund + grating
  box(gsu, 0.90, 0.08, 0.78, mConc, txX, Y0 + 0.04, txZ);
  box(gsu, 0.80, 0.015, 0.68, mInner, txX, Y0 + 0.085, txZ);
  // Concrete blast/fire wall on -Z side protecting generator bay
  box(gsu, 0.90, 0.62, 0.045, mConc, txX, Y0 + 0.35, 0.46);
  box(gsu, 0.92, 0.028, 0.065, mSlate, txX, Y0 + 0.67, 0.46);

  // Main ribbed transformer tank
  extrudeRect(gsu, 0.42, 0.46, 0.42, 0.018, mSteel, txX, Y0 + 0.33, txZ);
  // Top cover flange & bolt ring
  box(gsu, 0.46, 0.024, 0.46, mLight, txX, Y0 + 0.565, txZ);
  for (var tb2 = 0; tb2 < 6; tb2++) {
    var tbx = txX - 0.20 + tb2 * 0.08;
    cyl(gsu, 0.006, 0.006, 0.036, 6, mDark, tbx, Y0 + 0.57, txZ + 0.21);
    cyl(gsu, 0.006, 0.006, 0.036, 6, mDark, tbx, Y0 + 0.57, txZ - 0.21);
  }
  // Vertical tank wall stiffening ribs
  for (var tr = -1; tr <= 1; tr++) {
    box(gsu, 0.022, 0.44, 0.45, mSlate, txX + tr * 0.13, Y0 + 0.33, txZ);
  }
  // Jacking pads & lifting lugs
  box(gsu, 0.04, 0.05, 0.04, mRed, txX - 0.21, Y0 + 0.14, txZ + 0.21);
  box(gsu, 0.04, 0.05, 0.04, mRed, txX + 0.21, Y0 + 0.14, txZ + 0.21);

  // 4 Cooling Radiator Banks (2 on -X side, 2 on +X side) with fin plates & fans
  var radSides = [-1, 1];
  for (var rs = 0; rs < 2; rs++) {
    var sd = radSides[rs];
    var rx = txX + sd * 0.31;
    for (var rb = 0; rb < 2; rb++) {
      var rz = txZ - 0.11 + rb * 0.22;
      // Top & bottom oil header pipes
      cyl(gsu, 0.018, 0.018, 0.18, 8, mSlate, txX + sd * 0.28, Y0 + 0.48, rz, 0, 0, Math.PI * 0.5);
      cyl(gsu, 0.018, 0.018, 0.18, 8, mSlate, txX + sd * 0.28, Y0 + 0.18, rz, 0, 0, Math.PI * 0.5);
      // 7 thin radiator cooling fin plates per bank
      for (var rf = 0; rf < 7; rf++) {
        box(gsu, 0.14, 0.32, 0.007, mLight, rx, Y0 + 0.33, rz - 0.066 + rf * 0.022);
      }
      // Cooling fan shroud under/beside radiator
      cyl(gsu, 0.042, 0.042, 0.025, 10, mDark, rx + sd * 0.08, Y0 + 0.24, rz, 0, 0, Math.PI * 0.5);
    }
  }

  // Elevated Conservator Tank (oil expansion drum) on angled brackets
  var conY = Y0 + 0.72, conZ = txZ - 0.14;
  cyl(gsu, 0.072, 0.072, 0.40, 14, mLight, txX, conY, conZ, 0, 0, Math.PI * 0.5);
  domeCap(gsu, 0.072, 0.035, 'x', -1, mLight, txX - 0.20, conY, conZ);
  domeCap(gsu, 0.072, 0.035, 'x', 1, mLight, txX + 0.20, conY, conZ);
  box(gsu, 0.018, 0.18, 0.018, mDark, txX - 0.12, Y0 + 0.64, conZ, 0.25, 0, 0);
  box(gsu, 0.018, 0.18, 0.018, mDark, txX + 0.12, Y0 + 0.64, conZ, 0.25, 0, 0);
  // Buchholz relay pipe & vermilion pressure-relief vent pipe
  pipe(gsu, [[txX - 0.06, Y0 + 0.57, txZ - 0.04], [txX - 0.06, conY - 0.06, conZ]], 0.012, mSteel, 0.02, 8, 8);
  pipe(gsu, [[txX + 0.15, Y0 + 0.57, txZ + 0.12], [txX + 0.15, Y0 + 0.80, txZ + 0.12], [txX + 0.22, Y0 + 0.84, txZ + 0.12]], 0.012, mRed, 0.02, 10, 8);

  // 3 High-Voltage Bushings (LatheGeometry ribbed insulator sheds + copper terminals)
  for (var hv = -1; hv <= 1; hv++) {
    var bGrp = new THREE.Group();
    bGrp.position.set(txX + hv * 0.135, Y0 + 0.57, txZ + 0.08);
    bGrp.rotation.x = 0.22;
    cyl(bGrp, 0.032, 0.038, 0.06, 10, mSlate, 0, 0.03, 0);
    lathe(bGrp, [
      [0.026, 0.06], [0.038, 0.08], [0.022, 0.10], [0.036, 0.12],
      [0.020, 0.14], [0.034, 0.16], [0.018, 0.18], [0.032, 0.20],
      [0.016, 0.22], [0.028, 0.24], [0.015, 0.26]
    ], 12, mCeramic, 0, 0, 0);
    // Copper HV terminal cap & corona ring
    cyl(bGrp, 0.012, 0.012, 0.06, 8, mCopper, 0, 0.29, 0);
    tor(bGrp, 0.026, 0.004, mCopper, 0, 0.265, 0, Math.PI * 0.5, 0, 0, 12, 6);
    gsu.add(bGrp);
  }
  // 3-Phase Isolated-Phase Bus (IPB) ducts on -Z side heading toward ggen
  for (var ip = -1; ip <= 1; ip++) {
    var ipx = txX + ip * 0.10;
    cyl(gsu, 0.024, 0.024, 0.16, 10, mLight, ipx, Y0 + 0.44, 0.58, Math.PI * 0.5, 0, 0);
    flangeZ(gsu, 0.034, 0.012, 6, mDark, ipx, Y0 + 0.52, 0.52);
    cyl(gsu, 0.011, 0.011, 0.05, 8, mCopper, ipx, Y0 + 0.44, 0.48, Math.PI * 0.5, 0, 0);
  }
  // Control marshalling cabinet on +Z side
  box(gsu, 0.14, 0.20, 0.07, mPale, txX, Y0 + 0.28, txZ + 0.25);
  box(gsu, 0.02, 0.06, 0.01, mRed, txX + 0.04, Y0 + 0.30, txZ + 0.29);
  parts.push({ id: 'gsu', obj: gsu, ex: [-1.02, -0.15, 0.88] });

  // =========================================================================
  // 9. fuel — Fuel Gas Conditioning & Pressure Reducing Station (X: -0.92..-0.18, Z: -1.42..-0.86)
  // =========================================================================
  var fuel = new THREE.Group();
  var flX = -0.55, flZ = -1.14;
  // Steel skid & concrete curb
  box(fuel, 0.74, 0.05, 0.56, mConc, flX, Y0 + 0.025, flZ);
  skidBase(fuel, flX, Y0 + 0.05, flZ, 0.70, 0.05, 0.52, 5);
  var fDeck = Y0 + 0.10;

  // Dual Horizontal Filter-Separators / Coalescers (X: -0.86..-0.54, Z: -1.28 & -1.04)
  var sepZs = [-1.27, -1.03];
  for (var si = 0; si < 2; si++) {
    var sz = sepZs[si];
    // Saddle supports
    box(fuel, 0.026, 0.11, 0.11, mDark, -0.80, fDeck + 0.055, sz);
    box(fuel, 0.026, 0.11, 0.11, mDark, -0.60, fDeck + 0.055, sz);
    // Horizontal pressure vessel
    cyl(fuel, 0.068, 0.068, 0.28, 14, mSteel, -0.70, fDeck + 0.15, sz, 0, 0, Math.PI * 0.5);
    domeCap(fuel, 0.068, 0.04, 'x', 1, mSteel, -0.56, fDeck + 0.15, sz);
    // Quick-opening bolted closure door on -X end
    flangeX(fuel, 0.078, 0.018, 10, mLight, -0.84, fDeck + 0.15, sz);
    cyl(fuel, 0.058, 0.068, 0.025, 12, mSlate, -0.86, fDeck + 0.15, sz, 0, 0, Math.PI * 0.5);
    // Condensate drain boot under vessel
    cyl(fuel, 0.028, 0.028, 0.07, 10, mSlate, -0.64, fDeck + 0.05, sz);
    // Pressure gauge & relief valve on top
    cyl(fuel, 0.010, 0.010, 0.05, 8, mCopper, -0.70, fDeck + 0.24, sz);
    cyl(fuel, 0.016, 0.016, 0.012, 10, mPale, -0.70, fDeck + 0.27, sz, Math.PI * 0.5, 0, 0);
  }

  // Vertical Performance Gas Heater / Dew-Point Scrubber at (-0.34, y, -1.26)
  cyl(fuel, 0.076, 0.076, 0.36, 14, mLight, -0.34, fDeck + 0.22, -1.26);
  domeCap(fuel, 0.076, 0.045, 'y', 1, mLight, -0.34, fDeck + 0.40, -1.26);
  flangeY(fuel, 0.088, 0.016, 10, mDark, -0.34, fDeck + 0.06, -1.26);
  cyl(fuel, 0.062, 0.072, 0.06, 12, mDark, -0.34, fDeck + 0.03, -1.26);
  // Copper heat-exchanger coil stubs
  pipe(fuel, [[-0.26, fDeck + 0.34, -1.26], [-0.22, fDeck + 0.34, -1.26], [-0.22, fDeck + 0.12, -1.26], [-0.26, fDeck + 0.12, -1.26]], 0.012, mCopper, 0.02, 12, 8);

  // Dual-Train Pressure Regulating & Metering Piping Manifold (Z: -1.10..-0.90)
  // Inlet header connecting separators
  pipe(fuel, [[-0.78, fDeck + 0.22, -1.27], [-0.78, fDeck + 0.26, -1.27], [-0.78, fDeck + 0.26, -1.03], [-0.78, fDeck + 0.22, -1.03]], 0.014, mSteel, 0.02, 12, 8);
  // Outlet header from separators into heater & regulating trains
  pipe(fuel, [[-0.56, fDeck + 0.15, -1.27], [-0.46, fDeck + 0.15, -1.27], [-0.46, fDeck + 0.15, -1.03], [-0.56, fDeck + 0.15, -1.03]], 0.015, mCopper, 0.02, 14, 8);
  pipe(fuel, [[-0.46, fDeck + 0.15, -1.27], [-0.41, fDeck + 0.15, -1.27]], 0.015, mCopper, 0.02, 6, 8);
  // Two parallel pressure-regulating & metering trains
  var trZs = [-1.06, -0.94];
  for (var ti2 = 0; ti2 < 2; ti2++) {
    var tz2 = trZs[ti2];
    pipe(fuel, [[-0.46, fDeck + 0.15, tz2], [-0.24, fDeck + 0.15, tz2]], 0.014, mCopper, 0.02, 8, 8);
    valve(fuel, -0.39, fDeck + 0.15, tz2, 'x', 0.85, mRed);
    valve(fuel, -0.29, fDeck + 0.15, tz2, 'x', 0.85, mBronze);
    flangeX(fuel, 0.026, 0.012, 6, mLight, -0.34, fDeck + 0.15, tz2);
    // Pipe stanchions
    cyl(fuel, 0.008, 0.008, 0.14, 6, mDark, -0.34, fDeck + 0.07, tz2);
  }
  // Outlet manifold pointing +Z toward GT combustor ring
  pipe(fuel, [[-0.24, fDeck + 0.15, -1.06], [-0.24, fDeck + 0.15, -0.88]], 0.016, mCopper, 0.02, 8, 8);
  flangeZ(fuel, 0.030, 0.012, 6, mLight, -0.24, fDeck + 0.15, -0.875);
  // Emergency blowdown / relief vent stack with vermilion flame arrestor
  cyl(fuel, 0.016, 0.016, 0.72, 10, mSteel, -0.24, fDeck + 0.36, -1.34);
  cyl(fuel, 0.028, 0.022, 0.07, 10, mRed, -0.24, fDeck + 0.74, -1.34);
  valve(fuel, -0.24, fDeck + 0.14, -1.34, 'y', 0.8, mRed);
  // Instrumentation cabinet
  box(fuel, 0.10, 0.22, 0.08, mPale, -0.48, fDeck + 0.16, -0.90);
  parts.push({ id: 'fuel', obj: fuel, ex: [-0.22, 0.22, -1.08] });

  return parts;
};
