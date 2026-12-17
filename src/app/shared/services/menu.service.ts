import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MenuConfig } from '../models/navigation.model';
import { DataLoaderService } from './data-loader.service';
 
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly loader = inject(DataLoaderService);
 
  getMenu(): Observable<MenuConfig> {
    return this.loader.load<MenuConfig>('menu.json');
  }
}
 
 