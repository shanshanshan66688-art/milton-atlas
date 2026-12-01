window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.gt_turb = function (THREE) {
  'use strict';

  var parts = [];
  var PI = Math.PI;
  var TWO_PI = PI * 2;

  // =========================================================================
  // Materials Palette (metallic grays, copper/bronze hot-section, vermilion)
  // Designed for crisp legibility on an off-white / paper background
  // =========================================================================
  var matCaseDark = new THREE.MeshStandardMaterial({
    color: 0x434952,
    metalness: 0.72,
    roughness: 0.44
  });
  var matSteelMid = new THREE.MeshStandardMaterial({
    color: 0x6e7580,
    metalness: 0.80,
    roughness: 0.34
  });
  var matSteelLight = new THREE.MeshStandardMaterial({
    color: 0xa6aeb8,
    metalness: 0.85,
    roughness: 0.25
  });
  var matCutFace = new THREE.MeshStandardMaterial({
    color: 0x8f97a3,
    metalness: 0.76,
    roughness: 0.30,
    side: THREE.DoubleSide
  });
  var matSuperAlloy = new THREE.MeshStandardMaterial({
    color: 0x7e766b,
    metalness: 0.82,
    roughness: 0.30
  });
  var matCopperHot = new THREE.MeshStandardMaterial({
    color: 0xb97445,
    metalness: 0.84,
    roughness: 0.27
  });
  var matCopperDark = new THREE.MeshStandardMaterial({
    color: 0x87502e,
    metalness: 0.78,
    roughness: 0.36
  });
  var matVermilion = new THREE.MeshStandardMaterial({
    color: 0xc83d2b,
    metalness: 0.34,
    roughness: 0.44
  });
  var matDarkSeal = new THREE.MeshStandardMaterial({
    color: 0x30353b,
    metalness: 0.48,
    roughness: 0.62
  });
  var matPipeCopper = new THREE.MeshStandardMaterial({
    color: 0xc48252,
    metalness: 0.86,
    roughness: 0.24
  });
  var matBolt = new THREE.MeshStandardMaterial({
    color: 0x565c66,
    metalness: 0.84,
    roughness: 0.28
  });

  // =========================================================================
  // Custom Filleted Polyline Curve for Cooling Air Piping (ES6 class)
  // =========================================================================
  class PipePath extends THREE.Curve {
    constructor(points, cornerRadius) {
      super();
      this.pts = [];
      for (var i = 0; i < points.length; i++) {
        this.pts.push(new THREE.Vector3(points[i][0], points[i][1], points[i][2]));
      }
      this.r = cornerRadius || 0.08;
      this.segs = [];
      this.totalLen = 0;
      this._build();
    }

    _build() {
      var pts = this.pts;
      var n = pts.length;
      if (n < 2) return;

      var prevEnd = pts[0].clone();
      for (var i = 1; i < n - 1; i++) {
        var p0 = prevEnd;
        var p1 = pts[i];
        var p2 = pts[i + 1];
        var vIn = new THREE.Vector3().subVectors(p1, p0);
        var vOut = new THREE.Vector3().subVectors(p2, p1);
        var lIn = vIn.length();
        var lOut = vOut.length();
        var cut = Math.min(this.r, lIn * 0.42, lOut * 0.42);
        var dIn = vIn.clone().normalize();
        var dOut = vOut.clone().normalize();
        var a = p1.clone().addScaledVector(dIn, -cut);
        var b = p1.clone().addScaledVector(dOut, cut);

        var sLen = p0.distanceTo(a);
        if (sLen > 1e-5) {
          this.segs.push({ type: 'line', a: p0.clone(), b: a.clone(), len: sLen });
          this.totalLen += sLen;
        }
        var cLen = a.distanceTo(p1) * 0.5 + p1.distanceTo(b) * 0.5 + a.distanceTo(b) * 0.45;
        this.segs.push({ type: 'quad', a: a.clone(), c: p1.clone(), b: b.clone(), len: Math.max(cLen, 1e-4) });
        this.totalLen += Math.max(cLen, 1e-4);
        prevEnd = b;
      }

      var lastLen = prevEnd.distanceTo(pts[n - 1]);
      if (lastLen > 1e-5) {
        this.segs.push({ type: 'line', a: prevEnd.clone(), b: pts[n - 1].clone(), len: lastLen });
        this.totalLen += lastLen;
      }
    }

    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      if (this.segs.length === 0) return out.set(0, 0, 0);
      var targetDist = Math.max(0, Math.min(1, t)) * this.totalLen;
      var acc = 0;
      for (var i = 0; i < this.segs.length; i++) {
        var s = this.segs[i];
        if (acc + s.len >= targetDist || i === this.segs.length - 1) {
          var u = s.len > 1e-6 ? Math.max(0, Math.min(1, (targetDist - acc) / s.len)) : 0;
          if (s.type === 'line') {
            return out.lerpVectors(s.a, s.b, u);
          }
          var iu = 1 - u;
          out.set(
            iu * iu * s.a.x + 2 * iu * u * s.c.x + u * u * s.b.x,
            iu * iu * s.a.y + 2 * iu * u * s.c.y + u * u * s.b.y,
            iu * iu * s.a.z + 2 * iu * u * s.c.z + u * u * s.b.z
          );
          return out;
        }
        acc += s.len;
      }
      return out;
    }
  }

  // =========================================================================
  // Core Geometry Helpers (Axis = X, Y = Up)
  // =========================================================================

  // Revolve a profile of [x, r] pairs around the X axis.
  // phiStart = PI/2, phiLength = PI yields the back half (Z <= 0).
  function makeLatheX(xrPairs, segs, phiStart, phiLength) {
    var v2 = [];
    for (var i = 0; i < xrPairs.length; i++) {
      v2.push(new THREE.Vector2(Math.max(0.0005, xrPairs[i][1]), xrPairs[i][0]));
    }
    var geo = new THREE.LatheGeometry(v2, segs || 24, phiStart || 0, phiLength !== undefined ? phiLength : TWO_PI);
    geo.rotateZ(-PI / 2);
    return geo;
  }

  // Create solid Z=0 section cap faces for a half-section revolved part (Z <= 0).
  function addHalfSectionCaps(group, xrLoop, mat) {
    var shapeUp = new THREE.Shape();
    var shapeDn = new THREE.Shape();
    for (var i = 0; i < xrLoop.length; i++) {
      var x = xrLoop[i][0];
      var r = xrLoop[i][1];
      if (i === 0) {
        shapeUp.moveTo(x, r);
        shapeDn.moveTo(x, -r);
      } else {
        shapeUp.lineTo(x, r);
        shapeDn.lineTo(x, -r);
      }
    }
    shapeUp.closePath();
    shapeDn.closePath();

    var mUp = new THREE.Mesh(new THREE.ShapeGeometry(shapeUp), mat);
    var mDn = new THREE.Mesh(new THREE.ShapeGeometry(shapeDn), mat);
    group.add(mUp);
    group.add(mDn);
  }

  // Shared low-poly cylinder oriented along X axis
  function makeCylX(rTop, rBot, len, segs) {
    var g = new THREE.CylinderGeometry(rTop, rBot, len, segs || 12);
    g.rotateZ(-PI / 2);
    return g;
  }

  // Place a ring of hex bolts around the X axis
  function addBoltRingX(group, x, radius, count, boltR, boltLen, mat, phiStart, phiSpan, radialOrient) {
    var start = phiStart !== undefined ? phiStart : 0;
    var span = phiSpan !== undefined ? phiSpan : TWO_PI;
    var full = Math.abs(span - TWO_PI) < 0.01;
    var headGeo = radialOrient
      ? new THREE.CylinderGeometry(boltR * 1.45, boltR * 1.45, boltLen * 0.45, 6)
      : makeCylX(boltR * 1.45, boltR * 1.45, boltLen * 0.45, 6);
    var shankGeo = radialOrient
      ? new THREE.CylinderGeometry(boltR, boltR, boltLen, 6)
      : makeCylX(boltR, boltR, boltLen, 6);
    var denom = full ? count : Math.max(1, count - 1);

    for (var i = 0; i < count; i++) {
      var a = start + (span * i) / denom;
      var y = -radius * Math.sin(a);
      var z = radius * Math.cos(a);
      var bGroup = new THREE.Group();
      bGroup.position.set(x, y, z);
      if (radialOrient) {
        bGroup.rotation.x = a;
        var sh = new THREE.Mesh(shankGeo, mat);
        var hd = new THREE.Mesh(headGeo, mat);
        hd.position.y = boltLen * 0.45;
        bGroup.add(sh);
        bGroup.add(hd);
      } else {
        var shX = new THREE.Mesh(shankGeo, mat);
        var hdX = new THREE.Mesh(headGeo, mat);
        hdX.position.x = boltLen * 0.42;
        bGroup.add(shX);
        bGroup.add(hdX);
      }
      group.add(bGroup);
    }
  }

  // Place a linear row of bolts along X on the Z=0 split flange (at y = +/-yPos)
  function addSplitFlangeBolts(group, xStart, xEnd, count, yPos, zPos, boltR, boltLen, mat) {
    var headGeo = new THREE.CylinderGeometry(boltR * 1.5, boltR * 1.5, boltLen * 0.38, 6);
    var nutGeo = new THREE.CylinderGeometry(boltR * 1.4, boltR * 1.4, boltLen * 0.32, 6);
    var studGeo = new THREE.CylinderGeometry(boltR, boltR, boltLen, 6);
    headGeo.rotateX(PI / 2);
    nutGeo.rotateX(PI / 2);
    studGeo.rotateX(PI / 2);

    for (var i = 0; i < count; i++) {
      var t = count > 1 ? i / (count - 1) : 0.5;
      var x = xStart + (xEnd - xStart) * t;
      var s = new THREE.Mesh(studGeo, mat);
      s.position.set(x, yPos, zPos);
      group.add(s);

      var h = new THREE.Mesh(headGeo, mat);
      h.position.set(x, yPos, zPos + boltLen * 0.44);
      group.add(h);

      var n = new THREE.Mesh(nutGeo, mat);
      n.position.set(x, yPos, zPos - boltLen * 0.44);
      group.add(n);
    }
  }

  // =========================================================================
  // 3D Twisted, Tapered, Cambered Airfoil BufferGeometry Generator
  // Span runs along +Y from 0 to height; chord roughly in XZ plane.
  // 10 profile pts x 4 spanwise stations => ~76 triangles per blade/vane.
  // =========================================================================
  function makeAirfoilGeo(cfg) {
    var h = cfg.h;
    var cRoot = cfg.cRoot;
    var cTip = cfg.cTip;
    var tRoot = cfg.tRoot;
    var tTip = cfg.tTip;
    var angRoot = cfg.angRoot;
    var angTip = cfg.angTip;
    var camberRoot = cfg.camberRoot;
    var camberTip = cfg.camberTip;
    var bowZ = cfg.bowZ || 0;

    // 10-point closed cambered airfoil unit coordinates (u in [-0.5, 0.5], v thickness)
    // Ordered CCW around +Y: LE (+x) -> suction (-z) -> TE (-x) -> pressure (+z)
    var profile = [
      [0.50, 0.00, 0.00],
      [0.34, -0.50, 0.55],
      [0.08, -0.62, 0.95],
      [-0.22, -0.44, 0.80],
      [-0.44, -0.18, 0.35],
      [-0.50, 0.00, 0.00],
      [-0.42, 0.14, 0.35],
      [-0.18, 0.28, 0.80],
      [0.10, 0.36, 0.95],
      [0.35, 0.30, 0.55]
    ];

    var nProf = profile.length;
    var nSpan = 4;
    var positions = [];
    var indices = [];

    for (var s = 0; s < nSpan; s++) {
      var f = s / (nSpan - 1);
      var y = f * h;
      var chord = cRoot + (cTip - cRoot) * f;
      var thick = tRoot + (tTip - tRoot) * f;
      var ang = angRoot + (angTip - angRoot) * f;
      var camb = camberRoot + (camberTip - camberRoot) * f;
      var cosA = Math.cos(ang);
      var sinA = Math.sin(ang);
      var zOff = bowZ * Math.sin(f * PI);

      for (var p = 0; p < nProf; p++) {
        var u = profile[p][0] * chord;
        var v = profile[p][1] * thick - profile[p][2] * camb * chord;
        // Rotate (u, v) in XZ plane
        var px = u * cosA - v * sinA;
        var pz = u * sinA + v * cosA + zOff;
        positions.push(px, y, pz);
      }
    }

    // Side quads
    for (var s2 = 0; s2 < nSpan - 1; s2++) {
      var r0 = s2 * nProf;
      var r1 = (s2 + 1) * nProf;
      for (var p2 = 0; p2 < nProf; p2++) {
        var pn = (p2 + 1) % nProf;
        var a = r0 + p2;
        var b = r0 + pn;
        var c = r1 + p2;
        var d = r1 + pn;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    // Root cap (y = 0, normal -Y)
    var rootCenterIdx = positions.length / 3;
    positions.push(0, 0, 0);
    for (var pr = 0; pr < nProf; pr++) {
      var prn = (pr + 1) % nProf;
      indices.push(rootCenterIdx, prn, pr);
    }

    // Tip cap (y = h, normal +Y)
    var tipBase = (nSpan - 1) * nProf;
    var tipCenterIdx = positions.length / 3;
    positions.push(0, h, 0);
    for (var pt = 0; pt < nProf; pt++) {
      var ptn = (pt + 1) % nProf;
      indices.push(tipCenterIdx, tipBase + pt, tipBase + ptn);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // =========================================================================
  // Stage Geometry Specification Table (exact non-overlapping coordinates)
  // Flow along +X: Stage 1 (inlet, short) -> Stage 4 (exhaust, longest)
  // =========================================================================
  var STAGES = [
    {
      idx: 1,
      vaneX: -1.16, vaneW: 0.24, vaneCount: 22, vaneRHub: 0.62, vaneRTip: 0.86,
      bladeX: -0.84, bladeW: 0.22, bladeCount: 24, bladeRHub: 0.62, bladeRTip: 0.88,
      diskRBase: 0.555, diskHubW: 0.24,
      shroudRIn: 0.895, shroudROut: 0.985,
      vaneOuterR: 0.955, statorInnerR: 0.495,
      vaneExX: -1.89, diskExX: -1.66, bladeExX: -1.14
    },
    {
      idx: 2,
      vaneX: -0.50, vaneW: 0.24, vaneCount: 20, vaneRHub: 0.61, vaneRTip: 0.96,
      bladeX: -0.18, bladeW: 0.22, bladeCount: 22, bladeRHub: 0.61, bladeRTip: 1.00,
      diskRBase: 0.545, diskHubW: 0.24,
      shroudRIn: 1.015, shroudROut: 1.11,
      vaneOuterR: 1.065, statorInnerR: 0.490,
      vaneExX: -0.92, diskExX: -0.68, bladeExX: -0.16
    },
    {
      idx: 3,
      vaneX: 0.16, vaneW: 0.24, vaneCount: 20, vaneRHub: 0.59, vaneRTip: 1.10,
      bladeX: 0.50, bladeW: 0.24, bladeCount: 22, bladeRHub: 0.59, bladeRTip: 1.15,
      diskRBase: 0.525, diskHubW: 0.26,
      shroudRIn: 1.165, shroudROut: 1.26,
      vaneOuterR: 1.21, statorInnerR: 0.485,
      vaneExX: 0.06, diskExX: 0.28, bladeExX: 0.82
    },
    {
      idx: 4,
      vaneX: 0.86, vaneW: 0.26, vaneCount: 18, vaneRHub: 0.57, vaneRTip: 1.24,
      bladeX: 1.22, bladeW: 0.26, bladeCount: 20, bladeRHub: 0.57, bladeRTip: 1.32,
      diskRBase: 0.505, diskHubW: 0.28,
      shroudRIn: 1.335, shroudROut: 1.43,
      vaneOuterR: 1.355, statorInnerR: 0.480,
      vaneExX: 1.04, diskExX: 1.26, bladeExX: 1.82
    }
  ];

  // =========================================================================
  // 1. Nozzle Guide Vane Assembly Builder (vane1 & vane24)
  // =========================================================================
  function buildVaneStage(st) {
    var g = new THREE.Group();
    var isHot = st.idx === 1;
    var isWarm = st.idx === 2;
    var matAirfoil = isHot ? matCopperHot : (isWarm ? matSuperAlloy : matSteelMid);
    var matRing = isHot ? matCopperDark : (isWarm ? matSteelMid : matCaseDark);
    var hw = st.vaneW * 0.5;
    var h = st.vaneRTip - st.vaneRHub;

    // Outer shroud / carrier engagement hook ring
    var outerProf = [
      [-hw, st.vaneRTip],
      [-hw, st.vaneOuterR - 0.015],
      [-hw + 0.025, st.vaneOuterR],
      [-hw + 0.065, st.vaneOuterR],
      [-hw + 0.065, st.vaneOuterR - 0.032],
      [hw - 0.065, st.vaneOuterR - 0.032],
      [hw - 0.065, st.vaneOuterR],
      [hw - 0.025, st.vaneOuterR],
      [hw, st.vaneOuterR - 0.015],
      [hw, st.vaneRTip],
      [-hw, st.vaneRTip]
    ];
    var outerMesh = new THREE.Mesh(makeLatheX(outerProf, 28), matRing);
    g.add(outerMesh);

    // Inner diaphragm & inter-stage honeycomb labyrinth seal carrier
    var innerProf = [
      [-hw, st.vaneRHub],
      [hw, st.vaneRHub],
      [hw, st.vaneRHub - 0.035],
      [hw - 0.035, st.vaneRHub - 0.045],
      [hw - 0.035, st.statorInnerR + 0.02],
      [hw - 0.065, st.statorInnerR + 0.02],
      [hw - 0.065, st.statorInnerR],
      [-hw + 0.065, st.statorInnerR],
      [-hw + 0.065, st.statorInnerR + 0.02],
      [-hw + 0.035, st.statorInnerR + 0.02],
      [-hw + 0.035, st.vaneRHub - 0.045],
      [-hw, st.vaneRHub - 0.035],
      [-hw, st.vaneRHub]
    ];
    var innerMesh = new THREE.Mesh(makeLatheX(innerProf, 28), matRing);
    g.add(innerMesh);

    // Dark abradable inner seal liner ring
    var sealProf = [
      [-hw + 0.065, st.statorInnerR],
      [hw - 0.065, st.statorInnerR],
      [hw - 0.065, st.statorInnerR - 0.012],
      [-hw + 0.065, st.statorInnerR - 0.012],
      [-hw + 0.065, st.statorInnerR]
    ];
    g.add(new THREE.Mesh(makeLatheX(sealProf, 24), matDarkSeal));

    // Airfoil vanes around circumference
    var vaneGeo = makeAirfoilGeo({
      h: h + 0.012,
      cRoot: st.vaneW * 0.86,
      cTip: st.vaneW * (0.82 - st.idx * 0.02),
      tRoot: 0.046 - st.idx * 0.003,
      tTip: 0.034 - st.idx * 0.002,
      angRoot: 0.56 - st.idx * 0.03,
      angTip: 0.74 - st.idx * 0.02,
      camberRoot: 0.16,
      camberTip: 0.13,
      bowZ: isHot ? 0.006 : 0.014
    });

    // Leading-edge film-cooling shower strip for Stage 1 & 2 vanes
    var coolStripGeo = (isHot || isWarm) ? new THREE.BoxGeometry(0.012, h * 0.82, 0.010) : null;
    // Platform fillet bosses
    var filletGeo = new THREE.BoxGeometry(st.vaneW * 0.66, 0.016, 0.048);

    for (var i = 0; i < st.vaneCount; i++) {
      var a = (TWO_PI * i) / st.vaneCount;
      var holder = new THREE.Group();
      holder.rotation.x = a;

      var vane = new THREE.Mesh(vaneGeo, matAirfoil);
      vane.position.y = st.vaneRHub - 0.006;
      holder.add(vane);

      if (coolStripGeo) {
        var cs = new THREE.Mesh(coolStripGeo, matDarkSeal);
        cs.position.set(-st.vaneW * 0.32, st.vaneRHub + h * 0.5, -0.022);
        holder.add(cs);
      }

      var flIn = new THREE.Mesh(filletGeo, matRing);
      flIn.position.y = st.vaneRHub + 0.004;
      holder.add(flIn);

      g.add(holder);
    }

    // Outer cooling air admission chimneys/bosses (Stages 1-3)
    if (st.idx <= 3) {
      var bossCount = isHot ? 11 : 10;
      var bossGeo = new THREE.CylinderGeometry(0.020, 0.024, 0.036, 8);
      var boreGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.038, 8);
      for (var b = 0; b < bossCount; b++) {
        var ba = (TWO_PI * b) / bossCount + 0.14;
        var bg = new THREE.Group();
        bg.rotation.x = ba;
        var bm = new THREE.Mesh(bossGeo, isHot ? matCopperHot : matSteelLight);
        bm.position.y = st.vaneOuterR - 0.012;
        bg.add(bm);
        var br = new THREE.Mesh(boreGeo, matDarkSeal);
        br.position.y = st.vaneOuterR - 0.011;
        bg.add(br);
        g.add(bg);
      }
    }

    // Vermilion anti-rotation locking pins on outer hook rail
    var pinGeo = makeCylX(0.013, 0.013, 0.044, 8);
    for (var k = 0; k < 6; k++) {
      var ka = (TWO_PI * k) / 6 + PI / 6;
      var pin = new THREE.Mesh(pinGeo, isHot ? matVermilion : matBolt);
      pin.position.set(-hw + 0.045, Math.cos(ka) * (st.vaneOuterR - 0.012), Math.sin(ka) * (st.vaneOuterR - 0.012));
      g.add(pin);
    }

    // Inner diaphragm stiffening ribs & bleed holes
    var ribGeo = new THREE.BoxGeometry(0.032, (st.vaneRHub - st.statorInnerR) * 0.72, 0.018);
    for (var r = 0; r < 12; r++) {
      var ra = (TWO_PI * r) / 12;
      var rg = new THREE.Group();
      rg.rotation.x = ra;
      var rb = new THREE.Mesh(ribGeo, matSteelLight);
      rb.position.set(0, (st.vaneRHub + st.statorInnerR) * 0.5, 0);
      rg.add(rb);
      g.add(rg);
    }

    g.position.x = st.vaneX;
    return g;
  }

  // =========================================================================
  // 2. Rotor Blade Ring Builder (blade1, blade2, blade4)
  // Fir-tree roots extend radially inward from bladeRHub to diskRBase so they
  // interlock cleanly BETWEEN the rotor disk rim lugs without clipping.
  // =========================================================================
  function buildBladeStage(st) {
    var g = new THREE.Group();
    var isHot = st.idx === 1;
    var isMid = st.idx === 2;
    var isLast = st.idx === 4;
    var matAirfoil = isHot ? matCopperHot : (isMid ? matSuperAlloy : matSteelLight);
    var matRoot = isHot ? matCopperDark : (isMid ? matSteelMid : matSteelMid);

    var h = st.bladeRTip - st.bladeRHub;
    var rootDepth = st.bladeRHub - st.diskRBase;
    var bw = st.bladeW;

    // Airfoil geometry — opposite stagger to vanes, increasing twist on longer stages
    var bladeGeo = makeAirfoilGeo({
      h: h,
      cRoot: bw * 0.88,
      cTip: bw * (isLast ? 0.64 : (0.78 - st.idx * 0.02)),
      tRoot: 0.044 - st.idx * 0.003,
      tTip: 0.022 - st.idx * 0.002,
      angRoot: -0.46 - st.idx * 0.03,
      angTip: -0.78 - st.idx * 0.08,
      camberRoot: 0.17,
      camberTip: isLast ? 0.07 : 0.11,
      bowZ: isLast ? -0.016 : -0.006
    });

    // Blade root platform
    var pitchArc = (TWO_PI * st.bladeRHub) / st.bladeCount;
    var platGeo = new THREE.BoxGeometry(bw * 0.94, 0.018, pitchArc * 0.88);

    // 3-stepped fir-tree root geometry (stacked tapered lobes)
    var ftLobe1 = new THREE.BoxGeometry(bw * 0.82, rootDepth * 0.34, pitchArc * 0.50);
    var ftLobe2 = new THREE.BoxGeometry(bw * 0.82, rootDepth * 0.32, pitchArc * 0.38);
    var ftLobe3 = new THREE.BoxGeometry(bw * 0.82, rootDepth * 0.32, pitchArc * 0.26);

    // Tip detail: squealer rim for Stage 1, interlocked shroud tip plates for Stages 2-4
    var tipPitchArc = (TWO_PI * st.bladeRTip) / st.bladeCount;
    var tipPlateGeo = isHot
      ? new THREE.BoxGeometry(bw * 0.62, 0.014, 0.024)
      : new THREE.BoxGeometry(bw * 0.66, 0.016, tipPitchArc * 0.92);
    var tipFinGeo = !isHot ? new THREE.BoxGeometry(0.012, 0.020, tipPitchArc * 0.90) : null;

    // Mid-span snubber / damping lashing bosses for Stage 4 (longest blades)
    var snubberGeo = isLast ? new THREE.BoxGeometry(0.056, 0.028, (TWO_PI * (st.bladeRHub + h * 0.58)) / st.bladeCount * 0.86) : null;
    var snubPadGeo = isLast ? new THREE.BoxGeometry(0.024, 0.032, 0.018) : null;

    // Stage 1 trailing-edge cooling slot accent
    var coolEdgeGeo = isHot ? new THREE.BoxGeometry(0.008, h * 0.78, 0.008) : null;

    for (var i = 0; i < st.bladeCount; i++) {
      var a = (TWO_PI * i) / st.bladeCount;
      var holder = new THREE.Group();
      holder.rotation.x = a;

      var airfoil = new THREE.Mesh(bladeGeo, matAirfoil);
      airfoil.position.y = st.bladeRHub;
      holder.add(airfoil);

      // Platform at hub
      var plat = new THREE.Mesh(platGeo, matRoot);
      plat.position.y = st.bladeRHub - 0.005;
      holder.add(plat);

      // Fir-tree root lobes extending down to diskRBase
      var l1 = new THREE.Mesh(ftLobe1, matRoot);
      l1.position.y = st.bladeRHub - rootDepth * 0.22;
      holder.add(l1);

      var l2 = new THREE.Mesh(ftLobe2, matSteelLight);
      l2.position.y = st.bladeRHub - rootDepth * 0.54;
      holder.add(l2);

      var l3 = new THREE.Mesh(ftLobe3, matRoot);
      l3.position.y = st.bladeRHub - rootDepth * 0.84;
      holder.add(l3);

      // Tip shroud / squealer
      var tip = new THREE.Mesh(tipPlateGeo, isHot ? matCopperDark : matSteelMid);
      tip.position.y = st.bladeRTip - 0.005;
      holder.add(tip);

      if (tipFinGeo) {
        var fin1 = new THREE.Mesh(tipFinGeo, matSteelLight);
        fin1.position.set(-bw * 0.16, st.bladeRTip + 0.006, 0);
        holder.add(fin1);
        var fin2 = new THREE.Mesh(tipFinGeo, matSteelLight);
        fin2.position.set(bw * 0.16, st.bladeRTip + 0.006, 0);
        holder.add(fin2);
      }

      if (coolEdgeGeo) {
        var ce = new THREE.Mesh(coolEdgeGeo, matDarkSeal);
        ce.position.set(bw * 0.28, st.bladeRHub + h * 0.5, 0.014);
        holder.add(ce);
      }

      if (snubberGeo) {
        var sn = new THREE.Mesh(snubberGeo, matSteelMid);
        sn.position.y = st.bladeRHub + h * 0.58;
        holder.add(sn);
        var sp = new THREE.Mesh(snubPadGeo, matVermilion);
        sp.position.set(0, st.bladeRHub + h * 0.58, ((TWO_PI * (st.bladeRHub + h * 0.58)) / st.bladeCount) * 0.42);
        holder.add(sp);
      }

      g.add(holder);
    }

    // Blade root locking wire / seal plate ring on upstream face
    var lockRing = new THREE.Mesh(
      makeLatheX([
        [-bw * 0.47, st.diskRBase + 0.015],
        [-bw * 0.42, st.diskRBase + 0.015],
        [-bw * 0.42, st.bladeRHub - 0.014],
        [-bw * 0.47, st.bladeRHub - 0.014],
        [-bw * 0.47, st.diskRBase + 0.015]
      ], 24),
      isHot ? matVermilion : matCaseDark
    );
    g.add(lockRing);

    g.position.x = st.bladeX;
    return g;
  }

  // =========================================================================
  // 3. Turbine Rotor Disk Builder (tdisk x 4)
  // Forged hub-web-rim profile, interlocking rim lugs (half-pitch offset from
  // blades), axial tie-bolts, curvic coupling stubs, and labyrinth seal teeth.
  // =========================================================================
  function buildTurbineDisk(st) {
    var g = new THREE.Group();
    var boreR = 0.16;
    var hubR = 0.28;
    var webR = 0.45;
    var rimR = st.diskRBase;
    var hh = st.diskHubW * 0.5;
    var hw = st.bladeW * 0.46;
    var webHalf = 0.038;

    // Main forged disk cross-section (bore -> thick hub -> tapered web -> rim)
    var diskProf = [
      [-hh, boreR],
      [-hh, hubR - 0.015],
      [-hh + 0.02, hubR],
      [-webHalf, hubR + 0.035],
      [-webHalf, webR],
      [-hw, rimR - 0.035],
      [-hw, rimR],
      [hw, rimR],
      [hw, rimR - 0.035],
      [webHalf, webR],
      [webHalf, hubR + 0.035],
      [hh - 0.02, hubR],
      [hh, hubR - 0.015],
      [hh, boreR],
      [-hh, boreR]
    ];
    g.add(new THREE.Mesh(makeLatheX(diskProf, 28), matSteelLight));

    // Interlocking disk rim lugs (half-pitch offset from blades => zero clipping)
    var lugH = st.bladeRHub - rimR - 0.012;
    var pitchArc = (TWO_PI * (rimR + lugH * 0.5)) / st.bladeCount;
    var lugGeo = new THREE.BoxGeometry(st.bladeW * 0.84, lugH, pitchArc * 0.44);
    for (var i = 0; i < st.bladeCount; i++) {
      var a = (TWO_PI * (i + 0.5)) / st.bladeCount;
      var holder = new THREE.Group();
      holder.rotation.x = a;
      var lug = new THREE.Mesh(lugGeo, matSteelMid);
      lug.position.y = rimR + lugH * 0.5;
      holder.add(lug);
      g.add(holder);
    }

    // Axial tie-bolt ring & cooling pass-through bosses at web radius R = 0.35
    var tieR = 0.355;
    var tieCount = 12;
    var bossGeo = makeCylX(0.028, 0.032, hh * 1.45, 8);
    var studGeo = makeCylX(0.016, 0.016, hh * 2.1, 8);
    var nutGeo = makeCylX(0.026, 0.026, 0.024, 6);
    var matNut = (st.idx === 1 || st.idx === 4) ? matVermilion : matBolt;

    for (var t = 0; t < tieCount; t++) {
      var ta = (TWO_PI * t) / tieCount;
      var ty = Math.cos(ta) * tieR;
      var tz = Math.sin(ta) * tieR;

      var bm = new THREE.Mesh(bossGeo, matSteelMid);
      bm.position.set(0, ty, tz);
      g.add(bm);

      var sm = new THREE.Mesh(studGeo, matBolt);
      sm.position.set(0, ty, tz);
      g.add(sm);

      var n1 = new THREE.Mesh(nutGeo, matNut);
      n1.position.set(-hh * 0.92, ty, tz);
      g.add(n1);

      var n2 = new THREE.Mesh(nutGeo, matNut);
      n2.position.set(hh * 0.92, ty, tz);
      g.add(n2);
    }

    // Inter-stage torque spacer drum with labyrinth seal teeth (R <= 0.455 < statorInnerR 0.48)
    if (st.idx < 4) {
      var nextSt = STAGES[st.idx];
      var gapLen = (nextSt.bladeX - nextSt.diskHubW * 0.5) - (st.bladeX + hh);
      var spStart = hh;
      var spEnd = hh + gapLen * 0.52;
      var spR = 0.425;
      var spProf = [
        [spStart, spR - 0.04],
        [spStart, spR],
        [spStart + 0.035, spR],
        [spStart + 0.042, spR + 0.024],
        [spStart + 0.052, spR + 0.024],
        [spStart + 0.058, spR],
        [spStart + 0.095, spR],
        [spStart + 0.102, spR + 0.024],
        [spStart + 0.112, spR + 0.024],
        [spStart + 0.118, spR],
        [spEnd, spR],
        [spEnd, spR - 0.04],
        [spStart, spR - 0.04]
      ];
      g.add(new THREE.Mesh(makeLatheX(spProf, 24), matSteelMid));
    }
    if (st.idx > 1) {
      var prevSt = STAGES[st.idx - 2];
      var pGapLen = (st.bladeX - hh) - (prevSt.bladeX + prevSt.diskHubW * 0.5);
      var pStart = -hh - pGapLen * 0.48;
      var pEnd = -hh;
      var pR = 0.425;
      var pProf = [
        [pStart, pR - 0.04],
        [pStart, pR],
        [pStart + 0.05, pR],
        [pStart + 0.058, pR + 0.024],
        [pStart + 0.068, pR + 0.024],
        [pStart + 0.075, pR],
        [pEnd, pR],
        [pEnd, pR - 0.04],
        [pStart, pR - 0.04]
      ];
      g.add(new THREE.Mesh(makeLatheX(pProf, 24), matSteelMid));

      // Curvic coupling teeth ring on upstream face
      var toothGeo = new THREE.BoxGeometry(0.024, 0.032, 0.022);
      for (var c = 0; c < 18; c++) {
        var ca = (TWO_PI * c) / 18;
        var cg = new THREE.Group();
        cg.rotation.x = ca;
        var tm = new THREE.Mesh(toothGeo, matSteelLight);
        tm.position.set(pStart + 0.008, pR - 0.02, 0);
        cg.add(tm);
        g.add(cg);
      }
    }

    // Front stub shaft & preswirl balance piston on Disk 1
    if (st.idx === 1) {
      var frontProf = [
        [-0.50, 0.16],
        [-0.50, 0.25],
        [-0.45, 0.27],
        [-0.45, 0.34],
        [-0.38, 0.34],
        [-0.38, 0.28],
        [-hh, 0.28],
        [-hh, 0.16],
        [-0.50, 0.16]
      ];
      g.add(new THREE.Mesh(makeLatheX(frontProf, 24), matCaseDark));
      addBoltRingX(g, -0.415, 0.305, 10, 0.011, 0.04, matBolt, 0, TWO_PI, false);
    }

    // Rear exhaust stub shaft & tail cone flange on Disk 4
    if (st.idx === 4) {
      var rearProf = [
        [hh, 0.16],
        [hh, 0.34],
        [hh + 0.07, 0.34],
        [hh + 0.09, 0.26],
        [hh + 0.24, 0.24],
        [hh + 0.26, 0.20],
        [hh + 0.26, 0.16],
        [hh, 0.16]
      ];
      g.add(new THREE.Mesh(makeLatheX(rearProf, 24), matCaseDark));
      addBoltRingX(g, hh + 0.04, 0.30, 10, 0.011, 0.04, matVermilion, 0, TWO_PI, false);
    }

    g.position.x = st.bladeX;
    return g;
  }

  // =========================================================================
  // 4. Segmented Blade-Tip Shroud Half-Rings Builder (shroud x 8: 4 stages x 2)
  // Upper half (Y >= 0) lifts upward; lower half (Y <= 0) drops downward.
  // =========================================================================
  function buildShroudHalf(st, isUpper) {
    var g = new THREE.Group();
    var isHot = st.idx <= 2;
    var matBody = isHot ? matCopperHot : matSteelMid;
    var matHook = isHot ? matCopperDark : matCaseDark;

    var hw = st.bladeW * 0.54;
    var rIn = st.shroudRIn;
    var rOut = st.shroudROut;
    var rMid = rIn + (rOut - rIn) * 0.56;

    // In our LatheX convention: y = -r * sin(phi), z = r * cos(phi)
    // Upper half (Y >= 0): phi in [PI, 2*PI]
    // Lower half (Y <= 0): phi in [0, PI]
    var phiStart = isUpper ? PI : 0;
    var phiLen = PI;

    // Main C-hook shroud profile
    var prof = [
      [-hw, rIn + 0.016],
      [-hw, rOut - 0.012],
      [-hw + 0.025, rOut],
      [-hw + 0.055, rOut],
      [-hw + 0.055, rMid],
      [hw - 0.055, rMid],
      [hw - 0.055, rOut],
      [hw - 0.025, rOut],
      [hw, rOut - 0.012],
      [hw, rIn + 0.016],
      [-hw, rIn + 0.016]
    ];
    g.add(new THREE.Mesh(makeLatheX(prof, 18, phiStart, phiLen), matBody));

    // Inner abradable honeycomb seal track
    var honeyProf = [
      [-hw + 0.014, rIn],
      [hw - 0.014, rIn],
      [hw - 0.014, rIn + 0.018],
      [-hw + 0.014, rIn + 0.018],
      [-hw + 0.014, rIn]
    ];
    g.add(new THREE.Mesh(makeLatheX(honeyProf, 18, phiStart, phiLen), matDarkSeal));

    // Segment divider ribs & impingement cooling bosses (6 segments per half-ring)
    var segCount = 6;
    var divGeo = new THREE.BoxGeometry(hw * 1.92, rOut - rIn - 0.008, 0.014);
    var impGeo = new THREE.CylinderGeometry(0.016, 0.018, 0.024, 6);
    for (var s = 0; s <= segCount; s++) {
      var a = phiStart + (phiLen * s) / segCount;
      var sg = new THREE.Group();
      sg.rotation.x = a;
      // Rotate local +Y to radial direction: since y = -r*sin(a), z = r*cos(a),
      // rotation.x = a maps (0,0,r) -> (0, -r*sin(a), r*cos(a)).
      var div = new THREE.Mesh(divGeo, matHook);
      div.position.z = (rIn + rOut) * 0.5;
      div.rotation.x = PI / 2;
      sg.add(div);

      if (s < segCount) {
        var am = phiStart + (phiLen * (s + 0.5)) / segCount;
        var ig = new THREE.Group();
        ig.rotation.x = am;
        var imp = new THREE.Mesh(impGeo, isHot ? matVermilion : matSteelLight);
        imp.position.set(0, 0, rMid + 0.014);
        imp.rotation.x = PI / 2;
        ig.add(imp);
        g.add(ig);
      }
      g.add(sg);
    }

    // Horizontal split-line end tabs at Y = 0 (z = +/-r)
    var tabGeo = new THREE.BoxGeometry(hw * 1.85, 0.024, rOut - rIn + 0.016);
    var ySign = isUpper ? 1 : -1;
    var tFront = new THREE.Mesh(tabGeo, matHook);
    tFront.position.set(0, ySign * 0.012, (rIn + rOut) * 0.5);
    g.add(tFront);
    var tBack = new THREE.Mesh(tabGeo, matHook);
    tBack.position.set(0, ySign * 0.012, -(rIn + rOut) * 0.5);
    g.add(tBack);

    g.position.x = st.bladeX;
    return g;
  }

  // =========================================================================
  // 5. Half-Section Turbine Vane Carrier & Outer Casing (tcase x 2)
  // Back half (Z <= 0): phiStart = PI/2, phiLength = PI
  // Solid section faces at Z = 0, split flanges, bolts, stiffening ribs,
  // mounting trunnions, and radial cooling/instrumentation bosses.
  // =========================================================================
  function buildVaneCarrierHalf() {
    var g = new THREE.Group();
    var phiStart = PI / 2;
    var phiLen = PI;

    // Stepped conical inner vane carrier cross-section (clear of all vanes & shrouds)
    var prof = [
      [-1.34, 1.005],
      [-1.34, 1.085],
      [-0.68, 1.165],
      [0.02, 1.295],
      [0.70, 1.415],
      [1.42, 1.525],
      [1.42, 1.445],
      [1.06, 1.445],
      [1.03, 1.375],
      [0.70, 1.375],
      [0.67, 1.280],
      [0.34, 1.280],
      [0.31, 1.230],
      [0.00, 1.230],
      [-0.03, 1.130],
      [-0.35, 1.130],
      [-0.38, 1.085],
      [-0.68, 1.085],
      [-0.71, 1.005],
      [-1.34, 1.005]
    ];
    g.add(new THREE.Mesh(makeLatheX(prof, 24, phiStart, phiLen), matSteelMid));
    addHalfSectionCaps(g, prof, matCutFace);

    // Internal hook-engagement rings at vane & shroud transitions
    var ringXs = [-1.00, -0.66, -0.34, 0.00, 0.33, 0.68, 1.04];
    var ringRs = [1.005, 1.075, 1.125, 1.215, 1.270, 1.365, 1.435];
    for (var i = 0; i < ringXs.length; i++) {
      var rx = ringXs[i];
      var rr = ringRs[i];
      var rProf = [
        [rx - 0.022, rr - 0.028],
        [rx - 0.022, rr + 0.006],
        [rx + 0.022, rr + 0.006],
        [rx + 0.022, rr - 0.028],
        [rx - 0.022, rr - 0.028]
      ];
      g.add(new THREE.Mesh(makeLatheX(rProf, 20, phiStart, phiLen), matCaseDark));
    }

    // External circumferential centering ribs
    var extRibs = [
      [-1.20, 1.095, 1.132],
      [-0.50, 1.185, 1.225],
      [0.20, 1.315, 1.355],
      [0.95, 1.445, 1.488]
    ];
    for (var e = 0; e < extRibs.length; e++) {
      var er = extRibs[e];
      var eProf = [
        [er[0] - 0.032, er[1]],
        [er[0] - 0.024, er[2]],
        [er[0] + 0.024, er[2]],
        [er[0] + 0.032, er[1]],
        [er[0] - 0.032, er[1]]
      ];
      g.add(new THREE.Mesh(makeLatheX(eProf, 20, phiStart, phiLen), matSteelLight));
    }

    // Vertical split-joint flanges at Z = 0 (top & bottom) with bolts
    var flLen = 2.72;
    var flSlope = Math.atan2(1.525 - 1.085, 2.76);
    var flGeo = new THREE.BoxGeometry(flLen, 0.075, 0.095);
    var flTop = new THREE.Mesh(flGeo, matSteelLight);
    flTop.position.set(0.04, 1.335, -0.052);
    flTop.rotation.z = flSlope;
    g.add(flTop);

    var flBot = new THREE.Mesh(flGeo, matSteelLight);
    flBot.position.set(0.04, -1.335, -0.052);
    flBot.rotation.z = -flSlope;
    g.add(flBot);

    // Bolts along carrier split flanges
    for (var b = 0; b < 9; b++) {
      var t = b / 8;
      var bx = -1.24 + 2.56 * t;
      var by = 1.13 + 0.41 * t;
      var boltG = new THREE.CylinderGeometry(0.013, 0.013, 0.125, 6);
      boltG.rotateX(PI / 2);
      var bt = new THREE.Mesh(boltG, matBolt);
      bt.position.set(bx, by, -0.052);
      g.add(bt);
      var bb = new THREE.Mesh(boltG, matBolt);
      bb.position.set(bx, -by, -0.052);
      g.add(bb);
    }

    // Vermilion alignment dowel pins at front & rear carrier keys
    var keyGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.06, 8);
    var keyPos = [
      [-1.18, 0, -1.12],
      [1.18, 0, -1.50]
    ];
    for (var k = 0; k < keyPos.length; k++) {
      var kp = new THREE.Mesh(keyGeo, matVermilion);
      kp.rotation.x = PI / 2;
      kp.position.set(keyPos[k][0], keyPos[k][1], keyPos[k][2]);
      g.add(kp);
    }

    return g;
  }

  function buildOuterCasingHalf() {
    var g = new THREE.Group();
    var phiStart = PI / 2;
    var phiLen = PI;

    // Outer conical pressure casing with heavy inlet & exhaust end flanges
    var prof = [
      [-1.44, 1.145],
      [-1.44, 1.395],
      [-1.36, 1.395],
      [-1.36, 1.245],
      [-0.65, 1.345],
      [0.10, 1.465],
      [0.85, 1.585],
      [1.40, 1.675],
      [1.40, 1.785],
      [1.50, 1.785],
      [1.50, 1.585],
      [0.85, 1.495],
      [0.10, 1.375],
      [-0.65, 1.255],
      [-1.36, 1.145],
      [-1.44, 1.145]
    ];
    g.add(new THREE.Mesh(makeLatheX(prof, 26, phiStart, phiLen), matCaseDark));
    addHalfSectionCaps(g, prof, matCutFace);

    // Inlet & exhaust flange bolt rings (semicircle along Z <= 0)
    addBoltRingX(g, -1.40, 1.325, 13, 0.015, 0.125, matSteelLight, phiStart + 0.08, phiLen - 0.16, false);
    addBoltRingX(g, 1.45, 1.725, 15, 0.017, 0.145, matSteelLight, phiStart + 0.08, phiLen - 0.16, false);

    // 4 Circumferential external stiffening ribs
    var cRibs = [
      [-1.02, 1.29, 1.355],
      [-0.32, 1.395, 1.465],
      [0.42, 1.515, 1.585],
      [1.06, 1.615, 1.685]
    ];
    for (var i = 0; i < cRibs.length; i++) {
      var cr = cRibs[i];
      var crProf = [
        [cr[0] - 0.036, cr[1]],
        [cr[0] - 0.022, cr[2]],
        [cr[0] + 0.022, cr[2]],
        [cr[0] + 0.036, cr[1]],
        [cr[0] - 0.036, cr[1]]
      ];
      g.add(new THREE.Mesh(makeLatheX(crProf, 24, phiStart, phiLen), matSteelMid));
    }

    // 5 Longitudinal external stiffening ribs along back shell
    var ribAngles = [PI * 0.64, PI * 0.82, PI, PI * 1.18, PI * 1.36];
    var slope = Math.atan2(1.675 - 1.245, 2.76);
    var longRibGeo = new THREE.BoxGeometry(2.74, 0.048, 0.058);
    for (var r = 0; r < ribAngles.length; r++) {
      var ra = ribAngles[r];
      var rg = new THREE.Group();
      // Rotate around X so local +Z points along angle ra
      rg.rotation.x = ra;
      var rm = new THREE.Mesh(longRibGeo, matSteelMid);
      rm.position.set(0.02, 0, 1.465);
      rm.rotation.y = -slope;
      rg.add(rm);
      g.add(rg);
    }

    // Heavy horizontal/vertical split-joint flanges at Z = 0 (top & bottom)
    var splitLen = 2.86;
    var splitGeo = new THREE.BoxGeometry(splitLen, 0.095, 0.135);
    var spTop = new THREE.Mesh(splitGeo, matCaseDark);
    spTop.position.set(0.03, 1.495, -0.072);
    spTop.rotation.z = slope;
    g.add(spTop);

    var spBot = new THREE.Mesh(splitGeo, matCaseDark);
    spBot.position.set(0.03, -1.495, -0.072);
    spBot.rotation.z = -slope;
    g.add(spBot);

    // Split flange bolts & gusset webs
    var gussetGeo = new THREE.BoxGeometry(0.028, 0.105, 0.115);
    for (var b = 0; b < 11; b++) {
      var f = b / 10;
      var bx = -1.30 + 2.66 * f;
      var by = 1.295 + 0.415 * f;
      addSplitFlangeBolts(g, bx, bx, 1, by, -0.072, 0.015, 0.165, matBolt);
      addSplitFlangeBolts(g, bx, bx, 1, -by, -0.072, 0.015, 0.165, matBolt);

      if (b % 2 === 1) {
        var gt = new THREE.Mesh(gussetGeo, matSteelMid);
        gt.position.set(bx, by - 0.04, -0.14);
        g.add(gt);
        var gb = new THREE.Mesh(gussetGeo, matSteelMid);
        gb.position.set(bx, -by + 0.04, -0.14);
        g.add(gb);
      }
    }

    // Radial cooling air inlet bosses on upper & lower back casing (aligned with cooling pipes)
    var portSpecs = [
      { x: -1.16, r: 1.275, a: PI * 1.32, mat: matCopperDark },
      { x: -0.50, r: 1.375, a: PI * 1.32, mat: matCopperDark },
      { x: 0.16, r: 1.485, a: PI * 1.32, mat: matSteelMid },
      { x: -1.16, r: 1.275, a: PI * 0.68, mat: matCopperDark },
      { x: -0.50, r: 1.375, a: PI * 0.68, mat: matCopperDark }
    ];
    var pNeckGeo = new THREE.CylinderGeometry(0.048, 0.056, 0.11, 10);
    var pFlangeGeo = new THREE.CylinderGeometry(0.076, 0.076, 0.026, 12);
    for (var p = 0; p < portSpecs.length; p++) {
      var ps = portSpecs[p];
      var pg = new THREE.Group();
      pg.position.x = ps.x;
      pg.rotation.x = ps.a;
      var nk = new THREE.Mesh(pNeckGeo, ps.mat);
      nk.rotation.x = PI / 2;
      nk.position.z = ps.r + 0.04;
      pg.add(nk);
      var pf = new THREE.Mesh(pFlangeGeo, matSteelLight);
      pf.rotation.x = PI / 2;
      pf.position.z = ps.r + 0.095;
      pg.add(pf);
      g.add(pg);
    }

    // Vermilion thermocouple / pressure sensor probe bosses along back centerline
    var probeXs = [-1.14, -0.48, 0.18, 0.86];
    var probeRs = [1.28, 1.38, 1.49, 1.595];
    var pStemGeo = new THREE.CylinderGeometry(0.018, 0.024, 0.095, 8);
    var pCapGeo = new THREE.CylinderGeometry(0.026, 0.022, 0.036, 8);
    for (var q = 0; q < probeXs.length; q++) {
      var qg = new THREE.Group();
      qg.position.set(probeXs[q], 0, -(probeRs[q] + 0.04));
      var stM = new THREE.Mesh(pStemGeo, matSteelLight);
      stM.rotation.x = PI / 2;
      qg.add(stM);
      var cpM = new THREE.Mesh(pCapGeo, matVermilion);
      cpM.rotation.x = PI / 2;
      cpM.position.z = -0.058;
      qg.add(cpM);
      g.add(qg);
    }

    // Heavy bottom-back mounting trunnion foot pads
    var footXs = [-0.88, 0.92];
    var footRs = [1.31, 1.60];
    for (var ft = 0; ft < footXs.length; ft++) {
      var fg = new THREE.Group();
      fg.position.set(footXs[ft], -footRs[ft] * 0.56, -footRs[ft] * 0.85);
      var arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.26), matCaseDark);
      fg.add(arm);
      var pad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.048, 0.30), matSteelMid);
      pad.position.y = -0.11;
      fg.add(pad);
      var trun = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.14, 10), matSteelLight);
      trun.rotation.x = PI / 2;
      trun.position.z = -0.15;
      fg.add(trun);
      g.add(fg);
    }

    return g;
  }

  // =========================================================================
  // 6. Cooling Air Piping Assemblies (cooling x 2: upper & lower manifolds)
  // Built with PipePath extends THREE.Curve + TubeGeometry, flanges, bellows,
  // control valves with vermilion actuators, and mounting clamps.
  // =========================================================================
  function addPipeFlange(group, pos, axis, rOut, mat) {
    var fGeo = new THREE.CylinderGeometry(rOut, rOut, 0.024, 10);
    var m = new THREE.Mesh(fGeo, mat || matSteelLight);
    m.position.set(pos[0], pos[1], pos[2]);
    if (axis === 'x') m.rotation.z = PI / 2;
    else if (axis === 'z') m.rotation.x = PI / 2;
    group.add(m);
  }

  function addExpansionBellows(group, pos, axis, pipeR, count, mat) {
    var bg = new THREE.Group();
    bg.position.set(pos[0], pos[1], pos[2]);
    if (axis === 'x') bg.rotation.z = PI / 2;
    else if (axis === 'z') bg.rotation.x = PI / 2;
    var ringGeo = new THREE.TorusGeometry(pipeR * 1.18, pipeR * 0.24, 6, 12);
    ringGeo.rotateX(PI / 2);
    var step = pipeR * 0.54;
    var start = -((count - 1) * step) * 0.5;
    for (var i = 0; i < count; i++) {
      var r = new THREE.Mesh(ringGeo, mat || matSteelLight);
      r.position.y = start + i * step;
      bg.add(r);
    }
    group.add(bg);
  }

  function addControlValve(group, pos, rotZ, scale) {
    var vg = new THREE.Group();
    vg.position.set(pos[0], pos[1], pos[2]);
    if (rotZ) vg.rotation.z = rotZ;
    var s = scale || 1.0;

    var body = new THREE.Mesh(new THREE.SphereGeometry(0.056 * s, 10, 8), matCopperDark);
    vg.add(body);

    var bonnet = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * s, 0.042 * s, 0.08 * s, 8), matSteelMid);
    bonnet.position.y = 0.068 * s;
    vg.add(bonnet);

    var act = new THREE.Mesh(new THREE.CylinderGeometry(0.048 * s, 0.044 * s, 0.042 * s, 10), matVermilion);
    act.position.y = 0.125 * s;
    vg.add(act);

    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * s, 0.012 * s, 0.045 * s, 6), matSteelLight);
    stem.position.y = 0.16 * s;
    vg.add(stem);

    group.add(vg);
  }

  function addPipeTube(group, pts, radius, segs, mat, cornerR) {
    var curve = new PipePath(pts, cornerR || 0.09);
    var geo = new THREE.TubeGeometry(curve, segs || 22, radius, 8, false);
    group.add(new THREE.Mesh(geo, mat));
  }

  function buildUpperCoolingManifold() {
    var g = new THREE.Group();

    // Main HP/IP cooling supply header hugging the upper-back casing exterior
    // At angle PI*1.32: y = +r*sin(0.32*PI) ≈ 0.844*r, z = -r*cos(0.32*PI) ≈ -0.536*r
    var headerPts = [
      [-1.48, 1.32, -0.78],
      [-1.16, 1.34, -0.86],
      [-0.50, 1.44, -0.92],
      [0.16, 1.54, -0.98],
      [0.62, 1.62, -1.02]
    ];
    addPipeTube(g, headerPts, 0.044, 24, matPipeCopper, 0.12);

    // Inlet supply flange & elbow at upstream end
    addPipeFlange(g, [-1.48, 1.32, -0.78], 'x', 0.082, matSteelLight);
    addPipeFlange(g, [0.62, 1.62, -1.02], 'x', 0.068, matCaseDark);

    // Branch 1 -> Stage 1 Vane cooling boss (x = -1.16, r_flange = 1.37)
    // Boss flange center at angle PI*1.32: y = 1.156, z = -0.734
    addPipeTube(g, [
      [-1.16, 1.34, -0.86],
      [-1.16, 1.25, -0.80],
      [-1.16, 1.16, -0.74]
    ], 0.032, 12, matCopperHot, 0.05);
    addPipeFlange(g, [-1.16, 1.165, -0.742], 'y', 0.064, matSteelLight);
    addExpansionBellows(g, [-1.16, 1.245, -0.798], 'y', 0.032, 4, matSteelLight);
    addControlValve(g, [-1.16, 1.34, -0.86], 0.25, 0.92);

    // Branch 2 -> Stage 2 Vane cooling boss (x = -0.50, r_flange = 1.47)
    // Boss flange center: y = 1.241, z = -0.788
    addPipeTube(g, [
      [-0.50, 1.44, -0.92],
      [-0.50, 1.34, -0.86],
      [-0.50, 1.245, -0.795]
    ], 0.030, 12, matCopperHot, 0.05);
    addPipeFlange(g, [-0.50, 1.25, -0.798], 'y', 0.062, matSteelLight);
    addExpansionBellows(g, [-0.50, 1.335, -0.855], 'y', 0.030, 4, matSteelLight);
    addControlValve(g, [-0.50, 1.44, -0.92], 0.20, 0.86);

    // Branch 3 -> Stage 3 Vane & shroud cooling boss (x = 0.16, r_flange = 1.58)
    // Boss flange center: y = 1.334, z = -0.847
    addPipeTube(g, [
      [0.16, 1.54, -0.98],
      [0.16, 1.44, -0.92],
      [0.16, 1.34, -0.852]
    ], 0.028, 12, matSteelLight, 0.05);
    addPipeFlange(g, [0.16, 1.345, -0.855], 'y', 0.060, matSteelLight);
    addExpansionBellows(g, [0.16, 1.435, -0.915], 'y', 0.028, 4, matSteelMid);

    // Secondary shroud-impingement crossover line arching over back-upper casing
    var crossPts = [
      [-0.84, 1.39, -0.89],
      [-0.84, 1.48, -0.56],
      [-0.18, 1.58, -0.58],
      [0.50, 1.66, -0.62],
      [0.50, 1.58, -0.98]
    ];
    addPipeTube(g, crossPts, 0.022, 22, matSteelLight, 0.10);

    // Pipe clamps & expansion bellows on main header
    addExpansionBellows(g, [-0.82, 1.39, -0.89], 'x', 0.044, 5, matSteelLight);
    addExpansionBellows(g, [-0.16, 1.49, -0.95], 'x', 0.044, 5, matSteelLight);

    var clampXs = [-1.32, -0.68, -0.02, 0.42];
    var clampYs = [1.33, 1.41, 1.51, 1.58];
    var clampZs = [-0.82, -0.90, -0.96, -1.00];
    var clampGeo = new THREE.TorusGeometry(0.052, 0.011, 6, 12);
    clampGeo.rotateY(PI / 2);
    for (var c = 0; c < clampXs.length; c++) {
      var cl = new THREE.Mesh(clampGeo, matCaseDark);
      cl.position.set(clampXs[c], clampYs[c], clampZs[c]);
      g.add(cl);
    }

    return g;
  }

  function buildLowerCoolingManifold() {
    var g = new THREE.Group();

    // Lower cooling air manifold along bottom-back casing exterior
    // At angle PI*0.68: y = -0.844*r, z = -0.536*r
    var mainPts = [
      [-1.46, -1.32, -0.78],
      [-1.16, -1.34, -0.86],
      [-0.50, -1.44, -0.92],
      [0.24, -1.54, -0.98]
    ];
    addPipeTube(g, mainPts, 0.040, 20, matPipeCopper, 0.11);
    addPipeFlange(g, [-1.46, -1.32, -0.78], 'x', 0.076, matSteelLight);
    addPipeFlange(g, [0.24, -1.54, -0.98], 'x', 0.064, matCaseDark);

    // Lower Branch 1 -> Stage 1 lower boss (y = -1.156, z = -0.734)
    addPipeTube(g, [
      [-1.16, -1.34, -0.86],
      [-1.16, -1.25, -0.80],
      [-1.16, -1.16, -0.74]
    ], 0.030, 10, matCopperHot, 0.05);
    addPipeFlange(g, [-1.16, -1.165, -0.742], 'y', 0.062, matSteelLight);
    addExpansionBellows(g, [-1.16, -1.245, -0.798], 'y', 0.030, 4, matSteelLight);

    // Lower Branch 2 -> Stage 2 lower boss (y = -1.241, z = -0.788)
    addPipeTube(g, [
      [-0.50, -1.44, -0.92],
      [-0.50, -1.34, -0.86],
      [-0.50, -1.245, -0.795]
    ], 0.028, 10, matCopperHot, 0.05);
    addPipeFlange(g, [-0.50, -1.25, -0.798], 'y', 0.060, matSteelLight);
    addExpansionBellows(g, [-0.50, -1.335, -0.855], 'y', 0.028, 4, matSteelLight);

    // Rotor-disk internal cooling feed line swooping to front preswirl ring
    var rotorFeedPts = [
      [-1.46, -1.32, -0.78],
      [-1.52, -1.18, -0.58],
      [-1.54, -0.76, -0.34],
      [-1.48, -0.44, -0.18]
    ];
    addPipeTube(g, rotorFeedPts, 0.028, 18, matCopperHot, 0.12);
    addPipeFlange(g, [-1.48, -0.44, -0.18], 'x', 0.056, matSteelLight);
    addControlValve(g, [-1.52, -1.18, -0.58], PI, 0.85);

    // Small preswirl distribution arc near front rotor hub (X = -1.46, R = 0.44, back-lower arc)
    var preswirlPts = [
      [-1.46, -0.44, -0.18],
      [-1.46, -0.36, -0.28],
      [-1.46, -0.18, -0.40],
      [-1.46, 0.08, -0.43]
    ];
    addPipeTube(g, preswirlPts, 0.022, 14, matCopperDark, 0.08);

    // Expansion bellows & support clamps on lower header
    addExpansionBellows(g, [-0.82, -1.39, -0.89], 'x', 0.040, 5, matSteelLight);

    var lClampGeo = new THREE.TorusGeometry(0.048, 0.010, 6, 12);
    lClampGeo.rotateY(PI / 2);
    var lPos = [
      [-1.30, -1.33, -0.82],
      [-0.68, -1.41, -0.90],
      [-0.08, -1.49, -0.95]
    ];
    for (var j = 0; j < lPos.length; j++) {
      var lc = new THREE.Mesh(lClampGeo, matCaseDark);
      lc.position.set(lPos[j][0], lPos[j][1], lPos[j][2]);
      g.add(lc);
    }

    return g;
  }

  // =========================================================================
  // Assemble All 9 Required Component IDs with Balanced Explosion Vectors
  // Assembled envelope: ~2.96 (X) x 3.56 (Y) x 3.56 (Z) <= 4x4x4
  // Exploded envelope:  ~6.34 (X) x 5.46 (Y) x 4.72 (Z) <= 7x7x7
  // =========================================================================

  // 1. vane1 (Stage 1 Nozzle Guide Vanes)
  parts.push({
    id: 'vane1',
    obj: buildVaneStage(STAGES[0]),
    ex: [STAGES[0].vaneExX, 0, 0]
  });

  // 2. vane24 (Stages 2, 3, 4 Nozzle Guide Vanes)
  for (var vi = 1; vi < 4; vi++) {
    parts.push({
      id: 'vane24',
      obj: buildVaneStage(STAGES[vi]),
      ex: [STAGES[vi].vaneExX, 0, 0]
    });
  }

  // 3. blade1 (Stage 1 Rotor Blades)
  parts.push({
    id: 'blade1',
    obj: buildBladeStage(STAGES[0]),
    ex: [STAGES[0].bladeExX, 0, 0]
  });

  // 4. blade2 (Stage 2 & Stage 3 Rotor Blades)
  parts.push({
    id: 'blade2',
    obj: buildBladeStage(STAGES[1]),
    ex: [STAGES[1].bladeExX, 0, 0]
  });
  parts.push({
    id: 'blade2',
    obj: buildBladeStage(STAGES[2]),
    ex: [STAGES[2].bladeExX, 0, 0]
  });

  // 5. blade4 (Stage 4 / Last-Stage Rotor Blades, longest)
  parts.push({
    id: 'blade4',
    obj: buildBladeStage(STAGES[3]),
    ex: [STAGES[3].bladeExX, 0, 0]
  });

  // 6. tdisk (4 Turbine Rotor Disks)
  for (var di = 0; di < 4; di++) {
    parts.push({
      id: 'tdisk',
      obj: buildTurbineDisk(STAGES[di]),
      ex: [STAGES[di].diskExX, 0, 0]
    });
  }

  // 7. shroud (4 Stages x Upper & Lower Segmented Half-Rings)
  for (var si = 0; si < 4; si++) {
    var st = STAGES[si];
    parts.push({
      id: 'shroud',
      obj: buildShroudHalf(st, true),
      ex: [st.bladeExX, 0.56, 0.14]
    });
    parts.push({
      id: 'shroud',
      obj: buildShroudHalf(st, false),
      ex: [st.bladeExX, -0.56, 0.14]
    });
  }

  // 8. tcase (Half-Section Vane Carrier + Half-Section Outer Turbine Casing)
  parts.push({
    id: 'tcase',
    obj: buildVaneCarrierHalf(),
    ex: [0, 0, -0.75]
  });
  parts.push({
    id: 'tcase',
    obj: buildOuterCasingHalf(),
    ex: [0, 0, -1.50]
  });

  // 9. cooling (Upper & Lower External Cooling Air Manifolds & Rotor Feed)
  parts.push({
    id: 'cooling',
    obj: buildUpperCoolingManifold(),
    ex: [0, 0.92, -0.52]
  });
  parts.push({
    id: 'cooling',
    obj: buildLowerCoolingManifold(),
    ex: [0, -0.92, -0.52]
  });

  return parts;
};
