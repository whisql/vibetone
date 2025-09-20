import React from 'react';
import useGameStore from '../state/gameStore';

export const SideBar: React.FC = () => {
  const { myShips, zone, tick } = useGameStore();

  const isInStormZone = (x: number, y: number) => {
    if (!zone || zone.radius === 0) return false;
    const distance = Math.sqrt((x - zone.x) ** 2 + (y - zone.y) ** 2);
    return distance > zone.radius;
  };

  const getDirectionEmoji = (direction: string) => {
    switch (direction) {
      case 'north': return '⬆️';
      case 'east': return '➡️';
      case 'south': return '⬇️';
      case 'west': return '⬅️';
      default: return '❓';
    }
  };

  return (
    <div className="sidebar">
      <h3>Наши корабли</h3>
      
      {myShips.length === 0 ? (
        <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Нет кораблей</p>
      ) : (
        <div>
          {myShips.map((ship) => (
            <div
              key={ship.id}
              className={`ship-card ${
                isInStormZone(ship.x, ship.y) && tick >= 100 ? 'warning' : ''
              }`}
            >
              <div className="ship-header">
                <span className="ship-id">
                  {ship.id.slice(-4)}
                </span>
                <span style={{ fontSize: '1.125rem' }}>
                  {getDirectionEmoji(ship.direction)}
                </span>
              </div>
              
              <div>
                <div className="ship-info">
                  <span className="label">HP:</span>
                  <span className="value">{ship.hp}</span>
                </div>
                
                <div className="ship-info">
                  <span className="label">Скорость:</span>
                  <span className="value">{ship.speed}</span>
                </div>
                
                <div className="ship-info">
                  <span className="label">Позиция:</span>
                  <span className="value">
                    ({ship.x}, {ship.y})
                  </span>
                </div>
                
                <div className="ship-info">
                  <span className="label">Размер:</span>
                  <span className="value">{ship.size}</span>
                </div>
                
                <div className="ship-info">
                  <span className="label">Пушка CD:</span>
                  <span className="value">{ship.cannonCooldownLeft}</span>
                </div>
                
                <div className="ship-info">
                  <span className="label">Радиус пушки:</span>
                  <span className="value">{ship.cannonRadius}</span>
                </div>
                
                <div className="ship-info">
                  <span className="label">Радиус скана:</span>
                  <span className="value">{ship.scanRadius}</span>
                </div>
                
                {isInStormZone(ship.x, ship.y) && tick >= 100 && (
                  <div className="warning-text">
                    ⚠️ ВНЕ ЗОНЫ ШТОРМА
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {zone && zone.radius > 0 && (
        <div className="storm-zone">
          <h4>Зона шторма</h4>
          <div>
            <div className="ship-info">
              <span className="label">Центр:</span>
              <span className="value">({zone.x}, {zone.y})</span>
            </div>
            <div className="ship-info">
              <span className="label">Радиус:</span>
              <span className="value">{zone.radius}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
