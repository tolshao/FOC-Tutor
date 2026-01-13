
import React, { useEffect, useRef } from 'react';
import { ThreePhaseCurrents } from '../types';

interface WaveformScopeProps {
  currents: ThreePhaseCurrents;
  id: number;
  iq: number;
}

export const WaveformScope: React.FC<WaveformScopeProps> = ({ currents, id, iq }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dataRef = useRef<{a: number, b: number, c: number}[]>([]);
  const maxPoints = 200;

  const currentMagnitude = Math.sqrt(id * id + iq * iq);
  const displayMax = currentMagnitude < 0.5 ? 5 : currentMagnitude;

  useEffect(() => {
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
    
    const scaleY = 75 / displayMax; 
    const paddingLeft = 40;

    ctx.clearRect(0, 0, width, height);

    const yLabels = [displayMax, displayMax / 2, 0, -displayMax / 2, -displayMax];
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    
    yLabels.forEach(val => {
        const y = centerY - (val * scaleY);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`${Math.abs(val) < 0.01 ? 0 : val.toFixed(1)}A`, paddingLeft - 5, y);

        ctx.beginPath();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        if (Math.abs(val) < 0.001) {
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.5;
        }
        ctx.moveTo(paddingLeft, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    });

    const drawLine = (color: string, getValue: (d: any) => number) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      
      dataRef.current.forEach((pt, i) => {
        const x = paddingLeft + (i / maxPoints) * (width - paddingLeft);
        const y = centerY - (getValue(pt) * scaleY);
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    drawLine('#ef4444', (d) => d.a);
    drawLine('#22c55e', (d) => d.b);
    drawLine('#3b82f6', (d) => d.c);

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
