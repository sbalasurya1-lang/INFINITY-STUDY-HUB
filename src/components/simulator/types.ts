export type SimulatorTab = 'dashboard' | 'aerospace' | 'gravity_drop' | 'circuit_builder' | 'optics' | 'formula_vault';

export interface PlanetConfig {
  id: string;
  name: string;
  gravity: number; // m/s²
  durationSeconds: number;
  emoji: string;
  color: string;
  bgGradient: string;
  surfaceDescription: string;
}
