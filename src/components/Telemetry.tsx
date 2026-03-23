import React from 'react';
import { JointData } from '../types';

interface TelemetryProps {
  joints: JointData;
}

export function Telemetry({ joints }: TelemetryProps) {
  const jointLabels = [
    { key: 'base', label: 'Base' },
    { key: 'shoulder', label: 'Shoulder' },
    { key: 'elbow', label: 'Elbow' },
    { key: 'wristPitch', label: 'Wrist Pitch' },
    { key: 'wristRoll', label: 'Wrist Roll' },
    { key: 'gripper', label: 'Gripper' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 h-full flex flex-col">
      <h2 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Telemetry</h2>
      <div className="flex-1 grid grid-cols-2 gap-3">
        {jointLabels.map(({ key, label }) => (
          <div key={key} className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex flex-col justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase">{label}</span>
            <span className="font-mono text-xl font-semibold text-slate-900 mt-1">
              {joints[key as keyof JointData].toFixed(1)}°
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
