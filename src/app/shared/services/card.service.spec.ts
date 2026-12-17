import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PaymentCard } from '../models/card.model';
import { CardService } from './card.service';
 
describe('CardService deletion', () => {
  it('updates all subscribers only after the API confirms deletion', () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(CardService);
    const http = TestBed.inject(HttpTestingController);
    const card: PaymentCard = {
      id: 'expired/card', name: 'Demo', number: '4111 1111 1111 4821', last4: '4821',
      network: 'VISA', tier: 'WORLD', status: 'Active', holder: 'DEMO', expiresOn: '01/20',
      cvv: '482', creditLimit: 100, currentBalance: 25,
    };
    let first: PaymentCard[] = [];
    let second: PaymentCard[] = [];
    service.getCards().subscribe(cards => first = cards);
    service.getCards().subscribe(cards => second = cards);
    http.expectOne('assets/data/cards.json').flush([card]);
 
    service.deleteCard(card.id).subscribe({ error: () => undefined });
    http.expectOne('/api/cards/expired%2Fcard').flush('failed', { status: 500, statusText: 'Error' });
    expect(first.map(item => item.id)).toEqual([card.id]);
    expect(second.map(item => item.id)).toEqual([card.id]);
 
    service.deleteCard(card.id).subscribe();
    expect(first.length).toBe(1);
    http.expectOne('/api/cards/expired%2Fcard').flush(null, { status: 204, statusText: 'No Content' });
    expect(first).toEqual([]);
    expect(second).toEqual([]);
    http.verify();
  });
});
 
 