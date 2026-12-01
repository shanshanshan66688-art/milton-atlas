window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.microdisp = function(THREE) {
const XC = -0.78;
const HS = 0.37;
class FlexLeadCurve extends THREE.Curve {
constructor(xOff) {
super();
this.xOff = xOff;
}
getPoint(t, target) {
const out = target || new THREE.Vector3();
const p = fpcPoint(t);
return out.set(this.xOff, p[1], p[0]);
}
}
function fpcPoint(t) {
if (t < 0.25) {
const u = t / 0.25;
return [0.580, -0.308 - 0.182 * u];
}
if (t < 0.55) {
const u = (t - 0.25) / 0.30;
const a = Math.PI + u * (Math.PI * 0.5);
return [0.710 + 0.130 * Math.cos(a), -0.490 + 0.130 * Math.sin(a)];
}
const u = (t - 0.55) / 0.45;
return [0.710 + 0.470 * u, -0.620 - 0.025 * (1 - Math.cos(Math.PI * u)) * 0.5];
}
const M = (color, roughness, metalness, extra) =>
new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness }, extra || {}));
const mats = {
housingMain: M(0x7c8b99, 0.42, 0.46),
housingMach: M(0xb6c0ca, 0.28, 0.62),
housingIn: M(0x525c66, 0.78, 0.18),
barrelMain: M(0x697787, 0.35, 0.56),
barrelLight: M(0xbdc6cf, 0.28, 0.66),
barrelDark: M(0x4c5660, 0.82, 0.20),
brass: M(0xcba86e, 0.28, 0.72),
steel: M(0x9eaab6, 0.25, 0.76),
ceramic: M(0x9ca6b2, 0.44, 0.24),
silicon: M(0x48525e, 0.38, 0.52),
gold: M(0xdcb85c, 0.24, 0.80),
pcb: M(0x4b7e8a, 0.46, 0.18),
ic: M(0x56616d, 0.42, 0.28),
mlcc: M(0xc8ad82, 0.48, 0.12),
copper: M(0xcf875a, 0.30, 0.76),
tim: M(0x7cb9de, 0.72, 0.04),
aluBase: M(0xc0cad3, 0.32, 0.62),
aluFin: M(0xd0d9e2, 0.28, 0.66),
kapton: M(0xd9852e, 0.36, 0.18),
trace: M(0xe6b266, 0.26, 0.72),
stiffener: M(0x5e867a, 0.52, 0.14),
lcp: M(0xe0dad0, 0.50, 0.06),
coax: M(0xb8c2ca, 0.42, 0.22),
glassCube: M(0xd4eefc, 0.06, 0.08, { transparent: true, opacity: 0.24, depthWrite: false }),
glassEdge: M(0x88c2e4, 0.22, 0.25, { transparent: true, opacity: 0.68 }),
glassFrost: M(0xc6dfee, 0.48, 0.10, { transparent: true, opacity: 0.55 }),
dichroR: M(0xe85678, 0.12, 0.36, {
emissive: 0xb8244a, emissiveIntensity: 0.32,
transparent: true, opacity: 0.54, side: THREE.DoubleSide, depthWrite: false
}),
dichroB: M(0x3aaae8, 0.12, 0.36, {
emissive: 0x166cb8, emissiveIntensity: 0.32,
transparent: true, opacity: 0.54, side: THREE.DoubleSide, depthWrite: false
}),
lensCrown: M(0x9cd4f2, 0.06, 0.12, { transparent: true, opacity: 0.44 }),
lensFlint: M(0xbac6f2, 0.07, 0.12, { transparent: true, opacity: 0.48 }),
lensRim: M(0xc8e2f0, 0.46, 0.12, { transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
pixR: M(0xf0483e, 0.24, 0.15, { emissive: 0xd8241e, emissiveIntensity: 0.48 }),
pixG: M(0x2cd46b, 0.24, 0.15, { emissive: 0x12a648, emissiveIntensity: 0.48 }),
pixB: M(0x3888ff, 0.24, 0.15, { emissive: 0x1a5ae4, emissiveIntensity: 0.48 }),
colR: M(0xd96862, 0.38, 0.35),
colG: M(0x5ab87e, 0.38, 0.35),
colB: M(0x5c90d9, 0.38, 0.35)
};
function chamferShape(w, h, c) {
const hw = w * 0.5, hh = h * 0.5, k = Math.min(c, hw * 0.45, hh * 0.45);
const s = new THREE.Shape();
s.moveTo(-hw + k, -hh);
s.lineTo(hw - k, -hh);
s.lineTo(hw, -hh + k);
s.lineTo(hw, hh - k);
s.lineTo(hw - k, hh);
s.lineTo(-hw + k, hh);
s.lineTo(-hw, hh - k);
s.lineTo(-hw, -hh + k);
s.closePath();
return s;
}
function chamferBox(w, h, t, c, bev) {
const b = bev || 0;
const s = chamferShape(w - 2 * b, h - 2 * b, Math.max(0.002, c - b));
const d = Math.max(0.002, t - 2 * b);
const g = new THREE.ExtrudeGeometry(s, {
depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2
});
g.translate(0, 0, -d * 0.5);
return g;
}
function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
const m = new THREE.Mesh(geo, mat);
if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
parent.add(m);
return m;
}
function addScrews(parent, coords, radius, headH, axis, mat) {
const gHead = new THREE.CylinderGeometry(radius, radius, headH, 12);
const gSock = new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, headH * 0.25, 6);
const imH = new THREE.InstancedMesh(gHead, mat || mats.steel, coords.length);
const imS = new THREE.InstancedMesh(gSock, mats.housingIn, coords.length);
imH.frustumCulled = false;
imS.frustumCulled = false;
const d = new THREE.Object3D();
for (let i = 0; i < coords.length; i++) {
const p = coords[i];
d.position.set(p[0], p[1], p[2]);
d.rotation.set(axis === 'z' ? Math.PI * 0.5 : 0, 0, axis === 'x' ? -Math.PI * 0.5 : 0);
d.updateMatrix();
imH.setMatrixAt(i, d.matrix);
const off = (p[3] || 1) * (headH * 0.42);
d.position.set(
p[0] + (axis === 'x' ? off : 0),
p[1] + (axis === 'y' ? off : 0),
p[2] + (axis === 'z' ? off : 0)
);
d.updateMatrix();
imS.setMatrixAt(i, d.matrix);
}
imH.instanceMatrix.needsUpdate = true;
imS.instanceMatrix.needsUpdate = true;
parent.add(imH, imS);
}
function buildXCube() {
const g = new THREE.Group();
g.position.set(XC, 0, 0);
const S = HS * 2;
const hFilm = S * 0.96;
const halfDiag = HS * Math.SQRT2 * 0.965;
const coreR = 0.008;
const vaneW = halfDiag - coreR - 0.004;
const seam = addMesh(g, new THREE.CylinderGeometry(coreR, coreR, hFilm, 12), mats.glassEdge, 0, 0, 0);
seam.renderOrder = 2;
const gVane = new THREE.BoxGeometry(vaneW, hFilm, 0.004);
const angles = [Math.PI * 0.25, Math.PI * 1.25, -Math.PI * 0.25, Math.PI * 0.75];
for (let i = 0; i < 4; i++) {
const a = angles[i];
const mat = i < 2 ? mats.dichroR : mats.dichroB;
const dist = coreR + 0.004 + vaneW * 0.5;
const v = addMesh(g, gVane, mat, Math.cos(a) * dist, 0, -Math.sin(a) * dist, 0, a, 0);
v.renderOrder = 2;
}
const cube = addMesh(g, new THREE.BoxGeometry(S, S, S), mats.glassCube);
cube.renderOrder = 3;
const eR = 0.007;
const ePos = HS - eR * 0.5;
const gEdge = new THREE.BoxGeometry(S, eR, eR);
for (let s1 = -1; s1 <= 1; s1 += 2) {
for (let s2 = -1; s2 <= 1; s2 += 2) {
addMesh(g, gEdge, mats.glassEdge, 0, s1 * ePos, s2 * ePos);
addMesh(g, gEdge, mats.glassEdge, s1 * ePos, 0, s2 * ePos, 0, 0, Math.PI * 0.5);
addMesh(g, gEdge, mats.glassEdge, s1 * ePos, s2 * ePos, 0, 0, Math.PI * 0.5, 0);
}
}
const capS = new THREE.Shape();
const o = HS - 0.012, inn = HS - 0.065;
capS.moveTo(-o, -o); capS.lineTo(o, -o); capS.lineTo(o, o); capS.lineTo(-o, o); capS.closePath();
const hole = new THREE.Path();
hole.moveTo(-inn, -inn); hole.lineTo(-inn, inn); hole.lineTo(inn, inn); hole.lineTo(inn, -inn); hole.closePath();
capS.holes.push(hole);
const gCap = new THREE.ExtrudeGeometry(capS, { depth: 0.004, bevelEnabled: false });
gCap.rotateX(Math.PI * 0.5);
addMesh(g, gCap, mats.glassFrost, 0, HS + 0.004, 0);
addMesh(g, gCap, mats.glassFrost, 0, -HS, 0);
return g;
}
function buildHousingHalf(isTop) {
const g = new THREE.Group();
g.position.set(XC, 0, 0);
const inner = new THREE.Group();
if (!isTop) inner.rotation.x = Math.PI;
g.add(inner);
const gDeck = chamferBox(0.96, 0.96, 0.113, 0.10, 0.012);
gDeck.rotateX(Math.PI * 0.5);
addMesh(inner, gDeck, mats.housingMain, 0, 0.4485, 0);
const gPad = chamferBox(0.11, 0.11, 0.016, 0.02, 0.003);
gPad.rotateX(Math.PI * 0.5);
for (let sx = -1; sx <= 1; sx += 2) {
for (let sz = -1; sz <= 1; sz += 2) {
addMesh(inner, gPad, mats.housingMach, sx * 0.30, 0.384, sz * 0.30);
}
}
const wallH = 0.387;
const wallY = 0.005 + wallH * 0.5;
const gPost = chamferBox(0.094, 0.094, wallH, 0.032, 0.005);
gPost.rotateX(Math.PI * 0.5);
for (let sx = -1; sx <= 1; sx += 2) {
for (let sz = -1; sz <= 1; sz += 2) {
addMesh(inner, gPost, mats.housingMain, sx * 0.433, wallY, sz * 0.433);
}
}
const lintelH = 0.137;
const lintelY = 0.255 + lintelH * 0.5;
const jambW = 0.076;
const gLintelX = new THREE.BoxGeometry(0.094, lintelH, 0.620);
const gJambX = new THREE.BoxGeometry(0.094, wallH, jambW);
addMesh(inner, gLintelX, mats.housingMain, -0.433, lintelY, 0);
addMesh(inner, gJambX, mats.housingMain, -0.433, wallY, 0.348);
addMesh(inner, gJambX, mats.housingMain, -0.433, wallY, -0.348);
const gLintelZ = new THREE.BoxGeometry(0.620, lintelH, 0.094);
const gJambZ = new THREE.BoxGeometry(jambW, wallH, 0.094);
for (let sz = -1; sz <= 1; sz += 2) {
addMesh(inner, gLintelZ, mats.housingMain, 0, lintelY, sz * 0.433);
addMesh(inner, gJambZ, mats.housingMain, 0.348, wallY, sz * 0.433);
addMesh(inner, gJambZ, mats.housingMain, -0.348, wallY, sz * 0.433);
}
const gLip = chamferBox(0.66, 0.036, 0.022, 0.008, 0.003);
addMesh(inner, gLip, mats.housingMach, 0, 0.273, 0.486);
addMesh(inner, gLip, mats.housingMach, 0, 0.273, -0.486);
addMesh(inner, gLip, mats.housingMach, -0.486, 0.273, 0, 0, Math.PI * 0.5, 0);
const fw = new THREE.Shape();
const rHole = 0.340;
const aMin = Math.asin(0.005 / rHole);
fw.moveTo(rHole * Math.cos(aMin), 0.005);
fw.lineTo(0.386, 0.005);
fw.lineTo(0.386, 0.392);
fw.lineTo(-0.386, 0.392);
fw.lineTo(-0.386, 0.005);
fw.lineTo(-rHole * Math.cos(aMin), 0.005);
fw.absarc(0, 0, rHole, Math.PI - aMin, aMin, true);
fw.closePath();
const gFW = new THREE.ExtrudeGeometry(fw, { depth: 0.094, bevelEnabled: false, curveSegments: 28 });
addMesh(inner, gFW, mats.housingMain, 0.386, 0, 0, 0, Math.PI * 0.5, 0);
const col = new THREE.Shape();
const a0 = 0.022, a1 = Math.PI - 0.022;
col.moveTo(0.475 * Math.cos(a0), 0.475 * Math.sin(a0));
col.absarc(0, 0, 0.475, a0, a1, false);
col.lineTo(0.352 * Math.cos(a1), 0.352 * Math.sin(a1));
col.absarc(0, 0, 0.352, a1, a0, true);
col.closePath();
const gCol = new THREE.ExtrudeGeometry(col, { depth: 0.110, bevelEnabled: false, curveSegments: 32 });
addMesh(inner, gCol, mats.housingMach, 0.480, 0, 0, 0, Math.PI * 0.5, 0);
const lin = new THREE.Shape();
lin.moveTo(0.352 * Math.cos(a0), 0.352 * Math.sin(a0));
lin.absarc(0, 0, 0.352, a0, a1, false);
lin.lineTo(0.340 * Math.cos(a1), 0.340 * Math.sin(a1));
lin.absarc(0, 0, 0.340, a1, a0, true);
lin.closePath();
const gLin = new THREE.ExtrudeGeometry(lin, { depth: 0.106, bevelEnabled: false, curveSegments: 32 });
addMesh(inner, gLin, mats.housingIn, 0.482, 0, 0, 0, Math.PI * 0.5, 0);
const gEar = new THREE.CylinderGeometry(0.058, 0.062, 0.070, 16);
const earScrews = [];
for (let s = -1; s <= 1; s += 2) {
const ez = s * 0.345, ey = 0.345;
addMesh(inner, gEar, mats.housingMach, 0.525, ey, ez, 0, 0, Math.PI * 0.5);
earScrews.push([0.568, ey, ez, 1]);
}
addScrews(inner, earScrews, 0.026, 0.018, 'x');
const gLug = chamferBox(0.072, 0.070, 0.056, 0.015, 0.004);
for (let sx = -1; sx <= 1; sx += 2) {
for (let sz = -1; sz <= 1; sz += 2) {
addMesh(inner, gLug, mats.housingMach, sx * 0.435, 0.044, sz * 0.485);
}
}
if (isTop) {
const gRib = chamferBox(0.70, 0.042, 0.046, 0.012, 0.004);
for (let i = 0; i < 4; i++) {
const rz = -0.27 + i * 0.18;
if (Math.abs(rz) > 0.14) addMesh(inner, gRib, mats.housingMach, 0, 0.526, rz);
}
addMesh(inner, new THREE.CylinderGeometry(0.165, 0.180, 0.036, 28), mats.housingMach, 0, 0.523, 0);
addMesh(inner, new THREE.TorusGeometry(0.115, 0.014, 12, 28), mats.brass, 0, 0.541, 0, Math.PI * 0.5, 0, 0);
addMesh(inner, new THREE.CylinderGeometry(0.070, 0.070, 0.012, 20), mats.housingIn, 0, 0.542, 0);
addScrews(inner, [
[-0.38, 0.514, -0.38, 1], [0.38, 0.514, -0.38, 1],
[-0.38, 0.514, 0.38, 1], [0.38, 0.514, 0.38, 1]
], 0.028, 0.018, 'y');
} else {
const gFoot = chamferBox(0.76, 0.052, 0.135, 0.016, 0.005);
for (let sz = -1; sz <= 1; sz += 2) {
addMesh(inner, gFoot, mats.housingMach, 0, 0.531, sz * 0.255);
addMesh(inner, new THREE.CylinderGeometry(0.026, 0.026, 0.022, 16), mats.brass, -0.26, 0.552, sz * 0.255);
addMesh(inner, new THREE.CylinderGeometry(0.026, 0.026, 0.022, 16), mats.brass, 0.26, 0.552, sz * 0.255);
}
addMesh(inner, chamferBox(0.42, 0.026, 0.26, 0.02, 0.004), mats.housingIn, 0, 0.518, 0);
}
return g;
}
function makeChannelRoot(rotY) {
const g = new THREE.Group();
g.position.set(XC, 0, 0);
const inner = new THREE.Group();
inner.rotation.y = rotY;
g.add(inner);
return { root: g, inner };
}
function buildPanel(rotY, pixMat, colMat) {
const { root, inner } = makeChannelRoot(rotY);
addMesh(inner, chamferBox(0.58, 0.47, 0.034, 0.035, 0.005), mats.ceramic, 0, 0, 0.467);
addMesh(inner, chamferBox(0.52, 0.41, 0.018, 0.025, 0.003), colMat, 0, 0, 0.441);
addMesh(inner, chamferBox(0.48, 0.37, 0.020, 0.012, 0.002), mats.silicon, 0, 0, 0.422);
const gBarH = new THREE.BoxGeometry(0.410, 0.012, 0.008);
const gBarV = new THREE.BoxGeometry(0.012, 0.304, 0.008);
addMesh(inner, gBarH, mats.gold, 0, 0.146, 0.410);
addMesh(inner, gBarH, mats.gold, 0, -0.146, 0.410);
addMesh(inner, gBarV, mats.gold, 0.199, 0, 0.410);
addMesh(inner, gBarV, mats.gold, -0.199, 0, 0.410);
const cols = 16, rows = 12;
const gPix = new THREE.BoxGeometry(0.0165, 0.0165, 0.0095);
const imPix = new THREE.InstancedMesh(gPix, pixMat, cols * rows);
imPix.frustumCulled = false;
const d = new THREE.Object3D();
let k = 0;
for (let r = 0; r < rows; r++) {
for (let c = 0; c < cols; c++) {
d.position.set((c - (cols - 1) * 0.5) * 0.0235, (r - (rows - 1) * 0.5) * 0.0225, 0.4072);
d.rotation.set(0, 0, 0);
d.scale.set(1, 1, 1);
d.updateMatrix();
imPix.setMatrixAt(k++, d.matrix);
}
}
imPix.instanceMatrix.needsUpdate = true;
inner.add(imPix);
const gPad = new THREE.BoxGeometry(0.014, 0.010, 0.005);
const imPad = new THREE.InstancedMesh(gPad, mats.gold, 28);
imPad.frustumCulled = false;
k = 0;
for (let sy = -1; sy <= 1; sy += 2) {
for (let i = 0; i < 14; i++) {
d.position.set((i - 6.5) * 0.028, sy * 0.168, 0.411);
d.updateMatrix();
imPad.setMatrixAt(k++, d.matrix);
}
}
imPad.instanceMatrix.needsUpdate = true;
inner.add(imPad);
const gPin = new THREE.CylinderGeometry(0.012, 0.012, 0.014, 10);
for (let sx = -1; sx <= 1; sx += 2) {
for (let sy = -1; sy <= 1; sy += 2) {
addMesh(inner, gPin, mats.steel, sx * 0.252, sy * 0.198, 0.444, Math.PI * 0.5, 0, 0);
}
}
return root;
}
function buildBackplane(rotY) {
const { root, inner } = makeChannelRoot(rotY);
addMesh(inner, chamferBox(0.72, 0.60, 0.062, 0.055, 0.006), mats.pcb, 0, 0, 0.551);
addMesh(inner, chamferBox(0.50, 0.39, 0.008, 0.018, 0.002), mats.silicon, 0, 0, 0.517);
const gRingH = new THREE.BoxGeometry(0.52, 0.014, 0.008);
const gRingV = new THREE.BoxGeometry(0.014, 0.41, 0.008);
addMesh(inner, gRingH, mats.gold, 0, 0.198, 0.517);
addMesh(inner, gRingH, mats.gold, 0, -0.198, 0.517);
addMesh(inner, gRingV, mats.gold, 0.253, 0, 0.517);
addMesh(inner, gRingV, mats.gold, -0.253, 0, 0.517);
const cols = 12, rows = 9;
const gBump = new THREE.CylinderGeometry(0.0065, 0.0065, 0.011, 8);
gBump.rotateX(Math.PI * 0.5);
const imB = new THREE.InstancedMesh(gBump, mats.gold, cols * rows);
imB.frustumCulled = false;
const d = new THREE.Object3D();
let k = 0;
for (let r = 0; r < rows; r++) {
for (let c = 0; c < cols; c++) {
d.position.set((c - (cols - 1) * 0.5) * 0.036, (r - (rows - 1) * 0.5) * 0.036, 0.508);
d.rotation.set(0, 0, 0);
d.updateMatrix();
imB.setMatrixAt(k++, d.matrix);
}
}
imB.instanceMatrix.needsUpdate = true;
inner.add(imB);
addMesh(inner, chamferBox(0.36, 0.27, 0.016, 0.02, 0.003), mats.copper, 0, 0.02, 0.590);
addMesh(inner, chamferBox(0.28, 0.068, 0.022, 0.01, 0.003), mats.ic, 0, 0.215, 0.593);
addMesh(inner, chamferBox(0.064, 0.19, 0.020, 0.008, 0.002), mats.ic, -0.255, 0.04, 0.592);
addMesh(inner, chamferBox(0.064, 0.19, 0.020, 0.008, 0.002), mats.ic, 0.255, 0.04, 0.592);
const gCap = new THREE.BoxGeometry(0.026, 0.014, 0.014);
const gEnd = new THREE.BoxGeometry(0.030, 0.013, 0.013);
const imC = new THREE.InstancedMesh(gCap, mats.mlcc, 16);
const imE = new THREE.InstancedMesh(gEnd, mats.steel, 16);
imC.frustumCulled = false;
imE.frustumCulled = false;
k = 0;
for (let sx = -1; sx <= 1; sx += 2) {
for (let i = 0; i < 8; i++) {
d.position.set(sx * 0.315, -0.14 + i * 0.044, 0.589);
d.updateMatrix();
imC.setMatrixAt(k, d.matrix);
d.scale.set(1, 0.92, 0.92);
d.updateMatrix();
imE.setMatrixAt(k, d.matrix);
d.scale.set(1, 1, 1);
k++;
}
}
imC.instanceMatrix.needsUpdate = true;
imE.instanceMatrix.needsUpdate = true;
inner.add(imC, imE);
addMesh(inner, chamferBox(0.29, 0.056, 0.024, 0.006, 0.002), mats.lcp, 0, -0.245, 0.594);
addMesh(inner, new THREE.BoxGeometry(0.25, 0.018, 0.008), mats.gold, 0, -0.258, 0.606);
const gBush = new THREE.CylinderGeometry(0.030, 0.030, 0.066, 14);
gBush.rotateX(Math.PI * 0.5);
for (let sx = -1; sx <= 1; sx += 2) {
for (let sy = -1; sy <= 1; sy += 2) {
addMesh(inner, gBush, mats.brass, sx * 0.305, sy * 0.245, 0.551);
}
}
return root;
}
function buildRibbonGeo(thick, width, t0, t1, steps) {
const pts = [];
for (let i = 0; i <= steps; i++) pts.push(fpcPoint(t0 + (t1 - t0) * (i / steps)));
const top = [], bot = [];
for (let i = 0; i <= steps; i++) {
const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(steps, i + 1)];
let dr = p1[0] - p0[0], dy = p1[1] - p0[1];
const len = Math.hypot(dr, dy) || 1;
const nr = -dy / len, ny = dr / len;
top.push([pts[i][0] + nr * thick * 0.5, pts[i][1] + ny * thick * 0.5]);
bot.push([pts[i][0] - nr * thick * 0.5, pts[i][1] - ny * thick * 0.5]);
}
const s = new THREE.Shape();
s.moveTo(top[0][0], top[0][1]);
for (let i = 1; i <= steps; i++) s.lineTo(top[i][0], top[i][1]);
for (let i = steps; i >= 0; i--) s.lineTo(bot[i][0], bot[i][1]);
s.closePath();
const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: false });
g.translate(0, 0, -width * 0.5);
g.rotateY(-Math.PI * 0.5);
return g;
}
function buildFPC(rotY) {
const { root, inner } = makeChannelRoot(rotY);
addMesh(inner, buildRibbonGeo(0.016, 0.26, 0, 1, 28), mats.kapton);
const gTr = buildRibbonGeo(0.004, 0.011, 0.04, 0.90, 24);
const imTr = new THREE.InstancedMesh(gTr, mats.trace, 8);
imTr.frustumCulled = false;
const d = new THREE.Object3D();
for (let i = 0; i < 8; i++) {
d.position.set((i - 3.5) * 0.028, 0.0085, 0.0085);
d.rotation.set(0, 0, 0);
d.updateMatrix();
imTr.setMatrixAt(i, d.matrix);
}
imTr.instanceMatrix.needsUpdate = true;
inner.add(imTr);
for (let sx = -1; sx <= 1; sx += 2) {
const curve = new FlexLeadCurve(sx * 0.146);
addMesh(inner, new THREE.TubeGeometry(curve, 28, 0.008, 8, false), mats.coax);
}
addMesh(inner, chamferBox(0.31, 0.028, 0.036, 0.006, 0.002), mats.lcp, 0, -0.322, 0.580);
addMesh(inner, chamferBox(0.28, 0.016, 0.155, 0.010, 0.002), mats.stiffener, 0, -0.661, 1.105);
addMesh(inner, chamferBox(0.30, 0.026, 0.052, 0.006, 0.002), mats.lcp, 0, -0.642, 1.158);
const gFin = new THREE.BoxGeometry(0.013, 0.005, 0.070);
const imF = new THREE.InstancedMesh(gFin, mats.gold, 10);
imF.frustumCulled = false;
for (let i = 0; i < 10; i++) {
d.position.set((i - 4.5) * 0.023, -0.635, 1.095);
d.updateMatrix();
imF.setMatrixAt(i, d.matrix);
}
imF.instanceMatrix.needsUpdate = true;
inner.add(imF);
return root;
}
function buildHeatsink(rotY) {
const { root, inner } = makeChannelRoot(rotY);
addMesh(inner, chamferBox(0.42, 0.33, 0.014, 0.025, 0.002), mats.tim, 0, 0, 0.633);
addMesh(inner, chamferBox(0.54, 0.43, 0.022, 0.030, 0.003), mats.copper, 0, 0, 0.651);
addMesh(inner, chamferBox(0.74, 0.62, 0.056, 0.055, 0.006), mats.aluBase, 0, 0, 0.690);
const finS = new THREE.Shape();
finS.moveTo(0, -0.295);
finS.lineTo(0.205, -0.295);
finS.lineTo(0.262, -0.235);
finS.lineTo(0.262, -0.048);
finS.lineTo(0.235, -0.032);
finS.lineTo(0.235, 0.032);
finS.lineTo(0.262, 0.048);
finS.lineTo(0.262, 0.235);
finS.lineTo(0.205, 0.295);
finS.lineTo(0, 0.295);
finS.closePath();
const gFin = new THREE.ExtrudeGeometry(finS, { depth: 0.019, bevelEnabled: false });
gFin.translate(0, 0, -0.0095);
gFin.rotateY(-Math.PI * 0.5);
const nFins = 11;
const imFin = new THREE.InstancedMesh(gFin, mats.aluFin, nFins);
imFin.frustumCulled = false;
const d = new THREE.Object3D();
for (let i = 0; i < nFins; i++) {
const u = (i - (nFins - 1) * 0.5) / ((nFins - 1) * 0.5);
const depthScale = 0.80 + 0.20 * Math.cos(u * Math.PI * 0.5);
const heightScale = 0.90 + 0.10 * Math.cos(u * Math.PI * 0.5);
d.position.set(u * 0.315, 0, 0.718);
d.rotation.set(0, 0, 0);
d.scale.set(1, heightScale, depthScale);
d.updateMatrix();
imFin.setMatrixAt(i, d.matrix);
}
imFin.instanceMatrix.needsUpdate = true;
inner.add(imFin);
const gBoss = new THREE.CylinderGeometry(0.034, 0.038, 0.068, 14);
gBoss.rotateX(Math.PI * 0.5);
const screws = [];
for (let sx = -1; sx <= 1; sx += 2) {
for (let sy = -1; sy <= 1; sy += 2) {
const bx = sx * 0.312, by = sy * 0.250;
addMesh(inner, gBoss, mats.aluBase, bx, by, 0.696);
screws.push([bx, by, 0.738, 1]);
}
}
addScrews(inner, screws, 0.022, 0.018, 'z');
return root;
}
function sag(u) {
return (1 - Math.sqrt(1 - 0.68 * u * u)) / (1 - Math.sqrt(0.32));
}
function buildLens(x0, R, xRC, xRE, xFE, xFC, mat, ringSide) {
const g = new THREE.Group();
g.position.set(x0, 0, 0);
const bev = 0.010;
const rGlass = R - 0.005;
const N = 16;
const pts = [];
for (let i = 0; i <= N; i++) {
const u = i / N;
pts.push(new THREE.Vector2(u * (rGlass - bev), xRC + (xRE - xRC) * sag(u)));
}
pts.push(new THREE.Vector2(rGlass, xRE + bev));
pts.push(new THREE.Vector2(rGlass, xFE - bev));
pts.push(new THREE.Vector2(rGlass - bev, xFE));
for (let i = 1; i <= N; i++) {
const u = 1 - i / N;
pts.push(new THREE.Vector2(u * (rGlass - bev), xFC + (xFE - xFC) * sag(u)));
}
const gLens = new THREE.LatheGeometry(pts, 48);
gLens.rotateZ(-Math.PI * 0.5);
const lm = addMesh(g, gLens, mat);
lm.renderOrder = 3;
const rimLen = Math.max(0.02, (xFE - bev) - (xRE + bev));
const rimMid = (xRE + xFE) * 0.5;
const gRim = new THREE.CylinderGeometry(rGlass + 0.001, rGlass + 0.001, rimLen, 48, 1, true);
gRim.rotateZ(-Math.PI * 0.5);
addMesh(g, gRim, mats.lensRim, rimMid, 0, 0);
const bandLen = Math.min(0.034, rimLen * 0.45);
const bandX = ringSide > 0 ? (xFE - bev - bandLen * 0.5) : (xRE + bev + bandLen * 0.5);
const bPts = [
new THREE.Vector2(R, bandX - bandLen * 0.5),
new THREE.Vector2(R, bandX + bandLen * 0.5),
new THREE.Vector2(rGlass + 0.0015, bandX + bandLen * 0.5),
new THREE.Vector2(rGlass + 0.0015, bandX - bandLen * 0.5),
new THREE.Vector2(R, bandX - bandLen * 0.5)
];
const gBand = new THREE.LatheGeometry(bPts, 48);
gBand.rotateZ(-Math.PI * 0.5);
addMesh(g, gBand, mats.brass);
return g;
}
function latheHollow(profile, segs) {
const pts = profile.map(p => new THREE.Vector2(p[0], p[1]));
pts.push(pts[0].clone());
const g = new THREE.LatheGeometry(pts, segs || 48);
g.rotateZ(-Math.PI * 0.5);
return g;
}
function addKnurlRing(parent, xMid, len, rBase, count, mat) {
const gBar = new THREE.BoxGeometry(len, 0.014, 0.015);
const im = new THREE.InstancedMesh(gBar, mat, count);
im.frustumCulled = false;
const d = new THREE.Object3D();
for (let i = 0; i < count; i++) {
const a = (i / count) * Math.PI * 2;
d.position.set(xMid, Math.sin(a) * rBase, Math.cos(a) * rBase);
d.rotation.set(-a, 0, 0);
d.updateMatrix();
im.setMatrixAt(i, d.matrix);
}
im.instanceMatrix.needsUpdate = true;
parent.add(im);
}
function buildRearBarrel() {
const g = new THREE.Group();
const prof = [
[0.475, -0.168], [0.475, -0.095], [0.467, -0.087],
[0.405, -0.087], [0.405, 0.175],
[0.438, 0.195], [0.438, 0.535],
[0.425, 0.545], [0.425, 0.635],
[0.398, 0.648], [0.398, 0.732], [0.390, 0.740],
[0.355, 0.740], [0.355, 0.325],
[0.255, 0.315], [0.255, 0.228],
[0.320, 0.218], [0.320, -0.175],
[0.467, -0.175]
];
addMesh(g, latheHollow(prof, 52), mats.barrelMain);
const gStop = new THREE.CylinderGeometry(0.254, 0.254, 0.082, 48, 1, true);
gStop.rotateZ(-Math.PI * 0.5);
addMesh(g, gStop, mats.barrelDark, 0.272, 0, 0);
const colProf = [
[0.448, 0.225], [0.448, 0.495], [0.439, 0.502],
[0.439, 0.218], [0.448, 0.225]
];
addMesh(g, latheHollow(colProf, 52), mats.barrelLight);
addKnurlRing(g, 0.360, 0.235, 0.451, 36, mats.barrelLight);
const brProf = [
[0.412, 0.655], [0.412, 0.715], [0.399, 0.715], [0.399, 0.655]
];
addMesh(g, latheHollow(brProf, 48), mats.brass);
addMesh(g, new THREE.TorusGeometry(0.412, 0.008, 10, 48), mats.brass, 0.160, 0, 0, 0, Math.PI * 0.5, 0);
const gEar = new THREE.CylinderGeometry(0.056, 0.058, 0.072, 16);
gEar.rotateZ(Math.PI * 0.5);
const screws = [];
for (let i = 0; i < 4; i++) {
const a = Math.PI * 0.25 + i * Math.PI * 0.5;
const ey = Math.sin(a) * 0.488, ez = Math.cos(a) * 0.488;
addMesh(g, gEar, mats.barrelLight, -0.132, ey, ez);
screws.push([-0.088, ey, ez, 1]);
}
addScrews(g, screws, 0.025, 0.018, 'x');
return g;
}
function buildFrontBarrel() {
const g = new THREE.Group();
const prof = [
[0.465, 0.768], [0.465, 0.910],
[0.505, 0.932], [0.505, 1.375],
[0.558, 1.415], [0.558, 1.855],
[0.532, 1.972], [0.520, 1.980],
[0.462, 1.980], [0.462, 1.405],
[0.355, 1.392], [0.355, 1.288],
[0.408, 1.275], [0.408, 0.760],
[0.457, 0.760]
];
addMesh(g, latheHollow(prof, 56), mats.barrelMain);
const gBaf = new THREE.CylinderGeometry(0.354, 0.354, 0.098, 48, 1, true);
gBaf.rotateZ(-Math.PI * 0.5);
addMesh(g, gBaf, mats.barrelDark, 1.340, 0, 0);
const gHoodIn = new THREE.CylinderGeometry(0.460, 0.460, 0.145, 52, 1, true);
gHoodIn.rotateZ(-Math.PI * 0.5);
addMesh(g, gHoodIn, mats.barrelDark, 1.895, 0, 0);
const ringProf = [
[0.516, 0.985], [0.516, 1.295], [0.506, 1.303], [0.506, 0.977]
];
addMesh(g, latheHollow(ringProf, 56), mats.barrelLight);
addKnurlRing(g, 1.140, 0.275, 0.520, 44, mats.barrelLight);
addMesh(g, new THREE.TorusGeometry(0.512, 0.010, 12, 52), mats.brass, 1.335, 0, 0, 0, Math.PI * 0.5, 0);
addMesh(g, new THREE.TorusGeometry(0.561, 0.011, 12, 56), mats.barrelLight, 1.485, 0, 0, 0, Math.PI * 0.5, 0);
addMesh(g, new THREE.TorusGeometry(0.561, 0.011, 12, 56), mats.barrelLight, 1.790, 0, 0, 0, Math.PI * 0.5, 0);
const gBoss = new THREE.CylinderGeometry(0.032, 0.036, 0.034, 12);
for (let i = 0; i < 3; i++) {
const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
const py = Math.sin(a) * 0.476, pz = Math.cos(a) * 0.476;
addMesh(g, gBoss, mats.steel, 0.838, py, pz, -a + Math.PI * 0.5, 0, 0);
}
const gRet = new THREE.TorusGeometry(0.478, 0.015, 12, 52);
addMesh(g, gRet, mats.barrelDark, 1.968, 0, 0, 0, Math.PI * 0.5, 0);
return g;
}
const channels = [
{ rotY: -Math.PI * 0.5, dir: [-1, 0, 0], pix: mats.pixG, col: mats.colG },
{ rotY: 0, dir: [0, 0, 1], pix: mats.pixR, col: mats.colR },
{ rotY: Math.PI, dir: [0, 0, -1], pix: mats.pixB, col: mats.colB }
];
const parts = [
{ id: 'xcube', obj: buildXCube(), ex: [0, 0, 0] },
{ id: 'housing', obj: buildHousingHalf(true), ex: [0, 1.38, 0] },
{ id: 'housing', obj: buildHousingHalf(false), ex: [0, -1.38, 0] },
{ id: 'barrel', obj: buildRearBarrel(), ex: [1.05, 0, 0] },
{ id: 'barrel', obj: buildFrontBarrel(), ex: [2.58, 0, 0] },
{ id: 'lens', obj: buildLens(0.065, 0.302, -0.095, -0.055, 0.045, 0.095, mats.lensCrown, 1), ex: [0.40, 0, 0] },
{ id: 'lens', obj: buildLens(0.485, 0.336, -0.032, -0.085, 0.085, 0.032, mats.lensFlint, -1), ex: [1.78, 0, 0] },
{ id: 'lens', obj: buildLens(1.050, 0.390, -0.130, -0.055, 0.055, 0.130, mats.lensCrown, 1), ex: [1.78, 0, 0] },
{ id: 'lens', obj: buildLens(1.675, 0.444, -0.075, -0.125, 0.005, 0.125, mats.lensCrown, -1), ex: [3.35, 0, 0] }
];
for (let i = 0; i < channels.length; i++) {
const ch = channels[i];
const d = ch.dir;
parts.push({ id: 'panel', obj: buildPanel(ch.rotY, ch.pix, ch.col), ex: [d[0] * 0.95, 0, d[2] * 0.95] });
parts.push({ id: 'backplane', obj: buildBackplane(ch.rotY), ex: [d[0] * 1.75, 0, d[2] * 1.75] });
parts.push({ id: 'fpc', obj: buildFPC(ch.rotY), ex: [d[0] * 1.90, -0.72, d[2] * 1.90] });
parts.push({ id: 'heat', obj: buildHeatsink(ch.rotY), ex: [d[0] * 2.65, 0, d[2] * 2.65] });
}
return parts;
};
