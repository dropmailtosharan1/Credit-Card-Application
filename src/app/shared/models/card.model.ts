export type CardStatus = 'Active' | 'Pending' | 'Locked';
 
/** Fields needed to draw a card face. */
export type CardFace = Pick<PaymentCard, 'id' | 'name' | 'number' | 'last4' | 'network' | 'tier' | 'status' | 'holder' | 'expiresOn' | 'cvv'>;
 
export interface PaymentCard {
  id: string;
  name: string;
  number: string;
  last4: string;
  network: string;
  tier: string;
  status: CardStatus;
  holder: string;
  expiresOn: string;
  cvv: string;
  creditLimit: number;
  currentBalance: number;
}
 
 