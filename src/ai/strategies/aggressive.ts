import { BaseStrategy } from './base';
import { GameState, ShipCommand, PlayerShip } from '../../api/types';

export class AggressiveStrategy extends BaseStrategy {
  name = 'aggressive';

  execute(state: GameState): ShipCommand[] {
    const commands: ShipCommand[] = [];
    
    for (const ship of state.myShips) {
      const command = this.getShipCommand(ship, state);
      if (command) {
        commands.push(command);
      }
    }
    
    return commands;
  }

  private getShipCommand(ship: PlayerShip, state: GameState): ShipCommand | null {
    // Check if ship should move to zone first
    if (state.zone && this.shouldMoveToZone(ship, state.zone)) {
      return this.createZoneMovementCommand(ship, state.zone);
    }

    const nearestEnemy = this.findNearestEnemy(ship, state.enemyShips);
    if (!nearestEnemy) {
      return this.getRandomMovement(ship);
    }

    const command: ShipCommand = {
      id: ship.id,
      acceleration: 0,
      rotate: 0
    };

    // Try to shoot if possible
    if (this.canShoot(ship)) {
      const predictedPos = this.predictEnemyPosition(nearestEnemy, 1);
      if (this.isInCannonRange(ship, predictedPos.x, predictedPos.y)) {
        if (this.avoidFriendlyFire(ship, predictedPos.x, predictedPos.y, state.myShips)) {
          command.cannonShoot = { x: predictedPos.x, y: predictedPos.y };
          return command;
        }
      }
    }

    // Move towards enemy
    const distance = this.getDistance(ship.x, ship.y, nearestEnemy.x, nearestEnemy.y);
    
    if (distance > ship.cannonRadius) {
      // Need to get closer
      const direction = this.getDirectionToTarget(ship, nearestEnemy.x, nearestEnemy.y);
      if (direction !== ship.direction && this.canRotate(ship)) {
        command.rotate = this.getRotationAngle(ship.direction, direction);
      } else if (ship.speed < ship.maxSpeed) {
        command.acceleration = 1;
      }
    } else if (distance < ship.cannonRadius * 0.8) {
      // Too close, need to back off
      const direction = this.getDirectionToTarget(ship, nearestEnemy.x, nearestEnemy.y);
      const oppositeDirection = this.getOppositeDirection(direction);
      if (oppositeDirection !== ship.direction && this.canRotate(ship)) {
        command.rotate = this.getRotationAngle(ship.direction, oppositeDirection);
      } else if (ship.speed > 0) {
        command.acceleration = -1; // Brake
      }
    } else {
      // Perfect distance, maintain speed
      if (ship.speed > 1) {
        command.acceleration = -1; // Slight brake to maintain optimal speed
      }
    }

    return command;
  }

  private getDirectionToTarget(ship: PlayerShip, targetX: number, targetY: number): string {
    const dx = targetX - ship.x;
    const dy = targetY - ship.y;
    
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'east' : 'west';
    } else {
      return dy > 0 ? 'south' : 'north';
    }
  }

  private getOppositeDirection(direction: string): string {
    switch (direction) {
      case 'north': return 'south';
      case 'south': return 'north';
      case 'east': return 'west';
      case 'west': return 'east';
      default: return direction;
    }
  }


  private getRandomMovement(ship: PlayerShip): ShipCommand {
    return {
      id: ship.id,
      acceleration: Math.random() > 0.5 ? 1 : 0,
      rotate: Math.random() > 0.5 ? (Math.random() > 0.5 ? 90 : -90) : 0
    };
  }
}
