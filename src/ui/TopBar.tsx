import React, { useState, useEffect } from 'react';
import useGameStore from '../state/gameStore';

interface TopBarProps {
  onMapLoadStart?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onMapLoadStart }) => {
  const {
    apiBase,
    authToken,
    autopilotEnabled,
    selectedStrategy,
    tick,
    longScanCooldownLeft,
    setApiBase,
    setAuthToken,
    setAutopilotEnabled,
    setSelectedStrategy,
    startGameLoop,
    stopGameLoop,
    fetchMap
  } = useGameStore();

  const [localApiBase, setLocalApiBase] = useState(apiBase);
  const [localAuthToken, setLocalAuthToken] = useState(authToken);

  const strategies = ['aggressive', 'scout', 'kiter', 'pack'];

  useEffect(() => {
    // Load settings from localStorage
    const savedApiBase = localStorage.getItem('apiBase');
    const savedAuthToken = localStorage.getItem('authToken');
    
    if (savedApiBase) {
      setLocalApiBase(savedApiBase);
      setApiBase(savedApiBase);
    }
    if (savedAuthToken) {
      setLocalAuthToken(savedAuthToken);
      setAuthToken(savedAuthToken);
    }
  }, [setApiBase, setAuthToken]);

  const handleApiBaseChange = (value: string) => {
    setLocalApiBase(value);
    setApiBase(value);
    localStorage.setItem('apiBase', value);
  };

  const handleAuthTokenChange = (value: string) => {
    setLocalAuthToken(value);
    setAuthToken(value);
    localStorage.setItem('authToken', value);
  };

  const handleAutopilotToggle = (enabled: boolean) => {
    setAutopilotEnabled(enabled);
    if (enabled) {
      startGameLoop();
    } else {
      stopGameLoop();
    }
  };

  const handleStrategyChange = (strategy: string) => {
    setSelectedStrategy(strategy);
  };

  const handleLoadMap = () => {
    onMapLoadStart?.();
    fetchMap();
  };

  return (
    <div className="top-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label style={{ fontSize: '0.875rem', fontWeight: '500' }}>API Base:</label>
        <input
          type="text"
          value={localApiBase}
          onChange={(e) => handleApiBaseChange(e.target.value)}
          placeholder="https://games-test.datsteam.dev/api"
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label style={{ fontSize: '0.875rem', fontWeight: '500' }}>Auth Token:</label>
        <input
          type="password"
          value={localAuthToken}
          onChange={(e) => handleAuthTokenChange(e.target.value)}
          placeholder="Your auth token"
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label style={{ fontSize: '0.875rem', fontWeight: '500' }}>Автопилот:</label>
        <button
          onClick={() => handleAutopilotToggle(!autopilotEnabled)}
          className={autopilotEnabled ? 'success' : 'danger'}
        >
          {autopilotEnabled ? 'ВКЛ' : 'ВЫКЛ'}
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label style={{ fontSize: '0.875rem', fontWeight: '500' }}>Стратегия:</label>
        <select
          value={selectedStrategy}
          onChange={(e) => handleStrategyChange(e.target.value)}
        >
          {strategies.map(strategy => (
            <option key={strategy} value={strategy}>
              {strategy.charAt(0).toUpperCase() + strategy.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.875rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ color: '#9ca3af' }}>Tick:</span>
          <span style={{ fontFamily: 'monospace' }}>{tick}</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ color: '#9ca3af' }}>LongScan CD:</span>
          <span style={{ fontFamily: 'monospace' }}>{longScanCooldownLeft}</span>
        </div>
      </div>

      <button
        onClick={handleLoadMap}
        className="primary"
      >
        Загрузить карту
      </button>
    </div>
  );
};
