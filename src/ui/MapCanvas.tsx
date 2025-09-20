import React, { useRef, useEffect, useCallback, useState } from 'react';
import { PlayerShip, EnemyShip, Island } from '../api/types';
import useGameStore from '../state/gameStore';

interface MapCanvasProps {
  width: number;
  height: number;
  showGrid?: boolean;
  showRanges?: boolean;
  onLongScan?: (x: number, y: number) => void;
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
  panX?: number;
  panY?: number;
  onPanChange?: (panX: number, panY: number) => void;
}

export const MapCanvas: React.FC<MapCanvasProps> = ({
  width,
  height,
  showGrid = false,
  showRanges = false,
  onLongScan,
  zoom = 1,
  onZoomChange,
  panX = 0,
  panY = 0,
  onPanChange
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { myShips, enemyShips, zone, map } = useGameStore();
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#0f172a'; // Darker blue for water
    ctx.fillRect(0, 0, width, height);

    // Apply zoom and pan transformations
    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);

    // Draw grid if enabled
    if (showGrid) {
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.6;
      for (let x = 0; x < width; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Draw islands
    if (map?.obstacles) {
      ctx.fillStyle = '#a855f7'; // Brighter purple for islands
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 0.5;
      map.obstacles.forEach((island: Island) => {
        const [startX, startY] = island.start;
        island.map.forEach((row, rowIndex) => {
          row.forEach((cell, colIndex) => {
            if (cell === 1) {
              const x = startX + colIndex;
              const y = startY + rowIndex;
              ctx.fillRect(x, y, 1, 1);
              ctx.strokeRect(x, y, 1, 1);
            }
          });
        });
      });
    }

    // Draw storm zone
    if (zone && zone.radius > 0) {
      ctx.strokeStyle = '#f87171';
      ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, zone.radius, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw enemy ships
    enemyShips.forEach((ship: EnemyShip) => {
      drawShip(ctx, ship.x, ship.y, ship.direction, ship.size, '#dc2626', ship.id);
    });

    // Draw my ships
    myShips.forEach((ship: PlayerShip) => {
      drawShip(ctx, ship.x, ship.y, ship.direction, ship.size, '#059669', ship.id);
      
      // Draw ranges if enabled
      if (showRanges) {
        // Scan range
        ctx.strokeStyle = '#60a5fa';
        ctx.fillStyle = 'rgba(96, 165, 250, 0.1)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ship.x, ship.y, ship.scanRadius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        
        // Cannon range
        const front = getShipFrontPosition(ship);
        ctx.strokeStyle = '#fbbf24';
        ctx.fillStyle = 'rgba(251, 191, 36, 0.1)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(front.x, front.y, ship.cannonRadius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
    });

    // Restore context
    ctx.restore();
  }, [myShips, enemyShips, zone, map, showGrid, showRanges, width, height, zoom, panX, panY]);

  const drawShip = (ctx: CanvasRenderingContext2D, x: number, y: number, direction: string, size: number, color: string, id: string) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 2;

    const dir = getDirectionVector(direction);
    const cells = [];
    
    for (let i = 0; i < size; i++) {
      cells.push({
        x: x + dir.x * i,
        y: y + dir.y * i
      });
    }

    // Draw ship body
    cells.forEach(cell => {
      ctx.fillRect(cell.x, cell.y, 1, 1);
      ctx.strokeRect(cell.x, cell.y, 1, 1);
    });

    // Draw ship ID
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.font = 'bold 8px Arial';
    ctx.strokeText(id.slice(-2), x, y - 2);
    ctx.fillText(id.slice(-2), x, y - 2);
  };

  const getDirectionVector = (direction: string) => {
    switch (direction) {
      case 'north': return { x: 0, y: -1 };
      case 'east': return { x: 1, y: 0 };
      case 'south': return { x: 0, y: 1 };
      case 'west': return { x: -1, y: 0 };
      default: return { x: 0, y: 0 };
    }
  };

  const getShipFrontPosition = (ship: PlayerShip) => {
    const dir = getDirectionVector(ship.direction);
    return {
      x: ship.x + dir.x * ship.size,
      y: ship.y + dir.y * ship.size
    };
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onLongScan) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const canvasX = (event.clientX - rect.left) * (width / rect.width);
    const canvasY = (event.clientY - rect.top) * (height / rect.height);
    
    // Convert screen coordinates to world coordinates
    const worldX = (canvasX - panX) / zoom;
    const worldY = (canvasY - panY) / zoom;
    
    onLongScan(Math.floor(worldX), Math.floor(worldY));
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (event.button === 0) { // Left mouse button
      setIsDragging(true);
      setLastMousePos({ x: event.clientX, y: event.clientY });
    }
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging && onPanChange) {
      const deltaX = event.clientX - lastMousePos.x;
      const deltaY = event.clientY - lastMousePos.y;
      
      onPanChange(panX + deltaX, panY + deltaY);
      setLastMousePos({ x: event.clientX, y: event.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (event: React.WheelEvent<HTMLCanvasElement>) => {
    if (!onZoomChange) return;
    
    event.preventDefault();
    const delta = event.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.1, Math.min(5, zoom * delta));
    onZoomChange(newZoom);
  };

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onClick={handleCanvasClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      className="map-canvas"
      style={{ 
        cursor: isDragging ? 'grabbing' : (onLongScan ? 'crosshair' : 'grab')
      }}
    />
  );
};
