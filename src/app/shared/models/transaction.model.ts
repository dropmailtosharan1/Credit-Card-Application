export type TransactionStatus = 'Posted' | 'Pending';
 
export interface Transaction {
  id: string;
  merchant: string;
  category: string;
  date: string;
  card: string;
  amount: number;
  status: TransactionStatus;
}
 
 