import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Role } from '../../models/role.model';
 
interface RoleOption {
  value: Role;
  label: string;
}
 
@Component({
  selector: 'app-header',
  imports: [MatIconModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  readonly currentRole = input.required<Role>();
  readonly pageTitle = input.required<string>();
  readonly roleChange = output<Role>();
 
  protected readonly roleOptions: readonly RoleOption[] = [
    { value: 'user', label: 'User' },
    { value: 'admin', label: 'Admin' },
  ];
}
 
 