import { ThreePhaseCurrents, ClarkeTransform, ParkTransform } from '../types';

/**
 * Inverse Park Transform: d,q, theta -> alpha, beta
 * Used to generate the alpha/beta voltages/currents from the controlled DC values
 */
export const inversePark = (d: number, q: number, theta: number): ClarkeTransform => {
  const cosTheta = Math.cos(theta);
  const sinTheta = Math.sin(theta);

  return {
    alpha: d * cosTheta - q * sinTheta,
    beta: d * sinTheta + q * cosTheta,
  };
};

/**
 * Inverse Clarke Transform: alpha, beta -> a, b, c
 * Used to generate the 3-phase currents for driving the motor (SVM typically follows this)
 */
export const inverseClarke = (alpha: number, beta: number): ThreePhaseCurrents => {
  return {
    Ia: alpha,
    Ib: (-alpha + Math.sqrt(3) * beta) / 2,
    Ic: (-alpha - Math.sqrt(3) * beta) / 2,
  };
};

/**
 * Clarke Transform: a, b, c -> alpha, beta
 * (Shown for educational purposes, though simulation drives from Id/Iq)
 */
export const clarke = (Ia: number, Ib: number): ClarkeTransform => {
  return {
    alpha: Ia,
    beta: (Ia + 2 * Ib) / Math.sqrt(3)
  };
};

/**
 * Park Transform: alpha, beta, theta -> d, q
 * (Shown for educational purposes)
 */
export const park = (alpha: number, beta: number, theta: number): ParkTransform => {
  const cosTheta = Math.cos(theta);
  const sinTheta = Math.sin(theta);
  
  return {
    d: alpha * cosTheta + beta * sinTheta,
    q: -alpha * sinTheta + beta * cosTheta
  };
};
