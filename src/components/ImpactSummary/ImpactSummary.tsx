import type { ImpactAnalysisResult, ImpactSeverity } from '../../types';
import { entityConfig, severityColors } from '../ImpactGraph/entityConfig';

const SEV_LABELS: Record<ImpactSeverity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  none: 'None',
};

const CHANGE_LABELS: Record<string, string> = {
  modify: 'Modified',
  delete: 'Deleted',
  disable: 'Disabled',
  rename: 'Renamed',
  add_member: 'Add Member',
  remove_member: 'Remove Member',
};

interface ImpactSummaryProps {
  result: ImpactAnalysisResult;
}

export default function ImpactSummary({ result }: ImpactSummaryProps) {
  const { changedEntity, changeType, impacted, summary } = result;
  const cfg = entityConfig[changedEntity.type];

  const severities: ImpactSeverity[] = ['critical', 'high', 'medium', 'low'];

  return (
    <div className="flex flex-col h-full text-sm">
      {/* Header */}
      <div className="p-4 border-b bg-gray-50">
        <div className="text-xs font-bold text-gray-500 uppercase mb-1">Impact Analysis</div>
        <div className="flex items-center gap-2">
          <span style={{ color: cfg.border }}>{cfg.icon}</span>
          <span className="font-semibold text-gray-800">{changedEntity.name}</span>
          <span className="ml-auto text-xs px-2 py-0.5 rounded bg-sky-100 text-sky-700 font-semibold">
            {CHANGE_LABELS[changeType] ?? changeType}
          </span>
        </div>
      </div>

      <div className="overflow-y-auto flex-1 p-4 space-y-4">
        {/* Summary badges */}
        <div className="grid grid-cols-4 gap-2">
          {severities.map((sev) => {
            const count = summary[sev as keyof typeof summary] as number;
            const sc = severityColors[sev];
            return (
              <div
                key={sev}
                className="rounded-lg p-2 text-center"
                style={{
                  background: count > 0 ? sc.bg : '#f9fafb',
                  border: `1.5px solid ${count > 0 ? sc.border : '#e5e7eb'}`,
                }}
              >
                <div
                  className="text-xl font-bold"
                  style={{ color: count > 0 ? sc.border : '#9ca3af' }}
                >
                  {count}
                </div>
                <div
                  className="text-[10px] font-semibold uppercase"
                  style={{ color: count > 0 ? sc.border : '#9ca3af' }}
                >
                  {SEV_LABELS[sev]}
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-xs text-gray-500">
          <strong className="text-gray-700">{summary.totalAffected}</strong> entities impacted
        </div>

        {/* Impacted entities grouped by severity */}
        {severities.map((sev) => {
          const group = impacted.filter((i) => i.severity === sev);
          if (group.length === 0) return null;
          const sc = severityColors[sev];
          return (
            <div key={sev}>
              <div
                className="text-xs font-bold uppercase mb-1 flex items-center gap-1"
                style={{ color: sc.border }}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ background: sc.border }}
                />
                {SEV_LABELS[sev]} ({group.length})
              </div>
              <ul className="space-y-1">
                {group.map(({ entity, reason, distance }) => {
                  const ecfg = entityConfig[entity.type];
                  return (
                    <li
                      key={entity.id}
                      className="rounded-lg p-2"
                      style={{
                        background: sc.bg,
                        border: `1px solid ${sc.border}30`,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span>{ecfg.icon}</span>
                        <span className="font-medium text-gray-800">{entity.name}</span>
                        <span
                          className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded"
                          style={{ background: ecfg.bg, color: ecfg.text }}
                        >
                          {ecfg.label}
                        </span>
                        <span className="text-[10px] text-gray-400">{distance}h</span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-1 leading-tight">{reason}</div>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        {impacted.length === 0 && (
          <div className="text-center text-gray-400 py-6">
            <div className="text-3xl mb-2">✅</div>
            <p>No downstream impact detected</p>
          </div>
        )}
      </div>
    </div>
  );
}
