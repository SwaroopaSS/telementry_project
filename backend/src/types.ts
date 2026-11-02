export type ParamKey = 'velocity' | 'pressure' | 'temperature';

export interface HistoryPoint {
  time: string;   // HH:MM:SS
  value: number;
}

export interface ParamSnapshot {
  value: number;
  unit: string;
  history: HistoryPoint[];
}

export interface DashboardSnapshot {
  timestamp: string;
  velocity: ParamSnapshot;
  pressure: ParamSnapshot;
  temperature: ParamSnapshot;
}

export interface ParamThresholds {
  warningLow: number;
  warningHigh: number;
  criticalLow: number;
  criticalHigh: number;
}
