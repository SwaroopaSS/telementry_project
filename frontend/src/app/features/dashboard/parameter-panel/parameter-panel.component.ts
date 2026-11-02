import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { GaugeComponent } from '../../../shared/components/gauge/gauge.component';
import { TrendChartComponent } from '../../../shared/components/trend-chart/trend-chart.component';
import { UnitConversionService } from '../../../core/services/unit-conversion.service';
import { computeStatus } from '../../../core/utils/status.util';
import { HistoryPoint, ParamMeta, ParamSnapshot, Status } from '../../../core/models/telemetry.model';

const STATUS_COLOR: Record<Status, string> = {
  normal: '#2dd4bf',
  warning: '#f5a623',
  critical: '#ef4444',
};

@Component({
  selector: 'app-parameter-panel',
  standalone: true,
  imports: [GaugeComponent, TrendChartComponent, DecimalPipe],
  templateUrl: './parameter-panel.component.html',
  styleUrl: './parameter-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParameterPanelComponent {
  meta = input.required<ParamMeta>();
  snapshot = input.required<ParamSnapshot>();
  lastUpdated = input<Date | null>(null);
  selectedUnit = input.required<string>();
  unitChange = output<string>();

  readonly effectiveUnit = computed(() => this.selectedUnit() ?? this.meta().baseUnit);

  readonly status = computed<Status>(() => computeStatus(this.snapshot().value, this.meta().thresholds));

  readonly displayValue = computed(() =>
    this.unitConversion.convert(this.meta().key, this.snapshot().value, this.effectiveUnit())
  );

  readonly displayHistory = computed<HistoryPoint[]>(() =>
    this.snapshot().history.map((point) => ({
      time: point.time,
      value: this.unitConversion.convert(this.meta().key, point.value, this.effectiveUnit()),
    }))
  );

  readonly accentColor = computed(() => STATUS_COLOR[this.status()]);

  constructor(private unitConversion: UnitConversionService) {}

  onUnitChange(unit: string): void {
    this.unitChange.emit(unit);
  }

  formattedTime(): string {
    const d = this.lastUpdated();
    if (!d) return '—';
    return d.toLocaleTimeString();
  }
}
