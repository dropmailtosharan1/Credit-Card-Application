export interface BalanceSummary {
  currentBalance: number;
  changePercent: number;
  changeLabel: string;
  trend: number[];
  trendLabels: string[];
}
 
export interface CreditSummary {
  available: number;
  used: number;
  limit: number;
  nextPaymentDate: string;
}
 
export interface PaymentSummary {
  amountDue: number;
  minimumDue: number;
  dueDate: string;
}
 
export interface UserDashboard {
  greeting: string;
  subtitle: string;
  balance: BalanceSummary;
  credit: CreditSummary;
  payment: PaymentSummary;
  cardIds: string[];
}
 
export type MetricTone = 'teal' | 'orange' | 'blue' | 'red';
 
export interface AdminMetric {
  id: string;
  label: string;
  value: string;
  detail: string;
  icon: string;
  tone: MetricTone;
}
 
export interface AdminDashboard {
  greeting: string;
  subtitle: string;
  metrics: AdminMetric[];
}
 
export interface DashboardConfig {
  userView: UserDashboard;
  adminView: AdminDashboard;
}
 
 