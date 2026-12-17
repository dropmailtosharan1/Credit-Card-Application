import { ChangeDetectionStrategy, Component, computed, effect, inject, viewChild } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { StatusMessageComponent } from '../../../shared/components/status-message/status-message.component';
import { BankAccount } from '../../../shared/models/account.model';
import { AccountService } from '../../../shared/services/account.service';
import { loadingState, toViewState } from '../../../shared/utils/view-state';
 
// Sort values per column; "lastUpdated" is parsed as a date so it sorts chronologically.
const sortValues: Record<string, (row: BankAccount) => string | number> = {
  account: row => row.name.toLowerCase(),
  type: row => row.type.toLowerCase(),
  number: row => row.maskedNumber,
  balance: row => row.balance,
  available: row => row.availableBalance,
  status: row => row.status,
  lastUpdated: row => Date.parse(row.lastUpdated.replace('·', '')),
};
 
@Component({
  selector: 'app-accounts',
  imports: [CurrencyPipe, MatPaginatorModule, MatSortModule, MatTableModule, StatusMessageComponent],
  templateUrl: './accounts.component.html',
  styleUrl: './accounts.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsComponent {
  private readonly accountService = inject(AccountService);
 
  protected readonly displayedColumns = ['account', 'type', 'number', 'balance', 'available', 'status', 'lastUpdated'];
  protected readonly state = toSignal(this.accountService.getAccounts().pipe(toViewState), {
    initialValue: loadingState<BankAccount[]>(),
  });
 
  protected readonly accounts = computed(() => this.state().data ?? []);
  // All accounts are USD, so the totals can be summed directly.
  protected readonly totalBalance = computed(() => this.accounts().reduce((sum, account) => sum + account.balance, 0));
  protected readonly totalAvailable = computed(() =>
    this.accounts().reduce((sum, account) => sum + account.availableBalance, 0)
  );
 
  protected readonly dataSource = new MatTableDataSource<BankAccount>([]);
  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);
 
  constructor() {
    this.dataSource.sortingDataAccessor = (row, column) => sortValues[column]?.(row) ?? '';
 
    effect(() => {
      this.dataSource.data = this.accounts();
    });
    effect(() => {
      const sort = this.sort();
      if (sort) {
        this.dataSource.sort = sort;
      }
    });
    effect(() => {
      const paginator = this.paginator();
      if (paginator) {
        this.dataSource.paginator = paginator;
      }
    });
  }
}
 
 