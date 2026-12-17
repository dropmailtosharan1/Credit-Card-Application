import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, PercentPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PaymentCardComponent } from '../../../shared/components/payment-card/payment-card.component';
import { StatusMessageComponent } from '../../../shared/components/status-message/status-message.component';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { ConfirmationDialogData } from '../../../shared/models/confirmation-dialog.model';
import { PaymentCard } from '../../../shared/models/card.model';
import { CardService } from '../../../shared/services/card.service';
import { loadingState, toViewState } from '../../../shared/utils/view-state';
 
@Component({
  selector: 'app-card-details-dialog',
  imports: [CurrencyPipe, PercentPipe, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ card.name }}</h2>
    <mat-dialog-content>
      <dl class="details">
        <dt>Card number</dt>
        <dd>•••• •••• •••• {{ card.last4 }}</dd>
        <dt>Cardholder</dt>
        <dd>{{ card.holder }}</dd>
        <dt>Network / tier</dt>
        <dd>{{ card.network }} · {{ card.tier }}</dd>
        <dt>Status</dt>
        <dd>{{ card.status }}</dd>
        <dt>Expires</dt>
        <dd>{{ card.expiresOn }}</dd>
        <dt>Credit limit</dt>
        <dd>{{ card.creditLimit | currency }}</dd>
        <dt>Current balance</dt>
        <dd>{{ card.currentBalance | currency }}</dd>
        <dt>Remaining amount</dt>
        <dd>{{ availableCredit | currency }}</dd>
        <dt>Utilization</dt>
        <dd>{{ utilization | percent: '1.0-1' }}</dd>
      </dl>
      <div class="utilization-bar" role="progressbar" [attr.aria-valuenow]="utilization * 100" aria-valuemin="0" aria-valuemax="100">
        <span [style.width.%]="utilization * 100"></span>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Close</button>
    </mat-dialog-actions>
  `,
  styles: `
    .details { display: grid; grid-template-columns: auto 1fr; gap: 8px 20px; margin: 0; font-size: 13px; }
    dt { color: #87918b; }
    dd { margin: 0; color: #2b3c37; font-weight: 600; text-align: right; }
    .utilization-bar { height: 8px; margin-top: 18px; overflow: hidden; border-radius: 4px; background: #e5ebe8; }
    .utilization-bar span { display: block; height: 100%; background: #41836a; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDetailsDialogComponent {
  protected readonly card = inject<PaymentCard>(MAT_DIALOG_DATA);
  protected readonly availableCredit = this.card.creditLimit - this.card.currentBalance;
  protected readonly utilization = this.card.creditLimit > 0 ? this.card.currentBalance / this.card.creditLimit : 0;
}
 
@Component({
  selector: 'app-cards',
  imports: [CurrencyPipe, MatButtonModule, MatIconModule, PaymentCardComponent, StatusMessageComponent],
  templateUrl: './cards.component.html',
  styleUrl: './cards.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardsComponent {
  private readonly cardService = inject(CardService);
  private readonly dialog = inject(MatDialog);
 
  protected readonly state = toSignal(this.cardService.getCards().pipe(toViewState), {
    initialValue: loadingState<PaymentCard[]>(),
  });
 
  protected readonly cards = computed(() => this.state().data ?? []);
  protected readonly deletingId = signal<string | null>(null);
  protected readonly deleteError = signal('');
 
  protected openDetails(card: PaymentCard): void {
    this.dialog.open(CardDetailsDialogComponent, { data: card, width: '420px', autoFocus: false });
  }
 
  protected confirmDelete(card: PaymentCard): void {
    const data: ConfirmationDialogData = {
      title: 'Delete card',
      message: `Delete ${card.name} ending in ${card.last4}? This cannot be undone.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
    };
 
    this.dialog.open<ConfirmationDialogComponent, ConfirmationDialogData, boolean>(
      ConfirmationDialogComponent, { width: '420px', data }
    ).afterClosed().subscribe(confirmed => {
      if (!confirmed || this.deletingId() !== null) {
        return;
      }
      this.deleteError.set('');
      this.deletingId.set(card.id);
      this.cardService.deleteCard(card.id).subscribe({
        next: () => this.deletingId.set(null),
        error: () => {
          this.deletingId.set(null);
          this.deleteError.set('Unable to delete the card. Check that the local data API is running and try again.');
        },
      });
    });
  }
}
 
 
 