export type EntityType =
  | 'security_group'
  | 'data_entity'
  | 'role'
  | 'service_account'
  | 'app_registration'
  | 'user';

export type ChangeType = 'modify' | 'delete' | 'rename' | 'disable' | 'add_member' | 'remove_member';

export type ImpactSeverity = 'critical' | 'high' | 'medium' | 'low' | 'none';

export interface SecurityEntity {
  id: string;
  name: string;
  type: EntityType;
  description: string;
  owner?: string;
  environment?: 'production' | 'staging' | 'development';
  tags?: string[];
  metadata?: Record<string, string>;
}

export interface EntityRelationship {
  id: string;
  source: string;   // entity id
  target: string;   // entity id
  label: string;    // e.g. "member of", "has access to", "uses", "assigned to"
  type: 'membership' | 'permission' | 'dependency' | 'assignment';
}

export interface ImpactedEntity {
  entity: SecurityEntity;
  severity: ImpactSeverity;
  reason: string;
  distance: number; // hops from the changed entity
}

export interface ImpactAnalysisResult {
  changedEntity: SecurityEntity;
  changeType: ChangeType;
  impacted: ImpactedEntity[];
  summary: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    totalAffected: number;
  };
}
