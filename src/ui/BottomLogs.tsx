import React, { useRef, useEffect } from 'react';
import useGameStore from '../state/gameStore';

export const BottomLogs: React.FC = () => {
  const { logs, clearLogs } = useGameStore();
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bottom-logs">
      <div className="logs-header">
        <h4>Логи событий</h4>
        <button onClick={clearLogs}>
          Очистить
        </button>
      </div>
      
      <div>
        {logs.length === 0 ? (
          <div className="no-logs">Нет событий</div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="log-entry">
              {log}
            </div>
          ))
        )}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
};
