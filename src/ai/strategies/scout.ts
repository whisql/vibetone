import { BaseStrategy } from './base';
import { GameState, ShipCommand, PlayerShip, EnemyShip } from '../../api/types';

export class ScoutStrategy extends BaseStrategy {
  name = 'scout';
  private waypoints: { x: number; y: number }[] = [];
  private currentWaypointIndex = 0;

  execute(state: GameState): ShipCommand[] {
    const commands: ShipCommand[] = [];
    
    // Initialize waypoints if not set
    if (this.waypoints.length === 0 && state.map) {
      this.initializeWaypoints(state.map);
    }
    
    for (const ship of state.myShips) {
      const command = this.getShipCommand(ship, state);
      if (command) {
        commands.push(command);
      }
    }
    
    return commands;
  }

  private initializeWaypoints(map: any) {
    // Create waypoints around the map perimeter for scouting
    const mapWidth = map.map[0] || 100;
    const mapHeight = map.map[1] || 100;
    
    this.waypoints = [
      { x: 20, y: 20 },
      { x: mapWidth - 20, y: 20 },
      { x: mapWidth - 20, y: mapHeight - 20 },
      { x: 20, y: mapHeight - 20 },
      { x: mapWidth / 2, y: mapHeight / 2 }
    ];
  }

  private getShipCommand(ship: PlayerShip, state: GameState): ShipCommand | null {
    // Check if ship should move to zone first
    if (state.zone && this.shouldMoveToZone(ship, state.zone)) {
      return this.createZoneMovementCommand(ship, state.zone);
    }

    if (this.waypoints.length === 0) {
      return this.getRandomMovement(ship);
    }

    const currentWaypoint = this.waypoints[this.currentWaypointIndex];
    const distanceToWaypoint = this.getDistance(ship.x, ship.y, currentWaypoint.x, currentWaypoint.y);
    
    // Check if we reached the waypoint
    if (distanceToWaypoint < 10) {
      this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
    }

    const command: ShipCommand = {
      id: ship.id,
      acceleration: 0,
      rotate: 0
    };

    // Avoid enemies if too close
    const nearestEnemy = this.findNearestEnemy(ship, state.enemyShips);
    if (nearestEnemy) {
      const enemyDistance = this.getDistance(ship.x, ship.y, nearestEnemy.x, nearestEnemy.y);
      if (enemyDistance < ship.scanRadius * 0.8) {
        // Try to escape
        const escapeDirection = this.getEscapeDirection(ship, nearestEnemy);
        if (escapeDirection !== ship.direction && this.canRotate(ship)) {
          command.rotate = this.getRotationAngle(ship.direction, escapeDirection);
        } else if (ship.speed < ship.maxSpeed) {
          command.acceleration = 1;
        }
        return command;
      }
    }

    // Move towards current waypoint
    const direction = this.getDirectionToTarget(ship, currentWaypoint.x, currentWaypoint.y);
    if (direction !== ship.direction && this.canRotate(ship)) {
      command.rotate = this.getRotationAngle(ship.direction, direction);
    } else if (ship.speed < ship.maxSpeed) {
      command.acceleration = 1;
    }

    // Shoot if enemy is in range and safe
    if (this.canShoot(ship) && nearestEnemy) {
      const predictedPos = this.predictEnemyPosition(nearestEnemy, 1);
      if (this.isInCannonRange(ship, predictedPos.x, predictedPos.y)) {
        if (this.avoidFriendlyFire(ship, predictedPos.x, predictedPos.y, state.myShips)) {
          command.cannonShoot = { x: predictedPos.x, y: predictedPos.y };
        }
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
