import { create } from 'zustand';
import { GameState, ShipCommand } from '../api/types';
import { apiClient } from '../api/client';

interface GameStore extends GameState {
  gameLoopInterval: number | null;
  
  // Actions
  setAuthToken: (token: string) => void;
  setApiBase: (base: string) => void;
  setAutopilotEnabled: (enabled: boolean) => void;
  setSelectedStrategy: (strategy: string) => void;
  updateGameState: (data: Partial<GameState>) => void;
  addLog: (message: string) => void;
  clearLogs: () => void;
  setLongScanCooldown: (cooldown: number) => void;
  decrementLongScanCooldown: () => void;
  
  // API calls
  fetchMap: () => Promise<void>;
  fetchScan: () => Promise<void>;
  fetchLogs: () => Promise<void>;
  sendCommands: (commands: ShipCommand[]) => Promise<void>;
  performLongScan: (x: number, y: number) => Promise<void>;
  
  // Game loop
  startGameLoop: () => void;
  stopGameLoop: () => void;
}

const useGameStore = create<GameStore>((set, get) => ({
  // Initial state
  tick: 0,
  myShips: [],
  enemyShips: [],
  zone: { x: 0, y: 0, radius: 0 },
  map: null,
  logs: [],
  autopilotEnabled: false,
  selectedStrategy: 'aggressive',
  apiBase: 'https://games-test.datsteam.dev/api',
  authToken: '',
  longScanCooldown: 15,
  longScanCooldownLeft: 0,
  gameLoopInterval: null,

  // Actions
  setAuthToken: (token: string) => {
    set({ authToken: token });
    apiClient.setAuthToken(token);
  },

  setApiBase: (base: string) => {
    set({ apiBase: base });
    apiClient.setBaseURL(base);
  },

  setAutopilotEnabled: (enabled: boolean) => {
    set({ autopilotEnabled: enabled });
  },

  setSelectedStrategy: (strategy: string) => {
    set({ selectedStrategy: strategy });
  },

  updateGameState: (data: Partial<GameState>) => {
    set((state) => ({ ...state, ...data }));
  },

  addLog: (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    set((state) => ({
      logs: [...state.logs.slice(-99), `[${timestamp}] ${message}`]
    }));
  },

  clearLogs: () => {
    set({ logs: [] });
  },

  setLongScanCooldown: (cooldown: number) => {
    set({ longScanCooldownLeft: cooldown });
  },

  decrementLongScanCooldown: () => {
    set((state) => ({
      longScanCooldownLeft: Math.max(0, state.longScanCooldownLeft - 1)
    }));
  },

  // API calls
  fetchMap: async () => {
    try {
      const mapData = await apiClient.getMap();
      set({ map: mapData });
      get().addLog('Карта загружена');
    } catch (error) {
      get().addLog(`Ошибка загрузки карты: ${error}`);
    }
  },

  fetchScan: async () => {
    try {
      const scanData = await apiClient.getScan();
      set({
        tick: scanData.tick,
        myShips: scanData.myShips,
        enemyShips: scanData.enemyShips,
        zone: scanData.zone
      });
      get().decrementLongScanCooldown();
    } catch (error) {
      get().addLog(`Ошибка сканирования: ${error}`);
    }
  },

  fetchLogs: async () => {
    try {
      const logs = await apiClient.getLogs();
      set((state) => ({
        logs: [...state.logs, ...logs]
      }));
    } catch (error) {
      get().addLog(`Ошибка загрузки логов: ${error}`);
    }
  },

  sendCommands: async (commands: ShipCommand[]) => {
    try {
      const response = await apiClient.sendShipCommands({ ships: commands });
      if (response.success) {
        get().addLog(`Отправлено команд: ${commands.length}`);
      } else {
        get().addLog(`Ошибка выполнения команд: ${response.errors.map(e => e.message).join(', ')}`);
      }
    } catch (error) {
      get().addLog(`Ошибка отправки команд: ${error}`);
    }
  },

  performLongScan: async (x: number, y: number) => {
    const state = get();
    if (state.longScanCooldownLeft > 0) {
      get().addLog(`Долгий скан на перезарядке: ${state.longScanCooldownLeft} ходов`);
      return;
    }

    try {
      const response = await apiClient.longScan({ x, y });
      if (response.success) {
        get().setLongScanCooldown(state.longScanCooldown);
        get().addLog(`Долгий скан выполнен в точке (${x}, ${y})`);
      } else {
        get().addLog(`Ошибка долгого скана: ${response.errors.map(e => e.message).join(', ')}`);
      }
    } catch (error) {
      get().addLog(`Ошибка долгого скана: ${error}`);
    }
  },

  // Game loop
  startGameLoop: () => {
    const interval = setInterval(async () => {
      const state = get();
      if (!state.autopilotEnabled) return;

      try {
        await state.fetchScan();
        
        // Execute strategy and send commands
        const { strategyPlanner } = await import('../ai/planner');
        const commands = strategyPlanner.executeStrategy(state.selectedStrategy, state);
        
        if (commands.length > 0) {
          await state.sendCommands(commands);
        }
        
      } catch (error) {
        get().addLog(`Ошибка игрового цикла: ${error}`);
      }
    }, 2000);

    // Store interval ID for cleanup
    set({ gameLoopInterval: interval });
  },

  stopGameLoop: () => {
    const state = get();
    if (state.gameLoopInterval) {
      clearInterval(state.gameLoopInterval);
      set({ gameLoopInterval: null });
    }
  }
}));

export default useGameStore;
