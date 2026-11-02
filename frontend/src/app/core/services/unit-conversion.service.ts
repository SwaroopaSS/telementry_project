import { Injectable } from '@angular/core';
import { ParamKey } from '../models/telemetry.model';

/**
 * All conversions are defined FROM the backend's base unit TO a target unit.
 * velocity base  -> cm/s
 * pressure base  -> mbar
 * temperature base -> °C
 *
 * Keeping conversion purely client-side means switching units never triggers
 * another network request - the raw base-unit value/history is always cached,
 * and we recompute derived values on the fly.
 */
@Injectable({ providedIn: 'root' })
export class UnitConversionService {

  private readonly velocityFromCmPerSec: Record<string, (v: number) => number> = {
    'mm/s': (v) => v * 10,
    'cm/s': (v) => v,
    'm/s': (v) => v / 100,
    'km/h': (v) => v * 0.036,
    'ft/s': (v) => v * 0.0328084,
  };

  private readonly pressureFromMbar: Record<string, (v: number) => number> = {
    Pa: (v) => v * 100,
    kPa: (v) => v * 0.1,
    mbar: (v) => v,
    bar: (v) => v * 0.001,
    psi: (v) => v * 0.0145038,
    atm: (v) => v * 0.000986923,
  };

  private readonly temperatureFromCelsius: Record<string, (v: number) => number> = {
    '°C': (v) => v,
    '°F': (v) => (v * 9) / 5 + 32,
    K: (v) => v + 273.15,
  };

  private readonly decimalsByUnit: Record<string, number> = {
    'mm/s': 1, 'cm/s': 1, 'm/s': 2, 'km/h': 2, 'ft/s': 2,
    Pa: 0, kPa: 2, mbar: 1, bar: 3, psi: 2, atm: 4,
    '°C': 1, '°F': 1, K: 1,
  };

  convert(paramKey: ParamKey, baseValue: number, targetUnit: string): number {
    const table = this.tableFor(paramKey);
    const fn = table[targetUnit];
    const converted = fn ? fn(baseValue) : baseValue;
    const decimals = this.decimalsByUnit[targetUnit] ?? 2;
    const factor = Math.pow(10, decimals);
    return Math.round(converted * factor) / factor;
  }

  private tableFor(paramKey: ParamKey): Record<string, (v: number) => number> {
    switch (paramKey) {
      case 'velocity': return this.velocityFromCmPerSec;
      case 'pressure': return this.pressureFromMbar;
      case 'temperature': return this.temperatureFromCelsius;
    }
  }
}
