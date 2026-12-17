export type AccountType = 'Checking' | 'Savings' | 'Money Market';
export type AccountStatus = 'Active' | 'Pending' | 'Locked';
 
export interface BankAccount {
  id: string;
  name: string;
  type: AccountType;
  institution: string;
  maskedNumber: string;
  currency: string;
  balance: number;
  availableBalance: number;
  status: AccountStatus;
  openedOn: string;
  lastUpdated: string;
}
 
 