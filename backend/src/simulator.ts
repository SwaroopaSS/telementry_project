import { DashboardSnapshot, HistoryPoint, ParamKey, ParamSnapshot } from './types';

const MAX_SAMPLES = 100;
const DRIFT_CYCLES = 5;      // random-walk ticks before a reversion phase kicks in
const REVERT_CYCLES = 3;     // ticks spent easing back toward the baseline
const DRIFT_PERCENT = 0.10;  // ~10% max change per tick

interface ParamState {
  baseline: number;
  current: number;
  decimals: number;
  unit: string;
  history: HistoryPoint[];
  cycleCount: number;
  revertTicksLeft: number;
}

function nowTimeLabel(): string {
  return new Date().toISOString().substring(11, 19); // HH:MM:SS
}

function makeState(baseline: number, unit: string, decimals: number): ParamState {
  return {
    baseline,
    current: baseline,
    decimals,
    unit,
    history: [],
    cycleCount: 0,
    revertTicksLeft: 0,
  };
}

const params: Record<ParamKey, ParamState> = {
  velocity: makeState(185.4, 'cm/s', 1),
  pressure: makeState(1012, 'mbar', 0),
  temperature: makeState(36.8, '°C', 1),
};

function round(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function tickParam(state: ParamState): void {
  if (state.revertTicksLeft > 0) {
    // Gradually ease the value back toward its original baseline.
    state.current = state.current + (state.baseline - state.current) * 0.5;
    state.revertTicksLeft -= 1;
  } else {
    // Random walk: nudge current value by up to ~10% in either direction.
    const changePercent = (Math.random() * 2 - 1) * DRIFT_PERCENT;
    state.current = state.current + state.current * changePercent;
    state.cycleCount += 1;

    if (state.cycleCount >= DRIFT_CYCLES) {
      state.cycleCount = 0;
      state.revertTicksLeft = REVERT_CYCLES;
    }
  }

  const roundedValue = round(state.current, state.decimals);
  state.history.push({ time: nowTimeLabel(), value: roundedValue });
  if (state.history.length > MAX_SAMPLES) {
    state.history.shift();
  }
}

export function tick(): DashboardSnapshot {
  (Object.keys(params) as ParamKey[]).forEach((key) => tickParam(params[key]));

  const toSnapshot = (state: ParamState): ParamSnapshot => ({
    value: round(state.current, state.decimals),
    unit: state.unit,
    history: state.history,
  });

  return {
    timestamp: new Date().toISOString(),
    velocity: toSnapshot(params.velocity),
    pressure: toSnapshot(params.pressure),
    temperature: toSnapshot(params.temperature),
  };
}

export function getLatestSnapshot(): DashboardSnapshot {
  const toSnapshot = (state: ParamState): ParamSnapshot => ({
    value: round(state.current, state.decimals),
    unit: state.unit,
    history: state.history,
  });

  return {
    timestamp: new Date().toISOString(),
    velocity: toSnapshot(params.velocity),
    pressure: toSnapshot(params.pressure),
    temperature: toSnapshot(params.temperature),
  };
}

// Prime some initial history so the first dashboard load isn't empty.
for (let i = 0; i < 10; i++) {
  tick();
}

// Advance the simulation once per second, indefinitely.
setInterval(tick, 1000);
