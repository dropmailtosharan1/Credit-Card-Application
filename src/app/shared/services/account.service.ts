import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DataLoaderService } from './data-loader.service';
import { BankAccount } from '../models/account.model';
 
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly loader = inject(DataLoaderService);
 
  getAccounts(): Observable<BankAccount[]> {
    return this.loader.load<BankAccount[]>('accounts.json');
  }
}
 
 