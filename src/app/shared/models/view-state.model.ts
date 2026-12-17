export type ViewStatus = 'loading' | 'success' | 'error';
 
export interface ViewState<T> {
  status: ViewStatus;
  data: T | null;
  error: string | null;
}
 
 