import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmationDialogComponent } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatusMessageComponent } from '../../../../shared/components/status-message/status-message.component';
import { ConfirmationDialogData } from '../../../../shared/models/confirmation-dialog.model';
import { loadingState, toViewState } from '../../../../shared/utils/view-state';
import { AppUser, UserFormDialogData, UserFormValue, UsersConfig } from '../../../../shared/models/user.model';
import { UserService } from '../../../../shared/services/user.service';
import { UserFormComponent } from '../user-form/user-form.component';
 
@Component({
  selector: 'app-user-list',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    SearchFilterComponent,
    StatusMessageComponent,
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListComponent {
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
 
  protected readonly displayedColumns = ['user', 'role', 'status', 'lastSeen', 'actions'];
  protected readonly state = toSignal(this.userService.load().pipe(toViewState), {
    initialValue: loadingState<UsersConfig>(),
  });
 
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal('All');
  protected readonly statusOptions = computed(() => ['All', ...this.userService.statuses()]);
 
  protected readonly filteredUsers = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    return this.userService
      .users()
      .filter(
        user =>
          (status === 'All' || user.status === status) &&
          `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query)
      );
  });
 
  protected readonly dataSource = new MatTableDataSource<AppUser>([]);
  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);
 
  constructor() {
    effect(() => {
      this.dataSource.data = this.filteredUsers();
    });
    effect(() => {
      const sort = this.sort();
      if (sort) {
        this.dataSource.sort = sort;
      }
    });
    effect(() => {
      const paginator = this.paginator();
      if (paginator) {
        this.dataSource.paginator = paginator;
      }
    });
  }
 
  protected initials(name: string): string {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }
 
  protected openForm(user: AppUser | null): void {
    const data: UserFormDialogData = { user, roles: this.userService.roles(), statuses: this.userService.statuses() };
 
    this.dialog
      .open<UserFormComponent, UserFormDialogData, UserFormValue>(UserFormComponent, { width: '480px', data })
      .afterClosed()
      .subscribe(value => {
        if (!value) {
          return;
        }
        if (user) {
          this.userService.update(user.id, value);
        } else {
          this.userService.create(value);
        }
      });
  }
 
  protected confirmDelete(user: AppUser): void {
    const data: ConfirmationDialogData = {
      title: 'Delete user',
      message: `Remove ${user.name} from CardDemo? This cannot be undone.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
    };
 
    this.dialog
      .open<ConfirmationDialogComponent, ConfirmationDialogData, boolean>(ConfirmationDialogComponent, {
        width: '420px',
        data,
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (confirmed) {
          this.userService.remove(user.id);
        }
      });
  }
}
 
 