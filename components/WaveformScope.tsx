import React, { useEffect, useRef } from 'react';
import { ThreePhaseCurrents } from '../types';

interface WaveformScopeProps {
  currents: ThreePhaseCurrents;
  isRunning: boolean;
  id: number;
  iq: number;
}

export const WaveformScope: React.FC<WaveformScopeProps> = ({ currents, isRunning, id, iq }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dataRef = useRef<{a: number, b: number, c: number}[]>([]);
  const maxPoints = 200;

  // Calculate dynamic scale based on target currents (vector magnitude)
  // We use the magnitude because the peak phase current corresponds to Is = sqrt(Id^2 + Iq^2)
  const currentMagnitude = Math.sqrt(id * id + iq * iq);
  // Default to 5A scale if currents are near zero to avoid division issues or flat lines
  const displayMax = currentMagnitude < 0.5 ? 5 : currentMagnitude;

  useEffect(() => {
    // Add new data point
    dataRef.current.push({
      a: currents.Ia,
      b: currents.Ib,
      c: currents.Ic
    });

    if (dataRef.current.length > maxPoints) {
      dataRef.current.shift();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerY = height / 2;
    
    // Dynamic Scale Calculation
    // Available half-height is about 75px (allowing for padding)
    // Scale = pixels per Ampere
    const scaleY = 75 / displayMax; 
    const paddingLeft = 40; // Space for labels

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Draw Y-Axis Grid & Labels
    const yLabels = [displayMax, displayMax / 2, 0, -displayMax / 2, -displayMax];
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    
    yLabels.forEach(val => {
        const y = centerY - (val * scaleY);
        
        // Label (Format to 1 decimal place)
        ctx.fillStyle = '#94a3b8'; // slate-400
        ctx.fillText(`${Math.abs(val) < 0.01 ? 0 : val.toFixed(1)}A`, paddingLeft - 5, y);

        // Grid Line
        ctx.beginPath();
        ctx.strokeStyle = '#334155'; // slate-700
        ctx.lineWidth = 1;
        if (Math.abs(val) < 0.001) {
            ctx.strokeStyle = '#64748b'; // slate-500 for zero line
            ctx.lineWidth = 1.5;
        }
        ctx.moveTo(paddingLeft, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    });

    // Draw Function
    const drawLine = (color: string, getValue: (d: any) => number) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      
      dataRef.current.forEach((pt, i) => {
        // Map i (0 to maxPoints) to x (paddingLeft to width)
        const x = paddingLeft + (i / maxPoints) * (width - paddingLeft);
        const y = centerY - (getValue(pt) * scaleY);
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    drawLine('#ef4444', (d) => d.a); // Red - A
    drawLine('#22c55e', (d) => d.b); // Green - B
    drawLine('#3b82f6', (d) => d.c); // Blue - C

  }, [currents, displayMax]); 

  return (
    <div className="bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700 w-full">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-slate-200">Three-Phase Currents (Time Domain)</h3>
        <div className="flex gap-4 text-xs font-mono">
          <span className="text-red-500">Phase A</span>
          <span className="text-green-500">Phase B</span>
          <span className="text-blue-500">Phase C</span>
        </div>
      </div>
      <canvas 
        ref={canvasRef} 
        width={800} 
        height={180} 
        className="w-full h-40 bg-slate-900 rounded border border-slate-700"
      />
    </div>
  );
};