import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export function tracking(warehouse: boolean, env: T.Texture) {
  const scene = new T.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.48;
  scene.background = new T.Color(0x26282b);
  scene.fog = new T.FogExp2(0x282a30, warehouse ? 0.044 : 0.009);
  const sun = new T.DirectionalLight(0xffdaaf, 2);
  sun.position.set(6, 4, -5);
  scene.add(sun, new T.HemisphereLight(0xabc8ea, 0x3e3431, 1.1));
  const orange = 0xff5e16,
    steel = 0x43474a;
  const boxes: number[][] = [];
  function fixed(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    c: number,
  ) {
    boxes.push([x, y, z, w, h, l, c]);
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const g = canvas.getContext("2d")!;
  g.fillStyle = warehouse ? "#575756" : "#282a2d";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 48000; i++) {
    g.fillStyle = i % 2 ? "#ffffff12" : "#00000033";
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(4, 16);
  map.colorSpace = T.SRGBColorSpace;
  const floor = new T.Mesh(
    new T.PlaneGeometry(36, 144),
    new T.MeshStandardMaterial({ map, roughness: 0.71 }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const cars: T.Group[] = [];
  const body = new RoundedBoxGeometry(1, 1, 1, 2, 0.095);
  function part(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    lit = false,
  ) {
    const obj = new T.Mesh(
      body,
      lit
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({
            color: c,
            metalness: 0.48,
            roughness: 0.32,
          }),
    );
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    parent.add(obj);
  }
  const lane = new T.Group();
  scene.add(lane);
  for (const side of [-1, 1]) {
    if (warehouse) {
      for (let i = -8; i < 8; i++) {
        const z = i * 4;
        for (const x of [3.65, 5.55])
          fixed(x * side, 3, z, 0.11, 6, 0.11, steel);
        for (let level = 0; level < 4; level++) {
          const y = 0.13 + level * 1.5;
          fixed(4.6 * side, y, z + 2, 2, 0.125, 4, 0xc35a20);
          for (let k = 0; k < 3; k++) {
            const height = 0.72 + 0.46 * Math.random(),
              u = z + 0.68 + k * 1.3;
            fixed(
              4.6 * side,
              y + height / 2 + 0.07,
              u,
              1.64,
              height,
              1.22,
              Math.random() > 0.34 ? 0xad8d66 : 0x826042,
            );
            fixed(3.77 * side, y + 0.4, u, 0.02, 0.21, 0.42, 0xece4d8);
            fixed(
              3.76 * side,
              y + height / 2 + 0.07,
              u,
              0.02,
              height,
              0.06,
              0x694b32,
            );
          }
        }
        fixed(0, 6, z, 0.11, 0.14, 3, 0xffffff);
      }
      fixed(side * 3, 0.01, 0, 0.08, 0.02, 90, 0xeabb61);
    } else {
      for (let j = -16; j < 16; j++)
        for (const x of [2.6, 5.1])
          fixed(x * side, 0.012, j * 4, 0.06, 0.02, 2, 0xcac7b9);
      for (const x of [0.11, 7.6])
        fixed(side * x, 0.15, 0, 0.18, 0.3, 100, steel);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 5; i++) {
          const car = new T.Group();
          cars.push(car);
          scene.add(car);
          const paint = [0xb8bec6, 0x385674, 0xd75421, 0x181a1d, 0xf0edda][
            (j * 3 + i + (side === 1 ? 0 : 2)) % 5
          ];
          part(car, 0, 0.04, 0.08, 1.78, 0.05, 3.69, 0x060708);
          part(car, 0, 0.4, 0, 1.54, 0.58, 3.4, paint);
          part(car, 0, 0.79, 0.12, 1.36, 0.51, 1.98, 0x16202b);
          part(car, 0, 0.84, -0.74, 1.36, 0.12, 0.64, 0x182331);
          car.children[car.children.length - 1].rotation.x = -0.62;
          part(car, 0, 1.04, 0.12, 1.19, 0.08, 1.34, paint);
          for (const s of [-1, 1]) {
            part(car, 0.5 * s, 0.63, -1.67, 0.4, 0.14, 0.04, 0xffefbc, true);
            part(car, 0.5 * s, 0.62, 1.7, 0.46, 0.12, 0.04, 0xff2705, true);
          }
          car.rotation.y = side === 1 ? 0 : Math.PI;
          car.position.x = (1.41 + j * 2.48) * side;
          car.userData = { side, i, j };
        }
    }
  }
  const robot = new T.Group();
  scene.add(robot);
  if (warehouse) {
    part(robot, 0, 0.4, 0, 1.72, 0.69, 2.05, orange);
    part(robot, 0, 0.8, 0, 1.56, 0.21, 1.92, 0x373638);
    part(robot, 0, 0.48, 1.01, 1.6, 0.24, 0.08, 0x1c1f24);
    part(robot, 0, 0.49, 1.06, 0.94, 0.07, 0.04, 0xff5c0b, true);
    part(robot, 0, 1, -0.6, 0.48, 0.27, 0.48, 0x151619);
    for (const x of [-0.79, 0.79])
      for (const z of [-0.61, 0.61]) {
        const wheel = new T.Mesh(
          new T.CylinderGeometry(0.31, 0.31, 0.24, 20),
          new T.MeshStandardMaterial({ color: 0x16181b }),
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.31, z);
        robot.add(wheel);
      }
    for (let i = -4; i < 5; i++) fixed(0, 0.015, i * 8, 6, 0.02, 0.1, orange);
    fixed(0, 0.013, 0, 0.13, 0.025, 100, orange);
  } else fixed(0, 0.028, 0, 15, 0.04, 0.12, orange);
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial(),
    boxes.length,
  );
  boxes.forEach(([x, y, z, w, h, l, c], i) => {
    mesh.setMatrixAt(
      i,
      new T.Matrix4().makeScale(w, h, l).setPosition(x, y, z),
    );
    mesh.setColorAt(i, new T.Color(c));
  });
  lane.add(mesh);
  const scan = new T.Group();
  scene.add(scan);
  for (let i = 0; i < 16; i++) {
    const mark = new T.LineSegments(
      new T.EdgesGeometry(new T.BoxGeometry(0.57, 0.02, 0.32)),
      new T.LineBasicMaterial({ color: 0xffce6d }),
    );
    mark.position.set(0, 0.04, -1.32 - 0.39 * i);
    scan.add(mark);
  }
  const beacon = new T.PointLight(0xff7127, 5, 6);
  scene.add(beacon);
  const outlines = cars.map(() => {
    const obj = new T.LineSegments(
      new T.EdgesGeometry(new T.BoxGeometry(1.9, 1.25, 3.8)),
      new T.LineBasicMaterial({ color: 0xff8936 }),
    );
    scene.add(obj);
    return obj;
  });
  return {
    scene,
    update(cam: T.PerspectiveCamera, t: number, frame: number, stage: number) {
      const a = t * 0.54;
      scan.visible = warehouse && stage % 3 !== 0;
      scan.children.forEach((m, i) => (m.visible = i < (t * 12) % 17));
      if (warehouse) {
        lane.position.z = (t * 3.6) % 8;
        floor.position.z = (t * 3.6) % 9;
        robot.position.x = 0.12 * Math.sin(t * 2);
        robot.rotation.y = 0.07 * Math.sin(t * 2);
        beacon.position.set(0, 0.83, 1.6);
        cam.position.set(
          2.4 * Math.sin(a),
          1.8 + frame * (1.55 + 1.37 * Math.sin(t * 0.83)),
          frame * (6.9 + 1.6 * Math.sin(a)),
        );
        cam.lookAt(0, 0.58, -0.65);
      } else {
        cars.forEach((car, i) => {
          const { side, j, i: k } = car.userData;
          car.position.z =
            side * (25 - ((k * 10 + j * 4 + t * (4 + j * 1.5)) % 50));
          outlines[i].position.copy(car.position);
          outlines[i].position.y = 0.7;
          outlines[i].visible = stage % 3 !== 0 && Math.abs(car.position.z) < 6;
        });
        beacon.position.set(0, 2, 0);
        cam.position.set(
          frame * 9 * Math.cos(a),
          frame * (16 + 4 * Math.sin(a)),
          frame * (9 + 7 * Math.sin(a)),
        );
        cam.lookAt(0, 0, 0);
        cam.rotateZ(0.25 * Math.sin(a));
      }
      return cam.position.length();
    },
  };
}
