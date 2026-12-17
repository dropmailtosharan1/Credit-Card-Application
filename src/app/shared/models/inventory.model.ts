export type OnlineAccess = 'All users' | 'Regular user' | 'Admin user';
 
export interface OnlineTransactionEntry {
  transaction: string;
  map: string;
  program: string;
  functionName: string;
  access: OnlineAccess;
}
 
export type BatchJobStatus = 'Complete' | 'Running' | 'Queued' | 'Scheduled';
 
export interface BatchJob {
  job: string;
  program: string;
  functionName: string;
  status: BatchJobStatus;
  lastRun: string;
}
 
export interface InventoryConfig {
  online: OnlineTransactionEntry[];
  batch: BatchJob[];
}
 
 