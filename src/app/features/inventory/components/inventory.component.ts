import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { StatusMessageComponent } from '../../../shared/components/status-message/status-message.component';
import { loadingState, toViewState } from '../../../shared/utils/view-state';
import { InventoryConfig } from '../../../shared/models/inventory.model';
import { InventoryService } from '../../../shared/services/inventory.service';
 
@Component({
  selector: 'app-inventory',
  imports: [MatIconModule, MatTabsModule, SearchFilterComponent, StatusMessageComponent],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryComponent {
  private readonly inventoryService = inject(InventoryService);
 
  protected readonly state = toSignal(this.inventoryService.getInventory().pipe(toViewState), {
    initialValue: loadingState<InventoryConfig>(),
  });
  protected readonly searchTerm = signal('');
  protected readonly online = computed(() => this.filter(this.state().data?.online ?? []));
  protected readonly batch = computed(() => this.filter(this.state().data?.batch ?? []));
 
  private filter<T extends object>(items: T[]): T[] {
    const query = this.searchTerm().trim().toLowerCase();
    return items.filter(item => Object.values(item).join(' ').toLowerCase().includes(query));
  }
}
 
 