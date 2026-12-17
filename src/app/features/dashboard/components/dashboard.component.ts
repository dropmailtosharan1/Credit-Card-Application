import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../../shared/services/session.service';
import { StatusMessageComponent } from '../../../shared/components/status-message/status-message.component';
import { PaymentCardComponent } from '../../../shared/components/payment-card/payment-card.component';
import { loadingState, toViewState } from '../../../shared/utils/view-state';
import { DashboardConfig } from '../../../shared/models/dashboard.model';
import { DashboardService } from '../../../shared/services/dashboard.service';
import { CardService } from '../../../shared/services/card.service';
import { PaymentCard } from '../../../shared/models/card.model';
 
@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, MatButtonModule, MatIconModule, PaymentCardComponent, RouterLink, StatusMessageComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly dashboardService = inject(DashboardService);
  private readonly session = inject(SessionService);
  private readonly cardService = inject(CardService);
 
  protected readonly role = this.session.role;
  protected readonly state = toSignal(this.dashboardService.getDashboard().pipe(toViewState), {
    initialValue: loadingState<DashboardConfig>(),
  });
  protected readonly data = computed(() => this.state().data);
  protected readonly cardsState = toSignal(this.cardService.getCards().pipe(toViewState), {
    initialValue: loadingState<PaymentCard[]>(),
  });
  protected readonly dashboardCards = computed(() => {
    const cards = this.cardsState().data ?? [];
    return (this.data()?.userView.cardIds ?? [])
      .map(id => cards.find(card => card.id === id))
      .filter((card): card is PaymentCard => card !== undefined);
  });
  protected readonly creditUsedPercent = computed(() => {
    const credit = this.data()?.userView.credit;
    return credit && credit.limit > 0 ? (credit.used / credit.limit) * 100 : 0;
  });
  protected readonly today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
 
 