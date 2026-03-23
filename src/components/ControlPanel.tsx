import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { JointData } from '../types';

interface ControlPanelProps {
  joints: JointData;
  isManualOverride: boolean;
  onJointChange: (joints: Partial<JointData>) => void;
}

export function ControlPanel({ joints, isManualOverride, onJointChange }: ControlPanelProps) {
  const [activeTab, setActiveTab] = useState<'manual' | 'dynamics'>('manual');
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    setHistory((prev) => {
      const newHistory = [...prev, { time: new Date().toLocaleTimeString(), ...joints }];
      if (newHistory.length > 20) newHistory.shift();
      return newHistory;
    });
  }, [joints]);

  const jointConfig = [
    { key: 'base', label: 'Base', min: 0, max: 360 },
    { key: 'shoulder', label: 'Shoulder', min: 0, max: 180 },
    { key: 'elbow', label: 'Elbow', min: 0, max: 180 },
    { key: 'wristPitch', label: 'Wrist Pitch', min: 0, max: 180 },
    { key: 'wristRoll', label: 'Wrist Roll', min: 0, max: 360 },
    { key: 'gripper', label: 'Gripper', min: 0, max: 100 },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Control Panel</h2>
        <div className="flex bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('manual')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'manual' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Manual
          </button>
          <button
            onClick={() => setActiveTab('dynamics')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'dynamics' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Dynamics
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2">
        {activeTab === 'manual' ? (
          <div className="space-y-4">
            {jointConfig.map(({ key, label, min, max }) => (
              <div key={key} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-medium text-slate-600 uppercase">{label}</label>
                  <span className="font-mono text-xs text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {joints[key as keyof JointData].toFixed(1)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step="0.1"
                  value={joints[key as keyof JointData]}
                  disabled={!isManualOverride}
                  onChange={(e) => onJointChange({ [key]: parseFloat(e.target.value) })}
                  className={`w-full h-2 rounded-lg appearance-none cursor-pointer ${
                    isManualOverride ? 'bg-emerald-200 accent-emerald-600' : 'bg-slate-200 accent-slate-400 cursor-not-allowed'
                  }`}
                  style={{
                    background: isManualOverride
                      ? `linear-gradient(to right, #10b981 0%, #10b981 ${(joints[key as keyof JointData] - min) / (max - min) * 100}%, #d1fae5 ${(joints[key as keyof JointData] - min) / (max - min) * 100}%, #d1fae5 100%)`
                      : '#e2e8f0'
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full min-h-[200px] w-full bg-slate-50 rounded-xl border border-slate-100 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorShoulder" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" hide />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  labelStyle={{ color: '#64748b', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="base" stroke="#10b981" fillOpacity={1} fill="url(#colorBase)" isAnimationActive={false} />
                <Area type="monotone" dataKey="shoulder" stroke="#f59e0b" fillOpacity={1} fill="url(#colorShoulder)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
