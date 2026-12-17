import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CurrencyPipe, PercentPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { map } from 'rxjs';
import { PaymentCardComponent } from '../../../shared/components/payment-card/payment-card.component';
import { StatusMessageComponent } from '../../../shared/components/status-message/status-message.component';
import { PaymentCard } from '../../../shared/models/card.model';
import { CardService } from '../../../shared/services/card.service';
import { loadingState, toViewState } from '../../../shared/utils/view-state';
 
@Component({
  selector: 'app-reports',
  imports: [CurrencyPipe, PercentPipe, RouterLink, MatButtonModule, MatIconModule, PaymentCardComponent, StatusMessageComponent],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent {
  private readonly cardService = inject(CardService);
  private readonly route = inject(ActivatedRoute);
 
  protected readonly state = toSignal(this.cardService.getCards().pipe(toViewState), {
    initialValue: loadingState<PaymentCard[]>(),
  });
 
  protected readonly cards = computed(() => this.state().data ?? []);
 
  protected readonly selectedId = toSignal(
    this.route.queryParamMap.pipe(map(params => params.get('card'))),
    { initialValue: null as string | null }
  );
 
  protected readonly totals = computed(() => {
    const cards = this.cards();
    const limit = cards.reduce((sum, card) => sum + card.creditLimit, 0);
    const balance = cards.reduce((sum, card) => sum + card.currentBalance, 0);
    return {
      limit,
      balance,
      remaining: limit - balance,
      utilization: limit > 0 ? balance / limit : 0,
    };
  });
 
  protected utilizationOf(card: PaymentCard): number {
    return card.creditLimit > 0 ? card.currentBalance / card.creditLimit : 0;
  }
}
 
 