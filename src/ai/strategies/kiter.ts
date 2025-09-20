import { BaseStrategy } from './base';
import { GameState, ShipCommand, PlayerShip, EnemyShip } from '../../api/types';

export class KiterStrategy extends BaseStrategy {
  name = 'kiter';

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

    const distance = this.getDistance(ship.x, ship.y, nearestEnemy.x, nearestEnemy.y);
    const optimalDistance = ship.cannonRadius * 0.8; // Stay at 80% of cannon range

    // Try to shoot if in range
    if (this.canShoot(ship)) {
      const predictedPos = this.predictEnemyPosition(nearestEnemy, 1);
      if (this.isInCannonRange(ship, predictedPos.x, predictedPos.y)) {
        if (this.avoidFriendlyFire(ship, predictedPos.x, predictedPos.y, state.myShips)) {
          command.cannonShoot = { x: predictedPos.x, y: predictedPos.y };
          return command;
        }
      }
    }

    // Maintain optimal distance
    if (distance < optimalDistance) {
      // Too close, move away
      const escapeDirection = this.getEscapeDirection(ship, nearestEnemy);
      if (escapeDirection !== ship.direction && this.canRotate(ship)) {
        command.rotate = this.getRotationAngle(ship.direction, escapeDirection);
      } else if (ship.speed < ship.maxSpeed) {
        command.acceleration = 1;
      }
    } else if (distance > optimalDistance * 1.2) {
      // Too far, move closer
      const approachDirection = this.getDirectionToTarget(ship, nearestEnemy.x, nearestEnemy.y);
      if (approachDirection !== ship.direction && this.canRotate(ship)) {
        command.rotate = this.getRotationAngle(ship.direction, approachDirection);
      } else if (ship.speed < ship.maxSpeed) {
        command.acceleration = 1;
      }
    } else {
      // Perfect distance, maintain optimal speed
      if (ship.speed > 1) {
        command.acceleration = -1; // Brake to maintain optimal speed
      } else if (ship.speed < 1) {
        command.acceleration = 1; // Accelerate to optimal speed
      }
    }

    return command;
  }

  private getEscapeDirection(ship: PlayerShip, enemy: PlayerShip | EnemyShip): string {
    const dx = ship.x - enemy.x;
    const dy = ship.y - enemy.y;
    
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'east' : 'west';
    } else {
      return dy > 0 ? 'south' : 'north';
    }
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


  private getRandomMovement(ship: PlayerShip): ShipCommand {
    return {
      id: ship.id,
      acceleration: Math.random() > 0.5 ? 1 : 0,
      rotate: Math.random() > 0.5 ? (Math.random() > 0.5 ? 90 : -90) : 0
    };
  }
}
