import { CONFIG } from './config.ts';
import type { GameEvent, GameSystem } from './contracts.ts';
import { parseDebug } from './debug.ts';
import { listenInput } from './input/gestures.ts';
import { createFixedLoop } from './loop.ts';
import { setScreenRunning, leaveApp, onBack } from './platform.ts';
import { createScene } from './render/scene.ts';
import { createBot } from './sim/bot.ts';
import { createSimulation } from './sim/simulation.ts';
import { createFpsMeter } from './ui/fps.ts';
import { createHud, type FrameStats } from './ui/hud.ts';

/** Some da versão final: o Vite troca DEV por false e descarta o que depende dele. */
const debug = import.meta.env.DEV ? parseDebug(location.search) : null;

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const message = document.querySelector<HTMLButtonElement>('#message')!;
const stats: FrameStats & { frames: number } = { fps: 0, drawCalls: 0, triangles: 0, frames: 0 };

const sim = createSimulation();
const systems: GameSystem[] = [createScene(canvas, stats), createHud(document.querySelector<HTMLElement>('#hud')!, stats)];
const seed = debug?.seed ?? Math.floor(Math.random() * 2 ** 32);
const bot = debug?.bot ? createBot(seed) : null;
const frameEvents: GameEvent[] = [];
let paused = false;

function step(): void {
  const action = bot?.(sim.state);
  if (action) sim.input(action);
  for (const event of sim.step(CONFIG.step)) frameEvents.push(event);
}

function showMessage(text: string | null): void {
  message.hidden = text === null;
  message.textContent = text;
}

function setPaused(value: boolean): void {
  if (sim.state.phase !== 'running' || paused === value) return;
  paused = value;
  showMessage(paused ? 'Continuar' : null);
  setScreenRunning(!paused);
  for (const system of systems) system.setPaused(paused);
}

function startRun(): void {
  sim.start();
  showMessage(null);
  setScreenRunning(true);
}

sim.reset({
  seed,
  multiplier: 1,
  skates: CONFIG.skate.startCount,
  powerUpDuration: { ...CONFIG.powerUps.duration },
});
showMessage('Correr');

// Prova do portão da Fase 0: a versão muda, e o contador só continua se a atualização preservar os dados.
const opens = Number(localStorage.getItem('fase0.aberturas') ?? 0) + 1;
localStorage.setItem('fase0.aberturas', String(opens));
document.querySelector<HTMLElement>('#version')!.textContent = `${__VERSION__} · aberturas: ${opens}`;

for (const system of systems) await system.init();

message.addEventListener('click', () => (paused ? setPaused(false) : startRun()));
listenInput(canvas, (action) => {
  if (!paused) sim.input(action);
});
onBack(() => (paused || sim.state.phase !== 'running' ? leaveApp() : setPaused(true)));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPaused(true);
});

if (debug && (debug.bot || debug.time > 0)) {
  startRun();
  for (let t = 0; t < debug.time; t += CONFIG.step) step();
  setPaused(debug.paused);
}
if (import.meta.env.DEV) {
  window.__game = {
    get state() {
      return sim.state;
    },
    stats,
    pause: () => setPaused(true),
  };
}

const advance = createFixedLoop(step);
const measureFps = createFpsMeter();
let last = performance.now();
let alpha = 1;

function frame(now: number): void {
  const frameDt = Math.max(0, (now - last) / 1000);
  last = now;
  stats.fps = measureFps(frameDt);
  stats.frames++;
  if (!paused) alpha = advance(frameDt);
  for (const system of systems) system.update(sim.state, frameEvents, alpha, frameDt);
  frameEvents.length = 0;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
