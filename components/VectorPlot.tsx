import React from 'react';

interface Vector {
  x: number;
  y: number;
  color: string;
  label?: string;
}

interface VectorPlotProps {
  title: string;
  vectors: Vector[];
  rotatingFrame?: number; // Angle in radians to rotate the entire grid (for rotor reference)
  axisLabels: [string, string];
  description: string;
  scale?: number; // Pixels per unit
  maxVal?: number; // Value representing 100% circle
}

export const VectorPlot: React.FC<VectorPlotProps> = ({ 
  title, 
  vectors, 
  rotatingFrame = 0, 
  axisLabels,
  description,
  scale = 20, // Default scale (20px per unit, fits 5A in 120px)
  maxVal
}) => {
  const size = 240;
  const center = size / 2;

  // If rotatingFrame is provided, we rotate the GRID/AXES to show the rotor frame
  // Or we rotate the vectors if the frame is stationary. 
  
  return (
    <div className="flex flex-col items-center bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700">
      <div className="flex justify-between w-full mb-2 items-center">
        <h3 className="font-bold text-slate-200">{title}</h3>
      </div>
      
      <svg width={size} height={size} className="bg-slate-900 rounded-full border-2 border-slate-700">
        <g transform={`translate(${center}, ${center}) rotate(${-(rotatingFrame * 180 / Math.PI)})`}>
          {/* Grid Circles */}
          
          {maxVal ? (
             <>
                {/* 50% Circle */}
                <circle r={scale * maxVal * 0.5} fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
                {/* 100% Circle (Constraint Limit) */}
                <circle r={scale * maxVal} fill="none" stroke="#ef4444" strokeWidth="1" strokeDasharray="2 2" opacity="0.5" />
             </>
          ) : (
             <>
                <circle r={scale * 2.5} fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
                <circle r={scale * 5.0} fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
             </>
          )}

          
          {/* Axes */}
          <line x1={-center} y1="0" x2={center} y2="0" stroke="#475569" strokeWidth="2" />
          <line x1="0" y1={-center} x2="0" y2={center} stroke="#475569" strokeWidth="2" />
          
          {/* Axis Labels (Counter-rotate so they stay readable if grid rotates) */}
          <text x={center - 20} y="-5" fill="#94a3b8" fontSize="12" 
            transform={`rotate(${(rotatingFrame * 180 / Math.PI)})`}>{axisLabels[0]}</text>
          <text x="5" y={-center + 20} fill="#94a3b8" fontSize="12"
            transform={`rotate(${(rotatingFrame * 180 / Math.PI)})`}>{axisLabels[1]}</text>

          {/* Vectors */}
          {vectors.map((v, idx) => (
            <g key={idx}>
              <line 
                x1="0" 
                y1="0" 
                x2={v.x * scale} 
                y2={-v.y * scale} // SVG Y is down
                stroke={v.color} 
                strokeWidth="3" 
                markerEnd={`url(#arrowhead-${idx})`}
              />
               {/* Definitions for markers needs to be unique per color/id */}
              <defs>
                <marker id={`arrowhead-${idx}`} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill={v.color} />
                </marker>
              </defs>
            </g>
          ))}
          
          {/* Resultant Vector (Sum) - only if > 1 vector and not component view */}
          {vectors.length > 1 && (
             <line 
             x1="0" 
             y1="0" 
             x2={vectors.reduce((acc, v) => acc + v.x, 0) * scale} 
             y2={-vectors.reduce((acc, v) => acc + v.y, 0) * scale} 
             stroke="white" 
             strokeWidth="2" 
             strokeDasharray="5 5"
             opacity="0.5"
           />
          )}
        </g>
      </svg>
      <p className="text-xs text-slate-400 mt-3 text-center h-8 leading-tight">{description}</p>
    </div>
  );
};