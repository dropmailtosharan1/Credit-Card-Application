import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, viewChild } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { StatusMessageComponent } from '../../../shared/components/status-message/status-message.component';
import { loadingState, toViewState } from '../../../shared/utils/view-state';
import { Transaction } from '../../../shared/models/transaction.model';
import { TransactionService } from '../../../shared/services/transaction.service';
 
@Component({
  selector: 'app-transactions',
  imports: [
    CurrencyPipe,
    MatFormFieldModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    SearchFilterComponent,
    StatusMessageComponent,
  ],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionsComponent {
  private readonly transactionService = inject(TransactionService);
 
  protected readonly displayedColumns = ['merchant', 'category', 'date', 'card', 'amount', 'status'];
  protected readonly state = toSignal(this.transactionService.getTransactions().pipe(toViewState), {
    initialValue: loadingState<Transaction[]>(),
  });
 
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal('All');
  protected readonly statusOptions = computed(() => [
    'All',
    ...new Set((this.state().data ?? []).map(transaction => transaction.status)),
  ]);
 
  protected readonly filteredTransactions = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    return (this.state().data ?? []).filter(
      transaction =>
        (status === 'All' || transaction.status === status) &&
        `${transaction.merchant} ${transaction.category} ${transaction.card}`.toLowerCase().includes(query)
    );
  });
 
  protected readonly dataSource = new MatTableDataSource<Transaction>([]);
  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);
 
  constructor() {
    effect(() => {
      this.dataSource.data = this.filteredTransactions();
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
 
 