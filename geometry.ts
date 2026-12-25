import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const orange = 0xff5a12;
const brass = 0xcb9552;
function surface(size: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d")!);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
function traces() {
  return surface(2048, (g) => {
    g.fillStyle = "#15191c";
    g.fillRect(0, 0, 2048, 2048);
    g.translate(1024, 1024);
    for (let j = 0; j < 4; j++) {
      g.rotate(Math.PI / 2);
      for (let i = -55; i <= 55; i++) {
        const x = i * 11,
          y = 185 + Math.abs(i) * 9,
          f = i % 7 === 0;
        g.beginPath();
        g.moveTo(x * 0.32, 120);
        g.lineTo(x * 0.32, y * 0.58);
        g.lineTo(x, y * 0.58 + Math.abs(x * 0.68));
        g.lineTo(x, 1024);
        g.strokeStyle = "#050608";
        g.lineWidth = 6;
        g.stroke();
        g.strokeStyle = f ? "#967253" : "#42494f";
        g.lineWidth = 3;
        g.stroke();
        for (let b = 0; b < 3; b++) {
          g.beginPath();
          g.arc(x, 720 + b * 102 + Math.sin(i) * 39, 3, 0, 7);
          g.strokeStyle = "#b59a6b";
          g.lineWidth = 1;
          g.stroke();
        }
      }
      g.fillStyle = "#c3bba7";
      g.font = "14px monospace";
      for (let i = 0; i < 12; i++)
        g.fillText("C" + (12 + i), -670 + i * 114, 854);
    }
  });
}
const metal = (color: number, roughness = 0.36, metalness = 0.78) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
const black = metal(0x222529),
  bright = metal(0xc7c6bd, 0.28),
  gold = metal(brass),
  plastic = metal(0x131417, 0.58, 0.24);
function block(
  p: T.Object3D,
  w: number,
  h: number,
  d: number,
  m: T.Material,
  x = 0,
  y = 0,
  z = 0,
  r = 0.018,
) {
  const o = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m);
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
function stamp(
  p: T.Object3D,
  w: number,
  d: number,
  y: number,
  material: T.Material,
) {
  const plane = new T.Mesh(new T.PlaneGeometry(w, d), material);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = y;
  p.add(plane);
  return plane;
}
const shade = new T.MeshBasicMaterial({
  map: surface(128, (g) => {
    g.shadowBlur = 10;
    g.shadowColor = "black";
    g.fillStyle = "black";
    g.fillRect(15, 15, 98, 98);
  }),
  transparent: true,
  depthWrite: false,
});
function marking(text: string) {
  return surface(768, (g) => {
    g.fillStyle = "#34373a";
    g.fillRect(0, 0, 768, 768);
    for (let j = 0; j < 16000; j++) {
      g.fillStyle = Math.random() < 0.5 ? "#ffffff09" : "#00000020";
      g.fillRect(
        Math.random() * 960 - 192,
        Math.random() * 768,
        Math.random() * 300,
        1,
      );
    }
    g.fillStyle = "#ddd9cd";
    g.font = "bold 29px monospace";
    g.fillText("A E T H E R", 58, 89);
    g.font = "20px monospace";
    g.fillText("AX  /  01     •     M SERIES", 56, 683);
    for (let i = 0; i < 42; i++) g.fillRect(532 + i * 4, 635, 1 + (i % 3), 45);
    g.fillStyle = "#ff6017";
    if (text) {
      g.font = "bold 95px monospace";
      g.textAlign = "center";
      g.fillText(text, 384, 420, 700);
    } else {
      g.transform(1, 0, -0.42, 1, 384, 384);
      for (let j = -1; j <= 1; j++) g.fillRect(j * 92 - 34, -122, 68, 244);
    }
  });
}
function chip(p: T.Group, label: string) {
  const lid = block(p, 2.26, 0.14, 2.26, bright, 0, 0, 0, 0.065);
  const map = marking(label);
  const m = new T.MeshStandardMaterial({
    map,
    roughness: 0.49,
    metalness: 0.49,
    bumpMap: map,
    bumpScale: 0.001,
  });
  (lid as T.Mesh).material = [bright, bright, m, bright, bright, bright];
  block(p, 2.29, 0.03, 2.29, black, 0, -0.079);
}
function batch(parent: T.Object3D, m: T.Material, items: number[][]) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), m, items.length),
    mat = new T.Matrix4();
  items.forEach(([x, y, z, w, h, d], i) =>
    mesh.setMatrixAt(i, mat.makeScale(w, h, d).setPosition(x, y, z)),
  );
  parent.add(mesh);
}
export function device() {
  const group = new T.Group(),
    layers = Array.from({ length: 6 }, () => new T.Group()),
    board = new T.Group();
  group.add(board, ...layers);
  const map = traces();
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(3, 3);
  stamp(
    board,
    36,
    36,
    0,
    new T.MeshStandardMaterial({
      map,
      metalness: 0.43,
      roughness: 0.62,
      bumpMap: map,
      bumpScale: 0.016,
    }),
  );
  const occlusion = stamp(board, 4.4, 4.4, 0.004, shade);
  const caps: number[][] = [],
    pins: number[][] = [],
    chips: number[][] = [],
    rails: number[][] = [];
  for (let j = 0; j < 4; j++) {
    const side = new T.Group();
    board.add(side);
    side.rotation.y = (j * Math.PI) / 2;
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.75;
      block(side, 0.65, 0.15, 0.87, plastic, x, 0.08, 2.91);
      stamp(side, 0.96, 1.24, 0.005, shade).position.set(x, 0.005, 2.91);
      for (let n = 0; n < 10; n++)
        for (const k of [-1, 1]) {
          const u = x + (n - 4.5) * 0.057,
            z = 2.91 + k * 0.46;
          pins.push(
            j % 2
              ? [z, 0.046, u, 0.12, 0.07, 0.023]
              : [u, 0.046, j === 0 ? z : -z, 0.023, 0.07, 0.12],
          );
        }
    }
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 17; i++) {
        const x = (i - 8) * 0.24,
          z = 1.82 + k * 0.19;
        const a = j % 2 ? z * (j === 1 ? 1 : -1) : x,
          b = j % 2 ? x : z * (j === 0 ? 1 : -1);
        caps.push([a, 0.055, b, 0.115, 0.11, 0.11]);
        for (const s of [-1, 1])
          rails.push([
            a + (j % 2 ? 0 : 0.075 * s),
            0.053,
            b + (j % 2 ? 0.075 * s : 0),
            j % 2 ? 0.11 : 0.04,
            0.106,
            j % 2 ? 0.04 : 0.11,
          ]);
      }
    for (let i = 0; i < 15; i++)
      block(side, 0.14, 0.48, 2, black, (i - 7) * 0.19, 0.24, 5.3);
    for (const x of [-3.15, 3.15]) {
      const can = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.44, 28), [
        black,
        bright,
        black,
      ]);
      can.position.set(x, 0.22, 2.13);
      side.add(can);
    }
  }
  batch(board, bright, rails);
  batch(board, gold, pins);
  batch(board, plastic, caps);
  const led = new T.MeshBasicMaterial({ color: orange });
  for (let i = 0; i < 5; i++) {
    const p = layers[i],
      s = [3.15, 2.94, 2.74, 2.61, 2.43][i];
    block(p, s, 0.096, s, i === 1 ? gold : i === 4 ? bright : black);
    block(p, s - 0.15, 0.038, s - 0.15, i === 2 ? led : plastic, 0, 0.058);
    stamp(p, s * 0.91, s * 0.91, 0.079, shade);
    const contacts: number[][] = [];
    for (let k = -18; k <= 18; k++)
      for (const sign of [-1, 1]) {
        contacts.push(
          [k * 0.058, 0.057, sign * (s / 2 - 0.06), 0.029, 0.026, 0.098],
          [sign * (s / 2 - 0.06), 0.057, k * 0.058, 0.098, 0.026, 0.029],
        );
      }
    batch(p, gold, contacts);
    if (i === 2 || i === 3) {
      const die = metal(i === 2 ? 0x3f5162 : 0x43403c, 0.14);
      for (let x = -1; x <= 1; x++)
        for (let z = -1; z <= 1; z++)
          block(p, 0.665, 0.046, 0.665, die, x * 0.694, 0.092, z * 0.694);
    }
  }
  chip(layers[5], "");
  for (const x of [-1.38, 1.38])
    for (const z of [-1.38, 1.38]) {
      const bolt = new T.Mesh(
        new T.CylinderGeometry(0.093, 0.093, 0.124, 24),
        bright,
      );
      bolt.position.set(x, 0.078, z);
      layers[0].add(bolt);
      block(layers[0], 0.11, 0.005, 0.024, black, x, 0.142, z);
    }
  for (let i = 0; i < 48; i++)
    chips.push([(i - 24) * 0.078, 0.028, 3.92, 0.048, 0.055, 0.53]);
  batch(board, gold, chips);
  const nodes = ["ROUTE", "PLAN", "TOOL", "RECALL", "VERIFY"].map((s, i) => {
    const p = new T.Group();
    chip(p, s);
    block(p, 2.47, 0.09, 2.47, gold, 0, -0.13);
    p.scale.setScalar(0.45);
    p.position.set((i - 2) * 1.69, 0.12, i % 2 ? 0.55 : -0.55);
    return p;
  });
  const lab = new T.Group();
  lab.add(...nodes);
  const streams: { curve: T.CatmullRomCurve3; dot: T.Mesh }[] = [];
  for (let i = 0; i < 4; i++) {
    const a = nodes[i].position,
      b = nodes[i + 1].position;
    for (let j = -3; j <= 3; j++) {
      const curve = new T.CatmullRomCurve3([
        a.clone(),
        new T.Vector3(a.x + 0.62, 0.045, a.z + j * 0.035),
        new T.Vector3(b.x - 0.62, 0.045, b.z + j * 0.035),
        b.clone(),
      ]);
      if (j === 0) {
        const dot = new T.Mesh(
          new T.SphereGeometry(0.046, 16, 12),
          new T.MeshBasicMaterial({ color: 0xffefbf }),
        );
        lab.add(dot);
        streams.push({ curve, dot });
      }
      lab.add(
        new T.Mesh(
          new T.TubeGeometry(curve, 24, 0.011, 6),
          j === 0 ? led : gold,
        ),
      );
    }
  }
  const glow = new T.PointLight(0xff5108, 3, 3);
  group.add(lab, glow);
  return { group, layers, board, lab, nodes, glow, occlusion, streams };
}
