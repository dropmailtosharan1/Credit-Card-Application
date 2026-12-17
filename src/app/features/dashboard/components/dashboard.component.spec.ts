import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { CardService } from '../../../shared/services/card.service';
import { SessionService } from '../../../shared/services/session.service';
import { DashboardComponent } from './dashboard.component';
 
describe('DashboardComponent cards', () => {
  it('stops displaying a dashboard card when it is deleted', () => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(),
        provideNoopAnimations(), provideRouter([]),
        { provide: SessionService, useValue: { role: signal('user') } },
      ],
    });
    const fixture = TestBed.createComponent(DashboardComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('assets/data/dashboard.json').flush({
      userView: {
        greeting: 'Hello', subtitle: '', balance: { currentBalance: 0, changePercent: 0, changeLabel: '', trend: [], trendLabels: [] },
        credit: { available: 0, used: 0, limit: 0 }, payment: { amountDue: 0, minimumDue: 0, dueDate: '' },
        cardIds: ['expired'],
      },
    });
    http.expectOne('assets/data/cards.json').flush([{
      id: 'expired', name: 'Expired demo', number: '4111 1111 1111 4821', last4: '4821',
      network: 'VISA', tier: 'WORLD', status: 'Active', holder: 'DEMO', expiresOn: '01/20',
      cvv: '482', creditLimit: 100, currentBalance: 25,
    }]);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('app-payment-card').length).toBe(1);
 
    TestBed.inject(CardService).deleteCard('expired').subscribe();
    http.expectOne('/api/cards/expired').flush(null, { status: 204, statusText: 'No Content' });
    fixture.detectChanges();
    expect(element.querySelectorAll('app-payment-card').length).toBe(0);
    expect(element.textContent).toContain('No dashboard cards found.');
    http.verify();
  });
});
 
 