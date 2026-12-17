import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NavigationItem } from '../../models/navigation.model';
 
interface NavigationGroup {
  name: string;
  items: NavigationItem[];
}
 
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  readonly items = input.required<NavigationItem[]>();
 
  protected readonly groups = computed<NavigationGroup[]>(() => {
    const grouped = new Map<string, NavigationItem[]>();
    for (const item of this.items()) {
      grouped.set(item.group, [...(grouped.get(item.group) ?? []), item]);
    }
    return Array.from(grouped, ([name, items]) => ({ name, items }));
  });
}
 
 