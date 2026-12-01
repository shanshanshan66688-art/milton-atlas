window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
window.GEMINI_MODELS.lc_cdu = function (THREE) {
'use strict';
var _m4 = new THREE.Matrix4();
var _v3 = new THREE.Vector3();
var _q = new THREE.Quaternion();
var _e = new THREE.Euler();
var _s = new THREE.Vector3();
function stdMat(hex, roughness, metalness, opts) {
var cfg = { color: hex, roughness: roughness, metalness: metalness };
if (opts) {
if (opts.transparent) cfg.transparent = true;
if (opts.opacity !== undefined) cfg.opacity = opts.opacity;
if (opts.depthWrite !== undefined) cfg.depthWrite = opts.depthWrite;
if (opts.side !== undefined) cfg.side = opts.side;
}
return new THREE.MeshStandardMaterial(cfg);
}
var MAT = {
darkSlate: stdMat(0x4c545d, 0.58, 0.14),
screenBg: stdMat(0x4c545d, 0.18, 0.22),
charcoal: stdMat(0x555e67, 0.42, 0.50),
gunmetal: stdMat(0x606871, 0.36, 0.62),
steelDark: stdMat(0x6a727c, 0.34, 0.68),
steelMid: stdMat(0x737c85, 0.28, 0.76),
steelLight: stdMat(0x7f8892, 0.25, 0.80),
satinSteel: stdMat(0x8b949e, 0.24, 0.82),
brightSteel: stdMat(0x929ba5, 0.20, 0.85),
brightGray: stdMat(0x9aa3ad, 0.28, 0.36),
glass: stdMat(0x9aa3ad, 0.12, 0.10, { transparent: true, opacity: 0.30, depthWrite: false }),
coolant: stdMat(0xc9a66b, 0.18, 0.06, { transparent: true, opacity: 0.68 }),
copper: stdMat(0xb87333, 0.26, 0.82),
beige: stdMat(0xc9a66b, 0.32, 0.62),
matteBeige: stdMat(0xc9a66b, 0.64, 0.08),
vermilion: stdMat(0xc8102e, 0.34, 0.28)
};
var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
var GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
var GEO_HEX = new THREE.CylinderGeometry(1, 1, 1, 6);
var GEO_TORUS_RING = new THREE.TorusGeometry(0.064, 0.008, 6, 16);
function sh(o) {
o.castShadow = true;
o.receiveShadow = true;
return o;
}
function addBox(grp, w, h, d, mat, x, y, z, rx, ry, rz) {
var m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));
m.position.set(x || 0, y || 0, z || 0);
if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
grp.add(m);
return m;
}
function addCyl(grp, rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
var m = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat));
m.position.set(x || 0, y || 0, z || 0);
if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
grp.add(m);
return m;
}
function buildInst(geo, mat, items) {
var count = items.length;
var mesh = sh(new THREE.InstancedMesh(geo, mat, count));
mesh.frustumCulled = false;
for (var i = 0; i < count; i++) {
var it = items[i];
_v3.set(it.x || 0, it.y || 0, it.z || 0);
if (it.rx || it.ry || it.rz) {
_e.set(it.rx || 0, it.ry || 0, it.rz || 0);
_q.setFromEuler(_e);
} else {
_q.set(0, 0, 0, 1);
}
_s.set(it.sx !== undefined ? it.sx : 1, it.sy !== undefined ? it.sy : 1, it.sz !== undefined ? it.sz : 1);
_m4.compose(_v3, _q, _s);
mesh.setMatrixAt(i, _m4);
}
mesh.instanceMatrix.needsUpdate = true;
return mesh;
}
function mergeGeos(list) {
var tmp = [];
var total = 0;
var i, g, cnt;
for (i = 0; i < list.length; i++) {
g = list[i].index ? list[i].toNonIndexed() : list[i].clone();
if (!g.attributes.normal) g.computeVertexNormals();
cnt = g.attributes.position.count;
total += cnt;
tmp.push(g);
}
var pos = new Float32Array(total * 3);
var nor = new Float32Array(total * 3);
var off = 0;
for (i = 0; i < tmp.length; i++) {
pos.set(tmp[i].attributes.position.array, off);
nor.set(tmp[i].attributes.normal.array, off);
off += tmp[i].attributes.position.count * 3;
tmp[i].dispose();
}
var out = new THREE.BufferGeometry();
out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
return out;
}
function roundedRectShape(w, d, r) {
var hw = w * 0.5;
var hd = d * 0.5;
var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
var s = new THREE.Shape();
s.moveTo(-hw + rr, -hd);
s.lineTo(hw - rr, -hd);
if (rr > 0) s.quadraticCurveTo(hw, -hd, hw, -hd + rr);
s.lineTo(hw, hd - rr);
if (rr > 0) s.quadraticCurveTo(hw, hd, hw - rr, hd);
s.lineTo(-hw + rr, hd);
if (rr > 0) s.quadraticCurveTo(-hw, hd, -hw, hd - rr);
s.lineTo(-hw, -hd + rr);
if (rr > 0) s.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
s.closePath();
return s;
}
function extrudedPanelZ(w, h, depth, r, z0, bevel) {
var b = bevel || 0;
var ok = b > 0 && depth > b * 2.2;
var iw = ok ? w - b * 2 : w;
var ih = ok ? h - b * 2 : h;
var ir = Math.max(0, (r || 0) - (ok ? b : 0));
var shape = roundedRectShape(iw, ih, ir);
var geo = new THREE.ExtrudeGeometry(shape, {
depth: ok ? depth - b * 2 : depth,
bevelEnabled: ok,
bevelThickness: ok ? b : 0,
bevelSize: ok ? b : 0,
bevelSegments: ok ? 2 : 0,
curveSegments: 5
});
geo.translate(0, 0, z0 + (ok ? b : 0));
return geo;
}
class FilletedPipeCurve extends THREE.Curve {
constructor(pts, bendR) {
super();
this.segs = [];
this.cum = [0];
var P = [];
var i;
for (i = 0; i < pts.length; i++) {
P.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
}
if (P.length === 2) {
this.segs.push({ t: 0, a: P[0], b: P[1], len: P[0].distanceTo(P[1]) });
} else {
var cur = P[0].clone();
for (i = 1; i < P.length - 1; i++) {
var prev = P[i - 1];
var curr = P[i];
var next = P[i + 1];
var vIn = prev.clone().sub(curr);
var vOut = next.clone().sub(curr);
var lIn = vIn.length();
var lOut = vOut.length();
var d = Math.min(bendR, lIn * 0.45, lOut * 0.45);
var a = curr.clone().addScaledVector(vIn.normalize(), d);
var b = curr.clone().addScaledVector(vOut.normalize(), d);
var lSeg = cur.distanceTo(a);
if (lSeg > 1e-5) {
this.segs.push({ t: 0, a: cur.clone(), b: a.clone(), len: lSeg });
}
var qLen = 0.5 * (a.distanceTo(curr) + curr.distanceTo(b) + a.distanceTo(b));
this.segs.push({ t: 1, a: a, p: curr.clone(), b: b, len: qLen });
cur = b.clone();
}
var last = P[P.length - 1];
var tail = cur.distanceTo(last);
if (tail > 1e-5) {
this.segs.push({ t: 0, a: cur, b: last.clone(), len: tail });
}
}
var acc = 0;
for (i = 0; i < this.segs.length; i++) {
acc += this.segs[i].len;
this.cum.push(acc);
}
this.totalLen = acc > 1e-6 ? acc : 1;
}
getPoint(t, optionalTarget) {
var out = optionalTarget || new THREE.Vector3();
var u = t <= 0 ? 0 : (t >= 1 ? 1 : t);
var dist = u * this.totalLen;
var k = 0;
var lastIdx = this.segs.length - 1;
while (k < lastIdx && dist > this.cum[k + 1]) k++;
var seg = this.segs[k];
var s = seg.len > 1e-7 ? (dist - this.cum[k]) / seg.len : 0;
if (s < 0) s = 0;
if (s > 1) s = 1;
if (seg.t === 0) {
out.lerpVectors(seg.a, seg.b, s);
} else {
var inv = 1 - s;
var w0 = inv * inv;
var w1 = 2 * inv * s;
var w2 = s * s;
out.set(
w0 * seg.a.x + w1 * seg.p.x + w2 * seg.b.x,
w0 * seg.a.y + w1 * seg.p.y + w2 * seg.b.y,
w0 * seg.a.z + w1 * seg.p.z + w2 * seg.b.z
);
}
return out;
}
}
function addPipe(grp, pts, r, bendR, tSegs, rSegs, mat) {
var curve = new FilletedPipeCurve(pts, bendR);
var geo = new THREE.TubeGeometry(curve, tSegs, r, rSegs || 14, false);
var m = sh(new THREE.Mesh(geo, mat));
grp.add(m);
return m;
}
function addFlange(grp, bolts, x, y, z, axis, pipeR, flgR, thick, faceDir, matFlg, boltCount) {
var n = boltCount || 6;
var gskT = 0.004;
var cOff = -faceDir * (gskT + thick * 0.5);
var gOff = -faceDir * (gskT * 0.5);
var nOff = -faceDir * (gskT + thick + 0.015);
var rx = axis === 'z' ? Math.PI * 0.5 : 0;
var rz = axis === 'x' ? Math.PI * 0.5 : 0;
var cx = x + (axis === 'x' ? cOff : 0);
var cy = y + (axis === 'y' ? cOff : 0);
var cz = z + (axis === 'z' ? cOff : 0);
var gx = x + (axis === 'x' ? gOff : 0);
var gy = y + (axis === 'y' ? gOff : 0);
var gz = z + (axis === 'z' ? gOff : 0);
var nx = x + (axis === 'x' ? nOff : 0);
var ny = y + (axis === 'y' ? nOff : 0);
var nz = z + (axis === 'z' ? nOff : 0);
addCyl(grp, flgR, flgR, thick, 18, matFlg || MAT.steelLight, cx, cy, cz, rx, 0, rz);
addCyl(grp, flgR * 0.88, flgR * 0.88, gskT, 18, MAT.darkSlate, gx, gy, gz, rx, 0, rz);
addCyl(grp, pipeR * 1.24, pipeR * 1.24, 0.030, 14, matFlg || MAT.steelMid, nx, ny, nz, rx, 0, rz);
var br = (pipeR * 1.18 + flgR * 0.92) * 0.5;
var bR = Math.max(0.009, (flgR - pipeR) * 0.22);
var bL = thick + 0.016;
for (var i = 0; i < n; i++) {
var a = (i / n) * Math.PI * 2 + Math.PI / n;
var ca = Math.cos(a) * br;
var sa = Math.sin(a) * br;
var bx = cx + (axis === 'x' ? 0 : ca);
var by = cy + (axis === 'y' ? 0 : (axis === 'z' ? sa : ca));
var bz = cz + (axis === 'z' ? 0 : sa);
bolts.push({ x: bx, y: by, z: bz, sx: bR, sy: bL, sz: bR, rx: rx, ry: 0, rz: rz });
}
}
function addPipeCollar(grp, x, y, z, axis, pipeR, len, mat) {
var rx = axis === 'z' ? Math.PI * 0.5 : 0;
var rz = axis === 'x' ? Math.PI * 0.5 : 0;
addCyl(grp, pipeR * 1.24, pipeR * 1.24, len || 0.032, 14, mat || MAT.beige, x, y, z, rx, 0, rz);
}
function addSupportPost(grp, bolts, x, yTop, z, yFloor) {
var h = yTop - yFloor;
addBox(grp, 0.048, h, 0.048, MAT.steelDark, x, yFloor + h * 0.5, z);
addBox(grp, 0.14, 0.022, 0.14, MAT.gunmetal, x, yFloor + 0.011, z);
bolts.push(
{ x: x - 0.045, y: yFloor + 0.026, z: z - 0.045, sx: 0.010, sy: 0.012, sz: 0.010 },
{ x: x + 0.045, y: yFloor + 0.026, z: z - 0.045, sx: 0.010, sy: 0.012, sz: 0.010 },
{ x: x - 0.045, y: yFloor + 0.026, z: z + 0.045, sx: 0.010, sy: 0.012, sz: 0.010 },
{ x: x + 0.045, y: yFloor + 0.026, z: z + 0.045, sx: 0.010, sy: 0.012, sz: 0.010 }
);
}
function addPipeClamp(grp, x, y, z, axis, pipeR) {
var rx = axis === 'z' ? Math.PI * 0.5 : 0;
var rz = axis === 'x' ? Math.PI * 0.5 : 0;
addCyl(grp, pipeR + 0.018, pipeR + 0.018, 0.032, 16, MAT.darkSlate, x, y, z, rx, 0, rz);
addCyl(grp, pipeR + 0.024, pipeR + 0.024, 0.018, 16, MAT.steelLight, x, y, z, rx, 0, rz);
}
function addButterflyValve(grp, bolts, x, y, z, axis, pipeR, hAxis, hSign) {
var vR = pipeR * 1.62;
var rx = axis === 'z' ? Math.PI * 0.5 : 0;
var rz = axis === 'x' ? Math.PI * 0.5 : 0;
addCyl(grp, vR, vR, 0.068, 18, MAT.gunmetal, x, y, z, rx, 0, rz);
addCyl(grp, vR * 1.12, vR * 1.12, 0.020, 18, MAT.steelLight, x - (axis === 'x' ? 0.042 : 0), y - (axis === 'y' ? 0.042 : 0), z - (axis === 'z' ? 0.042 : 0), rx, 0, rz);
addCyl(grp, vR * 1.12, vR * 1.12, 0.020, 18, MAT.steelLight, x + (axis === 'x' ? 0.042 : 0), y + (axis === 'y' ? 0.042 : 0), z + (axis === 'z' ? 0.042 : 0), rx, 0, rz);
var br = vR * 1.02;
for (var i = 0; i < 4; i++) {
var a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
var ca = Math.cos(a) * br;
var sa = Math.sin(a) * br;
bolts.push({
x: x + (axis === 'x' ? 0 : ca),
y: y + (axis === 'y' ? 0 : (axis === 'z' ? sa : ca)),
z: z + (axis === 'z' ? 0 : sa),
sx: 0.009, sy: 0.115, sz: 0.009, rx: rx, ry: 0, rz: rz
});
}
var sLen = vR + 0.075;
if (hAxis === 'y') {
addCyl(grp, 0.026, 0.032, 0.09, 12, MAT.steelMid, x, y + hSign * (vR + 0.035), z);
addBox(grp, 0.068, 0.014, 0.068, MAT.steelLight, x, y + hSign * (sLen + 0.005), z);
addCyl(grp, 0.022, 0.022, 0.030, 10, MAT.brightSteel, x, y + hSign * (sLen + 0.022), z);
addBox(grp, 0.145, 0.016, 0.026, MAT.beige, x + 0.055, y + hSign * (sLen + 0.030), z);
addBox(grp, 0.058, 0.022, 0.032, MAT.darkSlate, x + 0.105, y + hSign * (sLen + 0.030), z);
} else if (hAxis === 'z') {
addCyl(grp, 0.026, 0.032, 0.09, 12, MAT.steelMid, x, y, z + hSign * (vR + 0.035), Math.PI * 0.5, 0, 0);
addBox(grp, 0.068, 0.068, 0.014, MAT.steelLight, x, y, z + hSign * (sLen + 0.005));
addCyl(grp, 0.022, 0.022, 0.030, 10, MAT.brightSteel, x, y, z + hSign * (sLen + 0.022), Math.PI * 0.5, 0, 0);
addBox(grp, 0.145, 0.026, 0.016, MAT.beige, x + 0.055, y, z + hSign * (sLen + 0.030));
addBox(grp, 0.058, 0.032, 0.022, MAT.darkSlate, x + 0.105, y, z + hSign * (sLen + 0.030));
}
}
function addCheckValve(grp, bolts, x, y, z, pipeR) {
var r = pipeR * 1.58;
addCyl(grp, r, r, 0.105, 18, MAT.steelDark, x, y, z);
addCyl(grp, r * 1.06, r * 1.06, 0.024, 18, MAT.copper, x, y + 0.014, z);
addCyl(grp, r * 1.15, r * 1.15, 0.020, 18, MAT.steelLight, x, y - 0.058, z);
addCyl(grp, r * 1.15, r * 1.15, 0.020, 18, MAT.steelLight, x, y + 0.058, z);
addCyl(grp, 0.024, 0.024, 0.036, 6, MAT.beige, x + r + 0.010, y, z, 0, 0, Math.PI * 0.5);
for (var i = 0; i < 4; i++) {
var a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
bolts.push({ x: x + Math.cos(a) * r * 1.03, y: y, z: z + Math.sin(a) * r * 1.03, sx: 0.009, sy: 0.145, sz: 0.009 });
}
}
function addGlobeValve(grp, bolts, x, y, z, axis, pipeR, isHeroRed) {
var rx = axis === 'z' ? Math.PI * 0.5 : 0;
var rz = axis === 'x' ? Math.PI * 0.5 : 0;
var bR = pipeR * 1.68;
var body = sh(new THREE.Mesh(new THREE.SphereGeometry(bR, 18, 12), MAT.gunmetal));
body.scale.set(axis === 'x' ? 1.18 : 0.96, 0.95, axis === 'z' ? 1.18 : 0.96);
body.position.set(x, y, z);
grp.add(body);
var fOff = bR * 1.06;
addCyl(grp, bR * 1.12, bR * 1.12, 0.022, 16, MAT.steelLight, x - (axis === 'x' ? fOff : 0), y, z - (axis === 'z' ? fOff : 0), rx, 0, rz);
addCyl(grp, bR * 1.12, bR * 1.12, 0.022, 16, MAT.steelLight, x + (axis === 'x' ? fOff : 0), y, z + (axis === 'z' ? fOff : 0), rx, 0, rz);
addCyl(grp, bR * 0.88, bR * 0.92, 0.028, 16, MAT.steelLight, x, y + bR * 0.88, z);
for (var b = 0; b < 6; b++) {
var ba = (b / 6) * Math.PI * 2;
bolts.push({ x: x + Math.cos(ba) * bR * 0.72, y: y + bR * 0.94, z: z + Math.sin(ba) * bR * 0.72, sx: 0.009, sy: 0.032, sz: 0.009 });
}
addCyl(grp, 0.044, 0.058, 0.075, 14, MAT.steelMid, x, y + bR * 0.88 + 0.050, z);
addCyl(grp, 0.036, 0.036, 0.034, 6, MAT.beige, x, y + bR * 0.88 + 0.098, z);
var stemTop = y + bR * 0.88 + 0.185;
addCyl(grp, 0.015, 0.015, 0.095, 10, MAT.brightSteel, x, stemTop - 0.042, z);
var hwR = isHeroRed ? 0.148 : 0.112;
var tubeR = isHeroRed ? 0.021 : 0.016;
var rimGeo = new THREE.TorusGeometry(hwR, tubeR, 10, 24);
rimGeo.rotateX(Math.PI * 0.5);
var hubGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.034, 12);
var hwParts = [rimGeo, hubGeo];
for (var s = 0; s < 4; s++) {
var sp = new THREE.CylinderGeometry(tubeR * 0.56, tubeR * 0.68, hwR - 0.01, 8);
sp.rotateZ(Math.PI * 0.5);
sp.translate(hwR * 0.5, 0, 0);
sp.rotateY((s / 4) * Math.PI * 2);
hwParts.push(sp);
}
var hwGeo = mergeGeos(hwParts);
for (var k = 0; k < hwParts.length; k++) hwParts[k].dispose();
var hwMesh = sh(new THREE.Mesh(hwGeo, isHeroRed ? MAT.vermilion : MAT.steelLight));
hwMesh.position.set(x, stemTop, z);
grp.add(hwMesh);
addCyl(grp, 0.018, 0.018, 0.016, 6, MAT.brightSteel, x, stemTop + 0.022, z);
}
function add3WayValve(grp, bolts, x, y, z, pipeR) {
var r = pipeR * 1.62;
addCyl(grp, r, r, 0.19, 16, MAT.gunmetal, x, y, z, Math.PI * 0.5, 0, 0);
addCyl(grp, r * 0.92, r * 0.92, 0.13, 16, MAT.gunmetal, x, y - 0.055, z);
addCyl(grp, r * 1.15, r * 1.15, 0.022, 16, MAT.steelLight, x, y, z - 0.098, Math.PI * 0.5, 0, 0);
addCyl(grp, r * 1.15, r * 1.15, 0.022, 16, MAT.steelLight, x, y, z + 0.098, Math.PI * 0.5, 0, 0);
addCyl(grp, r * 1.12, r * 1.12, 0.022, 16, MAT.steelLight, x, y - 0.120, z);
addCyl(grp, 0.062, 0.072, 0.038, 14, MAT.steelLight, x, y + r + 0.010, z);
addCyl(grp, 0.014, 0.014, 0.105, 8, MAT.brightSteel, x - 0.044, y + r + 0.075, z);
addCyl(grp, 0.014, 0.014, 0.105, 8, MAT.brightSteel, x + 0.044, y + r + 0.075, z);
addCyl(grp, 0.014, 0.014, 0.100, 10, MAT.beige, x, y + r + 0.075, z);
var actY = y + r + 0.215;
addCyl(grp, 0.098, 0.098, 0.185, 20, MAT.charcoal, x, actY, z);
addCyl(grp, 0.104, 0.104, 0.026, 20, MAT.steelLight, x, actY - 0.088, z);
addCyl(grp, 0.092, 0.102, 0.036, 20, MAT.steelLight, x, actY + 0.102, z);
addCyl(grp, 0.036, 0.036, 0.022, 14, MAT.beige, x, actY + 0.128, z);
addBox(grp, 0.010, 0.012, 0.054, MAT.darkSlate, x, actY + 0.142, z);
addCyl(grp, 0.018, 0.018, 0.042, 8, MAT.beige, x - 0.106, actY, z, 0, 0, Math.PI * 0.5);
for (var i = 0; i < 4; i++) {
var a = (i / 4) * Math.PI * 2;
bolts.push({ x: x + Math.cos(a) * 0.078, y: actY + 0.118, z: z + Math.sin(a) * 0.078, sx: 0.008, sy: 0.016, sz: 0.008 });
}
}
function addSensor(grp, x, y, z, axis, sign, kind) {
var sGrp = new THREE.Group();
sGrp.position.set(x, y, z);
if (axis === 'x') sGrp.rotation.z = -sign * Math.PI * 0.5;
else if (axis === 'z') sGrp.rotation.x = sign * Math.PI * 0.5;
else if (sign < 0) sGrp.rotation.z = Math.PI;
addCyl(sGrp, 0.028, 0.030, 0.030, 6, kind === 'rtd' ? MAT.copper : MAT.beige, 0, 0.015, 0);
addCyl(sGrp, 0.020, 0.020, 0.032, 12, MAT.steelLight, 0, 0.044, 0);
addCyl(sGrp, 0.034, 0.034, 0.088, 16, kind === 'rtd' ? MAT.satinSteel : MAT.steelMid, 0, 0.102, 0);
addCyl(sGrp, 0.038, 0.038, 0.016, 16, MAT.copper, 0, 0.144, 0);
addCyl(sGrp, 0.022, 0.028, 0.030, 12, MAT.darkSlate, 0, 0.165, 0);
addCyl(sGrp, 0.012, 0.012, 0.022, 10, MAT.beige, 0, 0.188, 0);
grp.add(sGrp);
}
function addDialGauge(grp, x, y, z) {
addCyl(grp, 0.024, 0.024, 0.028, 6, MAT.beige, x, y + 0.014, z);
addCyl(grp, 0.016, 0.016, 0.068, 10, MAT.steelLight, x, y + 0.060, z);
var cy = y + 0.182;
addCyl(grp, 0.102, 0.102, 0.056, 24, MAT.satinSteel, x, cy, z, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.108, 0.104, 0.016, 24, MAT.brightSteel, x, cy, z + 0.028, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.090, 0.090, 0.008, 22, MAT.brightGray, x, cy, z + 0.029, Math.PI * 0.5, 0, 0);
var ticks = [];
for (var i = 0; i < 9; i++) {
var a = Math.PI * 1.25 - (i / 8) * Math.PI * 1.5;
ticks.push({ x: x + Math.cos(a) * 0.070, y: cy + Math.sin(a) * 0.070, z: z + 0.035, sx: 0.016, sy: 0.005, sz: 0.003, rx: 0, ry: 0, rz: a });
}
grp.add(buildInst(GEO_BOX, MAT.darkSlate, ticks));
addBox(grp, 0.066, 0.007, 0.004, MAT.copper, x + 0.014, cy + 0.014, z + 0.037, 0, 0, 0.72);
addCyl(grp, 0.012, 0.012, 0.010, 10, MAT.darkSlate, x, cy, z + 0.037, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.092, 0.092, 0.006, 22, MAT.glass, x, cy, z + 0.041, Math.PI * 0.5, 0, 0);
}
function addReliefValve(grp, x, y, z) {
addCyl(grp, 0.032, 0.036, 0.040, 6, MAT.beige, x, y + 0.020, z);
addCyl(grp, 0.046, 0.046, 0.068, 14, MAT.gunmetal, x, y + 0.072, z);
addCyl(grp, 0.030, 0.030, 0.072, 12, MAT.steelLight, x + 0.056, y + 0.072, z, 0, 0, Math.PI * 0.5);
addCyl(grp, 0.038, 0.044, 0.115, 14, MAT.satinSteel, x, y + 0.160, z);
addCyl(grp, 0.034, 0.034, 0.034, 6, MAT.beige, x, y + 0.232, z);
addBox(grp, 0.072, 0.012, 0.014, MAT.copper, x + 0.032, y + 0.252, z, 0, 0, -0.25);
}
function buildHX() {
var grp = new THREE.Group();
grp.name = 'Plate_Heat_Exchanger';
grp.position.set(-0.74, -0.30, -0.82);
var W = 0.82;
var H = 1.82;
var bolts = [];
var frontGeo = extrudedPanelZ(W, H, 0.080, 0.045, 0.34, 0.010);
frontGeo.translate(0, 0.03, 0);
grp.add(sh(new THREE.Mesh(frontGeo, MAT.steelLight)));
addBox(grp, W - 0.12, H - 0.14, 0.010, MAT.steelMid, 0, 0.03, 0.424);
addBox(grp, W - 0.06, 0.34, 0.11, MAT.gunmetal, 0, -1.05, 0.37);
addBox(grp, W + 0.02, 0.030, 0.20, MAT.steelDark, 0, -1.205, 0.37);
for (var fx = -1; fx <= 1; fx += 2) {
bolts.push({ x: fx * 0.35, y: -1.186, z: 0.43, sx: 0.014, sy: 0.016, sz: 0.014 });
bolts.push({ x: fx * 0.35, y: -1.186, z: 0.31, sx: 0.014, sy: 0.016, sz: 0.014 });
}
addBox(grp, 0.088, 0.072, 1.00, MAT.steelDark, 0, 0.975, -0.10);
addBox(grp, 0.062, 0.056, 0.96, MAT.steelDark, 0, -0.925, -0.10);
addBox(grp, 0.12, 1.94, 0.090, MAT.gunmetal, 0, -0.23, -0.58);
addBox(grp, 0.44, 0.030, 0.18, MAT.steelDark, 0, -1.205, -0.56);
addCyl(grp, 0.042, 0.042, 0.030, 14, MAT.brightSteel, 0, 1.02, 0.37, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.022, 0.022, 0.036, 12, MAT.darkSlate, 0, 1.02, 0.37, Math.PI * 0.5, 0, 0);
var tieYs = [-0.66, 0.03, 0.72];
for (var side = -1; side <= 1; side += 2) {
for (var ti = 0; ti < tieYs.length; ti++) {
var tx = side * (W * 0.5 + 0.026);
var ty = tieYs[ti];
addCyl(grp, 0.016, 0.016, 0.98, 10, MAT.brightSteel, tx, ty, -0.04, Math.PI * 0.5, 0, 0);
addBox(grp, 0.062, 0.078, 0.076, MAT.steelLight, side * (W * 0.5 + 0.012), ty, 0.38);
bolts.push({ x: tx, y: ty, z: 0.445, sx: 0.028, sy: 0.032, sz: 0.028, rx: Math.PI * 0.5, ry: 0, rz: 0 });
}
}
var ports = [
{ x: -0.21, y:  0.66, mat: MAT.copper },
{ x: -0.21, y: -0.54, mat: MAT.copper },
{ x:  0.21, y:  0.66, mat: MAT.steelMid },
{ x:  0.21, y: -0.54, mat: MAT.steelMid }
];
for (var pi = 0; pi < ports.length; pi++) {
var pt = ports[pi];
addCyl(grp, 0.056, 0.056, 0.145, 16, pt.mat, pt.x, pt.y, 0.485, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.074, 0.074, 0.026, 16, MAT.beige, pt.x, pt.y, 0.432, Math.PI * 0.5, 0, 0);
addFlange(grp, bolts, pt.x, pt.y, 0.56, 'z', 0.056, 0.104, 0.024, 1, pt.mat === MAT.copper ? MAT.copper : MAT.steelLight, 6);
}
var NUM_PLATES = 20;
var PITCH = 0.0315;
var PLATE_Z0 = 0.315;
var STEP = 0.010;
var plateEvenItems = [];
var plateEvenBaseZ = [];
var plateEvenIdx = [];
var plateOddItems = [];
var plateOddBaseZ = [];
var plateOddIdx = [];
var brazeItems = [];
var brazeBaseZ = [];
var brazeIdx = [];
var ribItems = [];
var ribBaseZ = [];
var ribIdx = [];
var ringItems = [];
var ringBaseZ = [];
var ringIdx = [];
for (var k = 0; k < NUM_PLATES; k++) {
var pz = PLATE_Z0 - k * PITCH;
var pItem = { x: 0, y: 0.03, z: pz, sx: W - 0.035, sy: H - 0.045, sz: 0.014 };
if (k % 2 === 0) {
plateEvenItems.push(pItem);
plateEvenBaseZ.push(pz);
plateEvenIdx.push(k + 1);
} else {
plateOddItems.push(pItem);
plateOddBaseZ.push(pz);
plateOddIdx.push(k + 1);
}
var bz = pz + 0.0155;
brazeItems.push({ x: 0, y: 0.03, z: bz, sx: W - 0.070, sy: H - 0.080, sz: 0.010 });
brazeBaseZ.push(bz);
brazeIdx.push(k + 1);
var nRibs = 9;
for (var r = 0; r < nRibs; r++) {
var ry = -0.74 + (r / (nRibs - 1)) * 1.54;
var tilt = ((k + r) % 2 === 0 ? 0.35 : -0.35);
for (var sx = -1; sx <= 1; sx += 2) {
ribItems.push({
x: sx * (W * 0.5 - 0.014), y: ry, z: pz,
sx: 0.012, sy: 0.088, sz: 0.017, rx: tilt, ry: 0, rz: 0
});
ribBaseZ.push(pz);
ribIdx.push(k + 1);
}
}
if (k % 2 === 0) {
for (var gi = 0; gi < 4; gi++) {
ringItems.push({ x: ports[gi].x, y: ports[gi].y, z: pz + 0.0085, sx: 1, sy: 1, sz: 1 });
ringBaseZ.push(pz + 0.0085);
ringIdx.push(k + 1);
}
}
}
var instEven = buildInst(GEO_BOX, MAT.satinSteel, plateEvenItems);
var instOdd = buildInst(GEO_BOX, MAT.brightSteel, plateOddItems);
var instBraze = buildInst(GEO_BOX, MAT.copper, brazeItems);
var instRibs = buildInst(GEO_BOX, MAT.steelMid, ribItems);
var instRings = buildInst(GEO_TORUS_RING, MAT.darkSlate, ringItems);
grp.add(instEven);
grp.add(instOdd);
grp.add(instBraze);
grp.add(instRibs);
grp.add(instRings);
var rearGrp = new THREE.Group();
var rearGeo = extrudedPanelZ(W, H, 0.080, 0.045, -0.38, 0.010);
rearGeo.translate(0, 0.03, 0);
rearGrp.add(sh(new THREE.Mesh(rearGeo, MAT.steelLight)));
addBox(rearGrp, W - 0.14, H - 0.16, 0.014, MAT.steelMid, 0, 0.03, -0.386);
for (var rr = -1; rr <= 1; rr++) {
addBox(rearGrp, W - 0.10, 0.042, 0.028, MAT.steelDark, 0, 0.03 + rr * 0.56, -0.398);
}
var rearNuts = [];
for (var rs = -1; rs <= 1; rs += 2) {
for (var rti = 0; rti < tieYs.length; rti++) {
addBox(rearGrp, 0.062, 0.078, 0.076, MAT.steelLight, rs * (W * 0.5 + 0.012), tieYs[rti], -0.34);
rearNuts.push({ x: rs * (W * 0.5 + 0.026), y: tieYs[rti], z: -0.405, sx: 0.028, sy: 0.032, sz: 0.028, rx: Math.PI * 0.5, ry: 0, rz: 0 });
}
}
rearGrp.add(buildInst(GEO_HEX, MAT.beige, rearNuts));
addBox(rearGrp, 0.14, 0.11, 0.12, MAT.gunmetal, 0, 0.975, -0.34);
grp.add(rearGrp);
grp.add(buildInst(GEO_HEX, MAT.beige, bolts));
grp.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
var i, arr;
arr = instEven.instanceMatrix.array;
for (i = 0; i < plateEvenBaseZ.length; i++) arr[i * 16 + 14] = plateEvenBaseZ[i] - plateEvenIdx[i] * STEP * u;
instEven.instanceMatrix.needsUpdate = true;
arr = instOdd.instanceMatrix.array;
for (i = 0; i < plateOddBaseZ.length; i++) arr[i * 16 + 14] = plateOddBaseZ[i] - plateOddIdx[i] * STEP * u;
instOdd.instanceMatrix.needsUpdate = true;
arr = instBraze.instanceMatrix.array;
for (i = 0; i < brazeBaseZ.length; i++) arr[i * 16 + 14] = brazeBaseZ[i] - brazeIdx[i] * STEP * u;
instBraze.instanceMatrix.needsUpdate = true;
arr = instRibs.instanceMatrix.array;
for (i = 0; i < ribBaseZ.length; i++) arr[i * 16 + 14] = ribBaseZ[i] - ribIdx[i] * STEP * u;
instRibs.instanceMatrix.needsUpdate = true;
arr = instRings.instanceMatrix.array;
for (i = 0; i < ringBaseZ.length; i++) arr[i * 16 + 14] = ringBaseZ[i] - ringIdx[i] * STEP * u;
instRings.instanceMatrix.needsUpdate = true;
rearGrp.position.z = -(NUM_PLATES + 1) * STEP * u;
};
return grp;
}
function buildPump(idx, worldX) {
var grp = new THREE.Group();
grp.name = 'Redundant_Pump_' + idx;
grp.position.set(worldX, -1.04, 0.44);
var bolts = [];
addBox(grp, 0.40, 0.036, 0.84, MAT.steelDark, 0, -0.432, 0.08);
addBox(grp, 0.28, 0.16, 0.16, MAT.gunmetal, 0, -0.33, -0.26);
addBox(grp, 0.30, 0.17, 0.34, MAT.gunmetal, 0, -0.325, 0.22);
for (var fx = -1; fx <= 1; fx += 2) {
for (var fz = -1; fz <= 1; fz += 2) {
var px = fx * 0.165;
var pz = 0.08 + fz * 0.36;
addCyl(grp, 0.036, 0.042, 0.032, 12, MAT.darkSlate, px, -0.464, pz);
bolts.push({ x: px, y: -0.404, z: pz, sx: 0.012, sy: 0.022, sz: 0.012 });
}
}
addCyl(grp, 0.228, 0.228, 0.135, 24, MAT.gunmetal, 0, 0, -0.275, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.244, 0.244, 0.026, 24, MAT.steelLight, 0, 0, -0.352, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.195, 0.195, 0.022, 20, MAT.steelMid, 0, 0, -0.205, Math.PI * 0.5, 0, 0);
var volRibs = [];
for (var vr = 0; vr < 6; vr++) {
var va = (vr / 6) * Math.PI * 2 + 0.3;
volRibs.push({
x: Math.cos(va) * 0.175, y: Math.sin(va) * 0.175, z: -0.202,
sx: 0.095, sy: 0.016, sz: 0.028, rx: 0, ry: 0, rz: va
});
}
grp.add(buildInst(GEO_BOX, MAT.steelDark, volRibs));
addCyl(grp, 0.018, 0.018, 0.034, 6, MAT.beige, 0, -0.240, -0.28, 0, 0, 0);
addBox(grp, 0.135, 0.22, 0.135, MAT.gunmetal, 0.10, 0.16, -0.29);
addCyl(grp, 0.056, 0.068, 0.20, 16, MAT.gunmetal, 0.10, 0.31, -0.29);
addFlange(grp, bolts, 0.10, 0.44, -0.29, 'y', 0.052, 0.100, 0.024, 1, MAT.steelLight, 6);
addCyl(grp, 0.172, 0.172, 0.016, 22, MAT.copper, 0, 0, -0.320, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.044, 0.052, 0.062, 14, MAT.beige, 0, 0, -0.342, Math.PI * 0.5, 0, 0);
var vanes = [];
for (var vi = 0; vi < 6; vi++) {
var ang = (vi / 6) * Math.PI * 2;
vanes.push({
x: Math.cos(ang) * 0.095, y: Math.sin(ang) * 0.095, z: -0.344,
sx: 0.115, sy: 0.014, sz: 0.040, rx: 0, ry: 0, rz: ang + 0.48
});
}
grp.add(buildInst(GEO_BOX, MAT.copper, vanes));
var coverGrp = new THREE.Group();
addCyl(coverGrp, 0.244, 0.244, 0.026, 24, MAT.steelLight, 0, 0, -0.378, Math.PI * 0.5, 0, 0);
addCyl(coverGrp, 0.145, 0.185, 0.040, 20, MAT.gunmetal, 0, 0, -0.408, Math.PI * 0.5, 0, 0);
addCyl(coverGrp, 0.056, 0.064, 0.075, 16, MAT.steelMid, 0, 0, -0.456, Math.PI * 0.5, 0, 0);
var covBolts = [];
for (var cb = 0; cb < 8; cb++) {
var cba = (cb / 8) * Math.PI * 2;
covBolts.push({ x: Math.cos(cba) * 0.218, y: Math.sin(cba) * 0.218, z: -0.368, sx: 0.010, sy: 0.058, sz: 0.010, rx: Math.PI * 0.5, ry: 0, rz: 0 });
}
addFlange(coverGrp, covBolts, 0, 0, -0.50, 'z', 0.056, 0.102, 0.024, -1, MAT.steelLight, 6);
coverGrp.add(buildInst(GEO_HEX, MAT.brightSteel, covBolts));
grp.add(coverGrp);
addCyl(grp, 0.028, 0.028, 0.24, 14, MAT.brightSteel, 0, 0, -0.11, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.058, 0.058, 0.036, 16, MAT.steelLight, 0, 0, -0.132, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.054, 0.054, 0.026, 16, MAT.copper, 0, 0, -0.102, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.058, 0.058, 0.036, 16, MAT.steelLight, 0, 0, -0.072, Math.PI * 0.5, 0, 0);
for (var ls = 0; ls < 4; ls++) {
var la = (ls / 4) * Math.PI * 2 + Math.PI * 0.25;
addBox(grp, 0.036, 0.036, 0.19, MAT.steelDark, Math.cos(la) * 0.135, Math.sin(la) * 0.135, -0.105);
}
addCyl(grp, 0.205, 0.205, 0.044, 24, MAT.steelMid, 0, 0, 0.002, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.192, 0.192, 0.40, 24, MAT.charcoal, 0, 0, 0.22, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.204, 0.204, 0.044, 24, MAT.steelMid, 0, 0, 0.435, Math.PI * 0.5, 0, 0);
var fins = [];
for (var fi = 0; fi < 20; fi++) {
var fa = (fi / 20) * Math.PI * 2;
var deg = ((fa * 180) / Math.PI) % 360;
if ((deg > 68 && deg < 112) || (deg > 245 && deg < 295)) continue;
fins.push({
x: Math.cos(fa) * 0.208, y: Math.sin(fa) * 0.208, z: 0.22,
sx: 0.034, sy: 0.010, sz: 0.38, rx: 0, ry: 0, rz: fa
});
}
grp.add(buildInst(GEO_BOX, MAT.steelMid, fins));
addBox(grp, 0.145, 0.095, 0.165, MAT.gunmetal, 0, 0.242, 0.17);
addBox(grp, 0.156, 0.018, 0.176, MAT.steelLight, 0, 0.296, 0.17);
addCyl(grp, 0.018, 0.018, 0.042, 6, MAT.beige, 0.088, 0.242, 0.13, 0, 0, Math.PI * 0.5);
addCyl(grp, 0.018, 0.018, 0.042, 6, MAT.beige, 0.088, 0.242, 0.21, 0, 0, Math.PI * 0.5);
var eye = sh(new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16), MAT.beige));
eye.position.set(0, 0.236, 0.34);
grp.add(eye);
addCyl(grp, 0.198, 0.198, 0.014, 24, MAT.copper, 0, 0, 0.408, Math.PI * 0.5, 0, 0);
var cowlPts = [
new THREE.Vector2(0.198, 0.00),
new THREE.Vector2(0.202, 0.08),
new THREE.Vector2(0.185, 0.12),
new THREE.Vector2(0.142, 0.14),
new THREE.Vector2(0.002, 0.14)
];
var cowlGeo = new THREE.LatheGeometry(cowlPts, 24);
cowlGeo.rotateX(Math.PI * 0.5);
var cowlMesh = sh(new THREE.Mesh(cowlGeo, MAT.steelDark));
cowlMesh.position.set(0, 0, 0.452);
grp.add(cowlMesh);
for (var gr = 1; gr <= 3; gr++) {
var ring = sh(new THREE.Mesh(new THREE.TorusGeometry(gr * 0.040, 0.005, 6, 20), MAT.darkSlate));
ring.position.set(0, 0, 0.594);
grp.add(ring);
}
grp.add(buildInst(GEO_HEX, MAT.brightSteel, bolts));
grp.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
coverGrp.position.z = -0.22 * u;
};
return grp;
}
function buildFilter() {
var grp = new THREE.Group();
grp.name = 'Cartridge_Filter';
grp.position.set(-0.95, -0.74, 0.52);
var bolts = [];
var vesPts = [
new THREE.Vector2(0.002, -0.65),
new THREE.Vector2(0.140, -0.635),
new THREE.Vector2(0.240, -0.585),
new THREE.Vector2(0.275, -0.520),
new THREE.Vector2(0.275,  0.500),
new THREE.Vector2(0.245,  0.500),
new THREE.Vector2(0.245, -0.500),
new THREE.Vector2(0.180, -0.560),
new THREE.Vector2(0.002, -0.580)
];
grp.add(sh(new THREE.Mesh(new THREE.LatheGeometry(vesPts, 28), MAT.steelDark)));
addCyl(grp, 0.284, 0.284, 0.022, 28, MAT.steelLight, 0, -0.46, 0);
addCyl(grp, 0.284, 0.284, 0.022, 28, MAT.steelLight, 0,  0.40, 0);
addBox(grp, 0.13, 0.08, 0.014, MAT.satinSteel, 0, 0.04, 0.276);
addBox(grp, 0.11, 0.012, 0.018, MAT.copper, 0, 0.06, 0.278);
addCyl(grp, 0.024, 0.028, 0.055, 10, MAT.beige, 0, -0.675, 0);
addBox(grp, 0.075, 0.014, 0.016, MAT.copper, 0.032, -0.695, 0);
for (var li = 0; li < 3; li++) {
var la = (li / 3) * Math.PI * 2 + Math.PI / 6;
var lx = Math.cos(la) * 0.255;
var lz = Math.sin(la) * 0.255;
addCyl(grp, 0.024, 0.024, 0.34, 10, MAT.steelMid, lx, -0.59, lz);
addCyl(grp, 0.046, 0.050, 0.022, 12, MAT.gunmetal, lx, -0.769, lz);
bolts.push({ x: lx * 1.08, y: -0.752, z: lz * 1.08, sx: 0.010, sy: 0.014, sz: 0.010 });
}
addCyl(grp, 0.340, 0.340, 0.052, 28, MAT.steelLight, 0, 0.526, 0);
addCyl(grp, 0.300, 0.300, 0.008, 28, MAT.darkSlate, 0, 0.556, 0);
for (var sb = 0; sb < 8; sb++) {
var sa = (sb / 8) * Math.PI * 2;
var sx = Math.cos(sa) * 0.312;
var sz = Math.sin(sa) * 0.312;
addCyl(grp, 0.010, 0.010, 0.12, 8, MAT.brightSteel, sx, 0.568, sz);
addCyl(grp, 0.022, 0.022, 0.022, 6, MAT.beige, sx, 0.625, sz);
}
addCyl(grp, 0.054, 0.054, 0.15, 16, MAT.steelMid, 0, 0.26, -0.32, Math.PI * 0.5, 0, 0);
addFlange(grp, bolts, 0, 0.26, -0.40, 'z', 0.054, 0.098, 0.024, -1, MAT.steelLight, 6);
addCyl(grp, 0.056, 0.056, 0.15, 16, MAT.steelMid, 0.32, -0.30, 0, 0, 0, Math.PI * 0.5);
addFlange(grp, bolts, 0.40, -0.30, 0, 'x', 0.056, 0.100, 0.024, 1, MAT.steelLight, 6);
var cartGrp = new THREE.Group();
addCyl(cartGrp, 0.105, 0.105, 0.88, 16, MAT.steelLight, 0, -0.02, 0);
addCyl(cartGrp, 0.212, 0.212, 0.036, 24, MAT.copper, 0, -0.46, 0);
addCyl(cartGrp, 0.212, 0.212, 0.036, 24, MAT.copper, 0,  0.42, 0);
addCyl(cartGrp, 0.216, 0.216, 0.014, 24, MAT.darkSlate, 0, 0.444, 0);
var pleats = [];
for (var pl = 0; pl < 24; pl++) {
var pa = (pl / 24) * Math.PI * 2;
pleats.push({
x: Math.cos(pa) * 0.158, y: -0.02, z: Math.sin(pa) * 0.158,
sx: 0.098, sy: 0.84, sz: 0.011, rx: 0, ry: -pa, rz: 0
});
}
cartGrp.add(buildInst(GEO_BOX, MAT.matteBeige, pleats));
var bail = sh(new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.008, 8, 18, Math.PI), MAT.brightSteel));
bail.position.set(0, 0.44, 0);
cartGrp.add(bail);
grp.add(cartGrp);
var lidGrp = new THREE.Group();
var lidPts = [
new THREE.Vector2(0.340, 0.558),
new THREE.Vector2(0.340, 0.600),
new THREE.Vector2(0.285, 0.625),
new THREE.Vector2(0.230, 0.690),
new THREE.Vector2(0.120, 0.742),
new THREE.Vector2(0.002, 0.755)
];
lidGrp.add(sh(new THREE.Mesh(new THREE.LatheGeometry(lidPts, 28), MAT.satinSteel)));
addCyl(lidGrp, 0.022, 0.026, 0.048, 6, MAT.beige, 0, 0.775, 0);
addCyl(lidGrp, 0.014, 0.014, 0.024, 10, MAT.copper, 0, 0.808, 0);
addCyl(lidGrp, 0.012, 0.012, 0.075, 10, MAT.brightSteel, -0.11, 0.77, 0);
addCyl(lidGrp, 0.012, 0.012, 0.075, 10, MAT.brightSteel,  0.11, 0.77, 0);
addCyl(lidGrp, 0.012, 0.012, 0.23, 10, MAT.brightSteel, 0, 0.806, 0, 0, 0, Math.PI * 0.5);
grp.add(lidGrp);
grp.add(buildInst(GEO_HEX, MAT.brightSteel, bolts));
grp.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
lidGrp.position.y = 0.68 * u;
cartGrp.position.y = 0.36 * u;
};
return grp;
}
function buildTank() {
var grp = new THREE.Group();
grp.name = 'Expansion_Tank';
grp.position.set(0.98, 0.05, -0.86);
var bolts = [];
var R = 0.375;
var pts = [];
var i, a;
for (i = 0; i <= 7; i++) {
a = -Math.PI * 0.5 + (i / 7) * (Math.PI * 0.5);
pts.push(new THREE.Vector2(Math.max(0.002, Math.cos(a) * R), -0.55 + Math.sin(a) * 0.20));
}
pts.push(new THREE.Vector2(R, 0.85));
for (i = 1; i <= 7; i++) {
a = (i / 7) * (Math.PI * 0.5);
pts.push(new THREE.Vector2(Math.max(0.002, Math.cos(a) * R), 0.85 + Math.sin(a) * 0.20));
}
grp.add(sh(new THREE.Mesh(new THREE.LatheGeometry(pts, 32), MAT.satinSteel)));
addCyl(grp, R + 0.012, R + 0.012, 0.022, 32, MAT.steelLight, 0, -0.54, 0);
addCyl(grp, R + 0.012, R + 0.012, 0.022, 32, MAT.steelLight, 0,  0.84, 0);
addCyl(grp, R + 0.018, R + 0.018, 0.068, 32, MAT.gunmetal, 0, -0.34, 0);
addCyl(grp, R + 0.016, R + 0.016, 0.050, 32, MAT.gunmetal, 0,  0.54, 0);
addCyl(grp, R + 0.008, R + 0.008, 0.018, 32, MAT.copper, 0, 0.14, 0);
for (var li = 0; li < 3; li++) {
var la = (li / 3) * Math.PI * 2 + Math.PI / 3;
var rx = Math.cos(la) * 0.345;
var rz = Math.sin(la) * 0.345;
addCyl(grp, 0.026, 0.026, 1.24, 12, MAT.steelDark, rx, -0.94, rz);
addBox(grp, 0.085, 0.085, 0.048, MAT.gunmetal, Math.cos(la) * 0.375, -0.34, Math.sin(la) * 0.375, 0, -la, 0);
addCyl(grp, 0.056, 0.060, 0.026, 14, MAT.gunmetal, rx, -1.557, rz);
bolts.push({ x: rx * 1.07, y: -1.536, z: rz * 1.07, sx: 0.011, sy: 0.016, sz: 0.011 });
}
var tieRing = sh(new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.016, 8, 28), MAT.steelMid));
tieRing.rotation.x = Math.PI * 0.5;
tieRing.position.y = -1.32;
grp.add(tieRing);
addCyl(grp, 0.058, 0.058, 0.042, 16, MAT.beige, 0, -0.76, 0);
addCyl(grp, 0.038, 0.038, 0.115, 14, MAT.steelMid, 0, -0.82, 0);
addFlange(grp, bolts, 0, -0.89, 0, 'y', 0.038, 0.076, 0.020, -1, MAT.steelLight, 6);
addCyl(grp, 0.046, 0.054, 0.055, 14, MAT.steelLight, 0, 1.07, 0);
addCyl(grp, 0.024, 0.024, 0.055, 6, MAT.beige, 0, 1.12, 0);
addCyl(grp, 0.020, 0.020, 0.028, 12, MAT.copper, 0, 1.16, 0);
addCyl(grp, 0.012, 0.012, 0.065, 8, MAT.beige, 0.12, 1.05, 0.08);
addCyl(grp, 0.054, 0.054, 0.028, 18, MAT.satinSteel, 0.12, 1.11, 0.08, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.045, 0.045, 0.008, 16, MAT.brightGray, 0.12, 1.11, 0.095, Math.PI * 0.5, 0, 0);
var sgAng = Math.PI * 0.28;
var sgX = Math.cos(sgAng) * (R + 0.058);
var sgZ = Math.sin(sgAng) * (R + 0.058);
var sgInX = Math.cos(sgAng) * (R - 0.01);
var sgInZ = Math.sin(sgAng) * (R - 0.01);
addBox(grp, 0.085, 0.028, 0.028, MAT.beige, (sgX + sgInX) * 0.5,  0.46, (sgZ + sgInZ) * 0.5, 0, -sgAng, 0);
addBox(grp, 0.085, 0.028, 0.028, MAT.beige, (sgX + sgInX) * 0.5, -0.22, (sgZ + sgInZ) * 0.5, 0, -sgAng, 0);
addCyl(grp, 0.024, 0.024, 0.032, 6, MAT.beige, sgX,  0.46, sgZ);
addCyl(grp, 0.024, 0.024, 0.032, 6, MAT.beige, sgX, -0.22, sgZ);
addCyl(grp, 0.014, 0.014, 0.36, 12, MAT.coolant, sgX, -0.02, sgZ);
addCyl(grp, 0.021, 0.021, 0.64, 14, MAT.glass, sgX, 0.12, sgZ);
grp.add(buildInst(GEO_HEX, MAT.brightSteel, bolts));
return grp;
}
function buildCtrl() {
var grp = new THREE.Group();
grp.name = 'CDU_Controller_Panel';
grp.position.set(0, 0, 1.34);
var bolts = [];
for (var side = -1; side <= 1; side += 2) {
var px = side * 1.42;
addBox(grp, 0.086, 3.00, 0.086, MAT.steelDark, px, -0.02, 0.005);
addBox(grp, 0.024, 2.94, 0.092, MAT.gunmetal, px - side * 0.034, -0.02, 0.005);
addBox(grp, 0.086, 0.068, 0.28, MAT.steelDark, px, -1.486, -0.10);
addCyl(grp, 0.044, 0.048, 0.024, 12, MAT.darkSlate, px, -1.508, 0.005);
bolts.push({ x: px, y: 1.42, z: 0.052, sx: 0.012, sy: 0.012, sz: 0.012, rx: Math.PI * 0.5, ry: 0, rz: 0 });
bolts.push({ x: px, y: -1.44, z: 0.052, sx: 0.012, sy: 0.012, sz: 0.012, rx: Math.PI * 0.5, ry: 0, rz: 0 });
}
addBox(grp, 2.92, 0.084, 0.086, MAT.steelDark, 0, -1.478, 0.005);
addBox(grp, 2.66, 0.042, 0.016, MAT.darkSlate, 0, -1.478, 0.046);
var louvers = [];
for (var lv = -9; lv <= 9; lv++) {
louvers.push({ x: lv * 0.135, y: -1.478, z: 0.052, sx: 0.095, sy: 0.012, sz: 0.010 });
}
grp.add(buildInst(GEO_BOX, MAT.steelLight, louvers));
addBox(grp, 2.92, 0.072, 0.125, MAT.steelDark, 0, 1.478, -0.005);
var fasciaGeo = extrudedPanelZ(2.74, 0.60, 0.078, 0.032, 0.012, 0.012);
fasciaGeo.translate(0, 1.14, 0);
grp.add(sh(new THREE.Mesh(fasciaGeo, MAT.gunmetal)));
addBox(grp, 2.62, 0.012, 0.014, MAT.satinSteel, 0, 1.408, 0.092);
addBox(grp, 2.62, 0.012, 0.014, MAT.satinSteel, 0, 0.872, 0.092);
for (var hs = -1; hs <= 1; hs += 2) {
var hx = hs * 1.29;
addCyl(grp, 0.014, 0.014, 0.072, 10, MAT.steelLight, hx, 1.28, 0.122, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.014, 0.014, 0.072, 10, MAT.steelLight, hx, 1.00, 0.122, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.015, 0.015, 0.30, 12, MAT.brightSteel, hx, 1.14, 0.156);
}
var scrCX = -0.55;
var scrCY = 1.14;
var bezelGeo = extrudedPanelZ(1.16, 0.45, 0.032, 0.022, 0.082, 0.006);
bezelGeo.translate(scrCX, scrCY, 0);
grp.add(sh(new THREE.Mesh(bezelGeo, MAT.satinSteel)));
addBox(grp, 1.06, 0.37, 0.016, MAT.screenBg, scrCX, scrCY, 0.108);
for (var bx = -1; bx <= 1; bx += 2) {
for (var by = -1; by <= 1; by += 2) {
bolts.push({ x: scrCX + bx * 0.545, y: scrCY + by * 0.195, z: 0.116, sx: 0.008, sy: 0.010, sz: 0.008, rx: Math.PI * 0.5, ry: 0, rz: 0 });
}
}
var uiGray = [
{ x: scrCX, y: scrCY + 0.152, z: 0.118, sx: 1.00, sy: 0.024, sz: 0.004 },
{ x: scrCX - 0.22, y: scrCY - 0.145, z: 0.118, sx: 0.48, sy: 0.008, sz: 0.004 },
{ x: scrCX + 0.25, y: scrCY - 0.075, z: 0.118, sx: 0.42, sy: 0.014, sz: 0.004 },
{ x: scrCX + 0.25, y: scrCY - 0.118, z: 0.118, sx: 0.42, sy: 0.014, sz: 0.004 }
];
var uiBeige = [];
var barH = [0.09, 0.14, 0.19, 0.16, 0.21, 0.17, 0.12];
for (var bi = 0; bi < barH.length; bi++) {
var bh = barH[bi];
uiBeige.push({
x: scrCX - 0.43 + bi * 0.068,
y: scrCY - 0.132 + bh * 0.5,
z: 0.119,
sx: 0.042, sy: bh, sz: 0.005
});
}
uiBeige.push({ x: scrCX + 0.18, y: scrCY - 0.075, z: 0.120, sx: 0.28, sy: 0.012, sz: 0.005 });
grp.add(buildInst(GEO_BOX, MAT.brightGray, uiGray));
grp.add(buildInst(GEO_BOX, MAT.beige, uiBeige));
addBox(grp, 0.34, 0.012, 0.005, MAT.copper, scrCX + 0.21, scrCY - 0.118, 0.120);
for (var rg = 0; rg < 2; rg++) {
var rgx = scrCX + 0.14 + rg * 0.22;
var rgy = scrCY + 0.042;
var ringBg = sh(new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.009, 6, 20), MAT.steelDark));
ringBg.position.set(rgx, rgy, 0.118);
grp.add(ringBg);
var ringArc = sh(new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.010, 6, 16, Math.PI * 1.35), rg === 0 ? MAT.beige : MAT.copper));
ringArc.position.set(rgx, rgy, 0.121);
ringArc.rotation.z = 0.6;
grp.add(ringArc);
}
addBox(grp, 0.66, 0.43, 0.022, MAT.charcoal, 0.46, 1.14, 0.094);
var keys = [];
for (var kr = 0; kr < 4; kr++) {
for (var kc = 0; kc < 3; kc++) {
keys.push({
x: 0.22 + kc * 0.092,
y: 1.28 - kr * 0.092,
z: 0.113,
sx: 0.068, sy: 0.062, sz: 0.022
});
}
}
var navCX = 0.635;
var navCY = 1.21;
keys.push(
{ x: navCX, y: navCY + 0.075, z: 0.113, sx: 0.056, sy: 0.048, sz: 0.022 },
{ x: navCX, y: navCY - 0.075, z: 0.113, sx: 0.056, sy: 0.048, sz: 0.022 },
{ x: navCX - 0.075, y: navCY, z: 0.113, sx: 0.048, sy: 0.056, sz: 0.022 },
{ x: navCX + 0.075, y: navCY, z: 0.113, sx: 0.048, sy: 0.056, sz: 0.022 }
);
grp.add(buildInst(GEO_BOX, MAT.brightGray, keys));
addBox(grp, 0.058, 0.058, 0.024, MAT.beige, navCX, navCY, 0.115);
addBox(grp, 0.17, 0.052, 0.022, MAT.beige, navCX, 1.005, 0.113);
addBox(grp, 0.34, 0.43, 0.022, MAT.charcoal, 1.02, 1.14, 0.094);
var statusCols = [MAT.beige, MAT.copper, MAT.satinSteel, MAT.satinSteel];
for (var si = 0; si < 4; si++) {
addBox(grp, 0.052, 0.026, 0.016, statusCols[si], 0.91 + si * 0.072, 1.305, 0.109);
}
for (var ki = 0; ki < 2; ki++) {
var kx = 0.945 + ki * 0.15;
addCyl(grp, 0.044, 0.048, 0.026, 18, MAT.steelLight, kx, 1.155, 0.115, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.036, 0.038, 0.034, 16, MAT.darkSlate, kx, 1.155, 0.138, Math.PI * 0.5, 0, 0);
addBox(grp, 0.012, 0.052, 0.014, MAT.beige, kx, 1.155, 0.156, 0, 0, ki === 0 ? -0.45 : 0.45);
}
addCyl(grp, 0.034, 0.038, 0.028, 16, MAT.brightSteel, 1.02, 1.005, 0.116, Math.PI * 0.5, 0, 0);
addBox(grp, 0.010, 0.036, 0.012, MAT.darkSlate, 1.02, 1.005, 0.130);
addBox(grp, 2.32, 0.50, 0.24, MAT.charcoal, 0, 1.14, -0.11);
addBox(grp, 2.36, 0.52, 0.024, MAT.steelDark, 0, 1.14, -0.002);
var hsFins = [];
for (var hf = 0; hf < 16; hf++) {
hsFins.push({ x: -1.04 + hf * 0.062, y: 1.14, z: -0.258, sx: 0.016, sy: 0.42, sz: 0.056 });
}
grp.add(buildInst(GEO_BOX, MAT.satinSteel, hsFins));
addBox(grp, 0.96, 0.048, 0.024, MAT.brightSteel, 0.54, 1.20, -0.242);
var terms = [];
for (var tb = 0; tb < 18; tb++) {
terms.push({ x: 0.10 + tb * 0.052, y: 1.20, z: -0.268, sx: 0.038, sy: 0.145, sz: 0.052 });
}
grp.add(buildInst(GEO_BOX, MAT.beige, terms));
addBox(grp, 0.96, 0.034, 0.018, MAT.copper, 0.54, 1.02, -0.240);
for (var cp = 0; cp < 4; cp++) {
addCyl(grp, 0.024, 0.024, 0.052, 12, MAT.darkSlate, 0.22 + cp * 0.21, 0.93, -0.248, Math.PI * 0.5, 0, 0);
}
grp.add(buildInst(GEO_HEX, MAT.brightSteel, bolts));
return grp;
}
function buildPrimaryValveTrain() {
var grp = new THREE.Group();
grp.name = 'Primary_FWS_Valve_Train';
var bolts = [];
addPipe(grp, [
[-1.38, -0.84, -1.314],
[-1.38, -0.84, -0.02],
[-0.95, -0.84, -0.02],
[-0.95, -0.84, -0.266]
], 0.054, 0.070, 38, 14, MAT.copper);
addFlange(grp, bolts, -1.38, -0.84, -1.32, 'z', 0.054, 0.102, 0.024, -1, MAT.copper, 6);
addFlange(grp, bolts, -0.95, -0.84, -0.26, 'z', 0.054, 0.104, 0.024, -1, MAT.copper, 6);
addPipe(grp, [
[-0.95, 0.36, -0.266],
[-0.95, 0.36,  0.04],
[-1.38, 0.36,  0.04],
[-1.38, 0.36, -1.314]
], 0.054, 0.070, 38, 14, MAT.copper);
addFlange(grp, bolts, -0.95, 0.36, -0.26, 'z', 0.054, 0.104, 0.024, -1, MAT.copper, 6);
addFlange(grp, bolts, -1.38, 0.36, -1.32, 'z', 0.054, 0.102, 0.024, -1, MAT.copper, 6);
addPipe(grp, [
[-1.38, -0.84, -0.62],
[-1.38,  0.36, -0.62]
], 0.046, 0.05, 16, 12, MAT.copper);
addCyl(grp, 0.078, 0.078, 0.11, 16, MAT.gunmetal, -1.38, -0.84, -0.62, Math.PI * 0.5, 0, 0);
addPipeCollar(grp, -1.38, -0.74, -0.62, 'y', 0.046, 0.032, MAT.beige);
addGlobeValve(grp, bolts, -1.165, 0.36, 0.04, 'x', 0.054, true);
add3WayValve(grp, bolts, -1.38, 0.36, -0.62, 0.054);
addCyl(grp, 0.076, 0.076, 0.16, 16, MAT.gunmetal, -1.38, -0.84, -0.28, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.054, 0.058, 0.15, 14, MAT.steelMid, -1.38, -0.94, -0.22, -0.72, 0, 0);
addCyl(grp, 0.064, 0.064, 0.024, 6, MAT.beige, -1.38, -0.995, -0.175, -0.72, 0, 0);
addSensor(grp, -1.38, -0.786, -0.96, 'y', 1, 'rtd');
addSensor(grp, -1.38,  0.414, -1.02, 'y', 1, 'press');
addSupportPost(grp, bolts, -1.38, 0.44, -1.22, -1.52);
addPipeClamp(grp, -1.38, -0.84, -1.22, 'z', 0.054);
addPipeClamp(grp, -1.38,  0.36, -1.22, 'z', 0.054);
grp.add(buildInst(GEO_HEX, MAT.brightSteel, bolts));
return grp;
}
function buildSuctionValveTrain() {
var grp = new THREE.Group();
grp.name = 'Secondary_Suction_Valve_Manifold';
var bolts = [];
addPipe(grp, [
[-0.53, -0.84, -0.254],
[-0.53, -0.84, -0.06],
[-0.53, -0.48, -0.06],
[-0.95, -0.48, -0.06],
[-0.95, -0.48,  0.114]
], 0.052, 0.068, 42, 14, MAT.steelMid);
addFlange(grp, bolts, -0.53, -0.84, -0.26, 'z', 0.052, 0.104, 0.024, -1, MAT.steelLight, 6);
addFlange(grp, bolts, -0.95, -0.48,  0.12, 'z', 0.052, 0.098, 0.024,  1, MAT.steelLight, 6);
addButterflyValve(grp, bolts, -0.74, -0.48, -0.06, 'x', 0.052, 'y', 1);
addSensor(grp, -0.478, -0.66, -0.06, 'x', 1, 'rtd');
addPipe(grp, [
[-0.544, -1.04,  0.52],
[-0.18,  -1.04,  0.52],
[-0.18,  -1.04, -0.31],
[ 0.98,  -1.04, -0.31]
], 0.056, 0.072, 46, 14, MAT.steelMid);
addFlange(grp, bolts, -0.55, -1.04, 0.52, 'x', 0.056, 0.100, 0.024, -1, MAT.steelLight, 6);
var capR = sh(new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10), MAT.steelLight));
capR.position.set(0.99, -1.04, -0.31);
grp.add(capR);
addCyl(grp, 0.078, 0.078, 0.155, 18, MAT.gunmetal, -0.37, -1.04, 0.52, 0, 0, Math.PI * 0.5);
addPipeCollar(grp, -0.445, -1.04, 0.52, 'x', 0.068, 0.020, MAT.copper);
addPipeCollar(grp, -0.295, -1.04, 0.52, 'x', 0.068, 0.020, MAT.copper);
addCyl(grp, 0.024, 0.024, 0.065, 10, MAT.steelLight, -0.37, -0.94, 0.52);
addBox(grp, 0.105, 0.072, 0.076, MAT.satinSteel, -0.37, -0.875, 0.52);
addBox(grp, 0.076, 0.036, 0.010, MAT.darkSlate, -0.37, -0.875, 0.560);
var pumpXs = [0.18, 0.96];
for (var pi = 0; pi < pumpXs.length; pi++) {
var px = pumpXs[pi];
addCyl(grp, 0.072, 0.072, 0.09, 16, MAT.steelLight, px, -1.04, -0.31, 0, 0, Math.PI * 0.5);
addPipe(grp, [[px, -1.04, -0.31], [px, -1.04, -0.066]], 0.054, 0.03, 10, 14, MAT.steelMid);
addFlange(grp, bolts, px, -1.04, -0.06, 'z', 0.054, 0.102, 0.024, 1, MAT.steelLight, 6);
addButterflyValve(grp, bolts, px, -1.04, -0.175, 'z', 0.054, 'y', 1);
}
addSensor(grp, 0.57, -0.984, -0.31, 'y', 1, 'press');
addPipe(grp, [
[0.98, -1.04, -0.31],
[0.98, -1.04, -0.86],
[0.98, -0.846, -0.86]
], 0.038, 0.060, 24, 12, MAT.steelMid);
addFlange(grp, bolts, 0.98, -0.84, -0.86, 'y', 0.038, 0.076, 0.020, 1, MAT.steelLight, 6);
addCyl(grp, 0.056, 0.056, 0.088, 14, MAT.beige, 0.98, -1.04, -0.56, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.016, 0.016, 0.060, 10, MAT.steelLight, 0.98, -0.97, -0.56);
addBox(grp, 0.11, 0.014, 0.022, MAT.copper, 0.94, -0.935, -0.56);
addSupportPost(grp, bolts, -0.04, -1.09, -0.31, -1.52);
addPipeClamp(grp, -0.04, -1.04, -0.31, 'x', 0.056);
addSupportPost(grp, bolts,  0.66, -1.09, -0.31, -1.52);
addPipeClamp(grp,  0.66, -1.04, -0.31, 'x', 0.056);
grp.add(buildInst(GEO_HEX, MAT.brightSteel, bolts));
return grp;
}
function buildDischargeValveTrain() {
var grp = new THREE.Group();
grp.name = 'Secondary_Discharge_Return_Manifold';
var bolts = [];
var disXs = [0.28, 1.06];
for (var di = 0; di < disXs.length; di++) {
var dx = disXs[di];
addPipe(grp, [[dx, -0.594, 0.15], [dx, 0.16, 0.15]], 0.052, 0.04, 16, 14, MAT.steelMid);
addFlange(grp, bolts, dx, -0.60, 0.15, 'y', 0.052, 0.100, 0.024, -1, MAT.steelLight, 6);
addCheckValve(grp, bolts, dx, -0.39, 0.15, 0.052);
addButterflyValve(grp, bolts, dx, -0.11, 0.15, 'y', 0.052, 'z', 1);
addCyl(grp, 0.078, 0.078, 0.11, 16, MAT.steelLight, dx, 0.16, 0.15, 0, 0, Math.PI * 0.5);
}
addCyl(grp, 0.068, 0.068, 1.08, 20, MAT.satinSteel, 0.68, 0.16, 0.15, 0, 0, Math.PI * 0.5);
var capL = sh(new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 10), MAT.steelLight));
capL.position.set(0.14, 0.16, 0.15);
grp.add(capL);
var capE = sh(new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 10), MAT.steelLight));
capE.position.set(1.22, 0.16, 0.15);
grp.add(capE);
addDialGauge(grp, 0.67, 0.226, 0.15);
addSensor(grp, 0.46, 0.226, 0.15, 'y', 1, 'press');
addSensor(grp, 0.88, 0.226, 0.15, 'y', 1, 'rtd');
addReliefValve(grp, 1.18, 0.226, 0.15);
addPipe(grp, [
[0.28, 0.16,  0.15],
[0.28, 0.56,  0.15],
[0.28, 0.56, -1.314]
], 0.056, 0.075, 36, 14, MAT.steelMid);
addFlange(grp, bolts, 0.28, 0.56, -1.32, 'z', 0.056, 0.104, 0.024, -1, MAT.steelLight, 6);
addCyl(grp, 0.086, 0.086, 0.20, 20, MAT.gunmetal, 0.28, 0.56, -0.58, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.098, 0.098, 0.022, 20, MAT.copper, 0.28, 0.56, -0.685, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.098, 0.098, 0.022, 20, MAT.copper, 0.28, 0.56, -0.475, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.028, 0.032, 0.065, 12, MAT.steelLight, 0.28, 0.67, -0.58);
addCyl(grp, 0.068, 0.068, 0.092, 18, MAT.satinSteel, 0.28, 0.745, -0.58, Math.PI * 0.5, 0, 0);
addCyl(grp, 0.054, 0.054, 0.012, 16, MAT.darkSlate, 0.28, 0.745, -0.532, Math.PI * 0.5, 0, 0);
addPipe(grp, [
[-0.08, 0.56, -1.314],
[-0.08, 0.56, -0.06],
[-0.08, 0.36, -0.06],
[-0.53, 0.36, -0.06],
[-0.53, 0.36, -0.254]
], 0.054, 0.070, 44, 14, MAT.steelMid);
addFlange(grp, bolts, -0.08, 0.56, -1.32, 'z', 0.054, 0.104, 0.024, -1, MAT.steelLight, 6);
addFlange(grp, bolts, -0.53, 0.36, -0.26, 'z', 0.054, 0.104, 0.024, -1, MAT.steelLight, 6);
addGlobeValve(grp, bolts, -0.08, 0.56, -0.82, 'z', 0.054, false);
addSensor(grp, -0.08, 0.614, -0.34, 'y', 1, 'rtd');
addSupportPost(grp, bolts, 0.10, 0.52, -1.22, -1.52);
addBox(grp, 0.48, 0.048, 0.048, MAT.steelDark, 0.10, 0.50, -1.22);
addPipeClamp(grp, -0.08, 0.56, -1.22, 'z', 0.054);
addPipeClamp(grp,  0.28, 0.56, -1.22, 'z', 0.056);
grp.add(buildInst(GEO_HEX, MAT.brightSteel, bolts));
return grp;
}
return [
{ id: 'hx',     obj: buildHX(),                  ex: [-1.50,  0.35, -1.40] },
{ id: 'tank',   obj: buildTank(),                ex: [ 1.55,  0.95, -1.25] },
{ id: 'filter', obj: buildFilter(),              ex: [-1.70, -0.35,  0.95] },
{ id: 'pump',   obj: buildPump(1, 0.18),         ex: [ 0.30, -1.25,  1.15] },
{ id: 'pump',   obj: buildPump(2, 0.96),         ex: [ 1.65, -1.15,  0.95] },
{ id: 'ctrl',   obj: buildCtrl(),                ex: [ 0.00,  0.25,  2.10] },
{ id: 'valve',  obj: buildPrimaryValveTrain(),   ex: [-2.35,  0.75, -0.20] },
{ id: 'valve',  obj: buildSuctionValveTrain(),   ex: [-0.10, -1.60, -0.60] },
{ id: 'valve',  obj: buildDischargeValveTrain(), ex: [ 0.25,  1.65, -0.10] }
];
};
window.GEMINI_MODELS.lc_cdu = (function (build, k) {
  return function (THREE) {
    var parts = build(THREE);
    parts.forEach(function (e) { e.obj.position.multiplyScalar(k); e.obj.scale.multiplyScalar(k); e.ex = e.ex.map(function (v) { return v * k; }); });
    return parts;
  };
})(window.GEMINI_MODELS.lc_cdu, 0.9);
