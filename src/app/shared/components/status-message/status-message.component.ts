import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
 
export type StatusMessageType = 'loading' | 'error' | 'empty';
 
@Component({
  selector: 'app-status-message',
  imports: [MatIconModule, MatProgressSpinnerModule],
  templateUrl: './status-message.component.html',
  styleUrl: './status-message.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusMessageComponent {
  readonly status = input<StatusMessageType>('loading');
  readonly message = input('');
}
 
 