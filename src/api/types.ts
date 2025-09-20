// Types generated from openapi.yml

export interface Error {
  message: string;
}

export interface CannonShoot {
  x: number;
  y: number;
}

export interface EnemyShip {
  direction: string;
  hp: number;
  id: string;
  playerName: string;
  size: number;
  speed: number;
  x: number;
  y: number;
}

export interface Island {
  map: number[][];
  start: number[];
}

export interface LongScan {
  x: number;
  y: number;
}

export interface LongScanResponse {
  errors: Error[];
  success: boolean;
  tick: number;
}

export interface PlayerMap {
  errors: Error[];
  map: number[];
  obstacles: Island[];
  success: boolean;
}

export interface PlayerRegistration {
  lobbyEndsIn: number;
  name: string;
  nextTurn: number;
  realm: string;
}

export interface PlayerShip {
  acceleration: number;
  cannonCooldown: number;
  cannonCooldownLeft: number;
  cannonRadius: number;
  direction: string;
  hitCount: number;
  hp: number;
  id: string;
  lastShoot: CannonShoot;
  maxAcceleration: number;
  maxSpeed: number;
  minSpeed: number;
  scanRadius: number;
  size: number;
  speed: number;
  traveledPath: number;
  x: number;
  y: number;
}

export interface ScanResponse {
  enemyShips: EnemyShip[];
  errors: Error[];
  myShips: PlayerShip[];
  success: boolean;
  tick: number;
  zone: Zone;
}

export interface ShipCommand {
  acceleration: number;
  cannonShoot?: CannonShoot;
  id: string;
  rotate: number;
}

export interface ShipCommandResponse {
  errors: Error[];
  success: boolean;
  tick: number;
}

export interface ShipsCommands {
  ships: ShipCommand[];
}

export interface Zone {
  radius: number;
  x: number;
  y: number;
}

// Game state types
export interface GameState {
  tick: number;
  myShips: PlayerShip[];
  enemyShips: EnemyShip[];
  zone: Zone;
  map: PlayerMap | null;
  logs: string[];
  autopilotEnabled: boolean;
  selectedStrategy: string;
  apiBase: string;
  authToken: string;
  longScanCooldown: number;
  longScanCooldownLeft: number;
}

// Strategy types
export interface Strategy {
  name: string;
  execute: (state: GameState) => ShipCommand[];
}

// Direction enum
export enum Direction {
  NORTH = 'north',
  EAST = 'east',
  SOUTH = 'south',
  WEST = 'west'
}

// Command types
export interface Command {
  shipId: string;
  acceleration: number;
  rotate: number;
  cannonShoot?: { x: number; y: number };
}
