import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, interval, of, startWith, switchMap } from 'rxjs';
import { DashboardSnapshot } from '../models/telemetry.model';
import { APP_CONFIG } from '../config';

export type ConnectionState = 'connecting' | 'connected' | 'error';

export interface SessionLogRow {
  timestamp: string; // ISO
  time: string;      // HH:MM:SS
  velocity: number;  // base unit (cm/s)
  pressure: number;  // base unit (mbar)
  temperature: number; // base unit (°C)
}

const MAX_SESSION_ROWS = 20000; // guard against unbounded memory growth on long sessions

@Injectable({ providedIn: 'root' })
export class TelemetryService {
  private readonly snapshotSignal = signal<DashboardSnapshot | null>(null);
  private readonly connectionSignal = signal<ConnectionState>('connecting');
  private readonly errorSignal = signal<string | null>(null);
  private readonly lastUpdatedSignal = signal<Date | null>(null);
  private readonly sessionLogSignal = signal<SessionLogRow[]>([]);
  private consecutiveFailures = 0;

  readonly snapshot = this.snapshotSignal.asReadonly();
  readonly connectionState = this.connectionSignal.asReadonly();
  readonly errorMessage = this.errorSignal.asReadonly();
  readonly lastUpdated = this.lastUpdatedSignal.asReadonly();
  readonly isLoading = computed(() => this.snapshotSignal() === null && this.connectionSignal() !== 'error');
  /** Full-session log of raw (base-unit) readings, used for data export. */
  readonly sessionLog = this.sessionLogSignal.asReadonly();

  constructor(private http: HttpClient) {
    this.startPolling();
  }

  private startPolling(): void {
    interval(APP_CONFIG.pollIntervalMs)
      .pipe(
        startWith(0),
        switchMap(() =>
          this.http.get<DashboardSnapshot>(`${APP_CONFIG.apiBaseUrl}/dashboard`).pipe(
            catchError((err) => {
              this.consecutiveFailures += 1;
              this.connectionSignal.set('error');
              this.errorSignal.set(
                err?.status === 0
                  ? 'Unable to reach the telemetry backend. Is the server running?'
                  : `Backend error (${err?.status ?? 'unknown'}): ${err?.message ?? 'request failed'}`
              );
              return of(null);
            })
          )
        )
      )
      .subscribe((snapshot) => {
        if (snapshot) {
          this.consecutiveFailures = 0;
          this.errorSignal.set(null);
          this.connectionSignal.set('connected');
          this.snapshotSignal.set(snapshot);
          this.lastUpdatedSignal.set(new Date());
          this.appendToSessionLog(snapshot);
        }
      });
  }

  private appendToSessionLog(snapshot: DashboardSnapshot): void {
    const row: SessionLogRow = {
      timestamp: snapshot.timestamp,
      time: snapshot.timestamp.substring(11, 19),
      velocity: snapshot.velocity.value,
      pressure: snapshot.pressure.value,
      temperature: snapshot.temperature.value,
    };
    const current = this.sessionLogSignal();
    const last = current[current.length - 1];
    if (last && last.time === row.time) return; // avoid duplicate rows on identical ticks
    const next = [...current, row];
    if (next.length > MAX_SESSION_ROWS) next.shift();
    this.sessionLogSignal.set(next);
  }
}
