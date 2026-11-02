import { ParamThresholds, Status } from '../models/telemetry.model';

export function computeStatus(baseValue: number, thresholds: ParamThresholds): Status {
  if (baseValue <= thresholds.criticalLow || baseValue >= thresholds.criticalHigh) return 'critical';
  if (baseValue <= thresholds.warningLow || baseValue >= thresholds.warningHigh) return 'warning';
  return 'normal';
}
