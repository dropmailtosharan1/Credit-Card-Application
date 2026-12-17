import { ChangeDetectionStrategy, Component, computed, inject, ViewEncapsulation } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { MenuService } from './shared/services/menu.service';
import { SessionService } from './shared/services/session.service';
import { MenuConfig, NavigationItem } from './shared/models/navigation.model';
import { Role } from './shared/models/role.model';
import { HeaderComponent } from './shared/components/header/header.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { StatusMessageComponent } from './shared/components/status-message/status-message.component';
import { loadingState, toViewState } from './shared/utils/view-state';
 
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, SidebarComponent, StatusMessageComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly menuService = inject(MenuService);
 
  protected readonly role = this.session.role;
  protected readonly menuState = toSignal(this.menuService.getMenu().pipe(toViewState), {
    initialValue: loadingState<MenuConfig>(),
  });
  protected readonly navigation = computed<NavigationItem[]>(() => this.menuState().data?.[this.role()] ?? []);
 
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );
 
  protected readonly activeLabel = computed(() => {
    const url = this.currentUrl();
    return this.navigation().find(item => url.startsWith(this.toPath(item.route)))?.label ?? 'Workspace';
  });
 
  protected onRoleChange(role: Role): void {
    this.session.setRole(role);
    void this.router.navigateByUrl('/dashboard');
  }
 
  private toPath(route: string): string {
    return '/' + route.replace(/^\/+/, '');
  }
}
 
 