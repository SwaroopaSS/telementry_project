export type ParamKey = 'velocity' | 'pressure' | 'temperature';

export type Status = 'normal' | 'warning' | 'critical';

export interface HistoryPoint {
  time: string;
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

export interface ParamMeta {
  key: ParamKey;
  label: string;
  baseUnit: string;
  units: string[];
  // Thresholds are always expressed in the base (backend) unit.
  thresholds: ParamThresholds;
  gaugeMin: number;
  gaugeMax: number;
}

export const PARAM_META: Record<ParamKey, ParamMeta> = {
  velocity: {
    key: 'velocity',
    label: 'Velocity',
    baseUnit: 'cm/s',
    units: ['mm/s', 'cm/s', 'm/s', 'km/h', 'ft/s'],
    thresholds: { warningLow: 100, warningHigh: 220, criticalLow: 60, criticalHigh: 260 },
    gaugeMin: 0,
    gaugeMax: 300,
  },
  pressure: {
    key: 'pressure',
    label: 'Pressure',
    baseUnit: 'mbar',
    units: ['Pa', 'kPa', 'mbar', 'bar', 'psi', 'atm'],
    thresholds: { warningLow: 970, warningHigh: 1040, criticalLow: 940, criticalHigh: 1070 },
    gaugeMin: 900,
    gaugeMax: 1100,
  },
  temperature: {
    key: 'temperature',
    label: 'Temperature',
    baseUnit: '°C',
    units: ['°C', '°F', 'K'],
    thresholds: { warningLow: 10, warningHigh: 45, criticalLow: 0, criticalHigh: 60 },
    gaugeMin: -10,
    gaugeMax: 70,
  },
};

export const PARAM_ORDER: ParamKey[] = ['velocity', 'pressure', 'temperature'];
