import type { LucideIcon } from 'lucide-react';

export type PageId =
  | 'dashboard'
  | 'reports'
  | 'prescriptions'
  | 'history'
  | 'terminology'
  | 'nutrition'
  | 'ask'
  | 'body'
  | 'settings';

export type NavGroup = 'overview' | 'records' | 'explore' | 'account';

export interface NavItem {
  id: PageId;
  label: string;
  shortLabel?: string;
  description: string;
  icon: LucideIcon;
  group: NavGroup;
  badge?: string;
}
