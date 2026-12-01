window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.fold = function(THREE) {
const mat = (c, m, r, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r }, o || {}));
const M = {
frame: mat(0xc7cfd7, 0.72, 0.28),
frameIn: mat(0xb5bec8, 0.65, 0.36),
antBand: mat(0x9aa4af, 0.15, 0.55),
steel: mat(0xb4bcc5, 0.82, 0.22),
darkSteel: mat(0x6c7580, 0.75, 0.30),
brass: mat(0xd8b56a, 0.80, 0.26),
gold: mat(0xe2c068, 0.85, 0.22),
copper: mat(0xd68854, 0.78, 0.26),
copperLt: mat(0xe3a072, 0.74, 0.30),
graphite: mat(0x6e7782, 0.30, 0.48),
oled: mat(0x4e5e72, 0.16, 0.12),
oledBezel: mat(0x6c7785, 0.22, 0.36),
coverGlass: mat(0x5a6b80, 0.18, 0.10),
backGlass: mat(0xd8dfe6, 0.14, 0.32),
gasket: mat(0x838d98, 0.10, 0.68),
pcb: mat(0x3a7a6a, 0.18, 0.52),
pcbDark: mat(0x2f6356, 0.20, 0.48),
shield: mat(0xccd3da, 0.78, 0.24),
silicon: mat(0x647589, 0.55, 0.20),
pouch: mat(0xbec6ce, 0.52, 0.34),
kapton: mat(0xd99636, 0.22, 0.38),
fpc: mat(0xd4833b, 0.20, 0.42),
camDeco: mat(0xaeb7c2, 0.74, 0.26),
camRing: mat(0x7d8793, 0.76, 0.24),
lensGlass: mat(0x5c82ad, 0.28, 0.08),
flash: mat(0xf0ead6, 0.12, 0.25),
acoustic: mat(0x7c8691, 0.24, 0.56),
smdCer: mat(0xc7a77b, 0.18, 0.48),
smdIC: mat(0x5b646f, 0.25, 0.42),
pullTab: mat(0xe2e7ed, 0.10, 0.55)
};
const rrectPath = (PathCtor, x0, z0, x1, z1, rTL, rTR, rBR, rBL) => {
const s = new PathCtor();
const y0 = -z1, y1 = -z0;
s.moveTo(x0 + rBL, y0);
s.lineTo(x1 - rBR, y0);
if (rBR > 0) s.absarc(x1 - rBR, y0 + rBR, rBR, -Math.PI / 2, 0, false);
s.lineTo(x1, y1 - rTR);
if (rTR > 0) s.absarc(x1 - rTR, y1 - rTR, rTR, 0, Math.PI / 2, false);
s.lineTo(x0 + rTL, y1);
if (rTL > 0) s.absarc(x0 + rTL, y1 - rTL, rTL, Math.PI / 2, Math.PI, false);
s.lineTo(x0, y0 + rBL);
if (rBL > 0) s.absarc(x0 + rBL, y0 + rBL, rBL, Math.PI, Math.PI * 1.5, false);
return s;
};
const rrect = (x0, z0, x1, z1, rTL, rTR, rBR, rBL) => rrectPath(THREE.Shape, x0, z0, x1, z1, rTL, rTR, rBR, rBL);
const addHole = (shape, x0, z0, x1, z1, r) => shape.holes.push(rrectPath(THREE.Path, x0, z0, x1, z1, r, r, r, r));
const flatExtrude = (shape, totalH, yBot, material, bevel) => {
const bt = bevel ? bevel.t : 0;
const bs = bevel ? bevel.s : 0;
const depth = Math.max(0.001, totalH - 2 * bt);
const g = new THREE.ExtrudeGeometry(shape, {
depth,
bevelEnabled: bt > 0,
bevelThickness: bt,
bevelSize: bs,
bevelSegments: bevel ? (bevel.seg || 2) : 1,
curveSegments: 16
});
g.rotateX(-Math.PI / 2);
g.translate(0, yBot + bt, 0);
return new THREE.Mesh(g, material);
};
const box = (w, h, d, x, y, z, material) => {
const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
m.position.set(x, y, z);
return m;
};
const cyl = (rt, rb, h, seg, x, y, z, material, rx, rz) => {
const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
m.position.set(x, y, z);
if (rx) m.rotation.x = rx;
if (rz) m.rotation.z = rz;
return m;
};
const dummy = new THREE.Object3D();
const inst = (geom, material, list) => {
const im = new THREE.InstancedMesh(geom, material, list.length);
for (let i = 0; i < list.length; i++) {
const t = list[i];
dummy.position.set(t.x || 0, t.y || 0, t.z || 0);
dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0);
dummy.scale.set(t.sx || 1, t.sy || 1, t.sz || 1);
dummy.updateMatrix();
im.setMatrixAt(i, dummy.matrix);
}
im.instanceMatrix.needsUpdate = true;
return im;
};
class HingeFpcCurve extends THREE.Curve {
constructor(zPos, yOff) {
super();
this.zPos = zPos;
this.yOff = yOff || 0;
}
getPoint(t) {
const x = -0.52 + t * 1.04;
const u = (t - 0.5) * 2;
let y = 0.004 + this.yOff;
if (Math.abs(u) < 0.34) {
const s = Math.cos((u / 0.34) * Math.PI * 0.5);
y -= 0.022 * s * s;
} else {
const edge = (Math.abs(u) - 0.34) / 0.66;
y += 0.008 * Math.sin(edge * Math.PI);
}
return new THREE.Vector3(x, y, this.zPos);
}
}
const notchedRightShape = (x0, z0, x1, z1, nx, nz, r) => {
const s = new THREE.Shape();
const yTop = -z0, yBot = -z1, yNotch = -nz;
s.moveTo(x0 + r, yBot);
s.lineTo(x1 - r, yBot);
s.absarc(x1 - r, yBot + r, r, -Math.PI / 2, 0, false);
s.lineTo(x1, yNotch - r);
s.absarc(x1 - r, yNotch - r, r, 0, Math.PI / 2, false);
s.lineTo(nx + r, yNotch);
s.absarc(nx + r, yNotch + r, r, -Math.PI / 2, -Math.PI, true);
s.lineTo(nx, yTop - r);
s.absarc(nx - r, yTop - r, r, 0, Math.PI / 2, false);
s.lineTo(x0 + r, yTop);
s.absarc(x0 + r, yTop - r, r, Math.PI / 2, Math.PI, false);
s.lineTo(x0, yBot + r);
s.absarc(x0 + r, yBot + r, r, Math.PI, Math.PI * 1.5, false);
return s;
};
const parts = [];
{
const g = new THREE.Group();
const oledShape = rrect(-1.72, -1.92, 1.72, 1.92, 0.12, 0.12, 0.12, 0.12);
g.add(flatExtrude(oledShape, 0.018, 0.090, M.oled, { t: 0.002, s: 0.002 }));
const backShape = rrect(-1.70, -1.90, 1.70, 1.90, 0.11, 0.11, 0.11, 0.11);
g.add(flatExtrude(backShape, 0.009, 0.080, M.copper, null));
const bezShape = rrect(-1.77, -1.97, 1.77, 1.97, 0.15, 0.15, 0.15, 0.15);
addHole(bezShape, -1.70, -1.90, 1.70, 1.90, 0.11);
g.add(flatExtrude(bezShape, 0.014, 0.106, M.oledBezel, { t: 0.002, s: 0.002 }));
g.add(box(0.18, 0.014, 0.055, 0, 0.113, -1.955, M.darkSteel));
g.add(box(0.18, 0.014, 0.055, 0, 0.113, 1.955, M.darkSteel));
g.add(box(0.05, 0.002, 3.80, 0, 0.109, 0, M.coverGlass));
const ring = new THREE.Mesh(new THREE.RingGeometry(0.024, 0.042, 24), M.darkSteel);
ring.rotation.x = -Math.PI / 2;
ring.position.set(0.45, 0.1095, -1.75);
g.add(ring);
const lensDot = cyl(0.022, 0.022, 0.003, 16, 0.45, 0.109, -1.75, M.lensGlass);
g.add(lensDot);
const ribs = [];
for (let i = -28; i <= 28; i++) {
ribs.push({ x: 0, y: 0.0795, z: i * 0.064 });
}
g.add(inst(new THREE.BoxGeometry(0.28, 0.003, 0.028), M.steel, ribs));
g.add(box(0.42, 0.004, 0.08, 0.65, 0.077, 1.62, M.fpc));
g.add(box(0.24, 0.006, 0.036, 0.65, 0.075, 1.62, M.silicon));
parts.push({ id: 'display', obj: g, ex: [0, 1.55, 0] });
}
{
const g = new THREE.Group();
const sp = new THREE.Shape();
sp.moveTo(-0.105, -0.076);
sp.lineTo(0.105, -0.076);
sp.quadraticCurveTo(0.105, -0.108, 0, -0.108);
sp.quadraticCurveTo(-0.105, -0.108, -0.105, -0.076);
const spG = new THREE.ExtrudeGeometry(sp, { depth: 3.92, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.008, bevelSegments: 2, curveSegments: 14 });
spG.translate(0, 0, -1.96);
g.add(new THREE.Mesh(spG, M.steel));
g.add(box(0.21, 0.068, 0.045, 0, -0.042, -1.96, M.darkSteel));
g.add(box(0.21, 0.068, 0.045, 0, -0.042, 1.96, M.darkSteel));
const segs = [[-1.90, -0.78], [-0.42, 0.42], [0.78, 1.90]];
for (const [z0, z1] of segs) {
const len = z1 - z0, zc = (z0 + z1) * 0.5;
g.add(cyl(0.019, 0.019, len, 12, -0.038, -0.028, zc, M.steel, Math.PI / 2));
g.add(cyl(0.019, 0.019, len, 12, 0.038, -0.028, zc, M.steel, Math.PI / 2));
g.add(box(0.024, 0.052, len, 0, -0.032, zc, M.darkSteel));
}
const gearZ = [-1.36, 0, 1.36];
const toothList = [];
const springList = [];
for (const gz of gearZ) {
g.add(box(0.24, 0.058, 0.34, 0, -0.022, gz, M.frameIn));
g.add(box(0.28, 0.018, 0.22, 0, 0.022, gz, M.steel));
for (const sx of [-0.038, 0.038]) {
g.add(cyl(0.034, 0.034, 0.14, 14, sx, -0.028, gz, M.brass, Math.PI / 2));
for (let k = 0; k < 10; k++) {
const a = (k / 10) * Math.PI * 2;
toothList.push({
x: sx + Math.cos(a) * 0.036,
y: -0.028 + Math.sin(a) * 0.036,
z: gz,
rz: a
});
}
for (let c = -3; c <= 3; c++) {
springList.push({ x: sx, y: -0.028, z: gz + 0.24 + c * 0.022, rx: Math.PI / 2 });
}
}
g.add(box(0.12, 0.014, 0.07, -0.095, 0.010, gz - 0.11, M.steel));
g.add(box(0.12, 0.014, 0.07, 0.095, 0.010, gz - 0.11, M.steel));
g.add(box(0.12, 0.014, 0.07, -0.095, 0.010, gz + 0.11, M.steel));
g.add(box(0.12, 0.014, 0.07, 0.095, 0.010, gz + 0.11, M.steel));
}
g.add(inst(new THREE.BoxGeometry(0.010, 0.008, 0.12), M.gold, toothList));
g.add(inst(new THREE.TorusGeometry(0.026, 0.0045, 6, 14), M.darkSteel, springList));
const wingPos = [-1.42, -0.02, 1.42];
const wingLen = [0.92, 0.80, 0.92];
const screwList = [];
for (let i = 0; i < wingPos.length; i++) {
const wz = wingPos[i], wl = wingLen[i];
g.add(box(0.126, 0.014, wl, -0.076, 0.055, wz, M.steel));
g.add(box(0.126, 0.014, wl, 0.076, 0.055, wz, M.steel));
for (const sz of [-wl * 0.35, wl * 0.35]) {
screwList.push({ x: -0.11, y: 0.063, z: wz + sz });
screwList.push({ x: 0.11, y: 0.063, z: wz + sz });
}
}
g.add(inst(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 8), M.brass, screwList));
parts.push({ id: 'hinge', obj: g, ex: [0, 0.48, 0] });
}
const buildFrameHalf = (side) => {
const g = new THREE.Group();
const isL = side < 0;
const x0 = isL ? -1.80 : 0.16;
const x1 = isL ? -0.16 : 1.80;
const outer = rrect(x0, -2.00, x1, 2.00, isL ? 0.16 : 0.025, isL ? 0.025 : 0.16, isL ? 0.025 : 0.16, isL ? 0.16 : 0.025);
addHole(outer, x0 + (isL ? 0.075 : 0.048), -1.925, x1 - (isL ? 0.048 : 0.075), 1.925, 0.09);
g.add(flatExtrude(outer, 0.190, -0.085, M.frame, { t: 0.008, s: 0.006 }));
const web = rrect(x0 + (isL ? 0.072 : 0.045), -1.928, x1 - (isL ? 0.045 : 0.072), 1.928, isL ? 0.09 : 0.02, isL ? 0.02 : 0.09, isL ? 0.02 : 0.09, isL ? 0.09 : 0.02);
if (isL) {
addHole(web, -1.48, -1.20, -0.40, 1.20, 0.08);
} else {
addHole(web, 0.85, -1.76, 1.62, -0.62, 0.08);
addHole(web, 0.36, 0.36, 1.52, 1.52, 0.08);
}
g.add(flatExtrude(web, 0.022, 0.046, M.frameIn, null));
const bosses = [];
const outerX = isL ? -1.70 : 1.70;
const innerX = isL ? -0.23 : 0.23;
for (let i = -3; i <= 3; i++) {
bosses.push({ x: outerX, y: 0.015, z: i * 0.56 });
bosses.push({ x: innerX, y: 0.015, z: i * 0.56 });
}
g.add(inst(new THREE.CylinderGeometry(0.026, 0.026, 0.062, 10), M.frameIn, bosses));
g.add(inst(new THREE.CylinderGeometry(0.014, 0.014, 0.066, 8), M.brass, bosses));
const antX = isL ? -1.801 : 1.801;
g.add(box(0.012, 0.17, 0.055, antX, 0.01, -1.52, M.antBand));
g.add(box(0.012, 0.17, 0.055, antX, 0.01, 1.52, M.antBand));
g.add(box(0.055, 0.17, 0.012, isL ? -0.58 : 0.58, 0.01, -2.001, M.antBand));
g.add(box(0.055, 0.17, 0.012, isL ? -0.58 : 0.58, 0.01, 2.001, M.antBand));
for (const hz of [-1.36, 0, 1.36]) {
g.add(box(0.04, 0.045, 0.22, isL ? -0.18 : 0.18, 0.01, hz, M.steel));
}
if (isL) {
const slots = [];
for (let i = 0; i < 6; i++) {
slots.push({ x: -1.25 + i * 0.085, y: 0.01, z: -2.002 });
slots.push({ x: -1.25 + i * 0.085, y: 0.01, z: 2.002 });
}
g.add(inst(new THREE.BoxGeometry(0.042, 0.032, 0.012), M.darkSteel, slots));
}
return g;
};
parts.push({ id: 'frame', obj: buildFrameHalf(-1), ex: [-0.95, 0.08, 0] });
parts.push({ id: 'frame', obj: buildFrameHalf(1), ex: [0.95, 0.08, 0] });
{
const g = new THREE.Group();
const glassS = rrect(-1.77, -1.97, -0.17, 1.97, 0.15, 0.025, 0.025, 0.15);
g.add(flatExtrude(glassS, 0.014, -0.112, M.coverGlass, { t: 0.003, s: 0.003 }));
const rimS = rrect(-1.77, -1.97, -0.17, 1.97, 0.15, 0.025, 0.025, 0.15);
addHole(rimS, -1.69, -1.89, -0.25, 1.89, 0.10);
g.add(flatExtrude(rimS, 0.005, -0.113, M.oledBezel, null));
const panelS = rrect(-1.69, -1.89, -0.25, 1.89, 0.10, 0.02, 0.02, 0.10);
g.add(flatExtrude(panelS, 0.011, -0.098, M.frameIn, null));
const foilS = rrect(-1.60, -1.78, -0.34, 1.78, 0.08, 0.02, 0.02, 0.08);
g.add(flatExtrude(foilS, 0.003, -0.087, M.copperLt, null));
const gaskS = rrect(-1.75, -1.95, -0.19, 1.95, 0.13, 0.02, 0.02, 0.13);
addHole(gaskS, -1.70, -1.90, -0.24, 1.90, 0.10);
g.add(flatExtrude(gaskS, 0.005, -0.087, M.gasket, null));
g.add(box(0.32, 0.004, 0.022, -0.97, -0.113, -1.925, M.darkSteel));
const cRing = new THREE.Mesh(new THREE.RingGeometry(0.026, 0.044, 24), M.darkSteel);
cRing.rotation.x = Math.PI / 2;
cRing.position.set(-0.97, -0.1135, -1.76);
g.add(cRing);
g.add(cyl(0.024, 0.024, 0.003, 16, -0.97, -0.113, -1.76, M.lensGlass));
g.add(box(0.14, 0.004, 0.32, -0.36, -0.083, 0.42, M.fpc));
g.add(box(0.08, 0.007, 0.04, -0.36, -0.081, 0.56, M.gold));
parts.push({ id: 'cover', obj: g, ex: [-0.95, -1.65, 0] });
}
const buildBattery = (x0, z0, x1, z1, y0, y1, flexSide) => {
const g = new THREE.Group();
const w = x1 - x0, d = z1 - z0, h = y1 - y0;
const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5, cy = (y0 + y1) * 0.5;
const bodyS = rrect(x0 + 0.03, z0 + 0.08, x1 - 0.03, z1 - 0.04, 0.05, 0.05, 0.05, 0.05);
g.add(flatExtrude(bodyS, h, y0, M.pouch, { t: 0.010, s: 0.012 }));
g.add(box(0.032, 0.010, d - 0.16, x0 + 0.016, cy, cz + 0.02, M.steel));
g.add(box(0.032, 0.010, d - 0.16, x1 - 0.016, cy, cz + 0.02, M.steel));
g.add(box(w - 0.10, h * 0.48, 0.075, cx, cy, z0 + 0.042, M.pcbDark));
g.add(box(w - 0.06, h * 0.56, 0.088, cx, cy, z0 + 0.046, M.kapton));
g.add(box(0.18, 0.005, 0.12, cx - w * 0.25, y0 + 0.004, z1 - 0.02, M.pullTab));
g.add(box(0.18, 0.005, 0.12, cx + w * 0.25, y0 + 0.004, z1 - 0.02, M.pullTab));
g.add(box(w * 0.62, 0.003, d * 0.42, cx, y0 - 0.001, cz + 0.04, M.frame));
g.add(box(w * 0.48, 0.003, 0.035, cx, y0 - 0.002, cz - 0.18, M.antBand));
g.add(box(w * 0.34, 0.003, 0.022, cx, y0 - 0.002, cz - 0.11, M.antBand));
const fx = flexSide > 0 ? x1 - 0.16 : x0 + 0.16;
g.add(box(0.11, 0.006, 0.18, fx, cy + 0.012, z0 - 0.04, M.fpc));
g.add(box(0.13, 0.012, 0.055, fx, cy + 0.012, z0 - 0.12, M.gold));
return g;
};
parts.push({ id: 'battery', obj: buildBattery(-1.64, -1.42, -0.24, 1.42, -0.058, 0.038, 1), ex: [-0.95, -0.78, 0] });
parts.push({ id: 'battery', obj: buildBattery(0.24, 0.24, 1.64, 1.66, -0.058, 0.026, -1), ex: [0.95, -1.05, 0.35] });
{
const g = new THREE.Group();
const pcbS = notchedRightShape(0.22, -1.58, 1.66, 0.14, 0.80, -0.58, 0.05);
g.add(flatExtrude(pcbS, 0.018, -0.008, M.pcb, { t: 0.002, s: 0.002 }));
g.add(box(0.32, 0.012, 0.32, 0.56, -0.014, -0.34, M.pcbDark));
g.add(box(0.22, 0.010, 0.22, 0.56, -0.024, -0.34, M.silicon));
g.add(box(0.26, 0.004, 0.26, 0.56, -0.019, -0.34, M.steel));
const shields = [
[0.44, 0.026, 0.62, 0.50, -0.021, -1.16],
[0.64, 0.026, 0.42, 1.24, -0.021, -0.18],
[0.36, 0.022, 0.24, 0.54, -0.019, -0.02],
[0.42, 0.015, 0.56, 0.50, 0.017, -1.12],
[0.58, 0.015, 0.38, 1.22, 0.017, -0.16]
];
for (const [w, h, d, x, y, z] of shields) {
g.add(box(w, h, d, x, y, z, M.shield));
g.add(box(w - 0.06, 0.003, d - 0.06, x, y + (y < 0 ? -h * 0.5 : h * 0.5), z, M.frameIn));
}
g.add(box(0.22, 0.016, 0.16, 0.94, -0.016, -0.44, M.smdIC));
g.add(box(0.14, 0.014, 0.14, 0.36, -0.015, -0.68, M.smdIC));
g.add(box(0.16, 0.014, 0.12, 0.86, 0.017, -0.42, M.smdIC));
const b2b = [
[0.14, 0.012, 0.045, 0.30, 0.015, -0.60],
[0.14, 0.012, 0.045, 0.30, -0.014, 0.06],
[0.05, 0.012, 0.16, 0.82, -0.014, -0.22],
[0.16, 0.012, 0.045, 1.48, -0.014, 0.08]
];
for (const [w, h, d, x, y, z] of b2b) {
g.add(box(w, h, d, x, y, z, M.darkSteel));
g.add(box(w * 0.86, h + 0.003, d * 0.55, x, y, z, M.gold));
}
const smds = [];
const pads = [];
for (let i = 0; i < 16; i++) {
const a = (i / 16) * Math.PI * 2;
smds.push({ x: 0.56 + Math.cos(a) * 0.19, y: -0.012, z: -0.34 + Math.sin(a) * 0.19, ry: a });
}
for (let i = 0; i < 10; i++) {
smds.push({ x: 0.28 + i * 0.05, y: -0.012, z: -0.78 });
smds.push({ x: 0.90 + i * 0.068, y: -0.012, z: -0.50 });
pads.push({ x: 0.28 + i * 0.046, y: -0.009, z: -1.52 });
pads.push({ x: 0.96 + i * 0.062, y: 0.011, z: 0.08 });
}
for (let i = 0; i < 12; i++) {
smds.push({ x: 0.32 + (i % 6) * 0.06, y: 0.014, z: -0.22 - Math.floor(i / 6) * 0.18 });
}
g.add(inst(new THREE.BoxGeometry(0.022, 0.009, 0.012), M.smdCer, smds));
g.add(inst(new THREE.CylinderGeometry(0.012, 0.012, 0.003, 10), M.gold, pads));
g.add(cyl(0.022, 0.022, 0.014, 12, 1.56, -0.015, -0.46, M.brass));
g.add(cyl(0.022, 0.022, 0.014, 12, 1.56, -0.015, -0.36, M.brass));
parts.push({ id: 'mainboard', obj: g, ex: [0.95, -1.05, -0.22] });
}
{
const g = new THREE.Group();
const decoS = rrect(0.86, -1.75, 1.61, -0.63, 0.14, 0.14, 0.14, 0.14);
g.add(flatExtrude(decoS, 0.062, -0.148, M.camDeco, { t: 0.006, s: 0.006 }));
const plateS = rrect(0.91, -1.70, 1.56, -0.68, 0.11, 0.11, 0.11, 0.11);
g.add(flatExtrude(plateS, 0.008, -0.151, M.oledBezel, null));
const sensS = rrect(0.88, -1.72, 1.58, -0.66, 0.08, 0.08, 0.08, 0.08);
g.add(flatExtrude(sensS, 0.104, -0.086, M.frameIn, null));
const addRoundLens = (lx, lz, rOut, rIn) => {
const pts = [
new THREE.Vector2(rOut, 0.0),
new THREE.Vector2(rOut, -0.022),
new THREE.Vector2(rOut * 0.86, -0.026),
new THREE.Vector2(rOut * 0.82, -0.016),
new THREE.Vector2(rIn, -0.016),
new THREE.Vector2(rIn, -0.004)
];
const lg = new THREE.LatheGeometry(pts, 28);
const lm = new THREE.Mesh(lg, M.camRing);
lm.position.set(lx, -0.148, lz);
g.add(lm);
const tr = new THREE.Mesh(new THREE.TorusGeometry(rOut * 0.94, 0.005, 8, 28), M.steel);
tr.rotation.x = Math.PI / 2;
tr.position.set(lx, -0.170, lz);
g.add(tr);
const dome = new THREE.Mesh(new THREE.SphereGeometry(rIn * 1.15, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.36), M.lensGlass);
dome.rotation.x = Math.PI;
dome.position.set(lx, -0.132, lz);
g.add(dome);
const iris = new THREE.Mesh(new THREE.RingGeometry(rIn * 0.42, rIn * 0.92, 24), M.darkSteel);
iris.rotation.x = Math.PI / 2;
iris.position.set(lx, -0.156, lz);
g.add(iris);
g.add(box(rOut * 1.9, 0.055, rOut * 1.9, lx, -0.022, lz, M.darkSteel));
g.add(box(rOut * 1.5, 0.012, rOut * 1.5, lx, 0.012, lz, M.copper));
};
addRoundLens(1.13, -1.50, 0.145, 0.088);
addRoundLens(1.13, -1.18, 0.128, 0.072);
const pS = rrect(1.00, -0.97, 1.26, -0.73, 0.04, 0.04, 0.04, 0.04);
addHole(pS, 1.045, -0.925, 1.215, -0.775, 0.02);
g.add(flatExtrude(pS, 0.024, -0.172, M.camRing, { t: 0.002, s: 0.002 }));
g.add(box(0.165, 0.010, 0.145, 1.13, -0.158, -0.85, M.lensGlass));
const prism = box(0.11, 0.07, 0.11, 1.14, -0.05, -0.85, M.lensGlass);
prism.rotation.z = Math.PI / 4;
g.add(prism);
g.add(box(0.32, 0.068, 0.18, 1.38, -0.032, -0.85, M.steel));
g.add(cyl(0.052, 0.052, 0.012, 20, 1.43, -0.154, -1.46, M.flash));
const flRing = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.004, 8, 20), M.steel);
flRing.rotation.x = Math.PI / 2;
flRing.position.set(1.43, -0.160, -1.46);
g.add(flRing);
g.add(cyl(0.036, 0.036, 0.010, 16, 1.43, -0.153, -1.22, M.darkSteel));
g.add(cyl(0.014, 0.014, 0.010, 12, 1.43, -0.153, -1.04, M.darkSteel));
for (let i = 0; i < 3; i++) {
const fx = 0.98 + i * 0.16;
g.add(box(0.09, 0.005, 0.16, fx, -0.012, -0.58, M.fpc));
g.add(box(0.10, 0.010, 0.04, fx, -0.012, -0.51, M.gold));
}
parts.push({ id: 'camera', obj: g, ex: [1.35, -2.05, -0.35] });
}
const buildFpcBridge = (zPos) => {
const g = new THREE.Group();
const traceOffsets = [-0.078, -0.046, -0.015, 0.015, 0.046, 0.078];
const mainCurve = new HingeFpcCurve(zPos, 0);
const bodyG = new THREE.TubeGeometry(mainCurve, 36, 0.095, 8, false);
bodyG.scale(1, 0.045, 1);
g.add(new THREE.Mesh(bodyG, M.fpc));
for (const dz of traceOffsets) {
const c = new HingeFpcCurve(zPos + dz, 0.0045);
const tg = new THREE.TubeGeometry(c, 32, 0.005, 5, false);
tg.scale(1, 0.35, 1);
g.add(new THREE.Mesh(tg, M.copperLt));
}
for (const ex of [-0.52, 0.52]) {
g.add(box(0.12, 0.010, 0.22, ex, 0.004, zPos, M.darkSteel));
g.add(box(0.06, 0.014, 0.18, ex + (ex < 0 ? -0.02 : 0.02), -0.002, zPos, M.gold));
}
return g;
};
parts.push({ id: 'fpc', obj: buildFpcBridge(-0.60), ex: [0, 0.88, -0.18] });
parts.push({ id: 'fpc', obj: buildFpcBridge(0.60), ex: [0, 0.88, 0.18] });
{
const g = new THREE.Group();
const vcS = notchedRightShape(0.24, -1.52, 1.62, 1.50, 0.78, -0.56, 0.06);
g.add(flatExtrude(vcS, 0.009, 0.032, M.copper, { t: 0.001, s: 0.001 }));
const coreS = notchedRightShape(0.32, -1.44, 1.54, 1.38, 0.72, -0.48, 0.05);
g.add(flatExtrude(coreS, 0.005, 0.039, M.copperLt, null));
const dimples = [];
for (let x = 0.36; x <= 1.48; x += 0.11) {
for (let z = -1.36; z <= 1.32; z += 0.11) {
if (x > 0.70 && z < -0.46) continue;
dimples.push({ x, y: 0.044, z });
}
}
g.add(inst(new THREE.CylinderGeometry(0.014, 0.018, 0.004, 8), M.copper, dimples));
g.add(box(0.46, 0.003, 0.52, 0.54, 0.031, -0.34, M.graphite));
parts.push({ id: 'vc', obj: g, ex: [0.95, -0.45, 0] });
}
{
const g = new THREE.Group();
const backS = rrect(0.17, -1.97, 1.77, 1.97, 0.025, 0.15, 0.15, 0.025);
addHole(backS, 0.83, -1.78, 1.64, -0.60, 0.15);
g.add(flatExtrude(backS, 0.022, -0.112, M.backGlass, { t: 0.004, s: 0.004 }));
const gaskS = rrect(0.19, -1.95, 1.75, 1.95, 0.02, 0.13, 0.13, 0.02);
addHole(gaskS, 0.25, -1.89, 1.69, 1.89, 0.10);
g.add(flatExtrude(gaskS, 0.006, -0.089, M.gasket, null));
const qx = 0.96, qz = 0.74;
g.add(cyl(0.48, 0.48, 0.004, 32, qx, -0.087, qz, M.graphite));
for (let i = 0; i < 6; i++) {
const r = 0.24 + i * 0.036;
const turn = new THREE.Mesh(new THREE.TorusGeometry(r, 0.009, 6, 36), M.copper);
turn.rotation.x = Math.PI / 2;
turn.position.set(qx, -0.082, qz);
g.add(turn);
}
const nfcS = rrect(0.36, 0.06, 1.56, 1.42, 0.10, 0.10, 0.10, 0.10);
addHole(nfcS, 0.42, 0.12, 1.50, 1.36, 0.08);
g.add(flatExtrude(nfcS, 0.003, -0.086, M.brass, null));
g.add(box(0.10, 0.003, 0.36, 0.96, -0.084, 0.12, M.fpc));
g.add(box(0.04, 0.005, 0.04, 0.93, -0.082, -0.04, M.gold));
g.add(box(0.04, 0.005, 0.04, 0.99, -0.082, -0.04, M.gold));
parts.push({ id: 'back', obj: g, ex: [0.95, -1.70, 0] });
}
const buildSpeaker = (zCenter) => {
const g = new THREE.Group();
const s = rrect(-1.54, zCenter - 0.15, -0.36, zCenter + 0.15, 0.04, 0.04, 0.04, 0.04);
g.add(flatExtrude(s, 0.084, -0.054, M.acoustic, { t: 0.004, s: 0.004 }));
g.add(cyl(0.11, 0.12, 0.018, 20, -1.16, 0.032, zCenter, M.steel));
g.add(box(0.42, 0.012, 0.16, -0.68, 0.032, zCenter, M.darkSteel));
const dots = [];
for (let i = 0; i < 6; i++) {
for (let j = 0; j < 2; j++) {
dots.push({ x: -0.84 + i * 0.064, y: 0.039, z: zCenter - 0.035 + j * 0.07 });
}
}
g.add(inst(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 8), M.frame, dots));
g.add(box(0.03, 0.012, 0.05, -0.44, -0.056, zCenter - 0.04, M.gold));
g.add(box(0.03, 0.012, 0.05, -0.44, -0.056, zCenter + 0.04, M.gold));
return g;
};
parts.push({ id: 'small', obj: buildSpeaker(-1.72), ex: [-0.95, -0.35, -0.75] });
parts.push({ id: 'small', obj: buildSpeaker(1.72), ex: [-0.95, -0.35, 0.75] });
{
const g = new THREE.Group();
g.add(box(0.48, 0.072, 0.18, 0.48, -0.014, 1.81, M.steel));
g.add(box(0.32, 0.076, 0.12, 0.48, -0.014, 1.81, M.copper));
g.add(box(0.16, 0.078, 0.10, 0.48, -0.014, 1.81, M.darkSteel));
g.add(box(0.08, 0.006, 0.10, 0.26, -0.014, 1.72, M.fpc));
const uS = rrect(0.84, 1.76, 1.12, 1.99, 0.02, 0.02, 0.02, 0.02);
g.add(flatExtrude(uS, 0.068, -0.042, M.steel, { t: 0.004, s: 0.004 }));
g.add(box(0.19, 0.016, 0.16, 0.98, -0.008, 1.92, M.darkSteel));
g.add(box(0.17, 0.020, 0.06, 0.98, -0.008, 1.86, M.gold));
g.add(box(0.30, 0.074, 0.022, 0.98, -0.008, 1.975, M.gasket));
const simS = rrect(1.26, 1.74, 1.64, 1.99, 0.02, 0.02, 0.02, 0.02);
addHole(simS, 1.31, 1.78, 1.59, 1.93, 0.015);
g.add(flatExtrude(simS, 0.048, -0.034, M.frameIn, null));
g.add(box(0.40, 0.056, 0.028, 1.45, -0.010, 1.992, M.frame));
g.add(cyl(0.012, 0.012, 0.032, 10, 1.60, -0.010, 1.995, M.darkSteel, Math.PI / 2));
parts.push({ id: 'small', obj: g, ex: [0.95, -0.48, 0.85] });
}
{
const g = new THREE.Group();
const fpS = rrect(1.795, -0.20, 1.845, 0.28, 0.015, 0.02, 0.02, 0.015);
g.add(flatExtrude(fpS, 0.056, -0.022, M.camDeco, { t: 0.004, s: 0.004 }));
g.add(box(0.012, 0.040, 0.42, 1.788, 0.006, 0.04, M.fpc));
g.add(cyl(0.016, 0.016, 0.016, 10, 1.782, 0.006, 0.04, M.brass, 0, Math.PI / 2));
const volS = rrect(1.795, -0.96, 1.845, -0.36, 0.015, 0.02, 0.02, 0.015);
g.add(flatExtrude(volS, 0.048, -0.018, M.frame, { t: 0.004, s: 0.004 }));
g.add(box(0.012, 0.036, 0.56, 1.788, 0.006, -0.66, M.fpc));
g.add(cyl(0.014, 0.014, 0.016, 10, 1.782, 0.006, -0.82, M.brass, 0, Math.PI / 2));
g.add(cyl(0.014, 0.014, 0.016, 10, 1.782, 0.006, -0.50, M.brass, 0, Math.PI / 2));
parts.push({ id: 'small', obj: g, ex: [1.85, 0.08, 0] });
}
{
const g = new THREE.Group();
g.add(box(0.14, 0.054, 0.14, 0.45, 0.002, -1.75, M.darkSteel));
g.add(cyl(0.044, 0.048, 0.024, 18, 0.45, 0.032, -1.75, M.camRing));
g.add(cyl(0.026, 0.026, 0.008, 16, 0.45, 0.042, -1.75, M.lensGlass));
g.add(box(0.06, 0.005, 0.12, 0.45, -0.012, -1.64, M.fpc));
g.add(box(0.07, 0.010, 0.035, 0.45, -0.012, -1.58, M.gold));
g.add(box(0.16, 0.028, 0.09, 0.68, 0.014, -1.76, M.smdIC));
g.add(cyl(0.016, 0.016, 0.008, 12, 0.65, 0.030, -1.76, M.lensGlass));
g.add(cyl(0.016, 0.016, 0.008, 12, 0.71, 0.030, -1.76, M.lensGlass));
parts.push({ id: 'small', obj: g, ex: [0.45, 0.45, -0.75] });
}
return parts;
};
