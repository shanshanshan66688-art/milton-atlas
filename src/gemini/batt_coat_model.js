window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.batt_coat = function (THREE) {
 'use strict';
 var parts = [], PI = Math.PI, HPI = PI * 0.5, TAU = PI * 2;
 function mat(c, m, r, ex) {
  var o = { color: c, metalness: m, roughness: r };
  if (ex) for (var k in ex) o[k] = ex[k];
  return new THREE.MeshStandardMaterial(o);
 }
 var M = {
  fr: mat(0x36404c, 0.38, 0.50), fd: mat(0x232931, 0.42, 0.56),
  pn: mat(0xd8dde2, 0.16, 0.40), pm: mat(0x9aa4b0, 0.26, 0.44),
  st: mat(0xc4ccd4, 0.84, 0.25), sd: mat(0x5e6874, 0.78, 0.34),
  ch: mat(0xe8eef4, 0.96, 0.08), al: mat(0xb8c0ca, 0.74, 0.30),
  ad: mat(0x1f242b, 0.64, 0.34), cu: mat(0xc97b49, 0.88, 0.22, { side: THREE.DoubleSide }),
  br: mat(0xcba44b, 0.86, 0.24), cw: mat(0x1c2026, 0.22, 0.20, { side: THREE.DoubleSide }),
  cd: mat(0x272c33, 0.08, 0.78, { side: THREE.DoubleSide }), rb: mat(0x1a1d22, 0.06, 0.86),
  ru: mat(0x2d5e7a, 0.10, 0.60), gl: mat(0x9fd0e8, 0.12, 0.08, { transparent: true, opacity: 0.34 }),
  ln: mat(0x14283e, 0.32, 0.06), ins: mat(0xc7b896, 0.02, 0.92),
  du: mat(0xb6c0ca, 0.76, 0.32), ac: mat(0x2a6d8a, 0.30, 0.38),
  am: mat(0xd48a20, 0.24, 0.34), rd: mat(0xb83028, 0.20, 0.36),
  gn: mat(0x2e9c54, 0.20, 0.34),
  ld: mat(0xe2f4ff, 0.05, 0.18, { emissive: 0x7ac6ff, emissiveIntensity: 0.85 }),
  sc: mat(0x142434, 0.15, 0.16, { emissive: 0x163d5c, emissiveIntensity: 0.5 })
 };

 class FilletPath extends THREE.Curve {
  constructor(pts, rad) {
   super();
   this.segs = []; this.total = 0;
   var v = [];
   for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
   if (v.length < 2) return;
   var cur = v[0].clone();
   for (var j = 1; j < v.length - 1; j++) {
    var p = v[j], d1 = cur.clone().sub(p), d2 = v[j + 1].clone().sub(p);
    var l1 = d1.length(), l2 = d2.length();
    if (l1 < 1e-5 || l2 < 1e-5) continue;
    var u1 = d1.clone().divideScalar(l1), u2 = d2.clone().divideScalar(l2);
    var ang = Math.acos(Math.max(-1, Math.min(1, u1.dot(u2))));
    if (ang < 0.05 || ang > PI - 0.05) { this.pushLine(cur, p); cur = p.clone(); continue; }
    var th = Math.tan(ang * 0.5), trim = Math.min(rad / th, l1 * 0.46, l2 * 0.46), rr = trim * th;
    var t1 = p.clone().addScaledVector(u1, trim), t2 = p.clone().addScaledVector(u2, trim);
    this.pushLine(cur, t1);
    var bis = u1.clone().add(u2).normalize(), ctr = p.clone().addScaledVector(bis, rr / Math.sin(ang * 0.5));
    var e1 = t1.clone().sub(ctr).normalize(), v2o = t2.clone().sub(ctr);
    var e2 = v2o.clone().addScaledVector(e1, -v2o.dot(e1)).normalize(), sw = PI - ang, alen = rr * sw;
    if (alen > 1e-5) { this.segs.push({ t: 1, o: ctr, e1: e1, e2: e2, r: rr, sw: sw, len: alen, s0: this.total }); this.total += alen; }
    cur = t2;
   }
   this.pushLine(cur, v[v.length - 1]);
  }
  pushLine(a, b) {
   var len = a.distanceTo(b);
   if (len > 1e-5) { this.segs.push({ t: 0, a: a.clone(), b: b.clone(), len: len, s0: this.total }); this.total += len; }
  }
  getPoint(t, target) {
   var out = target || new THREE.Vector3();
   if (!this.segs.length) return out.set(0, 0, 0);
   var s = Math.max(0, Math.min(1, t)) * this.total, sg = this.segs[this.segs.length - 1];
   for (var i = 0; i < this.segs.length; i++) if (s <= this.segs[i].s0 + this.segs[i].len + 1e-6) { sg = this.segs[i]; break; }
   var f = sg.len > 1e-6 ? Math.max(0, Math.min(1, (s - sg.s0) / sg.len)) : 0;
   if (sg.t === 0) return out.copy(sg.a).lerp(sg.b, f);
   var a = f * sg.sw;
   return out.copy(sg.o).addScaledVector(sg.e1, Math.cos(a) * sg.r).addScaledVector(sg.e2, Math.sin(a) * sg.r);
  }
 }

 // Shared Engineering Helpers
 function G(x, y, z, rx, ry, rz) {
  var g = new THREE.Group();
  if (x || y || z) g.position.set(x || 0, y || 0, z || 0);
  if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
  return g;
 }
 function A(p, geo, m, x, y, z, rx, ry, rz) {
  var o = new THREE.Mesh(geo, m);
  if (x || y || z) o.position.set(x || 0, y || 0, z || 0);
  if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0);
  p.add(o);
  return o;
 }
 function B(p, w, h, d, m, x, y, z, rx, ry, rz) { return A(p, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz); }
 function C(p, rt, rb, h, s, m, x, y, z, rx, ry, rz) { return A(p, new THREE.CylinderGeometry(rt, rb, h, s), m, x, y, z, rx, ry, rz); }
 function S(p, r, ws, hs, m, x, y, z) { return A(p, new THREE.SphereGeometry(r, ws, hs), m, x, y, z); }
 function T(p, r, t, rs, ts, m, x, y, z, rx, ry, rz) { return A(p, new THREE.TorusGeometry(r, t, rs, ts), m, x, y, z, rx, ry, rz); }
 function V(p, w, h, d, b, m, x, y, z, rx, ry, rz) {
  var bv = Math.min(b, w * 0.24, h * 0.24, d * 0.24), hw = w * 0.5 - bv, hh = h * 0.5 - bv;
  var sh = new THREE.Shape();
  sh.moveTo(-hw, -hh); sh.lineTo(hw, -hh); sh.lineTo(hw, hh); sh.lineTo(-hw, hh); sh.closePath();
  var g = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 1 });
  g.translate(0, 0, -(d - 2 * bv) * 0.5);
  return A(p, g, m, x, y, z, rx, ry, rz);
 }
 function EX(pts, depth, bev, holes) {
  var sh = new THREE.Shape(), i, j;
  sh.moveTo(pts[0][0], pts[0][1]);
  for (i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
  sh.closePath();
  if (holes) for (i = 0; i < holes.length; i++) {
   var h = holes[i], hl = new THREE.Path();
   if (typeof h[0] === 'number') hl.absarc(h[0], h[1], h[2], 0, TAU, true);
   else { hl.moveTo(h[0][0], h[0][1]); for (j = 1; j < h.length; j++) hl.lineTo(h[j][0], h[j][1]); hl.closePath(); }
   sh.holes.push(hl);
  }
  var opt = bev ? { depth: depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 1, curveSegments: 14 } : { depth: depth, bevelEnabled: false, curveSegments: 12 };
  var g = new THREE.ExtrudeGeometry(sh, opt);
  g.translate(0, 0, -depth * 0.5);
  return g;
 }
 function LVES(r, y0, h0, y1, h1, segs, fl) {
  var pts = [], i, a;
  for (i = 0; i <= 6; i++) { a = -HPI + (i / 6) * HPI; pts.push(new THREE.Vector2(Math.cos(a) * r, y0 + Math.sin(a) * h0)); }
  if (fl) { pts.push(new THREE.Vector2(r, fl[1]), new THREE.Vector2(fl[0], fl[1]), new THREE.Vector2(fl[0], fl[2]), new THREE.Vector2(r, fl[2])); }
  else pts.push(new THREE.Vector2(r, y1));
  for (i = 0; i <= 6; i++) { a = (i / 6) * HPI; pts.push(new THREE.Vector2(Math.cos(a) * r, y1 + Math.sin(a) * h1)); }
  return new THREE.LatheGeometry(pts, segs || 20);
 }
 function H(p, x, y, z, r, h, ax, m) {
  var rx = ax === 'z' ? HPI : 0, rz = ax === 'x' ? HPI : 0;
  C(p, r * 1.35, r * 1.35, h * 0.28, 8, M.sd, x, y, z, rx, 0, rz);
  C(p, r, r, h, 6, m || M.st, x, y, z, rx, 0, rz);
 }
 function BR(p, x, y, z, rad, n, rB, hB, ax, m) {
  for (var i = 0; i < n; i++) {
   var a = (i / n) * TAU, c = Math.cos(a) * rad, s = Math.sin(a) * rad;
   if (ax === 'z') H(p, x + c, y + s, z, rB, hB, 'z', m);
   else if (ax === 'x') H(p, x, y + c, z + s, rB, hB, 'x', m);
   else H(p, x + c, y, z + s, rB, hB, 'y', m);
  }
 }
 function BG(p, x0, y0, z0, nx, ny, dx, dy, rB, hB, pl, m) {
  for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) {
   var u = (i - (nx - 1) * 0.5) * dx, v = (j - (ny - 1) * 0.5) * dy;
   if (pl === 'xy') H(p, x0 + u, y0 + v, z0, rB, hB, 'z', m);
   else if (pl === 'xz') H(p, x0 + u, y0, z0 + v, rB, hB, 'y', m);
   else H(p, x0, y0 + u, z0 + v, rB, hB, 'x', m);
  }
 }
 function FL(p, x, y, z, rO, rI, th, nB, ax, m, bm) {
  var sh = new THREE.Shape(); sh.absarc(0, 0, rO, 0, TAU, false);
  if (rI > 0.002) { var hl = new THREE.Path(); hl.absarc(0, 0, rI, 0, TAU, true); sh.holes.push(hl); }
  var g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: th * 0.14, bevelSize: th * 0.12, bevelSegments: 1, curveSegments: 14 });
  g.translate(0, 0, -th * 0.5);
  A(p, g, m || M.st, x, y, z, ax === 'y' ? HPI : 0, ax === 'x' ? HPI : 0, 0);
  if (nB > 0) BR(p, x, y, z, (rO + Math.max(rI, rO * 0.55)) * 0.52, nB, Math.min(0.006, (rO - rI) * 0.22), th * 1.45, ax, bm || M.sd);
 }
 function GU(p, w, h, th, m, x, y, z, ry) {
  return A(p, EX([[0, 0], [w, 0], [0, h]], th, 0.002), m, x, y, z, 0, ry || 0, 0);
 }
 function RL(p, x, y, r, len, m, endM, shR, shL) {
  var g = G(x, y, 0), capR = r * 0.92;
  C(g, r, r, len, 16, m, 0, 0, 0, HPI);
  C(g, capR, r, 0.006, 14, endM || M.st, 0, 0, len * 0.5 + 0.003, HPI);
  C(g, r, capR, 0.006, 14, endM || M.st, 0, 0, -len * 0.5 - 0.003, HPI);
  C(g, shR || r * 0.34, shR || r * 0.34, shL || len + 0.14, 12, M.st, 0, 0, 0, HPI);
  p.add(g); return g;
 }
 function PL(p, x, y, z, rSh, hBase, m) {
  var g = G(x, y, z), rH = rSh * 1.95, fm = m || M.fr;
  V(g, rH * 2.5, rH * 0.55, 0.036, 0.004, fm, 0, -hBase + rH * 0.275, 0);
  B(g, rH * 1.7, Math.max(0.01, hBase - rH * 0.4), 0.028, fm, 0, -hBase * 0.5, 0);
  C(g, rH, rH, 0.032, 14, fm, 0, 0, 0, HPI);
  C(g, rSh * 1.48, rSh * 1.48, 0.035, 12, M.sd, 0, 0, 0, HPI);
  C(g, rSh * 1.08, rSh * 1.08, 0.038, 10, M.ch, 0, 0, 0, HPI);
  H(g, -rH * 0.96, -hBase + rH * 0.56, 0, 0.0045, 0.010, 'y', M.st);
  H(g, rH * 0.96, -hBase + rH * 0.56, 0, 0.0045, 0.010, 'y', M.st);
  C(g, 0.003, 0.003, 0.010, 6, M.br, 0, rH + 0.004, 0);
  p.add(g); return g;
 }
 function MT(p, x, y, z, r, len, ax, dir, m) {
  var g = G(x, y, z);
  if (ax === 'z') g.rotation.x = dir > 0 ? HPI : -HPI;
  else if (ax === 'x') g.rotation.z = dir > 0 ? -HPI : HPI;
  else if (dir < 0) g.rotation.x = PI;
  C(g, r * 1.16, r * 1.16, 0.014, 14, M.sd, 0, 0.007, 0);
  BR(g, 0, 0.012, 0, r * 1.02, 6, 0.004, 0.012, 'y', M.st);
  C(g, r, r, len * 0.72, 16, m || M.fd, 0, len * 0.38, 0);
  for (var i = 0; i < 8; i++) {
   var a = (i / 8) * TAU;
   B(g, 0.004, len * 0.66, r * 0.24, M.fr, Math.cos(a) * r * 1.02, len * 0.38, Math.sin(a) * r * 1.02, 0, -a, 0);
  }
  C(g, r * 0.92, r, len * 0.22, 14, M.fr, 0, len * 0.85, 0);
  C(g, r * 0.42, r * 0.42, len * 0.14, 10, M.ad, 0, len * 1.01, 0);
  V(g, r * 0.9, len * 0.34, r * 0.68, 0.005, M.fd, r * 1.05, len * 0.40, 0);
  p.add(g); return g;
 }
 function PU(p, x, y, z, r, w, nT, m) {
  var sh = new THREE.Shape(), rO = r + 0.005, rI = r - 0.003;
  for (var i = 0; i < nT; i++) {
   var a0 = (i / nT) * TAU, a1 = ((i + 0.22) / nT) * TAU, a2 = ((i + 0.55) / nT) * TAU, a3 = ((i + 0.77) / nT) * TAU;
   if (i === 0) sh.moveTo(Math.cos(a0) * rI, Math.sin(a0) * rI);
   else sh.lineTo(Math.cos(a0) * rI, Math.sin(a0) * rI);
   sh.lineTo(Math.cos(a1) * rO, Math.sin(a1) * rO);
   sh.lineTo(Math.cos(a2) * rO, Math.sin(a2) * rO);
   sh.lineTo(Math.cos(a3) * rI, Math.sin(a3) * rI);
  }
  sh.closePath();
  var hl = new THREE.Path(); hl.absarc(0, 0, r * 0.36, 0, TAU, true); sh.holes.push(hl);
  var geo = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false });
  geo.translate(0, 0, -w * 0.5);
  A(p, geo, m || M.sd, x, y, z);
  C(p, r + 0.008, r + 0.008, 0.003, 16, M.st, x, y, z + w * 0.52, HPI);
  C(p, r + 0.008, r + 0.008, 0.003, 16, M.st, x, y, z - w * 0.52, HPI);
 }
 function BL(p, x1, y1, r1, x2, y2, r2, z, w, m) {
  var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
  var ang = Math.atan2(dy, dx), da = Math.asin(Math.max(-0.99, Math.min(0.99, (r1 - r2) / d)));
  var t1 = ang + HPI - da, t2 = ang - HPI + da;
  var sh = new THREE.Shape();
  sh.absarc(x1, y1, r1 + 0.006, t1, t2 + TAU, false); sh.absarc(x2, y2, r2 + 0.006, t2, t1, false); sh.closePath();
  var hl = new THREE.Path();
  hl.absarc(x1, y1, r1 + 0.001, t1, t2 + TAU, false); hl.absarc(x2, y2, r2 + 0.001, t2, t1, false); hl.closePath();
  sh.holes.push(hl);
  var g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 12 });
  g.translate(0, 0, z - w * 0.5);
  A(p, g, m || M.rb);
 }
 function DL(p, x, y, z, r, fd) {
  var g = G(x, y, z, 0, fd === 'x' ? HPI : fd === '-x' ? -HPI : fd === '-z' ? PI : 0, 0);
  C(g, r * 0.22, r * 0.22, r * 0.9, 8, M.br, 0, -r * 1.25, 0);
  C(g, r, r, r * 0.45, 14, M.st, 0, 0, 0, HPI);
  C(g, r * 0.86, r * 0.86, r * 0.06, 12, M.pn, 0, 0, r * 0.20, HPI);
  B(g, r * 0.08, r * 0.65, r * 0.04, M.rd, r * 0.12, r * 0.14, r * 0.24, 0, 0, -0.65);
  C(g, r * 0.90, r * 0.90, r * 0.04, 12, M.gl, 0, 0, r * 0.25, HPI);
  p.add(g); return g;
 }
 function VL(p, x, y, z, r, ax, hm) {
  var g = G(x, y, z, ax === 'z' ? HPI : 0, 0, ax === 'x' ? HPI : 0);
  C(g, r * 1.55, r * 1.55, r * 2.8, 12, M.st);
  C(g, r * 1.95, r * 1.95, r * 0.45, 12, M.sd, 0, r * 1.3, 0);
  C(g, r * 1.95, r * 1.95, r * 0.45, 12, M.sd, 0, -r * 1.3, 0);
  C(g, r * 0.45, r * 0.45, r * 1.8, 8, M.br, r * 1.8, 0, 0, 0, 0, HPI);
  V(g, r * 0.45, r * 3.8, r * 0.75, r * 0.1, hm || M.ac, r * 2.75, r * 1.1, 0);
  p.add(g); return g;
 }
 function P(p, pts, rC, rT, segs, m, rings) {
  var cv = new FilletPath(pts, rC);
  var mesh = A(p, new THREE.TubeGeometry(cv, segs, rT, 10, false), m || M.st);
  if (rings) for (var i = 0; i < rings.length; i++) {
   var u = rings[i], pt = cv.getPoint(u), tg = cv.getTangent(u);
   var rg = new THREE.Mesh(new THREE.CylinderGeometry(rT * 1.48, rT * 1.48, rT * 0.9, 12), M.sd);
   rg.position.copy(pt); rg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg);
   p.add(rg);
  }
  return mesh;
 }
 function PC(p, x, y, z, r, lB, lR, ax, dir) {
  var g = G(x, y, z);
  if (ax === 'x') g.rotation.z = dir > 0 ? -HPI : HPI;
  else if (ax === 'z') g.rotation.x = dir > 0 ? HPI : -HPI;
  else if (dir < 0) g.rotation.x = PI;
  C(g, r, r, lB, 12, M.al, 0, lB * 0.5, 0);
  V(g, r * 2.25, 0.012, r * 2.25, 0.002, M.ad, 0, 0.006, 0);
  V(g, r * 2.25, 0.012, r * 2.25, 0.002, M.ad, 0, lB - 0.006, 0);
  for (var i = 0; i < 4; i++) C(g, r * 0.14, r * 0.14, lB, 6, M.st, (i < 2 ? -1 : 1) * r * 0.92, lB * 0.5, (i % 2 === 0 ? -1 : 1) * r * 0.92);
  C(g, r * 0.42, r * 0.42, lR, 10, M.ch, 0, lB + lR * 0.5, 0);
  B(g, r * 1.1, 0.014, r * 0.85, M.sd, 0, lB + lR + 0.006, 0);
  p.add(g); return g;
 }
 function LV(p, x, y, z, w, h, n, fd, m) {
  for (var i = 0; i < n; i++) {
   var yy = y - h * 0.5 + ((i + 0.5) / n) * h;
   if (fd === 'z' || fd === '-z') B(p, w, h / n * 0.55, 0.008, m || M.fd, x, yy, z, fd === 'z' ? 0.45 : -0.45);
   else B(p, 0.008, h / n * 0.55, w, m || M.fd, x, yy, z, 0, 0, fd === 'x' ? -0.45 : 0.45);
  }
 }
 function DC(p, x, y, z0, z1, nL, w, h) {
  for (var i = 0; i < nL; i++) B(p, w, h, Math.abs(z1 - z0) / nL * 0.78, i % 2 === 0 ? M.rb : M.ad, x, y, z0 + (z1 - z0) * ((i + 0.5) / nL));
  var rL = h * 1.65;
  for (var k = 0; k < 6; k++) {
   var a = -HPI + (k / 5) * PI;
   B(p, w * 0.95, h * 0.85, 0.012, M.rb, x, y + rL + Math.sin(a) * rL, z1 + Math.cos(a) * rL, a);
  }
 }
 function jumboRoll(p, x, y, r, coated) {
  var g = G(x, y, 0);
  if (coated) {
   C(g, r, r, 0.308, 24, M.cd, 0, 0, 0, HPI);
   for (var e = -1; e <= 1; e += 2) C(g, r - 0.0005, r - 0.0005, 0.027, 24, M.cu, 0, 0, e * 0.1665, HPI);
  } else C(g, r, r, 0.36, 24, M.cu, 0, 0, 0, HPI);
  for (var s = -1; s <= 1; s += 2) {
   for (var rr = 0.078; rr <= r - 0.012; rr += 0.032) T(g, rr, 0.0018, 6, 20, coated ? M.ad : M.br, 0, 0, s * 0.181);
   C(g, 0.058, 0.058, 0.014, 16, M.sd, 0, 0, s * 0.184, HPI);
   C(g, 0.044, 0.044, 0.042, 14, M.st, 0, 0, s * 0.205, HPI);
   BR(g, 0, 0, s * 0.192, 0.050, 6, 0.0035, 0.008, 'z', M.ch);
  }
  C(g, 0.028, 0.028, 0.66, 14, M.ch, 0, 0, -0.02, HPI);
  p.add(g);
 }
 function beltDrive(p, mx, my, mr, ml, pr1, rx, ry, pr2, nT2, gw, gh, gy, gx) {
  MT(p, mx, my, -0.30, mr, ml, 'z', -1, M.fd);
  PU(p, mx, my, -0.315, pr1, 0.022, 12, M.sd);
  PU(p, rx, ry, -0.315, pr2, 0.022, nT2, M.sd);
  BL(p, rx, ry, pr2, mx, my, pr1, -0.315, 0.020, M.rb);
  B(p, gw, gh, 0.008, M.pm, gx, gy, -0.342);
  LV(p, gx, gy, -0.348, 0.11, gh * 0.62, 6, '-z', M.fd);
 }
 function epcFork(p, x, y, z, horiz) {
  var g = G(x, y, z);
  V(g, horiz ? 0.034 : 0.036, horiz ? 0.046 : 0.052, horiz ? 0.022 : 0.024, 0.003, M.ac, 0, 0, 0.024);
  for (var s = -1; s <= 1; s += 2) {
   if (horiz) B(g, 0.034, 0.012, 0.056, M.ad, 0, s * 0.016, -0.006);
   else B(g, 0.014, 0.044, 0.058, M.ad, s * 0.018, 0, -0.006);
  }
  if (!horiz) C(g, 0.006, 0.006, 0.016, 8, M.am, 0, 0.028, 0.024);
  p.add(g);
 }
 function push(id, obj, ex) { parts.push({ id: id, obj: obj, ex: ex }); }

 // === 1. FRAME: Welded Bed, Rear Electrical Cabinets & Front HMI ===
 var frameBed = G(), bedLen = 3.76;
 for (var s = -1; s <= 1; s += 2) {
  var rz = s * 0.29;
  B(frameBed, bedLen, 0.018, 0.064, M.fr, 0, -0.569, rz);
  B(frameBed, bedLen, 0.018, 0.064, M.fr, 0, -0.691, rz);
  B(frameBed, bedLen, 0.106, 0.016, M.fd, 0, -0.630, rz);
  for (var rx = -1.80; rx <= 1.81; rx += 0.36) B(frameBed, 0.010, 0.106, 0.056, M.fr, rx, -0.630, rz);
  for (var fx = -1.80; fx <= 1.81; fx += 0.45) {
   C(frameBed, 0.032, 0.036, 0.016, 12, M.rb, fx, -0.772, rz);
   C(frameBed, 0.022, 0.026, 0.014, 10, M.sd, fx, -0.758, rz);
   C(frameBed, 0.011, 0.011, 0.056, 8, M.st, fx, -0.728, rz);
   C(frameBed, 0.018, 0.018, 0.010, 6, M.st, fx, -0.710, rz);
  }
 }
 var crossXs = [-1.84, -1.48, -1.16, -0.82, -0.42, 0, 0.42, 0.82, 1.16, 1.48, 1.84];
 for (var ci = 0; ci < crossXs.length; ci++) {
  var cx = crossXs[ci];
  B(frameBed, 0.056, 0.116, 0.52, M.fr, cx, -0.630, 0);
  GU(frameBed, 0.06, 0.06, 0.010, M.fd, cx + 0.028, -0.68, 0.25, -HPI);
  GU(frameBed, 0.06, 0.06, 0.010, M.fd, cx + 0.028, -0.68, -0.25, HPI);
 }
 var stanXs = [-0.77, -0.29, -0.23, 0.23, 0.29, 0.77];
 for (var si = 0; si < stanXs.length; si++) for (var sz = -1; sz <= 1; sz += 2) {
  B(frameBed, 0.048, 0.22, 0.048, M.fr, stanXs[si], -0.45, sz * 0.285);
  B(frameBed, 0.072, 0.012, 0.072, M.fd, stanXs[si], -0.346, sz * 0.285);
  B(frameBed, 0.072, 0.012, 0.072, M.fd, stanXs[si], -0.554, sz * 0.285);
  BG(frameBed, stanXs[si], -0.546, sz * 0.285, 2, 2, 0.052, 0.052, 0.004, 0.008, 'xz', M.st);
 }
 var zoneCs = [-0.53, 0, 0.53];
 for (var zi = 0; zi < 3; zi++) for (var pDir = -1; pDir <= 1; pDir += 2) {
  V(frameBed, 0.42, 0.19, 0.016, 0.004, M.pm, zoneCs[zi], -0.455, pDir * 0.275);
  LV(frameBed, zoneCs[zi] - 0.10, -0.455, pDir * 0.285, 0.14, 0.11, 5, pDir > 0 ? 'z' : '-z', M.fd);
  C(frameBed, 0.008, 0.008, 0.010, 8, M.ad, zoneCs[zi] + 0.16, -0.41, pDir * 0.286, HPI);
 }
 B(frameBed, 3.56, 0.008, 0.056, M.al, 0, -0.556, 0.356);
 B(frameBed, 3.56, 0.024, 0.006, M.al, 0, -0.546, 0.382);
 B(frameBed, 3.56, 0.024, 0.006, M.al, 0, -0.546, 0.330);
 for (var tx = -1.68; tx <= 1.69; tx += 0.42) {
  B(frameBed, 0.016, 0.012, 0.076, M.fd, tx, -0.564, 0.352);
  GU(frameBed, 0.052, 0.052, 0.008, M.fd, tx, -0.616, 0.322, -HPI);
 }
 C(frameBed, 0.007, 0.007, 3.52, 8, M.rb, 0, -0.545, 0.344, 0, 0, HPI);
 C(frameBed, 0.006, 0.006, 3.52, 8, M.am, 0, -0.546, 0.358, 0, 0, HPI);
 C(frameBed, 0.005, 0.005, 3.52, 8, M.ac, 0, -0.547, 0.371, 0, 0, HPI);
 C(frameBed, 0.009, 0.009, 3.44, 10, M.ac, 0, -0.59, -0.345, 0, 0, HPI);
 for (var ax = -1.5; ax <= 1.51; ax += 0.6) C(frameBed, 0.013, 0.013, 0.014, 10, M.st, ax, -0.59, -0.345, 0, 0, HPI);
 C(frameBed, 0.018, 0.016, 0.068, 12, M.gl, -0.92, -0.62, -0.355);
 C(frameBed, 0.018, 0.016, 0.068, 12, M.ad, -0.87, -0.62, -0.355);
 DL(frameBed, -0.87, -0.565, -0.372, 0.016, '-z');
 push('frame', frameBed, [0, -0.55, 0]);

 var frameCabs = G(), cabSpecs = [{ x: -1.52, w: 0.44, tw: 0 }, { x: 1.42, w: 0.48, tw: 1 }];
 for (var k = 0; k < 2; k++) {
  var cs = cabSpecs[k], cg = G(cs.x, 0, -0.64), sgn = k === 0 ? -1 : 1;
  B(cg, cs.w, 0.08, 0.28, M.fd, 0, -0.72, 0);
  B(cg, cs.w * 0.24, 0.036, 0.286, M.rb, -cs.w * 0.26, -0.73, 0);
  B(cg, cs.w * 0.24, 0.036, 0.286, M.rb, cs.w * 0.26, -0.73, 0);
  V(cg, cs.w, 1.02, 0.28, 0.008, M.pn, 0, -0.17, 0);
  for (var d = -1; d <= 1; d += 2) {
   var dw = cs.w * 0.46;
   V(cg, dw, 0.94, 0.018, 0.004, M.pn, d * dw * 0.51, -0.17, 0.142);
   V(cg, dw, 0.94, 0.018, 0.004, M.pn, d * dw * 0.51, -0.17, -0.142);
   for (var hy = -0.52; hy <= 0.19; hy += 0.35) C(cg, 0.005, 0.005, 0.024, 8, M.sd, d * cs.w * 0.485, hy, 0.150);
   B(cg, 0.014, 0.088, 0.016, M.ad, d * 0.028, -0.14, 0.156);
   LV(cg, d * dw * 0.51, -0.46, 0.153, dw * 0.65, 0.16, 6, 'z', M.fd);
  }
  B(cg, 0.044, 0.044, 0.010, M.am, cs.w * 0.34, 0.16, 0.154);
  B(cg, 0.012, 0.032, 0.018, M.rd, cs.w * 0.34, 0.16, 0.164, 0, 0, 0.4);
  V(cg, 0.072, 0.44, 0.18, 0.006, M.pm, sgn * (cs.w * 0.5 + 0.034), -0.02, 0);
  LV(cg, sgn * (cs.w * 0.5 + 0.071), 0.08, 0, 0.12, 0.14, 6, k === 0 ? '-x' : 'x', M.fd);
  LV(cg, sgn * (cs.w * 0.5 + 0.071), -0.12, 0, 0.12, 0.12, 5, k === 0 ? '-x' : 'x', M.fd);
  B(cg, cs.w * 0.85, 0.024, 0.18, M.fr, 0, 0.352, 0);
  for (var lx = -1; lx <= 1; lx += 2) T(cg, 0.014, 0.004, 6, 12, M.st, lx * cs.w * 0.40, 0.372, 0);
  if (cs.tw) {
   C(cg, 0.008, 0.010, 0.14, 10, M.st, 0.14, 0.43, 0.05);
   var tCols = [M.gn, M.am, M.rd];
   for (var ti = 0; ti < 3; ti++) C(cg, 0.024, 0.024, 0.036, 14, tCols[ti], 0.14, 0.52 + ti * 0.04, 0.05);
   C(cg, 0.025, 0.025, 0.012, 14, M.ad, 0.14, 0.625, 0.05);
  }
  P(cg, [[0, -0.66, 0.14], [0, -0.66, 0.28], [0, -0.60, 0.34]], 0.03, 0.016, 12, M.rb);
  frameCabs.add(cg);
 }
 push('frame', frameCabs, [0, -0.22, -0.52]);

 var hmiGrp = G(-0.54, 0, 0.53);
 V(hmiGrp, 0.22, 0.020, 0.20, 0.004, M.fd, 0, -0.75, 0);
 BG(hmiGrp, 0, -0.736, 0, 2, 2, 0.16, 0.14, 0.006, 0.012, 'xz', M.st);
 C(hmiGrp, 0.028, 0.034, 0.74, 12, M.fr, 0, -0.37, 0);
 C(hmiGrp, 0.044, 0.044, 0.032, 12, M.sd, 0, 0.01, 0);
 var head = G(0, 0.12, 0.01, -0.34);
 V(head, 0.30, 0.24, 0.064, 0.008, M.pn);
 V(head, 0.25, 0.155, 0.010, 0.003, M.ad, 0, 0.028, 0.030);
 B(head, 0.228, 0.132, 0.006, M.sc, 0, 0.028, 0.034);
 B(head, 0.09, 0.006, 0.004, M.ac, -0.05, 0.06, 0.038);
 B(head, 0.06, 0.04, 0.004, M.gn, -0.06, 0.01, 0.038);
 B(head, 0.08, 0.05, 0.004, M.am, 0.04, 0.02, 0.038);
 var pbs = [[-0.09, M.gn], [-0.055, M.am], [-0.02, M.ac]];
 for (var pi = 0; pi < 3; pi++) C(head, 0.009, 0.009, 0.012, 10, pbs[pi][1], pbs[pi][0], -0.082, 0.036, HPI);
 C(head, 0.018, 0.018, 0.008, 12, M.am, 0.085, -0.082, 0.034, HPI);
 C(head, 0.014, 0.010, 0.020, 12, M.rd, 0.085, -0.082, 0.046, HPI);
 for (var sh = -1; sh <= 1; sh += 2) P(head, [[sh * 0.15, 0.07, 0], [sh * 0.185, 0.07, 0.01], [sh * 0.185, -0.07, 0.01], [sh * 0.15, -0.07, 0]], 0.014, 0.006, 12, M.st);
 hmiGrp.add(head);
 P(hmiGrp, [[0, -0.68, -0.03], [0, -0.68, -0.17], [0, -0.58, -0.17]], 0.025, 0.012, 12, M.rb);
 push('frame', hmiGrp, [-0.12, -0.22, 0.58]);

 // === 2. UNWIND: Unwinder Turret, Jumbo Roll, Splicing Table & Dancer ===
 var unwindGrp = G();
 var uwGeo = EX([[-1.86, -0.56], [-1.31, -0.56], [-1.31, 0.14], [-1.58, 0.14], [-1.66, 0.04], [-1.84, 0.04], [-1.86, -0.22]], 0.026, 0.004, [[-1.56, -0.36, 0.075], [-1.74, -0.38, 0.055]]);
 for (var us = -1; us <= 1; us += 2) {
  A(unwindGrp, uwGeo, M.fr, 0, 0, us * 0.255);
  B(unwindGrp, 0.58, 0.018, 0.068, M.fd, -1.585, -0.551, us * 0.275);
  BG(unwindGrp, -1.585, -0.538, us * 0.278, 4, 1, 0.15, 0.01, 0.005, 0.010, 'xz', M.st);
  PL(unwindGrp, -1.72, -0.10, us * 0.268, 0.032, 0.08, M.fd);
 }
 C(unwindGrp, 0.016, 0.016, 0.50, 12, M.sd, -1.78, -0.48, 0, HPI);
 C(unwindGrp, 0.016, 0.016, 0.50, 12, M.sd, -1.46, -0.48, 0, HPI);
 jumboRoll(unwindGrp, -1.72, -0.10, 0.180, false);
 beltDrive(unwindGrp, -1.68, -0.34, 0.046, 0.13, 0.032, -1.72, -0.10, 0.068, 20, 0.17, 0.36, -0.22, -1.70);
 // Vacuum Splicing Table & Overhead Clamp Bridge
 V(unwindGrp, 0.17, 0.038, 0.44, 0.004, M.al, -1.47, 0.059, 0);
 B(unwindGrp, 0.006, 0.004, 0.40, M.ad, -1.47, 0.077, 0);
 for (var vz = -0.16; vz <= 0.165; vz += 0.053) {
  C(unwindGrp, 0.004, 0.004, 0.004, 8, M.ad, -1.515, 0.078, vz);
  C(unwindGrp, 0.004, 0.004, 0.004, 8, M.ad, -1.425, 0.078, vz);
 }
 for (var cs2 = -1; cs2 <= 1; cs2 += 2) B(unwindGrp, 0.16, 0.105, 0.024, M.fr, -1.47, 0.132, cs2 * 0.235);
 V(unwindGrp, 0.16, 0.024, 0.49, 0.004, M.fd, -1.47, 0.185, 0);
 for (var cx2 = -1; cx2 <= 1; cx2 += 2) {
  var xx = -1.47 + cx2 * 0.046;
  B(unwindGrp, 0.022, 0.014, 0.42, M.al, xx, 0.112, 0);
  B(unwindGrp, 0.018, 0.006, 0.41, M.rb, xx, 0.103, 0);
  for (var cz2 = -1; cz2 <= 1; cz2 += 2) PC(unwindGrp, xx, 0.195, cz2 * 0.16, 0.011, 0.056, 0.075, 'y', -1);
 }
 RL(unwindGrp, -1.54, 0.058, 0.022, 0.44, M.al, M.st, 0.009, 0.54);
 RL(unwindGrp, -1.40, 0.058, 0.022, 0.44, M.al, M.st, 0.009, 0.54);
 for (var gs = -1; gs <= 1; gs += 2) {
  PL(unwindGrp, -1.54, 0.058, gs * 0.255, 0.009, 0.028, M.sd);
  PL(unwindGrp, -1.40, 0.058, gs * 0.255, 0.009, 0.028, M.sd);
 }
 RL(unwindGrp, -1.356, -0.310, 0.022, 0.44, M.ch, M.st, 0.009, 0.52);
 var armLen = Math.hypot(0.134, -0.060), armAng = Math.atan2(-0.060, 0.134);
 for (var ds = -1; ds <= 1; ds += 2) {
  V(unwindGrp, armLen + 0.03, 0.024, 0.014, 0.003, M.al, -1.423, -0.280, ds * 0.232, 0, 0, armAng);
  C(unwindGrp, 0.018, 0.018, 0.024, 12, M.sd, -1.49, -0.25, ds * 0.238, HPI);
 }
 PC(unwindGrp, -1.42, -0.46, 0.232, 0.015, 0.095, 0.080, 'y', 1);
 epcFork(unwindGrp, -1.355, -0.06, 0.215, false);
 push('unwind', unwindGrp, [-0.78, 0.06, 0]);

 // === 3. BACKROLL: Precision Mirror Backing Drum, Pillow Blocks & Drive ===
 var backGrp = G();
 for (var bs = -1; bs <= 1; bs += 2) {
  var bzs = bs * 0.275;
  V(backGrp, 0.34, 0.30, 0.072, 0.006, M.fr, -1.00, -0.40, bzs);
  B(backGrp, 0.016, 0.26, 0.092, M.fd, -1.11, -0.40, bzs);
  B(backGrp, 0.016, 0.26, 0.092, M.fd, -0.89, -0.40, bzs);
  B(backGrp, 0.38, 0.020, 0.094, M.fd, -1.00, -0.55, bzs);
  BG(backGrp, -1.00, -0.535, bzs, 4, 1, 0.10, 0.01, 0.006, 0.012, 'xz', M.st);
  V(backGrp, 0.24, 0.28, 0.066, 0.006, M.fd, -1.00, -0.11, bzs);
  C(backGrp, 0.088, 0.088, 0.068, 16, M.fr, -1.00, 0.030, bzs, HPI);
  B(backGrp, 0.22, 0.004, 0.072, M.ad, -1.00, 0.030, bzs);
  for (var bx = -1; bx <= 1; bx += 2) H(backGrp, -1.00 + bx * 0.092, 0.125, bzs, 0.008, 0.018, 'y', M.st);
  C(backGrp, 0.066, 0.066, 0.074, 16, M.sd, -1.00, 0.030, bzs, HPI);
  C(backGrp, 0.050, 0.050, 0.078, 14, M.ch, -1.00, 0.030, bzs, HPI);
  BR(backGrp, -1.00, 0.030, bzs + bs * 0.038, 0.076, 6, 0.004, 0.008, 'z', M.st);
  P(backGrp, [[-1.00, 0.12, bzs], [-1.00, 0.15, bzs + bs * 0.02], [-0.90, 0.15, bzs + bs * 0.02]], 0.012, 0.004, 10, M.br);
 }
 B(backGrp, 0.06, 0.055, 0.50, M.fd, -1.12, -0.51, 0);
 B(backGrp, 0.06, 0.055, 0.50, M.fd, -0.88, -0.51, 0);
 RL(backGrp, -1.020, -0.310, 0.022, 0.44, M.al, M.st, 0.009, 0.55);
 var drum = G(-1.00, 0.030, 0);
 C(drum, 0.145, 0.145, 0.44, 28, M.ch, 0, 0, 0, HPI);
 for (var ds2 = -1; ds2 <= 1; ds2 += 2) {
  C(drum, 0.132, 0.145, 0.010, 20, M.st, 0, 0, ds2 * 0.225, HPI);
  C(drum, 0.108, 0.108, 0.014, 16, M.sd, 0, 0, ds2 * 0.226, HPI);
  BR(drum, 0, 0, ds2 * 0.232, 0.120, 8, 0.0045, 0.008, 'z', M.ch);
 }
 C(drum, 0.044, 0.044, 0.72, 16, M.st, 0, 0, -0.04, HPI);
 backGrp.add(drum);
 C(backGrp, 0.056, 0.056, 0.048, 14, M.al, -1.00, 0.030, -0.338, HPI);
 MT(backGrp, -1.00, 0.030, -0.362, 0.076, 0.115, 'z', -1, M.fd);
 C(backGrp, 0.036, 0.036, 0.032, 14, M.ac, -1.00, 0.030, -0.495, HPI);
 var doc = G(-0.885, -0.088, 0, 0, 0, 0.72);
 V(doc, 0.022, 0.034, 0.45, 0.003, M.al);
 B(doc, 0.005, 0.026, 0.43, M.ru, -0.014, 0.010, 0);
 B(doc, 0.028, 0.018, 0.46, M.st, 0.018, -0.016, 0);
 for (var dz = -0.18; dz <= 0.185; dz += 0.09) C(doc, 0.006, 0.006, 0.020, 8, M.br, 0.018, 0.010, dz, 0, 0, HPI);
 backGrp.add(doc);
 push('backroll', backGrp, [-0.36, -0.18, -0.22]);

 // === 4. DIE: Slot-Die Extrusion Head (Stage, Lower Block, Shim, Upper Block) ===
 var dieStage = G();
 for (var st = -1; st <= 1; st += 2) {
  V(dieStage, 0.22, 0.056, 0.036, 0.004, M.fr, -1.24, -0.18, st * 0.245);
  BG(dieStage, -1.16, -0.18, st * 0.264, 2, 2, 0.035, 0.032, 0.0045, 0.010, 'xy', M.st);
  var lrz = st * 0.165;
  B(dieStage, 0.175, 0.014, 0.016, M.ch, -1.255, -0.127, lrz);
  V(dieStage, 0.044, 0.020, 0.032, 0.003, M.ac, -1.29, -0.114, lrz);
  V(dieStage, 0.044, 0.020, 0.032, 0.003, M.ac, -1.21, -0.114, lrz);
  V(dieStage, 0.12, 0.034, 0.036, 0.003, M.sd, -1.24, -0.063, st * 0.175);
  C(dieStage, 0.012, 0.012, 0.032, 10, M.br, -1.315, -0.063, st * 0.175, 0, 0, HPI);
  C(dieStage, 0.007, 0.007, 0.045, 8, M.ch, -1.335, -0.063, st * 0.175, 0, 0, HPI);
 }
 V(dieStage, 0.19, 0.036, 0.46, 0.004, M.fd, -1.255, -0.152, 0);
 C(dieStage, 0.009, 0.009, 0.20, 12, M.ch, -1.26, -0.116, 0, 0, 0, HPI);
 for (var thX = -1.33; thX <= -1.19; thX += 0.016) T(dieStage, 0.0095, 0.0014, 6, 10, M.sd, thX, -0.116, 0, 0, HPI);
 C(dieStage, 0.018, 0.018, 0.036, 12, M.br, -1.245, -0.116, 0, 0, 0, HPI);
 MT(dieStage, -1.355, -0.116, 0, 0.022, 0.068, 'x', -1, M.ad);
 V(dieStage, 0.145, 0.024, 0.42, 0.004, M.al, -1.245, -0.092, 0);
 push('die', dieStage, [-0.48, -0.20, 0.34]);

 var dieLo = G();
 A(dieLo, EX([[-1.280, -0.044], [-1.210, -0.044], [-1.150, 0.016], [-1.150, 0.028], [-1.280, 0.028]], 0.42, 0.0025), M.ch);
 var cavGeo = EX([[-1.258, -0.022], [-1.218, -0.155], [-1.200, -0.155], [-1.236, -0.010], [-1.236, 0.010], [-1.200, 0.155], [-1.218, 0.155], [-1.258, 0.022]], 0.003, 0);
 cavGeo.rotateX(HPI);
 A(dieLo, cavGeo, M.sd, 0, 0.0283, 0);
 B(dieLo, 0.046, 0.002, 0.31, M.ad, -1.178, 0.0292, 0);
 C(dieLo, 0.010, 0.010, 0.004, 12, M.rb, -1.246, 0.0295, 0);
 B(dieLo, 0.003, 0.002, 0.36, M.rb, -1.266, 0.0298, 0);
 C(dieLo, 0.004, 0.004, 0.014, 8, M.st, -1.262, 0.034, -0.188);
 C(dieLo, 0.004, 0.004, 0.014, 8, M.st, -1.262, 0.034, 0.188);
 C(dieLo, 0.016, 0.016, 0.042, 12, M.st, -1.245, -0.010, 0.228, HPI);
 FL(dieLo, -1.245, -0.010, 0.246, 0.024, 0.012, 0.008, 4, 'z', M.st);
 VL(dieLo, -1.245, -0.010, -0.236, 0.010, 'z', M.rd);
 DL(dieLo, -1.286, -0.008, 0.08, 0.018, '-x');
 push('die', dieLo, [-0.52, -0.02, 0.56]);

 var dieShim = G(), shHoles = [];
 for (var shz = -0.185; shz <= 0.186; shz += 0.04625) shHoles.push([-1.258, shz, 0.0055]);
 var shGeo = EX([[-1.276, -0.205], [-1.151, -0.205], [-1.151, -0.155], [-1.236, -0.155], [-1.236, 0.155], [-1.151, 0.155], [-1.151, 0.205], [-1.276, 0.205]], 0.003, 0, shHoles);
 shGeo.rotateX(HPI);
 A(dieShim, shGeo, M.br, 0, 0.030, 0);
 push('die', dieShim, [-0.56, 0.24, 0.68]);

 var dieHi = G();
 A(dieHi, EX([[-1.280, 0.032], [-1.150, 0.032], [-1.150, 0.044], [-1.210, 0.104], [-1.280, 0.104]], 0.42, 0.0025), M.ch);
 for (var dbz = -0.185; dbz <= 0.186; dbz += 0.04625) {
  C(dieHi, 0.0075, 0.0075, 0.012, 10, M.ad, -1.256, 0.109, dbz);
  C(dieHi, 0.004, 0.004, 0.014, 6, M.st, -1.256, 0.110, dbz);
 }
 for (var mbi = -3; mbi <= 3; mbi++) {
  var mg = G(-1.182, 0.076, mbi * 0.050, 0, 0, -0.785);
  C(mg, 0.008, 0.008, 0.018, 10, M.sd, 0, 0.009, 0);
  C(mg, 0.0095, 0.0095, 0.020, 10, M.br, 0, 0.026, 0);
  C(mg, 0.005, 0.005, 0.016, 8, M.ch, 0, 0.042, 0);
  dieHi.add(mg);
 }
 for (var ey = -1; ey <= 1; ey += 2) {
  T(dieHi, 0.011, 0.0032, 6, 12, M.st, -1.228, 0.118, ey * 0.145);
  C(dieHi, 0.009, 0.009, 0.016, 10, M.ac, -1.228, 0.110, ey * 0.065);
 }
 push('die', dieHi, [-0.52, 0.48, 0.56]);

 // === 5. TANK: Slurry Mixing Tank, Screw Pump, Duplex Filter & Piping ===
 var tankGrp = G();
 V(tankGrp, 0.52, 0.036, 0.38, 0.004, M.st, -1.06, -0.718, 0.63);
 B(tankGrp, 0.52, 0.016, 0.010, M.sd, -1.06, -0.692, 0.815);
 B(tankGrp, 0.52, 0.016, 0.010, M.sd, -1.06, -0.692, 0.445);
 for (var sx = -1; sx <= 1; sx += 2) for (var sz2 = -1; sz2 <= 1; sz2 += 2)
  C(tankGrp, 0.022, 0.024, 0.024, 10, M.rb, -1.06 + sx * 0.22, -0.748, 0.63 + sz2 * 0.155);
 A(tankGrp, LVES(0.138, -0.51, 0.075, 0.125, 0.062, 20, [0.158, 0.10, 0.125]), M.st, -1.17, 0, 0.64);
 C(tankGrp, 0.143, 0.143, 0.42, 18, M.sd, -1.17, -0.22, 0.64);
 C(tankGrp, 0.1445, 0.1445, 0.39, 18, M.st, -1.17, -0.22, 0.64);
 BR(tankGrp, -1.17, 0.114, 0.64, 0.148, 10, 0.0045, 0.028, 'y', M.sd);
 for (var li = 0; li < 3; li++) {
  var la = (li / 3) * TAU + 0.5, lx2 = -1.17 + Math.cos(la) * 0.125, lz = 0.64 + Math.sin(la) * 0.125;
  C(tankGrp, 0.015, 0.015, 0.32, 10, M.sd, lx2, -0.54, lz);
  C(tankGrp, 0.026, 0.026, 0.010, 10, M.st, lx2, -0.695, lz);
 }
 C(tankGrp, 0.044, 0.052, 0.056, 14, M.sd, -1.17, 0.21, 0.64);
 FL(tankGrp, -1.17, 0.19, 0.64, 0.062, 0.022, 0.010, 6, 'y', M.st);
 MT(tankGrp, -1.17, 0.238, 0.64, 0.044, 0.145, 'y', 1, M.fd);
 C(tankGrp, 0.036, 0.036, 0.032, 14, M.st, -1.24, 0.175, 0.71);
 BR(tankGrp, -1.24, 0.192, 0.71, 0.030, 4, 0.004, 0.012, 'y', M.am);
 C(tankGrp, 0.026, 0.026, 0.026, 12, M.sd, -1.10, 0.175, 0.71);
 C(tankGrp, 0.018, 0.018, 0.028, 12, M.gl, -1.10, 0.178, 0.71);
 DL(tankGrp, -1.12, 0.23, 0.56, 0.020, 'z');
 C(tankGrp, 0.008, 0.008, 0.075, 8, M.ac, -1.23, 0.21, 0.57);
 // Progressive-Cavity Screw Pump
 var pump = G(-0.95, -0.58, 0.55);
 V(pump, 0.075, 0.076, 0.072, 0.006, M.st, -0.055, 0, 0);
 C(pump, 0.034, 0.034, 0.135, 14, M.ac, 0.045, 0, 0, 0, 0, HPI);
 for (var sr = -0.01; sr <= 0.105; sr += 0.022) C(pump, 0.038, 0.038, 0.007, 14, M.sd, sr, 0, 0, 0, 0, HPI);
 FL(pump, -0.020, 0, 0, 0.046, 0.024, 0.010, 6, 'x', M.st);
 FL(pump, 0.112, 0, 0, 0.046, 0.024, 0.010, 6, 'x', M.st);
 C(pump, 0.030, 0.030, 0.055, 12, M.sd, -0.115, 0, 0, 0, 0, HPI);
 MT(pump, -0.145, 0, 0, 0.038, 0.11, 'x', -1, M.fd);
 B(pump, 0.028, 0.088, 0.068, M.fr, -0.055, -0.076, 0);
 B(pump, 0.028, 0.088, 0.068, M.fr, 0.085, -0.076, 0);
 tankGrp.add(pump);
 // Duplex Filter, Damper & Coriolis Flowmeter
 for (var fi = 0; fi < 2; fi++) {
  var fx2 = -0.96 + fi * 0.105;
  C(tankGrp, 0.038, 0.038, 0.34, 16, M.st, fx2, -0.46, 0.73);
  S(tankGrp, 0.038, 14, 10, M.st, fx2, -0.29, 0.73);
  FL(tankGrp, fx2, -0.32, 0.73, 0.048, 0.034, 0.010, 6, 'y', M.sd);
  C(tankGrp, 0.022, 0.028, 0.065, 12, M.sd, fx2, -0.66, 0.73);
  VL(tankGrp, fx2, -0.23, 0.73, 0.008, 'y', M.am);
 }
 DL(tankGrp, -0.908, -0.36, 0.785, 0.018, 'z');
 S(tankGrp, 0.044, 14, 10, M.st, -0.96, -0.30, 0.49);
 C(tankGrp, 0.018, 0.024, 0.045, 10, M.sd, -0.96, -0.355, 0.49);
 DL(tankGrp, -0.96, -0.235, 0.49, 0.015, 'z');
 P(tankGrp, [[-1.02, -0.20, 0.48], [-1.02, -0.11, 0.48], [-1.09, -0.11, 0.48], [-1.09, -0.20, 0.48]], 0.018, 0.009, 14, M.st);
 V(tankGrp, 0.068, 0.052, 0.048, 0.005, M.ac, -1.055, -0.075, 0.48);
 P(tankGrp, [[-1.17, -0.585, 0.64], [-1.17, -0.645, 0.64], [-1.005, -0.645, 0.64], [-1.005, -0.58, 0.55]], 0.024, 0.014, 18, M.st, [0.18, 0.82]);
 VL(tankGrp, -1.09, -0.645, 0.64, 0.012, 'x', M.ac);
 P(tankGrp, [[-0.83, -0.58, 0.55], [-0.83, -0.58, 0.73], [-0.96, -0.58, 0.73]], 0.022, 0.013, 16, M.st, [0.35, 0.75]);
 P(tankGrp, [[-0.855, -0.38, 0.73], [-0.96, -0.38, 0.73], [-0.96, -0.38, 0.49], [-1.02, -0.20, 0.48]], 0.022, 0.012, 18, M.st, [0.4, 0.8]);
 P(tankGrp, [[-1.09, -0.20, 0.48], [-1.14, -0.010, 0.48], [-1.245, -0.010, 0.48], [-1.245, -0.010, 0.252]], 0.028, 0.012, 20, M.st, [0.25, 0.65, 0.96]);
 VL(tankGrp, -1.245, -0.010, 0.38, 0.010, 'z', M.ac);
 P(tankGrp, [[-0.96, -0.38, 0.49], [-0.96, 0.16, 0.49], [-1.12, 0.16, 0.58], [-1.12, 0.12, 0.58]], 0.024, 0.009, 18, M.sd, [0.3, 0.75]);
 push('tank', tankGrp, [-0.42, -0.06, 0.92]);

 // === 6. OVEN: 3-Zone Flotation Drying Oven (Base, Lower/Upper Nozzles, 3 Lids) ===
 var zCenters = [-0.54, 0, 0.54], zLen = 0.515, ovenBase = G();
 for (var oz = 0; oz < 3; oz++) {
  var zc = zCenters[oz];
  V(ovenBase, zLen, 0.30, 0.64, 0.008, M.pn, zc, -0.19, 0);
  B(ovenBase, zLen - 0.04, 0.022, 0.56, M.ins, zc, -0.032, 0);
  for (var os = -1; os <= 1; os += 2) {
   V(ovenBase, zLen, 0.36, 0.044, 0.005, M.pn, zc, 0.145, os * 0.298);
   B(ovenBase, zLen - 0.01, 0.34, 0.008, M.st, zc, 0.145, os * 0.272);
   B(ovenBase, zLen, 0.008, 0.022, M.rb, zc, 0.328, os * 0.298);
   B(ovenBase, 0.018, 0.64, 0.014, M.pm, zc - 0.24, -0.01, os * 0.322);
   B(ovenBase, 0.018, 0.64, 0.014, M.pm, zc + 0.24, -0.01, os * 0.322);
  }
  V(ovenBase, 0.30, 0.19, 0.014, 0.004, M.pm, zc, -0.19, 0.324);
  for (var lh = -1; lh <= 1; lh += 2) B(ovenBase, 0.012, 0.032, 0.014, M.ad, zc + lh * 0.12, -0.19, 0.334);
  for (var hi = -2; hi <= 2; hi++) C(ovenBase, 0.010, 0.010, 0.44, 10, M.cu, zc + hi * 0.08, -0.008, 0, HPI);
  C(ovenBase, 0.038, 0.038, 0.028, 14, M.du, zc, 0.24, -0.322, HPI);
  FL(ovenBase, zc, 0.24, -0.332, 0.052, 0.036, 0.008, 6, 'z', M.st);
  C(ovenBase, 0.034, 0.034, 0.028, 14, M.du, zc, -0.18, -0.322, HPI);
  FL(ovenBase, zc, -0.18, -0.332, 0.048, 0.032, 0.008, 6, 'z', M.st);
  RL(ovenBase, zc - 0.14, 0.155, 0.018, 0.44, M.al, M.st, 0.007, 0.65);
  RL(ovenBase, zc + 0.14, 0.155, 0.018, 0.44, M.al, M.st, 0.007, 0.65);
  PC(ovenBase, zc - 0.235, -0.16, 0.338, 0.011, 0.22, 0.26, 'y', 1);
 }
 for (var j2 = -1; j2 <= 1; j2 += 2) {
  var xxj = j2 * 0.27;
  B(ovenBase, 0.024, 0.45, 0.66, M.fd, xxj, -0.115, 0);
  for (var js = -1; js <= 1; js += 2) {
   B(ovenBase, 0.024, 0.24, 0.064, M.fd, xxj, 0.21, js * 0.298);
   BG(ovenBase, xxj, 0.02, js * 0.332, 1, 4, 0.01, 0.15, 0.004, 0.010, 'xy', M.st);
  }
  var xe = j2 * 0.808;
  V(ovenBase, 0.032, 0.49, 0.64, 0.004, M.fr, xe, -0.095, 0);
  V(ovenBase, 0.032, 0.125, 0.64, 0.004, M.fr, xe, 0.265, 0);
  B(ovenBase, 0.044, 0.008, 0.46, M.st, xe, 0.150, 0);
  B(ovenBase, 0.044, 0.008, 0.46, M.st, xe, 0.202, 0);
 }
 push('oven', ovenBase, [0, -0.18, 0]);

 var lowNoz = G(), loNozGeo = EX([[-0.026, 0], [0.026, 0], [0.015, 0.072], [-0.015, 0.072]], 0.43, 0);
 for (var nz = 0; nz < 3; nz++) {
  var zcn = zCenters[nz];
  for (var ms = -1; ms <= 1; ms += 2) V(lowNoz, 0.47, 0.068, 0.036, 0.003, M.du, zcn, 0.042, ms * 0.234);
  for (var ni = 0; ni < 6; ni++) {
   var nx = zcn - 0.20 + ni * 0.080;
   A(lowNoz, loNozGeo, M.st, nx, 0.074, 0);
   B(lowNoz, 0.005, 0.004, 0.40, M.ad, nx - 0.007, 0.147, 0);
   B(lowNoz, 0.005, 0.004, 0.40, M.ad, nx + 0.007, 0.147, 0);
  }
 }
 push('oven', lowNoz, [0, -0.06, 0.48]);

 var hiNoz = G(), hiNozGeo = EX([[-0.024, 0], [0.024, 0], [0.010, -0.066], [-0.010, -0.066]], 0.43, 0);
 for (var uz = 0; uz < 3; uz++) {
  var zcu = zCenters[uz];
  V(hiNoz, 0.48, 0.048, 0.48, 0.004, M.du, zcu, 0.292, 0);
  for (var dm = -1; dm <= 1; dm += 2) {
   C(hiNoz, 0.006, 0.006, 0.036, 8, M.br, zcu + dm * 0.14, 0.292, 0.252, HPI);
   B(hiNoz, 0.006, 0.030, 0.006, M.am, zcu + dm * 0.14, 0.304, 0.266);
  }
  for (var ui = 0; ui < 6; ui++) {
   var ux = zcu - 0.20 + ui * 0.080;
   A(hiNoz, hiNozGeo, M.st, ux, 0.268, 0);
   B(hiNoz, 0.006, 0.004, 0.40, M.ad, ux, 0.201, 0);
  }
  B(hiNoz, 0.44, 0.005, 0.44, M.sd, zcu, 0.266, 0);
 }
 push('oven', hiNoz, [0, 0.38, 0.14]);

 var lidEx = [[-0.18, 0.82, 0], [0, 0.86, 0], [0.18, 0.82, 0]];
 for (var lz2 = 0; lz2 < 3; lz2++) {
  var lid = G(zCenters[lz2], 0, 0);
  V(lid, zLen, 0.156, 0.64, 0.012, M.pn, 0, 0.412, 0);
  B(lid, zLen - 0.05, 0.024, 0.54, M.ins, 0, 0.336, 0);
  V(lid, 0.24, 0.092, 0.016, 0.003, M.sd, 0, 0.412, 0.322);
  B(lid, 0.20, 0.064, 0.020, M.gl, 0, 0.412, 0.324);
  BG(lid, 0, 0.412, 0.331, 4, 2, 0.068, 0.076, 0.003, 0.006, 'xy', M.st);
  for (var tl = -1; tl <= 1; tl += 2) {
   V(lid, zLen - 0.03, 0.022, 0.056, 0.003, M.pm, 0, 0.498, tl * 0.19);
   B(lid, zLen - 0.04, 0.010, 0.024, M.st, 0, 0.330, tl * 0.255);
   B(lid, 0.020, 0.044, 0.020, M.ad, tl * 0.18, 0.352, 0.328);
   B(lid, 0.012, 0.036, 0.010, M.am, tl * 0.18, 0.360, 0.340, -0.35);
   C(lid, 0.012, 0.012, 0.044, 10, M.sd, tl * 0.18, 0.342, -0.326, 0, 0, HPI);
   T(lid, 0.012, 0.0035, 6, 12, M.st, tl * 0.20, 0.506, 0);
  }
  C(lid, 0.012, 0.012, 0.045, 10, M.ac, -0.10, 0.512, 0);
  DL(lid, 0.10, 0.535, 0.02, 0.020, 'z');
  push('oven', lid, lidEx[lz2]);
 }

 // === 7. NMP: Solvent Recovery Tower, Condenser, Blower & Ducts ===
 var nmpGrp = G();
 V(nmpGrp, 1.12, 0.046, 0.38, 0.005, M.fr, 0.12, -0.725, -0.65);
 for (var nx2 = -0.38; nx2 <= 0.64; nx2 += 0.34) for (var nz3 = -1; nz3 <= 1; nz3 += 2)
  C(nmpGrp, 0.024, 0.026, 0.026, 10, M.rb, nx2, -0.760, -0.65 + nz3 * 0.155);
 var tw = G(0.22, 0, -0.66);
 A(tw, LVES(0.152, -0.50, 0.072, 0.78, 0.075, 20), M.st);
 var flYs = [-0.42, -0.04, 0.34, 0.72];
 for (var fi2 = 0; fi2 < 4; fi2++) FL(tw, 0, flYs[fi2], 0, 0.184, 0.148, 0.020, 10, 'y', M.sd, M.st);
 for (var tli = 0; tli < 4; tli++) {
  var tla = (tli / 4) * TAU + PI * 0.25, tlx = Math.cos(tla) * 0.135, tlz = Math.sin(tla) * 0.135;
  C(tw, 0.016, 0.016, 0.28, 10, M.fd, tlx, -0.57, tlz);
  C(tw, 0.028, 0.028, 0.012, 10, M.fr, tlx, -0.70, tlz);
 }
 C(tw, 0.056, 0.056, 0.055, 14, M.sd, 0, 0.14, -0.155, HPI);
 FL(tw, 0, 0.14, -0.182, 0.072, 0.004, 0.014, 6, 'z', M.st);
 C(tw, 0.032, 0.032, 0.036, 14, M.sd, -0.152, 0.52, 0, 0, 0, HPI);
 C(tw, 0.022, 0.022, 0.040, 14, M.gl, -0.155, 0.52, 0, 0, 0, HPI);
 C(tw, 0.008, 0.008, 0.34, 8, M.gl, 0.188, -0.24, 0.04);
 B(tw, 0.005, 0.34, 0.012, M.ac, 0.178, -0.24, 0.04);
 VL(tw, 0.172, -0.09, 0.04, 0.007, 'x', M.rd);
 VL(tw, 0.172, -0.39, 0.04, 0.007, 'x', M.rd);
 C(tw, 0.048, 0.052, 0.13, 14, M.du, 0, 0.89, 0);
 FL(tw, 0, 0.945, 0, 0.068, 0.046, 0.012, 6, 'y', M.sd);
 for (var ls = -1; ls <= 1; ls += 2) C(tw, 0.007, 0.007, 1.44, 8, M.am, ls * 0.055, 0.04, -0.195);
 for (var ly = -0.60; ly <= 0.72; ly += 0.12) C(tw, 0.005, 0.005, 0.11, 6, M.am, 0, ly, -0.195, 0, 0, HPI);
 T(tw, 0.188, 0.007, 6, 20, M.am, 0, 0.85, 0, HPI);
 for (var rp = 0; rp < 6; rp++) {
  var ra = (rp / 6) * TAU;
  C(tw, 0.006, 0.006, 0.13, 6, M.am, Math.cos(ra) * 0.188, 0.785, Math.sin(ra) * 0.188);
 }
 nmpGrp.add(tw);
 // Shell-and-Tube Condenser & Condensate Drum
 C(nmpGrp, 0.102, 0.102, 0.72, 18, M.ac, -0.18, -0.12, -0.66);
 FL(nmpGrp, -0.18, 0.24, -0.66, 0.126, 0.004, 0.018, 8, 'y', M.st);
 FL(nmpGrp, -0.18, -0.48, -0.66, 0.126, 0.004, 0.018, 8, 'y', M.st);
 for (var cy2 = -0.38; cy2 <= 0.16; cy2 += 0.09) C(nmpGrp, 0.112, 0.112, 0.010, 16, M.sd, -0.18, cy2, -0.66);
 B(nmpGrp, 0.18, 0.22, 0.14, M.fd, -0.18, -0.59, -0.66);
 VL(nmpGrp, -0.32, 0.14, -0.66, 0.012, 'x', M.ac);
 VL(nmpGrp, -0.32, -0.36, -0.66, 0.012, 'x', M.ac);
 DL(nmpGrp, -0.18, 0.06, -0.545, 0.022, 'z');
 C(nmpGrp, 0.062, 0.062, 0.26, 14, M.st, -0.20, -0.60, -0.51, 0, 0, HPI);
 S(nmpGrp, 0.062, 12, 10, M.st, -0.33, -0.60, -0.51);
 S(nmpGrp, 0.062, 12, 10, M.st, -0.07, -0.60, -0.51);
 MT(nmpGrp, 0.03, -0.63, -0.51, 0.028, 0.085, 'x', 1, M.fd);
 // Centrifugal Exhaust Blower with Spiral Volute
 var blw = G(0.53, -0.48, -0.65), vPts = [];
 for (var vi = 0; vi <= 18; vi++) {
  var va = (vi / 18) * PI * 1.65, vr = 0.088 + (vi / 18) * 0.044;
  vPts.push([Math.cos(va) * vr, Math.sin(va) * vr]);
 }
 vPts.push([0.132, 0.16], [0.055, 0.16], [0.055, 0.088]);
 A(blw, EX(vPts, 0.11, 0.005), M.du);
 FL(blw, 0.094, 0.16, 0, 0.052, 0.036, 0.012, 6, 'y', M.sd);
 C(blw, 0.056, 0.068, 0.044, 14, M.rb, 0, 0, 0.072, HPI);
 B(blw, 0.22, 0.12, 0.14, M.fd, 0, -0.155, 0);
 MT(blw, 0, -0.02, -0.06, 0.056, 0.145, 'z', -1, M.fr);
 nmpGrp.add(blw);
 // Ductwork Network Connecting All 3 Oven Zones
 P(nmpGrp, [[-0.54, 0.52, -0.44], [0.54, 0.52, -0.44]], 0.04, 0.044, 18, M.du, [0.02, 0.35, 0.65, 0.98]);
 for (var bi = 0; bi < 3; bi++) {
  var bx3 = zCenters[bi];
  P(nmpGrp, [[bx3, 0.24, -0.335], [bx3, 0.24, -0.44], [bx3, 0.52, -0.44]], 0.036, 0.034, 16, M.du, [0.12, 0.82]);
  VL(nmpGrp, bx3, 0.38, -0.44, 0.020, 'y', M.am);
  P(nmpGrp, [[bx3, -0.18, -0.43], [bx3, -0.18, -0.335]], 0.015, 0.030, 8, M.du, [0.5]);
 }
 P(nmpGrp, [[-0.18, 0.52, -0.44], [-0.18, 0.52, -0.66], [-0.18, 0.24, -0.66]], 0.045, 0.042, 16, M.du, [0.25, 0.85]);
 P(nmpGrp, [[-0.18, -0.38, -0.66], [0.04, -0.38, -0.66], [0.07, -0.30, -0.66]], 0.035, 0.036, 14, M.du, [0.5]);
 P(nmpGrp, [[0.36, 0.66, -0.66], [0.53, 0.66, -0.66], [0.53, -0.48, -0.55], [0.53, -0.48, -0.58]], 0.055, 0.038, 22, M.du, [0.15, 0.55, 0.88]);
 P(nmpGrp, [[0.624, -0.32, -0.65], [0.624, -0.18, -0.65], [0.624, -0.18, -0.43], [-0.54, -0.18, -0.43]], 0.045, 0.036, 24, M.du, [0.12, 0.45, 0.72, 0.96]);
 push('nmp', nmpGrp, [0.06, 0.22, -0.82]);

 // === 8. GAUGE: Areal Density Thickness Gauge (O-Frame Scanning Gantry) ===
 var gaugeGrp = G(0.97, 0, 0);
 for (var gp = -1; gp <= 1; gp += 2) {
  V(gaugeGrp, 0.16, 0.51, 0.10, 0.006, M.fr, 0, -0.495, gp * 0.315);
  V(gaugeGrp, 0.20, 0.024, 0.14, 0.004, M.fd, 0, -0.752, gp * 0.315);
  BG(gaugeGrp, 0, -0.735, gp * 0.315, 2, 2, 0.14, 0.09, 0.005, 0.010, 'xz', M.st);
  V(gaugeGrp, 0.11, 0.54, 0.014, 0.003, M.pm, 0, 0.165, gp * 0.376);
  BG(gaugeGrp, 0, 0.165, gp * 0.384, 2, 3, 0.07, 0.18, 0.003, 0.006, 'xy', M.st);
  C(gaugeGrp, 0.008, 0.008, 0.50, 10, M.ch, gp * 0.042, 0.405, 0, HPI);
  C(gaugeGrp, 0.008, 0.008, 0.50, 10, M.ch, gp * 0.042, -0.065, 0, HPI);
 }
 B(gaugeGrp, 0.09, 0.065, 0.56, M.fd, 0, -0.64, 0);
 var ofGeo = EX([[-0.37, -0.24], [0.37, -0.24], [0.37, 0.57], [-0.37, 0.57]], 0.155, 0.008, [[[-0.245, -0.085], [0.245, -0.085], [0.245, 0.425], [-0.245, 0.425]]]);
 ofGeo.rotateY(HPI);
 A(gaugeGrp, ofGeo, M.pn);
 B(gaugeGrp, 0.175, 0.022, 0.74, M.ac, 0, 0.54, 0);
 B(gaugeGrp, 0.175, 0.022, 0.74, M.ac, 0, -0.21, 0);
 B(gaugeGrp, 0.06, 0.08, 0.032, M.am, 0, 0.175, 0.228);
 MT(gaugeGrp, 0, 0.49, -0.375, 0.034, 0.092, 'z', -1, M.ad);
 B(gaugeGrp, 0.012, 0.006, 0.49, M.rb, 0, 0.415, 0);
 B(gaugeGrp, 0.012, 0.006, 0.49, M.rb, 0, -0.075, 0);
 var sZ = 0.03;
 // Upper Emitter & Lower Receiver Scanning Heads
 var heads = [[0.325, 0.232, 0.212, M.am, 1], [0.020, 0.114, 0.134, M.ac, 0]];
 for (var hi2 = 0; hi2 < 2; hi2++) {
  var hd = heads[hi2];
  V(gaugeGrp, 0.125, 0.155, 0.105, 0.006, M.st, 0, hd[0], sZ);
  V(gaugeGrp, 0.088, 0.036, 0.076, 0.004, M.ad, 0, hd[1], sZ);
  B(gaugeGrp, 0.052, 0.008, 0.046, hd[3], 0, hd[2], sZ);
  if (hd[4]) C(gaugeGrp, 0.007, 0.007, 0.014, 8, M.gn, 0.064, 0.34, sZ, 0, 0, HPI);
 }
 DC(gaugeGrp, 0.068, 0.385, -0.235, sZ - 0.05, 8, 0.022, 0.014);
 DC(gaugeGrp, 0.068, -0.045, -0.235, sZ - 0.05, 8, 0.022, 0.014);
 V(gaugeGrp, 0.08, 0.032, 0.26, 0.005, M.ad, 0, 0.592, 0);
 C(gaugeGrp, 0.018, 0.020, 0.046, 12, M.am, 0, 0.625, 0.08);
 C(gaugeGrp, 0.018, 0.020, 0.046, 12, M.gn, 0, 0.625, -0.08);
 push('gauge', gaugeGrp, [0.34, 0.24, 0.34]);

 // === 9. CCD: Optical Coating Defect Inspection Camera Bridge ===
 var ccdGrp = G(1.24, 0, 0);
 for (var cs3 = -1; cs3 <= 1; cs3 += 2) {
  var cz3 = cs3 * 0.285;
  V(ccdGrp, 0.058, 1.09, 0.058, 0.004, M.ad, 0, -0.01, cz3);
  B(ccdGrp, 0.062, 1.06, 0.008, M.sd, 0, -0.01, cz3);
  B(ccdGrp, 0.008, 1.06, 0.062, M.sd, 0, -0.01, cz3);
  V(ccdGrp, 0.13, 0.018, 0.095, 0.003, M.fr, 0, -0.551, cz3);
  BG(ccdGrp, 0, -0.538, cz3, 2, 2, 0.09, 0.06, 0.004, 0.008, 'xz', M.st);
  GU(ccdGrp, 0.075, 0.075, 0.012, M.al, 0, 0.44, cz3 - cs3 * 0.028, cs3 > 0 ? HPI : -HPI);
  PL(ccdGrp, 0, 0.141, cs3 * 0.250, 0.010, 0.032, M.al);
 }
 V(ccdGrp, 0.064, 0.058, 0.63, 0.004, M.ad, 0, 0.515, 0);
 B(ccdGrp, 0.068, 0.010, 0.60, M.sd, 0, 0.515, 0);
 V(ccdGrp, 0.048, 0.044, 0.56, 0.004, M.ad, 0.072, -0.155, 0);
 RL(ccdGrp, 0, 0.141, 0.032, 0.44, M.ad, M.st, 0.010, 0.57);
 function ccdCam(p, x, y, z, up) {
  var g = G(x, y, z, up ? PI : 0);
  V(g, 0.048, 0.024, 0.056, 0.003, M.al, 0, 0.065, 0);
  C(g, 0.007, 0.007, 0.022, 8, M.br, 0.032, 0.065, 0, 0, 0, HPI);
  V(g, 0.058, 0.062, 0.052, 0.004, M.ad, 0, 0.020, 0);
  for (var cf = -2; cf <= 2; cf++) B(g, 0.064, 0.004, 0.046, M.sd, 0, 0.020 + cf * 0.010, 0);
  C(g, 0.004, 0.004, 0.006, 8, M.gn, 0.031, 0.036, 0.014, 0, 0, HPI);
  C(g, 0.008, 0.008, 0.020, 8, M.st, -0.022, 0.058, -0.012);
  C(g, 0.020, 0.022, 0.024, 14, M.ad, 0, -0.022, 0);
  C(g, 0.023, 0.023, 0.010, 14, M.sd, 0, -0.038, 0);
  C(g, 0.018, 0.020, 0.028, 14, M.ad, 0, -0.056, 0);
  C(g, 0.021, 0.021, 0.008, 14, M.ac, 0, -0.066, 0);
  C(g, 0.015, 0.015, 0.006, 12, M.ln, 0, -0.072, 0);
  p.add(g);
 }
 for (var ci2 = -1; ci2 <= 1; ci2++) ccdCam(ccdGrp, 0, 0.425, ci2 * 0.135, false);
 for (var lb = -1; lb <= 1; lb += 2) {
  var ledG = G(lb * 0.062, 0.278, 0, 0, 0, lb * 0.56);
  V(ledG, 0.032, 0.036, 0.46, 0.003, M.ad);
  for (var lf = -1; lf <= 1; lf++) B(ledG, 0.006, 0.012, 0.45, M.al, lf * 0.009, 0.022, 0);
  B(ledG, 0.018, 0.008, 0.44, M.ld, 0, -0.018, 0);
  for (var bm = -1; bm <= 1; bm += 2) B(ccdGrp, 0.068, 0.014, 0.016, M.al, lb * 0.032, 0.292, bm * 0.258);
  ccdGrp.add(ledG);
 }
 ccdCam(ccdGrp, 0.072, -0.065, -0.095, true);
 ccdCam(ccdGrp, 0.072, -0.065, 0.095, true);
 var loLed = G(0.095, 0.085, 0, 0, 0, -0.45);
 V(loLed, 0.026, 0.028, 0.44, 0.003, M.ad);
 B(loLed, 0.016, 0.008, 0.42, M.ld, 0, 0.015, 0);
 ccdGrp.add(loLed);
 V(ccdGrp, 0.14, 0.22, 0.076, 0.006, M.fd, 0, 0.34, -0.352);
 LV(ccdGrp, 0, 0.34, -0.392, 0.10, 0.14, 6, '-z', M.sd);
 P(ccdGrp, [[0, 0.48, 0.135], [0, 0.49, -0.34], [0, 0.44, -0.34]], 0.02, 0.007, 14, M.rb);
 push('ccd', ccdGrp, [0.56, 0.36, -0.22]);

 // === 10. REWIND: Traction Nip, Load-Cell, Coated Jumbo Roll & Lay-On Arm ===
 var rewGrp = G();
 var rwGeo = EX([[1.37, -0.56], [1.88, -0.56], [1.88, 0.04], [1.66, 0.04], [1.56, 0.26], [1.37, 0.26]], 0.026, 0.004, [[1.54, -0.35, 0.070], [1.74, -0.38, 0.056]]);
 var lLen = Math.hypot(0.092, -0.103), lAng = Math.atan2(-0.103, 0.092);
 for (var rws = -1; rws <= 1; rws += 2) {
  A(rewGrp, rwGeo, M.fr, 0, 0, rws * 0.255);
  B(rewGrp, 0.54, 0.018, 0.068, M.fd, 1.625, -0.551, rws * 0.275);
  BG(rewGrp, 1.625, -0.538, rws * 0.278, 4, 1, 0.14, 0.01, 0.005, 0.010, 'xz', M.st);
  PL(rewGrp, 1.71, -0.070, rws * 0.268, 0.032, 0.08, M.fd);
  B(rewGrp, 0.068, 0.08, 0.024, M.fr, 1.42, 0.285, rws * 0.255);
  PC(rewGrp, 1.42, 0.33, rws * 0.225, 0.012, 0.065, 0.048, 'y', -1);
  PL(rewGrp, 1.42, 0.141, rws * 0.258, 0.011, 0.032, M.sd);
  V(rewGrp, 0.044, 0.044, 0.032, 0.003, M.ac, 1.50, 0.151, rws * 0.258);
  V(rewGrp, lLen + 0.025, 0.024, 0.016, 0.003, M.al, 1.576, 0.183, rws * 0.236, 0, 0, lAng);
  C(rewGrp, 0.016, 0.016, 0.024, 12, M.sd, 1.53, 0.235, rws * 0.242, HPI);
 }
 C(rewGrp, 0.016, 0.016, 0.50, 12, M.sd, 1.44, -0.48, 0, HPI);
 C(rewGrp, 0.016, 0.016, 0.50, 12, M.sd, 1.80, -0.48, 0, HPI);
 RL(rewGrp, 1.42, 0.141, 0.032, 0.44, M.ru, M.st, 0.011, 0.58);
 RL(rewGrp, 1.42, 0.214, 0.032, 0.44, M.rb, M.st, 0.011, 0.54);
 V(rewGrp, 0.08, 0.026, 0.54, 0.004, M.fd, 1.42, 0.32, 0);
 RL(rewGrp, 1.50, 0.151, 0.024, 0.44, M.ch, M.st, 0.009, 0.54);
 epcFork(rewGrp, 1.465, 0.176, 0.215, true);
 jumboRoll(rewGrp, 1.71, -0.070, 0.195, true);
 RL(rewGrp, 1.622, 0.132, 0.024, 0.42, M.rb, M.st, 0.009, 0.50);
 PC(rewGrp, 1.55, 0.28, 0.236, 0.011, 0.068, 0.055, 'x', 1);
 beltDrive(rewGrp, 1.68, -0.34, 0.048, 0.14, 0.034, 1.71, -0.070, 0.072, 22, 0.18, 0.39, -0.205, 1.70);
 push('rewind', rewGrp, [0.82, 0.06, 0]);

 // === 11. WEB: Analytical Bitangent Foil Strip + Wet/Dry Coating Layer ===
 var webGrp = G(), wR = [
  { x: -1.720, y: -0.100, r: 0.182, d: -1 }, { x: -1.540, y: 0.058, r: 0.024, d: -1 },
  { x: -1.400, y: 0.058, r: 0.024, d: -1 }, { x: -1.356, y: -0.310, r: 0.024, d: 1 },
  { x: -1.020, y: -0.310, r: 0.024, d: 1 }, { x: -1.000, y: 0.030, r: 0.147, d: -1 },
  { x: 1.500, y: 0.151, r: 0.026, d: -1 }, { x: 1.710, y: -0.070, r: 0.197, d: -1 }
 ];
 var tangs = [], spine = [];
 for (var wi = 0; wi < wR.length - 1; wi++) {
  var c1 = wR[wi], c2 = wR[wi + 1], dx = c2.x - c1.x, dy = c2.y - c1.y;
  var phi = Math.atan2(dy, dx) - Math.asin(Math.max(-0.999, Math.min(0.999, (c2.d * c2.r - c1.d * c1.r) / Math.hypot(dx, dy))));
  tangs.push({ a1: phi - c1.d * HPI, a2: phi - c2.d * HPI });
 }
 function pushPt(x, y, tx, ty) { spine.push({ x: x, y: y, nx: -ty, ny: tx }); }
 function pushArc(c, aS, aE, stp) {
  var da = aE - aS;
  if (c.d > 0) { while (da < -1e-4) da += TAU; while (da >= TAU - 1e-4) da -= TAU; }
  else { while (da > 1e-4) da -= TAU; while (da <= -TAU + 1e-4) da += TAU; }
  if (Math.abs(da) < 1e-4) { var t0 = aS + c.d * HPI; pushPt(c.x + Math.cos(aS) * c.r, c.y + Math.sin(aS) * c.r, Math.cos(t0), Math.sin(t0)); return; }
  var n = Math.max(2, Math.ceil(Math.abs(da) * stp));
  for (var i = 0; i <= n; i++) {
   var a = aS + da * (i / n), tt = a + c.d * HPI;
   pushPt(c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r, Math.cos(tt), Math.sin(tt));
  }
 }
 pushArc(wR[0], tangs[0].a1 + 0.65, tangs[0].a1, 10);
 for (var si2 = 0; si2 < tangs.length; si2++) {
  var rA = wR[si2], rB = wR[si2 + 1], tg = tangs[si2];
  var p1x = rA.x + Math.cos(tg.a1) * rA.r, p1y = rA.y + Math.sin(tg.a1) * rA.r;
  var p2x = rB.x + Math.cos(tg.a2) * rB.r, p2y = rB.y + Math.sin(tg.a2) * rB.r;
  var ldx = p2x - p1x, ldy = p2y - p1y, L = Math.hypot(ldx, ldy), spN = Math.max(3, Math.ceil(L * 10));
  if (L > 1e-5) for (var li2 = 1; li2 < spN; li2++) pushPt(p1x + ldx * (li2 / spN), p1y + ldy * (li2 / spN), ldx / L, ldy / L);
  if (si2 < tangs.length - 1) pushArc(rB, tg.a2, tangs[si2 + 1].a1, 12);
  else pushArc(rB, tg.a2, tg.a2 - 0.75, 10);
 }
 function buildRibbon(pts, zW, thk, yOff, m) {
  if (pts.length < 2) return;
  var hw = zW * 0.5, ht = thk * 0.5, pos = [], idx = [], n = pts.length, i, p, tx, ty, bx, by;
  for (i = 0; i < n; i++) { p = pts[i]; tx = p.x + p.nx * (yOff + ht); ty = p.y + p.ny * (yOff + ht); pos.push(tx, ty, hw, tx, ty, -hw); }
  for (i = 0; i < n; i++) { p = pts[i]; bx = p.x + p.nx * (yOff - ht); by = p.y + p.ny * (yOff - ht); pos.push(bx, by, hw, bx, by, -hw); }
  for (i = 0; i < n; i++) { p = pts[i]; tx = p.x + p.nx * (yOff + ht); ty = p.y + p.ny * (yOff + ht); bx = p.x + p.nx * (yOff - ht); by = p.y + p.ny * (yOff - ht); pos.push(tx, ty, hw, bx, by, hw); }
  for (i = 0; i < n; i++) { p = pts[i]; tx = p.x + p.nx * (yOff + ht); ty = p.y + p.ny * (yOff + ht); bx = p.x + p.nx * (yOff - ht); by = p.y + p.ny * (yOff - ht); pos.push(tx, ty, -hw, bx, by, -hw); }
  var o1 = 2 * n, o2 = 4 * n, o3 = 6 * n;
  for (i = 0; i < n - 1; i++) {
   var a = 2 * i, b = 2 * (i + 1);
   idx.push(a, b, b + 1, a, b + 1, a + 1, o1 + a, o1 + b + 1, o1 + b, o1 + a, o1 + a + 1, o1 + b + 1,
    o2 + a, o2 + a + 1, o2 + b + 1, o2 + a, o2 + b + 1, o2 + b, o3 + a, o3 + b + 1, o3 + a + 1, o3 + a, o3 + b, o3 + b + 1);
  }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  A(webGrp, g, m);
 }
 buildRibbon(spine, 0.36, 0.0028, 0, M.cu);
 var cS = -1, dS = -1;
 for (var sp = 0; sp < spine.length; sp++) {
  if (cS < 0 && spine[sp].x > -1.16 && spine[sp].x < -1.13 && spine[sp].y > 0.020) cS = sp;
  if (cS >= 0 && dS < 0 && spine[sp].x >= -0.28 && spine[sp].y > 0.16) dS = sp;
 }
 if (cS >= 0 && dS > cS) {
  buildRibbon(spine.slice(cS, dS + 1), 0.305, 0.0034, 0.0032, M.cw);
  buildRibbon(spine.slice(dS), 0.305, 0.0030, 0.0030, M.cd);
 }
 C(webGrp, 0.0045, 0.0045, 0.305, 10, M.cw, -1.148, 0.030, 0, HPI);
 push('web', webGrp, [0, 0.04, 0]);

 return parts;
};
