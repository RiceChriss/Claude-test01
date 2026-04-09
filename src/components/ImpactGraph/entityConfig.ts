import type { EntityType } from '../../types';

export interface EntityStyle {
  bg: string;
  border: string;
  text: string;
  icon: string;
  label: string;
}

export const entityConfig: Record<EntityType, EntityStyle> = {
  security_group: {
    bg: '#dbeafe',
    border: '#3b82f6',
    text: '#1e40af',
    icon: '🛡️',
    label: 'Security Group',
  },
  data_entity: {
    bg: '#fce7f3',
    border: '#ec4899',
    text: '#9d174d',
    icon: '🗄️',
    label: 'Data Entity',
  },
  role: {
    bg: '#d1fae5',
    border: '#10b981',
    text: '#065f46',
    icon: '👤',
    label: 'Role / Duty',
  },
  service_account: {
    bg: '#fef3c7',
    border: '#f59e0b',
    text: '#92400e',
    icon: '⚙️',
    label: 'Service Account',
  },
  app_registration: {
    bg: '#ede9fe',
    border: '#8b5cf6',
    text: '#4c1d95',
    icon: '📱',
    label: 'App Registration',
  },
  user: {
    bg: '#f3f4f6',
    border: '#6b7280',
    text: '#111827',
    icon: '🧑',
    label: 'User',
  },
};

export const severityColors = {
  critical: { bg: '#fef2f2', border: '#ef4444', glow: '#ef4444' },
  high:     { bg: '#fff7ed', border: '#f97316', glow: '#f97316' },
  medium:   { bg: '#fefce8', border: '#eab308', glow: '#eab308' },
  low:      { bg: '#f0fdf4', border: '#22c55e', glow: '#22c55e' },
  none:     { bg: '',        border: '',        glow: '' },
};
