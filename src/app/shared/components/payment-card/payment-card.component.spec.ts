import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentCardComponent } from './payment-card.component';

describe('PaymentCardComponent', () => {
  let component: PaymentCardComponent;
  let fixture: ComponentFixture<PaymentCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('card', {
      id: 'card-1',
      name: 'Demo Card',
      number: '4111 1111 1111 1111',
      last4: '1111',
      network: 'VISA',
      tier: 'WORLD',
      status: 'Active',
      holder: 'DEMO USER',
      expiresOn: '12/30',
      cvv: '123',
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
