window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.flexoled = function(THREE) {
const HW = 1.74, HD = 1.10, BEND_A = 0.56, SLOPE = 0.24;
const X_OFF = -0.22, Y_OFF = -0.46;
const ALPHA = Math.atan(SLOPE), COS_A = Math.cos(ALPHA), SIN_A = Math.sin(ALPHA);
function bendY(x) {
const ax = Math.abs(x);
if (ax <= BEND_A) {
const u = ax / BEND_A;
return SLOPE * BEND_A * (0.75 * u * u - 0.125 * u * u * u * u);
}
return SLOPE * (ax - 0.375 * BEND_A);
}
function bendSlope(x) {
const ax = Math.abs(x), s = x < 0 ? -1 : 1;
if (ax <= BEND_A) {
const u = ax / BEND_A;
return s * SLOPE * (1.5 * u - 0.5 * u * u * u);
}
return s * SLOPE;
}
function bendAngle(x) { return Math.atan(bendSlope(x)); }
function smooth01(t) {
const c = Math.max(0, Math.min(1, t));
return c * c * (3 - 2 * c);
}
function mat(color, rough, metal, opts) {
const cfg = Object.assign({ color, roughness: rough, metalness: metal || 0 }, opts || {});
return new THREE.MeshStandardMaterial(cfg);
}
const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
const dummy = new THREE.Object3D();
function makeLayer() {
const root = new THREE.Group();
const inner = new THREE.Group();
inner.position.set(X_OFF, Y_OFF, 0);
root.add(inner);
return { root, g: inner };
}
function addInst(group, geo, material, items, cast, recv, ro) {
if (!items.length) return null;
const im = new THREE.InstancedMesh(geo, material, items.length);
for (let i = 0; i < items.length; i++) {
const p = items[i];
dummy.rotation.order = 'ZYX';
dummy.position.set(p[0], p[1], p[2]);
dummy.rotation.set(p[6] || 0, p[7] || 0, p[8] || 0);
dummy.scale.set(p[3], p[4], p[5]);
dummy.updateMatrix();
im.setMatrixAt(i, dummy.matrix);
}
im.instanceMatrix.needsUpdate = true;
im.castShadow = !!cast;
im.receiveShadow = recv !== false;
if (ro) im.renderOrder = ro;
group.add(im);
return im;
}
function surf(x, yBot, z, sx, sy, sz, ry) {
return [x, bendY(x) + yBot + sy * 0.52, z, sx, sy, sz, 0, ry || 0, bendAngle(x)];
}
function makeCurvedPlate(x0, x1, z0, z1, yBot, yTop, material, opts) {
const o = opts || {};
const b = o.bevel || 0;
const segs = o.segs || 36;
const fnB = typeof yBot === 'function' ? yBot : function() { return yBot; };
const fnT = typeof yTop === 'function' ? yTop : function() { return yTop; };
const ax0 = x0 + b, ax1 = x1 - b;
const depth = (z1 - z0) - 2 * b;
const shape = new THREE.Shape();
for (let i = 0; i <= segs; i++) {
const x = ax0 + (ax1 - ax0) * (i / segs);
const y = bendY(x) + fnB(x) + b;
if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
}
for (let i = segs; i >= 0; i--) {
const x = ax0 + (ax1 - ax0) * (i / segs);
shape.lineTo(x, bendY(x) + fnT(x) - b);
}
shape.closePath();
const geo = new THREE.ExtrudeGeometry(shape, {
depth: Math.max(0.001, depth),
bevelEnabled: b > 0,
bevelThickness: b,
bevelSize: b,
bevelSegments: 2,
steps: 1
});
geo.translate(0, 0, z0 + b);
const mesh = new THREE.Mesh(geo, material);
mesh.castShadow = !!o.cast;
mesh.receiveShadow = o.recv !== false;
if (o.ro) mesh.renderOrder = o.ro;
return mesh;
}
function addCurvedFrame(g, x0, x1, z0, z1, w, yBot, yTop, material, opts) {
const oLong = Object.assign({ segs: 36, bevel: 0.001 }, opts || {});
const oShort = Object.assign({ segs: 2, bevel: 0.001 }, opts || {});
g.add(makeCurvedPlate(x0, x1, z1 - w, z1, yBot, yTop, material, oLong));
g.add(makeCurvedPlate(x0, x1, z0, z0 + w, yBot, yTop, material, oLong));
g.add(makeCurvedPlate(x0, x0 + w, z0 + w, z1 - w, yBot, yTop, material, oShort));
g.add(makeCurvedPlate(x1 - w, x1, z0 + w, z1 - w, yBot, yTop, material, oShort));
}
const filmL = makeLayer();
{
const mPet = mat(0xbce2f4, 0.14, 0.05, { transparent: true, opacity: 0.56, depthWrite: false });
const mHc = mat(0xdcf3ff, 0.06, 0.08, { transparent: true, opacity: 0.42, depthWrite: false });
const mRim = mat(0x78b2ce, 0.22, 0.12, { transparent: true, opacity: 0.86 });
filmL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.526, 0.550, mPet, { bevel: 0.002, ro: 14 }));
filmL.g.add(makeCurvedPlate(-HW + 0.04, HW - 0.04, -HD + 0.04, HD - 0.04, 0.551, 0.557, mHc, { bevel: 0.001, ro: 15 }));
addCurvedFrame(filmL.g, -HW, HW, -HD, HD, 0.032, 0.527, 0.556, mRim, { ro: 15 });
const tabs = [];
for (let sx = -1; sx <= 1; sx += 2) {
for (let sz = -1; sz <= 1; sz += 2) {
tabs.push(surf(sx * (HW - 0.09), 0.551, sz * (HD - 0.055), 0.11, 0.006, 0.022));
tabs.push(surf(sx * (HW - 0.055), 0.551, sz * (HD - 0.09), 0.022, 0.006, 0.11));
}
}
addInst(filmL.g, unitBox, mRim, tabs, false, true, 16);
}
const oca1L = makeLayer();
{
const mGel = mat(0x82d8d0, 0.08, 0.04, { transparent: true, opacity: 0.50, depthWrite: false });
const mRim = mat(0x4ea8a2, 0.16, 0.08, { transparent: true, opacity: 0.80 });
const mRib = mat(0xa8eee8, 0.12, 0.04, { transparent: true, opacity: 0.58, depthWrite: false });
const ow = HW - 0.03, od = HD - 0.03;
oca1L.g.add(makeCurvedPlate(-ow, ow, -od, od, 0.495, 0.516, mGel, { bevel: 0.002, ro: 12 }));
addCurvedFrame(oca1L.g, -ow, ow, -od, od, 0.024, 0.495, 0.517, mRim, { ro: 13 });
const ribs = [];
for (let i = -3; i <= 3; i++) {
ribs.push(surf(i * 0.135, 0.515, 0, 0.022, 0.003, od * 1.88));
}
addInst(oca1L.g, unitBox, mRib, ribs, false, true, 13);
}
const utgL = makeLayer();
{
const mGlass = mat(0x9ed2eb, 0.05, 0.18, { transparent: true, opacity: 0.56, depthWrite: false });
const mEdge = mat(0x5896b8, 0.12, 0.24, { transparent: true, opacity: 0.88 });
const mStep = mat(0xcceeff, 0.08, 0.22, { transparent: true, opacity: 0.78 });
const utgBot = function(x) {
const t = smooth01((Math.abs(x) - 0.42) / 0.16);
return 0.460 - 0.010 * t;
};
const utgTop = function(x) {
const t = smooth01((Math.abs(x) - 0.42) / 0.16);
return 0.479 + 0.007 * t;
};
utgL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, utgBot, utgTop, mGlass, { bevel: 0.002, segs: 48, ro: 10 }));
addCurvedFrame(utgL.g, -HW, HW, -HD, HD, 0.028, utgBot, utgTop, mEdge, { segs: 48, ro: 11 });
const shoulders = [
surf(-0.50, 0.480, 0, 0.024, 0.004, HD * 1.92),
surf(0.50, 0.480, 0, 0.024, 0.004, HD * 1.92)
];
addInst(utgL.g, unitBox, mStep, shoulders, false, true, 11);
}
const oca2L = makeLayer();
{
const mGel = mat(0x78c8de, 0.09, 0.04, { transparent: true, opacity: 0.50, depthWrite: false });
const mRim = mat(0x4a98b2, 0.16, 0.08, { transparent: true, opacity: 0.80 });
const mFill = mat(0x9ee0f0, 0.12, 0.04, { transparent: true, opacity: 0.56, depthWrite: false });
const ow = HW - 0.04, od = HD - 0.04;
oca2L.g.add(makeCurvedPlate(-ow, ow, -od, od, 0.417, 0.438, mGel, { bevel: 0.002, ro: 8 }));
addCurvedFrame(oca2L.g, -ow, ow, -od, od, 0.024, 0.417, 0.439, mRim, { ro: 9 });
const strips = [];
for (let i = -3; i <= 3; i++) {
strips.push(surf(i * 0.135, 0.437, 0, 0.028, 0.003, od * 1.88));
}
addInst(oca2L.g, unitBox, mFill, strips, false, true, 9);
}
const polL = makeLayer();
{
const mQwp = mat(0x7c90b8, 0.28, 0.10);
const mPva = mat(0x4b5c82, 0.30, 0.12);
const mTac = mat(0x6478a0, 0.20, 0.14);
const mAxis = mat(0x92a8cc, 0.24, 0.22);
polL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.365, 0.376, mQwp, { bevel: 0.0015, cast: true }));
polL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.377, 0.390, mPva, { bevel: 0.001, cast: true }));
polL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.391, 0.402, mTac, { bevel: 0.0015, cast: true }));
addCurvedFrame(polL.g, -HW, HW, -HD, HD, 0.036, 0.402, 0.407, mAxis);
const ticks = [];
const nx = 22, nz = 13;
for (let ix = 0; ix < nx; ix++) {
const x = -1.52 + (3.04 / (nx - 1)) * ix;
for (let iz = 0; iz < nz; iz++) {
const z = -0.92 + (1.84 / (nz - 1)) * iz;
ticks.push(surf(x, 0.402, z, 0.095, 0.0045, 0.013, Math.PI * 0.25));
}
}
addInst(polL.g, unitBox, mAxis, ticks, false, true);
}
const touchL = makeLayer();
{
const mSub = mat(0xc6bed8, 0.22, 0.06, { transparent: true, opacity: 0.48, depthWrite: false });
const mTx = mat(0xdca648, 0.26, 0.68);
const mRx = mat(0xb8c6d4, 0.24, 0.72);
const mTr = mat(0xc6923c, 0.28, 0.62);
touchL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.327, 0.341, mSub, { bevel: 0.0015, ro: 6 }));
const txDia = [], rxDia = [], txBr = [], rxBr = [];
const px = 0.16, pz = 0.16;
const cols = 18, rows = 11;
const xStart = -((cols - 1) * px) * 0.5;
const zStart = -((rows - 1) * pz) * 0.5;
for (let i = 0; i < cols; i++) {
const x = xStart + i * px;
for (let j = 0; j < rows; j++) {
const z = zStart + j * pz;
txDia.push(surf(x, 0.342, z, 0.082, 0.0085, 0.082, Math.PI * 0.25));
if (i < cols - 1) txBr.push(surf(x + px * 0.5, 0.343, z, 0.048, 0.006, 0.014, 0));
}
}
for (let i = 0; i < cols - 1; i++) {
const x = xStart + (i + 0.5) * px;
for (let j = 0; j < rows - 1; j++) {
const z = zStart + (j + 0.5) * pz;
rxDia.push(surf(x, 0.342, z, 0.082, 0.0085, 0.082, Math.PI * 0.25));
if (j < rows - 2) rxBr.push(surf(x, 0.343, z + pz * 0.5, 0.014, 0.006, 0.048, 0));
}
}
addInst(touchL.g, unitBox, mTx, txDia, true, true, 7);
addInst(touchL.g, unitBox, mRx, rxDia, true, true, 7);
addInst(touchL.g, unitBox, mTr, txBr, false, true, 7);
addInst(touchL.g, unitBox, mRx, rxBr, false, true, 7);
for (let k = 0; k < 3; k++) {
const zz = 0.96 + k * 0.036;
touchL.g.add(makeCurvedPlate(-1.58, 1.70, zz, zz + 0.012, 0.342, 0.348, mTr, { segs: 32 }));
touchL.g.add(makeCurvedPlate(-1.58, 1.70, -zz - 0.012, -zz, 0.342, 0.348, mTr, { segs: 32 }));
}
const edgeBus = [];
for (let k = 0; k < 14; k++) {
const z = -0.52 + (1.04 / 13) * k;
edgeBus.push(surf(1.64, 0.342, z, 0.14, 0.006, 0.014));
}
addInst(touchL.g, unitBox, mTx, edgeBus, false, true, 7);
}
const tfeL = makeLayer();
{
const mSin1 = mat(0x6eb6be, 0.18, 0.12, { transparent: true, opacity: 0.66, depthWrite: false });
const mOrg = mat(0xa2e2e8, 0.14, 0.06, { transparent: true, opacity: 0.56, depthWrite: false });
const mSin2 = mat(0x7cc6d0, 0.16, 0.14, { transparent: true, opacity: 0.62, depthWrite: false });
const mDam = mat(0x4b8792, 0.32, 0.16);
tfeL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.283, 0.291, mSin1, { bevel: 0.001, ro: 3 }));
tfeL.g.add(makeCurvedPlate(-HW + 0.14, HW - 0.14, -HD + 0.14, HD - 0.14, 0.292, 0.301, mOrg, { bevel: 0.001, ro: 4 }));
tfeL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.302, 0.309, mSin2, { bevel: 0.0015, ro: 5 }));
addCurvedFrame(tfeL.g, -HW + 0.03, HW - 0.03, -HD + 0.03, HD - 0.03, 0.026, 0.309, 0.317, mDam, { cast: true });
addCurvedFrame(tfeL.g, -HW + 0.10, HW - 0.10, -HD + 0.10, HD - 0.10, 0.022, 0.309, 0.316, mDam, { cast: true });
}
const oledL = makeLayer();
{
const mPdl = mat(0x465064, 0.42, 0.16);
const mCath = mat(0x94a2b2, 0.26, 0.62);
const mRed = mat(0xef4858, 0.22, 0.08, { emissive: 0xb01e2e, emissiveIntensity: 0.52 });
const mGrn = mat(0x36ce76, 0.22, 0.08, { emissive: 0x168846, emissiveIntensity: 0.52 });
const mBlu = mat(0x3c90f6, 0.22, 0.08, { emissive: 0x1858be, emissiveIntensity: 0.52 });
oledL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.229, 0.251, mPdl, { bevel: 0.002, cast: true }));
addCurvedFrame(oledL.g, -HW + 0.02, HW - 0.02, -HD + 0.02, HD - 0.02, 0.068, 0.251, 0.263, mCath, { cast: true });
const rList = [], gList = [], bList = [];
const nx = 24, nz = 14;
const dx = 3.04 / nx, dz = 1.78 / nz;
for (let ix = 0; ix < nx; ix++) {
const cx = -1.52 + (ix + 0.5) * dx;
for (let iz = 0; iz < nz; iz++) {
const cz = -0.89 + (iz + 0.5) * dz;
rList.push(surf(cx - 0.034, 0.252, cz, 0.024, 0.018, 0.088));
gList.push(surf(cx - 0.002, 0.252, cz, 0.024, 0.018, 0.088));
bList.push(surf(cx + 0.033, 0.252, cz, 0.029, 0.018, 0.088));
}
}
addInst(oledL.g, unitBox, mRed, rList, true, true);
addInst(oledL.g, unitBox, mGrn, gList, true, true);
addInst(oledL.g, unitBox, mBlu, bList, true, true);
const tabs = [];
for (let k = 0; k < 8; k++) {
tabs.push(surf(1.68, 0.252, -0.49 + k * 0.14, 0.09, 0.012, 0.042));
}
addInst(oledL.g, unitBox, mCath, tabs, false, true);
}
const tftL = makeLayer();
{
const mBase = mat(0x5e738a, 0.36, 0.24);
const mData = mat(0xd89c4c, 0.26, 0.68);
const mGate = mat(0xbac8d8, 0.26, 0.72);
const mIsl = mat(0x84b8c6, 0.30, 0.36);
const mGoa = mat(0x4c5e74, 0.34, 0.32);
tftL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.179, 0.203, mBase, { bevel: 0.002, cast: true }));
const nx = 24, nz = 14;
const dx = 3.04 / nx, dz = 1.78 / nz;
for (let iz = 0; iz < nz; iz++) {
const z = -0.89 + (iz + 0.5) * dz;
tftL.g.add(makeCurvedPlate(-1.54, 1.54, z - 0.006, z + 0.006, 0.204, 0.211, mData, { segs: 28 }));
}
const gates = [], islands = [], dots = [];
for (let ix = 0; ix < nx; ix++) {
const x = -1.52 + (ix + 0.5) * dx;
gates.push(surf(x, 0.204, 0, 0.011, 0.009, 1.82));
for (let iz = 0; iz < nz; iz++) {
const z = -0.89 + (iz + 0.5) * dz;
islands.push(surf(x + 0.026, 0.204, z + 0.026, 0.036, 0.010, 0.036));
dots.push(surf(x + 0.026, 0.214, z + 0.026, 0.014, 0.003, 0.014));
}
}
addInst(tftL.g, unitBox, mGate, gates, false, true);
addInst(tftL.g, unitBox, mIsl, islands, false, true);
addInst(tftL.g, unitBox, mData, dots, false, true);
tftL.g.add(makeCurvedPlate(-1.54, 1.54, 0.95, 1.04, 0.204, 0.216, mGoa, { bevel: 0.001, cast: true }));
tftL.g.add(makeCurvedPlate(-1.54, 1.54, -1.04, -0.95, 0.204, 0.216, mGoa, { bevel: 0.001, cast: true }));
const goaPads = [];
for (let i = 0; i < 20; i++) {
const x = -1.42 + (2.84 / 19) * i;
goaPads.push(surf(x, 0.216, 0.995, 0.048, 0.003, 0.042));
goaPads.push(surf(x, 0.216, -0.995, 0.048, 0.003, 0.042));
}
addInst(tftL.g, unitBox, mGate, goaPads, false, true);
const fan = [];
for (let k = 0; k < 16; k++) {
const z0 = -0.88 + (1.76 / 15) * k;
const z1 = -0.48 + (0.96 / 15) * k;
const zm = (z0 + z1) * 0.5;
const dzF = z1 - z0, dxF = 0.19;
const len = Math.sqrt(dxF * dxF + dzF * dzF);
const angY = -Math.atan2(dzF, dxF);
fan.push(surf(1.635, 0.204, zm, len, 0.007, 0.011, angY));
}
addInst(tftL.g, unitBox, mData, fan, false, true);
}
const piL = makeLayer();
{
const mBar = mat(0xb67222, 0.34, 0.14);
const mPi = mat(0xe29a3a, 0.24, 0.10, { transparent: true, opacity: 0.88 });
const mGold = mat(0xf2c856, 0.22, 0.78);
piL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.127, 0.135, mBar, { bevel: 0.001, cast: true }));
piL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.136, 0.163, mPi, { bevel: 0.002, cast: true, ro: 2 }));
const marks = [];
for (let sx = -1; sx <= 1; sx += 2) {
for (let sz = -1; sz <= 1; sz += 2) {
const fx = sx * (HW - 0.14), fz = sz * (HD - 0.13);
marks.push(surf(fx, 0.163, fz, 0.09, 0.005, 0.016));
marks.push(surf(fx, 0.163, fz, 0.016, 0.005, 0.09));
}
}
for (let k = 0; k < 22; k++) {
const z = -0.49 + (0.98 / 21) * k;
marks.push(surf(1.66, 0.163, z, 0.13, 0.006, 0.022));
}
addInst(piL.g, unitBox, mGold, marks, false, true);
}
const cushL = makeLayer();
{
const mFoam = mat(0x647080, 0.84, 0.04);
const mCell = mat(0x7c8a9a, 0.76, 0.06);
const mCu = mat(0xcf7e4a, 0.28, 0.74);
const mBack = mat(0xa8b4c2, 0.42, 0.10, { transparent: true, opacity: 0.64, depthWrite: false });
const mCrease = mat(0x8896a6, 0.48, 0.10);
cushL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.068, 0.099, mFoam, { bevel: 0.002, cast: true }));
cushL.g.add(makeCurvedPlate(-HW + 0.06, -0.58, -HD + 0.08, HD - 0.08, 0.063, 0.068, mCu, { bevel: 0.001, segs: 12, cast: true }));
cushL.g.add(makeCurvedPlate(0.58, HW - 0.06, -HD + 0.08, HD - 0.08, 0.063, 0.068, mCu, { bevel: 0.001, segs: 12, cast: true }));
cushL.g.add(makeCurvedPlate(-HW + 0.06, -0.58, -HD + 0.08, HD - 0.08, 0.100, 0.105, mCu, { bevel: 0.001, segs: 12, cast: true }));
cushL.g.add(makeCurvedPlate(0.58, HW - 0.06, -HD + 0.08, HD - 0.08, 0.100, 0.105, mCu, { bevel: 0.001, segs: 12, cast: true }));
cushL.g.add(makeCurvedPlate(-HW, HW, -HD, HD, 0.106, 0.116, mBack, { bevel: 0.0015, ro: 1 }));
const cells = [];
for (let ix = -5; ix <= 5; ix++) {
const x = ix * 0.096;
const stag = (ix & 1) ? 0.055 : 0;
for (let iz = -8; iz <= 8; iz++) {
const z = iz * 0.11 + stag;
if (Math.abs(z) <= HD - 0.09) cells.push(surf(x, 0.099, z, 0.056, 0.006, 0.056));
}
}
addInst(cushL.g, unitCyl, mCell, cells, false, true);
const grooves = [];
for (let i = -3; i <= 3; i++) {
grooves.push(surf(i * 0.145, 0.115, 0, 0.016, 0.0025, HD * 1.94));
}
addInst(cushL.g, unitBox, mCrease, grooves, false, true);
}
const supL = makeLayer();
{
const mMetal = mat(0xb4c0cc, 0.28, 0.72);
const mRib = mat(0xc8d4e0, 0.24, 0.76);
const mBore = mat(0x647282, 0.45, 0.55);
const bx = 0.54, railW = 0.08;
supL.g.add(makeCurvedPlate(-HW, -bx, -HD, HD, 0.002, 0.049, mMetal, { bevel: 0.002, segs: 14, cast: true }));
supL.g.add(makeCurvedPlate(bx, HW, -HD, HD, 0.002, 0.049, mMetal, { bevel: 0.002, segs: 14, cast: true }));
supL.g.add(makeCurvedPlate(-bx, bx, HD - railW, HD, 0.002, 0.049, mMetal, { bevel: 0.001, segs: 20, cast: true }));
supL.g.add(makeCurvedPlate(-bx, bx, -HD, -HD + railW, 0.002, 0.049, mMetal, { bevel: 0.001, segs: 20, cast: true }));
addCurvedFrame(supL.g, -HW + 0.06, -bx - 0.05, -HD + 0.06, HD - 0.06, 0.032, 0.049, 0.053, mRib, { segs: 10 });
addCurvedFrame(supL.g, bx + 0.05, HW - 0.06, -HD + 0.06, HD - 0.06, 0.032, 0.049, 0.053, mRib, { segs: 10 });
const nRibs = 17, nSlots = 18, ribW = 0.024;
const slotW = (2 * bx - nRibs * ribW) / nSlots;
const pitchX = ribW + slotW;
const ribs = [], bridges = [];
const innerZ = 2 * (HD - railW) + 0.004;
for (let i = 0; i < nRibs; i++) {
const rx = -bx + slotW + ribW * 0.5 + i * pitchX;
ribs.push(surf(rx, 0.003, 0, ribW, 0.045, innerZ));
}
for (let s = 0; s < nSlots; s++) {
const sx = -bx + slotW * 0.5 + s * pitchX;
const even = (s % 2) === 0;
const count = even ? 7 : 8;
const z0 = even ? -0.78 : -0.91;
for (let k = 0; k < count; k++) {
bridges.push(surf(sx, 0.004, z0 + k * 0.26, slotW + 0.003, 0.043, 0.042));
}
}
addInst(supL.g, unitBox, mMetal, ribs, true, true);
addInst(supL.g, unitBox, mMetal, bridges, true, true);
const rings = [], bores = [];
const holes = [
[-1.56, -0.92], [-1.56, 0.92], [-0.74, 0],
[1.56, -0.92], [1.56, 0.92], [0.74, 0]
];
for (let i = 0; i < holes.length; i++) {
rings.push(surf(holes[i][0], 0.049, holes[i][1], 0.11, 0.004, 0.11));
bores.push(surf(holes[i][0], 0.050, holes[i][1], 0.062, 0.004, 0.062));
}
addInst(supL.g, unitCyl, mRib, rings, false, true);
addInst(supL.g, unitCyl, mBore, bores, false, true);
}
class CofCurve extends THREE.Curve {
constructor(offsetN) {
super();
this.offsetN = offsetN || 0;
this.x0 = 1.755;
this.y0 = bendY(this.x0) + 0.148;
this.x1 = 1.88;
this.yDeck = 0.495;
this.xArc = 2.10;
this.R = 0.105;
this.cy = this.yDeck - this.R;
this.xEnd = this.xArc + this.R * SIN_A;
this.yEnd = this.cy - this.R * COS_A;
this.tailLen = 0.82;
}
_basePointAndTan(t) {
let x, y, tx, ty;
if (t <= 0.12) {
const u = t / 0.12, u2 = u * u, u3 = u2 * u;
const dx = this.x1 - this.x0;
x = this.x0 + dx * u;
const m0 = SLOPE * dx;
const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2;
y = h00 * this.y0 + h10 * m0 + h01 * this.yDeck;
const dh00 = 6 * u2 - 6 * u, dh10 = 3 * u2 - 4 * u + 1, dh01 = -6 * u2 + 6 * u;
tx = dx;
ty = dh00 * this.y0 + dh10 * m0 + dh01 * this.yDeck;
} else if (t <= 0.34) {
const u = (t - 0.12) / 0.22;
x = this.x1 + (this.xArc - this.x1) * u;
y = this.yDeck;
tx = 1; ty = 0;
} else if (t <= 0.66) {
const u = (t - 0.34) / 0.32;
const phi = Math.PI * 0.5 - u * (Math.PI - ALPHA);
x = this.xArc + this.R * Math.cos(phi);
y = this.cy + this.R * Math.sin(phi);
tx = Math.sin(phi);
ty = -Math.cos(phi);
} else {
const u = (t - 0.66) / 0.34;
x = this.xEnd - u * this.tailLen * COS_A;
y = this.yEnd - u * this.tailLen * SIN_A;
tx = -COS_A;
ty = -SIN_A;
}
const len = Math.sqrt(tx * tx + ty * ty) || 1;
return { x, y, tx: tx / len, ty: ty / len };
}
getPoint(t, target) {
const out = target || new THREE.Vector3();
const s = this._basePointAndTan(t);
const nx = -s.ty, ny = s.tx;
return out.set(s.x + nx * this.offsetN, s.y + ny * this.offsetN, 0);
}
}
const cofL = makeLayer();
{
const mFpc = mat(0xd98d30, 0.30, 0.14);
const mCu = mat(0xedb258, 0.24, 0.78);
const mAcf = mat(0x78c4b8, 0.24, 0.20, { transparent: true, opacity: 0.78 });
const mIc = mat(0x4a5566, 0.28, 0.36);
const mCap = mat(0x9aa8b8, 0.22, 0.74);
const mGold = mat(0xf0c450, 0.20, 0.82);
const mSmd = mat(0xcab68e, 0.38, 0.14);
const mSmdEnd = mat(0xd4dde6, 0.22, 0.78);
const mStiff = mat(0x8a98a8, 0.32, 0.68);
const mConn = mat(0x586678, 0.36, 0.24);
const spine = new CofCurve(0);
const halfT = 0.011, cofW = 1.08, nSeg = 56;
const innerPts = [], outerPts = [];
for (let i = 0; i <= nSeg; i++) {
const s = spine._basePointAndTan(i / nSeg);
const nx = -s.ty, ny = s.tx;
innerPts.push([s.x - nx * halfT, s.y - ny * halfT]);
outerPts.push([s.x + nx * halfT, s.y + ny * halfT]);
}
const fpcShape = new THREE.Shape();
fpcShape.moveTo(innerPts[0][0], innerPts[0][1]);
for (let i = 1; i <= nSeg; i++) fpcShape.lineTo(innerPts[i][0], innerPts[i][1]);
for (let i = nSeg; i >= 0; i--) fpcShape.lineTo(outerPts[i][0], outerPts[i][1]);
fpcShape.closePath();
const fpcGeo = new THREE.ExtrudeGeometry(fpcShape, {
depth: cofW - 0.004,
bevelEnabled: true,
bevelThickness: 0.002,
bevelSize: 0.0015,
bevelSegments: 2,
steps: 1
});
fpcGeo.translate(0, 0, -cofW * 0.5 + 0.002);
const fpcMesh = new THREE.Mesh(fpcGeo, mFpc);
fpcMesh.castShadow = true;
fpcMesh.receiveShadow = true;
cofL.g.add(fpcMesh);
const acfMesh = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, cofW - 0.04), mAcf);
acfMesh.position.set(1.78, bendY(1.78) + 0.160, 0);
acfMesh.rotation.z = ALPHA * 0.7;
cofL.g.add(acfMesh);
const traceCurve = new CofCurve(halfT + 0.0028);
const traceGeo = new THREE.TubeGeometry(traceCurve, 48, 0.0036, 4, false);
const traceItems = [];
for (let k = 0; k < 22; k++) {
const z = -0.47 + (0.94 / 21) * k;
traceItems.push([0, 0, z, 1, 1, 1, 0, 0, 0]);
}
addInst(cofL.g, traceGeo, mCu, traceItems, false, true);
const deckX = 1.99, deckTop = spine.yDeck + halfT;
const uf = new THREE.Mesh(new THREE.BoxGeometry(0.162, 0.008, 0.80), mConn);
uf.position.set(deckX, deckTop + 0.004, 0);
cofL.g.add(uf);
const ic = new THREE.Mesh(new THREE.BoxGeometry(0.144, 0.028, 0.76), mIc);
ic.position.set(deckX, deckTop + 0.020, 0);
ic.castShadow = true;
cofL.g.add(ic);
const cap = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.006, 0.71), mCap);
cap.position.set(deckX, deckTop + 0.037, 0);
cofL.g.add(cap);
const bumps = [];
for (let i = 0; i < 18; i++) {
const z = -0.34 + (0.68 / 17) * i;
bumps.push([deckX - 0.076, deckTop + 0.006, z, 0.014, 0.006, 0.018]);
bumps.push([deckX + 0.076, deckTop + 0.006, z, 0.014, 0.006, 0.018]);
}
addInst(cofL.g, unitBox, mGold, bumps, false, true);
const smdBodies = [], smdEnds = [];
for (let k = 0; k < 10; k++) {
const z = -0.42 + (0.84 / 9) * k;
const sx = 1.885, sy = deckTop + 0.009;
smdBodies.push([sx, sy, z, 0.024, 0.014, 0.022]);
smdEnds.push([sx, sy, z - 0.014, 0.025, 0.015, 0.008]);
smdEnds.push([sx, sy, z + 0.014, 0.025, 0.015, 0.008]);
}
for (let sz = -1; sz <= 1; sz += 2) {
for (let k = 0; k < 2; k++) {
const sx = 1.94 + k * 0.095, z = sz * 0.455, sy = deckTop + 0.009;
smdBodies.push([sx, sy, z, 0.030, 0.014, 0.020]);
smdEnds.push([sx - 0.018, sy, z, 0.009, 0.015, 0.021]);
smdEnds.push([sx + 0.018, sy, z, 0.009, 0.015, 0.021]);
}
}
addInst(cofL.g, unitBox, mSmd, smdBodies, true, true);
addInst(cofL.g, unitBox, mSmdEnd, smdEnds, true, true);
const stPt = spine._basePointAndTan(0.84);
const stNx = -stPt.ty, stNy = stPt.tx;
const stiff = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.010, cofW - 0.06), mStiff);
stiff.position.set(stPt.x - stNx * (halfT + 0.005), stPt.y - stNy * (halfT + 0.005), 0);
stiff.rotation.z = ALPHA;
cofL.g.add(stiff);
const cPt = spine._basePointAndTan(0.90);
const cNx = -cPt.ty, cNy = cPt.tx;
const connGrp = new THREE.Group();
connGrp.position.set(cPt.x + cNx * (halfT + 0.018), cPt.y + cNy * (halfT + 0.018), 0);
connGrp.rotation.z = ALPHA;
const cBase = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.032, 0.68), mConn);
cBase.castShadow = true;
connGrp.add(cBase);
const cSlot = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.014, 0.60), mIc);
cSlot.position.y = -0.012;
connGrp.add(cSlot);
const pins = [];
for (let i = 0; i < 16; i++) {
const z = -0.27 + (0.54 / 15) * i;
pins.push([-0.052, -0.016, z, 0.018, 0.010, 0.014]);
pins.push([0.052, -0.016, z, 0.018, 0.010, 0.014]);
}
addInst(connGrp, unitBox, mGold, pins, false, true);
cofL.g.add(connGrp);
}
return [
{ id: 'film',    obj: filmL.root,  ex: [0,  2.15, 0] },
{ id: 'oca',     obj: oca1L.root,  ex: [0,  1.75, 0] },
{ id: 'utg',     obj: utgL.root,   ex: [0,  1.35, 0] },
{ id: 'oca',     obj: oca2L.root,  ex: [0,  0.95, 0] },
{ id: 'pol',     obj: polL.root,   ex: [0,  0.55, 0] },
{ id: 'touch',   obj: touchL.root, ex: [0,  0.15, 0] },
{ id: 'tfe',     obj: tfeL.root,   ex: [0, -0.25, 0] },
{ id: 'oled',    obj: oledL.root,  ex: [0, -0.65, 0] },
{ id: 'tft',     obj: tftL.root,   ex: [0, -1.05, 0] },
{ id: 'pi',      obj: piL.root,    ex: [0, -1.45, 0] },
{ id: 'cushion', obj: cushL.root,  ex: [0, -1.85, 0] },
{ id: 'support', obj: supL.root,   ex: [0, -2.25, 0] },
{ id: 'cof',     obj: cofL.root,   ex: [0.30, -2.55, 0] }
];
};
