import { useMemo, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { SecurityEntity, EntityRelationship, ImpactAnalysisResult, EntityType } from '../../types';
import EntityNode from './EntityNode';
import { entityConfig } from './entityConfig';

const NODE_TYPES = { entityNode: EntityNode };

// Column positions by entity type for a layered layout
const TYPE_COLUMN: Record<EntityType, number> = {
  user: 0,
  role: 1,
  security_group: 2,
  service_account: 2,
  app_registration: 3,
  data_entity: 4,
};

const TYPE_ROW_ORDER: EntityType[] = [
  'user',
  'role',
  'security_group',
  'service_account',
  'app_registration',
  'data_entity',
];

function buildLayout(
  entities: SecurityEntity[],
  relationships: EntityRelationship[],
  selectedId: string | null,
  impactResult: ImpactAnalysisResult | null
): { nodes: Node[]; edges: Edge[] } {
  const impactMap = new Map(
    impactResult?.impacted.map((i) => [i.entity.id, i.severity]) ?? []
  );

  // Group entities by type column
  const byColumn = new Map<number, SecurityEntity[]>();
  for (const e of entities) {
    const col = TYPE_COLUMN[e.type] ?? 0;
    if (!byColumn.has(col)) byColumn.set(col, []);
    byColumn.get(col)!.push(e);
  }

  // Sort within column by type order
  for (const [, list] of byColumn) {
    list.sort(
      (a, b) => TYPE_ROW_ORDER.indexOf(a.type) - TYPE_ROW_ORDER.indexOf(b.type)
    );
  }

  const COL_WIDTH = 240;
  const ROW_HEIGHT = 100;

  const nodes: Node[] = [];
  for (const [col, list] of byColumn.entries()) {
    list.forEach((entity, row) => {
      nodes.push({
        id: entity.id,
        type: 'entityNode',
        position: { x: col * COL_WIDTH, y: row * ROW_HEIGHT },
        data: {
          entity,
          isSelected: selectedId === entity.id,
          isChanged: impactResult?.changedEntity.id === entity.id,
          impactSeverity: impactMap.get(entity.id),
        },
      });
    });
  }

  const edgeColors: Record<string, string> = {
    membership: '#3b82f6',
    permission: '#ec4899',
    dependency: '#8b5cf6',
    assignment: '#10b981',
  };

  const edges: Edge[] = relationships.map((rel) => {
    const isInvolved =
      impactResult &&
      (impactMap.has(rel.source) ||
        impactMap.has(rel.target) ||
        rel.source === impactResult.changedEntity.id ||
        rel.target === impactResult.changedEntity.id);

    return {
      id: rel.id,
      source: rel.source,
      target: rel.target,
      label: rel.label,
      type: 'smoothstep',
      animated: !!isInvolved,
      style: {
        stroke: isInvolved ? '#f97316' : edgeColors[rel.type] ?? '#94a3b8',
        strokeWidth: isInvolved ? 2.5 : 1.5,
        opacity: impactResult && !isInvolved ? 0.3 : 1,
      },
      labelStyle: { fontSize: 10, fill: '#475569' },
      labelBgStyle: { fill: '#f8fafc', fillOpacity: 0.85 },
    };
  });

  return { nodes, edges };
}

interface ImpactGraphProps {
  entities: SecurityEntity[];
  relationships: EntityRelationship[];
  selectedEntityId: string | null;
  impactResult: ImpactAnalysisResult | null;
  onSelectEntity: (id: string) => void;
}

export default function ImpactGraph({
  entities,
  relationships,
  selectedEntityId,
  impactResult,
  onSelectEntity,
}: ImpactGraphProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildLayout(entities, relationships, selectedEntityId, impactResult),
    [entities, relationships, selectedEntityId, impactResult]
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [, , onEdgesChange] = useEdgesState(initialEdges);

  // Sync when layout changes
  const syncedNodes = useMemo(
    () =>
      nodes.map((n) => {
        const fresh = initialNodes.find((fn) => fn.id === n.id);
        return fresh ? { ...n, data: fresh.data } : n;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialNodes]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onSelectEntity(node.id);
    },
    [onSelectEntity]
  );

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={syncedNodes}
        edges={initialEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.3}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e2e8f0" />
        <Controls style={{ bottom: 10, left: 10 }} />
        <MiniMap
          nodeColor={(n) => {
            const entity = entities.find((e) => e.id === n.id);
            if (!entity) return '#cbd5e1';
            return entityConfig[entity.type].border;
          }}
          style={{ bottom: 10, right: 10 }}
          zoomable
          pannable
        />
      </ReactFlow>
    </div>
  );
}
