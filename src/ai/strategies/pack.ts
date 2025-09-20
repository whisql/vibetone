import { BaseStrategy } from './base';
import { GameState, ShipCommand, PlayerShip } from '../../api/types';

export class PackStrategy extends BaseStrategy {
  name = 'pack';
  private leaderId: string | null = null;

  execute(state: GameState): ShipCommand[] {
    const commands: ShipCommand[] = [];
    
    // Select leader if not set
    if (!this.leaderId && state.myShips.length > 0) {
      this.leaderId = state.myShips[0].id;
    }
    
    const leader = state.myShips.find(ship => ship.id === this.leaderId);
    if (!leader) {
      return commands;
    }

    // Leader uses aggressive strategy
    const leaderCommand = this.getLeaderCommand(leader, state);
    if (leaderCommand) {
      commands.push(leaderCommand);
    }

    // Followers follow the leader
    for (const ship of state.myShips) {
      if (ship.id === this.leaderId) continue;
      
      const command = this.getFollowerCommand(ship, leader, state);
      if (command) {
        commands.push(command);
      }
    }
    
    return commands;
  }

  private getLeaderCommand(leader: PlayerShip, state: GameState): ShipCommand | null {
    // Check if leader should move to zone first
    if (state.zone && this.shouldMoveToZone(leader, state.zone)) {
      return this.createZoneMovementCommand(leader, state.zone);
    }

    const nearestEnemy = this.findNearestEnemy(leader, state.enemyShips);
    if (!nearestEnemy) {
      return this.getRandomMovement(leader);
    }

    const command: ShipCommand = {
      id: leader.id,
      acceleration: 0,
      rotate: 0
    };

    // Try to shoot if possible
    if (this.canShoot(leader)) {
      const predictedPos = this.predictEnemyPosition(nearestEnemy, 1);
      if (this.isInCannonRange(leader, predictedPos.x, predictedPos.y)) {
        if (this.avoidFriendlyFire(leader, predictedPos.x, predictedPos.y, state.myShips)) {
          command.cannonShoot = { x: predictedPos.x, y: predictedPos.y };
          return command;
        }
      }
    }

    // Move towards enemy
    const distance = this.getDistance(leader.x, leader.y, nearestEnemy.x, nearestEnemy.y);
    
    if (distance > leader.cannonRadius) {
      const direction = this.getDirectionToTarget(leader, nearestEnemy.x, nearestEnemy.y);
      if (direction !== leader.direction && this.canRotate(leader)) {
        command.rotate = this.getRotationAngle(leader.direction, direction);
      } else if (leader.speed < leader.maxSpeed) {
        command.acceleration = 1;
      }
    } else {
      // Perfect distance, maintain optimal speed
      if (leader.speed > 1) {
        command.acceleration = -1; // Brake to maintain optimal speed
      }
    }

    return command;
  }

  private getFollowerCommand(follower: PlayerShip, leader: PlayerShip, state: GameState): ShipCommand | null {
    const command: ShipCommand = {
      id: follower.id,
      acceleration: 0,
      rotate: 0
    };

    const distanceToLeader = this.getDistance(follower.x, follower.y, leader.x, leader.y);
    const targetDistance = 15; // Maintain 15 cells distance from leader

    // Try to shoot if enemy is in range
    if (this.canShoot(follower)) {
      const nearestEnemy = this.findNearestEnemy(follower, state.enemyShips);
      if (nearestEnemy) {
        const predictedPos = this.predictEnemyPosition(nearestEnemy, 1);
        if (this.isInCannonRange(follower, predictedPos.x, predictedPos.y)) {
          if (this.avoidFriendlyFire(follower, predictedPos.x, predictedPos.y, state.myShips)) {
            command.cannonShoot = { x: predictedPos.x, y: predictedPos.y };
            return command;
          }
        }
      }
    }

    // Maintain formation with leader
    if (distanceToLeader > targetDistance * 1.2) {
      // Too far from leader, move closer
      const direction = this.getDirectionToTarget(follower, leader.x, leader.y);
      if (direction !== follower.direction && this.canRotate(follower)) {
        command.rotate = this.getRotationAngle(follower.direction, direction);
      } else if (follower.speed < follower.maxSpeed) {
        command.acceleration = 1;
      }
    } else if (distanceToLeader < targetDistance * 0.8) {
      // Too close to leader, move away
      const escapeDirection = this.getEscapeDirection(follower, leader);
      if (escapeDirection !== follower.direction && this.canRotate(follower)) {
        command.rotate = this.getRotationAngle(follower.direction, escapeDirection);
      } else if (follower.speed > 0) {
        command.acceleration = -1; // Brake to avoid collision
      }
    } else {
      // Good distance, maintain optimal speed
      if (follower.speed > 1) {
        command.acceleration = -1; // Brake to maintain formation
      } else if (follower.speed < 1) {
        command.acceleration = 1; // Accelerate to keep up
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

  private getEscapeDirection(ship: PlayerShip, target: PlayerShip): string {
    const dx = ship.x - target.x;
    const dy = ship.y - target.y;
    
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
