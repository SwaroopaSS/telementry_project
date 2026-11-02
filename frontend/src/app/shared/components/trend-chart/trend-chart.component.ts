import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  viewChild,
} from '@angular/core';
import {
  Chart,
  ChartConfiguration,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  CategoryScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';
import { HistoryPoint } from '../../../core/models/telemetry.model';

Chart.register(LineController, LineElement, LinearScale, CategoryScale, PointElement, Tooltip, Filler, zoomPlugin);

@Component({
  selector: 'app-trend-chart',
  standalone: true,
  imports: [],
  templateUrl: './trend-chart.component.html',
  styleUrl: './trend-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrendChartComponent implements AfterViewInit, OnDestroy {
  data = input.required<HistoryPoint[]>();
  unit = input.required<string>();
  accentColor = input<string>('#4fd1c5');

  private canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart: Chart | null = null;

  constructor() {
    effect(() => {
      const points = this.data();
      const unit = this.unit();
      if (this.chart) {
        this.chart.data.labels = points.map((p) => p.time);
        this.chart.data.datasets[0].data = points.map((p) => p.value);
        (this.chart.data.datasets[0] as any).unit = unit;
        this.chart.update();
      }
    });
  }

  ngAfterViewInit(): void {
    const points = this.data();
    const ctx = this.canvasRef().nativeElement.getContext('2d')!;
    const gradient = ctx.createLinearGradient(0, 0, 0, 160);
    gradient.addColorStop(0, this.hexToRgba(this.accentColor(), 0.35));
    gradient.addColorStop(1, this.hexToRgba(this.accentColor(), 0));

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: points.map((p) => p.time),
        datasets: [
          {
            data: points.map((p) => p.value),
            borderColor: this.accentColor(),
            backgroundColor: gradient,
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHitRadius: 12,
            pointBackgroundColor: this.accentColor(),
            unit: this.unit(),
          } as any,
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 350 },
        interaction: { mode: 'nearest', intersect: false, axis: 'x' },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: 'rgba(150,163,190,0.8)', maxTicksLimit: 6, autoSkip: true, font: { size: 10 } },
          },
          y: {
            grid: { color: 'rgba(150,163,190,0.12)' },
            ticks: { color: 'rgba(150,163,190,0.8)', font: { size: 10 } },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111a2e',
            borderColor: 'rgba(255,255,255,0.08)',
            borderWidth: 1,
            titleColor: '#e6edf5',
            bodyColor: '#e6edf5',
            padding: 10,
            displayColors: false,
            callbacks: {
              title: (items) => `Time: ${items[0]?.label ?? ''}`,
              label: (item) => {
                const unit = (item.dataset as any).unit ?? '';
                return `Value: ${item.formattedValue} ${unit}`;
              },
            },
          },
          zoom: {
            zoom: {
              wheel: { enabled: true },
              pinch: { enabled: true },
              mode: 'x',
            },
            pan: {
              enabled: true,
              mode: 'x',
            },
            limits: {
              x: { minRange: 5 },
            },
          },
        },
      },
    };

    this.chart = new Chart(ctx, config);
  }

  resetZoom(): void {
    this.chart?.resetZoom();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private hexToRgba(hex: string, alpha: number): string {
    const parsed = hex.replace('#', '');
    const bigint = parseInt(parsed.length === 3 ? parsed.split('').map((c) => c + c).join('') : parsed, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
