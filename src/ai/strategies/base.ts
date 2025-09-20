import { GameState, PlayerShip, EnemyShip, ShipCommand, Direction } from '../../api/types';

export abstract class BaseStrategy {
  abstract name: string;
  abstract execute(state: GameState): ShipCommand[];

  protected canRotate(ship: PlayerShip): boolean {
    return ship.speed <= 2;
  }

  protected canShoot(ship: PlayerShip): boolean {
    return ship.cannonCooldownLeft === 0;
  }

  protected getDistance(x1: number, y1: number, x2: number, y2: number): number {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  }

  protected getDirectionVector(direction: string): { x: number; y: number } {
    switch (direction) {
      case Direction.NORTH: return { x: 0, y: -1 };
      case Direction.EAST: return { x: 1, y: 0 };
      case Direction.SOUTH: return { x: 0, y: 1 };
      case Direction.WEST: return { x: -1, y: 0 };
      default: return { x: 0, y: 0 };
    }
  }

  protected getShipFrontPosition(ship: PlayerShip): { x: number; y: number } {
    const dir = this.getDirectionVector(ship.direction);
    return {
      x: ship.x + dir.x * ship.size,
      y: ship.y + dir.y * ship.size
    };
  }

  protected getShipCells(ship: PlayerShip): { x: number; y: number }[] {
    const cells: { x: number; y: number }[] = [];
    const dir = this.getDirectionVector(ship.direction);
    
    for (let i = 0; i < ship.size; i++) {
      cells.push({
        x: ship.x + dir.x * i,
        y: ship.y + dir.y * i
      });
    }
    
    return cells;
  }

  protected predictEnemyPosition(enemy: EnemyShip, ticks: number): { x: number; y: number } {
    const dir = this.getDirectionVector(enemy.direction);
    return {
      x: enemy.x + dir.x * enemy.speed * ticks,
      y: enemy.y + dir.y * enemy.speed * ticks
    };
  }

  protected isInCannonRange(ship: PlayerShip, targetX: number, targetY: number): boolean {
    const front = this.getShipFrontPosition(ship);
    return this.getDistance(front.x, front.y, targetX, targetY) <= ship.cannonRadius;
  }

  protected isInScanRange(ship: PlayerShip, targetX: number, targetY: number): boolean {
    return this.getDistance(ship.x, ship.y, targetX, targetY) <= ship.scanRadius;
  }

  protected isInStormZone(x: number, y: number, zone: { x: number; y: number; radius: number }): boolean {
    return this.getDistance(x, y, zone.x, zone.y) <= zone.radius;
  }

  protected findNearestEnemy(ship: PlayerShip, enemies: EnemyShip[]): EnemyShip | null {
    if (enemies.length === 0) return null;
    
    let nearest = enemies[0];
    let minDistance = this.getDistance(ship.x, ship.y, nearest.x, nearest.y);
    
    for (const enemy of enemies) {
      const distance = this.getDistance(ship.x, ship.y, enemy.x, enemy.y);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = enemy;
      }
    }
    
    return nearest;
  }

  protected avoidFriendlyFire(ship: PlayerShip, targetX: number, targetY: number, myShips: PlayerShip[]): boolean {
    for (const myShip of myShips) {
      if (myShip.id === ship.id) continue;
      
      const cells = this.getShipCells(myShip);
      for (const cell of cells) {
        const distance = this.getDistance(targetX, targetY, cell.x, cell.y);
        if (distance <= 1.5) { // 3x3 area around target
          return false; // Would hit friendly ship
        }
      }
    }
    return true;
  }

  protected shouldMoveToZone(ship: PlayerShip, zone: { x: number; y: number; radius: number }): boolean {
    if (!zone || zone.radius <= 0) return false;
    
    const distanceToZone = this.getDistance(ship.x, ship.y, zone.x, zone.y);
    const safetyMargin = 50; // Stay 50 units away from zone edge
    
    return distanceToZone > (zone.radius + safetyMargin);
  }

  protected getDirectionToZone(ship: PlayerShip, zone: { x: number; y: number; radius: number }): string {
    const dx = zone.x - ship.x;
    const dy = zone.y - ship.y;
    
    // Determine primary direction based on larger component
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? Direction.EAST : Direction.WEST;
    } else {
      return dy > 0 ? Direction.SOUTH : Direction.NORTH;
    }
  }

  protected getRotationAngle(currentDirection: string, targetDirection: string): number {
    const directions = ['north', 'east', 'south', 'west'];
    const currentIndex = directions.indexOf(currentDirection);
    const targetIndex = directions.indexOf(targetDirection);
    
    if (currentIndex === -1 || targetIndex === -1) return 0;
    
    let diff = targetIndex - currentIndex;
    if (diff > 2) diff -= 4;
    if (diff < -2) diff += 4;
    
    // Convert to game rotation values: 90, -90, 0
    if (diff === 1) return 90;
    if (diff === -1) return -90;
    if (diff === 2 || diff === -2) return 90; // 180 degree turn as 90 + 90
    return 0;
  }

  protected createZoneMovementCommand(ship: PlayerShip, zone: { x: number; y: number; radius: number }): ShipCommand {
    const targetDirection = this.getDirectionToZone(ship, zone);
    const rotationAngle = this.getRotationAngle(ship.direction, targetDirection);
    
    // Smart acceleration: accelerate if speed < 2, brake if speed > 3
    let acceleration = 0;
    if (ship.speed < 2) {
      acceleration = 1; // Accelerate
    } else if (ship.speed > 3) {
      acceleration = -1; // Brake
    }
    
    return {
      id: ship.id,
      rotate: rotationAngle,
      acceleration: acceleration,
      cannonShoot: undefined
    };
  }
}
