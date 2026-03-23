import React, { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Cpu, Power, Settings2, Activity } from 'lucide-react';
import { Scene } from './components/Scene';
import { Telemetry } from './components/Telemetry';
import { ControlPanel } from './components/ControlPanel';
import { StatusPanel } from './components/StatusPanel';
import { SystemState, JointData } from './types';

export default function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [state, setState] = useState<SystemState>({
    joints: { base: 90, shoulder: 90, elbow: 90, wristPitch: 90, wristRoll: 90, gripper: 0 },
    isSimMode: false,
    isManualOverride: false,
    activeNodes: 1,
    isEmergencyStop: false,
  });
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    // Connect to the same host that serves the app
    const newSocket = io(window.location.origin);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      setLogs((prev) => [...prev, 'Connected to KARAVIDNYA OS Server']);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      setLogs((prev) => [...prev, 'Disconnected from Server']);
    });

    newSocket.on('state', (newState: SystemState) => {
      setState(newState);
    });

    newSocket.on('log', (message: string) => {
      setLogs((prev) => {
        const newLogs = [...prev, message];
        if (newLogs.length > 50) newLogs.shift();
        return newLogs;
      });
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleJointChange = (newJoints: Partial<JointData>) => {
    if (socket && state.isManualOverride && !state.isEmergencyStop) {
      socket.emit('updateJoints', newJoints);
    }
  };

  const toggleManualOverride = () => {
    if (socket) socket.emit('setManualOverride', !state.isManualOverride);
  };

  const toggleSimMode = () => {
    if (socket) socket.emit('setSimMode', !state.isSimMode);
  };

  const handleEmergencyStop = (stop: boolean) => {
    if (socket) socket.emit('setEmergencyStop', stop);
  };

  const handleActiveNodesChange = (nodes: number) => {
    if (socket) socket.emit('setActiveNodes', nodes);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col p-4 md:p-6 lg:p-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-6 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <div className="bg-emerald-100 p-2 rounded-xl">
            <Cpu className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">KARAVIDNYA OS</h1>
            <div className="flex items-center gap-2 mt-1">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                {isConnected ? 'System Online' : 'System Offline'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleManualOverride}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all border ${
              state.isManualOverride
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            Manual Override
          </button>
          <button
            onClick={toggleSimMode}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all border ${
              state.isSimMode
                ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-4 h-4" />
            Sim Mode
          </button>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        {/* Left Panel: Telemetry & Control */}
        <div className="lg:col-span-3 flex flex-col gap-6 h-full min-h-0">
          <div className="h-1/3 min-h-[200px]">
            <Telemetry joints={state.joints} />
          </div>
          <div className="h-2/3 min-h-[400px]">
            <ControlPanel
              joints={state.joints}
              isManualOverride={state.isManualOverride}
              onJointChange={handleJointChange}
            />
          </div>
        </div>

        {/* Center Panel: 3D Viewer */}
        <div className="lg:col-span-6 h-[500px] lg:h-full min-h-[500px]">
          <Scene joints={state.joints} activeNodes={state.activeNodes} />
        </div>

        {/* Right Panel: Status & Logs */}
        <div className="lg:col-span-3 h-full min-h-0">
          <StatusPanel
            activeNodes={state.activeNodes}
            isSimMode={state.isSimMode}
            isEmergencyStop={state.isEmergencyStop}
            logs={logs}
            onActiveNodesChange={handleActiveNodesChange}
            onEmergencyStop={handleEmergencyStop}
          />
        </div>
      </main>
    </div>
  );
}
