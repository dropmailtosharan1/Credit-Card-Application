import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { DataLoaderService } from './data-loader.service';
import { AppUser, UserFormValue, UserRole, UserStatus, UsersConfig } from '../models/user.model';
 
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly loader = inject(DataLoaderService);
  private readonly http = inject(HttpClient);
  private readonly config = signal<UsersConfig | null>(null);
 
  readonly users = computed<AppUser[]>(() => this.config()?.users ?? []);
  readonly roles = computed<UserRole[]>(() => this.config()?.roles ?? []);
  readonly statuses = computed<UserStatus[]>(() => this.config()?.statuses ?? []);
 
  load(): Observable<UsersConfig> {
    return this.loader.load<UsersConfig>('users.json').pipe(
      tap(config => {
        if (!this.config()) {
          this.config.set(config);
        }
      })
    );
  }
 
  create(value: UserFormValue): void {
    this.updateUsers(users => [...users, { ...value, id: crypto.randomUUID(), lastSeen: 'Never' }]);
  }
 
  update(id: string, value: UserFormValue): void {
    this.updateUsers(users => users.map(user => (user.id === id ? { ...user, ...value } : user)));
  }
 
  remove(id: string): void {
    this.updateUsers(users => users.filter(user => user.id !== id));
  }
 
  private updateUsers(mutate: (users: AppUser[]) => AppUser[]): void {
    const current = this.config();
    if (!current) {
      return;
    }
 
    const next: UsersConfig = { ...current, users: mutate(current.users) };
    this.config.set(next);
    this.save(next);
  }
 
  private save(config: UsersConfig): void {
    this.http.put('/api/users', config).subscribe({
      error: error => console.error('Unable to save users.json. Is the users API running?', error),
    });
  }
}
 
 