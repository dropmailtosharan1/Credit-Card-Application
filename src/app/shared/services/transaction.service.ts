import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DataLoaderService } from './data-loader.service';
import { Transaction } from '../models/transaction.model';
 
@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly loader = inject(DataLoaderService);
 
  getTransactions(): Observable<Transaction[]> {
    return this.loader.load<Transaction[]>('transactions.json');
  }
}
 
 