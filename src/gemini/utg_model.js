window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.utg = function(THREE) {
class PolyCurve extends THREE.Curve {
constructor(pts) {
super();
this.curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
}
getPoint(t, target) {
return this.curve.getPoint(t, target || new THREE.Vector3());
}
}
const M = (color, roughness, metalness, extra) => new THREE.MeshStandardMaterial(Object.assign({
color, roughness, metalness
}, extra || {}));
const matBase = M(0xd2dce6, 0.40, 0.35);
const matTrim = M(0x6d849e, 0.38, 0.45);
const matSteel = M(0xb8c5d2, 0.28, 0.72);
const matBright = M(0xdfe7ef, 0.18, 0.82);
const matCeramic = M(0xe8eef4, 0.48, 0.08);
const matPTFE = M(0xd5e3ee, 0.44, 0.06);
const matBrass = M(0xd2a45a, 0.30, 0.68);
const matCopper = M(0xc88058, 0.32, 0.72);
const matTi = M(0x98a8b8, 0.34, 0.70);
const matSlate = M(0x4f6277, 0.45, 0.42);
const matFurnace = M(0xc4cbd4, 0.42, 0.38);
const matAbrasive = M(0x7ca39c, 0.64, 0.18);
const matFelt = M(0xe6dcc8, 0.72, 0.05);
const matEmerald = M(0x3ba87c, 0.30, 0.22, { emissive: 0x1d6e4c, emissiveIntensity: 0.22 });
const matGlassMother = M(0x6fd0e8, 0.08, 0.14, {
transparent: true, opacity: 0.50, side: THREE.DoubleSide, depthWrite: false,
emissive: 0x1e6c84, emissiveIntensity: 0.14
});
const matGlassThin = M(0x7ee0f5, 0.06, 0.16, {
transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false,
emissive: 0x20758f, emissiveIntensity: 0.16
});
const matGlassEdge = M(0x3ca6c4, 0.14, 0.30, { emissive: 0x165266, emissiveIntensity: 0.18 });
const matAcid = M(0x5ccbc0, 0.10, 0.06, {
transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false,
emissive: 0x248278, emissiveIntensity: 0.18
});
const matTankWall = M(0xd2edf2, 0.14, 0.06, {
transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false
});
const matBubble = M(0xc4f7f2, 0.10, 0.10, {
transparent: true, opacity: 0.65, depthWrite: false
});
const matLaser = M(0xf25838, 0.18, 0.10, { emissive: 0xff4622, emissiveIntensity: 0.90 });
const matLaserHalo = M(0xff8a65, 0.20, 0.05, {
transparent: true, opacity: 0.36, depthWrite: false, emissive: 0xff5a36, emissiveIntensity: 0.65
});
const matKerf = M(0xf58a36, 0.22, 0.15, { emissive: 0xf06d18, emissiveIntensity: 0.68 });
const matSalt = M(0xf2b55e, 0.12, 0.08, {
transparent: true, opacity: 0.40, side: THREE.DoubleSide, depthWrite: false,
emissive: 0xd97a22, emissiveIntensity: 0.30
});
const matCoatFilm = M(0x8898f5, 0.10, 0.18, {
transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false,
emissive: 0x4558d4, emissiveIntensity: 0.18
});
const matCoatEdge = M(0x596be0, 0.18, 0.28, { emissive: 0x2f3fa8, emissiveIntensity: 0.20 });
function addMesh(parent, geo, mat, x, y, z, rx, ry, rz, order) {
const m = new THREE.Mesh(geo, mat);
m.position.set(x || 0, y || 0, z || 0);
if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
if (order) m.renderOrder = order;
parent.add(m);
return m;
}
function addBox(parent, w, h, d, mat, x, y, z, rx, ry, rz, order) {
return addMesh(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz, order);
}
function addCyl(parent, rt, rb, h, seg, mat, x, y, z, rx, ry, rz, order) {
return addMesh(parent, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, rx, ry, rz, order);
}
function addLathe(parent, pts, seg, mat, x, y, z, rx, ry, rz) {
const v = pts.map(p => new THREE.Vector2(p[0], p[1]));
return addMesh(parent, new THREE.LatheGeometry(v, seg), mat, x, y, z, rx, ry, rz);
}
function addTube(parent, pts, r, seg, radSeg, mat) {
const geo = new THREE.TubeGeometry(new PolyCurve(pts), seg, r, radSeg, false);
return addMesh(parent, geo, mat);
}
function addInst(parent, geo, mat, list, order) {
const m = new THREE.InstancedMesh(geo, mat, list.length);
const o = new THREE.Object3D();
for (let i = 0; i < list.length; i++) {
const t = list[i];
o.position.set(t[0] || 0, t[1] || 0, t[2] || 0);
o.rotation.set(t[3] || 0, t[4] || 0, t[5] || 0);
o.scale.set(t[6] !== undefined ? t[6] : 1, t[7] !== undefined ? t[7] : 1, t[8] !== undefined ? t[8] : 1);
o.updateMatrix();
m.setMatrixAt(i, o.matrix);
}
m.instanceMatrix.needsUpdate = true;
if (order) m.renderOrder = order;
parent.add(m);
return m;
}
function roundedRectPath(p, cx, cy, w, h, r, cw) {
const hw = w / 2, hh = h / 2;
if (!cw) {
p.moveTo(cx - hw + r, cy - hh);
p.lineTo(cx + hw - r, cy - hh);
p.quadraticCurveTo(cx + hw, cy - hh, cx + hw, cy - hh + r);
p.lineTo(cx + hw, cy + hh - r);
p.quadraticCurveTo(cx + hw, cy + hh, cx + hw - r, cy + hh);
p.lineTo(cx - hw + r, cy + hh);
p.quadraticCurveTo(cx - hw, cy + hh, cx - hw, cy + hh - r);
p.lineTo(cx - hw, cy - hh + r);
p.quadraticCurveTo(cx - hw, cy - hh, cx - hw + r, cy - hh);
} else {
p.moveTo(cx - hw + r, cy - hh);
p.quadraticCurveTo(cx - hw, cy - hh, cx - hw, cy - hh + r);
p.lineTo(cx - hw, cy + hh - r);
p.quadraticCurveTo(cx - hw, cy + hh, cx - hw + r, cy + hh);
p.lineTo(cx + hw - r, cy + hh);
p.quadraticCurveTo(cx + hw, cy + hh, cx + hw, cy + hh - r);
p.lineTo(cx + hw, cy - hh + r);
p.quadraticCurveTo(cx + hw, cy - hh, cx + hw - r, cy - hh);
p.lineTo(cx - hw + r, cy - hh);
}
}
function makeRoundedPanelGeo(w, h, r, depth, bevel) {
const s = new THREE.Shape();
roundedRectPath(s, 0, 0, w, h, r, false);
const geo = new THREE.ExtrudeGeometry(s, bevel ? {
depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10
} : { depth, bevelEnabled: false, curveSegments: 10 });
geo.center();
return geo;
}
function makeRoundedRingGeo(ow, oh, orad, iw, ih, irad, depth) {
const s = new THREE.Shape();
roundedRectPath(s, 0, 0, ow, oh, orad, false);
const hole = new THREE.Path();
roundedRectPath(hole, 0, 0, iw, ih, irad, true);
s.holes.push(hole);
const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 });
geo.center();
return geo;
}
function makeRibbonGeo(pts, thick, depth) {
const h = thick / 2;
const out = [], inn = [];
for (let i = 0; i < pts.length; i++) {
const p0 = pts[Math.max(0, i - 1)];
const p1 = pts[Math.min(pts.length - 1, i + 1)];
let tx = p1[0] - p0[0], ty = p1[1] - p0[1];
const len = Math.hypot(tx, ty) || 1;
tx /= len; ty /= len;
const nx = -ty, ny = tx;
out.push([pts[i][0] + nx * h, pts[i][1] + ny * h]);
inn.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
}
const s = new THREE.Shape();
s.moveTo(out[0][0], out[0][1]);
for (let i = 1; i < out.length; i++) s.lineTo(out[i][0], out[i][1]);
for (let i = inn.length - 1; i >= 0; i--) s.lineTo(inn[i][0], inn[i][1]);
s.closePath();
const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
geo.translate(0, 0, -depth / 2);
return geo;
}
function addGlassPaneWithRim(parent, w, h, t, rimW, bodyMat, rimMat, x, y, z) {
const g = new THREE.Group();
g.position.set(x || 0, y || 0, z || 0);
addBox(g, w - rimW * 2, h - rimW * 2, t, bodyMat, 0, 0, 0, 0, 0, 0, 1);
addBox(g, w, rimW, t + 0.0006, rimMat, 0, h / 2 - rimW / 2, 0);
addBox(g, w, rimW, t + 0.0006, rimMat, 0, -h / 2 + rimW / 2, 0);
addBox(g, rimW, h - rimW * 2, t + 0.0006, rimMat, -w / 2 + rimW / 2, 0, 0);
addBox(g, rimW, h - rimW * 2, t + 0.0006, rimMat, w / 2 - rimW / 2, 0, 0);
parent.add(g);
return g;
}
const boltGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.006, 6);
const footGeo = new THREE.CylinderGeometry(0.028, 0.033, 0.018, 16);
const chevShape = new THREE.Shape();
chevShape.moveTo(-0.022, -0.013);
chevShape.lineTo(0.006, -0.013);
chevShape.lineTo(0.024, 0);
chevShape.lineTo(0.006, 0.013);
chevShape.lineTo(-0.022, 0.013);
chevShape.lineTo(-0.004, 0);
chevShape.closePath();
const chevGeo = new THREE.ExtrudeGeometry(chevShape, { depth: 0.007, bevelEnabled: false });
chevGeo.center();
function buildPlinth(group, accentMat) {
addBox(group, 0.60, 0.024, 0.66, matBase, 0, -0.302, 0);
addBox(group, 0.56, 0.048, 0.62, matTrim, 0, -0.338, 0);
addBox(group, 0.52, 0.008, 0.012, matSlate, 0, -0.338, 0.312);
addInst(group, footGeo, matSlate, [
[-0.23, -0.371, -0.26], [0.23, -0.371, -0.26],
[-0.23, -0.371, 0.26], [0.23, -0.371, 0.26]
]);
addInst(group, boltGeo, matBright, [
[-0.27, -0.287, -0.30], [0.27, -0.287, -0.30],
[-0.27, -0.287, 0.30], [0.27, -0.287, 0.30],
[-0.27, -0.287, -0.10], [0.27, -0.287, -0.10],
[-0.27, -0.287, 0.10], [0.27, -0.287, 0.10]
]);
addMesh(group, chevGeo, accentMat || matBrass, 0, -0.338, 0.318);
const portGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12);
addInst(group, portGeo, matSteel, [
[-0.286, -0.338, -0.15, 0, 0, Math.PI / 2],
[-0.286, -0.338, 0.15, 0, 0, Math.PI / 2],
[0.286, -0.338, -0.15, 0, 0, Math.PI / 2],
[0.286, -0.338, 0.15, 0, 0, Math.PI / 2]
]);
}
const out = [];
const makeGroup = (sx) => {
const g = new THREE.Group();
g.position.set(sx, 0, 0);
return g;
};
{
const sx = -1.70;
const tilt = -0.22;
const gBase = makeGroup(sx);
buildPlinth(gBase, matBrass);
const easel = new THREE.Group();
easel.position.set(-0.10, -0.22, 0.04);
easel.rotation.x = tilt;
gBase.add(easel);
for (const rx of [-0.11, 0.11]) {
addBox(easel, 0.022, 0.43, 0.020, matSteel, rx, 0.215, -0.018);
addBox(easel, 0.032, 0.022, 0.028, matTrim, rx, 0.425, -0.018);
}
for (const ry of [0.11, 0.25, 0.38]) {
addBox(easel, 0.24, 0.016, 0.016, matTrim, 0, ry, -0.018);
}
const cupGeo = new THREE.CylinderGeometry(0.015, 0.018, 0.012, 14);
addInst(easel, cupGeo, matBrass, [
[-0.085, 0.11, -0.002, Math.PI / 2, 0, 0],
[0.085, 0.11, -0.002, Math.PI / 2, 0, 0],
[-0.085, 0.38, -0.002, Math.PI / 2, 0, 0],
[0.085, 0.38, -0.002, Math.PI / 2, 0, 0]
]);
addBox(easel, 0.30, 0.018, 0.056, matBase, 0, -0.007, 0.006);
for (const rx of [-0.10, 0, 0.10]) {
addCyl(easel, 0.006, 0.006, 0.026, 12, matBrass, rx, 0.003, 0.014, 0, 0, Math.PI / 2);
}
for (const rx of [-0.21, 0.01]) {
addBox(gBase, 0.034, 0.068, 0.052, matTrim, rx, -0.256, 0.04);
addBox(gBase, 0.030, 0.016, 0.28, matTrim, rx, -0.282, -0.10);
addTube(gBase, [[rx, -0.275, -0.22], [rx, -0.10, -0.14], [rx, 0.11, -0.05]], 0.0085, 12, 8, matSteel);
}
for (const pz of [-0.215, 0.215]) {
addBox(gBase, 0.072, 0.016, 0.044, matTrim, 0.185, -0.282, pz);
addBox(gBase, 0.044, 0.170, 0.028, matBase, 0.185, -0.192, pz);
addBox(gBase, 0.014, 0.028, 0.032, matBrass, 0.160, -0.100, pz);
addBox(gBase, 0.014, 0.028, 0.032, matBrass, 0.210, -0.100, pz);
}
addBox(gBase, 0.032, 0.014, 0.41, matSteel, 0.185, -0.280, 0);
const gSheet = makeGroup(sx);
const sheetHolder = new THREE.Group();
sheetHolder.position.set(-0.10, -0.22, 0.04);
sheetHolder.rotation.x = tilt;
gSheet.add(sheetHolder);
addGlassPaneWithRim(sheetHolder, 0.32, 0.44, 0.014, 0.006, matGlassMother, matGlassEdge, 0, 0.230, 0.014);
const cornerGeo = new THREE.BoxGeometry(0.022, 0.004, 0.016);
addInst(sheetHolder, cornerGeo, matGlassEdge, [
[-0.140, 0.435, 0.014], [0.140, 0.435, 0.014],
[-0.140, 0.025, 0.014], [0.140, 0.025, 0.014]
]);
const gRoll = makeGroup(sx);
const rollC = new THREE.Group();
rollC.position.set(0.185, -0.095, 0);
gRoll.add(rollC);
addCyl(rollC, 0.015, 0.015, 0.50, 20, matBright, 0, 0, 0, Math.PI / 2, 0, 0);
addCyl(rollC, 0.027, 0.027, 0.34, 24, matSteel, 0, 0, 0, Math.PI / 2, 0, 0);
for (const fz of [-0.172, 0.172]) {
addCyl(rollC, 0.086, 0.086, 0.009, 32, matBase, 0, 0, fz, Math.PI / 2, 0, 0);
addCyl(rollC, 0.036, 0.036, 0.016, 20, matBrass, 0, 0, fz, Math.PI / 2, 0, 0);
addCyl(rollC, 0.022, 0.022, 0.014, 16, matBrass, 0, 0, fz > 0 ? 0.244 : -0.244, Math.PI / 2, 0, 0);
}
const fBolts = [];
for (const fz of [-0.178, 0.178]) {
for (let i = 0; i < 6; i++) {
const a = (i * Math.PI) / 3;
fBolts.push([Math.cos(a) * 0.058, Math.sin(a) * 0.058, fz, Math.PI / 2, 0, 0, 0.7, 0.7, 0.7]);
}
}
addInst(rollC, boltGeo, matTrim, fBolts);
const spiralPts = [];
const turns = 4.25;
const steps = 136;
const maxA = turns * Math.PI * 2 + 1.10;
for (let i = 0; i <= steps; i++) {
const u = i / steps;
const a = u * maxA;
const r = 0.034 + u * 0.042;
spiralPts.push([Math.cos(a) * r, Math.sin(a) * r]);
}
const last = spiralPts[spiralPts.length - 1];
const prev = spiralPts[spiralPts.length - 2];
const dlen = Math.hypot(last[0] - prev[0], last[1] - prev[1]) || 1;
const dx = (last[0] - prev[0]) / dlen, dy = (last[1] - prev[1]) / dlen;
for (let k = 1; k <= 5; k++) {
spiralPts.push([last[0] + dx * 0.0085 * k, last[1] + dy * 0.0085 * k]);
}
addMesh(rollC, makeRibbonGeo(spiralPts, 0.0038, 0.318), matGlassMother, 0, 0, 0, 0, 0, 0, 1);
const sRim = makeRibbonGeo(spiralPts, 0.0042, 0.003);
addMesh(rollC, sRim, matGlassEdge, 0, 0, 0.1605);
addMesh(rollC, sRim, matGlassEdge, 0, 0, -0.1605);
out.push({ id: 'mother', obj: gBase, ex: [-0.95, -0.14, 0] });
out.push({ id: 'mother', obj: gSheet, ex: [-0.98, 0.22, 0.26] });
out.push({ id: 'mother', obj: gRoll, ex: [-0.82, 0.44, -0.06] });
}
{
const sx = -1.02;
const gTank = makeGroup(sx);
buildPlinth(gTank, matEmerald);
addBox(gTank, 0.48, 0.040, 0.50, matCeramic, 0, -0.270, 0);
for (const cx of [-0.218, 0.218]) {
for (const cz of [-0.228, 0.228]) {
addBox(gTank, 0.044, 0.300, 0.044, matCeramic, cx, -0.100, cz);
addCyl(gTank, 0.006, 0.006, 0.360, 10, matSteel, cx * 1.03, -0.105, cz * 1.03);
}
}
addMesh(gTank, makeRoundedRingGeo(0.50, 0.52, 0.025, 0.40, 0.42, 0.012, 0.026), matCeramic, 0, 0.063, 0, Math.PI / 2, 0, 0);
addMesh(gTank, makeRoundedRingGeo(0.49, 0.51, 0.022, 0.41, 0.43, 0.012, 0.006), matSteel, 0, 0.079, 0, Math.PI / 2, 0, 0);
addBox(gTank, 0.392, 0.300, 0.014, matTankWall, 0, -0.100, 0.224, 0, 0, 0, 3);
addBox(gTank, 0.392, 0.300, 0.014, matTankWall, 0, -0.100, -0.224, 0, 0, 0, 3);
addBox(gTank, 0.014, 0.300, 0.412, matTankWall, -0.214, -0.100, 0, 0, 0, 0, 3);
addBox(gTank, 0.014, 0.300, 0.412, matTankWall, 0.214, -0.100, 0, 0, 0, 0, 3);
for (const px of [-0.12, 0, 0.12]) {
addCyl(gTank, 0.008, 0.008, 0.39, 12, matPTFE, px, -0.232, 0, Math.PI / 2, 0, 0);
}
addCyl(gTank, 0.010, 0.010, 0.28, 12, matPTFE, 0, -0.232, -0.190, 0, 0, Math.PI / 2);
addBox(gTank, 0.408, 0.252, 0.428, matAcid, 0, -0.120, 0, 0, 0, 0, 2);
const bubGeo = new THREE.SphereGeometry(0.0055, 8, 8);
const bubs = [];
const lanes = [-0.150, -0.100, -0.050, 0, 0.050, 0.100, 0.150];
for (let i = 0; i < 28; i++) {
const lz = lanes[i % lanes.length];
const bx = -0.17 + ((i * 0.097) % 0.34);
const by = -0.21 + ((i * 0.063) % 0.20);
const sc = 0.65 + (i % 3) * 0.28;
bubs.push([bx, by, lz, 0, 0, 0, sc, sc, sc]);
}
addInst(gTank, bubGeo, matBubble, bubs, 2);
addLathe(gTank, [[0.001, -0.032], [0.034, -0.032], [0.034, 0.018], [0.024, 0.028], [0.024, 0.044], [0.001, 0.044]], 20, matTrim, 0.262, -0.258, -0.14);
addTube(gTank, [[0.262, -0.214, -0.14], [0.268, -0.10, -0.14], [0.265, 0.035, -0.06], [0.230, 0.035, -0.04]], 0.008, 18, 10, matPTFE);
addCyl(gTank, 0.014, 0.014, 0.018, 14, matBrass, 0.268, -0.11, -0.14);
addCyl(gTank, 0.008, 0.008, 0.23, 14, matTankWall, 0.14, -0.11, 0.264, 0, 0, 0, 3);
addCyl(gTank, 0.006, 0.006, 0.15, 12, matAcid, 0.14, -0.145, 0.264, 0, 0, 0, 2);
for (const vy of [-0.225, 0.005]) {
addCyl(gTank, 0.012, 0.012, 0.018, 12, matBrass, 0.14, vy, 0.264);
addCyl(gTank, 0.007, 0.007, 0.036, 10, matBrass, 0.14, vy, 0.246, Math.PI / 2, 0, 0);
}
const gBasket = makeGroup(sx);
for (const bx of [-0.105, 0.105]) {
addBox(gBasket, 0.016, 0.014, 0.355, matPTFE, bx, -0.200, 0);
}
for (const ez of [-0.172, 0.172]) {
addBox(gBasket, 0.352, 0.018, 0.014, matPTFE, 0, -0.198, ez);
addBox(gBasket, 0.352, 0.018, 0.014, matPTFE, 0, 0.010, ez);
for (const ex of [-0.168, -0.06, 0.06, 0.168]) {
addBox(gBasket, 0.016, 0.215, 0.014, matPTFE, ex, -0.094, ez);
}
}
for (const rx of [-0.168, 0.168]) {
for (const ry of [-0.14, -0.045]) {
addBox(gBasket, 0.014, 0.018, 0.340, matPTFE, rx, ry, 0);
}
for (const ry of [-0.198, 0.010]) {
addCyl(gBasket, 0.0045, 0.0045, 0.368, 10, matSteel, rx, ry, 0, Math.PI / 2, 0, 0);
}
}
const toothGeo = new THREE.BoxGeometry(0.018, 0.022, 0.014);
const teeth = [];
for (let i = 0; i < 7; i++) {
const tz = -0.150 + i * 0.050;
teeth.push([-0.164, -0.14, tz], [0.164, -0.14, tz], [-0.164, -0.045, tz], [0.164, -0.045, tz]);
}
addInst(gBasket, toothGeo, matCeramic, teeth);
addTube(gBasket, [
[-0.168, 0.015, 0], [-0.168, 0.120, 0], [-0.115, 0.152, 0],
[0, 0.156, 0], [0.115, 0.152, 0], [0.168, 0.120, 0], [0.168, 0.015, 0]
], 0.0075, 28, 10, matSteel);
addCyl(gBasket, 0.014, 0.014, 0.072, 16, matTrim, 0, 0.156, 0, 0, 0, Math.PI / 2);
addCyl(gBasket, 0.018, 0.018, 0.018, 16, matBrass, 0, 0.156, 0, 0, 0, Math.PI / 2);
for (let i = 0; i < 6; i++) {
const gz = -0.125 + i * 0.050;
addGlassPaneWithRim(gBasket, 0.316, 0.194, 0.0052, 0.0035, matGlassThin, matGlassEdge, 0, -0.092, gz);
}
out.push({ id: 'thin', obj: gTank, ex: [-0.57, -0.14, 0] });
out.push({ id: 'thin', obj: gBasket, ex: [-0.57, 0.48, 0] });
}
{
const sx = -0.34;
const cols = [-0.108, 0, 0.108];
const rows = [-0.097, 0.097];
const gStage = makeGroup(sx);
buildPlinth(gStage, matLaser);
addBox(gStage, 0.44, 0.044, 0.54, matTrim, 0, -0.268, 0);
for (const rx of [-0.195, 0.195]) {
addCyl(gStage, 0.007, 0.007, 0.52, 12, matBright, rx, -0.240, 0, Math.PI / 2, 0, 0);
}
addBox(gStage, 0.42, 0.034, 0.50, matSteel, 0, -0.218, 0);
addBox(gStage, 0.40, 0.026, 0.46, matCeramic, 0, -0.187, 0);
const portGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.002, 8);
const ports = [];
for (let ix = 0; ix < 6; ix++) {
for (let iz = 0; iz < 7; iz++) {
ports.push([-0.15 + ix * 0.06, -0.1735, -0.18 + iz * 0.06]);
}
}
addInst(gStage, portGeo, matSlate, ports);
const skelShape = new THREE.Shape();
roundedRectPath(skelShape, 0, 0, 0.38, 0.44, 0.012, false);
for (const cx of cols) {
for (const cy of rows) {
const hole = new THREE.Path();
roundedRectPath(hole, cx, cy, 0.090, 0.172, 0.012, true);
skelShape.holes.push(hole);
}
}
const skelGeo = new THREE.ExtrudeGeometry(skelShape, { depth: 0.008, bevelEnabled: false, curveSegments: 10 });
skelGeo.center();
skelGeo.rotateX(-Math.PI / 2);
addMesh(gStage, skelGeo, matGlassMother, 0, -0.169, 0, 0, 0, 0, 1);
const outerRimGeo = makeRoundedRingGeo(0.382, 0.442, 0.012, 0.372, 0.432, 0.010, 0.0086);
outerRimGeo.rotateX(-Math.PI / 2);
addMesh(gStage, outerRimGeo, matGlassEdge, 0, -0.169, 0);
const kerfGeo = makeRoundedRingGeo(0.0894, 0.1714, 0.0115, 0.0854, 0.1674, 0.010, 0.0030);
kerfGeo.rotateX(-Math.PI / 2);
const kerfList = [];
for (const cx of cols) {
for (const cz of rows) kerfList.push([cx, -0.166, cz]);
}
addInst(gStage, kerfGeo, matKerf, kerfList);
addBox(gStage, 0.004, 0.0045, 0.11, matLaser, 0.0643, -0.165, 0.097);
const gPanels = makeGroup(sx);
const pGeo = makeRoundedPanelGeo(0.083, 0.165, 0.0095, 0.0076, 0);
pGeo.rotateX(-Math.PI / 2);
const pRimGeo = makeRoundedRingGeo(0.084, 0.166, 0.010, 0.078, 0.160, 0.008, 0.0080);
pRimGeo.rotateX(-Math.PI / 2);
const pList = [];
for (const cx of cols) {
for (const cz of rows) pList.push([cx, -0.169, cz]);
}
addInst(gPanels, pGeo, matGlassThin, pList, 1);
addInst(gPanels, pRimGeo, matGlassEdge, pList);
const gLaser = makeGroup(sx);
for (const gx of [-0.260, 0.260]) {
addBox(gLaser, 0.048, 0.022, 0.110, matTrim, gx, -0.279, 0.035);
addBox(gLaser, 0.042, 0.460, 0.068, matBase, gx, -0.038, 0.035);
addBox(gLaser, 0.014, 0.420, 0.022, matTrim, gx > 0 ? gx + 0.022 : gx - 0.022, -0.038, 0.035);
}
addBox(gLaser, 0.565, 0.068, 0.066, matBase, 0, 0.196, 0.035);
addBox(gLaser, 0.568, 0.014, 0.072, matTrim, 0, 0.234, 0.035);
addCyl(gLaser, 0.007, 0.007, 0.52, 12, matBright, 0, 0.178, 0.074, 0, 0, Math.PI / 2);
addCyl(gLaser, 0.007, 0.007, 0.52, 12, matBright, 0, 0.214, 0.074, 0, 0, Math.PI / 2);
addCyl(gLaser, 0.024, 0.024, 0.042, 16, matSlate, -0.285, 0.196, 0.035, 0, 0, Math.PI / 2);
const lx = 0.0643, lz = 0.115;
addBox(gLaser, 0.068, 0.076, 0.046, matTrim, lx, 0.196, 0.088);
addBox(gLaser, 0.052, 0.042, 0.056, matSteel, lx, 0.196, 0.112);
const headPts = [
[0.004, -0.045], [0.008, -0.030], [0.020, 0.010], [0.020, 0.040],
[0.026, 0.044], [0.026, 0.054], [0.022, 0.056], [0.026, 0.060],
[0.026, 0.070], [0.022, 0.072], [0.027, 0.080], [0.027, 0.105],
[0.023, 0.110], [0.023, 0.245], [0.014, 0.255], [0.001, 0.255]
];
addLathe(gLaser, headPts, 24, matSteel, lx, 0, lz);
addCyl(gLaser, 0.0285, 0.0285, 0.018, 24, matBrass, lx, 0.092, lz);
addCyl(gLaser, 0.021, 0.008, 0.048, 20, matCopper, lx, -0.014, lz);
addTube(gLaser, [
[lx, 0.255, lz], [lx, 0.295, lz - 0.01], [lx - 0.05, 0.300, 0.055], [lx - 0.14, 0.245, 0.035]
], 0.007, 18, 10, matBrass);
addCyl(gLaser, 0.0036, 0.0036, 0.118, 12, matLaser, lx, -0.104, lz);
addCyl(gLaser, 0.0095, 0.0095, 0.116, 12, matLaserHalo, lx, -0.104, lz, 0, 0, 0, 2);
addCyl(gLaser, 0.012, 0.004, 0.008, 14, matLaser, lx, -0.161, lz);
out.push({ id: 'cut', obj: gStage, ex: [-0.19, -0.16, 0] });
out.push({ id: 'cut', obj: gPanels, ex: [-0.19, 0.16, 0.16] });
out.push({ id: 'cut', obj: gLaser, ex: [-0.19, 0.48, 0] });
}
{
const sx = 0.34;
const gPol = makeGroup(sx);
buildPlinth(gPol, matAbrasive);
addBox(gPol, 0.126, 0.084, 0.218, matTrim, 0, -0.248, 0);
addBox(gPol, 0.112, 0.014, 0.204, matCeramic, 0, -0.199, 0);
const pinGeo = new THREE.CylinderGeometry(0.0042, 0.0042, 0.075, 10);
addInst(gPol, pinGeo, matBright, [
[-0.062, -0.158, -0.108], [0.062, -0.158, -0.108],
[-0.062, -0.158, 0.108], [0.062, -0.158, 0.108]
]);
const spindlePts = [
[0.001, 0], [0.036, 0], [0.036, 0.032], [0.030, 0.042],
[0.030, 0.060], [0.036, 0.064], [0.036, 0.072], [0.031, 0.074],
[0.036, 0.078], [0.036, 0.086], [0.031, 0.088], [0.036, 0.092],
[0.036, 0.108], [0.024, 0.118], [0.001, 0.118]
];
const vWheelPts = [[0.012, -0.108], [0.080, -0.108]];
for (let i = 0; i < 8; i++) {
const y0 = -0.102 + i * 0.026;
vWheelPts.push([0.080, y0], [0.068, y0 + 0.010], [0.080, y0 + 0.020]);
}
vWheelPts.push([0.080, 0.108], [0.012, 0.108]);
const buffPts = [[0.012, -0.108]];
for (let i = 0; i < 7; i++) {
const y0 = -0.104 + i * 0.030;
buffPts.push([0.079, y0], [0.082, y0 + 0.011], [0.079, y0 + 0.022], [0.064, y0 + 0.024], [0.064, y0 + 0.028]);
}
buffPts.push([0.079, 0.106], [0.012, 0.108]);
for (const side of [-1, 1]) {
const xSlide = side * 0.190;
const xSp = side * 0.144;
addBox(gPol, 0.130, 0.042, 0.250, matBase, xSlide, -0.269, 0);
addBox(gPol, 0.098, 0.024, 0.170, matTrim, xSp, -0.236, 0);
addCyl(gPol, 0.015, 0.015, 0.026, 16, matBrass, xSlide, -0.266, 0.138, Math.PI / 2, 0, 0);
addCyl(gPol, 0.022, 0.022, 0.012, 20, matSteel, xSlide, -0.266, 0.156, Math.PI / 2, 0, 0);
addCyl(gPol, 0.014, 0.014, 0.290, 16, matBright, xSp, -0.078, 0);
addLathe(gPol, spindlePts, 24, matTrim, xSp, 0.046, 0);
addCyl(gPol, 0.022, 0.022, 0.016, 18, matBrass, xSp, 0.050, 0);
addLathe(gPol, side < 0 ? vWheelPts : buffPts, 32, side < 0 ? matAbrasive : matFelt, xSp, -0.066, 0);
addCyl(gPol, 0.038, 0.038, 0.012, 20, matSteel, xSp, -0.180, 0);
}
addTube(gPol, [
[0.215, -0.24, -0.12], [0.220, -0.04, -0.14], [0.165, 0.085, -0.11], [0.088, 0.075, -0.065]
], 0.0065, 18, 10, matSteel);
addCyl(gPol, 0.005, 0.009, 0.022, 12, matBrass, 0.082, 0.070, -0.058, 0.4, 0, 1.1);
const gStack = makeGroup(sx);
const stGeo = makeRoundedPanelGeo(0.101, 0.193, 0.012, 0.007, 0.0032);
stGeo.rotateX(-Math.PI / 2);
const stRimGeo = makeRoundedRingGeo(0.108, 0.200, 0.013, 0.098, 0.190, 0.010, 0.0065);
stRimGeo.rotateX(-Math.PI / 2);
const padGeo = makeRoundedPanelGeo(0.088, 0.178, 0.010, 0.0036, 0);
padGeo.rotateX(-Math.PI / 2);
const sList = [], padList = [];
for (let i = 0; i < 10; i++) {
const sy = -0.178 + i * 0.024;
sList.push([0, sy, 0]);
if (i < 9) padList.push([0, sy + 0.012, 0]);
}
addInst(gStack, stGeo, matGlassThin, sList, 1);
addInst(gStack, stRimGeo, matGlassEdge, sList);
addInst(gStack, padGeo, matCeramic, padList);
const gClamp = makeGroup(sx);
addBox(gClamp, 0.098, 0.012, 0.188, matCeramic, 0, 0.059, 0);
addBox(gClamp, 0.124, 0.020, 0.214, matBase, 0, 0.075, 0);
const knobGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.016, 14);
addInst(gClamp, knobGeo, matBrass, [
[-0.046, 0.092, -0.088], [0.046, 0.092, -0.088],
[-0.046, 0.092, 0.088], [0.046, 0.092, 0.088]
]);
addLathe(gClamp, [
[0.001, 0.085], [0.036, 0.085], [0.036, 0.096], [0.028, 0.100],
[0.028, 0.168], [0.034, 0.172], [0.034, 0.184], [0.012, 0.186], [0.001, 0.186]
], 24, matSteel, 0, 0, 0);
addCyl(gClamp, 0.010, 0.010, 0.022, 12, matBrass, 0, 0.194, 0);
out.push({ id: 'edge', obj: gPol, ex: [0.19, -0.16, 0] });
out.push({ id: 'edge', obj: gStack, ex: [0.19, 0.34, 0.10] });
out.push({ id: 'edge', obj: gClamp, ex: [0.19, 0.64, 0] });
}
{
const sx = 1.02;
const gFurn = makeGroup(sx);
buildPlinth(gFurn, matCopper);
addBox(gFurn, 0.48, 0.044, 0.50, matFurnace, 0, -0.268, 0);
for (const wx of [-0.218, 0.218]) {
addBox(gFurn, 0.044, 0.304, 0.50, matFurnace, wx, -0.094, 0);
addBox(gFurn, 0.032, 0.018, 0.072, matTrim, wx, 0.068, 0);
}
for (const wz of [-0.232, 0.232]) {
addBox(gFurn, 0.40, 0.052, 0.036, matFurnace, 0, -0.220, wz);
addBox(gFurn, 0.40, 0.036, 0.036, matFurnace, 0, 0.040, wz);
addBox(gFurn, 0.38, 0.216, 0.012, matTankWall, 0, -0.086, wz, 0, 0, 0, 3);
}
addMesh(gFurn, makeRoundedRingGeo(0.50, 0.52, 0.020, 0.388, 0.408, 0.010, 0.020), matSteel, 0, 0.068, 0, Math.PI / 2, 0, 0);
const finGeo = new THREE.BoxGeometry(0.014, 0.240, 0.014);
const fins = [];
for (let i = 0; i < 9; i++) {
const fz = -0.18 + i * 0.045;
fins.push([-0.246, -0.092, fz], [0.246, -0.092, fz]);
}
addInst(gFurn, finGeo, matTrim, fins);
for (const hy of [-0.218, 0.040]) {
addMesh(gFurn, makeRoundedRingGeo(0.502, 0.522, 0.022, 0.478, 0.498, 0.018, 0.018), matCopper, 0, hy, 0, Math.PI / 2, 0, 0);
}
addBox(gFurn, 0.12, 0.09, 0.036, matTrim, 0, -0.11, -0.268);
addCyl(gFurn, 0.010, 0.010, 0.020, 12, matBrass, -0.03, -0.11, -0.292, Math.PI / 2, 0, 0);
addCyl(gFurn, 0.010, 0.010, 0.020, 12, matBrass, 0.03, -0.11, -0.292, Math.PI / 2, 0, 0);
for (const hx of [-0.178, 0.178]) {
addTube(gFurn, [
[hx, -0.02, -0.16], [hx, -0.228, -0.15], [hx, -0.232, 0],
[hx, -0.228, 0.15], [hx, -0.02, 0.16]
], 0.008, 22, 10, matCopper);
}
addTube(gFurn, [
[-0.172, -0.18, -0.172], [-0.172, 0.085, -0.172], [-0.172, 0.115, -0.22], [-0.172, 0.06, -0.268]
], 0.0055, 18, 8, matSteel);
addBox(gFurn, 0.386, 0.250, 0.406, matSalt, 0, -0.117, 0, 0, 0, 0, 2);
const gRack = makeGroup(sx);
addBox(gRack, 0.500, 0.022, 0.042, matTi, 0, 0.091, 0);
for (const ex of [-0.236, 0.236]) {
addCyl(gRack, 0.016, 0.016, 0.014, 16, matBrass, ex, 0.091, 0, 0, 0, Math.PI / 2);
}
addBox(gRack, 0.036, 0.026, 0.034, matTi, 0, 0.114, 0);
addMesh(gRack, new THREE.TorusGeometry(0.028, 0.0068, 12, 24), matSteel, 0, 0.148, 0);
for (const dx of [-0.152, 0.152]) {
addCyl(gRack, 0.006, 0.006, 0.280, 12, matTi, dx, -0.058, 0);
addBox(gRack, 0.014, 0.014, 0.190, matTi, dx, 0.002, 0);
addBox(gRack, 0.014, 0.014, 0.190, matTi, dx, -0.190, 0);
for (const dz of [-0.084, 0.084]) {
addCyl(gRack, 0.0045, 0.0045, 0.196, 10, matTi, dx, -0.094, dz);
}
}
for (const rz of [-0.078, 0.078]) {
addCyl(gRack, 0.0045, 0.0045, 0.310, 10, matTi, 0, 0.002, rz, 0, 0, Math.PI / 2);
addCyl(gRack, 0.0045, 0.0045, 0.310, 10, matTi, 0, -0.190, rz, 0, 0, Math.PI / 2);
}
const clipGeo = new THREE.BoxGeometry(0.012, 0.014, 0.011);
const clips = [];
for (const px of [-0.098, 0, 0.098]) {
for (const pz of [-0.078, 0.078]) {
addGlassPaneWithRim(gRack, 0.080, 0.178, 0.0052, 0.0032, matGlassThin, matGlassEdge, px, -0.094, pz);
clips.push(
[px - 0.024, -0.003, pz], [px + 0.024, -0.003, pz],
[px - 0.024, -0.185, pz], [px + 0.024, -0.185, pz]
);
}
}
addInst(gRack, clipGeo, matBrass, clips);
out.push({ id: 'temper', obj: gFurn, ex: [0.57, -0.14, 0] });
out.push({ id: 'temper', obj: gRack, ex: [0.57, 0.50, 0] });
}
{
const sx = 1.70;
const uCy = -0.01;
const gCradle = makeGroup(sx);
buildPlinth(gCradle, matCoatEdge);
addBox(gCradle, 0.150, 0.370, 0.096, matTrim, 0, -0.105, -0.205);
addBox(gCradle, 0.190, 0.022, 0.130, matBase, 0, -0.279, -0.205);
addCyl(gCradle, 0.064, 0.064, 0.022, 28, matSteel, 0, uCy, -0.152, Math.PI / 2, 0, 0);
addCyl(gCradle, 0.052, 0.052, 0.280, 32, matBright, 0, uCy, -0.015, Math.PI / 2, 0, 0);
for (const gz of [-0.08, 0, 0.08]) {
addMesh(gCradle, new THREE.TorusGeometry(0.0525, 0.0022, 8, 28), matTrim, 0, uCy, gz);
}
addLathe(gCradle, [
[0.001, 0], [0.052, 0], [0.048, 0.008], [0.028, 0.012], [0.028, 0.022], [0.001, 0.022]
], 24, matBrass, 0, uCy, 0.125, Math.PI / 2, 0, 0);
for (const cz of [-0.138, 0.138]) {
addBox(gCradle, 0.230, 0.125, 0.018, matBase, 0, -0.227, cz);
addBox(gCradle, 0.024, 0.075, 0.020, matTrim, -0.103, -0.135, cz);
addBox(gCradle, 0.024, 0.075, 0.020, matTrim, 0.103, -0.135, cz);
}
for (const ang of [-0.90, 0, 0.90]) {
const rx = Math.sin(ang) * 0.114;
const ry = uCy - Math.cos(ang) * 0.114;
addCyl(gCradle, 0.013, 0.013, 0.264, 18, matBright, rx, ry, 0, Math.PI / 2, 0, 0);
addCyl(gCradle, 0.017, 0.017, 0.008, 16, matBrass, rx, ry, -0.128, Math.PI / 2, 0, 0);
addCyl(gCradle, 0.017, 0.017, 0.008, 16, matBrass, rx, ry, 0.128, Math.PI / 2, 0, 0);
}
addBox(gCradle, 0.032, 0.420, 0.044, matTrim, -0.220, -0.080, -0.04);
const diePts = [[-0.045, -0.028], [0.036, -0.012], [0.045, 0], [0.036, 0.012], [-0.045, 0.028]];
const dieShape = new THREE.Shape();
dieShape.moveTo(diePts[0][0], diePts[0][1]);
for (let i = 1; i < diePts.length; i++) dieShape.lineTo(diePts[i][0], diePts[i][1]);
dieShape.closePath();
const dieGeo = new THREE.ExtrudeGeometry(dieShape, { depth: 0.228, bevelEnabled: false });
dieGeo.translate(0, 0, -0.114);
addMesh(gCradle, dieGeo, matSteel, -0.155, 0.082, 0);
addBox(gCradle, 0.010, 0.010, 0.232, matBrass, -0.112, 0.082, 0);
addCyl(gCradle, 0.035, 0.035, 0.145, 22, matTankWall, -0.220, -0.205, -0.165, 0, 0, 0, 3);
addCyl(gCradle, 0.031, 0.031, 0.105, 20, matCoatFilm, -0.220, -0.220, -0.165, 0, 0, 0, 2);
addCyl(gCradle, 0.039, 0.039, 0.018, 22, matBrass, -0.220, -0.126, -0.165);
addCyl(gCradle, 0.039, 0.039, 0.016, 22, matTrim, -0.220, -0.282, -0.165);
addTube(gCradle, [
[-0.220, -0.118, -0.165], [-0.220, 0.045, -0.165], [-0.200, 0.082, -0.135], [-0.185, 0.082, -0.114]
], 0.0065, 18, 10, matPTFE);
addBox(gCradle, 0.036, 0.430, 0.050, matTrim, 0.215, -0.075, -0.160);
addBox(gCradle, 0.110, 0.026, 0.036, matBase, 0.175, 0.135, -0.155);
addCyl(gCradle, 0.015, 0.015, 0.264, 18, matBright, 0.132, 0.135, -0.010, Math.PI / 2, 0, 0);
addCyl(gCradle, 0.014, 0.014, 0.270, 16, matSteel, 0.208, 0.018, -0.012, Math.PI / 2, 0, 0);
addCyl(gCradle, 0.048, 0.048, 0.226, 28, matCoatFilm, 0.208, 0.018, 0, Math.PI / 2, 0, 0, 2);
addCyl(gCradle, 0.056, 0.056, 0.008, 28, matBrass, 0.208, 0.018, -0.118, Math.PI / 2, 0, 0);
addCyl(gCradle, 0.056, 0.056, 0.008, 28, matBrass, 0.208, 0.018, 0.118, Math.PI / 2, 0, 0);
function makeUProfile(R, legH, peel) {
const pts = [];
for (let i = 0; i < 4; i++) pts.push([-R, uCy + legH * (1 - i / 4)]);
const arcSeg = 32;
for (let i = 0; i <= arcSeg; i++) {
const a = Math.PI + (i / arcSeg) * Math.PI;
pts.push([Math.cos(a) * R, uCy + Math.sin(a) * R]);
}
for (let i = 1; i <= 4; i++) pts.push([R, uCy + legH * (i / 4)]);
if (peel) {
const pr = 0.055;
for (let i = 1; i <= 8; i++) {
const a = (i / 8) * 0.62;
pts.push([R - pr + Math.cos(a) * pr, uCy + legH + Math.sin(a) * pr]);
}
}
return pts;
}
const gUGlass = makeGroup(sx);
const uGlassPts = makeUProfile(0.092, 0.205, false);
addMesh(gUGlass, makeRibbonGeo(uGlassPts, 0.008, 0.236), matGlassThin, 0, 0, 0, 0, 0, 0, 1);
const uGlassRim = makeRibbonGeo(uGlassPts, 0.0086, 0.003);
addMesh(gUGlass, uGlassRim, matGlassEdge, 0, 0, 0.1195);
addMesh(gUGlass, uGlassRim, matGlassEdge, 0, 0, -0.1195);
const gCoat = makeGroup(sx);
const uCoatPts = makeUProfile(0.0815, 0.205, true);
addMesh(gCoat, makeRibbonGeo(uCoatPts, 0.005, 0.230), matCoatFilm, 0, 0, 0, 0, 0, 0, 2);
const uCoatRim = makeRibbonGeo(uCoatPts, 0.0056, 0.0026);
addMesh(gCoat, uCoatRim, matCoatEdge, 0, 0, 0.1163);
addMesh(gCoat, uCoatRim, matCoatEdge, 0, 0, -0.1163);
out.push({ id: 'coat', obj: gCradle, ex: [0.95, -0.14, -0.10] });
out.push({ id: 'coat', obj: gUGlass, ex: [0.95, 0.24, 0.20] });
out.push({ id: 'coat', obj: gCoat, ex: [0.95, 0.56, 0.30] });
}
return out;
};
