import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Server, Activity, ShieldAlert } from 'lucide-react';

interface StatusPanelProps {
  activeNodes: number;
  isSimMode: boolean;
  isEmergencyStop: boolean;
  logs: string[];
  onActiveNodesChange: (nodes: number) => void;
  onEmergencyStop: (stop: boolean) => void;
}

export function StatusPanel({
  activeNodes,
  isSimMode,
  isEmergencyStop,
  logs,
  onActiveNodesChange,
  onEmergencyStop,
}: StatusPanelProps) {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Safety Protocol */}
      <div
        className={`bg-white rounded-2xl border ${
          isEmergencyStop ? 'border-red-500 shadow-red-100' : 'border-slate-200'
        } shadow-sm p-4 transition-all duration-300`}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className={`w-4 h-4 ${isEmergencyStop ? 'text-red-500' : 'text-slate-400'}`} />
            Safety Protocol
          </h2>
          <span
            className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${
              isEmergencyStop ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {isEmergencyStop ? 'ENGAGED' : 'SECURE'}
          </span>
        </div>
        <button
          onClick={() => onEmergencyStop(!isEmergencyStop)}
          className={`w-full py-3 rounded-xl font-bold text-sm uppercase tracking-widest transition-all ${
            isEmergencyStop
              ? 'bg-red-500 text-white hover:bg-red-600 shadow-md shadow-red-200'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {isEmergencyStop ? 'RESET SYSTEM' : 'EMERGENCY STOP'}
        </button>
      </div>

      {/* Swarm Config */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-4">
          <Server className="w-4 h-4 text-blue-500" />
          Swarm Config
        </h2>
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="text-xs font-medium text-slate-600 uppercase">Sync Mode</span>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100 uppercase">
              {isSimMode ? 'Simulated' : 'Real-time'}
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-medium text-slate-600 uppercase">Active Nodes</span>
              <span className="font-mono text-sm font-bold text-slate-900">{activeNodes} / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={activeNodes}
              onChange={(e) => onActiveNodesChange(parseInt(e.target.value))}
              className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </div>

      {/* System Logs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex-1 flex flex-col min-h-[200px]">
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-slate-400" />
          System Logs
        </h2>
        <div className="flex-1 bg-slate-900 rounded-xl p-3 overflow-y-auto font-mono text-xs text-emerald-400 border border-slate-800 shadow-inner">
          {logs.length === 0 ? (
            <span className="text-slate-600 italic">Waiting for events...</span>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="mb-1 opacity-90 hover:opacity-100 transition-opacity">
                <span className="text-slate-500 mr-2">[{new Date().toLocaleTimeString()}]</span>
                {log}
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>
      </div>
    </div>
  );
}
