import { Observable, catchError, map, of, startWith } from 'rxjs';
import { ViewState } from '../models/view-state.model';
 
export function loadingState<T>(): ViewState<T> {
  return { status: 'loading', data: null, error: null };
}
 
export function toViewState<T>(source$: Observable<T>): Observable<ViewState<T>> {
  return source$.pipe(
    map((data): ViewState<T> => ({ status: 'success', data, error: null })),
    startWith<ViewState<T>>(loadingState<T>()),
    catchError((error: Error) => of<ViewState<T>>({ status: 'error', data: null, error: error.message }))
  );
}
 
 