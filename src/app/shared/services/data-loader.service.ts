import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, shareReplay, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
 
@Injectable({ providedIn: 'root' })
export class DataLoaderService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<unknown>>();
 
  load<T>(fileName: string): Observable<T> {
    const cached = this.cache.get(fileName);
    if (cached) {
      return cached as Observable<T>;
    }
 
    const request$ = this.http.get<T>(`${environment.dataBasePath}/${fileName}`).pipe(
      tap({ error: () => this.cache.delete(fileName) }),
      catchError((error: HttpErrorResponse) =>
        throwError(() => new Error(`Unable to load ${fileName} (${error.status || 'network error'}).`))
      ),
      shareReplay({ bufferSize: 1, refCount: false })
    );
 
    this.cache.set(fileName, request$);
    return request$;
  }
}
 
 