import { entityConfig } from '../ImpactGraph/entityConfig';
import type { EntityType } from '../../types';

const ENTITY_TYPES: EntityType[] = [
  'app_registration',
  'service_account',
  'security_group',
  'role',
  'data_entity',
  'user',
];

const EDGE_TYPES = [
  { color: '#10b981', label: 'Assignment' },
  { color: '#3b82f6', label: 'Membership' },
  { color: '#ec4899', label: 'Permission' },
  { color: '#8b5cf6', label: 'Dependency' },
];

export default function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
      {ENTITY_TYPES.map((type) => {
        const cfg = entityConfig[type];
        return (
          <div key={type} className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded"
              style={{ background: cfg.bg, border: `1.5px solid ${cfg.border}` }}
            />
            <span>{cfg.icon} {cfg.label}</span>
          </div>
        );
      })}
      <div className="border-l pl-3 ml-1 flex items-center gap-3">
        {EDGE_TYPES.map((e) => (
          <div key={e.label} className="flex items-center gap-1">
            <div className="w-6 h-0.5" style={{ background: e.color }} />
            <span>{e.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
