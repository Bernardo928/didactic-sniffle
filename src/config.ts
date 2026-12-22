/** Todos os números de ajuste do jogo. Só o orquestrador edita. Unidades: metros e segundos. */

const jumpHeight = 2.2;
const jumpDuration = 0.62;

export const CONFIG = {
  step: 1 / 120,
  /** Tempo máximo simulado por quadro. Depois de uma travada, o jogo atrasa em vez de pular. */
  maxFrame: 0.1,

  lane: { width: 2.4, changeTime: 0.16 },
  speed: { start: 14, gainPerSecond: 0.1, max: 32 },
  jump: {
    height: jumpHeight,
    duration: jumpDuration,
    gravity: (8 * jumpHeight) / jumpDuration ** 2,
    impulse: (4 * jumpHeight) / jumpDuration,
  },
  roll: { duration: 0.7 },
  input: { buffer: 0.12, ledgeTolerance: 0.08, swipePx: 24 },

  obstacles: { roofHeight: 3.4, lowBarrier: 0.9, highBarrierGap: 1.0 },
  /** Proporção do modelo ocupada pela hitbox do jogador. */
  hitboxScale: 0.85,

  chase: { closeTime: 5 },
  track: { blockLength: 40, minReaction: 0.9, breatherEvery: [25, 35] },

  powerUps: {
    duration: { ima: 10, mola: 10, pingado: 10, pipa: 8 },
    springJumpHeight: 3.8,
  },
  skate: { duration: 30, startCount: 3, invulnerableAfterBreak: 1.5 },
  maxMultiplier: 20,

  camera: { fovMin: 62, fovMax: 74 },
  render: { maxPixelRatio: 2 },
  /** Distância que o robô enxerga à frente. */
  botSight: 60,
} as const;

export const PALETTE = {
  skyTop: '#5B4B8A',
  skyMiddle: '#F28C5B',
  skyHorizon: '#FFD9A0',
  fog: '#F5B98A',
  gravel: '#CDBFAE',
  concreteLight: '#B8AFA6',
  concreteDark: '#7A7480',
  shadow: '#3A3157',
  trainBlue: '#1F6FEB',
  trainYellow: '#FFC81F',
  trainRed: '#E5383B',
  coin: '#FFC81F',
  /** Exclusivo do jogador. */
  neon: '#39FF88',
  backpack: '#FF7A1A',
} as const;
