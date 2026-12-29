import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { RigState } from "@/lib/rig-state";

const { clamp, lerp } = THREE.MathUtils;
const ease = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const span = (t: number, from: number, to: number) => ease((t - from) / (to - from));

type Pose = [x: number, y: number, scale: number, rx: number, ry: number];
const mix = (a: Pose, b: Pose, t: number) => a.map((v, i) => lerp(v, b[i], t)) as Pose;

const NAMES = ["zero", "d", "four", "y"];
/** How far each layer travels towards the viewer when a module is apart. */
const TRAVEL: Record<string, number> = { inlay: 0.95, front: 0.5, slash: 0.25, mid: -0.1, back: -0.6 };

/** Soft boxes around the model, so enamel and metal have something to reflect. */
function studio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const light = (color: string, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  light("#ffffff", 8, 9, 3, 0, 8, 3);
  light("#ffffff", 6, 2, 9, -8, 1, 4);
  light("#ffd9b8", 5, 2.4, 8, 8, 0, 2);
  light("#ffffff", 1.6, 8, 2, 0, 2, 9);
  light("#ffe9cc", 3, 10, 2, 0, -7, 4);
  const generator = new THREE.PMREMGenerator(renderer);
  const { texture } = generator.fromScene(scene, 0.03);
  generator.dispose();
  return texture;
}

export async function mountRig(canvas: HTMLCanvasElement, state: RigState) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/models/0d4y-rig.glb");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const environment = studio(renderer);
  scene.environment = environment;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.z = 14;
  const sun = new THREE.DirectionalLight("#fff4e6", 2.2);
  sun.position.set(-4, 7, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  scene.add(sun);

  const enamel = new THREE.MeshPhysicalMaterial({ color: "#ff4514", roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12 });
  const brass = new THREE.MeshStandardMaterial({ color: "#e0a93f", metalness: 1, roughness: 0.27 });
  const steel = new THREE.MeshStandardMaterial({ color: "#d3d6da", metalness: 1, roughness: 0.22 });
  const dark = new THREE.MeshPhysicalMaterial({ color: "#2b2c33", metalness: 0.4, roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const bone = new THREE.MeshPhysicalMaterial({ color: "#f2ede3", roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#f2ede3", roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.13, depthWrite: false });
  const blank = new THREE.Color("#33343c");
  const copied = new THREE.Color("#f2ede3");

  /** Red is the original, bone is the copy. */
  const source: Record<string, THREE.Material> = { front: enamel, inlay: brass, mid: brass, back: dark, slash: brass, pin: steel };
  const copy: Record<string, THREE.Material> = { front: bone, inlay: dark, mid: steel, back: dark, slash: enamel, pin: steel };

  const root = new THREE.Group();
  const flip = new THREE.Group();
  flip.scale.y = -1;
  root.add(gltf.scene, flip);
  scene.add(root);

  gltf.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.material = o.name === "bridge" ? glass : (source[o.name.split("_")[1]] ?? steel);
    o.castShadow = o.receiveShadow = o.name !== "bridge";
  });

  const modules = NAMES.map((name) => {
    const upper = gltf.scene.getObjectByName(`module_${name}`);
    if (!upper) throw new Error(`module_${name} is missing from the model`);
    const lower = upper.clone(true);
    const face = bone.clone();
    const layers: { object: THREE.Object3D; z: number; amount: number }[] = [];
    lower.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const layer = o.name.split("_")[1];
        o.material = layer === "front" ? face : copy[layer];
      }
    });
    for (const half of [upper, lower]) {
      half.traverse((o) => {
        const amount = TRAVEL[o.name.split("_")[1]];
        if (o !== half && amount !== undefined) layers.push({ object: o, z: o.position.z, amount });
      });
    }
    flip.add(lower);
    const box = new THREE.Box3().setFromObject(upper);
    return { upper, lower, face, layers, seat: upper.position.y, center: (box.min.x + box.max.x) / 2 };
  });

  let portrait = false;
  let time = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const offset = new THREE.Vector3();
  const euler = new THREE.Euler();

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    portrait = width <= height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const place = () => {
    const wide = clamp(camera.aspect / 1.6, 0.62, 1.1);
    const fit = clamp((camera.aspect * 7.5 * 0.86) / 7.4, 0.36, 0.8);
    const hero: Pose = portrait ? [0, 0.55 - clamp((camera.aspect - 0.5) / 0.2, 0, 1) * 0.95, fit, 0.16, -0.34] : [2.35 * wide, 1.02, 0.76 * Math.min(1, wide), 0.16, -0.42];
    const whole: Pose = portrait ? [0, 0.7, fit, 0.12, -0.3] : [0, 0.85, 0.94 * wide, 0.12, -0.32];
    const ending: Pose = portrait ? [0, -0.8, fit, 0.12, 0.3] : [0, -0.95, 0.86 * wide, 0.14, 0.32];

    /* The module being worked stays at one spot while the row slides past. */
    const at = clamp(state.pick - 0.12, 0, NAMES.length - 1);
    const slot = Math.floor(at) + span(at % 1, 0.72, 1);
    const from = modules[Math.floor(slot)].center;
    const center = lerp(from, modules[Math.min(Math.floor(slot) + 1, NAMES.length - 1)].center, slot % 1);
    const zoom = portrait ? 0.66 : 1.32 * wide;
    const turn = lerp(-0.62, 0.18, slot / (NAMES.length - 1));
    offset.set(center * zoom, 0, 0).applyEuler(euler.set(0.14, turn, 0));
    const close: Pose = [(portrait ? 0 : 2.5 * wide) - offset.x, (portrait ? 1.75 : 0) - offset.y, zoom, 0.14, turn];

    const ended = state.contact > 0;
    const back = span(state.open, 0.02, 0.45);
    const near = ended ? 0 : ease(state.enter) * (1 - back);
    let pose = ended ? ending : mix(mix(hero, close, ease(state.enter)), whole, back);
    if (ended) pose = [pose[0], pose[1] - (1 - ease(state.contact)) * 2.4, pose[2], pose[3], pose[4] - (1 - ease(state.contact)) * 1.1];

    const drop = 1 - state.intro;
    const calm = 1 - near * 0.7;
    root.position.set(pose[0], pose[1] + drop * 8 + state.leave * 0.7 * (1 - ease(state.enter)) + Math.sin(time * 0.8) * 0.05 * calm, near * -offset.z);
    root.scale.setScalar(pose[2]);
    root.rotation.set(
      pose[3] + pointer.y * 0.1 + Math.sin(time * 0.9) * 0.015,
      pose[4] + pointer.x * 0.2 + Math.sin(time * 0.7) * 0.05 * calm + drop * 1.6 + state.spin + (ended ? 0 : back * Math.PI * 2),
      drop * -0.3,
    );

    modules.forEach((m, i) => {
      const work = clamp(state.pick - i, 0, 1);
      /* 1 while the two halves are apart. The original seats first, its copy follows. */
      const loose = ended ? 1 - span(state.contact, 0.35 + i * 0.12, 0.6 + i * 0.12) : ease(state.enter);
      const seated = ended ? 0 : span(work, 0.02, 0.36);
      const matched = ended ? 0 : span(work, 0.34, 0.66);
      const above = loose * (1 - seated);
      const below = loose * (1 - matched);
      m.upper.position.y = m.seat + above * 1.15;
      m.lower.position.y = m.seat + below * 2.1;
      m.layers.forEach(({ object, z, amount }, k) => {
        object.position.z = z + amount * (k < m.layers.length / 2 ? above : below);
      });
      m.face.color.lerpColors(copied, blank, below);
    });
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    render(delta: number) {
      time += delta;
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 5);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 5);
      place();
      renderer.render(scene, camera);
    },
    aim(x: number, y: number) {
      pointer.tx = x;
      pointer.ty = y;
    },
    dispose() {
      observer.disconnect();
      root.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
      [enamel, brass, steel, dark, bone, glass, ...modules.map((m) => m.face)].forEach((material) => material.dispose());
      environment.dispose();
      renderer.dispose();
    },
  };
}
