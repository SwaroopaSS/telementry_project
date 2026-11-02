import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ParameterPanelComponent } from './parameter-panel/parameter-panel.component';
import { ConnectionStatusComponent } from '../../shared/components/connection-status/connection-status.component';
import { TelemetryService } from '../../core/services/telemetry.service';
import { ExportService } from '../../core/services/export.service';
import { ThemeService } from '../../core/services/theme.service';
import { PARAM_META, PARAM_ORDER, ParamKey } from '../../core/models/telemetry.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ParameterPanelComponent, ConnectionStatusComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private telemetry = inject(TelemetryService);
  private exportService = inject(ExportService);
  private theme = inject(ThemeService);

  readonly paramOrder = PARAM_ORDER;
  readonly paramMeta = PARAM_META;

  readonly selectedUnits = signal<Record<ParamKey, string>>({
    velocity: PARAM_META.velocity.baseUnit,
    pressure: PARAM_META.pressure.baseUnit,
    temperature: PARAM_META.temperature.baseUnit,
  });

  readonly snapshot = this.telemetry.snapshot;
  readonly connectionState = this.telemetry.connectionState;
  readonly errorMessage = this.telemetry.errorMessage;
  readonly lastUpdated = this.telemetry.lastUpdated;
  readonly isLoading = this.telemetry.isLoading;
  readonly sessionLog = this.telemetry.sessionLog;
  readonly recordCount = computed(() => this.sessionLog().length);
  readonly themeMode = this.theme.mode;

  onUnitChange(key: ParamKey, unit: string): void {
    this.selectedUnits.update((prev) => ({ ...prev, [key]: unit }));
  }

  toggleTheme(): void {
    this.theme.toggle();
  }

  exportCsv(): void {
    this.exportService.exportCsv(this.sessionLog(), this.selectedUnits());
  }

  exportXlsx(): void {
    this.exportService.exportXlsx(this.sessionLog(), this.selectedUnits());
  }
}
