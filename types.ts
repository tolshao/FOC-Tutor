export interface SimulationState {
  targetId: number; // Flux component (A)
  targetIq: number; // Torque component (A)
  speedRPM: number; // Speed in RPM
  electricalAngle: number; // Theta (Radians)
  isRunning: boolean;
}

export interface ThreePhaseCurrents {
  Ia: number;
  Ib: number;
  Ic: number;
}

export interface ClarkeTransform {
  alpha: number;
  beta: number;
}

export interface ParkTransform {
  d: number;
  q: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
