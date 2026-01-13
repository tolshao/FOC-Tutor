import React from 'react';
import { SimulationState } from '../types';

interface ControlPanelProps {
  state: SimulationState;
  onChange: (updates: Partial<SimulationState>) => void;
  maxCurrent: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ state, onChange, maxCurrent }) => {
  // Convert radians to degrees for display/slider
  const angleDeg = (state.electricalAngle * 180 / Math.PI).toFixed(0);

  const handleAngleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const deg = parseFloat(e.target.value);
    const rad = (deg * Math.PI) / 180;
    onChange({ electricalAngle: rad });
  };

  // Convert Amps to Percentage for display/slider
  const iqPercent = (state.targetIq / maxCurrent) * 100;
  const idPercent = (state.targetId / maxCurrent) * 100;

  // Circular Constraint Logic
  // I_total^2 = Id^2 + Iq^2 <= I_max^2
  
  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPercent = parseFloat(e.target.value);
    const newId = (newPercent / 100) * maxCurrent;
    
    // Check if new Id is valid with current Iq
    const currentIq = state.targetIq;
    const magnitudeSquared = newId * newId + currentIq * currentIq;
    
    if (magnitudeSquared <= maxCurrent * maxCurrent + 0.01) {
        onChange({ targetId: newId });
    } else {
        // Option: Clamp to max possible Id given current Iq
        // limit = sqrt(Max^2 - Iq^2)
        const limit = Math.sqrt(Math.max(0, maxCurrent * maxCurrent - currentIq * currentIq));
        const clampedId = Math.sign(newId) * limit;
        onChange({ targetId: clampedId });
    }
  };

  const handleIqChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPercent = parseFloat(e.target.value);
    const newIq = (newPercent / 100) * maxCurrent;

    // Check if new Iq is valid with current Id
    const currentId = state.targetId;
    const magnitudeSquared = currentId * currentId + newIq * newIq;

    if (magnitudeSquared <= maxCurrent * maxCurrent + 0.01) {
        onChange({ targetIq: newIq });
    } else {
         // Option: Clamp to max possible Iq given current Id
        const limit = Math.sqrt(Math.max(0, maxCurrent * maxCurrent - currentId * currentId));
        const clampedIq = Math.sign(newIq) * limit;
        onChange({ targetIq: clampedIq });
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700 w-full">
      <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        FOC Controller
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Speed Control */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-300">Rotor Speed (RPM)</label>
            <span className="text-sm font-mono text-cyan-400">{state.speedRPM}</span>
          </div>
          <input
            type="range"
            min="0"
            max="30"
            step="0.1"
            value={state.speedRPM}
            onChange={(e) => onChange({ speedRPM: parseFloat(e.target.value) })}
            className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
          <p className="text-xs text-slate-500">Simulates motor rotation speed.</p>
        </div>

        {/* Manual Angle Control (Only when paused) */}
        <div className={`space-y-2 transition-opacity ${state.isRunning ? 'opacity-50 grayscale' : 'opacity-100'}`}>
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-300">Rotor Angle (Deg)</label>
            <span className="text-sm font-mono text-pink-400">{angleDeg}°</span>
          </div>
          <input
            type="range"
            min="0"
            max="360"
            step="1"
            value={angleDeg}
            disabled={state.isRunning}
            onChange={handleAngleChange}
            className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-pink-500 disabled:cursor-not-allowed"
          />
          <p className="text-xs text-slate-500">
            {state.isRunning ? 'Pause simulation to set angle manually.' : 'Manually rotate the rotor.'}
          </p>
        </div>

        {/* Iq Control */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-300">Target I<sub>q</sub> (Torque)</label>
            <span className="text-sm font-mono text-purple-400">{iqPercent.toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="-100"
            max="100"
            step="1"
            value={iqPercent}
            onChange={handleIqChange}
            className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <p className="text-xs text-slate-500">Quadrature Current ({state.targetIq.toFixed(2)}A)</p>
        </div>

        {/* Id Control */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-300">Target I<sub>d</sub> (Flux)</label>
            <span className="text-sm font-mono text-yellow-400">{idPercent.toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="-100"
            max="100"
            step="1"
            value={idPercent}
            onChange={handleIdChange}
            className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-yellow-500"
          />
          <p className="text-xs text-slate-500">Direct Current ({state.targetId.toFixed(2)}A)</p>
        </div>
      </div>
      
      <div className="mt-6 flex justify-end">
         <button 
           onClick={() => onChange({ isRunning: !state.isRunning })}
           className={`px-6 py-2 rounded-lg font-bold transition-colors ${state.isRunning ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
         >
           {state.isRunning ? 'Pause Simulation' : 'Resume Simulation'}
         </button>
      </div>
    </div>
  );
};