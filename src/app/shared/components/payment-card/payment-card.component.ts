import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CardFace } from '../../models/card.model';

@Component({
  selector: 'app-payment-card',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './payment-card.component.html',
  styleUrl: './payment-card.component.scss',
 changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentCardComponent {
  readonly card = input.required<CardFace>();
  readonly variant = input<'primary' | 'secondary'>('primary');
  protected readonly detailsVisible = signal(false);
 
  protected toggleDetails(event: Event): void {
    // Keep the click from reaching a parent that handles card clicks.
    event.stopPropagation();
    this.detailsVisible.update(visible => !visible);
  }
}
 
 