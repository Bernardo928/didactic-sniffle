import {
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { CONFIG, PALETTE } from '../config.ts';
import type { GameSystem } from '../contracts.ts';
import type { FrameStats } from '../ui/hud.ts';

const VIEW = 160;
const SLEEPER_GAP = 1.6;
const SLEEPERS = Math.ceil(VIEW / SLEEPER_GAP);
const LANES = [-1, 0, 1] as const;
const CUBE = 1.2;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

function skyTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2;
  canvas.height = 512;
  const context = canvas.getContext('2d')!;
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(0.3, PALETTE.skyMiddle);
  gradient.addColorStop(0.42, PALETTE.skyHorizon);
  gradient.addColorStop(0.46, PALETTE.fog);
  gradient.addColorStop(1, PALETTE.fog);
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * Fase 0: chão, dormentes e um cubo no lugar do Caveira.
 * O jogador fica sempre perto de z = 0 e o mundo desliza, para não perder precisão em corridas longas.
 */
export function createScene(canvas: HTMLCanvasElement, stats: FrameStats): GameSystem {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(CONFIG.camera.fovMin, 1, 0.1, 400);
  const sleepers = new InstancedMesh(
    new BoxGeometry(1.7, 0.12, 0.45),
    new MeshLambertMaterial({ color: PALETTE.concreteDark }),
    SLEEPERS * LANES.length,
  );
  const cube = new Mesh(new BoxGeometry(CUBE, CUBE, CUBE), new MeshLambertMaterial({ color: PALETTE.neon }));
  const disposables: { dispose(): void }[] = [sleepers.geometry, sleepers.material, cube.geometry, cube.material];
  let cameraX = 0;

  function resize(): void {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, CONFIG.render.maxPixelRatio));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }

  return {
    async init() {
      const sky = skyTexture();
      scene.background = sky;
      scene.fog = new Fog(new Color(PALETTE.fog), 50, VIEW - 10);

      const sun = new DirectionalLight('#FFE3B8', 2.4);
      sun.position.set(-4, 10, 6);
      scene.add(sun, new HemisphereLight(PALETTE.skyHorizon, PALETTE.shadow, 2));

      const ground = new Mesh(new PlaneGeometry(800, 400), new MeshLambertMaterial({ color: PALETTE.gravel }));
      ground.rotation.x = -Math.PI / 2;
      ground.position.z = -150;

      const matrix = new Matrix4();
      let index = 0;
      for (const lane of LANES) {
        for (let i = 0; i < SLEEPERS; i++) {
          sleepers.setMatrixAt(index++, matrix.makeTranslation(lane * CONFIG.lane.width, 0.06, 12 - i * SLEEPER_GAP));
        }
      }
      sleepers.frustumCulled = false;
      cube.position.y = CUBE / 2 + 0.12;
      scene.add(ground, sleepers, cube);
      disposables.push(sky, ground.geometry, ground.material);

      resize();
      window.addEventListener('resize', resize);
    },

    update(state, _events, alpha, frameDt) {
      const { player } = state;
      const x = lerp(player.prevX, player.x, alpha);
      const z = lerp(player.prevZ, player.z, alpha);

      cube.position.x = x;
      cube.rotation.z = (x - player.lane * CONFIG.lane.width) * 0.12;
      sleepers.position.z = z % SLEEPER_GAP;

      cameraX = lerp(cameraX, x * 0.75, 1 - Math.exp(-12 * frameDt));
      camera.position.set(cameraX, 4.6, 7.5);
      camera.lookAt(cameraX, 1.4, -6);

      renderer.render(scene, camera);
      stats.drawCalls = renderer.info.render.calls;
      stats.triangles = renderer.info.render.triangles;
    },

    setPaused() {},

    dispose() {
      window.removeEventListener('resize', resize);
      for (const item of disposables) item.dispose();
      sleepers.dispose();
      renderer.dispose();
    },
  };
}
