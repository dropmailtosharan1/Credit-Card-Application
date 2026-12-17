import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PaymentCardComponent } from '../../../shared/components/payment-card/payment-card.component';
import { StatusMessageComponent } from '../../../shared/components/status-message/status-message.component';
import { PaymentCard } from '../../../shared/models/card.model';
import { CardService } from '../../../shared/services/card.service';
import { loadingState, toViewState } from '../../../shared/utils/view-state';
 
interface PaymentConfirmation {
  cardName: string;
  amount: number;
}
 
@Component({
  selector: 'app-bill-pay',
  imports: [
    CurrencyPipe,
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    PaymentCardComponent,
    StatusMessageComponent,
  ],
  templateUrl: './bill-pay.component.html',
  styleUrl: './bill-pay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillPayComponent {
  private readonly cardService = inject(CardService);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
 
  protected readonly state = toSignal(this.cardService.getCards().pipe(toViewState), {
    initialValue: loadingState<PaymentCard[]>(),
  });
 
  protected readonly cards = computed(() => this.state().data ?? []);
 
  protected readonly form = this.fb.nonNullable.group({
    cardId: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
  });
 
  private readonly selectedId = toSignal(this.form.controls.cardId.valueChanges, { initialValue: '' });
  private readonly enteredAmount = toSignal(this.form.controls.amount.valueChanges, { initialValue: 0 });
 
  protected readonly selectedCard = computed(() => this.cards().find(card => card.id === this.selectedId()) ?? null);
 
  protected readonly exceedsBalance = computed(() => {
    const card = this.selectedCard();
    return card !== null && this.enteredAmount() > card.currentBalance;
  });
 
  protected readonly confirmation = signal<PaymentConfirmation | null>(null);
 
  constructor() {
    effect(() => {
      const cards = this.cards();
      if (cards.length === 0 || this.form.controls.cardId.value) {
        return;
      }
      const requested = this.route.snapshot.queryParamMap.get('card');
      const card = cards.find(c => c.id === requested) ?? cards[0];
      this.form.patchValue({ cardId: card.id });
    });
 
    this.form.controls.cardId.valueChanges.pipe(takeUntilDestroyed()).subscribe(id => {
      const card = this.cards().find(c => c.id === id);
      if (card) {
        this.form.controls.amount.setValue(card.currentBalance);
      }
    });
  }
 
  protected submit(): void {
    this.confirmation.set(null);
    const card = this.selectedCard();
    if (this.form.invalid || card === null || this.exceedsBalance()) {
      this.form.markAllAsTouched();
      return;
    }
    const amount = this.form.getRawValue().amount;
    this.cardService.makePayment(card.id, amount);
    this.form.controls.amount.setValue(this.selectedCard()?.currentBalance ?? 0);
    this.confirmation.set({ cardName: card.name, amount });
  }
}
 
 