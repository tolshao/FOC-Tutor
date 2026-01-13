import React from 'react';
import { ThreePhaseCurrents } from '../types';

interface MotorRotorProps {
  angle: number; // Radians (Electrical Angle)
  speed: number;
  currentsABC: ThreePhaseCurrents;
  alpha: number;
  beta: number;
  id: number;
  iq: number;
  maxCurrent?: number;
}

export const MotorRotor: React.FC<MotorRotorProps> = ({ 
  angle, 
  speed, 
  currentsABC, 
  alpha, 
  beta,
  id,
  iq,
  maxCurrent = 5
}) => {
  // SVG Configuration
  const size = 350; 
  const center = size / 2;
  // Adjusted scale: Max 5A -> 150px. Radius 175px. 
  const scale = 30; 

  // Math Helper: Convert polar (magnitude, angle in radians) to Cartesian (x, y)
  // Note: SVG Y is down, so we invert Y.
  const polarToCart = (r: number, theta: number) => ({
    x: r * Math.cos(theta),
    y: -r * Math.sin(theta)
  });

  // Math Helper: Project scalar value onto an angle axis
  const getPhaseVector = (magnitude: number, axisAngleRad: number) => {
    return polarToCart(magnitude * scale, axisAngleRad);
  };

  // Phase Axes Angles (Standard Math Convention: A=0, B=120, C=240)
  const angleA = 0;
  const angleB = (2 * Math.PI) / 3;
  const angleC = (4 * Math.PI) / 3;

  // Calculate endpoints for Phase Vectors
  const vecA = getPhaseVector(currentsABC.Ia, angleA);
  const vecB = getPhaseVector(currentsABC.Ib, angleB);
  const vecC = getPhaseVector(currentsABC.Ic, angleC);

  // Resultant Stator Vector (Alpha/Beta)
  const vecIs = { x: alpha * scale, y: -beta * scale };

  // Rotor Rotation (SVG rotate is Clockwise, Math angle is Counter-Clockwise)
  // We rotate the inner group by -angle
  const rotorRotationDeg = -(angle * 180) / Math.PI;

  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700 flex flex-col items-center justify-center w-full h-full">
      <div className="flex justify-between w-full mb-4 items-center px-4">
        <h3 className="font-bold text-lg text-slate-200">Real-time FOC Visualizer</h3>
        <div className="text-sm font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded border border-slate-700">
            {speed.toFixed(0)} RPM
        </div>
      </div>
      
      <div className="relative p-2">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-slate-900 rounded-full border-4 border-slate-700 shadow-inner">
          <g transform={`translate(${center}, ${center})`}>
            
            {/* --- STATIC STATOR FRAME --- */}
            
            {/* Grid Rings based on Max Current */}
            {/* 50% */}
            <circle r={scale * maxCurrent * 0.5} fill="none" stroke="#334155" strokeDasharray="4 4" opacity="0.5" />
            {/* 100% Limit */}
            <circle r={scale * maxCurrent} fill="none" stroke="#ef4444" strokeDasharray="4 4" opacity="0.2" />

            {/* Stator Coils / Axes */}
            {[
              { a: angleA, label: "A", color: "#ef4444" }, 
              { a: angleB, label: "B", color: "#22c55e" }, 
              { a: angleC, label: "C", color: "#3b82f6" }
            ].map((phase, i) => {
              const pos = polarToCart(size/2 - 30, phase.a);
              return (
                <g key={i}>
                  {/* Axis Line */}
                  <line x1="0" y1="0" x2={pos.x} y2={pos.y} stroke={phase.color} strokeWidth="1" opacity="0.2" />
                  {/* Coil Label */}
                  <circle cx={pos.x} cy={pos.y} r="14" fill="#1e293b" stroke={phase.color} strokeWidth="2" />
                  <text x={pos.x} y={pos.y} dy="5" textAnchor="middle" fill={phase.color} fontSize="12" fontWeight="bold">{phase.label}</text>
                </g>
              )
            })}

            {/* Phase Current Vectors (Static ABC Frame) */}
            {/* Vector A */}
            <line x1="0" y1="0" x2={vecA.x} y2={vecA.y} stroke="#ef4444" strokeWidth="4" opacity="0.6" strokeLinecap="round">
                <title>Phase A Current</title>
            </line>
            
            {/* Vector B */}
            <line x1="0" y1="0" x2={vecB.x} y2={vecB.y} stroke="#22c55e" strokeWidth="4" opacity="0.6" strokeLinecap="round">
                <title>Phase B Current</title>
            </line>

            {/* Vector C */}
            <line x1="0" y1="0" x2={vecC.x} y2={vecC.y} stroke="#3b82f6" strokeWidth="4" opacity="0.6" strokeLinecap="round">
                <title>Phase C Current</title>
            </line>

            {/* Resultant Stator Flux Vector (Is) */}
            <line x1="0" y1="0" x2={vecIs.x} y2={vecIs.y} stroke="white" strokeWidth="5" markerEnd="url(#arrow-white)">
               <title>Net Stator Field (Is)</title>
            </line>


            {/* --- ROTATING ROTOR FRAME --- */}
            <g transform={`rotate(${rotorRotationDeg})`}>
              
              {/* Rotor Magnet Body - Transparent to see currents */}
              <circle r={50} fill="rgba(203, 213, 225, 0.05)" stroke="#475569" strokeWidth="2" />
              {/* North Pole Indicator */}
              <path d="M -50 0 A 50 50 0 0 0 50 0 Z" fill="#ef4444" opacity="0.1" transform="rotate(-90)" /> 
              {/* South Pole Indicator */}
              <path d="M -50 0 A 50 50 0 0 1 50 0 Z" fill="#3b82f6" opacity="0.1" transform="rotate(-90)" />
              
              {/* Rotor Axis Lines */}
              <line x1="-180" y1="0" x2="180" y2="0" stroke="#facc15" strokeDasharray="4 4" opacity="0.4" /> {/* d-axis */}
              <line x1="0" y1="-180" x2="0" y2="180" stroke="#a855f7" strokeDasharray="4 4" opacity="0.4" /> {/* q-axis */}

              {/* Labels usually rotate with rotor, but text needs to be upright? Let's keep them attached to axes */}
              <text x="160" y="-10" fill="#facc15" fontSize="12" fontWeight="bold">d</text>
              <text x="10" y="-160" fill="#a855f7" fontSize="12" fontWeight="bold">q</text>

              {/* Id Vector (Flux Component) - Aligned with d-axis (X) */}
              <line 
                x1="0" y1="0" 
                x2={id * scale} y2={0} 
                stroke="#facc15" 
                strokeWidth="5" 
                markerEnd="url(#arrow-yellow)"
              />

              {/* Iq Vector (Torque Component) - Aligned with q-axis (Y-up, so SVG Y-down negative) */}
              <line 
                x1="0" y1="0" 
                x2={0} y2={-iq * scale} 
                stroke="#a855f7" 
                strokeWidth="5" 
                markerEnd="url(#arrow-purple)"
              />
              
              {/* N/S Labels on Magnet */}
              <text x="25" y="5" fill="#64748b" fillOpacity="0.5" fontSize="14" fontWeight="bold">N</text>
              <text x="-35" y="5" fill="#64748b" fillOpacity="0.5" fontSize="14" fontWeight="bold">S</text>

            </g>
          </g>

          {/* Definitions for Arrowheads */}
          <defs>
            <marker id="arrow-white" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="white" />
            </marker>
            <marker id="arrow-yellow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#facc15" />
            </marker>
            <marker id="arrow-purple" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#a855f7" />
            </marker>
          </defs>
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-slate-300">
        <div className="flex items-center gap-2">
           <div className="w-4 h-4 rounded-sm bg-white border border-slate-600"></div>
           <span>Stator Field (I<sub>s</sub>)</span>
        </div>
        <div className="flex items-center gap-2">
           <div className="w-4 h-4 rounded-sm bg-yellow-400 border border-slate-600"></div>
           <span>Flux (I<sub>d</sub>)</span>
        </div>
        <div className="flex items-center gap-2">
           <div className="w-4 h-4 rounded-sm bg-purple-500 border border-slate-600"></div>
           <span>Torque (I<sub>q</sub>)</span>
        </div>
        <div className="flex items-center gap-2">
           <div className="w-4 h-4 rounded-sm bg-slate-700 border border-red-500"></div>
           <span>Phase A</span>
        </div>
      </div>
    </div>
  );
};