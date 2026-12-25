import {
  ACESFilmicToneMapping, AdditiveBlending, BufferGeometry, CatmullRomCurve3, DoubleSide, ExtrudeGeometry, Float32BufferAttribute,
  Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Path, PerspectiveCamera, PMREMGenerator, PointLight, Points,
  PointsMaterial, Scene, Shape, ShapeGeometry, SphereGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const CAMERA_Z = 10;
const LENS_X = 1.34;
const GLASSES_WIDTH = 5.2;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Rounded lens outline, slightly wider at the top like the glasses on the shop's board. */
function outline(a: number, b: number) {
  return Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const y = Math.sign(s) * Math.abs(s) ** 0.68 * b;
    return new Vector2(Math.sign(c) * Math.abs(c) ** 0.68 * a * (1 + (0.09 * y) / b), y);
  });
}

function buildGlasses() {
  const glasses = new Group();
  const gold = new MeshStandardMaterial({ color: '#e0ad58', metalness: 1, roughness: 0.2 });
  const glass = new MeshPhysicalMaterial({
    color: '#a9c8ff', transparent: true, opacity: 0.2, roughness: 0.03, clearcoat: 1, iridescence: 1, side: DoubleSide, depthWrite: false,
  });

  const rim = new Shape(outline(1.16, 0.94));
  rim.holes.push(new Path(outline(1.01, 0.79)));
  const rimGeometry = new ExtrudeGeometry(rim, { depth: 0.12, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 4 });
  const lensGeometry = new ShapeGeometry(new Shape(outline(1.03, 0.81)));
  const padGeometry = new SphereGeometry(0.1, 16, 12);
  const tube = (points: number[][], radius: number) =>
    new Mesh(new TubeGeometry(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), 48, radius, 12), gold);

  for (const side of [-1, 1]) {
    const rimMesh = new Mesh(rimGeometry, gold);
    rimMesh.position.x = side * LENS_X;
    const lens = new Mesh(lensGeometry, glass);
    lens.position.set(side * LENS_X, 0, 0.06);
    const pad = new Mesh(padGeometry, glass);
    pad.scale.set(0.6, 1.3, 0.5);
    pad.position.set(side * 0.2, -0.22, -0.12);
    glasses.add(rimMesh, lens, pad);
    glasses.add(tube([[2.5, 0.5, 0.06], [2.68, 0.5, -0.12], [2.7, 0.5, -1.4], [2.62, 0.46, -2.9], [2.56, 0.1, -3.6], [2.5, -0.35, -3.9]].map(([x, y, z]) => [side * x, y, z]), 0.07));
  }
  glasses.add(tube([[-0.26, 0.2, 0.06], [-0.13, 0.36, 0.1], [0.13, 0.36, 0.1], [0.26, 0.2, 0.06]], 0.07));
  return glasses;
}

function buildDust() {
  const positions = Array.from({ length: 150 }, () => [(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 10 - 1]).flat();
  const geometry = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3));
  return new Points(geometry, new PointsMaterial({ color: '#dfc18b', size: 0.035, transparent: true, opacity: 0.7, blending: AdditiveBlending, depthWrite: false }));
}

/**
 * 3D glasses behind the home page hero. They follow the pointer, and scrolling through the
 * hero flies the camera through one lens. `still` draws a single frame (reduced motion).
 * Returns a cleanup function. Throws if WebGL is not available.
 */
export function mountGlasses(canvas: HTMLCanvasElement, section: HTMLElement, still: boolean) {
  const stage = canvas.parentElement!;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.z = CAMERA_Z;

  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.75;
  pmrem.dispose();

  // Same two colours as the neon name board
  const pink = new PointLight('#ff3d63', 60);
  pink.position.set(-4, -2, 4);
  const yellow = new PointLight('#ffc233', 60);
  yellow.position.set(4, 3, 4);
  const glasses = buildGlasses();
  const dust = buildDust();
  scene.add(pink, yellow, glasses, dust);

  const home = { x: 0, y: 0, scale: 1, exitY: 0 };
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0, p: 0 };

  const draw = (time: number) => {
    const travel = section.offsetHeight - stage.offsetHeight;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const target = travel > 1 ? clamp((top - section.getBoundingClientRect().top) / travel) : 0;
    const k = still ? 1 : 0.08;
    eased.x += (pointer.x - eased.x) * k;
    eased.y += (pointer.y - eased.y) * k;
    eased.p += (target - eased.p) * (still ? 1 : 0.16);

    const p = eased.p;
    const face = clamp(p / 0.45); // first turn to face the visitor...
    const fly = clamp((p - 0.2) / 0.65) ** 2; // ...then fly past the camera
    const intro = still ? 1 : 1 - (1 - clamp(time / 1400)) ** 3;
    const sway = still ? 0 : time / 1000;

    glasses.rotation.y = mix(-0.55 + Math.sin(sway * 0.5) * 0.22 + eased.x * 0.45, 0, face) + (1 - intro) * -2.4;
    glasses.rotation.x = mix(0.16 + Math.sin(sway * 0.7) * 0.05 + eased.y * 0.25, 0, face);
    glasses.rotation.z = mix(0.06, 0, face);
    glasses.scale.setScalar(home.scale * mix(0.7, 1, intro));
    glasses.position.set(
      mix(home.x, -LENS_X * home.scale, face),
      mix(home.y + Math.sin(sway) * 0.08, home.exitY, face),
      mix(0, CAMERA_Z + 1.5, fly)
    );
    dust.rotation.y = sway * 0.02 + eased.x * 0.05;
    dust.position.z = p * 5;
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = stage;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const viewH = 2 * CAMERA_Z * Math.tan((camera.fov * Math.PI) / 360);
    const viewW = viewH * camera.aspect;
    const wide = w >= 1024;
    // The glasses take the free space of the layout: right half on wide screens, top band on phones
    home.scale = wide ? Math.min(1.05, (viewW * 0.4) / GLASSES_WIDTH) : Math.min(0.95, (viewW * 0.72) / GLASSES_WIDTH);
    home.x = wide ? viewW * 0.24 : 0;
    home.y = wide ? 0.1 : viewH / 2 - (viewH * 140) / h;
    // On phones the hero can be taller than the screen; leave through the part that is visible
    home.exitY = -Math.max(0, (h - window.innerHeight) / 2) * (viewH / h);
    if (still) draw(0);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(stage);

  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  let start = 0;
  const visible = new IntersectionObserver(([entry]) => {
    if (still) return;
    renderer.setAnimationLoop(entry.isIntersecting ? (now) => draw(now - (start ||= now)) : null);
  });
  visible.observe(stage);
  if (!still) window.addEventListener('pointermove', onPointer, { passive: true });

  return () => {
    renderer.setAnimationLoop(null);
    observer.disconnect();
    visible.disconnect();
    window.removeEventListener('pointermove', onPointer);
    scene.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    environment.dispose();
    renderer.dispose();
  };
}
