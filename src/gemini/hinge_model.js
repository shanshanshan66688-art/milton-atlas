window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.hinge = function (THREE) {
const parts = [];
const addPart = (id, obj, ex) => parts.push({ id, obj, ex });
const mat = (color, metalness = 0.76, roughness = 0.28) =>
new THREE.MeshStandardMaterial({ color, metalness, roughness });
const M = {
spine: mat(0xb6c0cc, 0.76, 0.30),
spineRecess: mat(0x9aa6b5, 0.72, 0.35),
cap: mat(0xd5dce4, 0.68, 0.26),
capTrim: mat(0xb4beca, 0.72, 0.30),
wing: mat(0x9eaab8, 0.78, 0.28),
wingBoss: mat(0xc0cad6, 0.80, 0.25),
gear: mat(0xcba86e, 0.80, 0.26),
gearHub: mat(0xb5935b, 0.78, 0.28),
camRotor: mat(0xadb8c6, 0.80, 0.26),
camFollow: mat(0xcbb99c, 0.78, 0.28),
spring: mat(0xd29660, 0.78, 0.28),
washer: mat(0xdcc07a, 0.82, 0.24),
plateDoor: mat(0xd6dde6, 0.68, 0.25),
plateCenter: mat(0xc4ceda, 0.74, 0.24),
bracket: mat(0x8296ae, 0.70, 0.32),
bracketBoss: mat(0xa8b8ca, 0.76, 0.28),
pinDark: mat(0x728092, 0.82, 0.24),
pinMid: mat(0x919faf, 0.78, 0.27),
pinBright: mat(0xd0d8e2, 0.84, 0.20),
};
class HelixCurve extends THREE.Curve {
constructor(r, len, turns) {
super();
this.r = r;
this.len = len;
this.turns = turns;
}
getPoint(t, target) {
const p = target || new THREE.Vector3();
const a = t * this.turns * Math.PI * 2;
let u;
if (t < 0.08) u = (t / 0.08) * 0.04;
else if (t > 0.92) u = 0.96 + ((t - 0.92) / 0.08) * 0.04;
else u = 0.04 + ((t - 0.08) / 0.84) * 0.92;
return p.set(Math.cos(a) * this.r, Math.sin(a) * this.r, (u - 0.5) * this.len);
}
}
function mesh(geo, material, x = 0, y = 0, z = 0) {
const m = new THREE.Mesh(geo, material);
m.position.set(x, y, z);
return m;
}
function addHoleCircle(shape, cx, cy, r, segs = 20) {
const p = new THREE.Path();
p.absarc(cx, cy, r, 0, Math.PI * 2, true);
shape.holes.push(p);
}
function makeStadiumPath(cx, cy, w, h, clockwise = true) {
const p = new THREE.Path();
if (w >= h) {
const r = h * 0.5;
const dx = w * 0.5 - r;
p.absarc(cx + dx, cy, r, -Math.PI * 0.5, Math.PI * 0.5, !clockwise);
p.absarc(cx - dx, cy, r, Math.PI * 0.5, Math.PI * 1.5, !clockwise);
} else {
const r = w * 0.5;
const dy = h * 0.5 - r;
if (clockwise) {
p.absarc(cx, cy + dy, r, 0, Math.PI, false);
p.absarc(cx, cy - dy, r, Math.PI, Math.PI * 2, false);
} else {
p.absarc(cx, cy - dy, r, 0, Math.PI, true);
p.absarc(cx, cy + dy, r, Math.PI, Math.PI * 2, true);
}
}
p.closePath();
return p;
}
function makeRoundedRectShape(x0, y0, x1, y1, r) {
const s = new THREE.Shape();
s.moveTo(x0 + r, y0);
s.lineTo(x1 - r, y0);
s.quadraticCurveTo(x1, y0, x1, y0 + r);
s.lineTo(x1, y1 - r);
s.quadraticCurveTo(x1, y1, x1 - r, y1);
s.lineTo(x0 + r, y1);
s.quadraticCurveTo(x0, y1, x0, y1 - r);
s.lineTo(x0, y0 + r);
s.quadraticCurveTo(x0, y0, x0 + r, y0);
return s;
}
function extrudeCentered(shape, depth, bevT = 0.003, bevS = 0.0025, curveSegs = 20) {
const g = new THREE.ExtrudeGeometry(shape, {
depth,
bevelEnabled: bevT > 0 && bevS > 0,
bevelThickness: bevT,
bevelSize: bevS,
bevelSegments: 2,
curveSegments: curveSegs,
});
g.translate(0, 0, -depth * 0.5);
return g;
}
function makeRingGeo(rOut, rIn, depth, bevT = 0.002, bevS = 0.0015, segs = 24) {
const s = new THREE.Shape();
s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
addHoleCircle(s, 0, 0, rIn, segs);
return extrudeCentered(s, depth, bevT, bevS, segs);
}
function makeLathePinZ(pts2D, segs = 20) {
const v = pts2D.map(([r, z]) => new THREE.Vector2(r, z));
const g = new THREE.LatheGeometry(v, segs);
g.rotateX(Math.PI * 0.5);
return g;
}
function makeSpurGearGeo(teeth, rPitch, depth, boreR) {
const m = (2 * rPitch) / teeth;
const rTip = rPitch + 0.84 * m;
const rRoot = rPitch - 1.16 * m;
const step = (Math.PI * 2) / teeth;
const s = new THREE.Shape();
for (let i = 0; i < teeth; i++) {
const a = i * step;
const pts = [
[rRoot, a - 0.29 * step],
[rPitch, a - 0.235 * step],
[rTip, a - 0.145 * step],
[rTip, a + 0.145 * step],
[rPitch, a + 0.235 * step],
[rRoot, a + 0.29 * step],
];
for (let j = 0; j < pts.length; j++) {
const px = Math.cos(pts[j][1]) * pts[j][0];
const py = Math.sin(pts[j][1]) * pts[j][0];
if (i === 0 && j === 0) s.moveTo(px, py);
else s.lineTo(px, py);
}
}
s.closePath();
addHoleCircle(s, 0, 0, boreR, 18);
return extrudeCentered(s, depth, 0.003, 0.0012, 12);
}
function makeWaveCamGeo(rIn, rOut, zFlat, zWaveMid, amp, lobes, segs = 64) {
const pos = [];
const idx = [];
const addStrip = (ringA, ringB, flip) => {
const ia = pos.length / 3;
for (let i = 0; i < segs; i++) pos.push(ringA[i][0], ringA[i][1], ringA[i][2]);
const ib = pos.length / 3;
for (let i = 0; i < segs; i++) pos.push(ringB[i][0], ringB[i][1], ringB[i][2]);
for (let i = 0; i < segs; i++) {
const j = (i + 1) % segs;
const a0 = ia + i, a1 = ia + j, b0 = ib + i, b1 = ib + j;
if (!flip) idx.push(a0, b0, b1, a0, b1, a1);
else idx.push(a0, b1, b0, a0, a1, b1);
}
};
const isWaveHi = zWaveMid > zFlat;
const outLo = [], outHi = [], inLo = [], inHi = [];
for (let i = 0; i < segs; i++) {
const a = (i / segs) * Math.PI * 2;
const c = Math.cos(a), s = Math.sin(a);
const zw = zWaveMid + amp * Math.cos(lobes * a);
const zLo = isWaveHi ? zFlat : zw;
const zHi = isWaveHi ? zw : zFlat;
outLo.push([rOut * c, rOut * s, zLo]);
outHi.push([rOut * c, rOut * s, zHi]);
inLo.push([rIn * c, rIn * s, zLo]);
inHi.push([rIn * c, rIn * s, zHi]);
}
addStrip(outLo, outHi, true);
addStrip(inLo, inHi, false);
addStrip(inHi, outHi, false);
addStrip(inLo, outLo, true);
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
geo.setIndex(idx);
geo.computeVertexNormals();
return geo;
}
function makeSpringMesh(r, len, turns, wireR, material) {
const g = new THREE.Group();
const curve = new HelixCurve(r, len, turns);
g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, wireR, 8, false), material));
const capGeo = new THREE.SphereGeometry(wireR, 8, 8);
const p0 = curve.getPoint(0);
const p1 = curve.getPoint(1);
g.add(mesh(capGeo, material, p0.x, p0.y, p0.z));
g.add(mesh(capGeo, material, p1.x, p1.y, p1.z));
return g;
}
function makeEClipGeo(rOut, rIn, depth) {
const s = new THREE.Shape();
const a0 = -Math.PI * 0.78;
const a1 = Math.PI * 0.78;
const steps = 20;
for (let i = 0; i <= steps; i++) {
const a = a0 + (a1 - a0) * (i / steps);
const x = Math.cos(a) * rOut;
const y = Math.sin(a) * rOut;
if (i === 0) s.moveTo(x, y);
else s.lineTo(x, y);
}
for (let i = steps; i >= 0; i--) {
const a = a0 + (a1 - a0) * (i / steps);
const tang = Math.abs(a) < 0.25 || Math.abs(Math.abs(a) - 2.0) < 0.22 ? rIn * 0.84 : rIn;
s.lineTo(Math.cos(a) * tang, Math.sin(a) * tang);
}
s.closePath();
return extrudeCentered(s, depth, 0.001, 0.0008, 12);
}
(function buildSpine() {
const grp = new THREE.Group();
const baseShape = new THREE.Shape();
baseShape.moveTo(-0.252, -0.142);
baseShape.lineTo(0.252, -0.142);
baseShape.lineTo(0.277, -0.120);
baseShape.lineTo(0.277, -0.108);
baseShape.lineTo(-0.277, -0.108);
baseShape.lineTo(-0.277, -0.120);
baseShape.closePath();
grp.add(mesh(extrudeCentered(baseShape, 3.83, 0.003, 0.003, 12), M.spine));
const wallSegs = [
[-1.915, -1.685],
[-1.235, -0.185],
[0.185, 1.235],
[1.685, 1.915],
];
for (const [z0, z1] of wallSegs) {
const len = z1 - z0;
const zc = (z0 + z1) * 0.5;
for (const sx of [-1, 1]) {
const ws = new THREE.Shape();
const xIn = sx * 0.242;
const xOut = sx * 0.277;
const xMin = Math.min(xIn, xOut);
const xMax = Math.max(xIn, xOut);
ws.moveTo(xMin, -0.108);
ws.lineTo(xMax, -0.108);
if (sx > 0) {
ws.lineTo(xMax, 0.032);
ws.lineTo(xMax - 0.010, 0.042);
ws.lineTo(xMin, 0.042);
} else {
ws.lineTo(xMax, 0.042);
ws.lineTo(xMin + 0.010, 0.042);
ws.lineTo(xMin, 0.032);
}
ws.closePath();
grp.add(mesh(extrudeCentered(ws, len - 0.006, 0.003, 0.0025, 8), M.spine, 0, 0, zc));
}
}
const grooveGeo = new THREE.BoxGeometry(0.008, 0.048, 0.24);
for (const sz of [-1, 1]) {
for (const sx of [-1, 1]) {
for (const zOff of [0.44, 0.72, 1.00]) {
grp.add(mesh(grooveGeo, M.spineRecess, sx * 0.278, -0.028, sz * zOff));
}
}
}
const keelGeo = new THREE.BoxGeometry(0.028, 0.125, 0.48);
grp.add(mesh(keelGeo, M.spineRecess, 0, -0.042, 0.50));
grp.add(mesh(keelGeo, M.spineRecess, 0, -0.042, -0.50));
const floorPanelGeo = new THREE.BoxGeometry(0.18, 0.004, 0.34);
for (const zc of [-1.46, -0.98, -0.50, 0, 0.50, 0.98, 1.46]) {
grp.add(mesh(floorPanelGeo, M.spineRecess, 0, -0.104, zc));
}
function makeBulkhead(holes, fullWidth = false) {
const hw = fullWidth ? 0.274 : 0.240;
const topY = fullWidth ? 0.040 : 0.036;
const s = new THREE.Shape();
s.moveTo(-hw, -0.105);
s.lineTo(hw, -0.105);
s.lineTo(hw, topY - 0.012);
s.lineTo(hw - 0.012, topY);
s.lineTo(0.045, topY);
s.lineTo(0.032, topY - 0.014);
s.lineTo(-0.032, topY - 0.014);
s.lineTo(-0.045, topY);
s.lineTo(-hw + 0.012, topY);
s.lineTo(-hw, topY - 0.012);
s.closePath();
for (const [hx, hy, hr] of holes) addHoleCircle(s, hx, hy, hr, 16);
return extrudeCentered(s, 0.024, 0.0025, 0.0018, 12);
}
const bhCamInner = makeBulkhead([
[-0.115, -0.025, 0.025], [0.115, -0.025, 0.025],
[-0.210, -0.023, 0.016], [0.210, -0.023, 0.016],
]);
const bhGear = makeBulkhead([
[-0.165, -0.025, 0.017], [-0.055, -0.025, 0.017],
[0.055, -0.025, 0.017], [0.165, -0.025, 0.017],
]);
const bhWingOuter = makeBulkhead([
[-0.210, -0.023, 0.016], [0.210, -0.023, 0.016],
[-0.090, -0.010, 0.014], [0.090, -0.010, 0.014],
]);
const bhEnd = makeBulkhead([[-0.12, -0.032, 0.018], [0.12, -0.032, 0.018]], true);
const springBossGeo = makeRingGeo(0.034, 0.024, 0.008, 0.001, 0.001, 18);
for (const sz of [-1, 1]) {
grp.add(mesh(bhCamInner, M.spine, 0, 0, sz * 0.235));
grp.add(mesh(bhGear, M.spine, 0, 0, sz * 0.765));
grp.add(mesh(bhGear, M.spine, 0, 0, sz * 1.195));
grp.add(mesh(bhWingOuter, M.spine, 0, 0, sz * 1.705));
grp.add(mesh(bhEnd, M.spine, 0, 0, sz * 1.902));
for (const sx of [-1, 1]) {
grp.add(mesh(springBossGeo, M.spineRecess, sx * 0.115, -0.025, sz * 0.747));
}
}
const railPinGeo = new THREE.CylinderGeometry(0.009, 0.011, 0.008, 12);
const railCoords = [];
for (const sz of [-1, 1]) {
for (const sx of [-1, 1]) {
for (const zc of [0.34, 0.66, 0.98, 1.80]) railCoords.push([sx * 0.258, 0.046, sz * zc]);
}
}
const railInst = new THREE.InstancedMesh(railPinGeo, M.wingBoss, railCoords.length);
const m4 = new THREE.Matrix4();
railCoords.forEach((c, i) => {
m4.makeTranslation(c[0], c[1], c[2]);
railInst.setMatrixAt(i, m4);
});
railInst.instanceMatrix.needsUpdate = true;
grp.add(railInst);
addPart('spine', grp, [0, 0, 0]);
})();
(function buildCap() {
const grp = new THREE.Group();
const shellShape = new THREE.Shape();
shellShape.moveTo(-0.319, -0.100);
shellShape.lineTo(-0.292, -0.100);
shellShape.lineTo(-0.292, -0.124);
shellShape.lineTo(-0.254, -0.155);
shellShape.lineTo(0.254, -0.155);
shellShape.lineTo(0.292, -0.124);
shellShape.lineTo(0.292, -0.100);
shellShape.lineTo(0.319, -0.100);
shellShape.quadraticCurveTo(0.322, -0.148, 0.270, -0.180);
shellShape.quadraticCurveTo(0.145, -0.203, 0, -0.203);
shellShape.quadraticCurveTo(-0.145, -0.203, -0.270, -0.180);
shellShape.quadraticCurveTo(-0.322, -0.148, -0.319, -0.100);
shellShape.closePath();
grp.add(mesh(extrudeCentered(shellShape, 3.88, 0.003, 0.0025, 24), M.cap));
const endShape = new THREE.Shape();
endShape.moveTo(-0.319, -0.100);
endShape.lineTo(0.319, -0.100);
endShape.quadraticCurveTo(0.322, -0.148, 0.270, -0.180);
endShape.quadraticCurveTo(0.145, -0.203, 0, -0.203);
endShape.quadraticCurveTo(-0.145, -0.203, -0.270, -0.180);
endShape.quadraticCurveTo(-0.322, -0.148, -0.319, -0.100);
endShape.closePath();
const endGeo = extrudeCentered(endShape, 0.036, 0.004, 0.0025, 24);
grp.add(mesh(endGeo, M.cap, 0, 0, 1.964));
grp.add(mesh(endGeo, M.cap, 0, 0, -1.964));
const railGeo = new THREE.BoxGeometry(0.022, 0.004, 3.60);
grp.add(mesh(railGeo, M.capTrim, -0.12, -0.151, 0));
grp.add(mesh(railGeo, M.capTrim, 0.12, -0.151, 0));
const stopGeo = new THREE.BoxGeometry(0.24, 0.034, 0.012);
grp.add(mesh(stopGeo, M.capTrim, 0, -0.132, 1.936));
grp.add(mesh(stopGeo, M.capTrim, 0, -0.132, -1.936));
const accentGeo = new THREE.BoxGeometry(0.006, 0.014, 3.76);
grp.add(mesh(accentGeo, M.capTrim, -0.318, -0.118, 0));
grp.add(mesh(accentGeo, M.capTrim, 0.318, -0.118, 0));
addPart('cap', grp, [0, -0.78, 0]);
})();
(function buildWings() {
function makeWingCheekGeo(depth) {
const s = new THREE.Shape();
s.moveTo(0.058, -0.020);
s.quadraticCurveTo(0.068, -0.056, 0.130, -0.070);
s.quadraticCurveTo(0.220, -0.084, 0.295, -0.082);
s.quadraticCurveTo(0.415, -0.074, 0.515, -0.042);
s.lineTo(0.618, -0.026);
s.absarc(0.625, 0.010, 0.037, -Math.PI * 0.52, Math.PI * 0.52, false);
s.lineTo(0.500, 0.048);
s.quadraticCurveTo(0.435, 0.050, 0.375, 0.036);
s.quadraticCurveTo(0.310, 0.018, 0.250, 0.024);
s.quadraticCurveTo(0.185, 0.042, 0.110, 0.040);
s.quadraticCurveTo(0.058, 0.032, 0.058, -0.020);
s.closePath();
const cx = 0.28, cy = 0.32, rMid = 0.35, hw = 0.0225;
const rIn = rMid - hw, rOut = rMid + hw;
const a1 = -114 * (Math.PI / 180);
const a2 = -62 * (Math.PI / 180);
const slot = new THREE.Path();
const segs = 22;
for (let i = 0; i <= segs; i++) {
const a = a1 + (a2 - a1) * (i / segs);
const x = cx + Math.cos(a) * rOut;
const y = cy + Math.sin(a) * rOut;
if (i === 0) slot.moveTo(x, y);
else slot.lineTo(x, y);
}
const c2x = cx + Math.cos(a2) * rMid;
const c2y = cy + Math.sin(a2) * rMid;
for (let i = 1; i <= 8; i++) {
const a = a2 + (Math.PI * i) / 8;
slot.lineTo(c2x + Math.cos(a) * hw, c2y + Math.sin(a) * hw);
}
for (let i = segs; i >= 0; i--) {
const a = a1 + (a2 - a1) * (i / segs);
slot.lineTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
}
const c1x = cx + Math.cos(a1) * rMid;
const c1y = cy + Math.sin(a1) * rMid;
for (let i = 1; i < 8; i++) {
const a = a1 + Math.PI + (Math.PI * i) / 8;
slot.lineTo(c1x + Math.cos(a) * hw, c1y + Math.sin(a) * hw);
}
slot.closePath();
s.holes.push(slot);
addHoleCircle(s, 0.625, 0.010, 0.0195, 18);
addHoleCircle(s, 0.090, -0.010, 0.0165, 16);
return extrudeCentered(s, depth, 0.0025, 0.0018, 18);
}
const cheekOuterGeo = makeWingCheekGeo(0.058);
const cheekCenterGeo = makeWingCheekGeo(0.054);
const outerBossRing = makeRingGeo(0.031, 0.0195, 0.008, 0.0015, 0.001, 18);
const innerBossRing = makeRingGeo(0.025, 0.0165, 0.008, 0.0015, 0.001, 16);
const wingSpecs = [
{ z: 1.46, isCenter: false, exZ: 0.26 },
{ z: 0.00, isCenter: true, exZ: 0.00 },
{ z: -1.46, isCenter: false, exZ: -0.26 },
];
for (const sp of wingSpecs) {
const gapHalf = sp.isCenter ? 0.115 : 0.127;
const innerSpan = sp.isCenter ? 0.172 : 0.194;
const cheekGeo = sp.isCenter ? cheekCenterGeo : cheekOuterGeo;
const bridgeGeo = new THREE.BoxGeometry(0.068, 0.062, innerSpan);
const noseWebGeo = new THREE.BoxGeometry(0.018, 0.044, innerSpan);
for (const sx of [-1, 1]) {
const grp = new THREE.Group();
const inner = new THREE.Group();
if (sx < 0) inner.rotation.y = Math.PI;
inner.add(mesh(cheekGeo, M.wing, 0, 0, -gapHalf));
inner.add(mesh(cheekGeo, M.wing, 0, 0, gapHalf));
inner.add(mesh(bridgeGeo, M.wing, 0.528, 0.002, 0));
inner.add(mesh(noseWebGeo, M.wing, 0.066, -0.006, 0));
const bossOff = gapHalf + (sp.isCenter ? 0.031 : 0.033);
inner.add(mesh(outerBossRing, M.wingBoss, 0.625, 0.010, -bossOff));
inner.add(mesh(outerBossRing, M.wingBoss, 0.625, 0.010, bossOff));
inner.add(mesh(innerBossRing, M.wingBoss, 0.090, -0.010, -bossOff));
inner.add(mesh(innerBossRing, M.wingBoss, 0.090, -0.010, bossOff));
if (sp.isCenter) {
const lifterGeo = new THREE.BoxGeometry(0.072, 0.014, innerSpan * 0.72);
inner.add(mesh(lifterGeo, M.wingBoss, 0.21, 0.036, 0));
}
inner.position.set(0, 0, sp.z);
grp.add(inner);
addPart('wing', grp, [sx * 0.78, 0.20, sp.exZ]);
}
}
})();
(function buildGears() {
const N = 10;
const gearGeo = makeSpurGearGeo(N, 0.055, 0.146, 0.0195);
const hubGeo = makeRingGeo(0.032, 0.0195, 0.022, 0.0015, 0.001, 20);
const collarGeo = makeRingGeo(0.039, 0.032, 0.012, 0.001, 0.001, 6);
const xPos = [-0.165, -0.055, 0.055, 0.165];
for (const sz of [-1, 1]) {
const grp = new THREE.Group();
const zc = sz * 0.98;
xPos.forEach((gx, i) => {
const gUnit = new THREE.Group();
gUnit.position.set(gx, -0.025, zc);
const toothMesh = new THREE.Mesh(gearGeo, M.gear);
toothMesh.rotation.z = i % 2 === 1 ? Math.PI / N : 0;
gUnit.add(toothMesh);
gUnit.add(mesh(hubGeo, M.gearHub, 0, 0, -0.088));
gUnit.add(mesh(hubGeo, M.gearHub, 0, 0, 0.088));
if (i === 0 || i === 3) {
gUnit.add(mesh(collarGeo, M.wingBoss, 0, 0, sz * 0.092));
}
grp.add(gUnit);
});
addPart('gear', grp, [0, 0.64, sz * 0.26]);
}
})();
(function buildCams() {
const rIn = 0.028, rOut = 0.068, amp = 0.022, lobes = 3;
const lugGeo = new THREE.BoxGeometry(0.018, 0.024, 0.044);
const washerGeo = makeRingGeo(0.064, 0.028, 0.012, 0.0015, 0.001, 28);
const rotorPosGeo = makeWaveCamGeo(rIn, rOut, 0.285, 0.370, amp, lobes);
const followPosGeo = makeWaveCamGeo(rIn, rOut, 0.485, 0.380, amp, lobes);
const rotorNegGeo = makeWaveCamGeo(rIn, rOut, -0.285, -0.370, amp, lobes);
const followNegGeo = makeWaveCamGeo(rIn, rOut, -0.485, -0.380, amp, lobes);
for (const sz of [-1, 1]) {
for (const sx of [-1, 1]) {
const cx = sx * 0.115;
const cy = -0.025;
const rotorGrp = new THREE.Group();
rotorGrp.add(mesh(sz > 0 ? rotorPosGeo : rotorNegGeo, M.camRotor, cx, cy, 0));
rotorGrp.add(mesh(lugGeo, M.camRotor, cx + sx * 0.066, cy, sz * 0.312));
addPart('cam', rotorGrp, [sx * 0.44, 0.44, 0]);
const followGrp = new THREE.Group();
followGrp.add(mesh(sz > 0 ? followPosGeo : followNegGeo, M.camFollow, cx, cy, 0));
followGrp.add(mesh(lugGeo, M.camFollow, cx + sx * 0.066, cy, sz * 0.458));
addPart('cam', followGrp, [sx * 0.44, 0.44, sz * 0.15]);
const sprGrp = new THREE.Group();
sprGrp.add(mesh(washerGeo, M.washer, cx, cy, sz * 0.499));
const sp = makeSpringMesh(0.050, 0.214, 6.5, 0.010, M.spring);
sp.position.set(cx, cy, sz * 0.621);
sprGrp.add(sp);
addPart('cam', sprGrp, [sx * 0.44, 0.44, sz * 0.31]);
}
}
})();
(function buildPlates() {
const cGrp = new THREE.Group();
const cs = makeRoundedRectShape(-0.141, -1.83, 0.141, 1.83, 0.024);
for (const zc of [-1.46, -0.98, -0.48, 0, 0.48, 0.98, 1.46]) {
cs.holes.push(makeStadiumPath(0, zc, 0.064, 0.16, true));
}
const cGeo = extrudeCentered(cs, 0.026, 0.003, 0.003, 18);
cGeo.rotateX(-Math.PI * 0.5);
cGrp.add(mesh(cGeo, M.plateCenter, 0, 0.082, 0));
const cRibGeo = new THREE.BoxGeometry(0.018, 0.008, 3.46);
cGrp.add(mesh(cRibGeo, M.wingBoss, -0.105, 0.062, 0));
cGrp.add(mesh(cRibGeo, M.wingBoss, 0.105, 0.062, 0));
addPart('plate', cGrp, [0, 1.28, 0]);
const ds = makeRoundedRectShape(0.164, -1.85, 0.662, 1.85, 0.030);
for (const zc of [-1.46, -0.98, -0.48, 0, 0.48, 0.98, 1.46]) {
ds.holes.push(makeStadiumPath(0.365, zc, 0.125, 0.21, true));
}
for (const zc of [-1.56, -0.98, -0.42, 0.42, 0.98, 1.56]) {
addHoleCircle(ds, 0.565, zc, 0.024, 16);
}
const dGeo = extrudeCentered(ds, 0.026, 0.003, 0.003, 18);
dGeo.rotateX(-Math.PI * 0.5);
const dRibGeo = new THREE.BoxGeometry(0.024, 0.008, 3.52);
const dCrossGeo = new THREE.BoxGeometry(0.42, 0.007, 0.026);
for (const sx of [-1, 1]) {
const grp = new THREE.Group();
const inner = new THREE.Group();
if (sx < 0) inner.rotation.y = Math.PI;
inner.add(mesh(dGeo, M.plateDoor, 0, 0.082, 0));
inner.add(mesh(dRibGeo, M.wingBoss, 0.215, 0.062, 0));
inner.add(mesh(dRibGeo, M.wingBoss, 0.618, 0.062, 0));
for (const zc of [-1.22, -0.73, -0.24, 0.24, 0.73, 1.22]) {
inner.add(mesh(dCrossGeo, M.wingBoss, 0.415, 0.062, zc));
}
grp.add(inner);
addPart('plate', grp, [sx * 0.52, 1.16, 0]);
}
})();
(function buildBrackets() {
const flangeShape = makeRoundedRectShape(0.692, -1.84, 0.918, 1.84, 0.026);
const screwZs = [-1.66, -1.06, -0.42, 0.42, 1.06, 1.66];
for (const zc of screwZs) addHoleCircle(flangeShape, 0.845, zc, 0.023, 16);
for (const zc of [-1.36, -0.74, 0, 0.74, 1.36]) {
flangeShape.holes.push(makeStadiumPath(0.845, zc, 0.056, 0.22, true));
}
const flangeGeo = extrudeCentered(flangeShape, 0.044, 0.003, 0.0025, 16);
flangeGeo.rotateX(-Math.PI * 0.5);
const barGeo = new THREE.BoxGeometry(0.080, 0.082, 3.64);
const screwBossGeo = makeRingGeo(0.036, 0.023, 0.010, 0.0015, 0.001, 18);
screwBossGeo.rotateX(-Math.PI * 0.5);
const earShape = new THREE.Shape();
earShape.moveTo(0.698, -0.026);
earShape.lineTo(0.625, -0.026);
earShape.absarc(0.625, 0.010, 0.036, -Math.PI * 0.5, Math.PI * 0.5, true);
earShape.lineTo(0.698, 0.046);
earShape.closePath();
addHoleCircle(earShape, 0.625, 0.010, 0.0195, 18);
const earGeo = extrudeCentered(earShape, 0.124, 0.003, 0.002, 18);
const dowelGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.042, 16);
dowelGeo.rotateZ(-Math.PI * 0.5);
for (const sx of [-1, 1]) {
const grp = new THREE.Group();
const inner = new THREE.Group();
if (sx < 0) inner.rotation.y = Math.PI;
inner.add(mesh(flangeGeo, M.bracket, 0, -0.003, 0));
inner.add(mesh(barGeo, M.bracket, 0.732, 0.003, 0));
for (const zc of [-1.46, 0, 1.46]) inner.add(mesh(earGeo, M.bracket, 0, 0, zc));
for (const zc of screwZs) inner.add(mesh(screwBossGeo, M.bracketBoss, 0.845, 0.025, zc));
for (const zc of [-1.20, 1.20]) inner.add(mesh(dowelGeo, M.bracketBoss, 0.938, -0.003, zc));
grp.add(inner);
addPart('bracket', grp, [sx * 1.34, -0.14, 0]);
}
})();
(function buildPins() {
const gearShaftGeo = makeLathePinZ([
[0.001, -0.194], [0.012, -0.194], [0.0155, -0.186],
[0.0155, -0.160], [0.013, -0.158], [0.013, -0.150], [0.0155, -0.148],
[0.0155, 0.148], [0.013, 0.150], [0.013, 0.158], [0.0155, 0.160],
[0.0155, 0.186], [0.012, 0.194], [0.001, 0.194],
], 16);
const bridgeShape = new THREE.Shape();
const gXs = [-0.165, -0.055, 0.055, 0.165];
bridgeShape.moveTo(-0.165, -0.036);
for (let i = 0; i < 3; i++) {
bridgeShape.quadraticCurveTo((gXs[i] + gXs[i + 1]) * 0.5, -0.024, gXs[i + 1], -0.036);
}
bridgeShape.absarc(0.165, 0, 0.036, -Math.PI * 0.5, Math.PI * 0.5, false);
for (let i = 3; i > 0; i--) {
bridgeShape.quadraticCurveTo((gXs[i] + gXs[i - 1]) * 0.5, 0.024, gXs[i - 1], 0.036);
}
bridgeShape.absarc(-0.165, 0, 0.036, Math.PI * 0.5, Math.PI * 1.5, false);
bridgeShape.closePath();
for (const gx of gXs) addHoleCircle(bridgeShape, gx, 0, 0.0185, 16);
const bridgeGeo = extrudeCentered(bridgeShape, 0.018, 0.002, 0.0015, 16);
for (const sz of [-1, 1]) {
const grp = new THREE.Group();
const zc = sz * 0.98;
for (const gx of gXs) grp.add(mesh(gearShaftGeo, M.pinDark, gx, -0.025, zc));
grp.add(mesh(bridgeGeo, M.pinMid, 0, -0.025, zc - 0.132));
grp.add(mesh(bridgeGeo, M.pinMid, 0, -0.025, zc + 0.132));
addPart('pin', grp, [0, 0.64, sz * 0.70]);
}
const camShaftGeo = makeLathePinZ([
[0.001, -0.236], [0.016, -0.236], [0.0215, -0.228],
[0.0215, -0.214], [0.016, -0.212], [0.016, -0.202], [0.0215, -0.200],
[0.0215, 0.226], [0.016, 0.236], [0.001, 0.236],
], 18);
const camEClipGeo = makeEClipGeo(0.035, 0.020, 0.008);
for (const sz of [-1, 1]) {
for (const sx of [-1, 1]) {
const grp = new THREE.Group();
const cx = sx * 0.115, cy = -0.025, cz = sz * 0.503;
const sh = mesh(camShaftGeo, M.pinDark, cx, cy, cz);
if (sz < 0) sh.rotation.y = Math.PI;
grp.add(sh);
grp.add(mesh(camEClipGeo, M.pinBright, cx, cy, sz * 0.273));
addPart('pin', grp, [sx * 0.44, 0.76, sz * 0.15]);
}
}
const sliderShape = new THREE.Shape();
const scx = 0.28, scy = 0.32, sMid = 0.35, shw = 0.0155;
const sa1 = -108 * (Math.PI / 180), sa2 = -95 * (Math.PI / 180);
for (let i = 0; i <= 10; i++) {
const a = sa1 + (sa2 - sa1) * (i / 10);
const x = scx + Math.cos(a) * (sMid + shw);
const y = scy + Math.sin(a) * (sMid + shw);
if (i === 0) sliderShape.moveTo(x, y);
else sliderShape.lineTo(x, y);
}
for (let i = 10; i >= 0; i--) {
const a = sa1 + (sa2 - sa1) * (i / 10);
sliderShape.lineTo(scx + Math.cos(a) * (sMid - shw), scy + Math.sin(a) * (sMid - shw));
}
sliderShape.closePath();
addHoleCircle(sliderShape, 0.210, -0.023, 0.0155, 14);
const sliderGeo = extrudeCentered(sliderShape, 0.120, 0.002, 0.0012, 14);
function makeSimplePinGeo(r, halfLen) {
return makeLathePinZ([
[0.001, -halfLen], [r * 0.72, -halfLen], [r, -halfLen + 0.007],
[r, halfLen - 0.007], [r * 0.72, halfLen], [0.001, halfLen],
], 16);
}
function makeClevisPinGeo(r, halfLen) {
return makeLathePinZ([
[0.001, -halfLen - 0.012], [r * 1.45, -halfLen - 0.012], [r * 1.55, -halfLen - 0.004],
[r * 1.55, -halfLen], [r, -halfLen],
[r, halfLen - 0.014], [r * 0.78, halfLen - 0.012], [r * 0.78, halfLen - 0.004],
[r, halfLen - 0.002], [r, halfLen + 0.008], [r * 0.7, halfLen + 0.014], [0.001, halfLen + 0.014],
], 16);
}
const clevisEClipGeo = makeEClipGeo(0.025, 0.014, 0.006);
const wingPinSpecs = [
{ z: 1.46, isCenter: false, exZ: 0.26, cExZ: 0.12 },
{ z: 0.00, isCenter: true, exZ: 0.00, cExZ: 0.00 },
{ z: -1.46, isCenter: false, exZ: -0.26, cExZ: -0.12 },
];
for (const sp of wingPinSpecs) {
const arcPinGeo = makeSimplePinGeo(0.014, sp.isCenter ? 0.165 : 0.185);
const inPinGeo = makeSimplePinGeo(0.0125, sp.isCenter ? 0.155 : 0.175);
const clHalf = sp.isCenter ? 0.148 : 0.162;
const clevisPinGeo = makeClevisPinGeo(0.0155, clHalf);
for (const sx of [-1, 1]) {
const g1 = new THREE.Group();
const in1 = new THREE.Group();
if (sx < 0) in1.rotation.y = Math.PI;
in1.add(mesh(sliderGeo, M.pinMid, 0, 0, 0));
in1.add(mesh(arcPinGeo, M.pinDark, 0.210, -0.023, 0));
in1.add(mesh(inPinGeo, M.pinDark, 0.090, -0.010, 0));
in1.position.set(0, 0, sp.z);
g1.add(in1);
addPart('pin', g1, [sx * 0.78, 0.54, sp.exZ]);
const g2 = new THREE.Group();
g2.add(mesh(clevisPinGeo, M.pinDark, sx * 0.625, 0.010, sp.z));
g2.add(mesh(clevisEClipGeo, M.pinBright, sx * 0.625, 0.010, sp.z + clHalf - 0.008));
addPart('pin', g2, [sx * 1.08, 0.04, sp.cExZ]);
}
}
const screwPts = [
[0.001, -0.024], [0.012, -0.024], [0.015, -0.019],
[0.015, 0.018], [0.028, 0.018], [0.030, 0.022],
[0.030, 0.033], [0.025, 0.037], [0.014, 0.037],
[0.014, 0.029], [0.001, 0.029],
];
const screwGeo = new THREE.LatheGeometry(screwPts.map(([r, y]) => new THREE.Vector2(r, y)), 14);
const screwZs = [-1.66, -1.06, -0.42, 0.42, 1.06, 1.66];
const m4 = new THREE.Matrix4();
for (const sx of [-1, 1]) {
const grp = new THREE.Group();
const inst = new THREE.InstancedMesh(screwGeo, M.pinBright, screwZs.length);
screwZs.forEach((zc, i) => {
m4.makeTranslation(sx * 0.845, 0.008, zc);
inst.setMatrixAt(i, m4);
});
inst.instanceMatrix.needsUpdate = true;
grp.add(inst);
addPart('pin', grp, [sx * 1.34, 0.26, 0]);
}
const stopShape = makeRoundedRectShape(-0.21, -0.092, 0.21, 0.018, 0.018);
addHoleCircle(stopShape, -0.12, -0.032, 0.018, 14);
addHoleCircle(stopShape, 0.12, -0.032, 0.018, 14);
stopShape.holes.push(makeStadiumPath(0, -0.037, 0.11, 0.044, true));
const stopGeo = extrudeCentered(stopShape, 0.11, 0.003, 0.002, 14);
const stopPinGeo = makeSimplePinGeo(0.0155, 0.072);
for (const sz of [-1, 1]) {
const grp = new THREE.Group();
const zc = sz * 1.805;
grp.add(mesh(stopGeo, M.pinMid, 0, 0, zc));
grp.add(mesh(stopPinGeo, M.pinDark, -0.12, -0.032, zc));
grp.add(mesh(stopPinGeo, M.pinDark, 0.12, -0.032, zc));
addPart('pin', grp, [0, -0.04, sz * 0.58]);
}
})();
return parts;
};
