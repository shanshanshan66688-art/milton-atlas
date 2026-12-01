window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.waveguide = function(THREE) {
const LX = -0.50;
const HW = 1.32, HH = 1.14, CR = 0.36;
const INC_X = -0.80, INC_Y = 0.46, INC_R = 0.22;
const EXP_POLY = [
[-0.46, 0.22],
[0.94, 0.22],
[0.64, 0.76],
[-0.36, 0.76]
];
const OUT_X0 = -0.54, OUT_X1 = 0.94, OUT_Y0 = -0.76, OUT_Y1 = 0.10, OUT_R = 0.06;
const MX = 1.58, MW = 0.68, MH = 1.80, MD = 0.26;
class FilletPathCurve extends THREE.Curve {
constructor(pts, fillet) {
super();
this.segs = [];
this.totalLen = 0;
const n = pts.length;
if (n < 2) return;
const f = fillet || 0.015;
const aPts = [];
const bPts = [];
for (let i = 1; i < n - 1; i++) {
const prev = pts[i - 1], cur = pts[i], next = pts[i + 1];
const vIn = new THREE.Vector3().subVectors(cur, prev);
const vOut = new THREE.Vector3().subVectors(next, cur);
const lIn = vIn.length(), lOut = vOut.length();
const d = Math.min(f, lIn * 0.35, lOut * 0.35);
vIn.normalize();
vOut.normalize();
aPts[i] = cur.clone().addScaledVector(vIn, -d);
bPts[i] = cur.clone().addScaledVector(vOut, d);
}
let cursor = pts[0];
for (let i = 1; i < n - 1; i++) {
this._pushLine(cursor, aPts[i]);
this._pushQuad(aPts[i], pts[i], bPts[i]);
cursor = bPts[i];
}
this._pushLine(cursor, pts[n - 1]);
}
_pushLine(a, b) {
const len = a.distanceTo(b);
if (len < 1e-6) return;
this.segs.push({ t: 0, a, b, s0: this.totalLen, len });
this.totalLen += len;
}
_pushQuad(a, c, b) {
let len = 0;
let prev = a;
const p = new THREE.Vector3();
for (let k = 1; k <= 8; k++) {
const u = k / 8, mu = 1 - u;
p.set(
mu * mu * a.x + 2 * mu * u * c.x + u * u * b.x,
mu * mu * a.y + 2 * mu * u * c.y + u * u * b.y,
mu * mu * a.z + 2 * mu * u * c.z + u * u * b.z
);
len += prev.distanceTo(p);
prev = p.clone();
}
if (len < 1e-6) return;
this.segs.push({ t: 1, a, c, b, s0: this.totalLen, len });
this.totalLen += len;
}
getPoint(t, optionalTarget) {
const out = optionalTarget || new THREE.Vector3();
if (!this.segs.length) return out.set(0, 0, 0);
const s = Math.max(0, Math.min(1, t)) * this.totalLen;
let seg = this.segs[this.segs.length - 1];
for (let i = 0; i < this.segs.length; i++) {
if (s <= this.segs[i].s0 + this.segs[i].len) {
seg = this.segs[i];
break;
}
}
const u = seg.len > 1e-8 ? (s - seg.s0) / seg.len : 0;
if (seg.t === 0) {
out.lerpVectors(seg.a, seg.b, u);
} else {
const mu = 1 - u;
out.set(
mu * mu * seg.a.x + 2 * mu * u * seg.c.x + u * u * seg.b.x,
mu * mu * seg.a.y + 2 * mu * u * seg.c.y + u * u * seg.b.y,
mu * mu * seg.a.z + 2 * mu * u * seg.c.z + u * u * seg.b.z
);
}
return out;
}
}
function mat(color, opts) {
return new THREE.MeshStandardMaterial(Object.assign({
color,
roughness: 0.32,
metalness: 0.22
}, opts || {}));
}
function rrShape(hw, hh, r) {
const cr = Math.min(r, hw * 0.95, hh * 0.95);
const s = new THREE.Shape();
s.moveTo(hw - cr, -hh);
s.absarc(hw - cr, -hh + cr, cr, -Math.PI * 0.5, 0, false);
s.absarc(hw - cr, hh - cr, cr, 0, Math.PI * 0.5, false);
s.absarc(-hw + cr, hh - cr, cr, Math.PI * 0.5, Math.PI, false);
s.absarc(-hw + cr, -hh + cr, cr, Math.PI, Math.PI * 1.5, false);
s.closePath();
return s;
}
function rrHole(hw, hh, r) {
const cr = Math.min(r, hw * 0.95, hh * 0.95);
const p = new THREE.Path();
p.moveTo(hw - cr, -hh);
p.absarc(-hw + cr, -hh + cr, cr, -Math.PI * 0.5, -Math.PI, true);
p.absarc(-hw + cr, hh - cr, cr, Math.PI, Math.PI * 0.5, true);
p.absarc(hw - cr, hh - cr, cr, Math.PI * 0.5, 0, true);
p.absarc(hw - cr, -hh + cr, cr, 0, -Math.PI * 0.5, true);
p.closePath();
return p;
}
function rrFrame(hw, hh, r, border) {
const s = rrShape(hw, hh, r);
const ihw = hw - border, ihh = hh - border, ir = Math.max(0.02, r - border);
s.holes.push(rrHole(ihw, ihh, ir));
return s;
}
function offsetPoly(pts, inset) {
const n = pts.length;
const lines = [];
for (let i = 0; i < n; i++) {
const a = pts[i], b = pts[(i + 1) % n];
const dx = b[0] - a[0], dy = b[1] - a[1];
const len = Math.hypot(dx, dy);
const nx = -dy / len, ny = dx / len;
lines.push({ px: a[0] + nx * inset, py: a[1] + ny * inset, dx: dx / len, dy: dy / len });
}
const res = [];
for (let i = 0; i < n; i++) {
const l1 = lines[(i + n - 1) % n], l2 = lines[i];
const det = l1.dx * l2.dy - l1.dy * l2.dx;
const rx = l2.px - l1.px, ry = l2.py - l1.py;
const t = (rx * l2.dy - ry * l2.dx) / det;
res.push([l1.px + t * l1.dx, l1.py + t * l1.dy]);
}
return res;
}
function polyShape(pts) {
const s = new THREE.Shape();
s.moveTo(pts[0][0], pts[0][1]);
for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
s.closePath();
return s;
}
function polyFrame(outerPts, innerPts) {
const s = polyShape(outerPts);
const h = new THREE.Path();
h.moveTo(innerPts[0][0], innerPts[0][1]);
for (let i = innerPts.length - 1; i >= 1; i--) h.lineTo(innerPts[i][0], innerPts[i][1]);
h.closePath();
s.holes.push(h);
return s;
}
function extrudeZ(shape, z0, z1, bt, bs, segs) {
const b = bt || 0;
const depth = Math.max(0.001, (z1 - z0) - 2 * b);
const geo = new THREE.ExtrudeGeometry(shape, {
depth,
bevelEnabled: b > 0,
bevelThickness: b,
bevelSize: bs || 0,
bevelSegments: 2,
curveSegments: segs || 28
});
geo.translate(0, 0, z0 + b);
return geo;
}
function clipLinePoly(poly, ox, oy, dx, dy) {
let uMin = -1e9, uMax = 1e9;
const n = poly.length;
for (let i = 0; i < n; i++) {
const a = poly[i], b = poly[(i + 1) % n];
const ex = b[0] - a[0], ey = b[1] - a[1];
const nx = -ey, ny = ex;
const num = (a[0] - ox) * nx + (a[1] - oy) * ny;
const den = dx * nx + dy * ny;
if (Math.abs(den) < 1e-9) {
if (num > 0) return null;
} else if (den > 0) {
uMin = Math.max(uMin, num / den);
} else {
uMax = Math.min(uMax, num / den);
}
}
return uMax > uMin ? [uMin, uMax] : null;
}
function makeBlazedRidgeGeo(w, h) {
const prof = [
[-w * 0.5, 0],
[w * 0.12, h],
[w * 0.28, h],
[w * 0.5, 0]
];
const pos = [];
const pushTri = (ax, ay, az, bx, by, bz, cx, cy, cz) => {
pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
};
for (let i = 0; i < 4; i++) {
const p0 = prof[i], p1 = prof[(i + 1) % 4];
pushTri(p0[0], -0.5, p0[1], p1[0], -0.5, p1[1], p1[0], 0.5, p1[1]);
pushTri(p0[0], -0.5, p0[1], p1[0], 0.5, p1[1], p0[0], 0.5, p0[1]);
}
pushTri(prof[0][0], 0.5, prof[0][1], prof[1][0], 0.5, prof[1][1], prof[2][0], 0.5, prof[2][1]);
pushTri(prof[0][0], 0.5, prof[0][1], prof[2][0], 0.5, prof[2][1], prof[3][0], 0.5, prof[3][1]);
pushTri(prof[0][0], -0.5, prof[0][1], prof[2][0], -0.5, prof[2][1], prof[1][0], -0.5, prof[1][1]);
pushTri(prof[0][0], -0.5, prof[0][1], prof[3][0], -0.5, prof[3][1], prof[2][0], -0.5, prof[2][1]);
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
geo.computeVertexNormals();
return geo;
}
function addInstanced(group, geo, material, list) {
if (!list.length) return null;
const im = new THREE.InstancedMesh(geo, material, list.length);
const dummy = new THREE.Object3D();
for (let i = 0; i < list.length; i++) {
const t = list[i];
dummy.position.set(t.x || 0, t.y || 0, t.z || 0);
dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0);
dummy.scale.set(t.sx === undefined ? 1 : t.sx, t.sy === undefined ? 1 : t.sy, t.sz === undefined ? 1 : t.sz);
dummy.updateMatrix();
im.setMatrixAt(i, dummy.matrix);
}
im.instanceMatrix.needsUpdate = true;
group.add(im);
return im;
}
function rrPoint(theta, hw, hh, r) {
const cx = Math.cos(theta), cy = Math.sin(theta);
const tx = Math.abs(cx) > 1e-8 ? hw / Math.abs(cx) : 1e9;
const ty = Math.abs(cy) > 1e-8 ? hh / Math.abs(cy) : 1e9;
let t = Math.min(tx, ty);
const px = t * cx, py = t * cy;
const ix = hw - r, iy = hh - r;
if (Math.abs(px) > ix && Math.abs(py) > iy) {
const ax = Math.sign(px) * ix;
const ay = Math.sign(py) * iy;
const b = cx * ax + cy * ay;
const c = ax * ax + ay * ay - r * r;
t = b + Math.sqrt(Math.max(0, b * b - c));
}
return [t * cx, t * cy];
}
function makeMeniscusGeos(hw, hh, r, z0, tc, kf, kb, nAng, nRad) {
const bnd = [];
for (let ia = 0; ia < nAng; ia++) {
bnd.push(rrPoint((ia / nAng) * Math.PI * 2, hw, hh, r));
}
const pos = [];
const idx = [];
pos.push(0, 0, z0);
for (let ir = 1; ir <= nRad; ir++) {
const u = ir / nRad;
for (let ia = 0; ia < nAng; ia++) {
const x = bnd[ia][0] * u, y = bnd[ia][1] * u;
pos.push(x, y, z0 - kf * (x * x + y * y));
}
}
for (let ia = 0; ia < nAng; ia++) {
const ia2 = (ia + 1) % nAng;
idx.push(0, 1 + ia, 1 + ia2);
}
for (let ir = 1; ir < nRad; ir++) {
const r0 = 1 + (ir - 1) * nAng;
const r1 = 1 + ir * nAng;
for (let ia = 0; ia < nAng; ia++) {
const ia2 = (ia + 1) % nAng;
idx.push(r0 + ia, r1 + ia, r1 + ia2);
idx.push(r0 + ia, r1 + ia2, r0 + ia2);
}
}
const backBase = pos.length / 3;
pos.push(0, 0, z0 - tc);
for (let ir = 1; ir <= nRad; ir++) {
const u = ir / nRad;
for (let ia = 0; ia < nAng; ia++) {
const x = bnd[ia][0] * u, y = bnd[ia][1] * u;
pos.push(x, y, z0 - tc - kb * (x * x + y * y));
}
}
for (let ia = 0; ia < nAng; ia++) {
const ia2 = (ia + 1) % nAng;
idx.push(backBase, backBase + 1 + ia2, backBase + 1 + ia);
}
for (let ir = 1; ir < nRad; ir++) {
const r0 = backBase + 1 + (ir - 1) * nAng;
const r1 = backBase + 1 + ir * nAng;
for (let ia = 0; ia < nAng; ia++) {
const ia2 = (ia + 1) % nAng;
idx.push(r0 + ia, r1 + ia2, r1 + ia);
idx.push(r0 + ia, r0 + ia2, r1 + ia2);
}
}
const lensGeo = new THREE.BufferGeometry();
lensGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
lensGeo.setIndex(idx);
lensGeo.computeVertexNormals();
const rimPos = [];
const rimIdx = [];
for (let ia = 0; ia < nAng; ia++) {
const x = bnd[ia][0], y = bnd[ia][1], r2 = x * x + y * y;
const zf = z0 - kf * r2;
const zb = z0 - tc - kb * r2;
const zm = 0.5 * (zf + zb);
rimPos.push(x, y, zf);
rimPos.push(x * 1.008, y * 1.008, zm);
rimPos.push(x, y, zb);
}
for (let ia = 0; ia < nAng; ia++) {
const ia2 = (ia + 1) % nAng;
const a0 = ia * 3, b0 = ia2 * 3;
rimIdx.push(a0, b0, b0 + 1, a0, b0 + 1, a0 + 1);
rimIdx.push(a0 + 1, b0 + 1, b0 + 2, a0 + 1, b0 + 2, a0 + 2);
}
const rimGeo = new THREE.BufferGeometry();
rimGeo.setAttribute('position', new THREE.Float32BufferAttribute(rimPos, 3));
rimGeo.setIndex(rimIdx);
rimGeo.computeVertexNormals();
return { lensGeo, rimGeo };
}
function addFiducial(group, x, y, z, material) {
const bar = new THREE.BoxGeometry(0.085, 0.009, 0.006);
const hBar = new THREE.Mesh(bar, material);
hBar.position.set(x, y, z);
group.add(hBar);
const vBar = new THREE.Mesh(bar, material);
vBar.position.set(x, y, z);
vBar.rotation.z = Math.PI * 0.5;
group.add(vBar);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 8, 24), material);
ring.position.set(x, y, z);
group.add(ring);
}
function buildSubstrate() {
const g = new THREE.Group();
g.position.x = LX;
const glassMat = mat(0x8ec5e0, {
transparent: true,
opacity: 0.40,
roughness: 0.08,
metalness: 0.14,
depthWrite: false
});
const rimMat = mat(0x5c7a94, { roughness: 0.34, metalness: 0.48 });
const grooveMat = mat(0x7896b0, { roughness: 0.28, metalness: 0.56 });
const fidMat = mat(0x6e8aa4, { roughness: 0.25, metalness: 0.65 });
const border = 0.048;
const glassMesh = new THREE.Mesh(
extrudeZ(rrShape(HW - border, HH - border, CR - border), -0.060, 0.060, 0.006, 0.004, 32),
glassMat
);
glassMesh.renderOrder = 1;
g.add(glassMesh);
g.add(new THREE.Mesh(
extrudeZ(rrFrame(HW, HH, CR, border), -0.064, 0.064, 0.008, 0.005, 32),
rimMat
));
g.add(new THREE.Mesh(
extrudeZ(rrFrame(HW + 0.014, HH + 0.014, CR + 0.012, 0.018), -0.018, 0.018, 0.004, 0.003, 32),
grooveMat
));
const keyShape = new THREE.Shape();
keyShape.moveTo(-0.14, -HH - 0.010);
keyShape.lineTo(-0.04, -HH - 0.010);
keyShape.lineTo(-0.02, -HH + 0.030);
keyShape.lineTo(-0.16, -HH + 0.030);
keyShape.closePath();
g.add(new THREE.Mesh(extrudeZ(keyShape, -0.056, 0.056, 0.004, 0.003, 8), grooveMat));
const serrations = [];
for (let i = -8; i <= 8; i++) {
const y = i * 0.085;
serrations.push({ x: -HW - 0.013, y, z: 0, sx: 0.010, sy: 0.022, sz: 0.066 });
serrations.push({ x: HW + 0.013, y, z: 0, sx: 0.010, sy: 0.022, sz: 0.066 });
}
for (let i = -9; i <= 9; i++) {
const x = i * 0.095;
serrations.push({ x, y: HH + 0.013, z: 0, sx: 0.022, sy: 0.010, sz: 0.066 });
if (x < -0.22 || x > 0.04) {
serrations.push({ x, y: -HH - 0.013, z: 0, sx: 0.022, sy: 0.010, sz: 0.066 });
}
}
addInstanced(g, new THREE.BoxGeometry(1, 1, 1), rimMat, serrations);
const fidPts = [
[-0.98, -0.78],
[-0.98, -0.14],
[1.04, 0.72],
[1.06, -0.76]
];
for (let i = 0; i < fidPts.length; i++) {
addFiducial(g, fidPts[i][0], fidPts[i][1], 0.059, fidMat);
}
const dotTransforms = [];
for (let k = 0; k < 5; k++) {
dotTransforms.push({ x: -1.04 + k * 0.045, y: -0.46, z: 0.059, rx: Math.PI * 0.5 });
}
addInstanced(g, new THREE.CylinderGeometry(0.010, 0.010, 0.006, 12), fidMat, dotTransforms);
return { id: 'substrate', obj: g, ex: [0, 0, 0] };
}
function buildIncoupler() {
const g = new THREE.Group();
g.position.set(LX + INC_X, INC_Y, 0);
const baseMat = mat(0x2ca8b8, { roughness: 0.28, metalness: 0.36 });
const ridgeMat = mat(0x4dd2e0, { roughness: 0.16, metalness: 0.58 });
const bezelMat = mat(0x6388a3, { roughness: 0.28, metalness: 0.52 });
const pad = new THREE.Mesh(new THREE.CylinderGeometry(INC_R, INC_R, 0.008, 48), baseMat);
pad.rotation.x = Math.PI * 0.5;
pad.position.z = 0.076;
g.add(pad);
const ringShape = new THREE.Shape();
ringShape.absarc(0, 0, INC_R + 0.022, 0, Math.PI * 2, false);
const hole = new THREE.Path();
hole.absarc(0, 0, INC_R - 0.004, 0, Math.PI * 2, true);
ringShape.holes.push(hole);
g.add(new THREE.Mesh(extrudeZ(ringShape, 0.072, 0.100, 0.004, 0.003, 44), bezelMat));
const ticks = [];
for (let k = 0; k < 4; k++) {
const a = k * Math.PI * 0.5;
ticks.push({
x: Math.cos(a) * (INC_R + 0.026),
y: Math.sin(a) * (INC_R + 0.026),
z: 0.088,
rz: a,
sx: 0.024,
sy: 0.012,
sz: 0.022
});
}
addInstanced(g, new THREE.BoxGeometry(1, 1, 1), bezelMat, ticks);
const pitch = 0.019;
const rClip = INC_R - 0.010;
const ridgeGeo = makeBlazedRidgeGeo(0.0125, 0.021);
const ridges = [];
const halfCount = Math.floor(rClip / pitch);
for (let i = -halfCount; i <= halfCount; i++) {
const x = i * pitch;
const sq = rClip * rClip - x * x;
if (sq <= 0.0004) continue;
const len = 2 * Math.sqrt(sq);
if (len < 0.04) continue;
ridges.push({ x, y: 0, z: 0.080, sy: len });
}
addInstanced(g, ridgeGeo, ridgeMat, ridges);
return { id: 'incoupler', obj: g, ex: [0, 0, 0.86] };
}
function buildExpander() {
const g = new THREE.Group();
g.position.x = LX;
const baseMat = mat(0x697be0, { roughness: 0.28, metalness: 0.34 });
const ridgeMat = mat(0x90a1fa, { roughness: 0.16, metalness: 0.56 });
const bezelMat = mat(0x6879b8, { roughness: 0.28, metalness: 0.50 });
const innerPoly = offsetPoly(EXP_POLY, 0.020);
const outerPoly = offsetPoly(EXP_POLY, -0.018);
g.add(new THREE.Mesh(extrudeZ(polyShape(EXP_POLY), 0.072, 0.080, 0, 0, 8), baseMat));
g.add(new THREE.Mesh(extrudeZ(polyFrame(outerPoly, innerPoly), 0.072, 0.100, 0.004, 0.003, 8), bezelMat));
const clipPoly = offsetPoly(EXP_POLY, 0.024);
const s2 = Math.SQRT1_2;
const dx = s2, dy = -s2;
const nx = s2, ny = s2;
let sMin = 1e9, sMax = -1e9;
for (let i = 0; i < clipPoly.length; i++) {
const s = clipPoly[i][0] * nx + clipPoly[i][1] * ny;
sMin = Math.min(sMin, s);
sMax = Math.max(sMax, s);
}
const pitch = 0.023;
const rz = Math.atan2(-dx, dy);
const ridgeGeo = makeBlazedRidgeGeo(0.014, 0.021);
const ridges = [];
for (let s = sMin + pitch * 0.5; s <= sMax - pitch * 0.5; s += pitch) {
const ox = s * nx, oy = s * ny;
const seg = clipLinePoly(clipPoly, ox, oy, dx, dy);
if (!seg) continue;
const len = seg[1] - seg[0];
if (len < 0.04) continue;
const um = 0.5 * (seg[0] + seg[1]);
ridges.push({ x: ox + um * dx, y: oy + um * dy, z: 0.080, rz, sy: len });
}
addInstanced(g, ridgeGeo, ridgeMat, ridges);
const pins = [];
for (let i = 0; i < EXP_POLY.length; i++) {
pins.push({ x: EXP_POLY[i][0], y: EXP_POLY[i][1], z: 0.101, rx: Math.PI * 0.5 });
}
addInstanced(g, new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12), bezelMat, pins);
return { id: 'expander', obj: g, ex: [0, 0, 0.72] };
}
function buildOutcoupler() {
const g = new THREE.Group();
const cx = 0.5 * (OUT_X0 + OUT_X1), cy = 0.5 * (OUT_Y0 + OUT_Y1);
const ohw = 0.5 * (OUT_X1 - OUT_X0), ohh = 0.5 * (OUT_Y1 - OUT_Y0);
g.position.set(LX + cx, cy, 0);
const baseMat = mat(0x3ab88a, { roughness: 0.28, metalness: 0.32 });
const ridgeMat = mat(0x5ee0ae, { roughness: 0.16, metalness: 0.54 });
const bezelMat = mat(0x4b947a, { roughness: 0.30, metalness: 0.48 });
g.add(new THREE.Mesh(extrudeZ(rrShape(ohw, ohh, OUT_R), 0.072, 0.080, 0, 0, 16), baseMat));
g.add(new THREE.Mesh(
extrudeZ(rrFrame(ohw + 0.018, ohh + 0.018, OUT_R + 0.015, 0.036), 0.072, 0.100, 0.004, 0.003, 18),
bezelMat
));
const pitch = 0.025;
const ridgeGeo = makeBlazedRidgeGeo(0.015, 0.020);
const ridges = [];
const yLim = ohh - 0.028;
const xLim = ohw - 0.028;
const rLim = Math.max(0.02, OUT_R - 0.022);
const count = Math.floor((2 * yLim) / pitch);
for (let i = 0; i <= count; i++) {
const y = yLim - i * pitch;
let halfW = xLim;
const dyCorner = Math.abs(y) - (yLim - rLim);
if (dyCorner > 0) {
const dxC = Math.sqrt(Math.max(0, rLim * rLim - dyCorner * dyCorner));
halfW = (xLim - rLim) + dxC;
}
if (halfW < 0.05) continue;
const frac = i / Math.max(1, count);
const depthScale = 0.68 + 0.48 * frac;
ridges.push({ x: 0, y, z: 0.080, rz: Math.PI * 0.5, sy: 2 * halfW, sz: depthScale });
}
addInstanced(g, ridgeGeo, ridgeMat, ridges);
const ticks = [];
for (let k = -2; k <= 2; k++) {
const ty = k * 0.15;
ticks.push({ x: -ohw - 0.022, y: ty, z: 0.090, sx: 0.016, sy: 0.010, sz: 0.018 });
ticks.push({ x: ohw + 0.022, y: ty, z: 0.090, sx: 0.016, sy: 0.010, sz: 0.018 });
}
addInstanced(g, new THREE.BoxGeometry(1, 1, 1), bezelMat, ticks);
return { id: 'outcoupler', obj: g, ex: [0, 0, 0.58] };
}
function buildCoat(isFront) {
const g = new THREE.Group();
g.position.x = LX;
const z0 = isFront ? 0.130 : -0.104;
const z1 = isFront ? 0.152 : -0.082;
const zm = 0.5 * (z0 + z1);
const filmHex = isFront ? 0xb49ee8 : 0x8cdbc8;
const rimHex = isFront ? 0x826ec2 : 0x52a392;
const sheenHex = isFront ? 0xd9ccff : 0xbcf2e4;
const filmMat = mat(filmHex, {
transparent: true,
opacity: 0.30,
roughness: 0.10,
metalness: 0.32,
depthWrite: false
});
const rimMat = mat(rimHex, { roughness: 0.24, metalness: 0.48 });
const sheenMat = mat(sheenHex, {
transparent: true,
opacity: 0.22,
roughness: 0.08,
metalness: 0.45,
depthWrite: false
});
const chw = HW - 0.046, chh = HH - 0.046, ccr = CR - 0.046;
const filmMesh = new THREE.Mesh(
extrudeZ(rrShape(chw - 0.026, chh - 0.026, ccr - 0.026), zm - 0.004, zm + 0.004, 0, 0, 28),
filmMat
);
filmMesh.renderOrder = 2;
g.add(filmMesh);
g.add(new THREE.Mesh(
extrudeZ(rrFrame(chw, chh, ccr, 0.028), z0 + 0.003, z1 - 0.003, 0.002, 0.002, 28),
rimMat
));
g.add(new THREE.Mesh(
extrudeZ(rrFrame(chw - 0.042, chh - 0.042, ccr - 0.042, 0.011), zm - 0.005, zm + 0.005, 0, 0, 28),
rimMat
));
const sheenZ = isFront ? zm + 0.0055 : zm - 0.0055;
const sheenSpecs = [
{ x: -0.35, y: 0.15, w: 1.40, h: 0.12 },
{ x: 0.18, y: -0.10, w: 1.55, h: 0.075 },
{ x: 0.48, y: -0.32, w: 0.95, h: 0.095 }
];
for (let i = 0; i < sheenSpecs.length; i++) {
const sp = sheenSpecs[i];
const sm = new THREE.Mesh(new THREE.BoxGeometry(sp.w, sp.h, 0.002), sheenMat);
sm.position.set(sp.x, sp.y, sheenZ);
sm.rotation.z = -Math.PI * 0.22;
sm.renderOrder = 2;
g.add(sm);
}
const stepCols = isFront ? [0x9f8cd8, 0x77b0d9, 0xc7b8f0] : [0x67b8a8, 0x7aaed4, 0x9de3d2];
const sx = isFront ? 1 : -1;
const sy = isFront ? 1 : -1;
for (let k = 0; k < 3; k++) {
const sz0 = z0 + k * 0.007;
const tabW = 0.20 - k * 0.045;
const tabH = 0.095 - k * 0.018;
const tab = new THREE.Mesh(
extrudeZ(rrShape(tabW * 0.5, tabH * 0.5, 0.016), sz0, sz0 + 0.0065, 0, 0, 10),
mat(stepCols[k], { roughness: 0.20, metalness: 0.45 })
);
tab.position.set(sx * (0.62 + k * 0.018), sy * (HH - 0.125 - k * 0.012), 0);
g.add(tab);
}
return { id: 'coat', obj: g, ex: [0, 0, isFront ? 1.32 : -0.96] };
}
function buildCover(isFront) {
const g = new THREE.Group();
g.position.x = LX;
const z0 = isFront ? 0.185 : -0.172;
const z1 = isFront ? 0.235 : -0.122;
const glassMat = mat(0xc4dced, {
transparent: true,
opacity: 0.26,
roughness: 0.07,
metalness: 0.15,
depthWrite: false
});
const frameMat = mat(0x93a5b5, { roughness: 0.28, metalness: 0.56 });
const sealMat = mat(0x6c7d8c, { roughness: 0.52, metalness: 0.24 });
const padMat = mat(0xb6c5d1, { roughness: 0.22, metalness: 0.65 });
const border = 0.056;
const glassMesh = new THREE.Mesh(
extrudeZ(rrShape(HW - border, HH - border, CR - border), z0 + 0.008, z1 - 0.008, 0.004, 0.003, 32),
glassMat
);
glassMesh.renderOrder = 3;
g.add(glassMesh);
g.add(new THREE.Mesh(
extrudeZ(rrFrame(HW, HH, CR, border), z0, z1, 0.006, 0.004, 32),
frameMat
));
const sealZ0 = isFront ? z0 : z1 - 0.014;
const sealZ1 = isFront ? z0 + 0.014 : z1;
g.add(new THREE.Mesh(
extrudeZ(rrFrame(HW - border, HH - border, CR - border, 0.024), sealZ0, sealZ1, 0.002, 0.002, 28),
sealMat
));
const pads = [];
const padZ = 0.5 * (sealZ0 + sealZ1);
const px = HW - border - 0.012, py = HH - border - 0.012;
const padCoords = [
[-0.78, py], [0, py], [0.78, py],
[-0.78, -py], [0, -py], [0.78, -py],
[-px, 0], [px, 0]
];
for (let i = 0; i < padCoords.length; i++) {
pads.push({ x: padCoords[i][0], y: padCoords[i][1], z: padZ, rx: Math.PI * 0.5 });
}
addInstanced(g, new THREE.CylinderGeometry(0.016, 0.016, 0.013, 14), padMat, pads);
const notch = new THREE.Mesh(
extrudeZ(rrShape(0.11, 0.018, 0.008), z0 + 0.004, z1 - 0.004, 0.002, 0.002, 10),
padMat
);
notch.position.set(0, HH - 0.028, 0);
g.add(notch);
return { id: 'cover', obj: g, ex: [0, 0, isFront ? 1.85 : -1.52] };
}
function buildRx() {
const g = new THREE.Group();
g.position.x = LX;
const rhw = HW - 0.045, rhh = HH - 0.045, rcr = CR - 0.030;
const z0 = -0.196, tc = 0.048, kf = 0.016, kb = 0.044;
const geos = makeMeniscusGeos(rhw, rhh, rcr, z0, tc, kf, kb, 96, 14);
const lensMat = mat(0xe6d6bc, {
transparent: true,
opacity: 0.44,
roughness: 0.09,
metalness: 0.12,
depthWrite: false
});
const edgeMat = mat(0xc7b393, { roughness: 0.44, metalness: 0.18 });
const clipMat = mat(0x9e896b, { roughness: 0.28, metalness: 0.64 });
const magMat = mat(0xc4b59e, { roughness: 0.22, metalness: 0.72 });
const lensMesh = new THREE.Mesh(geos.lensGeo, lensMat);
lensMesh.renderOrder = 2;
g.add(lensMesh);
g.add(new THREE.Mesh(geos.rimGeo, edgeMat));
const clipSpecs = [
{ x: 0, y: rhh + 0.005, w: 0.30, h: 0.036, rz: 0 },
{ x: 0, y: -rhh - 0.005, w: 0.30, h: 0.036, rz: 0 },
{ x: -rhw - 0.005, y: 0, w: 0.036, h: 0.28, rz: 0 },
{ x: rhw + 0.005, y: 0, w: 0.036, h: 0.28, rz: 0 }
];
for (let i = 0; i < clipSpecs.length; i++) {
const c = clipSpecs[i];
const r2 = c.x * c.x + c.y * c.y;
const zf = z0 - kf * r2;
const zb = z0 - tc - kb * r2;
const zm = 0.5 * (zf + zb);
const thick = (zf - zb) + 0.014;
const clip = new THREE.Mesh(new THREE.BoxGeometry(c.w, c.h, thick), clipMat);
clip.position.set(c.x, c.y, zm);
g.add(clip);
const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 16), magMat);
puck.rotation.x = Math.PI * 0.5;
puck.position.set(c.x * 0.96, c.y * 0.96, zf - 0.002);
g.add(puck);
}
const optCenter = new THREE.Mesh(
new THREE.TorusGeometry(0.055, 0.004, 8, 32),
mat(0xb89f78, { roughness: 0.32, metalness: 0.45 })
);
optCenter.position.set(0.20, -0.26, z0 - tc - kb * (0.04 + 0.0676) - 0.003);
g.add(optCenter);
return { id: 'rx', obj: g, ex: [0, 0, -2.14] };
}
function buildRay() {
const g = new THREE.Group();
g.position.x = LX;
const entryMat = mat(0xe87320, { roughness: 0.22, metalness: 0.22, emissive: 0xd45b0e, emissiveIntensity: 0.32 });
const tirMat = mat(0xf29629, { roughness: 0.20, metalness: 0.24, emissive: 0xd97614, emissiveIntensity: 0.30 });
const exitMat = mat(0xeab02e, { roughness: 0.22, metalness: 0.20, emissive: 0xc98a18, emissiveIntensity: 0.26 });
const nodeMat = mat(0xfff0c4, { roughness: 0.16, metalness: 0.35, emissive: 0xf2a638, emissiveIntensity: 0.40 });
const opticMat = mat(0x7892a8, { roughness: 0.26, metalness: 0.62 });
const zF = 0.044, zB = -0.044;
const yH = INC_Y;
const step = 0.24;
const addTube = (pts, radius, material, segs, fillet) => {
const curve = new FilletPathCurve(pts, fillet === undefined ? 0.016 : fillet);
const geo = new THREE.TubeGeometry(curve, segs || 48, radius, 10, false);
g.add(new THREE.Mesh(geo, material));
};
const addArrow = (pos, dir, r, h, material) => {
const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), material);
cone.position.copy(pos);
const up = new THREE.Vector3(0, 1, 0);
const d = dir.clone().normalize();
cone.quaternion.setFromUnitVectors(up, d);
g.add(cone);
};
const entryPts = [
new THREE.Vector3(INC_X, yH, 0.44),
new THREE.Vector3(INC_X, yH, zF)
];
addTube(entryPts, 0.016, entryMat, 12, 0);
addArrow(new THREE.Vector3(INC_X, yH, 0.28), new THREE.Vector3(0, 0, -1), 0.032, 0.072, entryMat);
const collarPts = [
new THREE.Vector2(0.040, 0.00),
new THREE.Vector2(0.088, 0.00),
new THREE.Vector2(0.095, 0.025),
new THREE.Vector2(0.078, 0.065),
new THREE.Vector2(0.056, 0.065),
new THREE.Vector2(0.040, 0.035)
];
const collar = new THREE.Mesh(new THREE.LatheGeometry(collarPts, 28), opticMat);
collar.rotation.x = Math.PI * 0.5;
collar.position.set(INC_X, yH, 0.415);
g.add(collar);
const lensGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.012, 24), entryMat);
lensGlow.rotation.x = Math.PI * 0.5;
lensGlow.position.set(INC_X, yH, 0.445);
g.add(lensGlow);
const horizPts = [
new THREE.Vector3(INC_X, yH, zF),
new THREE.Vector3(INC_X + step, yH, zB),
new THREE.Vector3(INC_X + 2 * step, yH, zF),
new THREE.Vector3(INC_X + 3 * step, yH, zB),
new THREE.Vector3(INC_X + 4 * step, yH, zF),
new THREE.Vector3(INC_X + 5 * step, yH, zB),
new THREE.Vector3(INC_X + 6 * step, yH, zF)
];
addTube(horizPts, 0.0135, tirMat, 96, 0.018);
const tirNodes = [];
for (let i = 0; i < horizPts.length; i++) {
tirNodes.push({ x: horizPts[i].x, y: horizPts[i].y, z: horizPts[i].z, rx: Math.PI * 0.5 });
}
addArrow(
new THREE.Vector3(INC_X + 1.5 * step, yH, 0),
new THREE.Vector3(step, 0, zF - zB),
0.024, 0.056, tirMat
);
addArrow(
new THREE.Vector3(INC_X + 4.5 * step, yH, 0),
new THREE.Vector3(step, 0, zB - zF),
0.024, 0.056, tirMat
);
const branchXs = [INC_X + 2 * step, INC_X + 4 * step, INC_X + 6 * step];
const exitYs = [yH - 2 * step, yH - 4 * step];
for (let b = 0; b < branchXs.length; b++) {
const bx = branchXs[b];
const vPts = [
new THREE.Vector3(bx, yH, zF),
new THREE.Vector3(bx, yH - step, zB),
new THREE.Vector3(bx, yH - 2 * step, zF),
new THREE.Vector3(bx, yH - 3 * step, zB),
new THREE.Vector3(bx, yH - 4 * step, zF)
];
const rad = b === 1 ? 0.0125 : 0.0105;
addTube(vPts, rad, tirMat, 72, 0.016);
for (let k = 1; k < vPts.length; k++) {
tirNodes.push({ x: vPts[k].x, y: vPts[k].y, z: vPts[k].z, rx: Math.PI * 0.5 });
}
addArrow(
new THREE.Vector3(bx, yH - 1.5 * step, 0),
new THREE.Vector3(0, -step, zF - zB),
0.021, 0.048, tirMat
);
for (let e = 0; e < exitYs.length; e++) {
const ey = exitYs[e];
addTube([
new THREE.Vector3(bx, ey, zF),
new THREE.Vector3(bx, ey, -0.58)
], 0.0095, exitMat, 12, 0);
addArrow(new THREE.Vector3(bx, ey, -0.45), new THREE.Vector3(0, 0, -1), 0.022, 0.054, exitMat);
}
}
addInstanced(g, new THREE.CylinderGeometry(0.022, 0.022, 0.007, 14), nodeMat, tirNodes);
const eyeCenterX = branchXs[1];
const eyeCenterY = 0.5 * (exitYs[0] + exitYs[1]);
const eyeRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.006, 8, 40), opticMat);
eyeRing1.position.set(eyeCenterX, eyeCenterY, -0.58);
g.add(eyeRing1);
const eyeRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.005, 8, 32), exitMat);
eyeRing2.position.set(eyeCenterX, eyeCenterY, -0.58);
g.add(eyeRing2);
const retTicks = [];
for (let k = 0; k < 4; k++) {
const a = k * Math.PI * 0.5;
retTicks.push({
x: eyeCenterX + Math.cos(a) * 0.28,
y: eyeCenterY + Math.sin(a) * 0.28,
z: -0.58,
rz: a,
sx: 0.065,
sy: 0.010,
sz: 0.010
});
}
addInstanced(g, new THREE.BoxGeometry(1, 1, 1), opticMat, retTicks);
return { id: 'ray', obj: g, ex: [0, 0, 0.28] };
}
function buildMirror() {
const g = new THREE.Group();
g.position.set(MX, 0, 0);
const glassMat = mat(0xa8d4ea, {
transparent: true,
opacity: 0.26,
roughness: 0.08,
metalness: 0.14,
depthWrite: false
});
const edgeMat = mat(0x63829c, { roughness: 0.30, metalness: 0.54 });
const capMat = mat(0x8fa1b2, { roughness: 0.28, metalness: 0.58 });
const fullMirrorMat = mat(0xd8e4ef, { roughness: 0.09, metalness: 0.88 });
const fullEdgeMat = mat(0x4b7c9c, { roughness: 0.26, metalness: 0.62 });
const seamMat = mat(0x5584a0, { roughness: 0.28, metalness: 0.55 });
const barShape = rrShape(MW * 0.5, MD * 0.5, 0.022);
const barGeo = extrudeZ(barShape, -MH * 0.5, MH * 0.5, 0.006, 0.004, 16);
barGeo.rotateX(Math.PI * 0.5);
const barMesh = new THREE.Mesh(barGeo, glassMat);
barMesh.renderOrder = 3;
g.add(barMesh);
const railPos = [
[-MW * 0.5 + 0.008, -MD * 0.5 + 0.008],
[MW * 0.5 - 0.008, -MD * 0.5 + 0.008],
[-MW * 0.5 + 0.008, MD * 0.5 - 0.008],
[MW * 0.5 - 0.008, MD * 0.5 - 0.008]
];
const rails = [];
for (let i = 0; i < 4; i++) {
rails.push({ x: railPos[i][0], y: 0, z: railPos[i][1], sx: 0.012, sy: MH, sz: 0.012 });
}
addInstanced(g, new THREE.BoxGeometry(1, 1, 1), edgeMat, rails);
const capShape = rrShape(MW * 0.5 + 0.012, MD * 0.5 + 0.012, 0.026);
for (let s = -1; s <= 1; s += 2) {
const capGeo = extrudeZ(capShape, 0, 0.064, 0.006, 0.004, 16);
capGeo.rotateX(Math.PI * 0.5);
const cap = new THREE.Mesh(capGeo, capMat);
cap.position.y = s > 0 ? MH * 0.5 + 0.064 : -MH * 0.5;
g.add(cap);
for (let k = -1; k <= 1; k += 2) {
const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.028, 12), edgeMat);
pin.position.set(k * 0.18, s * (MH * 0.5 + 0.076), 0);
g.add(pin);
}
}
const alpha = Math.PI / 6;
const mirrorW = MW - 0.044;
const mirrorL = 0.216 / Math.sin(alpha);
const mirrorT = 0.007;
function addSlantedFacet(yCenter, faceMat, trimMat, isOpaque) {
const fg = new THREE.Group();
fg.position.y = yCenter;
fg.rotation.x = alpha;
const plate = new THREE.Mesh(new THREE.BoxGeometry(mirrorW, mirrorL, mirrorT), faceMat);
if (!isOpaque) plate.renderOrder = 2;
fg.add(plate);
const tW = 0.009;
const topBar = new THREE.Mesh(new THREE.BoxGeometry(mirrorW, tW, tW), trimMat);
topBar.position.y = mirrorL * 0.5;
fg.add(topBar);
const botBar = new THREE.Mesh(new THREE.BoxGeometry(mirrorW, tW, tW), trimMat);
botBar.position.y = -mirrorL * 0.5;
fg.add(botBar);
for (let side = -1; side <= 1; side += 2) {
const sBar = new THREE.Mesh(new THREE.BoxGeometry(tW, mirrorL, tW), trimMat);
sBar.position.x = side * (mirrorW * 0.5);
fg.add(sBar);
}
g.add(fg);
}
addSlantedFacet(0.67, fullMirrorMat, fullEdgeMat, true);
const mirrorYs = [0.43, 0.23, 0.03, -0.17, -0.37, -0.57];
for (let i = 0; i < mirrorYs.length; i++) {
const f = i / (mirrorYs.length - 1);
const pm = mat(0x96d0e6, {
transparent: true,
opacity: 0.34 + f * 0.42,
roughness: 0.11,
metalness: 0.46 + f * 0.38,
depthWrite: false
});
addSlantedFacet(mirrorYs[i], pm, seamMat, false);
}
const inputPort = new THREE.Mesh(
extrudeZ(rrFrame(0.22, 0.11, 0.03, 0.018), MD * 0.5 - 0.006, MD * 0.5 + 0.006, 0.002, 0.002, 16),
fullEdgeMat
);
inputPort.position.set(0, 0.67, 0);
g.add(inputPort);
return { id: 'mirror', obj: g, ex: [0.78, 0, 0] };
}
return [
buildCover(true),
buildCoat(true),
buildIncoupler(),
buildExpander(),
buildOutcoupler(),
buildRay(),
buildSubstrate(),
buildCoat(false),
buildCover(false),
buildRx(),
buildMirror()
];
};
(function(){var f=window.GEMINI_MODELS.waveguide;window.GEMINI_MODELS.waveguide=function(THREE){var a=f(THREE);a.forEach(function(p){p.obj.scale.multiplyScalar(0.85);p.obj.position.multiplyScalar(0.85);p.ex=p.ex.map(function(v){return v*0.85});});return a;};})();
