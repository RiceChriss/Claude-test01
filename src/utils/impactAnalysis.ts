import type {
  SecurityEntity,
  EntityRelationship,
  ImpactAnalysisResult,
  ImpactedEntity,
  ImpactSeverity,
  ChangeType,
  EntityType,
} from '../types';

/** Severity based on the type of the *impacted* entity and change distance */
function deriveSeverity(
  entityType: EntityType,
  changeType: ChangeType,
  distance: number
): ImpactSeverity {
  // Distance weighting: closer = higher severity
  if (distance === 1) {
    if (changeType === 'delete' || changeType === 'disable') {
      if (entityType === 'data_entity' || entityType === 'security_group') return 'critical';
      if (entityType === 'service_account' || entityType === 'app_registration') return 'high';
      return 'high';
    }
    if (entityType === 'data_entity') return 'high';
    return 'medium';
  }
  if (distance === 2) {
    if (changeType === 'delete' || changeType === 'disable') return 'high';
    if (entityType === 'data_entity') return 'medium';
    return 'medium';
  }
  if (distance === 3) {
    if (changeType === 'delete' || changeType === 'disable') return 'medium';
    return 'low';
  }
  return 'low';
}

/** Human-readable reason for the impact */
function deriveReason(
  _impactedEntity: SecurityEntity,
  changedEntity: SecurityEntity,
  changeType: ChangeType,
  distance: number,
  pathLabel: string
): string {
  const verb =
    changeType === 'delete'
      ? 'deleted'
      : changeType === 'disable'
      ? 'disabled'
      : changeType === 'rename'
      ? 'renamed'
      : changeType === 'modify'
      ? 'modified'
      : changeType === 'add_member'
      ? 'member added'
      : 'member removed';

  if (distance === 1) {
    return `Directly ${pathLabel} "${changedEntity.name}" which will be ${verb}`;
  }
  return `Transitively depends on "${changedEntity.name}" (${distance} hops via ${pathLabel}) which will be ${verb}`;
}

/**
 * BFS graph traversal — follows both forward edges (source→target)
 * and backward edges (target→source) to capture upstream & downstream impact.
 */
export function analyzeImpact(
  changedEntityId: string,
  changeType: ChangeType,
  entities: SecurityEntity[],
  relationships: EntityRelationship[]
): ImpactAnalysisResult | null {
  const entityMap = new Map(entities.map((e) => [e.id, e]));
  const changedEntity = entityMap.get(changedEntityId);
  if (!changedEntity) return null;

  // Build adjacency: for each node keep both outgoing and incoming edges
  const adjacency = new Map<string, Array<{ neighborId: string; label: string }> >();
  for (const rel of relationships) {
    if (!adjacency.has(rel.source)) adjacency.set(rel.source, []);
    if (!adjacency.has(rel.target)) adjacency.set(rel.target, []);
    adjacency.get(rel.source)!.push({ neighborId: rel.target, label: rel.label });
    adjacency.get(rel.target)!.push({ neighborId: rel.source, label: `← ${rel.label}` });
  }

  // BFS
  const visited = new Map<string, { distance: number; label: string }>();
  visited.set(changedEntityId, { distance: 0, label: '' });
  const queue: Array<{ id: string; distance: number; label: string }> = [
    { id: changedEntityId, distance: 0, label: '' },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.distance >= 4) continue; // limit traversal depth

    const neighbours = adjacency.get(current.id) ?? [];
    for (const { neighborId, label } of neighbours) {
      if (!visited.has(neighborId)) {
        visited.set(neighborId, { distance: current.distance + 1, label });
        queue.push({ id: neighborId, distance: current.distance + 1, label });
      }
    }
  }

  const impacted: ImpactedEntity[] = [];
  for (const [entityId, { distance, label }] of visited.entries()) {
    if (entityId === changedEntityId) continue;
    const entity = entityMap.get(entityId);
    if (!entity) continue;

    const severity = deriveSeverity(entity.type, changeType, distance);
    const reason = deriveReason(entity, changedEntity, changeType, distance, label);
    impacted.push({ entity, severity, reason, distance });
  }

  // Sort: by severity then distance
  const severityOrder: Record<ImpactSeverity, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
    none: 4,
  };
  impacted.sort((a, b) => {
    const sd = severityOrder[a.severity] - severityOrder[b.severity];
    return sd !== 0 ? sd : a.distance - b.distance;
  });

  const summary = {
    critical: impacted.filter((i) => i.severity === 'critical').length,
    high: impacted.filter((i) => i.severity === 'high').length,
    medium: impacted.filter((i) => i.severity === 'medium').length,
    low: impacted.filter((i) => i.severity === 'low').length,
    totalAffected: impacted.length,
  };

  return { changedEntity, changeType, impacted, summary };
}
