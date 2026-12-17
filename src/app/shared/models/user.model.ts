export type UserRole = 'Regular user' | 'Admin user';
export type UserStatus = 'Active' | 'Locked';
 
export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastSeen: string;
}
 
export type UserFormValue = Pick<AppUser, 'name' | 'email' | 'role' | 'status'>;
 
export interface UsersConfig {
  roles: UserRole[];
  statuses: UserStatus[];
  users: AppUser[];
}
 
export interface UserFormDialogData {
  user: AppUser | null;
  roles: UserRole[];
  statuses: UserStatus[];
}
 
 