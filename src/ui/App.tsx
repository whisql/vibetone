import React, { useState } from 'react';
import { TopBar } from './TopBar';
import { MapCanvas } from './MapCanvas';
import { SideBar } from './SideBar';
import { BottomLogs } from './BottomLogs';
import useGameStore from '../state/gameStore';

export const App: React.FC = () => {
  const {
    myShips,
    enemyShips,
    zone,
    map,
    performLongScan
  } = useGameStore();

  const [showGrid, setShowGrid] = useState(false);
  const [showRanges, setShowRanges] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isMapLoading, setIsMapLoading] = useState(false);

  // Game loop is handled in gameStore

  const handleLongScan = (x: number, y: number) => {
    performLongScan(x, y);
  };

  const handleZoomChange = (newZoom: number) => {
    setZoom(newZoom);
  };

  const handlePanChange = (newPanX: number, newPanY: number) => {
    setPanX(newPanX);
    setPanY(newPanY);
  };

  const resetView = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  };

  // Handle map loading state
  React.useEffect(() => {
    if (map) {
      setIsMapLoading(false);
    }
  }, [map]);

  // Fixed canvas size to prevent layout shifts
  const mapWidth = 800;
  const mapHeight = 600;

  return (
    <div className="app-container">
      <TopBar onMapLoadStart={() => setIsMapLoading(true)} />
      
        <div className="main-content">
          <SideBar />

          <div className="map-container">
            <div className={`map-wrapper ${isMapLoading ? 'loading' : ''}`}>
              <div style={{ position: 'relative' }}>
                <MapCanvas
                  width={mapWidth}
                  height={mapHeight}
                  showGrid={showGrid}
                  showRanges={showRanges}
                  onLongScan={handleLongScan}
                  zoom={zoom}
                  onZoomChange={handleZoomChange}
                  panX={panX}
                  panY={panY}
                  onPanChange={handlePanChange}
                />

                <div className="map-controls">
                  <button
                    onClick={() => setShowGrid(!showGrid)}
                    className={showGrid ? 'active' : 'inactive'}
                  >
                    Сетка
                  </button>

                  <button
                    onClick={() => setShowRanges(!showRanges)}
                    className={showRanges ? 'active' : 'inactive'}
                  >
                    Радиусы
                  </button>

                  <button
                    onClick={() => handleZoomChange(Math.min(5, zoom * 1.2))}
                    className="zoom"
                    title="Увеличить зум"
                  >
                    🔍+
                  </button>

                  <button
                    onClick={() => handleZoomChange(Math.max(0.1, zoom * 0.8))}
                    className="zoom"
                    title="Уменьшить зум"
                  >
                    🔍-
                  </button>

                  <button
                    onClick={() => handleZoomChange(0.5)}
                    className="zoom"
                    title="50% зум"
                  >
                    50%
                  </button>

                  <button
                    onClick={() => handleZoomChange(1)}
                    className="zoom"
                    title="100% зум"
                  >
                    100%
                  </button>

                  <button
                    onClick={() => handleZoomChange(2)}
                    className="zoom"
                    title="200% зум"
                  >
                    200%
                  </button>

                  <button
                    onClick={resetView}
                    className="reset"
                    title="Сбросить вид"
                  >
                    🎯
                  </button>
                </div>
                
                <div className="map-info">
                  <div>Кораблей: {myShips.length}</div>
                  <div>Врагов: {enemyShips.length}</div>
                  <div>Зум: {Math.round(zoom * 100)}%</div>
                  {zone && zone.radius > 0 && (
                    <div className="storm-warning">
                      Шторм: радиус {zone.radius}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <BottomLogs />
          </div>
        </div>
    </div>
  );
};
