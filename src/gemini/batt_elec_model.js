window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.batt_elec = function (THREE) {
  var parts = [];
  var seed = 20261130;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function rRange(a, b) {
    return a + (b - a) * rand();
  }

  class CntCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.pts = pts;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var pts = this.pts;
      var n = pts.length - 1;
      var f = Math.max(0, Math.min(1, t)) * n;
      var i = Math.min(n - 1, Math.floor(f));
      var u = f - i;
      var p0 = pts[Math.max(0, i - 1)];
      var p1 = pts[i];
      var p2 = pts[Math.min(n, i + 1)];
      var p3 = pts[Math.min(n, i + 2)];
      var u2 = u * u;
      var u3 = u2 * u;
      var s = 0.28;
      var h00 = 2 * u3 - 3 * u2 + 1;
      var h10 = u3 - 2 * u2 + u;
      var h01 = -2 * u3 + 3 * u2;
      var h11 = u3 - u2;
      out.set(
        h00 * p1.x + h10 * s * (p2.x - p0.x) + h01 * p2.x + h11 * s * (p3.x - p1.x),
        h00 * p1.y + h10 * s * (p2.y - p0.y) + h01 * p2.y + h11 * s * (p3.y - p1.y),
        h00 * p1.z + h10 * s * (p2.z - p0.z) + h01 * p2.z + h11 * s * (p3.z - p1.z)
      );
      return out;
    }
  }

  function mergeGeos(geos) {
    var total = 0;
    var normList = [];
    for (var i = 0; i < geos.length; i++) {
      var g = geos[i];
      if (!g || !g.attributes || !g.attributes.position) continue;
      if (g.index !== null) {
        var ng = g.toNonIndexed();
        g.dispose();
        g = ng;
      }
      if (!g.attributes.normal) g.computeVertexNormals();
      total += g.attributes.position.array.length;
      normList.push(g);
    }
    var posArr = new Float32Array(total);
    var nrmArr = new Float32Array(total);
    var offset = 0;
    for (var j = 0; j < normList.length; j++) {
      var item = normList[j];
      var pa = item.attributes.position.array;
      var na = item.attributes.normal.array;
      posArr.set(pa, offset);
      nrmArr.set(na, offset);
      offset += pa.length;
      item.dispose();
    }
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nrmArr, 3));
    out.computeBoundingBox();
    out.computeBoundingSphere();
    return out;
  }

  function addMerged(group, geos, mat, castShadow, receiveShadow) {
    if (!geos.length) return null;
    var mesh = new THREE.Mesh(mergeGeos(geos), mat);
    mesh.castShadow = castShadow !== false;
    mesh.receiveShadow = receiveShadow !== false;
    group.add(mesh);
    return mesh;
  }

  function makeChamferSquareShape(halfW, halfD, ch, oriCh) {
    var s = new THREE.Shape();
    var c1 = oriCh || ch;
    s.moveTo(-halfW + ch, -halfD);
    s.lineTo(halfW - ch, -halfD);
    s.lineTo(halfW, -halfD + ch);
    s.lineTo(halfW, halfD - c1);
    s.lineTo(halfW - c1, halfD);
    s.lineTo(-halfW + ch, halfD);
    s.lineTo(-halfW, halfD - ch);
    s.lineTo(-halfW, -halfD + ch);
    s.closePath();
    return s;
  }

  function makeCircleHole(cx, cy, r, segs) {
    var p = new THREE.Path();
    for (var i = 0; i <= segs; i++) {
      var a = -(i / segs) * Math.PI * 2;
      var x = cx + Math.cos(a) * r;
      var y = cy + Math.sin(a) * r;
      if (i === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
    }
    return p;
  }

  function makeEllipseHole(cx, cy, rx, ry, segs) {
    var p = new THREE.Path();
    for (var i = 0; i <= segs; i++) {
      var a = -(i / segs) * Math.PI * 2;
      var x = cx + Math.cos(a) * rx;
      var y = cy + Math.sin(a) * ry;
      if (i === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
    }
    return p;
  }

  function makeSlotHole(cx, cy, halfL, r, segs) {
    var p = new THREE.Path();
    var half = Math.max(4, Math.floor(segs / 2));
    var idx = 0;
    for (var i = 0; i <= half; i++) {
      var a = Math.PI * 0.5 - (i / half) * Math.PI;
      var x = cx + halfL + Math.cos(a) * r;
      var y = cy + Math.sin(a) * r;
      if (idx === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
      idx++;
    }
    for (var j = 0; j <= half; j++) {
      var a2 = -Math.PI * 0.5 - (j / half) * Math.PI;
      var x2 = cx - halfL + Math.cos(a2) * r;
      var y2 = cy + Math.sin(a2) * r;
      p.lineTo(x2, y2);
    }
    p.closePath();
    return p;
  }

  function extrudeHorizontal(shape, yMin, depth, bt, bs, bevelSegs) {
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bt > 0 && bs > 0,
      bevelThickness: bt,
      bevelSize: bs,
      bevelSegments: bevelSegs || 2,
      curveSegments: 10
    });
    g.rotateX(-Math.PI * 2 / 4);
    g.translate(0, yMin + bt, 0);
    return g;
  }

  function ptSegDist(px, py, pz, ax, ay, az, bx, by, bz) {
    var abx = bx - ax, aby = by - ay, abz = bz - az;
    var apx = px - ax, apy = py - ay, apz = pz - az;
    var len2 = abx * abx + aby * aby + abz * abz;
    var t = len2 > 1e-8 ? Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / len2)) : 0;
    var dx = px - (ax + abx * t);
    var dy = py - (ay + aby * t);
    var dz = pz - (az + abz * t);
    return {
      dist: Math.sqrt(dx * dx + dy * dy + dz * dz),
      dx: dx,
      dy: dy,
      dz: dz
    };
  }

  var UP = new THREE.Vector3(0, 1, 0);
  var tmpM = new THREE.Matrix4();
  var tmpQ = new THREE.Quaternion();
  var tmpV = new THREE.Vector3();
  var tmpS = new THREE.Vector3();
  var tmpE = new THREE.Euler();

  var HALF_W = 1.32;
  var HALF_D = 1.32;

  var pores = [];
  for (var pr = 0; pr < 7; pr++) {
    var pz = -0.96 + pr * 0.32;
    var stagger = (pr % 2 === 0) ? -0.06 : 0.06;
    for (var pc = 0; pc < 7; pc++) {
      var px = -0.96 + pc * 0.32 + stagger;
      pores.push({ x: px, z: pz, rx: 0.082, rz: 0.052 });
    }
  }

  function buildFoil(isAl, yBot, yTop) {
    var grp = new THREE.Group();
    var sign = isAl ? 1 : -1;
    var bodyH = 0.082;
    var bt = 0.008;
    var bs = 0.010;
    var bodyYMin = yBot + 0.010;
    var bodyYMax = bodyYMin + bodyH + 2 * bt;
    var hw = HALF_W - bs;
    var hd = HALF_D - bs;
    var ch = 0.10;
    var oriCh = 0.18;
    var tabOuter = 1.66 - bs;
    var tabW0 = 0.44;
    var tabW1 = 0.35;

    var shape = new THREE.Shape();
    if (isAl) {
      shape.moveTo(-hw + ch, -hd);
      shape.lineTo(hw - ch, -hd);
      shape.lineTo(hw, -hd + ch);
      shape.lineTo(hw, -tabW0);
      shape.lineTo(tabOuter, -tabW1);
      shape.lineTo(tabOuter, tabW1);
      shape.lineTo(hw, tabW0);
      shape.lineTo(hw, hd - oriCh);
      shape.lineTo(hw - oriCh, hd);
      shape.lineTo(-hw + ch, hd);
      shape.lineTo(-hw, hd - ch);
      shape.lineTo(-hw, -hd + ch);
      shape.closePath();
    } else {
      shape.moveTo(-hw + ch, -hd);
      shape.lineTo(hw - ch, -hd);
      shape.lineTo(hw, -hd + ch);
      shape.lineTo(hw, hd - oriCh);
      shape.lineTo(hw - oriCh, hd);
      shape.lineTo(-hw + ch, hd);
      shape.lineTo(-hw, hd - ch);
      shape.lineTo(-hw, tabW0);
      shape.lineTo(-tabOuter, tabW1);
      shape.lineTo(-tabOuter, -tabW1);
      shape.lineTo(-hw, -tabW0);
      shape.lineTo(-hw, -hd + ch);
      shape.closePath();
    }

    var holeX = sign * 1.49;
    shape.holes.push(makeCircleHole(holeX, 0.21, 0.062, 16));
    shape.holes.push(makeCircleHole(holeX, -0.21, 0.062, 16));
    shape.holes.push(makeSlotHole(holeX, 0, 0.055, 0.034, 12));

    var mainGeos = [extrudeHorizontal(shape, bodyYMin, bodyH, bt, bs, 2)];

    var outerY = isAl ? bodyYMax : yBot;
    var outerH = 0.011;
    var outerCy = isAl ? (bodyYMax + outerH * 0.5) : (bodyYMin - outerH * 0.5);

    var frameInset = 1.24;
    var frameBarW = 0.036;
    var f1 = new THREE.BoxGeometry(frameInset * 2 - 0.16, outerH, frameBarW);
    f1.translate(0, outerCy, frameInset);
    mainGeos.push(f1);
    var f2 = new THREE.BoxGeometry(frameInset * 2 - 0.16, outerH, frameBarW);
    f2.translate(0, outerCy, -frameInset);
    mainGeos.push(f2);
    var f3 = new THREE.BoxGeometry(frameBarW, outerH, frameInset * 2 - 0.16);
    f3.translate(-sign * frameInset, outerCy, 0);
    mainGeos.push(f3);

    var ribCount = 11;
    for (var r = 0; r < ribCount; r++) {
      var rz = -1.05 + r * (2.10 / (ribCount - 1));
      var rib = new THREE.BoxGeometry(2.28, outerH * 0.72, 0.018);
      rib.translate(0, isAl ? (bodyYMax + outerH * 0.36) : (bodyYMin - outerH * 0.36), rz);
      mainGeos.push(rib);
    }

    var tabRib1 = new THREE.BoxGeometry(0.24, outerH * 0.8, 0.022);
    tabRib1.translate(sign * 1.46, isAl ? (bodyYMax + outerH * 0.4) : (bodyYMin - outerH * 0.4), 0.32);
    mainGeos.push(tabRib1);
    var tabRib2 = new THREE.BoxGeometry(0.24, outerH * 0.8, 0.022);
    tabRib2.translate(sign * 1.46, isAl ? (bodyYMax + outerH * 0.4) : (bodyYMin - outerH * 0.4), -0.32);
    mainGeos.push(tabRib2);

    var detailGeos = [];
    var treatH = 0.009;
    var treatCy = isAl ? (bodyYMin - treatH * 0.5) : (bodyYMax + treatH * 0.5);
    var treatRibN = 9;
    for (var ti = 0; ti < treatRibN; ti++) {
      var tp = -1.04 + ti * (2.08 / (treatRibN - 1));
      var gX = new THREE.BoxGeometry(2.26, treatH, 0.016);
      gX.translate(0, treatCy, tp);
      detailGeos.push(gX);
      var gZ = new THREE.BoxGeometry(0.016, treatH, 2.26);
      gZ.translate(tp, treatCy, 0);
      detailGeos.push(gZ);
    }

    if (!isAl) {
      for (var nx = -1.0; nx <= 1.01; nx += 0.25) {
        for (var nz = -1.0; nz <= 1.01; nz += 0.25) {
          var nod = new THREE.CylinderGeometry(0.012, 0.018, treatH, 6);
          nod.translate(nx + 0.08 * Math.sin(nz * 5), treatCy, nz + 0.08 * Math.cos(nx * 5));
          detailGeos.push(nod);
        }
      }
    } else {
      for (var px = -0.96; px <= 0.97; px += 0.32) {
        for (var pz2 = -0.96; pz2 <= 0.97; pz2 += 0.32) {
          var pad = new THREE.CylinderGeometry(0.022, 0.028, treatH, 6);
          pad.translate(px, treatCy, pz2);
          detailGeos.push(pad);
        }
      }
    }

    for (var ci = 0; ci < 2; ci++) {
      var collarZ = ci === 0 ? 0.21 : -0.21;
      var collar = new THREE.CylinderGeometry(0.086, 0.092, outerH * 0.85, 16, 1, true);
      collar.translate(holeX, isAl ? (bodyYMax + outerH * 0.42) : (bodyYMin - outerH * 0.42), collarZ);
      detailGeos.push(collar);
    }

    var matMain = new THREE.MeshStandardMaterial(isAl
      ? { color: 0xc8d3de, metalness: 0.86, roughness: 0.24 }
      : { color: 0xc96e40, metalness: 0.88, roughness: 0.24 }
    );
    var matDetail = new THREE.MeshStandardMaterial(isAl
      ? { color: 0x9aa7b5, metalness: 0.72, roughness: 0.40 }
      : { color: 0xa4512b, metalness: 0.76, roughness: 0.38 }
    );
    addMerged(grp, mainGeos, matMain);
    addMerged(grp, detailGeos, matDetail);
    return grp;
  }

  var alfoilGrp = buildFoil(true, 0.612, 0.732);
  var cufoilGrp = buildFoil(false, -0.665, -0.545);

  function makeSecondarySphereProto(variantSeed) {
    var g = new THREE.IcosahedronGeometry(1, 2);
    if (g.index !== null) {
      var ng = g.toNonIndexed();
      g.dispose();
      g = ng;
    }
    var pos = g.attributes.position;
    var grains = [];
    for (var k = 0; k < 12; k++) {
      var a = variantSeed * 1.9 + k * 2.39996;
      var z = 1 - 2 * ((k + 0.5) / 12);
      var rxy = Math.sqrt(Math.max(0, 1 - z * z));
      grains.push([rxy * Math.cos(a), z, rxy * Math.sin(a)]);
    }
    var radii = new Float32Array(pos.count);
    var maxR = 0;
    for (var i = 0; i < pos.count; i++) {
      var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      var len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      var nx = vx / len, ny = vy / len, nz = vz / len;
      var b1 = -2, b2 = -2;
      for (var j = 0; j < grains.length; j++) {
        var d = nx * grains[j][0] + ny * grains[j][1] + nz * grains[j][2];
        if (d > b1) {
          b2 = b1;
          b1 = d;
        } else if (d > b2) {
          b2 = d;
        }
      }
      var border = Math.min(1, (b1 - b2) * 5.2);
      var rVal = 0.87 + 0.105 * border + 0.025 * Math.sin(nx * 10 + variantSeed) * Math.cos(ny * 9 - nz * 8);
      radii[i] = rVal;
      if (rVal > maxR) maxR = rVal;
    }
    for (var i2 = 0; i2 < pos.count; i2++) {
      var vx2 = pos.getX(i2), vy2 = pos.getY(i2), vz2 = pos.getZ(i2);
      var len2 = Math.sqrt(vx2 * vx2 + vy2 * vy2 + vz2 * vz2) || 1;
      var sc = radii[i2] / maxR;
      pos.setXYZ(i2, (vx2 / len2) * sc, (vy2 / len2) * sc, (vz2 / len2) * sc);
    }
    g.computeVertexNormals();
    return g;
  }

  var cathodeSpheres = [];
  var hexA = 0.345;
  var hexRowDz = hexA * Math.sqrt(3) * 0.5;
  var yCathBot = 0.188;
  var yCathTop = 0.592;
  var limXZ = 1.15;

  for (var tier = 0; tier < 2; tier++) {
    var baseY = tier === 0 ? 0.300 : 0.474;
    var rowOffX = tier === 0 ? 0 : hexA * 0.5;
    var rowOffZ = tier === 0 ? 0 : hexRowDz * 0.333;
    for (var rz = -4; rz <= 4; rz++) {
      var z0 = rz * hexRowDz + rowOffZ;
      var shiftX = (Math.abs(rz) % 2 === 1) ? hexA * 0.5 : 0;
      for (var rx = -4; rx <= 4; rx++) {
        var x0 = rx * hexA + shiftX + rowOffX;
        var jx = x0 + rRange(-0.026, 0.026);
        var jz = z0 + rRange(-0.026, 0.026);
        var jy = baseY + rRange(-0.010, 0.010);
        var rad = rRange(0.098, 0.112);
        if (Math.abs(jx) + rad > limXZ + 0.10 || Math.abs(jz) + rad > limXZ + 0.10) continue;
        if (jx + jz > 2.26) continue;
        cathodeSpheres.push({
          x: jx,
          y: jy,
          z: jz,
          r: rad,
          tier: tier,
          proto: Math.floor(rand() * 4),
          shade: Math.floor(rand() * 3),
          rx: rand() * Math.PI * 2,
          ry: rand() * Math.PI * 2,
          rz: rand() * Math.PI * 2
        });
      }
    }
  }

  for (var iter = 0; iter < 14; iter++) {
    for (var i = 0; i < cathodeSpheres.length; i++) {
      var a = cathodeSpheres[i];
      for (var j = i + 1; j < cathodeSpheres.length; j++) {
        var b = cathodeSpheres[j];
        var dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        var d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5;
        var minD = a.r + b.r + 0.032;
        if (d < minD) {
          var push = (minD - d) * 0.52;
          var nx = dx / d, ny = dy / d, nz = dz / d;
          a.x -= nx * push;
          a.y -= ny * push * 0.5;
          a.z -= nz * push;
          b.x += nx * push;
          b.y += ny * push * 0.5;
          b.z += nz * push;
        }
      }
      var maxPos = 1.24 - a.r;
      a.x = Math.max(-maxPos, Math.min(maxPos, a.x));
      a.z = Math.max(-maxPos, Math.min(maxPos, a.z));
      a.y = Math.max(yCathBot + a.r, Math.min(yCathTop - a.r, a.y));
    }
  }

  var cathodeGrp = new THREE.Group();
  var sphereProtos = [
    makeSecondarySphereProto(1),
    makeSecondarySphereProto(2),
    makeSecondarySphereProto(3),
    makeSecondarySphereProto(4)
  ];
  var cathBuckets = [[], [], []];
  for (var si = 0; si < cathodeSpheres.length; si++) {
    var sp = cathodeSpheres[si];
    var clone = sphereProtos[sp.proto].clone();
    tmpE.set(sp.rx, sp.ry, sp.rz);
    tmpQ.setFromEuler(tmpE);
    tmpV.set(sp.x, sp.y, sp.z);
    tmpS.set(sp.r, sp.r, sp.r);
    tmpM.compose(tmpV, tmpQ, tmpS);
    clone.applyMatrix4(tmpM);
    cathBuckets[sp.shade].push(clone);
  }
  for (var pk = 0; pk < sphereProtos.length; pk++) sphereProtos[pk].dispose();

  addMerged(cathodeGrp, cathBuckets[0], new THREE.MeshStandardMaterial({ color: 0x3b4557, metalness: 0.46, roughness: 0.40 }));
  addMerged(cathodeGrp, cathBuckets[1], new THREE.MeshStandardMaterial({ color: 0x4b576c, metalness: 0.44, roughness: 0.42 }));
  addMerged(cathodeGrp, cathBuckets[2], new THREE.MeshStandardMaterial({ color: 0x303847, metalness: 0.50, roughness: 0.36 }));

  function makeMeniscusBridgeGeo(R1, R2, d) {
    var r1 = R1 + 0.006;
    var r2 = R2 + 0.006;
    var theta = 0.40;
    var pts = [];
    pts.push(new THREE.Vector2(0.0003, r1));
    for (var k = 1; k <= 3; k++) {
      var a = theta * (k / 3);
      pts.push(new THREE.Vector2(r1 * Math.sin(a), r1 * Math.cos(a)));
    }
    var y1 = r1 * Math.cos(theta);
    var x1 = r1 * Math.sin(theta) + 0.003;
    var y2 = d - r2 * Math.cos(theta);
    var x2 = r2 * Math.sin(theta) + 0.003;
    if (y2 <= y1 + 0.010) return null;
    pts.push(new THREE.Vector2(x1, y1 + 0.002));
    var steps = 6;
    for (var s = 1; s < steps; s++) {
      var u = s / steps;
      var yy = y1 + (y2 - y1) * u;
      var baseX = x1 + (x2 - x1) * u;
      var xx = baseX * (1 - 0.52 * Math.pow(Math.sin(Math.PI * u), 1.25));
      if (yy < r1) {
        var minX1 = Math.sqrt(Math.max(0, r1 * r1 - yy * yy)) + 0.003;
        if (xx < minX1) xx = minX1;
      }
      var dy2 = d - yy;
      if (dy2 < r2) {
        var minX2 = Math.sqrt(Math.max(0, r2 * r2 - dy2 * dy2)) + 0.003;
        if (xx < minX2) xx = minX2;
      }
      pts.push(new THREE.Vector2(Math.max(0.014, xx), yy));
    }
    pts.push(new THREE.Vector2(x2, y2 - 0.002));
    for (var k2 = 3; k2 >= 1; k2--) {
      var a2 = theta * (k2 / 3);
      pts.push(new THREE.Vector2(r2 * Math.sin(a2), d - r2 * Math.cos(a2)));
    }
    pts.push(new THREE.Vector2(0.0003, d - r2));
    return new THREE.LatheGeometry(pts, 14);
  }

  function makeFoilBinderFootGeo(R1, distToFoil) {
    var r1 = R1 + 0.006;
    var theta = 0.42;
    var y1 = r1 * Math.cos(theta);
    if (distToFoil <= r1 + 0.010) return null;
    var pts = [];
    pts.push(new THREE.Vector2(0.0003, r1));
    for (var k = 1; k <= 3; k++) {
      var a = theta * (k / 3);
      pts.push(new THREE.Vector2(r1 * Math.sin(a), r1 * Math.cos(a)));
    }
    var x1 = r1 * Math.sin(theta) + 0.003;
    var xTop = 0.056;
    pts.push(new THREE.Vector2(x1, y1 + 0.002));
    for (var s = 1; s <= 5; s++) {
      var u = s / 6;
      var yy = y1 + (distToFoil - y1) * u;
      var baseX = x1 + (xTop - x1) * u;
      var xx = baseX * (1 - 0.48 * Math.sin(Math.PI * u));
      if (yy < r1) {
        var minX = Math.sqrt(Math.max(0, r1 * r1 - yy * yy)) + 0.003;
        if (xx < minX) xx = minX;
      }
      pts.push(new THREE.Vector2(Math.max(0.015, xx), yy));
    }
    pts.push(new THREE.Vector2(xTop, distToFoil - 0.003));
    pts.push(new THREE.Vector2(xTop - 0.003, distToFoil));
    pts.push(new THREE.Vector2(0.0003, distToFoil));
    return new THREE.LatheGeometry(pts, 14);
  }

  var binderGrp = new THREE.Group();
  var binderGeos = [];
  var binderFootGeos = [];
  var binderSegs = [];
  var usedDirs = [];
  for (var ui = 0; ui < cathodeSpheres.length; ui++) usedDirs.push([]);

  var candidatePairs = [];
  for (var pi = 0; pi < cathodeSpheres.length; pi++) {
    for (var pj = pi + 1; pj < cathodeSpheres.length; pj++) {
      var sa = cathodeSpheres[pi], sb = cathodeSpheres[pj];
      var dx = sb.x - sa.x, dy = sb.y - sa.y, dz = sb.z - sa.z;
      var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      var gap = d - sa.r - sb.r;
      if (gap >= 0.022 && gap <= 0.145) {
        candidatePairs.push({ i: pi, j: pj, d: d, gap: gap });
      }
    }
  }
  candidatePairs.sort(function (a, b) { return a.gap - b.gap; });

  function dirAvailable(list, nx, ny, nz) {
    for (var k = 0; k < list.length; k++) {
      var v = list[k];
      if (v[0] * nx + v[1] * ny + v[2] * nz > 0.56) return false;
    }
    return true;
  }

  for (var cp = 0; cp < candidatePairs.length; cp++) {
    var pair = candidatePairs[cp];
    var i1 = pair.i, i2 = pair.j;
    var s1 = cathodeSpheres[i1], s2 = cathodeSpheres[i2];
    if (s2.y < s1.y) {
      var tmpIdx = i1; i1 = i2; i2 = tmpIdx;
      var tmpS1 = s1; s1 = s2; s2 = tmpS1;
    }
    var dx2 = s2.x - s1.x, dy2 = s2.y - s1.y, dz2 = s2.z - s1.z;
    var dist = Math.sqrt(dx2 * dx2 + dy2 * dy2 + dz2 * dz2);
    var nx = dx2 / dist, ny = dy2 / dist, nz = dz2 / dist;
    if (!dirAvailable(usedDirs[i1], nx, ny, nz)) continue;
    if (!dirAvailable(usedDirs[i2], -nx, -ny, -nz)) continue;

    var blocked = false;
    for (var ck = 0; ck < cathodeSpheres.length; ck++) {
      if (ck === i1 || ck === i2) continue;
      var sc = cathodeSpheres[ck];
      var sd = ptSegDist(sc.x, sc.y, sc.z, s1.x, s1.y, s1.z, s2.x, s2.y, s2.z);
      if (sd.dist < sc.r + 0.044) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    var bGeo = makeMeniscusBridgeGeo(s1.r, s2.r, dist);
    if (!bGeo) continue;
    tmpV.set(nx, ny, nz);
    tmpQ.setFromUnitVectors(UP, tmpV);
    tmpM.compose(new THREE.Vector3(s1.x, s1.y, s1.z), tmpQ, new THREE.Vector3(1, 1, 1));
    bGeo.applyMatrix4(tmpM);
    binderGeos.push(bGeo);

    usedDirs[i1].push([nx, ny, nz]);
    usedDirs[i2].push([-nx, -ny, -nz]);
    binderSegs.push({
      ax: s1.x + nx * s1.r, ay: s1.y + ny * s1.r, az: s1.z + nz * s1.r,
      bx: s2.x - nx * s2.r, by: s2.y - ny * s2.r, bz: s2.z - nz * s2.r
    });
  }

  var foilFootY = 0.606;
  for (var fi = 0; fi < cathodeSpheres.length; fi++) {
    var topS = cathodeSpheres[fi];
    if (topS.tier !== 1) continue;
    if (!dirAvailable(usedDirs[fi], 0, 1, 0)) continue;
    var dFoil = foilFootY - topS.y;
    if (dFoil < topS.r + 0.015 || dFoil > topS.r + 0.068) continue;
    var fGeo = makeFoilBinderFootGeo(topS.r, dFoil);
    if (!fGeo) continue;
    fGeo.translate(topS.x, topS.y, topS.z);
    binderFootGeos.push(fGeo);
    usedDirs[fi].push([0, 1, 0]);
    binderSegs.push({
      ax: topS.x, ay: topS.y + topS.r, az: topS.z,
      bx: topS.x, by: foilFootY, bz: topS.z
    });
  }

  addMerged(binderGrp, binderGeos, new THREE.MeshStandardMaterial({ color: 0xdda94a, metalness: 0.08, roughness: 0.44 }));
  addMerged(binderGrp, binderFootGeos, new THREE.MeshStandardMaterial({ color: 0xc99336, metalness: 0.10, roughness: 0.48 }));

  var cntGrp = new THREE.Group();
  var cntTubeGeos = [];
  var cntBeadGeos = [];
  var cntSamples = [];
  var cntYMin = 0.198;
  var cntYMax = 0.578;

  function relaxPointOutsideCathode(p, pad) {
    for (var s = 0; s < cathodeSpheres.length; s++) {
      var sp = cathodeSpheres[s];
      var dx = p.x - sp.x, dy = p.y - sp.y, dz = p.z - sp.z;
      var d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5;
      var minD = sp.r + pad;
      if (d < minD) {
        var f = minD / d;
        p.x = sp.x + dx * f;
        p.y = sp.y + dy * f;
        p.z = sp.z + dz * f;
      }
    }
    for (var b = 0; b < binderSegs.length; b++) {
      var bs2 = binderSegs[b];
      var res = ptSegDist(p.x, p.y, p.z, bs2.ax, bs2.ay, bs2.az, bs2.bx, bs2.by, bs2.bz);
      var minB = 0.032 + pad;
      if (res.dist < minB) {
        var d2 = res.dist || 1e-5;
        var push = minB - d2;
        p.x += (res.dx / d2) * push;
        p.y += (res.dy / d2) * push;
        p.z += (res.dz / d2) * push;
      }
    }
    p.x = Math.max(-1.20, Math.min(1.20, p.x));
    p.z = Math.max(-1.20, Math.min(1.20, p.z));
    p.y = Math.max(cntYMin + pad, Math.min(cntYMax - pad, p.y));
  }

  function isPointClearOfCathodeAndBinder(x, y, z, pad) {
    if (y < cntYMin + pad || y > cntYMax - pad) return false;
    if (Math.abs(x) > 1.21 || Math.abs(z) > 1.21) return false;
    for (var s = 0; s < cathodeSpheres.length; s++) {
      var sp = cathodeSpheres[s];
      var dx = x - sp.x, dy = y - sp.y, dz = z - sp.z;
      var minD = sp.r + pad;
      if (dx * dx + dy * dy + dz * dz < minD * minD) return false;
    }
    for (var b = 0; b < binderSegs.length; b++) {
      var bs2 = binderSegs[b];
      if (ptSegDist(x, y, z, bs2.ax, bs2.ay, bs2.az, bs2.bx, bs2.by, bs2.bz).dist < 0.032 + pad) return false;
    }
    return true;
  }

  var filamentSpecs = [];
  for (var fx = 0; fx < 6; fx++) {
    filamentSpecs.push({ mode: 0, lane: -0.95 + fx * 0.38, phase: fx * 1.1 });
  }
  for (var fz = 0; fz < 6; fz++) {
    filamentSpecs.push({ mode: 1, lane: -0.95 + fz * 0.38, phase: fz * 1.3 + 0.5 });
  }
  for (var fd = 0; fd < 6; fd++) {
    filamentSpecs.push({ mode: 2, lane: -0.82 + fd * 0.33, phase: fd * 0.9 + 2.0 });
  }

  for (var fi2 = 0; fi2 < filamentSpecs.length; fi2++) {
    var spec = filamentSpecs[fi2];
    var tubeR = rRange(0.0072, 0.0092);
    var nPts = 22;
    var pts = [];
    for (var k = 0; k < nPts; k++) {
      var u = k / (nPts - 1);
      var sCoord = -1.14 + u * 2.28;
      var wave = 0.14 * Math.sin(u * Math.PI * 3.5 + spec.phase);
      var yWave = 0.385 + 0.135 * Math.sin(u * Math.PI * 2.6 + spec.phase * 1.4);
      var px, pz;
      if (spec.mode === 0) {
        px = sCoord;
        pz = spec.lane + wave;
      } else if (spec.mode === 1) {
        px = spec.lane + wave;
        pz = sCoord;
      } else {
        px = sCoord * 0.80 + spec.lane * 0.45 + wave * 0.6;
        pz = (fi2 % 2 === 0 ? 1 : -1) * sCoord * 0.80 - spec.lane * 0.45 + wave * 0.5;
      }
      pts.push(new THREE.Vector3(px, yWave, pz));
    }

    var relaxPad = tubeR + 0.015;
    for (var pass = 0; pass < 18; pass++) {
      for (var m = 1; m < nPts - 1; m++) {
        pts[m].x = pts[m].x * 0.78 + (pts[m - 1].x + pts[m + 1].x) * 0.11;
        pts[m].y = pts[m].y * 0.78 + (pts[m - 1].y + pts[m + 1].y) * 0.11;
        pts[m].z = pts[m].z * 0.78 + (pts[m - 1].z + pts[m + 1].z) * 0.11;
      }
      for (var m2 = 0; m2 < nPts; m2++) {
        relaxPointOutsideCathode(pts[m2], relaxPad);
      }
    }

    var curve = new CntCurve(pts);
    var tGeo = new THREE.TubeGeometry(curve, 40, tubeR, 6, false);
    cntTubeGeos.push(tGeo);

    var endA = new THREE.IcosahedronGeometry(tubeR * 1.15, 1);
    endA.translate(pts[0].x, pts[0].y, pts[0].z);
    cntTubeGeos.push(endA);
    var endB = new THREE.IcosahedronGeometry(tubeR * 1.15, 1);
    endB.translate(pts[nPts - 1].x, pts[nPts - 1].y, pts[nPts - 1].z);
    cntTubeGeos.push(endB);

    for (var cs = 0; cs <= 16; cs++) {
      var spPt = curve.getPoint(cs / 16);
      cntSamples.push({ x: spPt.x, y: spPt.y, z: spPt.z, r: tubeR });
    }

    for (var bk = 1; bk < nPts - 1; bk += 2) {
      var baseP = pts[bk];
      var clusterN = 1 + Math.floor(rand() * 2);
      for (var cn = 0; cn < clusterN; cn++) {
        var bRad = rRange(0.014, 0.022);
        var ox = baseP.x + rRange(-0.032, 0.032);
        var oy = baseP.y + rRange(-0.028, 0.028);
        var oz = baseP.z + rRange(-0.032, 0.032);
        if (isPointClearOfCathodeAndBinder(ox, oy, oz, bRad + 0.006)) {
          var bead = new THREE.IcosahedronGeometry(bRad, 1);
          bead.translate(ox, oy, oz);
          cntBeadGeos.push(bead);
          cntSamples.push({ x: ox, y: oy, z: oz, r: bRad });
        }
      }
    }
  }

  addMerged(cntGrp, cntTubeGeos, new THREE.MeshStandardMaterial({
    color: 0x1a2c3d,
    metalness: 0.72,
    roughness: 0.24,
    emissive: 0x0b1f30,
    emissiveIntensity: 0.35
  }));
  addMerged(cntGrp, cntBeadGeos, new THREE.MeshStandardMaterial({
    color: 0x222830,
    metalness: 0.32,
    roughness: 0.54
  }));

  var sepGrp = new THREE.Group();
  var sepBodyYMin = -0.056;
  var sepBt = 0.009;
  var sepBs = 0.008;
  var sepDepth = 0.094;
  var sepShape = makeChamferSquareShape(HALF_W - sepBs, HALF_D - sepBs, 0.10, 0.18);
  for (var spIdx = 0; spIdx < pores.length; spIdx++) {
    var prItem = pores[spIdx];
    sepShape.holes.push(makeEllipseHole(prItem.x, -prItem.z, prItem.rx, prItem.rz, 12));
  }
  var sepMainGeos = [extrudeHorizontal(sepShape, sepBodyYMin, sepDepth, sepBt, sepBs, 2)];

  var sepDetailGeos = [];
  var lamRows = [-1.12, -0.80, -0.48, -0.16, 0.16, 0.48, 0.80, 1.12];
  for (var lr = 0; lr < lamRows.length; lr++) {
    var ribTop = new THREE.BoxGeometry(2.38, 0.007, 0.022);
    ribTop.translate(0, 0.0595, lamRows[lr]);
    sepDetailGeos.push(ribTop);
    var ribBot = new THREE.BoxGeometry(2.38, 0.007, 0.022);
    ribBot.translate(0, -0.0595, lamRows[lr]);
    sepDetailGeos.push(ribBot);
  }

  for (var pf = 0; pf < pores.length; pf++) {
    var po = pores[pf];
    for (var side = -1; side <= 1; side += 2) {
      var fxPos = po.x + side * 0.055;
      var fibLen = po.rz * 1.42;
      var fibTop = new THREE.CylinderGeometry(0.0038, 0.0038, fibLen, 6);
      fibTop.rotateX(Math.PI * 0.5);
      fibTop.translate(fxPos, 0.056, po.z);
      sepDetailGeos.push(fibTop);
      var fibBot = new THREE.CylinderGeometry(0.0038, 0.0038, fibLen, 6);
      fibBot.rotateX(Math.PI * 0.5);
      fibBot.translate(fxPos, -0.056, po.z);
      sepDetailGeos.push(fibBot);
    }
  }

  var edgeLipLen = 2.40;
  for (var es = -1; es <= 1; es += 2) {
    var lipZTop = new THREE.BoxGeometry(edgeLipLen, 0.007, 0.024);
    lipZTop.translate(0, 0.0595, es * 1.24);
    sepDetailGeos.push(lipZTop);
    var lipZBot = new THREE.BoxGeometry(edgeLipLen, 0.007, 0.024);
    lipZBot.translate(0, -0.0595, es * 1.24);
    sepDetailGeos.push(lipZBot);
    var lipXTop = new THREE.BoxGeometry(0.024, 0.007, edgeLipLen);
    lipXTop.translate(es * 1.24, 0.0595, 0);
    sepDetailGeos.push(lipXTop);
    var lipXBot = new THREE.BoxGeometry(0.024, 0.007, edgeLipLen);
    lipXBot.translate(es * 1.24, -0.0595, 0);
    sepDetailGeos.push(lipXBot);
  }

  addMerged(sepGrp, sepMainGeos, new THREE.MeshStandardMaterial({ color: 0xd6e5f0, metalness: 0.06, roughness: 0.40 }));
  addMerged(sepGrp, sepDetailGeos, new THREE.MeshStandardMaterial({ color: 0xb7cde0, metalness: 0.08, roughness: 0.34 }));

  var ceramicGrp = new THREE.Group();
  var cerWebYMin = 0.073;
  var cerShape = makeChamferSquareShape(1.29, 1.29, 0.10, 0.18);
  for (var cpIdx = 0; cpIdx < pores.length; cpIdx++) {
    var prC = pores[cpIdx];
    cerShape.holes.push(makeEllipseHole(prC.x, -prC.z, prC.rx + 0.004, prC.rz + 0.004, 12));
  }
  var cerWebGeos = [extrudeHorizontal(cerShape, cerWebYMin, 0.011, 0.002, 0.003, 1)];

  function insideAnyPore(x, z, pad) {
    for (var k = 0; k < pores.length; k++) {
      var p = pores[k];
      var dx = (x - p.x) / (p.rx + pad);
      var dz = (z - p.z) / (p.rz + pad);
      if (dx * dx + dz * dz < 1.0) return true;
    }
    return false;
  }

  var cerGrainLight = [];
  var cerGrainWarm = [];
  var cerProtoA = new THREE.OctahedronGeometry(1, 1);
  if (cerProtoA.index) { var tA = cerProtoA.toNonIndexed(); cerProtoA.dispose(); cerProtoA = tA; }
  cerProtoA.computeVertexNormals();
  var cerProtoB = new THREE.IcosahedronGeometry(1, 0);
  if (cerProtoB.index) { var tB = cerProtoB.toNonIndexed(); cerProtoB.dispose(); cerProtoB = tB; }
  cerProtoB.computeVertexNormals();

  var cerStep = 0.132;
  var cerRowDz = cerStep * 0.866;
  var cerPlaced = [];
  for (var cr = -9; cr <= 9; cr++) {
    var cz = cr * cerRowDz;
    var cShift = (Math.abs(cr) % 2 === 1) ? cerStep * 0.5 : 0;
    for (var cc = -9; cc <= 9; cc++) {
      var cx = cc * cerStep + cShift + rRange(-0.018, 0.018);
      var cz2 = cz + rRange(-0.018, 0.018);
      if (Math.abs(cx) > 1.24 || Math.abs(cz2) > 1.24) continue;
      if (cx + cz2 > 2.34) continue;
      var rx = rRange(0.032, 0.044);
      var rz = rRange(0.028, 0.042);
      var ry = rRange(0.018, 0.025);
      if (insideAnyPore(cx, cz2, Math.max(rx, rz) + 0.005)) continue;
      var cy = 0.088 + ry + rRange(0.0, 0.003);
      if (cy + ry > 0.140) cy = 0.140 - ry;
      var cg = (rand() > 0.45 ? cerProtoA : cerProtoB).clone();
      tmpE.set(rRange(-0.3, 0.3), rand() * Math.PI * 2, rRange(-0.3, 0.3));
      tmpQ.setFromEuler(tmpE);
      tmpM.compose(new THREE.Vector3(cx, cy, cz2), tmpQ, new THREE.Vector3(rx, ry, rz));
      cg.applyMatrix4(tmpM);
      if (rand() > 0.38) cerGrainLight.push(cg);
      else cerGrainWarm.push(cg);
      cerPlaced.push({ x: cx, z: cz2, r: Math.max(rx, rz) });
    }
  }

  for (var cf = 0; cf < 110; cf++) {
    var fx2 = rRange(-1.21, 1.21);
    var fz2 = rRange(-1.21, 1.21);
    if (fx2 + fz2 > 2.32) continue;
    var fr = rRange(0.015, 0.022);
    var fy = rRange(0.012, 0.017);
    if (insideAnyPore(fx2, fz2, fr + 0.005)) continue;
    var okC = true;
    for (var cp2 = 0; cp2 < cerPlaced.length; cp2++) {
      var o = cerPlaced[cp2];
      var ddx = fx2 - o.x, ddz = fz2 - o.z;
      if (ddx * ddx + ddz * ddz < (fr + o.r) * (fr + o.r) * 0.72) {
        okC = false;
        break;
      }
    }
    if (!okC) continue;
    var cg2 = cerProtoB.clone();
    tmpE.set(rRange(-0.4, 0.4), rand() * Math.PI * 2, rRange(-0.4, 0.4));
    tmpQ.setFromEuler(tmpE);
    tmpM.compose(new THREE.Vector3(fx2, 0.088 + fy, fz2), tmpQ, new THREE.Vector3(fr, fy, fr * 0.9));
    cg2.applyMatrix4(tmpM);
    cerGrainWarm.push(cg2);
  }
  cerProtoA.dispose();
  cerProtoB.dispose();

  addMerged(ceramicGrp, cerWebGeos, new THREE.MeshStandardMaterial({ color: 0xddd7ca, metalness: 0.04, roughness: 0.62 }));
  addMerged(ceramicGrp, cerGrainLight, new THREE.MeshStandardMaterial({ color: 0xf4f1ea, metalness: 0.04, roughness: 0.54 }));
  addMerged(ceramicGrp, cerGrainWarm, new THREE.MeshStandardMaterial({ color: 0xe3dcd0, metalness: 0.05, roughness: 0.60 }));

  function pushTri(arr, ax, ay, az, bx, by, bz, cx, cy, cz) {
    arr.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  }

  function makePolygonalPrism(verts, y0, y1, bevelH, bevelScale) {
    var pos = [];
    var n = verts.length;
    var y0i = y0 + bevelH;
    var y1i = y1 - bevelH;
    for (var i = 0; i < n; i++) {
      var p0 = verts[i];
      var p1 = verts[(i + 1) % n];
      var x0i = p0[0] * bevelScale, z0i = p0[1] * bevelScale;
      var x1i = p1[0] * bevelScale, z1i = p1[1] * bevelScale;
      pushTri(pos, 0, y0, 0, x1i, y0, z1i, x0i, y0, z0i);
      pushTri(pos, x0i, y0, z0i, x1i, y0, z1i, p1[0], y0i, p1[1]);
      pushTri(pos, x0i, y0, z0i, p1[0], y0i, p1[1], p0[0], y0i, p0[1]);
      pushTri(pos, p0[0], y0i, p0[1], p1[0], y0i, p1[1], p1[0], y1i, p1[1]);
      pushTri(pos, p0[0], y0i, p0[1], p1[0], y1i, p1[1], p0[0], y1i, p0[1]);
      pushTri(pos, p0[0], y1i, p0[1], p1[0], y1i, p1[1], x1i, y1, z1i);
      pushTri(pos, p0[0], y1i, p0[1], x1i, y1, z1i, x0i, y1, z0i);
      pushTri(pos, 0, y1, 0, x0i, y1, z0i, x1i, y1, z1i);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.computeVertexNormals();
    return g;
  }

  function makeGraphiteFlakeGeo(verts, halfH) {
    var h = halfH;
    var vBot = verts.map(function (v) { return [v[0] * 0.96, v[1] * 0.96]; });
    var vMid = verts;
    var vTop = verts.map(function (v) { return [v[0] * 0.88, v[1] * 0.88]; });
    var g1 = makePolygonalPrism(vBot, -h, -h * 0.30, 0.004, 0.94);
    var g2 = makePolygonalPrism(vMid, -h * 0.30, h * 0.36, 0.004, 0.95);
    var g3 = makePolygonalPrism(vTop, h * 0.36, h, 0.004, 0.92);
    return mergeGeos([g1, g2, g3]);
  }

  function makeSeiFlakeShellGeo(verts, rMax, halfH) {
    var pos = [];
    var n = verts.length;
    var sIn = 1 + 0.011 / rMax;
    var sOut = sIn + 0.014 / rMax;
    var sTopBevel = sOut - 0.006 / rMax;
    var yInTop = halfH + 0.006;
    var yOutTop = halfH + 0.019;
    var yOutShoulder = yOutTop - 0.005;
    var yRim = -halfH * 0.42;

    for (var i = 0; i < n; i++) {
      var p0 = verts[i];
      var p1 = verts[(i + 1) % n];
      var ox0 = p0[0] * sOut, oz0 = p0[1] * sOut;
      var ox1 = p1[0] * sOut, oz1 = p1[1] * sOut;
      var tx0 = p0[0] * sTopBevel, tz0 = p0[1] * sTopBevel;
      var tx1 = p1[0] * sTopBevel, tz1 = p1[1] * sTopBevel;
      var ix0 = p0[0] * sIn, iz0 = p0[1] * sIn;
      var ix1 = p1[0] * sIn, iz1 = p1[1] * sIn;

      pushTri(pos, 0, yOutTop, 0, tx0, yOutTop, tz0, tx1, yOutTop, tz1);
      pushTri(pos, ox0, yOutShoulder, oz0, ox1, yOutShoulder, oz1, tx1, yOutTop, tz1);
      pushTri(pos, ox0, yOutShoulder, oz0, tx1, yOutTop, tz1, tx0, yOutTop, tz0);
      pushTri(pos, ox0, yRim, oz0, ox1, yRim, oz1, ox1, yOutShoulder, oz1);
      pushTri(pos, ox0, yRim, oz0, ox1, yOutShoulder, oz1, ox0, yOutShoulder, oz0);
      pushTri(pos, ox0, yRim, oz0, ix1, yRim, iz1, ox1, yRim, oz1);
      pushTri(pos, ox0, yRim, oz0, ix0, yRim, iz0, ix1, yRim, iz1);
      pushTri(pos, ix0, yRim, iz0, ix1, yInTop, iz1, ix1, yRim, iz1);
      pushTri(pos, ix0, yRim, iz0, ix0, yInTop, iz0, ix1, yInTop, iz1);
      pushTri(pos, 0, yInTop, 0, ix1, yInTop, iz1, ix0, yInTop, iz0);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.computeVertexNormals();
    return g;
  }

  function makeSeiSphereShellGeo(rSi) {
    var rIn = rSi + 0.006;
    var rOut = rSi + 0.019;
    var maxAng = 2.12;
    var steps = 10;
    var pts = [];
    pts.push(new THREE.Vector2(0.0003, rIn));
    for (var i = 1; i <= steps; i++) {
      var a = (i / steps) * maxAng;
      pts.push(new THREE.Vector2(rIn * Math.sin(a), rIn * Math.cos(a)));
    }
    var midR = (rIn + rOut) * 0.5;
    pts.push(new THREE.Vector2(midR * Math.sin(maxAng), midR * Math.cos(maxAng) - 0.003));
    for (var j = steps; j >= 1; j--) {
      var a2 = (j / steps) * maxAng;
      pts.push(new THREE.Vector2(rOut * Math.sin(a2), rOut * Math.cos(a2)));
    }
    pts.push(new THREE.Vector2(0.0003, rOut));
    return new THREE.LatheGeometry(pts, 16);
  }

  var anodeGrp = new THREE.Group();
  var seiGrp = new THREE.Group();
  var graphiteGeosA = [];
  var graphiteGeosB = [];
  var siliconGeos = [];
  var seiFlakeGeos = [];
  var seiSiGeos = [];
  var anodeUnits = [];

  var tierCentersY = [-0.226, -0.454];
  for (var tIdx = 0; tIdx < 2; tIdx++) {
    var tY = tierCentersY[tIdx];
    var tierUnits = [];
    var slots = [];
    for (var gx = -2; gx <= 2; gx++) {
      for (var gz = -2; gz <= 2; gz++) {
        var sx = gx * 0.47 + (tIdx === 1 ? (gz % 2 === 0 ? 0.11 : -0.11) : 0);
        var sz = gz * 0.47 + (tIdx === 1 ? 0.06 : -0.04);
        slots.push({ x: sx, z: sz });
      }
    }

    for (var sl = 0; sl < slots.length; sl++) {
      var candX = slots[sl].x + rRange(-0.075, 0.075);
      var candZ = slots[sl].z + rRange(-0.075, 0.075);
      var rG = rRange(0.132, 0.168);
      var halfH = rRange(0.032, 0.040);
      var rEnv = rG + 0.028;
      if (Math.abs(candX) + rEnv > 1.24 || Math.abs(candZ) + rEnv > 1.24) continue;
      if (candX + candZ > 2.24) continue;
      var clear = true;
      for (var eu = 0; eu < tierUnits.length; eu++) {
        var u = tierUnits[eu];
        var dx = candX - u.x, dz = candZ - u.z;
        var minD = rEnv + u.rEnv + 0.016;
        if (dx * dx + dz * dz < minD * minD) {
          clear = false;
          break;
        }
      }
      if (!clear) continue;

      var sides = rand() > 0.4 ? 6 : 7;
      var verts = [];
      var maxV = 0;
      for (var vi = 0; vi < sides; vi++) {
        var ang = (vi / sides) * Math.PI * 2 + rRange(-0.14, 0.14);
        var radV = rG * rRange(0.84, 1.0);
        var vx = Math.cos(ang) * radV;
        var vz = -Math.sin(ang) * radV;
        verts.push([vx, vz]);
        if (radV > maxV) maxV = radV;
      }

      var tiltX = rRange(-0.13, 0.13);
      var tiltZ = rRange(-0.13, 0.13);
      var yaw = rand() * Math.PI * 2;
      var cy = tY + rRange(-0.008, 0.008);
      tmpE.set(tiltX, yaw, tiltZ, 'YXZ');
      tmpQ.setFromEuler(tmpE);
      tmpM.compose(new THREE.Vector3(candX, cy, candZ), tmpQ, new THREE.Vector3(1, 1, 1));

      var flakeGeo = makeGraphiteFlakeGeo(verts, halfH);
      flakeGeo.applyMatrix4(tmpM);
      if (rand() > 0.45) graphiteGeosA.push(flakeGeo);
      else graphiteGeosB.push(flakeGeo);

      var seiGeo = makeSeiFlakeShellGeo(verts, maxV, halfH);
      seiGeo.applyMatrix4(tmpM);
      seiFlakeGeos.push(seiGeo);

      var unitObj = { x: candX, y: cy, z: candZ, rEnv: rEnv, tier: tIdx, isSi: false };
      tierUnits.push(unitObj);
      anodeUnits.push(unitObj);
    }

    var siPlaced = 0;
    for (var attempt = 0; attempt < 260 && siPlaced < 6; attempt++) {
      var sx2 = rRange(-1.12, 1.12);
      var sz2 = rRange(-1.12, 1.12);
      if (sx2 + sz2 > 2.22) continue;
      var rSi = rRange(0.056, 0.070);
      var rEnvSi = rSi + 0.024;
      var okSi = true;
      for (var eu2 = 0; eu2 < tierUnits.length; eu2++) {
        var u2 = tierUnits[eu2];
        var dx2 = sx2 - u2.x, dz2 = sz2 - u2.z;
        var minD2 = rEnvSi + u2.rEnv + 0.014;
        if (dx2 * dx2 + dz2 * dz2 < minD2 * minD2) {
          okSi = false;
          break;
        }
      }
      if (!okSi) continue;

      var sy = tY + rRange(-0.006, 0.006);
      var siGeo = new THREE.DodecahedronGeometry(rSi, 1);
      if (siGeo.index) { var nSi = siGeo.toNonIndexed(); siGeo.dispose(); siGeo = nSi; }
      siGeo.computeVertexNormals();
      tmpE.set(rand() * 3, rand() * 3, rand() * 3);
      tmpQ.setFromEuler(tmpE);
      tmpM.compose(new THREE.Vector3(sx2, sy, sz2), tmpQ, new THREE.Vector3(1, 1, 1));
      siGeo.applyMatrix4(tmpM);
      siliconGeos.push(siGeo);

      var seiSiGeo = makeSeiSphereShellGeo(rSi);
      tmpE.set(rRange(-0.15, 0.15), rand() * Math.PI * 2, rRange(-0.15, 0.15));
      tmpQ.setFromEuler(tmpE);
      tmpM.compose(new THREE.Vector3(sx2, sy, sz2), tmpQ, new THREE.Vector3(1, 1, 1));
      seiSiGeo.applyMatrix4(tmpM);
      seiSiGeos.push(seiSiGeo);

      var siUnit = { x: sx2, y: sy, z: sz2, rEnv: rEnvSi, tier: tIdx, isSi: true };
      tierUnits.push(siUnit);
      anodeUnits.push(siUnit);
      siPlaced++;
    }
  }

  addMerged(anodeGrp, graphiteGeosA, new THREE.MeshStandardMaterial({ color: 0x2c313a, metalness: 0.42, roughness: 0.46 }));
  addMerged(anodeGrp, graphiteGeosB, new THREE.MeshStandardMaterial({ color: 0x3b414d, metalness: 0.38, roughness: 0.50 }));
  addMerged(anodeGrp, siliconGeos, new THREE.MeshStandardMaterial({ color: 0x7d95b5, metalness: 0.80, roughness: 0.22 }));

  addMerged(seiGrp, seiFlakeGeos, new THREE.MeshStandardMaterial({
    color: 0x62cc9f,
    metalness: 0.08,
    roughness: 0.30,
    transparent: true,
    opacity: 0.78
  }));
  addMerged(seiGrp, seiSiGeos, new THREE.MeshStandardMaterial({
    color: 0x82dfb4,
    metalness: 0.10,
    roughness: 0.26,
    transparent: true,
    opacity: 0.82
  }));

  function makeLiquidColumnGeo(yBase, yTip, rBase, rWaist, rBulb) {
    var h = yTip - yBase;
    var sgn = h >= 0 ? 1 : -1;
    var absH = Math.abs(h);
    if (absH < 0.025) return null;
    var pts = [];
    var profile = [
      [0.0003, 0.0],
      [rBase, 0.0],
      [rBase * 0.86, 0.10],
      [rWaist, 0.35],
      [rBulb, 0.68],
      [rBulb * 0.92, 0.86],
      [rBulb * 0.55, 0.96],
      [0.0003, 1.0]
    ];
    if (sgn > 0) {
      for (var i = 0; i < profile.length; i++) {
        pts.push(new THREE.Vector2(profile[i][0], yBase + profile[i][1] * absH));
      }
    } else {
      for (var j = profile.length - 1; j >= 0; j--) {
        pts.push(new THREE.Vector2(profile[j][0], yBase - profile[j][1] * absH));
      }
    }
    return new THREE.LatheGeometry(pts, 12);
  }

  function addSolvatedIon(ionList, ringList, x, y, z) {
    var core = new THREE.IcosahedronGeometry(0.011, 1);
    core.translate(x, y, z);
    ionList.push(core);
    for (var k = 0; k < 4; k++) {
      var a = (k / 4) * Math.PI * 2 + x * 3;
      var sDot = new THREE.OctahedronGeometry(0.005, 0);
      sDot.translate(x + Math.cos(a) * 0.020, y + ((k % 2 === 0) ? 0.004 : -0.004), z + Math.sin(a) * 0.020);
      ringList.push(sDot);
    }
  }

  var lyteMatMain = new THREE.MeshStandardMaterial({
    color: 0x26bfe6,
    metalness: 0.06,
    roughness: 0.14,
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  });
  var lyteMatPlug = new THREE.MeshStandardMaterial({
    color: 0x4dd6f5,
    metalness: 0.08,
    roughness: 0.12,
    transparent: true,
    opacity: 0.54,
    depthWrite: false
  });
  var lyteMatIon = new THREE.MeshStandardMaterial({
    color: 0x9ef6ff,
    emissive: 0x1baed9,
    emissiveIntensity: 0.50,
    metalness: 0.12,
    roughness: 0.20,
    transparent: true,
    opacity: 0.88
  });

  var lyteUpGrp = new THREE.Group();
  var lyteUpSheetGeos = [];
  var lyteUpLobeGeos = [];
  var lyteUpIonGeos = [];

  var upSheetShape = makeChamferSquareShape(1.27, 1.27, 0.11, 0.18);
  lyteUpSheetGeos.push(extrudeHorizontal(upSheetShape, 0.146, 0.018, 0.007, 0.009, 3));

  function clearRadiusInCathode(x, y, z) {
    var minC = 1.0;
    for (var i = 0; i < cathodeSpheres.length; i++) {
      var sp = cathodeSpheres[i];
      var dx = x - sp.x, dy = y - sp.y, dz = z - sp.z;
      var c = Math.sqrt(dx * dx + dy * dy + dz * dz) - sp.r;
      if (c < minC) minC = c;
    }
    for (var j = 0; j < binderSegs.length; j++) {
      var bs2 = binderSegs[j];
      var c2 = ptSegDist(x, y, z, bs2.ax, bs2.ay, bs2.az, bs2.bx, bs2.by, bs2.bz).dist - 0.036;
      if (c2 < minC) minC = c2;
    }
    for (var k = 0; k < cntSamples.length; k++) {
      var cs = cntSamples[k];
      var dx3 = x - cs.x, dy3 = y - cs.y, dz3 = z - cs.z;
      var c3 = Math.sqrt(dx3 * dx3 + dy3 * dy3 + dz3 * dz3) - cs.r;
      if (c3 < minC) minC = c3;
    }
    return minC;
  }

  var upLobesPlaced = [];
  for (var ux = -1.04; ux <= 1.05; ux += 0.34) {
    for (var uz = -1.04; uz <= 1.05; uz += 0.34) {
      var lx = ux + rRange(-0.08, 0.08);
      var lz = uz + rRange(-0.08, 0.08);
      if (Math.abs(lx) > 1.15 || Math.abs(lz) > 1.15) continue;
      if (lx + lz > 2.15) continue;

      var bestTip = 0.180;
      var bestR = 0;
      var heights = [0.425, 0.365, 0.310, 0.265];
      for (var hi = 0; hi < heights.length; hi++) {
        var hTry = heights[hi];
        var worst = 1.0;
        for (var st = 1; st <= 6; st++) {
          var yt = 0.180 + (hTry - 0.180) * (st / 6);
          var cl = clearRadiusInCathode(lx, yt, lz);
          if (cl < worst) worst = cl;
        }
        if (worst >= 0.030) {
          bestTip = hTry;
          bestR = Math.min(0.056, worst - 0.008);
          break;
        }
      }
      if (bestR < 0.022) continue;

      var overlapLobe = false;
      for (var ul = 0; ul < upLobesPlaced.length; ul++) {
        var ol = upLobesPlaced[ul];
        var ddx = lx - ol.x, ddz = lz - ol.z;
        if (ddx * ddx + ddz * ddz < (bestR + ol.r + 0.015) * (bestR + ol.r + 0.015)) {
          overlapLobe = true;
          break;
        }
      }
      if (overlapLobe) continue;

      var colGeo = makeLiquidColumnGeo(0.178, bestTip, bestR * 1.08, bestR * 0.70, bestR * 0.96);
      if (colGeo) {
        colGeo.translate(lx, 0, lz);
        lyteUpLobeGeos.push(colGeo);
        upLobesPlaced.push({ x: lx, z: lz, r: bestR, tip: bestTip });
        if (upLobesPlaced.length % 2 === 0 && bestR >= 0.030) {
          addSolvatedIon(lyteUpIonGeos, lyteUpLobeGeos, lx, 0.178 + (bestTip - 0.178) * 0.65, lz);
        }
      }
    }
  }

  for (var ui2 = 0; ui2 < 8; ui2++) {
    var ia = (ui2 / 8) * Math.PI * 2 + 0.4;
    var ir = 0.42 + (ui2 % 2) * 0.48;
    addSolvatedIon(lyteUpIonGeos, lyteUpLobeGeos, Math.cos(ia) * ir, 0.163, Math.sin(ia) * ir);
  }

  addMerged(lyteUpGrp, lyteUpSheetGeos, lyteMatMain, false, false);
  addMerged(lyteUpGrp, lyteUpLobeGeos, lyteMatPlug, false, false);
  addMerged(lyteUpGrp, lyteUpIonGeos, lyteMatIon, false, false);

  var lyteDnGrp = new THREE.Group();
  var lyteDnSheetGeos = [];
  var lyteDnPlugGeos = [];
  var lyteDnIonGeos = [];

  var dnSheetShape = makeChamferSquareShape(1.27, 1.27, 0.11, 0.18);
  lyteDnSheetGeos.push(extrudeHorizontal(dnSheetShape, -0.112, 0.023, 0.007, 0.009, 3));

  var plugProfile = [
    new THREE.Vector2(0.0003, -0.076),
    new THREE.Vector2(1.18, -0.076),
    new THREE.Vector2(1.06, -0.068),
    new THREE.Vector2(0.95, -0.050),
    new THREE.Vector2(0.84, -0.005),
    new THREE.Vector2(0.94, 0.038),
    new THREE.Vector2(1.00, 0.052),
    new THREE.Vector2(0.70, 0.048),
    new THREE.Vector2(0.0003, 0.044)
  ];
  var plugProto = new THREE.LatheGeometry(plugProfile, 12);
  for (var pIdx = 0; pIdx < pores.length; pIdx++) {
    var po2 = pores[pIdx];
    var pClone = plugProto.clone();
    pClone.scale(0.035, 1.0, 0.025);
    pClone.translate(po2.x, 0, po2.z);
    lyteDnPlugGeos.push(pClone);
    if (pIdx % 4 === 0) {
      var core = new THREE.IcosahedronGeometry(0.010, 1);
      core.translate(po2.x, -0.008 + ((pIdx % 3) - 1) * 0.022, po2.z);
      lyteDnIonGeos.push(core);
    }
  }
  plugProto.dispose();

  var dnLobesPlaced = [];
  for (var ax = -1.02; ax <= 1.03; ax += 0.34) {
    for (var az = -1.02; az <= 1.03; az += 0.34) {
      var lx2 = ax + rRange(-0.08, 0.08);
      var lz2 = az + rRange(-0.08, 0.08);
      if (Math.abs(lx2) > 1.14 || Math.abs(lz2) > 1.14) continue;
      if (lx2 + lz2 > 2.14) continue;

      var minCl = 1.0;
      for (var au = 0; au < anodeUnits.length; au++) {
        var u3 = anodeUnits[au];
        if (u3.tier !== 0) continue;
        var dx3 = lx2 - u3.x, dz3 = lz2 - u3.z;
        var cl3 = Math.sqrt(dx3 * dx3 + dz3 * dz3) - u3.rEnv;
        if (cl3 < minCl) minCl = cl3;
      }
      if (minCl < 0.032) continue;
      var lobeR = Math.min(0.058, minCl - 0.010);

      var ovDn = false;
      for (var dl = 0; dl < dnLobesPlaced.length; dl++) {
        var odl = dnLobesPlaced[dl];
        var ddx2 = lx2 - odl.x, ddz2 = lz2 - odl.z;
        if (ddx2 * ddx2 + ddz2 * ddz2 < (lobeR + odl.r + 0.015) * (lobeR + odl.r + 0.015)) {
          ovDn = true;
          break;
        }
      }
      if (ovDn) continue;

      var tipY = rRange(-0.312, -0.240);
      var dCol = makeLiquidColumnGeo(-0.110, tipY, lobeR * 1.08, lobeR * 0.72, lobeR * 0.96);
      if (dCol) {
        dCol.translate(lx2, 0, lz2);
        lyteDnPlugGeos.push(dCol);
        dnLobesPlaced.push({ x: lx2, z: lz2, r: lobeR });
        if (dnLobesPlaced.length % 2 === 1 && lobeR >= 0.030) {
          addSolvatedIon(lyteDnIonGeos, lyteDnPlugGeos, lx2, -0.110 + (tipY + 0.110) * 0.65, lz2);
        }
      }
    }
  }

  for (var di = 0; di < 8; di++) {
    var da = (di / 8) * Math.PI * 2 + 0.2;
    var dr = 0.36 + (di % 2) * 0.52;
    addSolvatedIon(lyteDnIonGeos, lyteDnPlugGeos, Math.cos(da) * dr, -0.093, Math.sin(da) * dr);
  }

  addMerged(lyteDnGrp, lyteDnSheetGeos, lyteMatMain, false, false);
  addMerged(lyteDnGrp, lyteDnPlugGeos, lyteMatPlug, false, false);
  addMerged(lyteDnGrp, lyteDnIonGeos, lyteMatIon, false, false);

  parts.push({ id: 'alfoil', obj: alfoilGrp, ex: [0, 1.64, 0] });
  parts.push({ id: 'cathode', obj: cathodeGrp, ex: [0, 1.48, 0] });
  parts.push({ id: 'binder', obj: binderGrp, ex: [0, 0.91, 0] });
  parts.push({ id: 'cnt', obj: cntGrp, ex: [0, 0.40, 0] });
  parts.push({ id: 'lyte', obj: lyteUpGrp, ex: [0, 0.02, 0] });
  parts.push({ id: 'ceramic', obj: ceramicGrp, ex: [0, -0.12, 0] });
  parts.push({ id: 'sep', obj: sepGrp, ex: [0, -0.30, 0] });
  parts.push({ id: 'lyte', obj: lyteDnGrp, ex: [0, -0.58, 0] });
  parts.push({ id: 'sei', obj: seiGrp, ex: [0, -0.92, 0] });
  parts.push({ id: 'anode', obj: anodeGrp, ex: [0, -1.45, 0] });
  parts.push({ id: 'cufoil', obj: cufoilGrp, ex: [0, -1.62, 0] });

  return parts;
};
