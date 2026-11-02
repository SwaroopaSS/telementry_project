import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ConnectionState } from '../../../core/services/telemetry.service';

@Component({
  selector: 'app-connection-status',
  standalone: true,
  templateUrl: './connection-status.component.html',
  styleUrl: './connection-status.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnectionStatusComponent {
  state = input.required<ConnectionState>();

  readonly label = computed(() => {
    switch (this.state()) {
      case 'connected': return 'Live';
      case 'connecting': return 'Connecting…';
      case 'error': return 'Disconnected';
    }
  });
}
