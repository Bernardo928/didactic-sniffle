export type Lane = -1 | 0 | 1;
export type InputAction = 'left' | 'right' | 'jump' | 'roll' | 'skate';
export type BiomeId = 'trilhos' | 'metro';
export type PowerUpKind = 'ima' | 'mola' | 'pingado' | 'pipa';
export type SimPhase = 'ready' | 'running' | 'caught';
export type PlayerAction = 'run' | 'jump' | 'fall' | 'roll' | 'stumble' | 'fly' | 'caught';
export type EntityKind =
  | 'trem' | 'trem-rampa' | 'trem-vindo'
  | 'barreira-baixa' | 'barreira-alta'
  | 'ficha' | 'poder';

/** Objeto da pista. Reciclado em pool: nunca guarde a referência, use o id. */
export interface Entity {
  id: number;
  kind: EntityKind;
  active: boolean;
  lane: Lane;
  /** Início do objeto em metros (borda mais próxima do jogador). */
  z: number;
  /** Altura da base em metros. */
  y: number;
  length: number;
  height: number;
  /** Velocidade própria em m/s. Negativa vem na direção do jogador. */
  speed: number;
  /** Escolhe a variação visual sem afetar a simulação. */
  variant: number;
  powerUp: PowerUpKind | null;
}

export interface PlayerState {
  lane: Lane;
  x: number; y: number; z: number;
  /** Posição no passo anterior, para interpolação. */
  prevX: number; prevY: number; prevZ: number;
  velocityY: number;
  speed: number;
  action: PlayerAction;
  /** Segundos desde o início da ação atual. */
  actionTime: number;
  grounded: boolean;
  /** Altura da superfície abaixo do jogador: chão, rampa ou teto. */
  surfaceY: number;
  skateTime: number;
  invulnerableTime: number;
}

export interface SimState {
  phase: SimPhase;
  time: number;
  distance: number;
  score: number;
  coins: number;
  multiplier: number;
  biome: BiomeId;
  player: PlayerState;
  /** 0 = policial colado no jogador, 1 = fora da tela. */
  chaseGap: number;
  /** Segundos restantes de cada poder. 0 = inativo. */
  powerUps: Record<PowerUpKind, number>;
  skates: number;
  entities: readonly Entity[];
}

export type GameEvent =
  | { type: 'start' }
  | { type: 'lane'; from: Lane; to: Lane }
  | { type: 'jump' }
  | { type: 'land'; surface: 'chao' | 'teto' }
  | { type: 'roll' }
  | { type: 'coin'; id: number; streak: number }
  | { type: 'powerup-start'; kind: PowerUpKind }
  | { type: 'powerup-end'; kind: PowerUpKind }
  | { type: 'skate-start' }
  | { type: 'skate-break' }
  | { type: 'stumble' }
  | { type: 'near-miss' }
  | { type: 'train-horn'; id: number }
  | { type: 'biome'; biome: BiomeId }
  | { type: 'caught' };

export interface RunOptions {
  seed: number;
  multiplier: number;
  skates: number;
  powerUpDuration: Record<PowerUpKind, number>;
}

export interface Simulation {
  readonly state: Readonly<SimState>;
  reset(options: RunOptions): void;
  start(): void;
  input(action: InputAction): void;
  /** Avança um passo fixo. A lista devolvida vale só até o próximo passo. */
  step(dt: number): readonly GameEvent[];
}

/** Render, interface e áudio implementam esta interface. */
export interface GameSystem {
  init(): Promise<void>;
  /** alpha: fração entre o passo anterior e o atual, de 0 a 1. */
  update(state: Readonly<SimState>, events: readonly GameEvent[], alpha: number, frameDt: number): void;
  setPaused(paused: boolean): void;
  dispose(): void;
}

export interface MissionProgress { templateId: string; target: number; progress: number }

export interface SaveData {
  version: 1;
  coins: number;
  bestScore: number;
  multiplier: number;
  skates: number;
  ownedSkins: string[];
  equippedSkin: string;
  ownedBoards: string[];
  equippedBoard: string;
  powerUpLevels: Record<PowerUpKind, number>;
  missions: MissionProgress[];
  settings: { music: number; effects: number; vibration: boolean };
}
