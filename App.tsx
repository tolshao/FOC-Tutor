import React, { useState, useEffect, useCallback, useRef } from 'react';
import { inversePark, inverseClarke } from './utils/focMath';
import { SimulationState, ThreePhaseCurrents, ClarkeTransform } from './types';
import { ControlPanel } from './components/ControlPanel';
import { VectorPlot } from './components/VectorPlot';
import { WaveformScope } from './components/WaveformScope';
import { MotorRotor } from './components/MotorRotor';
import { AITutor } from './components/AITutor';

// Motor Parameters for Voltage Calculation
export const MAX_CURRENT = 5.0; // Max current vector magnitude (100%)

const App: React.FC = () => {
  // --- State ---
  const [simState, setSimState] = useState<SimulationState>({
    targetId: 0,
    targetIq: 2,
    speedRPM: 1, // Start slow
    electricalAngle: 0,
    isRunning: true
  });

  const [currentsABC, setCurrentsABC] = useState<ThreePhaseCurrents>({ Ia: 0, Ib: 0, Ic: 0 });
  const [currentsAlphaBeta, setCurrentsAlphaBeta] = useState<ClarkeTransform>({ alpha: 0, beta: 0 });

  const stateRef = useRef(simState);
  const requestRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    stateRef.current = simState;
  }, [simState]);

  const calculatePhysics = (angle: number, id: number, iq: number) => {
    const alphaBeta = inversePark(id, iq, angle);
    const abc = inverseClarke(alphaBeta.alpha, alphaBeta.beta);
    return { alphaBeta, abc };
  };

  const animate = useCallback((time: number) => {
    if (lastTimeRef.current === undefined) lastTimeRef.current = time;
    const deltaTime = (time - lastTimeRef.current) / 1000;
    lastTimeRef.current = time;

    const state = stateRef.current;
    if (state.isRunning) {
      const radPerSec = (state.speedRPM / 60) * 2 * Math.PI;
      const angleDelta = radPerSec * deltaTime;
      let newAngle = state.electricalAngle + angleDelta;
      if (newAngle > 2 * Math.PI) newAngle -= 2 * Math.PI;
      
      const { alphaBeta, abc } = calculatePhysics(newAngle, state.targetId, state.targetIq);
      setSimState(prev => ({ ...prev, electricalAngle: newAngle }));
      setCurrentsAlphaBeta(alphaBeta);
      setCurrentsABC(abc);
    }
    requestRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);

  const updateState = (updates: Partial<SimulationState>) => {
    const nextState = { ...simState, ...updates };
    const { alphaBeta, abc } = calculatePhysics(nextState.electricalAngle, nextState.targetId, nextState.targetIq);
    setSimState(nextState);
    setCurrentsAlphaBeta(alphaBeta);
    setCurrentsABC(abc);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 font-sans">
      <header className="max-w-7xl mx-auto mb-8 text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          FOC Master: 磁场定向控制交互系统
        </h1>
        <p className="text-slate-400 mt-2 text-lg">
          形象化理解电机控制算法：独立控制磁通 (<span className="text-yellow-400">I<sub>d</sub></span>) 与转矩 (<span className="text-purple-400">I<sub>q</sub></span>)。
        </p>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-12">
          <ControlPanel state={simState} onChange={updateState} maxCurrent={MAX_CURRENT} />
        </div>

        {/* 1. Inverse Park Transform */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <VectorPlot 
            title="1. 当前电流 (d-q 旋转系)"
            axisLabels={['d (磁通)', 'q (转矩)']}
            description="控制器设定的目标电流，在此坐标系下它们是直流分量。"
            maxVal={MAX_CURRENT}
            scale={20}
            vectors={[
              { x: simState.targetId, y: 0, color: '#facc15', label: 'Id' },
              { x: 0, y: simState.targetIq, color: '#a855f7', label: 'Iq' },
              { x: simState.targetId, y: simState.targetIq, color: '#ffffff' }
            ]}
          />        

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm text-slate-300 shadow-md">
             <p className="font-bold text-white mb-2">Inverse Park Transform</p>
             <p className="mb-2">将旋转的直流分量 (<i>I<sub>d</sub>, I<sub>q</sub></i>) 映射回静止的交流分量 (<i>α, β</i>)。</p>
             <code className="block bg-slate-900 p-2 rounded text-xs font-mono border border-slate-700">
                α = d·cos(θ) - q·sin(θ) <br/>
                β = d·sin(θ) + q·cos(θ)
             </code>
          </div>
        </div>

        {/* 2. Stator Frame (Alpha-Beta) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <VectorPlot 
            title="2. 静止坐标系 (α-β)"
            axisLabels={['α轴', 'β轴']}
            description="变换后的矢量在静止坐标系中表现为旋转的交流分量。"
            maxVal={MAX_CURRENT}
            scale={20}
            vectors={[
              { x: currentsAlphaBeta.alpha, y: 0, color: '#06b6d4' },
              { x: 0, y: currentsAlphaBeta.beta, color: '#d946ef' },
              { x: currentsAlphaBeta.alpha, y: currentsAlphaBeta.beta, color: '#ffffff' }
            ]}
          />
           <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm text-slate-300 shadow-md">
             <p className="font-bold text-white mb-2">Inverse Clarke Transform</p>
             <p className="mb-2">将两相正交系统 (<i>α, β</i>) 转换为物理上的三相系统 (<i>a, b, c</i>)。</p>
             <code className="block bg-slate-900 p-2 rounded text-xs font-mono border border-slate-700">
                a = α <br/>
                b = (-α + √3·β) / 2 <br/>
                c = (-α - √3·β) / 2
             </code>
          </div>
        </div>

        {/* 3. Physical Output (ABC) + Visualizer */}
        <div className="lg:col-span-6 flex flex-col gap-6">
           <WaveformScope 
              currents={currentsABC} 
              isRunning={simState.isRunning} 
              id={simState.targetId}
              iq={simState.targetIq}
           />
           <div className="w-full h-[500px]">
             <MotorRotor 
                angle={simState.electricalAngle} 
                speed={simState.speedRPM} 
                currentsABC={currentsABC}
                alpha={currentsAlphaBeta.alpha}
                beta={currentsAlphaBeta.beta}
                id={simState.targetId}
                iq={simState.targetIq}
                maxCurrent={MAX_CURRENT}
              />
           </div>
        </div>
        
        <div className="lg:col-span-12">
            <AITutor simulationState={simState} />
        </div>
      </main>
      
      <footer className="max-w-7xl mx-auto mt-12 border-t border-slate-800 pt-6 text-center text-slate-500 text-sm">
        <p>基于 React, Tailwind 与 Gemini API 构建。所有数学计算实时本地运行。</p>
      </footer>
    </div>
  );
};

export default App;