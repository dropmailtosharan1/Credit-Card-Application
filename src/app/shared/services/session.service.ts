import { Injectable, signal } from '@angular/core';
import { Role } from '../models/role.model';
 
const ROLE_STORAGE_KEY = 'carddemo.role';
const ROLES: Role[] = ['user', 'admin'];
 
// The role is kept in sessionStorage so it survives page reloads (e.g. the dev server
// live-reloading after users.json is saved from the admin users page).
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly roleState = signal<Role>(this.readStoredRole());
  readonly role = this.roleState.asReadonly();
 
  setRole(role: Role): void {
    this.roleState.set(role);
    sessionStorage.setItem(ROLE_STORAGE_KEY, role);
  }
 
  private readStoredRole(): Role {
    const stored = sessionStorage.getItem(ROLE_STORAGE_KEY);
    return ROLES.find(role => role === stored) ?? 'user';
  }
}
 
 