import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DataLoaderService } from './data-loader.service';
import { DashboardConfig } from '../models/dashboard.model';
 
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly loader = inject(DataLoaderService);
 
  getDashboard(): Observable<DashboardConfig> {
    return this.loader.load<DashboardConfig>('dashboard.json');
  }
}
 
 