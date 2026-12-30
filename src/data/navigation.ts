import {
  Activity,
  Apple,
  BookOpen,
  ClipboardList,
  FileText,
  Home,
  MessageSquareText,
  Pill,
  Settings,
} from 'lucide-react';
import type { NavItem, PageId } from '../types/navigation';

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Overview and quick access to MedEx tools.',
    icon: Home,
    group: 'overview',
  },
  {
    id: 'ask',
    label: 'Ask MedEx',
    description: 'Ask plain-language questions about medical concepts.',
    icon: MessageSquareText,
    group: 'overview',
    badge: 'AI',
  },
  {
    id: 'reports',
    label: 'Medical Reports',
    description: 'Upload and organize lab reports and diagnostic summaries.',
    icon: FileText,
    group: 'records',
  },
  {
    id: 'prescriptions',
    label: 'Prescriptions',
    description: 'Keep medication details and dosing instructions clear.',
    icon: Pill,
    group: 'records',
  },
  {
    id: 'history',
    label: 'Medical History',
    description: 'Maintain demo health history notes, conditions, and milestones.',
    icon: ClipboardList,
    group: 'records',
  },
  {
    id: 'terminology',
    label: 'Medical Terminology',
    description: 'Look up clinical words, abbreviations, and test names.',
    icon: BookOpen,
    group: 'explore',
  },
  {
    id: 'nutrition',
    label: 'Nutrition & Deficiency Guide',
    shortLabel: 'Nutrition & Deficiencies',
    description: 'Explore vitamins, minerals, and nutritional balance.',
    icon: Apple,
    group: 'explore',
  },
  {
    id: 'body',
    label: 'Explore Your Body',
    description: 'Browse major organ systems and how they work together.',
    icon: Activity,
    group: 'explore',
  },
  {
    id: 'settings',
    label: 'Profile & Settings',
    description: 'Manage your preferences, units, and privacy options.',
    icon: Settings,
    group: 'account',
  },
];

export const NAV_GROUP_LABELS: Record<string, string> = {
  overview: 'Workspace',
  records: 'Health Records',
  explore: 'Knowledge Library',
  account: 'Account',
};

export function getNavItem(pageId: PageId): NavItem {
  return NAV_ITEMS.find((item) => item.id === pageId) ?? NAV_ITEMS[0];
}
