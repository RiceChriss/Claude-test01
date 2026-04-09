import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import { entityConfig, severityColors } from './entityConfig';
import type { SecurityEntity, ImpactSeverity } from '../../types';

export interface EntityNodeData extends Record<string, unknown> {
  entity: SecurityEntity;
  isSelected: boolean;
  impactSeverity?: ImpactSeverity;
  isChanged: boolean;
}

function EntityNode({ data }: NodeProps) {
  const { entity, isSelected, impactSeverity, isChanged } = data as EntityNodeData;
  const cfg = entityConfig[entity.type];
  const sev = impactSeverity ? severityColors[impactSeverity] : null;

  const bgColor = isChanged ? '#fef9c3' : sev ? sev.bg : cfg.bg;
  const borderColor = isChanged
    ? '#ca8a04'
    : isSelected
    ? '#0ea5e9'
    : sev
    ? sev.border
    : cfg.border;
  const borderWidth = isSelected || isChanged ? 3 : sev ? 2 : 1.5;
  const boxShadow =
    isChanged
      ? '0 0 14px 4px #fbbf24'
      : sev
      ? `0 0 12px 3px ${sev.glow}55`
      : isSelected
      ? '0 0 12px 3px #0ea5e955'
      : '0 1px 4px 0 #0001';

  return (
    <div
      style={{
        background: bgColor,
        border: `${borderWidth}px solid ${borderColor}`,
        borderRadius: 10,
        padding: '8px 12px',
        minWidth: 160,
        maxWidth: 200,
        boxShadow,
        transition: 'box-shadow 0.2s, border-color 0.2s',
        cursor: 'pointer',
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: borderColor }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 18 }}>{cfg.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: cfg.text,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 1,
            }}
          >
            {cfg.label}
          </div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: '#111827',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            title={entity.name}
          >
            {entity.name}
          </div>
          {isChanged && (
            <div
              style={{
                fontSize: 10,
                color: '#92400e',
                fontWeight: 700,
                marginTop: 2,
                background: '#fef3c7',
                borderRadius: 4,
                padding: '1px 4px',
                display: 'inline-block',
              }}
            >
              CHANGE TARGET
            </div>
          )}
          {!isChanged && impactSeverity && (
            <div
              style={{
                fontSize: 10,
                color: borderColor,
                fontWeight: 700,
                marginTop: 2,
                background: bgColor,
                borderRadius: 4,
                padding: '1px 4px',
                display: 'inline-block',
                border: `1px solid ${borderColor}`,
              }}
            >
              {impactSeverity.toUpperCase()}
            </div>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: borderColor }} />
    </div>
  );
}

export default memo(EntityNode);
