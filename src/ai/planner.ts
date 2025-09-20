import { GameState, ShipCommand } from '../api/types';
import { AggressiveStrategy } from './strategies/aggressive';
import { ScoutStrategy } from './strategies/scout';
import { KiterStrategy } from './strategies/kiter';
import { PackStrategy } from './strategies/pack';

export class StrategyPlanner {
  private strategies = {
    aggressive: new AggressiveStrategy(),
    scout: new ScoutStrategy(),
    kiter: new KiterStrategy(),
    pack: new PackStrategy()
  };

  executeStrategy(strategyName: string, state: GameState): ShipCommand[] {
    const strategy = this.strategies[strategyName as keyof typeof this.strategies];
    if (!strategy) {
      console.warn(`Unknown strategy: ${strategyName}`);
      return [];
    }

    try {
      return strategy.execute(state);
    } catch (error) {
      console.error(`Error executing strategy ${strategyName}:`, error);
      return [];
    }
  }

  getAvailableStrategies(): string[] {
    return Object.keys(this.strategies);
  }
}

export const strategyPlanner = new StrategyPlanner();
