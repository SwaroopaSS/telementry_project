import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { ParamThresholds, Status } from '../../../core/models/telemetry.model';

const START_ANGLE = -135; // degrees, 0 = 12 o'clock, clockwise positive
const END_ANGLE = 135;
const SWEEP = END_ANGLE - START_ANGLE; // 270
const RADIUS = 84;
const CENTER = 100;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function polar(angleDeg: number, radius = RADIUS): { x: number; y: number } {
  const rad = toRad(angleDeg);
  return {
    x: CENTER + radius * Math.sin(rad),
    y: CENTER - radius * Math.cos(rad),
  };
}

function valueToAngle(value: number, min: number, max: number): number {
  const clamped = Math.min(Math.max(value, min), max);
  const ratio = (clamped - min) / (max - min || 1);
  return START_ANGLE + ratio * SWEEP;
}

function arcPath(startDeg: number, endDeg: number, radius = RADIUS): string {
  const start = polar(startDeg, radius);
  const end = polar(endDeg, radius);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

@Component({
  selector: 'app-gauge',
  standalone: true,
  imports: [NgClass],
  templateUrl: './gauge.component.html',
  styleUrl: './gauge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GaugeComponent {
  value = input.required<number>();
  min = input.required<number>();
  max = input.required<number>();
  thresholds = input.required<ParamThresholds>();
  status = input.required<Status>();

  readonly needleAngle = computed(() => valueToAngle(this.value(), this.min(), this.max()));

  readonly trackPath = computed(() => arcPath(START_ANGLE, END_ANGLE));

  readonly zoneArcs = computed(() => {
    const min = this.min();
    const max = this.max();
    const t = this.thresholds();

    const bounds = [min, t.criticalLow, t.warningLow, t.warningHigh, t.criticalHigh, max]
      .map((v) => Math.min(Math.max(v, min), max))
      .sort((a, b) => a - b);

    const classes = ['zone-critical', 'zone-warning', 'zone-normal', 'zone-warning', 'zone-critical'];

    const arcs: { path: string; cssClass: string }[] = [];
    for (let i = 0; i < bounds.length - 1; i++) {
      const startAngle = valueToAngle(bounds[i], min, max);
      const endAngle = valueToAngle(bounds[i + 1], min, max);
      if (endAngle - startAngle < 0.5) continue;
      arcs.push({ path: arcPath(startAngle, endAngle), cssClass: classes[i] });
    }
    return arcs;
  });

  readonly tickMarks = computed(() => {
    const count = 8;
    const ticks: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let i = 0; i <= count; i++) {
      const angle = START_ANGLE + (i / count) * SWEEP;
      const outer = polar(angle, RADIUS + 8);
      const inner = polar(angle, RADIUS + 1);
      ticks.push({ x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y });
    }
    return ticks;
  });

}
