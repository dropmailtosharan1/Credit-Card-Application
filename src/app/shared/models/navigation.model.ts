import { Role } from './role.model';
 
export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  group: string;
  route: string;
}
 
export type MenuConfig = Record<Role, NavigationItem[]>;
 
 