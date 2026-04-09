import type { SecurityEntity, EntityRelationship } from '../../types';
import { entityConfig } from '../ImpactGraph/entityConfig';

interface EntityDetailsProps {
  entity: SecurityEntity | null;
  relationships: EntityRelationship[];
  allEntities: SecurityEntity[];
  onClose: () => void;
}

export default function EntityDetails({
  entity,
  relationships,
  allEntities,
  onClose,
}: EntityDetailsProps) {
  if (!entity) return null;

  const cfg = entityConfig[entity.type];

  const entityMap = new Map(allEntities.map((e) => [e.id, e]));

  const outgoing = relationships.filter((r) => r.source === entity.id);
  const incoming = relationships.filter((r) => r.target === entity.id);

  const envBadge: Record<string, string> = {
    production: 'bg-red-100 text-red-700',
    staging: 'bg-yellow-100 text-yellow-700',
    development: 'bg-green-100 text-green-700',
  };

  return (
    <div className="flex flex-col h-full text-sm">
      {/* Header */}
      <div
        className="flex items-center gap-3 p-4 border-b"
        style={{ background: cfg.bg, borderColor: cfg.border }}
      >
        <span className="text-2xl">{cfg.icon}</span>
        <div className="flex-1 min-w-0">
          <div
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: cfg.text }}
          >
            {cfg.label}
          </div>
          <div className="font-semibold text-gray-900 truncate text-base" title={entity.name}>
            {entity.name}
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-xl leading-none ml-2"
          title="Close"
        >
          ×
        </button>
      </div>

      <div className="overflow-y-auto flex-1 p-4 space-y-4">
        {/* Description */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase mb-1">Description</div>
          <p className="text-gray-700">{entity.description}</p>
        </div>

        {/* Meta badges */}
        <div className="flex flex-wrap gap-2">
          {entity.owner && (
            <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-xs">
              Owner: <strong>{entity.owner}</strong>
            </span>
          )}
          {entity.environment && (
            <span
              className={`px-2 py-0.5 rounded text-xs font-semibold ${
                envBadge[entity.environment] ?? 'bg-gray-100 text-gray-600'
              }`}
            >
              {entity.environment}
            </span>
          )}
          {entity.tags?.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-full text-xs"
              style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Metadata */}
        {entity.metadata && Object.keys(entity.metadata).length > 0 && (
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase mb-1">Metadata</div>
            <div className="rounded border border-gray-200 overflow-hidden">
              {Object.entries(entity.metadata).map(([k, v]) => (
                <div key={k} className="flex border-b last:border-0">
                  <div className="w-1/2 px-2 py-1 bg-gray-50 text-gray-500 text-xs font-mono border-r">
                    {k}
                  </div>
                  <div className="w-1/2 px-2 py-1 text-gray-800 text-xs font-mono">{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Outgoing relationships */}
        {outgoing.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase mb-1">
              Outgoing ({outgoing.length})
            </div>
            <ul className="space-y-1">
              {outgoing.map((r) => {
                const target = entityMap.get(r.target);
                if (!target) return null;
                const tcfg = entityConfig[target.type];
                return (
                  <li
                    key={r.id}
                    className="flex items-center gap-2 text-xs rounded px-2 py-1"
                    style={{ background: tcfg.bg }}
                  >
                    <span>{tcfg.icon}</span>
                    <span className="font-medium text-gray-700">{target.name}</span>
                    <span className="ml-auto text-gray-400 italic">{r.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Incoming relationships */}
        {incoming.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase mb-1">
              Incoming ({incoming.length})
            </div>
            <ul className="space-y-1">
              {incoming.map((r) => {
                const source = entityMap.get(r.source);
                if (!source) return null;
                const scfg = entityConfig[source.type];
                return (
                  <li
                    key={r.id}
                    className="flex items-center gap-2 text-xs rounded px-2 py-1"
                    style={{ background: scfg.bg }}
                  >
                    <span>{scfg.icon}</span>
                    <span className="font-medium text-gray-700">{source.name}</span>
                    <span className="ml-auto text-gray-400 italic">{r.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
