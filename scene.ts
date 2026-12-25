import { frames, route } from "./journey";
import { voyage } from "./voyage";
import { tracking } from "./tracking";
import { lens } from "./lens";
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { device, orange } from "./geometry";
export function mount(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });

  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(31, 1, 0.1, 100);
  const env = new RoomEnvironment(),
    gen = new T.PMREMGenerator(renderer),
    target = gen.fromScene(env);
  scene.environment = target.texture;
  scene.environmentIntensity = 0.85;
  env.dispose();
  gen.dispose();
  const light = new T.DirectionalLight(0xfff9ed, 1.42);
  light.position.set(-4, 6, -3);
  scene.add(light);
  const { group, layers, board, lab, nodes, glow, occlusion, streams } =
    device();
  scene.add(group);
  const render = lens(renderer);
  scene.background = new T.Color(0x090b0e);
  const net = new T.Group();
  scene.add(net);
  const dustGeometry = new T.BufferGeometry();
  const dust = new Float32Array(7200);
  for (let i = 0; i < dust.length; i += 3) {
    const u = Math.random() * Math.PI * 2,
      r = 1.9 + Math.random() ** 2 * 3.5;
    dust.set(
      [
        r * Math.cos(u),
        Math.sin(3 * u) * 0.55 + (Math.random() - 0.5) * 2,
        r * Math.sin(u),
      ],
      i,
    );
  }
  dustGeometry.setAttribute("position", new T.BufferAttribute(dust, 3));
  const field = new T.Points(
    dustGeometry,
    new T.PointsMaterial({ size: 0.012, color: 0xe2bc91, transparent: true }),
  );
  net.add(field);
  const count = 126,
    v = Array.from({ length: count }, () => new T.Vector3());
  const dots = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 8),
    new T.MeshBasicMaterial(),
    count,
  );
  const pulses = new T.InstancedMesh(
    new T.SphereGeometry(0.032, 8, 6),
    new T.MeshBasicMaterial({ color: orange }),
    6,
  );
  net.add(pulses);
  pulses.frustumCulled = false;
  const point = new T.Vector3();
  const arr = new Float32Array(count * 18),
    geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(arr, 3));
  const edges = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({
      transparent: true,
      opacity: 0.26,
      color: 0xc8cccc,
    }),
  );
  net.add(edges, dots);
  edges.frustumCulled = dots.frustumCulled = false;
  let w = 0,
    h = 0,
    spin = 0,
    signature = "";
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) spin += e.movementX * 0.007;
  };
  const mat = new T.Matrix4(),
    color = new T.Color();
  const films = new Map<number, ReturnType<typeof voyage>>();
  function frame() {
    requestAnimationFrame(frame);
    const reduced = preference.matches;
    const key = [
      scrollY,
      innerWidth,
      innerHeight,
      spin,
      reduced,
      JSON.stringify(frames),
    ].join("/");
    if (document.hidden || signature === key) return;
    signature = key;
    if (innerWidth !== w || innerHeight !== h) {
      w = innerWidth;
      h = innerHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, w < 760 ? 1.25 : 1.4));
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
    renderer.setViewport(0, 0, w, h);
    renderer.setClearColor(0x090b0e, 1);
    renderer.clear();
    const pos = Math.max(0, Math.min(route.length - 1, scrollY / h));
    for (let i = Math.floor(pos); i <= Math.ceil(pos); i++) {
      const offset = pos - i;
      renderer.setViewport(0, Math.round(offset * h), w, h);
      draw(i, reduced ? 0 : offset);
    }
  }
  function draw(index: number, offset: number) {
    const page = route[index].page,
      state = frames[index];
    if (page === 4 || page === 5) return;
    const mobile = w < 760,
      reduced = preference.matches;
    const p = page,
      t = 0.6 + index * 1.7 + offset * 2.4;
    const elapsed = 1.2 + offset * 1.15 + state.n * 0.43;
    const flight = offset * 0.58;
    const smooth = 1,
      tx = 0,
      ty = 0;
    if (page === 3 && state.step < 3) {
      const id = state.step;
      if (!films.has(id))
        films.set(id, id === 0 ? voyage() : tracking(id === 2, target.texture));
      const film = films.get(id)!;
      const frameSize = mobile
        ? Math.max(1.95, (h / w) * 1.07)
        : Math.max(1.08, (1.6 * h) / w);
      cam.setViewOffset(
        w,
        h,
        mobile ? 0 : -w * 0.21,
        mobile ? -h * 0.101 : h * 0.092,
        w,
        h,
      );
      const focus = film.update(
        cam,
        elapsed,
        frameSize * (1 + 0.32 * (reduced ? 0 : Math.exp(-elapsed * 1.4))),
        state.n,
      );
      cam.translateZ(-focus * 0.35 * flight);
      cam.rotateZ(0.26 * flight);
      render(film.scene, cam, focus, id === 1 ? 0.05 : 0.29);
      return;
    }
    const agent = page === 3 && state.step === 4,
      brain = page === 3 && state.step === 3;
    const mode = state.step % 3;
    const a = brain ? 0 : Math.min(1, Math.abs(p - 1));
    const machine = 1 - Math.min(1, Math.abs(p - 2));
    const end = page === 6;
    const ending = 1 + offset,
      stage = agent ? state.n % 5 : 2,
      spread = state.open ? 1 : 0;
    const exploded =
      machine * (0.53 + 0.16 * Math.sin(t * 1.65) + 0.37 * spread) +
      spread * Math.max(0, 1 - p);
    const intro = reduced || page !== 0 ? 0 : offset * 0.42;
    const orbit =
      spin +
      0.53 +
      0.61 * Math.sin(t * 0.83) +
      tx * 0.38 +
      p * 1.23 +
      intro * 1.54;
    const elevation =
      0.68 +
      0.22 * Math.sin(t * 0.86) +
      0.15 * ty -
      0.19 * machine +
      0.38 * (1 - a) -
      intro * 0.47;
    const ratio = mobile
      ? Math.min(0.94, (w / h) * 1.65)
      : Math.min(1.68, w / h);
    const framing = mobile ? 1.66 / ratio : 1.55 / Math.min(1.55, ratio);
    const travel = Math.sin(p * Math.PI) ** 2;
    const distance =
      framing *
      (end
        ? 8 + 10 * (reduced ? 1 : 1 - (1 - ending) ** 3)
        : agent
          ? 6.8
          : brain
            ? 10
            : 8.65 +
              2.45 * machine +
              1.4 * spread +
              1.14 * (1 - a) -
              2.6 * travel -
              2.9 * intro);
    const pitch = agent
      ? 1.06 + 0.1 * Math.sin(t)
      : end
        ? 0.28 + 0.16 * ending
        : Math.max(0.17, elevation);
    const yaw = agent
      ? 0.13 + 0.13 * Math.sin(t) + 0.2 * (stage - 2)
      : orbit - 0.79 * machine;
    const d = distance * (1 + 0.135 * Math.sin(t * 1.18));
    const anchorX = agent
      ? (stage - 2) * 1.55
      : end
        ? 0
        : 0.39 * Math.sin(t * 0.86);
    const anchorY = agent ? 0.13 : end ? 0.35 : 0.81 + 0.8 * exploded;
    const anchorZ = agent
      ? -0.49 * Math.cos(stage * Math.PI)
      : end
        ? 0
        : 0.28 * Math.cos(t * 0.86);
    cam.position.set(
      anchorX + Math.sin(yaw) * Math.cos(pitch) * d,
      anchorY + Math.sin(pitch) * d,
      anchorZ + Math.cos(yaw) * Math.cos(pitch) * d,
    );
    cam.lookAt(anchorX, anchorY, anchorZ);
    cam.setViewOffset(
      w,
      h,
      mobile ? 0 : -w * 0.207,
      mobile
        ? -h * (agent || brain ? 0.084 : 0.117)
        : agent || brain
          ? h * 0.06
          : 0,
      w,
      h,
    );
    group.visible = a > 0.13;
    occlusion.visible = !agent;
    streams.forEach(({ curve, dot }, i) => {
      curve.getPoint((t * 1.23 + i * 0.31) % 1, dot.position);
      dot.position.y += 0.045;
    });

    board.scale.set(agent ? 2.85 : 1, 1, agent ? 1.25 : 1);
    board.position.y = -Math.pow(1 - a, 3) * 36;
    lab.visible = agent;
    nodes.forEach((node, i) => {
      const heat = Math.exp(-5 * (stage - i) ** 2);
      node.position.y = 0.095 + heat * 0.23;
      node.rotation.y = 0.06 * heat * Math.sin(t * 2);
    });
    layers.forEach((l, i) => {
      l.visible = !agent;
      const selected = machine * (state.step === i ? 1 : 0);
      l.position.y =
        0.065 + i * (0.165 + 0.41 * exploded) + (i - 2.5) * (1 - a) * 0.84;
      l.rotation.y = (i - 2.5) * (1 - a) * 0.39;
      l.position.x += (selected * 0.53 - l.position.x) * smooth;
      l.scale.setScalar(Math.max(0.001, a));
    });
    glow.position.set(
      agent ? anchorX : 1.35 * Math.sin(t * 1.76),
      agent ? 0.13 : layers[2].position.y + 0.18,
      agent ? anchorZ + 0.39 : 1.39 * Math.cos(t * 1.76),
    );
    glow.intensity =
      (agent ? 2 : 1.75 + exploded * 1.4) * (1 + 0.26 * Math.sin(t * 4));
    light.position.set(-3 + Math.sin(t * 0.65) * 4, 5, -5 + machine * 7);
    net.visible = a < 0.92;
    if (net.visible) {
      field.rotation.y = t * 0.11;
      field.material.opacity = brain ? 0.06 : 0.31 * (1 - a);
      net.position.y = anchorY;
      net.rotation.set(
        brain ? 0.07 : 0.3,
        spin * 0.12 + (brain ? t * 0.37 : 0),
        0.2,
      );
      net.scale.setScalar(brain ? 0.84 : 1);
      edges.material.opacity = 0.24 * (1 - a);
      dots.material.transparent = pulses.material.transparent = true;
      dots.material.opacity = pulses.material.opacity = Math.min(
        1,
        (1 - a) * 3,
      );

      for (let i = 0; i < count; i++) {
        const u = i / count,
          b = i * 2.39996 + 0.14 * Math.sin(t + i),
          r = Math.sqrt(1 - (2 * u - 1) ** 2) * 2;
        if (mode === 1)
          v[i].set(
            ((i % 7) - 3) * 0.56,
            Math.sin(i * 7) * 1.5,
            Math.cos(i * 3) * 1.5,
          );
        else
          v[i]
            .set(Math.cos(b) * r, 4 * u - 2, Math.sin(b) * r)
            .multiplyScalar(mode === 2 ? 0.72 + 0.28 * Math.sin(i + t) : 1);
        if (mode === 0 || brain) {
          const u = (i / 126) * Math.PI * 2,
            f = 1.55 + 0.42 * Math.cos(7 * u + t);
          v[i].set(
            f * Math.cos(2 * u),
            0.86 * Math.sin(3 * u + t * 0.4),
            f * Math.sin(2 * u),
          );
          if (brain) {
            const cluster = Math.floor(i / 21),
              k = i % 21,
              angle = (cluster * Math.PI) / 3;
            const radius =
              k === 0 ? 0 : 0.36 + 0.3 * Math.sin(i * 17 + t * 0.39);
            v[i].set(
              1.51 * Math.cos(angle) + radius * Math.cos(2.4 * k),
              0.55 * Math.sin(2 * angle + t * 0.45) +
                radius * Math.sin(i * 3.6),
              1.51 * Math.sin(angle) + radius * Math.sin(2.4 * k),
            );
          }
        }
        const angle = (i * Math.PI * 2) / 21,
          rad =
            1.47 /
            Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)));
        v[i].lerp(
          point.set(
            rad * Math.cos(angle),
            (Math.floor(i / 21) - 2.5) * (0.347 + exploded * 0.41),
            rad * Math.sin(angle),
          ),
          a,
        );
        const active = brain
          ? i % 21 === 0 && Math.floor(i / 21) <= (state.n % 3) * 2
          : (i - Math.floor(t * 3) * 13) % 21 === 0;
        const radius = brain && i % 21 === 0 ? 0.143 : active ? 0.051 : 0.026;
        mat.makeScale(radius, radius, radius).setPosition(v[i]);
        dots.setMatrixAt(i, mat);
        dots.setColorAt(i, color.setHex(active ? orange : 0xe8e6de));
      }
      for (let j = 0; j < 6; j++) {
        const source = (j * 21 + Math.floor(t * 3) * 13) % count;
        if (brain) point.copy(v[j * 21]).lerp(v[(j * 21 + 21) % 126], t % 1);
        else point.copy(v[source]).lerp(v[(source + 13) % count], (t * 3) % 1);
        pulses.setMatrixAt(j, mat.makeTranslation(point.x, point.y, point.z));
      }
      pulses.instanceMatrix.needsUpdate = true;
      let q = 0;
      for (let i = 0; i < count; i++)
        for (const d of [1, 13, 63]) {
          v[i].toArray(arr, q);
          if (brain) {
            const root = i - (i % 21);
            v[
              d === 1
                ? root
                : d === 13
                  ? (i + 1) % 126
                  : i % 21 === 0
                    ? (i + 21) % 126
                    : i
            ].toArray(arr, q + 3);
            q += 6;
            continue;
          }
          v[
            (i + d + (mode === 2 && d !== 13 ? Math.floor(t) % 4 : 0)) % count
          ].toArray(arr, q + 3);
          q += 6;
        }
      geo.attributes.position.needsUpdate =
        dots.instanceMatrix.needsUpdate =
        dots.instanceColor!.needsUpdate =
          true;
    }
    cam.translateZ(-flight * d * 0.36);
    cam.rotateZ(-0.26 * flight);
    render(scene, cam, d, a * 0.67 + 0.33);
  }
  requestAnimationFrame(frame);
}
