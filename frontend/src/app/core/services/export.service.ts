import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { SessionLogRow } from './telemetry.service';
import { UnitConversionService } from './unit-conversion.service';
import { PARAM_META, ParamKey } from '../models/telemetry.model';

export interface ExportUnits {
  velocity: string;
  pressure: string;
  temperature: string;
}

@Injectable({ providedIn: 'root' })
export class ExportService {
  constructor(private unitConversion: UnitConversionService) {}

  exportCsv(rows: SessionLogRow[], units: ExportUnits): void {
    const sheetRows = this.buildRows(rows, units);
    const worksheet = XLSX.utils.json_to_sheet(sheetRows);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    this.download(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), this.filename('csv'));
  }

  exportXlsx(rows: SessionLogRow[], units: ExportUnits): void {
    const sheetRows = this.buildRows(rows, units);
    const worksheet = XLSX.utils.json_to_sheet(sheetRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Telemetry');
    const arrayBuffer: ArrayBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.download(
      new Blob([arrayBuffer], { type: 'application/octet-stream' }),
      this.filename('xlsx')
    );
  }

  private buildRows(rows: SessionLogRow[], units: ExportUnits): Record<string, string | number>[] {
    return rows.map((row) => ({
      Timestamp: row.timestamp,
      Time: row.time,
      [`Velocity (${units.velocity})`]: this.convert('velocity', row.velocity, units.velocity),
      [`Pressure (${units.pressure})`]: this.convert('pressure', row.pressure, units.pressure),
      [`Temperature (${units.temperature})`]: this.convert('temperature', row.temperature, units.temperature),
    }));
  }

  private convert(key: ParamKey, baseValue: number, unit: string): number {
    return this.unitConversion.convert(key, baseValue, unit ?? PARAM_META[key].baseUnit);
  }

  private filename(extension: string): string {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    return `telemetry-export-${stamp}.${extension}`;
  }

  private download(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
