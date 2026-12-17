import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DataLoaderService } from './data-loader.service';
import { InventoryConfig } from '../models/inventory.model';
 
@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly loader = inject(DataLoaderService);
 
  getInventory(): Observable<InventoryConfig> {
    return this.loader.load<InventoryConfig>('inventory.json');
  }
}
 
 