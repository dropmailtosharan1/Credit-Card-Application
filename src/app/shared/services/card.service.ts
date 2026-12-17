import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map, tap } from 'rxjs';
import { DataLoaderService } from './data-loader.service';
import { PaymentCard } from '../models/card.model';
 
@Injectable({ providedIn: 'root' })
export class CardService {
  private readonly loader = inject(DataLoaderService);
  private readonly http = inject(HttpClient);
  /** Amount paid per card id in this session; subtracted from the loaded balances. */
  private readonly payments = new BehaviorSubject<Readonly<Record<string, number>>>({});
  private readonly deletedIds = new BehaviorSubject<ReadonlySet<string>>(new Set());
 
  getCards(): Observable<PaymentCard[]> {
    return combineLatest([this.loader.load<PaymentCard[]>('cards.json'), this.payments, this.deletedIds]).pipe(
      map(([cards, paid, deletedIds]) =>
        cards.filter(card => !deletedIds.has(card.id)).map(card => ({
          ...card,
          currentBalance: Math.max(0, card.currentBalance - (paid[card.id] ?? 0)),
        }))
      )
    );
  }
 
  makePayment(cardId: string, amount: number): void {
    const paid = this.payments.value;
    this.payments.next({ ...paid, [cardId]: (paid[cardId] ?? 0) + amount });
  }
 
  deleteCard(cardId: string): Observable<void> {
    return this.http.delete<void>(`/api/cards/${encodeURIComponent(cardId)}`).pipe(
      tap(() => this.deletedIds.next(new Set([...this.deletedIds.value, cardId])))
    );
  }
}
 
 