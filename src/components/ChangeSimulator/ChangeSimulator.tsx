import type { SecurityEntity, ChangeType } from '../../types';
import { entityConfig } from '../ImpactGraph/entityConfig';

const CHANGE_TYPES: { value: ChangeType; label: string; description: string }[] = [
  { value: 'modify', label: 'Modify', description: 'Update properties or permissions' },
  { value: 'delete', label: 'Delete', description: 'Permanently remove this entity' },
  { value: 'disable', label: 'Disable', description: 'Temporarily disable access' },
  { value: 'rename', label: 'Rename', description: 'Change the name / display name' },
  { value: 'add_member', label: 'Add Member', description: 'Add a new member to the group/role' },
  { value: 'remove_member', label: 'Remove Member', description: 'Remove a member' },
];

interface ChangeSimulatorProps {
  entity: SecurityEntity | null;
  selectedChangeType: ChangeType;
  onChangeTypeSelect: (ct: ChangeType) => void;
  onRunAnalysis: () => void;
  onClear: () => void;
  hasResult: boolean;
}

export default function ChangeSimulator({
  entity,
  selectedChangeType,
  onChangeTypeSelect,
  onRunAnalysis,
  onClear,
  hasResult,
}: ChangeSimulatorProps) {
  if (!entity) {
    return (
      <div className="p-4 text-center text-gray-400 text-sm">
        <div className="text-3xl mb-2">👆</div>
        <p>Select an entity in the graph to simulate a change</p>
      </div>
    );
  }

  const cfg = entityConfig[entity.type];

  return (
    <div className="p-4 space-y-4">
      {/* Selected entity */}
      <div
        className="rounded-lg p-3 flex items-center gap-3"
        style={{ background: cfg.bg, border: `1.5px solid ${cfg.border}` }}
      >
        <span className="text-xl">{cfg.icon}</span>
        <div>
          <div className="text-xs font-bold uppercase tracking-wide" style={{ color: cfg.text }}>
            {cfg.label}
          </div>
          <div className="font-semibold text-gray-900">{entity.name}</div>
        </div>
      </div>

      {/* Change type selection */}
      <div>
        <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Change Type</div>
        <div className="grid grid-cols-2 gap-2">
          {CHANGE_TYPES.map((ct) => (
            <button
              key={ct.value}
              onClick={() => onChangeTypeSelect(ct.value)}
              className={`text-left rounded-lg p-2 border transition-all text-xs ${
                selectedChangeType === ct.value
                  ? 'border-sky-500 bg-sky-50 text-sky-800 font-semibold'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="font-semibold">{ct.label}</div>
              <div className="text-gray-400 text-[10px] leading-tight mt-0.5">{ct.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onRunAnalysis}
          className="flex-1 py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-sm transition-colors"
        >
          Analyse Impact
        </button>
        {hasResult && (
          <button
            onClick={onClear}
            className="py-2 px-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-sm transition-colors"
            title="Clear result"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
